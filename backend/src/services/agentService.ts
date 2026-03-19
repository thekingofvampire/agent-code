/**
 * Agent 服务层
 * 使用 LangGraph 进行流程控制
 * 流程：用户输入 -> intent 识别 -> plan 生成 -> 执行
 */

import { StateGraph, END, START, Annotation } from "@langchain/langgraph";
import conversationService from "./conversationService";
import { Message } from "../types/chat";
import { AgentState } from "../types/graph";
import { intentNode } from "../nodes/intentNode";
import { planNode } from "../nodes/planNode";
import { cognitivePlanNode } from "../nodes/cognitivePlanNode";
import { executeNode } from "../nodes/executeNode";
import logger from "../utils/logger";
import flowLogger from "../utils/flowLogger";

/**
 * 流式回调类型
 */
type StreamCallback = (step: string, content: string, metadata?: Record<string, any>) => void;

/**
 * 全局流式回调存储
 * 使用 conversationId 作为 key
 */
const streamCallbacks = new Map<string, StreamCallback>();

/**
 * 设置流式回调
 */
export function setStreamCallback(conversationId: string, callback: StreamCallback) {
  streamCallbacks.set(conversationId, callback);
}

/**
 * 获取流式回调
 */
export function getStreamCallback(conversationId: string): StreamCallback | undefined {
  return streamCallbacks.get(conversationId);
}

/**
 * 清除流式回调
 */
export function clearStreamCallback(conversationId: string) {
  streamCallbacks.delete(conversationId);
}

/**
 * Agent 节点类型
 */
export enum NodeType {
  INTENT = "intentNode",
  COGNITIVE_PLAN = "cognitivePlanNode",
  PLAN = "planNode",
  EXECUTE = "executeNode",
  RESPONSE = "responseNode",
}

/**
 * AgentService 类
 * 使用 LangGraph 实现 Agentic AI 的核心逻辑
 */
export class AgentService {
  private graph: ReturnType<typeof this.buildGraph>;

  constructor() {
    this.graph = this.buildGraph();
  }

  /**
   * 构建 LangGraph 图
   * 目前仅包含 intent 节点
   */
  private buildGraph() {
    // 定义状态注解
    const StateAnnotation = Annotation.Root({
      // 用户输入
      userMessage: Annotation<string>({
        reducer: (x, y) => y ?? x ?? "",
        default: () => "",
      }),
      // 对话id
      conversationId: Annotation<string>({
        reducer: (x, y) => y ?? x ?? "",
        default: () => "",
      }),
      // 历史记录
      history: Annotation<
        { role: "user" | "assistant" | "tool"; content: string }[]
      >({
        reducer: (x, y) => y ?? x ?? [],
        default: () => [],
      }),
      // llm对于给出的答案的自信度
      confidence: Annotation<string | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      // 任务复杂度
      complexity: Annotation<string | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      // 流程控制区
      intent: Annotation<string | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      requiresPlan: Annotation<boolean | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      requiresCognitivePlan: Annotation<boolean | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      intentMetadata: Annotation<Record<string, any> | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      intentRawResponse: Annotation<string | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      plan: Annotation<string | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      executeResult: Annotation<string | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      // 最终答案
      finalResponse: Annotation<string | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
      error: Annotation<string | undefined>({
        reducer: (x, y) => y ?? x,
        default: () => undefined,
      }),
    });

    // 创建状态图
    const workflow = new StateGraph(StateAnnotation);

    // 添加所有节点
    workflow.addNode(NodeType.INTENT as any, intentNode);
    workflow.addNode(NodeType.PLAN as any, planNode);
    workflow.addNode(NodeType.COGNITIVE_PLAN as any, cognitivePlanNode);
    workflow.addNode(NodeType.EXECUTE as any, executeNode);

    // 设置入口点：START -> intent
    workflow.addEdge(START, NodeType.INTENT as any);

    // 添加条件边：根据 intent 结果决定下一步
    workflow.addConditionalEdges(
      NodeType.INTENT as any,
      (state: any) => {
        // 如果需要认知规划
        if (state.requiresCognitivePlan) {
          return NodeType.COGNITIVE_PLAN;
        }
        
        // 如果需要普通规划
        if (state.requiresPlan) {
          return NodeType.PLAN;
        }
        
        // 否则直接进入执行节点
        return NodeType.EXECUTE;
      },
      {
        [NodeType.COGNITIVE_PLAN]: NodeType.COGNITIVE_PLAN as any,
        [NodeType.PLAN]: NodeType.PLAN as any,
        [NodeType.EXECUTE]: NodeType.EXECUTE as any
      }
    );
    
    // cognitivePlan 和 plan 节点完成后都进入 execute 节点
    workflow.addEdge(NodeType.COGNITIVE_PLAN as any, NodeType.EXECUTE as any);
    workflow.addEdge(NodeType.PLAN as any, NodeType.EXECUTE as any);
    
    // execute 节点完成后结束
    workflow.addEdge(NodeType.EXECUTE as any, END);

    // 编译图
    return workflow.compile();
  }

