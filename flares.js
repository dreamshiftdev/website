// Beta on the download page: solar flares on the horizon, drawn by one small WebGL shader.
// The canvas covers only the bottom band of the hero (the horizon and the sky above it), draws at a reduced
// resolution (the light is soft), and runs only while beta is picked, the hero is on screen and the tab is visible.
// It measures its own frames and draws smaller if a computer struggles. Reduced motion: one still frame.
// Without WebGL the CSS horizon in Flare Rose stays (download.css).
(function () {
  var hero = document.querySelector('.dl-hero');
  if (!hero || !window.WebGLRenderingContext) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uScale,uHeroH,uBand,uT,uK;uniform vec2 uC,uR;',
    'float h1(float n){return fract(sin(n)*43758.5453);}',
    'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}',
    // emission ramp: deep magenta, flare rose, pale pink, white
    'vec3 ramp(float x){',
    ' vec3 c=mix(vec3(.30,.03,.13),vec3(.75,.09,.36),smoothstep(0.,.35,x));',
    ' c=mix(c,vec3(1.,.31,.55),smoothstep(.3,.75,x));',
    ' c=mix(c,vec3(1.,.80,.87),smoothstep(.75,1.4,x));',
    ' return mix(c,vec3(1.,.97,.98),smoothstep(1.4,2.4,x));}',
    'void main(){',
    ' vec2 p=vec2(gl_FragCoord.x/uScale,uHeroH-gl_FragCoord.y/uScale);',
    ' vec2 d=p-uC;vec2 q=d/uR;float k0=length(q);float k1=length(d/(uR*uR));',
    ' float h=k0*(k0-1.)/max(k1,1e-5);', // px above the limb (negative inside the planet)
    ' float s=atan(q.x,-q.y)*uR.x;',      // px along the limb, 0 at the top
    ' float t=uT;',
    ' float I=0.;',
    ' if(h>-2.){',
    // corona: two soft glows, slowly breathing along the limb
    '  float hn=max(h,0.);',
    '  float br=.7+.6*vn(vec2(s*.003,t*.06));',
    '  I+=(exp(-hn/38.)*.30+exp(-hn/150.)*.10)*br;',
    // chromosphere: a soft, licking fringe of flame right on the limb (warped noise, drifting up)
    '  vec2 wp=vec2(s*.018,hn*.05-t*.35);wp.x+=.6*vn(wp*1.7+vec2(0.,t*.2));',
    '  float fr=fbm(wp);',
    '  I+=fr*fr*exp(-hn/(7.+10.*fr))*1.5+exp(-hn/3.)*.45;',
    // prominences: six arches of plasma, each born, rising, draining and fading on its own clock
    '  for(int i=0;i<6;i++){',
    '   float fi=float(i);float P=8.+fi*1.37;float u=(t+fi*3.1)/P;float cyc=floor(u);float l=fract(u);',
    '   float sd=fi*17.13+cyc*3.71;',
    '   float s0=(h1(sd)*2.-1.)*uR.x*.55;float w=mix(34.,110.,h1(sd+1.))*(i==0?1.7:1.)*uK;',
    '   float Hm=w*mix(.75,1.55,h1(sd+2.));float er=step(.8,h1(sd+3.));float tilt=(h1(sd+4.)-.5)*.8;',
    '   float H=Hm*(.15+.85*smoothstep(0.,.5,l))+er*Hm*2.4*pow(smoothstep(.5,1.,l),2.);',
    '   float A=smoothstep(0.,.16,l)*(1.-smoothstep(.66,1.,l));',
    '   float xr=s-s0-tilt*hn;',
    '   if(abs(xr)<w*1.6+60.&&hn<H*1.3+60.&&A>.001){',
    '    float y=hn/H;',
    '    float n=vn(vec2(s*.022+sd,hn*.022-t*.22));',
    '    float x=(xr+(n-.5)*w*.45+sin(y*3.+t*.45+sd)*w*.08)/w;',
    '    float e=length(vec2(x,y));float g=length(vec2(x/w,y/H))/max(e,1e-4);',
    '    float phi=atan(y,x);',
    '    float th=mix(4.5,9.,h1(sd+5.))*(1.-.5*er*smoothstep(.5,1.,l));',
    '    float dir=h1(sd+6.)>.5?1.:-1.;',
    '    float tex=fbm(vec2(phi*6.+sd-t*.35*dir,(e-1.)*14.+phi*3.));',
    '    float d1=abs(e-1.)/max(g,1e-5);float d2=abs(e-.93-.04*sin(phi*3.+t))/max(g,1e-5);',
    '    float core=exp(-d1*d1/(th*th))+.55*exp(-d2*d2/(th*th*.5));',
    '    float halo=exp(-min(d1,d2)/28.);',
    '    float drain=1.-smoothstep(.5,1.,l)*smoothstep(.25,1.,y);',
    '    float foot=1.+1.1*(1.-clamp(y,0.,1.));',
    '    I+=A*drain*step(-.02,y)*(1.-smoothstep(1.15,1.45,y))*(core*(.25+1.7*tex*tex)*foot+halo*.5*(.4+tex))*.95;',
    // the flare itself: a flash along the limb as the arch is born, and two hot kernels where it stands
    '    float ds=(s-s0)/(w*1.4);float fl=exp(-l*9.)*smoothstep(0.,.03,l);',
    '    I+=fl*exp(-ds*ds)*exp(-hn/16.)*2.2;',
    '    float k1=length(vec2((xr-w)/7.,hn/5.)),k2=length(vec2((xr+w)/7.,hn/5.));',
    '    I+=A*(exp(-k1*k1)+exp(-k2*k2))*(.6+.8*fl*8.)*.9;',
    '   }',
    '  }',
    ' }',

    // fade the sky out before the band's top edge
    ' float top=uHeroH-uBand;I*=smoothstep(top,top+90.,p.y);',
    ' I*=step(-3.,h);',
    ' float a=1.-exp(-I*1.2);',
    ' gl_FragColor=vec4(ramp(I*.8)*a,a);',
    '}'
  ].join('\n');

  var cv, gl, prog, U = {}, on = false, vis = false, raf = 0, t0 = 0, tBase = 0, scale = 0, last = 0, frames = 0, slow = 0;
  var geo = { w: 0, h: 0, band: 0, cx: 0, cy: 0, rx: 0, ry: 0 };

  function build() {
    cv = document.createElement('canvas');
    cv.className = 'flares';
    cv.setAttribute('aria-hidden', 'true');
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return false;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) return false;
    prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uScale', 'uHeroH', 'uBand', 'uT', 'uK', 'uC', 'uR'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); cv.remove(); gl = null; });
    var cover = document.createElement('div'); cover.className = 'flares-planet'; cover.setAttribute('aria-hidden', 'true');
    hero.insertBefore(cover, hero.firstChild); hero.insertBefore(cv, cover);
    return true;
  }

  // The same ellipse as the CSS horizon (site.css: --rx of the width, --ry, --rp how far it peeks in).
  function measure() {
    var cs = getComputedStyle(hero), r = hero.getBoundingClientRect();
    var rxv = cs.getPropertyValue('--rx').trim(), ry = parseFloat(cs.getPropertyValue('--ry')) || 300, rp = parseFloat(cs.getPropertyValue('--rp')) || 52;
    var rx = /%$/.test(rxv) ? parseFloat(rxv) / 100 * r.width : parseFloat(rxv) || r.width * .92;
    geo.w = r.width; geo.h = r.height; geo.rx = rx; geo.ry = ry; geo.cx = r.width / 2; geo.cy = r.height + ry - rp;
    geo.band = Math.min(r.height, rp + 360);
    // At most ~0.9 megapixels whatever the screen: the light is soft, so a Retina screen does not need every pixel.
    if (!scale) scale = Math.min(Math.min(window.devicePixelRatio || 1, 2) * .7, Math.sqrt(900000 / Math.max(1, geo.w * geo.band)));
    size();
  }
  function size() {
    if (!gl) return;
    var W = Math.max(1, Math.round(geo.w * scale)), H = Math.max(1, Math.round(geo.band * scale));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.style.height = geo.band + 'px';
    gl.viewport(0, 0, W, H);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uScale, scale);
    // The shader works in CSS px of the hero; the canvas is the hero's bottom band, so its y runs from the hero's bottom.
    gl.uniform1f(U.uHeroH, geo.band); gl.uniform1f(U.uBand, geo.band);
    gl.uniform2f(U.uC, geo.cx, geo.cy - (geo.h - geo.band)); gl.uniform2f(U.uR, geo.rx, geo.ry);
    gl.uniform1f(U.uK, Math.max(.45, Math.min(1, geo.w / 1300))); // smaller arches on narrow screens
  }
  function draw(t) {
    gl.uniform1f(U.uT, t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    raf = 0;
    if (!running()) return;
    if (!t0) t0 = now;
    // A computer that cannot keep up gets a smaller canvas (the light is soft, it hardly shows).
    if (last) { var dt = now - last; frames++; if (dt > 24) slow++; if (frames >= 90) { if (slow > 30 && scale > .35) { scale *= .78; size(); } frames = 0; slow = 0; } }
    last = now;
    draw(tBase + (now - t0) / 1000);
    raf = requestAnimationFrame(frame);
  }
  function running() { return gl && on && vis && !document.hidden && !reduce; }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (t0) tBase += (last - t0) / 1000; t0 = 0; last = 0; }
  function sync() {
    on = document.body.classList.contains('beta');
    if (on && !gl && !cv) { if (!build()) { if (cv) cv.remove(); gl = null; return; } measure(); }
    if (!gl) return;
    hero.classList.toggle('flaring', on);
    if (reduce) { if (on) draw(6.3); return; }
    if (running()) { if (!raf) raf = requestAnimationFrame(frame); } else stop();
  }
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; sync(); }).observe(hero);
  else vis = true;
  document.addEventListener('visibilitychange', sync);
  if ('ResizeObserver' in window) new ResizeObserver(function () { if (gl) { measure(); if (reduce && on) draw(6.3); } }).observe(hero);
  sync();
})();
