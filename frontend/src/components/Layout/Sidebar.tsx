/**
 * 侧边栏组件
 */

import React from 'react';
import { Dropdown, Modal, message } from 'antd';
import type { MenuProps } from 'antd';
import {
  PlusOutlined,
  MessageOutlined,
  DeleteOutlined,
  MoreOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { useConversation } from '../../hooks/useConversation';
import { useAppSelector, useAppDispatch } from '../../store';
import { toggleSidebarCollapsed } from '../../store/slices/uiSlice';
import { formatTimestamp } from '../../utils/messageFormatter';

export const Sidebar: React.FC = () => {
  const dispatch = useAppDispatch();
  const { conversations, activeId, switchConversation, createConversation, deleteConversation } =
    useConversation();
  const { isSidebarCollapsed } = useAppSelector((state) => state.ui);

  // 创建新对话
  const handleNewChat = async () => {
    try {
      await createConversation();
      message.success('创建新对话成功');
    } catch (error) {
      message.error('创建对话失败');
    }
  };

  // 删除对话
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();

    Modal.confirm({
      title: '确认删除',
      content: '此操作将永久删除该对话，是否继续？',
      okText: '确认',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        try {
          await deleteConversation(id);
          message.success('对话已删除');
        } catch (error) {
          message.error('删除对话失败');
        }
      },
    });
  };

  // 对话菜单项
  const getConversationMenuItems = (id: string): MenuProps['items'] => [
    {
      key: 'delete',
      label: '删除对话',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: (info) => {
        info.domEvent.stopPropagation();
        handleDelete(id, info.domEvent as any);
      },
    },
  ];

  return (
    <div className={`sidebar ${isSidebarCollapsed ? 'sidebar--collapsed' : ''}`}>
      {/* 侧边栏头部 */}
      <div className="sidebar-header">
        {!isSidebarCollapsed && <h1 className="sidebar-header__title">AgentCode Chat</h1>}
        <button
          className="sidebar-header__toggle"
          onClick={() => dispatch(toggleSidebarCollapsed())}
        >
          {isSidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </button>
      </div>

      {/* 新建对话按钮 */}
      <button className="new-chat-button" onClick={handleNewChat}>
        <PlusOutlined />
        {!isSidebarCollapsed && <span>新建对话</span>}
      </button>

      {/* 对话列表 */}
      <div className="sidebar-content">
        {conversations.length === 0 ? (
          <div className="sidebar-empty">
            <div className="sidebar-empty__icon">
              <MessageOutlined />
            </div>
            {!isSidebarCollapsed && (
              <div className="sidebar-empty__text">暂无对话</div>
            )}
          </div>
        ) : (
          <div className="sidebar-list">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                className={`sidebar-item ${
                  activeId === conversation.id ? 'sidebar-item--active' : ''
                }`}
                onClick={() => switchConversation(conversation.id)}
              >
                <div className="sidebar-item__icon">
                  <MessageOutlined />
                </div>

                {!isSidebarCollapsed && (
                  <>
                    <div className="sidebar-item__content">
                      <div className="sidebar-item__text">{conversation.title}</div>
                      <div className="sidebar-item__time">
                        {formatTimestamp(conversation.updatedAt)}
                      </div>
                    </div>

                    <div className="sidebar-item__actions">
                      <Dropdown
                        menu={{ items: getConversationMenuItems(conversation.id) }}
                        placement="bottomRight"
                        trigger={['click']}
                      >
                        <button
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <MoreOutlined />
                        </button>
                      </Dropdown>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 侧边栏底部 */}
      {!isSidebarCollapsed && (
        <div className="sidebar-footer">
          <div className="sidebar-footer__user">
            <div className="sidebar-footer__avatar">AI</div>
            <div className="sidebar-footer__info">
              <div className="sidebar-footer__name">AgentCode User</div>
              <div className="sidebar-footer__status">在线</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
