/**
 * 姓名：黄煜涵 | 学号：24002120519 |
 * 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
 * 功能：首页 canvas 星点背景动画（星点漂浮 + 近距离连线 + 鼠标交互）
 */
(function () {
  'use strict';

  var hyh_canvas = document.getElementById('hyh_canvas');
  if (!hyh_canvas) {
    return;
  }

  var hyh_ctx = hyh_canvas.getContext('2d');
  var hyh_dpr = Math.min(window.devicePixelRatio || 1, 2);
  var hyh_width = 0;
  var hyh_height = 0;
  var hyh_points = [];
  var hyh_mouse = { x: -9999, y: -9999 };
  var hyh_linkDistance = 140;
  var hyh_mouseDistance = 170;
  var hyh_reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 调整画布尺寸并重建星点
  function hyh_resize() {
    hyh_width = window.innerWidth;
    hyh_height = window.innerHeight;
    hyh_canvas.width = Math.floor(hyh_width * hyh_dpr);
    hyh_canvas.height = Math.floor(hyh_height * hyh_dpr);
    hyh_canvas.style.width = hyh_width + 'px';
    hyh_canvas.style.height = hyh_height + 'px';
    hyh_ctx.setTransform(hyh_dpr, 0, 0, hyh_dpr, 0, 0);
    hyh_createPoints();
  }

  // 创建星点
  function hyh_createPoints() {
    var hyh_count = Math.min(120, Math.max(40, Math.floor((hyh_width * hyh_height) / 16000)));
    hyh_points = [];
    for (var hyh_i = 0; hyh_i < hyh_count; hyh_i += 1) {
      hyh_points.push({
        x: Math.random() * hyh_width,
        y: Math.random() * hyh_height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.6 + 0.7
      });
    }
  }

  // 绘制一帧
  function hyh_draw() {
    hyh_ctx.clearRect(0, 0, hyh_width, hyh_height);

    var hyh_i;
    var hyh_j;
    var hyh_a;
    var hyh_b;
    var hyh_dx;
    var hyh_dy;
    var hyh_dist;

    // 星点之间的连线
    for (hyh_i = 0; hyh_i < hyh_points.length; hyh_i += 1) {
      hyh_a = hyh_points[hyh_i];
      for (hyh_j = hyh_i + 1; hyh_j < hyh_points.length; hyh_j += 1) {
        hyh_b = hyh_points[hyh_j];
        hyh_dx = hyh_a.x - hyh_b.x;
        hyh_dy = hyh_a.y - hyh_b.y;
        hyh_dist = Math.sqrt(hyh_dx * hyh_dx + hyh_dy * hyh_dy);
        if (hyh_dist < hyh_linkDistance) {
          hyh_ctx.beginPath();
          hyh_ctx.strokeStyle = 'rgba(129, 140, 248, ' + (0.28 * (1 - hyh_dist / hyh_linkDistance)).toFixed(3) + ')';
          hyh_ctx.lineWidth = 0.7;
          hyh_ctx.moveTo(hyh_a.x, hyh_a.y);
          hyh_ctx.lineTo(hyh_b.x, hyh_b.y);
          hyh_ctx.stroke();
        }
      }
    }

    // 星点自身与鼠标连线
    for (hyh_i = 0; hyh_i < hyh_points.length; hyh_i += 1) {
      hyh_a = hyh_points[hyh_i];
      hyh_dx = hyh_a.x - hyh_mouse.x;
      hyh_dy = hyh_a.y - hyh_mouse.y;
      hyh_dist = Math.sqrt(hyh_dx * hyh_dx + hyh_dy * hyh_dy);

      if (hyh_dist < hyh_mouseDistance) {
        hyh_ctx.beginPath();
        hyh_ctx.strokeStyle = 'rgba(94, 234, 212, ' + (0.4 * (1 - hyh_dist / hyh_mouseDistance)).toFixed(3) + ')';
        hyh_ctx.lineWidth = 0.8;
        hyh_ctx.moveTo(hyh_a.x, hyh_a.y);
        hyh_ctx.lineTo(hyh_mouse.x, hyh_mouse.y);
        hyh_ctx.stroke();
      }

      hyh_ctx.beginPath();
      hyh_ctx.fillStyle = 'rgba(148, 197, 255, 0.85)';
      hyh_ctx.arc(hyh_a.x, hyh_a.y, hyh_a.r, 0, Math.PI * 2);
      hyh_ctx.fill();
    }
  }

  // 每帧更新位置
  function hyh_update() {
    for (var hyh_i = 0; hyh_i < hyh_points.length; hyh_i += 1) {
      var hyh_p = hyh_points[hyh_i];
      hyh_p.x += hyh_p.vx;
      hyh_p.y += hyh_p.vy;

      if (hyh_p.x < 0 || hyh_p.x > hyh_width) {
        hyh_p.vx = -hyh_p.vx;
      }
      if (hyh_p.y < 0 || hyh_p.y > hyh_height) {
        hyh_p.vy = -hyh_p.vy;
      }
    }
  }

  function hyh_loop() {
    hyh_update();
    hyh_draw();
    window.requestAnimationFrame(hyh_loop);
  }

  window.addEventListener('resize', hyh_resize);
  window.addEventListener('mousemove', function (hyh_event) {
    hyh_mouse.x = hyh_event.clientX;
    hyh_mouse.y = hyh_event.clientY;
  });
  window.addEventListener('mouseout', function () {
    hyh_mouse.x = -9999;
    hyh_mouse.y = -9999;
  });

  hyh_resize();

  if (hyh_reduced) {
    // 用户偏好减少动效时只绘制静态背景
    hyh_draw();
  } else {
    window.requestAnimationFrame(hyh_loop);
  }
})();
