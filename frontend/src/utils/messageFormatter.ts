/**
 * 消息格式化工具
 */

import { Message } from '../types/chat';

/**
 * 格式化时间戳
 * @param timestamp 时间戳
 * @returns 格式化后的时间字符串
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  // 小于 1 分钟
  if (diff < 60 * 1000) {
    return 'just now';
  }

  // 小于 1 小时
  if (diff < 60 * 60 * 1000) {
    const minutes = Math.floor(diff / (60 * 1000));
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  }

  // 小于 1 天
  if (diff < 24 * 60 * 60 * 1000) {
    const hours = Math.floor(diff / (60 * 60 * 1000));
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }

  // 小于 7 天
  if (diff < 7 * 24 * 60 * 60 * 1000) {
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    return `${days} day${days > 1 ? 's' : ''} ago`;
  }

  // 格式化为日期
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}

/**
 * 格式化详细时间
 * @param timestamp 时间戳
 * @returns 格式化后的详细时间字符串
 */
export function formatDetailedTime(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * 截断文本
 * @param text 文本
 * @param maxLength 最大长度
 * @returns 截断后的文本
 */
export function truncateText(text: string, maxLength: number = 100): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
}

/**
 * 获取消息预览
 * @param message 消息对象
 * @returns 预览文本
 */
export function getMessagePreview(message: Message): string {
  const prefix = message.role === 'user' ? 'You: ' : 'AI: ';
  return prefix + truncateText(message.content, 50);
}

/**
 * 高亮搜索词
 * @param text 文本
 * @param query 搜索词
 * @returns 高亮后的文本（HTML）
 */
export function highlightText(text: string, query: string): string {
  if (!query) {
    return text;
  }

  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<mark>$1</mark>');
}

/**
 * 清理消息内容
 * @param content 消息内容
 * @returns 清理后的内容
 */
export function cleanMessageContent(content: string): string {
  return content.trim();
}

/**
 * 检查消息是否有效
 * @param content 消息内容
 * @returns 是否有效
 */
export function isValidMessage(content: string): boolean {
  return !!(content && content.trim().length > 0);
}

/**
 * 计算消息字数
 * @param content 消息内容
 * @returns 字数
 */
export function countWords(content: string): number {
  return content.trim().split(/\s+/).length;
}

/**
 * 估算阅读时间（分钟）
 * @param content 消息内容
 * @param wordsPerMinute 每分钟字数
 * @returns 阅读时间（分钟）
 */
export function estimateReadingTime(
  content: string,
  wordsPerMinute: number = 200
): number {
  const words = countWords(content);
  return Math.ceil(words / wordsPerMinute);
}
