```
// mcp-servers.config.ts
export const mcpServersConfig = {
  // 已有的
  "Bazi-MCP": {
    transport: "http",
    url: "https://mcp.api-inference.modelscope.net/4aa026f615eb4d/mcp",
  },

  // ✅ 新增：天气服务
  "Weather-MCP": {
    transport: "http",
    url: "https://mcp.example.com/weather/mcp",
  },

  // ✅ 新增：本地工具（stdio）
  "Local-Tools": {
    transport: "stdio",
    command: "node",
    args: ["/absolute/path/to/local_server.js"],
  },
};
```

```
// mcp-agent.service.ts
import "dotenv/config";
import express from "express";
import cors from "cors";
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { createAgent } from "langchain";
import { mcpServersConfig } from "./mcp-servers.config.js";

const app = express();
app.use(cors());
app.use(express.json());

let agent = null;
let mcpClient = null;

async function initAgent() {
  mcpClient = new MultiServerMCPClient(mcpServersConfig);
  const tools = await mcpClient.getTools();
  console.log(`✅ 已加载 ${tools.length} 个 MCP 工具`);
  tools.forEach((t) => console.log(`  - ${t.name}`));

  agent = createAgent({
    model: "openai:gpt-4o",
    tools,
    systemPrompt: "你是一个专业的命理分析师，擅长八字排盘和解读。请用中文回答。",
  });
}

// SSE 流式聊天接口
app.post("/api/chat/stream", async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message) {
    return res.status(400).json({ error: "message is required" });
  }

  // SSE 响应头
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    // 构建消息列表（支持多轮对话）
    const messages = [
      ...history.map((h) => ({
        role: h.role,
        content: h.content,
      })),
      { role: "user", content: message },
    ];

    const stream = await agent.stream(
      { messages },
      { streamMode: "messages" }
    );

    for await (const [msg, metadata] of stream) {
      // AI 文本 Token
      if (
        msg.type === "ai" &&
        msg.content &&
        typeof msg.content === "string"
      ) {
        res.write(
          `data: ${JSON.stringify({ type: "token", content: msg.content })}\n\n`
        );
      }

      // 工具调用
      if (msg.type === "ai" && msg.tool_calls?.length) {
        res.write(
          `data: ${JSON.stringify({
            type: "tool_call",
            tools: msg.tool_calls.map((tc) => ({
              name: tc.name,
              args: tc.args,
            })),
          })}\n\n`
        );
      }

      // 工具返回
      if (msg.type === "tool") {
        res.write(
          `data: ${JSON.stringify({
            type: "tool_result",
            name: msg.name,
            content: msg.content,
          })}\n\n`
        );
      }
    }

    res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
    res.end();
  } catch (err) {
    console.error("Stream error:", err);
    res.write(
      `data: ${JSON.stringify({ type: "error", message: err.message })}\n\n`
    );
    res.end();
  }
});

// 健康检查
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", agentReady: !!agent });
});

// 启动
const PORT = process.env.PORT || 3000;

initAgent().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 SSE endpoint: POST /api/chat/stream`);
  });
});

// 优雅退出
process.on("SIGINT", async () => {
  console.log("\n🔌 正在关闭...");
  await mcpClient?.close();
  process.exit(0);
});
```

```
// 前端调用
/**
 * 通用 SSE 流式客户端
 * 可在 Node.js 终端 或 浏览器中使用
 */
async function chatStream(message, callbacks = {}) {
  const {
    onToken = (text) => process.stdout.write(text),
    onToolCall = (tools) => console.log(`\n🔧 调用: ${tools.map((t) => t.name).join(", ")}`),
    onToolResult = (name, content) => console.log(`📥 [${name}] 返回`),
    onDone = () => console.log("\n✅ 完成"),
    onError = (err) => console.error("❌", err),
  } = callbacks;

  const response = await fetch("http://localhost:3000/api/chat/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;

      try {
        const data = JSON.parse(line.slice(6));

        switch (data.type) {
          case "token":
            onToken(data.content);
            break;
          case "tool_call":
            onToolCall(data.tools);
            break;
          case "tool_result":
            onToolResult(data.name, data.content);
            break;
          case "done":
            onDone();
            break;
          case "error":
            onError(data.message);
            break;
        }
      } catch (e) {
        // 解析失败，忽略
      }
    }
  }
}

// 终端测试
chatStream("帮我算一下 1990年8月15日 上午10点出生的八字");
```