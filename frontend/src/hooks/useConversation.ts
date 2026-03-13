/**
 * 对话管理 Hook
 */

import { useEffect, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import {
  fetchConversations,
  fetchConversationMessages,
  createNewConversation,
  deleteConversation as deleteConv,
  setActiveConversation,
  clearConversationHistory,
} from '../store/slices/conversationSlice';
import { setCurrentConversation, setMessages } from '../store/slices/chatSlice';

export const useConversation = () => {
  const dispatch = useAppDispatch();
  const { conversations, activeId, isLoading, error, isInitialized, isFetching } = useAppSelector(
    (state) => state.conversation
  );

  // 初始化时加载对话列表（仅在未初始化且未请求中时加载）
  useEffect(() => {
    if (!isInitialized && !isFetching) {
      dispatch(fetchConversations());
    }
  }, [dispatch, isInitialized, isFetching]);

  // 创建新对话
  const createConversation = useCallback(
    async (title?: string) => {
      const result = await dispatch(createNewConversation(title as string));
      if (createNewConversation.fulfilled.match(result)) {
        dispatch(setCurrentConversation(result.payload.id));
        return result.payload;
      }
      return null;
    },
    [dispatch]
  );

  // 切换对话
  const switchConversation = useCallback(
    async (id: string) => {
      console.log('[useConversation] Switching to conversation:', id);
      
      dispatch(setActiveConversation(id));
      dispatch(setCurrentConversation(id));
      
      // 加载对话消息
      const result = await dispatch(fetchConversationMessages(id));
      
      console.log('[useConversation] Fetch messages result:', result);
      
      // 将消息同步到 chatSlice
      if (fetchConversationMessages.fulfilled.match(result)) {
        console.log('[useConversation] Setting messages:', result.payload.messages);
        dispatch(setMessages({
          conversationId: id,
          messages: result.payload.messages
        }));
      } else {
        console.error('[useConversation] Failed to fetch messages:', result);
      }
    },
    [dispatch]
  );

  // 删除对话
  const deleteConversation = useCallback(
    async (id: string) => {
      await dispatch(deleteConv(id));
    },
    [dispatch]
  );

  // 清除对话历史
  const clearHistory = useCallback(
    async (conversationId: string) => {
      await dispatch(clearConversationHistory(conversationId));
    },
    [dispatch]
  );

  // 获取当前激活的对话
  const activeConversation = conversations?.find((c) => c.id === activeId);

  return {
    conversations: conversations || [],
    activeId,
    activeConversation,
    isLoading,
    error,
    createConversation,
    switchConversation,
    deleteConversation,
    clearHistory,
  };
};
