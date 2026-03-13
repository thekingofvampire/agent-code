/**
 * 对话管理 Slice
 */

import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { ConversationState } from '../../types/chat';
import chatService from '../../services/chatService';

const initialState: ConversationState = {
  conversations: [],
  activeId: null,
  isLoading: false,
  error: null,
  isInitialized: false, // 是否已完成初始化
  isFetching: false, // 是否正在请求中（防止并发）
};

// 异步 Thunks
export const fetchConversations = createAsyncThunk('conversation/fetchConversations', async () => {
  const response = await chatService.getConversations();
  return response.conversations;
});

export const fetchConversationMessages = createAsyncThunk(
  'conversation/fetchMessages',
  async (conversationId: string) => {
    const response = await chatService.getConversationMessages(conversationId);
    return { conversationId, messages: response.messages };
  }
);

export const createNewConversation = createAsyncThunk(
  'conversation/createNew',
  async (title?: string) => {
    const response = await chatService.createConversation({ title });
    return response.conversation;
  }
);

export const deleteConversation = createAsyncThunk('conversation/delete', async (id: string) => {
  await chatService.deleteConversation(id);
  return id;
});

export const clearConversationHistory = createAsyncThunk(
  'conversation/clearHistory',
  async (conversationId: string) => {
    await chatService.clearHistory({ conversationId });
    return conversationId;
  }
);

const conversationSlice = createSlice({
  name: 'conversation',
  initialState,
  reducers: {
    setActiveConversation(state, action: PayloadAction<string>) {
      state.activeId = action.payload;
    },

    updateConversationTitle(state, action: PayloadAction<{ id: string; title: string }>) {
      const conversation = state.conversations.find((c) => c.id === action.payload.id);
      if (conversation) {
        conversation.title = action.payload.title;
      }
    },

    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchConversations
    builder.addCase(fetchConversations.pending, (state) => {
      state.isLoading = true;
      state.isFetching = true; // 标记正在请求
      state.error = null;
    });
    builder.addCase(fetchConversations.fulfilled, (state, action) => {
      state.conversations = action.payload;
      state.isLoading = false;
      state.isFetching = false; // 请求完成
      state.isInitialized = true; // 标记已初始化
    });
    builder.addCase(fetchConversations.rejected, (state, action) => {
      state.error = action.error.message || 'Failed to fetch conversations';
      state.isLoading = false;
      state.isFetching = false; // 请求完成（即使失败）
      state.isInitialized = true; // 即使失败也标记为已初始化
    });

    // createNewConversation
    builder.addCase(createNewConversation.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(createNewConversation.fulfilled, (state, action) => {
      state.conversations.unshift(action.payload);
      state.activeId = action.payload.id;
      state.isLoading = false;
    });
    builder.addCase(createNewConversation.rejected, (state, action) => {
      state.error = action.error.message || 'Failed to create conversation';
      state.isLoading = false;
    });

    // deleteConversation
    builder.addCase(deleteConversation.pending, (state) => {
      state.error = null;
    });
    builder.addCase(deleteConversation.fulfilled, (state, action) => {
      state.conversations = state.conversations.filter((c) => c.id !== action.payload);
      if (state.activeId === action.payload) {
        state.activeId = state.conversations[0]?.id || null;
      }
    });
    builder.addCase(deleteConversation.rejected, (state, action) => {
      state.error = action.error.message || 'Failed to delete conversation';
    });

    // clearConversationHistory
    builder.addCase(clearConversationHistory.fulfilled, (state, action) => {
      const conversation = state.conversations.find((c) => c.id === action.payload);
      if (conversation) {
        conversation.messages = [];
      }
    });

    // fetchConversationMessages
    builder.addCase(fetchConversationMessages.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(fetchConversationMessages.fulfilled, (state, action) => {
      const conversation = state.conversations.find((c) => c.id === action.payload.conversationId);
      if (conversation) {
        conversation.messages = action.payload.messages;
      }
      state.isLoading = false;
    });
    builder.addCase(fetchConversationMessages.rejected, (state, action) => {
      state.error = action.error.message || 'Failed to fetch messages';
      state.isLoading = false;
    });
  },
});

export const { setActiveConversation, updateConversationTitle, clearError } =
  conversationSlice.actions;

export default conversationSlice.reducer;
