/* 公共工具：格式化、转义、轻提示、图片兜底 */
(function (global) {
  'use strict';

  var PLACEHOLDER = 'images/placeholder.svg';

  var ORDER_STATUS = {
    pending_payment: { label: '待付款', cls: 'status-warning' },
    paid: { label: '待发货', cls: 'status-info' },
    shipped: { label: '待收货', cls: 'status-primary' },
    completed: { label: '已完成', cls: 'status-success' },
    cancelled: { label: '已取消', cls: 'status-muted' },
    refunded: { label: '已退款', cls: 'status-danger' }
  };

  var ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };

  function escapeHtml(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/[&<>"']/g, function (ch) {
        return ESCAPE_MAP[ch];
      });
  }

  function formatPrice(value) {
    var num = Number(value);
    if (!isFinite(num)) return '--';
    return num % 1 === 0 ? String(num) : num.toFixed(2);
  }

  function formatAmount(value) {
    var num = Number(value);
    return isFinite(num) ? num.toFixed(2) : '0.00';
  }

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatDate(iso) {
    if (!iso) return '--';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '--';
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function timeAgo(iso) {
    if (!iso) return '--';
    var time = new Date(iso).getTime();
    if (isNaN(time)) return '--';
    var diff = Date.now() - time;
    if (diff < 0) return formatDate(iso);
    var minute = 60 * 1000;
    var hour = 60 * minute;
    var day = 24 * hour;
    if (diff < minute) return '刚刚';
    if (diff < hour) return Math.floor(diff / minute) + ' 分钟前';
    if (diff < day) return Math.floor(diff / hour) + ' 小时前';
    if (diff < 30 * day) return Math.floor(diff / day) + ' 天前';
    return formatDate(iso).slice(0, 10);
  }

  /** 取商品封面图，没有图片时用本地占位图 */
  function coverOf(item) {
    if (item && Array.isArray(item.images) && item.images.length && item.images[0]) {
      return item.images[0];
    }
    return PLACEHOLDER;
  }

  function creditText(score) {
    var num = Number(score);
    if (!isFinite(num)) return '暂无评分';
    if (num >= 95) return '信用极好';
    if (num >= 90) return '信用优秀';
    if (num >= 85) return '信用良好';
    return '信用一般';
  }

  /** 给带 data-fallback 的图片加上加载失败兜底 */
  function bindImageFallback(scope) {
    var root = scope || document;
    var images = root.querySelectorAll('img[data-fallback]');
    Array.prototype.forEach.call(images, function (img) {
      if (img.dataset.fallbackBound === '1') return;
      img.dataset.fallbackBound = '1';
      img.addEventListener('error', function () {
        if (img.src.indexOf(PLACEHOLDER) === -1) img.src = PLACEHOLDER;
      }, { once: true });
    });
  }

  function toast(message) {
    var host = document.querySelector('.toast-host');
    if (!host) {
      host = document.createElement('div');
      host.className = 'toast-host';
      document.body.appendChild(host);
    }
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    host.appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity .2s, transform .2s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      setTimeout(function () {
        el.remove();
      }, 220);
    }, 2200);
  }

  /** 读取地址栏参数 */
  function qs(name) {
    return new URLSearchParams(global.location.search).get(name);
  }

  global.ZZUtil = {
    PLACEHOLDER: PLACEHOLDER,
    ORDER_STATUS: ORDER_STATUS,
    escapeHtml: escapeHtml,
    formatPrice: formatPrice,
    formatAmount: formatAmount,
    formatDate: formatDate,
    timeAgo: timeAgo,
    coverOf: coverOf,
    creditText: creditText,
    bindImageFallback: bindImageFallback,
    toast: toast,
    qs: qs
  };
})(window);
