/**
 * 验证器工具类
 * 提供通用的数据验证函数
 */

import { ChatRequest } from '../types/chat';
import { ModelParams } from '../types/model';

/**
 * 验证聊天请求
 * @param data 请求数据
 * @returns 验证结果
 */
export function validateChatRequest(data: any): {
  valid: boolean;
  error?: string;
  data?: ChatRequest;
} {
  if (!data) {
    return { valid: false, error: 'Request data is required' };
  }

  if (!data.message || typeof data.message !== 'string') {
    return { valid: false, error: 'Message is required and must be a string' };
  }

  if (data.message.trim().length === 0) {
    return { valid: false, error: 'Message cannot be empty' };
  }

  if (data.message.length > 10000) {
    return { valid: false, error: 'Message is too long (max 10000 characters)' };
  }

  if (!data.conversationId || typeof data.conversationId !== 'string') {
    return { valid: false, error: 'Conversation ID is required' };
  }

  return {
    valid: true,
    data: {
      message: data.message.trim(),
      conversationId: data.conversationId,
      model: data.model || undefined
    }
  };
}

/**
 * 验证模型参数
 * @param params 模型参数
 * @returns 验证结果
 */
export function validateModelParams(params: any): {
  valid: boolean;
  error?: string;
  data?: ModelParams;
} {
  if (!params) {
    return { valid: true, data: {} };
  }

  const result: ModelParams = {};

  // 验证 temperature
  if (params.temperature !== undefined) {
    if (typeof params.temperature !== 'number') {
      return { valid: false, error: 'Temperature must be a number' };
    }
    if (params.temperature < 0 || params.temperature > 2) {
      return { valid: false, error: 'Temperature must be between 0 and 2' };
    }
    result.temperature = params.temperature;
  }

  // 验证 maxTokens
  if (params.maxTokens !== undefined) {
    if (typeof params.maxTokens !== 'number' || !Number.isInteger(params.maxTokens)) {
      return { valid: false, error: 'Max tokens must be an integer' };
    }
    if (params.maxTokens < 1 || params.maxTokens > 100000) {
      return { valid: false, error: 'Max tokens must be between 1 and 100000' };
    }
    result.maxTokens = params.maxTokens;
  }

  // 验证 topP
  if (params.topP !== undefined) {
    if (typeof params.topP !== 'number') {
      return { valid: false, error: 'Top P must be a number' };
    }
    if (params.topP < 0 || params.topP > 1) {
      return { valid: false, error: 'Top P must be between 0 and 1' };
    }
    result.topP = params.topP;
  }

  // 验证 topK
  if (params.topK !== undefined) {
    if (typeof params.topK !== 'number' || !Number.isInteger(params.topK)) {
      return { valid: false, error: 'Top K must be an integer' };
    }
    if (params.topK < 1) {
      return { valid: false, error: 'Top K must be greater than 0' };
    }
    result.topK = params.topK;
  }

  // 验证 systemPrompt
  if (params.systemPrompt !== undefined) {
    if (typeof params.systemPrompt !== 'string') {
      return { valid: false, error: 'System prompt must be a string' };
    }
    result.systemPrompt = params.systemPrompt;
  }

  return { valid: true, data: result };
}

/**
 * 验证对话 ID
 * @param conversationId 对话 ID
 * @returns 是否有效
 */
export function isValidConversationId(conversationId: string): boolean {
  return typeof conversationId === 'string' && conversationId.length > 0;
}

/**
 * 验证插件 ID
 * @param pluginId 插件 ID
 * @returns 是否有效
 */
export function isValidPluginId(pluginId: string): boolean {
  return typeof pluginId === 'string' && /^[\w\-\.]+$/.test(pluginId);
}

/**
 * 清理和转义用户输入
 * @param input 用户输入
 * @returns 清理后的输入
 */
export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}
