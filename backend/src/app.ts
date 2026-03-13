/**
 * Express 应用配置
 * 配置中间件、路由和错误处理
 */

import express, { Application, Request, Response } from 'express';
import { corsMiddleware } from './middleware/cors';
import { requestLogger, performanceMonitor } from './middleware/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import chatRoutes from './routes/chatRoutes';
import { apiConfig } from './config';
import logger from './utils/logger';

/**
 * 创建并配置 Express 应用
 * @returns Express 应用实例
 */
export function createApp(): Application {
  const app = express();

  // ============ 基础中间件 ============

  // CORS
  app.use(corsMiddleware);

  // Body 解析
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // 请求日志
  app.use(requestLogger);
  app.use(performanceMonitor);

  // ============ 健康检查 ============

  /**
   * 健康检查端点
   * GET /health
   */
  app.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development'
    });
  });

  /**
   * 根路径
   * GET /
   */
  app.get('/', (req: Request, res: Response) => {
    res.json({
      name: 'AgentCode Chat API',
      version: '1.0.0',
      description: 'AI Chat Application Backend',
      endpoints: {
        health: '/health',
        api: apiConfig.prefix
      }
    });
  });

  // ============ API 路由 ============

  // 聊天路由
  app.use(apiConfig.prefix, chatRoutes);

  // TODO: 添加插件路由
  // app.use(apiConfig.prefix, pluginRoutes);

  // TODO: 添加 MCP 路由
  // app.use(apiConfig.prefix, mcpRoutes);

  // ============ 错误处理 ============

  // 404 处理
  app.use(notFoundHandler);

  // 全局错误处理
  app.use(errorHandler);

  logger.info('Express app configured successfully');

  return app;
}

export default createApp;
