// ───────── Szene 3: Die Küche kocht von selbst ─────────
// 1 Einheit ≈ 5 cm, Arbeitsfläche liegt auf y = 0, Wand bei z = -6.5
function baueKueche() {
  const S = new T.Scene(); S.background = new T.Color(0x1c110c); S.fog = new T.Fog(0x2a1810, 60, 150);
  const HERD = -14, TOPF = V(-17, .55, 0), PFANNE = V(-10.8, .55, .6), BRETT = -2, FORM = V(7.5, 0, .6), SCHUESSEL = V(16.4, 0, .4), TISCH = V(44, -3, 4);

  // ── Licht ──
  const key = new T.DirectionalLight(0xffe0b4, 2.45); key.castShadow = true; key.shadow.mapSize.setScalar(MOBIL ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 75 }); key.shadow.bias = -.0005; key.shadow.normalBias = .035; key.shadow.radius = 4.5; S.add(key, key.target);
  S.add(new T.HemisphereLight(0xffe6c4, 0x6a3c22, .55));
  const mond = new T.PointLight(0x86a8ff, 30, 22, 1.7); mond.position.set(4, 14, -1.5); S.add(mond);
  const ofenL = new T.PointLight(0xff8a32, 0, 24, 1.6); ofenL.position.set(HERD, -5.2, .6); S.add(ofenL);
  const tischL = new T.PointLight(0xffa04a, 40, 34, 1.7); tischL.position.set(45, 5, 3); S.add(tischL);

  // ── Raum ──
  const putz = canvasTex(512, 512, speckle('#ecd9b8', ['#fff2d8', '#d4b98e', '#e2caa0'], 5000, 3), { rep: [10, 4] });
  add(S, new T.PlaneGeometry(150, 50), mat(0xffffff, { map: putz, bump: putz, bs: .6, rough: .95 }), 15, 7, -6.5, { cast: false });
  const boden = canvasTex(1024, 1024, woodDraw('#8a5530', '#4e2a14', '#c08a54', 6, 9), { rep: [7, 4] });
  add(S, new T.PlaneGeometry(150, 90), mat(0xffffff, { map: boden, bump: boden, bs: 1.5, rough: .42 }), 15, -18, 30, { r: [-PI / 2, 0, 0], cast: false });
  add(S, box(150, 1.6, .5), mat(0xf5ead6, { rough: .5 }), 15, -17.2, -6.2);
  // Kacheln mit Reliefkante
  const kachel = (bw) => canvasTex(1024, 1024, (g, w, h) => {
    const r = rng(21); g.fillStyle = bw ? '#222' : '#cdbb9c'; g.fillRect(0, 0, w, h); const q = 128;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) {
      const X = x * q - (y % 2) * q / 2, Y = y * q, L = 90 + r() * 5, H = 38 + r() * 6; g.fillStyle = bw ? '#ddd' : `hsl(${H},52%,${L}%)`; g.beginPath(); g.roundRect(X + 4, Y + 4, q - 8, q - 8, 12); g.fill();
      if (bw) { g.strokeStyle = '#888'; g.lineWidth = 5; g.stroke(); } else if (r() > .87) { g.strokeStyle = '#b53a34'; g.lineWidth = 4; g.save(); g.translate(X + q / 2, Y + q / 2); for (let i = 0; i < 6; i++) { g.rotate(PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 38); g.moveTo(-9, 32); g.lineTo(0, 22); g.lineTo(9, 32); g.stroke(); } g.restore(); }
    }
  }, { srgb: !bw, rep: [5.3, 1.05] });
  add(S, new T.PlaneGeometry(56, 10.5), mat(0xffffff, { map: kachel(false), bump: kachel(true), bs: 5, rough: .2, clear: .6 }), -2, 5.2, -6.42, { cast: false });

  // ── Unterschränke und Arbeitsplatte ──
  const platte = canvasTex(1024, 512, woodDraw('#b98048', '#7c4a22', '#e0b27a', 6, 31), { rep: [3, 1] }), platteM = mat(0xffffff, { map: platte, bump: platte, bs: .8, rough: .38, clear: .35 });
  const front = mat(0x2f5a45, { rough: .42, clear: .25 }), frontD = mat(0x26493a, { rough: .5 });
  add(S, box(12.1, 1, 12.4, .22), platteM, 26.05 - 32.1 - 13.9 - 6.1, -.5, -.3); // links vom Herd
  add(S, box(34, 1, 12.4, .22), platteM, 9, -.5, -.3);
  const schrank = (x, w) => {
    add(S, box(w, 14.6, 11, .1), frontD, x, -8.6, -.9); add(S, box(w, 1.6, 9.6, .1), MAT.schwarz, x, -17, -1.4);
    const n = Math.max(1, Math.round(w / 6)), q = w / n; for (let i = 0; i < n; i++) { const X = x - w / 2 + q * (i + .5); for (const [y, h] of [[-3, 2.8], [-10.4, 10.8]]) { const sh = rr(q - .4, h, .16); sh.holes.push(rr(q - 1.9, h - 1.5, .1, T.Path)); add(S, extr(sh, .26, .07), front, X, y, 4.6); add(S, new T.PlaneGeometry(q - 1.7, h - 1.3), front, X, y, 4.68); if (h < 4) { add(S, ball(.28, 20, 14), MAT.gold, X, y, 5.25); } else add(S, ball(.28, 20, 14), MAT.gold, X + (i % 2 ? -1 : 1) * (q / 2 - .75), y + 3.6, 5.25); } }
  };
  schrank(9, 33.6); schrank(-26, 11.6);

  // ── Herd mit Backofen ──
  const herd = group(S, HERD, 0, 0);
  add(herd, box(12, .9, 12.2, .2), MAT.stahlMatt, 0, -.42, -.35);
  add(herd, box(11.2, .12, 10.6, .05), MAT.schwarz, 0, .06, -.4);
  add(herd, box(12, 2.4, .6, .18), MAT.stahl, 0, -2.2, 5.2);
  const knebel = []; for (let i = 0; i < 5; i++) { const g = group(herd, -4.4 + i * 2.2, -2.2, 5.6); add(g, xf(cyl(.62, .7, .6, 28), 0, 0, 0, PI / 2), i === 2 ? mat(0xb3202a, { rough: .25, clear: .8 }) : MAT.schwarz, 0, 0, .2); add(g, box(.12, .55, .1, .04), MAT.keramik, 0, .28, .53); knebel.push(g); }
  for (const [x, y, w, h] of [[-5.65, -10.4, .7, 14], [5.65, -10.4, .7, 14], [0, -15.6, 11.9, 3.6]]) add(herd, box(w, h, 11.6, .1), MAT.stahlMatt, x, y, -.7);
  const hoehle = new T.Mesh(new T.BoxGeometry(10.7, 9.9, 10.6), mat(0x4a4038, { rough: .6, metal: .3, side: T.BackSide })); hoehle.position.set(0, -8.75, -.3); hoehle.receiveShadow = true; herd.add(hoehle);
  const heizM = new T.MeshBasicMaterial({ color: 0x000000 }); for (const y of [-4.35, -13.2]) add(herd, tube([[-4.6, y, 3.6], [-4.6, y, -4], [-2.3, y, -4.4], [-2.3, y, 3.2], [0, y, 3.6], [0, y, -4], [2.3, y, -4.4], [2.3, y, 3.2], [4.6, y, 3.6], [4.6, y, -4]], .13, 120, 8), heizM, 0, 0, 0, { cast: false });
  const rost = []; for (let i = 0; i < 17; i++) rost.push(xf(cyl(.055, .055, 9.4, 6), -5 + i * .625, 0, 0, PI / 2)); rost.push(xf(cyl(.09, .09, 10.4, 8), 0, 0, 4.6, 0, 0, PI / 2), xf(cyl(.09, .09, 10.4, 8), 0, 0, -4.6, 0, 0, PI / 2)); add(herd, merge(rost), MAT.stahl, 0, -10.6, -.3);
  // Tür
  const tuer = group(herd, 0, -13.7, 5.05), tS = rr(11.5, 9.9, .4); tS.holes.push(rr(8.6, 5.9, .5, T.Path)); add(tuer, extr(tS, .5, .08), MAT.stahl, 0, 4.98, 0); const glasT = add(tuer, new T.PlaneGeometry(8.9, 6.2), new T.MeshPhysicalMaterial({ color: 0x2a1408, transparent: true, opacity: .2, roughness: .05, clearcoat: 1, depthWrite: false, side: T.DoubleSide }), 0, 4.98, .3, { cast: false });
  add(tuer, box(9.6, .42, .42, .2), MAT.stahlMatt, 0, 9.05, 1.35); for (const x of [-4.2, 4.2]) add(tuer, box(.35, .35, 1, .1), MAT.gold, x, 9.05, .9);
  // Gasbrenner
  const flM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 1 } }, vertexShader: 'varying float h; void main(){h=position.y; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying float h; uniform float k; void main(){ vec3 c=mix(vec3(.15,.5,2.4),vec3(1.6,.55,.2),smoothstep(.25,.75,h)); gl_FragColor=vec4(c*k*(1.-h*.7),1.);} ' });
  const flG = xf(new T.ConeGeometry(.17, 1, 8, 4, true), 0, .5), flammen = [TOPF, PFANNE].map(p => { const g = group(S, p.x, 0, p.z); add(g, cyl(1.3, 1.45, .3, 32), MAT.schwarz, 0, .22, 0); add(g, cyl(.8, .9, .2, 28), MAT.stahlMatt, 0, .42, 0); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; add(g, box(2.2, .18, .22, .06), MAT.schwarz, Math.cos(a) * 1.9, .5, Math.sin(a) * 1.9, { r: [0, -a, 0] }); } return inst(g, flG, flM, 24, { cast: false, recv: false }); });
  // Dunstabzug
  const haube = new T.Shape(); haube.moveTo(-6.4, 0); haube.lineTo(6.4, 0); haube.lineTo(6.4, 1.3); haube.lineTo(2.4, 5); haube.lineTo(2.4, 16); haube.lineTo(-2.4, 16); haube.lineTo(-2.4, 5); haube.lineTo(-6.4, 1.3); add(S, extr(haube, 6.2, .12), mat(0xf4e8d2, { rough: .45, clear: .3 }), HERD, 13.2, -6.4); add(S, box(13.4, .7, 7.2, .15), MAT.gold, HERD, 13.3, -3);

  // ── Fenster mit Winternacht ──
  const nacht = canvasTex(1024, 1024, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#0b1740'); d.addColorStop(.6, '#35508f'); d.addColorStop(1, '#8fa5d0'); g.fillStyle = d; g.fillRect(0, 0, w, h); const r = rng(4);
    for (let i = 0; i < 130; i++) { g.globalAlpha = r(); g.fillStyle = '#fff'; g.beginPath(); g.arc(r() * w, r() * h * .55, r() * 2.4, 0, TAU); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#fff7dc'; g.shadowColor = '#cfe0ff'; g.shadowBlur = 90; g.beginPath(); g.arc(760, 200, 62, 0, TAU); g.fill(); g.shadowBlur = 0;
    for (const [y, c, a] of [[620, '#5f78b0', 90], [720, '#8ea6d4', 60], [830, '#dbe6fa', 36]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 150 + y) * a * .6 + Math.sin(x / 57 + y * 2) * a * .25); g.lineTo(w, h); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = r() * w, y = 760 + r() * 130, s = 28 + r() * 40; g.fillStyle = '#28446a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x, y - s * 1.9 + k * s * .5); g.lineTo(x - s * (.35 + k * .16), y - s + k * s * .5); g.lineTo(x + s * (.35 + k * .16), y - s + k * s * .5); g.fill(); } }
    for (const [x, y, s] of [[230, 800, 1], [390, 835, 1.2], [610, 815, .9]]) { g.fillStyle = '#513526'; g.fillRect(x, y, 90 * s, 58 * s); g.fillStyle = '#eef4ff'; g.beginPath(); g.moveTo(x - 14 * s, y + 4); g.lineTo(x + 45 * s, y - 46 * s); g.lineTo(x + 104 * s, y + 4); g.fill(); g.fillStyle = '#ffc85a'; g.shadowColor = '#ffb030'; g.shadowBlur = 26; for (const q of [16, 56]) g.fillRect(x + q * s, y + 20 * s, 19 * s, 20 * s); g.shadowBlur = 0; }
  });
  const holzW = mat(0xfaf1e0, { rough: .4, clear: .3 }), schneeM = mat(0xf4f8ff, { rough: .75, sheen: 0xaaccff });
  const fenster = (x, y, w, h) => {
    const g = group(S, x, y, -6.4); const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: nacht, fog: false })); p.position.z = .03; g.add(p);
    const f = rr(w + 1.4, h + 1.4, .2); f.holes.push(rr(w, h, .05, T.Path)); add(g, extr(f, .5, .08), holzW); add(g, box(.3, h, .3, .08), holzW, 0, 0, .2); add(g, box(w, .3, .3, .08), holzW, 0, h * .12, .2); add(g, box(w + 2.4, .45, 1.7, .15), holzW, 0, -h / 2 - .75, .75);
    const sch = add(g, box(w - .1, .7, .3, .15), schneeM, 0, -h / 2 + .3, .18); sch.scale.y = 1.2; for (const s of [-1, 1]) add(g, ball(.8, 16, 12), schneeM, s * (w / 2 - .7), -h / 2 + .3, .1, { cast: false }).scale.set(1.3, .9, .3);
    return particles(g, 70, { kind: 'fall', area: [w - .3, h - .3, .1], size: .13, speed: .09, color: 0xffffff, gain: 1.2, at: [0, 0, .15], seed: x | 0 });
  };
  const flocken = [fenster(4, 15.4, 9.4, 9), fenster(38, 8.5, 10, 15)];
  // Lichterkette
  const kette = (x0, x1, y, durch, n, z = -5.6) => { const pts = []; const b = Math.round((x1 - x0) / 7); for (let i = 0; i <= b * 10; i++) { const u = i / (b * 10); pts.push(V(lerp(x0, x1, u), y - Math.abs(Math.sin(u * b * PI)) * durch, z)); } const c = new T.CatmullRomCurve3(pts); add(S, new T.TubeGeometry(c, b * 20, .05, 5), mat(0x20351f), 0, 0, 0, { cast: false }); const B = inst(S, xf(ball(.2, 10, 8), 0, -.2, 0, 0, 0, 0, [.8, 1.25, .8]), glow(0xffffff, 1), n, { cast: false, recv: false }), F = [0xffb347, 0xff5a3c, 0xffd98a, 0x7fd67a].map(q => new T.Color(q)); for (let i = 0; i < n; i++) { const p = c.getPointAt((i + .5) / n); B.put(i, p.x, p.y, p.z, 0, 0, Math.sin(i * 7) * .4); } B.done(); B.tick = t => { for (let i = 0; i < n; i++) B.setColorAt(i, _c.copy(F[i % 4]).multiplyScalar(2.2 + 1.5 * Math.sin(t * 2 + i * 2.1))); B.instanceColor.needsUpdate = true; }; return B; };
  const _c = new T.Color(); const ketten = [kette(-6.8, 29, 21.6, 1.5, 34)];

  // ── Regal mit Vorräten ──
  const regal = group(S, 18.5, 9.6, -4.9); for (const y of [0, 5.6]) { add(regal, box(15, .5, 3, .12), platteM, 0, y, 0); for (const x of [-5.6, 5.6]) add(regal, box(.3, 1.4, 2.2, .1), MAT.gold, x, y - .85, -.2); }
  const glasG = lathe([[0, 0], [1.05, 0], [1.2, .15], [1.2, 2.5], [1, 2.85], [1, 3.05]], 32), deckel = lathe([[0, .7], [.25, .68], [.3, .5], [.2, .4], [1.1, .35], [1.12, 0], [0, 0]].reverse(), 28);
  const glasMit = (x, y, m, geo, n, s) => { const g = group(regal, x, y + .25, 0), r = rng(x * 9 | 0); add(g, glasG, MAT.glas, 0, 0, 0, { cast: false }); add(g, deckel, platteM, 0, 3, 0); add(g, cyl(.95, .95, 1.6, 24), m, 0, .9, 0); const I = inst(g, geo, m, n); for (let i = 0; i < n; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .82; I.put(i, Math.cos(a) * q, .25 + r() * 1.85, Math.sin(a) * q, r() * 6, r() * 6, r() * 6, s); } I.done(); };
  const HG = hoernliGeo(), nudM = mat(0xf2c063, { rough: .4, clear: .35 });
  glasMit(-5.6, 0, nudM, HG, 60, .62); glasMit(-2.6, 0, mat(0xb4462c, { rough: .6 }), ball(.17, 8, 6), 70, 1); glasMit(.4, 0, mat(0xf3ead8, { rough: .8 }), ball(.12, 6, 5), 60, 1); glasMit(3.4, 0, mat(0x55772e, { rough: .7 }), ball(.15, 8, 6), 70, 1);
  const buch = [[0xa82430, 4.1, .9], [0x2c5d7a, 3.6, .75], [0xe0a83c, 4.3, .8], [0x5b7a3d, 3.8, 1]]; let bx = 4.4; for (const [c, h, w] of buch) { add(regal, box(w, h, 2.3, .08), mat(c, { rough: .6 }), bx - .1 - 9.5, 5.85 + h / 2, 0); add(regal, box(w * .7, .12, .05, .02), MAT.gold, bx - 9.6, 5.85 + h * .75, 1.17); bx += w + .06; }
  // Lebkuchenhaus
  const lh = group(regal, .6, 5.85, .1), leb = mat(0xa35f2c, { rough: .85, bump: TEX.rau, bs: 1.5 }), zg = mat(0xffffff, { rough: .5 }); { const gi = new T.Shape(); gi.moveTo(-1.5, 0); gi.lineTo(1.5, 0); gi.lineTo(1.5, 1.7); gi.lineTo(0, 3.1); gi.lineTo(-1.5, 1.7); add(lh, extr(gi, 1.9, .05), leb, 0, 0, -.95); for (const s of [-1, 1]) { add(lh, box(2.5, .2, 2.7, .07), leb, s * .95, 2.42, 0, { r: [0, 0, -s * .75] }); add(lh, box(2.45, .13, 2.75, .06), zg, s * .98, 2.55, 0, { r: [0, 0, -s * .75] }); } add(lh, box(.7, 1.1, .1, .05), mat(0x6b3516, { rough: .8 }), 0, .55, 1.03); for (const x of [-.95, .95]) add(lh, box(.5, .5, .1, .04), glow(0xffb84a, 2.4), x, 1.25, 1.02, { cast: false }); const bm = [0xd02030, 0x2f8a4a, 0xf0b030].map(c => mat(c, { rough: .2, clear: 1 })); for (let i = 0; i < 8; i++) add(lh, ball(.13, 10, 8), bm[i % 3], (i < 4 ? -1 : 1) * (.3 + (i % 4) * .4), 2.85 - (i % 4) * .37, 1.35); }
  const poinRot = mat(0xc4121f, { rough: .5, side: T.DoubleSide }), poinGr = mat(0x24542e, { rough: .5, side: T.DoubleSide });
  const blatt = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.5, .75, 0, 1.9); s.quadraticCurveTo(-.5, .75, 0, 0); const g = new T.ShapeGeometry(s, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.18 * p.getY(i) ** 2 + Math.abs(p.getX(i)) * .5); g.computeVertexNormals(); return g; })();
  const stern = (P, x, y, z, s = 1) => { const g = group(P, x, y, z); g.scale.setScalar(s); add(g, lathe([[0, 0], [.95, 0], [1.3, 2], [1.42, 2.05], [1.42, 2.35], [1.1, 2.35], [0, 2.1]], 30), mat(0xd6a243, { rough: .35, metal: .7 })); const R = inst(g, blatt, poinRot, 27), G = inst(g, blatt, poinGr, 14); const o = new T.Object3D(), r = rng(3); for (let k = 0; k < 3; k++) { const h = group(g, [-.8, .9, .1][k], 3 + k * .3, [.4, .3, -.4][k]); h.updateMatrix(); for (let i = 0; i < 9; i++) { o.position.copy(h.position); o.rotation.set(0, 0, 0); o.rotation.order = 'YXZ'; o.rotation.y = i / 9 * TAU + (i % 2) * .2; o.rotation.x = i % 2 ? .85 : 1.25; o.scale.setScalar(i % 2 ? .75 : 1); o.updateMatrix(); R.setMatrixAt(k * 9 + i, o.matrix); } add(g, ball(.17, 10, 8), MAT.gold, h.position.x, h.position.y + .12, h.position.z); } for (let i = 0; i < 14; i++) { o.position.set(0, 2.5, 0); o.rotation.order = 'YXZ'; o.rotation.set(1.2 + r() * .4, i / 14 * TAU, 0); o.scale.setScalar(1.25); o.updateMatrix(); G.setMatrixAt(i, o.matrix); } return g; };
  stern(regal, 5.4, 5.85, .1, .8); stern(S, 24.2, 0, 1.8, 1);
  // Leiste mit Kellen, zwei Kochmützen für zwei Köche
  add(S, xf(cyl(.13, .13, 10, 12), 0, 0, 0, 0, 0, PI / 2), MAT.gold, 5, 8.9, -5.7);
  const kelle = [xf(cyl(.09, .09, 4, 10), 0, -2, 0), xf(new T.SphereGeometry(.75, 20, 12, 0, TAU, PI / 2, PI / 2), 0, -4, .5)], wender = [xf(cyl(.09, .09, 3.6, 10), 0, -1.8, 0), xf(box(1.2, 1.7, .1, .05), 0, -4.3)]; const kM = MAT.stahl.clone(); kM.side = T.DoubleSide;
  add(S, merge(kelle), kM, 1.4, 8.8, -5.4); add(S, merge(wender), kM, 3.2, 8.8, -5.5, { r: [0, 0, .04] });
  const stoffM = mat(0xfffaf0, { rough: .85, sheen: 0xffffff }); const muetze = (x, a) => { const g = group(S, x, 7, -5); g.rotation.set(.25, 0, a); add(g, cyl(1.25, 1.2, 1.3, 36), stoffM); for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; add(g, ball(.85, 16, 12), stoffM, Math.cos(q) * .95, 1.25 + (i % 2) * .12, Math.sin(q) * .95); } add(g, ball(1.15, 18, 12), stoffM, 0, 1.55, 0); add(g, new T.TorusGeometry(1.24, .07, 8, 40), poinRot, 0, -.3, 0, { r: [PI / 2, 0, 0] }); }; muetze(5.9, .1); muetze(8.6, -.12);
  // Adventskranz-Ecke, Kräuter, Ölflasche
  add(S, lathe([[0, 0], [.8, 0], [.85, .2], [.85, 3], [.32, 4], [.3, 5], [.4, 5.1], [.4, 5.35], [0, 5.35]], 32), new T.MeshPhysicalMaterial({ color: 0xc99a1c, roughness: .08, transparent: true, opacity: .8, clearcoat: 1 }), -6.6, 0, -4.2);
  { const g = group(S, 1.5, 0, -4.6); add(g, lathe([[0, 0], [.9, 0], [1.15, 1.7], [1.25, 1.7], [1.25, 2], [0, 1.9]], 28), mat(0xb8552f, { rough: .8 })); const L = inst(g, xf(ball(.3, 8, 6), 0, .25, 0, 0, 0, 0, [.8, 1, .25]), mat(0x4a8a32, { rough: .55 }), 90), r = rng(17); for (let i = 0; i < 90; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 1.35, h = 2.1 + r() * 1.7; L.put(i, Math.cos(a) * q, h, Math.sin(a) * q, r() * 2 - 1, r() * 6, r() * 2 - 1, .8 + r() * .6); } L.done(); }

  // ── Topf ──
  const topf = group(S, TOPF.x, TOPF.y + .05, TOPF.z), emaille = mat(0xb01e28, { rough: .2, clear: 1 });
  add(topf, lathe([[0, 0], [2.4, 0], [2.65, .2], [2.7, 3.3], [2.82, 3.4], [2.82, 3.55], [2.7, 3.62]], 64), emaille); add(topf, lathe([[2.72, 3.62], [2.55, 3.55], [2.5, .3], [2.3, .15], [0, .15]], 64), mat(0xf6ecd8, { rough: .3, clear: .6, side: T.DoubleSide }));
  for (const s of [-1, 1]) add(topf, tube([[s * 2.6, 2.6, -.8], [s * 3.4, 2.75, -.7], [s * 3.6, 2.8, 0], [s * 3.4, 2.75, .7], [s * 2.6, 2.6, .8]], .2, 30, 12), MAT.gold);
  const deckelT = group(S); add(deckelT, lathe([[0, .75], [1.2, .6], [2.4, .25], [2.78, .1], [2.8, 0], [2.5, 0]], 56), Object.assign(emaille.clone(), { side: T.DoubleSide })); add(deckelT, lathe([[0, 1.45], [.35, 1.4], [.42, 1.15], [.2, .95], [.2, .7]].reverse(), 24), MAT.gold);
  const wasserU = { t: { value: 0 } }, wasserM = new T.MeshPhysicalMaterial({ color: 0xe9d9a8, roughness: .08, transparent: true, opacity: .62, clearcoat: 1 }); wasserM.onBeforeCompile = s => { s.uniforms.t = wasserU.t; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float t; float wh(vec2 p){return .06*sin(p.x*4.+t*7.)+.05*sin(p.y*5.-t*8.+p.x*2.)+.04*sin((p.x+p.y)*7.+t*11.);}').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(-(wh(position.xz+vec2(.05,0.))-wh(position.xz))/.05,1.,-(wh(position.xz+vec2(0.,.05))-wh(position.xz))/.05));').replace('#include <begin_vertex>', 'vec3 transformed=position+vec3(0.,wh(position.xz),0.);'); };
  const wg = new T.PlaneGeometry(5, 5, 30, 30); xf(wg, 0, 0, 0, -PI / 2); { const p = wg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 2.5, z = p.getZ(i) / 2.5; p.setXYZ(i, x * Math.sqrt(1 - z * z / 2) * 2.5, 0, z * Math.sqrt(1 - x * x / 2) * 2.5); } } add(topf, wg, wasserM, 0, 2.85, 0, { cast: false });
  const blasen = inst(topf, new T.SphereGeometry(.17, 12, 8, 0, TAU, 0, PI / 2), new T.MeshPhysicalMaterial({ color: 0xfff6dc, roughness: .05, transparent: true, opacity: .5, clearcoat: 1 }), 46, { cast: false });
  const loeffel = group(S); add(loeffel, cyl(.13, .17, 7, 12), platteM, 0, 3.8, 0); add(loeffel, ball(.62, 20, 14), platteM, 0, 0, 0).scale.set(1, 1.35, .35);

  // ── Hörnli-Beutel ──
  const tuete = group(S); { const lab = canvasTex(512, 700, (g, w, h) => { g.fillStyle = '#f2e3c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3202a'; g.fillRect(0, 210, w, 250); g.fillStyle = '#fff4dc'; g.textAlign = 'center'; g.font = '132px "Berkshire Swash"'; g.fillText('Hörnli', w / 2, 370); g.font = '700 50px Caveat'; g.fillText('350 g', w / 2, 432); g.fillStyle = '#b3202a'; g.font = '700 58px Caveat'; g.fillText('aus Hartweizen', w / 2, 560); }); const p = mat(0xf2e3c4, { rough: .85, bump: TEX.papierBump, bs: 1 }), f = mat(0xffffff, { map: lab, rough: .8 }); const offen = new T.MeshBasicMaterial({ visible: false }), dunkel = mat(0xb08a5c, { rough: .95, side: T.BackSide }); add(tuete, new T.BoxGeometry(3, 4.2, 1.7), [p, p, offen, p, f, f]); add(tuete, new T.BoxGeometry(2.94, 4.14, 1.64), [dunkel, dunkel, offen, dunkel, dunkel, dunkel], 0, 0, 0, { cast: false }); const kl = p.clone(); kl.side = T.DoubleSide; for (const s of [-1, 1]) { const g = new T.PlaneGeometry(3, .7); xf(g, 0, .35); add(tuete, g, kl, 0, 2.1, s * .85, { r: [s * .75, 0, 0] }); } }
  const imBeutel = inst(tuete, HG, nudM, 60), ibD = (() => { const r = rng(55); return Array.from({ length: 60 }, () => [(r() - .5) * 2.2, -1.7 + r() * 2.9, (r() - .5) * 1, r() * 6, r() * 6]); })();
  // Giesshaltung des Beutels: Achse zur Öffnung und quer dazu
  const BT = { x: TOPF.x + 3.1, y: 8.5, z: .4, w: 2.1 }, beutelP = (q, l) => [BT.x + Math.cos(BT.w) * q - Math.sin(BT.w) * l, BT.y + Math.sin(BT.w) * q + Math.cos(BT.w) * l];

  // ── Schneidebrett, Messer ──
  const brettT = canvasTex(1024, 512, woodDraw('#d8a868', '#a06c34', '#f2cf98', 4, 77)); { const s = rr(9.4, 6.4, .8); const loch = new T.Path(); loch.absarc(4, 2.4, .35, 0, TAU); s.holes.push(loch); const g = extr(s, .34, .1); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 10 + .5, uv.getY(i) / 7 + .5); add(S, g, mat(0xffffff, { map: brettT, rough: .6, bump: brettT, bs: .6 }), BRETT, .1, .8, { r: [-PI / 2, 0, 0] }); }
  const BY = .55; const messer = group(S); { const k = new T.Shape(); k.moveTo(0, 0); k.lineTo(4.4, 0); k.quadraticCurveTo(5.4, .5, 5.7, 1.35); k.lineTo(0, 1.35); add(messer, extr(k, .03, .03, 1), MAT.stahl); add(messer, box(2.9, .75, .42, .2), mat(0x3a2013, { rough: .4, clear: .5 }), -1.55, .95, 0); for (const x of [-2.4, -1.5, -.7]) add(messer, xf(cyl(.09, .09, .46, 12), 0, 0, 0, PI / 2), MAT.gold, x, .95, 0); }
  // Schinken: Würfel, die vor dem Schnitt als Block aneinander liegen
  const schM = mat(0xffffff, { rough: .5, clear: .28 }); // Fleischmaserung, Fettrand und Schwarte laufen durch den ganzen Block
  schM.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 blk; varying vec3 hp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nhp=position+blk;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 hp; ${GLSL_NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      vec2 a=hp.xz*vec2(1.1,1.7)+hp.y*vec2(1.9,-1.3); float m=fbm(a*1.7), ad=1.-smoothstep(.0,.055,abs(fbm(a*1.25+7.)-.47)), fein=vn(hp.xy*26.+hp.z*19.);
      vec3 fl=mix(vec3(.74,.31,.28),vec3(.90,.50,.44),smoothstep(.25,.7,m)); fl=mix(fl,vec3(.95,.74,.66),ad*.6*smoothstep(.3,.6,vn(a*2.+3.))); fl*=.9+.2*fein;
      float rd=hp.z+.05*sin(hp.x*1.7)+.035*(vn(hp.xz*5.+hp.y*4.)-.5); fl=mix(vec3(.93,.76,.60),fl,smoothstep(.07,.13,rd)); fl=mix(vec3(.36,.13,.05),fl,smoothstep(.012,.035,rd));
      diffuseColor.rgb*=fl;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=.42+.3*vn(hp.xz*15.+hp.y*11.);'); }, zwM = mat(0xffffff, { rough: .3, clear: .7 });
  const schN = 7 * 4 * 2, zwN = 64, ham = inst(S, box(.558, .558, .558, .022, 2), schM, schN), zw = inst(S, box(.3, .22, .34, .05, 1), zwM, zwN);
  { const a = new Float32Array(schN * 3); for (let i = 0; i < schN; i++) a.set([(i % 7 + .5) * .56, (Math.floor(i / 28) + .5) * .56, (Math.floor(i / 7) % 4 + .5) * .56], i * 3); ham.geometry.setAttribute('blk', new T.InstancedBufferAttribute(a, 3)); }
  const zwiebel = group(S, BRETT + 1.9, BY, 1); { const g = new T.SphereGeometry(1.15, 40, 20, 0, TAU, 0, PI / 2); add(zwiebel, g, mat(0xf0e8c8, { rough: .24, clear: .8, sheen: 0xe8f0c0 })).scale.set(1.15, .95, 1); }
  { const g = lathe([[0, 2.55], [.12, 2.5], [.15, 2.2], [.6, 1.95], [1.15, 1.2], [1.05, .5], [.5, .08], [0, 0]].reverse(), 32), zm = mat(0xc58a4a, { rough: .28, clear: .7 }); add(S, g, zm, 2, 0, 4); add(S, g, zm, 3.9, 0, 3.1, { r: [0, 1, .2] }).scale.setScalar(.85); }

  // ── Pfanne ──
  const pfanne = group(S, PFANNE.x, PFANNE.y + .05, PFANNE.z); add(pfanne, lathe([[0, 0], [2.4, 0], [3, 1], [3.1, 1.05], [3.02, 1.1], [2.9, 1], [2.32, .14], [0, .14]], 60), Object.assign(MAT.schwarz.clone(), { side: T.DoubleSide, roughness: .35 })); add(pfanne, box(.7, .32, 4.6, .15), platteM, .35, 1.25, 5.1, { r: [.1, .07, 0] }); add(pfanne, box(.5, .2, 1, .08), MAT.stahl, .12, 1.02, 3.2);
  const butter = add(pfanne, cyl(2.15, 2.15, .04, 40), new T.MeshPhysicalMaterial({ color: 0xf0b840, transparent: true, opacity: .55, roughness: .05, clearcoat: 1 }), 0, .17, 0, { cast: false });

  // ── Schüssel, Eier, Rahm, Milch, Schwingbesen ──
  const schuessel = group(S); add(schuessel, lathe([[0, 0], [1.3, 0], [1.35, .25], [2.2, .9], [2.95, 2.4], [3.12, 2.45], [3.08, 2.58], [2.9, 2.55], [2.05, 1.05], [1.1, .45], [0, .4]], 64), mat(0x4f8791, { rough: .22, clear: .9, side: T.DoubleSide })); add(schuessel, new T.TorusGeometry(2.66, .06, 8, 60), poinRot, 0, 1.85, 0, { r: [PI / 2, 0, 0] });
  const rahmM = mat(0xfff0cf, { rough: .2, clear: .7 }), gussM = mat(0xfbe3a4, { rough: .2, clear: .7 }), gussF = new T.Color(0xfff3d8), gelb = new T.Color(0xf9dc92);
  const inhaltM = mat(0xf0dfba, { rough: .25, clear: .5 }), wirbelU = { t: { value: 0 }, k: { value: 0 }, g: { value: 0 } }; inhaltM.onBeforeCompile = s => { Object.assign(s.uniforms, wirbelU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 lp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nlp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 lp; uniform float t,k,g;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat rr=length(lp.xz); float an=atan(lp.z,lp.x); float sp=sin(an*3.+rr*5.-t*9.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.98,.62,.12),(smoothstep(.1,.9,sp)*k*.65)*(1.-g)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.72,.32),g);').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(cos(an),0.,sin(an))*sp*.12*k);'); };
  // Der Spiegel bleibt beim Kippen waagrecht und endet genau an der Innenwand
  const SI = y => y < .4 || y > 2.56 ? 0 : y < .45 ? (y - .4) * 22 : y < 1.05 ? lerp(1.1, 2.05, (y - .45) / .6) : lerp(2.05, 2.9, (y - 1.05) / 1.5);
  const SEG = 64, spG = new T.BufferGeometry(), spP = new Float32Array((SEG + 1) * 3), spN = new Float32Array((SEG + 1) * 3); { const ix = []; for (let i = 0; i < SEG; i++) ix.push(0, 1 + (i + 1) % SEG, 1 + i); spG.setIndex(ix); spG.setAttribute('position', new T.BufferAttribute(spP, 3)); spG.setAttribute('normal', new T.BufferAttribute(spN, 3)); }
  inhaltM.side = T.DoubleSide; const inhalt = add(schuessel, spG, inhaltM, 0, 0, 0, { cast: false }); inhalt.frustumCulled = false;
  const proben = (() => { const r = rng(808), A = []; while (A.length < 1800) { const x = r() * 6 - 3, y = .4 + r() * 2.16, z = r() * 6 - 3; if (Math.hypot(x, z) < SI(y)) A.push([x, y]); } return A; })(), VOLL = proben.filter(p => p[1] < 1.85).length, KIPP = 1.35;
  const projektion = w => proben.map(p => p[0] * Math.sin(w) + p[1] * Math.cos(w)).sort((a, b) => a - b);
  const kipp = k => KIPP * (.16 * sm(seg(k, 41.2, 41.6)) + .84 * lerp(seg(k, 41.4, 43), sm(seg(k, 41.4, 43)), .5)), rest = k => { const w = kipp(k), h = -2.9 * Math.sin(w) + 2.55 * Math.cos(w), P = projektion(w); let n = 0; while (n < P.length && P[n] < h) n++; return Math.min(VOLL, n); };
  const RESTE = Array.from({ length: 96 }, (_, i) => rest(41.2 + i / 95 * 1.8) / VOLL), restK = k => { const q = clamp((k - 41.2) / 1.8) * 95, i = Math.min(94, Math.floor(q)); return lerp(RESTE[i], RESTE[i + 1], q - i); };
  const G0 = 41.2 + RESTE.findIndex(v => v < .99) / 95 * 1.8, G1 = 41.2 + RESTE.findIndex(v => v < .02) / 95 * 1.8;
  const spiegel = (w, h) => {
    const s = Math.sin(w), c = Math.cos(w), drinnen = (a, b) => { const x = s * h + c * a, y = c * h - s * a; return Math.hypot(x, b) < SI(y); }; let a0 = 9, a1 = -9; for (let a = -4; a <= 4; a += .04) if (drinnen(a, 0)) { a0 = Math.min(a0, a); a1 = Math.max(a1, a); }
    if (a1 <= a0) return false; const m = (a0 + a1) / 2; for (let i = 0; i <= SEG; i++) { let a = m, b = 0; if (i) { const q = i / SEG * TAU, ca = Math.cos(q), sa = Math.sin(q); let lo = 0, hi = 6; for (let j = 0; j < 14; j++) { const v = (lo + hi) / 2; drinnen(m + ca * v, sa * v) ? lo = v : hi = v; } a = m + ca * (lo + .012); b = sa * (lo + .012); } spP[i * 3] = s * h + c * a; spP[i * 3 + 1] = c * h - s * a; spP[i * 3 + 2] = b; spN[i * 3] = s; spN[i * 3 + 1] = c; spN[i * 3 + 2] = 0; }
    spG.attributes.position.needsUpdate = spG.attributes.normal.needsUpdate = true; return true;
  };
  const dotter = [0, 1].map(() => add(S, ball(.48, 24, 16), mat(0xffa51e, { rough: .12, clear: 1 }))); dotter.forEach(d => d.scale.set(1, .72, 1));
  const eiM = mat(0xe8b48a, { rough: .5, sheen: 0xffffff }), eiI = mat(0xfffaf0, { rough: .5, side: T.BackSide });
  const eiH = [1, -1].map(s => { const N = 40, M = 12, p = [], ix = []; for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) { const a = j / N * TAU, zz = .1 * (Math.abs((j * 5 / N * 2) % 2 - 1) - .5), e = lerp(0, PI / 2 + zz * s * -1, i / M), r = Math.sin(e) * .68, y = Math.cos(e) * (s > 0 ? .95 : .78) * s; p.push(Math.cos(a) * r, y, Math.sin(a) * r); } for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const q = i * (N + 1) + j, w = q + N + 1; s > 0 ? ix.push(q, q + 1, w, w, q + 1, w + 1) : ix.push(q, w, q + 1, w, w + 1, q + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; });
  const eier = [0, 1].map(() => { const g = group(S), a = group(g), b = group(g); add(a, eiH[0], eiM); add(a, eiH[0], eiI); add(b, eiH[1], eiM); add(b, eiH[1], eiI); return { g, a, b }; });
  const krug = group(S); add(krug, lathe([[0, 0], [1.2, 0], [1.45, .5], [1.35, 1.8], [1, 2.6], [1.2, 3.2], [1.1, 3.2], [.9, 2.6], [1.2, 1.7], [0, .3]], 48), Object.assign(MAT.keramik.clone(), { side: T.DoubleSide })); add(krug, tube([[1.05, 2.8, 0], [2, 2.7, 0], [2.1, 1.6, 0], [1.4, .9, 0]], .18, 30, 12), MAT.keramik); add(krug, cyl(1.02, 1, .04, 40), rahmM, 0, 2.72, 0); { const e = canvasTex(256, 128, g => { g.fillStyle = '#b3202a'; g.font = '84px "Berkshire Swash"'; g.textAlign = 'center'; g.fillText('Rahm', 128, 88); }); const q = add(krug, new T.CylinderGeometry(1.47, 1.5, 1, 24, 1, true, -.6, 1.2), new T.MeshStandardMaterial({ map: e, transparent: true, roughness: .4 }), 0, 1, 0, { cast: false }); q.scale.set(1, 1, 1); }
  const milch = group(S); add(milch, lathe([[0, 0], [.95, 0], [1, .15], [1, 2.6], [.5, 3.6], [.5, 4.2], [.58, 4.25], [.58, 4.5], [.45, 4.5]], 40), new T.MeshPhysicalMaterial({ color: 0xfdfcf6, roughness: .12, clearcoat: 1 }));
  const strahlR = stream(S, rahmM, .3), strahlM = stream(S, mat(0xffffff, { rough: .15, clear: .8 }), .24), strahlG = stream(S, gussM, .46);
  const besen = group(S); { add(besen, cyl(.2, .26, 3, 16), platteM, 0, 5, 0); add(besen, cyl(.24, .24, .5, 16), MAT.gold, 0, 3.4, 0); const L = []; for (let i = 0; i < 7; i++) { const a = i / 7 * PI; L.push(xf(tube([[-.15, 3.2, 0], [-.62, 1.9, 0], [-.95, .8, 0], [-.55, .08, 0], [0, -.08, 0], [.55, .08, 0], [.95, .8, 0], [.62, 1.9, 0], [.15, 3.2, 0]], .035, 36, 5), 0, 0, 0, 0, a)); } add(besen, merge(L), MAT.stahl); }

  // ── Gratinform ──
  const form = group(S), LX = 7.1, LZ = 4.7, glut = mat(0xa8212b, { rough: .2, clear: 1 }), innen = mat(0xfaf0dc, { rough: .28, clear: .7 });
  { const a = rr(8, 5.6, 1.15); a.holes.push(rr(LX + .12, LZ + .12, .85, T.Path)); add(form, extr(a, 1.95, .1, 4), glut, 0, .1, 0, { r: [-PI / 2, 0, 0] }); const b = rr(LX + .14, LZ + .14, .86); b.holes.push(rr(LX, LZ, .8, T.Path)); add(form, extr(b, 1.98, .02), innen, 0, .1, 0, { r: [-PI / 2, 0, 0] }); add(form, extr(rr(7.9, 5.5, 1.1), .12, .08), glut, 0, .1, 0, { r: [-PI / 2, 0, 0] }); add(form, extr(rr(LX, LZ, .8), .02, 0), innen, 0, .32, 0, { r: [-PI / 2, 0, 0] }); for (const s of [-1, 1]) add(form, tube([[s * 3.9, 1.65, -1.3], [s * 4.75, 1.72, -1.05], [s * 4.95, 1.74, 0], [s * 4.75, 1.72, 1.05], [s * 3.9, 1.65, 1.3]], .24, 36, 12), glut).scale.y = 1; }
  // Ausschnitt für die Portion
  const CUT = { x0: .35, x1: 3.45, z0: .25, z1: 2.25 }, CM = V((CUT.x0 + CUT.x1) / 2, 0, (CUT.z0 + CUT.z1) / 2);
  const drin = (x, z) => x > CUT.x0 && z > CUT.z0;
  const HG0 = HG;
  // Höhenfeld der Käsekruste
  const N2 = (() => { const p = new Float32Array(4096), r = rng(99); for (let i = 0; i < 4096; i++) p[i] = r(); return (x, y) => { const X = Math.floor(x), Y = Math.floor(y); let fx = x - X, fy = y - Y; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const q = (a, b) => p[((a & 63) * 64 + (b & 63))]; return lerp(lerp(q(X, Y), q(X + 1, Y), fx), lerp(q(X, Y + 1), q(X + 1, Y + 1), fx), fy); }; })();
  const kH = (x, z) => { const e = Math.max(Math.abs(x) / (LX / 2), Math.abs(z) / (LZ / 2)); return 1.86 + (N2(x * 1.9 + 20, z * 1.9 + 20) - .5) * .3 + (N2(x * 4.2 + 9, z * 4.2 + 4) - .5) * .13 - .22 * Math.pow(e, 7); };
  const flaeche = (nx, nz, h) => { const g = new T.PlaneGeometry(2, 2, nx, nz); xf(g, 0, 0, 0, -PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const X = x * Math.sqrt(1 - .13 * z ** 8) * LX / 2, Z = z * Math.sqrt(1 - .2 * x ** 8) * LZ / 2; p.setXYZ(i, X, h(X, Z), Z); } g.computeVertexNormals(); return g; };
  const kU = { bake: { value: 0 }, cut: { value: 0 }, t: { value: 0 }, blub: { value: 0 } };
  const krusteM = inv => { const m = mat(0xffffff, { rough: .4, clear: .55, side: T.DoubleSide }); m.onBeforeCompile = s => { Object.assign(s.uniforms, kU); const D = `if(cut>.5){ bool d=lp.x>${CUT.x0.toFixed(2)}+.05*sin(lp.z*9.)&&lp.z>${CUT.z0.toFixed(2)}+.05*sin(lp.x*8.); if(${inv ? '!d' : 'd'})discard; }`;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 lp; uniform float t,blub; ${GLSL_NOISE}`).replace('#include <begin_vertex>', '#include <begin_vertex>\nlp=position; if(blub>0.){ vec2 bq=position.xz*1.7,bc=floor(bq); float b0=h21(bc),bn=floor(t*(.5+b0*.5)+b0*7.),ph=fract(t*(.5+b0*.5)+b0*7.); vec2 bj=vec2(h21(bc+bn),h21(bc+bn+9.))*.3-.15; transformed.y+=blub*.2*smoothstep(.34,.0,length(fract(bq)-.5-bj))*sin(ph*3.1416)*step(.35,h21(bc*1.7+bn)); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 lp; uniform float bake,cut; float kr_; ${GLSL_NOISE}\nfloat hoch(vec2 p){vec2 q=mat2(.8,.6,-.6,.8)*p; return fbm(p*2.6)*.6+vn(q*8.)*.2+vn(q.yx*15.+3.)*.05;}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${D}`)
      .replace('#include <color_fragment>', `float n=fbm(lp.xz*1.5+4.), n2=fbm(lp.xz*5.2), ed=smoothstep(.72,1.,max(abs(lp.x)/3.55,abs(lp.z)/2.35)); float hh=(lp.y-1.75)*1.5; float br=smoothstep(.36,.95,(n*.9+n2*.5+ed*.26+hh*.55)*bake);
        vec3 roh=vec3(.98,.8,.4), gold=vec3(.93,.5,.1), braun=vec3(.47,.16,.03), dunkel=vec3(.2,.06,.015); vec3 c=mix(roh,gold,smoothstep(.05,.8,bake*(.55+n*.75))); c=mix(c,braun,br*.88); c=mix(c,dunkel,smoothstep(.74,1.,br)*smoothstep(.5,.72,n2)*.75); c=mix(c,vec3(1.,.84,.45),smoothstep(.6,.8,vn(lp.xz*6.+9.))*.3*(1.-br)); diffuseColor.rgb=c; kr_=br;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.3,.62,kr_)+.12*vn(lp.xz*17.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ float e=.035; float h0=hoch(lp.xz),hx=hoch(lp.xz+vec2(e,0.)),hz=hoch(lp.xz+vec2(0.,e)); vec3 g=vec3((hx-h0)/e,0.,(hz-h0)/e)*.24; normal=normalize(normal-faceDirection*(viewMatrix*vec4(g,0.)).xyz); }'); }; m.customProgramCacheKey = () => 'kruste' + inv; return m; };
  const krG = flaeche(MOBIL ? 72 : 110, MOBIL ? 50 : 76, kH), kruste = add(form, krG, krusteM(false));
  const gussTop = add(form, flaeche(48, 32, (x, z) => (N2(x * 1.6 + 5, z * 1.6 + 8) - .5) * .16 + .1 * Math.pow(Math.max(Math.abs(x) / LX, Math.abs(z) / LZ) * 2, 14)), mat(0xffdc92, { rough: .16, clear: .8, emissive: 0xb06a10, emissiveIntensity: .1 }), 0, .4, 0, { cast: false });
  // Masse unter der Kruste (L-Form, damit nach dem Herausnehmen ein echter Anschnitt bleibt)
  const masse = (() => { const s = new T.Shape(), X = LX / 2 - .06, Z = LZ / 2 - .06; s.moveTo(-X, -Z); s.lineTo(X, -Z); s.lineTo(X, CUT.z0 - .1); s.lineTo(CUT.x0 - .1, CUT.z0 - .1); s.lineTo(CUT.x0 - .1, Z); s.lineTo(-X, Z); return xf(extr(s, 1.15, .06), 0, 0, 0, PI / 2); })(); const masseM = mat(0xf8dfa6, { rough: .4, clear: .3, bump: TEX.rau, bs: 1.5 }); const mas = add(form, masse, masseM, 0, 1.38, 0);
  const portion = group(form); portion.matrixAutoUpdate = true; const krP = add(portion, krG, krusteM(true)); add(portion, box(CUT.x1 - CUT.x0 - .62, 1, CUT.z1 - CUT.z0 - .62, .2), mat(0xffdf9a, { rough: .35, clear: .5, emissive: 0xc07a20, emissiveIntensity: .12 }), CM.x, 1, CM.z);
  const mehr = inst(portion, HG0, nudM, 84); { const r = rng(404), w = CUT.x1 - CUT.x0 - .5, d = CUT.z1 - CUT.z0 - .5; for (let i = 0; i < 84; i++) { const s = i % 4, u = r() - .5, y = .52 + r() * 1.05; mehr.put(i, CM.x + (s < 2 ? u * w : (s - 2.5) * w), y, CM.z + (s < 2 ? (s - .5) * d : u * d), r() * 6, r() * 6, r() * 6, .95); } mehr.done(); }
  { // Schinken und Zwiebeln auch im Anschnitt der Portion
    const r = rng(77), w = CUT.x1 - CUT.x0 - .42, d = CUT.z1 - CUT.z0 - .42, pH = inst(portion, box(.5, .5, .5, .03, 2), schM, 15), pZ = inst(portion, box(.28, .2, .3, .05, 1), mat(0xf4e2b4, { rough: .3, clear: .7 }), 12), a = new Float32Array(45); for (let i = 0; i < 15; i++) a.set([r() * 3.6 + .3, r() * .9 + .1, r() * 1.4 + .5], i * 3); pH.geometry.setAttribute('blk', new T.InstancedBufferAttribute(a, 3));
    const ort = (i, n) => { const s = i % 3, u = (Math.floor(i / 3) + .5 + (r() - .5) * .5) / (n / 3) - .5, y = .72 + r() * .75; return [CM.x + (s ? (s - 1.5) * w : u * w), y, CM.z + (s ? u * d : d / 2)]; };
    for (let i = 0; i < 15; i++) { pH.put(i, ...ort(i, 15), r() * .9, r() * 6, r() * .9, .9 + r() * .15); pH.setColorAt(i, new T.Color(.88, .74, .58)); } for (let i = 0; i < 12; i++) pZ.put(i, ...ort(i, 12), r() * 6, r() * 6, r() * 6, 1); pH.done(); pZ.done(); }

  // Hörnli: Startplatz im Beutel, dann Topf, dann Form
  const HN = MOBIL ? 330 : 430, hoernli = inst(form, HG, nudM, HN), hd = (() => { const r = rng(1234), A = []; const nx = 11, nz = 7, lagen = Math.ceil(HN / 77); for (let i = 0; i < HN; i++) { const l = Math.floor(i / 77), k = i % 77, x = ((k % nx) + .5 + (r() - .5) * .8 + (l % 2) * .2) / nx * 2 - 1, z = (Math.floor(k / nx) + .5 + (r() - .5) * .8) / nz * 2 - 1; const a = r() * TAU, q = Math.sqrt(r()) * 2.05; A.push({ f: [clamp(x, -.95, .95) * (LX / 2 - .3), .5 + l / lagen * 1.33 + r() * .12, clamp(z, -.93, .93) * (LZ / 2 - .3)], fr: [r() * TAU, r() * TAU, r() * TAU], t: [Math.cos(a) * q, a, q], ta: 5.7 + i / HN * 2.6 + r() * .15, tb: 26.8 + i / HN * 3 + r() * .2, p: r() * TAU, r: r(), s: .92 + r() * .2, d: r() }); } return A; })();
  const F = [FORM.x, FORM.y, FORM.z], WL = 2.85 + TOPF.y + .05;
  // Käsestreifen
  const KN = MOBIL ? 420 : 680, streif = inst(form, xf(tube([[-.33, 0, 0], [-.12, .06, .05], [.12, .05, -.04], [.33, -.03, .03]], .046, 6, 5), 0, 0, 0, 0, 0, 0, [.78, .8, 1.35]), mat(0xffc840, { rough: .42, clear: .35 }), KN), kd = (() => { const r = rng(777); return Array.from({ length: KN }, (_, i) => { const u = i / KN; const w = .5 + .5 * Math.sin(u * PI * 5 - PI / 2), x = clamp((r() * 2 - 1) * .35 + (w * 2 - 1) * .72, -.94, .94) * (LX / 2 - .2), z = (r() * 2 - 1) * .92 * (LZ / 2 - .2); return { x, z, y: kH(x, z) + .02 + r() * .16, t: 44.4 + u * 4.3, r: [r() * TAU, (r() - .5) * .9, (r() - .5) * .9], s: .75 + r() * .5, w: (w * 2 - 1) }; }); })();
  const kaeseB = group(S); { const g = box(2.5, 3.2, 1.7, .16); add(kaeseB, g, mat(0xf6c552, { rough: .42, clear: .3 })); add(kaeseB, box(2.56, .3, 1.76, .1), mat(0xa8642c, { rough: .7 }), 0, 1.5, 0); }
  const reibe = group(S); { const lt = canvasTex(256, 384, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#444'; for (let y = 0; y < 11; y++) for (let x = 0; x < 7; x++) { g.beginPath(); g.ellipse(24 + x * 35 + (y % 2) * 16, 24 + y * 34, 11, 7, 0, 0, TAU); g.fill(); } }, { srgb: false }); const m = mat(0xd4d7da, { rough: .28, metal: 1, map: lt, bump: lt, bs: 4, side: T.DoubleSide }); add(reibe, box(3.4, 5, .12, .05), m); for (const x of [-1.75, 1.75]) add(reibe, cyl(.13, .13, 5.4, 10), MAT.stahl, x, 0, 0); add(reibe, tube([[-1.75, 2.6, 0], [-1.5, 3.7, 0], [0, 4, 0], [1.5, 3.7, 0], [1.75, 2.6, 0]], .17, 30, 10), poinRot); }

  // ── Uhr beim Backofen ──
  const uhr = group(S, HERD, 10.4, -6); add(uhr, xf(cyl(2, 2, .4, 56), 0, 0, 0, PI / 2), MAT.gold); const zb = canvasTex(512, 512, g => { g.fillStyle = '#fff6e2'; g.fillRect(0, 0, 512, 512); g.translate(256, 256); g.fillStyle = '#3a2417'; g.font = '700 74px Caveat'; g.textAlign = 'center'; for (let i = 1; i <= 12; i++) { const a = i / 6 * PI; g.fillText(i, Math.sin(a) * 190, -Math.cos(a) * 190 + 22); } }); add(uhr, new T.CircleGeometry(1.8, 48), mat(0xffffff, { map: zb, rough: .5 }), 0, 0, .22); const zM = group(uhr, 0, 0, .3), zH = group(uhr, 0, 0, .27); add(zM, box(.12, 1.5, .06, .02), MAT.schwarz, 0, .65, 0); add(zH, box(.17, 1, .06, .02), poinRot, 0, .42, 0);

  // ── Esstisch ──
  const tisch = group(S, TISCH.x, TISCH.y, TISCH.z);
  add(tisch, box(27, .9, 14.5, .3), platteM, 0, -.45, 0); for (const x of [-12, 12]) for (const z of [-5.8, 5.8]) add(tisch, cyl(.7, .45, 14.2, 20), platteM, x, -7.9, z);
  const stoff = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#9d1a26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f5e6c8'; g.lineWidth = 7; for (const y of [40, 472]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let i = 0; i < 4; i++) for (const y of [96, 416]) { g.save(); g.translate(64 + i * 128, y); for (let k = 0; k < 6; k++) { g.rotate(PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 30); g.moveTo(-8, 25); g.lineTo(0, 16); g.lineTo(8, 25); g.lineWidth = 4; g.stroke(); } g.restore(); } g.globalAlpha = .12; g.lineWidth = 1; g.strokeStyle = '#000'; for (let i = 0; i < 512; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } }, { rep: [4, 1] });
  { const g = new T.BoxGeometry(27.7, .1, 6.4, 1, 1, 1); add(tisch, g, mat(0xffffff, { map: stoff, rough: .9, sheen: 0xff9a80 }), 0, .04, -.6); }
  const teller = lathe([[0, .12], [1.7, .12], [2, .2], [2.85, .5], [3, .5], [2.95, .4], [2, .05], [1.6, 0], [0, 0]], 60), tellerM = Object.assign(MAT.keramik.clone(), { side: T.DoubleSide }), rand = new T.TorusGeometry(2.93, .045, 8, 70), PT = V(8.6, 0, 2.6);
  const besteck = (g, s) => { add(g, box(.22, .1, 3.4, .05), MAT.gold, 3.7 * s, .1, .4); if (s > 0) add(g, box(.42, .08, 1.7, .04), MAT.gold, 3.7, .1, -1.8); else { add(g, box(.56, .09, .5, .04), MAT.gold, -3.7, .1, -1.35); for (let i = 0; i < 4; i++) add(g, box(.075, .08, 1, .03), MAT.gold, -3.7 + (i - 1.5) * .16, .1, -2); } };
  for (const [x, z] of [[PT.x, PT.z], [-8.8, 2.8], [-8.4, -4.4], [8.2, -4.6]]) { const g = group(tisch, x, .02, z); add(g, teller, tellerM); add(g, rand, MAT.gold, 0, .5, 0, { r: [PI / 2, 0, 0] }); besteck(g, 1); besteck(g, -1); const w = group(tisch, x + 3.2 * (x > 0 ? .6 : 1), 0, z - 3.6 * (z > 0 ? .9 : .45)); add(w, lathe([[0, 0], [.9, 0], [.9, .06], [.12, .2], [.1, 1.7], [.6, 2.1], [.95, 2.9], [.85, 4], [.8, 4]], 36), MAT.glas, 0, 0, 0, { cast: false }); add(w, lathe([[0, 1.95], [.55, 2.15], [.86, 2.85], [.86, 3.05], [0, 3.05]], 32), mat(0x5a0414, { rough: .1, clear: 1, emissive: 0x4a0010, emissiveIntensity: .9 })); }
  // Kerzen und Tannengrün
  const kfM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u; uniform float t; void main(){u=uv; vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.); vec2 p=position.xy; p.x+=sin(t*7.+m.x)*.08*uv.y*uv.y; m.xy+=p; gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec2 u; void main(){ vec2 p=(u-.5)*2.; float y=u.y; float w=.55*pow(max(0.,y*1.15),.55)*pow(max(0.,1.-y),.9)*1.7; float f=smoothstep(w,w*.25,abs(p.x)); vec3 c=mix(vec3(6.,2.,.5),vec3(9.,5.5,2.2),1.-y); gl_FragColor=vec4(c*f,f);} ' });
  const kerze = (P, x, y, z, h, c = 0xfff1d8) => { const g = group(P, x, y, z); add(g, lathe([[0, 0], [1, 0], [1, .15], [.55, .3], [.55, .6], [.62, .6]], 28), MAT.gold); add(g, lathe([[0, .3], [.42, .3], [.42, h], [.34, h + .05], [.2, h - .05], [0, h - .05]], 26), mat(c, { rough: .5, emissive: 0xff7a20, emissiveIntensity: .12 })); add(g, cyl(.03, .03, .3, 6), MAT.schwarz, 0, h + .08, 0); const f = new T.Mesh(new T.PlaneGeometry(.75, 1.25), kfM); f.position.y = h + .72; f.frustumCulled = false; g.add(f); };
  kerze(tisch, -4.2, 0, -4.2, 4.2); kerze(tisch, -2.2, 0, -5.4, 5.4, 0xb3202a); kerze(tisch, 2.4, 0, -5.4, 4.8, 0xb3202a); kerze(tisch, 4.2, 0, -4.2, 3.6);
  const gruen = (P, liste) => { const I = inst(P, FIR, firMat, liste.length); liste.forEach((l, i) => I.put(i, ...l)); I.done(); return I; };
  { const r = rng(8), L = []; for (let i = 0; i < 16; i++) L.push([(r() - .5) * 2.4, .25 + r() * .3, -5.2 + (r() - .5) * 1, r() * 6, i % 2 ? PI + (r() - .5) * 1.1 : (r() - .5) * 1.1, .05, .62]); gruen(tisch, L); const kg = [mat(0xc01222, { rough: .15, metal: .5, clear: 1 }), MAT.gold]; for (let i = 0; i < 4; i++) add(tisch, ball(.36 + r() * .12, 22, 16), kg[i % 2], (i - 1.5) * .92, .44, -4 - (i % 2) * .35); }
  add(tisch, extr(rr(8.6, 6.2, 1), .12, .06), mat(0x7a4a24, { rough: .8 }), 0, .16, 1.6, { r: [-PI / 2, 0, 0] });
  // Stühle
  for (const x of [-6, 5]) { const g = group(tisch, x, 0, -9.4); for (const s of [-2.2, 2.2]) add(g, box(.6, 24, .6, .2), platteM, s, -3, 0); for (const y of [3.5, 6, 8.4]) add(g, box(4.6, 1.1, .4, .18), platteM, 0, y, 0); }

  // ── Christbaum ──
  const baum = group(S, 61, -18, -1.2); baum.scale.setScalar(.86); add(baum, cyl(.7, 1, 5, 16), mat(0x5a3820, { rough: .9 }), 0, 2, 0); add(baum, lathe([[0, 0], [2.3, 0], [2.8, 2.6], [3, 2.6], [3, 3], [0, 2.8]], 32), poinRot);
  { const L = [], ku = [], li = [], r = rng(61), LA = 15; for (let l = 0; l < LA; l++) { const u = l / (LA - 1), y = 4.5 + u * 25, R = lerp(9, 1.1, Math.pow(u, .9)), n = Math.round(lerp(17, 6, u)); for (let i = 0; i < n; i++) { const a = i / n * TAU + l * .7 + r() * .2; if (Math.sin(a) < -.55) continue; L.push([Math.cos(a) * R * .12, y + .6, Math.sin(a) * R * .12, r() * 6, -a, lerp(-.42, .35, u) - .05 + r() * .12, R / 5 * (.95 + r() * .15)]); const q = R * (.72 + r() * .16); if (r() > .5) ku.push([Math.cos(a) * q, y - q * lerp(.42, -.1, u) - .2, Math.sin(a) * q, .5 + r() * .25]); const b = a + .2; li.push([Math.cos(b) * q * 1.02, y + .5 - q * lerp(.36, -.2, u), Math.sin(b) * q * 1.02]); li.push([Math.cos(b + .15) * q * .7, y + .75 - q * .7 * lerp(.36, -.2, u), Math.sin(b + .15) * q * .7]); } } gruen(baum, L);
    const km = mat(0xffffff, { rough: .15, metal: .5, clear: 1 }), K1 = inst(baum, ball(1, 20, 14), km, ku.length), F = [0xc01222, 0xd8a038, 0xf4ece0, 0x1f6a4a].map(c => new T.Color(c)); ku.forEach((k, i) => { K1.put(i, k[0], k[1], k[2], 0, 0, 0, k[3]); K1.setColorAt(i, F[i % 4]); }); K1.done(); const L1 = inst(baum, ball(.15, 8, 6), glow(0xffc56a, 6), li.length, { cast: false, recv: false }); li.forEach((k, i) => L1.put(i, ...k)); L1.done(); const st = add(baum, extr(starShape(5, 1.7, .75, .08), .4, .12), mat(0xffd257, { rough: .2, metal: .6, emissive: 0xffa020, emissiveIntensity: 1.4 }), 0, 31.4, 0); st.position.z = -.2; }
  { const pk = [[52.5, 3, 3.4, 0xb3202a], [55.8, 2.4, 4, 0x2f5a45], [61.5, 3.6, 3, 0xd9a441]]; for (const [x, h, w, c] of pk) { const g = group(S, x, -18, 6); g.rotation.y = x; add(g, box(w, h, w, .15), mat(c, { rough: .4, clear: .3 }), 0, h / 2, 0); add(g, box(w + .06, h + .06, .5, .05), MAT.gold, 0, h / 2, 0); add(g, box(.5, h + .06, w + .06, .05), MAT.gold, 0, h / 2, 0); } }
  ketten.push(kette(29, 64, 21.6, 2, 34));
  // Peterli zum Schluss
  const petN = 26, pet = inst(tisch, new T.TetrahedronGeometry(.13), mat(0x3f8a2c, { rough: .6 }), petN), pd = (() => { const r = rng(91); return Array.from({ length: petN }, () => [(r() - .5) * 2.7, (r() - .5) * 1.9, r(), r() * 6]); })();
  const heber = group(S); add(heber, box(2.7, .08, 1.95, .035), MAT.stahl); add(heber, tube([[0, .02, .7], [0, .12, .98], [0, .8, 1.02], [0, 2.1, 1.04], [0, 2.75, 1.4], [0, 3.3, 2.5]], .085, 50, 10), MAT.stahl); { const g = new T.CapsuleGeometry(.24, 2.3, 6, 14); add(heber, g, platteM, 0, 3.98, 3.85, { r: [PI / 2 - .46, 0, 0] }); }
  const faeden = Array.from({ length: 9 }, () => { const g = new T.BufferGeometry(), n = 12, m = 5; g.setAttribute('position', new T.BufferAttribute(new Float32Array((n + 1) * (m + 1) * 3), 3)); const ix = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = i * (m + 1) + j, q = p + m + 1; ix.push(p, p + 1, q, q, p + 1, q + 1); } g.setIndex(ix); const me = add(form, g, mat(0xffcf62, { rough: .3, clear: .5, side: T.DoubleSide })); me.frustumCulled = false; return me; });

  // ── Dampf, Schnee, Funken ──
  const st1 = particles(S, 46, { kind: 'steam', area: [2, 9, 1.6], size: 2.6, speed: .24, color: 0xfff2e0, opacity: .17, at: [TOPF.x, 3.4, 0] }), st2 = particles(S, 34, { kind: 'steam', area: [1.8, 6, 1.4], size: 1.9, speed: .34, color: 0xfff0dc, opacity: .16, at: [PFANNE.x, 1.2, PFANNE.z], seed: 9 }), st3 = particles(form, 44, { kind: 'steam', area: [2.8, 7, 1.7], size: 2.3, speed: .22, color: 0xfff2e0, opacity: .15, at: [0, 2, 0], seed: 11 }), st4 = particles(S, 50, { kind: 'steam', area: [4, 12, 3], size: 4.4, speed: .32, color: 0xfff0dc, opacity: .2, at: [HERD, -6, 6], seed: 12 });
  const glitz = particles(S, MOBIL ? 90 : 170, { kind: 'dust', area: [40, 26, 16], size: .12, speed: .35, color: 0xffd28a, gain: 2, add: true, opacity: .8, at: [0, 6, 4], seed: 14 });
  const wirb = inst(S, xf(extr(starShape(5, .5, .24, .1), .1, .04), 0), glow(0xffcf70, 2.2), 70, { cast: false, recv: false }), wd = (() => { const r = rng(51); return Array.from({ length: 70 }, () => [r(), r(), r(), r()]); })();

  const T_OFEN = { auf1: [49.6, 50.8], zu: [53.6, 54.5], back: [54.8, 60], auf2: [60.4, 61.4] };
  // ── Weg der Form ──
  const formPos = k => {
    if (k < 49.8) return F;
    if (k < 56) return keys(k, [[49.8, F], [50.4, [6.4, 4, 5]], [51.2, [-2, 2.2, 14]], [52.1, [HERD, -6.5, 17]], [52.35, [HERD, -9.6, 16.5]], [53.6, [HERD, -10.55, -.3]]]);
    if (k < 66.6) return keys(k, [[61.2, [HERD, -10.55, -.3]], [62.6, [HERD, -9.4, 16.5]], [63.8, [HERD, -3, 16.5]], [66.6, [HERD, -2.6, 16.5]]]);
    if (k < 70) { const u = sm(seg(k, 66.6, 70)); return [lerp(HERD, TISCH.x, u), lerp(-2.6, 1.5, u) + Math.sin(PI * u) * 5, lerp(16.5, TISCH.z + 3.2, u)]; }
    return keys(k, [[70, [TISCH.x, 1.5, TISCH.z + 3.2]], [70.9, [TISCH.x, TISCH.y + .3, TISCH.z + 1.6]]]);
  };
  const setP = (o, p) => o.position.set(p[0], p[1], p[2]);
  let ganz = false;

  let letztK = 0;
  function update(k) {
    const t = k + 100; wasserU.t.value = t; kU.t.value = t; kfM.uniforms.t.value = t; for (const f of flocken) f.u.t.value = t; ketten.forEach(q => q.tick(t)); glitz.u.t.value = t;
    const cam = blick(k); glitz.position.set(cam.t[0], 6, 5); key.intensity = lerp(2.45, 1.35, seg(k, 67, 70)); S.environmentIntensity = lerp(.5, .36, seg(k, 67, 70)); key.target.position.set(Math.round(cam.t[0]), clamp(cam.t[1], -9, 2), 2); key.position.copy(key.target.position).add(_p.set(-11, 25, 21)); key.target.updateMatrixWorld();
    // Ankunft: Sterne drehen sich aus dem Wirbel heraus
    wirb.visible = k < 5; if (wirb.visible) { wd.forEach((d, i) => { const u = out3(seg(k, d[3] * .5, 4.6)), a = d[0] * TAU + 9 * (1 - u) * (1 + d[1]) + 5 * u, R = lerp(3, 26, u) * (.4 + d[1]); wirb.put(i, Math.cos(a) * R - 2 * u, 6 + Math.sin(a) * R * .6 - u * u * 7 * d[2], 20 - 16 * d[2] + (1 - u) * 8, k * 3 + i, k * 2 * d[1] + i, i, (1 - in2(seg(k, 2.6, 4.8))) * (.5 + d[2])); }); wirb.done(); }
    // Flammen
    const fa = [seg(k, .5, 1.5) * (1 - seg(k, 31, 32)), seg(k, 19, 19.8) * (1 - seg(k, 29, 30))]; flammen.forEach((f, q) => { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; f.put(i, Math.cos(a) * 1.25, .38, Math.sin(a) * 1.25, Math.sin(a) * .9, 0, -Math.cos(a) * .9, [1, Math.max(.001, fa[q] * (.4 + .1 * Math.sin(t * 23 + i * 5 + q))), 1]); } f.done(); f.visible = fa[q] > 0; });
    knebel[1].rotation.z = -seg(k, .4, 1.2) * 1.4 * (1 - seg(k, 31, 32)); knebel[3].rotation.z = -seg(k, 18.8, 19.6) * 1.4 * (1 - seg(k, 29, 30)); knebel[2].rotation.z = -sm(seg(k, 50, 51.5)) * 2.4 * (1 - seg(k, 60.2, 61));

    // Deckel, Topf
    const dk = sm(seg(k, 3.9, 5)); deckelT.position.set(TOPF.x - dk * 7.4, lerp(TOPF.y + 3.65 + (k < 4 ? Math.abs(Math.sin(t * 13)) * .09 : 0), .1, dk) + Math.sin(PI * dk) * 4.2, -dk * 1.6); deckelT.rotation.z = Math.sin(PI * dk) * .5 + (k < 4 ? Math.sin(t * 17) * .018 : 0);
    for (let i = 0; i < 46; i++) { const h1 = Math.sin(i * 91.7) * .5 + .5, h2 = Math.sin(i * 47.3 + 2) * .5 + .5, c = t * (1 + h1) + i * .37, fr = c % 1, n = Math.floor(c), a = i * 2.4 + n * 1.7, q = Math.sqrt((h2 + n * .37) % 1) * 2.15; blasen.put(i, Math.cos(a) * q, 2.86, Math.sin(a) * q, 0, 0, 0, k > 32 ? .001 : Math.sin(PI * fr) * (.6 + h1 * .9)); } blasen.done();
    // Kochlöffel rührt
    const lo = bump01(k, 9, 12.7, .7), la = t * 3.4; loeffel.visible = lo > .001; loeffel.position.set(TOPF.x + Math.cos(la) * 1.25, lerp(12, 2.2, lo), Math.sin(la) * 1.25); loeffel.rotation.set(Math.sin(la) * .2 + .22, -la, -.2 - Math.cos(la) * .16);
    // Beutel
    const tu = bump01(k, 4.3, 9.7, .9), ki = sm(seg(k, 4.9, 5.7)) * (1 - sm(seg(k, 8.75, 9.4))); if (tu > 0) { ibD.forEach((d, i) => imBeutel.put(i, d[0], d[1], d[2], d[3], d[4], 0, k < 6 + (59 - i) / 60 * 2.4 ? 1 : .001)); imBeutel.done(); } tuete.visible = tu > .001; tuete.position.set(TOPF.x + 3.1 + (1 - tu) * 4, lerp(17, BT.y, tu) + Math.sin(t * 16) * .06 * ki, BT.z); tuete.rotation.set(0, 0, .15 + ki * 1.95 + Math.sin(t * 21) * .02 * ki);

    // Hörnli
    const fp = formPos(k); setP(form, fp); form.rotation.set(0, 0, 0); if (k > 68) form.rotation.z = -.16 * Math.sin(PI * seg(k, 67, 70)); else if (k > 49.8 && k < 51.4) form.rotation.z = .1 * Math.sin(PI * seg(k, 49.8, 51.4));
// Servieren
    const pu = [seg(k, 72.9, 74), seg(k, 74, 75.3)], ho1 = sm(pu[0]), ho2 = sm(pu[1]); kU.cut.value = k > 71.4 ? 1 : 0; portion.visible = k > 71.4;
    const zielP = [PT.x - CM.x, -.3 - .22 - .02, PT.z - 1.6 - CM.z]; portion.position.set(zielP[0] * ho2, ho1 * 3.1 * (1 - ho2 * 0) + (zielP[1] + .3 * (1 - sm(seg(k, 75.6, 75.85))) - 3.1) * in2(ho2), zielP[2] * ho2 + ho1 * .3 * (1 - ho2)); portion.rotation.set(0, 0, 0);
    const ho = k < 31.5 || k > 71.4 || !ganz || Math.abs(k - letztK) > .3;
    if (ho) {
      for (let i = 0; i < HN; i++) {
        const d = hd[i];
        if (k < d.ta) { hoernli.put(i, 0, -30, 0, 0, 0, 0, .001); continue; }
        const u1 = seg(k, d.ta, d.ta + .8), kz = Math.max(0, k - d.ta), rot = d.t[1] + (k > 9.3 ? Math.min(k, 13) - 9.3 : 0) * 1.5 * (1.2 - d.t[2] * .25) + kz * .12;
        const wob = Math.sin(t * (3 + d.r * 3) + d.p), px = TOPF.x + Math.cos(rot) * d.t[2], pz = Math.sin(rot) * d.t[2], py = WL - .16 - d.d * .5 + wob * .16;
        let x = px, y = py, z = pz, rx = d.fr[0] + kz * (.5 + d.r) + wob * .3, ry = d.fr[1] + kz * .4, rz = d.fr[2] + wob * .3, s = d.s * (.86 + .14 * seg(k, 6, 12));
        if (u1 < 1) { const quer = -.3 - .85 * d.r, bz = BT.z + (d.d - .5) * 1.05, zx = TOPF.x + (px - TOPF.x) * .6; if (u1 < .35) { const q = u1 / .35, m = beutelP(quer, lerp(.1, 2.2, q * q * .6 + q * .4)); x = m[0]; y = m[1]; z = bz; } else { const q = (u1 - .35) / .65, m = beutelP(quer, 2.2); x = lerp(m[0], zx, q); y = lerp(m[1], WL - .1, q * q * .7 + q * .3); z = lerp(bz, pz * .6, q); } rx = d.fr[0] + u1 * 6; rz += u1 * 5; }
        else { const e = seg(k, d.ta + .8, d.ta + 1.38); x = lerp(TOPF.x + (px - TOPF.x) * .6, px, out3(e)); z = lerp(pz * .6, pz, out3(e)); y = py - Math.sin(PI * e) * .8; }
        x -= F[0]; z -= F[2]; y -= F[1];
        if (k > d.tb) { const u2 = seg(k, d.tb, d.tb + 1.25), e = sm(u2), hq = 7.2 + d.r * 2.4, sw = Math.sin(PI * u2); const f = d.f; x = lerp(x, f[0], e) + Math.sin(u2 * 9 + d.p) * .5 * sw; z = lerp(z, f[2], e) + Math.cos(u2 * 9 + d.p) * .8 * sw + sw * 1.2; y = u2 < 1 ? lerp(y, f[1], e) + Math.sin(PI * Math.pow(u2, .85)) * hq : f[1]; const n = u2 < 1 ? (1 - e) * 9 : 0; rx = d.fr[0] + n; ry = d.fr[1] + n * .6; rz = d.fr[2] + n * .4; }
        hoernli.put(i, x, y, z, rx, ry, rz, s);
      }
      // Portion nimmt ihre Hörnli mit
      if (k > 71.4) { portion.updateMatrix(); for (let i = 0; i < HN; i++) { const f = hd[i].f; if (drin(f[0] - .1, f[2] - .1)) { hoernli.getMatrixAt(i, _m2); hoernli.setMatrixAt(i, _m2.premultiply(portion.matrix)); } } }
      hoernli.done(); ganz = k > 31.5;
    }

    // Schneiden: Messerbahn
    const schn = [[13.6, 6], [16.7, 6]], sx0 = BRETT - 3.6;
    const mb = bump01(k, 12.9, 19.4, .7); messer.visible = mb > .001; let mx = sx0, my = 2.2, c1 = seg(k, 13.6, 16), c2 = seg(k, 16.8, 18.9); const hub = c => { const f = (c * 6) % 1; return c <= 0 || c >= 1 ? 1 : f < .45 ? 1 - in2(f / .45) : f < .55 ? 0 : sm((f - .55) / .45); };
    const sch1 = k < 16.4; mx = sch1 ? sx0 + .56 * (1 + Math.min(5, Math.floor(c1 * 6 + .3))) : BRETT + 1.05 + .3 * Math.min(6, Math.floor(c2 * 6 + .3)); my = (sch1 ? hub(c1) : hub(c2)) * 1.5; if (k > 16 && k < 16.8) mx = lerp(sx0 + 3.36, BRETT + 1.05, sm(seg(k, 16, 16.8)));
    messer.position.set(lerp(mx + 8, mx, mb), BY + my + .02 + (1 - mb) * 5, 5.2 - 1.0); messer.rotation.set(0, PI / 2, (sch1 ? 1 : 1) * my * .1);
    // Schinkenwürfel
    const flug = (i, n, a) => a + i / n * .9, col = _c;
    for (let i = 0; i < schN; i++) {
      const cx = i % 7, cz = Math.floor(i / 7) % 4, cy = Math.floor(i / 28), h1 = Math.sin(i * 12.9) * .5 + .5, h2 = Math.sin(i * 78.2) * .5 + .5; const los = seg(c1 * 6 - cx, -.1, .4) * (cx > 5 ? seg(c1, .97, 1) : 1), zer = sm(seg(k, 15.8, 16.6));
      let x = sx0 + (cx + .5) * .56 - (1 - 0) * los * (6 - cx) * -.0 + (cx - 3) * (.07 * los + .07 * zer) + (h1 - .5) * .22 * zer, z = .15 + (cz + .5) * .56 + (cz - 1.5) * .2 * zer + (h2 - .5) * .22 * zer, y = BY + .29 + cy * .56, ry = (h1 - .5) * .12 * los + (h2 - .5) * .9 * zer, rx = 0, rz = 0; if (cy) x += zer * (h2 - .5) * .2;
      const s = kochflug(i, schN, x, y, z, k, 1.1); x = s[0]; y = s[1]; z = s[2]; rx = s[3]; ry += s[4]; const g1 = 1 - .2 * h2 * zer, g2 = 1 - .22 * h1 * zer; ham.put(i, x, y - .28 * (1 - g2) * (cy ? 0 : 1), z, rx, ry, s[6], [s[5] * g1, s[5] * g2, s[5] * (1 - .16 * (1 - h2) * zer)]); const br = seg(k, 21.5, 26) * (.5 + h1 * .5), hell = 1 + (h2 - .5) * .14; ham.setColorAt(i, col.setRGB(hell * lerp(1, .82, br), hell * lerp(1, .62, br), hell * lerp(1, .36, br)));
    } ham.done(); ham.instanceColor.needsUpdate = true;
    const zu = seg(k, 16.9, 18.9); zwiebel.scale.set(Math.max(.001, 1 - zu), k > 18.9 ? .001 : 1, 1); zwiebel.position.x = BRETT + 1.9 + zu * 1.3; zwiebel.visible = k < 18.9;
    for (let i = 0; i < zwN; i++) { const h1 = Math.sin(i * 33.1) * .5 + .5, h2 = Math.sin(i * 57.7 + 1) * .5 + .5, h3 = Math.sin(i * 17.3 + 4) * .5 + .5, u = i / zwN, da = seg(zu, u, u + .1); let x = BRETT + .75 + u * 2.3 + (h1 - .5) * .3, z = 1 + (h2 - .5) * 2.1, y = BY + .12 + h3 * .5 * (1 - Math.abs(h2 - .5) * 1.7) + Math.sin(PI * da) * .35; const s = kochflug(i + 3, zwN + 6, x, y, z, k, 1.05); zw.put(i, s[0], s[1], s[2], s[3] + h1 * .7, h2 * 6 + s[4], h3 * .7 + s[6], Math.max(.001, da * s[5])); const br = seg(k, 21.5, 26) * (.3 + h1 * .7); zw.setColorAt(i, col.setRGB(lerp(.98, .86, br), lerp(.95, .55, br), lerp(.84, .2, br))); } zw.done(); zw.instanceColor.needsUpdate = true;
    // Pfanne
    const sch = schwung(k); pfanne.position.y = PFANNE.y + .05 + sch * .8; pfanne.rotation.x = -sch * .24; butter.scale.setScalar(Math.max(.001, sm(seg(k, 19.4, 21.2)))); st2.u.amt.value = seg(k, 20.6, 22) * (1 - seg(k, 28.5, 30)); st2.u.t.value = t;
    st1.u.amt.value = (k < 4 ? .3 : 1) * (1 - .8 * seg(k, 31, 34)); st1.u.t.value = t;

    // Guss
    const vS = sm(seg(k, 40.5, 41.3)) * (1 - sm(seg(k, 43.3, 44.2))), ki2 = k < 43 ? kipp(k) : KIPP * (1 - sm(seg(k, 43.1, 43.9))), LIP = [FORM.x + 1.1, 4.9]; { const c = Math.cos(ki2), q = Math.sin(ki2), zx = LIP[0] + 3.05 * c + 2.5 * q, zy = LIP[1] + 3.05 * q - 2.5 * c; schuessel.position.set(lerp(SCHUESSEL.x, zx, vS), lerp(0, zy, sm(clamp(vS * 1.7))), lerp(SCHUESSEL.z, .5, vS)); schuessel.rotation.z = ki2; }
    const fuell = seg(k, 34.8, 35.2) * .12 + seg(k, 36.05, 37) * .5 + seg(k, 37.95, 38.8) * .38, fy = lerp(.5, 1.85, fuell), rst = restK(k); inhalt.visible = fuell > .01 && rst > .015 && k < 43.1; if (inhalt.visible) { let h = fy; if (ki2 > .0005) h = lerp(fy, projektion(ki2)[Math.max(0, Math.round(rst * VOLL) - 1)], seg(ki2, 0, .12)); inhalt.visible = spiegel(ki2, h); }
    const rue = bump01(k, 39, 40.6, .4), ra = t * 11; besen.visible = rue > .001; besen.position.set(SCHUESSEL.x + Math.cos(ra) * .6, lerp(9, .98, rue), SCHUESSEL.z + Math.sin(ra) * .6); besen.rotation.set(Math.sin(ra) * .2 + .15, ra * .3, -.25 - Math.cos(ra) * .16); wirbelU.t.value = t; wirbelU.k.value = seg(k, 39.2, 39.5) * (1 - seg(k, 40.2, 41)); wirbelU.g.value = seg(k, 39.4, 40.5) * .5;
    eier.forEach((e, i) => { const a = 33.2 + i * .85, u = bump01(k, a - .5, a + 1.9, .5), kn = sm(seg(k, a + .45, a + .8)); e.g.visible = u > .001; const kl = Math.max(0, Math.sin(PI * seg(k, a + .12, a + .42))); e.g.position.set(SCHUESSEL.x + (i ? 1 : -1) * lerp(4.6, 1.35, u), lerp(9, 5, u) - kl * 1.5, SCHUESSEL.z + .2); e.g.rotation.z = PI / 2 * .9; e.a.position.y = kn * .6; e.b.position.y = -kn * .6; e.a.rotation.x = kn * .5; e.b.rotation.x = -kn * .5; const D = dotter[i], f = seg(k, a + .6, a + 1.05), ab = seg(k, 39.25, 39.6); D.visible = k > a + .55 && ab < 1; D.position.set(SCHUESSEL.x + (i ? lerp(1.35, .75, f) : -lerp(1.35, .7, f)), lerp(4.8, .62 + fuell * 1.32, in2(f)), SCHUESSEL.z + (i ? -.2 : .45)); D.scale.set(1 - ab * .8, .72 * (1 - ab), 1 - ab * .8); });
    const giess = (o, a, b, X, seite, H, neig) => { const u = bump01(k, a - .8, b + .7, .7), q = sm(seg(k, a - .35, a + .15)) * (1 - sm(seg(k, b - .1, b + .4))); o.visible = true; o.position.set(lerp(X, SCHUESSEL.x + seite * 3, u), lerp(0, H, u) + Math.sin(PI * u) * .6, lerp(-3.4, .2, u)); o.rotation.z = seite * q * neig; };
    giess(krug, 36, 36.95, 20.9, 1, 4.1, 1.35); krug.rotation.y = 0; giess(milch, 37.9, 38.7, 23.4, 1, 5.2, 1.85); 
    strahlR.flow(V(SCHUESSEL.x + 3 - 3.05, 5.55, .2), V(SCHUESSEL.x - .5, .6 + fuell, .3), seg(k, 36.9, 37.2), seg(k, 36.05, 36.35), t); strahlM.flow(V(SCHUESSEL.x + 3 - 4.25, 4.0, .2), V(SCHUESSEL.x - 1.5, .7 + fuell, .2), seg(k, 38.65, 38.95), seg(k, 37.95, 38.2), t);
    strahlG.flow(V(LIP[0] + .12, LIP[1] + .1, .5), V(FORM.x - .5 - Math.sin(k * 2) * .5, 1.4, .7), seg(k, G1, G1 + .3), seg(k, G0, G0 + .3), t, 1 + .1 * Math.sin(t * 5));
    const gf = 1 - restK(k - .3); gussTop.visible = gf > 0; gussTop.position.y = lerp(.35, 1.5, gf); mas.visible = k > 56; gussTop.visible = gf > 0 && k < 58;

    // Käse reiben
    const kk = bump01(k, 43.9, 49.3, .8), rb = Math.sin((k - 44.2) * 7.2) * seg(k, 44.2, 44.6) * (1 - seg(k, 48.7, 49)), wx = Math.sin(seg(k, 44.4, 48.7) * PI * 5 - PI / 2) * 1.7; reibe.visible = kaeseB.visible = kk > .001; reibe.position.set(FORM.x + wx, lerp(13, 5.6, kk), .1); reibe.rotation.set(-.42, 0, 0); kaeseB.scale.y = 1 - .35 * seg(k, 44.4, 48.7); kaeseB.position.set(FORM.x + wx, lerp(15, 6 + rb * .85, kk), 1.35 - rb * .42); kaeseB.rotation.set(-.42, 0, 0);
    const bake = seg(k, ...T_OFEN.back), sm1 = sm(seg(bake, .04, .42));
    streif.visible = k > 44 && bake < .5; if (streif.visible && (k < 50.5 || k > 54 || Math.abs(k - letztK) > .3)) { kd.forEach((d, i) => { const u = seg(k, d.t, d.t + .55); if (u <= 0) return streif.put(i, 0, -30, 0, 0, 0, 0, .001); const y = lerp(4.1, d.y, in2(u)) - sm1 * .3, x = lerp(d.w * 1.7 + (d.x - d.w) * .3, d.x, u); streif.put(i, x, y, lerp(d.z * .4 - .3, d.z, u), d.r[1] + (1 - u) * 5, d.r[0], d.r[2] + (1 - u) * 4, [d.s, d.s * (1 - sm1 * .7), d.s * (1 + sm1 * .6)]); }); streif.done(); }

    // Backen
    kU.bake.value = bake; kruste.visible = bake > .02; kruste.position.y = lerp(-.55, 0, sm1); kU.blub.value = seg(bake, .15, .4) * (1 - seg(k, 62.5, 67)); 
    const au = sm(seg(k, ...T_OFEN.auf1)) * (1 - sm(seg(k, ...T_OFEN.zu))) + sm(seg(k, ...T_OFEN.auf2)) * (1 - sm(seg(k, 66.8, 68))); tuer.rotation.x = au * 1.5; const heiss = seg(k, 50, 52) * (1 - seg(k, 66, 69)); heizM.color.setRGB(3.6 * heiss, .75 * heiss, .1 * heiss); ofenL.intensity = heiss * (62 + 6 * Math.sin(t * 5)); hoehle.material.emissive.setRGB(.1 * heiss, .03 * heiss, .008 * heiss);
    const mi = k < 54.8 ? 0 : bake * TAU * 1.0; zM.rotation.z = -mi * .5 * 1 - 1.2; zH.rotation.z = -mi / 24 - 1.3;
    st4.u.amt.value = bump01(k, 60.8, 65, .8); st4.u.t.value = t; st3.u.amt.value = seg(k, 61.5, 63) * (1 - .45 * seg(k, 76, 80)); st3.u.t.value = t;

    // Heber und Käsefäden
    heber.visible = k > 71.4 && k < 76.6; { const ein = sm(seg(k, 71.4, 72.35)), dreh = sm(seg(k, 72.3, 72.9)), ab = seg(k, 75.35, 76.6), w = -PI / 2 * (1 - dreh); heber.rotation.set(w - .22 * sm(seg(ab, 0, .5)), 0, 0); const vorn = lerp(1.0, 0, dreh); heber.position.set(fp[0] + CM.x + (k < 75.35 ? portion.position.x : zielP[0]) + in2(ab) * 1.5, k < 75.35 ? fp[1] + .4 + portion.position.y + lerp(1.0, 0, dreh) + (1 - ein) * 8 : fp[1] + .4 + zielP[1] + .3 + seg(ab, .35, 1) * 1 + in2(seg(ab, .3, 1)) * 6, fp[2] + CM.z + (k < 75.35 ? portion.position.z : zielP[2]) + vorn + (1 - ein) * 1.5 + (ab * .5 + in2(ab) * .5) * 7); }
    faeden.forEach((f, i) => { const L = seg(k, 73, 73.4), riss = 73.75 + (i * 37 % 9) * .06, u = seg(k, riss, riss + .28); f.visible = L > 0 && u < 1 && k > 73; if (!f.visible) return; const vorn = i < 5, q = vorn ? (i + .5) / 5 : (i - 4.5) / 4, A = vorn ? V(CUT.x0 - .05, 1.72, lerp(CUT.z0, CUT.z1, q)) : V(lerp(CUT.x0, CUT.x1, q), 1.72, CUT.z0 - .05), B = V(vorn ? CUT.x0 + .1 : A.x, 1.6, vorn ? A.z : CUT.z0 + .1).add(portion.position), P = f.geometry.attributes.position, l = A.distanceTo(B), dick = .15 / (1 + l * .55) * (1 - u); let c = 0; for (let a = 0; a <= 12; a++) { const s = a / 12 * (1 - u * .8), x = lerp(A.x, B.x, s), y = lerp(A.y, B.y, s) - Math.sin(PI * s) * (.25 + l * .13 + u * 1.2) * (1 + (i % 3) * .3), z = lerp(A.z, B.z, s), w = dick * (.55 + 1.6 * Math.pow(Math.abs(s - .5) * 2, 3)); for (let b = 0; b <= 5; b++) { const an = b / 5 * TAU; P.setXYZ(c++, x + Math.cos(an) * w * (vorn ? .3 : 1), y + Math.cos(an) * w * (vorn ? .9 : 0), z + Math.sin(an) * w); } } P.needsUpdate = true; f.geometry.computeVertexNormals(); });
    pet.visible = k > 75.6; if (pet.visible) { pd.forEach((d, i) => { const a = 75.7 + d[2] * .7, u = seg(k, a, a + .55), lx = PT.x + d[0], lz = PT.z + d[1], h = kH(CM.x + d[0], CM.z + d[1]) - .25 + .05; pet.put(i, lx, lerp(7, h, in2(u)), lz, d[3] + (1 - u) * 8, d[3] * 2, (1 - u) * 6, u > 0 ? .7 + d[2] * .6 : .001); }); pet.done(); }
    letztK = k; tischL.intensity = 46 * (1 + .06 * Math.sin(t * 8) + .05 * Math.sin(t * 13));
  }
  const _m2 = new T.Matrix4();
  const schwung = k => Math.sin(PI * seg(k, 22.9, 23.7)) + Math.sin(PI * seg(k, 24.4, 25.2));
  // Flug Brett → Pfanne → Form für Schinken und Zwiebeln
  function kochflug(i, n, x, y, z, k, H) {
    const h1 = Math.sin(i * 45.1) * .5 + .5, h2 = Math.sin(i * 91.3 + 3) * .5 + .5, a = 19.5 + i / n * 1.1, b = 29.2 + i / n * 1.7, unten = Math.ceil(n * .62), oben = i >= unten, w = i * 2.39996 + (oben ? 1 : 0), q = oben ? Math.sqrt((i - unten + .5) / (n - unten)) * 1.45 : Math.sqrt((i + .5) / unten) * 1.92, px = PFANNE.x + Math.cos(w) * q, pz = PFANNE.z + Math.sin(w) * q, py = PFANNE.y + .48 + (oben ? .5 : 0); let rx = 0, ry = 0, rz = 0, s = 1;
    if (k > a) { const u = seg(k, a, a + .9), e = sm(u); x = lerp(x, px, e); z = lerp(z, pz, e); y = lerp(y, py, e) + Math.sin(PI * u) * (4.5 + h1 * 2); rx = e * TAU + (oben ? e * (h1 - .5) * .7 : 0); ry = u * (4 + h2 * 6); rz = oben ? e * (h2 - .5) * .7 : 0;
      if (u >= 1) { for (const c of [23.05, 24.55]) { const v = seg(k, c + h1 * .12, c + .85 + h2 * .25); y += Math.sin(PI * v) * (2.4 + h2 * 1.8); rx += v * TAU * (h1 > .5 ? 1 : -1); } y = Math.max(y, py + schwung(k) * (.8 + (z - PFANNE.z) * .24)); if (k < b) { y += Math.abs(Math.sin(k * 21 + i)) * .05; } s = 1 - .12 * seg(k, 21.5, 26); } }
    if (k > b) { const u = seg(k, b, b + 1.25), e = sm(u), fx = FORM.x + (((i * .7548777) % 1) * 2 - 1) * (LX / 2 - .5), fz = FORM.z + (((i * .5698403 + .3) % 1) * 2 - 1) * (LZ / 2 - .45); x = lerp(x, fx, e); z = lerp(z, fz, e) + Math.sin(PI * u) * 1.5; y = lerp(y, 1.72 + h2 * .15, e) + Math.sin(PI * u) * (6 + h2 * 2); rx += e * TAU + e * (h1 - .5) * 1.6; ry += u * 4; rz += e * (h2 - .5) * 1.6; s *= 1 - .22 * e; if (u >= 1) { if (k > 49.8) y = -60; } }
    return [x, y, z, rx, ry, s, rz];
  }

  // ── Kamera ── [Zeit, [pos xyz, ziel xyz, halbe Bildbreite]]
  const O = HERD, X = TISCH.x, BAHN = [
    [0, [3, 9, 46, 0, 4, 0, 17]], [2.2, [-1, 8.5, 37, -3, 3.4, 0, 14]], [4.6, [-12.5, 9.5, 19, -15.5, 4.2, 0, 6.6]], [5.8, [-12.6, 10, 18.5, -15.7, 5.2, 0, 7]], [8.3, [-13, 10.5, 17.5, -15.8, 5.1, 0, 6.8]], [10.4, [-15.4, 13, 9, -17, 2.6, 0, 4]], [12, [-16, 12.4, 8.6, -16.9, 2.6, 0, 3.9]],
    [13.7, [.6, 7.4, 14, BRETT - .8, 1.2, .8, 5.4]], [16, [-.6, 6.8, 12.6, BRETT - .7, 1.1, .8, 4.9]], [18.8, [-3.4, 7, 12.4, BRETT + .4, 1, .8, 4.9]],
    [21.3, [-7.6, 9, 14, -10.6, 1.8, .6, 5]], [25.4, [-9, 9.4, 12, -10.8, 1.9, .6, 4.5]], [27.4, [-2.5, 12.5, 24, -4.6, 3.8, 0, 13.4]], [28.6, [1, 12, 21, 0, 3.6, 0, 12]], [31, [8.6, 10.6, 12, 7.5, 1.6, .6, 5.2]], [32.2, [9.6, 9.6, 11.4, 7.7, 1.4, .6, 5]],
    [34, [17.2, 8.8, 13, 16.4, 2.9, .2, 5]], [36.4, [15, 9, 13, 16.8, 3.2, .2, 5.4]], [39.6, [14.4, 9.8, 11.4, 16.4, 2, .2, 4.6]], [41.6, [7, 9.6, 18, 9.6, 4, .4, 7.8]], [43, [5.4, 9.6, 17, 9, 3.8, .5, 7.4]],
    [45.4, [10.6, 7.2, 14.4, 7.6, 3.6, .4, 5.6]], [48.8, [8.4, 9.4, 12, 7.5, 2.4, .6, 5.2]], [50.6, [-2, 3, 37, -5, -2, 5, 15]], [52.4, [-10, -1.6, 34, -13.6, -6, 6, 9.4]], [54.6, [O + 1.4, -3, 21, O, -7.6, 1, 7]], [57, [O + .3, -2.9, 18, O, -7.9, 1, 6.7]], [59.8, [O - .8, -2.6, 16.4, O, -8.2, 1, 6]],
    [61.6, [O + 3, -1, 36, O, -6.6, 8, 8.5]], [63.8, [O + 1.8, 5.8, 30, O, -1.9, 16.5, 5.6]], [66.4, [O - 1.6, 6, 26.6, O, -1.2, 16.5, 4.5]], [68, [6, 7, 40, 5, 2, 14, 10]], [70.2, [X + 4, 7.5, 27, X + 1, -.6, 6, 9]], [72, [X + 7, 5.2, 20, X + 2, -1, 5.8, 6.2]], [75, [X + 9.4, 4.4, 19.4, X + 5.8, -1, 6, 6.2]], [77.2, [X + 9.6, 3, 17, X + 8, -1.8, 5.4, 4.6]], [78.6, [X + 9.2, 3, 17, X + 7.8, -1.6, 5.2, 4.7]], [83, [X + 1.5, 10, 45, X + 3, 2.6, 0, 16.6]], [100, [X + .7, 10.4, 46, X + 3, 2.9, 0, 17]]];
  let bl_t = -1, bl_v; const blick = k => { if (k !== bl_t) { const s = spline(k, BAHN); bl_t = k; if (k > 66.6 && k < 70.6) { const q = bump01(k, 66.6, 70.6, .9), f = formPos(k); s[0] += (f[0] - s[3]) * q; s[3] = lerp(s[3], f[0], q); s[4] = lerp(s[4], f[1] + .5, q); } bl_v = { p: s.slice(0, 3), t: s.slice(3, 6), hw: s[6] }; } return bl_v; };
  function kamera(k, asp, ptr) {
    const b = blick(k), hoch = asp < .8, fov = hoch ? 46 : 33, th = Math.tan(fov * PI / 360) * asp, d = V(b.p[0] - b.t[0], b.p[1] - b.t[1], b.p[2] - b.t[2]), D = d.length(), need = b.hw * (hoch ? .86 : 1.12) / th, L = hoch ? need : Math.max(need, D * .82); d.multiplyScalar(L / D);
    const w = k > 80 ? 1 : .35, sx = Math.sin(k * .7) * .1 + ptr.x * w, sy = Math.sin(k * .93 + 1) * .08 + ptr.y * w * .6;
    const ty = b.t[1] + (hoch ? lerp(0, 1.5, seg(k, 79, 83)) : lerp(0, .9, seg(k, 79, 83)));
    const roll = RUHIG ? 0 : (1 - out3(seg(k, 0, 2.6))) * 3.4;
    return { pos: [b.t[0] + d.x + sx, Math.max(-15, b.t[1] + d.y + sy), b.t[2] + d.z], tgt: [b.t[0], ty, b.t[2]], fov: fov + (1 - out3(seg(k, 0, 2))) * 30, roll, ap: lerp(.34, .12, seg(k, 80, 83)) * (k < 4 ? .3 : 1) };
  }
  // Unschärfe bei schnellen Fahrten
  const wisch = k => .16 * bump01(k, 67.4, 69.8, .7);
  const TEXTE = [[2, 4.2, 'Es weihnachtet in der Küche …'], [4.9, 8.6, 'Hörnli ins kochende Salzwasser'], [9, 12.4, 'Rühren, bis sie al dente sind'], [13.2, 16.2, 'Schinken würfeln'], [16.6, 19, 'Zwiebeln hacken'], [20.6, 26, 'In Butter goldig anbraten'], [26.8, 32, 'Alles ab in die Gratinform'], [33, 35.6, 'Eier für den Guss'], [35.9, 38.8, 'Rahm und Milch dazu'], [39, 40.7, 'Kräftig verquirlen'], [41.1, 43.7, 'Den Guss darüber giessen'], [44.2, 49, 'Viel, viel Käse'], [50.2, 54, 'Bei 200 °C in den Ofen'], [54.9, 59.8, 'Warten, bis er goldbraun blubbert …'], [62.8, 66.8, 'Teigwarenauflauf, frisch aus dem Ofen'], [70.6, 74.8, 'Zu Tisch, bitte!'], [75.4, 78.8, 'En Guete!']];
  const schritt = k => { for (const [a, b, s] of TEXTE) if (k >= a && k < b) return s; return ''; };
  return { S, update, kamera, wisch, schritt, ENDE: 81.4 };
}
