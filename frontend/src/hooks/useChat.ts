/**
 * 聊天功能 Hook
 */

import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import {
  addUserMessage,
  initStreamingMessage,
  appendStreamChunk,
  toolCallStart,
  toolCallEnd,
  toolCallError,
  finalizeStream,
  setError,
  clearMessages,
  setCurrentConversation,
  setTokenUsage,
} from '../store/slices/chatSlice';
import { createNewConversation } from '../store/slices/conversationSlice';
import streamService from '../services/streamService';
import chatService from '../services/chatService';
import { AgentStep } from '../types/chat';

export const useChat = () => {
  const dispatch = useAppDispatch();
  const {
    currentConversationId,
    messages,
    isStreaming,
    currentStep,
    error,
    isLoading,
  } = useAppSelector((state) => state.chat);

  // 发送消息
  const sendMessage = useCallback(
    async (message: string) => {
      if (!message.trim()) return;

      try {
        // 如果没有当前对话，自动创建一个
        let conversationId: string = currentConversationId || '';
        if (!conversationId) {
          const result = await dispatch(createNewConversation('New Chat'));
          if (createNewConversation.fulfilled.match(result)) {
            conversationId = result.payload.id;
            dispatch(setCurrentConversation(conversationId));
          } else {
            throw new Error('Failed to create conversation');
          }
        }

        // 添加用户消息
        dispatch(addUserMessage({ conversationId, content: message }));

        let currentStreamStep: AgentStep | null = null;
        let tokenUsageData: any = null;

        // 开始流式接收
        await streamService.streamChat(
          conversationId,
          message,
          (data) => {
            // 处理不同类型的事件
            if (data.type === 'done') {
              // 如果有 token 使用数据，添加到最后一条消息
              if (tokenUsageData) {
                dispatch(setTokenUsage({ conversationId, usage: tokenUsageData }));
              }
              dispatch(finalizeStream());
              return;
            }

            if (data.type === 'error') {
              dispatch(setError(data.message || data.content || 'Unknown error'));
              dispatch(finalizeStream());
              return;
            }

            // 处理 token 使用信息
            if (data.type === 'token_usage') {
              tokenUsageData = data.usage;
              return;
            }

            // 处理工具生命周期事件
            if (data.type === 'tool_start') {
              dispatch(toolCallStart({ toolCallId: data.toolCallId ?? '', name: data.name ?? '', input: data.input }));
              return;
            }
            if (data.type === 'tool_end') {
              dispatch(toolCallEnd({ toolCallId: data.toolCallId ?? '', name: data.name ?? '', output: data.output }));
              return;
            }
            if (data.type === 'tool_error') {
              dispatch(toolCallError({ toolCallId: data.toolCallId ?? '', name: data.name ?? '', error: data.error ?? '' }));
              return;
            }

            // 将 type 映射到 step
            let step: AgentStep;
            if (data.type === 'token') {
              step = 'response';
            } else if (data.type === 'intent' || data.type === 'plan' || data.type === 'execute') {
              step = data.type as AgentStep;
            } else {
              // tool_call, tool_result 等暂时忽略或映射到 execute
              return;
            }

            // 如果是新的步骤，初始化新消息
            if (step !== currentStreamStep) {
              if (currentStreamStep !== null) {
                dispatch(finalizeStream());
              }
              dispatch(
                initStreamingMessage({ conversationId, step })
              );
              currentStreamStep = step;
            }

            // 追加内容
            if (data.content) {
              dispatch(
                appendStreamChunk({
                  content: data.content,
                  step,
                  metadata: data.metadata,
                })
              );
            }
          },
          () => {
            // 完成
            dispatch(finalizeStream());
          },
          (error) => {
            // 错误
            dispatch(setError(error.message));
            dispatch(finalizeStream());
          }
        );
      } catch (error: any) {
        dispatch(setError(error.message));
      }
    },
    [currentConversationId, dispatch]
  );

  // 停止生成
  const stopGeneration = useCallback(() => {
    streamService.stopStream();
    dispatch(finalizeStream());
  }, [dispatch]);

  // 清除历史
  const clearHistory = useCallback(async () => {
    if (!currentConversationId) return;

    try {
      await chatService.clearHistory({ conversationId: currentConversationId });
      dispatch(clearMessages(currentConversationId));
    } catch (error: any) {
      dispatch(setError(error.message));
    }
  }, [currentConversationId, dispatch]);

  // 重试发送
  const retryMessage = useCallback(
    async (messageContent: string) => {
      await sendMessage(messageContent);
    },
    [sendMessage]
  );

  return {
    messages: currentConversationId ? messages[currentConversationId] || [] : [],
    isStreaming,
    currentStep,
    error,
    isLoading,
    sendMessage,
    stopGeneration,
    clearHistory,
    retryMessage,
  };
};
