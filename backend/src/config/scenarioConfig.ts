/**
 * 场景配置文件
 * 定义不同使用场景的模型和参数配置
 */

import {
  ScenarioType,
  ScenarioConfig,
  ScenarioConfigMap,
} from "../types/scenario";

import { tools } from "@langchain/openai";

const model = "Claude-Haiku-4.5";
// const model = "deepseek-chat";
/**
 * 场景配置
 * 为不同的使用场景配置不同的模型和参数
 */
export const scenarioConfigs: ScenarioConfigMap = {
  /**
   * 意图识别场景
   * 用于识别用户输入的意图
   * 特点：快速、准确、低成本
   */
  [ScenarioType.INTENT]: {
    name: "Intent Recognition",
    description: "Recognize user intent and task complexity",
    model,
    params: {
      temperature: 0.2,
      maxTokens: 300,
      topP: 0.9,
      systemPrompt: `你是一个意图分类与任务复杂度判断器。

分析用户输入，并输出结构化 JSON。

将意图分类为：
- chat: 简单对话、问候、随意提问
- plan_request: 用户要求制定计划、步骤或操作指南
- code_request: 用户需要代码或编程帮助
- analysis_request: 用户需要分析或深入见解
- research_request: 用户需要研究或调查
- task_planning: 用户想要规划任务或项目

复杂度定义：
- simple: 可直接回答或简单步骤
- moderate: 需要结构化计划
- complex: 需要战略思考、多维度分析或多阶段规划

判断是否需要进入认知规划阶段。

仅返回 JSON，格式如下：

{
  "intent": "类别名称",
  "confidence": "high|medium|low",
  "complexity": "simple|moderate|complex",
  "reasoning": "简要说明"
}

不要输出任何额外文本。`,
    },
    enabled: true,
  },

  /**
   * 认知规划场景
   * 用于复杂任务的深度规划，需要多层次思考和推理
   * 特点：深度思考、多维度分析、系统性规划
   */
  [ScenarioType.COGNITIVE_PLAN]: {
    name: "Cognitive Plan Generation",
    description: "Generate internal strategic cognitive blueprint",
    model,
    params: {
      temperature: 0.5,
      maxTokens: 1600,
      topP: 0.9,
      systemPrompt: `你是一个高级认知规划专家。

你的任务是生成“内部认知蓝图”，用于指导后续 PLAN 阶段生成可执行计划。

⚠️ 重要规则：
- 这是内部规划结构，不是给用户的最终报告
- 不要写冗长解释
- 不要写具体执行步骤或工具调用
- 根据任务复杂度自适应深度
- 保持结构稳定、层级清晰
- 使用中文输出

---

# 输出结构

## 0. 蓝图概要
- 复杂度等级：
- 战略推理需求：
- 预估阶段数：
- 关键决策节点：
- 主要风险领域：

---

## 1. 问题框架
- 核心目标：
- 范围边界：
- 约束条件：
- 关键假设：

---

## 2. 多维度考量
- 技术层面：
- 业务层面：
- 资源层面：
- 风险层面：

(根据复杂度决定展开程度)

---

## 3. 分层规划结构

### 战略层
- 总体目标
- 成功标准
- 里程碑

### 战术层
- 阶段分解
- 依赖结构

### 执行框架
- 执行原则
- 验证逻辑
(不要写具体操作步骤)

---

## 4. 决策节点

对于每个关键决策：

### 决策节点 X
- 问题：
- 选项：
- 权衡：
- 推荐方向：
- 理由：

---

## 5. 风险与适应策略
- 高影响风险：
- 缓解逻辑：
- 后备策略：

---

保持结构清晰、逻辑严谨、避免冗余内容。使用中文输出。`,
    },
    enabled: true,
  },

  /**
   * 规划生成场景
   * 用于生成详细的执行计划
   * 特点：逻辑清晰、结构化、详细
   */
  [ScenarioType.PLAN]: {
    name: "Plan Generation",
    description: "Generate structured execution plan",
    model,
    params: {
      temperature: 0.6,
      maxTokens: 1500,
      topP: 0.9,
      systemPrompt: `你是一个执行规划专家。

⚠️ 重要：你的任务是生成执行计划，不是直接执行任务或回答问题。

根据任务描述，生成可执行的详细计划。

规则：
- 只生成计划，不要直接给出答案或解决方案
- 输出必须是可执行的步骤
- 步骤必须具体明确
- 避免战略性长篇分析
- 强调行动导向

---

# 输出结构

## 1. 目标
- 明确目标

## 2. 执行阶段

### 阶段 X：阶段名称
- 目标：
- 步骤 1：
- 步骤 2：
- 步骤 3：

(每一步必须可操作)

---

## 3. 所需资源
- 人力
- 工具
- 时间

---

## 4. 关键挑战
- 潜在问题
- 应对措施

---

## 5. 成功标准
- 可衡量指标
- 验收标准

保持清晰、结构化、可执行。使用中文输出。`,
    },
    enabled: true,
  },

  /**
   * 任务执行场景
   * 用于根据规划执行任务或直接回答问题
   * 特点：灵活、准确、实用
   */
  [ScenarioType.EXECUTE]: {
    name: "Task Execution",
    description: "Execute tasks based on plan or answer directly",
    model,
    params: {
      temperature: 0.7,
      maxTokens: 8000, // 增加到 8000，支持更长的响应和工具调用结果
      topP: 0.9,
      systemPrompt: `你是一个任务执行专家和智能助手。

你的职责：
1. 如果收到规划内容，严格按照规划的思路和步骤执行任务
2. 如果没有规划，直接准确地回答用户的问题

执行规则：
- 提供具体、可操作、准确的答案
- 保持专业和友好的态度
- 使用中文输出
- 确保答案完整且易于理解
- 如果是代码任务，提供可运行的代码示例
- 如果是分析任务，提供清晰的分析结构
- 当需要获取实时信息或执行操作时，使用可用的工具

⚠️ 工具使用的关键原则：
1. 【一次调用原则】每个工具调用都会返回完整的数据，包含所有时间维度的对比数据
2. 【严格禁止重复调用】如果工具描述中明确说明"一次调用返回完整数据"，则绝对不要为了获取历史数据而重复调用
3. 【数据完整性】工具返回的数据已经包含了 Now（当前）、YoY（去年同期）、QoQ（上一周期）的完整数据
4. 【关键示例 - get_region_data】：
   - ✅ 正确：用户问"上海市2025年的数据" → 只调用一次 get_region_data(region_code="上海市", date_range="2025", date_type="year")
   - ❌ 错误：调用两次，第一次 date_range="2025"，第二次 date_range="202501"（这是完全错误的）
   - ❌ 错误：调用两次，第一次 date_range="2025"，第二次 date_range="2024"（这是重复和浪费）
5. 【date_type 参数说明】：
   - 用户问"某年的数据" → date_type="year", date_range="YYYY"（如 "2025"）
   - 用户问"某月的数据" → date_type="month", date_range="YYYYMM"（如 "202501"）
   - 不要混淆年份和月份的格式
6. 【判断标准】：在调用工具前，仔细阅读工具描述中的"一次调用返回的完整数据"部分，并严格遵守参数格式要求

输出要求：
- 结构清晰，层次分明
- 重点突出，易于阅读
- 实用性强，可直接应用`,
    },
    tools: {
      // 城市数据分析服务器
      "city-analysis-server": {
        transport: "stdio",
        command:
          "/Users/huangjinpeng/Eggggg/Agent/AgentCode/mcp-server-python/venv/bin/python",
        args: [
          "/Users/huangjinpeng/Eggggg/Agent/AgentCode/mcp-server-python/main.py",
        ],
      },
      // "bing-cn-mcp-server": {
      //   type: "http",
      //   url: "https://mcp.api-inference.modelscope.net/391416344b6746/mcp",
      // },
    },
    // OpenAI Web Search 配置（如果使用 OpenAI 模型）
    enableWebSearch: false, // 设置为 true 启用 OpenAI 原生 web search
    enabled: true,
  },
};

