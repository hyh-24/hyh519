# hyh_interface.md

> 每次创建或修改接口后在此追加：接口路径 | HTTP 方法 | 请求参数 | 响应格式 | 修改时间。

## GET /api/health

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "hyh_service": "hyh-backend",
    "hyh_version": "1.0.0",
    "hyh_port": 8519,
    "hyh_time": "2026-11-20T06:00:00.000Z"
  }
}
```

- 修改时间：2026-11-20

## GET /api/db/defaults

- 接口路径：`/api/db/defaults`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取默认配置成功",
  "data": {
    "hyh_user": "root",
    "hyh_password": "******",
    "hyh_host": "localhost"
  }
}
```

- 修改时间：2026-11-20

## POST /api/db/test

- 接口路径：`/api/db/test`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "user": "root",
  "password": "******"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "hyh_host": "localhost",
    "hyh_version": "9.0.1",
    "hyh_time": "2026-11-20T06:05:00.000Z"
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": null
}
```

- 修改时间：2026-11-20

## GET /api/news

- 接口路径：`/api/news`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取科技新闻列表成功",
  "data": {
    "hyh_total": 10,
    "hyh_api": "/api/news",
    "hyh_list": [
      {
        "hyh_id": 1,
        "hyh_title": "国产大模型推理成本再降 40%，多家云厂商同步下调 API 价格",
        "hyh_summary": "多家国产大模型厂商优化推理架构，单次调用成本较上季度下降约 40%……",
        "hyh_content": "近日，多家国产大模型厂商相继公布推理架构优化方案……",
        "hyh_source": "36氪",
        "hyh_publish_time": "2026-11-19 09:20",
        "hyh_cover_img": "/images/hyh_news_01.jpg"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "获取科技新闻列表失败：<错误信息>",
  "data": null
}
```

- 修改时间：2026-11-20

## GET /api/gallery

