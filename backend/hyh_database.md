# hyh_database.md

> 每次建表、改表或插入数据后，按执行顺序在此追加 SQL 语句（含测试数据 INSERT），
> 仅凭本文件即可在新机器上完整重建数据库。

## 2026-11-20

项目初始化阶段，尚未建表。

## 2026-11-20 科技新闻表（hyh_news）

```sql
CREATE DATABASE IF NOT EXISTS hyh_project DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE hyh_project;

DROP TABLE IF EXISTS hyh_news;

CREATE TABLE hyh_news (
  hyh_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  hyh_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  hyh_source VARCHAR(50) NOT NULL COMMENT '来源媒体',
  hyh_category VARCHAR(30) NOT NULL COMMENT '新闻分类',
  hyh_summary VARCHAR(500) NOT NULL COMMENT '新闻摘要',
  hyh_url VARCHAR(300) NOT NULL COMMENT '原文链接',
  hyh_publish_time DATETIME NOT NULL COMMENT '发布时间',
  hyh_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  PRIMARY KEY (hyh_id),
  KEY hyh_idx_publish_time (hyh_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科技新闻表';

INSERT INTO hyh_news
  (hyh_id, hyh_title, hyh_source, hyh_category, hyh_summary, hyh_url, hyh_publish_time, hyh_views)
VALUES
  (1, '国产大模型推理成本再降 40%，多家云厂商同步下调 API 价格',
   '36氪', '人工智能',
   '多家国产大模型厂商宣布优化推理架构，单次调用成本较上季度下降约 40%，头部云厂商随即下调模型 API 报价，中小企业接入门槛进一步降低。',
   'https://36kr.com/p/1000001', '2026-11-19 09:20:00', 12860),
  (2, '台积电 2nm 工艺进入量产阶段，首批客户锁定手机与 AI 芯片厂商',
   '财联社', '芯片半导体',
   '台积电宣布 2nm 制程正式进入规模量产，首批产能已被智能手机与 AI 加速芯片客户锁定，业内预计明年先进制程竞争将进一步加剧。',
   'https://www.cls.cn/detail/1000002', '2026-11-18 14:05:00', 9640),
  (3, 'PostgreSQL 18 发布：增强向量检索与并行查询能力',
   'InfoQ', '开源技术',
   '新版本内置更完善的向量索引支持，并优化了大规模并行查询调度，为 AI 应用提供更原生的数据存储方案。',
   'https://www.infoq.cn/article/1000003', '2026-11-18 10:30:00', 7320),
  (4, '生成式人工智能服务管理新规发布，明确内容标识要求',
   '新华网', '政策法规',
   '新规要求生成式 AI 生成的内容应当添加显式或隐式标识，并进一步明确服务提供者在数据来源、内容安全等方面的责任边界。',
   'https://www.xinhuanet.com/tech/1000004', '2026-11-17 18:40:00', 15230),
  (5, '全球首条 1.6T 硅光模块产线投产，数据中心带宽再升级',
   '电子发烧友', '硬件设备',
   '该产线主要面向超大规模数据中心，单模块传输速率达到 1.6Tbps，可显著降低 AI 训练集群的互连功耗与布线复杂度。',
   'https://www.elecfans.com/news/1000005', '2026-11-17 11:15:00', 5410),
  (6, '鸿蒙原生应用数量突破 3 万款，开发者生态持续扩张',
   '快科技', '操作系统',
   '华为披露鸿蒙原生应用与元服务已超过 3 万款，覆盖办公、出行、金融等核心场景，开发者数量同比增长超过五成。',
   'https://news.mydrivers.com/1000006', '2026-11-16 20:00:00', 11080),
  (7, '量子计算原型机实现千比特纠错，商用化仍需时间',
   '中国科学报', '前沿科技',
   '研究团队在超导量子平台上实现千比特级纠错编码实验，错误率明显下降，但距离可容错通用量子计算机仍有较长路径。',
   'https://news.sciencenet.cn/1000007', '2026-11-16 09:10:00', 4520),
  (8, 'Node.js 26 进入 LTS，内置类型剥离能力正式稳定',
   'Node.js 官网', '开发工具',
   '新 LTS 版本默认启用类型剥离与更快的启动流程，同时改进了诊断工具与权限模型，为服务端 JavaScript 生态提供长期支持。',
   'https://nodejs.org/en/blog/1000008', '2026-11-15 16:25:00', 8890),
  (9, 'AI 编程助手渗透率超七成，开发者工作方式加速变化',
   '第一财经', '人工智能',
   '调研显示超过 70% 的受访开发者在日常编码中使用 AI 辅助工具，代码审查与需求拆解环节的效率提升最为明显。',
   'https://www.yicai.com/news/1000009', '2026-11-14 13:50:00', 13640),
  (10, '固态电池装车测试启动，能量密度提升至 400Wh/kg',
   '汽车之家', '新能源',
   '首批搭载半固态电池的测试车辆开始路测，官方数据显示单体能量密度达到 400Wh/kg，低温续航与快充表现均有改善。',
   'https://www.autohome.com.cn/news/1000010', '2026-11-13 08:45:00', 6980);
```

