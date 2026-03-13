/**
 * MCP 集成测试脚本
 * 测试 MCP 工具调用功能
 */

import 'dotenv/config';
import llmService from './src/services/llmService';
import { getScenarioConfig } from './src/config/scenarioConfig';
import { ScenarioType } from './src/types/scenario';

async function testMCP() {
  console.log('🧪 开始测试 MCP 集成...\n');

  try {
    // 1. 获取 EXECUTE 场景配置
    const executeConfig = getScenarioConfig(ScenarioType.EXECUTE);
    console.log('✅ 场景配置加载成功');
    console.log('配置的 MCP 服务器:', Object.keys(executeConfig.tools || {}));

    // 2. 初始化 MCP 客户端
    if (executeConfig.tools && Object.keys(executeConfig.tools).length > 0) {
      await llmService.initializeMCP(executeConfig.tools);
      console.log('✅ MCP 客户端初始化成功\n');
    } else {
      console.log('⚠️  未配置 MCP 服务器\n');
      return;
    }

    // 3. 测试工具调用
    console.log('📝 测试消息: "上海天气"\n');
    
    const messages = [
      { role: 'system', content: '你是一个智能助手，可以使用工具获取信息。' },
      { role: 'user', content: '上海天气' }
    ];

    console.log('🔄 调用 LLM (启用 MCP 工具)...\n');

    const response = await llmService.chat({
      messages,
      useMCPTools: true,
      temperature: 0.7,
      maxTokens: 1000
    });

    console.log('📥 LLM 响应:');
    console.log('- 完成原因:', response.finishReason);
    console.log('- 内容长度:', response.content?.length || 0);
    console.log('- 工具调用:', response.toolCalls ? 'YES' : 'NO');
    
    if (response.toolCalls) {
      console.log('\n🔧 工具调用详情:');
      response.toolCalls.forEach((tc: any, idx: number) => {
        console.log(`  ${idx + 1}. ${tc.name}`);
        console.log(`     参数:`, tc.args);
      });
    }

    console.log('\n📄 响应内容:');
    console.log(response.content);

    // 4. 关闭 MCP 客户端
    await llmService.closeMCP();
    console.log('\n✅ MCP 客户端已关闭');

  } catch (error: any) {
    console.error('\n❌ 测试失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// 运行测试
testMCP().then(() => {
  console.log('\n🎉 测试完成');
  process.exit(0);
});
