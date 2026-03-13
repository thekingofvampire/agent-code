/**
 * 消息输入组件
 */

import React, { useState, useRef, KeyboardEvent } from 'react';
import { Button } from 'antd';
import { SendOutlined, StopOutlined } from '@ant-design/icons';

interface MessageInputProps {
  onSend: (message: string) => void;
  onStop?: () => void;
  disabled?: boolean;
  isStreaming?: boolean;
  placeholder?: string;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  onStop,
  disabled = false,
  isStreaming = false,
  placeholder = '输入消息...',
}) => {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (message.trim() && !disabled && !isStreaming) {
      onSend(message.trim());
      setMessage('');

      // 重置 textarea 高度
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleStop = () => {
    if (onStop && isStreaming) {
      onStop();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl/Cmd + Enter 发送
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (isStreaming) {
        handleStop();
      } else {
        handleSend();
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);

    // 自动调整高度
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
  };

  return (
    <div className="chat-input-area">
      <div className="chat-input-wrapper">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isStreaming}
          rows={1}
        />

        <div className="chat-input-actions">
          <div className="chat-input-actions__left">
            <span style={{ fontSize: '12px', color: '#999' }}>
              {message.length} 字符
            </span>
          </div>

          <div className="chat-input-actions__right">
            {isStreaming ? (
              <Button
                danger
                icon={<StopOutlined />}
                onClick={handleStop}
              >
                停止生成
              </Button>
            ) : (
              <Button
                type="primary"
                icon={<SendOutlined />}
                onClick={handleSend}
                disabled={!message.trim() || disabled}
                loading={disabled}
              >
                发送
              </Button>
            )}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '8px', fontSize: '12px', color: '#999', textAlign: 'center' }}>
        {isStreaming ? '按 Ctrl+Enter 停止生成' : '按 Ctrl+Enter 发送消息'}
      </div>
    </div>
  );
};
