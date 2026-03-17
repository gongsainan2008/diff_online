"""
DocDiff Online - 后端 API
"""
import os
import tempfile
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

from app.parser import parse_document
from app.diff import compute_diff

app = FastAPI(title="DocDiff API", version="1.0.0")

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 临时文件目录
TEMP_DIR = Path(tempfile.gettempdir()) / "docdiff"
TEMP_DIR.mkdir(exist_ok=True)


class DiffRequest(BaseModel):
    """比对请求"""
    text_a: str
    text_b: str
    mode: str = "line"  # line 或 word


class DiffResponse(BaseModel):
    """比对结果"""
    diffs: list
    stats: dict


@app.get("/")
async def root():
    return {"message": "DocDiff Online API", "version": "1.0.0"}


@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    """上传文档并解析为文本"""
    # 保存上传文件
    suffix = Path(file.filename).suffix.lower()
    if suffix not in ['.txt', '.docx', '.pdf']:
        raise HTTPException(
            status_code=400,
            detail="不支持的文件格式，仅支持 .txt, .docx, .pdf"
        )
    
    # 写入临时文件
    content = await file.read()
    temp_file = TEMP_DIR / f"{file.filename}"
    temp_file.write_bytes(content)
    
    try:
        # 解析文档
        text = parse_document(temp_file)
        return {
            "filename": file.filename,
            "text": text,
            "size": len(text)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"文档解析失败: {str(e)}")
    finally:
        # 清理临时文件
        if temp_file.exists():
            temp_file.unlink()


@app.post("/api/diff")
async def diff_text(request: DiffRequest):
    """执行文本比对"""
    try:
        result = compute_diff(request.text_a, request.text_b, request.mode)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"比对失败: {str(e)}")


@app.get("/api/download/{task_id}")
async def download_report(task_id: str):
    """下载比对报告 (HTML)"""
    report_file = TEMP_DIR / f"report_{task_id}.html"
    if not report_file.exists():
        raise HTTPException(status_code=404, detail="报告不存在")
    
    return FileResponse(
        report_file,
        media_type="application/html",
        filename=f"diff_report_{task_id}.html"
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
