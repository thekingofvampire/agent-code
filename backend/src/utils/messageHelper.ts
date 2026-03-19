/**
 * 消息辅助工具
 * 提供消息创建的辅助方法
 */

import { v4 as uuidv4 } from 'uuid';
import { Message, MessageRole } from '../types/chat';

/**
 * 创建用户消息
 */
export function createUserMessage(content: string, conversationId: string): Message {
  return {
    id: uuidv4(),
    role: MessageRole.USER,
    content,
    timestamp: Date.now(),
    conversationId
  };
}

/**
 * 创建助手消息
 */
export function createAssistantMessage(content: string, conversationId: string): Message {
  return {
    id: uuidv4(),
    role: MessageRole.ASSISTANT,
    content,
    timestamp: Date.now(),
    conversationId
  };
}

/**
 * 创建系统消息
 */
export function createSystemMessage(content: string, conversationId: string): Message {
  return {
    id: uuidv4(),
    role: MessageRole.SYSTEM,
    content,
    timestamp: Date.now(),
    conversationId
  };
}
