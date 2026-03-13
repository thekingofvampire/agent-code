/**
 * 聊天容器组件
 */

import React, { useEffect } from 'react';
import { ChatHeader } from './ChatHeader';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { useChat } from '../../hooks/useChat';
import { useConversation } from '../../hooks/useConversation';
import { message, Modal } from 'antd';
import { useAppSelector } from '../../store';
import { setSidebarOpen } from '../../store/slices/uiSlice';
import { useAppDispatch } from '../../store';

export const ChatContainer: React.FC = React.memo(() => {
  const dispatch = useAppDispatch();
  const { messages, isStreaming, currentStep, error, sendMessage, stopGeneration, clearHistory } = useChat();
  const { activeConversation, createConversation } = useConversation();
  const { isSidebarOpen } = useAppSelector((state) => state.ui);

  // 显示错误消息
  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  // 新建对话
  const handleNewChat = async () => {
    try {
      await createConversation();
      message.success('创建新对话成功');
    } catch (error) {
      message.error('创建对话失败');
    }
  };

  // 清除历史
  const handleClearHistory = () => {
    Modal.confirm({
      title: '确认清除历史',
      content: '此操作将清除当前对话的所有消息记录，是否继续？',
      okText: '确认',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        try {
          await clearHistory();
          message.success('历史记录已清除');
        } catch (error) {
          message.error('清除历史失败');
        }
      },
    });
  };

  // 切换侧边栏
  const handleToggleSidebar = () => {
    dispatch(setSidebarOpen(!isSidebarOpen));
  };

  return (
    <div className="chat-container">
      <ChatHeader
        title={activeConversation?.title || '新对话'}
        onNewChat={handleNewChat}
        onClearHistory={handleClearHistory}
        onToggleSidebar={handleToggleSidebar}
      />

      <MessageList messages={messages} isStreaming={isStreaming} />

      <MessageInput
        onSend={sendMessage}
        onStop={stopGeneration}
        disabled={false}
        isStreaming={isStreaming}
        placeholder={
          isStreaming && currentStep
            ? `AI 正在${currentStep}...`
            : '输入消息，开始对话...'
        }
      />
    </div>
  );
});
