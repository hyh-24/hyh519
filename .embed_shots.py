# -*- coding: utf-8 -*-
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

docx_path = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\项目报告-黄煜涵-24002120519-修正版.docx"
shots_dir = r"c:\Users\HYH\Desktop\网页设计\hyh\sanji\11.27\shots"

doc = Document(docx_path)

# 找到 "后台管理 / 仪表盘截图" 占位段落
target_idx = None
for i, para in enumerate(doc.paragraphs):
    if "后台管理" in para.text and "仪表盘" in para.text and "截图" in para.text:
        target_idx = i
        print(f"找到目标段落 #{i}: {para.text}")
        break

if target_idx is None:
    print("未找到 2.2.5 占位段落，搜索所有含'截图'的段落：")
    for i, para in enumerate(doc.paragraphs):
        if "截图" in para.text:
            print(f"  #{i}: {para.text[:50]}")
else:
    # 在目标段落前插入截图
    target_para = doc.paragraphs[target_idx]
    
    # 插入仪表盘截图
    p1 = target_para.insert_paragraph_before()
    p1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run1 = p1.add_run()
    run1.add_picture(os.path.join(shots_dir, "admin_dashboard.jpg"), width=Inches(4.5))
    
    # 插入图注
    cap1 = target_para.insert_paragraph_before()
    cap1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r1 = cap1.add_run("图：后台管理仪表盘（手机端 App 风格，统计卡片 + Canvas 图表，数据来自 /api/stats）")
    r1.font.size = Pt(9)
    
    # 插入商品列表截图
    p2 = target_para.insert_paragraph_before()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run2 = p2.add_run()
    run2.add_picture(os.path.join(shots_dir, "admin_products.jpg"), width=Inches(4.5))
    
    # 插入图注
    cap2 = target_para.insert_paragraph_before()
    cap2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r2 = cap2.add_run("图：商品管理（卡片列表样式，支持搜索、分页、新增、编辑、删除）")
    r2.font.size = Pt(9)
    
    # 把占位文字改为说明文字
    target_para.text = "后台管理页面采用手机端 App 风格（与前台转转 App 统一）：顶部导航栏 + 底部 TabBar（仪表盘/商品/用户/收藏），卡片式列表替代宽表格，弹窗从底部弹出。未登录访问管理接口返回 401 并跳转登录门禁。"
    
    doc.save(docx_path)
    print("截图已嵌入并保存 ✅")
