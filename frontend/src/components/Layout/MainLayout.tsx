/**
 * 主布局组件
 */

import React, { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { ChatContainer } from '../Chat/ChatContainer';
import { useAppSelector, useAppDispatch } from '../../store';
import { setSidebarOpen } from '../../store/slices/uiSlice';

export const MainLayout: React.FC = React.memo(() => {
  const dispatch = useAppDispatch();
  const { isSidebarOpen } = useAppSelector((state) => state.ui);

  // 响应式：移动端默认关闭侧边栏
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        dispatch(setSidebarOpen(false));
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [dispatch]);

  return (
    <div className="main-layout">
      {/* 侧边栏 */}
      {isSidebarOpen && <Sidebar />}

      {/* 遮罩层（移动端） */}
      {isSidebarOpen && window.innerWidth < 768 && (
        <div
          className="sidebar-overlay sidebar-overlay--visible"
          onClick={() => dispatch(setSidebarOpen(false))}
        />
      )}

      {/* 主内容区 */}
      <div className="main-content">
        <ChatContainer />
      </div>
    </div>
  );
});
