# AgentCode Chat Backend

AI 聊天应用的后端服务 - 基于 Node.js + TypeScript + Express

## 特性

- 🤖 **POE 多模型支持**：通过 POE API 访问多个 AI 模型（GPT-3.5、GPT-4、Claude、Gemini 等）
- 🌊 **流式响应**：基于 Server-Sent Events 的实时对话
- 🏗️ **可扩展架构**：工厂模式 + 单例模式的模型管理
- 📝 **详细注释**：完整的 TypeScript 类型定义和注释

## 技术栈

- Node.js >= 18
- TypeScript
- Express
- OpenAI SDK (用于 POE API)
- Winston (日志)
- UUID

## 项目结构

```
backend/
├── src/
│   ├── config/              # 配置文件
│   ├── models/              # AI 模型封装
│   │   ├── base/           # 基类和类型定义
│   │   └── providers/      # 模型提供商实现
│   ├── services/            # 业务服务层
│   ├── controllers/         # 控制器
│   ├── routes/             # 路由定义
│   ├── middleware/         # 中间件
│   ├── storage/            # 数据存储（内存实现）
│   ├── types/              # TypeScript 类型定义
│   ├── utils/              # 工具函数
│   ├── app.ts              # Express 应用配置
│   └── server.ts           # 服务器入口
├── package.json
├── tsconfig.json
└── .env.example
```

## 快速开始

### 1. 安装依赖

```bash
yarn install
```

### 2. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的 POE API Key：

```env
# 必需
POE_API_KEY=your_poe_api_key_here

# 可选（如果使用自定义 POE API 地址）
POE_BASE_URL=https://api.poe.com/v1
```

### 3. 运行开发服务器

```bash
yarn dev
```

服务器将在 `http://localhost:3001` 启动。

### 4. 构建生产版本

```bash
yarn build
yarn start
```

## API 端点

### 聊天相关

| Method | Endpoint | 描述 |
|--------|----------|------|
| POST | `/api/chat` | 发送消息（流式响应） |
| POST | `/api/chat/new` | 创建新对话 |
| POST | `/api/chat/clear` | 清除对话历史 |
| GET | `/api/chat/conversations` | 获取对话列表 |
| GET | `/api/chat/conversations/:id` | 获取对话详情 |
| DELETE | `/api/chat/conversations/:id` | 删除对话 |
| GET | `/api/models` | 获取可用模型列表 |

### 其他端点

| Method | Endpoint | 描述 |
|--------|----------|------|
| GET | `/health` | 健康检查 |
| GET | `/` | API 信息 |

## API 使用示例

### 发送消息（流式响应）

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId": "test-conversation",
    "message": "Hello, how are you?",
    "model": "gpt-3.5-turbo"
  }'
```

响应（SSE 格式）：
```
data: {"content":"Hello"}\n\n
data: {"content":"!"}\n\n
data: {"content":" I'm doing well"}\n\n
data: [DONE]\n\n
```

### 创建新对话

```bash
curl -X POST http://localhost:3001/api/chat/new \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Chat",
    "model": "claude-sonnet-4.5"
  }'
```

### 获取模型列表

```bash
curl http://localhost:3001/api/models
```

## 架构设计

### 模型层架构

```
BaseModel (抽象基类)
    └── POEProvider (使用 OpenAI SDK)

ModelFactory (工厂模式)
    └── 创建模型实例

ModelManager (单例模式)
    └── 统一管理所有模型
```

### 支持的模型

通过 POE API，您可以使用以下模型：

- **gpt-3.5-turbo** - 快速高效，适合大多数任务
- **gpt-4** - 最强大的模型，适合复杂任务
- **claude-3-opus** - Anthropic 最强大的模型
- **claude-3-sonnet** - 平衡性能和速度
- **gemini-pro** - Google 高级 AI 模型

### 添加新模型

在 `modelConfig.ts` 中添加新的模型配置：

```typescript
export const poeModels: Record<string, ModelConfig> = {
  'your-model-name': {
    provider: ModelProvider.POE,
    apiKey: poeConfig.apiKey,
    model: 'your-model-name',
    baseURL: poeConfig.baseURL
  }
};
```

## 开发指南

### TypeScript 类型

所有类型定义位于 `src/types/` 目录：

- `chat.ts` - 聊天相关类型
- `conversation.ts` - 对话相关类型
- `model.ts` - 模型相关类型
- `plugin.ts` - 插件相关类型
- `mcp.ts` - MCP 相关类型

### 日志

使用 Winston 记录日志，日志文件位于 `logs/` 目录：

- `combined.log` - 所有日志
- `error.log` - 错误日志

### 测试

```bash
# 运行类型检查
yarn type-check

# 构建检查
yarn build
```

## 环境变量

| 变量 | 描述 | 默认值 | 必需 |
|------|------|--------|------|
| PORT | 服务器端口 | 3001 | 否 |
| NODE_ENV | 环境 | development | 否 |
| POE_API_KEY | POE API Key | - | 是 |
| POE_BASE_URL | POE API 地址 | https://api.poe.com/v1 | 否 |
| DEFAULT_MODEL | 默认模型 | gpt-3.5-turbo | 否 |
| DEFAULT_TEMPERATURE | 默认温度 | 0.7 | 否 |
| DEFAULT_MAX_TOKENS | 默认最大 tokens | 2048 | 否 |
| LOG_LEVEL | 日志级别 | info | 否 |

## 注意事项

1. **API Key 安全**：
   - 不要将 `.env` 文件提交到 Git
   - 使用环境变量管理敏感信息

2. **内存存储**：
   - 当前使用内存存储对话数据
   - 服务器重启后数据会丢失
   - 生产环境应使用数据库

3. **流式响应**：
   - SSE 连接需要保持打开
   - 注意处理连接中断和超时

4. **错误处理**：
   - 所有 API 调用都有错误处理
   - 查看日志文件了解详细错误信息

## 待实现功能

- [ ] 数据库持久化
- [ ] 用户认证和授权
- [ ] API 限流
- [ ] 缓存机制
- [ ] 单元测试
- [ ] 集成测试
- [ ] 模型切换 UI
- [ ] 对话导出功能

## License

MIT
