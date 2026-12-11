/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 功能：首页脚本（检测后端服务状态，数据输出到浏览器控制台）
 */
(function () {
  'use strict';

  var hyh_statusBox = document.getElementById('hyh_status');
  var hyh_statusText = document.getElementById('hyh_status-text');

  function hyh_setStatus(hyh_state, hyh_text) {
    if (!hyh_statusBox || !hyh_statusText) {
      return;
    }
    hyh_statusBox.classList.remove('hyh_status--ok', 'hyh_status--error');
    if (hyh_state === 'ok') {
      hyh_statusBox.classList.add('hyh_status--ok');
    } else if (hyh_state === 'error') {
      hyh_statusBox.classList.add('hyh_status--error');
    }
    hyh_statusText.textContent = hyh_text;
  }

  fetch('http://localhost:8519/api/health')
    .then(function (hyh_response) {
      return hyh_response.json();
    })
    .then(function (hyh_result) {
      console.log('[hyh] 后端响应：', hyh_result);
      if (hyh_result.code === 0) {
        hyh_setStatus('ok', '后端服务正常');
      } else {
        hyh_setStatus('error', hyh_result.msg || '后端返回异常');
      }
    })
    .catch(function (hyh_error) {
      console.error('[hyh] 无法连接后端服务：', hyh_error);
      hyh_setStatus('error', '后端未启动');
    });
})();
