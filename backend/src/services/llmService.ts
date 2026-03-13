/**
 * LLM 服务 - 简化版
 * 直接使用 LangChain，集成 MCP 工具支持
 */

import { ChatOpenAI } from '@langchain/openai';
import { MultiServerMCPClient } from '@langchain/mcp-adapters';
import { SocksProxyAgent } from 'socks-proxy-agent';
import nodeFetch, { RequestInfo, RequestInit } from 'node-fetch';
import { HumanMessage, SystemMessage, AIMessage, ToolMessage } from '@langchain/core/messages';
import { EventEmitter } from 'events';
import logger from '../utils/logger';
import { getEnv } from '../config';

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
      apiKey: getEnv('POE_API_KEY'),
      configuration: {
        baseURL: getEnv('POE_BASE_URL', 'https://api.poe.com/v1')
      }
    };

    this.setupProxy();
    logger.info('LLM service initialized');
  }

  /**
   * 配置代理
   */
  private setupProxy() {
    const socksProxy = process.env.SOCKS_PROXY;
    if (!socksProxy) return;

    const socksAgent = new SocksProxyAgent(socksProxy);
    this.baseConfig.configuration.fetch = async (url: RequestInfo | URL, init?: RequestInit) => {
      return nodeFetch(url as any, {
        ...init,
        agent: socksAgent,
        timeout: 60000
      } as any);
    };
    logger.info('SOCKS proxy configured', { proxy: socksProxy });
  }

  /**
   * 创建 LLM 客户端实例
   */
  private createClient(model?: string, temperature?: number, maxTokens?: number): ChatOpenAI {
    return new ChatOpenAI({
      ...this.baseConfig,
      model: model || getEnv('DEFAULT_MODEL', 'Claude-3.5-Sonnet'),
      temperature: temperature ?? 0.7,
      maxTokens: maxTokens ?? 2000,
      timeout: 120000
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
      totalTokens: response.usage_metadata.total_tokens || 0
    };
  }

  /**
   * 格式化响应内容
   */
  private formatContent(content: any): string {
    return typeof content === 'string' ? content : JSON.stringify(content);
  }

  /**
   * 初始化 MCP 客户端
   */
  async initializeMCP(mcpServersConfig: any) {
    if (this.isInitialized) {
      logger.info('MCP client already initialized');
      return;
    }

    if (!mcpServersConfig || Object.keys(mcpServersConfig).length === 0) {
      logger.info('No MCP servers configured');
      this.isInitialized = true;
      return;
    }

    try {
      this.mcpClient = new MultiServerMCPClient(mcpServersConfig);
      this.mcpTools = await this.mcpClient.getTools();
      
      logger.info(`✅ Loaded ${this.mcpTools.length} MCP tools`);
      this.mcpTools.forEach(t => logger.info(`  - ${t.name}`));
      
      this.isInitialized = true;
    } catch (error: any) {
      logger.error('Failed to initialize MCP client', { error: error.message });
      throw error;
    }
  }

  /**
   * 关闭 MCP 客户端
   */
  async closeMCP() {
    if (this.mcpClient) {
      await this.mcpClient.close();
      logger.info('MCP client closed');
    }
  }

  /**
   * 格式化消息
   */
  private formatMessages(messages: any[]): any[] {
    return messages.map(msg => {
      if (msg.role === 'tool') {
        return new ToolMessage({ content: msg.content, tool_call_id: msg.tool_call_id });
      }
      if (msg.tool_calls) {
        return new AIMessage({ content: msg.content || '', additional_kwargs: { tool_calls: msg.tool_calls } });
      }
      if (msg.role === 'system') return new SystemMessage(msg.content);
      if (msg.role === 'user') return new HumanMessage(msg.content);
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
        throw new Error('Tool not found');
      }

      logger.info(`Invoking tool: ${toolCall.name}`, { args: toolCall.args });
      const output = await tool.invoke(toolCall.args);
      const result = this.formatContent(output);
      const duration = Date.now() - startMs;

      logger.info(`Tool result: ${toolCall.name}`, { 
        output: result.substring(0, 200),
        duration,
        resultLength: result.length
      });

      return {
        toolName: toolCall.name,
        args: toolCall.args,
        result,
        startTime,
        endTime: new Date().toISOString(),
        duration
      };
    } catch (error: any) {
      logger.error(`Tool execution failed: ${toolCall.name}`, { error: error.message });
      
      return {
        toolName: toolCall.name,
        args: toolCall.args,
        result: '',
        startTime,
        endTime: new Date().toISOString(),
        duration: Date.now() - startMs,
        error: error.message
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
    onToolCall?: (toolCalls: any[]) => void
  ): Promise<ChatResponse> {
    const toolExecutions: ToolExecution[] = [];
    const maxIterations = 5;
    let iteration = 0;

    while (iteration < maxIterations) {
      iteration++;
      logger.info(`Tool calling iteration ${iteration}`, { messageCount: currentMessages.length });

      // 调用 LLM
      let response = await modelWithTools.invoke(currentMessages);
      const toolCalls = (response as any).tool_calls || [];

      // 如果没有工具调用，返回最终结果
      if (toolCalls.length === 0) {
        // 如果是工具执行后的迭代，使用流式输出
        if (iteration > 1 && onToken) {
          logger.info('No more tool calls, using stream for final analysis');
          const stream = await modelWithTools.stream(currentMessages);
          let streamContent = '';

          for await (const chunk of stream) {
            if (chunk.content) {
              const chunkContent = this.formatContent(chunk.content);
              streamContent += chunkContent;
              onToken(chunkContent);
            }
          }

          response = { content: streamContent, tool_calls: [], usage_metadata: (stream as any).usage_metadata };
        }

        const content = this.formatContent(response.content);
        if (onToken && iteration === 1) onToken(content);

        return {
          content,
          toolExecutions,
          tokenUsage: this.extractTokenUsage(response)
        };
      }

      // 执行工具
      logger.info(`Executing ${toolCalls.length} tool calls`, { tools: toolCalls.map((tc: any) => tc.name) });
      
      if (onToolCall) {
        onToolCall(toolCalls.map((tc: any) => ({ id: tc.id, name: tc.name, args: tc.args })));
      }

      currentMessages.push(response);

      // 执行所有工具并收集结果
      for (const toolCall of toolCalls) {
        const execution = await this.executeTool(toolCall);
        toolExecutions.push(execution);

        const toolMessage = new ToolMessage({
          tool_call_id: toolCall.id,
          content: execution.error ? `Error: ${execution.error}` : execution.result
        });
        currentMessages.push(toolMessage);
      }
    }

    // 达到最大迭代次数，让 LLM 生成最终响应
    logger.warn('Max tool calling iterations reached, generating final response');
    
    // 添加一条系统消息，要求 LLM 根据成功的结果生成回答
    currentMessages.push(new SystemMessage({
      content: '请根据上述工具调用的成功结果，为用户提供完整的回答。忽略任何失败的工具调用，只使用成功获取的数据。'
    }));
    
    // 生成最终响应
    if (onToken) {
      const stream = await modelWithTools.stream(currentMessages);
      let streamContent = '';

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
        tokenUsage: this.extractTokenUsage(stream as any)
      };
    } else {
      const response = await modelWithTools.invoke(currentMessages);
      return {
        content: this.formatContent(response.content),
        toolExecutions,
        tokenUsage: this.extractTokenUsage(response)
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
    const { messages, model, temperature, maxTokens, useMCPTools = false } = options;

    const client = this.createClient(model, temperature, maxTokens);
    const formattedMessages = this.formatMessages(messages);

    try {
      const modelWithTools = useMCPTools && this.mcpTools.length > 0 
        ? client.bindTools(this.mcpTools) 
        : client;
      
      const response = await modelWithTools.invoke(formattedMessages);
      const content = this.formatContent(response.content);
      const toolCalls = (response as any).tool_calls || [];

      return {
        content,
        toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
        finishReason: toolCalls.length > 0 ? 'tool_calls' : 'stop',
        tokenUsage: this.extractTokenUsage(response)
      };
    } catch (error: any) {
      logger.error('LLM chat failed', { error: error.message, model });
      throw error;
    }
  }

  /**
   * 流式聊天 - 支持 MCP 工具
   */
  async streamChat(options: {
    messages: any[];
    model?: string;
    temperature?: number;
    maxTokens?: number;
    useMCPTools?: boolean;
    enableWebSearch?: boolean;
    onToken?: (token: string) => void;
    onToolCall?: (toolCalls: any[]) => void;
  }): Promise<ChatResponse> {
    const { messages, model, temperature, maxTokens, useMCPTools = false, enableWebSearch = false, onToken, onToolCall } = options;

    const client = this.createClient(model, temperature, maxTokens);
    const currentMessages = this.formatMessages(messages);

    try {
      // 如果启用 MCP 工具，处理工具调用循环
      if (useMCPTools && this.mcpTools.length > 0) {
        const modelWithTools = client.bindTools(this.mcpTools);
        return await this.handleToolCallingLoop(modelWithTools, currentMessages, onToken, onToolCall);
      }

      // 不使用工具时，直接流式输出
      const stream = await client.stream(currentMessages);
      let content = '';
      let toolCalls: any[] = [];

      for await (const chunk of stream) {
        if (chunk.content) {
          const chunkContent = this.formatContent(chunk.content);
          content += chunkContent;
          if (onToken) onToken(chunkContent);
        }

        const chunkToolCalls = (chunk as any).tool_calls || [];
        if (chunkToolCalls.length > 0) {
          toolCalls = chunkToolCalls;
          if (onToolCall) {
            onToolCall(toolCalls.map((tc: any) => ({ id: tc.id, name: tc.name, args: tc.args })));
          }
        }
      }

      return {
        content,
        toolCalls: toolCalls.length > 0 ? toolCalls : undefined,
        tokenUsage: this.extractTokenUsage(stream as any)
      };
    } catch (error: any) {
      logger.error('LLM stream chat failed', { error: error.message, model });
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
