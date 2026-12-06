# -*- coding: utf-8 -*-
from docx import Document

doc_path = r"c:\Users\HYH\Desktop\24002120519-黄煜涵-llm.docx"
doc = Document(doc_path)

print("=== 段落内容 ===")
for i, para in enumerate(doc.paragraphs):
    text = para.text.strip()
    if text:
        style = para.style.name if para.style else "Normal"
        print(f"[{i}] ({style}) {text[:150]}")

print("\n=== 表格内容 ===")
for ti, table in enumerate(doc.tables):
    print(f"\n--- 表格 {ti} ({len(table.rows)}行 x {len(table.columns)}列) ---")
    for ri, row in enumerate(table.rows):
        cells = [cell.text.strip()[:60] for cell in row.cells]
        print(f"  行{ri}: {' | '.join(cells)}")
