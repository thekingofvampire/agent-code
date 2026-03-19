/**
 * 聊天相关的 TypeScript 类型定义
 */

/**
 * 消息角色类型
 */
export type MessageRole = 'user' | 'assistant' | 'system';

/**
 * Agent 步骤类型
 */
export type AgentStep = 'intent' | 'plan' | 'execute' | 'response';

/**
 * Token 使用统计
 */
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/**
 * 工具调用记录
 */
export interface ToolCallRecord {
  name: string;
  input?: any;
  output?: any;
  error?: string;
  toolCallId: string;
  status: 'running' | 'done' | 'error';
}

/**
 * 消息接口
 */
export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  step?: AgentStep;
  metadata?: Record<string, any>;
  tokenUsage?: {
    intent?: TokenUsage;
    cognitivePlan?: TokenUsage;
    plan?: TokenUsage;
    execute?: TokenUsage;
    total?: TokenUsage;
  };
  toolCalls?: ToolCallRecord[];
}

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
 * 模型信息接口
 */
export interface ModelInfo {
  provider: string;
  model: string;
  displayName: string;
  description: string;
  maxTokens: number;
  supportStreaming: boolean;
}

/**
 * 流式消息块接口
 */
export interface StreamChunk {
  step: AgentStep;
  content: string;
  metadata?: Record<string, any>;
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
 * 聊天响应接口
 */
export interface ChatResponse {
  success: boolean;
  message?: Message;
  error?: string;
}

/**
 * 聊天状态接口
 */
export interface ChatState {
  // 当前对话 ID
  currentConversationId: string | null;
  // 所有消息（按对话 ID 组织）
  messages: Record<string, Message[]>;
  // 是否正在流式接收
  isStreaming: boolean;
  // 当前流式消息 ID
  streamingMessageId: string | null;
  // 当前流式步骤
  currentStep: AgentStep | null;
  // 错误信息
  error: string | null;
  // 加载状态
  isLoading: boolean;
}

/**
 * 对话状态接口
 */
export interface ConversationState {
  // 所有对话列表
  conversations: Conversation[];
  // 当前激活的对话 ID
  activeId: string | null;
  // 加载状态
  isLoading: boolean;
  // 错误信息
  error: string | null;
  // 是否已初始化（防止重复加载）
  isInitialized: boolean;
  // 是否正在请求中（防止并发请求）
  isFetching: boolean;
}

/**
 * 发送消息选项
 */
export interface SendMessageOptions {
  conversationId: string;
  message: string;
  model?: string;
}
