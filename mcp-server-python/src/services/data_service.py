"""数据获取服务"""

import aiohttp
from typing import Optional, Dict, Any

from ..config import API_BASE_URL, get_headers, get_cookies


async def fetch_region_data(
    region_code: str = "500001",
    region_level: int = 2,
    date_type: str = "year",
    date_range: str = "2024",
    hfb: str = "SPECIAL_HFB_ALL",
) -> Optional[Dict[str, Any]]:
    """
    从 API 获取城市数据

    参数:
        region_code: 区域代码，默认 500001（重庆市）
        region_level: 区域级别，默认 2
        date_type: 日期类型，默认 year
        date_range: 日期范围，默认 2024
        hfb: HFB 类型，默认 SPECIAL_HFB_ALL

    返回:
        成功: {"code": 200, "data": [...], "errCode": 0, "message": null}
        失败: {"error": "错误信息"}
    """
    url = f"{API_BASE_URL}/stat"
    params = {
        "regionCodeList": region_code,
        "regionLevel": region_level,
        "dateType": date_type,
        "dateRange": date_range,
        "hfb": hfb,
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(
                url,
                params=params,
                headers=get_headers(),
                cookies=get_cookies(),
                ssl=False,  # --insecure
                timeout=aiohttp.ClientTimeout(total=30),
            ) as response:
                if response.status == 200:
                    result = await response.json()
                    # 检查返回格式
                    if isinstance(result, dict) and "code" in result:
                        if result.get("code") == 200:
                            return result
                        else:
                            return {
                                "error": f"API 返回错误码: {result.get('code')}, 消息: {result.get('message', '未知错误')}"
                            }
                    else:
                        return result
                else:
                    return {
                        "error": f"HTTP 请求失败，状态码: {response.status}",
                        "status": response.status,
                    }
    except Exception as e:
        return {"error": f"API 请求异常: {str(e)}"}
