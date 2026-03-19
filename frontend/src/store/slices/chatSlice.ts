/**
 * 聊天状态管理 Slice
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, Message, AgentStep } from '../../types/chat';
import { v4 as uuidv4 } from 'uuid';

const initialState: ChatState = {
  currentConversationId: null,
  messages: {},
  isStreaming: false,
  streamingMessageId: null,
  currentStep: null,
  error: null,
  isLoading: false,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    // 设置当前对话
    setCurrentConversation(state, action: PayloadAction<string>) {
      state.currentConversationId = action.payload;
      if (!state.messages[action.payload]) {
        state.messages[action.payload] = [];
      }
    },

    // 添加用户消息
    addUserMessage(state, action: PayloadAction<{ conversationId: string; content: string }>) {
      const { conversationId, content } = action.payload;
      const message: Message = {
        id: uuidv4(),
        conversationId,
        role: 'user',
        content,
        timestamp: Date.now(),
      };

      if (!state.messages[conversationId]) {
        state.messages[conversationId] = [];
      }
      state.messages[conversationId].push(message);
    },

    // 初始化助手流式消息
    initStreamingMessage(state, action: PayloadAction<{ conversationId: string; step: AgentStep }>) {
      const { conversationId, step } = action.payload;
      const messageId = uuidv4();

      const message: Message = {
        id: messageId,
        conversationId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
        step,
      };

      if (!state.messages[conversationId]) {
        state.messages[conversationId] = [];
      }
      state.messages[conversationId].push(message);

      state.isStreaming = true;
      state.streamingMessageId = messageId;
      state.currentStep = step;
    },

    // 追加流式内容
    appendStreamChunk(
      state,
      action: PayloadAction<{ content: string; step: AgentStep; metadata?: Record<string, any> }>
    ) {
      if (!state.streamingMessageId || !state.currentConversationId) return;

      const messages = state.messages[state.currentConversationId];
      const message = messages.find((m) => m.id === state.streamingMessageId);

      if (message) {
        message.content += action.payload.content;
        message.step = action.payload.step;
        if (action.payload.metadata) {
          message.metadata = { ...message.metadata, ...action.payload.metadata };
        }
      }

      state.currentStep = action.payload.step;
    },

    // 工具调用开始
    toolCallStart(state, action: PayloadAction<{ toolCallId: string; name: string; input: any }>) {
      if (!state.streamingMessageId || !state.currentConversationId) return;
      const messages = state.messages[state.currentConversationId];
      const message = messages?.find((m) => m.id === state.streamingMessageId);
      if (message) {
        if (!message.toolCalls) message.toolCalls = [];
        message.toolCalls.push({
          toolCallId: action.payload.toolCallId,
          name: action.payload.name,
          input: action.payload.input,
          status: 'running',
        });
      }
    },

    // 工具调用结束
    toolCallEnd(state, action: PayloadAction<{ toolCallId: string; name: string; output: any }>) {
      if (!state.streamingMessageId || !state.currentConversationId) return;
      const messages = state.messages[state.currentConversationId];
      const message = messages?.find((m) => m.id === state.streamingMessageId);
      if (message?.toolCalls) {
        const tc = message.toolCalls.find((t) => t.toolCallId === action.payload.toolCallId);
        if (tc) {
          tc.output = action.payload.output;
          tc.status = 'done';
        } else {
          // 没有 start 事件时直接追加
          message.toolCalls.push({
            toolCallId: action.payload.toolCallId,
            name: action.payload.name,
            output: action.payload.output,
            status: 'done',
          });
        }
      }
    },

    // 工具调用错误
    toolCallError(state, action: PayloadAction<{ toolCallId: string; name: string; error: string }>) {
      if (!state.streamingMessageId || !state.currentConversationId) return;
      const messages = state.messages[state.currentConversationId];
      const message = messages?.find((m) => m.id === state.streamingMessageId);
      if (message?.toolCalls) {
        const tc = message.toolCalls.find((t) => t.toolCallId === action.payload.toolCallId);
        if (tc) {
          tc.error = action.payload.error;
          tc.status = 'error';
        }
      }
    },

    // 完成流式消息
    finalizeStream(state) {
      state.isStreaming = false;
      state.streamingMessageId = null;
      state.currentStep = null;
    },

    // 设置 Token 使用信息
    setTokenUsage(state, action: PayloadAction<{ conversationId: string; usage: any }>) {
      const { conversationId, usage } = action.payload;
      const messages = state.messages[conversationId];
      
      if (messages && messages.length > 0) {
        // 将 token 使用信息添加到最后一条助手消息
        const lastMessage = messages[messages.length - 1];
        if (lastMessage.role === 'assistant') {
          lastMessage.tokenUsage = usage;
        }
      }
    },

    // 清除对话历史
    clearMessages(state, action: PayloadAction<string>) {
      state.messages[action.payload] = [];
    },

    // 设置所有消息（用于加载历史）
    setMessages(state, action: PayloadAction<{ conversationId: string; messages: Message[] }>) {
      const { conversationId, messages } = action.payload;
      state.messages[conversationId] = messages;
    },

    // 设置错误
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
      state.isStreaming = false;
    },

    // 设置加载状态
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },

    // 重置聊天状态
    resetChat(state) {
      state.currentConversationId = null;
      state.messages = {};
      state.isStreaming = false;
      state.streamingMessageId = null;
      state.currentStep = null;
      state.error = null;
      state.isLoading = false;
    },
  },
});

export const {
  setCurrentConversation,
  addUserMessage,
  initStreamingMessage,
  appendStreamChunk,
  toolCallStart,
  toolCallEnd,
  toolCallError,
  finalizeStream,
  setTokenUsage,
  clearMessages,
  setMessages,
  setError,
  setLoading,
  resetChat,
} = chatSlice.actions;

export default chatSlice.reducer;
