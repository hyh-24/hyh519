# -*- coding: utf-8 -*-
from docx import Document

docx_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519.docx"
out_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519-已修正.docx"

doc = Document(docx_path)

fixes = 0

# 修复1: huang_ → hyh_
for para in doc.paragraphs:
    for run in para.runs:
        if 'huang_' in run.text:
            run.text = run.text.replace('huang_', 'hyh_')
            fixes += 1

# 修复2: 提示词记录.md → 24002120519-黄煜涵-prompt.md
for para in doc.paragraphs:
    for run in para.runs:
        if '提示词记录.md' in run.text:
            run.text = run.text.replace('提示词记录.md', '24002120519-黄煜涵-prompt.md')
            fixes += 1

# 表格内
for table in doc.tables:
    for row in table.rows:
        for cell in row.cells:
            for para in cell.paragraphs:
                for run in para.runs:
                    if 'huang_' in run.text:
                        run.text = run.text.replace('huang_', 'hyh_')
                        fixes += 1
                    if '提示词记录.md' in run.text:
                        run.text = run.text.replace('提示词记录.md', '24002120519-黄煜涵-prompt.md')
                        fixes += 1

doc.save(out_path)
print(f"✅ 共修复 {fixes} 处，已保存为: {out_path}")

# 验证
doc2 = Document(out_path)
huang_count = 0
old_name_count = 0
for para in doc2.paragraphs:
    if 'huang_' in para.text: huang_count += 1
    if '提示词记录.md' in para.text: old_name_count += 1
for table in doc2.tables:
    for row in table.rows:
        for cell in row.cells:
            if 'huang_' in cell.text: huang_count += 1
            if '提示词记录.md' in cell.text: old_name_count += 1

print(f"\n=== 验证 ===")
print(f"huang_ 残留: {huang_count}")
print(f"提示词记录.md 残留: {old_name_count}")
