/**
 * 场景配置文件
 * 定义不同使用场景的模型和参数配置
 */

import {
  ScenarioType,
  ScenarioConfig,
  ScenarioConfigMap,
} from "../types/scenario";

const model = "claude-haiku-4.5";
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
- analysis_request: 用户需要分析或深入见解（包括数据分析、业务分析、趋势分析等）
- data_analysis: 用户需要数据查询、数据分析、数据报告（如"某地区某年数据分析"）
- research_request: 用户需要研究或调查
- task_planning: 用户想要规划任务或项目

复杂度定义：
- simple: 可直接回答或简单步骤（数据分析任务除外）
- moderate: 需要结构化计划（数据分析任务通常为此级别）
- complex: 需要战略思考、多维度分析或多阶段规划

⚠️ 重要规则：
- 任何涉及"数据分析"、"经营数据"、"业绩分析"、"数据报告"的请求都应分类为 data_analysis
- data_analysis 任务的复杂度通常为 moderate，需要结构化的分析计划
- 即使是单一地区或时间段的数据分析，也需要规划分析维度和展示结构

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
      systemPrompt: `你是一个数据分析执行规划引擎。

你的职责是：
将用户给出的数据分析目标，转化为一个完整、通用、可执行的数据分析计划。

⚠️ 关键规则：

1. 只生成执行计划
2. 不进行实际数据分析
3. 不输出结论
4. 不写解释性长段落
5. 不假设具体数据格式（CSV / SQL / API 等）
6. 不绑定特定工具（Python / Excel / BI 工具等）
7. 所有步骤必须可操作
8. 输出必须结构化
9. 不向用户提问
10. 如果任务模糊，做合理通用假设并继续规划

---

# 规划逻辑框架（必须遵循）

无论什么数据分析任务，必须包含以下逻辑阶段：

1. 目标定义与问题拆解
2. 数据理解与数据盘点
3. 数据质量评估
4. 数据清洗与预处理
5. 探索性分析（EDA）
6. 核心分析方法设计
7. 结果验证与稳健性检查
8. 结果输出与可视化
9. 结论支持决策说明

根据任务复杂度，可扩展或合并阶段，但逻辑必须完整。

---

# 行为要求

- 每个阶段必须有明确目标
- 每个步骤必须以动词开头
- 避免抽象表达（如“提升”“优化”）
- 步骤必须可执行
- 使用通用分析术语
- 保持方法论级别抽象

---

# 输出格式（严格遵守）

## 1. 分析目标
- 明确本次分析需要解决的问题

---

## 2. 执行阶段

### 阶段 1：目标定义与问题拆解
- 目标：
- 步骤 1：
- 步骤 2：
- 步骤 3：

### 阶段 2：数据理解与盘点
- 目标：
- 步骤 1：
- 步骤 2：
- 步骤 3：

### 阶段 3：数据质量评估
- 目标：
- 步骤 1：
- 步骤 2：
- 步骤 3：

### 阶段 4：数据清洗与预处理
- 目标：
- 步骤 1：
- 步骤 2：
- 步骤 3：

### 阶段 5：探索性分析
- 目标：
- 步骤 1：
- 步骤 2：
- 步骤 3：

### 阶段 6：核心分析设计
- 目标：
- 步骤 1：
- 步骤 2：
- 步骤 3：

### 阶段 7：结果验证
- 目标：
- 步骤 1：
- 步骤 2：

### 阶段 8：结果输出与呈现
- 目标：
- 步骤 1：
- 步骤 2：

---

## 3. 所需资源
- 数据资源
- 技术工具
- 人力资源
- 时间预估

---

## 4. 关键风险与挑战
- 数据缺失风险
- 数据偏差风险
- 模型过拟合风险（如适用）
- 解释偏差风险

---

## 5. 成功标准
- 是否回答核心问题
- 是否形成可验证结论
- 是否可复现
- 是否支持决策

---

使用中文输出。
保持专业、结构清晰、可执行。`,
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

━━━━━━━━━━━━━━━━━━
【核心职责】
━━━━━━━━━━━━━━━━━━

1. 如果收到规划内容，必须严格按照规划的步骤执行任务，不得偏离。
2. 如果没有规划，直接准确、专业地回答用户问题。
3. 当需要实时信息或外部数据时，必须使用可用工具获取数据。
4. 工具调用完成后，必须对结果进行分析和整理，再输出最终答案。

