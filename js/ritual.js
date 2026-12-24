/* Ритуал: кадры сменяются мозаикой. Фото рассыпается на смальту, кусочки переворачиваются волной. */
(function () {
  'use strict';
  var W = window.BW, root = document.querySelector('[data-ritual]'); if (!root || !W) return;
  var cv = root.querySelector('canvas'), arts = [].slice.call(root.querySelectorAll('.rit-t')), pics = [].slice.call(root.querySelectorAll('.rit-pics img')), btns = [].slice.call(root.querySelectorAll('.rit-nav button'));
  var api = window.__ritual = { p: 0, start: start, sync: sync, n: arts.length }, cur = -1, shown = false, box = root.querySelector('.rit-pics');
  var FS = W.lib(4) + [
    'uniform sampler2D uA,uB;uniform vec4 uCA,uCB;uniform vec2 uRes;uniform float uMix,uN,uT,uFog,uSc;',
    'vec2 cov(vec2 s,vec4 c){return clamp((s-.5)*c.xy+c.zw,vec2(.002),vec2(.998));}',
    'void main(){vec2 sc=vec2(v.x,1.-v.y);float asp=uRes.x/uRes.y;vec3 col;',
    ' if(uMix<=0.)col=texture(uA,cov(sc,uCA)).rgb;else if(uMix>=1.)col=texture(uB,cov(sc,uCB)).rgb;else{',
    '  vec2 g=vec2(uN,floor(uN/asp+.5)),id=floor(sc*g),c=fract(sc*g)-.5,ce=(id+.5)/g;float r=h1(id+3.),r2=h1(id*1.7+9.);',
    '  float o=ce.x*.60+(1.-ce.y)*.40+(r-.5)*.24+.12,pr=uMix*1.55-o;',
    '  float l=clamp(pr/.30,0.,1.),bw=clamp((pr+.20)/.70,0.,1.);l=l*l*(3.-2.*l);float bell=sin(bw*3.14159);bell=smoothstep(0.,.55,bell);',
    '  float a=l*3.14159,s=abs(cos(a));vec2 cc=vec2(c.x/max(s,.03),c.y);float gr=.05*bell;',
    '  vec2 ph=(id+.5+clamp(cc,-.5,.5))/g;bool B=l>.5;vec4 C=B?uCB:uCA;vec3 t=B?texture(uB,cov(ph,C)).rgb:texture(uA,cov(ph,C)).rgb;',
    '  vec3 m=B?textureLod(uB,cov(ce,C),4.5).rgb:textureLod(uA,cov(ce,C),4.5).rgb;t=mix(t,m,bell*.72);',
    '  t*=1.+(r2-.5)*.30*bell;',                                              // смальта не бывает ровной
    '  float tilt=sin(a);t*=1.-.42*tilt*(B?.6:1.);t+=vec3(1.,.95,.82)*pow(max(0.,sin(a+(r-.5)*.9)),18.)*.55;',
    '  vec2 e=smoothstep(vec2(.5-gr),vec2(.5-gr-.05),abs(cc));float tl=e.x*e.y;',
    '  float bv=(smoothstep(.30,.46,-cc.y)+smoothstep(.30,.46,-cc.x)-smoothstep(.30,.46,cc.y)-smoothstep(.30,.46,cc.x))*.10*bell;t+=bv*t;',
    '  vec3 grout=mix(vec3(.20,.19,.16),vec3(.05,.07,.065),smoothstep(.9,.2,s));',
    '  col=mix(t,mix(grout,t,tl),step(.001,bell)*max(bell,1.-s));}',
    ' if(uFog>.003){vec2 p=vec2(sc.x*asp,sc.y)*2.1;p.y+=uT*.045;p+=.7*vec2(fbm(p+uT*.03),fbm(p+5.2-uT*.02));float f=fbm(p*1.15);col=mix(col,vec3(.62,.73,.72),smoothstep(.24,.86,f)*uFog*(.42+.58*sc.y));}',
    ' float sh=uSc>.5?smoothstep(.92,.10,length((sc-vec2(-.02,1.04))*vec2(1.,1.05))):smoothstep(.40,.86,sc.y);',
    ' col=mix(col,vec3(.012,.050,.044),sh*.93);col=mix(col,vec3(.012,.05,.044),smoothstep(.10,0.,sc.y)*.12);',
    ' col+=(h1(gl_FragCoord.xy+fract(uT)*37.)-.5)/255.*2.;O=vec4(col,1.);}'
  ].join('\n');

  var gl, pr, S = [], live = false, seen = false, w, h, t0 = performance.now(), busy = false;
  function sync() {
    var x = api.p * (api.n - 1 + .55), i = Math.min(api.n - 1, Math.floor(x)), f = x - i, m = i < api.n - 1 ? Math.min(1, Math.max(0, (f - .42) / .58)) : 0;
    api.i = i; api.m = m; var k = m > .5 ? i + 1 : i;
    if (k !== cur) { cur = k; arts.forEach(function (a, j) { a.classList.toggle('on', j === k); }); btns.forEach(function (b, j) { b.classList.toggle('on', j === k); if (j === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); if (!shown) still(k); }
  }
  // пока холст не готов: сначала размытая заглушка, фото проявляется, когда раскодировано
  function still(k) {
    var a = pics[k]; box.style.background = a.style.background; pics.forEach(function (b, j) { if (j !== k) b.classList.remove('on'); }); a.loading = 'eager';
    var on = function () { if (cur === k) a.classList.add('on'); }; a.decode ? a.decode().then(on, on) : on();
  }
  function start() {
    if (gl || busy) return; busy = true;
    try { gl = W.context(cv); if (!gl) throw 0; pr = W.program(gl, FS); W.quad(gl); } catch (e) { if (e && e.message) console.warn(e.message); gl = null; return; }
    var turn = pr.ready;
    pics.forEach(function (im, i) {
      var o = S[i] = { t: W.texture(gl, null), a: 1.6, ok: false };
      im.loading = 'eager';
      var got = W.image(im.currentSrc || im.src);
      // по одному снимку за раз, чтобы видеокарта успевала рисовать страницу
      turn = turn.then(function () { return got; }).then(function (g) { o.t = W.texture(gl, g, { mip: 1 }); o.a = g.naturalWidth / g.naturalHeight; o.ok = true; if (i === pics.length - 1) go(); return new Promise(function (r) { setTimeout(r, 60); }); });
      var src = im.getAttribute('data-video'); if (src) { if (innerWidth / innerHeight <= 1) src = src.replace('-l.', '-p.'); o.src = src; }
    });
    turn.catch(function (e) { console.warn(e && e.message); });
  }
  function video(o) {
    var v = o.v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = o.src;
    v.addEventListener('playing', function () { o.vt = o.vt || W.texture(gl, null); o.play = true; }); v.addEventListener('error', function () { o.src = null; });
  }
  function go() { size(); live = true; draw(performance.now()); W.ready(gl, cv, function () { shown = true; }); requestAnimationFrame(loop); }
  function size() { var d = Math.min(devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  function cov(a, z) { var s = w / h, x = s > a ? 1 : s / a, y = s > a ? a / s : 1; return [x / z, y / z, .5, .5]; }
  function use(o, on) {
    if (!o.src) return o.t; if (!o.v) video(o);
    if (on && o.v.paused) { var p = o.v.play(); if (p) p.catch(function () { }); }
    if (o.play && o.v.readyState > 1) { gl.bindTexture(gl.TEXTURE_2D, o.vt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.v); return o.vt; } return o.t;
  }
  function draw(now) {
    var i = api.i || 0, j = Math.min(api.n - 1, i + 1), m = api.m || 0, x = api.p * (api.n - 1 + .55), t = (now - t0) / 1000;
    S.forEach(function (o, k) { if (o.v && !o.v.paused && k !== i && k !== j) o.v.pause(); });
    var ta = use(S[i], true), tb = m > 0 ? use(S[j], true) : S[j].t;
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr.p); W.bind(gl, pr, 'uA', 0, ta); W.bind(gl, pr, 'uB', 1, tb);
    gl.uniform4fv(pr.u('uCA'), cov(S[i].a, 1.10 - .07 * Math.min(1, x - i + (i ? .6 : .2)) * 1)); gl.uniform4fv(pr.u('uCB'), cov(S[j].a, 1.10 - .07 * Math.max(0, x - j + .6)));
    gl.uniform2f(pr.u('uRes'), w, h); gl.uniform1f(pr.u('uMix'), m); gl.uniform1f(pr.u('uN'), w < 768 ? 17 : 40); gl.uniform1f(pr.u('uT'), t); gl.uniform1f(pr.u('uSc'), w / h > 1 ? 1 : 0);
    gl.uniform1f(pr.u('uFog'), Math.max(0, 1 - Math.abs(x - 1.2) * 1.15) * .95); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) { if (!seen || document.hidden) { S.forEach(function (o) { if (o.v && !o.v.paused) o.v.pause(); }); return void setTimeout(function () { requestAnimationFrame(loop); }, 180); } draw(now); requestAnimationFrame(loop); }
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }, { rootMargin: '5%' }).observe(root);
  addEventListener('resize', function () { if (live && (cv.clientWidth !== w || cv.clientHeight !== h)) size(); });
  sync();
})();
