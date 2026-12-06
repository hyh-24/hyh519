# -*- coding: utf-8 -*-
from docx import Document

doc_path = r"c:\Users\HYH\Desktop\24002120519-黄煜涵-llm.docx"

doc = Document(doc_path)

fixes = 0

# 修复 1.4(6) 多模态与语音中的 Canvas 压缩描述
old_text = "前端先用 Canvas 将最长边压缩到 1600px，再以 Base64 data URL 传给视觉模型"
new_text = "后端直接以 Base64 data URL 传给视觉模型，控制台省略 Base64 全文以避免日志过长"

for para in doc.paragraphs:
    for run in para.runs:
        if 'Canvas' in run.text and '1600' in run.text:
            old = run.text
            run.text = run.text.replace(old_text, new_text)
            print(f"修复: {old[:80]}")
            print(f"  ->: {run.text[:80]}")
            fixes += 1

if fixes > 0:
    doc.save(doc_path)
    print(f"\n✅ 共修复 {fixes} 处，已保存")
else:
    print("⚠️ 未找到目标文本，可能跨 run 分布，尝试段落级替换...")
    # 备用：段落级合并替换
    for para in doc.paragraphs:
        if 'Canvas' in para.text and '1600' in para.text:
            full = para.text
            if old_text in full:
                new_full = full.replace(old_text, new_text)
                # 清空所有 run，写入第一个 run
                for i, run in enumerate(para.runs):
                    run.text = new_full if i == 0 else ""
                print(f"段落级修复成功: {para.text[:80]}")
                fixes += 1

    if fixes > 0:
        doc.save(doc_path)
        print(f"\n✅ 段落级修复 {fixes} 处，已保存")
    else:
        print("❌ 仍未找到目标文本")

# 验证
doc2 = Document(doc_path)
found_canvas = 0
for para in doc2.paragraphs:
    if 'Canvas' in para.text and '1600' in para.text:
        found_canvas += 1
print(f"\n=== 验证 ===")
print(f"Canvas+1600 残留: {found_canvas}")
