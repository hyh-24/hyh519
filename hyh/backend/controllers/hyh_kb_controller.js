/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库控制器（文件上传解析、知识库管理、基于知识库的 RAG 问答）
 */
const path = require('path');

const hyh_kb_model = require('../models/hyh_kb_model');
const hyh_service_model = require('../models/hyh_service_model');
const hyh_kb_parser = require('../utils/hyh_kb_parser');
const hyh_kb_store = require('../utils/hyh_kb_store');

// 支持的文件类型
const hyh_allowedExt = ['doc', 'docx', 'ppt', 'pptx', 'pdf', 'txt', 'md'];
const hyh_maxSize = 20 * 1024 * 1024;

// 知识库问答人设与约束
const hyh_rag_prompt =
  '你是「黄煜涵课程项目」的知识库问答助手。请严格依据用户提供的知识库资料回答问题：\n' +
  '1. 只使用资料中的信息作答，不要编造资料之外的内容；\n' +
  '2. 如果资料中没有答案，请明确说明“知识库中未找到相关内容”，并建议用户换个问法或联系人工客服；\n' +
  '3. 使用简洁、条理清晰的中文回答，必要时分点说明；\n' +
  '4. 回答末尾用“（依据：资料X）”标注实际引用的资料编号。';

// 修正 multipart 文件名中文乱码（兼容浏览器 UTF-8 与部分命令行 GBK）
function hyh_fixFileName(hyh_name) {
  const hyh_original = String(hyh_name || '');
  // 纯 ASCII 或已经是正常中文时无需转换
  if (!/[\u0080-\u00ff]/.test(hyh_original)) {
    return hyh_original;
  }
  const hyh_raw = Buffer.from(hyh_original, 'latin1');

  const hyh_utf8 = hyh_raw.toString('utf8');
  if (!hyh_utf8.includes('\ufffd')) {
    return hyh_utf8;
  }

  try {
    const hyh_gbk = new TextDecoder('gbk').decode(hyh_raw);
    if (!hyh_gbk.includes('\ufffd')) {
      return hyh_gbk;
    }
  } catch (hyh_error) {
    // 忽略，返回原始文件名
  }

  return hyh_original;
}

// GET /api/kb 知识库概况 + 文件列表
exports.hyh_getOverview = async (hyh_req, hyh_res) => {
  try {
    const hyh_files = await hyh_kb_model.hyh_listFiles();
    const hyh_stats = await hyh_kb_model.hyh_getStats();
    const hyh_recent = await hyh_kb_model.hyh_recentQuestions(5);

    hyh_res.json({
      code: 0,
      msg: '获取知识库信息成功',
      data: {
        hyh_api: '/api/kb',
        hyh_model: hyh_service_model.hyh_getServiceModel(),
        hyh_file_count: hyh_stats.hyh_file_count,
        hyh_chunk_count: hyh_stats.hyh_chunk_count,
        hyh_char_count: hyh_stats.hyh_char_count,
        hyh_max_size_mb: hyh_maxSize / 1024 / 1024,
        hyh_allowed_ext: hyh_allowedExt,
        hyh_files: hyh_files,
        hyh_recent_questions: hyh_recent
      }
    });
  } catch (hyh_error) {
    console.error('[hyh] 获取知识库信息失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: '获取知识库信息失败：' + hyh_error.message,
      data: null
    });
  }
};

