/* Первый экран и погружение. Фото остаётся фото, живёт вода: рябь, каустики на стене, пар.
   Дальше камера уходит под воду и идёт над дном из их мозаики со словами и печатью. */
(function () {
  'use strict';
  var W = window.BW, root = document.querySelector('[data-dive]');
  if (!root || !W) return;
  var cv = root.querySelector('canvas[data-gl]'), bub = root.querySelector('canvas[data-bub]'), img = root.querySelector('.hero-pic img');
  var api = window.__hero = { p: 0, start: start, ready: false };
  var WORDS = JSON.parse(root.getAttribute('data-words'));

  // геометрия двух кадров: горизонт, фокус, прямоугольник воды, линия начала пара
  var CFG = {
    d: { w: 2560, h: 1707, hor: 1050, f: 1707, dom: [-3.5, 4.1, 2.9, 8.3], line: .745, mask: 'd', piv: [.47, .80] },
    p: { w: 1440, h: 2160, hor: 1025, f: 1440, dom: [-2.3, 2.1, 1.3, 5.8], line: .6, mask: 'p', piv: [.40, .70] }
  };

  var FS = W.lib(window.innerWidth < 768 ? 7 : 9) + W.POOL + [
    'uniform vec2 uDw,uA,uS,uK,uM,uRes,uCam;uniform float uWall,uAmp,uSteam,uLine,uScrim,uDark,uFov,uUnder;uniform sampler2D uMos,uTile,uDec;',

    'vec3 pool(vec2 sc){',
    ' vec2 p=uA+(sc-uS)*uK+uM*.004;float asp=uGeo.z/uGeo.w;',
    ' vec2 cl=clamp(p,vec2(0.),vec2(1.));vec4 m=texture(uMask,cl);',
    ' vec2 q=cl,N=vec2(0.),w=vec2(0.);',
    ' if(m.r>.004){vec2 o=bend(cl,uAmp,N,w)*m.r;float mq=texture(uMask,cl+o).r;q=cl+o*mq;}',
    ' vec3 c=texture(uTex,q).rgb;',
    ' if(m.r>.004){float k=caus(w*.42+N*.03,uT*.42);float L=dot(c,vec3(.3,.6,.1));',
    '  c*=1.+(k-.28)*.62*m.r;',
    '  float g=smoothstep(.34,.92,dot(N,vec2(.35,.94)));c+=vec3(.62,1.,.9)*g*(.10+.5*L)*m.r;',
    '  float g2=smoothstep(.40,1.0,dot(N,vec2(-.8,-.5)));c-=c*g2*.35*m.r;}',
    // свет от воды гуляет по мозаике
    ' if(m.g>.004){vec2 u=vec2(cl.x*asp*2.3+cl.y*.5,cl.y*1.25);u+=.03*vec2(vn(u*6.+uT*.4),vn(u*5.-uT*.3));',
    '  float k=caus(u,uT*.36)*.8+caus(u*1.7+.31,uT*.3)*.4;float f=m.g*m.g;c+=c*k*f*2.1+vec3(.03,.13,.105)*k*f;}',
    ' c=c*1.5/(1.+c*.42);c*=mix(uWall,1.,smoothstep(uGeo.x-.30,uGeo.x-.015,cl.y));',
    // пар
    ' float up=uGeo.x*0.+(uSteam-cl.y);float win=smoothstep(.02,.22,cl.x)*smoothstep(.95,.62,cl.x);',
    ' float dn=smoothstep(-.075,.02,up)*exp(-max(up,0.)*6.5)*win;',
    ' if(dn>.01){vec2 s=vec2(cl.x*asp*3.1,cl.y*3.4+uT*.055);s+=.55*vec2(fbm(s*.9+vec2(uT*.05,0.)),fbm(s*.9+4.7));float n=fbm(s*1.25+vec2(0.,uT*.07));',
    '  c+=vec3(.36,.60,.53)*pow(smoothstep(.36,.92,n),1.35)*dn*.42;}',
    // края фото уходят в темноту зала
    ' vec2 e=smoothstep(vec2(-.02,-.02),vec2(.13,.05),p)*smoothstep(vec2(1.02,1.02),vec2(.94,.93),p);',
    ' c=mix(vec3(.012,.052,.046),c,e.x*e.y);',
    ' return c;}',

    'vec3 under(vec2 sc){',
    ' float asp=uRes.x/uRes.y;vec2 u=(sc-.5)*vec2(asp,1.);',
    ' float a=.80;vec3 f=vec3(0.,-sin(a),cos(a)),U=vec3(0.,cos(a),sin(a));',
    ' vec3 d=normalize(f+vec3(u.x*uFov,0.,0.)-U*u.y*uFov);vec3 ro=vec3(uCam.x,1.62,uCam.y);',
    ' float t=ro.y/max(-d.y,.05);vec2 h=ro.xz+d.xz*t;',
    ' vec2 r=simN(clamp(sc,0.,1.));vec2 wb=wn(h*2.1,uT*.8);h+=wb*.03+r*vec2(.9,-.9);',
    // настил: поле смальты, пояса из звёздной плитки, буквы врезаны мрамором
    ' vec3 al=pow(texture(uMos,h*.62).rgb,vec3(2.2))*.80;',
    ' float z=mod(h.y,2.2);float bd=min(z,2.2-z);',
    ' float tile=1.-smoothstep(.295,.30,bd);',
    ' if(tile>0.){vec3 tl=pow(texture(uTile,vec2(h.x,h.y+.3)/.6).rgb,vec3(2.2));al=mix(al,tl*1.05,tile);}',
    ' float ln=smoothstep(.012,.006,abs(bd-.318))+smoothstep(.010,.004,abs(bd-.345));al=mix(al,vec3(.62,.45,.20),min(ln,1.)*.9);',
    ' float k=floor(h.y/2.2);if(k>=0.&&k<4.){vec2 q=vec2(h.x/uDw.x+.5,(h.y-k*2.2-1.1)/uDw.y+.5);',
    '  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 dc=texture(uDec,vec2(q.x,(k+1.-q.y)*.25));',
    '   al=mix(al,vec3(.03,.07,.06),dc.g*.8);float mv=fbm(h*vec2(7.,19.)+fbm(h*5.)*2.);al=mix(al,vec3(1.,.90,.70)*(1.02+.40*mv),dc.r);}}',
    // каустики: два слоя плюс фокусировка от кругов под курсором
    ' vec2 hr=mat2(.83,.56,-.56,.83)*h;float c1=caus(h*.60+wb*.03,uT*.46),c2=caus(hr*.86+.37-wb*.02,uT*.39);float fd=exp(-t*.16);',
    ' float cs=(c1*.55+c2*.50+sqrt(max(c1*c2,0.))*1.5)*fd;',
    ' float lp=texture(uSim,clamp(sc,0.,1.)).r*uSimOn;',
    ' vec2 lc=h-vec2(uCam.x+.5,uCam.y+2.1);float side=1./(1.+dot(lc,lc)*.30);',
    ' vec3 L=vec3(.80,1.,.94)*(.17+side*.50+cs*1.55+clamp(lp*2.4,-.2,.9));',
    ' vec3 c=al*L;vec3 tr=exp(-t*vec3(.34,.085,.115));c=c*tr*1.75+vec3(.004,.105,.098)*(1.-exp(-t*.30));',
    ' float sh=fbm(vec2((u.x-u.y*.35)*3.2+uT*.06,uT*.11));c+=vec3(.10,.42,.38)*pow(smoothstep(.42,.9,sh),1.6)*smoothstep(.75,0.,sc.y)*.34;',
    ' c=c/(1.+c*.32);c=pow(max(c,0.),vec3(1./2.2));',
    ' vec2 g=sc-.5;c*=1.-dot(g,g)*1.05;return c;}',

    'void main(){',
    ' vec2 sc=vec2(v.x,1.-v.y);float asp=uRes.x/uRes.y;vec3 c;',
    ' float d=-1.;',
    ' if(uLine>0.){float x=sc.x*asp;float ln=1.06-uLine*1.22+.016*sin(x*5.3+uT*2.1)+.010*sin(x*11.7-uT*2.9)+.006*sin(x*23.+uT*4.3)+(vn(vec2(x*2.5,uT*.9))-.5)*.05;d=sc.y-ln;}',
    ' if(d>0.){vec2 s2=sc;s2.y+=exp(-d*26.)*.05;c=under(s2);',
    '  c+=vec3(.55,.95,.86)*exp(-d*150.)*.75;c*=1.-.45*exp(-d*22.)*(1.-exp(-d*90.));}',
    ' else{vec2 s2=sc;if(uLine>0.){float b=exp(d*34.);s2.x+=b*.02*sin(sc.x*42.+uT*3.);s2.y-=b*.045;}',
    '  c=pool(s2);if(uLine>0.)c*=1.-.55*exp(d*60.);',
    '  float sx=uScrim>.5?mix(.42,1.,smoothstep(.04,.44,sc.x)):1.;',
    '  if(uScrim<.5)sx=mix(.16,1.,smoothstep(.86,.72,sc.y));',
    '  c*=mix(sx,1.,clamp(uLine*3.+uUnder,0.,1.));}',
    ' c*=1.-uDark;c+=(h1(gl_FragCoord.xy+fract(uT)*61.)-.5)/255.*2.4;O=vec4(c,1.);}'
  ].join('\n');

  var gl, pr, sim, T = {}, K, dpr, w = 1, h = 1, t0, last, slow = 0, frames = 0, scale = 1, live = false, seen = true, mouse = [0, 0], mt = [0, 0], lastPt = null, busy = false;

  function decal() {
    var c = document.createElement('canvas'); var P2 = K === CFG.p, Q = innerWidth < 768 ? 1 : 2, X = P2 ? 768 : 1024, C = P2 ? 768 : 512; c.width = X * Q; c.height = C * 4 * Q;
    var x = c.getContext('2d'); x.scale(Q, Q); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    WORDS.forEach(function (s, i) {
      var L = P2 ? s.split(' ') : [s], S = P2 ? 260 : 190; x.font = S + 'px Forum';
      while (Math.max.apply(null, L.map(function (l) { return x.measureText(l).width; })) > X * .92 && S > 60) { S -= 4; x.font = S + 'px Forum'; }
      L.forEach(function (l, j) {
        var y = i * C + C / 2 + (P2 ? (j - .5) * S * .98 : 6);
        x.strokeStyle = '#0f0'; x.lineWidth = 6; x.strokeText(l, X / 2, y); x.fillStyle = '#ff0'; x.fillText(l, X / 2, y);
      });
    });
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () {
        var o = document.createElement('canvas'); o.width = o.height = 512; var y = o.getContext('2d');
        y.drawImage(im, 6, 6, 500, 500); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#f00'; y.fillRect(0, 0, 512, 512);
        x.fillStyle = '#0f0'; x.beginPath(); x.ellipse(X / 2, 3.5 * C, P2 ? 354 : 219, P2 ? 354 : 252, 0, 0, 7); x.fill();
        x.globalCompositeOperation = 'lighter'; P2 ? x.drawImage(o, X / 2 - 348, 3.5 * C - 348, 696, 696) : x.drawImage(o, X / 2 - 214, 3 * C + 8, 428, 496); x.globalCompositeOperation = 'source-over'; ok(c);
      };
      im.onerror = function () { ok(c); };
      im.src = 'data:image/svg+xml,' + encodeURIComponent(document.getElementById('seal-src').innerHTML.trim().replace('<svg', '<svg width="500" height="500"').replace(/currentColor/g, '#fff'));
    });
  }

  function start() {
    if (gl || busy) return; busy = true;
    K = window.innerWidth / window.innerHeight <= 1 ? CFG.p : CFG.d;
    try { gl = W.context(cv); if (!gl) throw 0; pr = W.program(gl, FS); W.quad(gl); sim = new W.Sim(gl, 256); }
    catch (e) { if (window.console && e && e.message) console.warn('Вода выключена:', e.message); gl = null; document.body.classList.add('no-gl'); return; }
    Promise.all([
      W.image(img.currentSrc || img.src), W.image('assets/img/mask-' + K.mask + '.png'), W.image('assets/img/mosaic' + (innerWidth < 768 ? '-s' : '') + '.webp'), W.image('assets/img/tile.webp'),
      document.fonts.load('100px Forum', 'Потом').then(decal), pr.ready, sim.pr ? sim.pr.ready : 0
    ]).then(function (a) {
      T.tex = W.texture(gl, a[0]); T.mask = W.texture(gl, a[1]);
      T.mos = W.texture(gl, a[2], { wrap: gl.REPEAT, mip: 1 }); T.tile = W.texture(gl, a[3], { wrap: gl.MIRRORED_REPEAT, mip: 1 }); T.dec = W.texture(gl, a[4], { mip: 1 });
      size(); t0 = last = performance.now(); live = true; api.ready = true; frame(t0);
      W.ready(gl, cv, function () { document.body.classList.add('gl-on'); }); requestAnimationFrame(loop);
    }).catch(function (e) { console.warn(e.message); document.body.classList.add('no-gl'); });
  }

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 768 ? 1.4 : 1.5) * scale;
    w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    bub.width = w; bub.height = h;
  }

  function place() {
    var a = img.getBoundingClientRect(), b = cv.getBoundingClientRect();
    return { k: [b.width / a.width, b.height / a.height], ox: (a.left - b.left) / b.width, oy: (a.top - b.top) / b.height };
  }
  var P0;
  function ease(x) { return x * x * (3 - 2 * x); }
  function seg(p, a, b) { return Math.min(1, Math.max(0, (p - a) / (b - a))); }

  function view() {
    if (!P0) P0 = place();
    var z = 1 + 3.4 * Math.pow(ease(seg(api.p, 0, .34)), 1.25), e = ease(seg(api.p, 0, .34));
    // точка воды K.piv едет к центру экрана
    var sx = P0.ox + K.piv[0] / P0.k[0], sy = P0.oy + K.piv[1] / P0.k[1];
    return { A: K.piv, S: [sx + (.5 - sx) * e, sy + (.62 - sy) * e], K: [P0.k[0] / z, P0.k[1] / z] };
  }

  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000), p = api.p, V = view(), t = (now - t0) / 1000 + 20; last = now;
    var under = seg(p, .2, .36);
    mt[0] += (mouse[0] - mt[0]) * .05; mt[1] += (mouse[1] - mt[1]) * .05;
    if (Math.random() < dt * 1.1) under < .5 ? sim.drop(.15 + Math.random() * .7, .15 + Math.random() * .7, .035, .05) : sim.drop(Math.random(), Math.random(), .05, .03);
    sim.step(dt);
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr.p);
    W.bind(gl, pr, 'uTex', 0, T.tex); W.bind(gl, pr, 'uMask', 1, T.mask); if (sim.ok) W.bind(gl, pr, 'uSim', 2, sim.tex());
    W.bind(gl, pr, 'uMos', 3, T.mos); W.bind(gl, pr, 'uTile', 4, T.tile); W.bind(gl, pr, 'uDec', 5, T.dec);
    gl.uniform1f(pr.u('uSimOn'), sim.ok ? 1 : 0); gl.uniform1f(pr.u('uSpx'), 1 / 256); gl.uniform1f(pr.u('uT'), t);
    gl.uniform4f(pr.u('uGeo'), K.hor / K.h, K.f, K.w, K.h); gl.uniform4fv(pr.u('uDom'), K.dom);
    gl.uniform2fv(pr.u('uA'), V.A); gl.uniform2fv(pr.u('uS'), V.S); gl.uniform2fv(pr.u('uK'), V.K); gl.uniform2f(pr.u('uM'), mt[0] * (1 - under), mt[1] * (1 - under));
    gl.uniform2f(pr.u('uRes'), cv.width, cv.height); gl.uniform1f(pr.u('uAmp'), 1); K === CFG.p ? gl.uniform2f(pr.u('uDw'), 1.14, 1.14) : gl.uniform2f(pr.u('uDw'), 2.5, 1.25); gl.uniform1f(pr.u('uWall'), K === CFG.d ? .36 : .34); gl.uniform1f(pr.u('uSteam'), K.line); gl.uniform1f(pr.u('uUnder'), seg(p, .06, .2));
    gl.uniform1f(pr.u('uLine'), under); gl.uniform1f(pr.u('uScrim'), K === CFG.d ? 1 : 0); gl.uniform1f(pr.u('uDark'), ease(seg(p, .975, 1)) * .5);
    var asp = w / h; gl.uniform1f(pr.u('uFov'), asp > 1 ? 1.0 : 1.12);
    var tr = seg(p, .24, .98), cz = -2.3 + tr * 8.55; gl.uniform2f(pr.u('uCam'), mt[0] * .12, cz);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    bubbles(dt, under, p);
    api.word = cz;
  }

  /* ---------- пузыри: спрайты с бликом, три плана резкости ---------- */
  var B = [], SP = [];
  function sprite(blur) {
    var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'); x.filter = blur ? 'blur(' + blur + 'px)' : 'none';
    var g = x.createRadialGradient(32, 30, 10, 32, 32, 25); g.addColorStop(0, 'rgba(190,255,240,.02)'); g.addColorStop(.72, 'rgba(190,255,240,.10)'); g.addColorStop(.9, 'rgba(225,255,248,.55)'); g.addColorStop(1, 'rgba(225,255,248,0)');
    x.fillStyle = g; x.beginPath(); x.arc(32, 32, 25, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(24, 22, 4.5, 2.6, -.7, 0, 7); x.fill(); x.fillStyle = 'rgba(210,255,245,.4)'; x.beginPath(); x.ellipse(41, 43, 5, 2, -.7, 0, 7); x.fill(); return c;
  }
  var wasUnder = 0;
  function bubbles(dt, under, p) {
    var x = bub.getContext('2d');
    if (!SP.length) SP = [sprite(0), sprite(1.6), sprite(4)];
    var d = under - wasUnder; wasUnder = under;
    if (d > .002 && under < 1) for (var i = 0; i < 5; i++) add(h * (1.02 - under * .9), 1);
    if (under >= 1 && p < .95 && Math.random() < dt * 1.6) add(h + 30, 0);
    if (!B.length) { if (bubbles.c) { x.clearRect(0, 0, w, h); bubbles.c = 0; } return; }
    x.clearRect(0, 0, w, h); bubbles.c = 1;
    B = B.filter(function (b) {
      b.t += dt; b.v += (b.vt - b.v) * dt * 2.5; b.y -= b.v * dt; b.x += Math.sin(b.t * b.f + b.o) * b.a * dt;
      var top = under < 1 ? h * (1.02 - under * 1.15) : -40; if (b.y < top - b.r || b.t > 9) return false;
      var s = b.r * 2 * (1 + .05 * Math.sin(b.t * 9 + b.o)); x.globalAlpha = Math.min(1, b.t * 4) * b.al; x.drawImage(SP[b.k], b.x - s / 2, b.y - s / 2, s, s * .94); return true;
    });
  }
  function add(y, burst) {
    if (B.length > 130) return; var k = Math.random() < .5 ? 0 : Math.random() < .6 ? 1 : 2, r = (k === 2 ? 16 + Math.random() * 22 : 2.5 + Math.pow(Math.random(), 2.4) * 13);
    B.push({ x: Math.random() * w, y: y + Math.random() * (burst ? 60 : 10), r: r, v: burst ? -60 * Math.random() : 40, vt: 70 + r * 9, t: 0, f: 3 + Math.random() * 4, o: Math.random() * 6, a: 14 + r * 1.2, k: k, al: k === 2 ? .35 : .85 });
  }

  function loop(now) {
    if (!live) return;
    if (!seen || document.hidden) { last = now; return void setTimeout(function () { requestAnimationFrame(loop); }, 160); }
    var dt = now - last; frame(now);
    if (++frames > 30) { slow = slow * .95 + dt * .05; if (slow > 27 && scale > .55 && frames > 90) { scale *= .8; frames = 0; slow = 16; size(); } } else slow = 16;
    requestAnimationFrame(loop);
  }

  /* ---------- круги от курсора и пальца ---------- */
  function poke(e, hard) {
    if (!live || !seen) return;
    var b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    if (y < 0 || y > 1) return;
    mouse[0] = x * 2 - 1; mouse[1] = y * 2 - 1;
    var s, V = view();
    if (seg(api.p, .2, .36) > .6) s = [x, y];
    else {
      var px = V.A[0] + (x - V.S[0]) * V.K[0], py = V.A[1] + (y - V.S[1]) * V.K[1], dy = (py - K.hor / K.h) * K.h; if (dy < 60) return;
      var wx = (px - .5) * K.w / dy, wz = K.f / dy; s = [(wx - K.dom[0]) / (K.dom[2] - K.dom[0]), (wz - K.dom[1]) / (K.dom[3] - K.dom[1])];
    }
    var now = performance.now(), sp = lastPt ? Math.hypot(s[0] - lastPt[0], s[1] - lastPt[1]) : 0; if (!hard && (sp < .006 || now - (lastPt ? lastPt[2] : 0) < 24)) return;
    lastPt = [s[0], s[1], now]; sim.drop(s[0], s[1], hard ? .06 : .032, hard ? .26 : Math.min(.10, .03 + sp * .6));
  }
  window.addEventListener('pointermove', function (e) { poke(e); }, { passive: true });
  root.addEventListener('pointerdown', function (e) { poke(e, true); }, { passive: true });

  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }, { rootMargin: '10%' }).observe(root);
  var rw = innerWidth; window.addEventListener('resize', function () { P0 = null; if (!live) return; if (innerWidth !== rw || cv.clientHeight !== h) { rw = innerWidth; size(); } });
  api.still = function (p, t) { api.p = p; last = performance.now(); t0 = last - t * 1000; for (var i = 0; i < 60; i++) sim.step(1 / 60); frame(performance.now()); };
})();
