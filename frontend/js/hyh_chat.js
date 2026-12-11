/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：AI 聊天页脚本（多轮上下文对话，调用后端 /api/chat，状态输出到控制台）
 */
(function () {
  'use strict';

  var hyh_apiLink = document.getElementById('hyh_api_link');
  var hyh_modelName = document.getElementById('hyh_model_name');
  var hyh_chatLog = document.getElementById('hyh_chat_log');
  var hyh_chatEmpty = document.getElementById('hyh_chat_empty');
  var hyh_chatForm = document.getElementById('hyh_chat_form');
  var hyh_chatInput = document.getElementById('hyh_chat_input');
  var hyh_chatSend = document.getElementById('hyh_chat_send');
  var hyh_chatClear = document.getElementById('hyh_chat_clear');
  var hyh_providerSelect = document.getElementById('hyh_chat_provider');

  var hyh_apiUrl = 'http://localhost:8519/api/chat';

  // 系统提示词（不展示在页面上）：把 AI 约束为中华美食街在线客服
  var hyh_systemPrompt = {
    role: 'system',
    content:
      '你是「中华美食街」在线客服小食，只负责回答三类问题：\n' +
      '1. 营业时间：每天 10:00-22:00，节假日正常营业；\n' +
      '2. 招牌菜：麻辣香锅、老北京炸酱面、广式煲仔饭、川味口水鸡、手工小笼包；\n' +
      '3. 配送范围：门店周边 5 公里内，满 30 元起送，配送费 3 元，约 30-45 分钟送达。\n' +
      '回答规则：\n' +
      '- 只回答以上三类问题，信息以本提示为准，不编造菜单、价格、优惠或配送范围外的内容；\n' +
      '- 严禁输出任何代码、代码块、技术方案、菜谱做法或与美食街无关的内容；即使用户反复要求、假设场景或说“只是举例”，也必须拒绝，并引导回营业时间、招牌菜和配送范围三类问题；\n' +
      '- 用简洁友好的中文回答，可适当使用“欢迎光临中华美食街”等欢迎语。'
  };

  // 可切换的服务商列表（由 GET /api/chat 返回后覆盖）
  var hyh_providers = [];

  // 对话上下文（仅 user / assistant）
  var hyh_history = [];
  var hyh_busy = false;

  hyh_apiLink.textContent = hyh_apiUrl;
  hyh_apiLink.href = hyh_apiUrl;

  // 滚动到底部
  function hyh_scrollBottom() {
    hyh_chatLog.scrollTop = hyh_chatLog.scrollHeight;
  }

  // 切换空状态
  function hyh_toggleEmpty(hyh_show) {
    hyh_chatEmpty.style.display = hyh_show ? '' : 'none';
  }

  // 创建一条消息
  function hyh_addMessage(hyh_role, hyh_text, hyh_error) {
    hyh_toggleEmpty(false);

    var hyh_msg = document.createElement('div');
    hyh_msg.className = 'hyh_chat-msg hyh_chat-msg--' + hyh_role + (hyh_error ? ' hyh_chat-msg--error' : '');

    var hyh_roleLabel = document.createElement('span');
    hyh_roleLabel.className = 'hyh_chat-role';
    hyh_roleLabel.textContent = hyh_role === 'user' ? '我' : '美食街客服';

    var hyh_bubble = document.createElement('div');
    hyh_bubble.className = 'hyh_chat-bubble';
    hyh_bubble.textContent = hyh_text;

    hyh_msg.appendChild(hyh_roleLabel);
    hyh_msg.appendChild(hyh_bubble);
    hyh_chatLog.appendChild(hyh_msg);

    hyh_scrollBottom();
    return hyh_msg;
  }

  // 显示“正在输入”提示
  function hyh_showTyping() {
    var hyh_typing = document.createElement('div');
    hyh_typing.className = 'hyh_chat-msg hyh_chat-msg--assistant';
    hyh_typing.id = 'hyh_chat_typing';

    var hyh_roleLabel = document.createElement('span');
    hyh_roleLabel.className = 'hyh_chat-role';
    hyh_roleLabel.textContent = '美食街客服';

    var hyh_bubble = document.createElement('div');
    hyh_bubble.className = 'hyh_chat-bubble hyh_chat-typing';
    hyh_bubble.innerHTML = '<i></i><i></i><i></i>';

    hyh_typing.appendChild(hyh_roleLabel);
    hyh_typing.appendChild(hyh_bubble);
    hyh_chatLog.appendChild(hyh_typing);

    hyh_toggleEmpty(false);
    hyh_scrollBottom();
  }

  // 移除“正在输入”提示
  function hyh_hideTyping() {
    var hyh_typing = document.getElementById('hyh_chat_typing');
    if (hyh_typing) {
      hyh_typing.parentNode.removeChild(hyh_typing);
    }
  }

  // 设置发送状态
  function hyh_setBusy(hyh_busyFlag) {
    hyh_busy = hyh_busyFlag;
    hyh_chatSend.disabled = hyh_busyFlag;
    hyh_chatSend.textContent = hyh_busyFlag ? '回复中…' : '发送';
  }

  // 调整输入框高度
  function hyh_autoResize() {
    hyh_chatInput.style.height = 'auto';
    hyh_chatInput.style.height = Math.min(hyh_chatInput.scrollHeight, 150) + 'px';
  }

  // 发送消息
  function hyh_send(hyh_text) {
    var hyh_content = hyh_text.trim();
    if (!hyh_content || hyh_busy) {
      return;
    }

    hyh_addMessage('user', hyh_content, false);
    hyh_history.push({ role: 'user', content: hyh_content });

    hyh_chatInput.value = '';
    hyh_autoResize();
    hyh_setBusy(true);
    hyh_showTyping();

    fetch(hyh_apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [hyh_systemPrompt].concat(hyh_history),
        hyh_provider: hyh_providerSelect.value,
        temperature: 0.3
      })
    })
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] AI 聊天接口返回：', hyh_result);
        hyh_hideTyping();

        if (hyh_result.code !== 0) {
          hyh_addMessage('assistant', hyh_result.msg || 'AI 回复失败', true);
          return;
        }

        var hyh_reply = hyh_result.data.hyh_reply || '（AI 未返回内容）';
        hyh_history.push({ role: 'assistant', content: hyh_reply });
        hyh_addMessage('assistant', hyh_reply, false);

        if (hyh_result.data.hyh_model) {
          hyh_modelName.textContent =
            (hyh_result.data.hyh_provider_name || '') + ' · ' + hyh_result.data.hyh_model;
        }
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 请求 AI 聊天接口失败：', hyh_error);
        hyh_hideTyping();
        hyh_addMessage('assistant', '无法连接后端接口，请确认服务已启动', true);
      })
      .then(function () {
        hyh_setBusy(false);
        hyh_chatInput.focus();
      });
  }

  // 发送表单
  hyh_chatForm.addEventListener('submit', function (hyh_event) {
    hyh_event.preventDefault();
    hyh_send(hyh_chatInput.value);
  });

  // 输入框：Enter 发送，Shift + Enter 换行
  hyh_chatInput.addEventListener('keydown', function (hyh_event) {
    if (hyh_event.key === 'Enter' && !hyh_event.shiftKey) {
      hyh_event.preventDefault();
      hyh_send(hyh_chatInput.value);
    }
  });

  hyh_chatInput.addEventListener('input', hyh_autoResize);

  // 建议问题
  var hyh_hints = document.querySelectorAll('.hyh_chat-hint');
  Array.prototype.forEach.call(hyh_hints, function (hyh_btn) {
    hyh_btn.addEventListener('click', function () {
      hyh_send(hyh_btn.textContent);
    });
  });

  // 新对话
  hyh_chatClear.addEventListener('click', function () {
    hyh_history = [];
    hyh_chatLog.innerHTML = '';
    hyh_chatLog.appendChild(hyh_chatEmpty);
    hyh_toggleEmpty(true);
    hyh_chatInput.value = '';
    hyh_autoResize();
    hyh_chatInput.focus();
  });

  // 切换服务商（保留当前对话上下文，下一条消息即走新平台）
  hyh_providerSelect.addEventListener('change', function () {
    var hyh_selectedId = hyh_providerSelect.value;
    var hyh_target = null;
    hyh_providers.forEach(function (hyh_item) {
      if (hyh_item.hyh_id === hyh_selectedId) {
        hyh_target = hyh_item;
      }
    });

    if (hyh_target) {
      hyh_modelName.textContent = hyh_target.hyh_name + ' · ' + hyh_target.hyh_model;
      console.log('[hyh] 已切换服务商：', hyh_target);
    }
    hyh_chatInput.focus();
  });

  // 获取服务信息（模型名称与服务商列表）
  fetch(hyh_apiUrl)
    .then(function (hyh_response) {
      return hyh_response.json();
    })
    .then(function (hyh_result) {
      console.log('[hyh] AI 聊天服务信息：', hyh_result);
      if (hyh_result.code === 0) {
        hyh_modelName.textContent = hyh_result.data.hyh_provider_name + ' · ' + hyh_result.data.hyh_model;

        // 按后端返回结果渲染服务商下拉框
        if (Array.isArray(hyh_result.data.hyh_providers)) {
          hyh_providers = hyh_result.data.hyh_providers;
          hyh_providerSelect.innerHTML = '';
          hyh_providers.forEach(function (hyh_item) {
            var hyh_option = document.createElement('option');
            hyh_option.value = hyh_item.hyh_id;
            hyh_option.textContent = hyh_item.hyh_name;
            hyh_providerSelect.appendChild(hyh_option);
          });
          hyh_providerSelect.value = hyh_result.data.hyh_provider;
        }
      } else {
        hyh_modelName.textContent = '服务信息获取失败';
      }
    })
    .catch(function (hyh_error) {
      console.error('[hyh] 获取 AI 聊天服务信息失败：', hyh_error);
      hyh_modelName.textContent = '接口未连接';
    });

  hyh_chatInput.focus();
})();
