# 工具重复调用问题修复

## 问题描述

当用户询问"上海市2025年的数据"时，系统错误地调用了两次 `get_region_data` 工具：
1. 第一次：`date_range="2025"`, `date_type="year"` ✓ 正确
2. 第二次：`date_range="202501"`, `date_type="month"` ✗ 错误

## 根本原因

1. LLM 没有严格遵守工具描述中的"一次调用返回完整数据"原则
2. System prompt 中的说明不够明确和具体
3. 缺少对重复工具调用的检测和防护机制

## 解决方案

### 1. 优化 System Prompt（scenarioConfig.ts）

在 EXECUTE 场景的 system prompt 中添加了更详细的工具使用原则：

- 明确说明"严格禁止重复调用"
- 添加具体的正确/错误示例
- 特别强调 `date_type` 参数的使用规则
- 说明年份和月份格式的区别

关键改进：
```
4. 【关键示例 - get_region_data】：
   - ✅ 正确：用户问"上海市2025年的数据" → 只调用一次 get_region_data(region_code="上海市", date_range="2025", date_type="year")
   - ❌ 错误：调用两次，第一次 date_range="2025"，第二次 date_range="202501"（这是完全错误的）
   - ❌ 错误：调用两次，第一次 date_range="2025"，第二次 date_range="2024"（这是重复和浪费）
5. 【date_type 参数说明】：
   - 用户问"某年的数据" → date_type="year", date_range="YYYY"（如 "2025"）
   - 用户问"某月的数据" → date_type="month", date_range="YYYYMM"（如 "202501"）
   - 不要混淆年份和月份的格式
```

### 2. 添加重复调用检测（llmService.ts）

在 `handleToolCallingLoop` 方法中添加了重复调用检测机制：

```typescript
const executedTools = new Set<string>(); // 跟踪已执行的工具调用

// 检测重复的工具调用
const duplicateToolCalls = toolCalls.filter((tc: any) => {
  const toolKey = `${tc.name}:${JSON.stringify(tc.args)}`;
  return executedTools.has(toolKey);
});

if (duplicateToolCalls.length > 0) {
  logger.warn('Detected duplicate tool calls, stopping iteration');
  
  // 添加系统消息，告知 LLM 不要重复调用
  currentMessages.push(new SystemMessage({
    content: '⚠️ 检测到重复的工具调用。请注意：工具已经返回了完整的数据，包含所有时间维度的对比数据。请直接使用已有的工具结果进行分析，不要重复调用相同的工具。'
  }));
  
  // 强制进入最终响应生成
  // ...
}
```

## 预期效果

修复后，当用户询问"上海市2025年的数据"时：
- ✅ 只调用一次 `get_region_data(region_code="上海市", date_range="2025", date_type="year")`
- ✅ 工具返回包含 2025 和 2024 的完整对比数据
- ✅ LLM 直接使用返回的数据进行分析，不再重复调用

## 测试建议

1. 测试年份查询：
   - "上海市2025年的数据"
   - "深