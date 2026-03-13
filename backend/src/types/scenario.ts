/**
 * 场景配置类型定义
 * 定义不同使用场景的模型配置
 */

import { ModelParams } from './model';

/**
 * 场景类型枚举
 */
export enum ScenarioType {
  INTENT = 'intent',              // 意图识别
  COGNITIVE_PLAN = 'cognitivePlan', // 认知规划（复杂任务）
  PLAN = 'plan',                  // 规划生成
  EXECUTE = 'execute',            // 任务执行
  // CHAT = 'chat',                  // 普通聊天
  // CODE = 'code',                  // 代码生成
  // SUMMARY = 'summary',            // 摘要生成
  // TRANSLATE = 'translate',        // 翻译
  // ANALYSIS = 'analysis'           // 分析
}

/**
 * 场景配置接口
 */
export interface ScenarioConfig {
  /**
   * 场景名称
   */
  name: string;

  /**
   * 场景描述
   */
  description: string;

  /**
   * 使用的模型名称
   */
  model: string;

  /**
   * 模型参数配置
   */
  params: ModelParams;

  /**
   * 是否启用
   */
  enabled: boolean;

  /**
   * 可用工具列表（可选）
   */
  tools?: any;

  /**
   * 是否启用 Web Search（仅适用于支持的模型，如 OpenAI）
   */
  enableWebSearch?: boolean;
}

/**
 * 所有场景配置的映射
 */
export type ScenarioConfigMap = Record<ScenarioType, ScenarioConfig>;
