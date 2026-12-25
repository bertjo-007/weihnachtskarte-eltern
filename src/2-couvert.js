// ───────── Szene 1: Couvert, Siegel, Brief ─────────
// Der Tisch liegt in der XY-Ebene, die Kamera schaut von +z darauf.
function baueCouvert() {
  const S = new T.Scene(); S.background = new T.Color(0x140a06);
  const W = 10, H = 7, ZF = .12;

  const tisch = canvasTex(1024, 1024, woodDraw('#5a3420', '#2a140a', '#8a5a36', 5, 4), { rep: [2.2, 2.2] });
  add(S, new T.PlaneGeometry(90, 90), mat(0xffffff, { map: tisch, bump: tisch, bs: 2.2, rough: .5 }), 0, 0, 0, { cast: false });

  const key = new T.DirectionalLight(0xffdcae, 3.1); key.position.set(-9, 11, 17); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 60 }); key.shadow.mapSize.setScalar(MOBIL ? 1024 : 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 5; S.add(key);
  const kerze = new T.PointLight(0xff8a3c, 130, 40, 1.8); kerze.position.set(11, 8, 6); S.add(kerze);
  const mond = new T.PointLight(0x6f8fff, 60, 50, 1.8); mond.position.set(-14, -11, 9); S.add(mond);

  // ── Papier ──
  const papier = { rough: .82, bump: TEX.papierBump, bs: .5 };
  const creme = mat(0xf0dfc0, papier);
  const futter = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#8c1420'; g.fillRect(0, 0, w, h); const r = rng(2);
    for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) {
      const X = (x + (y % 2) * .5) * 84, Y = y * 84 + 20; g.fillStyle = '#e8b95a'; g.save(); g.translate(X, Y); g.rotate(r());
      const n = (x + y) % 3 ? 4 : 8, R = n === 8 ? 17 : 9; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * PI, q = i % 2 ? R * .32 : R; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.restore();
    }
  });
  const futterM = o => mat(0xffffff, { map: futter, rough: .55, ...o });

  const env = group(S);
  const back = add(env, extr(rr(W, H, .18), .03, .012), creme, 0, 0, .01);
  add(env, new T.PlaneGeometry(W - .5, H - .3), futterM(), 0, 0, .056, { cast: false });
  // Vordere Tasche mit V-Ausschnitt
  const v = new T.Shape(); v.moveTo(-W / 2, H / 2 - .1); v.quadraticCurveTo(-1.4, .1, -.5, -.35); v.quadraticCurveTo(0, -.6, .5, -.35); v.quadraticCurveTo(1.4, .1, W / 2, H / 2 - .1); v.lineTo(W / 2, -H / 2 + .15); v.quadraticCurveTo(W / 2, -H / 2, W / 2 - .15, -H / 2); v.lineTo(-W / 2 + .15, -H / 2); v.quadraticCurveTo(-W / 2, -H / 2, -W / 2, -H / 2 + .15); v.closePath();
  add(env, extr(v, .02, .012), creme, 0, 0, ZF);
  const b = new T.Shape(); b.moveTo(-W / 2 + .12, -H / 2 + .02); b.quadraticCurveTo(-1.6, -.35, -.6, .02); b.quadraticCurveTo(0, .22, .6, .02); b.quadraticCurveTo(1.6, -.35, W / 2 - .12, -H / 2 + .02); b.closePath();
  add(env, extr(b, .018, .014), creme, 0, -.62, ZF + .035).scale.set(1, .82, 1);
  const anrede = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#6b1a1a'; g.font = '700 118px Caveat'; g.textAlign = 'center'; g.fillText(KARTE_TEXT.couvert, w / 2, 160); });
  const an = add(env, new T.PlaneGeometry(5.6, 1.4), new T.MeshStandardMaterial({ map: anrede, transparent: true, roughness: .8 }), 0, -2.55, ZF + .075, { cast: false });

  // ── Lasche: Papierstreifen, der sich beim Öffnen biegt ──
  const FH = 4.55, NR = 26, NC = 20, fg = new T.PlaneGeometry(1, 1, NC, NR), fp = fg.attributes.position, fuv = fg.attributes.uv;
  const flapAt = (d, open, curl) => { let y = H / 2, z = lerp(ZF + .062, .03, sm(seg(open, 1.2, 2.8))); const n = 24, dd = d / n; for (let i = 0; i < n; i++) { const a = open + curl * ((i + .5) * dd / FH); y -= Math.cos(a) * dd; z += Math.sin(a) * dd; } return [y, z, open + curl * d / FH]; };
  const flap = (open, curl) => {
    for (let r = 0; r <= NR; r++) {
      const s = r / NR, d = s * FH, [y, z] = flapAt(d, open, curl), hw = (W / 2 - .03) * Math.pow(1 - s, .78);
      for (let c = 0; c <= NC; c++) { const i = r * (NC + 1) + c, x = (c / NC * 2 - 1) * hw; fp.setXYZ(i, x, y, z); fuv.setXY(i, x / W + .5, d / W); }
    }
    fp.needsUpdate = true; fg.computeVertexNormals();
  };
  const cremeV = creme.clone(); cremeV.shadowSide = T.DoubleSide;
  const f1 = add(env, fg, cremeV), f2 = add(env, fg, futterM({ side: T.BackSide }), 0, 0, 0, { cast: false }); f1.frustumCulled = f2.frustumCulled = false;

  // ── Wachssiegel ──
  const emb = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); g.filter = 'blur(2.2px)'; g.fillStyle = '#fff'; g.strokeStyle = '#fff';
    g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.stroke();
    for (const [y, w, h] of [[52, 34, 46], [82, 50, 50], [118, 66, 54]]) { g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + w * .4, y + h * .8, 128 + w, y + h); g.quadraticCurveTo(128, y + h * .86, 128 - w, y + h); g.quadraticCurveTo(128 - w * .4, y + h * .8, 128, y); g.fill(); }
    g.fillRect(118, 168, 20, 26); g.save(); g.translate(128, 46); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 5 * PI - PI / 2, q = i % 2 ? 7 : 17; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.restore();
    const d = g.getImageData(0, 0, 256, 256).data; return (x, y) => { const X = Math.round((x * .5 + .5) * 255), Y = Math.round((-y * .5 + .5) * 255); return X < 0 || Y < 0 || X > 255 || Y > 255 ? 0 : d[(Y * 256 + X) * 4] / 255; };
  })();
  const wachs = mat(0xa80f1c, { rough: .32, clear: .7, sheen: 0xff4030 });
  const siegelTeile = (() => {
    const NA = 150, NRr = 74, P = [], A = [], B = [];
    const Rm = a => 1.3 + .07 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5 + 2.2) + .035 * Math.sin(a * 9);
    for (let i = 0; i <= NRr; i++) for (let j = 0; j <= NA; j++) {
      const a = j / NA * TAU, u = i / NRr, R = Rm(a) * u, x = Math.cos(a) * R, y = Math.sin(a) * R, e = 1 - u;
      let z = .3 * Math.sqrt(1 - Math.pow(clamp((u - .72) / .28), 2)); const inn = 1 - sm(clamp((R - .9) / .1)); z -= .11 * inn; z += .075 * inn * emb(x / .92, y / .92); if (e === 0) z = 0; P.push(x, y, z);
    }
    const jag = x => .05 + .16 * Math.sin(x * 4.3 + .6) + .1 * Math.sin(x * 11);
    for (let i = 0; i < NRr; i++) for (let j = 0; j < NA; j++) for (const t of [[0, NA + 1, NA + 2], [0, NA + 2, 1]]) { const q = t.map(k => i * (NA + 1) + j + k), cy = q.reduce((s, k) => s + P[k * 3 + 1], 0) / 3, cx = q.reduce((s, k) => s + P[k * 3], 0) / 3; (cy > jag(cx) ? A : B).push(...q); }
    const full = new T.BufferGeometry(); full.setAttribute('position', new T.Float32BufferAttribute(P, 3)); full.setIndex([...A, ...B]); full.computeVertexNormals();
    return [A, B].map(ix => { const g = full.clone(); g.setIndex(ix); return g; });
  })();
  const siegel = group(env), sA = add(siegel, siegelTeile[0], wachs), sB = add(siegel, siegelTeile[1], wachs); wachs.side = T.DoubleSide;
  const SD = 4.2;
  const kr = inst(env, new T.DodecahedronGeometry(.09), wachs, 26), krS = (() => { const r = rng(12); return Array.from({ length: 26 }, () => [(r() - .5) * 2.2, r(), r(), r(), r()]); })();
  const funken = particles(env, 90, { kind: 'burst', area: [5, 4, 3], size: .16, color: 0xffc766, gain: 3, add: true, at: [0, -.7, .5], seed: 5 });

  // ── Brief: drei Felder mit Falz ──
  const LW = 9, LH = 12.9, PH = LH / 3;
  const briefTex = canvasTex(1440, 2064, zeichneBrief);
  const rueck = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f7ecd6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c4942f'; g.translate(w / 2, h / 2); g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 8 * PI, q = i % 2 ? 9 : i % 4 ? 22 : 34; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); });
  const vorne = mat(0xffffff, { map: briefTex, rough: .85, emissive: 0xffffff, emissiveMap: briefTex, emissiveIntensity: .22 }), hinten = mat(0xffffff, { map: rueck, rough: .8, side: T.BackSide });
  const brief = group(S), feld = i => { const g = new T.PlaneGeometry(LW, PH, 1, 14), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, (uv.getY(k) + i) / 3); return g; };
  const mkFeld = (p, i) => { const g = feld(i), gb = g.clone(); for (let k = 0; k < gb.attributes.uv.count; k++) gb.attributes.uv.setY(k, gb.attributes.uv.getY(k) * 3 - i); const a = add(p, g, vorne), c = add(p, gb, hinten, 0, 0, 0, { cast: false }); vorne.shadowSide = T.DoubleSide; return [a, c]; };
  mkFeld(brief, 1);
  const oben = group(brief, 0, PH / 2, 0), unten = group(brief, 0, -PH / 2, 0);
  mkFeld(oben, 2).forEach(m => m.position.y = PH / 2); mkFeld(unten, 0).forEach(m => m.position.y = -PH / 2);

  // ── Dekoration rundum ──
  const deko = [], D = (o, x, y, z, rz = 0) => { o.position.set(x, y, z); o.rotation.z = rz; o.userData = { x, y, z, rz, rx: o.rotation.x, k: deko.length }; deko.push(o); return o; };
  const zweig = (x, y, a, n = 5) => { const g = group(S); for (let i = 0; i < n; i++) { const m = add(g, FIR, firMat, 0, 0, .25 + i * .13, { r: [i * 1.3, 0, (i - (n - 1) / 2) * .34] }); m.scale.setScalar(1 - Math.abs(i - (n - 1) / 2) * .13); } D(g, x, y, .1, a); };
  zweig(-11.5, 8.2, -.55); zweig(11.6, 8, PI + .5); zweig(-11.2, -8.3, .7); zweig(11.4, -8, PI - .75); zweig(-2.5, 10.4, -1.5, 4); zweig(3, -10.8, 1.75, 4);
  const kugelM = [0xb01020, 0xd39a35, 0x14533a].map(c => mat(c, { rough: .16, metal: .55, clear: 1 }));
  const kugel = (x, y, r, m) => { const g = group(S); add(g, ball(r, 40, 28), kugelM[m], 0, 0, r); add(g, cyl(r * .22, r * .22, r * .3, 16), MAT.gold, 0, r * 1.06, r); add(g, new T.TorusGeometry(r * .16, r * .035, 8, 20), MAT.gold, 0, r * 1.32, r); D(g, x, y, 0, (x * 1.7) % 2); };
  kugel(-7.3, 5.6, 1.15, 0); kugel(-9.2, 3.7, .72, 1); kugel(7.6, -5.3, 1.05, 1); kugel(9.3, -3.3, .7, 0); kugel(4.7, 6.8, .8, 2); kugel(-4.6, -6.4, .85, 2);
  const teig = mat(0xa8662f, { rough: .85, bump: TEX.rau, bs: 1.5 }), guss = mat(0xfff8ec, { rough: .4, clear: .3 });
  const zimtstern = (x, y, s, a) => { const g = group(S); add(g, extr(starShape(6, 1, .58, .22), .22, .07), teig); add(g, extr(starShape(6, .92, .53, .26), .06, .05), guss, 0, 0, .3); g.scale.setScalar(s); D(g, x, y, .08, a); };
  zimtstern(7.2, 5.1, 1, .2); zimtstern(8.9, 6.4, .85, .7); zimtstern(-7.4, -5, 1, .5); zimtstern(-9.1, -3.6, .8, 0); zimtstern(1.2, 7.6, .8, .4); zimtstern(-.9, -7.2, .85, .9);
  const zimt = mat(0x8a4a22, { rough: .8, bump: tisch, bs: 2, side: T.DoubleSide });
  const stange = (() => { const p = [], N = 36; for (let j = 0; j <= 1; j++) for (let i = 0; i <= N; i++) { const a = (i / N - .5) * 9.5, r = .1 + .15 * Math.abs(a) / 4.75; p.push(Math.sign(a) * .16 + Math.cos(a) * r, j * 3.4 - 1.7, Math.sin(a) * r + .3); } const g = new T.BufferGeometry(), ix = []; for (let i = 0; i < N; i++) ix.push(i, i + 1, i + N + 1, i + 1, i + N + 2, i + N + 1); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(p.length / 3 * 2 | 0, 2)); const uv = new Float32Array(p.length / 3 * 2); for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] = (i % (N + 1)) / N; uv[i * 2 + 1] = p[i * 3 + 1] / 4; } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
  const zb = group(S); for (let i = 0; i < 3; i++) add(zb, stange, zimt, i * .62 - .6, 0, i === 1 ? .28 : 0, { r: [0, 0, (i - 1) * .06] }); add(zb, new T.TorusGeometry(1, .07, 8, 40), mat(0xb01020, { rough: .7 }), 0, 0, .35, { r: [PI / 2, 0, 0] }).scale.set(1.02, .5, 1); D(zb, 7.9, .9, 0, .5);
  const orange = canvasTex(256, 256, (g) => { g.translate(128, 128); g.fillStyle = '#b5560c'; g.beginPath(); g.arc(0, 0, 126, 0, TAU); g.fill(); g.fillStyle = '#f3c47a'; g.beginPath(); g.arc(0, 0, 110, 0, TAU); g.fill(); for (let i = 0; i < 10; i++) { g.save(); g.rotate(i / 10 * TAU); g.fillStyle = i % 2 ? '#d9741a' : '#cf6512'; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(44, -88, 26, -101); g.quadraticCurveTo(0, -110, -26, -101); g.quadraticCurveTo(-44, -88, 0, -12); g.fill(); g.restore(); } });
  const oS = (x, y, a, t) => { const g = group(S), c = cyl(1.05, 1.05, .16, 40); add(g, c, [mat(0xa14a08), mat(0xffffff, { map: orange, rough: .45, clear: .3 }), mat(0xa14a08)], 0, 0, .1, { r: [PI / 2, 0, 0] }); g.rotation.x = t; D(g, x, y, .1, a); };
  oS(-7.8, .6, 0, 0); oS(-8.7, -.9, 1, .16); oS(6.3, 7.3, .5, 0); oS(-6, 7.9, .4, 0);

  const staub = particles(S, MOBIL ? 90 : 160, { kind: 'dust', area: [26, 24, 12], size: .1, speed: .3, color: 0xffcf88, gain: 1.6, add: true, opacity: .8, at: [0, 0, 6] });

  // ── Ablauf ──
  // o: Sekunden seit Klick (0 = zu); w: Sekunden seit «In die Küche»
  const OFFEN = 6.4;
  function update(o, w, t, ptr, hover) {
    kerze.intensity = 130 * (1 + .1 * Math.sin(t * 9) + .08 * Math.sin(t * 14.3 + 1)); staub.u.t.value = t;
    // Siegel
    const press = Math.sin(PI * seg(o, 0, .22)) * .1, riss = seg(o, .22, .6), idle = o <= 0 ? 1 + (hover ? .05 : 0) + .012 * Math.sin(t * 2.4) : 1;
    const open = lerp(0, PI - .03, sm(seg(o, .75, 2.3))) + .14 * Math.exp(-3 * Math.max(0, o - 2.3)) * Math.sin(Math.max(0, o - 2.3) * 9) * -1;
    const curl = Math.sin(PI * seg(o, .65, 2.4)) * -1.15 + seg(o, 1.8, 2.6) * -.05; flap(Math.max(0, open + (curl < 0 ? -curl * .35 : 0)), curl);
    siegel.scale.setScalar(idle - press);
    const [sy, sz, sa] = flapAt(SD, Math.max(0, open + (curl < 0 ? -curl * .35 : 0)), curl);
    siegel.position.set(0, H / 2 - SD, ZF + .075); const lift = [0, sy - (H / 2 - SD), sz - ZF - .062];
    const n = [0, Math.sin(sa), Math.cos(sa)]; sA.position.set(0, lift[1], lift[2]); sA.rotation.x = -sa; sA.position.y += riss * .05 * (1 - seg(o, .7, .8));
    sB.position.set(riss * .04, -riss * .09, 0); sB.rotation.z = -riss * .07;
    kr.visible = o > .2 && o < 3; if (kr.visible) { krS.forEach((k, i) => { const q = Math.max(0, o - .24), a = k[1] * TAU, v0 = 1.2 + k[2] * 2.4; kr.put(i, k[0] + Math.cos(a) * v0 * Math.min(q, .55), -.65 + Math.sin(a) * v0 * Math.min(q, .55), Math.max(.2, .4 + q * 4.5 * (0.6 + k[3]) - 9 * q * q), q * 7 * k[4], q * 5, 0, (.4 + k[3]) * (1 - seg(o, 2, 3))); }); kr.done(); }
    funken.u.amt.value = seg(o, .22, 1.7);
    an.material.opacity = 1;

    // Brief steigt aus dem Couvert, kommt näher, faltet sich auf
    const up = sm(seg(o, 2.2, 3.7)), nah = sm(seg(o, 3.3, 5)), auf = sm(seg(o, 4, 5.5)), auf2 = sm(seg(o, 4.5, 6.1));
    brief.visible = o > .3;
    const sway = nah * (1 - seg(w, 0, .5));
    let by = lerp(lerp(-1.05, 5.2, up), 0, nah), bz = lerp(.075, 9, nah);
    brief.position.set(sway * ptr.x * .25, by + sway * Math.sin(t * .9) * .06, bz);
    brief.rotation.set(sway * (-ptr.y * .07 + Math.sin(t * .7) * .012) - Math.sin(PI * nah) * .35, sway * ptr.x * .1, Math.sin(PI * nah) * -.09); brief.scale.setScalar(1);
    oben.rotation.x = (1 - auf) * (PI - .004) + .035 * auf; unten.rotation.x = -(1 - auf2) * (PI - .007) - .03 * auf2; oben.position.z = .004 * (1 - auf); unten.position.z = .012 * (1 - auf2);

    // Wind: alles wird vom Wirbel erfasst
    const k = Math.max(0, w), g = k * k;
    for (const d of deko) { const u = d.userData, s = clamp(k * 1.1 - (u.k % 7) * .06, 0, 9), s2 = s * s, a = s2 * .75, R = Math.exp(-s2 * .13) * (1 + Math.sin(PI * clamp(s)) * .12); d.position.set((u.x * Math.cos(a) - u.y * Math.sin(a)) * R, (u.x * Math.sin(a) + u.y * Math.cos(a)) * R, u.z + s2 * (1.3 + (u.k % 5) * .45)); d.rotation.set(u.rx + s2 * .8 * ((u.k % 3) - 1), s2 * .7, u.rz + s2 * 1.1); }
    const ew = g * .7; env.position.set(0, 0, g * 1.1); env.rotation.set(-g * .24, g * .16, -ew); env.scale.setScalar(Math.max(.05, 1 - k * .22));
    if (w > 0) { const q = sm(seg(w, 0, 2.6)); brief.rotation.z += -in2(k) * 1.9; brief.rotation.y += Math.sin(k * 5) * .35 * q; brief.rotation.x += k * k * .5; brief.position.z -= q * 9; brief.scale.setScalar(Math.max(.02, 1 - q * .98)); oben.rotation.x += Math.sin(k * 9) * .3 * q; unten.rotation.x += Math.cos(k * 8) * .3 * q; }
    key.intensity = 3.1 * (1 - .6 * seg(w, .8, 2.4));
  }
  function kamera(o, w, t, ptr, asp) {
    const z = sm(seg(o, 2.6, 5)), fov = 34, tv = Math.tan(fov * PI / 360), th = tv * asp;
    const d0 = Math.max(5.6 / tv, 6.1 / th) , rh = asp < 1.5 || innerWidth < 1000 ? 15.6 : 13.7, d1 = Math.max(rh / 2 / tv, 9.7 / 2 / th), mitte = rh < 14 ? 0 : -.75;
    const ein = 1 + .16 * (1 - out3(seg(t, 0, 2.6)));
    const a = [ptr.x * .9, -d0 * .24 + ptr.y * .7, d0 * .97 * ein], b = [0, mitte, 9 + d1], q = sm(seg(w, 0, 2.6));
    return { pos: a.map((x, i) => lerp(x, b[i], z)), tgt: [0, lerp(asp < 1 ? .3 : 0, mitte, z), lerp(0, 9, z)], fov: fov + q * 38, roll: RUHIG ? 0 : -in2(Math.max(0, w)) * .32, focus: lerp(0, d1, z) || undefined, ap: lerp(.55, .25, z) };
  }
  return { S, update, kamera, siegel, brief, OFFEN, key };
}

