/* ==========================================================
   转转 · 后台管理脚本（接口驱动，含登录拦截、CRUD、分页、Canvas 图表）
   作者：黄煜涵  学号：24002120519  时间：2026-11
   ========================================================== */
(function () {
  'use strict';

  let HyhTOKEN_KEY = 'zz_admin_token';
  let HyhState = { view: 'dashboard', productPage: 1, userPage: 1, favPage: 1 };

  function HyhEl(sel, root) { return (root || document).querySelector(sel); }
  function HyhEls(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function HyhToast(msg) {
    let el = HyhEl('#toast');
    el.textContent = msg;
    el.classList.add('hyh-show');
    clearTimeout(HyhToast._t);
    HyhToast._t = setTimeout(function () { el.classList.remove('hyh-show'); }, 1800);
  }

  function HyhToken() { return localStorage.getItem(HyhTOKEN_KEY) || ''; }

  /* 统一请求：401 一律拦截并回到登录层 */
  function HyhApi(path, options) {
    options = options || {};
    let headers = { 'Content-Type': 'application/json' };
    if (HyhToken()) headers.Authorization = 'Bearer ' + HyhToken();
    return fetch(path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (res.status === 401) {
          localStorage.removeItem(HyhTOKEN_KEY);
          HyhShowGate('登录已过期，请重新登录');
          throw new Error(json.message || '未登录');
        }
        if (json.code !== 0) throw new Error(json.message || '请求失败');
        return json.data;
      });
    });
  }

  /* ---------------- 登录拦截 ---------------- */
  function HyhShowGate(msg) {
    HyhEl('#loginGate').hidden = false;
    HyhEl('#layout').hidden = true;
    HyhEl('#gateErr').textContent = msg || '';
  }

  function HyhEnterApp(user) {
    HyhEl('#loginGate').hidden = true;
    HyhEl('#layout').hidden = false;
    let who = HyhEl('#whoami');
    if (who) who.textContent = (user ? user.nickname + '（' + user.role + '）' : '');
    HyhLoadStats();
    HyhLoadProducts();
    HyhLoadUsers();
    HyhLoadFavorites();
  }

  HyhEl('#loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    let phone = HyhEl('#adminPhone').value.trim();
    let password = HyhEl('#adminPassword').value;
    HyhApi('/api/login', { method: 'POST', body: { phone: phone, password: password } })
      .then(function (data) {
        if (data.user.role !== 'admin') {
          HyhEl('#gateErr').textContent = '该账号不是管理员，无法进入后台';
          return;
        }
        localStorage.setItem(HyhTOKEN_KEY, data.token);
        HyhEnterApp(data.user);
      })
      .catch(function (err) { HyhEl('#gateErr').textContent = err.message; });
  });

  HyhEl('#logoutBtn').addEventListener('click', function () {
    HyhApi('/api/logout', { method: 'POST' }).catch(function () {}).then(function () {
      localStorage.removeItem(HyhTOKEN_KEY);
      HyhShowGate('已退出登录');
    });
  });

  /* ---------------- 视图切换（左侧导航） ---------------- */
  let HyhTITLES = { dashboard: '数据仪表盘', products: '商品管理', users: '用户管理', favorites: '收藏记录' };
  HyhEls('.hyh-nav-link[data-view]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      HyhState.view = link.getAttribute('data-view');
      HyhEls('.hyh-nav-link[data-view]').forEach(function (l) { l.classList.toggle('hyh-on', l === link); });
      ['dashboard', 'products', 'users', 'favorites'].forEach(function (v) {
        HyhEl('#view' + v.charAt(0).toUpperCase() + v.slice(1)).hidden = v !== HyhState.view;
      });
      HyhEl('#viewTitle').textContent = HyhTITLES[HyhState.view];
      /* 切回对应视图时重新加载数据，避免隐藏后图片/内容丢失 */
      if (HyhState.view === 'dashboard') HyhLoadStats();
      if (HyhState.view === 'products') HyhLoadProducts();
      if (HyhState.view === 'users') HyhLoadUsers();
      if (HyhState.view === 'favorites') HyhLoadFavorites();
    });
  });

  /* ---------------- 仪表盘 ---------------- */
  function HyhLoadStats() {
    HyhApi('/api/stats').then(function (data) {
      Object.keys(data.totals).forEach(function (k) {
        let el = HyhEl('[data-stat="' + k + '"]');
        if (el) el.textContent = k === 'avgPrice' ? '¥' + data.totals[k] : data.totals[k];
      });
      HyhDrawBar(data.byCategory);
      HyhDrawLine(data.recent);
    }).catch(function (err) { HyhToast(err.message); });
  }

  function HyhChartBase(canvas, pad) {
    let dpr = window.devicePixelRatio || 1;
    let rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    let ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, rect.width, rect.height);
    return { ctx: ctx, w: rect.width, h: rect.height, pad: pad };
  }

  function HyhDrawBar(list) {
    let c = HyhChartBase(HyhEl('#barChart'), 30);
    let ctx = c.ctx, w = c.w, h = c.h;
    if (!list.length) return;
    let max = Math.max.apply(null, list.map(function (i) { return i.value; })) || 1;
    let plotH = h - 52;
    let slot = (w - 20) / list.length;
    let barW = Math.min(38, slot * 0.5);

    ctx.strokeStyle = '#eeeef2';
    ctx.lineWidth = 1;
    for (let g = 0; g <= 4; g++) {
      let y = 14 + plotH * g / 4;
      ctx.beginPath();
      ctx.moveTo(10, y);
      ctx.lineTo(w - 10, y);
      ctx.stroke();
      ctx.fillStyle = '#9a9aa6';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'hyh-right';
      ctx.fillText(Math.round(max * (4 - g) / 4), w - 2, y - 3);
    }

    list.forEach(function (item, i) {
      let bh = plotH * item.value / max;
      let x = 14 + slot * i + (slot - barW) / 2;
      let y = 14 + plotH - bh;
      let grad = ctx.createLinearGradient(0, y, 0, y + bh);
      grad.addColorStop(0, '#ffe60f');
      grad.addColorStop(1, '#ffc400');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, barW, bh, 5) : ctx.rect(x, y, barW, bh);
      ctx.fill();

      ctx.fillStyle = '#333';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.value, x + barW / 2, y - 6);
      ctx.fillStyle = '#6b6b73';
      ctx.font = '11px sans-serif';
      ctx.fillText(item.name, x + barW / 2, 14 + plotH + 18);
    });
  }

  function HyhDrawLine(list) {
    let c = HyhChartBase(HyhEl('#lineChart'), 30);
    let ctx = c.ctx, w = c.w, h = c.h;
    if (!list.length) return;
    let max = Math.max.apply(null, list.map(function (i) { return i.value; })) || 1;
    let plotH = h - 52;
    let stepX = (w - 40) / (list.length - 1 || 1);
    let pts = list.map(function (item, i) {
      return {
        x: 24 + stepX * i,
        y: 14 + plotH - plotH * item.value / max,
        v: item.value,
        label: item.date
      };
    });

    ctx.strokeStyle = '#eeeef2';
    for (let g = 0; g <= 4; g++) {
      let y = 14 + plotH * g / 4;
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(w - 12, y);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(pts[0].x, 14 + plotH);
    pts.forEach(function (p) { ctx.lineTo(p.x, p.y); });
    ctx.lineTo(pts[pts.length - 1].x, 14 + plotH);
    ctx.closePath();
    let area = ctx.createLinearGradient(0, 14, 0, 14 + plotH);
    area.addColorStop(0, 'rgba(255,214,0,.45)');
    area.addColorStop(1, 'rgba(255,214,0,0)');
    ctx.fillStyle = area;
    ctx.fill();

    ctx.beginPath();
    pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
    ctx.strokeStyle = '#f5b800';
    ctx.lineWidth = 2;
    ctx.stroke();

    pts.forEach(function (p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = '#f5b800';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#333';
      ctx.font = '11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.v, p.x, p.y - 9);
      ctx.fillStyle = '#6b6b73';
      ctx.fillText(p.label, p.x, 14 + plotH + 18);
    });
  }

  /* ---------------- 分页 ---------------- */
  function HyhRenderPager(el, page, size, total, onGo) {
    let pages = Math.max(1, Math.ceil(total / size));
    let html = '<span>共 ' + total + ' 条 / ' + pages + ' 页</span>';
    html += '<button ' + (page <= 1 ? 'disabled' : '') + ' data-go="' + (page - 1) + '">上一页</button>';
    for (let i = 1; i <= pages; i++) {
      html += '<button class="' + (i === page ? 'hyh-on' : '') + '" data-go="' + i + '">' + i + '</button>';
    }
    html += '<button ' + (page >= pages ? 'disabled' : '') + ' data-go="' + (page + 1) + '">下一页</button>';
    el.innerHTML = html;
    HyhEls('button[data-go]', el).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.disabled) return;
        onGo(Number(btn.getAttribute('data-go')));
      });
    });
  }

  /* ---------------- 商品管理 ---------------- */
  function HyhLoadProducts() {
    let kw = HyhEl('#productSearch').value.trim();
    HyhApi('/api/admin/products?page=' + HyhState.productPage + '&size=8&keyword=' + encodeURIComponent(kw))
      .then(function (data) {
        HyhEl('#productBody').innerHTML = data.list.map(function (p) {
          return '<tr>' +
            '<td><img class="hyh-table-thumb" src="images/' + p.img + '" alt="' + p.title + '"></td>' +
            '<td><div class="hyh-table-title" title="' + p.title + '">' + p.title + '</div>' +
              '<div class="hyh-table-meta">' + p.brand + ' · ' + p.category + ' · ' + p.condition + '</div></td>' +
            '<td>' + p.brand + '</td>' +
            '<td>' + p.category + '</td>' +
            '<td>' + p.condition + '</td>' +
            '<td class="hyh-table-price">¥' + p.price + (p.orig ? ' <del>¥' + p.orig + '</del>' : '') + '</td>' +
            '<td>' +
              '<button class="hyh-btn hyh-btn--ghost hyh-btn--mini" data-edit="' + p.id + '">编辑</button> ' +
              '<button class="hyh-btn hyh-btn--danger" data-del="' + p.id + '">删除</button>' +
            '</td>' +
            '</tr>';
        }).join('') || '<tr><td colspan="7" class="hyh-table-empty">暂无数据</td></tr>';
        HyhRenderPager(HyhEl('#productPager'), data.page, data.size, data.total, function (p) {
          HyhState.productPage = p; HyhLoadProducts();
        });
        HyhEls('#productBody [data-edit]').forEach(function (btn) {
          btn.addEventListener('click', function () { HyhOpenModal(btn.getAttribute('data-edit')); });
        });
        HyhEls('#productBody [data-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (!confirm('确认删除商品 ' + btn.getAttribute('data-del') + ' ？')) return;
            HyhApi('/api/admin/products/' + btn.getAttribute('data-del'), { method: 'DELETE' })
              .then(function () { HyhToast('删除成功'); HyhLoadProducts(); HyhLoadStats(); })
              .catch(function (e) { HyhToast(e.message); });
          });
        });
      }).catch(function (e) { HyhToast(e.message); });
  }

  let HyhEditingId = null;

  function HyhOpenModal(id) {
    HyhEditingId = id || null;
    let form = HyhEl('#productForm');
    form.reset();
    HyhEl('#modal').hidden = false;
    HyhEl('#modalTitle').textContent = id ? '编辑商品 ' + id : '新增商品';
    form.elements.id.readOnly = !!id;
    if (!id) return;
    HyhApi('/api/products/' + id).then(function (p) {
      Object.keys(p).forEach(function (k) {
        let field = form.elements[k];
        if (!field) return;
        field.value = Array.isArray(p[k]) ? p[k].join(',') : p[k];
      });
    }).catch(function (e) { HyhToast(e.message); });
  }

  HyhEl('#productAddBtn').addEventListener('click', function () { HyhOpenModal(null); });
  HyhEl('#modalCancel').addEventListener('click', function () { HyhEl('#modal').hidden = true; });

  HyhEl('#productForm').addEventListener('submit', function (e) {
    e.preventDefault();
    let form = e.target;
    let body = {
      id: form.elements.id.value.trim(),
      brand: form.elements.brand.value.trim(),
      category: form.elements.category.value.trim(),
      title: form.elements.title.value.trim(),
      price: Number(form.elements.price.value),
      orig: Number(form.elements.orig.value || 0),
      condition: form.elements.condition.value.trim(),
      capacity: form.elements.capacity.value.trim(),
      promo: form.elements.promo.value.trim(),
      tags: form.elements.tags.value,
      keywords: form.elements.keywords.value,
      desc: form.elements.desc.value.trim()
    };
    let req = HyhEditingId
      ? HyhApi('/api/admin/products/' + HyhEditingId, { method: 'PUT', body: body })
      : HyhApi('/api/admin/products', { method: 'POST', body: body });
    req.then(function () {
      HyhEl('#modal').hidden = true;
      HyhToast(HyhEditingId ? '修改成功' : '新增成功');
      HyhLoadProducts();
      HyhLoadStats();
    }).catch(function (err) { HyhToast(err.message); });
  });

  /* ---------------- 用户管理 ---------------- */
  function HyhLoadUsers() {
    let kw = HyhEl('#userSearch').value.trim();
    HyhApi('/api/admin/users?page=' + HyhState.userPage + '&size=6&keyword=' + encodeURIComponent(kw))
      .then(function (data) {
        HyhState.users = data.list;
        HyhEl('#userBody').innerHTML = data.list.map(function (u) {
          return '<tr>' +
            '<td>' + u.phone + '</td>' +
            '<td>' + (u.nickname || '—') + '</td>' +
            '<td>' + (u.role === 'admin' ? '管理员' : '普通用户') + '</td>' +
            '<td>' + String(u.created_at).slice(0, 10) + '</td>' +
            '<td>' +
              '<button class="hyh-btn hyh-btn--ghost hyh-btn--mini" data-view-user="' + u.phone + '">详情</button> ' +
              '<button class="hyh-btn hyh-btn--ghost hyh-btn--mini" data-edit-user="' + u.phone + '">编辑</button> ' +
              '<button class="hyh-btn hyh-btn--danger" data-del-user="' + u.phone + '">删除</button>' +
            '</td>' +
            '</tr>';
        }).join('') || '<tr><td colspan="5" class="hyh-table-empty">暂无数据</td></tr>';
        HyhRenderPager(HyhEl('#userPager'), data.page, data.size, data.total, function (p) {
          HyhState.userPage = p; HyhLoadUsers();
        });
        HyhEls('#userBody [data-edit-user]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const phone = btn.getAttribute('data-edit-user');
            const user = (HyhState.users || []).find(function (item) { return item.phone === phone; });
            if (user) HyhOpenUserModal(user);
          });
        });
        HyhEls('#userBody [data-view-user]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            HyhShowUserDetail(btn.getAttribute('data-view-user'));
          });
        });
        HyhEls('#userBody [data-del-user]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            let phone = btn.getAttribute('data-del-user');
            if (!confirm('确认删除用户 ' + phone + ' ？')) return;
            HyhApi('/api/admin/users/' + phone, { method: 'DELETE' })
              .then(function () { HyhToast('删除成功'); HyhLoadUsers(); HyhLoadStats(); })
              .catch(function (e) { HyhToast(e.message); });
          });
        });
      }).catch(function (e) { HyhToast(e.message); });
  }

  /* 用户编辑弹窗 */
  function HyhOpenUserModal(user) {
    const form = HyhEl('#userForm');
    form.elements.phoneValue.value = user.phone;
    form.elements.phoneText.value = user.phone;
    form.elements.nickname.value = user.nickname || '';
    form.elements.role.value = user.role === 'admin' ? 'admin' : 'user';
    HyhEl('#userModal').hidden = false;
  }

  HyhEl('#userForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const form = e.target;
    const phone = form.elements.phoneValue.value;
    HyhApi('/api/admin/users/' + encodeURIComponent(phone), {
      method: 'PUT',
      body: { nickname: form.elements.nickname.value.trim(), role: form.elements.role.value }
    }).then(function () {
      HyhEl('#userModal').hidden = true;
      HyhToast('保存成功');
      HyhLoadUsers();
    }).catch(function (err) { HyhToast(err.message); });
  });

  HyhEl('#userModalCancel').addEventListener('click', function () {
    HyhEl('#userModal').hidden = true;
  });

  /* ---------------- 新增用户弹窗 ---------------- */
  HyhEl('#userAddBtn').addEventListener('click', function () {
    HyhEl('#userAddForm').reset();
    HyhEl('#userAddModal').hidden = false;
  });
  HyhEl('#userAddCancel').addEventListener('click', function () {
    HyhEl('#userAddModal').hidden = true;
  });
  HyhEl('#userAddForm').addEventListener('submit', function (e) {
    e.preventDefault();
    let form = e.target;
    HyhApi('/api/admin/users', {
      method: 'POST',
      body: {
        phone: form.elements.phone.value.trim(),
        password: form.elements.password.value,
        nickname: form.elements.nickname.value.trim(),
        role: form.elements.role.value
      }
    }).then(function () {
      HyhEl('#userAddModal').hidden = true;
      HyhToast('新增用户成功');
      HyhState.userPage = 1;
      HyhLoadUsers();
      HyhLoadStats();
    }).catch(function (err) { HyhToast(err.message); });
  });

  /* ---------------- 收藏记录 ---------------- */
  function HyhLoadFavorites() {
    let kw = HyhEl('#favoriteSearch').value.trim();
    HyhApi('/api/admin/favorites?page=' + HyhState.favPage + '&size=6&keyword=' + encodeURIComponent(kw))
      .then(function (data) {
        HyhState.favs = data.list;
        HyhEl('#favoriteBody').innerHTML = data.list.map(function (f) {
          return '<tr>' +
            '<td>' + f.id + '</td>' +
            '<td>' + f.user_phone + '</td>' +
            '<td><div class="hyh-table-title" title="' + (f.title || f.product_id) + '">' + (f.title || f.product_id) + '</div></td>' +
            '<td class="hyh-table-price">¥' + (f.price || '—') + '</td>' +
            '<td>' + String(f.created_at).slice(0, 16).replace('T', ' ') + '</td>' +
            '<td>' +
              '<button class="hyh-btn hyh-btn--ghost hyh-btn--mini" data-edit-fav="' + f.id + '" data-user-phone="' + f.user_phone + '" data-product-id="' + f.product_id + '">编辑</button> ' +
              '<button class="hyh-btn hyh-btn--danger" data-del-fav="' + f.id + '">删除</button>' +
            '</td>' +
            '</tr>';
        }).join('') || '<tr><td colspan="6" class="hyh-table-empty">暂无数据</td></tr>';
        HyhRenderPager(HyhEl('#favoritePager'), data.page, data.size, data.total, function (p) {
          HyhState.favPage = p; HyhLoadFavorites();
        });
        HyhEls('#favoriteBody [data-edit-fav]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            HyhOpenFavEditModal(btn.getAttribute('data-edit-fav'), btn.getAttribute('data-user-phone'), btn.getAttribute('data-product-id'));
          });
        });
        HyhEls('#favoriteBody [data-del-fav]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            HyhApi('/api/admin/favorites/' + btn.getAttribute('data-del-fav'), { method: 'DELETE' })
              .then(function () { HyhToast('删除成功'); HyhLoadFavorites(); HyhLoadStats(); })
              .catch(function (e) { HyhToast(e.message); });
          });
        });
      }).catch(function (e) { HyhToast(e.message); });
  }

  /* 搜索与分页联动 */
  HyhEl('#productSearch').addEventListener('input', function () { HyhState.productPage = 1; HyhLoadProducts(); });
  HyhEl('#userSearch').addEventListener('input', function () { HyhState.userPage = 1; HyhLoadUsers(); });
  HyhEl('#favoriteSearch').addEventListener('input', function () { HyhState.favPage = 1; HyhLoadFavorites(); });

  window.addEventListener('resize', function () {
    if (HyhState.view === 'dashboard') HyhLoadStats();
  });

  /* ---------------- 启动：检查 token，有登录态直接进入后台 ---------------- */
  if (HyhToken()) {
    // 有 token，先试一次 stats 接口验证有效性
    HyhApi('/api/stats')
      .then(function () {
        // token 有效，直接进入后台
        HyhEnterApp(null);
      })
      .catch(function () {
        // token 无效，清掉并显示登录页
        localStorage.removeItem(HyhTOKEN_KEY);
        HyhShowGate('登录已过期，请重新登录');
      });
  } else {
    // 无 token，显示登录页
    HyhShowGate('');
  }

  /* ---------------- 收藏新增 ---------------- */
  HyhEl('#favoriteAddBtn').addEventListener('click', function () {
    HyhEl('#favoriteAddForm').reset();
    HyhEl('#favoriteAddModal').hidden = false;
  });
  HyhEl('#favoriteAddCancel').addEventListener('click', function () {
    HyhEl('#favoriteAddModal').hidden = true;
  });
  HyhEl('#favoriteAddForm').addEventListener('submit', function (e) {
    e.preventDefault();
    let form = e.target;
    HyhApi('/api/admin/favorites', {
      method: 'POST',
      body: {
        user_phone: form.elements.user_phone.value.trim(),
        product_id: form.elements.product_id.value.trim()
      }
    }).then(function () {
      HyhEl('#favoriteAddModal').hidden = true;
      HyhToast('新增收藏成功');
      HyhState.favPage = 1;
      HyhLoadFavorites();
      HyhLoadStats();
    }).catch(function (err) { HyhToast(err.message); });
  });

  /* ---------------- 收藏编辑 ---------------- */
  function HyhOpenFavEditModal(id, userPhone, productId) {
    let form = HyhEl('#favoriteEditForm');
    form.reset();
    form.elements.favId.value = id;
    form.elements.user_phone.value = userPhone;
    form.elements.product_id.value = productId;
    HyhEl('#favoriteEditModal').hidden = false;
  }
  HyhEl('#favoriteEditCancel').addEventListener('click', function () {
    HyhEl('#favoriteEditModal').hidden = true;
  });
  HyhEl('#favoriteEditForm').addEventListener('submit', function (e) {
    e.preventDefault();
    let form = e.target;
    let id = form.elements.favId.value;
    HyhApi('/api/admin/favorites/' + id, {
      method: 'PUT',
      body: {
        user_phone: form.elements.user_phone.value.trim(),
        product_id: form.elements.product_id.value.trim()
      }
    }).then(function () {
      HyhEl('#favoriteEditModal').hidden = true;
      HyhToast('修改收藏成功');
      HyhLoadFavorites();
      HyhLoadStats();
    }).catch(function (err) { HyhToast(err.message); });
  });

  /* ---------------- 用户详情 ---------------- */
  function HyhShowUserDetail(phone) {
    HyhApi('/api/admin/users/' + encodeURIComponent(phone))
      .then(function (u) {
        let html = '';
        html += '<div><b>手机号：</b>' + (u.phone || '—') + '</div>';
        html += '<div><b>昵称：</b>' + (u.nickname || '—') + '</div>';
        html += '<div><b>角色：</b>' + (u.role === 'admin' ? '管理员' : '普通用户') + '</div>';
        html += '<div><b>注册时间：</b>' + String(u.created_at || '—').slice(0, 19).replace('T', ' ') + '</div>';
        html += '<div><b>收藏数量：</b>' + (u.fav_count || 0) + ' 条</div>';
        HyhEl('#userDetailBody').innerHTML = html;
        HyhEl('#userDetailModal').hidden = false;
      })
      .catch(function (err) { HyhToast(err.message); });
  }
  HyhEl('#userDetailClose').addEventListener('click', function () {
    HyhEl('#userDetailModal').hidden = true;
  });
})();
