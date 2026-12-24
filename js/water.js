/* Вода «Босфора»: волновое уравнение на сетке 256×256, преломление настоящих фото, каустики.
   Используется дважды: первый экран с погружением и зал с выключателем. */
(function () {
  'use strict';
  var W = window.BW = {};

  W.VS = '#version 300 es\nin vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  W.HEAD = '#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 v;out vec4 O;\n';

  // компиляция шейдера идёт в фоне: статус спрашиваем, когда драйвер закончил, страница при этом не замирает
  W.program = function (gl, fs) {
    var px = gl.getExtension('KHR_parallel_shader_compile'), p = gl.createProgram(), c = {}, S = [[gl.VERTEX_SHADER, W.VS], [gl.FRAGMENT_SHADER, W.HEAD + fs]].map(function (q) {
      var o = gl.createShader(q[0]); gl.shaderSource(o, q[1]); gl.compileShader(o); gl.attachShader(p, o); return o;
    });
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    return {
      p: p, u: function (n) { return n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n)); },
      ready: new Promise(function (ok, no) {
        (function look() {
          if (px && !gl.isContextLost() && !gl.getProgramParameter(p, px.COMPLETION_STATUS_KHR)) return void setTimeout(look, 30);
          if (gl.getProgramParameter(p, gl.LINK_STATUS)) ok(); else no(new Error(gl.getProgramInfoLog(p) || S.map(function (o) { return gl.getShaderInfoLog(o); }).join(' ') || 'шейдер не собрался'));
        })();
      })
    };
  };
  W.context = function (cv) { return cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); };
  W.quad = function (gl) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  };
  W.texture = function (gl, src, o) {
    o = o || {};
    var t = gl.createTexture(), T = gl.TEXTURE_2D;
    gl.bindTexture(T, t);
    if (src) gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    else gl.texImage2D(T, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(o.px || [4, 16, 14, 255]));
    var w = o.wrap || gl.CLAMP_TO_EDGE;
    gl.texParameteri(T, gl.TEXTURE_WRAP_S, w); gl.texParameteri(T, gl.TEXTURE_WRAP_T, w);
    gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, o.mip && src ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (o.mip && src) {
      gl.generateMipmap(T);
      var e = gl.getExtension('EXT_texture_filter_anisotropic');
      if (e) gl.texParameterf(T, e.TEXTURE_MAX_ANISOTROPY_EXT, 6);
    }
    return t;
  };
  W.image = function (u) {
    return new Promise(function (ok, no) {
      var i = new Image(); i.decoding = 'async';
      i.onload = function () { var d = function () { ok(i); }; i.decode ? i.decode().then(d, d) : d(); };
      i.onerror = function () { no(new Error('нет картинки ' + u)); };
      i.src = u;
    });
  };
  // холст показываем, только когда видеокарта закончила первый кадр: иначе на его месте чёрный прямоугольник
  W.ready = function (gl, cv, cb) {
    var s = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null, t = performance.now(); gl.flush();
    (function look() {
      if (s && gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - t < 6000) return void setTimeout(look, 40);
      requestAnimationFrame(function () { cv.classList.add('on'); cb && cb(); });
    })();
  };
  W.bind = function (gl, pr, name, unit, t) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(pr.u(name), unit); };

  /* ---------- волны: настоящая симуляция ---------- */
  W.Sim = function (gl, n) {
    this.gl = gl; this.n = n; this.drops = []; this.acc = 0; this.ok = false; this.t = []; this.f = [];
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return;
    this.pr = W.program(gl, [
      'uniform sampler2D uS;uniform vec2 uPx;uniform vec4 uD[4];uniform float uDamp;',
      'void main(){vec2 s=texture(uS,v).rg;',
      'float av=(texture(uS,v+vec2(uPx.x,0.)).r+texture(uS,v-vec2(uPx.x,0.)).r+texture(uS,v+vec2(0.,uPx.y)).r+texture(uS,v-vec2(0.,uPx.y)).r)*.25;',
      's.g+=(av-s.r)*1.6;s.g*=uDamp;s.r+=s.g;s.r*=.998;',
      'for(int i=0;i<4;i++){vec4 d=uD[i];if(d.w!=0.){float q=max(0.,1.-length(v-d.xy)/d.z);s.r+=(.5-cos(q*3.14159)*.5)*d.w;}}',
      'O=vec4(s,0.,1.);}'
    ].join('\n'));
    for (var i = 0; i < 2; i++) {
      var t = gl.createTexture(), T = gl.TEXTURE_2D;
      gl.bindTexture(T, t); gl.texImage2D(T, 0, gl.RGBA16F, n, n, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      var f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, T, t, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); return; }
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      this.t.push(t); this.f.push(f);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.ok = true;
  };
  W.Sim.prototype.drop = function (x, y, r, s) { if (this.drops.length < 24) this.drops.push([x, y, r, s]); };
  W.Sim.prototype.step = function (dt) {
    if (!this.ok) return;
    var gl = this.gl, pr = this.pr, S = 1 / 60;
    this.acc = Math.min(this.acc + dt, .05);
    if (this.acc < S) return;
    gl.useProgram(pr.p); gl.viewport(0, 0, this.n, this.n);
    gl.uniform2f(pr.u('uPx'), 1 / this.n, 1 / this.n); gl.uniform1f(pr.u('uDamp'), .985);
    while (this.acc >= S) {
      this.acc -= S;
      var d = new Float32Array(16);
      for (var i = 0; i < 4 && this.drops.length; i++) d.set(this.drops.shift(), i * 4);
      gl.uniform4fv(pr.u('uD[0]'), d);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.f[1]); W.bind(gl, pr, 'uS', 0, this.t[0]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      this.t.reverse(); this.f.reverse();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  W.Sim.prototype.tex = function () { return this.t[0] || null; };

  /* ---------- общие куски шейдера ---------- */
  var LIB = [
    'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}',
    'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}',
    // рябь: сумма острых волн с перекосом фазы
    'float wh(vec2 p,float t){float a=1.,s=0.,w=0.,f=1.,sp=1.4,it=0.;for(int i=0;i<WAVES;i++){vec2 d=vec2(sin(it),cos(it));float x=dot(d,p)*f+t*sp;float e=exp(sin(x)-1.);p-=d*e*cos(x)*a*.22;s+=e*a;w+=a;a*=.8;f*=1.19;sp*=1.07;it+=1232.399;}return s/w;}',
    'vec2 wn(vec2 p,float t){float e=.04,h=wh(p,t);return vec2(wh(p+vec2(e,0.),t)-h,wh(p+vec2(0.,e),t)-h)/e;}',
    'float caus(vec2 u,float t){vec2 p=mod(u*6.28318,6.28318)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}'
  ].join('\n');
  W.lib = function (n) { return '#define WAVES ' + n + '\n' + LIB + '\n'; };

  /* ---------- фото с бассейном ----------
     uGeo: x горизонт (доля высоты), y фокус в пикселях фото, zw ширина и высота фото
     uDom: прямоугольник воды в мировых координатах, на него натянута симуляция */
  W.POOL = [
    'uniform sampler2D uTex,uMask,uSim;uniform vec4 uGeo,uDom;uniform float uT,uSimOn,uSpx;',
    'vec2 toW(vec2 p){float dy=max(p.y-uGeo.x,.002)*uGeo.w;return vec2((p.x-.5)*uGeo.z/dy,uGeo.y/dy);}',
    'vec2 toS(vec2 w){return (w-uDom.xy)/(uDom.zw-uDom.xy);}',
    'vec2 simN(vec2 s){if(uSimOn<.5||s.x<0.||s.y<0.||s.x>1.||s.y>1.)return vec2(0.);float a=texture(uSim,s).r;return vec2(texture(uSim,s+vec2(uSpx,0.)).r-a,texture(uSim,s+vec2(0.,uSpx)).r-a);}',
    'vec2 bend(vec2 p,float amp,out vec2 N,out vec2 w){w=toW(p);vec2 r=simN(toS(w));N=wn(w*vec2(3.2,2.6),uT)*.5*amp+r*7.;float dy=(p.y-uGeo.x)*uGeo.w;return vec2(N.x*dy*.075/uGeo.z,N.y*dy*dy/uGeo.y*.16/uGeo.w);}'
  ].join('\n') + '\n';
})();
