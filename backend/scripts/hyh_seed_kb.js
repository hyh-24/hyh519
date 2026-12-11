/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：初始化知识库演示文档（knowledge 目录生成 2 个核心文件 + 6 份补充资料）并解析入库
 * 运行：在 backend 目录执行 node scripts/hyh_seed_kb.js
 */
const fs = require('fs');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const {
  Document,
  Packer,
  Paragraph,
  HeadingLevel
} = require('docx');
const PptxGenJS = require('pptxgenjs');

const hyh_pool = require('../config/hyh_db');
const hyh_kb_model = require('../models/hyh_kb_model');
const hyh_kb_parser = require('../utils/hyh_kb_parser');
const hyh_kb_store = require('../utils/hyh_kb_store');

const hyh_knowledgeDir = path.join(__dirname, '..', '..', 'knowledge');

// 生成核心文档：产品使用手册（docx）
async function hyh_writeDocx() {
  const hyh_target = path.join(hyh_knowledgeDir, '产品使用手册.docx');
  if (fs.existsSync(hyh_target)) {
    return hyh_target;
  }

  const hyh_blocks = [
    ['title', '星澜 X1 智能投影仪 产品使用手册'],
    ['p', '感谢您选择星澜 X1 智能投影仪。本手册介绍产品的开箱检查、安装摆放、首次使用、日常操作与保养方法，请在使前仔细阅读并妥善保管。'],
    ['h', '一、产品简介'],
    ['p', '星澜 X1 采用 LED 光源与自动对焦系统，物理分辨率 1080P，兼容 4K 视频解码，亮度 1200 ANSI 流明，内置 2×10W 立体声扬声器，支持 Wi-Fi 6、蓝牙 5.0 与无线投屏。'],
    ['p', '整机尺寸 220×190×120 毫米，净重约 1.8 千克，适合客厅、卧室与小型会议室使用。'],
    ['h', '二、开箱清单'],
    ['li', '投影仪主机 ×1'],
    ['li', '蓝牙遥控器 ×1（含两节 AAA 电池）'],
    ['li', '电源适配器与电源线 ×1'],
    ['li', 'HDMI 2.0 线 ×1'],
    ['li', '快速入门指南 ×1'],
    ['li', '保修卡 ×1'],
    ['p', '如发现配件缺失或外观破损，请在签收后 24 小时内联系在线客服，并提供开箱照片与订单号。'],
    ['h', '三、首次使用'],
    ['li', '摆放：镜头距幕布 1.5-3 米可获得 60-100 英寸画面，主机应放置在平稳、通风的桌面。'],
    ['li', '通电：连接电源适配器，指示灯变为白色表示通电正常。'],
    ['li', '开机：长按电源键 2 秒开机，设备会自动完成对焦与梯形校正。'],
    ['li', '联网：按屏幕提示选择 2.4GHz 或 5GHz Wi-Fi 并输入密码。'],
    ['li', '登录：使用手机号或星澜账号登录，同步会员权益与观看记录。'],
    ['h', '四、日常操作'],
    ['p', '遥控器按键：电源键长按关机；对焦键单击自动对焦、长按手动对焦；梯形校正键可调整画面四角；信号源键切换 HDMI、USB 与投屏；语音键支持语音搜索。'],
    ['p', '亮度模式提供标准、节能与高亮三档，节能模式噪音更低，适合夜间卧室使用。'],
    ['p', '投屏支持 Miracast、AirPlay 以及星澜投屏 App，手机与投影仪需连接同一 Wi-Fi。'],
    ['h', '五、接口说明'],
    ['li', 'HDMI 2.0 输入 ×2，可连接电脑、游戏机与电视盒子。'],
    ['li', 'USB-A ×1，支持 U 盘播放与供电。'],
    ['li', 'USB-C ×1，支持视频输入与 65W 反向供电。'],
    ['li', '3.5mm 音频输出 ×1，可连接耳机或外置音箱。'],
    ['li', '千兆网口 ×1，网络不稳定时建议使用有线连接。'],
    ['h', '六、注意事项'],
    ['li', '请勿直视投影镜头，避免强光伤害眼睛。'],
    ['li', '散热孔周围预留 10 厘米以上空间，不要放在沙发、床面等柔软表面。'],
    ['li', '清洁镜头请使用超细纤维布，不要直接喷洒酒精或其他清洁剂。'],
    ['li', '雷雨天气建议拔掉电源与网线，避免雷击损坏。'],
    ['li', '未成年人使用请在家长陪同下进行，并开启儿童模式。'],
    ['h', '七、清洁与保养'],
    ['p', '每月使用气吹或软布清理进风口灰尘；每 6 个月可预约一次免费深度清灰（金卡会员每年一次）。长期不使用时请断开电源，放入防潮箱保存。'],
    ['h', '八、常见设置'],
    ['p', '蓝牙音箱模式：关机状态下长按电源键 3 秒进入，投影仪可作为蓝牙音箱使用，再次长按退出。'],
    ['p', '画面缩放：支持 50%-100% 缩放，便于在小空间调整画面尺寸。'],
    ['p', '开机自动对焦与自动梯形校正可在“设置-画面”中开关；儿童模式可限制内容分级与使用时长。']
  ];

  const hyh_children = hyh_blocks.map(function (hyh_block) {
    const hyh_type = hyh_block[0];
    const hyh_text = hyh_block[1];
    if (hyh_type === 'title') {
      return new Paragraph({ text: hyh_text, heading: HeadingLevel.TITLE });
    }
    if (hyh_type === 'h') {
      return new Paragraph({ text: hyh_text, heading: HeadingLevel.HEADING_1, spacing: { before: 240, after: 120 } });
    }
    if (hyh_type === 'li') {
      return new Paragraph({ text: hyh_text, bullet: { level: 0 }, spacing: { after: 80 } });
    }
    return new Paragraph({ text: hyh_text, spacing: { after: 120 } });
  });

  const hyh_doc = new Document({ sections: [{ children: hyh_children }] });
  const hyh_buffer = await Packer.toBuffer(hyh_doc);
  fs.writeFileSync(hyh_target, hyh_buffer);
  return hyh_target;
}

