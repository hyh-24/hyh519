# -*- coding: utf-8 -*-
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

docx_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519-修正版.docx"
shots_dir = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\shots"

doc = Document(docx_path)

# 第一步：清理误插到 #36 附近的内容（#37 图注、#38 图片、#39 图注、#40 占位文字）
# 先看 #35~#42 的内容
print("=== 清理前 #35~#42 ===")
for i in range(35, 43):
    if i < len(doc.paragraphs):
        print(f"#{i}: {doc.paragraphs[i].text[:50]}")

# 删除 #37~#40（误插的 4 个段落：图注1、图片1、图注2、图片2、占位文字）
# 注意：删除时索引会变化，从后往前删
for i in range(40, 36, -1):
    if i < len(doc.paragraphs):
        p = doc.paragraphs[i]
        p._element.getparent().remove(p._element)

print("\n=== 清理后 #35~#40 ===")
for i in range(35, 41):
    if i < len(doc.paragraphs):
        print(f"#{i}: {doc.paragraphs[i].text[:50]}")

# 第二步：找到 2.2.5 占位段落（现在索引可能已变，重新搜索）
target_idx = None
for i, para in enumerate(doc.paragraphs):
    if para.text.strip() == "后台管理 / 仪表盘截图":
        target_idx = i
        break

print(f"\n=== 2.2.5 占位段落位置: #{target_idx} ===")

if target_idx is not None:
    target_para = doc.paragraphs[target_idx]
    
    # 在占位段落前插入：图注、仪表盘图、图注、商品列表图
    # 顺序：先插图注2，再插图2，再插图注1，再插图1（因为 insert_paragraph_before 是往前插）
    
    # 1. 商品列表图注
    cap2 = target_para.insert_paragraph_before()
    cap2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = cap2.add_run("图：商品管理（卡片列表样式，支持搜索、分页、新增、编辑、删除）")
    r.font.size = Pt(9)
    
    # 2. 商品列表图
    p2 = target_para.insert_paragraph_before()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run2 = p2.add_run()
    run2.add_picture(os.path.join(shots_dir, "admin_products.jpg"), width=Inches(4.5))
    
    # 3. 仪表盘图注
    cap1 = target_para.insert_paragraph_before()
    cap1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = cap1.add_run("图：后台管理仪表盘（手机端 App 风格，统计卡片 + Canvas 图表，数据来自 /api/stats）")
    r.font.size = Pt(9)
    
    # 4. 仪表盘图
    p1 = target_para.insert_paragraph_before()
    p1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run1 = p1.add_run()
    run1.add_picture(os.path.join(shots_dir, "admin_dashboard.jpg"), width=Inches(4.5))
    
    # 5. 把占位文字改为说明
    target_para.text = "后台管理页面采用手机端 App 风格（与前台转转 App 统一）：顶部导航栏 + 底部 TabBar（仪表盘/商品/用户/收藏），卡片式列表替代宽表格，弹窗从底部弹出。未登录访问管理接口返回 401 并跳转登录门禁。"
    
    doc.save(docx_path)
    print("\n✅ 截图已正确嵌入到 2.2.5 位置")
else:
    print("❌ 未找到占位段落")
