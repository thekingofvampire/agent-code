/**
 * 应用主配置文件
 * 集中管理所有环境变量和配置项
 */

import dotenv from 'dotenv';
import path from 'path';

// 加载环境变量
dotenv.config();

/**
 * 服务器配置
 */
export const serverConfig = {
  port: parseInt(process.env.PORT || '3001', 10),
  env: process.env.NODE_ENV || 'development',
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production'
};

/**
 * CORS 配置
 */
export const corsConfig = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
};

/**
 * 日志配置
 */
export const logConfig = {
  level: process.env.LOG_LEVEL || 'info',
  dir: path.join(__dirname, '../../logs')
};

/**
 * API 配置
 */
export const apiConfig = {
  prefix: '/api',
  timeout: 60000 // 60 秒
};

/**
 * 默认配置
 */
export const defaultConfig = {
  model: process.env.DEFAULT_MODEL || 'claude-sonnet-4.5',
  temperature: parseFloat(process.env.DEFAULT_TEMPERATURE || '0.7'),
  maxTokens: parseInt(process.env.DEFAULT_MAX_TOKENS || '2048', 10)
};

/**
 * 获取环境变量（带默认值）
 * @param key 环境变量键
 * @param defaultValue 默认值
 * @returns 环境变量值
 */
export function getEnv(key: string, defaultValue: string = ''): string {
  return process.env[key] || defaultValue;
}

/**
 * 验证必需的环境变量
 */
export function validateEnv(): void {
  const requiredEnvVars = [
    'POE_API_KEY'
  ];

  const missing: string[] = [];

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      missing.push(envVar);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please check your .env file and ensure all required variables are set.'
    );
  }
}

export default {
  server: serverConfig,
  cors: corsConfig,
  log: logConfig,
  api: apiConfig,
  default: defaultConfig,
  getEnv,
  validateEnv
};
