/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库数据访问层（文件、分段、问答日志与本地 BM25 检索）
 */
const hyh_pool = require('../config/hyh_db');

// 中文停用字（仅用于降低噪声）
const hyh_stopChars = new Set('的了是在和有我你他她它吗呢啊吧把就都也还与及或之其这那请问一下可以需要哪些多少多久是否怎么如何什么'.split(''));

// 轻量分词：英文/数字按词，中文按单字 + 相邻二字
function hyh_tokenize(hyh_text) {
  const hyh_lower = String(hyh_text || '').toLowerCase();
  const hyh_tokens = new Set();

  (hyh_lower.match(/[a-z0-9]+/g) || []).forEach(function (hyh_word) {
    if (hyh_word.length >= 2 || /^\d+$/.test(hyh_word)) {
      hyh_tokens.add(hyh_word);
    }
  });

  const hyh_segments = hyh_lower.match(/[\u4e00-\u9fa5]+/g) || [];
  hyh_segments.forEach(function (hyh_seg) {
    for (let hyh_i = 0; hyh_i < hyh_seg.length; hyh_i += 1) {
      const hyh_char = hyh_seg[hyh_i];
      if (!hyh_stopChars.has(hyh_char)) {
        hyh_tokens.add(hyh_char);
      }
      if (hyh_i < hyh_seg.length - 1) {
        const hyh_bigram = hyh_seg.slice(hyh_i, hyh_i + 2);
        if (!hyh_stopChars.has(hyh_bigram[0]) || !hyh_stopChars.has(hyh_bigram[1])) {
          hyh_tokens.add(hyh_bigram);
        }
      }
    }
  });

  return Array.from(hyh_tokens);
}

// 与查询分词保持一致，统计分段内各词出现次数
function hyh_countTokens(hyh_text) {
  const hyh_lower = String(hyh_text || '').toLowerCase();
  const hyh_counts = new Map();
  let hyh_length = 0;

  function hyh_add(hyh_token) {
    hyh_counts.set(hyh_token, (hyh_counts.get(hyh_token) || 0) + 1);
    hyh_length += 1;
  }

  (hyh_lower.match(/[a-z0-9]+/g) || []).forEach(function (hyh_word) {
    if (hyh_word.length >= 2 || /^\d+$/.test(hyh_word)) {
      hyh_add(hyh_word);
    }
  });

  (hyh_lower.match(/[\u4e00-\u9fa5]+/g) || []).forEach(function (hyh_seg) {
    for (let hyh_i = 0; hyh_i < hyh_seg.length; hyh_i += 1) {
      const hyh_char = hyh_seg[hyh_i];
      if (!hyh_stopChars.has(hyh_char)) {
        hyh_add(hyh_char);
      }
      if (hyh_i < hyh_seg.length - 1) {
        const hyh_bigram = hyh_seg.slice(hyh_i, hyh_i + 2);
        if (!hyh_stopChars.has(hyh_bigram[0]) || !hyh_stopChars.has(hyh_bigram[1])) {
          hyh_add(hyh_bigram);
        }
      }
    }
  });

  return { hyh_counts: hyh_counts, hyh_length: hyh_length };
}

// 获取文件列表（含统计）
exports.hyh_listFiles = async () => {
  const [hyh_rows] = await hyh_pool.query(
    'SELECT hyh_id, hyh_name, hyh_ext, hyh_size, hyh_chunk_count, hyh_char_count, ' +
      "DATE_FORMAT(hyh_upload_time, '%Y-%m-%d %H:%i') AS hyh_upload_time " +
      'FROM hyh_kb_file ORDER BY hyh_id DESC'
  );
  return hyh_rows;
};

