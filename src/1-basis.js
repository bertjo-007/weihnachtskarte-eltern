// ───────── Grundlagen: Mathe, Texturen, Materialien, Geometrie-Helfer ─────────
const T = LIB.THREE, { RoundedBoxGeometry, UnrealBloomPass } = LIB;
const V = (x, y, z) => new T.Vector3(x, y, z);
const PI = Math.PI, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const sm = x => x * x * x * (x * (x * 6 - 15) + 10);
const out3 = x => 1 - (1 - x) ** 3;
const in2 = x => x * x;
const back = x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const bump01 = (t, a, b, f = .4) => sm(seg(t, a, a + f)) * (1 - sm(seg(t, b - f, b)));
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Stückweise weiche Schlüsselbilder: keys(t, [[zeit, wert|array], …])
function keys(t, a, ease = sm) {
  if (t <= a[0][0]) return a[0][1];
  for (let i = 1; i < a.length; i++) if (t < a[i][0]) {
    const u = ease(seg(t, a[i - 1][0], a[i][0])), p = a[i - 1][1], q = a[i][1];
    return Array.isArray(p) ? p.map((v, j) => lerp(v, q[j], u)) : lerp(p, q, u);
  }
  return a[a.length - 1][1];
}
// Monotone kubische Interpolation pro Kanal (Kamerafahrten ohne Überschwingen)
function spline(t, a) {
  const n = a.length;
  if (t <= a[0][0]) return a[0][1].slice();
  if (t >= a[n - 1][0]) return a[n - 1][1].slice();
  let i = 0; while (t >= a[i + 1][0]) i++;
  const h = a[i + 1][0] - a[i][0], u = (t - a[i][0]) / h;
  const sl = (k, c) => (a[k + 1][1][c] - a[k][1][c]) / (a[k + 1][0] - a[k][0]);
  const tan = (k, c) => { if (k <= 0 || k >= n - 1) return 0; const p = sl(k - 1, c), q = sl(k, c); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  return a[i][1].map((v, c) => {
    const w = a[i + 1][1][c], m0 = tan(i, c) * h, m1 = tan(i + 1, c) * h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * w + (u3 - u2) * m1;
  });
}

const MOBIL = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 500;
const RUHIG = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Texturen ──
function canvasTex(w, h, draw, { srgb = true, rep } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
function woodDraw(base, dark, light, planks = 1, seed = 1) {
  return (g, w, h) => {
    const r = rng(seed), ph = h / planks;
    for (let p = 0; p < planks; p++) {
      g.save(); g.beginPath(); g.rect(0, p * ph, w, ph); g.clip();
      g.fillStyle = base; g.fillRect(0, p * ph, w, ph);
      g.globalAlpha = .1 + r() * .16; g.fillStyle = r() > .5 ? dark : light; g.fillRect(0, p * ph, w, ph);
      const kx = r() * w, ky = (p + r()) * ph, f = 1 + Math.floor(r() * 2);
      for (let i = 0; i < 130; i++) {
        const y0 = p * ph + r() * ph, ph0 = r() * .6;
        g.globalAlpha = .05 + r() * .2; g.strokeStyle = r() > .4 ? dark : light; g.lineWidth = .6 + r() * 2.6;
        g.beginPath();
        for (let x = 0; x <= w; x += 16) {
          const d = Math.exp(-(((x - kx) / 90) ** 2)) * Math.sign(y0 - ky) * 26 * Math.exp(-Math.abs(y0 - ky) / 50);
          const y = y0 + Math.sin(x / w * TAU * f + ph0 + p) * 7 + d;
          x ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
      }
      g.globalAlpha = .55; g.fillStyle = dark; g.beginPath(); g.ellipse(kx, ky, 17, 8, 0, 0, TAU); g.fill();
      if (planks > 1) { g.globalAlpha = .85; g.fillStyle = '#120a05'; g.fillRect(0, p * ph, w, 3); g.globalAlpha = .25; g.fillStyle = light; g.fillRect(0, p * ph + 3, w, 2); }
      g.restore();
    }
  };
}
const speckle = (base, cols, n, s, seed = 3) => (g, w, h) => {
  const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.globalAlpha = .1 + r() * .5; g.fillStyle = cols[Math.floor(r() * cols.length)]; const q = .4 + r() * s; g.beginPath(); g.arc(r() * w, r() * h, q, 0, TAU); g.fill(); }
};
const TEX = {
  papierBump: canvasTex(512, 512, (g, w, h) => {
    const r = rng(8); g.fillStyle = '#888'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.globalAlpha = .16; g.strokeStyle = r() > .5 ? '#fff' : '#000'; const x = r() * w, y = r() * h, a = r() * TAU; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); g.stroke(); }
  }, { srgb: false, rep: [2, 2] }),
  rau: canvasTex(256, 256, (g, w, h) => {
    const r = rng(5), d = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) { const v = 110 + r() * 90; d.data.set([v, v, v, 255], i * 4); } g.putImageData(d, 0, 0);
  }, { srgb: false, rep: [3, 3] }),
};

