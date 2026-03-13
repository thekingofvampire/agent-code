"""数据计算工具函数"""

from typing import Dict, List, Any


def parse_data_by_date_type(data: List[Dict[str, Any]]) -> Dict[str, Dict[str, Any]]:
    """
    按照 dateType 解析数据
    返回格式: {'Now': {...}, 'YoY': {...}, 'QoQ': {...}}
    """
    result = {}
    for item in data:
        date_type = item.get("dateType")
        if date_type in ["Now", "YoY", "QoQ"]:
            result[date_type] = item
    return result


def calculate_growth_rate(now_value: float, compare_value: float) -> float:
    """
    计算增长率
    公式: (Now值 - 对比值) / 对比值
    """
    if compare_value == 0:
        return 0.0
    return (now_value - compare_value) / compare_value


def calculate_metrics(data_dict: Dict[str, Dict[str, Any]]) -> Dict[str, Any]:
    """
    计算所有指标的增长率
    返回结构化数据，包含原始值和计算后的增长率
    """
    now_data = data_dict.get("Now", {})
    yoy_data = data_dict.get("YoY", {})
    qoq_data = data_dict.get("QoQ", {})

    # 定义所有需要计算的字段
    fields = [
        "sales",
        "sales_offline",
        "sales_online",
        "customer",
        "customer_offline",
        "customer_online",
        "penetration",
        "penetration_offline",
        "penetration_online",
        "visitor_count",
        "population",
        "households",
    ]

    result = {
        "now": now_data,
        "yoy": yoy_data,
        "qoq": qoq_data,
        "growth": {},
    }

    # 计算每个字段的增长率
    for field in fields:
        now_value = now_data.get(field, 0)
        yoy_value = yoy_data.get(field, 0)
        qoq_value = qoq_data.get(field, 0)

        result["growth"][field] = {
            "yoy_rate": calculate_growth_rate(now_value, yoy_value) if yoy_value else 0,
            "qoq_rate": calculate_growth_rate(now_value, qoq_value) if qoq_value else 0,
        }

    return result
