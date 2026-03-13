/**
 * Plan 规划节点
 * 负责生成标准的执行计划
 */

import { AgentState } from '../types/graph';
import { MessageRole } from '../types/chat';
import llmService from '../services/llmService';
import conversationService from '../services/conversationService';
import messageStore from '../storage/messageStore';
import { getScenarioConfig } from '../config/scenarioConfig';
import { ScenarioType } from '../types/scenario';
import logger from '../utils/logger';
import flowLogger from '../utils/flowLogger';

/**
 * Plan 节点处理函数
 * @param state 当前状态
 * @returns 更新后的状态
 */
export async function planNode(state: AgentState): Promise<Partial<AgentState>> {
  try {
    // 获取 plan 场景配置
    const planConfig = getScenarioConfig(ScenarioType.PLAN);

    // 获取用户的原始消息（最后一条用户消息）
    const messages = await conversationService.getMessages(state.conversationId);
    const userMessages = messages.filter(m => m.role === 'user');
    const userMessage = userMessages[userMessages.length - 1]; // 获取最后一条用户消息
    
    if (!userMessage) {
      throw new Error('User message not found');
    }

    // 构建规划请求 - 明确要求生成计划而不是直接回答
    const planRequestContent = `请为以下任务生成详细的执行计划（不要直接执行或回答，只生成计划）：

任务描述：${userMessage.content}

【意图分析结果】
${state.intentRawResponse || `识别的意图：${state.intent}\n任务复杂度：${state.complexity}`}

请生成一个结构化的执行计划，包括：
1. 目标分析
2. 执行步骤
3. 所需资源
4. 预期结果
5. 注意事项`;

    const planRequestMessage = messageStore.createUserMessage(
      planRequestContent,
      state.conversationId
    );

    // 只使用系统提示和规划请求，不包含对话历史
    const planMessages = [
      messageStore.createSystemMessage(
        planConfig.params.systemPrompt || '',
        state.conversationId
      ),
      planRequestMessage
    ];

    // 记录节点开始，包含完整的 prompt
    flowLogger.startNode('planNode', {
      // 从上一个节点接收的状态
      fromPreviousNode: {
        intent: state.intent,
        complexity: state.complexity,
        confidence: state.confidence,
        requiresPlan: state.requiresPlan,
        requiresCognitivePlan: state.requiresCognitivePlan,
        intentRawResponse: state.intentRawResponse
      },
      // 发送给 LLM 的 prompt
      llmPrompt: {
        systemPrompt: planConfig.params.systemPrompt,
        userPrompt: planRequestContent
      },
      // 其他信息
      userMessage: userMessage.content,
      conversationId: state.conversationId
    });

    // 调用模型生成规划
    const response = await llmService.chat({
      messages: planMessages.map(m => ({ role: m.role, content: m.content })),
      model: planConfig.model,
      temperature: planConfig.params.temperature,
      maxTokens: planConfig.params.maxTokens
    });

    const planContent = response.content;

    // 关键步骤：记录 Plan 生成结果
    logger.info('Plan Generation Result', {
      conversationId: state.conversationId,
      intent: state.intent,
      planLength: planContent.length,
      tokenUsage: response.tokenUsage
    });

    // 记录节点结束
    flowLogger.endNode('planNode', {
      planLength: planContent.length,
      tokenUsage: response.tokenUsage,
      plan: planContent.substring(0, 500) + '...' // 只记录前500字符
    });

    // 返回更新后的状态
    return {
      plan: planContent,
      finalResponse: planContent
    };
  } catch (error: any) {
    logger.error('Plan node failed', {
      conversationId: state.conversationId,
      error: error.message
    });

    // 记录节点错误
    flowLogger.endNode('planNode', {}, error.message);

    return {
      error: `Plan generation failed: ${error.message}`,
      finalResponse: `规划生成失败: ${error.message}`
    };
  }
}
