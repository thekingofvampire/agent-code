/**
 * 服务器入口文件
 * 启动 Express 服务器和初始化应用
 */

// 必须在最开始导入 reflect-metadata，用于 TypeORM 装饰器
import 'reflect-metadata';

import { createApp } from './app';
import { serverConfig, validateEnv } from './config';
import llmService from './services/llmService';
import { getScenarioConfig } from './config/scenarioConfig';
import { ScenarioType } from './types/scenario';
import logger from './utils/logger';
import fs from 'fs';
import path from 'path';
import { initializeDatabase, closeDatabase } from './database';

/**
 * 初始化应用
 */
async function initialize(): Promise<void> {
  try {
    logger.info('Initializing application...');

    // 1. 验证环境变量
    validateEnv();
    logger.info('Environment variables validated');

    // 2. 创建日志目录
    const logDir = path.join(__dirname, '../logs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
      logger.info('Log directory created');
    }

    // 3. 初始化数据库
    await initializeDatabase();
    logger.info('Database initialized');

    // 4. LLM 服务已在 llmService.ts 中自动初始化
    logger.info('LLM service ready');

    // 5. 初始化 MCP 客户端（如果配置了 MCP 服务器）
    try {
      const executeConfig = getScenarioConfig(ScenarioType.EXECUTE);
      if (executeConfig.tools && Object.keys(executeConfig.tools).length > 0) {
        await llmService.initializeMCP(executeConfig.tools);
        logger.info('MCP client initialized with tools from EXECUTE scenario');
      } else {
        logger.info('No MCP tools configured in EXECUTE scenario');
      }
    } catch (error: any) {
      logger.warn('Failed to initialize MCP client', { error: error.message });
      // 不抛出错误，允许服务器继续启动
    }

    // TODO: 6. 初始化插件系统
    // await pluginManager.initialize();
    // logger.info('Plugin system initialized');

    logger.info('Application initialized successfully');
  } catch (error: any) {
    logger.error('Failed to initialize application', {
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
}

/**
 * 启动服务器
 */
async function startServer(): Promise<void> {
  try {
    // 1. 初始化应用
    await initialize();

    // 2. 创建 Express 应用
    const app = createApp();

    // 3. 启动服务器
    const server = app.listen(serverConfig.port, () => {
      logger.info('Server started successfully', {
        port: serverConfig.port,
        env: serverConfig.env,
        pid: process.pid
      });

      console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║        🚀 AgentCode Chat Server Started              ║
║                                                       ║
║        Server: http://localhost:${serverConfig.port}               ║
║        Environment: ${serverConfig.env.padEnd(33)}║
║        PID: ${process.pid.toString().padEnd(41)}║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
      `);
    });

    // 4. 优雅关闭
    process.on('SIGTERM', async () => {
      logger.info('SIGTERM signal received: closing HTTP server');
      await llmService.closeMCP();
      await closeDatabase();
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      logger.info('SIGINT signal received: closing HTTP server');
      await llmService.closeMCP();
      await closeDatabase();
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    });

    // 5. 未捕获异常处理
    process.on('uncaughtException', (error: Error) => {
      logger.error('Uncaught Exception', {
        error: error.message,
        stack: error.stack
      });
      process.exit(1);
    });

    process.on('unhandledRejection', (reason: any) => {
      logger.error('Unhandled Rejection', {
        reason: reason?.message || reason,
        stack: reason?.stack
      });
      process.exit(1);
    });
  } catch (error: any) {
    logger.error('Failed to start server', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  }
}

// 启动服务器
if (require.main === module) {
  startServer();
}

export { startServer, initialize };
