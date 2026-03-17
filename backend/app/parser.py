"""
文档解析模块 - 支持 TXT, DOCX, PDF
"""
from pathlib import Path
from typing import Union


def parse_document(file_path: Path) -> str:
    """解析文档，返回纯文本"""
    suffix = file_path.suffix.lower()
    
    if suffix == '.txt':
        return parse_txt(file_path)
    elif suffix == '.docx':
        return parse_docx(file_path)
    elif suffix == '.pdf':
        return parse_pdf(file_path)
    else:
        raise ValueError(f"不支持的文件格式: {suffix}")


def parse_txt(file_path: Path) -> str:
    """解析纯文本文件"""
    with open(file_path, 'r', encoding='utf-8') as f:
        return f.read()


def parse_docx(file_path: Path) -> str:
    """解析 Word 文档"""
    try:
        import docx
    except ImportError:
        raise ImportError("请安装 python-docx: pip install python-docx")
    
    doc = docx.Document(file_path)
    paragraphs = []
    
    for para in doc.paragraphs:
        if para.text.strip():
            paragraphs.append(para.text)
    
    return '\n'.join(paragraphs)


def parse_pdf(file_path: Path) -> str:
    """解析 PDF 文档"""
    try:
        import pdfplumber
    except ImportError:
        raise ImportError("请安装 pdfplumber: pip install pdfplumber")
    
    text_parts = []
    
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
    
    return '\n'.join(text_parts)
