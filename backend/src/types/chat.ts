/**
 * 聊天相关的 TypeScript 类型定义
 * 定义消息、对话等核心数据结构
 */

/**
 * 消息角色枚举
 */
export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system'
}

/**
 * 消息接口
 */
export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  conversationId: string;
}

/**
 * 聊天请求接口
 */
export interface ChatRequest {
  conversationId: string;
  message: string;
  model?: string;
}

/**
 * 流式数据块接口
 */
export interface StreamChunk {
  content: string;
  done?: boolean;
}

/**
 * 聊天响应接口
 */
export interface ChatResponse {
  success: boolean;
  message?: Message;
  error?: string;
}
