"""宜家城市行政区数据分析工具定义"""

from mcp.types import Tool


def get_tools() -> list[Tool]:
    """获取宜家城市行政区数据分析服务器的所有工具定义"""
    return [
        Tool(
            name="get_region_data",
            description="""🚨 关键规则：本工具一次调用返回完整数据，严禁重复调用！

获取宜家在指定城市行政区的经营数据，返回结构化的 JSON 数据。

⚠️ 核心原则 - 必读：
1. 【一次调用完整性】本工具一次调用会自动返回 Now（当前）+ YoY（去年同期）+ QoQ（上一周期）的完整数据
2. 【严禁重复调用】绝对不要为了获取历史数据而多次调用本工具
3. 【参数格式严格】date_type 和 date_range 必须匹配：
   - 年度数据：date_type="year", date_range="YYYY"（如 "2025"）
   - 月度数据：date_type="month", date_range="YYYYMM"（如 "202501"）
   - 不要混用格式！

🔴 错误示例（禁止）：
- ❌ 用户问"2025年数据" → 调用两次：date_range="2025" 和 date_range="2024"（重复！）
- ❌ 用户问"2025年数据" → 调用两次：date_range="2025" 和 date_range="202501"（格式错误！）
- ❌ 用户问"2025年数据" → 调用 date_type="year" 和 date_type="month"（混淆！）

✅ 正确示例：
- ✅ 用户问"上海市2025年数据" → 只调用一次：region_code="上海市", date_range="2025", date_type="year"
- ✅ 用户问"北京2025年1月数据" → 只调用一次：region_code="北京", date_range="202501", date_type="month"

数据来源：宜家内部经营分析系统
数据范围：宜家在中国的各个城市行政区的业务表现

【一次调用返回的完整数据】
本工具一次调用会返回三个时间维度的完整数据：
- Now（当前周期）：用户请求的年份/月份的数据
- YoY（去年同期）：自动包含去年同期的对比数据
- QoQ（上一周期）：自动包含上一周期的对比数据
- Growth（增长率）：自动计算的同比和环比增长率

时间维度示例：
- 请求 date_range="2025", date_type="year" → 返回 2025（Now）、2024（YoY）、2024（QoQ，年度模式下无意义）
- 请求 date_range="202501", date_type="month" → 返回 202501（Now）、202401（YoY）、202412（QoQ）

🚨 再次强调：一次调用已包含所有对比数据，请勿重复调用！

本工具提供宜家在城市行政区的多维度经营分析数据，包括：

【销售数据】
- 总销售额（sales）：宜家在该区域的总销售额
- 线下销售额（sales_offline）：宜家实体店销售额
- 线上销售额（sales_online）：宜家线上渠道销售额

【顾客数据】
- 客户总数（customer）：宜家在该区域的客户总数
- 线下客户数（customer_offline）：到店客户数
- 线上客户数（customer_online）：线上购买客户数

【渗透率数据】（宜家在该区域的市场占有率指标）
- 总体渗透率（penetration）：宜家客户占区域总户数的比例
- 线下渗透率（penetration_offline）：线下客户渗透率
- 线上渗透率（penetration_online）：线上客户渗透率

【客流数据】
- 访客数量（visitor_count）：宜家门店的访客数量

【人口统计数据】（用于计算渗透率）
- 区域总人口（population）
- 区域总户数（households）

【时间维度说明】
- Now: 当前周期数据（用户请求的年份/月份）
- YoY: 去年同期数据（Year over Year）
  * 年份模式(YYYY)：去年的数据，如请求 2025 则 YoY 是 2024
  * 月份模式(YYYYMM)：去年同月的数据，如请求 202501 则 YoY 是 202401
- QoQ: 上一周期数据（Quarter over Quarter）
  * 年份模式(YYYY)：QoQ 数据无实际意义，可忽略
  * 月份模式(YYYYMM)：上个月的数据，如请求 202501 则 QoQ 是 202412

【日期格式】
- date_type="year": date_range 格式为 "YYYY"（如 "2025"）
- date_type="month": date_range 格式为 "YYYYMM"（如 "202501"）

【返回数据说明】
返回的数据已经过计算处理，包含：
- 原始数据（Now、YoY、QoQ）：三个时间维度的完整数据
- 同比增长率（yoy_rate）：(Now - YoY) / YoY
- 环比增长率（qoq_rate）：(Now - QoQ) / QoQ

【使用建议】
- 一次调用即可获取完整的时间对比数据
- 如需分析 2025 年数据，只需调用一次 date_range="2025"
- 返回结果已包含 2025 和 2024 的对比数据
- 无需再次调用 date_range="2024" 来获取历史数据

LLM 可以直接使用这些数据进行宜家在城市行政区的经营分析、趋势判断和业务洞察。""",
            inputSchema={
                "type": "object",
                "properties": {
                    "region_code": {
                        "type": "string",
                        "description": "区域代码或城市名称。可以输入城市名称（如：上海市、深圳、北京）或直接输入代码（如：440300）。默认：重庆市",
                        "default": "重庆市",
                    },
                    "date_range": {
                        "type": "string",
                        "description": "日期范围。年份格式: YYYY (如 2025)，月份格式: YYYYMM (如 202501)",
                        "default": "2024",
                    },
                    "date_type": {
                        "type": "string",
                        "enum": ["year", "month", "day"],
                        "description": "日期类型：year(年度数据，YoY=去年)、month(月度数据，YoY=去年同月，QoQ=上月)、day(日数据)",
                        "default": "year",
                    },
                },
                "required": [],
            },
        ),
    ]
