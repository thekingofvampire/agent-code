/**
 * HTTP 请求日志中间件
 * 记录所有 HTTP 请求的详细信息
 */

import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

/**
 * 请求日志中间件
 */
export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // 记录请求开始时间
  req.startTime = Date.now();

  // 记录请求信息
  logger.info('HTTP Request', {
    method: req.method,
    path: req.path,
    query: req.query,
    ip: req.ip,
    userAgent: req.get('user-agent')
  });

  // 监听响应完成事件
  res.on('finish', () => {
    const duration = Date.now() - (req.startTime || Date.now());

    logger.info('HTTP Response', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`
    });
  });

  next();
}

/**
 * 性能监控中间件
 * 监控请求处理时间
 */
export function performanceMonitor(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;

    // 如果请求处理时间超过 1 秒，记录警告
    if (duration > 1000) {
      logger.warn('Slow request detected', {
        method: req.method,
        path: req.path,
        duration: `${duration}ms`
      });
    }
  });

  next();
}

export default {
  requestLogger,
  performanceMonitor
};
