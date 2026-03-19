/**
 * API 相关的 TypeScript 类型定义
 */

import { Conversation, ModelInfo } from './chat';

/**
 * API 响应基础接口
 */
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * API 错误类
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * 创建对话响应
 */
export interface CreateConversationResponse {
  success: boolean;
  conversation: Conversation;
}

/**
 * 获取对话列表响应
 */
export interface GetConversationsResponse {
  success: boolean;
  conversations: Conversation[];
}

/**
 * 获取对话详情响应
 */
export interface GetConversationResponse {
  success: boolean;
  conversation: Conversation;
}

/**
 * 清除历史响应
 */
export interface ClearHistoryResponse {
  success: boolean;
  message: string;
}

/**
 * 获取模型列表响应
 */
export interface GetModelsResponse {
  success: boolean;
  models: ModelInfo[];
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
 * SSE 事件数据
 */
export interface SSEEventData {
  type: 'intent' | 'plan' | 'execute' | 'token' | 'done' | 'error' | 'tool_call' | 'tool_result' | 'token_usage' | 'tool_start' | 'tool_end' | 'tool_error';
  content?: string;
  message?: string;
  metadata?: Record<string, any>;
  tools?: any[];
  usage?: {
    intent?: TokenUsage;
    cognitivePlan?: TokenUsage;
    plan?: TokenUsage;
    execute?: TokenUsage;
    total?: TokenUsage;
  };
  // 工具生命周期字段
  name?: string;
  input?: any;
  output?: any;
  error?: string;
  toolCallId?: string;
}

/**
 * 创建对话请求
 */
export interface CreateConversationRequest {
  title?: string;
  model?: string;
}

/**
 * 清除历史请求
 */
export interface ClearHistoryRequest {
  conversationId: string;
}

/**
 * 分页参数接口
 */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/**
 * 分页响应接口
 */
export interface PaginatedResponse<T> extends APIResponse<T> {
  total: number;
  page: number;
  pageSize: number;
}
