# -*- coding: utf-8 -*-
from docx import Document

docx_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519.docx"

doc = Document(docx_path)

fixes = 0

# 修复1: huang_ → hyh_
for para in doc.paragraphs:
    for run in para.runs:
        if 'huang_' in run.text:
            old = run.text
            run.text = run.text.replace('huang_', 'hyh_')
            print(f"huang_ 修复: {old[:60]} -> {run.text[:60]}")
            fixes += 1

# 修复2: 提示词记录.md → 24002120519-黄煜涵-prompt.md
for para in doc.paragraphs:
    for run in para.runs:
        if '提示词记录.md' in run.text:
            old = run.text
            run.text = run.text.replace('提示词记录.md', '24002120519-黄煜涵-prompt.md')
            print(f"文件名修复: {old[:60]} -> {run.text[:60]}")
            fixes += 1

# 也检查表格内的文字
for table in doc.tables:
    for row in table.rows:
        for cell in row.cells:
            for para in cell.paragraphs:
                for run in para.runs:
                    if 'huang_' in run.text:
                        old = run.text
                        run.text = run.text.replace('huang_', 'hyh_')
                        print(f"表格 huang_ 修复: {old[:60]} -> {run.text[:60]}")
                        fixes += 1
                    if '提示词记录.md' in run.text:
                        old = run.text
                        run.text = run.text.replace('提示词记录.md', '24002120519-黄煜涵-prompt.md')
                        print(f"表格 文件名修复: {old[:60]} -> {run.text[:60]}")
                        fixes += 1

if fixes > 0:
    doc.save(docx_path)
    print(f"\n✅ 共修复 {fixes} 处，已保存")
else:
    print("\n未找到需要修复的内容")

# 验证
doc2 = Document(docx_path)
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