// 知识库概要统计
exports.hyh_getStats = async () => {
  const [hyh_rows] = await hyh_pool.query(
    'SELECT COUNT(*) AS hyh_file_count, COALESCE(SUM(hyh_chunk_count), 0) AS hyh_chunk_count, ' +
      'COALESCE(SUM(hyh_char_count), 0) AS hyh_char_count FROM hyh_kb_file'
  );
  const hyh_stats = hyh_rows[0] || { hyh_file_count: 0, hyh_chunk_count: 0, hyh_char_count: 0 };
  return {
    hyh_file_count: Number(hyh_stats.hyh_file_count) || 0,
    hyh_chunk_count: Number(hyh_stats.hyh_chunk_count) || 0,
    hyh_char_count: Number(hyh_stats.hyh_char_count) || 0
  };
};

// 最近问答记录
exports.hyh_recentQuestions = async (hyh_limit) => {
  const [hyh_rows] = await hyh_pool.query(
    'SELECT hyh_question, hyh_answer, DATE_FORMAT(hyh_create_time, \'%Y-%m-%d %H:%i\') AS hyh_create_time ' +
      'FROM hyh_kb_qa_log ORDER BY hyh_id DESC LIMIT ?',
    [hyh_limit || 5]
  );
  return hyh_rows;
};

// 获取单个文件
exports.hyh_getFile = async (hyh_id) => {
  const [hyh_rows] = await hyh_pool.query('SELECT * FROM hyh_kb_file WHERE hyh_id = ? LIMIT 1', [hyh_id]);
  return hyh_rows[0] || null;
};

// 获取文件分段
exports.hyh_getChunks = async (hyh_fileId) => {
  const [hyh_rows] = await hyh_pool.query(
    'SELECT hyh_id, hyh_index, hyh_content, hyh_chars FROM hyh_kb_chunk WHERE hyh_file_id = ? ORDER BY hyh_index ASC',
    [hyh_fileId]
  );
  return hyh_rows;
};

// 新建文件及分段（事务）
exports.hyh_createFile = async (hyh_meta, hyh_chunks) => {
  const hyh_connection = await hyh_pool.getConnection();
  try {
    await hyh_connection.beginTransaction();

    const [hyh_fileResult] = await hyh_connection.query(
      'INSERT INTO hyh_kb_file (hyh_name, hyh_ext, hyh_size, hyh_store_name, hyh_chunk_count, hyh_char_count) ' +
        'VALUES (?, ?, ?, ?, ?, ?)',
      [
        hyh_meta.hyh_name,
        hyh_meta.hyh_ext,
        hyh_meta.hyh_size,
        hyh_meta.hyh_store_name,
        hyh_chunks.length,
        hyh_meta.hyh_char_count
      ]
    );

    const hyh_fileId = hyh_fileResult.insertId;
    const hyh_rows = hyh_chunks.map(function (hyh_content, hyh_index) {
      return [hyh_fileId, hyh_index, hyh_content, hyh_content.length];
    });

    await hyh_connection.query(
      'INSERT INTO hyh_kb_chunk (hyh_file_id, hyh_index, hyh_content, hyh_chars) VALUES ?',
      [hyh_rows]
    );

    await hyh_connection.commit();
    return hyh_fileId;
  } catch (hyh_error) {
    await hyh_connection.rollback();
    throw hyh_error;
  } finally {
    hyh_connection.release();
  }
};

// 删除文件及其分段
exports.hyh_deleteFile = async (hyh_id) => {
  const hyh_file = await exports.hyh_getFile(hyh_id);
  if (!hyh_file) {
    return null;
  }
  await hyh_pool.query('DELETE FROM hyh_kb_chunk WHERE hyh_file_id = ?', [hyh_id]);
  await hyh_pool.query('DELETE FROM hyh_kb_file WHERE hyh_id = ?', [hyh_id]);
  return hyh_file;
};

/**
 * 本地检索：中文单字/二字 + BM25 打分
 * @param {string} hyh_question 用户问题
 * @param {number} hyh_topK 返回分段数
 */
