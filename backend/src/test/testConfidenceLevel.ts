/**
 * Confidence Level 测试
 * 验证 confidence 从数值到级别的转换
 */

import { ConfidenceLevel } from '../types/graph';

// 模拟 convertToConfidenceLevel 函数
function convertToConfidenceLevel(confidence: any): ConfidenceLevel {
  // 如果已经是字符串格式
  if (typeof confidence === 'string') {
    const lower = confidence.toLowerCase();
    if (lower === 'high') return ConfidenceLevel.HIGH;
    if (lower === 'medium') return ConfidenceLevel.MEDIUM;
    if (lower === 'low') return ConfidenceLevel.LOW;
  }

  // 如果是数值，转换为级别
  if (typeof confidence === 'number') {
    if (confidence >= 0.8) return ConfidenceLevel.HIGH;
    if (confidence >= 0.5) return ConfidenceLevel.MEDIUM;
    return ConfidenceLevel.LOW;
  }

  // 默认返回 medium
  return ConfidenceLevel.MEDIUM;
}

console.log('=== Confidence Level Conversion Test ===\n');

// 测试字符串输入
console.log('1. Testing string inputs:');
console.log(`   "high" -> ${convertToConfidenceLevel('high')}`);
console.log(`   "HIGH" -> ${convertToConfidenceLevel('HIGH')}`);
console.log(`   "medium" -> ${convertToConfidenceLevel('medium')}`);
console.log(`   "MEDIUM" -> ${convertToConfidenceLevel('MEDIUM')}`);
console.log(`   "low" -> ${convertToConfidenceLevel('low')}`);
console.log(`   "LOW" -> ${convertToConfidenceLevel('LOW')}`);
console.log('');

// 测试数值输入
console.log('2. Testing numeric inputs:');
console.log(`   0.9 -> ${convertToConfidenceLevel(0.9)} (expected: high)`);
console.log(`   0.8 -> ${convertToConfidenceLevel(0.8)} (expected: high)`);
console.log(`   0.7 -> ${convertToConfidenceLevel(0.7)} (expected: medium)`);
console.log(`   0.5 -> ${convertToConfidenceLevel(0.5)} (expected: medium)`);
console.log(`   0.4 -> ${convertToConfidenceLevel(0.4)} (expected: low)`);
console.log(`   0.2 -> ${convertToConfidenceLevel(0.2)} (expected: low)`);
console.log('');

// 测试边界情况
console.log('3. Testing edge cases:');
console.log(`   undefined -> ${convertToConfidenceLevel(undefined)} (expected: medium)`);
console.log(`   null -> ${convertToConfidenceLevel(null)} (expected: medium)`);
console.log(`   "invalid" -> ${convertToConfidenceLevel('invalid')} (expected: medium)`);
console.log('');

// 测试枚举值
console.log('4. Testing enum values:');
console.log(`   ConfidenceLevel.HIGH = "${ConfidenceLevel.HIGH}"`);
console.log(`   ConfidenceLevel.MEDIUM = "${ConfidenceLevel.MEDIUM}"`);
console.log(`   ConfidenceLevel.LOW = "${ConfidenceLevel.LOW}"`);
console.log('');

console.log('✓ All tests completed');
