/**
 * SSE 流式服务
 * 处理与后端的 Server-Sent Events 通信
 */

import { SSEEventData } from '../types/api';

export class StreamService {
  private abortController: AbortController | null = null;

  /**
   * 开始流式聊天
   * @param conversationId 对话 ID
   * @param message 用户消息
   * @param onChunk 接收到数据块的回调
   * @param onDone 完成时的回调
   * @param onError 错误时的回调
   */
  async streamChat(
    conversationId: string,
    message: string,
    onChunk: (data: SSEEventData) => void,
    onDone: () => void,
    onError: (error: Error) => void
  ): Promise<void> {
    const url = `${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/chat`;

    // 创建新的 AbortController
    this.abortController = new AbortController();

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ conversationId, message }),
        signal: this.abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          onDone();
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);

            if (data === '[DONE]') {
              onDone();
              return;
            }

            try {
              const parsed: SSEEventData = JSON.parse(data);
              onChunk(parsed);
            } catch (e) {
              console.error('Failed to parse SSE data:', e, data);
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Stream aborted by user');
        onDone();
      } else {
        onError(error);
      }
    } finally {
      this.abortController = null;
    }
  }

  /**
   * 停止当前的流式传输
   */
  stopStream(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }

  /**
   * 检查是否有正在进行的流式传输
   */
  isStreaming(): boolean {
    return this.abortController !== null;
  }
}

export default new StreamService();
