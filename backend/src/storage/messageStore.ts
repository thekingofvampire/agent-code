/**
 * 消息存储（内存实现）
 * 提供消息的辅助查询和管理功能
 * 注意：主要消息数据存储在 conversationStore 中
 */

import { Message, MessageRole } from '../types/chat';
import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger';

/**
 * MessageStore 类
 * 提供消息创建和查询的辅助方法
 */
export class MessageStore {
  /**
   * 创建用户消息
   * @param content 消息内容
   * @param conversationId 对话 ID
   * @returns 用户消息对象
   */
  createUserMessage(content: string, conversationId: string): Message {
    const message: Message = {
      id: uuidv4(),
      role: MessageRole.USER,
      content,
      timestamp: Date.now(),
      conversationId
    };

    logger.debug('User message created', {
      id: message.id,
      conversationId
    });

    return message;
  }

  /**
   * 创建助手消息
   * @param content 消息内容
   * @param conversationId 对话 ID
   * @returns 助手消息对象
   */
  createAssistantMessage(content: string, conversationId: string): Message {
    const message: Message = {
      id: uuidv4(),
      role: MessageRole.ASSISTANT,
      content,
      timestamp: Date.now(),
      conversationId
    };

    logger.debug('Assistant message created', {
      id: message.id,
      conversationId
    });

    return message;
  }

  /**
   * 创建系统消息
   * @param content 消息内容
   * @param conversationId 对话 ID
   * @returns 系统消息对象
   */
  createSystemMessage(content: string, conversationId: string): Message {
    const message: Message = {
      id: uuidv4(),
      role: MessageRole.SYSTEM,
      content,
      timestamp: Date.now(),
      conversationId
    };

    logger.debug('System message created', {
      id: message.id,
      conversationId
    });

    return message;
  }

  /**
   * 创建空的助手消息（用于流式响应）
   * @param conversationId 对话 ID
   * @returns 空的助手消息对象
   */
  createEmptyAssistantMessage(conversationId: string): Message {
    return this.createAssistantMessage('', conversationId);
  }

  /**
   * 格式化消息内容
   * 清理和格式化消息文本
   * @param content 原始内容
   * @returns 格式化后的内容
   */
  formatContent(content: string): string {
    return content.trim();
  }

  /**
   * 验证消息内容
   * @param content 消息内容
   * @returns 验证结果
   */
  validateContent(content: string): {
    valid: boolean;
    error?: string;
  } {
    if (!content || typeof content !== 'string') {
      return { valid: false, error: 'Content must be a non-empty string' };
    }

    if (content.trim().length === 0) {
      return { valid: false, error: 'Content cannot be empty' };
    }

    if (content.length > 50000) {
      return { valid: false, error: 'Content is too long (max 50000 characters)' };
    }

    return { valid: true };
  }

  /**
   * 截断消息内容（用于日志）
   * @param content 消息内容
   * @param maxLength 最大长度
   * @returns 截断后的内容
   */
  truncateContent(content: string, maxLength: number = 100): string {
    if (content.length <= maxLength) {
      return content;
    }
    return content.substring(0, maxLength) + '...';
  }

  /**
   * 统计消息字数
   * @param content 消息内容
   * @returns 字数
   */
  countWords(content: string): number {
    return content.trim().split(/\s+/).length;
  }

  /**
   * 统计消息字符数
   * @param content 消息内容
   * @returns 字符数
   */
  countCharacters(content: string): number {
    return content.length;
  }
}

// 导出单例实例
export default new MessageStore();
