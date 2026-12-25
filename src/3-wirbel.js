// ───────── Szene 2: Flug durch den Wirbel ─────────
function baueWirbel() {
  const S = new T.Scene(); S.background = new T.Color(0x0a0410); S.fog = new T.Fog(0x2a0a12, 40, 170);
  const L = 190;
  const tu = { t: { value: 0 }, k: { value: 0 } };
  const tun = new T.Mesh(new T.CylinderGeometry(15, 5, L, 72, 60, true), new T.ShaderMaterial({
    side: T.BackSide, uniforms: tu, depthWrite: false,
    vertexShader: `varying vec2 u; uniform float t; void main(){u=uv; vec3 p=position; float a=p.y*.05+t; p.x+=sin(a)*3.*smoothstep(60.,-95.,p.y); p.z+=cos(a*.8)*3.*smoothstep(60.,-95.,p.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec2 u; uniform float t,k; ${GLSL_NOISE}
      float ring(vec2 p){ // nahtlos um den Zylinder
        float f=smoothstep(.85,1.,u.x); return mix(fbm(p),fbm(p-vec2(8.,0.)),f);}
      void main(){ float z=1.-u.y; float sw=u.x*8.;
        float tw=z*9.+t*1.5; vec2 p=vec2(sw+tw*0.,z*10.);
        float s1=sin((u.x*5.+z*4.5+t*1.1)*6.283), s2=sin((u.x*3.+z*7.+t*1.7)*6.283+1.3);
        float n=ring(vec2(sw,z*16.+t*5.));
        float band=smoothstep(.15,1.,s1*.6+n*.8), fein=pow(max(0.,s2*.5+.5),14.)*n*2.;
        vec3 nacht=vec3(.03,.012,.05), rot=vec3(.46,.02,.045), gold=vec3(1.5,.72,.2);
        vec3 c=mix(nacht,rot,band); c+=gold*fein*(.6+k); c+=gold*pow(max(0.,band*n),3.)*.7;
        c+=vec3(1.7,1.1,.55)*pow(z,5.)*(1.2+k*3.); gl_FragColor=vec4(c,1.);} `,
  }));
  tun.rotation.x = PI / 2; tun.position.z = -L / 2 + 8; S.add(tun);
  const licht = new T.Mesh(new T.CircleGeometry(9, 48), glow(0xffe2ac, 5)); licht.position.z = -L + 14; S.add(licht);
  S.add(new T.HemisphereLight(0xffe0b0, 0x5a1020, 1.6)); const pl = new T.DirectionalLight(0xfff0d0, 2.6); pl.position.set(3, 6, 8); S.add(pl);

  // Goldene Bänder
  const bM = new T.ShaderMaterial({ uniforms: tu, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: `varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 u; uniform float t; void main(){ float q=fract(u.x*2.5+t*.9); float a=smoothstep(0.,.75,q)*smoothstep(1.,.96,q)*sin(u.y*3.1416); gl_FragColor=vec4(vec3(2.6,1.35,.42)*a,a*.9);} ` });
  const baender = group(S); for (let b = 0; b < 6; b++) { const pts = []; for (let i = 0; i <= 90; i++) { const u = i / 90, a = u * 15 + b / 6 * TAU, R = lerp(8.5, 2.2, u) + (b % 2) * 1.6; pts.push(V(Math.cos(a) * R, Math.sin(a) * R, 4 - u * 170)); } baender.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 320, .11 + (b % 3) * .05, 5), bM)); }

  // Alles, was gleich in der Küche landet
  const flocke = (() => { const L = []; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; L.push(xf(xf(box(.09, 1, .09, .03, 1), 0, .5), 0, 0, 0, 0, 0, a)); for (const s of [-1, 1]) L.push(xf(xf(xf(box(.07, .38, .07, .02, 1), 0, .19), 0, 0, 0, 0, 0, s * .9), 0, .55, 0)); xf(L[L.length - 1], 0, 0, 0, 0, 0, a); xf(L[L.length - 2], 0, 0, 0, 0, 0, a); } return merge(L); })();
  const kaese = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(1.3, .42); s.lineTo(1.3, -.42); s.closePath(); return xf(extr(s, .55, .06), -.7, 0, -.27); })();
  const typ = [
    [hoernliGeo(.55, .27), mat(0xf4bf52, { rough: .35, clear: .4 }), 90, 1.25], [flocke, mat(0xeaf4ff, { rough: .2, emissive: 0x6688bb, emissiveIntensity: .7 }), 80, 1],
    [kaese, mat(0xf7c23c, { rough: .4, clear: .3 }), 34, 1.2], [ball(.6, 28, 20), mat(0xc01222, { rough: .14, metal: .5, clear: 1 }), 30, 1], [ball(.5, 28, 20), mat(0xe0a83c, { rough: .16, metal: .9 }), 26, 1],
    [extr(starShape(5, .9, .42, .12), .2, .07), mat(0xffc93d, { rough: .25, metal: .6, emissive: 0xaa6a10, emissiveIntensity: .8 }), 40, .9], [box(.85, .85, .85, .14), mat(0xf08c86, { rough: .4, clear: .5 }), 26, .8],
  ].map(([g, m, n, s], k) => { const r = rng(40 + k), n2 = MOBIL ? Math.ceil(n * .65) : n, I = inst(S, g, m, n2, { cast: false, recv: false }); I.d = Array.from({ length: n2 }, () => [r(), r(), r(), r(), r(), s * (.6 + r() * .8)]); return I; });
  const schnee = particles(S, MOBIL ? 500 : 1100, { kind: 'dust', area: [24, 24, 150], size: .13, speed: .5, color: 0xfff2dd, gain: 2, add: true, at: [0, 0, -70] });

  const DAUER = 6.6;
  function update(t) {
    const v = t * 13 + t * t * 4.2, sp = t * 1.3 + t * t * .24; tu.t.value = t * .9 + t * t * .1; tu.k.value = in2(seg(t, 3, DAUER));
    baender.rotation.z = -sp * 1.1; schnee.u.t.value = t * 3; schnee.position.z = -70 + (v * .7 % 40); schnee.rotation.z = -sp;
    for (const I of typ) {
      I.d.forEach((d, i) => { const z = -((d[0] * 165 - v * (1 + d[4] * .25)) % 165 + 165) % 165 + 6, u = -z / 165, a = d[1] * TAU - sp * 1.5 + u * 9, R = lerp(3.2 + d[2] * 6, 1.4 + d[2] * 2, clamp(u)); const s = d[5] * out3(seg(t, 0, .5)); I.put(i, Math.cos(a) * R, Math.sin(a) * R, z, t * (1 + d[3] * 3) + d[1] * 9, t * (1 + d[4] * 2.5), d[2] * 6 + t, s); }); I.done();
    }
    licht.scale.setScalar(.7 + 6 * Math.pow(seg(t, 3.4, DAUER), 3.2));
  }
  const kamera = t => ({ pos: [Math.sin(t * 1.4) * 1.1, Math.cos(t * 1.1) * .9, 6], tgt: [Math.sin(t * 1.4 + .7) * 1.6, Math.cos(t * 1.1 + .7) * 1.3, -30], fov: 72 + 26 * in2(seg(t, 2, DAUER)), roll: RUHIG ? 0 : t * .5 + t * t * .09, focus: 20, ap: .035 });
  return { S, update, kamera, DAUER };
}