- 接口路径：`/api/gallery`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取图文列表成功",
  "data": {
    "hyh_total": 9,
    "hyh_api": "/api/gallery",
    "hyh_list": [
      {
        "hyh_id": 1,
        "hyh_title": "智能算力中心：液冷机柜成为标配",
        "hyh_desc": "新一代 AI 算力中心普遍采用液冷方案……",
        "hyh_img": "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=...&image_size=landscape_4_3",
        "hyh_publish_time": "2026-11-19 10:15"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "获取图文列表失败：<错误信息>",
  "data": null
}
```

- 修改时间：2026-11-20

## GET /api/chat

- 接口路径：`/api/chat`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取 AI 聊天服务信息成功",
  "data": {
    "hyh_api": "/api/chat",
    "hyh_provider": "siliconflow",
    "hyh_provider_name": "硅基流动 SiliconFlow",
    "hyh_model": "Qwen/Qwen2.5-7B-Instruct",
    "hyh_providers": [
      { "hyh_id": "siliconflow", "hyh_name": "硅基流动 SiliconFlow", "hyh_model": "Qwen/Qwen2.5-7B-Instruct" },
      { "hyh_id": "qiniu", "hyh_name": "七牛云 Qiniu", "hyh_model": "qiniu/conatus-free" }
    ]
  }
}
```

- 修改时间：2026-11-25

## POST /api/chat

- 接口路径：`/api/chat`
- HTTP 方法：`POST`
- 请求参数（JSON，messages 为对话上下文，最多保留最近 20 条，role 支持 system / user / assistant；`hyh_provider` 用于切换平台，可选值 `siliconflow` / `qiniu`，不传或非法时使用 `.env` 中的 `AI_PROVIDER`）：

```json
{
  "messages": [
    { "role": "system", "content": "你是「中华美食街」在线客服小食……" },
    { "role": "user", "content": "你们几点开始营业？" }
  ],
  "hyh_provider": "siliconflow",
  "model": "Qwen/Qwen2.5-7B-Instruct",
  "temperature": 0.3,
  "max_tokens": 1024
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "AI 回复成功",
  "data": {
    "hyh_reply": "欢迎光临中华美食街，我们每天的营业时间是 10:00-22:00……",
    "hyh_provider": "siliconflow",
    "hyh_provider_name": "硅基流动 SiliconFlow",
    "hyh_model": "Qwen/Qwen2.5-7B-Instruct",
    "hyh_usage": {
      "prompt_tokens": 30,
      "completion_tokens": 10,
      "total_tokens": 40
    }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "AI 回复失败：<错误信息>",
  "data": null
}
```

- 修改时间：2026-11-25

## GET /api/service

- 接口路径：`/api/service`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "获取在线客服服务信息成功",
  "data": {
    "hyh_provider": "硅基流动 SiliconFlow",
    "hyh_model": "Qwen/Qwen2.5-7B-Instruct",
    "hyh_api": "/api/service",
    "hyh_work_time": "9:00-21:00",
    "hyh_hotline": "400-000-0000（示例）"
  }
}
```

- 修改时间：2026-11-25

## POST /api/service

- 接口路径：`/api/service`
- HTTP 方法：`POST`
- 请求参数（JSON，messages 为咨询上下文，最多保留最近 20 条，role 支持 user / assistant，后端自动注入客服人设）：

```json
{
  "messages": [
    { "role": "user", "content": "订单什么时候发货？" }
  ]
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "客服回复成功",
  "data": {
    "hyh_reply": "您好，一般订单会在付款后 48 小时内发货……",
    "hyh_model": "Qwen/Qwen2.5-7B-Instruct",
    "hyh_usage": {
      "prompt_tokens": 80,
      "completion_tokens": 60,
      "total_tokens": 140
    }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "客服回复失败：当前咨询人数较多，模型请求已达上限，请稍后再试",
  "data": null
}
```

- 修改时间：2026-11-25

## GET /api/kb

- 接口路径：`/api/kb`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取知识库信息成功",
  "data": {
    "hyh_api": "/api/kb",
    "hyh_model": "Qwen/Qwen2.5-7B-Instruct",
    "hyh_file_count": 8,
    "hyh_chunk_count": 12,
    "hyh_char_count": 4364,
    "hyh_max_size_mb": 20,
    "hyh_allowed_ext": ["doc", "docx", "ppt", "pptx", "pdf", "txt", "md"],
    "hyh_files": [
      {
        "hyh_id": 1,
        "hyh_name": "产品使用手册.docx",
        "hyh_ext": "docx",
        "hyh_size": 11625,
        "hyh_chunk_count": 3,
        "hyh_char_count": 1233,
        "hyh_upload_time": "2026-11-25 14:04"
      }
    ],
    "hyh_recent_questions": [
      {
        "hyh_question": "产品保修期是多久？保修范围包括哪些？",
        "hyh_answer": "产品保修期为12个月，光源模组保修期为24个月……",
        "hyh_create_time": "2026-11-25 14:07"
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "获取知识库信息失败：<错误信息>",
  "data": null
}
```

- 修改时间：2026-11-25

## POST /api/kb/upload

- 接口路径：`/api/kb/upload`
- HTTP 方法：`POST`
- 请求参数：`multipart/form-data`，字段名 `file`，支持 `.doc` / `.docx` / `.ppt` / `.pptx` / `.pdf` / `.txt` / `.md`，单个文件不超过 20MB
- 请求示例：

```text
curl -X POST http://localhost:8519/api/kb/upload -F "file=@产品使用手册.docx"
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "知识库文件上传并解析成功",
  "data": {
    "hyh_id": 9,
    "hyh_name": "产品使用手册.docx",
    "hyh_ext": "docx",
    "hyh_size": 11625,
    "hyh_char_count": 1233,
    "hyh_chunk_count": 3,
    "hyh_preview": ["分段一的内容……", "分段二的内容……"]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "知识库文件上传失败：未能从文件中解析出有效文本，请检查文件内容",
  "data": null
}
```

- 修改时间：2026-11-25

## GET /api/kb/:id/chunks

- 接口路径：`/api/kb/:id/chunks`
- HTTP 方法：`GET`
- 请求参数：路径参数 `id` 为知识库文件 ID
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取文件分段成功",
  "data": {
    "hyh_file": {
      "hyh_id": 1,
      "hyh_name": "产品使用手册.docx",
      "hyh_ext": "docx",
      "hyh_chunk_count": 3,
      "hyh_char_count": 1233
    },
    "hyh_total": 3,
    "hyh_list": [
      {
        "hyh_id": 1,
        "hyh_index": 0,
        "hyh_content": "星澜 X1 智能投影仪 产品使用手册……",
        "hyh_chars": 500
      }
    ]
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "知识库文件不存在",
  "data": null
}
```

- 修改时间：2026-11-25

## DELETE /api/kb/:id

- 接口路径：`/api/kb/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id` 为知识库文件 ID
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "知识库文件已删除",
  "data": { "hyh_id": 1 }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "知识库文件不存在",
  "data": null
}
```

- 修改时间：2026-11-25

## POST /api/kb/ask

- 接口路径：`/api/kb/ask`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "question": "产品保修期是多久？保修范围包括哪些？"
}
```

- 处理流程：本地分词检索（中文单字 + 二字，BM25 打分）命中前 4 个分段 → 拼接资料上下文 → 调用硅基流动大模型 → 返回回答与引用分段；发送给大模型的数据与接收自大模型的数据会输出到后端控制台。
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "知识库问答成功",
  "data": {
    "hyh_answer": "产品保修期为12个月，光源模组保修期为24个月……（依据：资料1）",
    "hyh_refs": [
      {
        "hyh_file_id": 2,
        "hyh_file_name": "售后服务与保修政策.pptx",
        "hyh_chunk_index": 0,
        "hyh_score": 22.75,
        "hyh_content": "【第 1 页】售后服务与保修政策……"
      }
    ],
    "hyh_model": "Qwen/Qwen2.5-7B-Instruct",
    "hyh_usage": {
      "prompt_tokens": 872,
      "completion_tokens": 95,
      "total_tokens": 967
    },
    "hyh_cost_ms": 2259
  }
}
```

- 响应格式（知识库未命中）：

```json
{
  "code": 0,
  "msg": "知识库中未找到相关内容",
  "data": {
    "hyh_answer": "知识库中暂未检索到与该问题相关的内容，请尝试换个问法，或先上传相关资料。",
    "hyh_refs": [],
    "hyh_model": "未调用大模型",
    "hyh_usage": null,
    "hyh_cost_ms": 12
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "知识库问答失败：<错误信息>",
  "data": null
}
```

- 修改时间：2026-11-25

## GET /api/vision

- 接口路径：`/api/vision`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取图像识别服务信息成功",
  "data": {
    "hyh_provider": "硅基流动 SiliconFlow",
    "hyh_model": "Qwen/Qwen3-VL-8B-Instruct",
    "hyh_api": "/api/vision",
    "hyh_allowed_types": ["image/jpeg", "image/png", "image/webp", "image/gif"],
    "hyh_max_size_mb": 10
  }
}
```

- 修改时间：2026-11-25

## POST /api/vision/analyze

- 接口路径：`/api/vision/analyze`
- HTTP 方法：`POST`
- 请求参数：`multipart/form-data`
  - `image`：图片文件，支持 JPG / PNG / WEBP / GIF，单个文件不超过 10MB（必填）
  - `prompt`：识别指令，可选，最长 500 字，为空时使用默认详细描述指令
- 请求示例：

```text
curl -X POST http://localhost:8519/api/vision/analyze -F "image=@test.jpg" -F "prompt=请用中文描述这张图片"
```

- 处理流程：图片转 Base64 data URL → 以多模态消息（image_url + text）调用硅基流动视觉模型 → 返回中文描述；发送给大模型的数据（Base64 省略）与接收自大模型的数据会输出到后端控制台。
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "图片识别成功",
  "data": {
    "hyh_description": "这张图片描绘的是一片冰川湖泊，前景是散落着冰块的黑沙滩……",
    "hyh_model": "Qwen/Qwen3-VL-8B-Instruct",
    "hyh_usage": {
      "prompt_tokens": 492,
      "completion_tokens": 340,
      "total_tokens": 832
    },
    "hyh_cost_ms": 8511,
    "hyh_image": {
      "hyh_name": "test.jpg",
      "hyh_size": 82399,
      "hyh_type": "image/jpeg"
    }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "图像识别失败：<错误信息>",
  "data": null
}
```

