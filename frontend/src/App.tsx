/**
 * 主应用组件
 */

import React, { useEffect } from 'react';
import { ConfigProvider, theme } from 'antd';
import { MainLayout } from './components/Layout/MainLayout';
import { useAppSelector, useAppDispatch } from './store';
import { initializeUI } from './store/slices/uiSlice';
import zhCN from 'antd/locale/zh_CN';
import './styles/index.scss';

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { theme: appTheme } = useAppSelector((state) => state.ui);

  // 初始化 UI 状态
  useEffect(() => {
    dispatch(initializeUI());
  }, [dispatch]);

  // Ant Design 主题配置
  const antdTheme = {
    algorithm: appTheme === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: '#1890ff',
      borderRadius: 6,
      fontSize: 14,
    },
  };

  return (
    <ConfigProvider theme={antdTheme} locale={zhCN}>
      <div className="app" data-theme={appTheme}>
        <MainLayout />
      </div>
    </ConfigProvider>
  );
};

export default App;
