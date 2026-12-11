/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-27 | 大模型：DeepSeek-V4.1-Flash
 * 说明：转转二手交易智能助手脚本（视图切换、智能客服、规则问答、商品识别、语音转写）
 */
(function () {
  'use strict';

  var hyh_api = {
    chat: 'http://localhost:8519/api/chat',
    kb: 'http://localhost:8519/api/kb',
    vision: 'http://localhost:8519/api/vision',
    asr: 'http://localhost:8519/api/asr'
  };

  var hyh_demoMode = /[?&]demo=1/.test(location.search);
  var hyh_demoUsed = {};

  // ---------- 视图切换 ----------
  var hyh_views = ['home', 'chat', 'kb', 'vision', 'asr'];
  var hyh_viewEls = {};
  var hyh_navLinks = document.querySelectorAll('[data-hyh-nav]');

  hyh_views.forEach(function (hyh_key) {
    hyh_viewEls[hyh_key] = document.getElementById('hyh_zz_' + hyh_key);
  });

  function hyh_route() {
    var hyh_key = (location.hash || '#home').replace('#', '');
    if (hyh_views.indexOf(hyh_key) === -1) {
      hyh_key = 'home';
    }
    hyh_views.forEach(function (hyh_name) {
      hyh_viewEls[hyh_name].classList.toggle('is-active', hyh_name === hyh_key);
    });
    hyh_navLinks.forEach(function (hyh_link) {
      hyh_link.classList.toggle('is-active', hyh_link.getAttribute('data-hyh-nav') === hyh_key);
    });
    window.scrollTo(0, 0);
    hyh_demoMaybe(hyh_key);
  }

  window.addEventListener('hashchange', hyh_route);
  hyh_route();

  // ---------- 通用 ----------
  function hyh_scrollLog(hyh_log) {
    hyh_log.scrollTop = hyh_log.scrollHeight;
  }

  function hyh_addMessage(hyh_log, hyh_role, hyh_text, hyh_error) {
    var hyh_row = document.createElement('div');
    hyh_row.className = 'hyh_zz-msg hyh_zz-msg--' + (hyh_role === 'user' ? 'user' : 'ai');

    var hyh_avatar = document.createElement('span');
    hyh_avatar.className = 'hyh_zz-msg-avatar';
    hyh_avatar.textContent = hyh_role === 'user' ? '我' : '转';

    var hyh_bubble = document.createElement('div');
    hyh_bubble.className = 'hyh_zz-bubble' + (hyh_error ? ' hyh_zz-bubble--error' : '');
    hyh_bubble.textContent = hyh_text;

    hyh_row.appendChild(hyh_avatar);
    hyh_row.appendChild(hyh_bubble);
    hyh_log.appendChild(hyh_row);
    hyh_scrollLog(hyh_log);
    return hyh_bubble;
  }

  function hyh_typing(hyh_log) {
    var hyh_row = document.createElement('div');
    hyh_row.className = 'hyh_zz-msg hyh_zz-msg--ai';
    hyh_row.innerHTML = '<span class="hyh_zz-msg-avatar">转</span><div class="hyh_zz-bubble"><div class="hyh_zz-typing"><i></i><i></i><i></i></div></div>';
    hyh_log.appendChild(hyh_row);
    hyh_scrollLog(hyh_log);
    return hyh_row;
  }

  // ================= 智能客服 =================
  var hyh_systemPrompt = {
    role: 'system',
    content:
      '你是「转转」二手交易平台的智能客服小转，只回答与二手交易相关的问题：商品发布与审核、估价与定价、验机与质检、物流与售后、平台规则。' +
      '回答要简洁、专业、分点说明；不确定的信息提示用户查看平台规则或联系人工客服；不要编造平台政策，不要输出与二手交易无关的内容。'
  };

  var hyh_chatLog = document.getElementById('hyh_zz_chat_log');
  var hyh_chatForm = document.getElementById('hyh_zz_chat_form');
  var hyh_chatInput = document.getElementById('hyh_zz_chat_input');
  var hyh_chatSend = document.getElementById('hyh_zz_chat_send');
  var hyh_chatTip = document.getElementById('hyh_zz_chat_tip');
  var hyh_chatHistory = [];
  var hyh_chatBusy = false;

  function hyh_chatSendText(hyh_text) {
    var hyh_content = String(hyh_text || '').trim();
    if (!hyh_content || hyh_chatBusy) {
      return;
    }

    hyh_addMessage(hyh_chatLog, 'user', hyh_content);
    hyh_chatInput.value = '';
    hyh_chatBusy = true;
    hyh_chatSend.disabled = true;
    var hyh_row = hyh_typing(hyh_chatLog);

    fetch(hyh_api.chat, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hyh_provider: 'siliconflow',
        temperature: 0.4,
        max_tokens: 700,
        messages: [hyh_systemPrompt].concat(hyh_chatHistory).concat([{ role: 'user', content: hyh_content }])
      })
    })
      .then(function (hyh_res) {
        return hyh_res.json();
      })
      .then(function (hyh_result) {
        console.log('[转转][客服] 接口返回：', hyh_result);
        hyh_row.remove();

        if (hyh_result.code !== 0) {
          hyh_addMessage(hyh_chatLog, 'assistant', hyh_result.msg || '客服暂时不可用，请稍后再试', true);
          return;
        }

        var hyh_reply = (hyh_result.data && hyh_result.data.hyh_reply) || '（未返回内容）';
        hyh_chatHistory.push({ role: 'user', content: hyh_content });
        hyh_chatHistory.push({ role: 'assistant', content: hyh_reply });
        if (hyh_chatHistory.length > 20) {
          hyh_chatHistory = hyh_chatHistory.slice(-20);
        }
        hyh_addMessage(hyh_chatLog, 'assistant', hyh_reply);

        if (hyh_result.data && hyh_result.data.hyh_model) {
          hyh_chatTip.textContent = '当前模型：' + hyh_result.data.hyh_model + ' · 历史对话保留最近 20 条';
        }
      })
      .catch(function (hyh_error) {
        console.error('[转转][客服] 请求失败：', hyh_error);
        hyh_row.remove();
        hyh_addMessage(hyh_chatLog, 'assistant', '无法连接客服接口，请确认后端服务已启动', true);
      })
      .then(function () {
        hyh_chatBusy = false;
        hyh_chatSend.disabled = false;
        hyh_scrollLog(hyh_chatLog);
      });
  }

  hyh_chatForm.addEventListener('submit', function (hyh_event) {
    hyh_event.preventDefault();
    hyh_chatSendText(hyh_chatInput.value);
  });

  hyh_chatInput.addEventListener('keydown', function (hyh_event) {
    if (hyh_event.key === 'Enter' && !hyh_event.shiftKey) {
      hyh_event.preventDefault();
      hyh_chatSendText(hyh_chatInput.value);
    }
  });

  document.getElementById('hyh_zz_quick').addEventListener('click', function (hyh_event) {
    if (hyh_event.target.tagName === 'BUTTON') {
      hyh_chatSendText(hyh_event.target.textContent);
    }
  });

  // ================= 规则问答 =================
  var hyh_kbLog = document.getElementById('hyh_zz_kb_log');
  var hyh_kbForm = document.getElementById('hyh_zz_kb_form');
  var hyh_kbInput = document.getElementById('hyh_zz_kb_input');
  var hyh_kbSend = document.getElementById('hyh_zz_kb_send');
  var hyh_kbList = document.getElementById('hyh_zz_kb_list');
  var hyh_kbFile = document.getElementById('hyh_zz_kb_file');
  var hyh_kbName = document.getElementById('hyh_zz_kb_name');
  var hyh_kbUploadBtn = document.getElementById('hyh_zz_kb_upload');
  var hyh_kbStatus = document.getElementById('hyh_zz_kb_status');
  var hyh_kbDrop = document.getElementById('hyh_zz_kb_drop');
  var hyh_kbPicked = null;
  var hyh_kbBusy = false;

  function hyh_kbSetStatus(hyh_text, hyh_type) {
    hyh_kbStatus.textContent = hyh_text || '';
    hyh_kbStatus.className = 'hyh_zz-kb-status' + (hyh_type ? ' is-' + hyh_type : '');
  }

  function hyh_kbRenderFiles(hyh_files) {
    hyh_kbList.innerHTML = '';
    var hyh_visible = (hyh_files || []).filter(function (hyh_file) {
      return String(hyh_file.hyh_name || '').indexOf('转转') !== -1;
    });

    var hyh_chunkSum = 0;
    var hyh_charSum = 0;
    hyh_visible.forEach(function (hyh_file) {
      hyh_chunkSum += Number(hyh_file.hyh_chunk_count || 0);
      hyh_charSum += Number(hyh_file.hyh_char_count || 0);
    });
    document.getElementById('hyh_zz_kb_files').textContent = hyh_visible.length;
    document.getElementById('hyh_zz_kb_chunks').textContent = hyh_chunkSum;
    document.getElementById('hyh_zz_kb_chars').textContent = hyh_charSum.toLocaleString('zh-CN');

    if (!hyh_visible.length) {
      var hyh_empty = document.createElement('p');
      hyh_empty.className = 'hyh_zz-kb-status';
      hyh_empty.textContent = '暂无转转资料，请先上传规则手册';
      hyh_kbList.appendChild(hyh_empty);
      return;
    }

    hyh_visible.forEach(function (hyh_file) {
      var hyh_item = document.createElement('div');
      hyh_item.className = 'hyh_zz-kb-file';

      var hyh_icon = document.createElement('i');
      hyh_icon.textContent = String(hyh_file.hyh_ext || 'doc').replace('.', '').slice(0, 4).toUpperCase();

      var hyh_info = document.createElement('div');
      var hyh_title = document.createElement('p');
      hyh_title.textContent = hyh_file.hyh_name;
      var hyh_meta = document.createElement('span');
      hyh_meta.textContent = hyh_file.hyh_chunk_count + ' 段 · ' + hyh_file.hyh_char_count + ' 字';
      hyh_info.appendChild(hyh_title);
      hyh_info.appendChild(hyh_meta);

      hyh_item.appendChild(hyh_icon);
      hyh_item.appendChild(hyh_info);
      hyh_kbList.appendChild(hyh_item);
    });
  }

  function hyh_kbLoad() {
    fetch(hyh_api.kb)
      .then(function (hyh_res) {
        return hyh_res.json();
      })
      .then(function (hyh_result) {
        console.log('[转转][规则问答] 知识库信息：', hyh_result);
        if (hyh_result.code !== 0) {
          return;
        }
        var hyh_data = hyh_result.data || {};
        document.getElementById('hyh_zz_kb_files').textContent = hyh_data.hyh_file_count || 0;
        document.getElementById('hyh_zz_kb_chunks').textContent = hyh_data.hyh_chunk_count || 0;
        document.getElementById('hyh_zz_kb_chars').textContent = Number(hyh_data.hyh_char_count || 0).toLocaleString('zh-CN');
        hyh_kbRenderFiles(hyh_data.hyh_files || []);
      })
      .catch(function (hyh_error) {
        console.error('[转转][规则问答] 加载知识库失败：', hyh_error);
      });
  }

  hyh_kbFile.addEventListener('change', function () {
    hyh_kbPicked = hyh_kbFile.files[0] || null;
    hyh_kbName.textContent = hyh_kbPicked ? hyh_kbPicked.name : '未选择文件';
  });

  ['dragover', 'dragleave', 'drop'].forEach(function (hyh_type) {
    hyh_kbDrop.addEventListener(hyh_type, function (hyh_event) {
      hyh_event.preventDefault();
      hyh_kbDrop.classList.toggle('is-over', hyh_type === 'dragover');
      if (hyh_type === 'drop' && hyh_event.dataTransfer.files.length) {
        hyh_kbPicked = hyh_event.dataTransfer.files[0];
        hyh_kbName.textContent = hyh_kbPicked.name;
      }
    });
  });

  hyh_kbUploadBtn.addEventListener('click', function () {
    if (!hyh_kbPicked) {
      hyh_kbSetStatus('请先选择要导入的资料文件', 'error');
      return;
    }

    var hyh_form = new FormData();
    hyh_form.append('file', hyh_kbPicked);
    hyh_kbUploadBtn.disabled = true;
    hyh_kbUploadBtn.textContent = '解析中…';
    hyh_kbSetStatus('正在上传并解析文件，请稍候…');

    fetch(hyh_api.kb + '/upload', { method: 'POST', body: hyh_form })
      .then(function (hyh_res) {
        return hyh_res.json();
      })
      .then(function (hyh_result) {
        console.log('[转转][规则问答] 上传结果：', hyh_result);
        if (hyh_result.code !== 0) {
          hyh_kbSetStatus(hyh_result.msg || '上传失败', 'error');
          return;
        }
        var hyh_data = hyh_result.data;
        hyh_kbSetStatus('导入成功：《' + hyh_data.hyh_name + '》共 ' + hyh_data.hyh_chunk_count + ' 段', 'ok');
        hyh_kbPicked = null;
        hyh_kbFile.value = '';
        hyh_kbName.textContent = '未选择文件';
        hyh_kbLoad();
      })
      .catch(function (hyh_error) {
        console.error('[转转][规则问答] 上传失败：', hyh_error);
        hyh_kbSetStatus('上传失败，请确认后端服务已启动', 'error');
      })
      .then(function () {
        hyh_kbUploadBtn.disabled = false;
        hyh_kbUploadBtn.textContent = '导入知识库';
      });
  });

  function hyh_kbAsk(hyh_question) {
    var hyh_content = String(hyh_question || '').trim();
    if (!hyh_content || hyh_kbBusy) {
      return;
    }

    hyh_addMessage(hyh_kbLog, 'user', hyh_content);
    hyh_kbInput.value = '';
    hyh_kbBusy = true;
    hyh_kbSend.disabled = true;
    var hyh_row = hyh_typing(hyh_kbLog);

    fetch(hyh_api.kb + '/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: hyh_content })
    })
      .then(function (hyh_res) {
        return hyh_res.json();
      })
      .then(function (hyh_result) {
        console.log('[转转][规则问答] 回答：', hyh_result);
        hyh_row.remove();

        if (hyh_result.code !== 0) {
          hyh_addMessage(hyh_kbLog, 'assistant', hyh_result.msg || '问答失败', true);
          return;
        }

        var hyh_data = hyh_result.data || {};
        var hyh_bubble = hyh_addMessage(hyh_kbLog, 'assistant', hyh_data.hyh_answer || '（未返回内容）');

        var hyh_refs = hyh_data.hyh_refs;
        if (Array.isArray(hyh_refs) && hyh_refs.length) {
          var hyh_box = document.createElement('div');
          hyh_box.className = 'hyh_zz-refs';
          hyh_refs.forEach(function (hyh_ref, hyh_index) {
            var hyh_tag = document.createElement('span');
            if (typeof hyh_ref === 'string') {
              hyh_tag.textContent = hyh_ref;
            } else {
              hyh_tag.textContent = hyh_ref.hyh_name || hyh_ref.name || '资料 ' + (hyh_index + 1);
            }
            hyh_box.appendChild(hyh_tag);
          });
          hyh_bubble.appendChild(hyh_box);
          hyh_scrollLog(hyh_kbLog);
        }
      })
      .catch(function (hyh_error) {
        console.error('[转转][规则问答] 请求失败：', hyh_error);
        hyh_row.remove();
        hyh_addMessage(hyh_kbLog, 'assistant', '无法连接知识库问答接口，请确认后端服务已启动', true);
      })
      .then(function () {
        hyh_kbBusy = false;
        hyh_kbSend.disabled = false;
      });
  }

  hyh_kbForm.addEventListener('submit', function (hyh_event) {
    hyh_event.preventDefault();
    hyh_kbAsk(hyh_kbInput.value);
  });

  hyh_kbInput.addEventListener('keydown', function (hyh_event) {
    if (hyh_event.key === 'Enter' && !hyh_event.shiftKey) {
      hyh_event.preventDefault();
      hyh_kbAsk(hyh_kbInput.value);
    }
  });

  hyh_kbLoad();

  // ================= 商品识别 =================
  var hyh_vFile = document.getElementById('hyh_zz_v_file');
  var hyh_vDrop = document.getElementById('hyh_zz_v_drop');
  var hyh_vImg = document.getElementById('hyh_zz_v_img');
  var hyh_vEmpty = document.getElementById('hyh_zz_v_empty');
  var hyh_vInfo = document.getElementById('hyh_zz_v_info');
  var hyh_vPrompt = document.getElementById('hyh_zz_v_prompt');
  var hyh_vBtn = document.getElementById('hyh_zz_v_btn');
  var hyh_vStatus = document.getElementById('hyh_zz_v_status');
  var hyh_vDesc = document.getElementById('hyh_zz_v_desc');
  var hyh_vPlaceholder = document.getElementById('hyh_zz_v_placeholder');
  var hyh_vMeta = document.getElementById('hyh_zz_v_meta');
  var hyh_vCopy = document.getElementById('hyh_zz_v_copy');
  var hyh_vPicked = null;
  var hyh_vBusy = false;

  function hyh_vSetStatus(hyh_text, hyh_type) {
    hyh_vStatus.textContent = hyh_text || '';
    hyh_vStatus.className = 'hyh_zz-kb-status' + (hyh_type ? ' is-' + hyh_type : '');
  }

  function hyh_vPick(hyh_file) {
    if (!hyh_file) {
      return;
    }
    if (!/^image\//.test(hyh_file.type)) {
      hyh_vSetStatus('请选择 JPG / PNG / WEBP / GIF 图片', 'error');
      return;
    }
    if (hyh_file.size > 10 * 1024 * 1024) {
      hyh_vSetStatus('图片超过 10MB 限制', 'error');
      return;
    }

    hyh_vPicked = hyh_file;
    hyh_vImg.src = URL.createObjectURL(hyh_file);
    hyh_vImg.hidden = false;
    hyh_vEmpty.hidden = true;
    hyh_vInfo.textContent = hyh_file.name + ' · ' + Math.round(hyh_file.size / 1024) + ' KB';
    hyh_vSetStatus('');
  }

  hyh_vFile.addEventListener('change', function () {
    hyh_vPick(hyh_vFile.files[0]);
  });

  ['dragover', 'dragleave', 'drop'].forEach(function (hyh_type) {
    hyh_vDrop.addEventListener(hyh_type, function (hyh_event) {
      hyh_event.preventDefault();
      hyh_vDrop.classList.toggle('is-over', hyh_type === 'dragover');
      if (hyh_type === 'drop' && hyh_event.dataTransfer.files.length) {
        hyh_vPick(hyh_event.dataTransfer.files[0]);
      }
    });
  });

  document.getElementById('hyh_zz_v_presets').addEventListener('click', function (hyh_event) {
    if (hyh_event.target.tagName !== 'BUTTON') {
      return;
    }
    var hyh_buttons = this.querySelectorAll('button');
    for (var hyh_i = 0; hyh_i < hyh_buttons.length; hyh_i++) {
      hyh_buttons[hyh_i].classList.remove('is-active');
    }
    hyh_event.target.classList.add('is-active');
    hyh_vPrompt.value = hyh_event.target.getAttribute('data-hyh-prompt');
  });

  hyh_vBtn.addEventListener('click', function () {
    if (!hyh_vPicked || hyh_vBusy) {
      if (!hyh_vPicked) {
        hyh_vSetStatus('请先上传一张商品图片', 'error');
      }
      return;
    }

    hyh_vBusy = true;
    hyh_vBtn.disabled = true;
    hyh_vBtn.textContent = '识别中…';
    hyh_vSetStatus('正在调用视觉模型，请稍候…');
    hyh_vPlaceholder.hidden = true;
    hyh_vDesc.hidden = false;
    hyh_vDesc.classList.remove('hyh_zz-desc--error');
    hyh_vDesc.textContent = '模型正在分析图片…';
    hyh_vMeta.innerHTML = '';

    var hyh_form = new FormData();
    hyh_form.append('image', hyh_vPicked, hyh_vPicked.name);
    hyh_form.append('prompt', hyh_vPrompt.value.trim());

    fetch(hyh_api.vision + '/analyze', { method: 'POST', body: hyh_form })
      .then(function (hyh_res) {
        return hyh_res.json();
      })
      .then(function (hyh_result) {
        console.log('[转转][商品识别] 接口返回：', hyh_result);
        if (hyh_result.code !== 0) {
          hyh_vDesc.classList.add('hyh_zz-desc--error');
          hyh_vDesc.textContent = hyh_result.msg || '识别失败';
          hyh_vSetStatus(hyh_result.msg || '识别失败', 'error');
          return;
        }

        var hyh_data = hyh_result.data || {};
        hyh_vDesc.textContent = hyh_data.hyh_description || '（未返回描述）';
        hyh_vSetStatus('识别完成，用时 ' + (hyh_data.hyh_cost_ms / 1000).toFixed(2) + ' 秒', 'ok');

        var hyh_chips = [];
        if (hyh_data.hyh_model) {
          hyh_chips.push('模型 ' + hyh_data.hyh_model);
        }
        if (hyh_data.hyh_usage && hyh_data.hyh_usage.total_tokens) {
          hyh_chips.push('tokens ' + hyh_data.hyh_usage.total_tokens);
        }
        if (hyh_data.hyh_image && hyh_data.hyh_image.hyh_name) {
          hyh_chips.push(hyh_data.hyh_image.hyh_name);
        }
        hyh_chips.forEach(function (hyh_text) {
          var hyh_chip = document.createElement('span');
          hyh_chip.textContent = hyh_text;
          hyh_vMeta.appendChild(hyh_chip);
        });
      })
      .catch(function (hyh_error) {
        console.error('[转转][商品识别] 请求失败：', hyh_error);
        hyh_vDesc.classList.add('hyh_zz-desc--error');
        hyh_vDesc.textContent = '无法连接图像识别接口，请确认后端服务已启动';
        hyh_vSetStatus('接口连接失败', 'error');
      })
      .then(function () {
        hyh_vBusy = false;
        hyh_vBtn.disabled = false;
        hyh_vBtn.textContent = '开始识别';
      });
  });

  hyh_vCopy.addEventListener('click', function () {
    var hyh_text = hyh_vDesc.textContent;
    if (!hyh_text) {
      return;
    }
    navigator.clipboard.writeText(hyh_text).then(function () {
      hyh_vCopy.textContent = '已复制';
      setTimeout(function () {
        hyh_vCopy.textContent = '复制描述';
      }, 1500);
    });
  });

  // ================= 语音转写 =================
  var hyh_aFile = document.getElementById('hyh_zz_a_file');
  var hyh_aDrop = document.getElementById('hyh_zz_a_drop');
  var hyh_aName = document.getElementById('hyh_zz_a_name');
  var hyh_aAudio = document.getElementById('hyh_zz_a_audio');
  var hyh_aBtn = document.getElementById('hyh_zz_a_btn');
  var hyh_aStatus = document.getElementById('hyh_zz_a_status');
  var hyh_aText = document.getElementById('hyh_zz_a_text');
  var hyh_aPlaceholder = document.getElementById('hyh_zz_a_placeholder');
  var hyh_aMeta = document.getElementById('hyh_zz_a_meta');
  var hyh_aWave = document.getElementById('hyh_zz_a_wave');
  var hyh_aCopy = document.getElementById('hyh_zz_a_copy');
  var hyh_aPicked = null;
  var hyh_aBusy = false;

  function hyh_aSetStatus(hyh_text, hyh_type) {
    hyh_aStatus.textContent = hyh_text || '';
    hyh_aStatus.className = 'hyh_zz-kb-status' + (hyh_type ? ' is-' + hyh_type : '');
  }

  function hyh_aPick(hyh_file) {
    if (!hyh_file) {
      return;
    }
    if (!/\.(mp3|wav|m4a|aac|ogg|amr|flac|webm|mp4)$/i.test(hyh_file.name)) {
      hyh_aSetStatus('不支持的音频格式', 'error');
      return;
    }
    if (hyh_file.size > 20 * 1024 * 1024) {
      hyh_aSetStatus('音频超过 20MB 限制', 'error');
      return;
    }

    hyh_aPicked = hyh_file;
    hyh_aName.textContent = hyh_file.name + ' · ' + Math.round(hyh_file.size / 1024) + ' KB';
    hyh_aAudio.src = URL.createObjectURL(hyh_file);
    hyh_aAudio.hidden = false;
    hyh_aSetStatus('');
  }

  hyh_aFile.addEventListener('change', function () {
    hyh_aPick(hyh_aFile.files[0]);
  });

  ['dragover', 'dragleave', 'drop'].forEach(function (hyh_type) {
    hyh_aDrop.addEventListener(hyh_type, function (hyh_event) {
      hyh_event.preventDefault();
      hyh_aDrop.classList.toggle('is-over', hyh_type === 'dragover');
      if (hyh_type === 'drop' && hyh_event.dataTransfer.files.length) {
        hyh_aPick(hyh_event.dataTransfer.files[0]);
      }
    });
  });

  hyh_aBtn.addEventListener('click', function () {
    if (!hyh_aPicked || hyh_aBusy) {
      if (!hyh_aPicked) {
        hyh_aSetStatus('请先上传一段语音', 'error');
      }
      return;
    }

    hyh_aBusy = true;
    hyh_aBtn.disabled = true;
    hyh_aBtn.textContent = '转写中…';
    hyh_aSetStatus('正在上传语音并调用识别模型…');
    hyh_aPlaceholder.hidden = true;
    hyh_aText.hidden = false;
    hyh_aText.classList.remove('hyh_zz-desc--error');
    hyh_aText.textContent = '正在转写…';
    hyh_aMeta.innerHTML = '';
    hyh_aWave.hidden = false;

    var hyh_form = new FormData();
    hyh_form.append('audio', hyh_aPicked, hyh_aPicked.name);

    fetch(hyh_api.asr + '/transcribe', { method: 'POST', body: hyh_form })
      .then(function (hyh_res) {
        return hyh_res.json();
      })
      .then(function (hyh_result) {
        console.log('[转转][语音转写] 接口返回：', hyh_result);
        hyh_aWave.hidden = true;

        if (hyh_result.code !== 0) {
          hyh_aText.classList.add('hyh_zz-desc--error');
          hyh_aText.textContent = hyh_result.msg || '转写失败';
          hyh_aSetStatus(hyh_result.msg || '转写失败', 'error');
          return;
        }

        var hyh_data = hyh_result.data || {};
        hyh_aText.textContent = hyh_data.hyh_text || '（未识别到内容）';
        hyh_aSetStatus('转写完成，用时 ' + (hyh_data.hyh_cost_ms / 1000).toFixed(2) + ' 秒', 'ok');

        var hyh_chips = [];
        if (hyh_data.hyh_model) {
          hyh_chips.push('模型 ' + hyh_data.hyh_model);
        }
        if (hyh_data.hyh_usage && hyh_data.hyh_usage.seconds) {
          hyh_chips.push('音频 ' + Number(hyh_data.hyh_usage.seconds).toFixed(1) + ' 秒');
        }
        hyh_chips.forEach(function (hyh_text) {
          var hyh_chip = document.createElement('span');
          hyh_chip.textContent = hyh_text;
          hyh_aMeta.appendChild(hyh_chip);
        });
      })
      .catch(function (hyh_error) {
        console.error('[转转][语音转写] 请求失败：', hyh_error);
        hyh_aWave.hidden = true;
        hyh_aText.classList.add('hyh_zz-desc--error');
        hyh_aText.textContent = '无法连接语音识别接口，请确认后端服务已启动';
        hyh_aSetStatus('接口连接失败', 'error');
      })
      .then(function () {
        hyh_aBusy = false;
        hyh_aBtn.disabled = false;
        hyh_aBtn.textContent = '开始转写';
      });
  });

  hyh_aCopy.addEventListener('click', function () {
    var hyh_text = hyh_aText.textContent;
    if (!hyh_text) {
      return;
    }
    navigator.clipboard.writeText(hyh_text).then(function () {
      hyh_aCopy.textContent = '已复制';
      setTimeout(function () {
        hyh_aCopy.textContent = '复制文字';
      }, 1500);
    });
  });
  // ================= 演示模式（?demo=1，自动填充真实接口结果，便于截图） =================
  function hyh_demoMaybe(hyh_key) {
    if (!hyh_demoMode || hyh_demoUsed[hyh_key]) {
      return;
    }

    if (hyh_key === 'chat') {
      hyh_demoUsed[hyh_key] = true;
      setTimeout(function () {
        hyh_chatSendText('九成新的 iPad Air 5 怎么估价？');
      }, 500);
    }

    if (hyh_key === 'kb') {
      hyh_demoUsed[hyh_key] = true;
      setTimeout(function () {
        hyh_kbAsk('转转验机服务包含哪些项目？');
      }, 600);
    }

    if (hyh_key === 'vision') {
      hyh_demoUsed[hyh_key] = true;
      setTimeout(function () {
        fetch('./images/zz_ipad.jpg')
          .then(function (hyh_res) {
            return hyh_res.blob();
          })
          .then(function (hyh_blob) {
            hyh_vPick(new File([hyh_blob], '转转-iPad-Air-5.jpg', { type: 'image/jpeg' }));
            hyh_vBtn.click();
          })
          .catch(function (hyh_error) {
            console.error('[转转][演示] 加载示例图片失败：', hyh_error);
          });
      }, 500);
    }

    if (hyh_key === 'asr') {
      hyh_demoUsed[hyh_key] = true;
      setTimeout(function () {
        fetch('./audio/zz_demo.wav')
          .then(function (hyh_res) {
            return hyh_res.blob();
          })
          .then(function (hyh_blob) {
            hyh_aPick(new File([hyh_blob], '转转-语音咨询.wav', { type: 'audio/wav' }));
            hyh_aBtn.click();
          })
          .catch(function (hyh_error) {
            console.error('[转转][演示] 加载示例语音失败：', hyh_error);
          });
      }, 500);
    }
  }
})();
