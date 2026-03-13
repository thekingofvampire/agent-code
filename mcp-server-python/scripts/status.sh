#!/bin/bash

# MCP stdio 服务器状态说明

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 MCP 服务器状态"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "⚠️  MCP stdio 服务器由 backend 自动管理"
echo ""
echo "配置的 MCP 服务器："
echo "  🌤️  weather-server (天气查询)"
echo "  📊 city-analysis-server (城市数据分析)"
echo "  🔮 Bazi-MCP (八字分析)"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "检查 Backend 状态："
BACKEND_PID=$(lsof -ti:3001 2>/dev/null)
if [ -n "$BACKEND_PID" ]; then
    echo "  ✅ Backend 运行中 (PID: $BACKEND_PID, Port: 3001)"
    echo "  📡 MCP 服务器已自动加载"
else
    echo "  ⚪ Backend 未运行"
    echo "  💡 启动方式: cd backend && npm run dev"
fi
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 提示："
echo "   测试 MCP 服务器: ./test_city_analysis.sh"
echo "   查看配置: backend/src/config/scenarioConfig.ts"
echo "   查看日志: backend 控制台输出"