  /**
   * 执行 Agent 流程（支持流式回调）
   * @param conversationId 对话 ID
   * @param userMessage 用户消息
   * @param onStream 流式回调函数
   */
  async executeAgent(
    conversationId: string,
    userMessage: string,
    onStream?: StreamCallback
  ): Promise<Message> {
    // 开始记录流程
    flowLogger.startFlow(conversationId, userMessage);
    
    try {
      // 1. 设置流式回调
      if (onStream) {
        setStreamCallback(conversationId, onStream);
        onStream('execute', '正在处理您的问题...');
      }

      // 2. 添加用户消息到对话
      await conversationService.addUserMessage(conversationId, userMessage);

      // ===== 直接调用 executeNode（跳过 intent 和 plan） =====
      // /*
      const initialState: AgentState = {
        userMessage,
        conversationId,
      };

      // 直接执行 executeNode
      const result = await executeNode(initialState);

      // 5. 获取最终响应
      const finalResponse: string =
        (result.finalResponse as string) || "No response generated";

      // 6. 保存助手消息
      const assistantMessage = await conversationService.addAssistantMessage(
        conversationId,
        finalResponse,
      );

      // 结束流程记录
      await flowLogger.endFlow(finalResponse);

      // 7. 清除流式回调
      if (onStream) {
        clearStreamCallback(conversationId);
      }

      return assistantMessage;
      // */
      /*
      // ===== 原始完整流程（已注释） =====
      // 3. 构建初始状态
      const initialState: AgentState = {
        userMessage,
        conversationId,
      };

      // 4. 执行图
      const result = (await this.graph.invoke(
        initialState as any,
      )) as unknown as AgentState;

      // 记录路由决策
      flowLogger.recordRouting(
        result.requiresPlan || false,
        result.requiresCognitivePlan || false
      );

      // 添加元数据
      if (result.intent) flowLogger.addMetadata('intent', result.intent);
      if (result.confidence) flowLogger.addMetadata('confidence', result.confidence);
      if (result.complexity) flowLogger.addMetadata('complexity', result.complexity);
      if (result.plan) flowLogger.addMetadata('planLength', result.plan.length);

      // 5. 获取最终响应
      const finalResponse: string =
        (result.finalResponse as string) || "No response generated";

      // 6. 发送 token 使用信息
      if (onStream && result.tokenUsage) {
        // 计算总 token 使用
        const totalUsage = {
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0
        };

        // 累加各个阶段的 token
        if (result.tokenUsage.intent) {
          totalUsage.promptTokens += result.tokenUsage.intent.promptTokens || 0;
          totalUsage.completionTokens += result.tokenUsage.intent.completionTokens || 0;
          totalUsage.totalTokens += result.tokenUsage.intent.totalTokens || 0;
        }
        if (result.tokenUsage.cognitivePlan) {
          totalUsage.promptTokens += result.tokenUsage.cognitivePlan.promptTokens || 0;
          totalUsage.completionTokens += result.tokenUsage.cognitivePlan.completionTokens || 0;
          totalUsage.totalTokens += result.tokenUsage.cognitivePlan.totalTokens || 0;
        }
        if (result.tokenUsage.plan) {
          totalUsage.promptTokens += result.tokenUsage.plan.promptTokens || 0;
          totalUsage.completionTokens += result.tokenUsage.plan.completionTokens || 0;
          totalUsage.totalTokens += result.tokenUsage.plan.totalTokens || 0;
        }
        if (result.tokenUsage.execute) {
          totalUsage.promptTokens += result.tokenUsage.execute.promptTokens || 0;
          totalUsage.completionTokens += result.tokenUsage.execute.completionTokens || 0;
          totalUsage.totalTokens += result.tokenUsage.execute.totalTokens || 0;
        }

        // 发送 token 使用信息
        onStream('token_usage', JSON.stringify({
          ...result.tokenUsage,
          total: totalUsage
        }));
      }

      // 7. 保存助手消息
      const assistantMessage = await conversationService.addAssistantMessage(
        conversationId,
        finalResponse,
      );

      // 结束流程记录
      await flowLogger.endFlow(finalResponse);

      // 8. 清除流式回调
      if (onStream) {
        clearStreamCallback(conversationId);
      }

      return assistantMessage;
      */ 
    } catch (error: any) {
      // 记录错误并结束流程
      await flowLogger.endFlow(`Error: ${error.message}`);
      
      // 清除流式回调
      clearStreamCallback(conversationId);
      
      logger.error("Agent execution failed", {
        conversationId,
        error: error.message,
      });
      throw new Error(`Agent execution failed: ${error.message}`);
    }
  }
}

// 导出单例实例
export default new AgentService();
