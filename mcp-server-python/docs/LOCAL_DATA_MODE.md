# 本地数据模式说明

## 当前状态

城市数据分析服务器 (`city_analysis.py`) 当前使用**本地 JSON 文件**作为数据源。

## 原因

API 接口暂时有问题，无法正常访问。

## 数据文件

- **文件位置**: `mcp-server-python/data.json`
- **数据内容**: 重庆市 (区域代码: 500001) 2024年数据
- **数据维度**: Now（当前）、YoY（去年同期）、QoQ（上一周期）

## 数据结构

```json
{
  "code": 200,
  "errCode": 0,
  "message": null,
  "data": [
    {
      "code": "500001",
      "dateType": "Now",
      "sales": 261085101.27,
      "customer": 635688.07,
      "penetration": 0.0485,
      ...
    },
    {
      "code": "500001",
      "dateType": "YoY",
      ...
    },
    {
      "code": "500001",
      "dateType": "QoQ",
      ...
    }
  ]
}
```

## 可用工具

所有工具正常工作，但使用本地数据：

1. **get_region_data** - 获取区域数据（固定返回重庆市数据）
2. **analyze_growth_trends** - 分析增长趋势（基于本地数据计算）
3. **compare_regions** - 对比区域（仅支持 500001）
4. **get_api_config** - 查看配置信息

## 如何恢复 API 调用

当 API 接口恢复后，按以下步骤操作：

### 1. 编辑 `city_analysis.py`

找到 `fetch_chongqing_data` 函数（约第 100-180 行）：

```python
async def fetch_chongqing_data(...):
    # ============================================================
    # 临时方案：从本地 JSON 文件读取数据
    # ============================================================
    # 注释掉这部分代码
    # try:
    #     import os
    #     script_dir = os.path.dirname(os.path.abspath(__file__))
    #     json_file = os.path.join(script_dir, 'data.json')
    #     
    #     with open(json_file, 'r', encoding='utf-8') as f:
    #         data = json.load(f)
    #         return data
    # except Exception as e:
    #     return {"error": f"读取本地数据文件失败: {str(e)}"}
    
    # ============================================================
    # 原始 API 调用代码（已注释）
    # ============================================================
    # 取消注释这部分代码
    url = f"{API_BASE_URL}/stat"
    params = {...}
    ...
```

### 2. 配置 API Token

编辑 `config.py`，填入正确的 Token：

```python
API_TOKEN = "your_bearer_token_here"
AP_TOKEN = "your_ap_token_here"
```

### 3. 重启服务

Backend 会自动重新加载 MCP 服务器。

## 测试

使用测试脚本验证功能：

```bash
./test_city_analysis.sh
```

或通过 Backend API 测试：

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "conversationId": "your-conversation-id",
    "message": "帮我分析重庆市2024年的数据"
  }'
```

## 注意事项

- 本地数据是静态的，不会随参数变化
- 所有区域代码查询都返回相同数据（重庆市）
- 日期范围参数不影响返回结果
- 这是临时方案，仅用于开发和测试
