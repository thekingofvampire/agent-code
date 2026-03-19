// 测试POE连接 - 使用 @langchain/anthropic + node-fetch 代理
const { ChatAnthropic } = require('@langchain/anthropic');
const Anthropic = require('@anthropic-ai/sdk');
const { SocksProxyAgent } = require('socks-proxy-agent');
const nodeFetch = require('node-fetch');

async function testPoeConnection() {
  const apiKey = 'mT3AYRt1CapWMWHuaANtrRGnZIXiFix-5-BS8clhamg';
  const baseURL = 'https://api.poe.com';
  const socksProxy = 'socks5h://127.0.0.1:7897';

  console.log('🔍 测试POE API连接...');
  console.log('API Key:', apiKey.substring(0, 10) + '...');
  console.log('Base URL:', baseURL);
  console.log('🌐 使用SOCKS代理:', socksProxy);

  const socksAgent = new SocksProxyAgent(socksProxy);

  // 用 node-fetch 作为底层 fetch，SocksProxyAgent 才能生效
  const customFetch = (url, init) => nodeFetch(url, { ...init, agent: socksAgent });

  const client = new ChatAnthropic({
    apiKey,
    anthropicApiUrl: baseURL,
    model: 'claude-haiku-4.5',
    temperature: 0.7,
    maxTokens: 100,
    // 注入自定义 Anthropic 客户端，使用 node-fetch + 代理
    createClient: (options) => new Anthropic({ ...options, fetch: customFetch }),
  });

  try {
    const response = await client.invoke([
      { role: 'user', content: '你好，这是一个连接测试' },
    ]);

    console.log('✅ POE连接成功！');
    console.log('响应内容:', response.content);
    if (response.usage_metadata) {
      console.log('Token使用:', response.usage_metadata);
    }
  } catch (error) {
    console.log('❌ POE连接失败:');
    console.log('错误信息:', error.message);
    if (error.status) console.log('状态码:', error.status);
  }
}

testPoeConnection();
