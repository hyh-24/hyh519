/*
  接口封装：优先请求本地 Node 服务，失败时回退到浏览器本地数据
  作者：黄煜涵（hyh）  学号：24002120519  时间：2026-11
*/
(function () {
  'use strict';

  const HyhONLINE = location.protocol === 'http:' || location.protocol === 'https:';

  const HyhApi = {
    online: false,
    token: localStorage.getItem('zz_token') || ''
  };

  /* 拼接查询串：跳过空值，统一 encodeURIComponent */
  const HyhBuildQuery = (params = {}) =>
    Object.entries(params)
      .filter(([, value]) => value !== '' && value !== undefined && value !== null)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');

  async function HyhRequest(path, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (HyhApi.token) headers.Authorization = `Bearer ${HyhApi.token}`;
    const res = await fetch(path, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
    const json = await res.json();
    if (json.code !== 0) {
      const err = new Error(json.message || '请求失败');
      err.code = json.code;
      throw err;
    }
    return json.data;
  }

  HyhApi.request = HyhRequest;

  HyhApi.list = (params = {}) => {
    const qs = HyhBuildQuery(params);
    return HyhRequest(`/api/products${qs ? '?' + qs : ''}`);
  };

  HyhApi.detail = (id) => HyhRequest(`/api/products/${encodeURIComponent(id)}`);

  HyhApi.search = (keyword, extra = {}) => {
    const qs = [`keyword=${encodeURIComponent(keyword)}`];
    Object.entries(extra).forEach(([key, value]) => {
      qs.push(`${key}=${encodeURIComponent(value)}`);
    });
    return HyhRequest(`/api/search?${qs.join('&')}`);
  };

  HyhApi.login = (phone, password) =>
    HyhRequest('/api/login', { method: 'POST', body: { phone, password } });

  HyhApi.register = (phone, password) =>
    HyhRequest('/api/register', { method: 'POST', body: { phone, password } });

  HyhApi.myFavorites = () => HyhRequest('/api/favorites');

  HyhApi.toggleFavorite = (productId) =>
    HyhRequest('/api/favorites', { method: 'POST', body: { productId } });

  HyhApi.stats = () => HyhRequest('/api/stats');

  /* 本地检索（离线兜底，与服务端搜索规则保持一致） */
  const HyhLocalSearch = (keyword) => {
    const tokens = String(keyword || '').toLowerCase().split(/\s+/).filter(Boolean);
    const list = window.ZZ?.catalog || [];
    if (!tokens.length) return [];
    return list.filter((product) => {
      const hay = [product.title, product.brand, product.category, (product.keywords || []).join(' ')]
        .join(' ')
        .toLowerCase();
      return tokens.every((token) => hay.includes(token));
    });
  };

  const HyhLocalFind = (id) => (window.ZZ?.catalog || []).find((product) => product.id === id) || null;

  /* 用接口数据覆盖本地 catalog，并同步检索函数 */
  HyhApi.ready = HyhONLINE
    ? HyhRequest('/api/products?size=50')
        .then((data) => {
          const { list = [] } = data || {};
          if (list.length) {
            window.ZZ = window.ZZ || {};
            window.ZZ.catalog = list;
            window.ZZ.findProduct = HyhLocalFind;
            window.ZZ.searchProducts = HyhLocalSearch;
            HyhApi.online = true;
          }
          return HyhApi.online;
        })
        .catch(() => {
          HyhApi.online = false;
          return false;
        })
    : Promise.resolve(false);

  window.ZZApi = HyhApi;
})();
