/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：语音识别页脚本（语音选择/试听、调用七牛转写接口、结果展示）
 */
(function () {
  'use strict';

  var hyh_apiBase = 'http://localhost:8519/api/asr';

  var hyh_apiLink = document.getElementById('hyh_api_link');
  var hyh_modelName = document.getElementById('hyh_model_name');

  var hyh_fileInput = document.getElementById('hyh_asr_file');
  var hyh_drop = document.getElementById('hyh_asr_drop');
  var hyh_placeholder = document.getElementById('hyh_asr_placeholder');
  var hyh_audioBox = document.getElementById('hyh_asr_audio_box');
  var hyh_audio = document.getElementById('hyh_asr_audio');
  var hyh_badge = document.getElementById('hyh_asr_badge');
  var hyh_selected = document.getElementById('hyh_asr_selected');

  var hyh_button = document.getElementById('hyh_asr_btn');
  var hyh_status = document.getElementById('hyh_asr_status');

  var hyh_resultPlaceholder = document.getElementById('hyh_asr_result_placeholder');
  var hyh_loading = document.getElementById('hyh_asr_loading');
  var hyh_resultBody = document.getElementById('hyh_asr_result_body');
  var hyh_text = document.getElementById('hyh_asr_text');
  var hyh_meta = document.getElementById('hyh_asr_meta');
  var hyh_copy = document.getElementById('hyh_asr_copy');

  var hyh_allowedExt = /\.(mp3|wav|m4a|aac|ogg|amr|flac|webm|mp4)$/i;
  var hyh_maxSize = 20 * 1024 * 1024;

  var hyh_picked = null;
  var hyh_previewUrl = null;
  var hyh_busy = false;
  var hyh_lastText = '';

  hyh_apiLink.textContent = hyh_apiBase;
  hyh_apiLink.href = hyh_apiBase;

  // ---------- 工具 ----------
  function hyh_formatSize(hyh_bytes) {
    if (hyh_bytes < 1024) {
      return hyh_bytes + ' B';
    }
    if (hyh_bytes < 1024 * 1024) {
      return (hyh_bytes / 1024).toFixed(1) + ' KB';
    }
    return (hyh_bytes / 1024 / 1024).toFixed(2) + ' MB';
  }

  function hyh_formatDuration(hyh_seconds) {
    if (!hyh_seconds || !isFinite(hyh_seconds)) {
      return '';
    }
    var hyh_total = Math.round(hyh_seconds);
    var hyh_minute = Math.floor(hyh_total / 60);
    var hyh_second = hyh_total % 60;
    return hyh_minute + ':' + (hyh_second < 10 ? '0' : '') + hyh_second;
  }

  function hyh_setStatus(hyh_message, hyh_type) {
    hyh_status.textContent = hyh_message || '';
    hyh_status.className = 'hyh_asr-status' + (hyh_type ? ' hyh_asr-status--' + hyh_type : '');
  }

  function hyh_setBusy(hyh_flag) {
    hyh_busy = hyh_flag;
    hyh_button.disabled = hyh_flag || !hyh_picked;
    hyh_button.textContent = hyh_flag ? '识别中…' : '开始识别';
  }

  function hyh_clearResult() {
    hyh_lastText = '';
    hyh_copy.disabled = true;
    hyh_resultBody.hidden = true;
    hyh_loading.hidden = true;
    hyh_resultPlaceholder.hidden = false;
    hyh_text.classList.remove('hyh_asr-text--error');
    hyh_text.textContent = '';
    hyh_meta.innerHTML = '';
  }

  function hyh_pickFile(hyh_file) {
    if (!hyh_file || hyh_busy) {
      return;
    }

    if (!hyh_allowedExt.test(hyh_file.name)) {
      hyh_setStatus('不支持的音频格式，仅支持 MP3 / WAV / M4A / AAC / OGG / AMR / FLAC', 'error');
      return;
    }

    if (hyh_file.size > hyh_maxSize) {
      hyh_setStatus('音频超过 20MB 大小限制', 'error');
      return;
    }

    if (hyh_previewUrl) {
      URL.revokeObjectURL(hyh_previewUrl);
      hyh_previewUrl = null;
    }

    hyh_previewUrl = URL.createObjectURL(hyh_file);
    hyh_picked = hyh_file;
    hyh_clearResult();

    hyh_placeholder.hidden = true;
    hyh_audioBox.hidden = false;
    hyh_audio.src = hyh_previewUrl;
    hyh_audio.onloadedmetadata = function () {
      hyh_badge.textContent =
        hyh_file.name +
        ' · ' +
        hyh_formatSize(hyh_file.size) +
        (hyh_formatDuration(hyh_audio.duration) ? ' · ' + hyh_formatDuration(hyh_audio.duration) : '');
    };
    hyh_badge.textContent = hyh_file.name + ' · ' + hyh_formatSize(hyh_file.size);

    hyh_selected.textContent = hyh_file.name + ' · ' + hyh_formatSize(hyh_file.size);

    hyh_button.disabled = false;
    hyh_setStatus('语音已就绪，点击“开始识别”', 'ok');
  }

  // ---------- 转写 ----------
  function hyh_transcribe() {
    if (!hyh_picked || hyh_busy) {
      return;
    }

    var hyh_formData = new FormData();
    hyh_formData.append('audio', hyh_picked, hyh_picked.name);

    hyh_setBusy(true);
    hyh_clearResult();
    hyh_resultPlaceholder.hidden = true;
    hyh_loading.hidden = false;
    hyh_setStatus('正在上传语音并调用识别模型…');

    fetch(hyh_apiBase + '/transcribe', {
      method: 'POST',
      body: hyh_formData
    })
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] 语音识别接口返回：', hyh_result);
        hyh_loading.hidden = true;

        if (hyh_result.code !== 0) {
          hyh_resultPlaceholder.hidden = true;
          hyh_resultBody.hidden = false;
          hyh_text.classList.add('hyh_asr-text--error');
          hyh_text.textContent = hyh_result.msg || '语音识别失败';
          hyh_setStatus(hyh_result.msg || '语音识别失败', 'error');
          return;
        }

        var hyh_data = hyh_result.data || {};
        hyh_lastText = hyh_data.hyh_text || '';

        hyh_resultPlaceholder.hidden = true;
        hyh_resultBody.hidden = false;
        hyh_text.classList.remove('hyh_asr-text--error');
        hyh_text.textContent = hyh_lastText;
        hyh_copy.disabled = !hyh_lastText;

        if (hyh_data.hyh_model) {
          hyh_modelName.textContent = hyh_data.hyh_model;
        }

        var hyh_chips = [];
        if (hyh_data.hyh_model) {
          hyh_chips.push('模型 ' + hyh_data.hyh_model);
        }
        if (hyh_data.hyh_usage && hyh_data.hyh_usage.seconds) {
          hyh_chips.push('音频 ' + Number(hyh_data.hyh_usage.seconds).toFixed(1) + ' 秒');
        }
        if (hyh_data.hyh_cost_ms) {
          hyh_chips.push('耗时 ' + (hyh_data.hyh_cost_ms / 1000).toFixed(2) + ' 秒');
        }
        if (hyh_lastText) {
          hyh_chips.push('共 ' + hyh_lastText.length + ' 字');
        }

        hyh_meta.innerHTML = '';
        hyh_chips.forEach(function (hyh_chip) {
          var hyh_span = document.createElement('span');
          hyh_span.textContent = hyh_chip;
          hyh_meta.appendChild(hyh_span);
        });

        hyh_setStatus('识别完成', 'ok');
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 请求语音识别接口失败：', hyh_error);
        hyh_loading.hidden = true;
        hyh_resultPlaceholder.hidden = true;
        hyh_resultBody.hidden = false;
        hyh_text.classList.add('hyh_asr-text--error');
        hyh_text.textContent = '无法连接语音识别接口，请稍后重试';
        hyh_setStatus('无法连接语音识别接口，请稍后重试', 'error');
      })
      .then(function () {
        hyh_setBusy(false);
      });
  }

  // ---------- 结果复制 ----------
  function hyh_copyResult() {
    if (!hyh_lastText) {
      return;
    }

    var hyh_done = function () {
      hyh_copy.textContent = '已复制';
      window.setTimeout(function () {
        hyh_copy.textContent = '复制';
      }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(hyh_lastText).then(hyh_done).catch(function () {
        hyh_copyFallback(hyh_done);
      });
    } else {
      hyh_copyFallback(hyh_done);
    }
  }

  function hyh_copyFallback(hyh_done) {
    var hyh_area = document.createElement('textarea');
    hyh_area.value = hyh_lastText;
    hyh_area.style.position = 'fixed';
    hyh_area.style.opacity = '0';
    document.body.appendChild(hyh_area);
    hyh_area.select();
    try {
      document.execCommand('copy');
      hyh_done();
    } catch (hyh_error) {
      console.error('[hyh] 复制失败：', hyh_error);
    }
    document.body.removeChild(hyh_area);
  }

  // ---------- 服务信息 ----------
  function hyh_loadInfo() {
    fetch(hyh_apiBase)
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] 语音识别服务信息：', hyh_result);
        if (hyh_result.code === 0 && hyh_result.data.hyh_model) {
          hyh_modelName.textContent = hyh_result.data.hyh_model;
        } else {
          hyh_modelName.textContent = '接口未连接';
        }
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 获取语音识别服务信息失败：', hyh_error);
        hyh_modelName.textContent = '接口未连接';
      });
  }

  // ---------- 事件绑定 ----------
  hyh_drop.addEventListener('click', function (hyh_event) {
    // 点击试听控件时不触发文件选择
    if (hyh_event.target.closest('.hyh_asr-audio')) {
      return;
    }
    hyh_fileInput.click();
  });

  hyh_fileInput.addEventListener('change', function () {
    hyh_pickFile(hyh_fileInput.files && hyh_fileInput.files[0]);
    hyh_fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach(function (hyh_name) {
    hyh_drop.addEventListener(hyh_name, function (hyh_event) {
      hyh_event.preventDefault();
      hyh_drop.classList.add('hyh_asr-drop--over');
    });
  });

  ['dragleave', 'drop'].forEach(function (hyh_name) {
    hyh_drop.addEventListener(hyh_name, function (hyh_event) {
      hyh_event.preventDefault();
      hyh_drop.classList.remove('hyh_asr-drop--over');
    });
  });

  hyh_drop.addEventListener('drop', function (hyh_event) {
    var hyh_files = hyh_event.dataTransfer && hyh_event.dataTransfer.files;
    if (hyh_files && hyh_files.length > 0) {
      hyh_pickFile(hyh_files[0]);
    }
  });

  hyh_button.addEventListener('click', hyh_transcribe);
  hyh_copy.addEventListener('click', hyh_copyResult);

  // ---------- 初始化 ----------
  hyh_loadInfo();
})();
