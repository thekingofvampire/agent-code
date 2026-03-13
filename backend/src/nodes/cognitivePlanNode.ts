/**
 * Cognitive Plan 认知规划节点
 * 负责生成复杂任务的深度认知规划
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
 * Cognitive Plan 节点处理函数
 * @param state 当前状态
 * @returns 更新后的状态
 */
export async function cognitivePlanNode(state: AgentState): Promise<Partial<AgentState>> {
  try {
    // 获取 cognitive plan 场景配置
    const cognitivePlanConfig = getScenarioConfig(ScenarioType.COGNITIVE_PLAN);

    // 获取用户的原始消息（最后一条用户消息）
    const messages = await conversationService.getMessages(state.conversationId);
    const userMessages = messages.filter(m => m.role === 'user');
    const userMessage = userMessages[userMessages.length - 1]; // 获取最后一条用户消息
    
    if (!userMessage) {
      throw new Error('User message not found');
    }

    // 构建认知规划请求 - 明确要求生成深度规划而不是直接回答
    const cognitivePlanRequestContent = `请为以下复杂任务生成深度认知规划（不要直接执行或回答，只生成规划）：

任务描述：${userMessage.content}

【意图分析结果】
${state.intentRawResponse || `识别的意图：${state.intent}\n任务复杂度：${state.complexity}\n置信度：${state.confidence}`}

这是一个复杂任务，请进行全面的多维度分析和系统性规划。`;

    const cognitivePlanRequestMessage = messageStore.createUserMessage(
      cognitivePlanRequestContent,
      state.conversationId
    );

    // 只使用系统提示和规划请求，不包含对话历史
    const cognitivePlanMessages = [
      messageStore.createSystemMessage(
        cognitivePlanConfig.params.systemPrompt || '',
        state.conversationId
      ),
      cognitivePlanRequestMessage
    ];

    // 记录节点开始，包含完整的 prompt
    flowLogger.startNode('cognitivePlanNode', {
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
        systemPrompt: cognitivePlanConfig.params.systemPrompt,
        userPrompt: cognitivePlanRequestContent
      },
      // 其他信息
      userMessage: userMessage.content,
      conversationId: state.conversationId
    });

    // 调用模型生成认知规划
    const response = await llmService.chat({
      messages: cognitivePlanMessages.map(m => ({ role: m.role, content: m.content })),
      model: cognitivePlanConfig.model,
      temperature: cognitivePlanConfig.params.temperature,
      maxTokens: cognitivePlanConfig.params.maxTokens
    });

    const cognitivePlanContent = response.content;

    // 关键步骤：记录 Cognitive Plan 生成结果
    logger.info('Cognitive Plan Generation Result', {
      conversationId: state.conversationId,
      intent: state.intent,
      complexity: state.complexity,
      planLength: cognitivePlanContent.length,
      tokenUsage: response.tokenUsage
    });

    // 记录节点结束
    flowLogger.endNode('cognitivePlanNode', {
      planLength: cognitivePlanContent.length,
      tokenUsage: response.tokenUsage,
      plan: cognitivePlanContent.substring(0, 500) + '...' // 只记录前500字符
    });

    // 返回更新后的状态
    return {
      plan: cognitivePlanContent,
      finalResponse: cognitivePlanContent
    };
  } catch (error: any) {
    logger.error('Cognitive Plan node failed', {
      conversationId: state.conversationId,
      error: error.message
    });

    // 记录节点错误
    flowLogger.endNode('cognitivePlanNode', {}, error.message);

    return {
      error: `Cognitive plan generation failed: ${error.message}`,
      finalResponse: `认知规划生成失败: ${error.message}`
    };
  }
}
