/**
 * 对话服务层
 * 提供对话管理的业务逻辑
 * 使用数据库持久化存储
 */

import { ConversationRepository, MessageRepository } from '../database';
import { Conversation } from '../types/conversation';
import { Message } from '../types/chat';
import logger from '../utils/logger';
import { v4 as uuidv4 } from 'uuid';

/**
 * ConversationService 类
 * 封装对话相关的业务逻辑
 */
export class ConversationService {
  /**
   * 创建新对话
   * @param title 对话标题（可选）
   * @param model 使用的模型（可选）
   * @returns 新创建的对话
   */
  async createConversation(title?: string, model?: string): Promise<Conversation> {
    try {
      const conversation = await ConversationRepository.create({
        id: uuidv4(),
        title: title || `Chat ${Date.now()}`,
        metadata: model ? { model } : {},
        status: 'active',
      });

      logger.info('New conversation created', {
        id: conversation.id,
        title: conversation.title,
        model
      });

      return this.mapToConversationType(conversation);
    } catch (error: any) {
      logger.error('Failed to create conversation', {
        error: error.message
      });
      throw new Error(`Failed to create conversation: ${error.message}`);
    }
  }

  /**
   * 获取对话
   * @param conversationId 对话 ID
   * @returns 对话对象
   */
  async getConversation(conversationId: string): Promise<Conversation> {
    const conversation = await ConversationRepository.findByIdWithoutMessages(conversationId);

    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    return this.mapToConversationType(conversation);
  }

  /**
   * 获取对话及其消息
   * @param conversationId 对话 ID
   * @returns 对话对象（包含消息）
   */
  async getConversationWithMessages(conversationId: string): Promise<Conversation> {
    const conversation = await ConversationRepository.findById(conversationId);

    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    // 获取消息列表
    const messages = await this.getMessages(conversationId);

    return {
      ...this.mapToConversationType(conversation),
      messages,
    };
  }

  /**
   * 获取所有对话
   * @returns 对话列表
   */
  async getAllConversations(): Promise<Conversation[]> {
    try {
      const { conversations } = await ConversationRepository.findAll({
        status: 'active',
        limit: 100,
      });
      return conversations.map(c => this.mapToConversationType(c));
    } catch (error: any) {
      logger.error('Failed to get all conversations', {
        error: error.message
      });
      throw new Error(`Failed to get conversations: ${error.message}`);
    }
  }

  /**
   * 更新对话标题
   * @param conversationId 对话 ID
   * @param title 新标题
   * @returns 更新后的对话
   */
  async updateTitle(conversationId: string, title: string): Promise<Conversation> {
    const conversation = await ConversationRepository.update(conversationId, {
      title
    });

    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    logger.info('Conversation title updated', {
      id: conversationId,
      title
    });

    return this.mapToConversationType(conversation);
  }

  /**
   * 删除对话
   * @param conversationId 对话 ID
   * @returns 是否删除成功
   */
  async deleteConversation(conversationId: string): Promise<boolean> {
    const result = await ConversationRepository.softDelete(conversationId);

    if (!result) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    logger.info('Conversation deleted', {
      id: conversationId
    });

    return true;
  }

  /**
   * 添加用户消息
   * @param conversationId 对话 ID
   * @param content 消息内容
   * @returns 添加的消息
   */
  async addUserMessage(conversationId: string, content: string): Promise<Message> {
    // 验证对话是否存在
    const conversation = await ConversationRepository.findById(conversationId);
    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    // 创建并保存消息
    const message = await MessageRepository.create({
      conversationId,
      role: 'user',
      content: content.trim(),
    });

    logger.info('User message added', {
      conversationId,
      messageId: message.id,
      contentLength: message.content.length
    });

    return this.mapToMessageType(message);
  }

  /**
   * 添加助手消息
   * @param conversationId 对话 ID
   * @param content 消息内容
   * @returns 添加的消息
   */
  async addAssistantMessage(conversationId: string, content: string): Promise<Message> {
    // 验证对话是否存在
    const conversation = await ConversationRepository.findById(conversationId);
    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    // 创建并保存消息
    const message = await MessageRepository.create({
      conversationId,
      role: 'assistant',
      content: content.trim(),
    });

    logger.info('Assistant message added', {
      conversationId,
      messageId: message.id,
      contentLength: message.content.length
    });

    return this.mapToMessageType(message);
  }

  /**
   * 获取对话的消息列表
   * @param conversationId 对话 ID
   * @returns 消息列表
   */
  async getMessages(conversationId: string): Promise<Message[]> {
    // 验证对话是否存在
    const conversation = await ConversationRepository.findById(conversationId);
    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    const messages = await MessageRepository.findByConversationId(conversationId);
    return messages.map(m => this.mapToMessageType(m));
  }

  /**
   * 清除对话历史
   * @param conversationId 对话 ID
   * @returns 是否清除成功
   */
  async clearHistory(conversationId: string): Promise<boolean> {
    const count = await MessageRepository.deleteByConversationId(conversationId);

    logger.info('Conversation history cleared', {
      id: conversationId,
      deletedCount: count
    });

    return count > 0;
  }

  /**
   * 检查对话是否存在
   * @param conversationId 对话 ID
   * @returns 是否存在
   */
  async exists(conversationId: string): Promise<boolean> {
    const conversation = await ConversationRepository.findById(conversationId);
    return conversation !== null;
  }

  /**
   * 获取对话统计信息
   * @param conversationId 对话 ID
   * @returns 统计信息
   */
  async getStats(conversationId: string): Promise<{
    messageCount: number;
    totalCharacters: number;
    totalWords: number;
  }> {
    const messages = await this.getMessages(conversationId);

    const stats = {
      messageCount: messages.length,
      totalCharacters: 0,
      totalWords: 0
    };

    for (const message of messages) {
      stats.totalCharacters += message.content.length;
      stats.totalWords += message.content.split(/\s+/).length;
    }

    return stats;
  }

  /**
   * 映射数据库实体到类型
   */
  private mapToConversationType(entity: any): Conversation {
    return {
      id: entity.id,
      title: entity.title || '',
      model: entity.metadata?.model,
      messages: [],
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  /**
   * 映射消息实体到类型
   */
  private mapToMessageType(entity: any): Message {
    return {
      id: entity.id,
      conversationId: entity.conversationId,
      role: entity.role,
      content: entity.content,
      timestamp: entity.createdAt.getTime(),
    };
  }
}

// 导出单例实例
export default new ConversationService();
