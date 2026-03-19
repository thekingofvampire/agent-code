"""
MCP Server HTTP/SSE 版本
启动城市行政区数据分析服务器 - 通过 HTTP/SSE 访问
使用 FastMCP 桥接现有的工具处理器
"""

from fastmcp import FastMCP
import uvicorn

# 导入现有的处理器
from src.servers.city_analysis.handlers import handle_get_region_data
from src.servers.city_analysis.tools import get_tools


def create_app():
    """创建 FastMCP 应用"""
    # 创建 FastMCP 实例
    mcp = FastMCP("city-analysis-server")
    
    # 桥接现有的工具到 FastMCP
    @mcp.tool()
    async def get_region_data(
        region_code: str = "重庆市", 
        date_range: str = "2024", 
        date_type: str = "year"
    ) -> str:
        """
        🚨 关键规则：本工具一次调用返回完整数据，严禁重复调用！

        获取宜家在指定城市行政区的经营数据，返回结构化的 JSON 数据。

        ⚠️ 核心原则 - 必读：
        1. 【一次调用完整性】本工具一次调用会自动返回 Now（当前）+ YoY（去年同期）+ QoQ（上一周期）的完整数据
        2. 【严禁重复调用】绝对不要为了获取历史数据而多次调用本工具
        3. 【参数格式严格】date_type 和 date_range 必须匹配：
           - 年度数据：date_type="year", date_range="YYYY"（如 "2025"）
           - 月度数据：date_type="month", date_range="YYYYMM"（如 "202501"）

        🎯 【数据处理指导】：
        - 本工具返回的是原始JSON数据，需要AI进行解析和格式化
        - AI应将JSON数据转换为用户友好的表格、图表和分析报告
        - 绝对不要在最终回复中显示原始JSON数据
        - 应提供数据洞察、趋势分析和业务建议

        Args:
            region_code: 区域代码或城市名称（如"上海市"、"北京市"等）
            date_range: 日期范围，格式根据 date_type 而定
                      - 年份格式: "2025" 
                      - 月份格式: "202501"
            date_type: 日期类型，"year" 或 "month"
        
        Returns:
            包含地区数据分析的 JSON 字符串，需要AI解析后转换为用户友好格式
        """
        try:
            # 调用现有的处理器
            result = await handle_get_region_data({
                "region_code": region_code,
                "date_range": date_range,
                "date_type": date_type
            })
            
            # 提取文本内容
            if result and len(result) > 0:
                return result[0].text
            else:
                return '{"error": "No data returned"}'
                
        except Exception as e:
            return f'{{"error": "Tool execution failed: {str(e)}"}}'
    
    return mcp


if __name__ == "__main__":
    mcp = create_app()
    print("🚀 Starting City Analysis MCP Server (HTTP/SSE)")
    print("📍 MCP SSE Endpoint: http://localhost:8001/mcp/sse")
    print("🔍 Health Check: Available via MCP protocol")
    print("🛠️  Available Tools:")
    print("   - get_region_data: 获取城市行政区数据")
    
    # 使用 FastMCP 的内置服务器运行，配置自定义路径
    mcp.run(
        host="0.0.0.0",
        port=8001,
        transport="sse",     # 使用 SSE 传输
        path="/mcp/sse"      # 设置自定义路径匹配客户端期望
    )