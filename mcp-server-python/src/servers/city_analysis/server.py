"""
宜家城市行政区数据分析 MCP 服务器
提供宜家在各城市行政区的经营数据分析工具，包括销售额、顾客、住户、渗透率等指标
"""

from mcp.server import Server
from mcp.types import Tool, TextContent

from .tools import get_tools
from .handlers import handle_tool_call


def create_city_analysis_server() -> Server:
    """创建宜家城市行政区数据分析 MCP 服务器实例"""
    app = Server("city-analysis-server")

    @app.list_tools()
    async def list_tools() -> list[Tool]:
        """列出可用工具"""
        return get_tools()

    @app.call_tool()
    async def call_tool(name: str, arguments: dict) -> list[TextContent]:
        """处理工具调用"""
        return await handle_tool_call(name, arguments)

    return app