// POST /api/kb/upload 上传并解析知识库文件
exports.hyh_upload = async (hyh_req, hyh_res) => {
  let hyh_storeName = null;
  try {
    if (!hyh_req.file) {
      return hyh_res.json({ code: 1, msg: '请选择要上传的文件', data: null });
    }

    const hyh_originalName = hyh_fixFileName(hyh_req.file.originalname);
    let hyh_ext = path.extname(hyh_originalName).toLowerCase().replace('.', '');
    if (hyh_ext === 'markdown') {
      hyh_ext = 'md';
    }

    if (hyh_allowedExt.indexOf(hyh_ext) === -1) {
      return hyh_res.json({
        code: 1,
        msg: '不支持的文件类型，仅支持：' + hyh_allowedExt.join(' / '),
        data: null
      });
    }

    // 解析文件正文
    const hyh_text = await hyh_kb_parser.hyh_parseFile(hyh_req.file.buffer, hyh_ext);
    const hyh_chunks = hyh_kb_parser.hyh_chunkText(hyh_text, 500, 100);

    if (hyh_chunks.length === 0) {
      return hyh_res.json({ code: 1, msg: '文件内容过短，无法构建知识库分段', data: null });
    }

    // 落盘 + 入库
    hyh_storeName = hyh_kb_store.hyh_saveFile(hyh_req.file.buffer, hyh_ext);
    const hyh_fileId = await hyh_kb_model.hyh_createFile(
      {
        hyh_name: hyh_originalName,
        hyh_ext: hyh_ext,
        hyh_size: hyh_req.file.size,
        hyh_store_name: hyh_storeName,
        hyh_char_count: hyh_text.length
      },
      hyh_chunks
    );

    console.log(
      '[hyh] 知识库文件已入库：' +
        hyh_originalName +
        '（' +
        hyh_ext +
        '，' +
        hyh_text.length +
        ' 字，' +
        hyh_chunks.length +
        ' 段）'
    );

    hyh_res.json({
      code: 0,
      msg: '知识库文件上传并解析成功',
      data: {
        hyh_id: hyh_fileId,
        hyh_name: hyh_originalName,
        hyh_ext: hyh_ext,
        hyh_size: hyh_req.file.size,
        hyh_char_count: hyh_text.length,
        hyh_chunk_count: hyh_chunks.length,
        hyh_preview: hyh_chunks.slice(0, 2)
      }
    });
  } catch (hyh_error) {
    if (hyh_storeName) {
      hyh_kb_store.hyh_removeFile(hyh_storeName);
    }
    console.error('[hyh] 知识库文件上传失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: '知识库文件上传失败：' + hyh_error.message,
      data: null
    });
  }
};

// GET /api/kb/:id/chunks 查看文件分段
exports.hyh_getChunks = async (hyh_req, hyh_res) => {
  try {
    const hyh_id = Number(hyh_req.params.id);
    if (!hyh_id) {
      return hyh_res.json({ code: 1, msg: '文件 ID 不合法', data: null });
    }

    const hyh_file = await hyh_kb_model.hyh_getFile(hyh_id);
    if (!hyh_file) {
      return hyh_res.json({ code: 1, msg: '知识库文件不存在', data: null });
    }

    const hyh_chunks = await hyh_kb_model.hyh_getChunks(hyh_id);
    hyh_res.json({
      code: 0,
      msg: '获取文件分段成功',
      data: {
        hyh_file: {
          hyh_id: hyh_file.hyh_id,
          hyh_name: hyh_file.hyh_name,
          hyh_ext: hyh_file.hyh_ext,
          hyh_chunk_count: hyh_file.hyh_chunk_count,
          hyh_char_count: hyh_file.hyh_char_count
        },
        hyh_total: hyh_chunks.length,
        hyh_list: hyh_chunks
      }
    });
  } catch (hyh_error) {
    console.error('[hyh] 获取知识库分段失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: '获取知识库分段失败：' + hyh_error.message,
      data: null
    });
  }
};

// DELETE /api/kb/:id 删除知识库文件
exports.hyh_remove = async (hyh_req, hyh_res) => {
  try {
    const hyh_id = Number(hyh_req.params.id);
    if (!hyh_id) {
      return hyh_res.json({ code: 1, msg: '文件 ID 不合法', data: null });
    }

    const hyh_file = await hyh_kb_model.hyh_deleteFile(hyh_id);
    if (!hyh_file) {
      return hyh_res.json({ code: 1, msg: '知识库文件不存在', data: null });
    }

    hyh_kb_store.hyh_removeFile(hyh_file.hyh_store_name);
    console.log('[hyh] 已删除知识库文件：' + hyh_file.hyh_name + '（ID ' + hyh_id + '）');

    hyh_res.json({
      code: 0,
      msg: '知识库文件已删除',
      data: { hyh_id: hyh_id }
    });
  } catch (hyh_error) {
    console.error('[hyh] 删除知识库文件失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: '删除知识库文件失败：' + hyh_error.message,
      data: null
    });
  }
};

