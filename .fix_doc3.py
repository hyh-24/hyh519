# -*- coding: utf-8 -*-
from docx import Document

docx_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519-终版.docx"
doc = Document(docx_path)

# 修正冗余文字
for i, para in enumerate(doc.paragraphs):
    if "卡片式列表替代卡片列表" in para.text:
        print(f"#{i}: {para.text}")
        for run in para.runs:
            if "卡片式列表替代卡片列表" in run.text:
                run.text = run.text.replace(
                    "卡片式列表替代卡片列表",
                    "采用卡片式列表布局"
                )
                print(f"  -> 修正: {run.text}")

doc.save(docx_path)
print("\n✅ 已修正")

# 验证
doc2 = Document(docx_path)
for i, para in enumerate(doc2.paragraphs):
    if "卡片式列表" in para.text:
        print(f"验证 #{i}: {para.text}")
