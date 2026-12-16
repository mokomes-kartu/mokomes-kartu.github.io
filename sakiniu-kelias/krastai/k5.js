/* Sakinių kelias – 5 kraštas „SENAMIESČIO STOTIS“ (vakaras, lietus).
   Tramvajus žiedu važiuoja aplink miesto parką. 8 stotelės: perone laukia keleivis su skėčiu (jo žodžiai – tiesioginė kalba),
   kelią užtveria užkarda. Vietos: tramvajų depas, turgus, bažnyčia su laikrodžiu, miesto vartai virš gatvės, kavinių gatvelė,
   kanalas su tilteliu, teatras su kolonomis, laikrodžio bokštas, stotis. Šviečia langai, žibintai, tramvajaus žibintas; lyja.
   Mastelis: Ūla ~1,05 → tramvajus 3,8 × 2,6 → namai 6–10 → vartai ~11 → laikrodžio bokštas ~16 → bažnyčios bokštas ~18. */
import { pagrindas, vanduo, modeliai, PI, V3, THREE, Kaupas, lerp, clamp, smooth } from "./bendra.js";
import { kaupoMedz } from "../lipdymas.js";

export function kurk(ctx){
  const g = new THREE.Group(), dal = ctx.dal, tw = ctx.tw, matS = kaupoMedz(), matE = new THREE.MeshBasicMaterial({ vertexColors: true });
  const rad = th => 44 + 3.5 * Math.sin(2 * th + 1.7) + 2 * Math.sin(3 * th + .9), cp = []; for(let i = 0; i < 72; i++){ const th = i / 72 * PI * 2; cp.push(V3(Math.cos(th) * rad(th), .2, Math.sin(th) * rad(th))); }
  const B = pagrindas({ taskai: cp, st: L => [0, 1, 2, 3, 4, 5, 6, 7].map(i => L * (.085 + i * .108)), TL: [8, 8, 8, 8, 8, 8, 8, 8], seed: 67, tarpas: () => 6.5 });
  const { L, P, ST, C, R, N, Mx, Wx, ruoz, stac } = B, S0 = ST[0], [c0, c1, c2, c3, c4, c5, c6, c7, c8] = C, GT = .3;
  const K = new Kaupas(51), KE = new Kaupas(52); KE.j = .04; const M = modeliai(K, R, KE), { MED, MED2, TAMS, BALT, AKM, SVIES } = M, AKMS = 0x8a8794, LS = [0xffd98a, 0xffc06a, 0xffe9b0, 0xffb060], ZIB = [];
  const kan = (s, d) => smooth(6.6, 5.8, B.dS(s, c5)) * smooth(8.3, 9, d) * (1 - smooth(14.6, 15.3, d));

  /* =====================================================  žemė, vanduo, dangus  ===================================================== */
  B.H = (x, z) => { const rr = Math.hypot(x, z); if(rr > 98) return GT; const q = B.poliar(x, z), d = q.d; let h = Math.abs(d) < 4.3 ? .02 : GT; if(d > 0) h = lerp(h, -1.2, kan(q.s, d)); if(rr < 8.2) h = lerp(-.5, h, smooth(6.6, 8.2, rr)); return h; };
  { const GR = new THREE.Color(0x4a4858), GR2 = new THREE.Color(0x565468), ZO = new THREE.Color(0x3c6a4a), ZO2 = new THREE.Color(0x467852), TK = new THREE.Color(0x8a8490), DG = new THREE.Color(0x1f2c44);
    g.add(B.zeme((c, x, z, h) => { const d = B.pol.d, rr = Math.hypot(x, z), n = N(x * .3 + 5, z * .3 + 60); c.copy(GR).lerp(GR2, n); if(d < -5.6){ c.copy(ZO).lerp(ZO2, n); const a = Math.atan2(z, x); if(Math.abs(rr - 21) < 1.1 || Math.abs(rr - 9.6) < 1 || (rr < 34 && Math.abs(Math.sin(a * 2)) < .06 * 21 / Math.max(6, rr))) c.copy(TK); } if(h < 0) c.copy(DG); }, 200, 150)); }
  const DNG = { virs: 0x161d3c, vid: 0x2d3964, hor: 0x655a86, saule: V3(.3, .8, .4).normalize(), saulSp: 0x111118, rukas: 0x2a3152, rN: 18, rF: 130, pusD: 0x9aa8d8, pusZ: 0x4c4860, pusI: 1.0, svSp: 0xb0bce6, svI: .8 };
  const vand = new THREE.Mesh(new THREE.CircleGeometry(104, 48).rotateX(-PI / 2), vanduo({ m1: 0x1c2f4c, m2: 0x29446a, rukas: DNG.rukas, rN: DNG.rN, rF: DNG.rF, bang: .1, alfa: .93 })); vand.renderOrder = 2; g.add(vand);
  { const pl = new THREE.Mesh(new THREE.RingGeometry(96, 640, 48, 1).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x4a4858 })); pl.position.y = GT - .02; g.add(pl); }

  /* =====================================================  gatvė, bėgiai, šaligatviai, laidai  ===================================================== */
  K.j = .05; for(let s = 0; s < L; s += 2.2){ const zd = ruoz(s, Math.min(L, s + 2.2), 1.1); K.sweep(zd, [[-2.7, .14], [2.7, .14]], 0x6a6878, false); K.sweep(zd, [[2.7, .14], [2.7, GT], [5.7, GT]], 0x8e8a98, false); K.sweep(zd, [[-5.7, GT], [-2.7, GT], [-2.7, .14]], 0x8e8a98, false); }
  K.j = .02; for(const d of [-.42, .42]) K.sweep(ruoz(0, L, .7), stac(d, .14, .07, .06), 0x9a9fae, true); K.sweep(ruoz(0, L, 1.2), stac(0, 4.42, .035, .035), 0x23262e, true);
  for(let s = 2, q = 0; s < L; s += 9.2, q++){ if(ST.some(gs => { const u = B.wrap(s - gs + 5); return u < 8; })) s += 4; if(Math.abs(B.dS(s, c3)) < 3) continue; K.at(Mx(s)); K.c(.08, .06, 4.6, 0x3a3f4a, 0, .1, -3.0, 6); K.b(.06, .06, 3.1, 0x3a3f4a, 0, 4.5, -1.5); K.b(.04, .38, .04, 0x3a3f4a, 0, 4.28, -2.2); K.k(.26, .14, 0x3a3f4a, 0, 4.02, -2.2, 6); KE.at(Mx(s)); KE.s(.13, SVIES, 0, 3.97, -2.2); ZIB.push(P(s, 2.2, 3.75)); }
  K.at(); KE.at();

  /* =====================================================  pastatai  ===================================================== */
  const PAS = [0xe6c27a, 0xe9a07a, 0xf1e6c8, 0xa9cdb0, 0xa9c4e0, 0xd9865a, 0xe3d08a, 0xc9a9c9], STG = [0x9a4a3a, 0x7a3a30, 0x5a5f6a, 0x8a5a44], TR = 0xf3ecdc;
  const langai = (w, h, zf, y0) => { const fl = Math.max(1, Math.round((h - y0 + .4) / 2.1)), cols = Math.max(2, Math.floor(w / 1.45)); for(let f = 0; f < fl; f++) for(let c = 0; c < cols; c++){ const x = (c - (cols - 1) / 2) * (w / cols), y = y0 + f * 2.1, lit = R() < .55; if(y + .7 > h) continue; K.b(.78, 1.16, .06, TR, x, y, zf + .01); (lit ? KE : K).b(.6, .98, .08, lit ? LS[Math.floor(R() * 4)] : 0x2c3554, x, y, zf + .03); } };
  function mnamas(s, w, h, o){ o = o || {}; const dp = o.dp || 5, fr = o.fr || 6.3, m = Wx(s, fr + dp / 2, GT, o.kamp), sp = o.sp || PAS[Math.floor(R() * PAS.length)], st = o.stog || STG[Math.floor(R() * STG.length)], zf = dp / 2, rh = o.rh || 1.9 + R() * .8; K.at(m); KE.at(m); K.j = .03;
    K.b(w, h, dp, sp, 0, h / 2, 0); K.b(w + .08, .5, dp + .08, 0x6a6470, 0, .25, 0); K.b(w + .16, .16, dp + .16, TR, 0, h, 0);
    if(o.front){ K.prism(dp + .4, w * .45, w + .3, st, 0, h, 0, PI / 2); K.prism(.1, w * .45 - .25, w - .2, sp, 0, h, zf - .02, PI / 2); KE.b(.5, .7, .08, LS[1], 0, h + w * .14, zf + .05); } else K.prism(w + .3, rh, dp + .5, st, 0, h, 0);
    langai(w, h, zf, 3.6); const xd = -w / 2 + .9; K.b(1.0, 2.0, .08, TR, xd, 1.0, zf + .01); K.b(.8, 1.85, .1, o.durys || 0x5a3a2a, xd, .95, zf + .02);
    const vw = w - 2.6; if(vw > 1){ K.b(vw + .2, 1.6, .06, TR, xd + .9 + vw / 2, 1.5, zf + .01); KE.b(vw, 1.4, .08, o.vitr || LS[0], xd + .9 + vw / 2, 1.5, zf + .03); if(o.mark) for(let q = 0; q < 6; q++) K.prism(vw / 6 + .01, .45, 1.2, q % 2 ? 0xfdf8ec : o.mark, xd + .9 + vw / 12 + q * vw / 6, 2.35, zf + .55); }
    K.b(.42, 1, .42, 0x7a4a3a, w * .25, h + (o.front ? w * .2 : rh * .55), -.6); K.j = .05; }
  const fonas = (s, w, h, d) => { const m = Wx(s, d, GT, (R() - .5) * .3); K.at(m); KE.at(m); K.b(w, h, 5, [0x8a7a6a, 0x7a6a72, 0x6a7482, 0x86705e][Math.floor(R() * 4)], 0, h / 2, 0); K.prism(w + .3, 2.2, 5.5, STG[Math.floor(R() * 4)], 0, h, 0); for(let q = 0; q < 4; q++) KE.b(.55, .9, .06, LS[q % 4], (R() - .5) * (w - 1.2), 2.5 + R() * (h - 3.6), 2.53); };
  const eile = (z, ds, o) => ds.forEach(([dx, w, h, oo]) => mnamas(C[z] + dx, w, h, Object.assign({}, o, oo)));
  /* 0 – tramvajų depas */
  { const m = Wx(S0 - 24, 10.6, GT); K.at(m); KE.at(m); K.j = .03; K.b(10, 5, 7.4, 0x9a5a48, 0, 2.5, 0); K.prism(10.5, 2.1, 7.9, 0x5a5f6a, 0, 5, 0); K.b(10.2, .3, 7.6, TR, 0, 5, 0); for(const x of [-2.6, 2.6]){ K.b(3.3, 4, .1, TR, x, 2, 3.71); K.b(2.9, 3.7, .12, 0x2a2a34, x, 1.85, 3.72); KE.b(2.9, .5, .1, LS[1], x, 4.3, 3.73); for(const k of [-1, 1]) K.b(.07, .06, 6, 0x9a9fae, x + k * .42, -.12, 6.6); }
    KE.c(.7, .7, .08, 0xfff4d0, 0, 6.0, 3.95, 14, PI / 2); K.b(.06, .5, .06, TAMS, 0, 6.2, 4.02); K.b(.4, .06, .06, TAMS, .15, 6.0, 4.02); K.j = .05; }
  mnamas(S0 - 15.5, 4.4, 6.4, { front: 1 });
  /* 1 – turgus */
  eile(1, [[-6.4, 5, 7.2, { fr: 10.5 }], [-.6, 5.6, 6, { fr: 10.5, front: 1 }], [5.6, 5.2, 8, { fr: 10.5 }]]);
  for(const [dx, d, sp] of [[-6, 7.4, 0xd8402f], [-2, 7.8, 0x3b6ea5], [2.2, 7.4, 0x3f8f6a], [6.2, 7.9, 0xf2a23c]]){ const m = Wx(c1 + dx, d, GT, (R() - .5) * .2); K.at(m); KE.at(m); for(const x of [-1.05, 1.05]) for(const z of [-.5, .5]) K.c(.04, .04, 2.1, MED, x, 0, z, 5); K.b(2.2, .9, 1, MED2, 0, .45, -.1);
    for(let q = 0; q < 6; q++) K.prism(.38, .5, 1.6, q % 2 ? 0xfdf8ec : sp, -.95 + q * .38, 2.1, 0); for(let q = 0; q < 7; q++) K.s(.14, [0xf08a2a, 0xd8402f, 0x7fba58, 0xf2c23c][q % 4], -.9 + q * .3, 1.0, .1 + (q % 2) * .2, 1, .9, 1, 0); KE.s(.09, SVIES, 0, 1.95, .3); ZIB.push(V3().setFromMatrixPosition(m).add(V3(0, 1.9, 0))); }
  /* 2 – bažnyčia */
  { const m = Wx(c2 + 1.5, 13.6, GT); K.at(m); KE.at(m); K.j = .03; const SN = 0xefe6d2, SG = 0x4a5f6a; K.b(5.4, 6.2, 9, SN, 0, 3.1, 0); K.prism(9.4, 3, 5.8, SG, 0, 6.2, 0, PI / 2); K.b(3.3, 12.2, 3.3, SN, 0, 6.1, 5.7); K.b(3.6, .3, 3.6, TR, 0, 12.2, 5.7); K.k(2.4, 6, SG, 0, 12.3, 5.7, 4, 0, PI / 4);
    K.b(.1, 1, .1, 0xf2c23c, 0, 18.7, 5.7); K.b(.55, .1, .1, 0xf2c23c, 0, 18.9, 5.7); KE.c(.85, .85, .08, 0xfff4d0, 0, 9.6, 7.33, 16, PI / 2); K.b(.07, .6, .05, TAMS, 0, 9.85, 7.42); K.b(.42, .07, .05, TAMS, .18, 9.6, 7.42);
    K.b(1.3, 2.4, .1, 0x5a3a2a, 0, 1.2, 7.36); KE.c(.6, .6, .08, 0xff9a5a, 0, 4.2, 7.34, 10, PI / 2); for(const zz of [-2.6, 0, 2.6]) for(const k of [-1, 1]) KE.b(.08, 2.4, .8, k > 0 ? 0x6aa8ff : 0xffb060, k * 2.72, 3.4, zz); for(const y of [11, 11]) K.b(.9, 1.3, 3.34, 0x2a2a34, 0, y, 5.7); K.j = .05; }
  mnamas(c2 - 6.2, 4.6, 6.6, { front: 1 });
  /* 3 – miesto vartai virš gatvės */
  { const m = Mx(c3); K.at(m); KE.at(m); K.j = .03; const SN = 0xe9dcc0, y0 = -.2; K.b(3.2, 5.2, 3, SN, 0, y0 + 2.6, -3.9); K.b(3.2, 5.2, 1.3, SN, 0, y0 + 2.6, 3.05); for(let a = 0; a < 8; a++){ const th = (a + .5) / 8 * PI; K.b(3.2, .7, 2.4 * PI / 8 * 1.2, SN, 0, y0 + 2.9 + 2.7 * Math.sin(th), 2.7 * Math.cos(th) * .89, 0, 0, -(th + PI / 2)); }
    K.b(3.2, 3.9, 9.1, SN, 0, y0 + 7.1, -.85); K.b(3.4, .25, 9.3, TR, 0, y0 + 5.2, -.85); K.prism(9.5, 2.3, 3.6, 0x9a4a3a, 0, y0 + 9.05, -.85, PI / 2); K.b(1.1, 1.3, 1.1, SN, 0, y0 + 10.4, -.85); for(const [yy, hh] of [[y0 + 7.3, 1.1], [y0 + 3, 1.3]]){ K.b(.9, hh + .2, .06, TR, 0, yy, 3.72); KE.b(.7, hh, .08, LS[1], 0, yy, 3.74); } K.b(3.4, .25, .1, TR, 0, y0 + 5.2, 3.74); K.k(.95, 1.5, 0x4a7a6a, 0, y0 + 11.05, -.85, 4, 0, PI / 4);
    for(const k of [-1, 1]){ for(const zz of [-3.4, -.85, 1.7]){ K.b(.06, 1.2, .8, TR, k * 1.61, y0 + 7.3, zz); KE.b(.08, 1, .62, LS[zz === -.85 ? 3 : 0], k * 1.63, y0 + 7.3, zz); } KE.s(.14, SVIES, k * 1.75, y0 + 4.2, 2.3); } K.j = .05; }
  eile(3, [[-6.6, 4.4, 7, { front: 1 }], [6.8, 4.6, 6.2, {}]]);
  /* 4 – kavinių gatvelė */
  eile(4, [[-6.2, 5.2, 6.4, { mark: 0xd8402f }], [-.4, 5.6, 8.2, { mark: 0x3f8f6a, front: 1 }], [5.8, 5.2, 6.8, { mark: 0x3b6ea5 }]]);
  for(const [dx, sp] of [[-5, 0xd8402f], [-1.5, 0xf2c23c], [2, 0x3f8f6a], [5.5, 0xd8402f]]){ const m = Wx(c4 + dx, 4.9, GT); K.at(m); K.c(.05, .05, .75, TAMS, 0, 0, 0, 5); K.c(.5, .5, .05, BALT, 0, .75, 0, 10); K.c(.03, .03, 2.3, MED, 0, 0, 0, 5); K.k(.95, .4, sp, 0, 2.1, 0, 8); for(const k of [-1, 1]) K.b(.3, .45, .3, MED2, k * .75, .22, 0); }
  { K.at(); KE.at(); let pr = null; for(let q = 0; q <= 30; q++){ const s = c4 - 7 + q * 14 / 30, u = (q % 10) / 10, p = P(s, 5.5); p.y = 3.6 - 4 * u * (1 - u) * .55; if(q % 10 === 0){ K.c(.05, .04, 3.4, TAMS, p.x, GT, p.z, 5); } if(pr) M.strypas(K, pr.x, pr.y, pr.z, p.x, p.y, p.z, .02, TAMS); KE.s(.075, [0xffd98a, 0xff8a6a, 0x9adfff, 0xb6ff9a][q % 4], p.x, p.y - .1, p.z, 1, 1, 1, 0); pr = p; } }
  /* 5 – kanalas su tilteliu */
  { K.at(); for(const d of [8.5, 15.1]){ K.sweep(ruoz(c5 - 6.3, c5 + 6.3, .8), stac(d, -.8, .4, 1.2), AKMS, true); for(let s = c5 - 6; s <= c5 + 6; s += 1.2){ K.at(Mx(s)); K.b(.07, .8, .07, TAMS, 0, .5, -d + (d < 10 ? .25 : -.25)); } K.at(); K.sweep(ruoz(c5 - 6, c5 + 6, .8), stac(d + (d < 10 ? -.25 : .25), .82, .05, .05), TAMS, true); }
    const m = Wx(c5, 11.8, 0); K.at(m); for(let a = -6; a <= 6; a++){ const ph = a / 6 * .7; K.b(1.7, .32, 5.4 * .7 / 6 * 1.1, AKMS, 0, -3.6 + 5.4 * Math.cos(ph), 5.4 * Math.sin(ph), 0, 0, ph); if(a % 2 === 0) for(const k of [-1, 1]) K.b(.07, .7, .07, TAMS, k * .8, -3.1 + 5.4 * Math.cos(ph), 5.4 * Math.sin(ph)); }
    M.valtis(Wx(c5 - 3.6, 10.2, .02, .3), 0xd8402f); M.valtis(Wx(c5 + 3.8, 13.4, .02, -.2), 0x3b6ea5); eile(5, [[-5.6, 4.8, 7, { fr: 16.6 }], [0, 5, 8.6, { fr: 16.6, front: 1 }], [5.6, 4.8, 6.4, { fr: 16.6 }]]);
    for(const dx of [-5, 5]){ K.at(Wx(c5 + dx, 7.6, GT)); KE.at(Wx(c5 + dx, 7.6, GT)); M.zibintas(0, 0, 0, 2.8, TAMS); ZIB.push(P(c5 + dx, 7.6, 3)); } }
  /* 6 – teatras */
  { const m = Wx(c6, 10.6, GT); K.at(m); KE.at(m); K.j = .03; const SN = 0xf1e6c8; K.b(11, 6.6, 6, SN, 0, 3.3, 0); K.prism(11.4, 2, 6.5, 0x5a5f6a, 0, 6.6, 0); for(let q = 0; q < 3; q++) K.b(10.6 - q * .5, .22, 1.8 - q * .45, AKMS, 0, .11 + q * .22, 3.8 - q * .22);
    for(let q = 0; q < 6; q++) K.c(.36, .32, 4.5, BALT, -4.25 + q * 1.7, .66, 3.7, 10); K.b(10.2, .55, 1.3, BALT, 0, 5.45, 3.6); K.prism(1.3, 1.8, 10.4, SN, 0, 5.72, 3.6, PI / 2); for(const x of [-3.4, 0, 3.4]){ K.b(1.5, 2.9, .08, TR, x, 2.1, 3.02); KE.b(1.25, 2.7, .1, LS[1], x, 2.1, 3.04); }
    for(const x of [-1.7, 1.7]) K.b(.9, 2.6, .05, 0xb8323a, x, 3.4, 3.35); for(const x of [-5, 5]){ K.c(.04, .03, 2, TAMS, x, 7.4, 0, 5); K.b(.8, .5, .04, x < 0 ? 0xf2c23c : 0x3f8f6a, x + .42, 9.1, 0); } K.j = .05; }
  mnamas(c6 - 8, 3.6, 6, {});
  /* 7 – laikrodžio bokštas ir kepyklėlė */
  { const m = Wx(c7 - 4.5, 8.4, GT); K.at(m); KE.at(m); K.j = .03; K.b(2.7, 11, 2.7, 0xb5654a, 0, 5.5, 0); K.b(3.1, 2.6, 3.1, 0xf1e6c8, 0, 12.3, 0); K.b(3.3, .25, 3.3, TR, 0, 11, 0); K.k(2.5, 3.2, 0x4a7a6a, 0, 13.6, 0, 4, 0, PI / 4); K.s(.18, 0xf2c23c, 0, 16.9, 0);
    for(const [x, z, ry] of [[0, 1.58, 0], [1.58, 0, PI / 2], [-1.58, 0, -PI / 2]]){ KE.c(.95, .95, .08, 0xfff4d0, x, 12.3, z, 16, PI / 2, ry); } K.b(.07, .7, .05, TAMS, 0, 12.6, 1.66); K.b(.5, .07, .05, TAMS, .2, 12.3, 1.66); K.b(.9, 1.9, .1, 0x5a3a2a, 0, .95, 1.36); for(const y of [4, 7]) KE.b(.5, .9, .08, LS[0], 0, y, 1.37); K.j = .05; }
  eile(7, [[1.2, 5.4, 6.2, { mark: 0xf2a23c, vitr: 0xffc06a }], [7, 4.6, 7.6, { front: 1 }]]);
  /* 8 – stotis */
  { const m = Wx(c8, 10.4, GT); K.at(m); KE.at(m); K.j = .03; const SN = 0xe6c27a; K.b(13.4, 5.2, 5.6, SN, 0, 2.6, 0); K.prism(13.8, 2.2, 6.1, 0x7a3a30, 0, 5.2, 0); K.b(4.2, 7.2, 5.8, SN, 0, 3.6, .2); K.prism(6.2, 2.4, 4.6, 0x7a3a30, 0, 7.2, .2, PI / 2); K.prism(.1, 2.15, 4.1, SN, 0, 7.2, 3.08, PI / 2);
    KE.c(.9, .9, .08, 0xfff4d0, 0, 6.2, 3.13, 16, PI / 2); K.b(.07, .7, .05, TAMS, 0, 6.5, 3.22); K.b(.5, .07, .05, TAMS, -.2, 6.2, 3.22); K.b(2, 2.8, .1, 0x5a3a2a, 0, 1.4, 3.12); KE.b(1.6, .7, .1, LS[1], 0, 3.2, 3.13);
    for(const x of [-5.4, -3.6, 3.6, 5.4]){ K.b(.84, 1.6, .06, TR, x, 2.3, 2.82); KE.b(.66, 1.4, .08, LS[0], x, 2.3, 2.84); } K.b(13.6, .16, 3, 0x4a5f6a, 0, 3.55, 4.2); for(const x of [-6.4, -3.2, 3.2, 6.4]) K.c(.07, .07, 3.2, TAMS, x, 0, 5.5, 6); K.j = .05; }
  /* antra eilė – tolimi namai ir bokštai */
  for(let z = 0; z < 9; z++){ if(z === 5) continue; for(const dx of [-7, -1, 5]) fonas(C[z] + dx + R() * 2, 5 + R() * 2, 8 + R() * 5, 17 + R() * 4); }
  for(const [a, r, h] of [[.9, 70, 20], [2.8, 78, 24], [4.6, 72, 18]]){ K.at(new THREE.Matrix4().setPosition(Math.cos(a) * r, GT, Math.sin(a) * r)); K.b(3.4, h, 3.4, 0x6a6f82, 0, h / 2, 0); K.k(2.6, 7, 0x4a5f6a, 0, h, 0, 4, 0, PI / 4); }
  /* stotelės (statinė dalis): peronas, pavėsinė, skelbimų stulpas, užkardos stulpelis */
  for(let i = 0; i < 8; i++){ const gs = ST[i]; K.at(); K.j = .04; K.sweep(ruoz(gs - 4.6, gs + 2, .7), stac(2.62, GT, 2.1, .2), 0xa8a2ae, true); K.sweep(ruoz(gs - 4.6, gs + 2, .7), stac(1.66, GT + .2, .14, .012), 0xf2c23c, true);
    K.at(Mx(gs - 2.2)); KE.at(Mx(gs - 2.2)); for(const x of [-1.5, 1.5]) K.c(.05, .05, 2.4, TAMS, x, .3, -3.5, 6); K.b(3.4, .1, 1.5, [0x3f8f6a, 0xd8402f, 0x3b6ea5][i % 3], 0, 2.72, -3.0, 0, 0, .12); K.b(3.3, 1.5, .05, 0x9fd0e6, 0, 1.6, -3.55); K.b(2, .08, .4, MED2, 0, .75, -3.25); for(const x of [-.8, .8]) K.b(.08, .45, .36, TAMS, x, .52, -3.25);
    K.c(.04, .04, 2.6, TAMS, 2.1, .3, -1.75, 5); K.c(.3, .3, .06, 0x3b6ea5, 2.1, 2.75, -1.78, 12, PI / 2); KE.b(.28, .1, .08, 0xffffff, 2.1, 2.75, -1.74);
    K.at(Mx(gs + 1.25)); K.c(.46, .46, 2.1, [0xe9dcc0, 0xd9c7a0][i % 2], 0, .3, -3.0, 12); K.k(.56, .4, 0x4a7a6a, 0, 2.4, -3.0, 12); for(let q = 0; q < 5; q++) K.b(.4, .5, .02, PAS[(q + i) % 8], Math.sin(q * 1.26) * .47, 1.1 + (q % 2) * .6, -3.0 + Math.cos(q * 1.26) * .47, q * 1.26);
    K.b(.44, .44, .44, 0xc9a56b, -.55, .52, -2.35, .3); K.at(Mx(gs + .25)); K.c(.07, .06, 1.3, 0xf5f0e6, 0, .3, -1.7, 6); K.b(.24, .3, .2, 0x2b2d33, 0, 1.75, -1.7); }
  K.at(); KE.at();
  /* parkas: tvorelė, suoliukai, žibintai, medžiai, pavėsinė, fontanas */
  for(let s = 0; s < L; s += 1.3){ K.at(Mx(s)); K.b(.06, .7, .06, 0x2c3038, 0, .45, 6.0); } K.at(); for(const y of [.72, .42]) K.sweep(ruoz(0, L, 1.3), stac(-6.0, y, .04, .04), 0x2c3038, true);
  for(let s = 6; s < L; s += 14.5){ if(ST.some(gs => { const u = B.wrap(gs - s + 4); return u < 15; })) continue; K.at(Mx(s)); KE.at(Mx(s)); M.zibintas(0, .1, 6.9, 2.7, TAMS); K.b(1.6, .08, .44, MED2, 2.5, .55, 7.2); for(const x of [1.9, 3.1]) K.b(.08, .45, .4, TAMS, x, .32, 7.2); K.b(1.6, .5, .06, MED2, 2.5, .85, 7.42); }
  const priesSt = s => ST.some(gs => { const q = B.wrap(gs - s + 6); return q < 18; });
  for(let z = 0; z < 9; z++) B.barstyk(z, 7, -33, -17.5, 0, 1.4, (p, s, d) => { if(Math.hypot(p.x, p.z) < 11) return; const t = R(); if(t < .6) M.lapuotis(p.x, p.y, p.z, 5 + R() * 3, [0x3f7a50, 0x4a8a58, 0xc98a3a, 0xb5653a]); else M.berzas(p.x, p.y, p.z, 5 + R() * 2.5); B.UZIMTA.push({ x: p.x, z: p.z, r: 1.5 }); });
  { const m = Wx(c6, -15, GT); K.at(m); KE.at(m); K.c(2.6, 2.7, .5, AKMS, 0, 0, 0, 8); for(let a = 0; a < 8; a++){ const x = Math.cos(a / 8 * PI * 2) * 2.3, z = Math.sin(a / 8 * PI * 2) * 2.3; K.c(.07, .07, 2.6, BALT, x, .5, z, 6); KE.s(.07, LS[a % 4], x * .96, 3, z * .96); } K.k(3, 1.5, 0x4a7a6a, 0, 3.1, 0, 8); K.s(.16, 0xf2c23c, 0, 4.7, 0); ZIB.push(V3().setFromMatrixPosition(m).add(V3(0, 2.6, 0)));
    K.at(new THREE.Matrix4().setPosition(0, 0, 0)); for(let a = 0; a < 16; a++) K.b(1.75, .7, .5, AKMS, Math.cos(a / 16 * PI * 2) * 8.3, .2, Math.sin(a / 16 * PI * 2) * 8.3, -a / 16 * PI * 2 + PI / 2); K.c(1, 1.2, 1.2, AKMS, 0, -.5, 0, 8); K.c(.5, .7, 1, AKMS, 0, .7, 0, 8); K.c(1.3, .9, .2, AKMS, 0, 1.7, 0, 10); }
  g.add(K.mesh(matS)); g.add(new THREE.Mesh(KE.geom(), matE));
  { const cv = document.createElement("canvas"); cv.width = 768; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = "#23304f"; x.fillRect(0, 0, 768, 128); x.fillStyle = "#ffe9b0"; x.font = "900 60px system-ui,-apple-system,'Segoe UI',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("SENAMIESČIO STOTIS", 384, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(5.4, .9), new THREE.MeshBasicMaterial({ map: t })); m.applyMatrix4(Wx(c8, 10.4, GT).multiply(new THREE.Matrix4().makeTranslation(0, 4.35, 2.9))); g.add(m); }
  /* žibintų švytėjimo aureolės ir lietus */
  { const cv = document.createElement("canvas"); cv.width = cv.height = 64; const x = cv.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,225,160,1)"); gr.addColorStop(.3, "rgba(255,205,130,.45)"); gr.addColorStop(1, "rgba(255,190,110,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(ZIB.flatMap(p => [p.x, p.y, p.z]), 3)); const pt = new THREE.Points(ge, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cv), size: 3.4, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5, fog: false })); pt.renderOrder = 4; g.add(pt); }
  const NL = 420, lp = new Float32Array(NL * 6), ls = []; for(let i = 0; i < NL; i++) ls.push({ x: Math.random() * 30 - 15, y: Math.random() * 16, z: Math.random() * 30 - 15, v: 15 + Math.random() * 6 });
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lp, 3)); const lietus = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xaec6f0, transparent: true, opacity: .33, depthWrite: false })); lietus.frustumCulled = false; lietus.renderOrder = 4; g.add(lietus);

  /* =====================================================  stotelių judančios dalys: keleivis, skėtis, burbulas, užkarda, lempa  ===================================================== */
  const KEL = [[0xc9b9a0, "ilg", 0xd8402f], [0x8a6a4a, "sp", 0xf2c23c], [0x7a7f8a, "ap", 0x3b6ea5], [0x9a7a56, "pel", 0x3f8f6a], [0xe08a3a, "sm", 0x8a5fc0], [0x2f3038, "sn", 0xf08a2a], [0xb9bcc6, "ap2", 0xe86a9a], [0x6a4a36, "ap", 0x2f9f9a]];
  const burbT = (() => { const cv = document.createElement("canvas"); cv.width = 128; cv.height = 96; const x = cv.getContext("2d"); x.fillStyle = "#fff"; x.strokeStyle = "#23304f"; x.lineWidth = 5; x.beginPath(); if(x.roundRect) x.roundRect(6, 6, 116, 64, 18); else x.rect(6, 6, 116, 64); x.fill(); x.stroke(); x.beginPath(); x.moveTo(40, 68); x.lineTo(34, 90); x.lineTo(60, 68); x.fill(); x.stroke(); x.fillStyle = "#fff"; x.fillRect(38, 60, 24, 9);
    x.fillStyle = "#d8402f"; x.font = "900 46px Georgia,serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("„ … “", 64, 36); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const burbM = new THREE.SpriteMaterial({ map: burbT, depthWrite: false }), lempG = new THREE.SphereGeometry(.085, 10, 8), RD = 0xff3b30, ZL = 0x2fd36a, _p = V3(), _q = V3();
  const TS = ST.map((gs, i) => { const [sp, aus, sk] = KEL[i], kg = new THREE.Group(), Bk = new Kaupas(80 + i); Bk.j = .03; const TM = 0x2a2420;
    Bk.s(1, sp, 0, .42, 0, .25, .32, .24); Bk.s(.21, sp, .02, .88, 0); Bk.s(1, 0xf3ecdc, .1, .4, 0, .16, .22, .17); for(const z of [-.1, .1]){ Bk.c(.05, .045, .16, TM, .02, 0, z, 5); Bk.s(.035, 0xffffff, .18, .93, z * .9); Bk.s(.02, TM, .205, .93, z * .9); }
    if(aus === "ilg") for(const z of [-.08, .08]) Bk.c(.05, .03, .42, sp, -.03, 1.02, z, 5, z * 2, 0, .15); else if(aus === "sm" || aus === "sp") for(const z of [-.12, .12]) Bk.k(.07, .16, sp, -.02, 1.03, z, 4); else if(aus !== "sn" && aus !== "pel") for(const z of [-.15, .15]) Bk.s(.085, sp, -.02, 1.05, z, .5, 1, 1);
    if(aus === "sn" || aus === "pel"){ Bk.k(.06, .16, 0xf2a23c, .2, .85, 0, 4, 0, 0, -PI / 2); if(aus === "sn"){ Bk.c(.2, .2, .03, TM, 0, 1.06, 0, 10); Bk.c(.13, .13, .16, TM, 0, 1.09, 0, 10); } else for(const z of [-.1, .1]) Bk.s(.07, 0xfff4d0, .15, .93, z * .9, .5, 1, 1); } else Bk.s(.04, TM, .225, .86, 0);
    if(aus === "sp") for(let q = 0; q < 7; q++) Bk.k(.05, .16, 0x5a4636, -.2 - (q % 2) * .04, .25 + q * .1, (q % 3 - 1) * .1, 4, 0, 0, 1.4); if(aus === "sm") Bk.s(1, sp, -.3, .5, 0, .15, .3, .14); if(i === 2) Bk.b(.06, .16, .1, 0xf3ecdc, .2, .98, 0);
    Bk.c(.014, .014, 1.0, TM, .24, .5, .14, 4); kg.add(Bk.mesh(matS)); const Bs = new Kaupas(90 + i); Bs.j = .02; for(let q = 0; q < 8; q++){ const a = q / 8 * PI * 2; Bs.b(.42, .02, .4, q % 2 ? sk : 0xfdf8ec, Math.cos(a) * .3, -.07, Math.sin(a) * .3, -a, .32); } Bs.k(.04, .12, TM, 0, .0, 0, 5);
    const sket = Bs.mesh(matS); sket.position.set(.24, 1.52, .14); kg.add(sket); const burb = new THREE.Sprite(burbM); burb.scale.set(1.15, .86, 1); burb.position.set(.1, 2.35, 0); kg.add(burb); g.add(kg);
    const G = new THREE.Group(); G.applyMatrix4(Mx(gs + .25)); g.add(G); const Ba = new Kaupas(70 + i); Ba.j = 0; for(let q = 0; q < 7; q++) Ba.b(.12, .14, .5, q % 2 ? 0xfdf8ec : 0xd8402f, 0, 0, .25 + q * .5); Ba.b(.26, .3, .26, TAMS, 0, 0, -.08); const sv = Ba.mesh(matS); sv.position.set(0, 1.45, -1.7); G.add(sv);
    const lempa = new THREE.Mesh(lempG, new THREE.MeshBasicMaterial({ color: RD })); lempa.position.set(0, 1.75, -1.59); G.add(lempa);
    return { b: "tuscia", kg, sket, burb, sv, lempa, gs, v0: P(gs - .55, 2.5, GT + .0), u: 0 }; });
  const statyk = o => { o.kg.visible = true; o.kg.scale.setScalar(1); o.kg.position.copy(o.v0); const t = B.T(o.gs - .55, _q); o.kg.rotation.set(0, Math.atan2(-t.z, t.x) + PI / 2 + .5, 0); o.sket.rotation.set(0, 0, 0); o.burb.visible = true; };
  const kliutis = {
    atstatyk(){ for(const o of TS){ o.b = "tuscia"; statyk(o); o.sv.rotation.x = 0; o.lempa.material.color.setHex(RD); } },
    arteja(i, k, t){ const o = TS[i]; if(!o || o.b !== "tuscia") return; o.lempa.material.color.setHex(k > .72 && Math.sin(t * 13) > 0 ? 0x7a1612 : RD); o.sv.rotation.x = Math.sin(t * 31) * .03 * smooth(.7, 1, k); o.kg.position.y = o.v0.y + Math.abs(Math.sin(t * (3 + k * 5))) * .06; o.burb.scale.setScalar(1.05 + Math.sin(t * 4) * .06); o.burb.scale.y *= .75; },
    /* teisingai: keleivis įšoka į tramvajų, užkarda pakyla */
    sekme(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "ok"; o.burb.visible = false; const p1 = P(ctx.S.s + .6, .9, .5);
      return Promise.all([tw(.55, u => { o.kg.position.lerpVectors(o.v0, p1, u); o.kg.position.y += Math.sin(u * PI) * .9; o.kg.scale.setScalar(1 - u * .75); if(u >= 1) o.kg.visible = false; }), tw(.4, u => { o.sv.rotation.x = -u * 1.3; if(u > .3) o.lempa.material.color.setHex(ZL); }, null, .35)])
        .then(() => { P(o.gs, 0, 1.8, _p); dal.spjauk(_p, { n: 14, sp: [0xfff3a0, 0xffd23f, 0xffffff], v: 2.4, auk: 1.4, g: 4, dyd: .15, gyv: .8, skl: 1.5 }); }); },
    /* klaida: balos pliūpsnis, keleivio skėtis išvirsta */
    klaida(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "klaida"; o.burb.visible = false; let pl = false;
      return tw(1.0, u => { if(!pl && u > .3){ pl = true; P(ctx.S.s + 1.6, .9, .2, _p); dal.spjauk(_p, { n: 26, sp: [0xbfd6f5, 0x8fb0e0, 0xffffff], v: 2.6, auk: 3, g: 9, dyd: .17, gyv: .8, skl: .9 }); ctx.krest(.6); }
        o.sket.rotation.x = smooth(.3, .5, u) * PI + Math.sin(u * 30) * .1 * (1 - u); o.kg.rotation.z = Math.sin(u * 34) * .08 * (1 - u); o.sv.rotation.x = Math.sin(u * 40) * .1 * (1 - u); }, false); },
    lopyk(i, staigiai){ const o = TS[i]; if(!o || o.b === "ok" || o.b === "lopyta") return Promise.resolve(); o.b = "lopyta"; o.lempa.material.color.setHex(0xffb020); o.burb.visible = false; if(staigiai){ o.sv.rotation.x = -1.3; return Promise.resolve(); } return tw(.5, u => { o.sv.rotation.x = -u * 1.3; }); },
    visos(){ TS.forEach((o, i) => { if(o.b === "tuscia" || o.b === "klaida") kliutis.lopyk(i, true); }); },
    busena: i => TS[i] && TS[i].b
  };
  kliutis.atstatyk();

  /* =====================================================  tramvajus  ===================================================== */
  const tr = new THREE.Group(), kb = new THREE.Group(); g.add(tr); tr.add(kb);
  { const Bk = new Kaupas(5); Bk.j = .02; const RA = 0xc8362e, KR = 0xf6ecd4, ST2 = 0x5a5f6a; Bk.b(3.05, .95, 1.5, RA, -.4, .75, 0); Bk.b(3.75, .2, 1.4, TAMS, 0, .24, 0); Bk.b(3.07, .1, 1.53, 0xf2c23c, -.4, 1.18, 0);
    for(let q = 0; q < 5; q++) Bk.b(.1, 1.02, 1.5, KR, -1.88 + q * .74, 1.73, 0); Bk.b(3.06, .24, 1.52, KR, -.4, 2.34, 0); Bk.b(4.0, .12, 1.66, ST2, 0, 2.5, 0); Bk.b(3.3, .12, 1.2, 0x6a6f7a, -.1, 2.61, 0);
    Bk.b(.8, .1, 1.5, 0x7a5a3c, 1.5, .4, 0); Bk.b(.1, .62, 1.5, RA, 1.88, .7, 0); for(const z of [-.71, .71]){ Bk.b(.8, .62, .08, RA, 1.5, .7, z); Bk.b(.06, 1.5, .06, KR, 1.86, 1.73, z * .96); } Bk.b(.84, .07, 1.53, 0xf2c23c, 1.5, 1.03, 0);
    for(const x of [-1.15, 1.15]) for(const z of [-.42, .42]) Bk.c(.2, .2, .1, 0x2a2d36, x, .2, z - .05, 10, PI / 2); Bk.b(.1, .34, .95, 0x23304f, 1.95, 2.72, 0); M.strypas(Bk, -.5, 2.66, 0, -1.85, 4.34, 0, .05, TAMS); Bk.c(.08, .08, .08, TAMS, -1.85, 4.36, -.04, 8, PI / 2); Bk.c(.05, .05, .62, TAMS, 1.74, .45, .25, 6); Bk.s(.07, 0xf2c23c, 1.2, 2.72, .5);
    kb.add(Bk.mesh(matS)); const Be = new Kaupas(6); Be.j = 0; Be.b(2.9, .9, 1.42, 0xffe2a0, -.4, 1.74, 0); Be.s(.13, 0xfff3c0, 1.94, .74, 0); Be.b(.06, .2, .7, 0xffe9b0, 2.005, 2.72, 0); kb.add(new THREE.Mesh(Be.geom(), matE)); }
  const rank = new THREE.Mesh(new THREE.BoxGeometry(.05, .05, .26), new THREE.MeshLambertMaterial({ color: 0xf2c23c })); rank.position.set(1.74, 1.08, .25); kb.add(rank);
  const sviesa = new THREE.PointLight(0xffd9a0, 30, 20, 1.6); sviesa.position.set(2.5, 1.3, 0); tr.add(sviesa);
  const ulaT = new THREE.Group(); ulaT.position.set(1.42, .45, .0); kb.add(ulaT);
  const _m = new THREE.Matrix4(); let vP = 0, pos = 0;
  const transportas = { g: tr, ulaT, ilgis: 3.8,
    vieta(s){ _m.copy(Mx(s)); tr.position.setFromMatrixPosition(_m); tr.quaternion.setFromRotationMatrix(_m); },
    kadras(dt, v, t, Ku){ const a = dt > 0 ? (v - vP) / dt : 0; vP = v; pos += (clamp(-a * .004, -.05, .05) - pos) * Math.min(1, dt * 4); kb.rotation.z = pos; kb.rotation.x = Math.sin(t * 9) * .004 * Math.min(1, Math.abs(v) / 3); rank.rotation.y = Math.sin(t * 1.3) * .3 * Math.min(1, Math.abs(v) / 2);
      return { hx: .3 / Ku, hy: (.63 + Math.sin(t * 1.3) * .015) / Ku, hy0: .63 / Ku }; } };

  /* =====================================================  sąsaja  ===================================================== */
  let fT = 0;
  return { g, L, P, T: B.T, st: ST, zonos: C, pradzia: S0 - 27, zeme: B.H, kliutis, transportas, dangus: DNG,
    stok: { pries: 3.3, eiga: 1.1, po: () => 8.5, klaidaS: -2.1 }, pedsakas: { sp: [0xbfd6f5, 0x9fbce8], d: .5, h: -.02, dyd: .16 },
    slepykla: i => ({ s: ST[i] + 1.9, d: 2.6, h: GT, statS: ST[i] + .7, statD: 2.35, statH: GT + .44 }),
    lape: { d: 0, h: -.05, salia: 1.3, pagD: -1.3, pagH: -.2, t0: 3.6, t1: 8 },
    kelKam: [1, 0, 3, { a: [10, -9.5, 3.2], b: [0, 0, 3.4] }, 1, 3, 1, 3, 0],
    kam: {
      tilt: ({ g, k, asp }) => ({ a: [g + lerp(4.6, 4, k), lerp(-8.6, -7.8, k), lerp(4.4, 3.9, k)], b: [g - 1.5, 1.2, clamp(1.5 + (1 / asp - .75) * 2.2, 1.5, 3.2)], dol: 1 }),
      sek: ({ s }) => ({ a: [s + 5.6, -4.2, 2.2], b: [s + 1.2, 0, 1.5] }),
      kl: ({ g }) => ({ a: [g + 5.2, -3.4, 2.3], b: [g - .4, 1.5, 1.4], dol: 1 }),
      kel0: ({ s }) => ({ a: [s - 8.5, -2.6, 3.6], b: [s + 5, .5, 1.6] }),
      kel1: ({ s }) => ({ a: [s + 10.5, -5.2, 2.6], b: [s + .5, .6, 1.6] }),
      kel3: ({ s }) => ({ a: [s + 1.5, -15, 3.2], b: [s + 1.5, 3, 6.4] }),
      gaud: ({ s }) => ({ a: [s - 8.4, -1.7, 4.2], b: [s + 6, .1, 1.2] }),
      pag: ({ s, S }) => ({ a: [S.lapeS + 4.2, -3.8, 1.9], b: [(S.lapeS + s) / 2 + 1.4, -.4, 1.1], dol: 1 }) },
    kadras(dt, t){ vand.material.uniforms.t.value = t; const c = ctx.cam.position;
      for(let i = 0; i < NL; i++){ const e = ls[i]; e.y -= e.v * dt; if(e.y < 0){ e.y += 16; e.x = Math.random() * 30 - 15; e.z = Math.random() * 30 - 15; } const x = c.x + e.x, z = c.z + e.z, o = i * 6; lp[o] = x; lp[o + 1] = e.y; lp[o + 2] = z; lp[o + 3] = x + .12; lp[o + 4] = e.y + .55; lp[o + 5] = z + .05; } lg.attributes.position.needsUpdate = true;
      for(const o of TS) if(o.b === "tuscia" || o.b === "klaida" || o.b === "lopyta") o.kg.position.y = o.v0.y + Math.abs(Math.sin(t * 3 + o.gs)) * .03;
      fT += dt; if(fT > .08){ fT = 0; _p.set((Math.random() - .5) * .5, 2.1, (Math.random() - .5) * .5); dal.spjauk(_p, { n: 2, sp: [0xdfeeff, 0xaac8f0], v: .9, auk: 3.2, g: 9, dyd: .14, gyv: .9, skl: .2 }); } },
    dispose(){ g.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
  };
}