// ── Materialien ──
function mat(color, o = {}) {
  const { rough = .55, metal = 0, clear, sheen, bump, bs = 1, side, ...rest } = o;
  const M = clear || sheen ? T.MeshPhysicalMaterial : T.MeshStandardMaterial;
  const m = new M({ color, roughness: rough, metalness: metal, ...rest });
  if (clear) { m.clearcoat = clear; m.clearcoatRoughness = .16; }
  if (sheen) { m.sheen = 1; m.sheenRoughness = .5; m.sheenColor = new T.Color(sheen); }
  if (bump) { m.bumpMap = bump; m.bumpScale = bs; }
  if (side !== undefined) m.side = side;
  return m;
}
const glow = (c, i = 3) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) });
const MAT = {
  gold: mat(0xd9a441, { rough: .24, metal: 1 }),
  stahl: mat(0xc9ccd0, { rough: .26, metal: 1 }),
  stahlMatt: mat(0xaeb2b6, { rough: .42, metal: 1 }),
  schwarz: mat(0x1b1a1a, { rough: .45, metal: .3 }),
  keramik: mat(0xeae0cc, { rough: .25, clear: .8 }),
  glas: new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, metalness: 0, transparent: true, opacity: .24, clearcoat: 1, depthWrite: false, side: T.DoubleSide }),
};

