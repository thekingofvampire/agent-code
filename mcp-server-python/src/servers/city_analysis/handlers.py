"""宜家城市行政区数据分析工具处理器"""

import json
from mcp.types import TextContent

from ...services import fetch_region_data
from ...utils import parse_data_by_date_type, calculate_metrics, get_city_mapper
from ...config import API_BASE_URL, get_headers, get_cookies


async def handle_get_region_data(arguments: dict) -> list[TextContent]:
    """处理获取区域数据请求"""
    region_input = arguments.get("region_code", "重庆市")
    date_range = arguments.get("date_range", "2024")
    date_type = arguments.get("date_type", "year")

    # 使用 CityMapper 转换城市名称为代码
    city_mapper = get_city_mapper()
    region_code = city_mapper.get_code(region_input)
    
    # 如果转换失败，返回错误
    if not region_code:
        error_data = {
            "error": "城市名称或代码无效",
            "input": region_input,
            "message": f"无法识别城市：{region_input}",
            "suggestions": [
                "请输入完整的城市名称，如：上海市、深圳市、北京市",
                "或输入城市简称，如：上海、深圳、北京",
                "或直接输入城市代码，如：440300",
            ],
        }
        return [
            TextContent(
                type="text", text=json.dumps(error_data, ensure_ascii=False, indent=2)
            )
        ]
    
    # 获取城市名称（用于显示）
    city_name = city_mapper.get_name(region_code) or region_input

    # 获取数据
    response = await fetch_region_data(
        region_code=region_code, date_type=date_type, date_range=date_range
    )

    if response and "error" not in response:
        data = response.get("data", [])

        if isinstance(data, list) and len(data) == 3:
            # 解析数据
            data_dict = parse_data_by_date_type(data)

            # 计算增长率
            metrics = calculate_metrics(data_dict)

            # 添加元数据
            result_data = {
                "metadata": {
                    "city_name": city_name,
                    "region_code": region_code,
                    "user_input": region_input,
                    "date_range": date_range,
                    "date_type": date_type,
                    "api_status": {
                        "code": response.get("code"),
                        "errCode": response.get("errCode"),
                        "message": response.get("message"),
                    },
                },
                "data": metrics,
                "field_descriptions": {
                    "sales": "总销售额",
                    "sales_offline": "线下销售额",
                    "sales_online": "线上销售额",
                    "customer": "客户总数",
                    "customer_offline": "线下客户数",
                    "customer_online": "线上客户数",
                    "penetration": "总体渗透率",
                    "penetration_offline": "线下渗透率",
                    "penetration_online": "线上渗透率",
                    "visitor_count": "客流量",
                    "population": "区域总人口",
                    "households": "区域总户数",
                },
                "calculation_notes": {
                    "yoy_rate": "同比增长率 = (当前值 - 去年同期值) / 去年同期值",
                    "qoq_rate": "环比增长率 = (当前值 - 上一周期值) / 上一周期值",
                    "year_mode": "年份模式(YYYY)：YoY 是去年数据，QoQ 无实际意义",
                    "month_mode": "月份模式(YYYYMM)：YoY 是去年同月，QoQ 是上个月",
                },
            }

            return [
                TextContent(
                    type="text",
                    text=json.dumps(result_data, ensure_ascii=False, indent=2),
                )
            ]
        else:
            error_data = {
                "error": "数据格式异常",
                "expected": "data 字段包含长度为 3 的数组（Now、YoY、QoQ）",
                "actual": f"data 长度为 {len(data) if isinstance(data, list) else 'N/A'}",
                "response": response,
            }
            return [
                TextContent(
                    type="text",
                    text=json.dumps(error_data, ensure_ascii=False, indent=2),
                )
            ]
    else:
        error_data = {
            "error": "数据获取失败",
            "message": response.get("error", "未知错误"),
            "city_name": city_name,
            "region_code": region_code,
            "suggestions": [
                "检查 API Token 是否配置正确",
                "检查网络连接",
                "使用 get_api_config 工具查看配置",
            ],
        }
        return [
            TextContent(
                type="text", text=json.dumps(error_data, ensure_ascii=False, indent=2)
            )
        ]


async def handle_get_api_config(arguments: dict) -> list[TextContent]:
    """处理获取 API 配置请求"""
    headers = get_headers()
    cookies = get_cookies()

    config_info = {
        "api_base_url": API_BASE_URL,
        "authorization_configured": bool(
            headers.get("Authorization", "").replace("Bearer ", "")
        ),
        "cookie_configured": bool(cookies.get("ap_token")),
        "headers": headers,
        "setup_instructions": {
            "config_file": "src/config/settings.py",
            "steps": [
                "在浏览器中打开开发者工具 (F12)",
                "访问数据页面并刷新",
                "在 Network 标签中找到 /bdp2/stat 请求",
                "复制 Authorization header 中的 Bearer token",
                "复制 Cookie 中的 ap_token 值",
                "更新 src/config/settings.py 文件",
            ],
        },
    }

    return [
        TextContent(
            type="text", text=json.dumps(config_info, ensure_ascii=False, indent=2)
        )
    ]


# 工具处理器映射
TOOL_HANDLERS = {
    "get_region_data": handle_get_region_data,
    "get_api_config": handle_get_api_config,
}


async def handle_tool_call(name: str, arguments: dict) -> list[TextContent]:
    """统一的工具调用处理入口"""
    handler = TOOL_HANDLERS.get(name)
    
    if handler:
        return await handler(arguments)
    
    return [
        TextContent(type="text", text=json.dumps({"error": f"未知工具: {name}"}))
    ]
