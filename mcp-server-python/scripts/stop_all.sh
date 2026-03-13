#!/bin/bash

# MCP stdio 服务器说明

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "⚠️  MCP stdio 服务器说明"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "MCP stdio 服务器由 backend 自动管理，无需手动停止。"
echo ""
echo "如果需要停止，请停止 backend 服务器："
echo "   - 找到 backend 进程: lsof -ti:3001"
echo "   - 停止进程: kill <PID>"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

