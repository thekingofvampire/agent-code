# AI 聊天应用全栈项目

一个通过 POE API 支持多个 AI 模型的全栈聊天应用，具备流式对话功能。

## 项目特性

- 🤖 **Agentic AI**：后端自动执行多步骤流程（Intent → Plan → Execute）
- 🎯 **智能判断**：自动识别用户意图并选择合适的处理流程
- 🌊 **流式输出**：实时显示每个步骤的执行过程
- 💎 **现代化技术栈**：React + TypeScript + Redux + Express
- 📝 **完整类型定义**：全面的 TypeScript 类型支持

## 技术栈

### 前端
- React 18
- TypeScript
- Redux Toolkit
- React Router
- Ant Design
- Tailwind CSS

### 后端
- Node.js >= 18
- TypeScript
- Express
- OpenAI SDK (用于 POE API)
- Winston (日志)

## 项目结构

```
AgentCode/
├── frontend/          # 前端应用
├── backend/           # 后端应用
├── .gitignore
├── README.md
└── package.json
```

## 快速开始

### 环境要求

- Node.js >= 18
- Yarn >= 1.22

### 安装依赖

```bash
# 安装后端依赖
cd backend
yarn install

# 安装前端依赖
cd frontend
yarn install
```

### 配置环境变量

```bash
# 后端配置
cd backend
cp .env.example .env
# 编辑 .env 文件，填入你的 POE API Key
```

> 💡 **获取 POE API Key**: 访问 https://poe.com/api_key

### 运行项目

```bash
# 启动后端（开发模式）
cd backend
yarn dev

# 启动前端（新终端）
cd frontend
yarn start
```

前端将在 `http://localhost:3000` 启动，后端在 `http://localhost:3001`。

## 文档

- [快速开始指南](./QUICKSTART.md) - **从这里开始！**
- [Agent 架构设计](./AGENT_ARCHITECTURE.md) - **⭐ 理解 Agentic AI 流程**
- [场景配置指南](./SCENARIO_CONFIG.md) - 配置不同场景的模型和参数
- [后端架构文档](./backend/README.md)
- [前端架构文档](./frontend/README.md)
- [更改日志](./CHANGES.md)

## License

MIT