- 修改时间：2026-11-25

## GET /api/asr

- 接口路径：`/api/asr`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取语音识别服务信息成功",
  "data": {
    "hyh_provider": "七牛云 Qwen-Audio-3.0-ASR-Flash",
    "hyh_model": "qwen-audio-3.0-asr-flash",
    "hyh_api": "/api/asr",
    "hyh_allowed_types": ["audio/mpeg", "audio/wav", "audio/mp4", "audio/aac", "audio/ogg", "audio/amr", "audio/flac"],
    "hyh_max_size_mb": 20
  }
}
```

- 修改时间：2026-11-25

## POST /api/asr/transcribe

- 接口路径：`/api/asr/transcribe`
- HTTP 方法：`POST`
- 请求参数：`multipart/form-data`，字段名 `audio`，支持 MP3 / WAV / M4A / AAC / OGG / AMR / FLAC，单个文件不超过 20MB
- 请求示例：

```text
curl -X POST http://localhost:8519/api/asr/transcribe -F "audio=@test.wav"
```

- 处理流程：音频以 multipart 转发至七牛 `/v1/audio/transcriptions`（模型 `qwen-audio-3.0-asr-flash`）→ 返回转写文字；发送给大模型的音频信息与接收自大模型的响应会输出到后端控制台。
- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "语音识别成功",
  "data": {
    "hyh_text": "今天天气很好，我们一起去公园散步吧。",
    "hyh_model": "qwen-audio-3.0-asr-flash",
    "hyh_usage": {
      "seconds": 5,
      "type": "duration"
    },
    "hyh_cost_ms": 1580,
    "hyh_audio": {
      "hyh_name": "测试语音.wav",
      "hyh_size": 214050,
      "hyh_type": "audio/wav"
    }
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "语音识别失败：<错误信息>",
  "data": null
}
```

- 修改时间：2026-11-25
