# -*- coding: utf-8 -*-
from docx import Document

docx_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519-修正版.docx"
out_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519-终版.docx"

doc = Document(docx_path)

# 找到含"宽表格"的段落，修正文字
for i, para in enumerate(doc.paragraphs):
    if "宽表格" in para.text or "卡片式列表替代卡片列表" in para.text:
        print(f"#{i}: {para.text}")
        for run in para.runs:
            if "卡片式列表替代卡片列表" in run.text:
                run.text = run.text.replace("卡片式列表替代卡片列表", "采用卡片式列表布局")
                print(f"  -> 修正为: {run.text}")
            elif "宽表格" in run.text:
                run.text = run.text.replace("宽表格", "卡片列表")
                print(f"  -> 替换: {run.text}")

doc.save(out_path)
print(f"\n✅ 已保存为: {out_path}")