// 生成核心文档：售后服务与保修政策（pptx）
async function hyh_writePptx() {
  const hyh_target = path.join(hyh_knowledgeDir, '售后服务与保修政策.pptx');
  if (fs.existsSync(hyh_target)) {
    return hyh_target;
  }

  const hyh_pptx = new PptxGenJS();
  hyh_pptx.layout = 'LAYOUT_WIDE';
  hyh_pptx.author = '星澜科技客户服务中心';
  hyh_pptx.title = '售后服务与保修政策';

  const hyh_slides = [
    {
      title: '售后服务与保修政策',
      lines: ['星澜科技客户服务中心', '适用产品：星澜 X1 智能投影仪', '更新日期：2026 年 11 月']
    },
    {
      title: '一、保修期限',
      lines: [
        '整机保修：12 个月',
        '光源模组保修：24 个月',
        '主要部件保修：24 个月',
        '保修期自签收之日起计算，以订单号或发票作为保修凭证'
      ]
    },
    {
      title: '二、保修范围',
      lines: [
        '非人为因素导致的性能故障，保修期内免费维修',
        '保修期内维修免收工时费与配件费',
        '更换的配件享受剩余保修期或 90 天质保，以较长者为准'
      ]
    },
    {
      title: '三、不在保修范围',
      lines: [
        '进水、摔落、挤压导致的损坏',
        '私自拆机或非授权维修造成的故障',
        '使用非原装电源适配器造成的损坏',
        '正常磨损、外观划痕以及不可抗力造成的损坏'
      ]
    },
    {
      title: '四、退换货政策',
      lines: [
        '签收后 7 天内可申请无理由退货，商品需完好、配件齐全',
        '签收后 15 天内出现非人为性能故障，可申请换货',
        '定制商品与已激活的延保服务不支持无理由退货'
      ]
    },
    {
      title: '五、维修流程',
      lines: [
        '在线提交售后申请，客服 24 小时内审核',
        '顺丰上门取件或自行寄回售后服务中心',
        '检测时效 1-3 个工作日',
        '维修或换新后免费寄回，进度可在订单详情查看'
      ]
    },
    {
      title: '六、售后联系方式',
      lines: [
        '客服热线：400-888-0000（每日 9:00-21:00）',
        '服务邮箱：service@xinglan.example',
        '在线客服：星澜官网与星澜 App',
        '寄修地址：江苏省苏州市工业园区星澜路 88 号 售后服务中心（收）'
      ]
    },
    {
      title: '七、温馨提示',
      lines: [
        '寄修前请备份并删除个人数据',
        '建议保留原包装至少 30 天，便于退换货',
        '延保服务需在购机后 30 天内购买',
        '保修政策最终解释权归星澜科技所有'
      ]
    }
  ];

  hyh_slides.forEach(function (hyh_slide, hyh_index) {
    const hyh_page = hyh_pptx.addSlide();
    hyh_page.background = { color: hyh_index === 0 ? '0B1120' : 'FFFFFF' };
    hyh_page.addText(hyh_slide.title, {
      x: 0.7,
      y: 0.5,
      w: 11.9,
      h: 0.9,
      fontSize: hyh_index === 0 ? 34 : 28,
      bold: true,
      color: hyh_index === 0 ? '5EEAD4' : '0F172A',
      fontFace: 'Microsoft YaHei'
    });
    hyh_page.addText(
      hyh_slide.lines.map(function (hyh_line) {
        return { text: hyh_line, options: { bullet: hyh_index === 0 ? false : { code: '25CF' } } };
      }),
      {
        x: 0.9,
        y: 1.7,
        w: 11.5,
        h: 4.9,
        fontSize: hyh_index === 0 ? 18 : 17,
        color: hyh_index === 0 ? '93A3C4' : '334155',
        fontFace: 'Microsoft YaHei',
        lineSpacingMultiple: 1.35,
        breakLine: true
      }
    );
    if (hyh_index !== 0) {
      hyh_page.addText('星澜科技 · 售后服务', {
        x: 0.7,
        y: 6.9,
        w: 5,
        h: 0.3,
        fontSize: 10,
        color: '94A3B8',
        fontFace: 'Microsoft YaHei'
      });
    }
  });

  await hyh_pptx.writeFile({ fileName: hyh_target });
  return hyh_target;
}