## 2026-11-20 重建科技新闻表（hyh_news，字段按最终需求调整）

```sql
USE hyh_project;

DROP TABLE IF EXISTS hyh_news;

CREATE TABLE hyh_news (
  hyh_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  hyh_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  hyh_summary VARCHAR(500) NOT NULL COMMENT '新闻摘要',
  hyh_content TEXT NOT NULL COMMENT '新闻正文',
  hyh_source VARCHAR(50) NOT NULL COMMENT '来源媒体',
  hyh_publish_time DATETIME NOT NULL COMMENT '发布时间',
  hyh_cover_img VARCHAR(300) NOT NULL COMMENT '封面图片地址',
  PRIMARY KEY (hyh_id),
  KEY hyh_idx_publish_time (hyh_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科技新闻表';

INSERT INTO hyh_news
  (hyh_id, hyh_title, hyh_summary, hyh_content, hyh_source, hyh_publish_time, hyh_cover_img)
VALUES
  (1, '国产大模型推理成本再降 40%，多家云厂商同步下调 API 价格',
   '多家国产大模型厂商优化推理架构，单次调用成本较上季度下降约 40%，云厂商随即下调模型 API 报价。',
   '近日，多家国产大模型厂商相继公布推理架构优化方案，通过量化压缩、动态批处理与算子融合等手段，将单次调用的算力开销较上季度降低约 40%。\n\n成本下降迅速传导至价格端，头部云厂商已同步下调通用模型与长文本模型的 API 报价，部分轻量模型价格进入“厘时代”。业内分析认为，价格下探将进一步降低中小企业接入大模型的门槛，推动智能客服、内容审核等场景加速落地。',
   '36氪', '2026-11-19 09:20:00', '/images/hyh_news_01.jpg'),
  (2, '台积电 2nm 工艺进入量产阶段，首批客户锁定手机与 AI 芯片厂商',
   '台积电宣布 2nm 制程正式规模量产，首批产能已被智能手机与 AI 加速芯片客户锁定。',
   '台积电在最新技术说明会上确认，2nm 制程已进入规模量产阶段，良率爬坡情况好于此前预期。首批产能主要分配给智能手机旗舰平台与 AI 加速芯片客户。\n\n与上一代 3nm 相比，2nm 在同等功耗下性能提升明显，同时晶体管密度进一步提高。设备厂商预计，先进制程的资本开支仍将维持高位，产业链上下游将持续受益。',
   '财联社', '2026-11-18 14:05:00', '/images/hyh_news_02.jpg'),
  (3, 'PostgreSQL 18 发布：增强向量检索与并行查询能力',
   '新版本内置更完善的向量索引支持，并优化大规模并行查询调度，为 AI 应用提供更原生的存储方案。',
   '开源关系型数据库 PostgreSQL 18 正式发布，本次更新重点提升了向量检索与并行查询能力，内置索引类型对高维向量的召回效率有明显改善。\n\n此外，新版本改进了查询计划器在大表关联场景下的成本估算，并增强了逻辑复制与监控视图。社区表示，这使得 PostgreSQL 在 AI 应用的数据层中具备更强的竞争力。',
   'InfoQ', '2026-11-18 10:30:00', '/images/hyh_news_03.jpg'),
  (4, '生成式人工智能服务管理新规发布，明确内容标识要求',
   '新规要求生成式 AI 生成的内容添加显式或隐式标识，进一步明确服务提供者的责任边界。',
   '有关部门正式发布生成式人工智能服务管理相关规定，要求服务提供者对 AI 生成内容添加显式或隐式标识，并在显著位置提示用户内容由人工智能生成。\n\n新规同时对训练数据来源合法性、个人信息保护、未成年人保护等方面提出更细化要求。业内人士认为，规则落地将推动行业从“抢速度”转向“重合规”，内容标识相关技术方案需求将快速增长。',
   '新华网', '2026-11-17 18:40:00', '/images/hyh_news_04.jpg'),
  (5, '全球首条 1.6T 硅光模块产线投产，数据中心带宽再升级',
   '该产线面向超大规模数据中心，单模块速率达 1.6Tbps，可降低 AI 训练集群的互连功耗。',
   '全球首条 1.6T 硅光模块量产线正式投产，产品主要面向超大规模数据中心与 AI 训练集群。单模块传输速率达到 1.6Tbps，相比上一代方案功耗下降约三成。\n\n随着大模型训练规模扩大，集群内部互连带宽成为瓶颈之一。硅光模块凭借低功耗、高集成度优势，正在成为新一代数据中心互连的重要选择。',
   '电子发烧友', '2026-11-17 11:15:00', '/images/hyh_news_05.jpg'),
  (6, '鸿蒙原生应用数量突破 3 万款，开发者生态持续扩张',
   '华为披露鸿蒙原生应用与元服务已超过 3 万款，覆盖办公、出行、金融等核心场景。',
   '华为在开发者活动上披露，鸿蒙原生应用与元服务数量已突破 3 万款，覆盖办公、出行、金融、教育等核心场景，注册开发者数量同比增长超过五成。\n\n为降低开发门槛，官方同步升级了跨端开发框架与调试工具，并推出面向中小开发者的激励计划。分析认为，应用生态的丰富程度将直接影响新系统的用户迁移意愿。',
   '快科技', '2026-11-16 20:00:00', '/images/hyh_news_06.jpg'),
  (7, '量子计算原型机实现千比特纠错，商用化仍需时间',
   '研究团队在超导量子平台实现千比特级纠错编码实验，错误率明显下降。',
   '国内研究团队在超导量子计算平台上完成千比特级纠错编码实验，逻辑量子比特的错误率较此前下降一个数量级，相关成果已发表于国际学术期刊。\n\n研究人员表示，纠错能力的提升是迈向可容错量子计算的关键一步，但距离通用量子计算机的工程化与商业化仍有较长路径，硬件稳定性与制冷成本仍是主要挑战。',
   '中国科学报', '2026-11-16 09:10:00', '/images/hyh_news_07.jpg'),
  (8, 'Node.js 26 进入 LTS，内置类型剥离能力正式稳定',
   '新 LTS 版本默认启用类型剥离与更快的启动流程，同时改进诊断工具与权限模型。',
   'Node.js 26 正式进入长期支持（LTS）阶段，默认启用 TypeScript 类型剥离能力，开发者无需额外构建步骤即可直接运行带类型标注的脚本。\n\n本次更新还优化了启动速度与内存占用，增强了诊断通道与权限模型。官方建议生产环境在完成依赖兼容性评估后逐步升级，以获得更长的安全维护周期。',
   'Node.js 官网', '2026-11-15 16:25:00', '/images/hyh_news_08.jpg'),
  (9, 'AI 编程助手渗透率超七成，开发者工作方式加速变化',
   '调研显示超过 70% 的受访开发者日常使用 AI 辅助编码工具，代码审查效率提升明显。',
   '最新开发者生态调研显示，超过 70% 的受访开发者在日常编码中使用 AI 辅助工具，其中代码补全、单元测试生成与代码审查是最主要的应用场景。\n\n调研同时指出，团队对 AI 生成代码的审查流程正在规范化，越来越多企业开始建立内部提示词规范与代码质量红线，以平衡效率提升与安全风险。',
   '第一财经', '2026-11-14 13:50:00', '/images/hyh_news_09.jpg'),
  (10, '固态电池装车测试启动，能量密度提升至 400Wh/kg',
   '首批搭载半固态电池的测试车辆开始路测，能量密度达到 400Wh/kg。',
   '首批搭载半固态电池的测试车辆正式启动道路测试，官方数据显示单体能量密度提升至 400Wh/kg，低温续航衰减与快充表现均有所改善。\n\n电池企业表示，量产阶段仍需解决成本与循环寿命问题，预计将率先在高端车型上小批量应用，随后逐步向中端市场渗透。',
   '汽车之家', '2026-11-13 08:45:00', '/images/hyh_news_10.jpg');
```

