# 区域经营数据结构定义

## 一、整体数据结构
- 接口返回数据格式为
   ```json
{
  "code": 200,
  "data": [],
  "errCode": 0,
  "message": null,
  "pageInfo": null
}
需要的数据在data内
- 数据类型：`Array<Object>`
- 数组长度：固定为 `3`
- 每个元素代表同一区域在不同时间维度下的**实际业务数据**

## 二、dateType 规则（强约束）
数组中 **必定且仅包含** 以下三个对象：

| dateType | 含义 |
|-----------|------|
| `Now` | 当前统计周期 |
| `YoY` | 去年同期 |
| `QoQ` | 上一统计周期 |

约束规则：
1. 每种 `dateType` 只出现一次
2. 三个对象的 `code` 必定相同
3. 所有数值字段均为该时间周期下的**实际值**
4. 不包含任何增长率字段

## 三、字段定义

### 基础字段
- `code` : String - 区域唯一标识
- `dateType` : String - 时间维度标识（Now / YoY / QoQ）

### 人口与家庭
- `population` : Number - 区域总人口
- `households` : Number - 区域总户数

### 客户数据
- `customer` : Number - 客户总数
- `customer_offline` : Number - 线下客户数
- `customer_online` : Number - 线上客户数

### 渗透率数据
- `penetration` : Number - 总体渗透率
- `penetration_offline` : Number - 线下渗透率
- `penetration_online` : Number - 线上渗透率

### 销售数据
- `sales` : Number - 总销售额
- `sales_offline` : Number - 线下销售额
- `sales_online` : Number - 线上销售额

### 流量数据
- `visitor_count` : Number - 客流量 / 访问人次

## 四、重要逻辑约束（必须遵守）

1. 字段之间**不存在必然计算关系**
   - 不要假设 `customer = offline + online`
   - 不要假设 `sales = offline + online`
   - 不要自动推导渗透率

2. 所有字段均为统计结果，彼此独立

3. 不允许自行构造缺失字段

## 五、同比与环比计算规则

接口不直接返回增长率。如需要计算：

### 1. 同比增长率（YoY）
使用：
- 当前值：`dateType = Now`
- 去年同期值：`dateType = YoY`

公式：
```
同比增长率 = (Now值 - YoY值) / YoY值
```

### 2. 环比增长率（QoQ）
使用：
- 当前值：`dateType = Now`
- 上一周期值：`dateType = QoQ`

公式：
```
环比增长率 = (Now值 - QoQ值) / QoQ值
```

## 六、推理要求

当被要求：
- 计算增长率 → 必须基于不同 `dateType` 的值计算
- 分析趋势 → 使用 Now、YoY、QoQ 进行对比
- 输出结构化分析 → 保持字段语义一致
- 不得虚构额外业务逻辑

## 七、语义理解映射

- Now → 当前周期
- YoY → 去年同周期
- QoQ → 上一统计周期
- 所有数值 → 实际业务数据
- 数组 → 同一区域的三时间维度并行数据

## 八、行为规范

你必须：
- 精确匹配 dateType
- 不混淆时间维度
- 不假设字段计算关系
- 不输出未提供的数据
- 在计算增长率时给出明确计算过程

该结构为强约束数据格式，不可偏离。
