# -*- coding: utf-8 -*-
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

docx_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519-修正版.docx"
shots_dir = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\shots"

doc = Document(docx_path)

# 列出所有含"截图"或"后台"的段落，精确定位 2.2.5
for i, para in enumerate(doc.paragraphs):
    t = para.text.strip()
    if "后台" in t or "仪表盘" in t or ("2.2.5" in t):
        print(f"#{i}: {t[:60]}")