## 2026-11-20 新建图文列表（hyh_gallery）

```sql
USE hyh_project;

DROP TABLE IF EXISTS hyh_gallery;

CREATE TABLE hyh_gallery (
  hyh_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '图文ID',
  hyh_title VARCHAR(120) NOT NULL COMMENT '标题',
  hyh_desc VARCHAR(300) NOT NULL COMMENT '图片说明',
  hyh_img VARCHAR(500) NOT NULL COMMENT '图片地址',
  hyh_publish_time DATETIME NOT NULL COMMENT '发布时间',
  PRIMARY KEY (hyh_id),
  KEY hyh_idx_gallery_time (hyh_publish_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图文列表';

INSERT INTO hyh_gallery
  (hyh_id, hyh_title, hyh_desc, hyh_img, hyh_publish_time)
VALUES
  (1, '智能算力中心：液冷机柜成为标配',
   '新一代 AI 算力中心普遍采用液冷方案，单机柜功率密度持续攀升，散热效率与能耗比成为选址与设计的关键指标。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20AI%20data%20center%20server%20room%20with%20blue%20LED%20lights%20and%20liquid%20cooling%20racks%2C%20photorealistic&image_size=landscape_4_3',
   '2026-11-19 10:15:00'),
  (2, '2nm 芯片晶圆：晶体管密度再突破',
   '先进制程晶圆在显微镜下呈现规整的栅极阵列，2nm 节点带来的密度提升，为高性能计算与移动芯片提供了新的性能空间。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=extreme%20close%20up%20of%20a%202nm%20silicon%20wafer%20with%20intricate%20circuit%20patterns%2C%20macro%20photography%2C%20blue%20tint&image_size=landscape_4_3',
   '2026-11-18 16:40:00'),
  (3, '开源社区之夜：代码与协作的力量',
   '来自不同时区的开发者在同一晚提交了上千次合并请求，开源项目的活跃度已经成为衡量技术生态健康程度的重要指标。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=developer%20workspace%20at%20night%20with%20multiple%20monitors%20showing%20colorful%20source%20code%2C%20warm%20desk%20lamp%2C%20cozy%20atmosphere&image_size=landscape_4_3',
   '2026-11-18 09:05:00'),
  (4, '低轨卫星组网：连接不再有盲区',
   '低轨卫星互联网进入密集组网期，手机直连卫星逐步走向商用，偏远地区与海上通信覆盖难题有望得到缓解。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=constellation%20of%20low%20orbit%20satellites%20above%20earth%20at%20sunrise%20seen%20from%20space%2C%20cinematic&image_size=landscape_4_3',
   '2026-11-17 19:30:00'),
  (5, '智能驾驶路测：城市复杂路况成为主战场',
   '多家车企将智能驾驶测试重心转向城市道路，无保护左转、非机动车混行等长尾场景成为算法迭代的重点。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=self%20driving%20electric%20car%20with%20sensors%20driving%20through%20a%20busy%20modern%20city%20street%20at%20dusk%2C%20photorealistic&image_size=landscape_4_3',
   '2026-11-17 09:45:00'),
  (6, '量子实验室：在极低温中寻找稳定态',
   '稀释制冷机内部温度接近绝对零度，科研人员通过微波脉冲操控量子比特，纠错编码是当前研究的核心难题。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=quantum%20computer%20dilution%20refrigerator%20with%20golden%20wiring%20inside%20a%20laboratory%2C%20cyberpunk%20blue%20lighting&image_size=landscape_4_3',
   '2026-11-16 11:20:00'),
  (7, '人形机器人进厂：从演示走向产线',
   '人形机器人开始在汽车与电子工厂承担搬运、质检等重复性工位任务，灵巧手与力控能力决定其落地速度。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=humanoid%20robot%20working%20on%20an%20electronics%20assembly%20line%20in%20a%20bright%20modern%20factory%2C%20photorealistic&image_size=landscape_4_3',
   '2026-11-15 14:55:00'),
  (8, '混合现实办公：屏幕悬浮于空间之中',
   '头显设备重量与续航持续优化，虚拟多屏办公、远程协作白板等场景开始进入企业试点，交互方式仍在快速迭代。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=person%20wearing%20a%20sleek%20mixed%20reality%20headset%20interacting%20with%20floating%20holographic%20screens%20in%20a%20minimal%20room&image_size=landscape_4_3',
   '2026-11-14 20:10:00'),
  (9, '海上风电：深远海浮式平台并网发电',
   '浮式基础与动态海缆技术逐步成熟，深远海风电场开始规模化并网，为沿海数据中心提供稳定的绿色电力。',
   'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=floating%20offshore%20wind%20turbines%20in%20deep%20blue%20ocean%20at%20golden%20sunset%2C%20aerial%20view%2C%20cinematic&image_size=landscape_4_3',
   '2026-11-13 08:30:00');
```

