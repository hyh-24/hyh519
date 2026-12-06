/* 商品详情页 */
(function (global) {
  'use strict';

  var Api = global.ZZApi;
  var U = global.ZZUtil;

  var dom = {};

  function init() {
    dom.main = document.getElementById('detail-main');
    dom.side = document.getElementById('detail-side');
    dom.crumb = document.getElementById('crumb-current');

    var id = U.qs('id');
    if (!id) {
      showError('缺少商品 ID，请从列表页进入');
      return;
    }

    dom.main.innerHTML = skeletonHtml();

    Api.fetchItem(id).then(function (item) {
      if (!item) {
        showError('商品不存在或已下架');
        return;
      }
      render(item);
    }).catch(function (err) {
      showError(err.message);
    });
  }

  function skeletonHtml() {
    return '' +
      '<div class="detail-skeleton">' +
        '<div class="panel skeleton big"></div>' +
        '<div class="panel skeleton" style="height:180px"></div>' +
      '</div>';
  }

  function showError(message) {
    dom.main.innerHTML =
      '<div class="state-block">' +
        '<div class="state-icon">🔍</div>' +
        '<h3>' + U.escapeHtml(message) + '</h3>' +
        '<p><a href="index.html">返回商品列表</a></p>' +
      '</div>';
    dom.side.innerHTML = '';
  }

  function render(item) {
    var seller = item.users || {};
    var images = (Array.isArray(item.images) && item.images.length)
      ? item.images
      : [U.PLACEHOLDER];

    document.title = item.title + ' - 转转';

    if (dom.crumb) {
      dom.crumb.textContent = item.category ? item.category + ' / 商品详情' : '商品详情';
    }

    dom.main.innerHTML = '<div class="detail-top">' +
      galleryHtml(item, images) + infoHtml(item) +
      '</div>';

    if (images.length > 1) {
      bindThumbs(images);
    }

    dom.side.innerHTML = sellerHtml(item, seller) + guaranteeHtml() + relatedShellHtml();
    bindActions(item, seller);

    U.bindImageFallback(document);

    if (seller.id) {
      loadRelated(seller.id, item.id);
    }
  }

  function galleryHtml(item, images) {
    var thumbs = '';
    if (images.length > 1) {
      thumbs = '<div class="gallery-thumbs">' + images.map(function (src, index) {
        return '<button type="button" class="' + (index === 0 ? 'is-active' : '') +
          '" data-index="' + index + '">' +
          '<img src="' + U.escapeHtml(src) + '" alt="商品图 ' + (index + 1) + '" data-fallback>' +
          '</button>';
      }).join('') + '</div>';
    }

    return '' +
      '<section class="panel gallery">' +
        '<div class="gallery-main">' +
          '<img id="gallery-image" src="' + U.escapeHtml(images[0]) +
          '" alt="' + U.escapeHtml(item.title) + '" data-fallback>' +
        '</div>' +
        thumbs +
      '</section>';
  }

  function bindThumbs(images) {
    var thumbs = dom.main.querySelector('.gallery-thumbs');
    var main = document.getElementById('gallery-image');
    if (!thumbs || !main) return;

    thumbs.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-index]');
      if (!button) return;
      var index = Number(button.dataset.index);
      main.src = images[index];
      Array.prototype.forEach.call(thumbs.querySelectorAll('button'), function (el) {
        el.classList.toggle('is-active', el === button);
      });
    });
  }

  function infoHtml(item) {
    var statusTag = item.status === 'sold'
      ? '<span class="tag">已售出</span>'
      : (item.status === 'off_shelf' ? '<span class="tag">已下架</span>' : '');

    return '' +
      '<section class="panel info">' +
        '<h1>' + U.escapeHtml(item.title) + '</h1>' +
        '<div class="price-row">' +
          '<span class="price"><i>¥</i>' + U.formatPrice(item.price) + '</span>' +
          (item.original_price
            ? '<span class="origin">原价 ¥' + U.formatPrice(item.original_price) + '</span>'
            : '') +
          (item.condition_level
            ? '<span class="tag tag-primary">' + U.escapeHtml(item.condition_level) + '</span>'
            : '') +
          statusTag +
        '</div>' +
        '<div class="meta-row">' +
          '<span>' + Number(item.view_count || 0) + ' 人浏览</span>' +
          '<span>' + Number(item.favorite_count || 0) + ' 人收藏</span>' +
          '<span>发布于 ' + U.timeAgo(item.created_at) + '</span>' +
          (item.category ? '<span>分类：' + U.escapeHtml(item.category) + '</span>' : '') +
        '</div>' +
        '<div class="info-block">' +
          '<h2>商品描述</h2>' +
          '<p class="desc-text">' + U.escapeHtml(item.description || '卖家还没有填写描述') + '</p>' +
        '</div>' +
      '</section>';
  }

  function sellerHtml(item, seller) {
    var joinYear = seller.created_at ? new Date(seller.created_at).getFullYear() : '';
    var verifiedTag = seller.is_verified
      ? '<span class="tag tag-success">已实名</span>'
      : '<span class="tag">未实名</span>';

    return '' +
      '<section class="panel side-card">' +
        '<div class="seller-head">' +
          '<img class="seller-avatar" src="' + U.escapeHtml(seller.avatar_url || U.PLACEHOLDER) +
          '" alt="卖家头像" data-fallback>' +
          '<div>' +
            '<div class="seller-name">' + U.escapeHtml(seller.nickname || '匿名卖家') + verifiedTag + '</div>' +
            '<div class="seller-sub">' +
              U.escapeHtml(seller.city || '未知城市') +
              (joinYear ? ' · ' + joinYear + ' 年加入' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="credit">' +
          '<span>' + U.creditText(seller.credit_score) + '</span>' +
          '<strong>' + Number(seller.credit_score || 0) + ' 分</strong>' +
        '</div>' +
        '<div class="actions">' +
          '<button type="button" class="btn-primary" data-action="buy">立即购买</button>' +
          '<button type="button" class="btn-ghost" data-action="favorite">收藏商品</button>' +
          '<button type="button" class="btn-ghost" data-action="contact">联系卖家</button>' +
        '</div>' +
      '</section>';
  }

  function guaranteeHtml() {
    return '' +
      '<section class="panel side-card">' +
        '<h2 class="related-title">交易保障</h2>' +
        '<ul class="guarantees">' +
          '<li>平台担保交易，确认收货后再打款给卖家</li>' +
          '<li>支持验机服务，验机不通过可全额退款</li>' +
          '<li>卖家实名认证状态与信用分实时展示</li>' +
        '</ul>' +
      '</section>';
  }

  function relatedShellHtml() {
    return '' +
      '<section class="panel side-card" id="related-panel" hidden>' +
        '<h2 class="related-title">卖家其他闲置</h2>' +
        '<div class="related-list" id="related-list"></div>' +
      '</section>';
  }

  function loadRelated(sellerId, currentId) {
    Api.fetchSellerItems(sellerId, currentId, 4).then(function (items) {
      if (!items.length) return;
      var panel = document.getElementById('related-panel');
      var list = document.getElementById('related-list');
      list.innerHTML = items.map(function (item) {
        return '' +
          '<a class="related-item" href="detail.html?id=' + encodeURIComponent(item.id) + '">' +
            '<img src="' + U.escapeHtml(U.coverOf(item)) + '" alt="' + U.escapeHtml(item.title) + '" data-fallback>' +
            '<div class="related-info">' +
              '<div class="t">' + U.escapeHtml(item.title) + '</div>' +
              '<div class="p">¥' + U.formatPrice(item.price) + '</div>' +
            '</div>' +
          '</a>';
      }).join('');
      panel.hidden = false;
      U.bindImageFallback(panel);
    }).catch(function () {
      /* 推荐位失败不影响主流程，静默处理 */
    });
  }

  function bindActions(item, seller) {
    dom.side.addEventListener('click', function (event) {
      var button = event.target.closest('[data-action]');
      if (!button) return;

      var action = button.dataset.action;
      if (action === 'buy') {
        U.toast('演示环境仅开放匿名读取，下单需服务端 service_role');
      } else if (action === 'favorite') {
        U.toast('已收藏（演示环境，写入需服务端接口）');
      } else if (action === 'contact') {
        U.toast('卖家：' + (seller.nickname || '匿名卖家') + '，可私信沟通');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