// ── Brief-Text auf Papier zeichnen ──
function zeichneBrief(g, w, h) {
  const r = rng(6), gr = g.createRadialGradient(w / 2, h / 2, w * .3, w / 2, h / 2, w * .95); gr.addColorStop(0, '#fcf4e2'); gr.addColorStop(1, '#efdcb8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { g.globalAlpha = .05; g.fillStyle = '#7a5020'; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1); } g.globalAlpha = 1;
  // Rahmen
  g.strokeStyle = '#b98a2e'; g.lineWidth = 5; g.strokeRect(52, 52, w - 104, h - 104); g.lineWidth = 2; g.strokeRect(68, 68, w - 136, h - 136);
  // Tannenzweige und Beeren in den Ecken
  const ast = (x, y, a, L) => { g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#5b3d1e'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L / 2, -14, L, 0); g.stroke(); for (let i = 0; i < L / 5; i++) { const u = i / (L / 5), X = u * L, Y = -28 * u * (1 - u); for (const s of [-1, 1]) { g.strokeStyle = ['#23492c', '#2f5f38', '#477a48'][Math.floor(r() * 3)]; g.lineWidth = 4.5; g.beginPath(); g.moveTo(X, Y); const l = (52 + r() * 16) * (1 - u * .55); g.lineTo(X + l * .75, Y + s * l * .72); g.stroke(); } } g.restore(); };
  const beere = (x, y, q) => { const b = g.createRadialGradient(x - q * .3, y - q * .35, q * .1, x, y, q); b.addColorStop(0, '#ff8a78'); b.addColorStop(.35, '#cf1f2b'); b.addColorStop(1, '#7c0c16'); g.fillStyle = b; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); };
  const ecke = (sx, sy) => { g.save(); g.translate(sx > 0 ? 0 : w, sy > 0 ? 0 : h); g.scale(sx, sy); ast(84, 84, .1, 330); ast(84, 84, 1.42, 330); ast(80, 80, .74, 170); beere(104, 100, 24); beere(148, 122, 20); beere(112, 148, 21); g.restore(); };
  ecke(1, 1); ecke(-1, 1); ecke(1, -1); ecke(-1, -1);
  g.textAlign = 'center';
  const X = KARTE_TEXT, mitte = w / 2;
  g.fillStyle = '#9c1622'; g.font = '104px "Berkshire Swash"'; X.titel.forEach((z, i) => g.fillText(z, mitte, 390 + i * 116));
  let y = 390 + X.titel.length * 116 + 10; g.fillStyle = '#b98a2e'; for (let i = -1; i < 2; i++) { g.save(); g.translate(mitte + i * 60, y - 34); g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 4 * PI, q = k % 2 ? 6 : i ? 15 : 25; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); g.restore(); }
  g.fillStyle = '#3a2417'; y += 72;
  for (const abs of X.text) {
    g.font = '500 87px Caveat'; const worte = abs.split(' ');
    const umbruch = max => { const z = ['']; for (const wt of worte) { const n = z[z.length - 1] ? z[z.length - 1] + ' ' + wt : wt; if (g.measureText(n).width > max && z[z.length - 1]) z.push(wt); else z[z.length - 1] = n; } return z; };
    let max = w - 290; const n0 = umbruch(max).length; while (umbruch(max - 20).length === n0 && max > 400) max -= 20; // ausgewogene Zeilen
    for (const z of umbruch(max)) { g.fillText(z, mitte, y); y += 91; } y += 36;
  }
  g.fillStyle = '#9c1622'; g.font = '700 92px Caveat'; g.fillText(X.gruss, mitte, y + 24); g.fillText(X.namen, mitte, y + 118);
}