// POST /api/kb/ask 基于知识库的问答（RAG）
exports.hyh_ask = async (hyh_req, hyh_res) => {
  const hyh_started = Date.now();
  try {
    const hyh_question = String((hyh_req.body && hyh_req.body.question) || '').trim().slice(0, 500);
    if (!hyh_question) {
      return hyh_res.json({ code: 1, msg: '问题不能为空', data: null });
    }

    // 1. 本地检索相关知识分段
    const hyh_refs = await hyh_kb_model.hyh_searchChunks(hyh_question, 4);

    if (hyh_refs.length === 0) {
      const hyh_stats = await hyh_kb_model.hyh_getStats();
      const hyh_answer =
        hyh_stats.hyh_file_count === 0
          ? '当前知识库还没有文件，请先在右侧上传 PDF、DOC/DOCX、PPT/PPTX 或 TXT 文件。'
          : '知识库中暂未检索到与该问题相关的内容，请尝试换个问法，或先上传相关资料。';

      await hyh_kb_model.hyh_saveQaLog({
        hyh_question: hyh_question,
        hyh_answer: hyh_answer,
        hyh_refs: '[]',
        hyh_model: '未调用大模型',
        hyh_cost_ms: Date.now() - hyh_started
      });

      console.log('[hyh][RAG] 未检索到相关资料，未调用大模型。问题：' + hyh_question);

      return hyh_res.json({
        code: 0,
        msg: '知识库中未找到相关内容',
        data: {
          hyh_answer: hyh_answer,
          hyh_refs: [],
          hyh_model: '未调用大模型',
          hyh_usage: null,
          hyh_cost_ms: Date.now() - hyh_started
        }
      });
    }

    // 2. 拼接资料上下文
    const hyh_context = hyh_refs
      .map(function (hyh_ref, hyh_index) {
        return (
          '[资料' +
          (hyh_index + 1) +
          '｜' +
          hyh_ref.hyh_file_name +
          '｜第' +
          (hyh_ref.hyh_chunk_index + 1) +
          '段]\n' +
          hyh_ref.hyh_content
        );
      })
      .join('\n\n');

    const hyh_messages = [
      { role: 'system', content: hyh_rag_prompt },
      {
        role: 'user',
        content:
          '【知识库资料】\n' +
          hyh_context +
          '\n\n【用户问题】\n' +
          hyh_question +
          '\n\n请依据上述资料回答，并在末尾标注引用的资料编号。'
      }
    ];

    console.log(
      '[hyh][RAG] 问题：' +
        hyh_question +
        '，命中 ' +
        hyh_refs.length +
        ' 个分段：' +
        hyh_refs
          .map(function (hyh_ref) {
            return hyh_ref.hyh_file_name + '#' + (hyh_ref.hyh_chunk_index + 1);
          })
          .join('、')
    );

    // 3. 控制台输出发送给大模型的数据
    console.log('\n[hyh][RAG] ===== 发送给大模型的数据 =====');
    console.log(JSON.stringify(hyh_messages, null, 2));

    // 4. 调用大模型（temperature 较低，减少发挥）
    const hyh_result = await hyh_service_model.hyh_serviceCompletion(hyh_messages, {
      hyh_temperature: 0.2,
      hyh_max_tokens: 900
    });

    // 5. 控制台输出接收自大模型的数据
    console.log('[hyh][RAG] ===== 接收自大模型的数据 =====');
    console.log(JSON.stringify(hyh_result, null, 2));

    const hyh_choice = hyh_result.choices && hyh_result.choices[0];
    const hyh_answer =
      (hyh_choice && hyh_choice.message && hyh_choice.message.content) || '（模型未返回内容）';
    const hyh_cost = Date.now() - hyh_started;
    const hyh_modelName = hyh_result.model || hyh_service_model.hyh_getServiceModel();

    // 6. 写入问答记录
    await hyh_kb_model.hyh_saveQaLog({
      hyh_question: hyh_question,
      hyh_answer: hyh_answer,
      hyh_refs: JSON.stringify(
        hyh_refs.map(function (hyh_ref) {
          return {
            hyh_file_name: hyh_ref.hyh_file_name,
            hyh_chunk_index: hyh_ref.hyh_chunk_index,
            hyh_score: hyh_ref.hyh_score
          };
        })
      ),
      hyh_model: hyh_modelName,
      hyh_cost_ms: hyh_cost
    });

    hyh_res.json({
      code: 0,
      msg: '知识库问答成功',
      data: {
        hyh_answer: hyh_answer,
        hyh_refs: hyh_refs.map(function (hyh_ref) {
          return {
            hyh_file_id: hyh_ref.hyh_file_id,
            hyh_file_name: hyh_ref.hyh_file_name,
            hyh_chunk_index: hyh_ref.hyh_chunk_index,
            hyh_score: hyh_ref.hyh_score,
            hyh_content: hyh_ref.hyh_content
          };
        }),
        hyh_model: hyh_modelName,
        hyh_usage: hyh_result.usage || null,
        hyh_cost_ms: hyh_cost
      }
    });
  } catch (hyh_error) {
    console.error('[hyh] 知识库问答失败：', hyh_error);
    hyh_res.json({
      code: 1,
      msg: '知识库问答失败：' + hyh_error.message,
      data: null
    });
  }
};
