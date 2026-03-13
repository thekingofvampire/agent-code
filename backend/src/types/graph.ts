/**
 * LangGraph 状态类型定义
 */

/**
 * Confidence 级别枚举
 */
export enum ConfidenceLevel {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

/**
 * 任务复杂度枚举
 */
export enum TaskComplexity {
  SIMPLE = 'simple',      // 简单任务，直接执行或简单规划
  MODERATE = 'moderate',  // 中等复杂度，需要标准规划
  COMPLEX = 'complex'     // 复杂任务，需要认知规划（cognitivePlan）
}

/**
 * Token 使用统计
 */
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/**
 * Agent 图的状态
 */
export interface AgentState {
  // 用户输入
  userMessage: string;

  // 对话 ID
  conversationId: string;

  // Intent 识别结果
  intent?: string;
  confidence?: ConfidenceLevel;
  complexity?: TaskComplexity;
  requiresPlan?: boolean;
  requiresCognitivePlan?: boolean;
  intentMetadata?: Record<string, any>;
  intentRawResponse?: string; // Intent 节点的原始 LLM 输出

  // Plan 内容
  plan?: string;

  // 执行结果
  executeResult?: string;

  // 最终响应
  finalResponse?: string;

  // Token 使用统计
  tokenUsage?: {
    intent?: TokenUsage;
    cognitivePlan?: TokenUsage;
    plan?: TokenUsage;
    execute?: TokenUsage;
    total?: TokenUsage;
  };

  // 错误信息
  error?: string;
}

/**
 * Intent 节点输出
 */
export interface IntentOutput {
  intent: string;
  confidence: ConfidenceLevel;
  complexity: TaskComplexity;
  requiresPlan: boolean;
  requiresCognitivePlan: boolean;
  metadata?: Record<string, any>;
}
