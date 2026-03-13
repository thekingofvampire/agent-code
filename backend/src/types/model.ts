/**
 * AI 模型相关的 TypeScript 类型定义
 * 定义模型配置、参数、回调函数等
 */

import { Message } from './chat';

/**
 * 模型提供商枚举
 */
export enum ModelProvider {
  POE = 'poe'
}

/**
 * 模型配置接口
 */
export interface ModelConfig {
  provider: ModelProvider;
  apiKey: string;
  model: string;
  baseURL?: string;
}

/**
 * 模型参数接口
 */
export interface ModelParams {
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  topK?: number;
  systemPrompt?: string;
}

/**
 * 流式回调函数类型
 */
export type StreamCallback = (chunk: string) => void;

/**
 * 模型信息接口
 */
export interface ModelInfo {
  provider: ModelProvider;
  model: string;
  displayName: string;
  description: string;
  maxTokens: number;
  supportStreaming: boolean;
}

/**
 * 可用模型列表响应接口
 */
export interface AvailableModelsResponse {
  success: boolean;
  models: ModelInfo[];
  error?: string;
}

/**
 * Token 使用统计
 */
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/**
 * 聊天响应接口
 */
export interface ChatResponse {
  content: string;
  tokenUsage?: TokenUsage;
  toolCalls?: ToolCall[];  // 模型请求的工具调用
  finishReason?: 'stop' | 'tool_calls' | 'length';  // 完成原因
}

/**
 * 工具定义接口（OpenAI Function Calling 格式）
 */
// export interface Tool {
//   type: 'function';
//   function: {
//     name: string;
//     description: string;
//     parameters: {
//       type: 'object';
//       properties: Record<string, any>;
//       required?: string[];
//     };
//   };
// }

/**
 * 工具调用结果
 */
export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

/**
 * 聊天选项接口
 */
export interface ChatOptions {
  messages: Message[];
  params?: ModelParams;
  onChunk?: StreamCallback;
  tools?: any[];  // 可用工具列表
  tool_choice?: string,
}
