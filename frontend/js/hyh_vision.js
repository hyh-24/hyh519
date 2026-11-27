/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-25 | 大模型：DeepSeek-V4.1-Flash
 * 功能：图像识别页脚本（图片选择/压缩/预览、调用识别接口、结果展示）
 */
(function () {
  'use strict';

  var hyh_apiBase = 'http://localhost:8519/api/vision';

  var hyh_apiLink = document.getElementById('hyh_api_link');
  var hyh_modelName = document.getElementById('hyh_model_name');

  var hyh_fileInput = document.getElementById('hyh_vision_file');
  var hyh_drop = document.getElementById('hyh_vision_drop');
  var hyh_placeholder = document.getElementById('hyh_vision_placeholder');
  var hyh_img = document.getElementById('hyh_vision_img');
  var hyh_badge = document.getElementById('hyh_vision_badge');
  var hyh_selected = document.getElementById('hyh_vision_selected');

  var hyh_prompt = document.getElementById('hyh_vision_prompt');
  var hyh_button = document.getElementById('hyh_vision_btn');
  var hyh_status = document.getElementById('hyh_vision_status');

  var hyh_resultPlaceholder = document.getElementById('hyh_vision_result_placeholder');
  var hyh_loading = document.getElementById('hyh_vision_loading');
  var hyh_resultBody = document.getElementById('hyh_vision_result_body');
  var hyh_desc = document.getElementById('hyh_vision_desc');
  var hyh_meta = document.getElementById('hyh_vision_meta');
  var hyh_copy = document.getElementById('hyh_vision_copy');

  var hyh_allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  var hyh_maxSize = 10 * 1024 * 1024;

  var hyh_picked = null;
  var hyh_previewUrl = null;
  var hyh_busy = false;
  var hyh_lastDescription = '';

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

  function hyh_setStatus(hyh_text, hyh_type) {
    hyh_status.textContent = hyh_text || '';
    hyh_status.className = 'hyh_vision-status' + (hyh_type ? ' hyh_vision-status--' + hyh_type : '');
  }

  function hyh_setBusy(hyh_flag) {
    hyh_busy = hyh_flag;
    hyh_button.disabled = hyh_flag || !hyh_picked;
    hyh_button.textContent = hyh_flag ? '识别中…' : '开始识别';
  }

  function hyh_clearResult() {
    hyh_lastDescription = '';
    hyh_copy.disabled = true;
    hyh_resultBody.hidden = true;
    hyh_loading.hidden = true;
    hyh_resultPlaceholder.hidden = false;
    hyh_desc.classList.remove('hyh_vision-desc--error');
    hyh_desc.textContent = '';
    hyh_meta.innerHTML = '';
  }

  // 压缩图片：最长边 1600px、JPEG 质量 0.86，减小请求体积
  function hyh_prepareFile(hyh_file) {
    return new Promise(function (hyh_resolve) {
      const hyh_url = URL.createObjectURL(hyh_file);
      const hyh_image = new Image();

      hyh_image.onload = function () {
        const hyh_width = hyh_image.naturalWidth || 1;
        const hyh_height = hyh_image.naturalHeight || 1;
        const hyh_scale = Math.min(1, 1600 / Math.max(hyh_width, hyh_height));
        const hyh_needCompress = hyh_scale < 1 || hyh_file.size > 1.5 * 1024 * 1024;

        if (!hyh_needCompress) {
          hyh_resolve({
            hyh_blob: hyh_file,
            hyh_name: hyh_file.name,
            hyh_size: hyh_file.size,
            hyh_width: hyh_width,
            hyh_height: hyh_height,
            hyh_url: hyh_url,
            hyh_compressed: false
          });
          return;
        }

        const hyh_canvas = document.createElement('canvas');
        hyh_canvas.width = Math.max(1, Math.round(hyh_width * hyh_scale));
        hyh_canvas.height = Math.max(1, Math.round(hyh_height * hyh_scale));

        const hyh_context = hyh_canvas.getContext('2d');
        hyh_context.fillStyle = '#ffffff';
        hyh_context.fillRect(0, 0, hyh_canvas.width, hyh_canvas.height);
        hyh_context.drawImage(hyh_image, 0, 0, hyh_canvas.width, hyh_canvas.height);

        hyh_canvas.toBlob(
          function (hyh_blob) {
            if (!hyh_blob) {
              hyh_resolve({
                hyh_blob: hyh_file,
                hyh_name: hyh_file.name,
                hyh_size: hyh_file.size,
                hyh_width: hyh_width,
                hyh_height: hyh_height,
                hyh_url: hyh_url,
                hyh_compressed: false
              });
              return;
            }
            hyh_resolve({
              hyh_blob: hyh_blob,
              hyh_name: hyh_file.name.replace(/\.[^.]+$/, '') + '.jpg',
              hyh_size: hyh_blob.size,
              hyh_width: hyh_canvas.width,
              hyh_height: hyh_canvas.height,
              hyh_url: hyh_url,
              hyh_compressed: true
            });
          },
          'image/jpeg',
          0.86
        );
      };

      hyh_image.onerror = function () {
        hyh_resolve({
          hyh_blob: hyh_file,
          hyh_name: hyh_file.name,
          hyh_size: hyh_file.size,
          hyh_width: 0,
          hyh_height: 0,
          hyh_url: hyh_url,
          hyh_compressed: false
        });
      };

      hyh_image.src = hyh_url;
    });
  }

  // ---------- 选择图片 ----------
  function hyh_pickImage(hyh_file) {
    if (!hyh_file || hyh_busy) {
      return;
    }

    const hyh_typeOk =
      hyh_allowedTypes.indexOf(hyh_file.type) !== -1 || /\.(jpe?g|png|webp|gif)$/i.test(hyh_file.name);
    if (!hyh_typeOk) {
      hyh_setStatus('不支持的图片格式，仅支持 JPG / PNG / WEBP / GIF', 'error');
      return;
    }

    if (hyh_file.size > hyh_maxSize) {
      hyh_setStatus('图片超过 10MB 大小限制', 'error');
      return;
    }

    if (hyh_previewUrl) {
      URL.revokeObjectURL(hyh_previewUrl);
      hyh_previewUrl = null;
    }

    hyh_picked = null;
    hyh_button.disabled = true;
    hyh_setStatus('正在读取图片…');
    hyh_clearResult();

    hyh_prepareFile(hyh_file).then(function (hyh_prepared) {
      hyh_picked = hyh_prepared;
      hyh_previewUrl = hyh_prepared.hyh_url;

      hyh_img.src = hyh_prepared.hyh_url;
      hyh_img.hidden = false;
      hyh_placeholder.hidden = true;

      hyh_badge.hidden = false;
      hyh_badge.textContent = hyh_prepared.hyh_name + ' · ' + hyh_formatSize(hyh_prepared.hyh_size);

      hyh_selected.textContent =
        hyh_prepared.hyh_name +
        ' · ' +
        (hyh_prepared.hyh_width || '-') +
        '×' +
        (hyh_prepared.hyh_height || '-') +
        ' · ' +
        hyh_formatSize(hyh_prepared.hyh_size) +
        (hyh_prepared.hyh_compressed ? '（已自动压缩）' : '');

      hyh_button.disabled = false;
      hyh_setStatus('图片已就绪，点击“开始识别”', 'ok');
    });
  }

  // ---------- 识别 ----------
  function hyh_analyze() {
    if (!hyh_picked || hyh_busy) {
      return;
    }

    const hyh_formData = new FormData();
    hyh_formData.append('image', hyh_picked.hyh_blob, hyh_picked.hyh_name);
    hyh_formData.append('prompt', hyh_prompt.value.trim());

    hyh_setBusy(true);
    hyh_clearResult();
    hyh_resultPlaceholder.hidden = true;
    hyh_loading.hidden = false;
    hyh_setStatus('正在上传图片并调用视觉模型…');

    fetch(hyh_apiBase + '/analyze', {
      method: 'POST',
      body: hyh_formData
    })
      .then(function (hyh_response) {
        return hyh_response.json();
      })
      .then(function (hyh_result) {
        console.log('[hyh] 图像识别接口返回：', hyh_result);
        hyh_loading.hidden = true;

        if (hyh_result.code !== 0) {
          hyh_resultPlaceholder.hidden = true;
          hyh_resultBody.hidden = false;
          hyh_desc.classList.add('hyh_vision-desc--error');
          hyh_desc.textContent = hyh_result.msg || '图像识别失败';
          hyh_setStatus(hyh_result.msg || '图像识别失败', 'error');
          return;
        }

        const hyh_data = hyh_result.data || {};
        hyh_lastDescription = hyh_data.hyh_description || '';

        hyh_resultPlaceholder.hidden = true;
        hyh_resultBody.hidden = false;
        hyh_desc.classList.remove('hyh_vision-desc--error');
        hyh_desc.textContent = hyh_lastDescription;
        hyh_copy.disabled = !hyh_lastDescription;

        if (hyh_data.hyh_model) {
          hyh_modelName.textContent = hyh_data.hyh_model;
        }

        const hyh_chips = [];
        if (hyh_data.hyh_model) {
          hyh_chips.push('模型 ' + hyh_data.hyh_model);
        }
        if (hyh_data.hyh_cost_ms) {
          hyh_chips.push('耗时 ' + (hyh_data.hyh_cost_ms / 1000).toFixed(2) + ' 秒');
        }
        if (hyh_data.hyh_usage && hyh_data.hyh_usage.total_tokens) {
          hyh_chips.push('消耗 ' + hyh_data.hyh_usage.total_tokens + ' tokens');
        }
        if (hyh_data.hyh_image) {
          hyh_chips.push(
            '图片 ' +
              (hyh_data.hyh_image.hyh_name || '') +
              ' · ' +
              hyh_formatSize(hyh_data.hyh_image.hyh_size || 0)
          );
        }

        hyh_meta.innerHTML = '';
        hyh_chips.forEach(function (hyh_text) {
          const hyh_span = document.createElement('span');
          hyh_span.textContent = hyh_text;
          hyh_meta.appendChild(hyh_span);
        });

        hyh_setStatus('识别完成', 'ok');
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 请求图像识别接口失败：', hyh_error);
        hyh_loading.hidden = true;
        hyh_resultPlaceholder.hidden = true;
        hyh_resultBody.hidden = false;
        hyh_desc.classList.add('hyh_vision-desc--error');
        hyh_desc.textContent = '无法连接图像识别接口，请稍后重试';
        hyh_setStatus('无法连接图像识别接口，请稍后重试', 'error');
      })
      .then(function () {
        hyh_setBusy(false);
      });
  }

  // ---------- 结果复制 ----------
  function hyh_copyResult() {
    if (!hyh_lastDescription) {
      return;
    }

    const hyh_done = function () {
      hyh_copy.textContent = '已复制';
      window.setTimeout(function () {
        hyh_copy.textContent = '复制';
      }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(hyh_lastDescription).then(hyh_done).catch(function () {
        hyh_copyFallback(hyh_done);
      });
    } else {
      hyh_copyFallback(hyh_done);
    }
  }

  function hyh_copyFallback(hyh_done) {
    const hyh_area = document.createElement('textarea');
    hyh_area.value = hyh_lastDescription;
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
        console.log('[hyh] 图像识别服务信息：', hyh_result);
        if (hyh_result.code === 0 && hyh_result.data.hyh_model) {
          hyh_modelName.textContent = hyh_result.data.hyh_model;
        } else {
          hyh_modelName.textContent = '接口未连接';
        }
      })
      .catch(function (hyh_error) {
        console.error('[hyh] 获取图像识别服务信息失败：', hyh_error);
        hyh_modelName.textContent = '接口未连接';
      });
  }

  // ---------- 事件绑定 ----------
  hyh_fileInput.addEventListener('change', function () {
    hyh_pickImage(hyh_fileInput.files && hyh_fileInput.files[0]);
    hyh_fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach(function (hyh_name) {
    hyh_drop.addEventListener(hyh_name, function (hyh_event) {
      hyh_event.preventDefault();
      hyh_drop.classList.add('hyh_vision-preview--over');
    });
  });

  ['dragleave', 'drop'].forEach(function (hyh_name) {
    hyh_drop.addEventListener(hyh_name, function (hyh_event) {
      hyh_event.preventDefault();
      hyh_drop.classList.remove('hyh_vision-preview--over');
    });
  });

  hyh_drop.addEventListener('drop', function (hyh_event) {
    const hyh_files = hyh_event.dataTransfer && hyh_event.dataTransfer.files;
    if (hyh_files && hyh_files.length > 0) {
      hyh_pickImage(hyh_files[0]);
    }
  });

  hyh_button.addEventListener('click', hyh_analyze);
  hyh_copy.addEventListener('click', hyh_copyResult);

  const hyh_presets = document.querySelectorAll('.hyh_vision-preset');
  Array.prototype.forEach.call(hyh_presets, function (hyh_preset) {
    hyh_preset.addEventListener('click', function () {
      Array.prototype.forEach.call(hyh_presets, function (hyh_item) {
        hyh_item.classList.remove('hyh_vision-preset--active');
      });
      hyh_preset.classList.add('hyh_vision-preset--active');

      const hyh_mode = hyh_preset.getAttribute('data-prompt');
      if (hyh_mode === 'brief') {
        hyh_prompt.value = '请用不超过 80 字概括这张图片的主要内容。';
      } else if (hyh_mode === 'text') {
        hyh_prompt.value = '请识别并原样输出图片中的所有文字，保持原有顺序；如果没有文字请说明。';
      } else {
        hyh_prompt.value =
          '请用中文详细描述这张图片：包括主要对象、场景、动作、颜色与构图；如果图片中包含文字，请原样列出文字内容。';
      }
    });
  });

  // ---------- 初始化 ----------
  hyh_loadInfo();
})();
