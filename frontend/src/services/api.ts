/**
 * API 基础配置
 * 封装 Axios 实例和通用请求方法
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG } from '../utils/constants';
import { APIResponse, ApiError } from '../types/api';

/**
 * 创建 Axios 实例
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_CONFIG.BASE_URL}${API_CONFIG.PREFIX}`,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * 请求拦截器
 */
apiClient.interceptors.request.use(
  (config) => {
    // 可以在这里添加认证 token
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }

    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

/**
 * 响应拦截器
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`[API Response] ${response.config.url}`, response.status);
    return response;
  },
  (error) => {
    console.error('[API Response Error]', error);

    // 统一错误处理
    if (error.response) {
      // 服务器返回错误
      return Promise.reject(
        new ApiError(
          error.response.data?.error || error.message,
          error.response.status,
          error.response.data
        )
      );
    } else if (error.request) {
      // 请求已发出但没有收到响应
      return Promise.reject(
        new ApiError('No response from server. Please check your network connection.')
      );
    } else {
      // 请求配置错误
      return Promise.reject(new ApiError(error.message || 'Request configuration error'));
    }
  }
);

/**
 * GET 请求
 * @param url 请求路径
 * @param config 请求配置
 * @returns Promise<APIResponse<T>>
 */
export async function get<T = any>(
  url: string,
  config?: AxiosRequestConfig
): Promise<APIResponse<T>> {
  try {
    const response = await apiClient.get<APIResponse<T>>(url, config);
    return response.data;
  } catch (error: any) {
    throw error;
  }
}

/**
 * POST 请求
 * @param url 请求路径
 * @param data 请求数据
 * @param config 请求配置
 * @returns Promise<APIResponse<T>>
 */
export async function post<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<APIResponse<T>> {
  try {
    const response = await apiClient.post<APIResponse<T>>(url, data, config);
    return response.data;
  } catch (error: any) {
    throw error;
  }
}

/**
 * PUT 请求
 * @param url 请求路径
 * @param data 请求数据
 * @param config 请求配置
 * @returns Promise<APIResponse<T>>
 */
export async function put<T = any>(
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<APIResponse<T>> {
  try {
    const response = await apiClient.put<APIResponse<T>>(url, data, config);
    return response.data;
  } catch (error: any) {
    throw error;
  }
}

/**
 * DELETE 请求
 * @param url 请求路径
 * @param config 请求配置
 * @returns Promise<APIResponse<T>>
 */
export async function del<T = any>(
  url: string,
  config?: AxiosRequestConfig
): Promise<APIResponse<T>> {
  try {
    const response = await apiClient.delete<APIResponse<T>>(url, config);
    return response.data;
  } catch (error: any) {
    throw error;
  }
}

/**
 * 获取完整的 API URL
 * @param path API 路径
 * @returns 完整 URL
 */
export function getApiUrl(path: string): string {
  return `${API_CONFIG.BASE_URL}${API_CONFIG.PREFIX}${path}`;
}

// 导出 apiClient 供其他服务使用
export { apiClient };

export default {
  get,
  post,
  put,
  delete: del,
  getApiUrl,
  client: apiClient
};
