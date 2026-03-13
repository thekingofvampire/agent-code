#!/bin/bash

# 前端文件创建脚本
BASE_DIR="/Users/huangjinpeng/Eggggg/Agent/AgentCode/frontend/src"

echo "创建前端核心文件..."

# 创建所有必要的目录
mkdir -p "$BASE_DIR"/{services,store/slices,hooks,components/{Chat,Layout},utils}

echo "✅ 目录结构创建完成"
echo "📝 准备创建所有源文件..."
echo "文件将在接下来手动创建"

