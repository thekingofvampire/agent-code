#!/bin/bash

# 启动 MCP Server HTTP/SSE 版本

echo "🚀 启动城市数据分析 MCP Server (HTTP/SSE 版本)"
echo "================================================"

# 检查虚拟环境
if [ ! -d "venv" ]; then
    echo "❌ 虚拟环境不存在，请先运行 setup.sh"
    exit 1
fi

# 激活虚拟环境
source venv/bin/activate

# 安装 HTTP 版本的额外依赖
echo "📦 安装 HTTP/SSE 依赖..."
pip install -r requirements_http.txt

# 启动服务器
echo "🌐 启动 HTTP/SSE MCP Server..."
python main_http.py