/**
 * 聊天头部组件
 */

import React from 'react';
import { Button, Dropdown, Space } from 'antd';
import type { MenuProps } from 'antd';
import {
  PlusOutlined,
  ClearOutlined,
  MoreOutlined,
  MenuOutlined,
} from '@ant-design/icons';

interface ChatHeaderProps {
  title: string;
  onNewChat: () => void;
  onClearHistory: () => void;
  onToggleSidebar?: () => void;
  showSidebarToggle?: boolean;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  title,
  onNewChat,
  onClearHistory,
  onToggleSidebar,
  showSidebarToggle = true,
}) => {
  const menuItems: MenuProps['items'] = [
    {
      key: 'clear',
      label: '清除历史',
      icon: <ClearOutlined />,
      onClick: onClearHistory,
    },
  ];

  return (
    <div className="chat-header">
      <div className="chat-header__left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {showSidebarToggle && onToggleSidebar && (
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={onToggleSidebar}
            className="hide-desktop"
          />
        )}
        <h2 className="chat-header__title">{title}</h2>
      </div>

      <div className="chat-header__actions">
        <Space>
          <Button
            type="default"
            icon={<PlusOutlined />}
            onClick={onNewChat}
          >
            新对话
          </Button>

          <Dropdown menu={{ items: menuItems }} placement="bottomRight">
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        </Space>
      </div>
    </div>
  );
};
