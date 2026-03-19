# MCP Server HTTP/SSE 版本

这是城市数据分析 MCP Server 的 HTTP/SSE 版本，支持通过 URL 访问，而不是 stdio 方式。

## 🚀 快速启动

### 1. 启动服务器

```bash
# 方式一：使用启动脚本
./start_http_server.sh

# 方式二：手动启动
source venv/bin/activate
pip install -r requirements_http.txt
python main_http.py
```

### 2. 验证服务器

服务器启动后，访问以下端点验证：

- **健康检查**: http://localhost:8001/health
- **API 文档**: http://localhost:8001/docs
- **MCP SSE 端点**: http://localhost:8001/mcp/sse/

## 🔧 配置 MCP 客户端

### LangChain 配置

在你的 Node.js 项目中，将 `scenarioConfig.ts` 中的 MCP 服务器配置改为：

```typescript
tools: {
  "city-analysis-server": {
    transport: "http",
    url: "http://localhost:8001/mcp/sse",
  },
}
```

### Cursor/Claude Desktop 配置

在 MCP 配置文件中添加：

```json
{
  "mcpServers": {
    "city-analysis-http": {
      "url": "http://localhost:8001/mcp/sse",
      "env": {}
    }
  }
}
```

## 📊 可用工具

### 1. get_region_data

获取城市行政区数据分析：

```python
# 示例调用
result = await get_region_data(
    region_code="上海市",
    date_range="2025", 
    date_type="year"
)
```

**参数说明**:
- `region_code`: 城市名称或代码（如"上海市"、"北京市"）
- `date_range`: 日期范围
  - 年度数据: "2025"
  - 月度数据: "202501"
- `date_type`: "year" 或 "month"

### 2. get_api_config

获取 API 配置信息，用于调试：

```python
config = await get_api_config()
```

## 🔄 与 stdio 版本的区别

| 特性 | stdio 版本 | HTTP/SSE 版本 |
|------|------------|---------------|
| 访问方式 | 本地进程通信 | HTTP URL |
| 部署方式 | 每次调用启动进程 | 常驻服务 |
| 性能 | 启动开销大 | 响应更快 |
| 调试 | 较困难 | 支持 Web 界面 |
| 扩展性 | 单机 | 可远程访问 |

## 🛠️ 开发调试

### 查看日志

服务器启动后会显示详细的访问日志，包括：
- MCP 连接状态
- 工具调用记录
- 错误信息

### API 文档

访问 http://localhost:8001/docs 查看完整的 API 文档。

### 健康检查

```bash
curl http://localhost:8001/health
```

## 🔧 故障排除

### 1. 端口冲突

如果 8001 端口被占用，修改 `main_http.py` 中的端口：

```python
uvicorn.run(app, host="0.0.0.0", port=8002)  # 改为其他端口
```

### 2. 依赖问题

确保安装了所有依赖：

```bash
pip install -r requirements_http.txt
```

### 3. 配置问题

使用 `get_api_config` 工具检查 API 配置是否正确。

## 📝 注意事项

1. **数据完整性**: `get_region_data` 工具一次调用返回完整的时间对比数据（Now、YoY、QoQ），无需重复调用
2. **参数格式**: 严格按照 `date_type` 使用对应的 `date_range` 格式
3. **网络访问**: HTTP 版本需要确保网络连通性
4. **安全性**: 生产环境建议添加认证机制

## 🚀 生产部署

生产环境建议使用 Docker 或 systemd 管理服务：

```bash
# 使用 gunicorn 部署
pip install gunicorn
gunicorn main_http:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8001
```