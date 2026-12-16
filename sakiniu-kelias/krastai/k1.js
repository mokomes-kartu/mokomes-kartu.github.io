/* Sakinių kelias – 1 kraštas „PAMARIO KOPOS“ (rytas).
   Siauras kopų žiedas tarp marių (viduje) ir jūros (išorėje); bėgiai eina marių pakrante per 8 medinius tiltus virš protakų.
   Devynios skirtingos vietos: stotelė, žvejų kaimelis, pušynas, didžioji kopa su saulės laikrodžiu, švyturys, rūkykla,
   mirusios kopos su valties griaučiais, paukščių žiedavimo stotis, vėtrungių alėja. Transportas – rankinė drezina.
   Mastelis: Ūla ~0,9 → drezina 2,2 → tiltai 9,5–13 → namai ~4,5 → pušys 4–8 → švyturys ~14 → didžioji kopa ~15. */
import { THREE, Kaupas, kaupoMedz, lerp, clamp, smooth, rnd, triuksmas, easeOut } from "../lipdymas.js";
const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function kurk(ctx){
  const g = new THREE.Group(), R = rnd(1907), N = triuksmas(11), dal = ctx.dal, tw = ctx.tw;
  const matS = kaupoMedz(), matLop = kaupoMedz({ color: 0x9a7f6c });

  /* =====================================================  kelias  ===================================================== */
  const rad = th => 46 + 4 * Math.sin(2 * th + .6) + 2.2 * Math.sin(3 * th + 2.1), auk = th => 1.8 + .4 * Math.sin(2 * th + 1) + .2 * Math.sin(3 * th + .4);
  const cp = []; for(let i = 0; i < 72; i++){ const th = i / 72 * PI * 2; cp.push(V3(Math.cos(th) * rad(th), auk(th), Math.sin(th) * rad(th))); }
  const kreive = new THREE.CatmullRomCurve3(cp, true, "catmullrom", .5); kreive.arcLengthDivisions = 3000;
  const NS = 1800, SP = kreive.getSpacedPoints(NS), L = kreive.getLength(), wrap = s => ((s % L) + L) % L;
  function P(s, d, h, out){ out = out || V3(); const u = wrap(s) / L * NS; let i = Math.floor(u); if(i >= NS) i = NS - 1; const f = u - i, a = SP[i], b = SP[i + 1];
    out.set(lerp(a.x, b.x, f), lerp(a.y, b.y, f) + (h || 0), lerp(a.z, b.z, f)); if(d){ const tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1; out.x += tz / l * d; out.z -= tx / l * d; } return out; }
  function T(s, out){ out = out || V3(); const u = wrap(s) / L * NS; let i = Math.floor(u); if(i >= NS) i = NS - 1; const j = (i + 3) % NS, k = (i - 2 + NS) % NS; return out.subVectors(SP[j], SP[k]).normalize(); }
  /* poliarinė lentelė: (x, z) → kelio parametras s, šoninis atstumas d (+ į jūrą), bėgių aukštis */
  const NB = 1440, sB = new Float32Array(NB + 1), rB = new Float32Array(NB + 1), yB = new Float32Array(NB + 1);
  { const A = SP.map((p, i) => i === NS ? PI * 2 : (Math.atan2(p.z, p.x) + PI * 2) % (PI * 2)); let j = 0;
    for(let b = 0; b <= NB; b++){ const th = b / NB * PI * 2; while(j < NS - 1 && A[j + 1] < th) j++; const f = clamp((th - A[j]) / Math.max(1e-6, A[j + 1] - A[j]), 0, 1), p = SP[j], q = SP[j + 1];
      sB[b] = (j + f) / NS * L; rB[b] = lerp(Math.hypot(p.x, p.z), Math.hypot(q.x, q.z), f); yB[b] = lerp(p.y, q.y, f); } }
  const pol = { s: 0, d: 0, y: 0 };
  function poliar(x, z){ let th = Math.atan2(z, x); if(th < 0) th += PI * 2; const u = th / (PI * 2) * NB, b = Math.min(NB - 1, Math.floor(u)), f = u - b; pol.s = lerp(sB[b], sB[b + 1], f); pol.d = Math.hypot(x, z) - lerp(rB[b], rB[b + 1], f); pol.y = lerp(yB[b], yB[b + 1], f); return pol; }

  /* tiltai (spragos centras) ir devynios zonos */
  const ST = [], TL = [9.5, 11, 12.5, 9.5, 12, 10, 13, 10.5]; for(let i = 0; i < 8; i++) ST.push(L * (.085 + i * .108));
  const dS = (a, b) => { const x = Math.abs(wrap(a) - wrap(b)); return x > L / 2 ? L - x : x; };
  const C = [ST[0] - 17]; for(let j = 1; j < 8; j++) C.push((ST[j - 1] + ST[j]) / 2); C.push(ST[7] + 23);
  const laukas = v => { const a = C.map((s, i) => [s, v[i]]); a.unshift([a[8][0] - L, a[8][1]]); a.push([a[1][0] + L, a[1][1]]);
    return s => { s = wrap(s); for(let i = 0; i < a.length - 1; i++) if(s >= a[i][0] && s <= a[i + 1][0]) return lerp(a[i][1], a[i + 1][1], smooth(.2, .8, (s - a[i][0]) / (a[i + 1][0] - a[i][0]))); return v[0]; }; };
  const AMP = laukas([3, 2.6, 5.5, 11, 5, 3, 9, 4.2, 4.5]), ZOL = laukas([.5, .55, 1, 0, .5, .4, 0, .8, .7]), PIL = laukas([0, 0, 0, 0, 0, 0, 1, 0, 0]);
  const PADS = [], pad = (s, d, r, dy) => { const p = P(s, d); PADS.push({ x: p.x, z: p.z, r, y: P(s).y - .45 + dy }); };
  const [c0, c1, c2, c3, c4, c5, c6, c7, c8] = C, S0 = ST[0];
  pad(S0 - 22, 6.6, 4.6, .12); pad(c1 - 6.5, 8, 4.2, .1); pad(c1 + .5, 9.6, 4.4, .1); pad(c1 + 6.6, 7.6, 4.1, .1); pad(c3, 17, 5.5, 10.5); pad(c4 + 2.5, 9.5, 5, 1.8); pad(c4 - 6, 6.6, 3.6, .1);
  pad(c5, 7.6, 7, .08); pad(c6 + 1, 6.6, 3.6, .3); pad(c7 - 1, 7, 6.6, .1);

  /* =====================================================  žemė  ===================================================== */
  function Hxz(x, z){
    if(Math.hypot(x, z) > 97) return -1.7;
    const q = poliar(x, z), s = q.s, d = q.d, yT = q.y, n1 = N(x * .085 + 31, z * .085 + 7), n2 = N(x * .3, z * .3 + 50); let h;
    if(d < 0){ const k = smooth(1.5, 9.5, -d); h = lerp(yT - .45, -1.6, k) + (n2 - .5) * .3 * smooth(2.2, 5, -d) * (1 - k); }
    else { const prof = smooth(2.4, 15, d) * (1 - smooth(21, 37, d)), land = 1 - smooth(30, 41, d); h = lerp(-1.6, yT - .45, land) + AMP(s) * prof * (.5 + .5 * n1) + (n2 - .5) * .5 * smooth(3, 8, d) * land; }
    for(const p of PADS){ const qd = Math.hypot(x - p.x, z - p.z); if(qd < p.r) h = lerp(p.y, h, smooth(p.r * .55, p.r, qd)); }
    let ch = 0; for(let i = 0; i < 8; i++){ const a = dS(s, ST[i]); if(a > 14) continue; const w = (TL[i] / 2 - .7) * (1 + Math.max(0, Math.abs(d) - 2) * .03); ch = Math.max(ch, 1 - smooth(w * .62, w * 1.12 + .6, a)); }
    h = lerp(h, -1.7, ch);
    const qi = Math.hypot(x - 2, z + 2); if(qi < 8) h = Math.max(h, 1.6 * (1 - (qi / 8) ** 2) - .5 + (n2 - .5) * .3);     /* salelė marių viduryje */
    return h;
  }
  { const TG = new THREE.PlaneGeometry(200, 200, 150, 150).rotateX(-PI / 2), tp = TG.attributes.position, tc = new Float32Array(tp.count * 3), c = new THREE.Color();
    const SM = new THREE.Color(0xf3e1ab), SV = new THREE.Color(0xfdf3d3), ZO = new THREE.Color(0xa8c06e), PK = new THREE.Color(0xcfc8b6), SL = new THREE.Color(0xdcc793), DG = new THREE.Color(0xa6dccf), GL = new THREE.Color(0x58aebb), PT = new THREE.Color(0xffffff);
    for(let i = 0; i < tp.count; i++){ const x = tp.getX(i), z = tp.getZ(i), h = Hxz(x, z), s = pol.s, d = pol.d; tp.setY(i, h);
      const n = N(x * .21 + 3, z * .21 + 90), nz = N(x * .12 + 70, z * .12);
      c.copy(SM).lerp(SV, clamp((h - 2.5) / 6, 0, 1) * .8 + n * .25);
      c.lerp(ZO, clamp(ZOL(s) * smooth(.42, .7, nz * .6 + smooth(2.5, 6, Math.abs(d)) * .5) * smooth(1, 1.6, h) * (d > 0 ? 1 : .5), 0, 1) * .85);
      c.lerp(PK, PIL(s) * smooth(2, 5, d) * .9);
      if(h < .55) c.lerp(SL, smooth(.55, .2, h)); if(h < .18) c.lerp(PT, smooth(.18, .09, h) * smooth(-.08, .02, h) * .9); if(h < 0) c.copy(DG).lerp(GL, smooth(0, -1.3, h));
      tc[i * 3] = c.r; tc[i * 3 + 1] = c.g; tc[i * 3 + 2] = c.b; }
    TG.setAttribute("color", new THREE.BufferAttribute(tc, 3)); TG.computeVertexNormals();
    const zeme = new THREE.Mesh(TG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); zeme.receiveShadow = true; g.add(zeme); }
  /* vanduo: marios viduje (ramios, žalsvos), jūra išorėje (mėlynesnė, su bangų keteromis) */
  const vand = new THREE.Mesh(new THREE.CircleGeometry(560, 64).rotateX(-PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { t: { value: 0 }, m1: { value: new THREE.Color(0x6fc7bd) }, m2: { value: new THREE.Color(0x86d3c4) }, j1: { value: new THREE.Color(0x4f9fd0) }, fogC: { value: new THREE.Color(0xf6e3cf) }, fN: { value: 70 }, fF: { value: 330 } },
    vertexShader: "varying vec3 vW;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform float t, fN, fF; uniform vec3 m1, m2, j1, fogC; varying vec3 vW;\nvoid main(){ vec2 p = vW.xz; float r = length(p);\n float w = sin(p.x * .5 + t + sin(p.y * .33 + t * .4) * 1.4) * .5 + sin(p.y * .66 - t * .8 + sin(p.x * .21 - t * .3) * 1.8) * .5;\n float g = smoothstep(.55, .95, w * .5 + .5), jura = smoothstep(54., 74., r);\n vec3 c = mix(mix(m1, m2, .5 + .5 * sin(p.x * .045 + p.y * .06 + t * .12)), j1, jura);\n float bg = smoothstep(.84, 1., sin(r * .5 - t * 1.2 + sin(atan(p.y, p.x) * 9.) * .8)) * jura;\n c += g * .13 + bg * .3;\n float f = smoothstep(fN, fF, length(vW - cameraPosition));\n gl_FragColor = vec4(mix(c, fogC, f), mix(.8, 1., max(f, jura * .5)));\n#include <colorspace_fragment>\n}" }));
  vand.renderOrder = 2; g.add(vand);

  /* =====================================================  statiniai (vienas tinklas)  ===================================================== */
  const K = new Kaupas(3);
  const ring = s => { const t = T(s); return { p: P(s), o: V3(t.z, 0, -t.x).normalize() }; };
  const ruoz = (a, b, zing) => { const n = Math.max(1, Math.ceil((b - a) / (zing || .6))), r = []; for(let i = 0; i <= n; i++) r.push(ring(a + (b - a) * i / n)); return r; };
  const stac = (d, y, w, h) => [[d - w / 2, y], [d + w / 2, y], [d + w / 2, y + h], [d - w / 2, y + h]];
  /* vietinės ašys: +x – važiavimo kryptis, +y – aukštyn, +z – į marias (kameros pusė) */
  const Mx = (s, d, h) => { const p = P(s, d || 0, h || 0), t = T(s), Z = V3(-t.z, 0, t.x).normalize(), Y = V3().crossVectors(Z, t).normalize(); return new THREE.Matrix4().makeBasis(t, Y, Z).setPosition(p); };
  const Wx = (s, d, y, kamp) => { const p = P(s, d), t = T(s), X = V3(t.x, 0, t.z).normalize(), Z = V3(-X.z, 0, X.x), m = new THREE.Matrix4().makeBasis(X, V3(0, 1, 0), Z).setPosition(p.x, y, p.z); if(kamp) m.multiply(new THREE.Matrix4().makeRotationY(kamp)); return m; };
  const Gx = (s, d, kamp, dy) => { const p = P(s, d); return Wx(s, d, Hxz(p.x, p.z) + (dy || 0), kamp); };
  const strypas = (B, ax, ay, az, bx, by, bz, st, col) => { const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz); B.b(l, st, st, col, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, Math.atan2(-dz, dx), Math.asin(dy / l)); };
  const MED = 0x8a6642, MED2 = 0xcaa46a, TAMS = 0x3a3f4a, BALT = 0xfdf8ec, RAUD = 0xd8402f, MEL = 0x3b6ea5, GELT = 0xf2c23c, AKM = 0x9c9a94;

  /* ---------- bėgiai, pabėgiai, balastas ---------- */
  for(let i = 0; i < 8; i++){ const a = ST[i] + .95, b = (i < 7 ? ST[i + 1] : ST[0] + L) - .95, zd = ruoz(a, b, .55); K.j = .02;
    K.sweep(zd, stac(.42, -.1, .07, .1), 0x70747e, true); K.sweep(zd, stac(-.42, -.1, .07, .1), 0x70747e, true);
    const a2 = ST[i] + TL[i] / 2 - .2, b2 = (i < 7 ? ST[i + 1] - TL[i + 1] / 2 : ST[0] + L - TL[0] / 2) + .2; K.j = .03;
    K.sweep(ruoz(a2, b2, .9), [[-1.5, -.52], [-1.0, -.2], [1.0, -.2], [1.5, -.52]], 0xbfb294, false); }
  K.j = .09; for(let s = .31; s < L; s += .62){ if(ST.some(c => dS(s, c) < 1.0)) continue; K.at(Mx(s)); K.b(.2, .1, 1.3, 0x7d5c40, 0, -.15, 0); } K.at();

  /* ---------- tiltai ---------- */
  const TP = [{ lent: 0xc9a06a, sij: 0x8a6642, pol: 0x6f5238, akc: GELT }, { lent: 0xd4b483, sij: 0x7a5a3c, pol: 0x5f4630, akc: BALT }, { lent: 0xb98d5c, sij: 0x6d4f36, pol: 0x5a4330, akc: MEL },
    { lent: 0x9b7653, sij: 0x4a3a32, pol: 0x3f322b, akc: RAUD }, { lent: 0xd9bd8c, sij: 0x8a6642, pol: 0x6f5238, akc: 0x3f8f6a }, { lent: 0xc49a66, sij: 0x7a5a3c, pol: 0x5f4630, akc: RAUD },
    { lent: 0xb5946b, sij: 0x6d5a48, pol: 0x57483b, akc: 0xf08a2a }, { lent: 0xd0ab78, sij: 0x7a5a3c, pol: 0x5f4630, akc: 0x6a8fd8 }];
  const statine = (x, y, z, k) => { K.c(.27 * k, .31 * k, .31 * k, 0x9a6b3f, x, y, z, 10); K.c(.31 * k, .27 * k, .31 * k, 0x9a6b3f, x, y + .31 * k, z, 10); K.c(.318 * k, .318 * k, .04 * k, 0x4a4a52, x, y + .12 * k, z, 10); K.c(.318 * k, .318 * k, .04 * k, 0x4a4a52, x, y + .46 * k, z, 10); };
  function tiltas(i){
    const c = ST[i], l = TL[i], a = c - l / 2, b = c + l / 2, st = i % 3, p = TP[i]; K.j = .1;
    for(let s = a + .21; s < b; s += .42){ if(Math.abs(s - c) < .98) continue; K.at(Mx(s)); K.b(.37, .08, 2.5, p.lent, 0, -.24, 0); } K.at(); K.j = .04;
    for(const d of [-.82, .82]) K.sweep(ruoz(a - .3, b + .3, .7), stac(d, -.52, .16, .24), p.sij, true);
    const np = Math.max(2, Math.round((l - 1.8) / 2.6));
    for(let q = 0; q <= np; q++){ const s = a + .9 + (l - 1.8) * q / np, y = P(s).y; K.at(Mx(s));
      for(const z of [-1.05, 1.05]) K.c(.12, .1, y + .75, p.pol, 0, -(y + 1.2), z, 7, z > 0 ? -.075 : .075);
      K.b(.2, .16, 2.4, p.pol, 0, -.6, 0); if(st !== 1 || q % 2 === 0){ K.b(.07, .07, 2.3, p.pol, 0, -1.5, 0, 0, 0, .78); K.b(.07, .07, 2.3, p.pol, 0, -1.5, 0, 0, 0, -.78); } }
    K.at();
    const bort = d => { K.sweep(ruoz(a, c - 1.08, .8), stac(d, -.2, .1, .14), p.akc, true); K.sweep(ruoz(c + 1.08, b, .8), stac(d, -.2, .1, .14), p.akc, true); };
    if(st === 0){ bort(-1.2); bort(1.2); }
    else if(st === 1){
      bort(-1.2);
      for(let s = a + .3; s <= b - .2; s += 1.25){ if(s > c - 1.2 && s < c + 2.55) continue; K.at(Mx(s)); K.b(.09, .9, .09, p.akc, 0, .25, -1.2); } K.at();
      for(const [y, w, h] of [[.62, .07, .09], [.24, .05, .06]]){ K.sweep(ruoz(a + .3, c - 1.2, .7), stac(1.2, y, w, h), p.akc, true); if(b - .2 > c + 2.6) K.sweep(ruoz(c + 2.6, b - .2, .7), stac(1.2, y, w, h), p.akc, true); }
    } else {
      for(const d of [-1.32, 1.32]){ const zd = ruoz(a, b, .45); zd.forEach((r, q) => { r.h = Math.sin(q / (zd.length - 1) * PI) * 2.8; }); K.sweep(zd, stac(d, -.3, .15, .18), p.akc, true); }
      for(let s = a + 1.1; s < b - .6; s += 1.1){ const hh = Math.sin((s - a) / l * PI) * 2.8; K.at(Mx(s)); for(const z of [-1.32, 1.32]) K.b(.05, hh, .05, 0xe9e2d0, 0, -.2 + hh / 2, z); } K.at();
    }
    for(const s of [a - .6, b + .6]){ K.at(Mx(s)); K.b(1.6, 1.8, 3.5, 0xa29e96, 0, -1.38, 0); K.s(.5, AKM, .5, -1.9, 1.9, 1.2, .8, 1, 0); K.s(.4, AKM, -.4, -1.9, -1.9, 1.3, .8, 1, 0); }
    for(const s of [a + .2, b - .2]){ K.at(Mx(s)); K.c(.06, .05, 2.0, TAMS, 0, -.2, -1.34, 6); K.b(.2, .24, .2, 0xffe9a0, 0, 1.92, -1.34); K.k(.19, .15, TAMS, 0, 2.04, -1.34, 4, 0, PI / 4); }
    /* balkonėlis už spragos – Lapės slėptuvė (statinė ir dėžė) */
    for(const k of [-1, 1]){ K.at(Mx(c + k * 1.04)); K.j = .1; for(const z of [-1.18, 1.18]){ K.b(.13, .78, .13, RAUD, 0, .19, z); K.b(.14, .2, .14, BALT, 0, .3, z); K.b(.14, .12, .14, BALT, 0, -.04, z); }
      for(const z of [-.85, -.3, .35, .9]){ const ll = .18 + R() * .34; K.b(ll, .07, .3, p.lent, -k * (.06 + ll / 2), -.27 - ll * .12, z, 0, k * (.15 + R() * .3)); } }
    K.at(Mx(c + 1.5)); K.j = .1; for(let q = 0; q < 4; q++) K.b(.41, .08, 1.35, p.lent, (q - 1.5) * .43, -.24, -1.9); K.j = .04;
    { const y = P(c + 1.5).y; for(const x of [-.65, .65]) K.c(.09, .08, y + .95, p.pol, x, -(y + 1.2), -2.45, 6); K.b(1.7, .1, .1, p.sij, 0, -.33, -2.5); }
    statine(-.5, -.2, -1.75, 1); if(i % 2) K.b(.44, .44, .44, 0xc9a56b, .72, .02, -2.2, .35); else { K.b(.5, .3, .4, 0xb98d5c, .75, -.05, -2.2, -.2); K.b(.3, .22, .3, 0xd9b77a, .72, .21, -2.2, .4); }
    /* semaforo stulpas prieš spragą */
    K.at(Mx(c - 1.55)); K.c(.05, .04, 2.3, 0xf5f0e6, 0, -.2, -1.45, 6); K.b(.11, .32, .11, TAMS, 0, .5, -1.45); K.b(.2, .34, .14, 0x2b2d33, 0, 1.8, -1.45); K.at(); K.j = .05;
  }
  for(let i = 0; i < 8; i++) tiltas(i);

  /* ---------- modeliai ---------- */
  function pusis(x, y, z, h, tip){ K.at(); const tr = h * .04 + .07, kam = 0xa4623f, zl = [0x3f7f4f, 0x4a8d57, 0x377249][Math.floor(R() * 3)];
    if(tip){ K.c(tr, tr * .6, h * .8, kam, x, y - .2, z, 6, (R() - .5) * .14, 0, (R() - .5) * .14); K.s(1, zl, x, y + h * .8, z, h * .27, h * .1, h * .27); K.s(1, zl, x + h * .1, y + h * .9, z - h * .06, h * .19, h * .085, h * .19); }
    else { K.c(tr, tr * .5, h * .5, kam, x, y - .2, z, 6); for(let j = 0; j < 3; j++) K.k(h * (.27 - j * .06), h * .37, zl, x, y + h * (.26 + j * .21), z, 7); } }
  function namas(m, sp, o){ o = o || {}; K.at(m); const w = o.w || 4.2, dd = o.d || 3.1, h = o.h || 2.1, st = o.stog || 0xb8a171, y0 = .3, ME = o.akc || MEL; K.j = .03;
    K.b(w + .25, .5, dd + .25, 0x9a958c, 0, .05, 0); K.b(w, h, dd, sp, 0, y0 + h / 2, 0); K.prism(w + .06, 1.55, dd + .02, sp, 0, y0 + h, 0); K.prism(w + .6, 1.75, dd + .8, st, 0, y0 + h - .06, 0);
    for(const x of [-(w / 2 + .32), w / 2 + .32]){ K.b(.07, .75, .1, BALT, x, y0 + h + 1.9, 0, 0, 0, .55); K.b(.07, .75, .1, BALT, x, y0 + h + 1.9, 0, 0, 0, -.55); }
    K.b(.42, .95, .42, 0xb4553c, w * .2, y0 + h + .95, -.25);
    for(const x of [-w / 2, w / 2]) for(const z of [-dd / 2, dd / 2]) K.b(.12, h, .12, BALT, x, y0 + h / 2, z);
    const zf = dd / 2 + .03, xd = -w * .24, xl = w * .2; K.b(.78, 1.42, .08, BALT, xd, y0 + .71, zf); K.b(.62, 1.3, .1, ME, xd, y0 + .67, zf + .01);
    K.b(.84, .84, .08, BALT, xl, y0 + 1.25, zf); K.b(.62, .62, .1, 0x86bfe6, xl, y0 + 1.25, zf + .01); K.b(.045, .62, .12, BALT, xl, y0 + 1.25, zf + .01); K.b(.62, .045, .12, BALT, xl, y0 + 1.25, zf + .01);
    for(const k of [-1, 1]) K.b(.2, .84, .06, ME, xl + k * .53, y0 + 1.25, zf);
    for(const k of [-1, 1]){ K.b(.08, .72, .72, BALT, k * (w / 2 + .03), y0 + 1.25, 0); K.b(.1, .52, .52, 0x86bfe6, k * (w / 2 + .04), y0 + 1.25, 0); } K.j = .05; }
  function svyturys(m){ K.at(m); K.j = .02; K.c(2.7, 2.3, .9, 0x8f8b86, 0, 0, 0, 10); let y = .9, r = 1.6; for(let j = 0; j < 6; j++){ K.c(r, r - .1, 1.75, j % 2 ? BALT : RAUD, 0, y, 0, 12); y += 1.75; r -= .1; }
    K.c(1.55, 1.45, .16, TAMS, 0, y, 0, 12); for(let a = 0; a < 12; a++){ const cx = Math.cos(a / 12 * 2 * PI) * 1.45, cz = Math.sin(a / 12 * 2 * PI) * 1.45, dx = Math.cos((a + 1) / 12 * 2 * PI) * 1.45, dz = Math.sin((a + 1) / 12 * 2 * PI) * 1.45; K.c(.03, .03, .5, TAMS, cx, y + .16, cz, 4); strypas(K, cx, y + .64, cz, dx, y + .64, dz, .04, TAMS); }
    K.c(.8, .8, 1.1, 0xfff3b0, 0, y + .16, 0, 8); K.c(.9, .9, .1, TAMS, 0, y + 1.26, 0, 8); K.k(.98, .85, RAUD, 0, y + 1.36, 0, 8); K.s(.13, GELT, 0, y + 2.25, 0);
    K.b(.72, 1.35, .2, MEL, 0, 1.55, 1.52); K.b(.9, .12, .3, BALT, 0, 2.28, 1.5); for(const [yy, rr] of [[4.3, 1.42], [7.6, 1.22], [10.2, 1.08]]) K.b(.34, .5, .14, 0x2f3f55, 0, yy, rr); K.j = .05; }
  function kurenas(B, bure, vt){ const KO = 0x3d302a; B.b(4.4, .75, 1.5, KO, 0, .22, 0); B.b(1.06, .75, 1.06, KO, 2.2, .22, 0, PI / 4); B.b(.9, .75, .9, KO, -2.2, .22, 0, PI / 4);
    B.b(4.3, .07, 1.3, 0x9a7a55, 0, .6, 0); for(const z of [-.76, .76]) B.b(4.6, .1, .08, 0xe3d2a8, 0, .6, z);
    B.c(.075, .05, 6.4, 0x6b4a32, .5, .55, 0, 6); B.b(2.9, 4.3, .05, bure, -1.0, 3.35, .06, 0, .05); B.b(3.1, .07, .07, 0x6b4a32, -1.0, 1.15, .06); B.b(3.0, .07, .07, 0x6b4a32, -.95, 5.5, .06, 0, .1);
    B.prism(.05, 3.7, 1.8, 0xf4ead2, 1.45, 1.0, 0, PI / 2); B.b(.5, .3, .4, 0xc9a56b, -1.3, .78, .25);
    B.b(.95, .42, .05, vt[0], .1, 7.2, 0); B.b(.95, .13, .06, vt[1], .1, 7.2, 0); for(let q = 0; q < 3; q++){ B.b(.1, .22, .05, vt[1], -.2 + q * .3, 7.52, 0); B.k(.09, .12, vt[0], -.2 + q * .3, 7.63, 0, 4); }
    B.b(.6, .07, .03, RAUD, -.68, 7.33, 0); B.b(.6, .07, .03, BALT, -.68, 7.09, 0); }
  function valtis(m, sp){ K.at(m); K.b(1.9, .36, .82, sp, 0, .18, 0); K.b(.58, .36, .58, sp, .95, .18, 0, PI / 4); K.b(.5, .36, .5, sp, -.95, .18, 0, PI / 4); K.b(1.75, .06, .66, 0xe9dcb8, 0, .34, 0); K.b(.1, .05, .8, MED, -.3, .37, 0); K.b(.1, .05, .8, MED, .45, .37, 0);
    for(const z of [-.42, .42]) K.b(2.0, .07, .05, BALT, 0, .33, z); }
  function vetrunge(m, sp){ K.at(m); K.c(.075, .05, 4.7, 0x6b4a32, 0, -.2, 0, 6); K.b(1.3, .5, .05, sp[0], .25, 4.65, 0); K.b(1.3, .16, .07, sp[1], .25, 4.65, 0);
    for(let q = 0; q < 4; q++){ K.b(.12, .3, .05, sp[2], -.28 + q * .35, 5.05, 0); K.k(.11, .15, sp[1], -.28 + q * .35, 5.2, 0, 4); } K.b(.5, .08, .03, RAUD, -.65, 4.8, 0); K.b(.5, .08, .03, BALT, -.65, 4.55, 0); K.b(.16, .34, .05, sp[2], 1.0, 4.65, 0); }
  function nendres(x, y, z, n){ K.at(); for(let q = 0; q < n; q++){ const hx = x + (R() - .5) * 1.3, hz = z + (R() - .5) * 1.3, hh = 1.0 + R() * .9, sp = [0xb9b565, 0xa7b65e, 0xc7bd6e][q % 3];
      if(q % 3 === 0){ K.c(.03, .02, hh, sp, hx, y, hz, 4); K.c(.05, .05, .24, 0x6b4a32, hx, y + hh - .05, hz, 5); } else K.k(.04, hh, sp, hx, y, hz, 4, (R() - .5) * .25, 0, (R() - .5) * .25); } }
  function gandras(x, y, z, ry){ K.at(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); for(const zz of [-.05, .05]) K.c(.013, .013, .44, 0xe5532d, 0, 0, zz, 4);
    K.s(1, 0xfdfdfb, 0, .57, 0, .3, .17, .15); K.s(1, 0x23252b, -.15, .57, 0, .2, .12, .16); K.c(.045, .04, .32, 0xfdfdfb, .2, .62, 0, 6, 0, 0, -.35); K.s(.068, 0xfdfdfb, .32, .95, 0); K.c(.022, .004, .27, 0xe5532d, .36, .94, 0, 5, 0, 0, -PI / 2 - .2); }
  function gulbe(x, z, ry){ const W = 0xffffff; K.at(new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z)); K.s(1, W, 0, .14, 0, .42, .2, .26); K.k(.14, .3, W, -.3, .12, 0, 5, 0, 0, 1.2); K.c(.05, .045, .32, W, .3, .2, 0, 6, 0, 0, -.5); K.c(.045, .04, .24, W, .44, .46, 0, 6, 0, 0, .3); K.s(.062, W, .39, .71, 0); K.c(.025, .005, .15, 0xf08a2a, .42, .7, 0, 5, 0, 0, -PI / 2 - .3); }
  function sausuolis(m, h){ const sp = 0x90877b; K.at(m); K.c(.17, .07, h, sp, 0, -.2, 0, 5); K.c(.06, .02, h * .4, sp, 0, h * .5, 0, 4, 0, 0, .9); K.c(.05, .02, h * .33, sp, 0, h * .66, 0, 4, 0, 0, -1.1); K.c(.04, .015, h * .25, sp, 0, h * .38, 0, 4, .9); }
  function tvora(sA, sB, d, col){ for(let s = sA; s < sB; s += .7){ K.at(Gx(s, d)); K.b(.08, .62, .08, col, 0, .31, 0); K.b(.72, .06, .04, col, .35, .5, 0); K.b(.72, .06, .04, col, .35, .26, 0); } }
  function zabtvore(sA, sB, d){ for(let s = sA; s < sB; s += .24){ K.at(Gx(s, d + Math.sin(s * 1.3) * .35)); K.b(.045, .5 + R() * .2, .045, 0x8a765c, 0, .22, 0, 0, (R() - .5) * .25); } }
  function stulpas(s, d){ K.at(Gx(s, d)); K.c(.07, .05, 3.5, 0x6b4a32, 0, -.2, 0, 6); K.b(.08, .08, 1.0, 0x6b4a32, 0, 3.0, 0); for(const z of [-.4, .4]) K.c(.04, .04, .1, 0xe9f0f0, 0, 3.04, z, 5); }
  function pluduras(x, z, sp){ K.at(); K.c(.28, .2, .45, sp, x, -.1, z, 8); K.k(.2, .3, sp, x, .35, z, 8); K.c(.02, .02, .55, TAMS, x, .6, z, 4); K.b(.2, .13, .02, sp, x + .1, 1.08, z); }
  function kuokstas(x, y, z){ K.at(); for(let q = 0; q < 3; q++) K.k(.05, .45 + R() * .4, q % 2 ? 0xb7c27a : 0x9db565, x + (R() - .5) * .3, y - .05, z + (R() - .5) * .3, 4, (R() - .5) * .5, 0, (R() - .5) * .5); }

  /* ---------- barstymas ---------- */
  const ZR = [[S0 - 31, S0 - TL[0] / 2 - 1.2]]; for(let j = 1; j < 8; j++) ZR.push([ST[j - 1] + TL[j - 1] / 2 + 1.2, ST[j] - TL[j] / 2 - 1.2]); ZR.push([ST[7] + TL[7] / 2 + 1.2, S0 + L - 31]);
  const UZIMTA = [];
  const laisva = (s, d, r) => { if(Math.abs(d) < 2.4 + (r || 0)) return null; for(let i = 0; i < 8; i++) if(dS(s, ST[i]) < TL[i] / 2 + 1.4) return null; const p = P(s, d); for(const q of PADS) if(Math.hypot(p.x - q.x, p.z - q.z) < q.r * .82 + (r || 0)) return null;
    for(const q of UZIMTA) if(Math.hypot(p.x - q.x, p.z - q.z) < q.r + (r || 0)) return null; p.y = Hxz(p.x, p.z); return p; };
  const barstyk = (zona, n, dA, dB, hmin, r, f) => { const [a, b] = ZR[zona]; for(let q = 0, bandymai = 0; q < n && bandymai < n * 12; bandymai++){ const s = lerp(a, b, R()), d = lerp(dA, dB, R()), p = laisva(s, d, r); if(!p || p.y < hmin) continue; f(p, s, d); q++; } };

  /* =====================================================  vietos  ===================================================== */
  const DUM = [];
  /* 0 – stotelė */
  namas(Gx(S0 - 22, 6.6, 0), 0x8c3b2e, { w: 3.8, stog: 0xb4472f }); DUM.push(Gx(S0 - 22, 6.6, 0).multiply(new THREE.Matrix4().makeTranslation(.76, 3.9, -.25)));
  K.at(); K.j = .08; K.sweep(ruoz(S0 - 31, S0 - 18.5, .8), stac(2.35, -.5, 1.5, .42), MED2, true); K.j = .05;
  for(const s of [S0 - 30.6, S0 - 18.9]){ K.at(Mx(s)); K.c(.06, .05, 2.3, TAMS, 0, -.08, -2.9, 6); K.b(.22, .26, .22, 0xffe9a0, 0, 2.34, -2.9); K.k(.2, .16, TAMS, 0, 2.47, -2.9, 4, 0, PI / 4); }
  { K.at(Mx(S0 - 26.2)); for(const x of [-1.2, 1.2]) K.c(.06, .06, 1.9, BALT, x, -.08, -3.0, 6); K.b(2.9, .72, .08, BALT, 0, 1.6, -3.0); K.b(3.0, .08, .12, MEL, 0, 1.98, -3.0); K.b(3.0, .08, .12, MEL, 0, 1.22, -3.0);
    K.at(Mx(S0 - 23)); K.b(1.3, .08, .4, MED2, 0, .32, -2.7); for(const x of [-.5, .5]) K.b(.08, .4, .36, MED, x, .12, -2.7); K.b(1.3, .5, .06, MED2, 0, .6, -2.9);
    K.at(Gx(S0 - 17.3, 3.3, .15)); for(let q = 0; q < 5; q++) K.b(1.9, .07, .32, q % 2 ? 0xdcc089 : 0xcfae74, (q % 2) * .08, .06 + q * .075, 0, .03 * q); K.at(Gx(S0 - 16.6, 4.3, 0)); statine(0, 0, 0, 1); statine(.7, 0, .15, .8); }
  /* 1 – žvejų kaimelis */
  namas(Gx(c1 - 6.5, 8, .1), 0x3f6fa8, { w: 3.7, akc: BALT }); namas(Gx(c1 + .5, 9.6, -.06), 0x8c3b2e, { stog: 0xb4472f }); namas(Gx(c1 + 6.6, 7.6, .16), 0xd9a441, { w: 3.5, akc: 0x3f8f6a });
  DUM.push(Gx(c1 + .5, 9.6, -.06).multiply(new THREE.Matrix4().makeTranslation(.84, 3.9, -.25)));
  tvora(c1 - 9, c1 - 3.6, 5.2, BALT); tvora(c1 + 3.6, c1 + 9.2, 4.8, BALT);
  for(let q = 0; q < 11; q++){ K.at(Wx(c1 + 2, -(3.4 + q * .92), .5)); K.j = .1; K.b(1.4, .08, .88, MED2, 0, 0, 0); K.j = .05; if(q % 3 === 1) for(const x of [-.62, .62]) K.c(.07, .07, 1.9, 0x6f5238, x, -1.7, 0, 6); }
  K.at(Wx(c1 + 6.2, -11.6, .04, .22)); kurenas(K, 0xa5512f, [MEL, BALT, RAUD]);
  valtis(Gx(c1 - 6, -4.6, .5, .1), MEL); valtis(Gx(c1 - 2.6, -4.9, -.3, .1), RAUD);
  { K.at(Gx(c1 - 1.5, 4.2, .2)); const tp = [[-1.3, 0], [0, .6], [1.3, 0]]; for(const [x, z] of tp) K.c(.05, .04, 2.2, MED, x, -.1, z, 5); strypas(K, -1.3, 2.05, 0, 0, 2.05, .6, .03, 0x7a8a72); strypas(K, 0, 2.05, .6, 1.3, 2.05, 0, .03, 0x7a8a72);
    for(let q = 0; q < 7; q++){ const u = q / 6, x = lerp(-1.3, 1.3, u), z = .6 - Math.abs(u - .5) * 1.2; strypas(K, x, 2.02, z, x + .25, .3, z + .5, .02, 0x7a8a72); if(q % 2 === 0) K.s(.07, 0xf08a2a, x + .12, 1.2, z + .25); } }
  /* 2 – pušynas */
  for(const s of [c2 - 8, c2, c2 + 8]) stulpas(s, 2.7);
  { K.at(Gx(c2 + 3.5, 3.6, .1)); for(let q = 0; q < 6; q++) K.c(.16, .16, 2.2, q % 2 ? 0xa4623f : 0x94583a, -1.1, .16 + Math.floor(q / 3) * .3 + (q > 4 ? .3 : 0), (q % 3) * .34 - .3 + Math.floor(q / 3) * .17, 7, 0, 0, -PI / 2); }
  /* 3 – didžioji kopa su saulės laikrodžiu */
  { K.at(Gx(c3, 17, 0)); K.j = .02; K.c(3.5, 3.7, .35, 0xcfcac0, 0, -.05, 0, 16); K.c(.45, .27, 6.6, 0xe9e3d5, 0, .3, 0, 4, 0, PI / 4); K.k(.3, .55, 0xe9e3d5, 0, 6.9, 0, 4, 0, PI / 4);
    for(let q = 0; q < 9; q++){ const a = -PI * .1 + q / 8 * PI * 1.2; K.b(.3, .34, .22, 0xb9b3a6, Math.cos(a) * 2.9, .42, Math.sin(a) * 2.9, -a); } K.j = .08;
    for(let q = 0; q < 26; q++){ const d = 2.9 + q * .5; if(d > 13.5) break; K.at(Gx(c3 - .3, d)); K.b(1.5, .1, .52, MED2, 0, .07, 0); if(q % 4 === 0) for(const x of [-.75, .75]) K.b(.07, .8, .07, MED, x, .45, 0); } K.j = .05; }
  zabtvore(c3 - 9, c3 - 3, 4.6); zabtvore(c3 + 3, c3 + 8.5, 5.4);
  /* 4 – švyturys */
  svyturys(Gx(c4 + 2.5, 9.5, 0)); namas(Gx(c4 - 6, 6.6, .12), 0xf6efe0, { w: 3.2, d: 2.7, stog: 0xb4472f, akc: RAUD });
  for(let q = 0; q < 6; q++){ const p = P(c4 + 2.5, 3 + q * .85); K.at(); K.c(.34, .36, .08, 0xb9b3a6, p.x + (q % 2 - .5) * .3, Hxz(p.x, p.z) - .02, p.z, 7); }
  for(let q = 0; q < 3; q++){ const p = P(c4 - 2 + q * 2.2, -14 - q * 1.5); pluduras(p.x, p.z, q % 2 ? RAUD : 0x3f8f6a); }
  /* 5 – rūkykla ir žuvų džiovykla */
  { K.at(Gx(c5 - 3, 8.6, .1)); K.b(2.5, 1.7, 2.1, 0x4d3c33, 0, .85, 0); K.prism(2.8, 1.05, 2.6, 0x6d2f25, 0, 1.7, 0); K.b(.62, 1.15, .06, 0x2f2622, 0, .6, 1.07); K.c(.28, .2, 1.6, 0x8f8b86, .6, 2.0, -.3, 6); DUM.push(Gx(c5 - 3, 8.6, .1).multiply(new THREE.Matrix4().makeTranslation(.6, 3.65, -.3)));
    K.at(Gx(c5 + 2.4, 5.4, .05)); for(const x of [-1.15, 1.15]) K.c(.05, .05, 1.7, MED, x, -.1, 0, 5); strypas(K, -1.25, 1.5, 0, 1.25, 1.5, 0, .05, MED); for(let q = 0; q < 7; q++){ K.s(1, 0xc7d2da, -.9 + q * .3, 1.22, 0, .06, .2, .03); K.k(.05, .1, 0xaab8c2, -.9 + q * .3, .95, 0, 4, PI); }
    K.at(Gx(c5 + 5.2, 7.4, 0)); statine(0, 0, 0, 1.1); statine(.8, 0, .2, 1); statine(.35, 0, .85, .9); K.b(.6, .5, .6, 0xc9a56b, -.9, .25, .4, .3); K.b(.5, .4, .5, 0xd9b77a, -.85, .7, .4, .6);
    namas(Gx(c5 + 2.6, 11.2, -.1), 0x6f4a35, { w: 3.4, d: 2.8, akc: BALT });
    K.at(Gx(c5 - 6.2, 4.4, .5)); K.b(1.9, .36, .82, 0x3f8f6a, 0, .28, 0, 0, 0, PI); K.b(.58, .36, .58, 0x3f8f6a, .95, .28, 0, PI / 4); K.b(.5, .36, .5, 0x3f8f6a, -.95, .28, 0, PI / 4); for(const x of [-.6, .6]) K.b(.1, .3, 1.0, MED, x, .12, 0); }
  /* 6 – mirusios kopos, valties griaučiai */
  { K.at(Gx(c6 + 1, 6.6, .35)); const sp = 0x8a8074; K.c(.13, .1, 5.4, 0x7d7468, -2.7, .1, 0, 6, 0, 0, -PI / 2); for(let q = 0; q < 7; q++){ const x = -2.2 + q * .74, hh = 1.5 - Math.abs(q - 3) * .16; for(const s of [-1, 1]) K.c(.07, .045, hh, sp, x, .05, s * .1, 5, s * .8); }
    K.c(.1, .07, 1.6, 0x7d7468, 2.6, .1, 0, 5, 0, 0, -.5); }
  for(const [ds, d, kp, h] of [[-8, 5.2, .25, 3.4], [-5.5, 9.5, -.2, 4.2], [-3.4, 4.2, .1, 2.6], [5.5, 4.4, -.3, 3.1], [7.6, 8.2, .2, 4.4], [4.6, 11, -.15, 3.6], [-7.5, 13, .3, 3.2], [8.5, 13.5, .1, 2.8]]) sausuolis(Gx(c6 + ds, d).multiply(new THREE.Matrix4().makeRotationZ(kp)), h);
  zabtvore(c6 - 9, c6 - 5.2, 3.4);
  { const p = P(c6 - 2, -13); gulbe(p.x, p.z, 1); const q = P(c6 + 1.5, -15.5); gulbe(q.x, q.z, 2.2); const r = P(c6 + 2.6, -12.4); gulbe(r.x, r.z, .4); }
  /* 7 – paukščių žiedavimo stotis */
  { const W = 0x9a7a55, W2 = MED2; K.at(Gx(c7 - 5, 6.6, .1)); for(const sx of [-1, 1]) for(const sz of [-1, 1]){ K.c(.09, .07, 3.75, W, sx * 1.15, -.2, sz * 1.15, 5, -sz * .07, 0, sx * .07); K.b(.07, 1.5, .07, W, sx * .95, 4.3, sz * .95); }
    K.b(2.2, .12, 2.2, W2, 0, 3.5, 0); for(const s of [-1, 1]){ K.b(2.0, .06, .06, W, 0, 4.3, s * .95); K.b(.06, .06, 2.0, W, s * .95, 4.3, 0); } K.k(1.8, .95, 0xb4472f, 0, 5.05, 0, 4, 0, PI / 4);
    for(const z of [-.25, .25]) strypas(K, 1.85, -.1, z, 1.15, 3.5, z, .07, W); for(let q = 1; q < 8; q++){ const y = q * .44 - .1; K.b(.05, .05, .5, W, 1.85 - (y + .1) * .194, y, 0); }
    K.at(Gx(c7 + .3, 7.2, .05)); const ZT = 0x6d7a64; for(let j = 0; j < 4; j++){ const r = 2.3 - j * .5, x = j * 1.9; for(let a = 0; a < 8; a++){ const t0 = a / 8 * PI, t1 = (a + 1) / 8 * PI; strypas(K, x, r * Math.sin(t0), r * Math.cos(t0), x, r * Math.sin(t1), r * Math.cos(t1), .07, ZT); } }
    for(const th of [.5, PI / 2, PI - .5, .95, PI - .95]) strypas(K, 0, 2.3 * Math.sin(th), 2.3 * Math.cos(th), 5.7, .8 * Math.sin(th), .8 * Math.cos(th), .03, 0x8a9a82);
    K.b(.9, .7, .7, W2, 6.3, .35, 0);
    K.at(Gx(c7 + 8, 4.6, 0)); K.c(.1, .08, 4.3, 0x6b4a32, 0, -.2, 0, 6); K.c(.8, .6, .28, 0x7a6248, 0, 4.1, 0, 8); const m = Gx(c7 + 8, 4.6, 0), e = m.elements; gandras(e[12], e[13] + 4.38, e[14], 1); gandras(e[12] + .3, e[13] + 4.38, e[14] + .25, 3.4); }
  /* 8 – vėtrungių alėja */
  { const VS = [[RAUD, BALT, MEL], [MEL, GELT, RAUD], [0x3f8f6a, BALT, RAUD], [GELT, MEL, BALT], [RAUD, GELT, 0x3f8f6a]]; VS.forEach((sp, q) => vetrunge(Gx(ST[7] + 9.5 + q * 5.6, 3.3 + (q % 2) * .7, (q % 2 ? .25 : -.2)), sp));
    K.at(Gx(c8 + 2, 6.5, -.2)); K.b(1.5, .08, .42, MED2, 0, .42, 0); for(const x of [-.6, .6]) K.b(.08, .42, .38, MED, x, .2, 0); K.b(1.5, .5, .06, MED2, 0, .72, -.2); }
  /* marios: salelė, plūdurai, kuolai su tinklais */
  { K.at(); pusis(1.5, Hxz(1.5, -1.5), -1.5, 5.2, 1); pusis(4.5, Hxz(4.5, -3.5), -3.5, 4.2, 1); K.s(.9, AKM, -1.5, .5, -4.5, 1.3, .7, 1, 0); K.s(.6, AKM, 5.5, .3, .5, 1.2, .7, 1, 0); sausuolis(new THREE.Matrix4().makeRotationZ(-.2).setPosition(-1, Hxz(-1, .5), .5), 2.6);
    K.at(new THREE.Matrix4().makeRotationY(.6).setPosition(-.45, Hxz(-1, .5) + 1.9, .4)); K.s(1, 0x23252b, 0, 0, 0, .12, .2, .1); K.c(.02, .005, .12, 0xd9a441, .05, .22, 0, 4, 0, 0, -1.4);
    nendres(6.8, -.2, -6.5, 9); nendres(-4.5, -.2, -6, 8); nendres(7.5, -.2, 3, 7);
    for(const [x, z, sp] of [[-18, 22, RAUD], [20, 21, 0x3f8f6a], [-25, -14, GELT], [26, -13, RAUD]]) pluduras(x, z, sp);
    for(const [sa, n, d] of [[c2 - 6, 9, -12.5], [c5 - 5, 8, -13], [c8 - 4, 10, -12]]){ let pr = null; for(let q = 0; q < n; q++){ const p = P(sa + q * 1.25, d + Math.sin(q) * .4); K.at(); K.c(.05, .04, 1.9, 0x6b5a48, p.x, -1.0, p.z, 5); if(pr) strypas(K, pr.x, .55, pr.z, p.x, .55, p.z, .025, 0x7a8a72); pr = p; if(q % 3 === 1) K.s(.08, 0xf08a2a, p.x, .1, p.z); } } }
  /* protakos: kiekvienoje – vis kas kita */
  { const pv = (i, ds, d) => P(ST[i] + ds, d); let p;
    valtis(Wx(ST[0] - 1.5, 7.5, .06, .5), GELT);
    p = pv(1, -2.2, 6.5); nendres(p.x, -.2, p.z, 9); gandras(p.x + .8, -.15, p.z + .5, 2.4);
    p = pv(2, -1, 8); K.at(); K.s(1, AKM, p.x, .1, p.z, 1.3, .7, 1.1, 0); K.s(.6, AKM, p.x + 1.2, .05, p.z + .6, 1.2, .6, 1, 0); K.at(new THREE.Matrix4().makeRotationY(1).setPosition(p.x, .8, p.z)); K.s(1, 0x23252b, 0, .2, 0, .13, .22, .11); K.c(.02, .005, .13, 0xd9a441, .06, .42, 0, 4, 0, 0, -1.4);
    p = pv(3, -1.5, 7); pluduras(p.x, p.z, RAUD); for(let q = 0; q < 5; q++){ const r = pv(3, -1.5 + q * .15, 8.2 + q * .9); K.at(); K.s(.09, q % 2 ? 0xf08a2a : BALT, r.x, .04, r.z); }
    p = pv(4, -2, 7.5); gulbe(p.x, p.z, 2.6); p = pv(4, -.6, 9.2); gulbe(p.x, p.z, 2.2);
    valtis(Wx(ST[5] - 1.2, 8, .06, 1.2), RAUD); p = pv(5, -1.2, 8); K.at(Wx(ST[5] - 1.2, 8, .06, 1.2)); K.c(.03, .02, 1.5, MED, .2, .3, 0, 5); K.prism(.04, 1.2, .9, BALT, .2, .55, .0, 0);
    p = pv(6, -1.8, 6.8); K.at(new THREE.Matrix4().makeRotationY(.7).setPosition(p.x, 0, p.z)); for(let q = 0; q < 4; q++) K.c(.14, .14, 2.1, q % 2 ? 0xa4623f : 0x94583a, -1.05, .02, (q - 1.5) * .29, 7, 0, 0, -PI / 2);
    p = pv(7, -2, 7); nendres(p.x, -.2, p.z, 8); K.at(); K.s(.8, AKM, p.x + 1.6, .1, p.z + 1.2, 1.2, .7, 1, 0); }
  /* tolimi burlaiviai jūroje */
  for(const [a, r, bure] of [[.6, 150, 0xf4ead2], [2.3, 175, 0xa5512f], [3.9, 140, 0xf4ead2], [5.3, 165, 0x8a3b2e]]){ K.at(new THREE.Matrix4().makeRotationY(a * 2).scale(V3(2.2, 2.2, 2.2)).setPosition(Math.cos(a) * r, 0, Math.sin(a) * r)); kurenas(K, bure, [RAUD, BALT, MEL]); }
  /* barstymas: pušys, krūmai, žolės kuokštai, akmenys, nendrės */
  [8, 9, 46, 5, 10, 6, 0, 12, 14].forEach((n, z) => barstyk(z, n, z === 1 ? 12 : z === 8 ? 9.5 : 3.2, 24, .9, 1.1, (p, s, d) => { pusis(p.x, p.y, p.z, 4 + R() * 3.6 + (z === 2 ? 1 : 0), R() < (z === 2 ? .3 : .55)); UZIMTA.push({ x: p.x, z: p.z, r: 1.3 }); }));
  barstyk(2, 5, -5.2, -3.2, .9, .5, p => { pusis(p.x, p.y, p.z, 3.6 + R() * 1.6, 1); UZIMTA.push({ x: p.x, z: p.z, r: 1 }); });
  [5, 7, 10, 0, 5, 3, 0, 7, 7].forEach((n, z) => barstyk(z, n, 2.8, 20, .9, .5, p => { K.at(); K.s(.55 + R() * .4, [0x6fa35a, 0x7fb062, 0x5f9652][Math.floor(R() * 3)], p.x, p.y + .2, p.z, 1.2, .75, 1.1); }));
  [14, 12, 10, 28, 14, 12, 24, 12, 16].forEach((n, z) => barstyk(z, n, 2.6, 26, .8, .2, p => kuokstas(p.x, p.y, p.z)));
  [5, 4, 4, 6, 8, 5, 7, 4, 5].forEach((n, z) => barstyk(z, n, -8, 14, -.3, .4, p => { K.at(); K.s(.3 + R() * .45, AKM, p.x, p.y + .08, p.z, 1.2, .7, 1, 0); }));
  [5, 2, 6, 3, 4, 4, 5, 6, 13].forEach((n, z) => barstyk(z, n, -8.6, -6.6, -.6, .3, p => { if(p.y < .25) nendres(p.x, Math.min(p.y, 0) - .1, p.z, 6 + Math.floor(R() * 4)); }));
  /* debesys */
  { const kd = new Kaupas(17); kd.j = .02; for(let q = 0; q < 9; q++){ const a = q / 9 * PI * 2 + R(), r = 150 + R() * 70, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 34 + R() * 26, k = 9 + R() * 8;
      for(let j = 0; j < 5; j++) kd.s(k * (.55 + R() * .5), j % 2 ? 0xffffff : 0xfff6ec, x + (j - 2) * k * .62, y + (R() - .3) * k * .25, z + (R() - .5) * k * .5, 1, .5, .8, 2); }
    var debesys = kd.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xb9b2aa, fog: false }), false); g.add(debesys); }
  const stat = K.mesh(matS); g.add(stat);

  /* stotelės lentelė su pavadinimu */
  { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = "#fdf8ec"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#23406a"; x.font = "900 60px system-ui,-apple-system,'Segoe UI',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("PAMARIO KOPOS", 256, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .66), new THREE.MeshLambertMaterial({ map: t })); m.applyMatrix4(Mx(S0 - 26.2).multiply(new THREE.Matrix4().makeTranslation(0, 1.6, -2.95))); g.add(m); }

  /* =====================================================  judantys daiktai  ===================================================== */
  /* burlaiviai (kurėnai) mariose */
  const laivai = [[0xa5512f, [MEL, BALT, RAUD], 16, .0], [0xf0e2bf, [RAUD, GELT, MEL], 24, 2.3], [0x8a3b2e, [0x3f8f6a, BALT, RAUD], 20, 4.4]].map(([bure, vt, r, f]) => { const B = new Kaupas(31); kurenas(B, bure, vt); const m = B.mesh(matS); g.add(m); return { m, r, f }; });
  /* žuvėdros */
  const zuv = []; { const zm = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), spg = new THREE.BoxGeometry(.62, .02, .2).translate(.31, 0, 0), kng = new THREE.BoxGeometry(.12, .1, .42);
    for(let i = 0; i < 7; i++){ const z = new THREE.Group(), a = new THREE.Mesh(spg, zm), b = new THREE.Mesh(spg, zm); b.scale.x = -1; z.add(new THREE.Mesh(kng, zm), a, b); g.add(z);
      zuv.push({ z, a, b, c: P(ST[(i * 3) % 8] + 3, -5 + (i % 3) * 6), r: 6 + i * 2.1, h: 5 + (i % 4) * 2, f: i * 1.7, v: (.34 + (i % 3) * .1) * (i % 2 ? 1 : -1) }); } }
  /* spragų dalys ir semaforai */
  const KP = new Kaupas(8); KP.j = .06; KP.b(.6, .08, 2.5, 0xe9cc93, 0, -.24, 0); KP.b(.2, .1, 1.3, 0x8a6642, 0, -.15, 0); for(const z of [-.42, .42]) KP.b(.634, .1, .07, 0x70747e, 0, -.05, z); const gp = KP.geom();
  const lempG = new THREE.SphereGeometry(.075, 10, 8), rankG = new THREE.BoxGeometry(.72, .13, .04).translate(.3, 0, 0), RD = 0xff3b30, ZL = 0x2fd36a, _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const TS = ST.map((c, i) => { const d = [], bz = []; for(let j = 0; j < 3; j++){ const m = new THREE.Mesh(gp, matS), M4 = Mx(c + (j - 1) * .634), p = V3(), q = new THREE.Quaternion(); M4.decompose(p, q, V3()); m.castShadow = m.receiveShadow = true; m.visible = false; g.add(m); d.push(m); bz.push({ p, q }); }
    const sm = new THREE.Group(); sm.applyMatrix4(Mx(c - 1.55)); g.add(sm); const lempa = new THREE.Mesh(lempG, new THREE.MeshBasicMaterial({ color: RD })); lempa.position.set(0, 1.8, -1.36); sm.add(lempa);
    const ranka = new THREE.Mesh(rankG, new THREE.MeshLambertMaterial({ color: RD })); ranka.position.set(0, 2.05, -1.45); sm.add(ranka); const jr = new THREE.Mesh(new THREE.BoxGeometry(.12, .135, .045), new THREE.MeshLambertMaterial({ color: 0xffffff })); jr.position.set(.42, 0, 0); ranka.add(jr);
    return { b: "tuscia", d, bz, lempa, ranka, c }; });
  const statyk = (o, j, m) => { const e = o.d[j], z = o.bz[j]; e.visible = true; e.material = m || matS; e.position.copy(z.p); e.quaternion.copy(z.q); };
  const _p = V3();
  const kliutis = {
    atstatyk(){ for(const o of TS){ o.b = "tuscia"; for(const e of o.d) e.visible = false; o.lempa.material.color.setHex(RD); o.ranka.rotation.z = 0; } },
    arteja(i, k, t){ const o = TS[i]; if(!o || o.b !== "tuscia") return; o.lempa.material.color.setHex(k > .72 && Math.sin(t * 13) > 0 ? 0x7a1612 : RD); o.ranka.rotation.z = Math.sin(t * 31) * .05 * smooth(.7, 1, k); },
    /* teisingai: trys naujos dalys nusileidžia iš viršaus ir užsifiksuoja, semaforas užsidega žaliai */
    sekme(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "ok"; const pr = [];
      o.d.forEach((e, j) => { const z = o.bz[j], kr = j - 1; pr.push(tw(.36, u => { e.visible = true; e.material = matS; const v = 1 - u * u; e.position.copy(z.p); e.position.y += v * (4.6 + j * .8); e.quaternion.copy(z.q).multiply(_q.setFromEuler(_e.set(v * 2.2 * (kr || 1), v * 1.5, v * kr * 1.2)));
        if(u >= 1 && !e.userData.b){ e.userData.b = 1; dal.spjauk(z.p, { n: 9, sp: [0xfff3a0, 0xffd23f, 0xffffff], v: 2.4, auk: 1.6, g: 5, dyd: .16, gyv: .7, skl: .8 }); ctx.krest(.25); } }, false, j * .13).then(() => { e.userData.b = 0; statyk(o, j); })); });
      pr.push(tw(.3, u => { o.ranka.rotation.z = u * .8; if(u > .3) o.lempa.material.color.setHex(ZL); }, null, .45)); return Promise.all(pr); },
    /* klaida: kraštinės dalys įkrinta kreivai, vidurinė įlūžta ir pliumpteli į vandenį */
    klaida(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "klaida"; const pr = [];
      for(const j of [0, 2]){ const e = o.d[j], z = o.bz[j], kr = j - 1; pr.push(tw(.3, u => { e.visible = true; e.material = matS; const v = 1 - u * u; e.position.copy(z.p); e.position.y += v * 3.4 - u * .12; e.quaternion.copy(z.q).multiply(_q.setFromEuler(_e.set(v * kr + u * .13 * kr, u * .12 * kr, kr * (.28 * u + v))));
        if(u >= 1 && !e.userData.b){ e.userData.b = 1; dal.spjauk(z.p, { n: 7, sp: [0xe9d7ae, 0xcbb58a], v: 1.6, auk: 1, g: 4, dyd: .2, gyv: .6, skl: .6 }); ctx.krest(.6); } }, false, j * .08).then(() => { e.userData.b = 0; })); }
      { const e = o.d[1], z = o.bz[1]; let pl = false; pr.push(tw(.85, u => { e.visible = u < 1; e.material = matS; e.position.copy(z.p); e.position.y += 3.2 - u * u * (z.p.y + 5.2); e.quaternion.copy(z.q).multiply(_q.setFromEuler(_e.set(u * 5, u * 1.3, u * 2.4)));
        if(!pl && e.position.y < .1){ pl = true; _p.set(z.p.x, .1, z.p.z); dal.spjauk(_p, { n: 22, sp: [0xffffff, 0xd8f3f0, 0x9fdcd6], v: 1.8, auk: 4.2, g: 9, dyd: .2, gyv: .9, skl: .7 }); dal.spjauk(_p, { n: 10, sp: [0xffffff], v: 2.2, g: 0, dyd: .26, gyv: .8, plok: 1, alf: .7 }); } }, false, .1)); }
      return Promise.all(pr); },
    /* lopas: kreivos dalys ištiesinamos, vietoj įlūžusios – tamsesnė lopo lenta */
    lopyk(i, staigiai){ const o = TS[i]; if(!o || o.b === "ok" || o.b === "lopyta") return Promise.resolve(); o.b = "lopyta"; o.lempa.material.color.setHex(0xffb020); o.ranka.rotation.z = .4;
      if(staigiai){ statyk(o, 0); statyk(o, 2); statyk(o, 1, matLop); return Promise.resolve(); }
      const q0 = [o.d[0].quaternion.clone(), null, o.d[2].quaternion.clone()], p0 = [o.d[0].position.clone(), null, o.d[2].position.clone()];
      return Promise.all([tw(.28, u => { for(const j of [0, 2]){ o.d[j].visible = true; o.d[j].position.lerpVectors(p0[j], o.bz[j].p, u); o.d[j].quaternion.slerpQuaternions(q0[j], o.bz[j].q, u); } }),
        tw(.3, u => { const e = o.d[1], z = o.bz[1]; e.visible = true; e.material = matLop; e.quaternion.copy(z.q); e.position.copy(z.p); e.position.y += (1 - easeOut(u)) * 1.6; if(u >= 1 && !e.userData.b){ e.userData.b = 1; dal.spjauk(z.p, { n: 8, sp: [0xe9d7ae, 0xcbb58a], v: 1.4, auk: .8, g: 3, dyd: .2, gyv: .5, skl: .6 }); ctx.krest(.3); } }, false, .12).then(() => { o.d[1].userData.b = 0; })]); },
    visos(){ TS.forEach((o, i) => { if(o.b === "tuscia" || o.b === "klaida") kliutis.lopyk(i, true); }); },
    busena: i => TS[i] && TS[i].b
  };

  /* =====================================================  drezina  ===================================================== */
  const tr = new THREE.Group(); g.add(tr);
  { const B = new Kaupas(5); B.j = .03; B.b(2.2, .1, 1.12, 0xd8442f, 0, .47, 0); for(const z of [-.585, .585]) B.b(2.24, .09, .06, GELT, 0, .46, z);
    for(let q = -4; q <= 4; q++) B.b(.02, .012, 1.1, 0xb53524, q * .24, .525, 0); for(const x of [-1.13, 1.13]) B.b(.07, .14, .96, TAMS, x, .45, 0);
    for(const x of [-.7, .7]) for(const z of [-.42, .42]) B.b(.16, .2, .1, TAMS, x, .34, z);
    for(const z of [-.3, .3]){ B.b(.06, .55, .06, 0x2f4f7a, -.125, .76, z, 0, -.47); B.b(.06, .55, .06, 0x2f4f7a, .125, .76, z, 0, .47); } B.c(.035, .035, .72, 0x55585f, 0, 1.0, -.36, 8, PI / 2);
    B.c(.022, .02, .62, TAMS, 1.0, .52, .44, 6); B.b(.13, .16, .13, 0xffe9a0, 1.0, 1.2, .44); B.k(.11, .09, TAMS, 1.0, 1.28, .44, 4, 0, PI / 4);
    B.b(.4, .22, .28, MEL, .62, .63, -.3); B.b(.42, .04, .3, 0x2f5a8a, .62, .75, -.3); B.b(.16, .03, .03, GELT, .62, .79, -.3);
    for(let q = 0; q < 3; q++) B.b(.9, .05, .16, 0xdcc089, .5, .55 + q * .055, .3 - q * .01, .06 * (q - 1)); B.c(.018, .015, .85, 0x6b4a32, -1.02, .52, -.48, 5); tr.add(B.mesh(matS)); }
  const asys = [-.7, .7].map(x => { const B = new Kaupas(9); B.j = 0; for(const z of [-.42, .42]){ const s = z > 0 ? 1 : -1; B.c(.25, .25, .09, 0x3c3e46, 0, 0, z - .045, 16, PI / 2); B.c(.2, .2, .11, 0xd8442f, 0, 0, z - .055, 14, PI / 2); B.c(.07, .07, .15, GELT, 0, 0, z - .075, 8, PI / 2);
      B.c(.285, .285, .025, 0x3c3e46, 0, 0, z - s * .05 - .0125, 16, PI / 2); for(let q = 0; q < 3; q++) B.b(.38, .04, .12, GELT, 0, 0, z, 0, q * PI / 3); }
    B.c(.03, .03, .84, 0x55585f, 0, 0, -.42, 6, PI / 2); const a = B.mesh(matS); a.position.set(x, .25, 0); tr.add(a); return a; });
  const svirt = (() => { const B = new Kaupas(4); B.j = .02; B.b(1.3, .07, .09, GELT, 0, 0, 0); for(const x of [-.62, .62]){ B.c(.028, .028, .76, TAMS, x, 0, -.38, 8, PI / 2); for(const z of [-.38, .38]) B.s(.045, RAUD, x, 0, z); } const m = B.mesh(matS); m.position.set(0, 1.0, 0); tr.add(m); return m; })();
  const vel = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, .1, 0, 0, -.1, 0, -.36, 0, 0], 3)), new THREE.MeshBasicMaterial({ color: 0xe5484d, side: THREE.DoubleSide })); vel.position.set(-1.02, 1.26, -.48); tr.add(vel);
  const ulaT = new THREE.Group(); ulaT.position.set(-.84, .52, 0); tr.add(ulaT);
  const _m = new THREE.Matrix4(); let faze = 0, svK = .1;
  const transportas = { g: tr, ulaT, ilgis: 2.2,
    vieta(s, kyl){ _m.copy(Mx(s)); tr.position.setFromMatrixPosition(_m); tr.quaternion.setFromRotationMatrix(_m); if(kyl) tr.position.y += kyl; },
    /* v – greitis; grąžina galinės rankenos vietą Ūlos vienetais (hx, hy; hy0 – vidurinė padėtis) */
    kadras(dt, v, t, Ku){ for(const a of asys) a.rotation.z -= v * dt / .25; const j = Math.min(1, Math.abs(v) / 2.5); faze += Math.abs(v) * dt * 1.7; svK = lerp(svK, Math.sin(faze) * .27 * j + .1 * (1 - j), Math.min(1, dt * 14)); svirt.rotation.z = svK;
      vel.rotation.y = Math.sin(t * 9) * .3 + Math.min(.5, Math.abs(v) * .04); return { hx: (-.62 * Math.cos(svK) + .84) / Ku, hy: (.48 - .62 * Math.sin(svK)) / Ku, hy0: .48 / Ku }; } };

  /* =====================================================  sąsaja  ===================================================== */
  let dumT = 0;
  return { g, L, P, T, st: ST, zonos: C, pradzia: S0 - 27, zeme: Hxz, kliutis, transportas,
    stok: { pries: 3.6, eiga: 1.5, po: i => TL[i] / 2 + 2.2 },               /* sustojimo vieta prieš spragą, riedėjimas, vieta už tilto */
    slepykla: i => ({ s: ST[i] + 1.7, d: 1.85, h: -.2, statS: ST[i] + 1.0, statD: 1.75, statH: .42 }),
    kelKam: [1, 2, 0, 3, 3, { a: [2.5, -11, 2.6], b: [.5, 4, 2.2] }, 0, 3, 1],                                       /* kelionės kamera kiekvienam ruožui */
    dangus: { virs: 0x4fa8ea, vid: 0xbfe4f6, hor: 0xffe3c4, apa: 0x86cfc8, saule: V3(-.5, .46, -.73).normalize(), saulSp: 0xffe9c4, rukas: 0xf6e3cf, rN: 70, rF: 330, pusD: 0xfff4e4, pusZ: 0xd6ac7c, pusI: 1.1, svSp: 0xffe6c2, svI: 1.85 },
    kadras(dt, t){ vand.material.uniforms.t.value = t; debesys.rotation.y = t * .004;
      for(const b of laivai){ const a = b.f + t * .024 * (b.r > 22 ? -1 : 1), k = b.r > 22 ? -1 : 1; b.m.position.set(Math.cos(a) * b.r, .03 + Math.sin(t * 1.1 + b.f) * .05, Math.sin(a) * b.r); b.m.rotation.set(Math.sin(t * .9 + b.f) * .03, Math.atan2(-Math.cos(a) * k, -Math.sin(a) * k), Math.sin(t * 1.3 + b.f) * .025); }
      for(const z of zuv){ const a = z.f + t * z.v, k = z.v > 0 ? 1 : -1; z.z.position.set(z.c.x + Math.cos(a) * z.r, z.h + Math.sin(t * .7 + z.f) * .8, z.c.z + Math.sin(a) * z.r); z.z.rotation.set(0, Math.atan2(-Math.sin(a) * k, Math.cos(a) * k), -.25 * k); const s = Math.sin(t * 7 + z.f) * .55; z.a.rotation.z = s; z.b.rotation.z = -s; }
      dumT += dt; if(dumT > .28){ dumT = 0; for(const m of DUM){ _p.setFromMatrixPosition(m); dal.spjauk(_p, { n: 1, sp: [0xf4f1ec, 0xe7e3dc], v: .12, auk: .7, g: -.22, dyd: .45, gyv: 3.2, aug: 1.5, alf: .5, skl: .1 }); } } },
    dispose(){ g.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
  };
}
