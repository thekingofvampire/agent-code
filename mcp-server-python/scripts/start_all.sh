#!/bin/bash

# MCP stdio 服务器说明
# 
# ⚠️ 重要：MCP stdio 服务器不需要单独启动！
# 
# MCP stdio 服务器通过标准输入/输出通信，由 backend 自动启动和管理。
# 配置位置: backend/src/config/scenarioConfig.ts
# 
# 如果需要测试服务器功能，请运行测试脚本
#

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
VENV_PYTHON="$PROJECT_DIR/venv/bin/python"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚠️  MCP stdio 服务器说明"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "MCP stdio 服务器不需要单独启动！"
echo ""
echo "这些服务器通过标准输入/输出 (stdio) 通信，"
echo "会由 backend 自动启动和管理。"
echo ""
echo "配置位置: backend/src/config/scenarioConfig.ts"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 如何使用："
echo ""
echo "1. 启动 backend 服务器："
echo "   cd backend && npm run dev"
echo ""
echo "2. Backend 会自动加载 city-analysis-server"
echo ""
echo "3. 测试服务器功能："
echo "   cd tests && python test_server.py"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 检查虚拟环境是否存在
if [ ! -f "$VENV_PYTHON" ]; then
    echo "❌ 错误: 虚拟环境不存在"
    echo "   请先运行: python3 -m venv venv"
    echo "   然后安装依赖: ./venv/bin/pip install -r requirements.txt"
    exit 1
fi

echo "✅ 虚拟环境检查通过"
echo ""
echo "🚀 Backend 启动后会自动加载 MCP 服务器"
