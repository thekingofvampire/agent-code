/**
 * 输入中指示器组件
 */

import React from 'react';

export const TypingIndicator: React.FC = () => {
  return (
    <div className="typing-indicator">
      <span>AI 正在思考</span>
      <div className="typing-indicator__dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
};
