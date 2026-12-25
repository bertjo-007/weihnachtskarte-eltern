// ───────── Bild, Nachbearbeitung, Ablauf ─────────
const $ = s => document.querySelector(s);
const FRAG = body => ({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;' + body });

function baueNachbearbeitung(R) {
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.Camera(); quad.frustumCulled = false; qs.add(quad);
  const pass = (m, rt) => { quad.material = m; R.setRenderTarget(rt); R.render(qs, qc); };
  const HF = { type: T.HalfFloatType };
  const A = new T.WebGLRenderTarget(4, 4, { ...HF, samples: 4 }); A.depthTexture = new T.DepthTexture(4, 4); A.depthTexture.type = T.UnsignedIntType;
  const O = new T.WebGLRenderTarget(4, 4), B = new T.WebGLRenderTarget(4, 4, HF);
  const TAPS = MOBIL ? 16 : 34;
  const aoM = new T.ShaderMaterial({
    uniforms: { d: { value: A.depthTexture }, ip: { value: new T.Matrix4() }, p: { value: new T.Matrix4() }, rad: { value: 1.1 } }, ...FRAG(`uniform sampler2D d; uniform mat4 ip,p; uniform float rad;
    vec3 vp(vec2 q){ vec4 a=ip*vec4(vec3(q,texture2D(d,q).x)*2.-1.,1.); return a.xyz/a.w; }
    void main(){ float z=texture2D(d,u).x; if(z>.99995){gl_FragColor=vec4(1.);return;} vec3 c=vp(u); vec3 n=normalize(cross(dFdx(c),dFdy(c)));
      float r=rad*p[1][1]/-c.z*.5; r=clamp(r,.004,.16); float asp=p[1][1]/p[0][0]; float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283; float s=0.;
      for(int i=0;i<${MOBIL ? 9 : 14};i++){ float f=(float(i)+.6)/${MOBIL ? '9.' : '14.'}; float an=a0+f*17.; vec2 q=u+vec2(cos(an)/asp,sin(an))*r*f; vec3 v=vp(q)-c; float l=length(v)+1e-4; s+=max(0.,dot(v/l,n)-.09-.002*-c.z)*smoothstep(rad*2.2,rad*.2,l); }
      gl_FragColor=vec4(vec3(clamp(1.-s/${MOBIL ? '9.' : '14.'}*2.3,0.,1.)),1.); }`) });
  const dofM = new T.ShaderMaterial({
    uniforms: { c: { value: A.texture }, d: { value: A.depthTexture }, ao: { value: O.texture }, px: { value: new T.Vector2() }, apx: { value: new T.Vector2() }, foc: { value: 20 }, ap: { value: .3 }, nf: { value: new T.Vector2(.5, 300) }, max_: { value: 12 }, aoK: { value: 1 } }, ...FRAG(`uniform sampler2D c,d,ao; uniform vec2 px,apx,nf; uniform float foc,ap,max_,aoK;
    float dz(vec2 q){ float z=texture2D(d,q).x*2.-1.; return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x)); }
    float coc(float z){ return clamp((z-foc)/z*ap*60.,-max_,max_); }
    float aob(vec2 q){ float s=0.; for(int i=0;i<4;i++)for(int j=0;j<4;j++) s+=texture2D(ao,q+(vec2(float(i),float(j))-1.5)*apx).x; return s/16.; }
    vec3 lin(vec2 q){ return min(texture2D(c,q).rgb,vec3(30.)); }
    void main(){ float z=dz(u); float cc=abs(coc(z)); vec3 s=lin(u)*mix(1.,aob(u),aoK); float tot=1.; float r=.6;
      if(ap>.001) for(int i=0;i<${TAPS};i++){ float f=float(i)+1.; float a=f*2.39996; float R=sqrt(f/${TAPS}.)*max_; vec2 q=u+vec2(cos(a),sin(a))*px*R; float sz=dz(q); float sc=abs(coc(sz)); if(sz>z) sc=clamp(sc,0.,cc*2.); float m=smoothstep(R-1.5,R+1.5,sc); s+=mix(s/tot,lin(q)*mix(1.,texture2D(ao,q).x*.5+.5,aoK),m); tot+=1.; }
      gl_FragColor=vec4(s/tot,1.); }`) });
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), .42, .75, 1.05);
  const endM = new T.ShaderMaterial({
    uniforms: { c: { value: B.texture }, tw: { value: 0 }, bl: { value: 0 }, fl: { value: 0 }, ex: { value: 1 }, t: { value: 0 }, asp: { value: 1 }, dk: { value: 0 } }, ...FRAG(`uniform sampler2D c; uniform float tw,bl,fl,ex,t,asp,dk;
    vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.); }
    vec2 dreh(vec2 q,float a){ float s=sin(a),k=cos(a); return vec2(q.x*k-q.y*s,q.x*s+q.y*k); }
    void main(){ vec2 q=u-.5; q.x*=asp; float r=length(q); q=dreh(q,tw*exp(-r*3.2)); vec3 s=vec3(0.);
      if(bl>.002){ float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5); for(int i=0;i<14;i++){ float f=(float(i)+j)/14.-.5; vec2 k=dreh(q,f*bl*.55)*(1.+f*bl*.5); vec2 e=k*(1.+f*.012*bl); k.x/=asp; e.x/=asp; vec3 a=texture2D(c,k+.5).rgb; a.r=texture2D(c,e+.5).r; s+=a; } s/=14.; }
      else { q.x/=asp; s=texture2D(c,q+.5).rgb; }
      s*=ex; s+=fl*vec3(3.4,2.5,1.5); s=aces(s*1.15); s=mix(s,s*s*(3.-2.*s),.22);
      s=pow(s,vec3(1./2.2)); float v=length((u-.5)*vec2(1.,1.)); s*=1.-smoothstep(.38,.86,v)*.5; s+=(h(gl_FragCoord.xy+t)-.5)*.022; s*=1.-dk; gl_FragColor=vec4(s,1.); }`.replace('vec3 aces', 'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n vec3 aces')) });
  let W = 1, H = 1;
  return {
    ziel: A,
    size(w, h) { W = w; H = h; A.setSize(w, h); B.setSize(w, h); O.setSize(w >> 1, h >> 1); bloom.setSize(w, h); PX.value = h; },
    render(S, cam, o) {
      PX.value = H * .5 / Math.tan(cam.fov * PI / 360);
      R.setRenderTarget(A); R.clear(); R.render(S, cam);
      aoM.uniforms.ip.value.copy(cam.projectionMatrixInverse); aoM.uniforms.p.value.copy(cam.projectionMatrix); aoM.uniforms.rad.value = o.aoR || 1.1; pass(aoM, O);
      const q = dofM.uniforms; q.px.value.set(1 / W, 1 / H); q.apx.value.set(2 / W, 2 / H); q.foc.value = o.focus; q.ap.value = o.ap * H / 1000; q.nf.value.set(cam.near, cam.far); q.max_.value = H / 1000 * 13; q.aoK.value = o.ao ?? 1; pass(dofM, B);
      bloom.strength = o.bloom ?? .42; bloom.render(R, null, B, 0, false);
      const e = endM.uniforms; e.tw.value = o.tw || 0; e.bl.value = o.bl || 0; e.fl.value = o.fl || 0; e.ex.value = o.ex ?? 1; e.dk.value = o.dk || 0; e.t.value = (performance.now() % 1000) / 10; e.asp.value = W / H; pass(endM, null);
    },
  };
}
function baueLichtkarte(R, farben) {
  const S = new T.Scene(), M = c => new T.MeshBasicMaterial({ color: c, side: T.BackSide }); S.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), [M(farben[0]), M(farben[0]), M(farben[1]), M(farben[2]), M(farben[0]), M(farben[0])]));
  const P = (x, y, z, w, h, c, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), glow(c, i)); m.position.set(x, y, z); m.lookAt(0, 0, 0); S.add(m); };
  P(-6, 5, 5, 6, 3, 0xffe3b8, 14); P(7, 4, 3, 2.5, 5, 0xffc98a, 8); P(0, 5.6, -2, 8, 2, 0xfff0d8, 7); P(-9, 1, -4, 3, 5, 0x9fbcff, 4); for (let i = 0; i < 9; i++) P(Math.sin(i * 1.9) * 9, 1 + (i % 4), Math.cos(i * 1.9) * 9, .4, .4, 0xffd08a, 30);
  const g = new T.PMREMGenerator(R), t = g.fromScene(S, .025).texture; g.dispose(); return t;
}

