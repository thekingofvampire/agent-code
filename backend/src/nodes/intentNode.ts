/**
 * Intent 识别节点
 * 负责识别用户意图
 */

import { AgentState, IntentOutput, ConfidenceLevel, TaskComplexity } from '../types/graph';
import llmService from '../services/llmService';
import { createSystemMessage, createUserMessage } from '../utils/messageHelper';
import { getScenarioConfig } from '../config/scenarioConfig';
import { ScenarioType } from '../types/scenario';
import logger from '../utils/logger';
import flowLogger from '../utils/flowLogger';

/**
 * Intent 节点处理函数
 * @param state 当前状态
 * @returns 更新后的状态
 */
export async function intentNode(state: AgentState): Promise<Partial<AgentState>> {
  try {
    // 获取 intent 场景配置
    const intentConfig = getScenarioConfig(ScenarioType.INTENT);

    // 构建 intent 识别的消息
    const messages = [
      createSystemMessage(intentConfig.params.systemPrompt || '', 'temp'),
      createUserMessage(state.userMessage, 'temp')
    ];

    // 记录节点开始，包含完整的 prompt
    flowLogger.startNode('intentNode', {
      // 从上一个节点接收的状态（intentNode 是第一个节点）
      fromPreviousNode: {
        userMessage: state.userMessage
      },
      // 发送给 LLM 的 prompt
      llmPrompt: {
        systemPrompt: intentConfig.params.systemPrompt,
        userPrompt: state.userMessage
      },
      // 其他信息
      conversationId: state.conversationId
    });

    // 调用模型识别意图
    let intentContent = '';
    const response = await llmService.streamChat({
      messages: messages.map(m => ({ role: m.role, content: m.content })),
      model: intentConfig.model,
      temperature: intentConfig.params.temperature,
      maxTokens: intentConfig.params.maxTokens,
      onToken: (chunk: string) => {
        intentContent += chunk;
      }
    });

    // 解析 intent 结果
    const intentResult = parseIntentResult(intentContent);

    const output = {
      intent: intentResult.intent,
      confidence: intentResult.confidence,
      complexity: intentResult.complexity,
      requiresPlan: intentResult.requiresPlan,
      requiresCognitivePlan: intentResult.requiresCognitivePlan,
      intentMetadata: intentResult.metadata,
      intentRawResponse: intentContent, // 保存原始 LLM 输出
      finalResponse: JSON.stringify(intentResult, null, 2)
    };

    // 记录节点结束
    flowLogger.endNode('intentNode', {
      intent: intentResult.intent,
      confidence: intentResult.confidence,
      complexity: intentResult.complexity,
      requiresPlan: intentResult.requiresPlan,
      requiresCognitivePlan: intentResult.requiresCognitivePlan,
      rawResponse: intentContent
    });

    // 返回更新后的状态
    return output;
  } catch (error: any) {
    logger.error('Intent node failed', {
      conversationId: state.conversationId,
      error: error.message
    });

    // 记录节点错误
    flowLogger.endNode('intentNode', {}, error.message);

    return {
      error: `Intent recognition failed: ${error.message}`,
      finalResponse: `Error: ${error.message}`
    };
  }
}

/**
 * 解析 Intent 识别结果
 * @param intentContent Intent 模型的输出
 * @returns 解析后的 Intent 结果
 */
function parseIntentResult(intentContent: string): IntentOutput {
  try {
    // 尝试解析 JSON 格式的响应 - 改进正则表达式
    // 匹配 ```json 代码块中的内容或直接的 JSON 对象
    const jsonBlockMatch = intentContent.match(/```json\s*(\{[\s\S]*?\})\s*```/);
    const directJsonMatch = intentContent.match(/(\{[\s\S]*?\})/);
    
    let jsonStr = '';
    if (jsonBlockMatch) {
      jsonStr = jsonBlockMatch[1];
    } else if (directJsonMatch) {
      jsonStr = directJsonMatch[1];
    }
    
    if (jsonStr) {
      const parsed = JSON.parse(jsonStr);
      const complexity = convertToTaskComplexity(parsed.complexity);
      const requiresPlan = shouldRequirePlan(parsed.intent, complexity);
      
      return {
        intent: parsed.intent || 'unknown',
        confidence: convertToConfidenceLevel(parsed.confidence),
        complexity,
        requiresPlan,
        requiresCognitivePlan: complexity === TaskComplexity.COMPLEX,
        metadata: parsed
      };
    }
  } catch (error: any) {
    console.log('❌ JSON Parsing Failed:', {
      error: error.message,
      content: intentContent.substring(0, 500)
    });
    logger.warn('Failed to parse intent as JSON, using fallback', { error });
  }

  // 回退：默认为简单对话
  console.log('⚠️ Using fallback parsing for intent');
  return {
    intent: 'chat',
    confidence: ConfidenceLevel.MEDIUM,
    complexity: TaskComplexity.SIMPLE,
    requiresPlan: false,
    requiresCognitivePlan: false
  };
}

/**
 * 将数值或字符串转换为 ConfidenceLevel
 * @param confidence 数值 (0-1) 或字符串 ('high', 'medium', 'low')
 * @returns ConfidenceLevel 枚举值
 */
function convertToConfidenceLevel(confidence: any): ConfidenceLevel {
  // 如果已经是字符串格式
  if (typeof confidence === 'string') {
    const lower = confidence.toLowerCase();
    if (lower === 'high') return ConfidenceLevel.HIGH;
    if (lower === 'medium') return ConfidenceLevel.MEDIUM;
    if (lower === 'low') return ConfidenceLevel.LOW;
  }

  // 如果是数值，转换为级别
  if (typeof confidence === 'number') {
    if (confidence >= 0.8) return ConfidenceLevel.HIGH;
    if (confidence >= 0.5) return ConfidenceLevel.MEDIUM;
    return ConfidenceLevel.LOW;
  }

  // 默认返回 medium
  return ConfidenceLevel.MEDIUM;
}

/**
 * 将字符串转换为 TaskComplexity
 * @param complexity 字符串 ('simple', 'moderate', 'complex')
 * @returns TaskComplexity 枚举值
 */
function convertToTaskComplexity(complexity: any): TaskComplexity {
  if (typeof complexity === 'string') {
    const lower = complexity.toLowerCase();
    if (lower === 'simple') return TaskComplexity.SIMPLE;
    if (lower === 'moderate') return TaskComplexity.MODERATE;
    if (lower === 'complex') return TaskComplexity.COMPLEX;
  }

  // 默认返回 moderate
  return TaskComplexity.MODERATE;
}

/**
 * 判断是否需要生成计划
 * @param intent 意图类型
 * @param complexity 任务复杂度
 * @returns 是否需要计划
 */
function shouldRequirePlan(intent: string, complexity: TaskComplexity): boolean {
  // 简单任务通常不需要计划（但数据分析除外）
  if (complexity === TaskComplexity.SIMPLE && intent !== 'data_analysis') {
    return false;
  }

  // 某些意图总是需要计划
  const planRequiredIntents = [
    'plan_request',
    'task_planning',
    'project_planning',
    'code_request',
    'analysis_request',
    'research_request',
    'data_analysis'  // 新增：数据分析任务总是需要计划
  ];

  return planRequiredIntents.includes(intent);
}
