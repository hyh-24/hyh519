/* 首页：商品列表、筛选、分页加载 */
(function (global) {
  'use strict';

  var Api = global.ZZApi;
  var U = global.ZZUtil;

  var CATEGORIES = ['全部', '数码', '家具', '图书', '运动', '出行'];
  var CONDITIONS = ['全部', '全新', '99新', '95新', '9成新', '8成新'];
  var PAGE_SIZE = 12;

  var state = {
    category: '全部',
    condition: '全部',
    keyword: '',
    sort: 'newest',
    offset: 0,
    limit: PAGE_SIZE,
    total: 0,
    loading: false,
    ended: false
  };

  var dom = {};

  function init() {
    dom.grid = document.getElementById('item-grid');
    dom.loadMore = document.getElementById('load-more');
    dom.empty = document.getElementById('empty-state');
    dom.title = document.getElementById('result-title');
    dom.count = document.getElementById('result-count');
    dom.sort = document.getElementById('sort-select');
    dom.categoryChips = document.getElementById('category-chips');
    dom.conditionChips = document.getElementById('condition-chips');
    dom.searchForm = document.getElementById('search-form');
    dom.searchInput = document.getElementById('search-input');

    state.keyword = (U.qs('q') || '').trim();
    if (dom.searchInput) dom.searchInput.value = state.keyword;

    var presetCategory = U.qs('category');
    if (presetCategory && CATEGORIES.indexOf(presetCategory) > -1) {
      state.category = presetCategory;
    }

    renderChips(dom.categoryChips, CATEGORIES, state.category);
    renderChips(dom.conditionChips, CONDITIONS, state.condition);

    bindChipGroup(dom.categoryChips, function (value) {
      state.category = value;
      reload();
    });

    bindChipGroup(dom.conditionChips, function (value) {
      state.condition = value;
      reload();
    });

    dom.sort.addEventListener('change', function () {
      state.sort = dom.sort.value;
      reload();
    });

    dom.loadMore.addEventListener('click', function () {
      fetchPage(false);
    });

    if (dom.searchForm) {
      dom.searchForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var keyword = dom.searchInput.value.trim();
        state.keyword = keyword;
        syncUrl(keyword);
        reload();
      });
    }

    reload();
  }

  /** 把搜索词同步到地址栏，便于刷新和分享 */
  function syncUrl(keyword) {
    var url = new URL(global.location.href);
    if (keyword) {
      url.searchParams.set('q', keyword);
    } else {
      url.searchParams.delete('q');
    }
    global.history.replaceState(null, '', url.pathname + url.search);
  }

  function renderChips(container, values, active) {
    container.innerHTML = values.map(function (value) {
      return '<button type="button" class="chip' +
        (value === active ? ' is-active' : '') +
        '" data-value="' + U.escapeHtml(value) + '">' +
        U.escapeHtml(value) + '</button>';
    }).join('');
  }

  function bindChipGroup(container, onPick) {
    container.addEventListener('click', function (event) {
      var chip = event.target.closest('.chip');
      if (!chip || chip.classList.contains('is-active')) return;
      Array.prototype.forEach.call(container.querySelectorAll('.chip'), function (el) {
        el.classList.toggle('is-active', el === chip);
      });
      onPick(chip.dataset.value);
    });
  }

  function renderSkeletons(count) {
    var html = '';
    for (var i = 0; i < count; i++) {
      html += '<div class="card-skeleton skeleton" aria-hidden="true"></div>';
    }
    dom.grid.innerHTML = html;
  }

  function reload() {
    if (state.loading) return;
    state.offset = 0;
    state.ended = false;
    dom.empty.hidden = true;
    renderSkeletons(8);
    fetchPage(true);
  }

  function fetchPage(isFirst) {
    if (state.loading) return;
    state.loading = true;
    setLoadMoreState('loading');

    Api.fetchItems({
      category: state.category === '全部' ? '' : state.category,
      condition: state.condition === '全部' ? '' : state.condition,
      keyword: state.keyword,
      sort: state.sort,
      limit: state.limit,
      offset: state.offset
    }).then(function (result) {
      if (isFirst) dom.grid.innerHTML = '';
      state.total = result.total;
      appendCards(result.data);
      state.offset += result.data.length;
      state.ended = state.offset >= state.total;
      updateResultBar();
      if (state.total === 0) {
        renderEmpty();
      } else {
        dom.empty.hidden = true;
      }
      setLoadMoreState('idle');
    }).catch(function (err) {
      if (isFirst) dom.grid.innerHTML = '';
      renderError(err.message);
      setLoadMoreState('hidden');
    }).then(function () {
      state.loading = false;
    });
  }

  function appendCards(items) {
    if (!items.length) return;
    dom.grid.insertAdjacentHTML('beforeend', items.map(cardHtml).join(''));
    U.bindImageFallback(dom.grid);
  }

  function cardHtml(item) {
    var seller = item.users || {};
    var sellerText = [seller.nickname, seller.city].filter(Boolean).join(' · ');
    var cover = U.coverOf(item);

    return '' +
      '<article class="item-card">' +
        '<a class="card-link" href="detail.html?id=' + encodeURIComponent(item.id) + '">' +
          '<div class="card-media">' +
            '<img src="' + U.escapeHtml(cover) + '" alt="' + U.escapeHtml(item.title) + '" loading="lazy" data-fallback>' +
            (item.condition_level
              ? '<span class="badge-condition">' + U.escapeHtml(item.condition_level) + '</span>'
              : '') +
          '</div>' +
          '<div class="card-body">' +
            '<h3 class="card-title">' + U.escapeHtml(item.title) + '</h3>' +
            '<div class="card-price">' +
              '<span class="price"><i>¥</i>' + U.formatPrice(item.price) + '</span>' +
              (item.original_price
                ? '<span class="price-origin">¥' + U.formatPrice(item.original_price) + '</span>'
                : '') +
            '</div>' +
            '<div class="card-meta">' +
              '<span class="seller">' + U.escapeHtml(sellerText || '匿名卖家') + '</span>' +
              '<span>' + Number(item.view_count || 0) + ' 浏览</span>' +
            '</div>' +
          '</div>' +
        '</a>' +
      '</article>';
  }

  function updateResultBar() {
    var scope = state.keyword
      ? '搜索“' + state.keyword + '”'
      : (state.category === '全部' ? '全部在售' : state.category + ' · 在售');
    dom.title.textContent = scope;
    dom.count.textContent = '共 ' + state.total + ' 件';
  }

  function renderEmpty() {
    dom.empty.hidden = false;
    dom.empty.innerHTML =
      '<div class="state-icon">🛍️</div>' +
      '<h3>没有找到相关商品</h3>' +
      '<p>换个分类或关键词试试</p>';
  }

  function renderError(message) {
    dom.empty.hidden = false;
    dom.empty.innerHTML =
      '<div class="state-icon">😵</div>' +
      '<h3>数据加载失败</h3>' +
      '<p>' + U.escapeHtml(message) + '</p>';
  }

  function setLoadMoreState(mode) {
    if (!dom.loadMore) return;
    if (mode === 'loading') {
      dom.loadMore.hidden = false;
      dom.loadMore.disabled = true;
      dom.loadMore.textContent = '加载中…';
      return;
    }
    if (mode === 'hidden') {
      dom.loadMore.hidden = true;
      return;
    }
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
