/* ==========================================================
   转转 · 公共脚本：图标、状态栏、底部导航、瀑布流、交互
   作者：黄煜涵（hyh）  学号：24002120519  时间：2026-11
   ========================================================== */
(function () {
  'use strict';

  /* ---------------- 图标库（24×24 线性图标） ---------------- */
  let ICONS = {
    search:
      '<circle cx="11" cy="11" r="6.6"/><path d="M16 16l4.2 4.2"/>',
    message:
      '<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v8a1.5 1.5 0 0 1-1.5 1.5h-7l-4.2 3v-3H5A1.5 1.5 0 0 1 3.5 14V6A1.5 1.5 0 0 1 5 4.5z"/>' +
      '<path d="M8 9h8M8 12h5"/>',
    scan:
      '<path d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15"/>' +
      '<path d="M4 12h16"/>',
    settings:
      '<circle cx="12" cy="12" r="3.2"/>' +
      '<path d="M19.5 13.8a7.7 7.7 0 0 0 0-3.6l1.6-1.3-1.8-3.1-2 .8a7.7 7.7 0 0 0-3.1-1.8L13.9 2h-3.6l-.3 2.8a7.7 7.7 0 0 0-3.1 1.8l-2-.8-1.8 3.1 1.6 1.3a7.7 7.7 0 0 0 0 3.6l-1.6 1.3 1.8 3.1 2-.8a7.7 7.7 0 0 0 3.1 1.8l.3 2.8h3.6l.3-2.8a7.7 7.7 0 0 0 3.1-1.8l2 .8 1.8-3.1z"/>',
    back: '<path d="M15 4.5L7.5 12 15 19.5" stroke-width="2"/>',
    right: '<path d="M9 4.5l7.5 7.5L9 19.5"/>',
    down: '<path d="M6 9.5l6 6 6-6"/>',
    up: '<path d="M6 14.5l6-6 6 6"/>',
    star:
      '<path d="M12 3.8l2.6 5.2 5.8.8-4.2 4.1 1 5.7-5.2-2.7-5.2 2.7 1-5.7-4.2-4.1 5.8-.8z"/>',
    verify:
      '<path d="M8 3.8H5.6A2 2 0 0 0 3.6 5.8v12.4a2 2 0 0 0 2 2H8M16 3.8h2.4a2 2 0 0 1 2 2v12.4a2 2 0 0 1-2 2H16"/>' +
      '<path d="M12.9 7.4L9.4 13h2.7l-1 4.1 3.5-5.8h-2.7z" fill="currentColor" stroke="none"/>',
    service:
      '<path d="M3.6 9.5h16.8V19a1.5 1.5 0 0 1-1.5 1.5H5.1A1.5 1.5 0 0 1 3.6 19z"/>' +
      '<path d="M2.8 9.5L4.6 3.5h14.8l1.8 6"/><path d="M9.6 20.5v-5h4.8v5"/>',
    collect:
      '<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4"/>' +
      '<path d="M12 7.4l1.7 3.3 3.6.5-2.6 2.5.6 3.6-3.3-1.8-3.3 1.8.6-3.6-2.6-2.5 3.6-.5z"/>',
    user:
      '<circle cx="12" cy="8.3" r="3.7"/>' +
      '<path d="M4.8 20.4c.6-3.7 3.5-5.8 7.2-5.8s6.6 2.1 7.2 5.8"/>',
    plus: '<path d="M12 5v14M5 12h14" stroke-width="2"/>',
    flame:
      '<path d="M13.2 2.5c.5 3-1.3 4.7-2.8 6.3-1.4 1.5-2.6 3-2.6 5.1a4.2 4.2 0 0 0 8.4.2c0-2.3-1.2-4-2.4-5.4-.3 1-.9 1.8-1.8 2.2.9-3-.2-6.2-2.8-8.4z" fill="currentColor" stroke="none"/>',
    shield:
      '<path d="M12 3.2l7 2.5v5.9c0 4.4-2.9 7.4-7 9.2-4.1-1.8-7-4.8-7-9.2V5.7z"/>' +
      '<path d="M8.8 12.1l2.2 2.2 4.2-4.5"/>',
    wechat:
      '<path d="M9.2 3.8c-3.6 0-6.5 2.3-6.5 5.1 0 1.6.8 3 2.2 3.9l-.6 2.2 2.4-1.1c.8.2 1.6.3 2.5.3 3.6 0 6.5-2.3 6.5-5.1S12.8 3.8 9.2 3.8z" fill="currentColor" stroke="none"/>' +
      '<path d="M21.4 13.4c0-2.6-2.4-4.7-5.4-4.7s-5.4 2.1-5.4 4.7 2.4 4.7 5.4 4.7c.7 0 1.3-.1 1.9-.3l2 .9-.5-1.8c1.2-.9 2-2.1 2-3.5z" fill="currentColor" stroke="none" opacity=".8"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    play: '<path d="M8 5l11 7-11 7z" fill="currentColor" stroke="none"/>',
    cart:
      '<circle cx="9.6" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>' +
      '<path d="M3 4h2.2l2.4 10.2h10.7L20 7.2H6"/>',
    headset:
      '<path d="M4.6 14.5v-2.3a7.4 7.4 0 0 1 14.8 0v2.3"/>' +
      '<rect x="2.8" y="13" width="3.6" height="6" rx="1.7"/><rect x="17.6" y="13" width="3.6" height="6" rx="1.7"/>' +
      '<path d="M19.8 19v.5a2.3 2.3 0 0 1-2.3 2.3H13"/>',
    truck:
      '<path d="M2.6 7.4h10.2v9H2.6z"/><path d="M12.8 11h3.8l3 3.2v2.2h-6.8z"/>' +
      '<circle cx="6.4" cy="18.4" r="1.5"/><circle cx="16.6" cy="18.4" r="1.5"/>',
    refund:
      '<path d="M4.2 6h12.4a3.4 3.4 0 0 1 0 6.8H9"/><path d="M8.6 9.6L5.2 13l3.4 3.4"/>',
    tag:
      '<path d="M11.2 3.6H5.6A2 2 0 0 0 3.6 5.6v5.6l9.4 9.4 7.2-7.2z"/><circle cx="8.2" cy="8.2" r="1.4"/>',
    publish:
      '<path d="M5.2 3.6h8.6l5 5v11.8H5.2z"/><path d="M13.4 3.6v5.4h5.4"/><path d="M12 11v6M9 14h6"/>',
    wallet:
      '<path d="M3.6 7.6A2 2 0 0 1 5.6 5.6h12.8v12.8H5.6a2 2 0 0 1-2-2z"/><path d="M3.6 9.6h16.8"/>' +
      '<circle cx="16.4" cy="14" r="1" fill="currentColor" stroke="none"/>',
    location:
      '<path d="M12 21.2s6.8-5.6 6.8-11a6.8 6.8 0 1 0-13.6 0c0 5.4 6.8 11 6.8 11z"/><circle cx="12" cy="10" r="2.5"/>',
    transfer: '<path d="M4 8.5h12l-3.4-3.4M20 15.5H8l3.4 3.4"/>',
    filter: '<path d="M3 5h18l-7.2 8.2V19l-3.6 2v-7.8z" stroke-linejoin="round"/>',
    shop:
      '<path d="M4.5 9.5h15V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19z"/>' +
      '<path d="M3.4 9.5l1.7-5.5h13.8l1.7 5.5"/><path d="M9.6 20.5v-4.6h4.8v4.6"/>',
    after:
      '<path d="M12 3.4l6.8 2.4v5.7c0 4.2-2.8 7.1-6.8 8.9-4-1.8-6.8-4.7-6.8-8.9V5.8z"/><path d="M9 12l2.1 2.1 4-4.2"/>',
    van:
      '<path d="M2.6 7h10v9h-10zM12.6 10.4h3.9l3 3.2V16h-6.9z"/>' +
      '<circle cx="6.4" cy="18" r="1.5"/><circle cx="16.4" cy="18" r="1.5"/>',
    fireBadge:
      '<path d="M12.9 2.6c.5 3-1.3 4.7-2.8 6.3-1.4 1.5-2.6 3-2.6 5.1a4.2 4.2 0 0 0 8.4.2c0-2.3-1.2-4-2.4-5.4-.3 1-.9 1.8-1.8 2.2.9-3-.2-6.2-2.8-8.4z" fill="currentColor" stroke="none"/>'
  };

  /* iconfont 字体图标（来自 iconfont.cn，本地字体文件） */
  let FONT_ICONS = {
    back: '\ue608',
    right: '\ue609',
    down: '\ue605',
    up: '\ue663',
    search: '\ue645',
    star: '\ue63a',
    scan: '\ue66d',
    cart: '\ue618',
    wechat: '\ue653'
  };

  function mountIcons(root) {
    let scope = root || document;
    let nodes = scope.querySelectorAll('[data-ico]');
    for (let i = 0; i < nodes.length; i++) {
      let name = nodes[i].getAttribute('data-ico');
      if (FONT_ICONS[name]) {
        nodes[i].innerHTML = '<i class="hyh-iconfont" aria-hidden="true">' + FONT_ICONS[name] + '</i>';
        continue;
      }
      if (!ICONS[name]) continue;
      nodes[i].innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        ICONS[name] +
        '</svg>';
    }
  }

  /* ---------------- 状态栏 ---------------- */
  function mountStatusbar() {
    let nodes = document.querySelectorAll('[data-statusbar]');
    for (let i = 0; i < nodes.length; i++) {
      let el = nodes[i];
      let time = el.getAttribute('data-statusbar') || '16:43';
      let battery = el.getAttribute('data-battery') || '35';
      el.classList.add('hyh-statusbar');
      if (el.hasAttribute('data-clear')) el.classList.add('hyh-statusbar--clear');
      el.innerHTML =
        '<span class="hyh-time">' + time + '</span>' +
        '<span class="hyh-status-state">' +
        '<svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden="true">' +
        '<rect x="0" y="7" width="3" height="4" rx="1"/>' +
        '<rect x="4.6" y="5" width="3" height="6" rx="1"/>' +
        '<rect x="9.2" y="2.6" width="3" height="8.4" rx="1"/>' +
        '<rect x="13.8" y="0" width="3" height="11" rx="1"/>' +
        '</svg>' +
        '<span style="font-size:10px;font-weight:700;line-height:1">5G</span>' +
        '<svg width="15" height="11" viewBox="0 0 15 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">' +
        '<path d="M1.4 4.1a8.7 8.7 0 0 1 12.2 0"/><path d="M3.9 6.7a5.2 5.2 0 0 1 7.2 0"/>' +
        '<circle cx="7.5" cy="9.3" r="1" fill="currentColor" stroke="none"/>' +
        '</svg>' +
        '<span class="hyh-battery"><span class="hyh-num">' + battery + '</span>' +
        '<svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true">' +
        '<rect x="0.5" y="0.5" width="22" height="11" rx="3.5" fill="none" stroke="currentColor" stroke-opacity=".35"/>' +
        '<rect x="2" y="2" width="15.5" height="8" rx="2" fill="currentColor"/>' +
        '<path d="M24 4.2v3.6a2 2 0 0 0 0-3.6" fill="currentColor" fill-opacity=".45"/>' +
        '</svg></span>' +
        '</span>';
    }
  }

  /* ---------------- 底部导航 ---------------- */
  let TABS = [
    { key: 'home', label: '官方验', icon: 'verify', href: 'index.html' },
    { key: 'service', label: '服务', icon: 'service', href: 'service.html' },
    { key: 'sell' },
    { key: 'fav', label: '收藏', icon: 'collect', href: 'favorites.html' },
    { key: 'mine', label: '我的', icon: 'user', href: 'mine.html' }
  ];

  function mountTabbar() {
    let nodes = document.querySelectorAll('[data-tabbar]');
    for (let i = 0; i < nodes.length; i++) {
      let el = nodes[i];
      let active = el.getAttribute('data-tabbar');
      let html = '';
      TABS.forEach(function (t) {
        if (t.key === 'sell') {
          html +=
            '<a class="hyh-tab-sell" href="javascript:;" data-sell>' +
            '<span class="hyh-fab"><span class="hyh-ico hyh-ico--lg" data-ico="plus"></span></span>' +
            '<span class="hyh-word">卖闲置</span><span class="hyh-logo">ZHUAN</span></a>';
          return;
        }
        html +=
          '<a class="hyh-tab' + (active === t.key ? ' on' : '') + '" href="' + t.href + '">' +
          '<span class="hyh-ico" data-ico="' + t.icon + '"></span>' +
          '<span>' + t.label + '</span></a>';
      });
      el.className = 'hyh-tabbar';
      el.innerHTML = html;
    }
    mountIcons();
  }

  /* ---------------- Toast ---------------- */
  let toastTimer = null;
  function toast(msg) {
    let el = document.querySelector('.hyh-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'hyh-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('hyh-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('hyh-show');
    }, 1800);
  }

  /* ---------------- 登录检测 ---------------- */
  /* 未登录拦截：收藏、加购物车、购买等操作必须先登录 */
  function HyhRequireLogin(action) {
    let token = localStorage.getItem('zz_token');
    if (token) return true;
    toast('请先登录后再' + (action || '操作'));
    setTimeout(function () { location.href = 'login.html'; }, 800);
    return false;
  }

  /* ---------------- 收藏 ---------------- */
  let FAV_KEY = 'zz_favorites';

  function getFavs() {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveFavs(list) {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function syncStars(root) {
    let favs = getFavs();
    let stars = (root || document).querySelectorAll('[data-star]');
    for (let i = 0; i < stars.length; i++) {
      let id = stars[i].getAttribute('data-id');
      stars[i].classList.toggle('hyh-on', favs.indexOf(id) > -1);
    }
  }

  function toggleStar(btn) {
    let id = btn.getAttribute('data-id');
    /* 未登录拦截：收藏商品必须先登录 */
    if (!HyhRequireLogin('收藏商品')) return;
    let favs = getFavs();
    let idx = favs.indexOf(id);
    if (idx > -1) {
      favs.splice(idx, 1);
      btn.classList.remove('hyh-on');
      toast('已取消收藏');
    } else {
      favs.push(id);
      btn.classList.add('hyh-on');
      toast('已加入收藏');
    }
    saveFavs(favs);
    // 已登录且在线时把收藏同步到后端 POST /api/favorites
    if (window.ZZApi && ZZApi.online && ZZApi.token) {
      ZZApi.toggleFavorite(id).catch(function () {});
    }
  }

  /* ---------------- 商品数据 & 渲染 ---------------- */
  let LISTS = {
    home: ['iphone-13-256', 'ipad-2020-11', 'lv-bag', 'canon-r50',
           'macbook-air', 'apple-watch', 'hermes-slipper', 'aula-keyboard'],
    picks: ['hermes-slipper', 'aula-keyboard'],
    mine: ['beautiao-max', 'ferragamo-flat']
  };

  function renderProducts(target, list) {
    if (!target) return;
    target.innerHTML = list
      .map(function (p) {
        return (
          '<article class="hyh-p-card" data-href="detail.html?id=' + p.id + '" data-id="' + p.id + '">' +
          '<div class="hyh-p-media">' +
          '<button class="hyh-p-star" data-star data-id="' + p.id + '" aria-label="收藏">' +
          '<span class="hyh-ico" data-ico="star"></span></button>' +
          '<img src="assets/img/' + p.img + '" alt="' + p.title + '">' +
          '</div>' +
          '<p class="hyh-p-title">' +
          (p.condition ? '<span class="hyh-q-badge">' + p.condition + '</span>' : '') +
          p.title +
          '</p>' +
          '<div class="hyh-p-price"><span class="hyh-now"><small>¥</small>' + p.price + '</span>' +
          (p.promo ? '<span class="hyh-off">' + p.promo + '</span>' : '') +
          '</div>' +
          (p.tags && p.tags.length
            ? '<div class="hyh-p-tags">' +
              p.tags.slice(0, 2).map(function (t) {
                return '<span class="hyh-chip-soft">' + t + '</span>';
              }).join('') +
              '</div>'
            : '') +
          '</article>'
        );
      })
      .join('');
    mountIcons(target);
    syncStars(target);
  }

  function mountWaterfalls() {
    let nodes = document.querySelectorAll('[data-products]');
    for (let i = 0; i < nodes.length; i++) {
      let key = nodes[i].getAttribute('data-products');
      let ids = LISTS[key];
      if (ids && window.ZZ && ZZ.catalog) {
        renderProducts(
          nodes[i],
          ids.map(function (id) {
            return ZZ.findProduct(id);
          }).filter(Boolean)
        );
      }
    }
  }

  /* ---------------- 登录态 ---------------- */
  function mountLoginState() {
    let nameNodes = document.querySelectorAll('[data-user-name]');
    let descNodes = document.querySelectorAll('[data-user-desc]');
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem('zz_user') || 'null');
    } catch (e) {}
    if (user && nameNodes.length) {
      nameNodes.forEach(function (n) {
        n.textContent = user.name;
      });
      descNodes.forEach(function (n) {
        n.textContent = '转转ID：' + user.id + ' · 已实名认证';
      });
      /* 已登录时显示退出登录按钮 */
      let logoutBtn = document.querySelector('[data-logout]');
      if (logoutBtn) logoutBtn.style.display = 'inline-block';
    }
  }

  /* ---------------- 登录页 ---------------- */
  function initLogin() {
    let form = document.querySelector('[data-login-form]');
    if (!form) return;
    let phone = form.querySelector('[name="phone"]');
    let code = form.querySelector('[name="code"]');
    let submit = form.querySelector('.hyh-login-submit');
    let getCode = form.querySelector('.hyh-get-code');
    let radios = document.querySelectorAll('[data-agree]');
    let agreed = false;

    function refresh() {
      let ok = phone.value.replace(/\D/g, '').length === 11 && code.value.length >= 4 && agreed;
      submit.classList.toggle('hyh-active', ok);
      submit.dataset.ok = ok ? '1' : '0';
    }

    phone.addEventListener('input', function () {
      this.value = this.value.replace(/\D/g, '').slice(0, 11);
      refresh();
    });
    code.addEventListener('input', function () {
      this.value = this.value.replace(/\D/g, '').slice(0, 6);
      refresh();
    });

    getCode.addEventListener('click', function () {
      if (getCode.disabled) return;
      if (phone.value.replace(/\D/g, '').length !== 11) {
        toast('请输入 11 位手机号');
        return;
      }
      let left = 60;
      getCode.disabled = true;
      getCode.classList.remove('hyh-ready');
      getCode.textContent = left + 's 后重发';
      let timer = setInterval(function () {
        left--;
        if (left <= 0) {
          clearInterval(timer);
          getCode.disabled = false;
          getCode.textContent = '获取验证码';
          getCode.classList.add('hyh-ready');
        } else {
          getCode.textContent = left + 's 后重发';
        }
      }, 1000);
      toast('验证码已发送（演示：123456）');
    });

    radios.forEach(function (r) {
      r.addEventListener('click', function () {
        agreed = !agreed;
        radios.forEach(function (x) {
          x.classList.toggle('hyh-on', agreed);
        });
        refresh();
      });
    });

    submit.addEventListener('click', function () {
      if (submit.dataset.ok !== '1') {
        if (!agreed) toast('请先阅读并同意协议');
        else toast('请填写手机号与验证码');
        return;
      }
      doLogin();
    });

    /* 调用登录接口 POST /api/login；新手机号先自动注册（POST /api/register） */
    function doLogin() {
      let phoneValue = phone.value;
      let pwd = code.value;
      function finish(user) {
        let masked = phoneValue.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
        let nick = (user && user.nickname) || masked;
        try {
          localStorage.setItem(
            'zz_user',
            JSON.stringify({ name: nick, id: '8823' + phoneValue.slice(-4) })
          );
          /* 离线模式下也写入模拟 token，保证收藏/加购物车不被拦截 */
          if (!localStorage.getItem('zz_token')) {
            localStorage.setItem('zz_token', 'offline_' + Date.now());
          }
        } catch (e) {}
        toast('登录成功');
        setTimeout(function () {
          location.href = 'mine.html';
        }, 700);
      }

      if (!window.ZZApi || !ZZApi.online) {
        finish(null);
        return;
      }
      ZZApi.login(phoneValue, pwd)
        .then(function (data) {
          ZZApi.token = data.token;
          localStorage.setItem('zz_token', data.token);
          finish(data.user);
        })
        .catch(function (err) {
          if (err.code !== 401) return toast(err.message);
          ZZApi.register(phoneValue, pwd)
            .catch(function () {})
            .then(function () { return ZZApi.login(phoneValue, pwd); })
            .then(function (data) {
              ZZApi.token = data.token;
              localStorage.setItem('zz_token', data.token);
              finish(data.user);
            })
            .catch(function (e) { toast(e.message || '登录失败'); });
        });
    }
  }

  /* ---------------- 搜索页 ---------------- */
  function goSearch(q) {
    q = String(q || '').trim();
    if (!q) {
      toast('请输入搜索内容');
      return;
    }
    location.href = 'search-result.html?q=' + encodeURIComponent(q);
  }

  function initSearch() {
    let input = document.querySelector('[data-search-input]');
    if (!input) return;
    document.querySelectorAll('[data-chip]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        goSearch(chip.getAttribute('data-chip'));
      });
    });
    let submit = document.querySelector('[data-search-submit]');
    if (submit) {
      submit.addEventListener('click', function () {
        goSearch(input.value);
      });
    }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        goSearch(input.value);
      }
    });
  }

  /* ---------------- 商品详情页 ---------------- */
  function detailSpecs(p) {
    if (p.specs) return p.specs;
    return [
      ['机况', '过保或小于30天'],
      ['电池效率', p.battery || '—'],
      ['存储容量', p.capacity || '—'],
      ['来源', p.source || '二手'],
      ['处理器', p.chip || '—'],
      ['屏幕尺寸', p.screen || '—'],
      ['网络', p.network || '—'],
      ['版本', p.version || '国行']
    ];
  }

  function detailSkuHtml(p) {
    let cap = p.capacity || p.condition;
    let variants = [
      { price: p.price, diff: '', on: true },
      { price: p.price - 120, diff: '·同款' },
      { price: p.price - 90, diff: '·低价' }
    ];
    return variants
      .map(function (v) {
        return (
          '<div class="hyh-sku' + (v.on ? ' on' : '') + '" data-price="' + v.price + '" data-img="assets/img/' + p.img + '">' +
          '<span class="hyh-thumb"><img src="assets/img/' + p.img + '" alt=""><i class="hyh-q">' + p.condition + '</i><i class="hyh-cap">' + cap + '</i></span>' +
          '<span class="hyh-p">¥' + v.price + '</span></div>'
        );
      })
      .join('') +
      '<a class="hyh-sku-more" href="javascript:;" data-toast="还有 1000+ 件同款在售">在售<br>1k+<span class="hyh-ico" data-ico="right"></span></a>';
  }

  function renderDetail(page, p) {
    document.title = p.title + ' - 转转';
    let hero = page.querySelector('[data-hero]');
    if (hero) {
      hero.src = 'assets/img/' + p.img;
      hero.alt = p.title;
    }
    let count = page.querySelector('[data-d-count]');
    if (count) count.textContent = '实拍1/' + (p.shots || 12);

    let skus = page.querySelector('[data-d-skus]');
    if (skus) skus.innerHTML = detailSkuHtml(p);

    let price = page.querySelector('.hyh-price-main [data-price]');
    if (price) price.textContent = p.price;
    let orig = page.querySelector('[data-d-orig]');
    if (orig) orig.textContent = '¥' + p.orig;
    let orig2 = page.querySelector('[data-d-orig2]');
    if (orig2) orig2.textContent = '到手价 | 发售价' + Math.round((p.price / p.orig) * 10) + '折';
    let trend = page.querySelectorAll('[data-d-trend]');
    if (trend[0]) trend[0].textContent = '¥' + (p.price + 42);
    if (trend[1]) trend[1].textContent = '¥' + (p.price + 18);

    let promo = page.querySelector('[data-d-promo]');
    if (promo) promo.textContent = p.promo;

    let title = page.querySelector('[data-d-title]');
    if (title) {
      title.innerHTML =
        '<span class="hyh-q-badge">' + p.condition + '</span>' +
        '<span class="hyh-q-badge">' + p.grade + '</span> ' +
        p.title;
    }

    let tags = page.querySelector('[data-d-tags]');
    if (tags) {
      let tagList = p.tags.slice(0, 3).concat(['官方验', '7天可退']);
      tags.innerHTML = tagList
        .map(function (t, i) {
          return '<span class="hyh-tg">' + t + (i < 1 ? ' ›' : '') + '</span>';
        })
        .join('');
    }

    let specWrap = page.querySelector('[data-d-specs]');
    if (specWrap) {
      specWrap.innerHTML = detailSpecs(p)
        .map(function (row) {
          return '<div class="hyh-spec"><div class="hyh-lb">' + row[0] + '</div><div class="hyh-val">' + row[1] + '</div></div>';
        })
        .join('');
    }

    let report = page.querySelector('[data-d-report]');
    if (report) {
      let wear = p.inspect && p.inspect[0] ? p.inspect[0].split(' ').slice(2).join(' ') : '轻微使用痕迹';
      report.innerHTML =
        '<div><b>外观</b><span>' + wear + '</span></div>' +
        '<div><b>功能</b><span>' + p.condition + ' · 功能正常</span></div>' +
        '<div><b>拆修</b><span>无拆修记录</span></div>';
    }

    let desc = page.querySelector('[data-d-desc]');
    if (desc) desc.textContent = p.desc;
    let meta = page.querySelector('[data-d-meta]');
    if (meta) meta.textContent = '发布时间：2026-11-20 · 浏览 ' + p.views + ' 次 · ' + p.wants + ' 人想要';

    let fav = page.querySelector('[data-detail-fav]');
    if (fav) fav.setAttribute('data-id', p.id);
  }

  function initDetail() {
    let page = document.querySelector('[data-detail-page]');
    if (!page) return;
    let params = new URLSearchParams(location.search);
    let id = params.get('id');
    let product =
      (window.ZZ && ZZ.findProduct(id)) ||
      (window.ZZ && ZZ.catalog && ZZ.catalog[0]);
    if (!product) return;
    renderDetail(page, product);

    // 在线状态下再用详情接口 GET /api/products/:id 校正数据
    if (window.ZZApi && ZZApi.online && id) {
      ZZApi.detail(id)
        .then(function (p) {
          if (!p) return;
          renderDetail(page, p);
          bindSku();
        })
        .catch(function () {});
    }
    bindSku();

    function bindSku() {
      let price = page.querySelector('.hyh-price-main [data-price]');
      let hero = page.querySelector('[data-hero]');
      let skus = page.querySelectorAll('.hyh-sku');
      skus.forEach(function (sku) {
        sku.addEventListener('click', function () {
          skus.forEach(function (s) {
            s.classList.remove('hyh-on');
          });
          sku.classList.add('hyh-on');
          if (price) price.textContent = sku.getAttribute('data-price');
          if (hero) hero.src = sku.getAttribute('data-img');
        });
      });

      let buy = page.querySelector('[data-buy]');
      if (buy) {
        buy.addEventListener('click', function () {
          /* 未登录拦截：购买商品必须先登录 */
          if (!HyhRequireLogin('购买商品')) return;
          toast('已为你锁定库存，请在 15 分钟内支付');
        });
      }

      let addCart = page.querySelector('[data-add-cart]');
      if (addCart) {
        addCart.addEventListener('click', function () {
          /* 未登录拦截：加入购物车必须先登录 */
          if (!HyhRequireLogin('加入购物车')) return;
          /* 已登录：把商品真实存入本地购物车 */
          let cart = [];
          try { cart = JSON.parse(localStorage.getItem('zz_cart')) || []; } catch (e) {}
          if (!cart.some(function (item) { return item.id === product.id; })) {
            cart.push({ id: product.id, title: product.title, price: product.price, img: product.img });
            localStorage.setItem('zz_cart', JSON.stringify(cart));
          }
          toast('已加入购物车（共 ' + cart.length + ' 件）');
        });
      }

      let tip = page.querySelector('[data-tip]');
      let close = page.querySelector('[data-tip-close]');
      if (close && tip) {
        close.addEventListener('click', function () {
          tip.style.display = 'none';
        });
      }
      mountIcons(page);
      syncStars(page);
    }
  }

  /* ---------------- 搜索结果页 ---------------- */
  function resultRowHtml(p) {
    let tags = ['快优惠选'].concat(p.tags || []).filter(function (t, i, arr) {
      return arr.indexOf(t) === i;
    }).slice(0, 3);
    return (
      '<article class="hyh-res-item">' +
      '<a class="hyh-res-media" href="detail.html?id=' + p.id + '">' +
      '<img src="assets/img/' + p.img + '" alt="' + p.title + '">' +
      '<span class="hyh-res-live">直播中</span>' +
      '</a>' +
      '<div class="hyh-res-body">' +
      '<a class="hyh-res-title" href="detail.html?id=' + p.id + '">' +
      '<span class="hyh-q-badge">' + p.condition + '</span>' +
      '<span class="hyh-q-badge">' + p.grade + '</span> ' + p.title +
      '</a>' +
      '<p class="hyh-res-desc">' + (p.inspect[0] || '') + '</p>' +
      '<p class="hyh-res-desc">' + (p.inspect[1] || '') + '</p>' +
      '<div class="hyh-res-price"><span class="hyh-now"><small>¥</small>' + p.price + '</span>' +
      '<span class="hyh-promo">' + p.promo + '</span></div>' +
      '<div class="hyh-res-tags">' +
      tags.map(function (t, i) {
        return '<span class="' + (i === 0 ? 'hyh-chip-line' : 'hyh-chip-soft') + '">' + t + '</span>';
      }).join('') +
      '</div>' +
      '<div class="hyh-res-foot"><span>实拍' + p.shots + '</span><span>细节' + p.details + '</span></div>' +
      '</div>' +
      '<button class="hyh-res-star" data-star data-id="' + p.id + '" aria-label="收藏">' +
      '<span class="hyh-ico" data-ico="star"></span></button>' +
      '</article>'
    );
  }

  function initSearchResult() {
    let page = document.querySelector('[data-result-page]');
    if (!page) return;
    let params = new URLSearchParams(location.search);
    let q = (params.get('q') || params.get('hyh-q') || '').trim();
    let input = page.querySelector('[data-result-input]');
    if (input) input.value = q;

    // 没有搜索词时直接回搜索页
    if (!q) {
      location.replace('search.html');
      return;
    }
    let results = [];
    let sortKey = 'default';
    let priceAsc = true;
    let pageSize = 3;
    let visibleCount = 0;

    // 筛选状态：按"成色/容量/电池/价格"四项
    let filterState = { condition: '', capacity: '', battery: '', price: '' };

    /** 应用筛选条件 */
    function hyhApplyFilter() {
      visibleCount = pageSize;
      renderList();
    }

    /** 根据筛选条件过滤商品列表 */
    function hyhFilterProducts(list) {
      return list.filter(function (p) {
        // 成色：匹配 condition 字段（如"99新"→"99新"）
        if (filterState.condition && p.condition !== filterState.condition) return false;
        // 容量：匹配 capacity 字段（如"256G"）
        if (filterState.capacity) {
          const cap = p.capacity || '';
          const target = filterState.capacity;
          if (target === '1T' && !cap.includes('1T') && !cap.includes('1TB')) return false;
          if (target === '2T' && !cap.includes('2T') && !cap.includes('2TB')) return false;
          if (target !== '1T' && target !== '2T' && !cap.includes(target)) return false;
        }
        // 电池健康度：匹配 battery 字段
        if (filterState.battery) {
          const bat = p.battery || '';
          const target = filterState.battery;
          if (target === '95%+' && !bat.includes('95')) return false;
          if (target !== '95%+' && !bat.includes(target)) return false;
        }
        // 价格区间
        if (filterState.price) {
          const price = p.price || 0;
          const r = filterState.price;
          if (r === '1000 元以下' && price >= 1000) return false;
          if (r === '1000-3000 元' && (price < 1000 || price > 3000)) return false;
          if (r === '3000-5000 元' && (price < 3000 || price > 5000)) return false;
          if (r === '5000 元以上' && price <= 5000) return false;
        }
        return true;
      });
    }

    // 首次加载：先显示 ZHUAN 动画 1 秒，再渲染第一页
    const initWrap = page.querySelector('[data-load-more]');
    const initBrand = page.querySelector('[data-load-brand]');
    const initEnd = page.querySelector('[data-load-more-end]');
    if (initWrap) initWrap.hidden = false;
    if (initBrand) initBrand.style.display = 'block';
    if (initEnd) initEnd.hidden = true;

    function renderList() {
      let list = hyhFilterProducts(results);   // 应用筛选
      const totalCount = list.length;            // 筛选后的总数
      if (sortKey === 'hyh-price') list.sort(function (a, b) { return priceAsc ? a.price - b.price : b.price - a.price; });
      list = list.slice(0, visibleCount);
      let wrap = page.querySelector('[data-result-list]');
      let count = page.querySelector('[data-result-count]');
      if (count) count.textContent = '共 ' + totalCount + ' 件宝贝';
      if (!totalCount) {
        wrap.innerHTML =
          '<div class="hyh-empty-wrap">' +
          '<img src="assets/img/empty-box.svg" alt="暂无结果">' +
          '<p>没有找到「' + q + '」相关宝贝</p>' +
          '<p class="hyh-empty-sub">试试调整筛选条件，或换个关键词</p>' +
          '</div>';
        page.querySelector('[data-load-more]').hidden = true;
        return;
      }
      wrap.innerHTML = list.map(resultRowHtml).join('');
      mountIcons(wrap);
      syncStars(wrap);

      // 分页状态
      const loadWrap = page.querySelector('[data-load-more]');
      const brand = page.querySelector('[data-load-brand]');
      const loadEnd = page.querySelector('[data-load-more-end]');
      loadWrap.hidden = false;
      if (visibleCount >= totalCount) {
        brand.style.display = 'none';
        loadEnd.hidden = false;
      } else {
        brand.style.display = 'block';
        loadEnd.hidden = true;
      }
    }

    // 滚动到底部自动加载更多
    let loading = false;
    function hyhTryLoadMore() {
      if (loading) return;
      const filtered = hyhFilterProducts(results);
      if (visibleCount >= filtered.length) return;
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 200) {
        loading = true;
        const brand = page.querySelector('[data-load-brand]');
        if (brand) brand.style.opacity = '1';
        setTimeout(function () {
          visibleCount += pageSize;
          renderList();
          loading = false;
        }, 600);
      }
    }
    window.addEventListener('scroll', hyhTryLoadMore, { passive: true });

    function renderBrand() {
      let brandWrap = page.querySelector('[data-brand-card]');
      if (!brandWrap) return;
      if (!results.length) {
        brandWrap.style.display = 'none';
        return;
      }
      let brand = results[0].brand;
      let logo = brand === '苹果' ? '<img src="assets/img/apple.svg" alt="苹果">' : '<span>' + brand.slice(0, 1) + '</span>';
      brandWrap.innerHTML =
        '<span class="hyh-brand-logo">' + logo + '</span>' +
        '<b>' + brand + '</b>' +
        '<a class="hyh-brand-link" href="javascript:;" data-toast="' + brand + '品牌馆">去品牌馆 <span class="hyh-ico" data-ico="right"></span></a>';
    }

    function renderModels() {
      let wrap = page.querySelector('[data-model-scroll]');
      if (!wrap) return;
      wrap.innerHTML = results.slice(0, 6).map(function (p, i) {
        return (
          '<a class="hyh-model-card" href="detail.html?id=' + p.id + '">' +
          '<span class="hyh-rank">' + (i + 1) + '</span>' +
          '<span class="hyh-model-thumb"><img src="assets/img/' + p.img + '" alt=""></span>' +
          '<span class="hyh-model-name">' + p.title.slice(0, 14) + '</span>' +
          '<span class="hyh-model-price">¥' + p.price + '</span>' +
          '</a>'
        );
      }).join('');
    }

    function paint() {
      renderBrand();
      renderModels();
      renderList();
      mountIcons(page);
      syncStars(page);
    }

    // 在线状态调用 GET /api/search，离线时使用本地数据检索
    // 先显示 ZHUAN 加载动画 1 秒，再渲染第一页
    setTimeout(function () {
      function hyhInitDone() {
        visibleCount = Math.min(pageSize, results.length);
        paint();
      }
      if (window.ZZApi && ZZApi.online) {
        ZZApi.search(q)
          .then(function (data) { results = data.list || []; hyhInitDone(); })
          .catch(function () { results = window.ZZ ? ZZ.searchProducts(q) : []; hyhInitDone(); });
      } else {
        results = window.ZZ ? ZZ.searchProducts(q) : [];
        hyhInitDone();
      }
    }, 800);

    page.querySelectorAll('[data-sort]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        let key = btn.getAttribute('data-sort');
        if (key === 'model') return;
        if (key === 'hyh-price') {
          if (sortKey === 'hyh-price') priceAsc = !priceAsc;
          sortKey = 'hyh-price';
        } else {
          sortKey = 'default';
        }
        page.querySelectorAll('[data-sort]').forEach(function (b) {
          b.classList.toggle('hyh-on', b === btn);
        });
        let arrows = page.querySelectorAll('[data-sort-arrow]');
        if (arrows[0]) arrows[0].textContent = sortKey === 'default' ? '↓' : '';
        if (arrows[1]) arrows[1].textContent = sortKey === 'hyh-price' ? (priceAsc ? '↑' : '↓') : '';
        renderList();
      });
    });

    /* ========== 底部筛选弹层（参考图：成色/容量/电池/价格区间） ========== */
    const hyhFilterOptions = {
      '成色': {
        cols: 3,
        items: [
          { title: '99新', desc: '几乎没有使用痕迹' },
          { title: '95新', desc: '轻微使用痕迹' },
          { title: '9成新', desc: '中度使用痕迹' },
          { title: '8成新', desc: '明显使用痕迹' }
        ]
      },
      '容量': {
        cols: 3,
        items: [
          { title: '2T', desc: '极致数据存储' },
          { title: '1T', desc: '大量数据留存' },
          { title: '512G', desc: '专业内容处理' },
          { title: '256G', desc: '多元娱乐创作' },
          { title: '128G', desc: '常规应用存储' },
          { title: '64G', desc: '日常轻量需求' }
        ]
      },
      '电池健康度': {
        cols: 2,
        items: [
          { title: '95%+', desc: '电池健康优秀' },
          { title: '90%-95%', desc: '电池健康良好' },
          { title: '85%-90%', desc: '电池健康一般' },
          { title: '80%-85%', desc: '电池健康偏差' }
        ]
      },
      '价格区间': {
        cols: 2,
        items: [
          { title: '1000 元以下', desc: '入门预算' },
          { title: '1000-3000 元', desc: '主流价位' },
          { title: '3000-5000 元', desc: '中高端' },
          { title: '5000 元以上', desc: '旗舰机型' }
        ]
      }
    };

    const hyhMask = page.querySelector('[data-filter-mask]');
    const hyhSheet = page.querySelector('[data-filter-sheet]');
    const hyhTitle = page.querySelector('[data-filter-title]');
    const hyhBody = page.querySelector('[data-filter-body]');

    function hyhOpenSheet(name) {
      const config = hyhFilterOptions[name];
      if (!config) { toast('筛选：' + name + '（演示）'); return; }
      hyhTitle.textContent = name;
      hyhBody.innerHTML = '';
      const grid = document.createElement('div');
      grid.className = 'hyh-filter-grid hyh-filter-grid--' + config.cols;
      config.items.forEach(function (item) {
        const opt = document.createElement('div');
        opt.className = 'hyh-filter-opt';
        opt.innerHTML = '<div class="hyh-filter-opt-title">' + item.title + '</div>' +
                        '<div class="hyh-filter-opt-desc">' + item.desc + '</div>';
        opt.addEventListener('click', function () {
          grid.querySelectorAll('.hyh-filter-opt--active').forEach(function (o) {
            o.classList.remove('hyh-filter-opt--active');
          });
          opt.classList.add('hyh-filter-opt--active');
        });
        grid.appendChild(opt);
      });
      hyhBody.appendChild(grid);
      hyhMask.hidden = false;
      hyhSheet.hidden = false;
    }

    function hyhCloseSheet() {
      hyhMask.hidden = true;
      hyhSheet.hidden = true;
    }

    page.querySelectorAll('[data-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        const name = chip.getAttribute('data-filter');
        if (name === '快优惠选') {
          chip.classList.toggle('hyh-on');
          return;
        }
        hyhOpenSheet(name);
      });
    });

    if (hyhMask) hyhMask.addEventListener('click', hyhCloseSheet);
    const hyhClose = page.querySelector('[data-filter-close]');
    if (hyhClose) hyhClose.addEventListener('click', hyhCloseSheet);
    const hyhReset = page.querySelector('[data-filter-reset]');
    if (hyhReset) hyhReset.addEventListener('click', function () {
      hyhBody.querySelectorAll('.hyh-filter-opt--active').forEach(function (o) {
        o.classList.remove('hyh-filter-opt--active');
      });
    });
    const hyhOk = page.querySelector('[data-filter-ok]');
    if (hyhOk) hyhOk.addEventListener('click', function () {
      const activeOpt = hyhBody.querySelector('.hyh-filter-opt--active .hyh-filter-opt-title');
      const name = hyhTitle.textContent;
      hyhCloseSheet();
      if (!activeOpt) {
        // 没选就清空该筛选
        if (name === '成色') filterState.condition = '';
        if (name === '容量') filterState.capacity = '';
        if (name === '电池健康度') filterState.battery = '';
        if (name === '价格区间') filterState.price = '';
        toast('已清除「' + name + '」筛选');
        hyhApplyFilter();
        return;
      }
      const value = activeOpt.textContent;
      if (name === '成色') filterState.condition = value;
      if (name === '容量') filterState.capacity = value;
      if (name === '电池健康度') filterState.battery = value;
      if (name === '价格区间') filterState.price = value;
      toast('已筛选：' + name + ' · ' + value);
      hyhApplyFilter();
    });

    let clear = page.querySelector('[data-result-clear]');
    if (clear) {
      clear.addEventListener('click', function () {
        location.href = 'search.html';
      });
    }

    if (input) {
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          let v = input.value.trim();
          if (v) location.href = 'search-result.html?q=' + encodeURIComponent(v);
        }
      });
    }

    let top = page.querySelector('[data-back-top]');
    if (top) {
      top.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------------- 全局交互 ---------------- */
  function bindGlobal() {
    document.addEventListener('click', function (e) {
      let star = e.target.closest('[data-star]');
      if (star) {
        e.preventDefault();
        e.stopPropagation();
        toggleStar(star);
        return;
      }
      let sell = e.target.closest('[data-sell]');
      if (sell) {
        e.preventDefault();
        toast('发布闲置：请先完成实名认证');
        return;
      }
      let channel = e.target.closest('[data-channel]');
      if (channel) {
        e.preventDefault();
        toast(channel.getAttribute('data-channel') + '频道 · 演示版');
        return;
      }
      let simpleToast = e.target.closest('[data-toast]');
      if (simpleToast) {
        e.preventDefault();
        toast(simpleToast.getAttribute('data-toast'));
        return;
      }
      let logout = e.target.closest('[data-logout]');
      if (logout) {
        e.preventDefault();
        if (!confirm('确定要退出登录吗？')) return;
        localStorage.removeItem('zz_token');
        localStorage.removeItem('zz_user');
        toast('已退出登录');
        setTimeout(function () { location.reload(); }, 800);
        return;
      }
      let back = e.target.closest('[data-back]');
      if (back) {
        e.preventDefault();
        if (history.length > 1) history.back();
        else location.href = 'index.html';
        return;
      }
      let enable = e.target.closest('[data-enable-location]');
      if (enable) {
        e.preventDefault();
        toast('已开启位置权限，正在为你推荐附近门店');
        return;
      }
      let card = e.target.closest('[data-href]');
      if (card) {
        location.href = card.getAttribute('data-href');
      }
    });

    let tops = document.querySelectorAll('[data-back-top]');
    for (let i = 0; i < tops.length; i++) {
      tops[i].addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------------- 首页 banner 自动轮播 ---------------- */
  function initBanner() {
    let box = document.querySelector('[data-banner]');
    if (!box) return;
    let track = box.querySelector('[data-banner-track]');
    if (!track) return;
    let slides = track.children;
    let dots = box.querySelectorAll('.hyh-banner-dot');
    let index = 0;
    let timer = null;
    let startX = 0;
    let delta = 0;
    let dragging = false;

    function go(n) {
      index = (n + slides.length) % slides.length;
      track.style.transform = 'translateX(' + -index * 100 + '%)';
      for (let k = 0; k < dots.length; k++) {
        dots[k].classList.toggle('hyh-on', k === index);
      }
    }

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function play() {
      stop();
      timer = setInterval(function () {
        go(index + 1);
      }, 4000);
    }

    for (let i = 0; i < dots.length; i++) {
      (function (n) {
        dots[n].addEventListener('click', function () {
          go(n);
          play();
        });
      })(i);
    }

    // 手势滑动切换
    track.addEventListener('touchstart', function (e) {
      dragging = true;
      startX = e.touches[0].clientX;
      delta = 0;
      stop();
    }, { passive: true });

    track.addEventListener('touchmove', function (e) {
      if (!dragging) return;
      delta = e.touches[0].clientX - startX;
    }, { passive: true });

    track.addEventListener('touchend', function () {
      if (!dragging) return;
      dragging = false;
      if (Math.abs(delta) > 36) go(index + (delta < 0 ? 1 : -1));
      play();
    });

    // 鼠标悬停 / 页面切到后台时暂停
    box.addEventListener('mouseenter', stop);
    box.addEventListener('mouseleave', play);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else play();
    });

    go(0);
    play();
  }

  /* ---------------- 滚动监听：吸顶阴影 + 回到顶部按钮显隐 ---------------- */
  function initScrollSpy() {
    let bar = document.querySelector('.hyh-topbar');
    let auto = document.querySelector('[data-back-top-auto]');
    if (!bar && !auto) return;
    let ticking = false;

    function update() {
      ticking = false;
      let y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (bar) bar.classList.toggle('hyh-is-scrolled', y > 8);
      if (auto) auto.classList.toggle('hyh-back-top--hide', y < 360);
    }

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  /* ---------------- 启动 ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    mountStatusbar();
    mountTabbar();
    mountIcons();
    mountLoginState();
    bindGlobal();
    initBanner();
    initScrollSpy();
    initLogin();
    initSearch();

    // 优先等待接口数据（ZZApi.ready），失败时使用本地 products.js 数据
    let ready = (window.ZZApi && window.ZZApi.ready) || Promise.resolve(false);
    ready.then(function () {
      mountWaterfalls();
      initDetail();
      initSearchResult();
      let detailStar = document.querySelector('[data-detail-fav]');
      if (detailStar) syncStars(document.querySelector('[data-detail-page]'));
    });
  });

  window.ZZ = window.ZZ || {};
  window.ZZ.toast = toast;
  window.ZZ.renderProducts = renderProducts;
})();

/* ---------------- 独立页增强：注册页校验 + 详情页 AI 导购 ---------------- */
(() => {
  const showTip = (msg) => {
    let el = document.querySelector('.hyh-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'hyh-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showTip.timer);
    showTip.timer = setTimeout(() => el.classList.remove('show'), 1800);
  };

  /* 注册页：前端校验 + 调用 /api/register */
  const regForm = document.querySelector('[data-register-form]');
  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const phone = regForm.phone.value.trim();
      const pwd = regForm.password.value;
      const confirm = regForm.confirm.value;
      const agreed = document.querySelector('[data-agree].hyh-on');
      if (!/^1\d{10}$/.test(phone)) return showTip('请输入 11 位手机号');
      if (pwd.length < 6) return showTip('密码至少 6 位');
      if (pwd !== confirm) return showTip('两次输入的密码不一致');
      if (!agreed) return showTip('请先阅读并同意协议');
      try {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, password: pwd })
        });
        const json = await res.json();
        if (json.code !== 0) return showTip(json.message || '注册失败');
        showTip('注册成功，正在跳转登录');
        setTimeout(() => { location.href = 'login.html'; }, 900);
      } catch (err) {
        showTip('请通过本地服务访问以完成注册');
      }
    });
  }

  /* 详情页：AI 导购点评 */
  const aiBtn = document.querySelector('[data-ai-ask]');
  if (!aiBtn) return;
  const replyBox = document.querySelector('[data-ai-reply]');
  aiBtn.addEventListener('click', async () => {
    const title = document.querySelector('[data-d-title]');
    const price = document.querySelector('[data-price]');
    const context = [title && title.textContent.trim(), price && price.textContent.trim()]
      .filter(Boolean)
      .join(' | ');
    aiBtn.disabled = true;
    replyBox.textContent = 'AI 正在分析这件商品…';
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: '这件二手商品值得买吗？请给出 2 条验货关注点。', context })
      });
      const json = await res.json();
      replyBox.textContent = (json.data && json.data.reply) || '暂时没有拿到建议，请稍后重试。';
    } catch (err) {
      replyBox.textContent = 'AI 服务暂不可用，可先参考验货报告与实拍细节。';
    } finally {
      aiBtn.disabled = false;
    }
  });
})();
