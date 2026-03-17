"""
文本比对模块
"""
import diff_match_patch
from typing import List, Dict, Any


def compute_diff(text_a: str, text_b: str, mode: str = "line") -> Dict[str, Any]:
    """
    计算文本差异
    
    Args:
        text_a: 原文
        text_b: 新文本
        mode: 比对模式 "line"(行级) 或 "word"(词级)
    
    Returns:
        包含差异和统计信息的结果
    """
    dmp = diff_match_patch.diff_match_patch()
    
    if mode == "word":
        # 词级比对：按空格和标点分割
        words_a = split_words(text_a)
        words_b = split_words(text_b)
        diffs = dmp.diff_main(words_a, words_b)
        dmp.diff_cleanupSemantic(diffs)
    else:
        # 行级比对：按换行符分割
        lines_a = text_a.split('\n')
        lines_b = text_b.split('\n')
        diffs = dmp.diff_main('\n'.join(lines_a), '\n'.join(lines_b))
        dmp.diff_cleanupSemantic(diffs)
    
    # 转换为可序列化格式
    result_diffs = []
    for op, text in diffs:
        result_diffs.append({
            "operation": op,  # -1=删除, 0=相等, 1=插入
            "text": text
        })
    
    # 统计信息
    stats = calculate_stats(result_diffs)
    
    # 生成 HTML 展示
    html = generate_diff_html(result_diffs, mode)
    
    return {
        "diffs": result_diffs,
        "stats": stats,
        "html": html
    }


def split_words(text: str) -> str:
    """将文本按词分割，用空格连接"""
    import re
    # 按空白字符和标点分割
    words = re.findall(r'\S+', text)
    return ' '.join(words)


def calculate_stats(diffs: List[Dict[str, Any]]) -> Dict[str, int]:
    """计算差异统计"""
    additions = 0
    deletions = 0
    unchanged = 0
    
    for diff in diffs:
        op = diff["operation"]
        text = diff["text"]
        count = len(text)
        
        if op == 1:  # 插入
            additions += count
        elif op == -1:  # 删除
            deletions += count
        else:  # 相等
            unchanged += count
    
    return {
        "additions": additions,
        "deletions": deletions,
        "unchanged": unchanged
    }


def generate_diff_html(diffs: List[Dict[str, Any]], mode: str) -> str:
    """生成差异展示 HTML"""
    html_parts = ['<div class="diff-container">']
    
    for diff in diffs:
        op = diff["operation"]
        text = diff["text"]
        
        if mode == "line":
            # 行级展示
            lines = text.split('\n')
            for line in lines:
                if not line:
                    continue
                if op == 1:
                    html_parts.append(f'<div class="diff-line diff-added">+ {escape_html(line)}</div>')
                elif op == -1:
                    html_parts.append(f'<div class="diff-line diff-removed">- {escape_html(line)}</div>')
                else:
                    html_parts.append(f'<div class="diff-line">{escape_html(line)}</div>')
        else:
            # 词级展示
            if op == 1:
                html_parts.append(f'<span class="diff-word diff-added">{escape_html(text)}</span>')
            elif op == -1:
                html_parts.append(f'<span class="diff-word diff-removed">{escape_html(text)}</span>')
            else:
                html_parts.append(f'<span>{escape_html(text)}</span>')
    
    html_parts.append('</div>')
    return '\n'.join(html_parts)


def escape_html(text: str) -> str:
    """转义 HTML 特殊字符"""
    return (text
            .replace('&', '&amp;')
            .replace('<', '&lt;')
            .replace('>', '&gt;')
            .replace('"', '&quot;')
            .replace("'", '&#39;'))
