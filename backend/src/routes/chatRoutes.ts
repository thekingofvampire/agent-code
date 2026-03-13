/**
 * 聊天路由
 * 定义聊天相关的 API 路由
 */

import { Router, type Router as RouterType } from 'express';
import chatController from '../controllers/chatController';

const router: RouterType = Router();

/**
 * @route   POST /api/chat
 * @desc    发送消息（流式响应）
 * @access  Public
 * @body    { conversationId: string, message: string, model?: string }
 */
router.post('/chat', (req, res, next) => {
  chatController.streamChat(req, res, next);
});

/**
 * @route   POST /api/chat/new
 * @desc    创建新对话
 * @access  Public
 * @body    { title?: string, model?: string }
 */
router.post('/chat/new', (req, res, next) => {
  chatController.createConversation(req, res, next);
});

/**
 * @route   POST /api/chat/clear
 * @desc    清除对话历史
 * @access  Public
 * @body    { conversationId: string }
 */
router.post('/chat/clear', (req, res, next) => {
  chatController.clearHistory(req, res, next);
});

/**
 * @route   GET /api/chat/conversations
 * @desc    获取对话列表
 * @access  Public
 */
router.get('/chat/conversations', (req, res, next) => {
  chatController.getConversations(req, res, next);
});

/**
 * @route   GET /api/chat/conversations/:id
 * @desc    获取对话详情（不含消息）
 * @access  Public
 * @param   id - 对话 ID
 */
router.get('/chat/conversations/:id', (req, res, next) => {
  chatController.getConversation(req, res, next);
});

/**
 * @route   GET /api/chat/conversations/:id/messages
 * @desc    获取对话的消息列表
 * @access  Public
 * @param   id - 对话 ID
 */
router.get('/chat/conversations/:id/messages', (req, res, next) => {
  chatController.getConversationMessages(req, res, next);
});

/**
 * @route   DELETE /api/chat/conversations/:id
 * @desc    删除对话
 * @access  Public
 * @param   id - 对话 ID
 */
router.delete('/chat/conversations/:id', (req, res, next) => {
  chatController.deleteConversation(req, res, next);
});

/**
 * @route   GET /api/models
 * @desc    获取可用模型列表
 * @access  Public
 */
router.get('/models', (req, res, next) => {
  chatController.getModels(req, res, next);
});

export default router;
