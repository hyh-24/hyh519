/*
 * 数据访问层：直接请求 Supabase 的 REST 接口
 * 只用浏览器原生 fetch，不依赖任何第三方库
 */
(function (global) {
  'use strict';

  var BASE_URL = 'https://olmwcfjwmyvuiljiqzqx.supabase.co/rest/v1';
  var API_KEY = 'sb_publishable_XceWMMbwecw_8-7NY9R4mQ_uK_HFwae';

  var ITEM_LIST_FIELDS = [
    'id', 'title', 'price', 'original_price', 'condition_level', 'category',
    'images', 'view_count', 'favorite_count', 'status', 'created_at',
    'users(nickname,city,credit_score,is_verified)'
  ].join(',');

  var ORDER_FIELDS = [
    'id', 'order_no', 'amount', 'status', 'shipping_city', 'created_at', 'finished_at',
    'items(id,title,price,images,condition_level)',
    'buyer:users!orders_buyer_id_fkey(nickname)',
    'seller:users!orders_seller_id_fkey(nickname)'
  ].join(',');

  var SORT_MAP = {
    newest: 'created_at.desc',
    hot: 'view_count.desc',
    price_asc: 'price.asc',
    price_desc: 'price.desc'
  };

  /** 把对象拼成 PostgREST 的查询串，空值自动跳过 */
  function buildQuery(params) {
    var search = new URLSearchParams();
    Object.keys(params).forEach(function (key) {
      var value = params[key];
      if (value === undefined || value === null || value === '') return;
      search.append(key, String(value));
    });
    return search.toString();
  }

  /**
   * 统一请求入口
   * @param {string} path 例如 items?select=*
   * @param {boolean} withCount 需要总数时传 true，会读取 Content-Range
   */
  function request(path, withCount) {
    var headers = {
      apikey: API_KEY,
      Authorization: 'Bearer ' + API_KEY
    };
    if (withCount) headers.Prefer = 'count=exact';

    return fetch(BASE_URL + '/' + path, { headers: headers, cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) {
          return res.text().then(function (text) {
            var message = '接口请求失败（HTTP ' + res.status + '）';
            try {
              var body = JSON.parse(text);
              if (body && body.message) message = body.message;
            } catch (err) {
              /* 响应不是 JSON 时保留默认提示 */
            }
            throw new Error(message);
          });
        }

        return res.json().then(function (data) {
          if (!withCount) return data;
          var range = res.headers.get('Content-Range') || '';
          var total = parseInt(range.split('/')[1], 10);
          return { data: data, total: isNaN(total) ? data.length : total };
        });
      });
  }

  var api = {
    /** 在售商品列表（支持分类 / 成色 / 关键词 / 排序 / 分页） */
    fetchItems: function (options) {
      var opts = options || {};
      var query = buildQuery({
        select: ITEM_LIST_FIELDS,
        status: 'eq.on_sale',
        category: opts.category ? 'eq.' + opts.category : '',
        condition_level: opts.condition ? 'eq.' + opts.condition : '',
        title: opts.keyword ? 'ilike.*' + opts.keyword + '*' : '',
        order: SORT_MAP[opts.sort] || SORT_MAP.newest,
        limit: opts.limit || 12,
        offset: opts.offset || 0
      });
      return request('items?' + query, true);
    },

    /** 商品详情，带卖家完整信息 */
    fetchItem: function (id) {
      var query = buildQuery({ select: '*,users(*)', id: 'eq.' + id });
      return request('items?' + query).then(function (rows) {
        return rows.length ? rows[0] : null;
      });
    },

    /** 同一卖家的其他在售商品 */
    fetchSellerItems: function (sellerId, excludeId, limit) {
      var query = buildQuery({
        select: 'id,title,price,images,condition_level',
        seller_id: 'eq.' + sellerId,
        status: 'eq.on_sale',
        id: excludeId ? 'neq.' + excludeId : '',
        order: 'created_at.desc',
        limit: limit || 4
      });
      return request('items?' + query);
    },

    /** 订单列表，买家和卖家信息通过外键别名嵌套返回 */
    fetchOrders: function (options) {
      var opts = options || {};
      var query = buildQuery({
        select: ORDER_FIELDS,
        status: opts.status ? 'eq.' + opts.status : '',
        order: 'created_at.desc',
        limit: opts.limit || 10,
        offset: opts.offset || 0
      });
      return request('orders?' + query, true);
    }
  };

  global.ZZApi = api;
})(window);
