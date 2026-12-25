// ───────── Ton: Spieluhr und Küchengeräusche, live erzeugt ─────────
const TON = (() => {
  let A, haupt, musik, fx, hall, rausch, an = true, plan = [], uhr = 0, stimmen = [];
  const f = m => 440 * 2 ** ((m - 69) / 12);
  // Melodien: [MIDI-Ton, Schläge]; 0 = Pause
  const N = { C: 72, D: 74, E: 76, F: 77, G: 79, A: 81, B: 83, c: 84, d: 86, e: 88, f: 89, g: 67, a: 69, b: 71, H: 78 };
  const lied = s => s.trim().split(/\s+/).map(x => [x[0] === '-' ? 0 : N[x[0]], +x.slice(1)]);
  const LIED = {
    // Stille Nacht (Gruber 1818), 3/4
    stille: { bpm: 88, takt: 3, m: lied('G1.5 A.5 G1 E3 G1.5 A.5 G1 E3 d2 d1 B3 c2 c1 G3 A2 A1 c1.5 B.5 A1 G1.5 A.5 G1 E3 A2 A1 c1.5 B.5 A1 G1.5 A.5 G1 E3 d2 d1 f1.5 d.5 B1 c3 e3 c1.5 G.5 E1 G1.5 F.5 D1 C5 -1'), h: 'CCCCGGCCFFCCFFCCGGCCCGCC' },
    // Jingle Bells (Pierpont 1857), 4/4
    glocken: { bpm: 184, takt: 4, m: lied('E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E1 E1 D1 D1 E1 D2 G2 E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E1 G1 G1 F1 D1 C4'), h: 'CCCCFCGGCCCCFCGC' },
    // Deck the Halls (Wales, 16. Jh.), 4/4
    hallen: { bpm: 176, takt: 4, m: lied('G1.5 F.5 E1 D1 C1 D1 E1 C1 D.5 E.5 F.5 D.5 E1.5 D.5 C1 b1 C2 G1.5 F.5 E1 D1 C1 D1 E1 C1 D.5 E.5 F.5 D.5 E1.5 D.5 C1 b1 C2 D1.5 E.5 F1 D1 E1.5 F.5 G1 D1 E.5 H.5 G1 A.5 B.5 c1 B1 A1 G2 G1.5 F.5 E1 D1 C1 D1 E1 C1 A.5 A.5 A.5 A.5 G1.5 F.5 E1 D1 C2'), h: 'CCGCCCGCGCGGCCFC' },
  };
  const BASS = { C: [48, 55, 60, 64], F: [53, 60, 65, 69], G: [43, 55, 59, 62] };
  function start() {
    if (A) { A.resume(); return; }
    try { A = new (self.AudioContext || self.webkitAudioContext)(); } catch { return; }
    haupt = A.createGain(); haupt.gain.value = an ? .8 : 0; const c = A.createDynamicsCompressor(); haupt.connect(c).connect(A.destination);
    const L = A.sampleRate * 2.4, ir = A.createBuffer(2, L, A.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / L) ** 3; }
    hall = A.createConvolver(); hall.buffer = ir; const hg = A.createGain(); hg.gain.value = .3; hall.connect(hg).connect(haupt);
    musik = A.createGain(); musik.gain.value = .5; musik.connect(haupt); musik.connect(hall); fx = A.createGain(); fx.gain.value = .75; fx.connect(haupt); fx.connect(hall);
    rausch = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    uhr = setInterval(takt, 120); A.resume();
  }
  function ton(ziel, fr, t, dauer, laut, typ = 'sine', bis) { const o = A.createOscillator(), g = A.createGain(); o.type = typ; o.frequency.setValueAtTime(fr, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + dauer); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + .02); }
  const uhrton = (m, t, l = .2) => { ton(musik, f(m), t, 1.7, l); ton(musik, f(m) * 3.01, t, .5, l * .22); ton(musik, f(m) * 5.4, t, .16, l * .16); };
  function wind(t, dauer, laut, f0, f1, q = 1, typ = 'bandpass', an_ = .3) { const s = A.createBufferSource(); s.buffer = rausch; s.loop = true; const b = A.createBiquadFilter(); b.type = typ; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dauer); const g = A.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(laut, t + dauer * an_); g.gain.linearRampToValueAtTime(.0001, t + dauer); s.connect(b).connect(g).connect(fx); s.start(t, Math.random()); s.stop(t + dauer + .05); }
  // Lieder werden kurz im Voraus eingeplant
  function spiele(folge, ab = .1) { plan = []; if (!A) return; let t = A.currentTime + ab; plan.push({ folge, i: 0, t }); }
  function takt() {
    if (!A || A.state !== 'running') return;
    for (const p of plan) while (p.t < A.currentTime + 1.2) {
      if (!p.q || !p.q.length) { const n = p.folge[p.i++ % p.folge.length], L = LIED[n], b = 60 / L.bpm; let t = p.t; p.q = []; for (const [m, d] of L.m) { if (m) p.q.push([t, m, .2]); t += d * b; } const T0 = p.t; [...L.h].forEach((h, k) => { const B = BASS[h]; for (let s = 0; s < L.takt; s++) p.q.push([T0 + (k * L.takt + s) * b, L.takt === 3 ? B[s + (s ? 1 : 0)] : s % 2 ? B[2] : B[s ? 1 : 0], .085], ...(L.takt === 4 && s % 2 ? [[T0 + (k * L.takt + s) * b, B[3], .06]] : [])); }); p.q.sort((x, y) => x[0] - y[0]); p.ende = t + .1; }
      while (p.q.length && p.q[0][0] < A.currentTime + 1.2) { const [t, m, l] = p.q.shift(); if (t > A.currentTime - .05) uhrton(m, Math.max(t, A.currentTime), l); }
      if (p.q.length) { break; } p.t = p.ende; 
    }
  }
  const da = g => (...a) => { if (A) g(A.currentTime, ...a); };
  const S = {
    plopp: da((t, h = 1) => ton(fx, 280 * h, t, .12, .22, 'sine', 640 * h)), hack: da(t => { wind(t, .06, .5, 1900, 700, 1, 'bandpass', .05); ton(fx, 190, t, .08, .35, 'triangle', 90); }),
    klack: da(t => { ton(fx, 2300, t, .07, .12, 'triangle', 1500); wind(t, .05, .35, 3500, 1800, 1, 'bandpass', .05); }), wusch: da((t, d = .9, l = .3) => wind(t, d, l, 350, 1500, .8)), zisch: da((t, d) => wind(t, d, .13, 5200, 4300, .5, 'highpass', .06)),
    blubb: da((t, d) => { wind(t, d, .1, 420, 380, 1.4, 'lowpass', .1); for (let i = 0; i < d * 7; i++) ton(fx, 170 + Math.random() * 190, t + Math.random() * d, .09, .06, 'sine', 420 + Math.random() * 260); }),
    riesel: da((t, d) => { for (let i = 0; i < d * 26; i++) { const q = t + Math.random() * d; ton(fx, 1300 + Math.random() * 1500, q, .03, .035, 'triangle'); } }), giess: da((t, d) => { wind(t, d, .16, 900, 1300, 2.2, 'bandpass', .15); for (let i = 0; i < d * 9; i++) ton(fx, 300 + Math.random() * 300, t + Math.random() * d, .07, .05, 'sine', 750); }),
    ratsch: da(t => wind(t, .34, .16, 2600, 3900, 1.6, 'bandpass', .4)), ding: da(t => { ton(fx, 2093, t, 2.2, .26); ton(fx, 4186 * 1.01, t, 1.1, .09); }), tuer: da(t => { wind(t, .5, .16, 240, 170, 1.2, 'lowpass'); ton(fx, 95, t + .6, .16, .4, 'triangle', 60); }), glanz: da(t => [84, 88, 91, 96, 100].forEach((m, i) => ton(fx, f(m), t + i * .07, 1.1, .07))), klirr: da(t => { ton(fx, 3100, t, .5, .07); ton(fx, 4400, t + .03, .35, .04); }),
  };
  const E = [[.1, () => S.wusch(1.4, .3)], [1.2, S.glanz], [1.6, () => S.blubb(5)], [4, S.klack], [5.6, () => S.riesel(3)], [6.4, () => S.blubb(6.4)], ...[0, 1, 2, 3, 4, 5].map(i => [13.8 + i * .4, S.hack]), ...[0, 1, 2, 3, 4, 5].map(i => [16.97 + i * .35, S.hack]), [19.4, () => S.wusch(1.6, .2)], [20.6, () => S.zisch(8)], [23, () => S.wusch(.6, .2)], [24.5, () => S.wusch(.6, .2)], [26.8, () => S.wusch(1.4, .26)], ...[...Array(16)].map((_, i) => [28 + i * .24, () => S.plopp(.8 + Math.random() * .7)]),
    [33.4, S.klack], [34, () => S.plopp(.8)], [34.25, S.klack], [34.9, () => S.plopp(.9)], [36.5, () => S.giess(1.3)], [37.7, () => S.giess(1)], ...[0, 1, 2, 3, 4].map(i => [38.5 + i * .3, S.ratsch]), [41.4, () => S.giess(1.9)], ...[...Array(10)].map((_, i) => [44.4 + i * .436, S.ratsch]), [49.7, S.tuer], [50.4, () => S.wusch(1.8, .22)], [53.7, S.tuer], [55, () => S.blubb(5)], [60, S.ding], [60.6, S.tuer], [61, () => S.zisch(3)], [63.6, S.glanz], [66.8, () => S.wusch(2.8, .35)], [70.8, S.klack], [72.7, () => S.wusch(1, .12)], [75.25, S.klirr], [76, S.glanz], [80.6, S.glanz]];
  return {
    start, kueche() { spiele(['glocken', 'hallen'], .9); }, wirbel() { if (!A) return; const t = A.currentTime; musik.gain.setTargetAtTime(.12, t, .5); wind(t, 9.4, .55, 160, 1900, .7, 'bandpass', .82); wind(t + 1, 8, .16, 900, 5200, 3, 'bandpass', .85); for (let i = 0; i < 44; i++) ton(fx, f(72 + [0, 4, 7, 9, 12, 16, 19, 24][i % 8] + (i > 24 ? 5 : 0)), t + 1.6 + 7.2 * Math.pow(i / 44, .72), .7, .045); musik.gain.setTargetAtTime(.42, t + 9, .3); },
    couvert() { if (!A) return; const t = A.currentTime + .22; wind(t, .1, .8, 2600, 700, .8, 'bandpass', .03); ton(fx, 140, t, .12, .5, 'triangle', 70); S.glanz(); for (const [a, d, l] of [[.75, 1.2, .12], [2.1, 1.4, .14], [4, 1.1, .12], [4.7, 1.1, .1]]) wind(t + a, d, l, 1700, 3600, .6, 'bandpass', .4); musik.gain.setTargetAtTime(.5, t, .1); spiele(['stille'], 1.6); },
    ereignisse(a, b) { if (!A) return; for (const [t, g] of E) if (t > a && t <= b) g(); if (a < 69 && b >= 69) spiele(['stille'], 1.4); }, stopp() { plan = []; }, stumm() { start(); an = !an; if (haupt) haupt.gain.setTargetAtTime(an ? .8 : 0, A.currentTime, .05); return an; }, pause(p) { if (A) p ? A.suspend() : A.resume(); },
  };
})();
