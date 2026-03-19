/**
 * Execute 执行节点
 * 负责根据规划执行任务或直接回答用户问题
 * 支持流式输出
 */

import { AgentState } from "../types/graph";
import llmService from "../services/llmService";
import conversationService from "../services/conversationService";
import { createSystemMessage, createUserMessage } from "../utils/messageHelper";
import { getScenarioConfig } from "../config/scenarioConfig";
import { ScenarioType } from "../types/scenario";
import { getStreamCallback } from "../services/agentService";
import logger from "../utils/logger";
import flowLogger from "../utils/flowLogger";

/**
 * Execute 节点处理函数
 * @param state 当前状态
 * @returns 更新后的状态
 */
export async function executeNode(
  state: AgentState,
): Promise<Partial<AgentState>> {
  // 获取流式回调
  const onStream = getStreamCallback(state.conversationId);

  // 发送执行开始通知
  if (onStream) {
    onStream("execute", "正在执行任务...");
  }

  try {
    // 获取 execute 场景配置
    const executeConfig = getScenarioConfig(ScenarioType.EXECUTE);

    // 获取用户的原始消息（最后一条用户消息）
    const messages = await conversationService.getMessages(
      state.conversationId,
    );
    const userMessages = messages.filter((m) => m.role === "user");
    const userMessage = userMessages[userMessages.length - 1];

    if (!userMessage) {
      throw new Error("User message not found");
    }

    // 构建执行提示词
    let executionPrompt: string;

    if (state.plan) {
      executionPrompt = `【规划内容】
${state.plan}

【原始任务】
${userMessage.content}

请根据上述规划，提供详细的执行结果或答案。`;
    } else {
      if (state.intentRawResponse) {
        executionPrompt = `【任务描述】
${userMessage.content}

【意图分析结果】
${state.intentRawResponse}

请根据用户的任务和意图分析，提供准确、详细的答案。`;
      } else {
        executionPrompt = userMessage.content;
      }
    }

    // 构建消息
    const executeMessages = [
      createSystemMessage(
        executeConfig.params.systemPrompt || "",
        state.conversationId,
      ),
      createUserMessage(executionPrompt, state.conversationId),
    ];

    // 记录节点开始
    flowLogger.startNode("executeNode", {
      fromPreviousNode: {
        intent: state.intent,
        complexity: state.complexity,
        confidence: state.confidence,
        intentRawResponse: state.intentRawResponse,
        plan: state.plan ? state.plan.substring(0, 500) + "..." : undefined,
        planLength: state.plan?.length,
      },
      llmPrompt: {
        systemPrompt: executeConfig.params.systemPrompt,
        userPrompt: executionPrompt,
      },
      userMessage: userMessage.content,
      hasPlan: !!state.plan,
      conversationId: state.conversationId,
    });

    // 🔧 检查是否配置了 MCP 工具
    const useMCPTools = executeConfig.tools && Object.keys(executeConfig.tools).length > 0;
    
    // if (useMCPTools) {
    //   logger.info('MCP tools enabled for execute node', {
    //     servers: Object.keys(executeConfig.tools || {})
    //   });
    // }
    console.log('useMCPTools-----', useMCPTools)
    // 调用模型 - LangChain 会自动处理工具调用循环
    const response = await llmService.streamChat({
      messages: executeMessages.map(m => ({ role: m.role, content: m.content })),
      model: executeConfig.model,
      temperature: executeConfig.params.temperature,
      maxTokens: executeConfig.params.maxTokens,
      useMCPTools,
      tools: executeConfig.tools,
      enableWebSearch: executeConfig.enableWebSearch,
      onToken: onStream ? (token: string) => onStream('response', token) : undefined,
      onToolStart: onStream
        ? (name, input, toolCallId) =>
            onStream('tool_start', JSON.stringify({ name, input, toolCallId }))
        : undefined,
      onToolEnd: onStream
        ? (name, output, toolCallId) =>
            onStream('tool_end', JSON.stringify({ name, output, toolCallId }))
        : undefined,
      onToolError: onStream
        ? (name, error, toolCallId) =>
            onStream('tool_error', JSON.stringify({ name, error: String(error), toolCallId }))
        : undefined,
    });

    const fullResponse = response.content;

    // 记录节点结束，包含工具调用信息
    flowLogger.endNode("executeNode", {
      resultLength: fullResponse.length,
      result: fullResponse.substring(0, 500) + "...",
      toolCalls: response.toolExecutions && response.toolExecutions.length > 0 
        ? response.toolExecutions 
        : undefined,
      tokenUsage: response.tokenUsage,
    });

    return {
      executeResult: fullResponse,
      finalResponse: fullResponse,
      tokenUsage: {
        execute: response.tokenUsage
      }
    };
  } catch (error: any) {
    logger.error("Execute node failed", {
      conversationId: state.conversationId,
      error: error.message,
    });

    flowLogger.endNode("executeNode", {}, error.message);

    return {
      error: `Execution failed: ${error.message}`,
      finalResponse: `执行失败: ${error.message}`,
    };
  }
}