## 2026-11-25 知识库管理（RAG）建表与初始数据

> 原始知识库文件位于项目根目录 `knowledge/`，其中 2 个核心文件由 `backend/scripts/hyh_seed_kb.js` 生成；
> 下列 SQL 为解析入库后的完整数据，可直接重建文件、分段与问答记录。

### 一、建表语句

```sql
USE hyh_project;

DROP TABLE IF EXISTS hyh_kb_chunk;
DROP TABLE IF EXISTS hyh_kb_file;
DROP TABLE IF EXISTS hyh_kb_qa_log;

CREATE TABLE hyh_kb_file (
  hyh_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '知识库文件ID',
  hyh_name VARCHAR(200) NOT NULL COMMENT '原始文件名',
  hyh_ext VARCHAR(10) NOT NULL COMMENT '扩展名：doc/docx/ppt/pptx/pdf/txt/md',
  hyh_size INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '文件大小（字节）',
  hyh_store_name VARCHAR(200) NOT NULL COMMENT '服务器保存文件名',
  hyh_chunk_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '分段数量',
  hyh_char_count INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '正文字符数',
  hyh_upload_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (hyh_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文件表';

CREATE TABLE hyh_kb_chunk (
  hyh_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分段ID',
  hyh_file_id INT UNSIGNED NOT NULL COMMENT '所属文件ID',
  hyh_index INT UNSIGNED NOT NULL COMMENT '分段序号（从0开始）',
  hyh_content TEXT NOT NULL COMMENT '分段文本内容',
  hyh_chars INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '分段字符数',
  PRIMARY KEY (hyh_id),
  KEY hyh_idx_chunk_file (hyh_file_id, hyh_index)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文本分段表';

CREATE TABLE hyh_kb_qa_log (
  hyh_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '问答记录ID',
  hyh_question VARCHAR(500) NOT NULL COMMENT '用户问题',
  hyh_answer TEXT NOT NULL COMMENT '模型回答',
  hyh_refs VARCHAR(1500) NOT NULL DEFAULT '' COMMENT '引用的资料（JSON）',
  hyh_model VARCHAR(100) NOT NULL DEFAULT '' COMMENT '使用的模型',
  hyh_cost_ms INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '耗时（毫秒）',
  hyh_create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '提问时间',
  PRIMARY KEY (hyh_id),
  KEY hyh_idx_qa_time (hyh_create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库问答记录表';
```

