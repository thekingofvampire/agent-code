/**
 * 工具调用展示组件
 * 默认折叠显示2行，展开后最多4行内部滚动
 */

import React, { useState } from 'react';
import { ToolCallRecord } from '../../types/chat';
import { LoadingOutlined, CheckCircleOutlined, CloseCircleOutlined, ToolOutlined, DownOutlined, UpOutlined } from '@ant-design/icons';

interface ToolCallBlockProps {
  toolCalls: ToolCallRecord[];
}

const LINE_HEIGHT = 22; // px，单行高度
const COLLAPSED_LINES = 2;
const EXPANDED_LINES = 4;

const ToolCallItem: React.FC<{ tc: ToolCallRecord }> = ({ tc }) => {
  const [expanded, setExpanded] = useState(false);

  const statusIcon =
    tc.status === 'running' ? <LoadingOutlined spin style={{ color: '#1677ff' }} /> :
    tc.status === 'done'    ? <CheckCircleOutlined style={{ color: '#52c41a' }} /> :
                              <CloseCircleOutlined style={{ color: '#ff4d4f' }} />;

  // 构建内容文本
  const inputText = tc.input ? JSON.stringify(tc.input, null, 2) : '';
  const outputText = tc.output != null
    ? (typeof tc.output === 'string' ? tc.output : JSON.stringify(tc.output, null, 2))
    : tc.error ?? '';

  const fullText = [
    inputText && `输入: ${inputText}`,
    outputText && `结果: ${outputText}`,
  ].filter(Boolean).join('\n');

  const lines = fullText.split('\n');
  const collapsedHeight = LINE_HEIGHT * COLLAPSED_LINES;
  const expandedHeight = LINE_HEIGHT * EXPANDED_LINES;

  const needsToggle = lines.length > COLLAPSED_LINES;

  return (
    <div className="tool-call-item">
      <div className="tool-call-header" onClick={() => needsToggle && setExpanded(!expanded)}>
        <span className="tool-call-icon">{statusIcon}</span>
        <ToolOutlined style={{ marginRight: 4, opacity: 0.6 }} />
        <span className="tool-call-name">{tc.name}</span>
        {needsToggle && (
          <span className="tool-call-toggle">
            {expanded ? <UpOutlined /> : <DownOutlined />}
          </span>
        )}
      </div>

      {fullText && (
        <div
          className="tool-call-body"
          style={{
            maxHeight: expanded ? expandedHeight : collapsedHeight,
            overflowY: expanded ? 'auto' : 'hidden',
          }}
        >
          <pre>{fullText}</pre>
        </div>
      )}
    </div>
  );
};

export const ToolCallBlock: React.FC<ToolCallBlockProps> = ({ toolCalls }) => {
  if (!toolCalls || toolCalls.length === 0) return null;

  return (
    <div className="tool-call-block">
      {toolCalls.map((tc) => (
        <ToolCallItem key={tc.toolCallId} tc={tc} />
      ))}
    </div>
  );
};
