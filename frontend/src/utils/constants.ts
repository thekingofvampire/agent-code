/**
 * 应用常量
 */

/**
 * API 配置
 */
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:3001',
  PREFIX: process.env.REACT_APP_API_PREFIX || '/api',
  TIMEOUT: 60000 // 60 秒
};

/**
 * 应用配置
 */
export const APP_CONFIG = {
  NAME: process.env.REACT_APP_NAME || 'AgentCode Chat',
  VERSION: process.env.REACT_APP_VERSION || '1.0.0'
};

/**
 * 本地存储键
 */
export const STORAGE_KEYS = {
  CURRENT_CONVERSATION_ID: 'currentConversationId',
  THEME: 'theme',
  USER_PREFERENCES: 'userPreferences'
};

/**
 * 默认值
 */
export const DEFAULTS = {
  CONVERSATION_TITLE: 'New Chat',
  MODEL: 'claude-sonnet-4.5',
  PAGE_SIZE: 20
};

/**
 * UI 常量
 */
export const UI_CONSTANTS = {
  SIDEBAR_WIDTH: 280,
  MESSAGE_INPUT_HEIGHT: 100,
  TYPING_INDICATOR_DELAY: 500 // 毫秒
};

/**
 * 错误消息
 */
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  API_ERROR: 'An error occurred while communicating with the server.',
  INVALID_INPUT: 'Please enter a valid message.',
  CONVERSATION_NOT_FOUND: 'Conversation not found.',
  MODEL_NOT_AVAILABLE: 'The selected model is not available.'
};

/**
 * Agent 步骤常量
 */
export const AGENT_STEPS = {
  INTENT: 'intent',
  PLAN: 'plan',
  EXECUTE: 'execute',
  RESPONSE: 'response',
} as const;

/**
 * Agent 步骤标签
 */
export const AGENT_STEP_LABELS: Record<string, string> = {
  intent: '意图识别',
  plan: '生成计划',
  execute: '执行',
  response: '响应',
};

/**
 * Agent 步骤颜色
 */
export const AGENT_STEP_COLORS: Record<string, string> = {
  intent: '#1890ff',
  plan: '#faad14',
  execute: '#52c41a',
  response: '#722ed1',
};