### 二、知识库文件与分段初始数据

```sql
INSERT INTO hyh_kb_file
  (hyh_id, hyh_name, hyh_ext, hyh_size, hyh_store_name, hyh_chunk_count, hyh_char_count, hyh_upload_time)
VALUES
  (1, '产品使用手册.docx', 'docx', 11625, '1795586685162_dq0gw8.docx', 3, 1233, '2026-11-25 06:04:45'),
  (2, '售后服务与保修政策.pptx', 'pptx', 107021, '1795586685249_sdu64w.pptx', 2, 756, '2026-11-25 06:04:45'),
  (3, '物流配送说明.txt', 'txt', 930, '1795586685260_jxu8ps.txt', 1, 357, '2026-11-25 06:04:45'),
  (4, '支付与发票说明.txt', 'txt', 889, '1795586685268_qz2o1k.txt', 1, 328, '2026-11-25 06:04:45'),
  (5, '会员积分规则.txt', 'txt', 894, '1795586685277_erkxhy.txt', 1, 347, '2026-11-25 06:04:45'),
  (6, '安装与开箱检查.txt', 'txt', 1030, '1795586685284_bb7zjw.txt', 1, 389, '2026-11-25 06:04:45'),
  (7, '退换货流程.txt', 'txt', 1019, '1795586685294_fnoxfk.txt', 1, 390, '2026-11-25 06:04:45'),
  (8, '常见故障排查.txt', 'txt', 1401, '1795586685301_c9ajqc.txt', 2, 564, '2026-11-25 06:04:45');

INSERT INTO hyh_kb_chunk
  (hyh_id, hyh_file_id, hyh_index, hyh_content, hyh_chars)
VALUES
  (1, 1, 0, '星澜 X1 智能投影仪 产品使用手册感谢您选择星澜 X1 智能投影仪。本手册介绍产品的开箱检查、安装摆放、首次使用、日常操作与保养方法，请在使前仔细阅读并妥善保管。一、产品简介星澜 X1 采用 LED 光源与自动对焦系统，物理分辨率 1080P，兼容 4K 视频解码，亮度 1200 ANSI 流明，内置 2×10W 立体声扬声器，支持 Wi-Fi 6、蓝牙 5.0 与无线投屏。整机尺寸 220×190×120 毫米，净重约 1.8 千克，适合客厅、卧室与小型会议室使用。二、开箱清单投影仪主机 ×1蓝牙遥控器 ×1（含两节 AAA 电池）电源适配器与电源线 ×1HDMI 2.0 线 ×1快速入门指南 ×1保修卡 ×1如发现配件缺失或外观破损，请在签收后 24 小时内联系在线客服，并提供开箱照片与订单号。三、首次使用摆放：镜头距幕布 1.5-3 米可获得 60-100 英寸画面，主机应放置在平稳、通风的桌面。通电：连接电源适配器，指示灯变为白色表示通电正常。开机：长按电源键 2 秒开机，设备会自动完成对焦与梯形校正。联网：按屏幕提示选择 2.4GHz 或 5GHz Wi-Fi 并输入密码。', 500),
  (2, 1, 1, '稳、通风的桌面。通电：连接电源适配器，指示灯变为白色表示通电正常。开机：长按电源键 2 秒开机，设备会自动完成对焦与梯形校正。联网：按屏幕提示选择 2.4GHz 或 5GHz Wi-Fi 并输入密码。登录：使用手机号或星澜账号登录，同步会员权益与观看记录。四、日常操作遥控器按键：电源键长按关机；对焦键单击自动对焦、长按手动对焦；梯形校正键可调整画面四角；信号源键切换 HDMI、USB 与投屏；语音键支持语音搜索。亮度模式提供标准、节能与高亮三档，节能模式噪音更低，适合夜间卧室使用。投屏支持 Miracast、AirPlay 以及星澜投屏 App，手机与投影仪需连接同一 Wi-Fi。五、接口说明HDMI 2.0 输入 ×2，可连接电脑、游戏机与电视盒子。USB-A ×1，支持 U 盘播放与供电。USB-C ×1，支持视频输入与 65W 反向供电。3.5mm 音频输出 ×1，可连接耳机或外置音箱。千兆网口 ×1，网络不稳定时建议使用有线连接。六、注意事项请勿直视投影镜头，避免强光伤害眼睛。散热孔周围预留 10 厘米以上空间，不要放在沙发、床面等柔软表面。', 482),
  (3, 1, 2, '音频输出 ×1，可连接耳机或外置音箱。千兆网口 ×1，网络不稳定时建议使用有线连接。六、注意事项请勿直视投影镜头，避免强光伤害眼睛。散热孔周围预留 10 厘米以上空间，不要放在沙发、床面等柔软表面。清洁镜头请使用超细纤维布，不要直接喷洒酒精或其他清洁剂。雷雨天气建议拔掉电源与网线，避免雷击损坏。未成年人使用请在家长陪同下进行，并开启儿童模式。七、清洁与保养每月使用气吹或软布清理进风口灰尘；每 6 个月可预约一次免费深度清灰（金卡会员每年一次）。长期不使用时请断开电源，放入防潮箱保存。八、常见设置蓝牙音箱模式：关机状态下长按电源键 3 秒进入，投影仪可作为蓝牙音箱使用，再次长按退出。画面缩放：支持 50%-100% 缩放，便于在小空间调整画面尺寸。开机自动对焦与自动梯形校正可在“设置-画面”中开关；儿童模式可限制内容分级与使用时长。', 370),
  (4, 2, 0, '【第 1 页】售后服务与保修政策星澜科技客户服务中心适用产品：星澜 X1 智能投影仪更新日期：2026 年 11 月【第 2 页】一、保修期限整机保修：12 个月光源模组保修：24 个月主要部件保修：24 个月保修期自签收之日起计算，以订单号或发票作为保修凭证星澜科技 · 售后服务【第 3 页】二、保修范围非人为因素导致的性能故障，保修期内免费维修保修期内维修免收工时费与配件费更换的配件享受剩余保修期或 90 天质保，以较长者为准星澜科技 · 售后服务【第 4 页】三、不在保修范围进水、摔落、挤压导致的损坏私自拆机或非授权维修造成的故障使用非原装电源适配器造成的损坏正常磨损、外观划痕以及不可抗力造成的损坏星澜科技 · 售后服务【第 5 页】四、退换货政策签收后 7 天内可申请无理由退货，商品需完好、配件齐全签收后 15 天内出现非人为性能故障，可申请换货定制商品与已激活的延保服务不支持无理由退货星澜科技 · 售后服务【第 6 页】', 421),
  (5, 2, 1, '页】四、退换货政策签收后 7 天内可申请无理由退货，商品需完好、配件齐全签收后 15 天内出现非人为性能故障，可申请换货定制商品与已激活的延保服务不支持无理由退货星澜科技 · 售后服务【第 6 页】五、维修流程在线提交售后申请，客服 24 小时内审核顺丰上门取件或自行寄回售后服务中心检测时效 1-3 个工作日维修或换新后免费寄回，进度可在订单详情查看星澜科技 · 售后服务【第 7 页】六、售后联系方式客服热线：400-888-0000（每日 9:00-21:00）服务邮箱：service@xinglan.example在线客服：星澜官网与星澜 App寄修地址：江苏省苏州市工业园区星澜路 88 号 售后服务中心（收）星澜科技 · 售后服务【第 8 页】七、温馨提示寄修前请备份并删除个人数据建议保留原包装至少 30 天，便于退换货延保服务需在购机后 30 天内购买保修政策最终解释权归星澜科技所有星澜科技 · 售后服务', 412),
  (6, 3, 0, '星澜科技物流配送说明一、发货时效1. 现货商品：付款成功后 48 小时内发出，节假日顺延。2. 预售商品：以商品详情页标注的发货时间为准。3. 定制商品：下单后 5-7 个工作日发出。二、配送方式默认使用顺丰速运或京东物流，全国大部分地区 2-3 天送达，新疆、西藏、内蒙古等偏远地区 4-6 天送达。三、运费规则单笔订单满 199 元包邮，未满 199 元收取 12 元运费；偏远地区加收 10 元。四、物流查询发货后可在“我的订单-订单详情”查看物流单号，也可在顺丰或京东物流官网查询实时轨迹。五、地址修改发货前可联系在线客服修改收货地址；已发货订单需联系快递员改派，可能产生额外费用。六、签收提醒请当面验货，如外包装破损请拍照并拒收，同时在 24 小时内联系客服处理。', 337),
  (7, 4, 0, '星澜科技支付与发票说明一、支付方式1. 在线支付：微信支付、支付宝、银联云闪付。2. 分期付款：花呗支持 3 期、6 期、12 期，部分商品享免息。3. 企业采购：支持对公转账，请联系客服获取收款账户与合同模板。二、支付安全所有支付均通过官方收银台完成，请勿向任何个人账户转账；如遇可疑链接请立即联系客服。三、发票类型1. 电子普通发票：默认开具，发送至预留邮箱。2. 增值税专用发票：需提供公司名称、税号、开户行及账号、注册地址与电话。四、开票时间确认收货后 3 个工作日内开具；发票金额为实付金额，不含优惠券与积分抵扣部分。五、发票修改发票抬头或税号填写错误，可在开票后 30 天内申请重开，跨月发票需先红冲再重开。', 310),
  (8, 5, 0, '星澜会员积分规则一、积分获取1. 消费积分：每实付 1 元累计 1 积分，退款订单将扣回对应积分。2. 晒单奖励：完成评价并上传图片，奖励 20 积分。3. 活动奖励：参与会员日、签到等活动可获得额外积分。二、积分使用100 积分可抵扣 1 元，单笔订单最多抵扣订单金额的 10%；积分也可在积分商城兑换优惠券、延保服务与周边礼品。三、积分有效期积分自获得之日起 24 个月内有效，过期自动清零，请在会员中心查看即将过期积分。四、会员等级普通会员：注册即享；银卡会员：近 12 个月消费满 2000 元；金卡会员：近 12 个月消费满 5000 元。五、等级权益银卡会员享优先客服与生日双倍积分；金卡会员额外享每年一次免费深度清灰、延保 9 折与专属客服通道。', 330),
  (9, 6, 0, '星澜 X1 安装与开箱检查指南一、开箱检查步骤1. 检查外包装封条是否完好，如有破损请拍照并拒收。2. 核对包装清单：主机、遥控器、电源适配器、HDMI 线、快速入门指南、保修卡。3. 检查主机外观是否有磕碰、划痕，镜头是否有裂纹。4. 记录主机底部序列号（SN），售后报修时需要提供。二、异常处理如发现配件缺失或外观破损，请在签收后 24 小时内联系在线客服，并提供开箱照片、外包装照片与订单号。三、摆放建议投影仪镜头距幕布 1.5-3 米可获得 60-100 英寸画面；主机应放置在平稳、通风的桌面，镜头与幕布尽量保持垂直。四、首次开机接通电源后指示灯变为白色，长按电源键 2 秒开机；按屏幕提示完成自动对焦、梯形校正、Wi-Fi 连接与账号登录。五、幕布与光线建议搭配抗光幕布使用；白天使用可拉上窗帘，或开启高亮模式获得更好的画面效果。', 371),
  (10, 7, 0, '星澜科技退换货流程一、7 天无理由退货1. 适用条件：签收后 7 天内，商品完好、配件齐全、不影响二次销售。2. 申请路径：我的订单 → 订单详情 → 申请售后 → 选择“退货退款”→ 填写原因并提交。3. 审核时效：客服在 24 小时内完成审核。4. 寄回要求：使用原包装寄回，附带全部配件与赠品。二、15 天质量问题换货签收后 15 天内出现非人为性能故障，可申请换货；需提供故障视频或照片，客服检测确认后安排换新。三、退款时效退货商品签收并检测通过后 1-3 个工作日内退款，原路退回至支付账户；积分、优惠券按规则返还。四、运费承担质量问题由星澜承担来回运费；无理由退货由用户承担寄回运费，若购买运费险可按保险规则赔付。五、寄回地址江苏省苏州市工业园区星澜路 88 号 售后服务中心（收），电话 400-888-0000。请勿使用到付件。', 372),
  (11, 8, 0, '星澜 X1 常见故障排查一、无法开机1. 确认电源适配器与插座连接牢固，插座有电。2. 长按电源键 10 秒尝试强制重启。3. 观察指示灯：不亮可能是电源故障；红灯闪烁可能是过热保护。4. 以上无效请联系售后检测，勿自行拆机。二、画面模糊1. 按遥控器对焦键执行自动对焦。2. 长按对焦键进入手动对焦，用方向键微调。3. 检查镜头是否有灰尘，用超细纤维布轻轻擦拭。4. 确认投影距离在 1.5-3 米范围内。三、没有声音1. 检查是否静音，按遥控器音量键调高音量。2. 检查音频输出设置是否为内置扬声器。3. 蓝牙音箱模式下声音会从外接音箱输出，请退出该模式。四、无法连接 Wi-Fi1. 确认路由器工作在 2.4GHz 或 5GHz 频段，且密码正确。2. 尝试重启路由器与投影仪。3. 企业网络或校园网需要网页认证时，请使用手机热点测试。4. 仍无法连接可在设置中恢复网络默认设置。五、过热自动关机1. 确保散热孔周围 10cm 内无遮挡。2. 清理进风口灰尘，避免放在沙发、床面等柔软表面。3. 高温环境建议使用节能亮度模式。六、遥控器失灵1. 更换两节 AAA 电池。', 488),
  (12, 8, 1, '默认设置。五、过热自动关机1. 确保散热孔周围 10cm 内无遮挡。2. 清理进风口灰尘，避免放在沙发、床面等柔软表面。3. 高温环境建议使用节能亮度模式。六、遥控器失灵1. 更换两节 AAA 电池。2. 长按“主页+返回”键 3 秒重新配对。3. 用手机摄像头检查遥控器信号是否正常。', 143);

```

