/* Сценарий страницы: прокрутка, программы, расчёты, ленты. Сцены живут в своих файлах. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $a = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var B = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, N = '\u00a0', touch = matchMedia('(pointer: coarse)').matches;
  var rub = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, N) + N + '₽'; };
  gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin); ScrollTrigger.config({ ignoreMobileResize: true });
  if (calm) B.classList.add('calm');

  /* ---------- прокрутка ---------- */
  var lenis = null;
  if (!calm && !touch) {
    lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 }); lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); ScrollTrigger.addEventListener('refresh', function () { lenis.resize(); });
  }
  window.__lenis = lenis;
  function go(y, o) { if (lenis) lenis.scrollTo(y, Object.assign({ duration: 1.5 }, o)); else window.scrollTo({ top: typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY, behavior: calm ? 'auto' : 'smooth' }); }
  var top = $('[data-top]'), burger = $('.burger'), nav = $('#nav');
  function menu(on) { top.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); burger.firstChild.textContent = on ? 'Закрыть' : 'Меню'; if (lenis) on ? lenis.stop() : lenis.start(); else B.style.overflow = on ? 'hidden' : ''; }
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { menu(false); burger.focus(); } });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return; var t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); menu(false);
    go(t.id === 'hero' ? 0 : t); history.replaceState(null, '', a.getAttribute('href')); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
  });
  var dive = $('[data-dive]');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { var y = s.scroll(), past = y > innerHeight * .45; top.classList.toggle('solid', y > dive.offsetHeight - 80 && y > 80); top.classList.toggle('hid', past && s.direction === 1 && !top.contains(document.activeElement)); } });

  /* ---------- сцены запускаются рядом с экраном ---------- */
  function near(el, fn, m) { var o = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { o.disconnect(); fn(); } }, { rootMargin: m || '120% 0px' }); o.observe(el); }
  var hero = window.__hero, rit = window.__ritual, went = false;
  function wake() { if (went) return; went = true; hero && hero.start(); var c = navigator.connection; if (rit && !(c && c.saveData)) setTimeout(function () { rit.start(); }, 900); near($('[data-ritual]'), function () { rit && rit.start(); }); near($('[data-vip]'), function () { window.__vip && window.__vip.start(); }); near($('[data-castle]'), function () { window.__castle && window.__castle.start(); }); }
  if (!calm) { setTimeout(wake, 1400); ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (k) { addEventListener(k, wake, { once: true, passive: true }); }); }
  else near($('[data-vip]'), function () { window.__vip && window.__vip.start(); });

  /* ---------- погружение ---------- */
  if (!calm) {
    ScrollTrigger.create({ trigger: dive, start: 'top top', end: 'bottom bottom', onUpdate: function (s) { hero.p = s.progress; }, onRefresh: function (s) { hero.p = s.progress; } });
    gsap.timeline({ scrollTrigger: { trigger: dive, start: 'top top', end: '+=' + innerHeight * .62, scrub: true } }).to('.hero-t', { yPercent: -26, ease: 'none', duration: 1 }, 0).to('.hero-t', { autoAlpha: 0, ease: 'power1.in', duration: .62 }, .1);
    ScrollTrigger.create({ trigger: '[data-ritual]', start: 'top top', end: 'bottom bottom', onUpdate: function (s) { rit.p = s.progress; rit.sync(); }, onRefresh: function (s) { rit.p = s.progress; rit.sync(); } });
  }
  $a('.rit-nav button').forEach(function (b, i) {
    b.addEventListener('click', function () { var r = $('[data-ritual]'); if (calm) { rit.p = (i + .1) / (rit.n - .45); rit.sync(); return; } go(r.offsetTop + (r.offsetHeight - innerHeight) * (i + .12) / (rit.n - .45), { duration: 1.6 }); });
  });

  /* ---------- программы ---------- */
  var P = window.__P, stars = $a('.star'), rollEl = $('[data-roll]'), cur = 'morocco', wd = {};
  function widths(el) { var c = document.createElement('canvas').getContext('2d'); c.font = '200px Forum'; for (var i = 0; i < 10; i++) wd[i] = c.measureText(i).width / 200; }
  function roll(text) {
    var ch = text.split(''), k = rollEl.querySelectorAll('.roll i'); if (!rollEl.querySelector('.roll')) { rollEl.innerHTML = '<span class="roll" aria-hidden="true"></span><span class="sr"></span>'; }
    var box = rollEl.firstChild; rollEl.lastChild.textContent = text;
    ch.forEach(function (c, i) {
      var d = /\d/.test(c), el = box.children[i];
      if (!el || (el.tagName === 'I') !== d) { var n = document.createElement(d ? 'i' : 'em'); if (d) n.innerHTML = '<span>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (x) { return '<em>' + x + '</em>'; }).join('') + '</span>'; else n.textContent = c; el ? box.replaceChild(n, el) : box.appendChild(n); el = n; void el.offsetWidth; }
      if (d) { el.style.width = (wd[c] - .012) + 'em'; el.firstChild.style.transform = 'translateY(' + (-10 * c) + '%)'; el.firstChild.style.transitionDelay = i * 45 + 'ms'; } else el.textContent = c;
    });
  }
  function show(id, first) {
    var p = P[id]; cur = id; stars.forEach(function (s, i) { var m = innerWidth < 768, c = m ? i % 3 : i % 4, r = m ? Math.floor(i / 3) : Math.floor(i / 4); s.style.setProperty('--d', (c + r) * 62 + 'ms'); s.classList.toggle('lit', p.s.indexOf(s.dataset.k) > -1); });
    roll(rub(p.p)); if (first) return; $('[data-dur]').textContent = p.t; $('[data-desc]').textContent = p.d; $('[data-note]').textContent = p.x;
  }
  $a('[name=prog]').forEach(function (r) { r.addEventListener('change', function () { show(r.value); }); });
  document.fonts.load('20px Forum', '0').then(function () { widths(); if (calm) { show(cur, true); return; } stars.forEach(function (s) { s.classList.remove('lit'); }); ScrollTrigger.create({ trigger: '.panno', start: 'top 72%', once: true, onEnter: function () { show(cur, true); } }); });

  /* ---------- расчёт аренды ---------- */
  var calc = $('[data-calc]'), shown = { a: 7500, b: 938 };
  function fill(r) { r.style.setProperty('--p', 'calc(18px + (100% - 36px) * ' + (r.value - r.min) / (r.max - r.min) + ')'); }
  function tick(el, key, to) { gsap.to(shown, Object.assign({ duration: calm ? 0 : .55, ease: 'power2.out', overwrite: 'auto', onUpdate: function () { el.textContent = rub(key === 'b' ? Math.ceil(shown.b) : Math.round(shown.a / 100) * 100); }, onComplete: function () { el.textContent = rub(to); } }, key === 'a' ? { a: to } : { b: to })); }
  function count() {
    var all = calc.hall.value === 'all', g = calc.guests, h = +calc.hours.value, room = calc.room; g.max = all ? 40 : 24; var n = Math.min(+g.value, +g.max);
    var sum = all ? 3600 * h + Math.max(0, n - 20) * 300 * h : 2500 * h + Math.max(0, n - 12) * 200 * h + (room.checked ? 1000 : 0);
    room.closest('label').style.visibility = all ? 'hidden' : ''; $('[data-g]').textContent = n; $('[data-h]').textContent = h; fill(g); fill(calc.hours);
    tick($('[data-sum]'), 'a', sum); tick($('[data-per]'), 'b', Math.ceil(sum / n));
    $('[data-rule]').textContent = all ? '3' + N + '600' + N + '₽ в' + N + 'час, от' + N + 'двух часов. До' + N + '20' + N + 'гостей без доплаты, дальше 300' + N + '₽ с' + N + 'человека за' + N + 'час. Возвратный депозит 3' + N + '000' + N + '₽.' : '2' + N + '500' + N + '₽ в' + N + 'час, от' + N + 'двух часов. До' + N + '12' + N + 'гостей без доплаты, дальше 200' + N + '₽ с' + N + 'человека за' + N + 'час.';
  }
  calc.addEventListener('input', count); calc.addEventListener('submit', function (e) { e.preventDefault(); }); fill(calc.guests); fill(calc.hours);
  $('.prog-l').addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---------- массаж: фото раскрывается звездой ---------- */
  var mp = $('[data-mass]'), mi = $a('img', mp), mt = 0;
  function photo(m) { var n = mi.filter(function (i) { return i.dataset.m === m; })[0], o = $('img.on', mp); if (!n || n === o || mp.classList.contains('wait')) return; mi.forEach(function (i) { i.classList.remove('prev'); }); o.classList.add('prev'); o.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); }
  $a('[data-pic]').forEach(function (l) { ['pointerenter', 'click', 'focusin'].forEach(function (k) { l.addEventListener(k, function () { clearTimeout(mt); mt = setTimeout(function () { photo(l.dataset.pic); }, k === 'pointerenter' ? 90 : 0); }); }); });
  $a('[name=min]').forEach(function (r) { r.addEventListener('change', function () { $('[data-mp]').textContent = rub(+r.value); }); });
  if (!calm) { mp.classList.add('wait'); ScrollTrigger.create({ trigger: mp, start: 'top 68%', once: true, onEnter: function () { mp.classList.remove('wait'); } }); }

  /* ---------- живой свет в ресторане ---------- */
  if (!calm) near($('[data-lamp]'), function () {
    var im = $('[data-lamp] img'), v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.src = im.dataset.video; im.after(v);
    v.addEventListener('playing', function () { v.classList.add('on'); }); v.addEventListener('error', function () { v.remove(); });
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) { var p = v.play(); if (p) p.catch(function () { }); } else v.pause(); }).observe(v);
  }, '40% 0px');

  /* ---------- лента блюд ---------- */
  var rib = $('[data-rib]'), ul = $('ul', rib), min = 0, drag;
  function bounds() { min = Math.min(0, rib.clientWidth - ul.scrollWidth); if (drag) drag[0].applyBounds({ minX: min, maxX: 0 }); }
  $a('img', rib).forEach(function (i) { i.loading = 'lazy'; });
  drag = Draggable.create(ul, { type: 'x', inertia: true, edgeResistance: .82, throwResistance: 1700, trigger: rib, allowNativeTouchScrolling: true, zIndexBoost: false, cursor: 'grab', activeCursor: 'grabbing' }); bounds(); addEventListener('load', bounds); ScrollTrigger.addEventListener('refresh', bounds);
  function slide(d) { var x = +gsap.getProperty(ul, 'x'); gsap.to(ul, { x: Math.max(min, Math.min(0, x - d * innerWidth * .62)), duration: calm ? 0 : 1, ease: 'power3.out', overwrite: true, onUpdate: function () { drag[0].update(); } }); }
  $a('.ar').forEach(function (b) { b.addEventListener('click', function () { slide(+b.dataset.dir); }); });
  rib.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); slide(e.key === 'ArrowRight' ? 1 : -1); } });
  if (!calm) gsap.from(ul, { x: innerWidth * .5, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: rib, start: 'top 82%', once: true }, onComplete: function () { drag[0].update(); } });

  /* ---------- праздники ---------- */
  var gs = $('[data-guests]'), num = $('[data-num]'), H = window.__H, hall = 1, arch = $a('[data-arch] img'), wa = $('[data-wa]');
  function plural(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'человек' : a > 1 && a < 5 && (b < 12 || b > 14) ? 'человека' : 'человек'; }
  function guests() {
    var n = +gs.value, k = n <= H[0].m ? 0 : n <= H[1].m ? 1 : 2; num.textContent = n; fill(gs); gs.setAttribute('aria-valuetext', n + ' ' + plural(n) + ', ' + H[k].n);
    wa.href = 'https://wa.me/79028352210?text=' + encodeURIComponent('Здравствуйте! Хотим отметить праздник в «Босфоре», нас будет ' + n + ' ' + plural(n) + '. Подскажите свободные даты?');
    if (k === hall) return; hall = k; $('[data-hn]').textContent = H[k].n; $('[data-hd]').textContent = H[k].d; arch.forEach(function (a, i) { a.classList.toggle('on', i === k); });
  }
  gs.addEventListener('input', guests); guests();
  if (!calm) { var gq = { v: 2 }; ScrollTrigger.create({ trigger: num, start: 'top 84%', once: true, onEnter: function () { gsap.to(gq, { v: 60, duration: 1.7, ease: 'power2.inOut', onUpdate: function () { if (gs.dataset.t) return; gs.value = Math.round(gq.v); guests(); } }); } }); gs.addEventListener('pointerdown', function () { gs.dataset.t = 1; }); gs.addEventListener('keydown', function () { gs.dataset.t = 1; }); }

  /* ---------- номера ---------- */
  var ro = $a('.ro'), hv = 0; function room(b) { ro.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-expanded', on); }); }
  ro.forEach(function (b) { b.addEventListener('click', function () { room(b); }); b.addEventListener('focus', function () { if (b.matches(':focus-visible')) room(b); }); if (!touch) b.addEventListener('pointerenter', function () { clearTimeout(hv); hv = setTimeout(function () { room(b); }, 110); }); });

  /* ---------- записки гостей ---------- */
  var tb = $('[data-table]'), nt = $a('.nt', tb), z = 10, wide = matchMedia('(min-width: 768px)');
  if (wide.matches) nt.forEach(function (n) { Draggable.create(n, { type: 'x,y', inertia: true, bounds: tb.parentNode, edgeResistance: .7, zIndexBoost: false, allowContextMenu: true, onPress: function () { gsap.set(n, { zIndex: ++z }); gsap.to(n, { scale: 1.03, duration: .2 }); }, onRelease: function () { gsap.to(n, { scale: 1, duration: .35 }); } }); });
  $a('.chips button').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.f; $a('.chips button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      if (!wide.matches) { nt.forEach(function (n) { n.hidden = !!f && n.dataset.t !== f; }); tb.scrollTo({ left: 0 }); return; }
      var on = nt.filter(function (n) { return f && n.dataset.t === f; }), W = tb.clientWidth, gap = 92, tot = on.reduce(function (s, n) { return s + n.offsetWidth + gap; }, -gap), x = (W - tot) / 2, k = Math.min(1, W * .92 / tot); if (k < 1) x = W * .04;
      nt.forEach(function (n, i) {
        var hit = !f || n.dataset.t === f, to = { x: 0, y: 0, opacity: 1, scale: f ? 1.16 : 1 };
        if (f && hit) { to.x = x - n.offsetLeft; to.y = tb.clientHeight * (.24 + .10 * (on.indexOf(n) % 2)) - n.offsetTop; to.zIndex = ++z; x += (n.offsetWidth + gap) * k; } else if (f) { var cx = n.offsetLeft + n.offsetWidth / 2 - W / 2, cy = n.offsetTop + n.offsetHeight / 2 - tb.clientHeight / 2; to = { x: cx * .5, y: cy > 0 ? 190 : -150, opacity: 0, scale: .94 }; }
        n.style.pointerEvents = hit ? '' : 'none'; n.setAttribute('aria-hidden', !hit); gsap.to(n, Object.assign(to, { duration: calm ? 0 : .95, ease: 'power3.inOut', delay: calm ? 0 : i * .018, overwrite: true }));
      });
    });
  });
  if (!calm && wide.matches) gsap.from(nt, { y: function (i) { return -260 - i * 14; }, x: function (i) { return (i % 2 ? 1 : -1) * 90; }, rotation: function (i) { return (i % 2 ? 1 : -1) * 16; }, opacity: 0, duration: 1.05, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: tb, start: 'top 74%', once: true } });

  addEventListener('load', function () { ScrollTrigger.refresh(); }); document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  if (location.hash && $(location.hash)) setTimeout(function () { var t = $(location.hash); window.scrollTo(0, t.id === 'hero' ? 0 : t.getBoundingClientRect().top + scrollY); }, 120);
  window.__ready = true;
})();
