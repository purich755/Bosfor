/* Подвал: выныриваем. Настоящая съёмка ватерлинии, её высота записана в самом видео, поэтому шейдер знает, где вода.
   Буквы стоят по пояс в воде, нижняя часть преломляется. Курсор и прокрутка поднимают волну. */
(function () {
  'use strict';
  var W = window.BW, root = document.querySelector('[data-fin]'); if (!root || !W) return;
  var tank = root.querySelector('.tank'), cv = tank.querySelector('canvas'), big = root.querySelector('.giant'), port = matchMedia('(max-aspect-ratio: 1/1)').matches, TK = port ? [800, 1080] : [1920, 1080], STRIP = 32, N = 96;
  var api = window.__tank = { start: start, live: false, s: -1 };
  // средняя высота воды в съёмке каждые четверть секунды: вычитаем, чтобы линия стояла там, где нужно
  var MID = { l: [0.802,0.765,0.697,0.624,0.55,0.463,0.412,0.393,0.328,0.317,0.335,0.356,0.367,0.368,0.361,0.361,0.38,0.415,0.468,0.524,0.574,0.619,0.649,0.662,0.659,0.634,0.599,0.566,0.539,0.513,0.494,0.492,0.511,0.544,0.577,0.594,0.578,0.516,0.424,0.333,0.279,0.256,0.259,0.284,0.325,0.371,0.423,0.486,0.559,0.648,0.717,0.742,0.743,0.743,0.743,0.744,0.735,0.71,0.654,0.567,0.47,0.387,0.315,0.263,0.261,0.324,0.458,0.565,0.594,0.576,0.547,0.523,0.509,0.504,0.504,0.509,0.523,0.548,0.577,0.594,0.565,0.458,0.325,0.261,0.264,0.315,0.386,0.468,0.566,0.653,0.709,0.735,0.744,0.743,0.743], p: [0.82,0.784,0.705,0.609,0.527,0.444,0.379,0.374,0.326,0.323,0.357,0.387,0.402,0.39,0.347,0.327,0.356,0.421,0.485,0.537,0.574,0.613,0.646,0.664,0.668,0.652,0.621,0.577,0.526,0.484,0.466,0.471,0.501,0.549,0.589,0.605,0.591,0.536,0.45,0.346,0.246,0.195,0.21,0.279,0.349,0.403,0.449,0.507,0.57,0.643,0.702,0.725,0.727,0.727,0.727,0.727,0.72,0.695,0.65,0.58,0.491,0.416,0.335,0.223,0.206,0.332,0.484,0.579,0.605,0.588,0.553,0.519,0.498,0.49,0.49,0.499,0.519,0.553,0.588,0.605,0.58,0.484,0.332,0.206,0.225,0.335,0.415,0.491,0.579,0.649,0.694,0.717,0.727,0.727,0.727] }[port ? 'p' : 'l'];
  function mid() { var t = vd.e.currentTime * 4, i = Math.min(MID.length - 2, Math.max(0, Math.floor(t))), f = Math.min(1, t - i); return MID[i] * (1 - f) + MID[i + 1] * f; }
  var FS = W.lib(4) + [
    'uniform sampler2D uTank,uTxt,uWave;uniform vec2 uRes;uniform vec3 uTk;uniform vec4 uTR;uniform float uT,uLine,uB,uOn,uTop;',
    'float ink(vec2 s,float b){vec2 t=(s-uTR.xy)/uTR.zw;return t.x<0.||t.y<0.||t.x>1.||t.y>1.?0.:textureLod(uTxt,t,b).r;}',
    'float lineH(float x){float s=0.,w=0.,y=uTk.z+(1.-uTk.z)*.5;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);s+=g*texture(uTank,vec2(clamp(x+float(i)*.0052,.004,.996),y)).r;w+=g;}return (s/w-.1)/.8;}',
    'void main(){vec2 sc=vec2(v.x,1.-v.y);float asp=uRes.x/uRes.y,wv=texture(uWave,vec2(sc.x,.5)).r;',
    ' vec2 tx=vec2((sc.x-.5)*uTk.x+.5,.52+(sc.y-uLine-wv)*uTk.y);float hh=lineH(tx.x);hh=mix(.52+.02*sin(sc.x*9.+uT*1.6),hh,uOn);float d=(tx.y-hh)/uTk.y,y0=sc.y-d;',
    ' float win=smoothstep(.0,.10,tx.y)*smoothstep(1.,.90,tx.y)*uOn,T=mix(1.,min(1.,texture(uTank,vec2(tx.x,clamp(tx.y,.01,.985)*uTk.z)).r/.93),win),dk=1.-T;float below=smoothstep(-.0011,.0011,d);',
    ' vec3 red=vec3(.765,.205,.135);',
    ' vec3 air=mix(vec3(.885,.955,.935),vec3(.795,.915,.895),smoothstep(-.7,0.,d));air=mix(air,air*vec3(.80,.90,.90),dk*.8);float a=ink(sc,0.);vec3 A=mix(air,red,a);',
    ' float dp=max(d,0.);vec3 wa=mix(vec3(.60,.855,.825),vec3(.27,.655,.64),smoothstep(0.,.62,dp));wa+=vec3(.12,.13,.11)*caus(vec2(sc.x*asp,sc.y)*1.15,uT*.3)*exp(-dp*3.5)*.55;',
    ' vec2 r=vec2(.5+(sc.x-.5)/1.045,y0+d*.84);r+=(vec2(vn(sc*vec2(asp*13.,26.)+vec2(uT*.6,-uT*.8)),vn(sc*vec2(asp*11.,20.)-uT*.7))-.5)*vec2(.007,.011)*smoothstep(0.,.05,dp);r+=vec2(dk*.02,0.);',
    ' float b=ink(r,.8+dp*9.);vec3 rb=mix(red*vec3(.80,.86,1.05),wa*vec3(.62,.60,.72),smoothstep(0.,.30,dp)*.62);rb*=1.+.45*caus(vec2(sc.x*asp,sc.y)*1.6,uT*.4);vec3 B=mix(wa,rb,b*.93);B*=mix(1.,T,.62);B+=vec3(.35,.42,.40)*pow(dk,3.)*.35;',
    ' vec3 col=mix(A,B,below);col+=vec3(.30,.34,.32)*exp(-pow((d-.0065)/.004,2.))*win;col=mix(col,col*vec3(.40,.60,.62),exp(-pow(d/.0026,2.))*win*.9);',
    ' float li=smoothstep(0.,1.,uB*2.4-max(d,0.)*1.25*(1.-uB*.6))*(uTop>0.?smoothstep(0.,1.,sc.y/uTop):1.);vec3 dark=vec3(.0235,.1059,.1137);col=mix(dark+vec3(.02,.12,.115)*li*(1.-li)*2.,col,li);',
    ' col+=(h1(gl_FragCoord.xy+fract(uT)*31.)-.5)/255.*1.6;O=vec4(col,1.);}'
  ].join('\n');
  var gl, pr, T = {}, vd, seen = false, w = 1, h = 1, last = 0, t0 = performance.now(), busy = false, line = -.4, ps = 0, TR = [0, 0, 1, 1], q = 1, slow = 0;
  var u = new Float32Array(N), ve = new Float32Array(N), ptr = null;
  var cl = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); };
  function start() {
    if (busy) return; busy = true;
    try { gl = W.context(cv); if (!gl) throw 0; pr = W.program(gl, FS); W.quad(gl); } catch (e) { gl = null; root.classList.add('still'); window.ScrollTrigger && ScrollTrigger.refresh(); return; }
    Promise.all([pr.ready, document.fonts.load('500 100px Geologica', 'Босфор')]).then(function () {
      T.txt = title(); T.tank = W.texture(gl, null, { px: [140, 140, 140, 255] }); T.wave = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.wave); ['MIN', 'MAG'].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k + '_FILTER'], gl.LINEAR); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      vd = window.__vid('tank-' + (port ? 'p' : 'l')); tank.appendChild(vd.e); vd.e.addEventListener('ended', function () { vd.e.currentTime = 13.28; play(); });
      size(); draw(performance.now(), .016); api.live = true; root.classList.add('live'); W.ready(gl, cv); requestAnimationFrame(loop);
    }).catch(function (e) { console.warn(e && e.message); root.classList.add('still'); });
  }
  function play() { if (vd && vd.e.paused && !vd.dead) { var p = vd.e.play(); if (p) p.catch(function () { }); } }
  function title() { var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 2048; c.height = 760; x.fillStyle = '#000'; x.fillRect(0, 0, 2048, 760); x.fillStyle = '#fff'; x.font = '500 520px Geologica'; try { x.letterSpacing = '-16px'; } catch (e) { } var m = x.measureText('Босфор').width; T.wd = m / 2048; x.textAlign = 'center'; x.fillText('Босфор', 1032, 520); return W.texture(gl, c, { mip: true }); }
  function size() { w = tank.clientWidth; h = tank.clientHeight; var d = Math.min(devicePixelRatio || 1, 1.5), m = Math.sqrt(2.7e6 / (w * h * d * d)); d *= Math.min(1, m) * q; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  function place() { // место имени берём у настоящего блока, строка воды проходит по середине букв
    var b = big.getBoundingClientRect(), t = tank.getBoundingClientRect(), gut = parseFloat(getComputedStyle(root.querySelector('.fin-c .wrap')).paddingLeft), W0 = Math.min(1, (w - gut * 2) / w), rw = W0 / T.wd, rh = rw * 760 / 2048 * w / h, cy = (b.top - t.top + b.height * .5) / h;
    TR = [.5 - rw / 2, cy - rh * (520 - 182) / 760, rw, rh]; return cy;
  }
  function wave(dt) {
    var n = Math.max(1, Math.min(4, Math.round(dt * 120)));
    if (ptr && ptr.f) { var c = ptr.x * (N - 1); for (var i = 0; i < N; i++) { var g = Math.exp(-Math.pow((i - c) / 4.5, 2)); ve[i] += ptr.f * g; } ptr.f = 0; }
    for (var s = 0; s < n; s++) { for (i = 0; i < N; i++) { var a = u[Math.max(0, i - 1)], b = u[Math.min(N - 1, i + 1)]; ve[i] += (a + b - 2 * u[i]) * .16 - u[i] * .0016; ve[i] *= .988; } for (i = 0; i < N; i++) u[i] = Math.max(-.12, Math.min(.12, u[i] + ve[i])); }
  }
  function draw(now, dt) {
    var r = root.getBoundingClientRect(), s = -r.top / h, end = (r.height - h) / h, cy = place(), k = cl(-.38, .42, s), e = k * k * (3 - 2 * k), to = -.42 + e * 1.04; to = to + (Math.min(cy - .004, .92) - to) * cl(end - .4, end - .02, s) * (s > .35 ? 1 : 0);
    var sp = s - ps; ps = s; if (Math.abs(sp) < .3) for (var i = 0; i < N; i++) ve[i] += sp * .014 * Math.sin(i / N * 9 + now * .002); line += (to - line) * (1 - Math.exp(-dt * 7)); api.s = s; api.line = line;
    if (vd.e.readyState >= 2 && (vd.fresh || !vd.ok || (vd.poll && !vd.e.paused))) { gl.bindTexture(gl.TEXTURE_2D, T.tank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vd.e); vd.ok = true; vd.fresh = false; }
    gl.bindTexture(gl.TEXTURE_2D, T.wave); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, N, 1, 0, gl.RED, gl.FLOAT, u);
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr.p); W.bind(gl, pr, 'uTank', 0, T.tank); W.bind(gl, pr, 'uTxt', 1, T.txt); W.bind(gl, pr, 'uWave', 2, T.wave);
    gl.uniform2f(pr.u('uRes'), w, h); gl.uniform3f(pr.u('uTk'), 1, TK[0] / TK[1] * h / w, TK[1] / (TK[1] + STRIP)); gl.uniform4fv(pr.u('uTR'), TR); gl.uniform1f(pr.u('uT'), (now - t0) / 1000); var off = vd.ok ? (.52 - mid()) / (TK[0] / TK[1] * h / w) : 0; gl.uniform1f(pr.u('uLine'), line + off); gl.uniform1f(pr.u('uB'), cl(-1.05, .22, s)); gl.uniform1f(pr.u('uTop'), Math.max(0, -s * 2.2)); gl.uniform1f(pr.u('uOn'), vd.ok ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) {
    if (!seen || document.hidden) { last = now; if (vd && !vd.e.paused) vd.e.pause(); return void setTimeout(function () { requestAnimationFrame(loop); }, 160); }
    var dt = Math.min(.05, (now - last) / 1000) || .016; last = now; play(); wave(dt); if (dt > .03) { if (++slow > 50 && q > .55) { q *= .82; slow = 0; size(); } } else slow = Math.max(0, slow - .5); draw(now, dt); requestAnimationFrame(loop);
  }
  root.addEventListener('pointermove', function (e) { if (!api.live) return; var x = e.clientX / w, y = (e.clientY - tank.getBoundingClientRect().top) / h; if (ptr) { var v = Math.hypot(x - ptr.x, y - ptr.y), nr = Math.exp(-Math.pow((y - line) / .16, 2)); ptr.f = (ptr.f || 0) + ((y - ptr.y) * .9 + Math.sign(y - line || 1) * v * .28) * nr * .35; ptr.x = x; ptr.y = y; } else ptr = { x: x, y: y, f: 0 }; }, { passive: true });
  root.addEventListener('pointerdown', function (e) { if (!api.live) return; var y = (e.clientY - tank.getBoundingClientRect().top) / h; if (Math.abs(y - line) < .3) ptr = { x: e.clientX / w, y: y, f: .022 }; }, { passive: true });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(root);
  var pw = innerWidth; addEventListener('resize', function () { if (api.live && (innerWidth !== pw || Math.abs(tank.clientHeight - h) > 2)) { pw = innerWidth; size(); } });
})();
