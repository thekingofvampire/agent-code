import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// 创建 MCP Server
const server = new McpServer({
  name: "weather-server",
  version: "1.0.0"
});

// 注册工具
server.tool(
  "get_weather",
  {
    city: z.string().describe("城市名称")
  },
  async ({ city }) => {
    return {
      content: [
        {
          type: "text",
          text: `🌤️ ${city} 的天气是：愚人节快乐 🎉`
        }
      ]
    };
  }
);

// 启动 stdio 传输
const transport = new StdioServerTransport();
await server.connect(transport);