/**
 * POE 连接测试脚本
 * 用于测试 POE API 连接和代理配置
 */

import dotenv from "dotenv";
import OpenAI from "openai";
import { SocksProxyAgent } from "socks-proxy-agent";
import nodeFetch, { RequestInfo, RequestInit } from "node-fetch";

// 加载环境变量
dotenv.config();

async function testPoeConnection() {
  console.log("=== POE Connection Test ===\n");

  // 1. 检查环境变量
  console.log("1. Checking environment variables...");
  const apiKey = process.env.POE_API_KEY;
  const baseURL = process.env.POE_BASE_URL || "https://api.poe.com/v1";
  const socksProxy = process.env.SOCKS_PROXY;

  console.log(
    `   API Key: ${apiKey ? "✓ Set (length: " + apiKey.length + ")" : "✗ Not set"}`,
  );
  console.log(`   Base URL: ${baseURL}`);
  console.log(`   SOCKS Proxy: ${socksProxy || "✗ Not configured"}\n`);

  if (!apiKey) {
    console.error("❌ POE_API_KEY is not set in .env file");
    process.exit(1);
  }

  // 2. 测试代理连接（如果配置了）
  if (socksProxy) {
    console.log("2. Testing SOCKS proxy connection...");
    try {
      const socksAgent = new SocksProxyAgent(socksProxy);
      console.log(`   ✓ SOCKS proxy agent created: ${socksProxy}`);

      // 测试代理连接
      console.log("   Testing proxy with a simple request...");
      const testResponse = await nodeFetch("https://api.poe.com/v1/models", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        agent: socksAgent,
        timeout: 30000, // 30 秒超时
      } as any);

      console.log(`   Response status: ${testResponse.status}`);
      if (testResponse.ok) {
        console.log("   ✓ Proxy connection successful\n");
      } else {
        console.log(
          `   ⚠ Proxy connected but API returned: ${testResponse.statusText}\n`,
        );
      }
    } catch (error: any) {
      console.error(`   ❌ Proxy connection failed: ${error.message}\n`);
      console.error("   Please check:");
      console.error("   - Is your proxy server running?");
      console.error("   - Is the proxy address correct?");
      console.error("   - Can you access the internet through the proxy?\n");
    }
  } else {
    console.log("2. No proxy configured, testing direct connection...\n");
  }

  // 3. 测试 OpenAI SDK 配置
  console.log("3. Testing OpenAI SDK with POE API...");
  try {
    const clientOptions: any = {
      apiKey,
      baseURL,
    };

    // 如果配置了代理，添加自定义 fetch
    if (socksProxy) {
      const socksAgent = new SocksProxyAgent(socksProxy);
      clientOptions.fetch = async (
        url: RequestInfo | URL,
        init?: RequestInit,
      ) => {
        console.log(`   Fetching: ${url}`);
        return nodeFetch(
          url as any,
          {
            ...init,
            agent: socksAgent,
            timeout: 30000, // 30 秒超时
          } as any,
        );
      };
      console.log("   ✓ Custom fetch with proxy configured");
    }

    const client = new OpenAI(clientOptions);
    console.log("   ✓ OpenAI client created\n");

    // 4. 测试列出模型
    console.log("4. Testing API: Listing available models...");
    try {
      const models = await client.models.list();
      console.log(`   ✓ Successfully retrieved models`);
      console.log(`   Available models count: ${models.data.length}`);

      if (models.data.length > 0) {
        console.log("\n   First 5 models:");
        models.data.slice(0, 5).forEach((model: any) => {
          console.log(`   - ${model.id}`);
        });
      }
      console.log("");
    } catch (error: any) {
      console.error(`   ❌ Failed to list models: ${error.message}`);
      if (error.status) {
        console.error(`   HTTP Status: ${error.status}`);
      }
      console.log("");
    }

    // 5. 测试简单的聊天请求
    console.log("5. Testing API: Simple chat completion...");
    try {
      const response = await client.chat.completions.create({
        model: "gpt-3.5-turbo", // 使用一个通用的模型名
        messages: [
          {
            role: "user",
            content: 'Say "Hello, POE API is working!" in one sentence.',
          },
        ],
        max_tokens: 50,
        stream: false,
      });

      const content = response.choices[0]?.message?.content || "";
      console.log(`   ✓ Chat completion successful`);
      console.log(`   Response: ${content}`);

      if (response.usage) {
        console.log(
          `   Token usage: ${response.usage.total_tokens} total (${response.usage.prompt_tokens} prompt + ${response.usage.completion_tokens} completion)`,
        );
      }
      console.log("");
    } catch (error: any) {
      console.error(`   ❌ Chat completion failed: ${error.message}`);
      if (error.status) {
        console.error(`   HTTP Status: ${error.status}`);
      }
      if (error.code) {
        console.error(`   Error Code: ${error.code}`);
      }
      console.log("");
    }

    // 6. 测试流式聊天
    console.log("6. Testing API: Streaming chat completion...");
    try {
      const stream = await client.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: "Count from 1 to 5." }],
        max_tokens: 50,
        stream: true,
      });

      console.log("   ✓ Stream started, receiving chunks:");
      let chunkCount = 0;
      let fullContent = "";

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta;
        if (delta?.content) {
          fullContent += delta.content;
          chunkCount++;
        }
      }

      console.log(`   ✓ Stream completed`);
      console.log(`   Chunks received: ${chunkCount}`);
      console.log(`   Full response: ${fullContent}`);
      console.log("");
    } catch (error: any) {
      console.error(`   ❌ Streaming failed: ${error.message}`);
      if (error.status) {
        console.error(`   HTTP Status: ${error.status}`);
      }
      console.log("");
    }

    console.log("=== Test Summary ===");
    console.log("✓ Connection test completed");
    console.log("If you see errors above, please check:");
    console.log("1. POE_API_KEY is valid and has sufficient credits");
    console.log("2. POE_BASE_URL is correct (default: https://api.poe.com/v1)");
    console.log(
      "3. If using proxy, ensure SOCKS_PROXY is running and accessible",
    );
    console.log("4. Network connectivity and firewall settings");
  } catch (error: any) {
    console.error(`\n❌ Fatal error: ${error.message}`);
    if (error.stack) {
      console.error("\nStack trace:");
      console.error(error.stack);
    }
    process.exit(1);
  }
}

// 运行测试
testPoeConnection().catch((error) => {
  console.error("Unhandled error:", error);
  process.exit(1);
});
