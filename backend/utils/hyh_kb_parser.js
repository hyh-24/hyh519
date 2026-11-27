/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 说明：知识库文件解析工具（txt/md/doc/docx/ppt/pptx/pdf）与文本分段
 */
// 统一换行、去除多余空白
function hyh_normalizeText(hyh_text) {
  return String(hyh_text || '')
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// 判断文本可读比例（用于过滤旧版二进制格式中的乱码）
function hyh_printableRatio(hyh_text) {
  if (!hyh_text) {
    return 0;
  }
  let hyh_bad = 0;
  for (let hyh_i = 0; hyh_i < hyh_text.length; hyh_i += 1) {
    const hyh_code = hyh_text.charCodeAt(hyh_i);
    if (hyh_code === 0xfffd || (hyh_code < 32 && hyh_code !== 9 && hyh_code !== 10 && hyh_code !== 13)) {
      hyh_bad += 1;
    }
  }
  return 1 - hyh_bad / hyh_text.length;
}

// 解码 XML 实体
function hyh_decodeXml(hyh_text) {
  return String(hyh_text || '')
    .replace(/&#x([0-9a-fA-F]+);/g, function (hyh_m, hyh_n) {
      return String.fromCodePoint(parseInt(hyh_n, 16));
    })
    .replace(/&#(\d+);/g, function (hyh_m, hyh_n) {
      return String.fromCodePoint(Number(hyh_n));
    })
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

// 解析 .docx（mammoth 提取纯文本）
async function hyh_extractDocx(hyh_buffer) {
  const hyh_mammoth = require('mammoth');
  const hyh_result = await hyh_mammoth.extractRawText({ buffer: hyh_buffer });
  return hyh_result.value || '';
}

// 解析旧版 .doc（word-extractor 读取二进制正文）
async function hyh_extractDoc(hyh_buffer) {
  const hyh_WordExtractor = require('word-extractor');
  const hyh_extractor = new hyh_WordExtractor();
  const hyh_doc = await hyh_extractor.extract(hyh_buffer);
  return hyh_doc.getBody() || '';
}

// 解析 .pdf（pdf-parse v2）
async function hyh_extractPdf(hyh_buffer) {
  const hyh_pdfParse = require('pdf-parse');
  const hyh_parser = new hyh_pdfParse.PDFParse({ data: new Uint8Array(hyh_buffer) });
  try {
    const hyh_result = await hyh_parser.getText();
    return (hyh_result && hyh_result.text) || '';
  } finally {
    if (typeof hyh_parser.destroy === 'function') {
      await hyh_parser.destroy().catch(function () {});
    }
  }
}

// 解析 .pptx（解压后读取每页 slide 的 <a:t> 文本）
function hyh_extractPptx(hyh_buffer) {
  const hyh_AdmZip = require('adm-zip');
  const hyh_zip = new hyh_AdmZip(hyh_buffer);
  const hyh_slides = hyh_zip
    .getEntries()
    .filter(function (hyh_entry) {
      return /^ppt\/slides\/slide\d+\.xml$/i.test(hyh_entry.entryName);
    })
    .sort(function (hyh_a, hyh_b) {
      const hyh_na = Number((hyh_a.entryName.match(/slide(\d+)/i) || [])[1] || 0);
      const hyh_nb = Number((hyh_b.entryName.match(/slide(\d+)/i) || [])[1] || 0);
      return hyh_na - hyh_nb;
    });

  const hyh_parts = hyh_slides.map(function (hyh_entry, hyh_slideIndex) {
    let hyh_xml = hyh_entry.getData().toString('utf8');
    hyh_xml = hyh_xml.replace(/<a:br\s*\/>/g, '\n').replace(/<\/a:p>/g, '\n');
    const hyh_texts = [];
    const hyh_reg = /<a:t(?:\s[^>]*)?>([\s\S]*?)<\/a:t>/g;
    let hyh_match = hyh_reg.exec(hyh_xml);
    while (hyh_match) {
      hyh_texts.push(hyh_decodeXml(hyh_match[1]));
      hyh_match = hyh_reg.exec(hyh_xml);
    }
    const hyh_body = hyh_texts.join('');
    return hyh_body ? '【第 ' + (hyh_slideIndex + 1) + ' 页】\n' + hyh_body : '';
  });

  return hyh_parts.filter(Boolean).join('\n\n');
}

