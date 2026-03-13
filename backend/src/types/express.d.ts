/**
 * Express Request 类型扩展
 * 添加自定义属性到 Express Request 对象
 */

import { Message } from './chat';
import { Conversation } from './conversation';

declare global {
  namespace Express {
    interface Request {
      /**
       * 当前用户 ID（用于后续的用户认证功能）
       */
      userId?: string;

      /**
       * 当前对话对象
       */
      conversation?: Conversation;

      /**
       * 请求开始时间（用于性能监控）
       */
      startTime?: number;
    }
  }
}

export {};