const UI = { hint: $('#hinweis'), weiter: $('#weiter'), text: $('#schritt'), ende: $('#ende'), nochmal: $('#nochmal'), ton: $('#ton') };
const zeige = (e, an) => { e.classList.toggle('an', an); if ('inert' in e) e.inert = !an; };

async function start() {
  await Promise.all(['500 40px Caveat', '700 40px Caveat', '40px "Berkshire Swash"'].map(f => document.fonts.load(f))).catch(() => { });
  const cv = $('#bild'), R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.autoClear = true; R.info.autoReset = false;
  const post = baueNachbearbeitung(R), cam = new T.PerspectiveCamera(35, 1, .5, 300);
  const pause = () => new Promise(r => setTimeout(r, 15));
  const env1 = baueLichtkarte(R, [0x3a2015, 0x5a3a24, 0x2a160c]), env2 = baueLichtkarte(R, [0xb58a62, 0xe8cfaa, 0x6a4a30]);
  const C = baueCouvert(); C.S.environment = env1; C.S.environmentIntensity = .75; await pause();
  const Wi = baueWirbel(); Wi.S.environment = env2; Wi.S.environmentIntensity = 1; await pause();
  const K = baueKueche(); K.S.environment = env2; K.S.environmentIntensity = .55; await pause();

  // Zustand
  let ph = 'couvert', t = 0, o = 0, w = 0, kt = 0, wt = 0, ges = 0, halt = false, offen = false, los = false, hover = false, dpr, tempo = 1, letzter = '', geladen = false;
  const ptr = { x: 0, y: 0 }, ziel = { x: 0, y: 0 };
  let dprMax = Math.min(devicePixelRatio || 1, MOBIL ? 2 : 1.75); dpr = Math.min(dprMax, MOBIL ? 1.6 : 1.5);
  const groesse = () => { const W = innerWidth, H = innerHeight; R.setPixelRatio(dpr); R.setSize(W, H, false); post.size(Math.round(W * dpr), Math.round(H * dpr)); cam.aspect = W / H; };
  addEventListener('resize', groesse); groesse();

  function bild() {
    R.info.reset(); let S, k, o2 = { bl: 0, tw: 0, fl: 0 };
    const asp = cam.aspect;
    if (ph === 'couvert') { C.update(o, w, t, ptr, hover); S = C.S; k = C.kamera(o, w, t, ptr, asp); const q = seg(w, .2, 2.7); o2.bl = RUHIG ? 0 : q * q * 1.5; o2.tw = RUHIG ? 0 : q * q * 5; o2.fl = Math.pow(seg(w, 1.9, 2.7), 2) * .5; o2.ex = 1.05; o2.dk = 1 - seg(t, 0, .9); o2.bloom = .35; o2.aoR = .9; }
    else if (ph === 'wirbel') { Wi.update(wt); S = Wi.S; k = Wi.kamera(wt); o2.bl = RUHIG ? 0 : .1 + .45 * in2(seg(wt, 3, Wi.DAUER)) + .8 * (1 - seg(wt, 0, .7)); o2.tw = RUHIG ? 0 : 3 * (1 - out3(seg(wt, 0, 1.2))) + 1.4 * in2(seg(wt, 4.4, Wi.DAUER)); o2.fl = .5 * (1 - seg(wt, 0, .5)) + 1.6 * Math.pow(seg(wt, Wi.DAUER - 1, Wi.DAUER), 2); o2.ao = 0; o2.bloom = .7; }
    else { K.update(kt); S = K.S; k = K.kamera(kt, asp, ptr); const q = 1 - out3(seg(kt, 0, 1.8)); o2.bl = RUHIG ? 0 : q * .9 + K.wisch(kt); o2.tw = RUHIG ? 0 : -q * 3; o2.fl = 1.6 * (1 - seg(kt, 0, .8)); o2.bloom = .34; o2.ex = .93; }
    cam.position.set(...k.pos); cam.up.set(0, 1, 0); cam.lookAt(...k.tgt); cam.rotateZ(k.roll || 0); cam.fov = k.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    o2.focus = k.focus || Math.hypot(...k.pos.map((v, i) => v - k.tgt[i])); o2.ap = k.ap; post.render(S, cam, o2);
  }
  function oberflaeche() {
    zeige(UI.hint, ph === 'couvert' && !offen && t > 1.6); zeige(UI.weiter, ph === 'couvert' && o > C.OFFEN && !los && geladen);
    const s = ph === 'kueche' ? K.schritt(kt) : ''; if (s !== letzter) { letzter = s; if (s) UI.text.textContent = s; zeige(UI.text, !!s); }
    zeige(UI.ende, ph === 'kueche' && kt > K.ENDE);
  }
  function weiter(dt) {
    t += dt; ges += dt;
    if (ph === 'couvert') { if (offen) o += dt; if (los) { w += dt; if (w > 2.7) { ph = 'wirbel'; wt = 0; } } }
    else if (ph === 'wirbel') { wt += dt; if (wt > Wi.DAUER) { ph = 'kueche'; kt = 0; TON.kueche(); } }
    else { const a = kt; kt += dt; TON.ereignisse(a, kt); }
  }
  // Messung → Auflösung anpassen
  let mz = 0, mn = 0;
  function messe(d) { if (d > .2) return; mz += d; if (++mn < 45) return; const m = mz / mn; mz = mn = 0; const alt = dpr; if (m > .026) dpr = Math.max(MOBIL ? .9 : .8, dpr * .85); else if (m < .0125 || (m < .0172 && dpr < dprMax * .8)) dpr = Math.min(dprMax, dpr * 1.06); if (Math.abs(alt - dpr) > .03) groesse(); }
  let vor = performance.now();
  function schleife(n) { requestAnimationFrame(schleife); const d = (n - vor) / 1000; vor = n; if (halt) return; messe(d); weiter(Math.min(d, .05) * tempo); ptr.x += (ziel.x - ptr.x) * Math.min(1, d * 4); ptr.y += (ziel.y - ptr.y) * Math.min(1, d * 4); oberflaeche(); bild(); }

  // Eingaben
  const ray = new T.Raycaster(), m2 = new T.Vector2();
  const trifft = e => { m2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(m2, cam); return ray.ray.distanceToPoint(C.siegel.getWorldPosition(V(0, 0, 0))) < (MOBIL ? 2.6 : 1.7); };
  const oeffne = () => { if (offen || ph !== 'couvert') return; offen = true; TON.start(); TON.couvert(); };
  addEventListener('pointermove', e => { ziel.x = e.clientX / innerWidth * 2 - 1; ziel.y = 1 - e.clientY / innerHeight * 2; if (ph === 'couvert' && !offen) { hover = trifft(e); cv.style.cursor = hover ? 'pointer' : ''; } else cv.style.cursor = ''; });
  cv.addEventListener('click', e => { if (ph === 'couvert' && !offen && trifft(e)) oeffne(); });
  UI.hint.addEventListener('click', oeffne);
  UI.weiter.addEventListener('click', () => { if (los) return; los = true; w = 0; TON.start(); TON.wirbel(); });
  UI.nochmal.addEventListener('click', () => { ph = 'couvert'; t = o = w = 0; offen = los = false; TON.stopp(); });
  UI.ton.addEventListener('click', () => { const an = TON.stumm(); UI.ton.setAttribute('aria-pressed', String(!an)); UI.ton.querySelector('path').setAttribute('d', an ? UI.ton.dataset.an : UI.ton.dataset.aus); });
  document.addEventListener('visibilitychange', () => { TON.pause(document.hidden); vor = performance.now(); });

  self.KARTE = { seek(p, x, stop = true) { halt = stop; ph = p; if (p === 'couvert') { t = 5 + x; offen = x > 0; o = Math.min(x, 12); w = Math.max(0, x - 12); los = w > 0; } else if (p === 'wirbel') wt = x; else kt = x; oberflaeche(); bild(); }, info: () => ({ dpr, ph, kt, tris: R.info.render.triangles, calls: R.info.render.calls }), laufen() { halt = false; vor = performance.now(); }, tempo(x) { tempo = x; } };
  const uebersetze = s => { R.setRenderTarget(post.ziel); const p = R.compileAsync(s, cam); return Promise.race([p, new Promise(r => setTimeout(r, 20000))]); };
  await uebersetze(C.S); bild();
  document.body.classList.add('bereit'); vor = performance.now(); requestAnimationFrame(schleife);
  // Die übrigen Szenen im Hintergrund vorbereiten, während das Couvert schon zu sehen ist
  for (const s of [Wi.S, K.S]) { await pause(); await uebersetze(s); }
  for (const [p, x] of [['wirbel', 1], ['kueche', 24], ['kueche', 57], ['kueche', 74]]) { const a = [ph, wt, kt]; ph = p; if (p === 'wirbel') wt = x; else kt = x; bild(); [ph, wt, kt] = a; bild(); await new Promise(r => setTimeout(r, 60)); }
  geladen = true; self.KARTE.bereit = true; vor = performance.now();
}
start().catch(e => { console.error(e); document.body.classList.add('bereit', 'notfall'); });
