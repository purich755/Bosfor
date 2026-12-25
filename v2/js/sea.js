/* Первый экран второй версии: бассейн, имя солнечным светом на мозаике, погружение сквозь ватерлинию, слова в глубине. */
(function () {
  'use strict';
  var W = window.BW, root = document.querySelector('[data-sea]'); if (!root || !W) return;
  var stage = root.querySelector('.stage'), cv = root.querySelector('canvas[data-gl]'), port = matchMedia('(max-aspect-ratio: 1/1)').matches, X = port ? 'p' : 'l';
  var api = window.__sea = { p: 0, start: start, live: false, lit: 0 }, PHR = JSON.parse(root.dataset.words);
  // рамка телефона вырезана из того же снимка: сдвиг и масштаб в координатах полного кадра
  var KC = port ? [.27344, 0, .31641, 1] : [0, 0, 1, 1], TA = port ? 810 / 1440 : 16 / 9, UA = port ? 720 / 1280 : 1920 / 1280, TK = port ? [800, 1080] : [1920, 1080], STRIP = 32;

  var FS = W.lib(4) + [
    'uniform sampler2D uPool,uMask,uTxt,uUnder,uTank,uWords;uniform vec2 uRes,uF;uniform vec4 uCA,uCU,uTR,uKC;uniform vec3 uTk,uOn;uniform vec3 uW[3];uniform vec2 uWR;',
    'uniform float uT,uDim,uLit,uZ,uLine,uDepth,uArch;',
    'const float HOR=.15,XC=.38;',
    'vec2 wall(vec2 k){float s=1.+1.1*(k.x-XC)*(k.x-XC);k.y=HOR+(k.y-HOR)/s;return (k-uTR.xy)/uTR.zw;}',
    'float ink(vec2 t,float b){return t.x<0.||t.y<0.||t.x>1.||t.y>1.?0.:textureLod(uTxt,t,b).r;}',
    // высота линии записана восемью битами: сглаживаем ступени по соседям
    'float lineH(float x){float s=0.,w=0.,y=uTk.z+(1.-uTk.z)*.5;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);s+=g*texture(uTank,vec2(clamp(x+float(i)*.0052,.004,.996),y)).r;w+=g;}return (s/w-.1)/.8;}',
    'vec3 L(vec3 c){return pow(max(c,0.),vec3(2.2));}',
    // бассейн: снимок, живая вода, сумерки и свет в форме букв
    // вода: текут сами пиксели снимка. Сдвиг не больше расстояния до края (синий канал маски), поэтому поручни стоят
    'vec3 water(vec2 q,vec3 c,vec4 m){if(m.g<.004)return c;vec2 k=uKC.xy+q*uKC.zw;',
    ' if(k.y<.515&&m.b<.02){vec3 z=vec3(0.);vec2 dir=normalize(vec2(k.x-.374,(k.y-.33)*.5625))*vec2(1.,1.7778)*.036/uKC.zw;for(int i=0;i<2;i++){float f=fract(uT*3.6+float(i)*.5);z+=textureLod(uPool,q-dir*(f-.5),0.).rgb*(1.-abs(2.*f-1.));}return mix(c,z,m.g);}',
    ' float d=max(k.y-HOR,.05),nz=vn(k*vec2(5.,7.)+3.);vec2 g=vec2((k.x-XC)/d,1./d),u=(k-vec2(.43,.70))/vec2(.52,.19),V=vec2(-u.y*.52,u.x*.19)*.019+(vec2(vn(k*vec2(6.,11.)+7.),vn(k*vec2(7.,9.)+19.))-.5)*vec2(.006,.004);',
    ' vec2 w=vec2(0.);float sl=0.;for(int i=0;i<7;i++){float n=float(i),a=n*2.4+.4,F=7.+n*6.5;vec2 e=vec2(cos(a),sin(a));float s=sin(dot(g*vec2(2.4,1.7),e)*F+uT*(1.1+n*.42)*(mod(n,2.)<1.?1.:-1.)+n*1.7)*9./F;w+=e*s;sl+=s*sin(a+.6);}w*=vec2(.0022,.0024)*d*1.6;',
    ' vec3 z=vec3(0.);for(int i=0;i<2;i++){float f=fract(uT/3.+nz*.9+float(i)*.5);z+=textureLod(uPool,q+(w-V*(f-.5)*3.)*m.b/uKC.zw,0.).rgb*(1.-abs(2.*f-1.));}return mix(c,z*(1.+sl*.022*m.b),m.g);}',
    'vec3 pool(vec2 q){q=clamp(q,vec2(.001),vec2(.999));vec4 m=texture(uMask,q);vec3 c=texture(uPool,q).rgb;c=water(q,c,m);',
    ' float lum=dot(c,vec3(.3,.6,.1)),lb=dot(textureLod(uPool,q,2.4).rgb,vec3(.3,.6,.1)),sun=smoothstep(.80,.93,mix(lum,lb,.6)),mr=max(max(m.r,texture(uMask,q+vec2(.0022,0.)).r),max(texture(uMask,q-vec2(.0022,0.)).r,texture(uMask,q-vec2(0.,.003)).r));vec3 l=L(c);vec2 k=uKC.xy+q*uKC.zw;',
    ' float dm=mix(.34,.13,mr);dm=mix(dm,.52,m.g);dm=mix(dm,1.,sun);l*=mix(vec3(1.),dm*mix(vec3(.66,1.,.98),vec3(1.08,.96,.80),sun),uDim);',
    ' if(uLit>.001){float e=caus(k*vec2(2.6,1.5),uT*.22);vec2 wb=vec2(vn(k*vec2(40.,22.)+uT*.7),vn(k*vec2(36.,26.)-uT*.6))-.5;',
    '  if(m.r>.003){vec2 t=wall(k)+wb*vec2(.004,.012);float a=mix(ink(t,.6),ink(t+vec2(.002,.006),4.),.30);vec3 al=L(texture(uPool,q).rgb);l+=al*vec3(1.86,1.66,1.62)*a*uLit*m.r*(.84+.34*e);l+=al*vec3(1.,.9,.78)*ink(t,6.5)*uLit*m.r*.22;}',
    '  if(m.g>.003){float s=1.+1.1*(k.x-XC)*(k.x-XC),yw=HOR+(.505-HOR)*s,d=k.y-yw;vec2 r=vec2(k.x,yw-d*1.15-.045);vec2 n=vec2(vn(k*vec2(34.,120.)+vec2(0.,uT*1.5)),vn(k*vec2(26.,90.)-vec2(uT,0.)))-.5;r+=n*vec2(.05,.10)*(.25+d*3.);float a=ink(wall(r),3.6);l+=vec3(1.,.93,.74)*a*uLit*m.g*(1.-m.r)*.62*smoothstep(.36,.0,d)*(.4+1.3*lum);}}',
    ' return l;}',
    'vec3 deep(vec2 s,float d){vec2 u=(s-.5)*uCU.xy+uCU.zw;u+=(vec2(vn(s*7.+uT*.35),vn(s*7.+9.-uT*.3))-.5)*.006;vec3 c=L(mix(vec3(.10,.42,.42),texture(uUnder,clamp(u,vec2(.002),vec2(.998))).rgb,uOn.y));c=vec3(c.r*.86,c.g*1.03+c.b*.04,c.b*.74+c.g*.05);',
    ' c*=mix(1.25,.52,uDepth);c=mix(c,vec3(.0016,.0105,.0125),smoothstep(.45,1.05,s.y+uDepth*.35)*mix(.35,.8,uDepth));return c;}',
    'void main(){vec2 sc=vec2(v.x,1.-v.y);float asp=uRes.x/uRes.y;vec3 col;',
    ' vec2 tx=vec2((sc.x-.5)*uTk.x+.5,.52+(sc.y-uLine)*uTk.y);float hh=lineH(tx.x);hh=mix(.52+.02*sin(sc.x*9.+uT*1.6),hh,uOn.z);float d=(tx.y-hh)/uTk.y;',
    ' float win=smoothstep(.0,.06,tx.y)*smoothstep(1.,.94,tx.y)*uOn.z,T=mix(1.,min(1.,texture(uTank,vec2(tx.x,clamp(tx.y,.01,.985)*uTk.z)).r/.93),win);float below=smoothstep(-.0012,.0012,d);',
    ' vec3 A=vec3(0.),B=vec3(0.);float dk=1.-T;',
    ' if(below<1.){vec2 s=sc+vec2(0.,-dk*.05)*smoothstep(-.35,0.,d);vec2 q=(s-.5)*uCA.xy+uCA.zw;q=uF+(q-uF)/uZ;A=pool(q);A*=mix(1.,T,.75*smoothstep(-.30,-.02,d));}',
    ' if(below>0.){B=deep(sc+vec2(dk*.03,dk*.05),d);float nr=exp(-max(d,0.)*7.);B+=vec3(.10,.34,.30)*nr*.55*(1.-uDepth);B*=mix(1.,T,.55);B+=vec3(.5,.85,.76)*pow(dk,3.)*.5;}',
    ' col=mix(A,B,below);col+=vec3(.55,.9,.8)*exp(-pow((d-.007)/.0045,2.))*.55*win;col*=1.-.55*exp(-pow(d/.0028,2.))*win;',
    // слова: выходят из дымки, пузыри проходят перед ними
    ' if(below>0.){float bl=dot(col,vec3(.3,.6,.1));for(int i=0;i<3;i++){vec3 w=uW[i];if(w.x<.004)continue;vec2 q=(sc-vec2(.5,.47+(1.-w.y)*.10));q+=(vec2(vn(sc*vec2(9.,5.)+uT*.5),vn(sc*vec2(8.,6.)-uT*.45+4.))-.5)*vec2(.006,.010)*(1.+w.z*2.);q.x/=uWR.x*w.y;q.y*=uRes.y/uRes.x/(uWR.x*w.y)*uWR.y;q+=.5;if(q.x<.0||q.y<.0||q.x>1.||q.y>1.)continue;vec2 a=vec2(q.x,(float(i)+q.y)/3.);float g=textureLod(uWords,a,w.z*6.).r;float occ=1.-smoothstep(.55,.9,bl)*.18;',
    '  vec3 tc=vec3(.90,1.,.96);float ha=clamp(max(textureLod(uWords,a,4.).r,textureLod(uWords,a,5.5).r)*2.6,0.,1.)*w.x*below;col=mix(col,min(col,vec3(.05,.30,.29))*.72,ha*.88);col=mix(col,tc,clamp(g*w.x*occ,0.,1.)*below);}}',
    ' if(uArch>0.){float r=length((sc-vec2(.5,.62))*vec2(asp,1.));col=mix(col,vec3(1.,.80,.50),exp(-r*4.2)*uArch*.38);col+=vec3(.30,.42,.32)*exp(-r*1.9)*uArch*.12;}',
    ' col=pow(max(col,0.),vec3(1./2.2));col+=(h1(gl_FragCoord.xy+fract(uT)*41.)-.5)/255.*2.4;O=vec4(col,1.);}'
  ].join('\n');

  var gl, pr, T = {}, V = {}, seen = true, w = 1, h = 1, last = 0, t0 = performance.now(), busy = false, glOk = false, dim = 0, q = 1, slow = 0, TR = [0, 0, 1, 1], CA, CU, Z = { k: 0 };
  var cl = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); }, ss = function (a, b, x) { x = cl(a, b, x); return x * x * (3 - 2 * x); };

  /* видео для текстур лежит в документе: иначе айфон его не проигрывает */
  var AV1 = document.createElement('video').canPlayType('video/mp4; codecs="av01.0.09M.08"') === 'probably'; // вдвое легче при той же чёткости
  function vid(name, loop) {
    var e = document.createElement('video'), o = { e: e, fresh: false, ok: false }; e.muted = true; e.defaultMuted = true; e.playsInline = true; e.setAttribute('playsinline', ''); e.setAttribute('muted', ''); e.setAttribute('aria-hidden', 'true'); e.preload = 'auto'; e.loop = !!loop;
    e.style.cssText = 'position:absolute;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1'; e.src = 'assets/video/' + name + (AV1 ? '-av1' : '') + '.mp4'; stage.appendChild(e);
    if (e.requestVideoFrameCallback) { var f = function () { o.fresh = true; e.requestVideoFrameCallback(f); }; e.requestVideoFrameCallback(f); } else e.addEventListener('timeupdate', function () { o.poll = true; });
    e.addEventListener('error', function () { o.dead = true; }); return o;
  }
  window.__vid = vid;
  function play(o) { if (o && o.e.paused && !o.dead) { var p = o.e.play(); if (p) p.catch(function () { }); } }
  function push(o, key) { if (!o || o.e.readyState < 2) return; if (o.ok && !o.fresh && !(o.poll && !o.e.paused)) return; gl.bindTexture(gl.TEXTURE_2D, T[key]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.e); o.ok = true; o.fresh = false; }

  /* ---------- надписи ---------- */
  function title() { var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2048; c.height = 640; x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 640); x.fillStyle = '#fff'; x.font = '500 480px Geologica'; try { x.letterSpacing = '-8px'; } catch (e) { } x.textAlign = 'center'; x.fillText('Босфор', 1024, 430); T.wd = x.measureText('Босфор').width / 2048; return W.texture(gl, c, { mip: true }); }
  function words() {
    var c = document.createElement('canvas'), x = c.getContext('2d'), cw = port ? 1024 : 2048; c.width = cw; c.height = 1536; x.fillStyle = '#000'; x.fillRect(0, 0, cw, 1536); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    var rows = PHR.map(function (s) { if (!port) return [s]; var a = s.split(' '), b = null, m = 1e9; for (var i = 1; i < a.length; i++) { var l = a.slice(0, i).join(' '), r = a.slice(i).join(' '), d = Math.max(l.length, r.length) + (a[i - 1].length < 3 ? 20 : 0); if (d < m) { m = d; b = [l, r]; } } return b || [s]; }), fs = 300;
    x.font = '300 100px Geologica'; try { x.letterSpacing = '-4px'; } catch (e) { } rows.forEach(function (r) { r.forEach(function (s) { fs = Math.min(fs, cw * .93 / x.measureText(s).width * 100); }); }); fs = Math.min(fs, port ? 205 : 300);
    x.font = '300 ' + fs + 'px Geologica'; try { x.letterSpacing = -fs * .045 + 'px'; } catch (e) { } rows.forEach(function (r, i) { r.forEach(function (s, j) { x.fillText(s, cw / 2, i * 512 + 256 + fs * .32 + (j - (r.length - 1) / 2) * fs * 1.02); }); });
    return W.texture(gl, c, { mip: true });
  }

  /* ---------- запуск ---------- */
  function start() {
    if (busy) return; busy = true;
    try { gl = W.context(cv); if (!gl) throw 0; pr = W.program(gl, FS); W.quad(gl); } catch (e) { if (e && e.message) console.warn(e.message); gl = null; }
    if (!gl) return;
    Promise.all([W.image('assets/img/pool-' + X + '.webp'), W.image('assets/img/mask-' + X + '.webp'), pr.ready, document.fonts.load('500 100px Geologica', 'Босфор'), document.fonts.load('300 100px Geologica', 'Вы')]).then(function (a) {
      T.pool = W.texture(gl, a[0], { mip: true }); T.mask = W.texture(gl, a[1]); T.txt = title(); T.words = words(); T.under = W.texture(gl); T.tank = W.texture(gl, null, { px: [140, 140, 140, 255] });
      size(); glOk = true; draw(performance.now(), .016); requestAnimationFrame(loop); land();
    }).catch(function (e) { console.warn(e && e.message); });
  }
  function deepen() { // съёмки под водой и ватерлинии нужны только со второй сцены
    if (V.under) return;
    V.under = vid('under-' + X); V.under.e.addEventListener('ended', function () { V.under.e.currentTime = 4.02; play(V.under); });
    V.under.e.addEventListener('canplay', function () { if (V.tank) return; V.tank = vid('tank-' + X); V.tank.e.addEventListener('ended', function () { V.tank.e.currentTime = 13.28; play(V.tank); }); }, { once: true });
  }
  function land() { if (!glOk || api.live) return; W.ready(gl, cv, function () { api.live = true; root.classList.add('lit'); setTimeout(deepen, 1200); }); }

  function size() {
    w = stage.clientWidth; h = stage.clientHeight; var d = Math.min(devicePixelRatio || 1, 1.5), m = Math.sqrt(2.7e6 / (w * h * d * d)); d *= Math.min(1, m) * q; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    var sa = w / h, cov = function (ta, py) { return sa > ta ? [1, ta / sa, .5, .5 + (py - .5) * (1 - ta / sa)] : [sa / ta, 1, .5, .5]; }; CA = cov(TA, .4); CU = cov(UA, .5);
    var gut = parseFloat(getComputedStyle(root.querySelector('.hero-t')).paddingLeft) + root.querySelector('.hero-t').getBoundingClientRect().left, x0 = KC[0] + ((gut / w - .5) * CA[0] + CA[2]) * KC[2], x1 = port ? KC[0] + ((1 - gut / w - .5) * CA[0] + CA[2]) * KC[2] : .628, base = port ? .315 : .345;
    var W0 = Math.min(x1 - x0, port ? 1 : .56), RW = W0 / T.wd, RH = RW * 640 / 2048 * 2560 / 1440; TR = [x0 - RW * (1 - T.wd) / 2, base - RH * 430 / 640, RW, RH];
  }
  function draw(now, dt) {
    var p = api.p, A = port ? .055 : 0, t = (now - t0) / 1000;
    var z = 1 + Math.pow(cl(0, .42, p), 1.5) * .62, line = 1.22 - 1.62 * (function (x) { return x * x * (3 - 2 * x) * .6 + x * .4; })(cl(.12, .40, p)), depth = ss(.36, .95, p);
    if (p > .08) { push(V.under, 'under'); push(V.tank, 'tank'); }
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr.p);
    W.bind(gl, pr, 'uPool', 0, T.pool); W.bind(gl, pr, 'uMask', 2, T.mask); W.bind(gl, pr, 'uTxt', 3, T.txt); W.bind(gl, pr, 'uUnder', 4, T.under); W.bind(gl, pr, 'uTank', 5, T.tank); W.bind(gl, pr, 'uWords', 6, T.words);
    var pan = CU[1] < 1 ? (1 - CU[1]) : 0, cy = CU[1] < 1 ? CU[1] / 2 + pan * (.24 + .62 * ss(.2, 1, p)) : .5;
    gl.uniform2f(pr.u('uRes'), w, h); gl.uniform2f(pr.u('uF'), port ? .5 : .43, .66); gl.uniform4fv(pr.u('uCA'), CA); gl.uniform4f(pr.u('uCU'), CU[0], CU[1], CU[2], cy); gl.uniform4fv(pr.u('uTR'), TR); gl.uniform4fv(pr.u('uKC'), KC);
    gl.uniform3f(pr.u('uTk'), 1, TK[0] / TK[1] * h / w, TK[1] / (TK[1] + STRIP)); gl.uniform3f(pr.u('uOn'), 0, V.under && V.under.ok ? 1 : 0, V.tank && V.tank.ok ? 1 : 0);
    gl.uniform1f(pr.u('uT'), t); gl.uniform1f(pr.u('uDim'), dim); gl.uniform1f(pr.u('uLit'), api.lit); gl.uniform1f(pr.u('uZ'), z); gl.uniform1f(pr.u('uLine'), line); gl.uniform1f(pr.u('uDepth'), depth); gl.uniform1f(pr.u('uArch'), ss(.84, .97, p));
    var O = [[.415, .585], [.565, .735], [.70, .885]], u = []; O.forEach(function (o) { var k = cl(o[0], o[1], p), a = ss(0, .30, k) * (1 - ss(.76, 1, k)); u.push(a, .80 + k * .36, (1 - ss(0, .34, k)) * .75 + ss(.74, 1, k) * .5); });
    gl.uniform3fv(pr.u('uW[0]'), new Float32Array(u)); gl.uniform2f(pr.u('uWR'), port ? .9 : .82, port ? 2 : 4); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) {
    if (!seen || document.hidden || api.p >= 1) { last = now; Object.keys(V).forEach(function (k) { if (V[k] && !V[k].e.paused) V[k].e.pause(); }); return void setTimeout(function () { requestAnimationFrame(loop); }, 160); }
    var dt = Math.min(.05, (now - last) / 1000) || .016; last = now; if (api.p > .012) deepen();
    if (api.p > .1) { if (V.under && !Z.k) { Z.k = 1; try { V.under.e.currentTime = 0; } catch (e) { } } play(V.under); play(V.tank); } else { Z.k = 0; if (V.under && !V.under.e.paused) V.under.e.pause(); if (V.tank && !V.tank.e.paused) V.tank.e.pause(); }
    if (api.live) { dim += (1 - dim) * (1 - Math.exp(-dt * 1.7)); api.lit += ((dim > .55 ? 1 : 0) - api.lit) * (1 - Math.exp(-dt * 1.5)); }
    if (dt > .03) { if (++slow > 50 && q > .55) { q *= .82; slow = 0; size(); } } else slow = Math.max(0, slow - .5);
    draw(now, dt); requestAnimationFrame(loop);
  }
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(root);
  var pw = innerWidth; addEventListener('resize', function () { if (glOk && (innerWidth !== pw || Math.abs(stage.clientHeight - h) > 2)) { pw = innerWidth; size(); } });
  api.dbg = function () { return { p: api.p, dim: dim, lit: api.lit, q: q, live: api.live, w: cv.width, h: cv.height, under: V.under && V.under.ok, tank: V.tank && V.tank.ok, TR: TR }; };
  api.jump = function () { dim = 1; api.lit = 1; land(); };
})();
