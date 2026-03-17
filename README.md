# DocDiff Online

在线文档比对工具 - 快速比对两份文档的差异

## 功能特性

- 📄 支持上传 `.txt`, `.docx`, `.pdf` 格式文档
- 🔍 行级和词级两种比对模式
- 🎨 可视化差异展示，新增/删除高亮
- 📥 支持导出比对报告为 HTML

## 快速开始

### 后端 (FastAPI)

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

# 安装依赖
pip install -r requirements.txt

# 启动服务
uvicorn app.main:app --reload
```

后端运行在 http://localhost:8000

### 前端 (React + Vite)

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端运行在 http://localhost:3000

### Docker 部署

```bash
# 构建并运行
docker-compose up -d
```

访问 http://localhost:8080

## API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/upload` | POST | 上传文档 |
| `/api/diff` | POST | 执行比对 |
| `/api/download/{task_id}` | GET | 下载报告 |

## 技术栈

- **前端**: React + Vite + jsdiff
- **后端**: FastAPI (Python)
- **文档解析**: python-docx, pdfplumber
- **部署**: Docker

## 许可证

MIT
