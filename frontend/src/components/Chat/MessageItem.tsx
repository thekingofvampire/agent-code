/**
 * 消息项组件
 */

import React from 'react';
import { Message } from '../../types/chat';
import { formatTimestamp } from '../../utils/messageFormatter';
import { AGENT_STEP_LABELS } from '../../utils/constants';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CopyOutlined, UserOutlined, RobotOutlined } from '@ant-design/icons';
import { message as antMessage } from 'antd';
import TokenUsage from '../TokenUsage';
import { ToolCallBlock } from './ToolCallBlock';

interface MessageItemProps {
  message: Message;
  isStreaming?: boolean;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message, isStreaming }) => {
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      antMessage.success('Copied to clipboard');
    } catch (error) {
      antMessage.error('Failed to copy');
    }
  };

  return (
    <div className={`message-item message-item--${message.role} ${isStreaming ? 'message-item--streaming' : ''}`}>
      <div className="message-avatar">
        {isUser ? <UserOutlined /> : <RobotOutlined />}
      </div>

      <div className="message-body">
        {/* Agent 步骤指示器 */}
        {!isUser && message.step && (
          <div className={`message-step-indicator message-step-indicator--${message.step}`}>
            {AGENT_STEP_LABELS[message.step] || message.step}
          </div>
        )}

        {/* 工具调用 */}
        {!isUser && message.toolCalls && message.toolCalls.length > 0 && (
          <ToolCallBlock toolCalls={message.toolCalls} />
        )}

        {/* 消息内容 */}
        <div className="message-content">
          {isUser ? (
            <div>{message.content}</div>
          ) : (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          )}
        </div>

        {/* Token 使用信息 */}
        {!isUser && message.tokenUsage && !isStreaming && (
          <TokenUsage usage={message.tokenUsage} />
        )}

        {/* 消息元数据 */}
        <div className="message-meta">
          <span className="message-time">{formatTimestamp(message.timestamp)}</span>

          {!isStreaming && (
            <div className="message-actions">
              <button onClick={handleCopy} title="Copy">
                <CopyOutlined />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
