/* VIP-зал: кисть на шнуре выключает свет. Лампы гаснут группами, глаз привыкает, вода светит на стены. */
(function () {
  'use strict';
  var W = window.BW, root = document.querySelector('[data-vip]'); if (!root || !W) return;
  var cv = root.querySelector('canvas[data-gl]'), rc = root.querySelector('canvas[data-rope]'), img = root.querySelector('.vip-pic img'), btn = root.querySelector('[data-light]');
  var api = window.__vip = { start: start, on: true, toggle: toggle }, L = [1, 1, 1], G = [1, 1, 1], q = [], adapt = 1;
  var K = { w: 2560, h: 1707, hor: 1016, f: 1707, dom: [-1.3, 2.5, 2.5, 5.1] };
  var FS = W.lib(6) + W.POOL + [
    'uniform sampler2D uN,uLm;uniform vec2 uA,uS,uK;uniform vec3 uL;uniform float uAd;',
    'void main(){vec2 sc=vec2(v.x,1.-v.y);vec2 p=clamp(uA+(sc-uS)*uK,0.,1.);float asp=uGeo.z/uGeo.w;vec4 m=texture(uMask,p);vec2 q=p,N=vec2(0.),w=vec2(0.);',
    ' if(m.r>.004){vec2 o=bend(p,.8,N,w)*m.r;q=p+o*texture(uMask,p+o).r;}',
    ' vec3 a=pow(texture(uTex,q).rgb,vec3(2.2)),n=pow(texture(uN,q).rgb,vec3(2.2)),lw=texture(uLm,p).rgb;lw/=max(lw.r+lw.g+lw.b,.01);',
    ' vec3 warm=vec3(1.,.42,.12);vec3 k=vec3(0.);for(int i=0;i<3;i++){float l=uL[i];k+=lw[i]*l*mix(warm,vec3(1.),smoothstep(0.,.85,l));}',
    ' float dk=1.-clamp(dot(lw,uL),0.,1.);n*=uAd;',
    ' if(m.r>.004){float c=caus(w*.5+N*.03,uT*.42);float f=1.+(c-.25)*mix(.30,.85,dk)*m.r;a*=f;n*=f;float g=smoothstep(.36,.95,dot(N,vec2(.35,.94)));a+=g*.10*m.r;n+=vec3(.25,.6,.5)*g*.30*m.r;}',
    ' if(m.g>.004&&dk>.01){vec2 u=vec2(p.x*asp*2.4,p.y*1.5)+.03*vec2(vn(p*14.+uT*.4),vn(p*12.-uT*.3));float c=caus(u,uT*.34)+caus(u*1.7+.31,uT*.29)*.5;n+=n*c*m.g*2.6*dk;}',
    ' vec3 c=n*mix(.35,1.,dk)+a*k;c=pow(max(c,0.),vec3(1./2.2));c+=(h1(gl_FragCoord.xy+fract(uT)*41.)-.5)/255.*2.4;O=vec4(c,1.);}'
  ].join('\n');
  var gl, pr, sim, T = {}, live = false, seen = false, w = 1, h = 1, last = 0, t0 = performance.now(), busy = false, P = null;

  function start() {
    if (gl || busy) return; busy = true; ropeInit();
    try { gl = W.context(cv); if (!gl) throw 0; pr = W.program(gl, FS); W.quad(gl); sim = new W.Sim(gl, 192); } catch (e) { if (e && e.message) console.warn(e.message); gl = null; }
    if (!gl) return;
    img.loading = 'eager';
    Promise.all([W.image(img.currentSrc || img.src), W.image('assets/img/vip-night.webp'), W.image('assets/img/mask-v.png'), W.image('assets/img/vip-lamps.png'), pr.ready, sim.pr ? sim.pr.ready : 0]).then(function (a) {
      T.a = W.texture(gl, a[0]); T.n = W.texture(gl, a[1]); T.m = W.texture(gl, a[2]); T.l = W.texture(gl, a[3]); size(); live = true; draw(performance.now(), .016); W.ready(gl, cv);
    }).catch(function (e) { console.warn(e.message); });
  }
  function size() { var d = Math.min(devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d); var a = img.getBoundingClientRect(), ow = Math.max(a.width, a.height * 1.5), oh = ow / 1.5, op = getComputedStyle(img).objectPosition.split(' ').map(parseFloat); P = { k: [a.width / ow, a.height / oh], x: (op[0] || 0) / 100, y: (op[1] || 0) / 100 }; }
  function toggle() {
    api.on = !api.on; root.classList.toggle('dark', !api.on); btn.setAttribute('aria-pressed', String(!api.on)); btn.querySelector('span').textContent = api.on ? 'Погасить свет' : 'Включить свет';
    var on = api.on, o = on ? [2, 1, 0] : [0, 1, 2]; q = o.map(function (g, i) { return { g: g, at: performance.now() + i * (on ? 120 : 210), to: on ? 1 : 0 }; }); if (!live) document.body.classList.add('vip-fallback');
  }
  function lamps(now, dt) {
    q = q.filter(function (e) { if (now >= e.at) { G[e.g] = e.to; return false; } return true; });
    for (var i = 0; i < 3; i++) L[i] += (G[i] - L[i]) * (1 - Math.exp(-dt * (G[i] ? 13 : 7)));   // нить остывает дольше, чем разгорается
    var a = (L[0] + L[1] + L[2]) / 3; adapt += ((a > .4 ? .5 : 1.12) - adapt) * (1 - Math.exp(-dt * (a > .4 ? 6 : .95)));
  }
  function draw(now, dt) {
    if (Math.random() < dt * 1.3) sim.drop(.1 + Math.random() * .8, .1 + Math.random() * .8, .04, .05); sim.step(dt);
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr.p); W.bind(gl, pr, 'uTex', 0, T.a); W.bind(gl, pr, 'uMask', 1, T.m); if (sim.ok) W.bind(gl, pr, 'uSim', 2, sim.tex()); W.bind(gl, pr, 'uN', 3, T.n); W.bind(gl, pr, 'uLm', 4, T.l);
    gl.uniform1f(pr.u('uSimOn'), sim.ok ? 1 : 0); gl.uniform1f(pr.u('uSpx'), 1 / 192); gl.uniform1f(pr.u('uT'), (now - t0) / 1000 + 9); gl.uniform4f(pr.u('uGeo'), K.hor / K.h, K.f, K.w, K.h); gl.uniform4fv(pr.u('uDom'), K.dom);
    gl.uniform2f(pr.u('uA'), P.x * (1 - P.k[0]), P.y * (1 - P.k[1])); gl.uniform2f(pr.u('uS'), 0, 0); gl.uniform2fv(pr.u('uK'), P.k); gl.uniform3fv(pr.u('uL'), L); gl.uniform1f(pr.u('uAd'), adapt); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  root.querySelector('.vip-stage').addEventListener('pointermove', function (e) {
    if (!live || grab) return; var b = cv.getBoundingClientRect(), x = P.x * (1 - P.k[0]) + (e.clientX - b.left) / b.width * P.k[0], y = P.y * (1 - P.k[1]) + (e.clientY - b.top) / b.height * P.k[1], dy = (y - K.hor / K.h) * K.h; if (dy < 200) return;
    var X = (x - .5) * K.w / dy, Z = K.f / dy; sim.drop((X - K.dom[0]) / (K.dom[2] - K.dom[0]), (Z - K.dom[1]) / (K.dom[3] - K.dom[1]), .04, .05);
  }, { passive: true });

  /* ---------- шнур: Верле ---------- */
  var rx, N = [], cord, tas, A = { x: 0, y: -4, o: 0 }, SEG, RN = 14, TN = 6, TL = 148, grab = null, fired = false, rw, rh, dpr, ready = 0;
  function ropeInit() { rx = rc.getContext('2d'); cord = new Image(); tas = new Image(); cord.onload = tas.onload = function () { ready++; }; cord.src = 'assets/img/rope.webp'; tas.src = 'assets/img/tassel.webp'; ropeSize(); requestAnimationFrame(loop); }
  function ropeSize() {
    var hd = root.querySelector('.vip-h').offsetHeight; root.style.setProperty('--hh', hd + 'px'); dpr = Math.min(devicePixelRatio || 1, 2); rw = rc.clientWidth; rh = rc.clientHeight; rc.width = rw * dpr; rc.height = rh * dpr; TL = rw < 768 ? 118 : 150;
    A.x = rw * (rw < 768 ? .82 : .885); SEG = (hd + (rh - hd) * (rw < 768 ? .12 : .26)) / RN; N = []; for (var i = 0; i <= RN + TN; i++) { var y = i <= RN ? i * SEG : RN * SEG + (i - RN) * TL / TN; N.push({ x: A.x, y: y, px: A.x, py: y, m: i <= RN ? 1 : i === RN + 1 ? .25 : .7 }); }
  }
  function phys(dt, now) {
    var g = 2300, st = 1 / 120, n = Math.min(8, Math.max(1, Math.round(dt / st)));
    for (var s = 0; s < n; s++) {
      var wind = Math.sin(now * .0009) * 26 + Math.sin(now * .0023) * 12;
      for (var i = 1; i < N.length; i++) { var p = N[i], vx = (p.x - p.px) * .9965, vy = (p.y - p.py) * .9965; p.px = p.x; p.py = p.y; p.x += vx + wind * st * st; p.y += vy + g * st * st; }
      if (grab) { var e = N[RN + 1]; e.px = e.x; e.py = e.y; e.x += (grab.x - e.x) * .3; e.y += (grab.y - e.y) * .3; }
      // выключатель под потолком: шнур натянут, верхний узел выходит вниз до 46 px
      var ext = grab ? Math.hypot(grab.x - A.x, grab.y - A.y) - RN * SEG - TL / TN : 0;
      A.o += (Math.max(0, Math.min(46, ext * .55)) - A.o) * (1 - Math.exp(-st * (grab ? 20 : 13)));
      N[0].x = A.x; N[0].y = A.y + A.o;
      for (var k = 0; k < 26; k++) for (i = 1; i < N.length; i++) { var a = N[i - 1], b = N[i], L0 = i <= RN ? SEG : TL / TN, X = b.x - a.x, Y = b.y - a.y, D = Math.hypot(X, Y) || 1, f = (D - L0) / D, wa = i === 1 ? 0 : b.m / (a.m + b.m), wb = 1 - wa; a.x += X * f * wa; a.y += Y * f * wa; b.x -= X * f * wb; b.y -= Y * f * wb; }
    }
    if (A.o > 34 && !fired) { fired = true; toggle(); N[RN].py += 5; if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { } } if (A.o < 10) fired = false;
  }
  api.dbg = function () { return { o: A.o, g: !!grab, y1: N[1].y, seg: SEG, tip: N[RN + 1].y }; };
  function at(u) { // точка и направление на кривой
    var i = Math.min(N.length - 2, Math.floor(u)), f = u - i, a = N[Math.max(0, i - 1)], b = N[i], c = N[i + 1], d = N[Math.min(N.length - 1, i + 2)], q = function (k) { return .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); }, t = function (k) { return .5 * ((c[k] - a[k]) + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f); };
    return [q('x'), q('y'), Math.atan2(-t('x'), t('y'))];
  }
  function ropeDraw() {
    if (ready < 2) return; rx.setTransform(dpr, 0, 0, dpr, 0, 0); rx.clearRect(0, 0, rw, rh); var cw = rw < 768 ? 10 : 12.5, sc = cord.naturalWidth / cw, len = RN * SEG, n = Math.ceil(len / 2.5), i, p, dark = 1 - (L[0] + L[1] + L[2]) / 3;
    for (i = 0; i < n; i++) { p = at(i / n * RN); rx.save(); rx.translate(p[0], p[1]); rx.rotate(p[2]); rx.drawImage(cord, 0, (i * 2.5 * sc) % (cord.naturalHeight - 4 * sc), cord.naturalWidth, 3.6 * sc, -cw / 2, 0, cw, 3.8); rx.restore(); }
    var tw = TL * tas.naturalWidth / tas.naturalHeight, m = 44, sh = tas.naturalHeight / m; for (i = 0; i < m; i++) { p = at(RN + i / m * TN); rx.save(); rx.translate(p[0], p[1]); rx.rotate(p[2]); rx.drawImage(tas, 0, i * sh, tas.naturalWidth, Math.min(sh + 1.5, tas.naturalHeight - i * sh), -tw * .52, 0, tw, TL / m + 1.2); rx.restore(); }
    if (dark > .02) { rx.globalCompositeOperation = 'source-atop'; rx.fillStyle = 'rgba(3,22,20,' + (dark * .66) + ')'; rx.fillRect(0, 0, rw, rh); rx.globalCompositeOperation = 'source-over'; }
  }
  function pos(e) { var b = rc.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  var hit = root.querySelector('[data-pull]');
  function near(e) { var p = pos(e), b = N[RN + 2]; return b && Math.abs(p.x - b.x) < 58 && p.y > N[RN].y - 70 && p.y < N[RN].y + TL + 26 ? p : null; }
  hit.addEventListener('pointerdown', function (e) { var p = near(e); if (!p) return; e.preventDefault(); var b = N[RN + 1]; grab = { x: b.x, y: b.y, dx: b.x - p.x, dy: b.y - p.y, id: e.pointerId }; document.body.classList.add('grabbing'); });
  addEventListener('pointermove', function (e) { if (!grab || e.pointerId !== grab.id) return; var p = pos(e); grab.x = p.x + grab.dx; grab.y = p.y + grab.dy; });
  ['pointerup', 'pointercancel'].forEach(function (k) { addEventListener(k, function () { if (grab) { grab = null; document.body.classList.remove('grabbing'); } }); });
  btn.addEventListener('click', function () { if (N.length) { N[RN + 1].y += 26; N[RN + 2].y += 26; } toggle(); });
  function hitbox() { var b = N[RN]; hit.style.transform = 'translate3d(' + (b.x - 52) + 'px,' + (b.y - 60) + 'px,0)'; hit.style.height = TL + 80 + 'px'; }

  function loop(now) {
    if (!seen || document.hidden) { last = now; return void setTimeout(function () { requestAnimationFrame(loop); }, 180); }
    var dt = Math.min(.05, (now - last) / 1000) || .016; last = now; lamps(now, dt); if (live) draw(now, dt); phys(dt, now); ropeDraw(); hitbox(); requestAnimationFrame(loop);
  }
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }, { rootMargin: '5%' }).observe(root);
  var pw = innerWidth; addEventListener('resize', function () { if (!rx) return; if (innerWidth !== pw || rc.clientHeight !== rh) { pw = innerWidth; ropeSize(); if (live) size(); } });
})();