// 生成补充资料（txt）
function hyh_writeTxt(hyh_name, hyh_content) {
  const hyh_target = path.join(hyh_knowledgeDir, hyh_name);
  if (!fs.existsSync(hyh_target)) {
    fs.writeFileSync(hyh_target, hyh_content, 'utf8');
  }
  return hyh_target;
}

// 解析并入库（同名文件已存在时跳过）
async function hyh_ingest(hyh_filePath) {
  const hyh_name = path.basename(hyh_filePath);
  const hyh_ext = path.extname(hyh_name).toLowerCase().replace('.', '');

  const [hyh_exists] = await hyh_pool.query('SELECT hyh_id FROM hyh_kb_file WHERE hyh_name = ? LIMIT 1', [hyh_name]);
  if (hyh_exists.length > 0) {
    console.log('[hyh] 已存在，跳过：' + hyh_name);
    return;
  }

  const hyh_buffer = fs.readFileSync(hyh_filePath);
  const hyh_text = await hyh_kb_parser.hyh_parseFile(hyh_buffer, hyh_ext);
  const hyh_chunks = hyh_kb_parser.hyh_chunkText(hyh_text, 500, 100);
  if (hyh_chunks.length === 0) {
    throw new Error('解析后没有可用分段：' + hyh_name);
  }

  const hyh_storeName = hyh_kb_store.hyh_saveFile(hyh_buffer, hyh_ext);
  const hyh_fileId = await hyh_kb_model.hyh_createFile(
    {
      hyh_name: hyh_name,
      hyh_ext: hyh_ext,
      hyh_size: hyh_buffer.length,
      hyh_store_name: hyh_storeName,
      hyh_char_count: hyh_text.length
    },
    hyh_chunks
  );

  console.log(
    '[hyh] 入库成功：' + hyh_name + '（ID ' + hyh_fileId + '，' + hyh_text.length + ' 字，' + hyh_chunks.length + ' 段）'
  );
}

