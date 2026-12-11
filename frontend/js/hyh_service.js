/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：在线客服页脚本（调用七牛云 AI 客服接口，多轮对话，状态输出到控制台）
 */
(function () {
  'use strict';

  var hyh_apiLink = document.getElementById('hyh_api_link');
  var hyh_modelName = document.getElementById('hyh_model_name');
  var hyh_serviceLog = document.getElementById('hyh_service_log');
  var hyh_serviceForm = document.getElementById('hyh_service_form');
  var hyh_serviceInput = document.getElementById('hyh_service_input');
  var hyh_serviceSend = document.getElementById('hyh_service_send');
  var hyh_serviceClear = document.getElementById('hyh_service_clear');
  var hyh_factTime = document.getElementById('hyh_fact_time');
  var hyh_factHotline = document.getElementById('hyh_fact_hotline');
  var hyh_workTime = document.getElementById('hyh_work_time');

  var hyh_apiUrl = 'http://localhost:8519/api/service';

  var hyh_greeting =
    '您好，我是客服小七，很高兴为您服务。请问有什么可以帮您？您可以直接描述问题，或点击右侧常见问题快速咨询。';

  // 对话上下文（仅 user / assistant）
  var hyh_history = [];
  var hyh_busy = false;

  hyh_apiLink.textContent = hyh_apiUrl;
  hyh_apiLink.href = hyh_apiUrl;

  // 滚动到底部
  function hyh_scrollBottom() {
    hyh_serviceLog.scrollTop = hyh_serviceLog.scrollHeight;
  }

  // 创建一条消息
  function hyh_addMessage(hyh_role, hyh_text, hyh_error) {
    var hyh_msg = document.createElement('div');
    hyh_msg.className = 'hyh_chat-msg hyh_chat-msg--' + hyh_role + (hyh_error ? ' hyh_chat-msg--error' : '');

    var hyh_roleLabel = document.createElement('span');
    hyh_roleLabel.className = 'hyh_chat-role';
    hyh_roleLabel.textContent = hyh_role === 'user' ? '我' : '客服小七';

    var hyh_bubble = document.createElement('div');
    hyh_bubble.className = 'hyh_chat-bubble';
    hyh_bubble.textContent = hyh_text;

    hyh_msg.appendChild(hyh_roleLabel);
    hyh_msg.appendChild(hyh_bubble);
    hyh_serviceLog.appendChild(hyh_msg);

    hyh_scrollBottom();
    return hyh_msg;
  }

  // 重置对话（保留开场白）
  function hyh_resetChat() {
    hyh_history = [];
    hyh_serviceLog.innerHTML = '';
    hyh_addMessage('assistant', hyh_greeting, false);
  }

  // 正在输入提示
  function hyh_showTyping() {
    var hyh_typing = document.createElement('div');
    hyh_typing.className = 'hyh_chat-msg hyh_chat-msg--assistant';
    hyh_typing.id = 'hyh_service_typing';

    var hyh_roleLabel = document.createElement('span');
    hyh_roleLabel.className = 'hyh_chat-role';
    hyh_roleLabel.textContent = '客服小七';

    var hyh_bubble = document.createElement('div');
    hyh_bubble.className = 'hyh_chat-bubble hyh_chat-typing';
    hyh_bubble.innerHTML = '<i></i><i></i><i></i>';

    hyh_typing.appendChild(hyh_roleLabel);
    hyh_typing.appendChild(hyh_bubble);
    hyh_serviceLog.appendChild(hyh_typing);

    hyh_scrollBottom();
  }

  function hyh_hideTyping() {
    var hyh_typing = document.getElementById('hyh_service_typing');
    if (hyh_typing) {
      hyh_typing.parentNode.removeChild(hyh_typing);
    }
  }

  // 发送状态
  function hyh_setBusy(hyh_busyFlag) {
    hyh_busy = hyh_busyFlag;
    hyh_serviceSend.disabled = hyh_busyFlag;
    hyh_serviceSend.textContent = hyh_busyFlag ? '回复中…' : '发送';
  }

  // 输入框自适应高度
  function hyh_autoResize() {
    hyh_serviceInput.style.height = 'auto';
    hyh_serviceInput.style.height = Math.min(hyh_serviceInput.scrollHeight, 150) + 'px';
  }

  // 发送咨询
  function hyh_send(hyh_text) {
    var hyh_content = hyh_text.trim();
    if (!hyh_content || hyh_busy) {
      return;
    }

    hyh_addMessage('user', hyh_content, false);
    hyh_history.push({ role: 'user', content: hyh_content });

    hyh_serviceInput.value = '';
    hyh_autoResize();
    hyh_setBusy(true);
    hyh_showTyping();

    fetch(hyh_apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: hyh_history })
    })
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] 在线客服接口返回：', hyh_result);
        hyh_hideTyping();

        if (hyh_result.code !== 0) {
          hyh_addMessage('assistant', hyh_result.msg || '客服暂时无法回复', true);
          return;
        }

        var hyh_reply = hyh_result.data.hyh_reply || '（客服未返回内容）';
        hyh_history.push({ role: 'assistant', content: hyh_reply });
        hyh_addMessage('assistant', hyh_reply, false);

        if (hyh_result.data.hyh_model) {
          hyh_modelName.textContent = hyh_result.data.hyh_model;
        }
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 请求在线客服接口失败：', hyh_error);
        hyh_hideTyping();
        hyh_addMessage('assistant', '无法连接客服接口，请稍后重试或联系人工客服', true);
      })
      .then(function () {
        hyh_setBusy(false);
        hyh_serviceInput.focus();
      });
  }

  hyh_serviceForm.addEventListener('submit', function (hyh_event) {
    hyh_event.preventDefault();
    hyh_send(hyh_serviceInput.value);
  });

  hyh_serviceInput.addEventListener('keydown', function (hyh_event) {
    if (hyh_event.key === 'Enter' && !hyh_event.shiftKey) {
      hyh_event.preventDefault();
      hyh_send(hyh_serviceInput.value);
    }
  });

  hyh_serviceInput.addEventListener('input', hyh_autoResize);

  // 常见问题
  var hyh_faqButtons = document.querySelectorAll('.hyh_service-faqs .hyh_chat-hint');
  Array.prototype.forEach.call(hyh_faqButtons, function (hyh_btn) {
    hyh_btn.addEventListener('click', function () {
      hyh_send(hyh_btn.textContent);
    });
  });

  // 新对话
  hyh_serviceClear.addEventListener('click', function () {
    hyh_resetChat();
    hyh_serviceInput.value = '';
    hyh_autoResize();
    hyh_serviceInput.focus();
  });

  // 获取客服服务信息
  fetch(hyh_apiUrl)
    .then(function (hyh_response) {
      return hyh_response.json();
    })
    .then(function (hyh_result) {
      console.log('[hyh] 在线客服服务信息：', hyh_result);
      if (hyh_result.code === 0) {
        hyh_modelName.textContent = hyh_result.data.hyh_model;
        if (hyh_result.data.hyh_work_time) {
          hyh_factTime.textContent = hyh_result.data.hyh_work_time;
          hyh_workTime.textContent = hyh_result.data.hyh_work_time;
        }
        if (hyh_result.data.hyh_hotline) {
          hyh_factHotline.textContent = hyh_result.data.hyh_hotline;
        }
      } else {
        hyh_modelName.textContent = '服务信息获取失败';
      }
    })
    .catch(function (hyh_error) {
      console.error('[hyh] 获取在线客服服务信息失败：', hyh_error);
      hyh_modelName.textContent = '接口未连接';
    });

  hyh_resetChat();
  hyh_serviceInput.focus();
})();
