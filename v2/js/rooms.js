/* Ритуал: из комнаты в комнату проходим через арку. Проём растёт по законам перспективы, косяк выложен их же мозаикой. */
(function () {
  'use strict';
  var root = document.querySelector('[data-rit]'); if (!root) return;
  var rooms = [].slice.call(root.querySelectorAll('[data-room]')), arts = [].slice.call(root.querySelectorAll('.rt')), btns = [].slice.call(root.querySelectorAll('.rit-nav button')), n = rooms.length, port = matchMedia('(max-aspect-ratio: 1/1)').matches;
  var U = (function () { var b = function (t, p, i) { return Math.pow(1 - t, 3) * p[0][i] + 3 * Math.pow(1 - t, 2) * t * p[1][i] + 3 * (1 - t) * t * t * p[2][i] + t * t * t * p[3][i]; }, P = [[0, .31], [0, .12], [.35, .125], [.5, 0]], L = [], k; for (k = 0; k <= 18; k++) L.push([b(k / 18, P, 0), b(k / 18, P, 1)]); return [[0, 1]].concat(L, L.slice(0, -1).reverse().map(function (q) { return [1 - q[0], q[1]]; }), [[1, 1]]); })();
  var R = rooms.map(function (r) { var ph = r.querySelector('.ph'); return { r: r, ph: ph, ja: r.querySelector('.jamb'), im: r.querySelector('picture'), v: null, src: r.querySelector('img').dataset.video, t: -1 }; });
  var api = window.__rooms = { n: n, set: set, x: 0, cur: 0, start: start, SPAN: n - .35 }, W = 1, H = 1, S = 1;
  function size() { W = root.clientWidth; H = root.clientHeight; S = Math.max(2.05 * H, 1.72 * W) * 1.04; R.forEach(function (o) { o.t = -1; }); }
  function arch(k) { var h = S * k, w = h / 1.62, x = W / 2 - w / 2, y = H * .62 - h * .62; return 'polygon(' + U.map(function (p) { return (x + p[0] * w).toFixed(1) + 'px ' + (y + p[1] * h * 1.4).toFixed(1) + 'px'; }).join(',') + ')'; }
  function cl(a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); }
  function grow(t) { return .15 * t / (1 - .85 * t); }
  function set(p, x) {
    if (!S || W < 2) size();
    root.classList.toggle('in', p > .85); if (p <= .85) { if (api.on) { api.on = false; pause(-1); } return; } api.on = true; api.x = x;
    var T = R.map(function (o, i) { return i ? cl(i - .56, i - .06, x) : cl(.855, .995, p); }), top = 0; T.forEach(function (t, i) { if (t >= 1) top = i; });
    R.forEach(function (o, i) {
      var t = T[i], nx = i < n - 1 ? T[i + 1] : 0, on = t > 0 && i >= top; o.r.classList.toggle('on', on); if (!on) { o.t = -1; return; }
      var key = t + nx * 10; if (key === o.t) return; o.t = key; var k = grow(t);
      o.ph.style.clipPath = t >= 1 ? 'none' : arch(k); o.ja.style.visibility = t >= 1 ? 'hidden' : ''; if (t < 1) o.ja.style.clipPath = arch(k * 1.05 + .012 * Math.min(1, t * 12));
      var z = (1 + .16 * (1 - t)) * (1 + 1.1 * grow(nx)); o.im.style.transform = 'scale(' + z.toFixed(4) + ')'; o.im.style.transformOrigin = '50% 62%'; if (o.v) { o.v.style.transform = o.im.style.transform; o.v.style.transformOrigin = '50% 62%'; }
      o.r.style.filter = '';
    });
    root.style.setProperty('--sc', cl(.985, 1, p));
    var c = 0; T.forEach(function (t, i) { if (t > .62) c = i; }); if (c !== api.cur || !api.init) text(c); pause(c);
  }
  function text(c) { api.cur = c; api.init = true; arts.forEach(function (a, i) { a.classList.toggle('on', i === c); }); btns.forEach(function (b, i) { b.classList.toggle('on', i === c); if (i === c) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); }
  function pause(c) { R.forEach(function (o, i) { if (!o.v) return; if (Math.abs(i - c) <= .5 || (c >= 0 && i === c + 1)) { if (o.v.paused) { var p = o.v.play(); if (p) p.catch(function () { }); } } else if (!o.v.paused) o.v.pause(); }); }
  function start() { rooms.forEach(function (r) { r.querySelector('img').loading = 'eager'; }); R.forEach(function (o) { if (!o.src || o.v) return; var v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.preload = 'auto'; v.src = '../assets/video/' + o.src + '-' + (port ? 'p' : 'l') + '.mp4'; o.ph.appendChild(v); o.v = v; v.addEventListener('playing', function () { v.classList.add('on'); }); v.addEventListener('error', function () { v.remove(); o.v = null; }); }); }
  api.calm = function (c) { size(); R.forEach(function (o, i) { o.r.classList.toggle('on', i === c); o.ja.style.visibility = 'hidden'; }); text(c); };
  api.size = size; size(); var pw = 0; addEventListener('resize', function () { if (innerWidth !== pw || root.clientHeight !== H) { pw = innerWidth; size(); set(window.__sea ? window.__sea.p : 0, api.x); } });
})();
