/**
 * 聊天控制器
 * 处理聊天相关的 HTTP 请求
 */

import { Request, Response, NextFunction } from 'express';
import conversationService from '../services/conversationService';
import agentService from '../services/agentService';
import { validateChatRequest } from '../utils/validator';
import logger from '../utils/logger';

/**
 * ChatController 类
 * 处理聊天 API 端点
 */
export class ChatController {
  /**
   * 处理聊天请求 (使用 LangGraph，返回 SSE 流式响应)
   * POST /api/chat
   */
  async streamChat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // 1. 验证请求数据
      const validation = validateChatRequest(req.body);
      if (!validation.valid || !validation.data) {
        res.status(400).json({
          success: false,
          error: validation.error || 'Invalid request'
        });
        return;
      }

      const { conversationId, message } = validation.data;

      logger.info('Agent chat request received', {
        conversationId,
        messageLength: message.length
      });

      // 2. 检查对话是否存在，如果不存在则创建
      const exists = await conversationService.exists(conversationId);
      if (!exists) {
        await conversationService.createConversation('New Chat');
        logger.info('New conversation created for agent chat', {
          conversationId
        });
      }

      // 3. 设置 SSE 响应头
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no'); // 禁用 nginx 缓冲

      // 4. 定义 SSE 发送函数
      const sendSSE = (type: string, content: string, metadata?: Record<string, any>) => {
        // 根据 mcp.md 的格式，发送不同类型的事件
        if (type === 'response') {
          // 文本 token
          res.write(`data: ${JSON.stringify({ type: 'token', content })}\n\n`);
        } else if (type === 'tool_call') {
          // 工具调用
          try {
            const toolData = JSON.parse(content);
            res.write(`data: ${JSON.stringify({ type: 'tool_call', tools: toolData.tools })}\n\n`);
          } catch {
            res.write(`data: ${JSON.stringify({ type: 'tool_call', content })}\n\n`);
          }
        } else if (type === 'tool_start' || type === 'tool_end' || type === 'tool_error') {
          // 工具生命周期事件
          try {
            const toolData = JSON.parse(content);
            res.write(`data: ${JSON.stringify({ type, ...toolData })}\n\n`);
          } catch {
            res.write(`data: ${JSON.stringify({ type, content })}\n\n`);
          }
        } else if (type === 'tool_result') {
          // 工具结果
          try {
            const resultData = JSON.parse(content);
            res.write(`data: ${JSON.stringify({ type: 'tool_result', ...resultData })}\n\n`);
          } catch {
            res.write(`data: ${JSON.stringify({ type: 'tool_result', content })}\n\n`);
          }
        } else if (type === 'token_usage') {
          // Token 使用信息
          try {
            const usageData = JSON.parse(content);
            res.write(`data: ${JSON.stringify({ type: 'token_usage', usage: usageData })}\n\n`);
          } catch {
            res.write(`data: ${JSON.stringify({ type: 'token_usage', content })}\n\n`);
          }
        } else {
          // 其他事件（intent, plan, execute 等）
          const data = JSON.stringify({ type, content, metadata });
          res.write(`data: ${data}\n\n`);
        }
      };