exports.hyh_searchChunks = async (hyh_question, hyh_topK) => {
  const hyh_limit = hyh_topK || 4;
  const hyh_queryTokens = hyh_tokenize(hyh_question);
  if (hyh_queryTokens.length === 0) {
    return [];
  }

  const [hyh_rows] = await hyh_pool.query(
    'SELECT c.hyh_id, c.hyh_file_id, c.hyh_index, c.hyh_content, c.hyh_chars, f.hyh_name ' +
      'FROM hyh_kb_chunk c INNER JOIN hyh_kb_file f ON f.hyh_id = c.hyh_file_id'
  );
  if (hyh_rows.length === 0) {
    return [];
  }

  // 统计词频、文档频率
  const hyh_docs = [];
  const hyh_df = new Map();
  let hyh_totalLength = 0;

  hyh_rows.forEach(function (hyh_row) {
    const hyh_stat = hyh_countTokens(hyh_row.hyh_content);
    hyh_totalLength += hyh_stat.hyh_length;
    hyh_docs.push({
      hyh_row: hyh_row,
      hyh_counts: hyh_stat.hyh_counts,
      hyh_length: hyh_stat.hyh_length
    });
    hyh_stat.hyh_counts.forEach(function (hyh_value, hyh_key) {
      hyh_df.set(hyh_key, (hyh_df.get(hyh_key) || 0) + 1);
    });
  });

  const hyh_total = hyh_docs.length;
  const hyh_avgLength = hyh_totalLength / hyh_total || 1;
  const hyh_k1 = 1.5;
  const hyh_b = 0.75;
  const hyh_questionClean = String(hyh_question || '')
    .replace(/[\s，。！？；：、,.!?;:'"“”‘’（）()【】\[\]]/g, '')
    .toLowerCase();

  const hyh_scored = hyh_docs
    .map(function (hyh_doc) {
      let hyh_score = 0;

      hyh_queryTokens.forEach(function (hyh_token) {
        const hyh_tf = hyh_doc.hyh_counts.get(hyh_token) || 0;
        if (!hyh_tf) {
          return;
        }
        const hyh_docFreq = hyh_df.get(hyh_token) || 0;
        const hyh_idf = Math.log(1 + (hyh_total - hyh_docFreq + 0.5) / (hyh_docFreq + 0.5));
        hyh_score +=
          hyh_idf *
          ((hyh_tf * (hyh_k1 + 1)) /
            (hyh_tf + hyh_k1 * (1 - hyh_b + (hyh_b * hyh_doc.hyh_length) / hyh_avgLength)));
      });

      // 问题原句出现在分段中时加权
      if (hyh_questionClean.length >= 2 && hyh_doc.hyh_row.hyh_content.includes(hyh_questionClean)) {
        hyh_score += 6;
      }

      return {
        hyh_file_id: hyh_doc.hyh_row.hyh_file_id,
        hyh_file_name: hyh_doc.hyh_row.hyh_name,
        hyh_chunk_index: hyh_doc.hyh_row.hyh_index,
        hyh_content: hyh_doc.hyh_row.hyh_content,
        hyh_score: Math.round(hyh_score * 100) / 100
      };
    })
    .filter(function (hyh_item) {
      return hyh_item.hyh_score > 0;
    })
    .sort(function (hyh_a, hyh_bItem) {
      return hyh_bItem.hyh_score - hyh_a.hyh_score;
    });

  if (hyh_scored.length === 0) {
    return [];
  }

  const hyh_topScore = hyh_scored[0].hyh_score;
  return hyh_scored
    .filter(function (hyh_item) {
      return hyh_item.hyh_score >= Math.max(0.6, hyh_topScore * 0.25);
    })
    .slice(0, hyh_limit);
};

// 写入问答记录
exports.hyh_saveQaLog = async (hyh_log) => {
  try {
    await hyh_pool.query(
      'INSERT INTO hyh_kb_qa_log (hyh_question, hyh_answer, hyh_refs, hyh_model, hyh_cost_ms) VALUES (?, ?, ?, ?, ?)',
      [
        String(hyh_log.hyh_question || '').slice(0, 500),
        hyh_log.hyh_answer || '',
        String(hyh_log.hyh_refs || '').slice(0, 1500),
        hyh_log.hyh_model || '',
        hyh_log.hyh_cost_ms || 0
      ]
    );
  } catch (hyh_error) {
    console.error('[hyh] 写入知识库问答记录失败：', hyh_error.message);
  }
};
