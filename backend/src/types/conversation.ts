/**
 * 对话相关的 TypeScript 类型定义
 */

import { Message } from './chat';

/**
 * 对话接口
 */
export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model?: string;
}

/**
 * 创建对话请求接口
 */
export interface CreateConversationRequest {
  title?: string;
  model?: string;
}

/**
 * 对话列表响应接口
 */
export interface ConversationListResponse {
  success: boolean;
  conversations: Conversation[];
  error?: string;
}

/**
 * 对话详情响应接口
 */
export interface ConversationDetailResponse {
  success: boolean;
  conversation?: Conversation;
  error?: string;
}
