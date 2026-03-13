/**
 * Token 使用信息展示组件
 */

import React from 'react';
import { TokenUsage as TokenUsageType } from '../types/chat';
import './TokenUsage.css';

interface TokenUsageProps {
  usage: {
    intent?: TokenUsageType;
    cognitivePlan?: TokenUsageType;
    plan?: TokenUsageType;
    execute?: TokenUsageType;
    total?: TokenUsageType;
  };
}

const TokenUsage: React.FC<TokenUsageProps> = ({ usage }) => {
  if (!usage.total) return null;

  const { total } = usage;

  return (
    <div className="token-usage">
      <div className="token-summary">
        <span className="token-icon">🔢</span>
        <span className="token-text">
          Token: {total.totalTokens.toLocaleString()}
          <span className="token-detail">
            ({total.promptTokens.toLocaleString()} + {total.completionTokens.toLocaleString()})
          </span>
        </span>
      </div>
    </div>
  );
};

export default TokenUsage;