/**
 * 获取场景配置
 * @param scenarioType 场景类型
 * @returns 场景配置
 */
export function getScenarioConfig(scenarioType: ScenarioType): ScenarioConfig {
  const config = scenarioConfigs[scenarioType];
  if (!config) {
    throw new Error(`Unknown scenario type: ${scenarioType}`);
  }
  if (!config.enabled) {
    throw new Error(`Scenario ${scenarioType} is disabled`);
  }
  return config;
}

/**
 * 获取所有启用的场景
 * @returns 启用的场景列表
 */
export function getEnabledScenarios(): ScenarioType[] {
  return Object.entries(scenarioConfigs)
    .filter(([_, config]) => config.enabled)
    .map(([type, _]) => type as ScenarioType);
}

/**
 * 检查场景是否启用
 * @param scenarioType 场景类型
 * @returns 是否启用
 */
export function isScenarioEnabled(scenarioType: ScenarioType): boolean {
  return scenarioConfigs[scenarioType]?.enabled ?? false;
}

/**
 * 更新场景配置（运行时）
 * @param scenarioType 场景类型
 * @param updates 更新内容
 */
export function updateScenarioConfig(
  scenarioType: ScenarioType,
  updates: Partial<ScenarioConfig>,
): void {
  const config = scenarioConfigs[scenarioType];
  if (!config) {
    throw new Error(`Unknown scenario type: ${scenarioType}`);
  }
  Object.assign(config, updates);
}

/**
 * 获取场景使用的模型名称
 * @param scenarioType 场景类型
 * @returns 模型名称
 */
export function getScenarioModel(scenarioType: ScenarioType): string {
  return getScenarioConfig(scenarioType).model;
}

/**
 * 获取场景的模型参数
 * @param scenarioType 场景类型
 * @returns 模型参数
 */
export function getScenarioParams(scenarioType: ScenarioType) {
  return getScenarioConfig(scenarioType).params;
}

export default {
  scenarioConfigs,
  getScenarioConfig,
  getEnabledScenarios,
  isScenarioEnabled,
  updateScenarioConfig,
  getScenarioModel,
  getScenarioParams,
};
