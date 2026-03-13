/**
 * API 相关配置
 * 管理 POE API 配置
 */

import { getEnv } from './index';

/**
 * POE API 配置
 */
export const poeConfig = {
  apiKey: getEnv('POE_API_KEY'),
  baseURL: getEnv('POE_BASE_URL', 'https://api.poe.com/v1'),
  defaultModel: 'Claude-Sonnet-4.5'
};

/**
 * 检查 POE API Key 是否可用
 * @returns 是否可用
 */
export function isAPIKeyAvailable(): boolean {
  return !!poeConfig.apiKey && poeConfig.apiKey.length > 0;
}

export default {
  poe: poeConfig,
  isAPIKeyAvailable
};
