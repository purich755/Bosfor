/* Сценарий второй версии: прокрутка, программы, расчёты, ленты. Сцены живут в своих файлах. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $a = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var B = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, N = '\u00a0', touch = matchMedia('(pointer: coarse)').matches;
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, N) + N + '₽'; };
  gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin, Flip); ScrollTrigger.config({ ignoreMobileResize: true });
  if (calm) B.classList.add('calm');

  var lenis = null;
  if (!calm && !touch) { lenis = new Lenis({ lerp: .1, wheelMultiplier: 1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); ScrollTrigger.addEventListener('refresh', function () { lenis.resize(); }); }
  window.__lenis = lenis;
  function go(y, o) { if (lenis) lenis.scrollTo(y, Object.assign({ duration: 1.6 }, o)); else window.scrollTo({ top: typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY, behavior: calm ? 'auto' : 'smooth' }); }
  var top = $('[data-top]'), burger = $('.burger'), nav = $('#nav'), sea = $('[data-sea]'), S = window.__sea, R = window.__rooms, K = window.__tank;
  function menu(on) { top.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); burger.textContent = on ? 'Закрыть' : 'Меню'; if (lenis) on ? lenis.stop() : lenis.start(); else B.style.overflow = on ? 'hidden' : ''; }
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); burger.focus(); } });
  function goal(t) { if (t.id === 'hero') return 0; if (t.id === 'contacts' && !calm && K && K.live) return document.documentElement.scrollHeight - innerHeight; return t.getBoundingClientRect().top + scrollY; }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return; var t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); menu(false);
    go(goal(t), { duration: 1.8 }); history.replaceState(null, '', a.getAttribute('href')); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
  });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { top.classList.toggle('hid', s.scroll() > innerHeight * .45 && s.direction === 1 && !top.contains(document.activeElement)); } });

  /* ---------- сцены ---------- */
  function near(el, fn, m) { var o = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { o.disconnect(); fn(); } }, { rootMargin: m || '120% 0px' }); o.observe(el); }
  var went = false; function wake() { if (went) return; went = true; S && S.start(); setTimeout(function () { R && R.start(); }, 3500); }
  near($('[data-vip]'), function () { window.__vip && window.__vip.start(); });
  if (!calm) {
    setTimeout(wake, 150); near($('[data-fin]'), function () { K && K.start(); }, '260% 0px');
    var A = $('.anchor'), ht = $('.hero-t'), hall = $('.hall'), place = function (s) {
      var H = sea.offsetHeight - $('.stage').offsetHeight, y = s.progress * H, a = A.offsetTop, p = Math.min(1, y / a), k = Math.max(0, 1 - p / .10); S.p = p; R.set(p, Math.max(0, (y - a) / (H - a)) * R.SPAN);
      ht.style.transform = 'translate3d(0,' + (-p * 260).toFixed(1) + 'px,0)'; ht.style.opacity = k.toFixed(3); ht.style.visibility = k > 0 ? '' : 'hidden'; hall.style.setProperty('--ht', Math.max(0, 1 - p / .2).toFixed(3)); if (p > .85) R.start();
    };
    ScrollTrigger.create({ trigger: sea, start: 'top top', end: 'bottom bottom', onUpdate: place, onRefresh: place });
  } else { $('[data-fin]').classList.add('still'); R.calm(0); }
  $a('.rit-nav button').forEach(function (b, i) { b.addEventListener('click', function () { if (calm) return R.calm(i); var H = sea.offsetHeight - $('.stage').offsetHeight, a = $('.anchor').offsetTop; go(a + (H - a) * (i + .12) / R.SPAN, { duration: 1.5 }); }); });

  /* ---------- программы: состав перестраивается вместе с выбором ---------- */
  var P = window.__P, rollEl = $('[data-roll]'), wd = {}, box = $('[data-tiles]'), tiles = $a('li', box), BIG = ['foam', 'pool', 'champ', 'oil', 'head', 'tea', 'stone', 'mask', 'kese', 'steam', 'hair', 'juice'];
  // сетка 4 на 3, двенадцать клеток: сколько крупных и двойных плиток на каждое количество
  var FIT = { 4: [2, 2], 5: [2, 1], 6: [1, 3], 7: [1, 2], 8: [1, 1], 9: [1, 0], 10: [0, 2], 11: [0, 1], 12: [0, 0] };
  function widths() { var c = document.createElement('canvas').getContext('2d'); c.font = '200 200px Geologica'; for (var i = 0; i < 10; i++) wd[i] = c.measureText(i).width / 200 - .06; }
  function roll(text) {
    if (!rollEl.querySelector('.roll')) rollEl.innerHTML = '<span class="roll" aria-hidden="true"></span><span class="sr"></span>'; var bx = rollEl.firstChild; rollEl.lastChild.textContent = text;
    text.split('').forEach(function (c, i) {
      var d = /\d/.test(c), el = bx.children[i]; if (!el || (el.tagName === 'I') !== d) { var n = document.createElement(d ? 'i' : 'em'); if (d) n.innerHTML = '<span>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (x) { return '<em>' + x + '</em>'; }).join('') + '</span>'; else n.textContent = c; el ? bx.replaceChild(n, el) : bx.appendChild(n); el = n; void el.offsetWidth; }
      if (d) { el.style.width = wd[c] + 'em'; el.firstChild.style.transform = 'translateY(' + (-10 * c) + '%)'; el.firstChild.style.transitionDelay = i * 45 + 'ms'; } else el.textContent = c;
    });
  }
  function lay(s) { var n = s.length, f = FIT[n] || [0, 0], ord = BIG.filter(function (k) { return s.indexOf(k) > -1; }), q = ord.slice(0, f[0]), w = ord.slice(f[0], f[0] + f[1]), rank = q.concat(w, s.filter(function (k) { return q.indexOf(k) < 0 && w.indexOf(k) < 0; })); tiles.forEach(function (t) { var k = t.dataset.k, i = rank.indexOf(k); t.hidden = i < 0; t.style.order = i; t.className = q.indexOf(k) > -1 ? 'q2' : w.indexOf(k) > -1 ? 'w2' : ''; }); box.dataset.n = n; }
  function show(id, first) {
    var p = P[id], st = !calm && !first && Flip.getState(tiles); lay(p.s);
    if (st) Flip.from(st, { targets: tiles, duration: .95, ease: 'power3.inOut', absolute: true, scale: false, stagger: .012, onEnter: function (e) { return gsap.fromTo(e, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .7, delay: .25, ease: 'power3.out' }); }, onLeave: function (e) { return gsap.to(e, { opacity: 0, scale: .7, duration: .35 }); }, onComplete: function () { gsap.set(tiles, { clearProps: 'all' }); lay(p.s); } });
    roll(rub(p.p)); if (first) return; $('[data-dur]').textContent = p.t; $('[data-desc]').textContent = p.d; $('[data-note]').textContent = p.x;
  }
  $a('[name=prog]').forEach(function (r) { r.addEventListener('change', function () { show(r.value); }); }); $('.pick').addEventListener('submit', function (e) { e.preventDefault(); });
  document.fonts.load('200 20px Geologica', '0').then(function () { widths(); show('morocco', true); });
  if (!calm) gsap.from(tiles, { yPercent: function (i) { return 40 + (i % 4) * 22; }, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: .05, scrollTrigger: { trigger: box, start: 'top 82%', once: true }, clearProps: 'transform,opacity' });

  /* ---------- расчёт аренды ---------- */
  var calc = $('[data-calc]'), shown = { a: 7500, b: 938 };
  function fill(r) { r.style.setProperty('--p', 'calc(18px + (100% - 36px) * ' + (r.value - r.min) / (r.max - r.min) + ')'); }
  function tick(el, key, to) { gsap.to(shown, Object.assign({ duration: calm ? 0 : .55, ease: 'power2.out', overwrite: 'auto', onUpdate: function () { el.textContent = rub(key === 'b' ? Math.ceil(shown.b) : Math.round(shown.a / 100) * 100); }, onComplete: function () { el.textContent = rub(to); } }, key === 'a' ? { a: to } : { b: to })); }
  function count() {
    var all = calc.hall.value === 'all', g = calc.guests, h = +calc.hours.value, room = calc.room; g.max = all ? 40 : 24; var n = Math.min(+g.value, +g.max);
    var sum = all ? 3600 * h + Math.max(0, n - 20) * 300 * h : 2500 * h + Math.max(0, n - 12) * 200 * h + (room.checked ? 1000 : 0);
    room.closest('label').style.visibility = all ? 'hidden' : ''; $('[data-g]').textContent = n; $('[data-h]').textContent = h; fill(g); fill(calc.hours); tick($('[data-sum]'), 'a', sum); tick($('[data-per]'), 'b', Math.ceil(sum / n));
    $('[data-rule]').textContent = (all ? '3 600 ₽ в час, от двух часов. До 20 гостей без доплаты, дальше 300 ₽ с человека за час. Возвратный депозит 3 000 ₽.' : '2 500 ₽ в час, от двух часов. До 12 гостей без доплаты, дальше 200 ₽ с человека за час.').replace(/(\d) (?=\d|₽|гостей)/g, '$1' + N).replace(/ (в|от|с|за) /g, ' $1' + N);
  }
  calc.addEventListener('input', count); calc.addEventListener('submit', function (e) { e.preventDefault(); }); fill(calc.guests); fill(calc.hours);

  /* ---------- массаж ---------- */
  var mp = $('[data-mass]'), mi = $a('img', mp), mt = 0;
  function photo(m) { mi.forEach(function (i) { i.classList.toggle('on', i.dataset.m === m); }); }
  $a('[data-pic]').forEach(function (l) { ['pointerenter', 'click', 'focusin'].forEach(function (k) { l.addEventListener(k, function () { clearTimeout(mt); mt = setTimeout(function () { photo(l.dataset.pic); }, k === 'pointerenter' ? 80 : 0); }); }); });
  $a('[name=min]').forEach(function (r) { r.addEventListener('change', function () { $('[data-mp]').textContent = rub(+r.value); }); });

  /* ---------- живой свет в ресторане ---------- */
  if (!calm) near($('[data-lamp]'), function () {
    var im = $('[data-lamp] img'), v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.src = im.dataset.video; im.after(v);
    v.addEventListener('playing', function () { v.classList.add('on'); }); v.addEventListener('error', function () { v.remove(); }); new IntersectionObserver(function (e) { if (e[0].isIntersecting) { var p = v.play(); if (p) p.catch(function () { }); } else v.pause(); }).observe(v);
  }, '40% 0px');

  /* ---------- лента блюд ---------- */
  var rib = $('[data-rib]'), ul = $('ul', rib), min = 0, drag;
  function bounds() { min = Math.min(0, rib.clientWidth - ul.scrollWidth); if (drag) drag[0].applyBounds({ minX: min, maxX: 0 }); }
  drag = Draggable.create(ul, { type: 'x', inertia: true, edgeResistance: .82, throwResistance: 1700, trigger: rib, allowNativeTouchScrolling: true, zIndexBoost: false, cursor: 'grab', activeCursor: 'grabbing' }); bounds(); addEventListener('load', bounds); ScrollTrigger.addEventListener('refresh', bounds);
  function slide(d) { var x = +gsap.getProperty(ul, 'x'); gsap.to(ul, { x: Math.max(min, Math.min(0, x - d * innerWidth * .62)), duration: calm ? 0 : 1, ease: 'power3.out', overwrite: true, onUpdate: function () { drag[0].update(); } }); }
  $a('[data-dir]').forEach(function (b) { b.addEventListener('click', function () { slide(+b.dataset.dir); }); });
  rib.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); slide(e.key === 'ArrowRight' ? 1 : -1); } });
  if (!calm) gsap.from(ul, { x: innerWidth * .5, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: rib, start: 'top 86%', once: true }, onComplete: function () { drag[0].update(); } });

  /* ---------- праздники ---------- */
  var gs = $('[data-guests]'), num = $('[data-num]'), H = window.__H, hallN = 1, arch = $a('[data-arch] img'), wa = $('[data-wa]');
  function plural(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'человек' : a > 1 && a < 5 && (b < 12 || b > 14) ? 'человека' : 'человек'; }
  function guests() {
    var n = +gs.value, k = n <= H[0].m ? 0 : n <= H[1].m ? 1 : 2; num.textContent = n; fill(gs); gs.setAttribute('aria-valuetext', n + ' ' + plural(n) + ', ' + H[k].n);
    wa.href = 'https://wa.me/79028352210?text=' + encodeURIComponent('Здравствуйте! Хотим отметить праздник в «Босфоре», нас будет ' + n + ' ' + plural(n) + '. Подскажите свободные даты?');
    if (k === hallN) return; hallN = k; $('[data-hn]').textContent = H[k].n; $('[data-hd]').textContent = H[k].d; arch.forEach(function (a, i) { a.classList.toggle('on', i === k); });
  }
  gs.addEventListener('input', guests); guests();
  if (!calm) { var gq = { v: 2 }; ScrollTrigger.create({ trigger: num, start: 'top 80%', once: true, onEnter: function () { if (gs.dataset.t) return; gsap.to(gq, { v: 60, duration: 1.8, ease: 'power2.inOut', onUpdate: function () { if (gs.dataset.t) return; gs.value = Math.round(gq.v); guests(); } }); } }); ['pointerdown', 'keydown'].forEach(function (k) { gs.addEventListener(k, function () { gs.dataset.t = 1; }); }); }

  /* ---------- номера ---------- */
  var ro = $a('.ro'), hv = 0; function room(b) { ro.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-expanded', on); }); }
  ro.forEach(function (b) { b.addEventListener('click', function () { room(b); }); b.addEventListener('focus', function () { if (b.matches(':focus-visible')) room(b); }); if (!touch) b.addEventListener('pointerenter', function () { clearTimeout(hv); hv = setTimeout(function () { room(b); }, 110); }); });

  /* ---------- отзывы ---------- */
  var qs = $a('[data-q] blockquote'), f = '', qi = 0;
  function quote(i) { qi = i; qs.forEach(function (b, j) { b.classList.toggle('on', j === i); }); }
  function step(d) { var L = qs.map(function (b, i) { return i; }).filter(function (i) { return !f || qs[i].dataset.t === f; }), c = L.indexOf(qi); quote(L[(c + d + L.length) % L.length]); }
  $a('[data-qd]').forEach(function (b) { b.addEventListener('click', function () { step(+b.dataset.qd); }); });
  $a('.chips button').forEach(function (b) { b.addEventListener('click', function () { f = b.dataset.f; $a('.chips button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); var one = qs.filter(function (q) { return !f || q.dataset.t === f; }); $a('[data-qd]').forEach(function (x) { x.disabled = one.length < 2; x.style.opacity = one.length < 2 ? .35 : ''; }); if (f && qs[qi].dataset.t !== f) quote(qs.indexOf(one[0])); }); });

  /* ---------- крупные фото чуть отстают от прокрутки ---------- */
  if (!calm) { [['.rest-pic', '.rest-top'], ['.fete-p', '.fete-s']].forEach(function (p) { gsap.fromTo(p[0], { yPercent: -7, scale: 1.14 }, { yPercent: 7, scale: 1.14, ease: 'none', scrollTrigger: { trigger: p[1], start: 'top bottom', end: 'bottom top', scrub: true } }); }); }

  addEventListener('load', function () { ScrollTrigger.refresh(); }); document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  if (location.hash && $(location.hash)) setTimeout(function () { window.scrollTo(0, goal($(location.hash))); }, 200);
  window.__ready = true;
})();
