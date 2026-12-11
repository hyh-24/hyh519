/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：知识库页脚本（文件上传解析、知识库管理、RAG 问答，接口数据输出到控制台）
 */
(function () {
  'use strict';

  var hyh_apiBase = 'http://localhost:8519/api/kb';

  var hyh_apiLink = document.getElementById('hyh_api_link');
  var hyh_modelName = document.getElementById('hyh_model_name');
  var hyh_statFiles = document.getElementById('hyh_stat_files');
  var hyh_statChunks = document.getElementById('hyh_stat_chunks');
  var hyh_statChars = document.getElementById('hyh_stat_chars');

  var hyh_chatLog = document.getElementById('hyh_kb_log');
  var hyh_chatForm = document.getElementById('hyh_kb_form');
  var hyh_chatInput = document.getElementById('hyh_kb_input');
  var hyh_chatSend = document.getElementById('hyh_kb_send');
  var hyh_chatClear = document.getElementById('hyh_kb_clear');

  var hyh_fileInput = document.getElementById('hyh_kb_file');
  var hyh_drop = document.getElementById('hyh_kb_drop');
  var hyh_selected = document.getElementById('hyh_kb_selected');
  var hyh_uploadBtn = document.getElementById('hyh_kb_upload_btn');
  var hyh_uploadStatus = document.getElementById('hyh_kb_upload_status');
  var hyh_fileList = document.getElementById('hyh_kb_files');
  var hyh_fileCount = document.getElementById('hyh_kb_file_count');

  var hyh_modal = document.getElementById('hyh_kb_modal');
  var hyh_modalTitle = document.getElementById('hyh_kb_modal_title');
  var hyh_modalBody = document.getElementById('hyh_kb_modal_body');
  var hyh_modalClose = document.getElementById('hyh_kb_modal_close');

  var hyh_allowedExt = ['doc', 'docx', 'ppt', 'pptx', 'pdf', 'txt', 'md'];
  var hyh_maxSize = 20 * 1024 * 1024;
  var hyh_pickedFile = null;
  var hyh_busy = false;
  var hyh_emptyHTML = hyh_chatLog.innerHTML;

  hyh_apiLink.textContent = hyh_apiBase;
  hyh_apiLink.href = hyh_apiBase;

  // ---------- 通用工具 ----------
  function hyh_formatSize(hyh_bytes) {
    if (hyh_bytes < 1024) {
      return hyh_bytes + ' B';
    }
    if (hyh_bytes < 1024 * 1024) {
      return (hyh_bytes / 1024).toFixed(1) + ' KB';
    }
    return (hyh_bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  function hyh_scrollBottom() {
    hyh_chatLog.scrollTop = hyh_chatLog.scrollHeight;
  }

  function hyh_hideEmpty() {
    var hyh_empty = document.getElementById('hyh_kb_empty');
    if (hyh_empty) {
      hyh_empty.style.display = 'none';
    }
  }

  // ---------- 消息 ----------
  function hyh_addMessage(hyh_role, hyh_text, hyh_error) {
    hyh_hideEmpty();

    var hyh_msg = document.createElement('div');
    hyh_msg.className = 'hyh_chat-msg hyh_chat-msg--' + hyh_role + (hyh_error ? ' hyh_chat-msg--error' : '');

    var hyh_roleLabel = document.createElement('span');
    hyh_roleLabel.className = 'hyh_chat-role';
    hyh_roleLabel.textContent = hyh_role === 'user' ? '我' : '知识库助手';

    var hyh_bubble = document.createElement('div');
    hyh_bubble.className = 'hyh_chat-bubble';
    hyh_bubble.textContent = hyh_text;

    hyh_msg.appendChild(hyh_roleLabel);
    hyh_msg.appendChild(hyh_bubble);
    hyh_chatLog.appendChild(hyh_msg);
    hyh_scrollBottom();

    return hyh_msg;
  }

  // 渲染引用资料
  function hyh_renderRefs(hyh_msg, hyh_refs) {
    if (!hyh_refs || hyh_refs.length === 0) {
      return;
    }

    var hyh_box = document.createElement('div');
    hyh_box.className = 'hyh_kb-refs';

    var hyh_title = document.createElement('p');
    hyh_title.className = 'hyh_kb-refs-title';
    hyh_title.textContent = '引用资料 · ' + hyh_refs.length + ' 段';
    hyh_box.appendChild(hyh_title);

    hyh_refs.forEach(function (hyh_ref, hyh_index) {
      var hyh_item = document.createElement('details');
      hyh_item.className = 'hyh_kb-ref';

      var hyh_summary = document.createElement('summary');
      hyh_summary.textContent =
        '资料' +
        (hyh_index + 1) +
        ' · ' +
        hyh_ref.hyh_file_name +
        ' · 第' +
        (hyh_ref.hyh_chunk_index + 1) +
        '段 · 匹配分 ' +
        hyh_ref.hyh_score;

      var hyh_text = document.createElement('p');
      hyh_text.className = 'hyh_kb-ref-text';
      hyh_text.textContent = hyh_ref.hyh_content;

      hyh_item.appendChild(hyh_summary);
      hyh_item.appendChild(hyh_text);
      hyh_box.appendChild(hyh_item);
    });

    hyh_msg.appendChild(hyh_box);
    hyh_scrollBottom();
  }

  // 正在输入
  function hyh_showTyping() {
    var hyh_typing = document.createElement('div');
    hyh_typing.className = 'hyh_chat-msg hyh_chat-msg--assistant';
    hyh_typing.id = 'hyh_kb_typing';

    var hyh_roleLabel = document.createElement('span');
    hyh_roleLabel.className = 'hyh_chat-role';
    hyh_roleLabel.textContent = '知识库助手';

    var hyh_bubble = document.createElement('div');
    hyh_bubble.className = 'hyh_chat-bubble hyh_chat-typing';
    hyh_bubble.innerHTML = '<i></i><i></i><i></i>';

    hyh_typing.appendChild(hyh_roleLabel);
    hyh_typing.appendChild(hyh_bubble);
    hyh_chatLog.appendChild(hyh_typing);
    hyh_scrollBottom();
  }

  function hyh_hideTyping() {
    var hyh_typing = document.getElementById('hyh_kb_typing');
    if (hyh_typing) {
      hyh_typing.parentNode.removeChild(hyh_typing);
    }
  }

  function hyh_setBusy(hyh_flag) {
    hyh_busy = hyh_flag;
    hyh_chatSend.disabled = hyh_flag;
    hyh_chatSend.textContent = hyh_flag ? '回答中…' : '提问';
  }

  function hyh_autoResize() {
    hyh_chatInput.style.height = 'auto';
    hyh_chatInput.style.height = Math.min(hyh_chatInput.scrollHeight, 150) + 'px';
  }

  // ---------- 问答 ----------
  function hyh_ask(hyh_question) {
    var hyh_content = String(hyh_question || '').trim();
    if (!hyh_content || hyh_busy) {
      return;
    }

    hyh_addMessage('user', hyh_content);
    hyh_chatInput.value = '';
    hyh_autoResize();
    hyh_setBusy(true);
    hyh_showTyping();

    fetch(hyh_apiBase + '/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: hyh_content })
    })
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] 知识库问答接口返回：', hyh_result);
        hyh_hideTyping();

        if (hyh_result.code !== 0) {
          hyh_addMessage('assistant', hyh_result.msg || '知识库问答失败', true);
          return;
        }

        var hyh_data = hyh_result.data || {};
        var hyh_msg = hyh_addMessage('assistant', hyh_data.hyh_answer || '（未返回内容）');
        hyh_renderRefs(hyh_msg, hyh_data.hyh_refs);

        if (hyh_data.hyh_model) {
          hyh_modelName.textContent = hyh_data.hyh_model;
        }
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 请求知识库问答接口失败：', hyh_error);
        hyh_hideTyping();
        hyh_addMessage('assistant', '无法连接知识库问答接口，请稍后重试', true);
      })
      .then(function () {
        hyh_setBusy(false);
        hyh_chatInput.focus();
      });
  }

  // ---------- 知识库管理 ----------
  function hyh_renderFiles(hyh_files) {
    hyh_fileList.innerHTML = '';
    hyh_fileCount.textContent = hyh_files.length;

    if (hyh_files.length === 0) {
      var hyh_empty = document.createElement('p');
      hyh_empty.className = 'hyh_kb-files-empty';
      hyh_empty.textContent = '暂无文件，请先上传资料';
      hyh_fileList.appendChild(hyh_empty);
      return;
    }

    hyh_files.forEach(function (hyh_file) {
      var hyh_item = document.createElement('div');
      hyh_item.className = 'hyh_kb-file';

      var hyh_head = document.createElement('div');
      hyh_head.className = 'hyh_kb-file-head';

      var hyh_ext = document.createElement('span');
      hyh_ext.className = 'hyh_kb-file-ext';
      hyh_ext.textContent = hyh_file.hyh_ext;

      var hyh_name = document.createElement('span');
      hyh_name.className = 'hyh_kb-file-name';
      hyh_name.textContent = hyh_file.hyh_name;
      hyh_name.title = hyh_file.hyh_name;

      hyh_head.appendChild(hyh_ext);
      hyh_head.appendChild(hyh_name);

      var hyh_meta = document.createElement('p');
      hyh_meta.className = 'hyh_kb-file-meta';
      hyh_meta.textContent =
        hyh_file.hyh_chunk_count +
        ' 段 · ' +
        hyh_file.hyh_char_count +
        ' 字 · ' +
        hyh_formatSize(hyh_file.hyh_size) +
        ' · ' +
        hyh_file.hyh_upload_time;

      var hyh_actions = document.createElement('div');
      hyh_actions.className = 'hyh_kb-file-actions';

      var hyh_previewBtn = document.createElement('button');
      hyh_previewBtn.type = 'button';
      hyh_previewBtn.textContent = '查看分段';
      hyh_previewBtn.setAttribute('data-act', 'chunks');
      hyh_previewBtn.addEventListener('click', function () {
        hyh_openChunks(hyh_file);
      });

      var hyh_deleteBtn = document.createElement('button');
      hyh_deleteBtn.type = 'button';
      hyh_deleteBtn.textContent = '删除';
      hyh_deleteBtn.setAttribute('data-act', 'delete');
      hyh_deleteBtn.addEventListener('click', function () {
        hyh_deleteFile(hyh_file);
      });

      hyh_actions.appendChild(hyh_previewBtn);
      hyh_actions.appendChild(hyh_deleteBtn);

      hyh_item.appendChild(hyh_head);
      hyh_item.appendChild(hyh_meta);
      hyh_item.appendChild(hyh_actions);
      hyh_fileList.appendChild(hyh_item);
    });
  }

  function hyh_loadOverview() {
    return fetch(hyh_apiBase)
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] 知识库信息：', hyh_result);
        if (hyh_result.code !== 0) {
          throw new Error(hyh_result.msg || '获取知识库信息失败');
        }

        var hyh_data = hyh_result.data;
        hyh_statFiles.textContent = hyh_data.hyh_file_count;
        hyh_statChunks.textContent = hyh_data.hyh_chunk_count;
        hyh_statChars.textContent = Number(hyh_data.hyh_char_count).toLocaleString('zh-CN');
        hyh_modelName.textContent = hyh_data.hyh_model || '未知模型';
        hyh_renderFiles(hyh_data.hyh_files || []);
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 获取知识库信息失败：', hyh_error);
        hyh_modelName.textContent = '接口未连接';
      });
  }

  function hyh_setUploadStatus(hyh_text, hyh_type) {
    hyh_uploadStatus.textContent = hyh_text || '';
    hyh_uploadStatus.className = 'hyh_kb-upload-status' + (hyh_type ? ' hyh_kb-upload-status--' + hyh_type : '');
  }

  function hyh_pickFile(hyh_file) {
    if (!hyh_file) {
      return;
    }

    var hyh_ext = (hyh_file.name.split('.').pop() || '').toLowerCase();
    if (hyh_allowedExt.indexOf(hyh_ext) === -1) {
      hyh_pickedFile = null;
      hyh_uploadBtn.disabled = true;
      hyh_selected.textContent = '尚未选择文件';
      hyh_setUploadStatus('不支持的文件类型，仅支持：' + hyh_allowedExt.join(' / '), 'error');
      return;
    }

    if (hyh_file.size > hyh_maxSize) {
      hyh_pickedFile = null;
      hyh_uploadBtn.disabled = true;
      hyh_selected.textContent = '尚未选择文件';
      hyh_setUploadStatus('文件超过 20MB 大小限制', 'error');
      return;
    }

    hyh_pickedFile = hyh_file;
    hyh_selected.textContent = '已选择：' + hyh_file.name + '（' + hyh_formatSize(hyh_file.size) + '）';
    hyh_uploadBtn.disabled = false;
    hyh_setUploadStatus('');
  }

  function hyh_upload() {
    if (!hyh_pickedFile) {
      return;
    }

    var hyh_formData = new FormData();
    hyh_formData.append('file', hyh_pickedFile);

    hyh_uploadBtn.disabled = true;
    hyh_uploadBtn.textContent = '解析中…';
    hyh_setUploadStatus('正在上传并解析文件，请稍候…');

    fetch(hyh_apiBase + '/upload', {
      method: 'POST',
      body: hyh_formData
    })
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] 知识库文件上传接口返回：', hyh_result);

        if (hyh_result.code !== 0) {
          hyh_setUploadStatus(hyh_result.msg || '上传失败', 'error');
          return;
        }

        var hyh_data = hyh_result.data;
        hyh_setUploadStatus(
          '导入成功：《' + hyh_data.hyh_name + '》共解析 ' + hyh_data.hyh_chunk_count + ' 段、' + hyh_data.hyh_char_count + ' 字',
          'ok'
        );
        hyh_addMessage(
          'assistant',
          '已成功导入《' + hyh_data.hyh_name + '》，共 ' + hyh_data.hyh_chunk_count + ' 段内容，现在可以基于该资料提问了。'
        );

        hyh_pickedFile = null;
        hyh_fileInput.value = '';
        hyh_selected.textContent = '尚未选择文件';
        hyh_loadOverview();
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 上传知识库文件失败：', hyh_error);
        hyh_setUploadStatus('无法连接上传接口，请稍后重试', 'error');
      })
      .then(function () {
        hyh_uploadBtn.textContent = '上传并解析';
        hyh_uploadBtn.disabled = !hyh_pickedFile;
      });
  }

  function hyh_deleteFile(hyh_file) {
    if (!window.confirm('确定删除《' + hyh_file.hyh_name + '》及其全部分段吗？')) {
      return;
    }

    fetch(hyh_apiBase + '/' + hyh_file.hyh_id, { method: 'DELETE' })
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] 删除知识库文件接口返回：', hyh_result);
        if (hyh_result.code !== 0) {
          hyh_setUploadStatus(hyh_result.msg || '删除失败', 'error');
          return;
        }
        hyh_setUploadStatus('已删除《' + hyh_file.hyh_name + '》', 'ok');
        hyh_addMessage('assistant', '已从知识库中删除《' + hyh_file.hyh_name + '》。');
        hyh_loadOverview();
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 删除知识库文件失败：', hyh_error);
        hyh_setUploadStatus('无法连接删除接口，请稍后重试', 'error');
      });
  }

  function hyh_closeModal() {
    hyh_modal.hidden = true;
    hyh_modalBody.innerHTML = '';
  }

  function hyh_openChunks(hyh_file) {
    hyh_modal.hidden = false;
    hyh_modalTitle.textContent = hyh_file.hyh_name;
    hyh_modalBody.innerHTML = '<p class="hyh_kb-chunk-text">加载中…</p>';

    fetch(hyh_apiBase + '/' + hyh_file.hyh_id + '/chunks')
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] 知识库分段接口返回：', hyh_result);
        hyh_modalBody.innerHTML = '';

        if (hyh_result.code !== 0) {
          var hyh_errorText = document.createElement('p');
          hyh_errorText.className = 'hyh_kb-chunk-text';
          hyh_errorText.textContent = hyh_result.msg || '加载分段失败';
          hyh_modalBody.appendChild(hyh_errorText);
          return;
        }

        var hyh_data = hyh_result.data;
        hyh_modalTitle.textContent =
          hyh_data.hyh_file.hyh_name + '（' + hyh_data.hyh_total + ' 段 / ' + hyh_data.hyh_file.hyh_char_count + ' 字）';

        hyh_data.hyh_list.forEach(function (hyh_chunk) {
          var hyh_item = document.createElement('div');
          hyh_item.className = 'hyh_kb-chunk';

          var hyh_head = document.createElement('p');
          hyh_head.className = 'hyh_kb-chunk-head';
          hyh_head.textContent = '第 ' + (hyh_chunk.hyh_index + 1) + ' 段 · ' + hyh_chunk.hyh_chars + ' 字';

          var hyh_text = document.createElement('p');
          hyh_text.className = 'hyh_kb-chunk-text';
          hyh_text.textContent = hyh_chunk.hyh_content;

          hyh_item.appendChild(hyh_head);
          hyh_item.appendChild(hyh_text);
          hyh_modalBody.appendChild(hyh_item);
        });
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 获取知识库分段失败：', hyh_error);
        hyh_modalBody.innerHTML = '<p class="hyh_kb-chunk-text">无法连接分段接口</p>';
      });
  }

  // ---------- 事件绑定 ----------
  function hyh_bindHints() {
    var hyh_buttons = hyh_chatLog.querySelectorAll('.hyh_chat-hint');
    Array.prototype.forEach.call(hyh_buttons, function (hyh_btn) {
      hyh_btn.addEventListener('click', function () {
        hyh_ask(hyh_btn.textContent);
      });
    });
  }

  hyh_chatForm.addEventListener('submit', function (hyh_event) {
    hyh_event.preventDefault();
    hyh_ask(hyh_chatInput.value);
  });

  hyh_chatInput.addEventListener('keydown', function (hyh_event) {
    if (hyh_event.key === 'Enter' && !hyh_event.shiftKey) {
      hyh_event.preventDefault();
      hyh_ask(hyh_chatInput.value);
    }
  });

  hyh_chatInput.addEventListener('input', hyh_autoResize);

  hyh_chatClear.addEventListener('click', function () {
    hyh_chatLog.innerHTML = hyh_emptyHTML;
    hyh_bindHints();
    hyh_chatInput.value = '';
    hyh_autoResize();
    hyh_chatInput.focus();
  });

  hyh_fileInput.addEventListener('change', function () {
    hyh_pickFile(hyh_fileInput.files && hyh_fileInput.files[0]);
  });

  ['dragenter', 'dragover'].forEach(function (hyh_name) {
    hyh_drop.addEventListener(hyh_name, function (hyh_event) {
      hyh_event.preventDefault();
      hyh_drop.classList.add('hyh_kb-drop--over');
    });
  });

  ['dragleave', 'drop'].forEach(function (hyh_name) {
    hyh_drop.addEventListener(hyh_name, function (hyh_event) {
      hyh_event.preventDefault();
      hyh_drop.classList.remove('hyh_kb-drop--over');
    });
  });

  hyh_drop.addEventListener('drop', function (hyh_event) {
    var hyh_files = hyh_event.dataTransfer && hyh_event.dataTransfer.files;
    if (hyh_files && hyh_files.length > 0) {
      hyh_pickFile(hyh_files[0]);
    }
  });

  hyh_uploadBtn.addEventListener('click', hyh_upload);

  hyh_modalClose.addEventListener('click', hyh_closeModal);
  hyh_modal.addEventListener('click', function (hyh_event) {
    if (hyh_event.target === hyh_modal) {
      hyh_closeModal();
    }
  });
  document.addEventListener('keydown', function (hyh_event) {
    if (hyh_event.key === 'Escape' && !hyh_modal.hidden) {
      hyh_closeModal();
    }
  });

  // ---------- 初始化 ----------
  hyh_bindHints();
  hyh_loadOverview();
  hyh_chatInput.focus();
})();
