/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 功能：图文列表页脚本（调用后端接口，渲染图文卡片，数据输出到控制台）
 */
(function () {
  'use strict';

  var hyh_apiLink = document.getElementById('hyh_api_link');
  var hyh_apiCount = document.getElementById('hyh_api_count');
  var hyh_galleryList = document.getElementById('hyh_gallery_list');

  var hyh_apiUrl = 'http://localhost:8519/api/gallery';

  // 展示后端接口完整链接
  hyh_apiLink.textContent = hyh_apiUrl;
  hyh_apiLink.href = hyh_apiUrl;

  // 显示状态文字
  function hyh_showState(hyh_text, hyh_isError) {
    hyh_galleryList.innerHTML = '';
    var hyh_p = document.createElement('p');
    hyh_p.className = 'hyh_gallery-state' + (hyh_isError ? ' hyh_gallery-state--error' : '');
    hyh_p.textContent = hyh_text;
    hyh_galleryList.appendChild(hyh_p);
  }

  // 创建单条图文卡片
  function hyh_createCard(hyh_item) {
    var hyh_card = document.createElement('article');
    hyh_card.className = 'hyh_gallery-card';

    var hyh_figure = document.createElement('div');
    hyh_figure.className = 'hyh_gallery-figure';

    var hyh_img = document.createElement('img');
    hyh_img.className = 'hyh_gallery-img';
    hyh_img.src = hyh_item.hyh_img;
    hyh_img.alt = hyh_item.hyh_title;
    hyh_img.loading = 'lazy';
    hyh_img.addEventListener('error', function () {
      hyh_img.classList.add('hyh_gallery-img--error');
    });
    hyh_figure.appendChild(hyh_img);

    var hyh_body = document.createElement('div');
    hyh_body.className = 'hyh_gallery-body';

    var hyh_title = document.createElement('h2');
    hyh_title.className = 'hyh_gallery-title';
    hyh_title.textContent = hyh_item.hyh_title;

    var hyh_desc = document.createElement('p');
    hyh_desc.className = 'hyh_gallery-desc';
    hyh_desc.textContent = hyh_item.hyh_desc;

    var hyh_time = document.createElement('p');
    hyh_time.className = 'hyh_gallery-time';
    hyh_time.textContent = '发布于 ' + hyh_item.hyh_publish_time;

    hyh_body.appendChild(hyh_title);
    hyh_body.appendChild(hyh_desc);
    hyh_body.appendChild(hyh_time);

    hyh_card.appendChild(hyh_figure);
    hyh_card.appendChild(hyh_body);

    return hyh_card;
  }

  // 请求图文列表
  fetch(hyh_apiUrl)
    .then(function (hyh_response) {
      return hyh_response.json();
    })
    .then(function (hyh_result) {
      console.log('[hyh] 图文列表接口返回：', hyh_result);

      if (hyh_result.code !== 0) {
        hyh_apiCount.textContent = '加载失败';
        hyh_showState(hyh_result.msg || '图文数据加载失败', true);
        return;
      }

      var hyh_list = hyh_result.data.hyh_list || [];
      hyh_apiCount.textContent = '共 ' + hyh_result.data.hyh_total + ' 条';

      if (hyh_list.length === 0) {
        hyh_showState('暂无图文数据', false);
        return;
      }

      hyh_galleryList.innerHTML = '';
      hyh_list.forEach(function (hyh_item) {
        hyh_galleryList.appendChild(hyh_createCard(hyh_item));
      });
    })
    .catch(function (hyh_error) {
      console.error('[hyh] 请求图文列表接口失败：', hyh_error);
      hyh_apiCount.textContent = '加载失败';
      hyh_showState('无法请求后端接口，请确认服务已启动', true);
    });
})();