async function hyh_main() {
  if (!fs.existsSync(hyh_knowledgeDir)) {
    fs.mkdirSync(hyh_knowledgeDir, { recursive: true });
  }

  const hyh_files = [];

  // 2 个核心知识库文件
  hyh_files.push(await hyh_writeDocx());
  hyh_files.push(await hyh_writePptx());

  // 6 份补充资料
  hyh_files.push(
    hyh_writeTxt(
      '物流配送说明.txt',
      '星澜科技物流配送说明\n\n' +
        '一、发货时效\n' +
        '1. 现货商品：付款成功后 48 小时内发出，节假日顺延。\n' +
        '2. 预售商品：以商品详情页标注的发货时间为准。\n' +
        '3. 定制商品：下单后 5-7 个工作日发出。\n\n' +
        '二、配送方式\n' +
        '默认使用顺丰速运或京东物流，全国大部分地区 2-3 天送达，新疆、西藏、内蒙古等偏远地区 4-6 天送达。\n\n' +
        '三、运费规则\n' +
        '单笔订单满 199 元包邮，未满 199 元收取 12 元运费；偏远地区加收 10 元。\n\n' +
        '四、物流查询\n' +
        '发货后可在“我的订单-订单详情”查看物流单号，也可在顺丰或京东物流官网查询实时轨迹。\n\n' +
        '五、地址修改\n' +
        '发货前可联系在线客服修改收货地址；已发货订单需联系快递员改派，可能产生额外费用。\n\n' +
        '六、签收提醒\n' +
        '请当面验货，如外包装破损请拍照并拒收，同时在 24 小时内联系客服处理。\n'
    )
  );

  hyh_files.push(
    hyh_writeTxt(
      '支付与发票说明.txt',
      '星澜科技支付与发票说明\n\n' +
        '一、支付方式\n' +
        '1. 在线支付：微信支付、支付宝、银联云闪付。\n' +
        '2. 分期付款：花呗支持 3 期、6 期、12 期，部分商品享免息。\n' +
        '3. 企业采购：支持对公转账，请联系客服获取收款账户与合同模板。\n\n' +
        '二、支付安全\n' +
        '所有支付均通过官方收银台完成，请勿向任何个人账户转账；如遇可疑链接请立即联系客服。\n\n' +
        '三、发票类型\n' +
        '1. 电子普通发票：默认开具，发送至预留邮箱。\n' +
        '2. 增值税专用发票：需提供公司名称、税号、开户行及账号、注册地址与电话。\n\n' +
        '四、开票时间\n' +
        '确认收货后 3 个工作日内开具；发票金额为实付金额，不含优惠券与积分抵扣部分。\n\n' +
        '五、发票修改\n' +
        '发票抬头或税号填写错误，可在开票后 30 天内申请重开，跨月发票需先红冲再重开。\n'
    )
  );

  hyh_files.push(
    hyh_writeTxt(
      '会员积分规则.txt',
      '星澜会员积分规则\n\n' +
        '一、积分获取\n' +
        '1. 消费积分：每实付 1 元累计 1 积分，退款订单将扣回对应积分。\n' +
        '2. 晒单奖励：完成评价并上传图片，奖励 20 积分。\n' +
        '3. 活动奖励：参与会员日、签到等活动可获得额外积分。\n\n' +
        '二、积分使用\n' +
        '100 积分可抵扣 1 元，单笔订单最多抵扣订单金额的 10%；积分也可在积分商城兑换优惠券、延保服务与周边礼品。\n\n' +
        '三、积分有效期\n' +
        '积分自获得之日起 24 个月内有效，过期自动清零，请在会员中心查看即将过期积分。\n\n' +
        '四、会员等级\n' +
        '普通会员：注册即享；银卡会员：近 12 个月消费满 2000 元；金卡会员：近 12 个月消费满 5000 元。\n\n' +
        '五、等级权益\n' +
        '银卡会员享优先客服与生日双倍积分；金卡会员额外享每年一次免费深度清灰、延保 9 折与专属客服通道。\n'
    )
  );

  hyh_files.push(
    hyh_writeTxt(
      '安装与开箱检查.txt',
      '星澜 X1 安装与开箱检查指南\n\n' +
        '一、开箱检查步骤\n' +
        '1. 检查外包装封条是否完好，如有破损请拍照并拒收。\n' +
        '2. 核对包装清单：主机、遥控器、电源适配器、HDMI 线、快速入门指南、保修卡。\n' +
        '3. 检查主机外观是否有磕碰、划痕，镜头是否有裂纹。\n' +
        '4. 记录主机底部序列号（SN），售后报修时需要提供。\n\n' +
        '二、异常处理\n' +
        '如发现配件缺失或外观破损，请在签收后 24 小时内联系在线客服，并提供开箱照片、外包装照片与订单号。\n\n' +
        '三、摆放建议\n' +
        '投影仪镜头距幕布 1.5-3 米可获得 60-100 英寸画面；主机应放置在平稳、通风的桌面，镜头与幕布尽量保持垂直。\n\n' +
        '四、首次开机\n' +
        '接通电源后指示灯变为白色，长按电源键 2 秒开机；按屏幕提示完成自动对焦、梯形校正、Wi-Fi 连接与账号登录。\n\n' +
        '五、幕布与光线\n' +
        '建议搭配抗光幕布使用；白天使用可拉上窗帘，或开启高亮模式获得更好的画面效果。\n'
    )
  );

  hyh_files.push(
    hyh_writeTxt(
      '退换货流程.txt',
      '星澜科技退换货流程\n\n' +
        '一、7 天无理由退货\n' +
        '1. 适用条件：签收后 7 天内，商品完好、配件齐全、不影响二次销售。\n' +
        '2. 申请路径：我的订单 → 订单详情 → 申请售后 → 选择“退货退款”→ 填写原因并提交。\n' +
        '3. 审核时效：客服在 24 小时内完成审核。\n' +
        '4. 寄回要求：使用原包装寄回，附带全部配件与赠品。\n\n' +
        '二、15 天质量问题换货\n' +
        '签收后 15 天内出现非人为性能故障，可申请换货；需提供故障视频或照片，客服检测确认后安排换新。\n\n' +
        '三、退款时效\n' +
        '退货商品签收并检测通过后 1-3 个工作日内退款，原路退回至支付账户；积分、优惠券按规则返还。\n\n' +
        '四、运费承担\n' +
        '质量问题由星澜承担来回运费；无理由退货由用户承担寄回运费，若购买运费险可按保险规则赔付。\n\n' +
        '五、寄回地址\n' +
        '江苏省苏州市工业园区星澜路 88 号 售后服务中心（收），电话 400-888-0000。请勿使用到付件。\n'
    )
  );

  hyh_files.push(
    hyh_writeTxt(
      '常见故障排查.txt',
      '星澜 X1 常见故障排查\n\n' +
        '一、无法开机\n' +
        '1. 确认电源适配器与插座连接牢固，插座有电。\n' +
        '2. 长按电源键 10 秒尝试强制重启。\n' +
        '3. 观察指示灯：不亮可能是电源故障；红灯闪烁可能是过热保护。\n' +
        '4. 以上无效请联系售后检测，勿自行拆机。\n\n' +
        '二、画面模糊\n' +
        '1. 按遥控器对焦键执行自动对焦。\n' +
        '2. 长按对焦键进入手动对焦，用方向键微调。\n' +
        '3. 检查镜头是否有灰尘，用超细纤维布轻轻擦拭。\n' +
        '4. 确认投影距离在 1.5-3 米范围内。\n\n' +
        '三、没有声音\n' +
        '1. 检查是否静音，按遥控器音量键调高音量。\n' +
        '2. 检查音频输出设置是否为内置扬声器。\n' +
        '3. 蓝牙音箱模式下声音会从外接音箱输出，请退出该模式。\n\n' +
        '四、无法连接 Wi-Fi\n' +
        '1. 确认路由器工作在 2.4GHz 或 5GHz 频段，且密码正确。\n' +
        '2. 尝试重启路由器与投影仪。\n' +
        '3. 企业网络或校园网需要网页认证时，请使用手机热点测试。\n' +
        '4. 仍无法连接可在设置中恢复网络默认设置。\n\n' +
        '五、过热自动关机\n' +
        '1. 确保散热孔周围 10cm 内无遮挡。\n' +
        '2. 清理进风口灰尘，避免放在沙发、床面等柔软表面。\n' +
        '3. 高温环境建议使用节能亮度模式。\n\n' +
        '六、遥控器失灵\n' +
        '1. 更换两节 AAA 电池。\n' +
        '2. 长按“主页+返回”键 3 秒重新配对。\n' +
        '3. 用手机摄像头检查遥控器信号是否正常。\n'
    )
  );

  for (const hyh_file of hyh_files) {
    await hyh_ingest(hyh_file);
  }

  const hyh_stats = await hyh_kb_model.hyh_getStats();
  console.log(
    '[hyh] 知识库初始化完成：文件 ' +
      hyh_stats.hyh_file_count +
      ' 个，分段 ' +
      hyh_stats.hyh_chunk_count +
      ' 个，共 ' +
      hyh_stats.hyh_char_count +
      ' 字'
  );
  await hyh_pool.end();
}

hyh_main().catch(async function (hyh_error) {
  console.error('[hyh] 知识库初始化失败：', hyh_error);
  await hyh_pool.end().catch(function () {});
  process.exit(1);
});
