/**
 * 流程日志类型定义
 */

/**
 * 工具调用记录
 */
export interface ToolCallExecution {
  toolName: string;
  args: Record<string, any>;
  result: string;
  startTime: string;
  endTime: string;
  duration: number; // 毫秒
  error?: string;
}

/**
 * 节点执行记录
 */
export interface NodeExecution {
  nodeName: string;
  startTime: string;
  endTime: string;
  duration: number; // 毫秒
  input: Record<string, any>;
  output: Record<string, any>;
  error?: string;
  toolCalls?: ToolCallExecution[]; // 工具调用记录
}

/**
 * 流程执行日志
 */
export interface FlowLog {
  // 基本信息
  flowId: string;
  conversationId: string;
  timestamp: string;
  
  // 用户输入
  userMessage: string;
  
  // 流程信息
  startTime: string;
  endTime: string;
  totalDuration: number; // 毫秒
  
  // 节点执行记录
  nodes: NodeExecution[];
  
  // 路由决策
  routing: {
    fromIntent: {
      requiresPlan: boolean;
      requiresCognitivePlan: boolean;
      selectedPath: string; // 'plan' | 'cognitivePlan' | 'direct'
    };
  };
  
  // 最终结果
  finalResponse: string;
  
  // 元数据
  metadata: {
    intent?: string;
    confidence?: string;
    complexity?: string;
    planLength?: number;
    totalTokens?: number;
  };
}
