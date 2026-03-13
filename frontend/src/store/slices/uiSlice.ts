/**
 * UI 状态管理 Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UIState, Theme } from '../../types/ui';

const initialState: UIState = {
  isSidebarOpen: true,
  isSidebarCollapsed: false,
  theme: 'light',
  isLoading: false,
  isSettingsVisible: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // 切换侧边栏
    toggleSidebar(state) {
      state.isSidebarOpen = !state.isSidebarOpen;
    },

    // 设置侧边栏状态
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.isSidebarOpen = action.payload;
    },

    // 切换侧边栏折叠
    toggleSidebarCollapsed(state) {
      state.isSidebarCollapsed = !state.isSidebarCollapsed;
    },

    // 设置侧边栏折叠状态
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.isSidebarCollapsed = action.payload;
    },

    // 设置主题
    setTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload;
      // 可以在这里添加持久化逻辑
      localStorage.setItem('theme', action.payload);
    },

    // 切换主题
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', state.theme);
    },

    // 设置全局加载状态
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },

    // 切换设置面板
    toggleSettings(state) {
      state.isSettingsVisible = !state.isSettingsVisible;
    },

    // 设置设置面板状态
    setSettingsVisible(state, action: PayloadAction<boolean>) {
      state.isSettingsVisible = action.payload;
    },

    // 初始化 UI 状态（从 localStorage 加载）
    initializeUI(state) {
      const savedTheme = localStorage.getItem('theme') as Theme;
      if (savedTheme) {
        state.theme = savedTheme;
      }
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleSidebarCollapsed,
  setSidebarCollapsed,
  setTheme,
  toggleTheme,
  setLoading,
  toggleSettings,
  setSettingsVisible,
  initializeUI,
} = uiSlice.actions;

export default uiSlice.reducer;
