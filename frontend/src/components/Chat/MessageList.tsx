/**
 * 消息列表组件
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Message } from '../../types/chat';
import { MessageItem } from './MessageItem';
import { TypingIndicator } from './TypingIndicator';
import { MessageOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { Button } from 'antd';

interface MessageListProps {
  messages: Message[];
  isStreaming: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, isStreaming }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContentRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const lastScrollTop = useRef(0);

  // 检查是否在底部
  const isAtBottom = useCallback(() => {
    if (!chatContentRef.current) return true;
    const { scrollTop, scrollHeight, clientHeight } = chatContentRef.current;
    // 允许 50px 的误差范围
    return scrollHeight - scrollTop - clientHeight < 50;
  }, []);

  // 滚动到底部
  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    setAutoScroll(true);
    setShowScrollButton(false);
  }, []);

  // 处理滚动事件
  const handleScroll = useCallback(() => {
    if (!chatContentRef.current) return;

    const { scrollTop } = chatContentRef.current;
    const isScrollingUp = scrollTop < lastScrollTop.current;
    lastScrollTop.current = scrollTop;

    const atBottom = isAtBottom();

    // 如果用户向上滚动，禁用自动滚动
    if (isScrollingUp && !atBottom) {
      setAutoScroll(false);
      setShowScrollButton(true);
    }

    // 如果用户滚动到底部，启用自动滚动
    if (atBottom) {
      setAutoScroll(true);
      setShowScrollButton(false);
    } else {
      setShowScrollButton(true);
    }
  }, [isAtBottom]);

  // 自动滚动到底部（仅当启用自动滚动时）
  useEffect(() => {
    if (autoScroll) {
      scrollToBottom(true);
    }
  }, [messages, isStreaming, autoScroll, scrollToBottom]);

  // 初始化时滚动到底部
  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (messages.length === 0) {
    return (
      <div className="chat-content chat-content--empty">
        <div className="empty-icon">
          <MessageOutlined />
        </div>
        <div className="empty-text">开始新的对话</div>
        <div className="empty-hint" style={{ marginTop: '8px', fontSize: '14px', opacity: 0.6 }}>
          输入消息，AI 将自动识别意图并执行相应流程
        </div>
      </div>
    );
  }

  return (
    <div className="chat-content" ref={chatContentRef} onScroll={handleScroll}>
      <div className="message-list">
        {messages.map((message) => (
          <MessageItem
            key={message.id}
            message={message}
            isStreaming={isStreaming && message.id === messages[messages.length - 1]?.id}
          />
        ))}

        {isStreaming && <TypingIndicator />}

        <div ref={messagesEndRef} />
      </div>

      {/* 回到底部按钮 */}
      {/* {showScrollButton && (
        <Button
          className="scroll-to-bottom-button"
          type="primary"
          shape="circle"
          icon={<ArrowDownOutlined />}
          size="large"
          onClick={() => scrollToBottom(true)}
        />
      )} */}
    </div>
  );
};
