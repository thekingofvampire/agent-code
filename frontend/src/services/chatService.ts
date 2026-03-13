/**
 * 聊天服务
 * 封装所有聊天相关的 API 调用
 */

import api from './api';
import {
  CreateConversationRequest,
  CreateConversationResponse,
  GetConversationsResponse,
  GetConversationResponse,
  ClearHistoryRequest,
  ClearHistoryResponse,
  GetModelsResponse,
} from '../types/api';

export class ChatService {
  /**
   * 创建新对话
   */
  async createConversation(request: CreateConversationRequest): Promise<CreateConversationResponse> {
    return api.post('/chat/new', request) as Promise<CreateConversationResponse>;
  }

  /**
   * 获取对话列表
   */
  async getConversations(): Promise<GetConversationsResponse> {
    return api.get('/chat/conversations') as Promise<GetConversationsResponse>;
  }

  /**
   * 获取对话详情（不含消息）
   */
  async getConversation(id: string): Promise<GetConversationResponse> {
    return api.get(`/chat/conversations/${id}`) as Promise<GetConversationResponse>;
  }

  /**
   * 获取对话的消息列表
   */
  async getConversationMessages(id: string): Promise<{ success: boolean; messages: any[] }> {
    return api.get(`/chat/conversations/${id}/messages`) as Promise<{ success: boolean; messages: any[] }>;
  }

  /**
   * 清除对话历史
   */
  async clearHistory(request: ClearHistoryRequest): Promise<ClearHistoryResponse> {
    return api.post('/chat/clear', request) as Promise<ClearHistoryResponse>;
  }

  /**
   * 删除对话
   */
  async deleteConversation(id: string): Promise<void> {
    await api.delete(`/chat/conversations/${id}`);
  }

  /**
   * 获取可用模型列表
   */
  async getModels(): Promise<GetModelsResponse> {
    return api.get('/models') as Promise<GetModelsResponse>;
  }
}

export default new ChatService();
