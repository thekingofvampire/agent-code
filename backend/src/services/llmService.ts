/**
 * LLM 服务 - 简化版
 * 直接使用 LangChain，集成 MCP 工具支持
 */

import { ChatAnthropic } from "@langchain/anthropic";
import Anthropic from "@anthropic-ai/sdk";
import { createAgent } from "langchain";
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { SocksProxyAgent } from "socks-proxy-agent";
import nodeFetch from "node-fetch";
import {
  HumanMessage,
  SystemMessage,
  AIMessage,
  ToolMessage,
} from "@langchain/core/messages";
import { EventEmitter } from "events";
import logger from "../utils/logger";
import { getEnv } from "../config";

// 增加 EventEmitter 的最大监听器数量，避免工具调用时的警告
EventEmitter.defaultMaxListeners = 20;

// 类型定义
interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

interface ToolExecution {
  toolName: string;
  args: Record<string, any>;
  result: string;
  startTime: string;
  endTime: string;
  duration: number;
  error?: string;
}

interface ChatResponse {
  content: string;
  toolCalls?: any[];
  toolExecutions?: ToolExecution[];
  tokenUsage?: TokenUsage;
  finishReason?: string;
}

/**
 * LLM 客户端单例
 */
class LLMService {
  private baseConfig: any;
  private mcpClient: MultiServerMCPClient | null = null;
  private mcpTools: any[] = [];
  private isInitialized: boolean = false;

  constructor() {
    this.baseConfig = {
      apiKey: getEnv("POE_API_KEY"),
      anthropicApiUrl: getEnv("POE_BASE_URL", "https://api.poe.com"),
      clientOptions: {},
    };
    this.setupProxy();
    logger.info("LLM service initialized");
  }

  /**
   * 配置代理 - 使用 node-fetch + SocksProxyAgent 绕过 Node 23 原生 fetch 不支持 agent 的问题
   */
  private setupProxy() {
    const socksProxy = process.env.SOCKS_PROXY;
    if (!socksProxy) return;
    const socksAgent = new SocksProxyAgent(socksProxy);
    const customFetch = (url: any, init: any) =>
      nodeFetch(url, { ...init, agent: socksAgent });
    this.baseConfig.createClient = (options: any) =>
      new Anthropic({ ...options, fetch: customFetch });
    logger.info("SOCKS proxy configured", { proxy: socksProxy });
  }

  /**
   * 创建 LLM 客户端实例
   */
  private createClient(
    model?: string,
    temperature?: number,
    maxTokens?: number,
  ): ChatAnthropic {
    console.log({
      ...this.baseConfig,
      model: model || getEnv("DEFAULT_MODEL", "claude-3-5-sonnet-20241022"),
      temperature: temperature ?? 0.7,
      maxTokens: maxTokens ?? 2000,
      timeout: 10000,
    });
    return new ChatAnthropic({
      ...this.baseConfig,
      model: model || getEnv("DEFAULT_MODEL", "claude-3-5-sonnet-20241022"),
      temperature: temperature ?? 0.7,
      maxTokens: maxTokens ?? 2000,
      timeout: 120000,
    });
  }

  /**
   * 提取 token 使用信息
   */
  private extractTokenUsage(response: any): TokenUsage | undefined {
    if (!response.usage_metadata) return undefined;

    return {
      promptTokens: response.usage_metadata.input_tokens || 0,
      completionTokens: response.usage_metadata.output_tokens || 0,
      totalTokens: response.usage_metadata.total_tokens || 0,
    };
  }

  /**
   * 格式化响应内容
   * Anthropic 返回的 content 可能是 content blocks 数组
   */
  private formatContent(content: any): string {
    if (typeof content === "string") return content;
    if (Array.isArray(content)) {
      return content
        .filter((block: any) => block.type === "text")
        .filter((block: any) => !block?.tool_call_chunks?.length)
        .map((block: any) => block.text ?? "")
        .join("");
    }
    return JSON.stringify(content);
  }

  /**
   * 初始化 MCP 客户端
   */
  async initializeMCP(mcpServersConfig: any) {
    if (this.isInitialized) {
      logger.info("MCP client already initialized");
      return;
    }

    if (!mcpServersConfig || Object.keys(mcpServersConfig).length === 0) {
      logger.info("No MCP servers configured");
      this.isInitialized = true;
      return;
    }

    try {
      this.mcpClient = new MultiServerMCPClient(mcpServersConfig);
      this.mcpTools = await this.mcpClient.getTools();

      logger.info(`✅ Loaded ${this.mcpTools.length} MCP tools`);
      this.mcpTools.forEach((t) => logger.info(`  - ${t.name}`));

      this.isInitialized = true;
    } catch (error: any) {
      logger.error("Failed to initialize MCP client", { error: error.message });
      throw error;
    }
  }

