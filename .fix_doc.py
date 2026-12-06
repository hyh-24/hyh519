# -*- coding: utf-8 -*-
from docx import Document

docx_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519-修正版.docx"
doc = Document(docx_path)

# 找到含"宽表格"的段落
for i, para in enumerate(doc.paragraphs):
    if "宽表格" in para.text:
        print(f"#{i}: {para.text}")
        # 替换文字
        for run in para.runs:
            if "宽表格" in run.text:
                run.text = run.text.replace("宽表格", "卡片列表")
                print(f"  -> 已替换为: {run.text}")

doc.save(docx_path)
print("\n✅ 报告中'宽表格'已替换为'卡片列表'")
