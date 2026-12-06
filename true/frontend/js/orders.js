/* 订单页：按状态筛选 + 分页加载 */
(function (global) {
  'use strict';

  var Api = global.ZZApi;
  var U = global.ZZUtil;

  var TABS = [
    { value: '', label: '全部订单' },
    { value: 'pending_payment', label: '待付款' },
    { value: 'paid', label: '待发货' },
    { value: 'shipped', label: '待收货' },
    { value: 'completed', label: '已完成' }
  ];

  var PAGE_SIZE = 10;

  var state = {
    status: '',
    offset: 0,
    limit: PAGE_SIZE,
    total: 0,
    loading: false,
    ended: false
  };

  var dom = {};

  function init() {
    dom.tabs = document.getElementById('order-tabs');
    dom.list = document.getElementById('order-list');
    dom.empty = document.getElementById('order-empty');
    dom.loadMore = document.getElementById('order-load-more');
    dom.count = document.getElementById('order-count');

    renderTabs();
    bindTabs();

    dom.loadMore.addEventListener('click', function () {
      fetchPage(false);
    });

    reload();
  }

  function renderTabs() {
    dom.tabs.innerHTML = TABS.map(function (tab) {
      return '<button type="button" class="tab' + (tab.value === state.status ? ' is-active' : '') +
        '" data-value="' + tab.value + '">' + tab.label + '</button>';
    }).join('');
  }

  function bindTabs() {
    dom.tabs.addEventListener('click', function (event) {
      var tab = event.target.closest('.tab');
      if (!tab || tab.classList.contains('is-active')) return;
      Array.prototype.forEach.call(dom.tabs.querySelectorAll('.tab'), function (el) {
        el.classList.toggle('is-active', el === tab);
      });
      state.status = tab.dataset.value;
      reload();
    });
  }

  function reload() {
    if (state.loading) return;
    state.offset = 0;
    state.ended = false;
    dom.empty.hidden = true;
    dom.list.innerHTML = skeletonHtml(3);
    fetchPage(true);
  }

  function skeletonHtml(count) {
    var html = '';
    for (var i = 0; i < count; i++) {
      html += '<div class="skeleton" style="height:150px" aria-hidden="true"></div>';
    }
    return html;
  }

  function fetchPage(isFirst) {
    if (state.loading) return;
    state.loading = true;
    dom.loadMore.disabled = true;
    dom.loadMore.textContent = '加载中…';

    Api.fetchOrders({
      status: state.status,
      limit: state.limit,
      offset: state.offset
    }).then(function (result) {
      state.total = result.total;
      if (isFirst) dom.list.innerHTML = '';
      appendOrders(result.data);
      state.offset += result.data.length;
      state.ended = state.offset >= state.total;

      if (dom.count) dom.count.textContent = '共 ' + state.total + ' 笔';

      if (state.total === 0) {
        renderEmpty();
      } else {
        dom.empty.hidden = true;
      }
      updateLoadMore();
    }).catch(function (err) {
      if (isFirst) dom.list.innerHTML = '';
      dom.empty.hidden = false;
      dom.empty.innerHTML =
        '<div class="state-icon">😵</div>' +
        '<h3>订单加载失败</h3>' +
        '<p>' + U.escapeHtml(err.message) + '</p>';
      dom.loadMore.hidden = true;
    }).then(function () {
      state.loading = false;
    });
  }

  function appendOrders(orders) {
    if (!orders.length) return;
    dom.list.insertAdjacentHTML('beforeend', orders.map(orderHtml).join(''));
    U.bindImageFallback(dom.list);
  }

  function orderHtml(order) {
    var item = order.items || {};
    var status = U.ORDER_STATUS[order.status] || { label: order.status, cls: 'status-muted' };
    var buyerName = order.buyer && order.buyer.nickname ? order.buyer.nickname : '--';
    var sellerName = order.seller && order.seller.nickname ? order.seller.nickname : '--';

    return '' +
      '<article class="order-card">' +
        '<div class="order-head">' +
          '<span>订单号 ' + U.escapeHtml(order.order_no) + '</span>' +
          '<span class="status-badge ' + status.cls + '">' + U.escapeHtml(status.label) + '</span>' +
        '</div>' +
        '<div class="order-body">' +
          '<img class="order-cover" src="' + U.escapeHtml(U.coverOf(item)) +
          '" alt="' + U.escapeHtml(item.title || '商品') + '" data-fallback>' +
          '<div class="order-main">' +
            (item.id
              ? '<a class="order-title" href="detail.html?id=' + encodeURIComponent(item.id) + '">' +
                U.escapeHtml(item.title) + '</a>'
              : '<div class="order-title">商品已不存在</div>') +
            '<div class="order-sides">' +
              '<span>卖家：' + U.escapeHtml(sellerName) + '</span>' +
              '<span>买家：' + U.escapeHtml(buyerName) + '</span>' +
              (order.shipping_city
                ? '<span>收货城市：' + U.escapeHtml(order.shipping_city) + '</span>'
                : '') +
            '</div>' +
          '</div>' +
          '<div class="order-amount">' +
            '<div class="price"><i>¥</i>' + U.formatAmount(order.amount) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="order-foot">' +
          '<span>下单时间：' + U.formatDate(order.created_at) + '</span>' +
          '<span>' + (order.finished_at ? '完成时间：' + U.formatDate(order.finished_at) : '') + '</span>' +
        '</div>' +
      '</article>';
  }

  function renderEmpty() {
    dom.empty.hidden = false;
    dom.empty.innerHTML =
      '<div class="state-icon">📦</div>' +
      '<h3>该状态下暂无订单</h3>' +
      '<p>切换上方标签看看其他订单</p>';
  }

  function updateLoadMore() {
    dom.loadMore.hidden = state.total === 0;
    if (state.ended && state.total > 0) {
      dom.loadMore.disabled = true;
      dom.loadMore.textContent = '已经到底啦';
    } else {
      dom.loadMore.disabled = false;
      dom.loadMore.textContent = '加载更多';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