  /**
   * 关闭 MCP 客户端
   */
  async closeMCP() {
    if (this.mcpClient) {
      await this.mcpClient.close();
      logger.info("MCP client closed");
    }
  }

  /**
   * 格式化消息
   */
  private formatMessages(messages: any[]): any[] {
    return messages.map((msg) => {
      if (msg.role === "tool") {
        return new ToolMessage({
          content: msg.content,
          tool_call_id: msg.tool_call_id,
        });
      }
      if (msg.tool_calls) {
        return new AIMessage({
          content: msg.content || "",
          additional_kwargs: { tool_calls: msg.tool_calls },
        });
      }
      if (msg.role === "system") return new SystemMessage(msg.content);
      if (msg.role === "user") return new HumanMessage(msg.content);
      return new AIMessage(msg.content);
    });
  }

  /**
   * 执行单个工具
   */
  private async executeTool(toolCall: any): Promise<ToolExecution> {
    const startTime = new Date().toISOString();
    const startMs = Date.now();

    try {
      const tool = this.mcpTools.find((t: any) => t.name === toolCall.name);
      if (!tool) {
        throw new Error("Tool not found");
      }

      logger.info(`Invoking tool: ${toolCall.name}`, { args: toolCall.args });
      const output = await tool.invoke(toolCall.args);
      const result = this.formatContent(output);
      const duration = Date.now() - startMs;

      logger.info(`Tool result: ${toolCall.name}`, {
        output: result.substring(0, 200),
        duration,
        resultLength: result.length,
      });

      return {
        toolName: toolCall.name,
        args: toolCall.args,
        result,
        startTime,
        endTime: new Date().toISOString(),
        duration,
      };
    } catch (error: any) {
      logger.error(`Tool execution failed: ${toolCall.name}`, {
        error: error.message,
      });

      return {
        toolName: toolCall.name,
        args: toolCall.args,
        result: "",
        startTime,
        endTime: new Date().toISOString(),
        duration: Date.now() - startMs,
        error: error.message,
      };
    }
  }

  /**
   * 处理工具调用循环
   */
  private async handleToolCallingLoop(
    modelWithTools: any,
    currentMessages: any[],
    onToken?: (token: string) => void,
    onToolCall?: (toolCalls: any[]) => void,
  ): Promise<ChatResponse> {
    const toolExecutions: ToolExecution[] = [];
    const maxIterations = 5;
    let iteration = 0;

    while (iteration < maxIterations) {
      iteration++;
      logger.info(`Tool calling iteration ${iteration}`, {
        messageCount: currentMessages.length,
      });

      // 调用 LLM
      let response = await modelWithTools.invoke(currentMessages);
      const toolCalls = (response as any).tool_calls || [];

      // 如果没有工具调用，返回最终结果
      if (toolCalls.length === 0) {
        // 如果是工具执行后的迭代，使用流式输出
        if (iteration > 1 && onToken) {
          logger.info("No more tool calls, using stream for final analysis");
          const stream = await modelWithTools.stream(currentMessages);
          let streamContent = "";

          for await (const chunk of stream) {
            if (chunk.content) {
              const chunkContent = this.formatContent(chunk.content);
              streamContent += chunkContent;
              onToken(chunkContent);
            }
          }

          response = {
            content: streamContent,
            tool_calls: [],
            usage_metadata: (stream as any).usage_metadata,
          };
        }

        const content = this.formatContent(response.content);
        if (onToken && iteration === 1) onToken(content);

        return {
          content,
          toolExecutions,
          tokenUsage: this.extractTokenUsage(response),
        };
      }

      // 执行工具
      logger.info(`Executing ${toolCalls.length} tool calls`, {
        tools: toolCalls.map((tc: any) => tc.name),
      });

      if (onToolCall) {
        onToolCall(
          toolCalls.map((tc: any) => ({
            id: tc.id,
            name: tc.name,
            args: tc.args,
          })),
        );
      }

      currentMessages.push(response);

      // 执行所有工具并收集结果
      for (const toolCall of toolCalls) {
        const execution = await this.executeTool(toolCall);
        toolExecutions.push(execution);

        const toolMessage = new ToolMessage({
          tool_call_id: toolCall.id,
          content: execution.error
            ? `Error: ${execution.error}`
            : execution.result,
        });
        currentMessages.push(toolMessage);
      }
    }

    // 达到最大迭代次数，让 LLM 生成最终响应
    logger.warn(
      "Max tool calling iterations reached, generating final response",
    );

    // 添加一条系统消息，要求 LLM 根据成功的结果生成回答
    currentMessages.push(
      new SystemMessage({
        content:
          "请根据上述工具调用的成功结果，为用户提供完整的回答。忽略任何失败的工具调用，只使用成功获取的数据。",
      }),
    );

    // 生成最终响应
    if (onToken) {
      const stream = await modelWithTools.stream(currentMessages);
      let streamContent = "";

      for await (const chunk of stream) {
        if (chunk.content) {
          const chunkContent = this.formatContent(chunk.content);
          streamContent += chunkContent;
          onToken(chunkContent);
        }
      }

      return {
        content: streamContent,
        toolExecutions,
        tokenUsage: this.extractTokenUsage(stream as any),
      };
    } else {
      const response = await modelWithTools.invoke(currentMessages);
      return {
        content: this.formatContent(response.content),
        toolExecutions,
        tokenUsage: this.extractTokenUsage(response),
      };
    }
  }

