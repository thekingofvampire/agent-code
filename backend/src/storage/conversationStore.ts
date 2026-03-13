/**
 * 对话存储（内存实现）
 * 提供对话的 CRUD 操作
 * 注意：这是临时的内存存储实现，生产环境应使用数据库
 */

import { v4 as uuidv4 } from 'uuid';
import { Conversation } from '../types/conversation';
import { Message, MessageRole } from '../types/chat';
import logger from '../utils/logger';

/**
 * ConversationStore 类
 * 管理对话的内存存储
 */
export class ConversationStore {
  /**
   * 对话存储
   * conversationId -> Conversation
   */
  private conversations: Map<string, Conversation> = new Map();

  /**
   * 创建新对话
   * @param title 对话标题
   * @param model 使用的模型
   * @returns 新创建的对话
   */
  createConversation(title: string = 'New Chat', model?: string): Conversation {
    const conversation: Conversation = {
      id: uuidv4(),
      title,
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      model
    };

    this.conversations.set(conversation.id, conversation);

    logger.info(`Conversation created`, {
      id: conversation.id,
      title: conversation.title
    });

    return conversation;
  }

  /**
   * 获取对话
   * @param conversationId 对话 ID
   * @returns 对话对象，如果不存在则返回 null
   */
  getConversation(conversationId: string): Conversation | null {
    return this.conversations.get(conversationId) || null;
  }

  /**
   * 获取所有对话
   * @returns 对话列表
   */
  getAllConversations(): Conversation[] {
    return Array.from(this.conversations.values())
      .sort((a, b) => b.updatedAt - a.updatedAt); // 按更新时间倒序
  }

  /**
   * 更新对话
   * @param conversationId 对话 ID
   * @param updates 更新内容
   * @returns 更新后的对话，如果不存在则返回 null
   */
  updateConversation(
    conversationId: string,
    updates: Partial<Omit<Conversation, 'id' | 'createdAt'>>
  ): Conversation | null {
    const conversation = this.conversations.get(conversationId);

    if (!conversation) {
      return null;
    }

    const updatedConversation: Conversation = {
      ...conversation,
      ...updates,
      updatedAt: Date.now()
    };

    this.conversations.set(conversationId, updatedConversation);

    logger.info(`Conversation updated`, {
      id: conversationId
    });

    return updatedConversation;
  }

  /**
   * 删除对话
   * @param conversationId 对话 ID
   * @returns 是否删除成功
   */
  deleteConversation(conversationId: string): boolean {
    const result = this.conversations.delete(conversationId);

    if (result) {
      logger.info(`Conversation deleted`, {
        id: conversationId
      });
    }

    return result;
  }

  /**
   * 添加消息到对话
   * @param conversationId 对话 ID
   * @param message 消息对象
   * @returns 更新后的对话，如果不存在则返回 null
   */
  addMessage(conversationId: string, message: Message): Conversation | null {
    const conversation = this.conversations.get(conversationId);

    if (!conversation) {
      return null;
    }

    conversation.messages.push(message);
    conversation.updatedAt = Date.now();

    logger.debug(`Message added to conversation`, {
      conversationId,
      messageId: message.id,
      role: message.role
    });

    return conversation;
  }

  /**
   * 获取对话的消息列表
   * @param conversationId 对话 ID
   * @returns 消息列表，如果对话不存在则返回空数组
   */
  getMessages(conversationId: string): Message[] {
    const conversation = this.conversations.get(conversationId);
    return conversation?.messages || [];
  }

  /**
   * 清除对话历史消息
   * @param conversationId 对话 ID
   * @returns 是否清除成功
   */
  clearMessages(conversationId: string): boolean {
    const conversation = this.conversations.get(conversationId);

    if (!conversation) {
      return false;
    }

    conversation.messages = [];
    conversation.updatedAt = Date.now();

    logger.info(`Conversation messages cleared`, {
      id: conversationId
    });

    return true;
  }

  /**
   * 检查对话是否存在
   * @param conversationId 对话 ID
   * @returns 是否存在
   */
  exists(conversationId: string): boolean {
    return this.conversations.has(conversationId);
  }

  /**
   * 获取对话数量
   * @returns 对话数量
   */
  getCount(): number {
    return this.conversations.size;
  }

  /**
   * 清空所有对话（仅用于测试）
   */
  clear(): void {
    this.conversations.clear();
    logger.warn('All conversations cleared');
  }
}

// 导出单例实例
export default new ConversationStore();
