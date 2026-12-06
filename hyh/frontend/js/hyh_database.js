/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 功能：数据库连接测试页脚本（预填默认账号、提交连接、展示成功/失败提示）
 */
(function () {
  'use strict';

  var hyh_form = document.getElementById('hyh_db_form');
  var hyh_userInput = document.getElementById('hyh_user');
  var hyh_passwordInput = document.getElementById('hyh_password');
  var hyh_toggleBtn = document.getElementById('hyh_password_toggle');
  var hyh_submitBtn = document.getElementById('hyh_submit');

  var hyh_resultBox = document.getElementById('hyh_result');
  var hyh_resultIcon = document.getElementById('hyh_result_icon');
  var hyh_resultTitle = document.getElementById('hyh_result_title');
  var hyh_resultDesc = document.getElementById('hyh_result_desc');

  if (!hyh_form) {
    return;
  }

  // 展示连接结果提示
  function hyh_showResult(hyh_type, hyh_title, hyh_desc) {
    hyh_resultBox.hidden = false;
    hyh_resultBox.classList.remove('hyh_result--ok', 'hyh_result--error');
    hyh_resultBox.classList.add(hyh_type === 'ok' ? 'hyh_result--ok' : 'hyh_result--error');
    hyh_resultIcon.textContent = hyh_type === 'ok' ? '✓' : '!';
    hyh_resultTitle.textContent = hyh_title;
    hyh_resultDesc.textContent = hyh_desc || '';
  }

  // 读取后端 .env 中的默认账号密码并预填
  fetch('http://localhost:8519/api/db/defaults')
    .then(function (hyh_response) {
      return hyh_response.json();
    })
    .then(function (hyh_result) {
      console.log('[hyh] 默认数据库配置：', hyh_result);
      if (hyh_result.code === 0 && hyh_result.data) {
        hyh_userInput.value = hyh_result.data.hyh_user || '';
        hyh_passwordInput.value = hyh_result.data.hyh_password || '';
      }
    })
    .catch(function (hyh_error) {
      console.error('[hyh] 获取默认数据库配置失败：', hyh_error);
    });

  // 密码显示/隐藏
  hyh_toggleBtn.addEventListener('click', function () {
    var hyh_isPassword = hyh_passwordInput.type === 'password';
    hyh_passwordInput.type = hyh_isPassword ? 'text' : 'password';
    hyh_toggleBtn.textContent = hyh_isPassword ? '隐藏' : '显示';
  });

  // 提交连接测试
  hyh_form.addEventListener('submit', function (hyh_event) {
    hyh_event.preventDefault();

    var hyh_user = hyh_userInput.value.trim();
    var hyh_password = hyh_passwordInput.value;

    if (!hyh_user) {
      hyh_showResult('error', '连接失败', '请输入数据库用户名');
      return;
    }

    hyh_submitBtn.disabled = true;
    hyh_submitBtn.textContent = '连接中…';

    fetch('http://localhost:8519/api/db/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user: hyh_user, password: hyh_password })
    })
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        if (hyh_result.code === 0) {
          console.log('[hyh] 数据库连接成功：', hyh_result);
          hyh_showResult(
            'ok',
            '连接成功',
            '主机 ' + hyh_result.data.hyh_host + ' · MySQL 版本 ' + hyh_result.data.hyh_version
          );
        } else {
          console.error('[hyh] 数据库连接失败：', hyh_result);
          hyh_showResult('error', '连接失败', hyh_result.msg);
        }
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 请求后端接口出错：', hyh_error);
        hyh_showResult('error', '连接失败', '无法请求后端服务，请确认服务已启动');
      })
      .then(function () {
        hyh_submitBtn.disabled = false;
        hyh_submitBtn.textContent = '连接数据库';
      });
  });
})();