// ── Geometrie-Helfer ──
function merge(list) {
  const gs = list.map(g => g.index ? g.toNonIndexed() : g);
  const n = gs.reduce((s, g) => s + g.attributes.position.count, 0);
  const hasC = gs.some(g => g.attributes.color), names = [['position', 3], ['normal', 3], ['uv', 2]];
  if (hasC) names.push(['color', 3]);
  const o = new T.BufferGeometry();
  for (const [k, s] of names) {
    const a = new Float32Array(n * s); let p = 0;
    for (const g of gs) { if (g.attributes[k]) a.set(g.attributes[k].array, p); else if (k === 'color') a.fill(1, p, p + g.attributes.position.count * 3); p += g.attributes.position.count * s; }
    o.setAttribute(k, new T.BufferAttribute(a, s));
  }
  return o;
}
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3();
const xf = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s)));
const box = (w, h, d, r = .12, s = 3) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (r1, r2, h, s = 32, open = false) => new T.CylinderGeometry(r1, r2, h, s, 1, open);
const ball = (r, a = 24, b = 16) => new T.SphereGeometry(r, a, b);
const lathe = (pts, s = 56) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), s);
function rr(w, h, r, C = T.Shape) {
  const s = new C(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s;
}
const extr = (shape, depth, bevel = .05, seg = 3) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 14 });
const tube = (pts, r, n = 40, rs = 10) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(...p) : p)), n, r, rs);
function add(parent, geo, m, x = 0, y = 0, z = 0, o = {}) {
  const me = new T.Mesh(geo, m); me.position.set(x, y, z);
  if (o.r) me.rotation.set(...o.r);
  me.castShadow = o.cast !== false; me.receiveShadow = o.recv !== false;
  parent.add(me); return me;
}
function group(parent, x = 0, y = 0, z = 0) { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; }
function inst(parent, geo, m, n, o = {}) {
  const i = new T.InstancedMesh(geo, m, n); i.frustumCulled = false; i.castShadow = o.cast !== false; i.receiveShadow = o.recv !== false; parent.add(i);
  i.put = (k, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { _e.set(rx, ry, rz); _q.setFromEuler(_e); Array.isArray(s) ? _s.set(...s) : _s.setScalar(s); i.setMatrixAt(k, _m.compose(_p.set(x, y, z), _q, _s)); };
  i.done = () => { i.instanceMatrix.needsUpdate = true; };
  return i;
}
function starShape(n, R, r, round = 0) {
  const s = new T.Shape(), p = [];
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + PI / 2, q = i % 2 ? r : R; p.push(new T.Vector2(Math.cos(a) * q, Math.sin(a) * q)); }
  if (!round) { p.forEach((v, i) => i ? s.lineTo(v.x, v.y) : s.moveTo(v.x, v.y)); s.closePath(); return s; }
  const L = p.length; for (let i = 0; i < L; i++) { const a = p[i], b = p[(i + 1) % L], z = p[(i + L - 1) % L], A = a.clone().lerp(z, round), B = a.clone().lerp(b, round); i ? s.lineTo(A.x, A.y) : s.moveTo(A.x, A.y); s.quadraticCurveTo(a.x, a.y, B.x, B.y); } s.closePath(); return s;
}
// Hohles, gebogenes Hörnli
function hoernliGeo(R = .27, r = .135, arc = 2.5) {
  const N = MOBIL ? 7 : 10, S = MOBIL ? 8 : 10, L = [];
  const ring = (rad, flip) => {
    const pos = [], nor = [], idx = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) {
      const a = (i / N - .5) * arc, b = j / S * TAU, nx = Math.cos(b) * Math.cos(a), ny = Math.cos(b) * Math.sin(a), nz = Math.sin(b);
      pos.push((R + rad * Math.cos(b)) * Math.cos(a) - R * .72, (R + rad * Math.cos(b)) * Math.sin(a), rad * Math.sin(b)); const f = flip ? -1 : 1; nor.push(nx * f, ny * f, nz * f);
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const p = i * (S + 1) + j, q = p + S + 1; flip ? idx.push(p, p + 1, q, q, p + 1, q + 1) : idx.push(p, q, p + 1, q, q + 1, p + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); return g;
  };
  // Richtung der Dreiecke so, dass aussen Vorderseite ist
  L.push(ring(r, false), ring(r * .62, true));
  for (const e of [-1, 1]) {
    const g = new T.RingGeometry(r * .6, r, S, 1), a = e * arc / 2;
    xf(g, 0, 0, 0, e > 0 ? -PI / 2 : PI / 2); xf(g, R, 0, 0); xf(g, 0, 0, 0, 0, 0, a); xf(g, -R * .72); L.push(g);
  }
  return merge(L);
}
// Tannenzweig entlang +x, Nadeln rundum, mit Farbverlauf
function firGeo(len = 5, n = 130, seed = 1, nl = .8) {
  const r = rng(seed), L = [];
  const c1 = new T.Color(0x16301c), c2 = new T.Color(0x5f8f4e), paint = (g, a, b, h) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), q = new T.Color(); for (let i = 0; i < p.count; i++) { q.copy(a).lerp(b, clamp(p.getY(i) / h)); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
  const st = cyl(.035, .075, len, 5); xf(st, 0, len / 2); L.push(xf(paint(st, new T.Color(0x4a2f1a), new T.Color(0x5d4526), len), 0, 0, 0, 0, 0, -PI / 2));
  for (let i = 0; i < n; i++) {
    const u = (i + r()) / n, l = nl * (.65 + r() * .5) * (1 - u * .55), g = new T.ConeGeometry(.042, l, 3, 1, true);
    xf(g, 0, l / 2); paint(g, c1, c2, l);
    const roll = r() * TAU, tilt = lerp(1.05, .5, u) + r() * .2;
    xf(g, 0, 0, 0, 0, 0, -PI / 2 + tilt); xf(g, 0, 0, 0, roll); xf(g, u * len, 0, 0); L.push(g);
  }
  return merge(L);
}
const FIR = firGeo(5, MOBIL ? 85 : 130), firMat = mat(0xffffff, { rough: .62, vertexColors: true, side: T.DoubleSide });