// 解析旧版 .ppt（扫描 TextCharsAtom / TextBytesAtom 记录，尽力提取文本）
function hyh_extractPpt(hyh_buffer) {
  const hyh_texts = [];

  for (let hyh_i = 0; hyh_i + 8 <= hyh_buffer.length; hyh_i += 2) {
    const hyh_type = hyh_buffer.readUInt16LE(hyh_i + 2);
    // 4000 = TextCharsAtom（UTF-16LE），4008 = TextBytesAtom（ANSI/GBK）
    if (hyh_type !== 0x0fa0 && hyh_type !== 0x0fa8) {
      continue;
    }
    const hyh_len = hyh_buffer.readUInt32LE(hyh_i + 4);
    if (hyh_len < 4 || hyh_len > 200000 || hyh_i + 8 + hyh_len > hyh_buffer.length) {
      continue;
    }
    if (hyh_type === 0x0fa0 && hyh_len % 2 !== 0) {
      continue;
    }

    const hyh_payload = hyh_buffer.slice(hyh_i + 8, hyh_i + 8 + hyh_len);
    let hyh_text = '';
    if (hyh_type === 0x0fa0) {
      hyh_text = hyh_payload.toString('utf16le');
    } else {
      try {
        hyh_text = new TextDecoder('gbk').decode(hyh_payload);
      } catch (hyh_error) {
        hyh_text = hyh_payload.toString('latin1');
      }
    }

    hyh_text = hyh_text.replace(/\u0000+$/g, '').trim();
    if (hyh_text.length >= 2 && hyh_printableRatio(hyh_text) >= 0.85 && /[\u4e00-\u9fa5A-Za-z0-9]/.test(hyh_text)) {
      hyh_texts.push(hyh_text);
    }
    hyh_i += 8 + hyh_len - 2;
  }

  const hyh_result = Array.from(new Set(hyh_texts)).join('\n');
  if (hyh_result.replace(/\s/g, '').length < 20) {
    throw new Error('未能从旧版 .ppt 文件中提取到文本，请用 PowerPoint 另存为 .pptx 后再上传');
  }
  return hyh_result;
}

/**
 * 按扩展名解析文件，返回纯文本
 * @param {Buffer} hyh_buffer 文件内容
 * @param {string} hyh_ext 小写扩展名（不含点）
 */
async function hyh_parseFile(hyh_buffer, hyh_ext) {
  const hyh_extension = String(hyh_ext || '').toLowerCase();
  let hyh_text = '';

  if (hyh_extension === 'txt' || hyh_extension === 'md' || hyh_extension === 'markdown') {
    hyh_text = hyh_buffer.toString('utf8').replace(/^\ufeff/, '');
  } else if (hyh_extension === 'docx') {
    hyh_text = await hyh_extractDocx(hyh_buffer);
  } else if (hyh_extension === 'doc') {
    hyh_text = await hyh_extractDoc(hyh_buffer);
  } else if (hyh_extension === 'pdf') {
    hyh_text = await hyh_extractPdf(hyh_buffer);
  } else if (hyh_extension === 'pptx') {
    hyh_text = hyh_extractPptx(hyh_buffer);
  } else if (hyh_extension === 'ppt') {
    hyh_text = hyh_extractPpt(hyh_buffer);
  } else {
    throw new Error('暂不支持该文件类型：.' + hyh_extension);
  }

  const hyh_clean = hyh_normalizeText(hyh_text);
  if (hyh_clean.length < 10) {
    throw new Error('未能从文件中解析出有效文本，请检查文件内容');
  }
  return hyh_clean;
}

/**
 * 文本分段：默认每段约 500 字，段间重叠 100 字
 * @param {string} hyh_text 原始文本
 * @param {number} hyh_size 目标分段长度
 * @param {number} hyh_overlap 重叠长度
 * @returns {string[]}
 */
function hyh_chunkText(hyh_text, hyh_size, hyh_overlap) {
  const hyh_target = hyh_size || 500;
  const hyh_step = typeof hyh_overlap === 'number' ? hyh_overlap : 100;
  const hyh_clean = hyh_normalizeText(hyh_text);
  if (!hyh_clean) {
    return [];
  }

  const hyh_segments = hyh_clean
    .split(/(?<=[。！？；!?;\n])/)
    .map(function (hyh_item) {
      return hyh_item.trim();
    })
    .filter(Boolean);

  const hyh_chunks = [];
  let hyh_current = '';

  function hyh_push(hyh_value) {
    const hyh_valueTrim = hyh_value.trim();
    if (hyh_valueTrim.length >= 10) {
      hyh_chunks.push(hyh_valueTrim);
    }
  }

  hyh_segments.forEach(function (hyh_segment) {
    if ((hyh_current + hyh_segment).length <= hyh_target) {
      hyh_current += hyh_segment;
      return;
    }

    hyh_push(hyh_current);
    const hyh_tail = hyh_current.length > hyh_step ? hyh_current.slice(-hyh_step) : hyh_current;
    hyh_current = hyh_tail + hyh_segment;

    // 单个句子过长时按长度硬切
    while (hyh_current.length > hyh_target) {
      hyh_push(hyh_current.slice(0, hyh_target));
      hyh_current = hyh_current.slice(hyh_target - hyh_step);
    }
  });

  hyh_push(hyh_current);
  return hyh_chunks;
}

module.exports = {
  hyh_normalizeText: hyh_normalizeText,
  hyh_parseFile: hyh_parseFile,
  hyh_chunkText: hyh_chunkText
};
