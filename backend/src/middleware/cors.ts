/**
 * CORS 中间件配置
 * 处理跨域资源共享
 */

import cors from 'cors';
import { corsConfig } from '../config';

/**
 * CORS 选项配置
 */
const corsOptions: cors.CorsOptions = {
  origin: corsConfig.origin,
  credentials: corsConfig.credentials,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Length', 'Content-Type'],
  maxAge: 86400 // 24 hours
};

/**
 * 导出配置好的 CORS 中间件
 */
export const corsMiddleware = cors(corsOptions);

export default corsMiddleware;
