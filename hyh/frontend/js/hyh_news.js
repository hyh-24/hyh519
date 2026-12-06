/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 功能：科技新闻列表页脚本（调用后端接口，渲染新闻卡片，状态输出到控制台）
 */
(function () {
  'use strict';

  var hyh_apiLink = document.getElementById('hyh_api_link');
  var hyh_apiCount = document.getElementById('hyh_api_count');
  var hyh_newsList = document.getElementById('hyh_news_list');
  var hyh_newsState = document.getElementById('hyh_news_state');

  var hyh_apiUrl = 'http://localhost:8519/api/news';

  // 展示后端接口完整链接
  hyh_apiLink.textContent = hyh_apiUrl;
  hyh_apiLink.href = hyh_apiUrl;

  // 显示状态文字
  function hyh_showState(hyh_text, hyh_isError) {
    hyh_newsList.innerHTML = '';
    var hyh_p = document.createElement('p');
    hyh_p.className = 'hyh_news-state' + (hyh_isError ? ' hyh_news-state--error' : '');
    hyh_p.textContent = hyh_text;
    hyh_newsList.appendChild(hyh_p);
  }

  // 创建单条新闻卡片
  function hyh_createItem(hyh_news) {
    var hyh_item = document.createElement('article');
    hyh_item.className = 'hyh_news-item';

    var hyh_title = document.createElement('h2');
    hyh_title.className = 'hyh_news-title';
    hyh_title.textContent = hyh_news.hyh_title;

    var hyh_summary = document.createElement('p');
    hyh_summary.className = 'hyh_news-summary';
    hyh_summary.textContent = hyh_news.hyh_summary;

    var hyh_meta = document.createElement('div');
    hyh_meta.className = 'hyh_news-meta';
    var hyh_source = document.createElement('span');
    hyh_source.textContent = '来源：' + hyh_news.hyh_source;
    var hyh_time = document.createElement('span');
    hyh_time.textContent = '发布于 ' + hyh_news.hyh_publish_time;
    hyh_meta.appendChild(hyh_source);
    hyh_meta.appendChild(hyh_time);

    hyh_item.appendChild(hyh_title);
    hyh_item.appendChild(hyh_summary);
    hyh_item.appendChild(hyh_meta);

    return hyh_item;
  }

  // 请求新闻列表
  fetch(hyh_apiUrl)
    .then(function (hyh_response) {
      return hyh_response.json();
    })
    .then(function (hyh_result) {
      console.log('[hyh] 新闻列表接口返回：', hyh_result);

      if (hyh_result.code !== 0) {
        hyh_apiCount.textContent = '加载失败';
        hyh_showState(hyh_result.msg || '新闻数据加载失败', true);
        return;
      }

      var hyh_list = hyh_result.data.hyh_list || [];
      hyh_apiCount.textContent = '共 ' + hyh_result.data.hyh_total + ' 条';

      if (hyh_list.length === 0) {
        hyh_showState('暂无新闻数据', false);
        return;
      }

      hyh_newsList.innerHTML = '';
      hyh_list.forEach(function (hyh_news) {
        hyh_newsList.appendChild(hyh_createItem(hyh_news));
      });
    })
    .catch(function (hyh_error) {
      console.error('[hyh] 请求新闻列表接口失败：', hyh_error);
      hyh_apiCount.textContent = '加载失败';
      hyh_showState('无法请求后端接口，请确认服务已启动', true);
    });
})();