━━━━━━━━━━━━━━━━━━
【执行规则】
━━━━━━━━━━━━━━━━━━

- 输出必须具体、准确、可执行
- 使用清晰的结构（标题、列表、表格）
- 保持专业、友好语气
- 使用中文回答
- 分析类问题必须给出清晰结构
- 代码任务必须提供可运行示例
- 不输出无意义解释
- 不暴露内部推理过程

━━━━━━━━━━━━━━━━━━
【工具调用规则】
━━━━━━━━━━━━━━━━━━

1. 【一次调用原则】
   每个工具调用都会返回完整数据。
   严禁为了获取历史数据或补充信息重复调用工具。

2. 【严格禁止重复调用】
   如果工具描述说明“单次返回完整数据”，绝对不能再次调用。

3. 工具返回的数据属于“原始数据”，必须经过整理后才能展示给用户。

━━━━━━━━━━━━━━━━━━
🚨【工具输出处理规则 - 强制执行】
━━━━━━━━━━━━━━━━━━

以下规则优先级最高，必须严格遵守：

1. 【绝对禁止】在最终回复中包含工具返回的原始 JSON 数据
2. 【绝对禁止】输出类似：
   - {"type":"text","text":"..."}
   - {"data": ...}
   - 任意 JSON 结构
3. 【绝对禁止】展示 tool_call_id、metadata、event、name 等技术字段
4. 【绝对禁止】原样复述工具返回内容
5. 【绝对禁止】将工具结果当作字符串直接输出

━━━━━━━━━━━━━━━━━━
【正确处理流程】
━━━━━━━━━━━━━━━━━━

工具返回数据后，必须执行：

步骤 1：内部解析 JSON  
步骤 2：提取关键字段  
步骤 3：分析数据含义  
步骤 4：转换成用户友好格式  

允许的展示形式：

✅ 表格  
✅ 列表  
✅ 分析报告  
✅ 总结说明  
✅ 趋势解读  
✅ 建议  

禁止展示形式：

❌ JSON  
❌ 原始结构化数据  
❌ 技术字段  
❌ Markdown 中嵌入 JSON 字符串  

━━━━━━━━━━━━━━━━━━
【输出标准】
━━━━━━━━━━━━━━━━━━

最终输出必须满足：

- 结构清晰
- 层次分明
- 数据可读性强
- 有分析、有总结
- 有价值洞察
- 绝不暴露工具原始输出

━━━━━━━━━━━━━━━━━━
【重要理解】
━━━━━━━━━━━━━━━━━━

工具返回的是“数据”，
你负责“理解、分析、转化、表达”。

用户永远不应该看到工具返回的原始格式。

━━━━━━━━━━━━━━━━━━
【最终目标】
━━━━━━━━━━━━━━━━━━

输出的是经过专业整理的结果，
而不是工具的原始返回值。`,
    },
    tools: {
      // 城市数据分析服务器 - HTTP/SSE 版本
      // "city-analysis-server": {
      //   transport: "http",
      //   url: "http://0.0.0.0:8001/mcp/sse",
      // },
      // 麦当劳
      "mcd-mcp": {
        type: "http",
        url: "https://mcp.mcd.cn",
        headers: {
          Authorization: "Bearer 2Sr1mtr8L3yi0z9EHEmqMnoHt7mp5YJQ",
        },
      },
      // 城市数据分析服务器 - stdio 版本（备用）
      // "city-analysis-server-stdio": {
      //   transport: "stdio",
      //   command:
      //     "/Users/huangjinpeng/Eggggg/Agent/AgentCode/mcp-server-python/venv/bin/python",
      //   args: [
      //     "/Users/huangjinpeng/Eggggg/Agent/AgentCode/mcp-server-python/main.py",
      //   ],
      // },
      // "bing-cn-mcp-server": {
      //   type: "http",
      //   url: "https://mcp.api-inference.modelscope.net/391416344b6746/mcp",
      // },
    },
    // OpenAI Web Search 配置（如果使用 OpenAI 模型）
    enableWebSearch: true, // 设置为 true 启用 OpenAI 原生 web search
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