  /**
   * 聊天（非流式）- 支持 MCP 工具
   */
  async chat(options: {
    messages: any[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
    useMCPTools?: boolean;
  }): Promise<ChatResponse> {
    const {
      messages,
      model,
      temperature,
      maxTokens,
      useMCPTools = false,
    } = options;

    const client = this.createClient(model, temperature, maxTokens);
    const formattedMessages = this.formatMessages(messages);

    try {
      const modelWithTools =
        useMCPTools && this.mcpTools.length > 0
          ? client.bindTools(this.mcpTools)
          : client;

      const response = await modelWithTools.invoke(formattedMessages);
      const content = this.formatContent(response.content);
      const toolCalls = (response as any).tool_calls || [];

      return {
        content,
        toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
        finishReason: toolCalls.length > 0 ? "tool_calls" : "stop",
        tokenUsage: this.extractTokenUsage(response),
      };
    } catch (error: any) {
      logger.error("LLM chat failed", { error: error.message, model });
      throw error;
    }
  }

  /**
   * 流式聊天 - 支持 MCP 工具
   * 使用 ["messages", "tools"] 双模式：
   *   messages → token 级别流式输出
   *   tools    → 工具生命周期事件 (on_tool_start / on_tool_end / on_tool_error)
   */
  async streamChat(options: {
    messages: any[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
    useMCPTools?: boolean;
    tools?: any[];
    enableWebSearch?: boolean;
    onToken?: (token: string) => void;
    onToolCall?: (toolCalls: any[]) => void;
    onToolStart?: (name: string, input: any, toolCallId: string) => void;
    onToolEnd?: (name: string, output: any, toolCallId: string) => void;
    onToolError?: (name: string, error: any, toolCallId: string) => void;
  }): Promise<ChatResponse> {
    const {
      messages,
      model,
      temperature,
      maxTokens,
      useMCPTools = false,
      onToken,
      onToolStart,
      onToolEnd,
      onToolError,
    } = options;

    const client = this.createClient(model, temperature, maxTokens);
    const currentMessages = this.formatMessages(messages);

    try {
      const agent = createAgent({
        model: client,
        ...(useMCPTools ? { tools: this.mcpTools } : {}),
      });
      let content = "";
      const toolCalls: any[] = [];
      const result = await agent.stream(
        { messages: currentMessages },
        { streamMode: ["messages", "tools"] },
      );
      console.log(result);
      // TODO: 流式输出（待工具输出清洗问题解决后恢复）
      for await (const [mode, chunk] of result) {
        if (mode === "messages") {
          const [msgChunk] = chunk as [any, any];
          console.log(mode, msgChunk[Symbol.toStringTag]);
          // console.log(msgChunk._getType(), msgChunk?.content);
          if (msgChunk?.content && msgChunk[Symbol.toStringTag] === 'AIMessageChunk') {
            const token = this.formatContent(msgChunk.content);
            content += token;
            if (onToken) onToken(token);
          }
        } else if (mode === "tools") {
          switch (chunk.event) {
            case "on_tool_start":
              if (onToolStart)
                onToolStart(chunk.name, chunk.input, chunk.toolCallId ?? "");
              break;
            case "on_tool_end":
              toolCalls.push({
                name: chunk.name,
                output: chunk.output,
                toolCallId: chunk.toolCallId ?? "",
              });
              if (onToolEnd)
                onToolEnd(chunk.name, chunk.output, chunk.toolCallId ?? "");
              break;
            case "on_tool_error":
              if (onToolError)
                onToolError(chunk.name, chunk.error, chunk.toolCallId ?? "");
              break;
          }
        }
      }

      // const result = await agent.invoke({ messages: currentMessages });
      // const lastMessage = result.messages?.[result.messages.length - 1];
      // const content = this.formatContent(lastMessage?.content ?? "");
      // if (onToken) onToken(content);

      // console.log(result);

      return {
        content,
        toolCalls: undefined,
      };
    } catch (error: any) {
      logger.error("LLM stream chat failed", { error: error.message, model });
      throw error;
    }
  }

  /**
   * 获取 MCP 工具列表
   */
  getMCPTools() {
    return this.mcpTools;
  }

  /**
   * 检查 MCP 是否已初始化
   */
  isMCPInitialized() {
    return this.isInitialized;
  }
}

// 导出单例
export default new LLMService();
