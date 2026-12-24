/* Финал: ночной фасад, вода у стен отражает окна, идёт снег с глубиной и ветром. */
(function () {
  'use strict';
  var W = window.BW, root = document.querySelector('[data-castle]'); if (!root || !W) return;
  var cv = root.querySelector('canvas'), img = root.querySelector('img'), api = window.__castle = { start: start };
  var FS = W.lib(6) + [
    'uniform sampler2D uTex;uniform vec2 uRes,uK,uO;uniform float uT,uL,uSn,uW;',
    'vec3 ph(vec2 p){return texture(uTex,clamp(p,vec2(.002),vec2(.998))).rgb;}',
    'float snow(vec2 u,float s,float sp,float r,float b,float k){u*=s;u.y-=uT*sp;u.x+=uT*sp*(.22+uW)+sin(uT*.35+floor(u.y)*.7+k)*.18;vec2 i=floor(u),f=fract(u)-.5;float a=h1(i+k),c=h1(i*1.3+k+4.);if(c>.62)return 0.;vec2 o=vec2(a-.5,h1(i+k*2.+7.)-.5)*.62;o.x+=sin(uT*(.6+a)+a*6.3)*.10;float q=length(f-o);float rr=r*(.55+a*.8);return smoothstep(rr+b,max(rr-b,0.),q);}',
    'void main(){vec2 sc=vec2(v.x,1.-v.y);vec2 p=uO+sc*uK;float asp=uRes.x/uRes.y;vec3 c;',
    ' if(p.y<uL){c=ph(p);}else{float dy=p.y-uL+.015;float z=.055/dy;vec2 w=vec2((p.x-.5)*z*46.,z*30.);vec2 N=wn(w,uT*.9);',
    '  vec2 q=vec2(p.x+N.x*.020*min(1.,dy*9.),uL-(p.y-uL)*.92+N.y*.055*min(1.,dy*7.));vec3 r=ph(q);r=.6*r+.2*ph(q+vec2(0.,.012))+.2*ph(q-vec2(0.,.012));',
    '  float F=mix(.78,.30,smoothstep(0.,.30,dy));c=r*F*vec3(.62,.92,.92)+vec3(.006,.035,.034);c+=vec3(.25,.42,.42)*smoothstep(.42,.95,N.y)*.16*F;c*=mix(.35,1.,smoothstep(0.,.022,p.y-uL));}',
    ' c=mix(c,c*vec3(.80,1.02,1.0),.7);c*=.92;',
    ' c=mix(c,vec3(.016,.063,.055),smoothstep(.74,1.,sc.y));c=mix(c,vec3(.012,.045,.045),smoothstep(.30,0.,sc.y)*.62);',
    ' vec2 u=vec2(sc.x*asp,sc.y);float s=0.;s+=snow(u,34.,3.6,.085,.05,1.)*.40;s+=snow(u+3.1,24.,3.4,.085,.05,2.)*.52;s+=snow(u+7.7,15.,2.9,.062,.05,3.)*.66;s+=snow(u+1.3,8.5,2.3,.050,.05,4.)*.70;s+=snow(u+5.9,4.2,1.65,.075,.11,5.)*.24;s+=snow(u+9.4,2.3,1.25,.11,.17,6.)*.13;',
    ' c+=vec3(.80,.90,.95)*s*uSn*mix(1.,.35,smoothstep(.62,1.,sc.y));c+=(h1(gl_FragCoord.xy+fract(uT)*31.)-.5)/255.*2.4;O=vec4(c,1.);}'
  ].join('\n');
  var gl, pr, T, live = false, seen = false, w, h, t0 = performance.now(), k, o, busy = false;
  function start() { if (busy) return; busy = true; try { gl = W.context(cv); if (!gl) throw 0; pr = W.program(gl, FS); W.quad(gl); } catch (e) { if (e && e.message) console.warn(e.message); return; } img.loading = 'eager'; Promise.all([W.image(img.currentSrc || img.src), pr.ready]).then(function (i) { T = W.texture(gl, i[0]); size(); live = true; draw(performance.now()); W.ready(gl, cv); requestAnimationFrame(loop); }).catch(function () { }); }
  function size() { var d = Math.min(devicePixelRatio || 1, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d); var A = 1954 / 1100, a = img.getBoundingClientRect(), iw = Math.max(a.width, a.height * A), ih = iw / A, op = getComputedStyle(img).objectPosition.split(' ').map(parseFloat); k = [a.width / iw, a.height / ih]; o = [op[0] / 100 * (1 - k[0]), op[1] / 100 * (1 - k[1])]; }
  function loop(now) {
    if (!seen || document.hidden) return void setTimeout(function () { requestAnimationFrame(loop); }, 200);
    draw(now); requestAnimationFrame(loop);
  }
  function draw(now) {
    var t = (now - t0) / 1000 + 40; gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr.p); W.bind(gl, pr, 'uTex', 0, T); gl.uniform2f(pr.u('uRes'), w, h); gl.uniform2fv(pr.u('uK'), k); gl.uniform2fv(pr.u('uO'), o); gl.uniform1f(pr.u('uT'), t); gl.uniform1f(pr.u('uL'), .742); gl.uniform1f(pr.u('uSn'), 1); gl.uniform1f(pr.u('uW'), Math.sin(t * .11) * .12); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }, { rootMargin: '5%' }).observe(root);
  addEventListener('resize', function () { if (live) size(); });
})();