### 三、问答记录测试数据

```sql
INSERT INTO hyh_kb_qa_log
  (hyh_id, hyh_question, hyh_answer, hyh_refs, hyh_model, hyh_cost_ms, hyh_create_time)
VALUES
  (1, '产品保修期是多久？', '整机保修 12 个月，主要部件保修 24 个月，保修期自签收之日起计算。', '[{"hyh_file_name":"售后服务与保修政策.pptx","hyh_chunk_index":1}]', 'Qwen/Qwen2.5-7B-Instruct', 1260, '2026-11-24 01:12:00'),
  (2, '怎么申请退货？', '签收后 7 天内可申请无理由退货，在订单详情页点击“申请售后”，选择退货并填写原因，审核通过后按提示寄回。', '[{"hyh_file_name":"退换货流程.txt","hyh_chunk_index":0}]', 'Qwen/Qwen2.5-7B-Instruct', 1180, '2026-11-24 02:05:00'),
  (3, '支持哪些支付方式？', '支持微信支付、支付宝、银联卡以及花呗分期，企业采购可申请对公转账。', '[{"hyh_file_name":"支付与发票说明.txt","hyh_chunk_index":0}]', 'Qwen/Qwen2.5-7B-Instruct', 960, '2026-11-24 03:20:00'),
  (4, '订单一般多久发货？', '现货商品在付款后 48 小时内发货，预售商品以商品页标注的发货时间为准，发货后可在订单详情查看物流单号。', '[{"hyh_file_name":"物流配送说明.txt","hyh_chunk_index":0}]', 'Qwen/Qwen2.5-7B-Instruct', 1040, '2026-11-24 06:02:00'),
  (5, '发票怎么开？', '下单时可在结算页填写开票信息，支持电子普通发票与增值税专用发票，发票将在确认收货后 3 个工作日内开具。', '[{"hyh_file_name":"支付与发票说明.txt","hyh_chunk_index":1}]', 'Qwen/Qwen2.5-7B-Instruct', 1105, '2026-11-24 07:30:00'),
  (6, '会员积分怎么获得？', '每消费 1 元累计 1 积分，评价晒单额外奖励 20 积分，积分可在会员中心兑换优惠券与延保服务。', '[{"hyh_file_name":"会员积分规则.txt","hyh_chunk_index":0}]', 'Qwen/Qwen2.5-7B-Instruct', 980, '2026-11-24 08:14:00'),
  (7, '设备开箱后需要检查什么？', '请检查外包装是否完好、配件是否齐全，并核对主机序列号；如发现破损请在 24 小时内联系客服并提供开箱照片。', '[{"hyh_file_name":"安装与开箱检查.txt","hyh_chunk_index":0}]', 'Qwen/Qwen2.5-7B-Instruct', 1220, '2026-11-25 01:08:00'),
  (8, '设备无法开机怎么办？', '先确认电源适配器与插座连接正常，长按电源键 10 秒尝试重启；若仍无法开机，请记录指示灯状态并联系售后检测。', '[{"hyh_file_name":"常见故障排查.txt","hyh_chunk_index":0}]', 'Qwen/Qwen2.5-7B-Instruct', 1310, '2026-11-25 01:40:00'),
  (9, '产品保修期是多久？保修范围包括哪些？', '产品保修期为12个月，光源模组保修期为24个月，主要部件保修期也为24个月。保修期自签收之日起计算，以订单号或发票作为保修凭证。\n\n保修范围包括非人为因素导致的性能故障，保修期内免费维修，且免收工时费与配件费。更换的配件享受剩余保修期或90天质保，以较长者为准。\n\n（依据：资料1）', '[{"hyh_file_name":"售后服务与保修政策.pptx","hyh_chunk_index":0,"hyh_score":22.75},{"hyh_file_name":"产品使用手册.docx","hyh_chunk_index":0,"hyh_score":7.76}]', 'Qwen/Qwen2.5-7B-Instruct', 2259, '2026-11-25 06:05:11'),
  (10, '产品保修期是多久？保修范围包括哪些？', '产品保修期为12个月，光源模组保修期为24个月，主要部件保修期也为24个月。保修期自签收之日起计算，以订单号或发票作为保修凭证。\n\n保修范围包括非人为因素导致的性能故障，在保修期内免费维修，且免收工时费与配件费。更换的配件享受剩余保修期或90天质保，以较长者为准。\n\n（依据：资料1）', '[{"hyh_file_name":"售后服务与保修政策.pptx","hyh_chunk_index":0,"hyh_score":22.75},{"hyh_file_name":"产品使用手册.docx","hyh_chunk_index":0,"hyh_score":7.76}]', 'Qwen/Qwen2.5-7B-Instruct', 2245, '2026-11-25 06:07:35');
```
