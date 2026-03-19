// 测试聊天API的脚本
const axios = require('axios');

async function testChatAPI() {
  const backendURL = 'http://localhost:3001';
  
  console.log('🔍 测试聊天API...');
  
  try {
    // 1. 创建新对话
    console.log('📝 创建新对话...');
    const createResponse = await axios.post(`${backendURL}/api/chat/new`, {
      title: 'POE连接测试'
    });
    
    const conversationId = createResponse.data.conversation?.id || createResponse.data.id;
    console.log('✅ 对话创建成功');
    console.log('完整响应:', JSON.stringify(createResponse.data, null, 2));
    console.log('提取的ID:', conversationId);
    
    // 2. 发送测试消息
    console.log('💬 发送测试消息...');
    const chatResponse = await axios.post(`${backendURL}/api/chat`, {
      conversationId: conversationId,
      message: '你好，请简单介绍一下你自己'
    });
    
    console.log('✅ 聊天API测试成功！');
    console.log('响应:', chatResponse.data);
    
  } catch (error) {
    console.log('❌ 聊天API测试失败:');
    if (error.response) {
      console.log('状态码:', error.response.status);
      console.log('错误信息:', error.response.data);
    } else {
      console.log('网络错误:', error.message);
    }
  }
}

testChatAPI();