      // 5. 执行 Agent 流程，使用流式回调
      try {
        // 执行 Agent 流程，传入流式回调
        const result = await agentService.executeAgent(
          conversationId, 
          message,
          (step: string, content: string, metadata?: Record<string, any>) => {
            // 发送 SSE 事件
            sendSSE(step, content, metadata);
          }
        );

        // 发送完成标记（不再发送额外的 undefined）
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();

        logger.info('Agent chat completed successfully', {
          conversationId,
          messageId: result.id
        });
      } catch (error: any) {
        // 发送错误信息
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message || 'Agent execution failed' })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();

        logger.error('Agent execution failed', {
          conversationId,
          error: error.message
        });
      }
    } catch (error: any) {
      logger.error('Chat controller error', {
        error: error.message,
        stack: error.stack
      });

      // 如果还没有开始发送 SSE，返回 JSON 错误
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          error: error.message || 'Internal server error'
        });
      } else {
        // 如果已经开始发送 SSE，发送错误事件
        res.write(`data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`);
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();
      }
    }
  }

  /**
   * 创建新对话
   * POST /api/chat/new
   */
  async createConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { title, model } = req.body;

      const conversation = await conversationService.createConversation(title, model);

      res.json({
        success: true,
        conversation
      });

      logger.info('New conversation created', {
        id: conversation.id
      });
    } catch (error: any) {
      logger.error('Failed to create conversation', {
        error: error.message
      });
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to create conversation'
      });
    }
  }

  /**
   * 清除对话历史
   * POST /api/chat/clear
   */
  async clearHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { conversationId } = req.body;

      if (!conversationId) {
        res.status(400).json({
          success: false,
          error: 'Conversation ID is required'
        });
        return;
      }

      await conversationService.clearHistory(conversationId);

      res.json({
        success: true,
        message: 'Chat history cleared successfully'
      });

      logger.info('Chat history cleared', {
        conversationId
      });
    } catch (error: any) {
      logger.error('Failed to clear chat history', {
        error: error.message
      });
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to clear history'
      });
    }
  }

  /**
   * 获取对话列表
   * GET /api/chat/conversations
   */
  async getConversations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const conversations = await conversationService.getAllConversations();

      res.json({
        success: true,
        conversations
      });

      logger.debug('Conversations retrieved', {
        count: conversations.length
      });
    } catch (error: any) {
      logger.error('Failed to get conversations', {
        error: error.message
      });
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get conversations'
      });
    }
  }

  /**
   * 获取对话详情
   * GET /api/chat/conversations/:id
   */
  async getConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const conversation = await conversationService.getConversation(id);

      res.json({
        success: true,
        conversation
      });

      logger.debug('Conversation retrieved', {
        id
      });
    } catch (error: any) {
      logger.error('Failed to get conversation', {
        error: error.message
      });
      res.status(404).json({
        success: false,
        error: error.message || 'Conversation not found'
      });
    }
  }

  /**
   * 获取对话消息列表
   * GET /api/chat/conversations/:id/messages
   */
  async getConversationMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      const messages = await conversationService.getMessages(id);

      res.json({
        success: true,
        messages
      });

      logger.debug('Conversation messages retrieved', {
        conversationId: id,
        count: messages.length
      });
    } catch (error: any) {
      logger.error('Failed to get conversation messages', {
        error: error.message
      });
      res.status(404).json({
        success: false,
        error: error.message || 'Conversation not found'
      });
    }
  }

  /**
   * 获取可用模型列表
   * GET /api/models
   */
  async getModels(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // 返回硬编码的模型列表
      const models = [
        {
          provider: 'POE',
          model: process.env.DEFAULT_MODEL || 'Claude-3.5-Sonnet',
          displayName: 'Claude 3.5 Sonnet',
          description: 'POE - AI model platform',
          maxTokens: 8192,
          supportStreaming: true
        }
      ];

      res.json({
        success: true,
        models
      });

      logger.debug('Models retrieved', {
        count: models.length
      });
    } catch (error: any) {
      logger.error('Failed to get models', {
        error: error.message
      });
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to get models'
      });
    }
  }

  /**
   * 删除对话
   * DELETE /api/chat/conversations/:id
   */
  async deleteConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;

      await conversationService.deleteConversation(id);

      res.json({
        success: true,
        message: 'Conversation deleted successfully'
      });

      logger.info('Conversation deleted', {
        id
      });
    } catch (error: any) {
      logger.error('Failed to delete conversation', {
        error: error.message
      });
      res.status(500).json({
        success: false,
        error: error.message || 'Failed to delete conversation'
      });
    }
  }

}

// 导出单例实例
export default new ChatController();