// Weiche Partikel (Dampf, Schnee, Goldstaub); Bewegung läuft im Shader
const PX = { value: 800 };
function particles(parent, n, o) {
  const g = new T.BufferGeometry(), r = rng(o.seed || 7), a = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) a[i] = r();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('s', new T.BufferAttribute(a, 4));
  const u = { t: { value: 0 }, amt: { value: 1 }, px: PX, col: { value: new T.Color(o.color ?? 0xffffff).multiplyScalar(o.gain ?? 1) }, area: { value: V(...o.area) }, size: { value: o.size }, speed: { value: o.speed ?? .2 }, op: { value: o.opacity ?? 1 } };
  const m = new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: o.add ? T.AdditiveBlending : T.NormalBlending,
    vertexShader: `attribute vec4 s; uniform float t,px,size,speed,amt; uniform vec3 area; varying float a; varying float r;
      void main(){ vec3 p; float l; ${{
        steam: `l=fract(s.x+t*speed*(.7+s.y*.6)); float an=s.z*6.283; p=vec3(cos(an),0.,sin(an))*sqrt(s.w)*area.x*(1.+l*.7); p.y=l*area.y; p.x+=sin(l*5.+s.y*9.+t*.6)*.5*l*area.z; p.z+=cos(l*4.+s.z*9.+t*.5)*.4*l*area.z; a=sin(3.1416*pow(l,.6))*step(s.y,amt); float z=(.5+l*1.6);`,
        fall: `l=fract(s.x+t*speed*(.6+s.y*.8)); p=(s.zwy-.5)*area; p.y=(.5-l)*area.y; p.x+=sin(t*.6+s.w*20.)*.6; a=smoothstep(0.,.1,l)*smoothstep(1.,.9,l); a*=step(s.w,amt); float z=.5+s.y;`,
        dust: `l=s.x; p=(s.xyz-.5)*area+vec3(sin(t*speed+s.w*30.),cos(t*speed*.8+s.y*30.),sin(t*speed*.7+s.x*30.))*.8; a=(.35+.65*sin(t*2.*(.4+s.w)+s.y*40.))*amt; float z=.4+s.w;`,
        burst: `float e=1.-pow(1.-clamp(amt,0.,1.),3.); vec3 d=normalize(s.xyz-.5); d.z=abs(d.z); p=d*area*e*(.3+s.w); p.y-=e*e*1.2; a=(1.-amt)*step(.001,amt); float z=.4+s.w; l=0.;`,
      }[o.kind]}
      r=s.w*6.283+l; vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(size*z*px/-mv.z,1.,900.); }`,
    fragmentShader: `uniform vec3 col; uniform float op; varying float a; varying float r;
      void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; ${o.kind === 'steam'
        ? `float an=atan(q.y,q.x); d+=.16*sin(an*3.+r*4.)*d+.1*sin(an*5.-r*7.)*d; float f=smoothstep(1.,.05,d); f*=f;`
        : `float f=smoothstep(1.,.25,d);`} float k=f*a*op; if(k<.003)discard; gl_FragColor=vec4(col,k);} `,
  });
  const pt = new T.Points(g, m); pt.frustumCulled = false; pt.u = u; pt.renderOrder = 5; if (o.at) pt.position.set(...o.at); parent.add(pt); return pt;
}
// Flüssigkeitsstrahl: Wurfparabel von p0 nach p1, Anfang/Ende einstellbar
function stream(parent, m, r0) {
  const N = 18, S = 10, g = new T.BufferGeometry(), P = new Float32Array((N + 1) * (S + 1) * 3), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const p = i * (S + 1) + j, q = p + S + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(idx);
  const me = add(parent, g, m, 0, 0, 0); me.frustumCulled = false; me.visible = false;
  me.flow = (p0, p1, tail, head, t, w = 1) => {
    me.visible = head > tail + .001; if (!me.visible) return; let k = 0;
    for (let i = 0; i <= N; i++) {
      const u = lerp(tail, head, i / N), x = lerp(p0.x, p1.x, Math.sqrt(u) * .75 + u * .25), z = lerp(p0.z, p1.z, u), y = lerp(p0.y, p1.y, u * u * .72 + u * .28);
      const e = i / N, q = r0 * w * (1 - .45 * u) * Math.min(1, .25 + Math.sin(PI * clamp(e, .06, .94)) * 2.2) * (1 + .13 * Math.sin(u * 19 - t * 17));
      for (let j = 0; j <= S; j++) { const a = j / S * TAU; P[k++] = x + Math.cos(a) * q; P[k++] = y; P[k++] = z + Math.sin(a) * q; }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  };
  return me;
}
const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(.8,.6,-.6,.8)*p*2.03+17.;a*=.5;}return s;}`;
