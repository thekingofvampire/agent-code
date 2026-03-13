"""
MCP Server 主入口
启动宜家城市行政区数据分析服务器
"""

import asyncio
from mcp.server.stdio import stdio_server

from src.servers import create_city_analysis_server


async def main():
    """启动服务器"""
    app = create_city_analysis_server()
    
    async with stdio_server() as (read_stream, write_stream):
        await app.run(read_stream, write_stream, app.create_initialization_options())


if __name__ == "__main__":
    asyncio.run(main())
