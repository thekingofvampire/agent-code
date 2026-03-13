/**
 * UI 状态相关的类型定义
 */

/**
 * 主题类型
 */
export type Theme = 'light' | 'dark';

/**
 * UI 状态接口
 */
export interface UIState {
  // 侧边栏是否打开
  isSidebarOpen: boolean;
  // 侧边栏是否折叠
  isSidebarCollapsed: boolean;
  // 主题
  theme: Theme;
  // 全局加载状态
  isLoading: boolean;
  // 是否显示设置面板
  isSettingsVisible: boolean;
}

/**
 * 通知类型
 */
export type NotificationType = 'success' | 'error' | 'info' | 'warning';

/**
 * 通知选项
 */
export interface NotificationOptions {
  type: NotificationType;
  message: string;
  description?: string;
  duration?: number;
}
