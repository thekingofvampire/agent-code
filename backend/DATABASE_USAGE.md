# 数据库使用指南

## 概述

本项目使用 TypeORM + SQLite 进行数据持久化存储。数据库文件位于 `backend/data/agent.db`。

## 数据库架构

### 实体 (Entities)

#### 1. Conversation (对话)
- `id`: 主键，UUID
- `title`: 对话标题
- `metadata`: JSON 元数据（模型、意图、复杂度等）
- `status`: 状态 ('active' | 'archived' | 'deleted')
- `createdAt`: 创建时间
- `updatedAt`: 更新时间
- `messages`: 关联的消息列表

#### 2. Message (消息)
- `id`: 主键，自动生成 UUID
- `conversationId`: 所属对话 ID（外键）
- `role`: 角色 ('user' | 'assistant' | 'system')
- `content`: 消息内容（文本）
- `metadata`: JSON 元数据（模型、token 使用量等）
- `createdAt`: 创建时间
- `conversation`: 关联的对话
- `toolExecutions`: 关联的工具执行记录

#### 3. ToolExecution (工具执行)
- `id`: 主键，自动生成 UUID
- `messageId`: 所属消息 ID（外键）
- `toolName`: 工具名称
- `input`: 工具输入参数（JSON）
- `output`: 工具输出结果（JSON）
- `status`: 执行状态 ('pending' | 'success' | 'error')
- `error`: 错误信息（可选）
- `startTime`: 开始时间
- `endTime`: 结束时间
- `duration`: 执行时长（毫秒）
- `message`: 关联的消息

## 仓库 (Repositories)

### ConversationRepository

```typescript
// 创建对话
await ConversationRepository.create({
  id: 'uuid',
  title: '对话标题',
  status: 'active'
});

// 查找对话
const conversation = await ConversationRepository.findById('conversation-id');

// 查找所有对话
const { conversations, total } = await ConversationRepository.findAll({
  status: 'active',
  limit: 10,
  offset: 0
});

// 更新对话
await ConversationRepository.update('conversation-id', {
  title: '新标题'
});

// 软删除对话（设置 status='deleted'）
await ConversationRepository.softDelete('conversation-id');

// 硬删除对话
await ConversationRepository.delete('conversation-id');
```

### MessageRepository

```typescript
// 创建消息
await MessageRepository.create({
  conversationId: 'conversation-id',
  role: 'user',
  content: '消息内容'
});

// 查找消息
const message = await MessageRepository.findById('message-id');

// 查找对话的所有消息
const messages = await MessageRepository.findByConversationId('conversation-id');

// 删除对话的所有消息
const count = await MessageRepository.deleteByConversationId('conversation-id');
```

### ToolExecutionRepository

```typescript
// 创建工具执行记录
await ToolExecutionRepository.create({
  messageId: 'message-id',
  toolName: 'get_region_data',
  input: { region_code: '310000', year: 2025 },
  status: 'pending'
});

// 更新工具执行结果
await ToolExecutionRepository.update('execution-id', {
  status: 'success',
  output: { data: '...' },
  endTime: new Date(),
  duration: 1500
});

// 查找消息的所有工具执行记录
const executions = await ToolExecutionRepository.findByMessageId('message-id');
```

## 服务层 (Services)

### ConversationService

提供高级业务逻辑封装：

```typescript
import conversationService from './services/conversationService';

// 创建对话
const conversation = await conversationService.createConversation('标题', 'model-name');

// 获取对话
const conversation = await conversationService.getConversation('conversation-id');

// 获取所有对话
const conversations = await conversationService.getAllConversations();

// 添加用户消息
const message = await conversationService.addUserMessage('conversation-id', '消息内容');

// 添加助手消息
const message = await conversationService.addAssistantMessage('conversation-id', '回复内容');

// 获取对话消息列表
const messages = await conversationService.getMessages('conversation-id');

// 删除对话（软删除）
await conversationService.deleteConversation('conversation-id');

// 清除对话历史
await conversationService.clearHistory('conversation-id');

// 获取对话统计
const stats = await conversationService.getStats('conversation-id');
```

## API 端点

### 对话管理

- `POST /api/chat/new` - 创建新对话
- `GET /api/chat/conversations` - 获取对话列表
- `GET /api/chat/conversations/:id` - 获取对话详情
- `DELETE /api/chat/conversations/:id` - 删除对话（软删除）
- `POST /api/chat/clear` - 清除对话历史

### 聊天

- `POST /api/chat` - 发送消息（SSE 流式响应）

## 数据库初始化

数据库在服务器启动时自动初始化：

```typescript
// backend/src/server.ts
await initializeDatabase();
```

配置项：
- `synchronize: true` - 开发环境自动同步表结构
- `logging: false` - 关闭 SQL 日志
- 数据库文件：`backend/data/agent.db`

## 注意事项

1. **软删除**: 对话删除使用软删除（`status='deleted'`），不会真正删除数据
2. **级联删除**: 删除对话时，关联的消息和工具执行记录会自动删除（`onDelete: 'CASCADE'`）
3. **事务**: 复杂操作建议使用事务确保数据一致性
4. **生产环境**: 生产环境应将 `synchronize` 设为 `false`，使用 migration 管理表结构变更

## 扩展建议

1. 添加工具执行记录到 Agent 流程中
2. 创建数据统计和分析 API
3. 实现对话导出功能
4. 添加全文搜索功能
5. 实现对话归档和恢复功能
