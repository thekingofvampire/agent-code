# 城市行政区数据分析 MCP Server

基于 Model Context Protocol (MCP) 的城市行政区数据分析服务器，提供城市行政区的经营数据查询和分析功能。

## 功能概述

本服务器提供城市行政区的多维度经营分析数据，包括：

- **销售数据**：总销售额、线上/线下销售额
- **顾客数据**：客户总数、线上/线下客户数
- **渗透率数据**：总体渗透率（市场占有率）、线上/线下渗透率
- **客流数据**：访客数量
- **人口数据**：区域总人口、总户数

支持年度和月度数据查询，自动计算同比（YoY）和环比（QoQ）增长率。

## 项目结构

```
mcp-server-python/
├── src/                      # 源代码
│   ├── servers/              # MCP 服务器实现
│   │   └── city_analysis/    # 城市行政区数据分析服务器
│   │       ├── __init__.py
│   │       ├── server.py     # 服务器主逻辑
│   │       ├── tools.py      # 工具定义
│   │       └── handlers.py   # 工具处理器
│   ├── services/             # 业务逻辑层
│   │   └── data_service.py   # 数据获取服务
│   ├── utils/                # 工具函数
│   │   ├── calculations.py   # 数据计算工具
│   │   └── city_mapper.py    # 城市名称映射
│   └── config/               # 配置管理
│       └── settings.py       # API 配置
├── tests/                    # 测试文件
│   └── test_server.py
├── docs/                     # 文档
│   ├── data_structure.md     # 数据结构说明
│   └── LOCAL_DATA_MODE.md    # 本地数据模式
├── data/                     # 数据文件
│   ├── data.json             # 本地测试数据
│   └── city.json             # 城市代码映射
├── logs/                     # 日志文件
├── scripts/                  # 脚本工具
│   ├── start_all.sh          # 启动脚本
│   ├── stop_all.sh           # 停止脚本
│   └── status.sh             # 状态检查
├── city_analysis.py          # 城市分析服务器启动文件（stdio）
├── main.py                   # 主入口（可选）
├── requirements.txt          # 依赖包
└── README.md                 # 本文件
```

## 快速开始

### 1. 安装依赖

```bash
# 创建虚拟环境（推荐）
python -m venv venv
source venv/bin/activate  # Linux/Mac
# 或
venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt
```

### 2. 配置 API Token

编辑 `src/config/settings.py`，配置你的 API Token：

```python
API_TOKEN = "your_bearer_token_here"
AP_TOKEN = "your_ap_token_here"
```

详细配置说明请查看 `docs/data_structure.md`。

### 3. 启动服务器

```bash
# 直接启动
python main.py

# 或使用脚本
./scripts/start_all.sh
```

### 4. 测试服务器

```bash
python tests/test_server.py
```

## 可用工具

### get_region_data

获取城市行政区的经营数据，返回结构化的 JSON 数据。

**参数：**
- `region_code`: 城市名称或代码
  - 支持城市名称：上海市、深圳、北京
  - 支持城市代码：440300、310100
  - 默认：重庆市
- `date_range`: 日期范围
  - 年份格式: "YYYY" (如 "2025")
  - 月份格式: "YYYYMM" (如 "202501")
- `date_type`: 日期类型
  - `"year"`: 年度数据
  - `"month"`: 月度数据

**返回数据包含：**
- Now: 当前周期数据
- YoY: 去年同期数据
- QoQ: 上一周期数据
- growth: 计算后的增长率

**数据指标：**
- sales: 总销售额
- sales_offline: 线下销售额
- sales_online: 线上销售额
- customer: 客户总数
- customer_offline: 线下客户数
- customer_online: 线上客户数
- penetration: 总体渗透率
- penetration_offline: 线下渗透率
- penetration_online: 线上渗透率
- visitor_count: 客流量
- population: 区域总人口
- households: 区域总户数

## 扩展开发

### 添加新的 MCP 服务器

1. 在 `src/servers/` 目录下创建新的服务器文件夹，例如 `weather/`
2. 创建以下文件：
   ```
   src/servers/weather/
   ├── __init__.py          # 导出 create_weather_server
   ├── server.py            # 服务器主逻辑
   ├── tools.py             # 工具定义
   └── handlers.py          # 工具处理器
   ```
3. 在项目根目录创建启动文件 `weather.py`：
   ```python
   from src.servers.weather import create_weather_server
   # ... 启动逻辑
   ```
4. 在 backend 的 `scenarioConfig.ts` 中配置

### 添加新的数据服务

1. 在 `src/services/` 目录下创建新的服务文件
2. 实现数据获取逻辑
3. 在 `src/services/__init__.py` 中导出

### 添加新的工具函数

1. 在 `src/utils/` 目录下创建新的工具文件
2. 实现工具函数
3. 在 `src/utils/__init__.py` 中导出

## 文档

- [数据结构说明](docs/data_structure.md)
- [本地数据模式](docs/LOCAL_DATA_MODE.md)

## 许可证

MIT
