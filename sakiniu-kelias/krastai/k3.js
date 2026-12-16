/* Sakinių kelias – 3 kraštas „MIŠKO TARPEKLIS“ (rūkas).
   Lynų keltuvas kabo virš gilaus tarpeklio, kuris žiedu juosia kalnų masyvą. 8 atramos su užtvaru: ties kiekviena lyne trūksta
   jungties. Vietos: stotis ant uolos, didysis krioklys, eglynas su elniu, kabantis tiltas, akmens arka, lentpjūvė,
   apžvalgos bokštas su laužu, dvigubas krioklys, erelio uola. Lapė bėga lynu.
   Mastelis: Ūla ~1,05 → kabina 1,9 × 1,6 → atramos ~14 → eglės 6–10 → tarpeklio gylis ~13, plotis ~14. */
import { pagrindas, vanduo, modeliai, PI, V3, THREE, Kaupas, lerp, clamp, smooth } from "./bendra.js";
import { kaupoMedz, easeOut } from "../lipdymas.js";

export function kurk(ctx){
  const g = new THREE.Group(), dal = ctx.dal, tw = ctx.tw, matS = kaupoMedz(), matLop = kaupoMedz({ color: 0x8a7a66 });
  const rad = th => 44 + 4 * Math.sin(2 * th + 2.2) + 2.2 * Math.sin(3 * th + 1), cp = []; for(let i = 0; i < 72; i++){ const th = i / 72 * PI * 2; cp.push(V3(Math.cos(th) * rad(th), 13 + 1.1 * Math.sin(2 * th + .5) + .7 * Math.sin(3 * th), Math.sin(th) * rad(th))); }
  const B = pagrindas({ taskai: cp, st: L => [0, 1, 2, 3, 4, 5, 6, 7].map(i => L * (.085 + i * .108)), TL: [6, 6, 6, 6, 6, 6, 6, 6], seed: 37, tarpas: () => 5 });
  const { L, P, ST, C, R, N, Mx, Wx, Gx, ruoz, stac } = B, S0 = ST[0], [c0, c1, c2, c3, c4, c5, c6, c7, c8] = C;
  const AMP = B.laukas([3, 6, 4, 3, 5, 2, 4, 6, 5]);
  const K = new Kaupas(43), M = modeliai(K, R, null), { MED, MED2, TAMS, BALT, AKM } = M, UOL = 0x8d877c, UOL2 = 0x777167, RUD = [0xe3a02c, 0xd9742a, 0xe8c545, 0xc9552e];
  B.pad(S0 - 22, 13, 4.6, 15.4, true); B.pad(c3 + 5, 13, 3.6, 15.3, true); B.pad(c5, 14, 6.5, 15.2, true); B.pad(c6, 11.5, 4, 15.6, true);

  /* =====================================================  žemė  ===================================================== */
  B.H = (x, z) => { const rr = Math.hypot(x, z); if(rr > 98) return 15;
    const q = B.poliar(x, z), s = q.s, d = q.d, ad = Math.abs(d), n1 = N(x * .06 + 3, z * .06 + 17), n2 = N(x * .25 + 9, z * .25), n3 = N(x * .6, z * .6 + 5);
    const plat = d > 0 ? 15 + AMP(s) * smooth(12, 30, d) * (.4 + .6 * n1) + (n2 - .5) * 1.4 : 11.2 + (n2 - .5) * 1.6 + 9 * (1 - smooth(4, 30, rr)) * (.6 + .4 * n1);
    const dugnas = lerp(-1.3, .7, smooth(2.6, 5, ad)) + (n3 - .5) * .3 * smooth(3, 5, ad), w = smooth(5 + (n2 - .5) * 1.2, 8.6 + (n1 - .5) * 1.5, ad);
    return B.padai(x, z, lerp(dugnas, plat, w) + (n3 - .5) * 2.2 * w * (1 - w)); };
  { const ZL = new THREE.Color(0x4f7f4a), ZL2 = new THREE.Color(0x5d8c52), U1 = new THREE.Color(UOL), U2 = new THREE.Color(UOL2), ZV = new THREE.Color(0xb9b4a6), DG = new THREE.Color(0x7fa9a6), GL = new THREE.Color(0x3f7480);
    g.add(B.zeme((c, x, z, h) => { const ad = Math.abs(B.pol.d), n = N(x * .22 + 5, z * .22 + 60), uola = smooth(4.4, 5.6, ad) * (1 - smooth(8.4, 10, ad));
      c.copy(ZL).lerp(ZL2, n); if(ad < 5.2) c.copy(ZV).lerp(ZL2, smooth(3.6, 5, ad) * .6 * n); c.lerp(n > .5 ? U1 : U2, uola * (.75 + n * .25)); if(h < .25) c.lerp(ZV, smooth(.25, 0, h)); if(h < 0) c.copy(DG).lerp(GL, smooth(0, -1, h)); }, 200, 150)); }
  const DNG = { virs: 0x98b6cc, vid: 0xc9d8e0, hor: 0xe6ecee, saule: V3(.3, .75, .42).normalize(), saulSp: 0x777766, rukas: 0xdbe4e8, rN: 26, rF: 175, pusD: 0xeef3f5, pusZ: 0x7f8c7c, pusI: 1.3, svSp: 0xf5f2ea, svI: 1.05 };
  const vand = new THREE.Mesh(new THREE.CircleGeometry(104, 48).rotateX(-PI / 2), vanduo({ m1: 0x5f9aa6, m2: 0x74aab2, rukas: DNG.rukas, rN: DNG.rN, rF: DNG.rF, bang: .22, alfa: .85, srove: 1.4 })); vand.renderOrder = 2; g.add(vand);
  { const pl = new THREE.Mesh(new THREE.RingGeometry(96, 640, 48, 1).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x4f7f4a })); pl.position.y = 14.9; g.add(pl);
    for(const [y, op] of [[2.6, .14], [5.6, .11], [8.6, .08]]){ const m = new THREE.Mesh(new THREE.RingGeometry(30, 60, 64, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: op, depthWrite: false, fog: false })); m.position.y = y; m.renderOrder = 3; g.add(m); } }

  /* =====================================================  lynas ir atramos  ===================================================== */
  K.j = .02; for(let i = 0; i < 8; i++){ const a = ST[i] + .9, b = (i < 7 ? ST[i + 1] : ST[0] + L) - .9; K.sweep(ruoz(a, b, .7), stac(0, -.035, .07, .07), 0x4a4f5a, true); }
  /* atrama – gembinė santvara nuo išorinės uolos (vidinėje, kameros, pusėje kojų nėra) */
  const atrama = (s, stotis, i) => { K.at(Mx(s)); const y0 = P(s).y, W1 = i % 2 ? 0x7a5a3c : 0x8a6642; K.j = .06;
    for(const x of [-.45, .45]){ K.b(.26, .34, 11.4, W1, x, 1.6, -4.5); M.strypas(K, x, 1.5, -2.2, x, -5.4, -7.6, .2, W1); M.strypas(K, x, 1.5, -5.6, x, -2.4, -8.4, .18, W1); K.b(.34, 7, .34, W1, x, 0, -9.7); }
    for(const z of [.9, -2.2, -5.6, -9.7]) K.b(1.2, .2, .22, W1, 0, 1.82, z); K.b(1.5, 1.6, 1.3, UOL2, 0, 15 - y0 - .6, -9.9);
    for(const x of [-.3, .3]) K.c(.22, .22, .1, TAMS, x, -.26, -.05, 12, PI / 2); K.b(.12, 1.9, .12, TAMS, 0, .7, .3); K.b(.9, .1, .5, TAMS, 0, -.5, .1);
    if(stotis){ K.j = .1; for(let q = 0; q < 6; q++) K.b(.44, .1, 2.3, MED2, .1 + q * .45, -2.8, -2.45); K.j = .05; K.b(2.9, .14, .14, W1, 1.2, -2.95, -3.5); K.b(2.9, .14, .14, W1, 1.2, -2.95, -1.4); for(const [x, z] of [[-.05, -1.4], [2.5, -1.4], [-.05, -3.5], [2.5, -3.5]]) M.strypas(K, x, -2.9, z, x < 1 ? -.45 : .45, 1.5, z, .05, TAMS); for(const x of [0, 1.2, 2.4]) K.b(.08, .9, .08, W1, x, -2.3, -3.55); K.b(2.6, .07, .07, W1, 1.2, -1.88, -3.55);
      M.statine(1.0, -2.75, -2.5, 1); if(i % 2) K.b(.44, .44, .44, 0xc9a56b, 2.3, -2.53, -3.0, .3); else { K.b(.5, .3, .4, 0xb98d5c, 2.3, -2.6, -3.0, -.2); K.b(.3, .22, .3, 0xd9b77a, 2.28, -2.34, -3.0, .4); }
      K.c(.05, .04, 1.6, 0xf5f0e6, .55, -.9, -2.05, 6); K.b(.2, .34, .14, 0x2b2d33, .55, .75, -2.05);
      for(const k of [-1, 1]){ K.at(Mx(s + 2.6 + k * .92)); K.b(.3, .24, .24, 0x5a5f6a, 0, 0, 0); K.b(.12, .34, .3, 0xd8402f, k * .12, 0, 0); for(let q = 0; q < 3; q++) K.b(.02, .3 + q * .1, .02, 0x6a6f7a, -k * (.2 + q * .05), -.2 - q * .04, (q - 1) * .05, 0, k * .5); } }
    K.at(); K.j = .05; };
  for(let i = 0; i < 8; i++){ atrama(ST[i] - 2.6, true, i); atrama(ST[i] + 13.5 + (i % 2) * 2, false, i); }

  /* =====================================================  vietos  ===================================================== */
  const krioklG = [], DUM = [], RUK = [];
  /* krioklys: juosta nuo išorinės uolos viršaus iki dugno; plot – plotis */
  function krioklys(s, plot){ const pos = [], uv = [], idx = []; let n = 0; for(let d = 10.4; d >= 3.6; d -= .45){ const u = (10.4 - d) / 6.8; for(const k of [-1, 1]){ const p = P(s + k * plot / 2 * (1 + u * .5), d); pos.push(p.x, Math.max(.08, B.H(p.x, p.z)) + .22 - u * .1, p.z); uv.push(k * .5 + .5, u * 4); } if(n){ const a = (n - 1) * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } n++; }
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); ge.setIndex(idx); krioklG.push(ge); const p = P(s, 4.2); RUK.push(V3(p.x, .4, p.z)); }
  /* 0 – stotis ant uolos */
  M.namas(Gx(S0 - 22, 13, 0), 0x7a5a3c, { w: 4.4, stog: 0x4f6f5a, akc: 0xd8442f, kamp: 0x5f4630 }); DUM.push(Gx(S0 - 22, 13, 0).multiply(new THREE.Matrix4().makeTranslation(.88, 3.9, -.25)));
  { K.at(Mx(S0 - 27)); K.j = .1; for(let q = 0; q < 16; q++) K.b(2.6, .1, .46, MED2, 0, -2.8, -1.45 - q * .46); K.j = .05; for(const x of [-1.25, 1.25]){ K.b(.08, .9, .08, MED, x, -2.3, -1.3); K.b(.08, .9, .08, MED, x, -2.3, -8.4); K.b(.07, .07, 7.1, MED, x, -1.88, -4.85); M.strypas(K, x, -2.9, -2.2, x, -7.5, -7.4, .16, 0x6f5238); M.strypas(K, x, -2.9, -5.2, x, -5.5, -8.2, .14, 0x6f5238); }
    for(let q = 0; q < 12; q++) K.b(1.5, .12, .44, MED2, 0, -2.6 + q * .4, -8.9 - q * .32);
    K.c(.9, .9, .16, TAMS, -2.2, .1, -1.6, 14, PI / 2); K.b(.2, 3.4, .2, 0x6f5238, -2.2, -1.5, -1.9); K.b(.2, 3.4, .2, 0x6f5238, -2.2, -1.5, -1.3); }
  /* 1 – didysis krioklys */
  krioklys(c1, 3.6);
  /* 2 – eglynas su elniu ant uolos krašto */
  M.gyvunas(Gx(c2 + 1, 9.6, 2.2), 0x9a6a45, { k: 1.25, ragai: 0xe9e0cc, snuk: 0x3a3028 });
  /* 3 – kabantis tiltas ir žygeivių trobelė */
  { const A = P(c3, -6.7), Bq = P(c3, 6.7); A.y = 6; Bq.y = 6.8; let pr = null; K.at(); K.j = .12;
    for(let q = 0; q <= 26; q++){ const u = q / 26, x = lerp(A.x, Bq.x, u), z = lerp(A.z, Bq.z, u), y = lerp(A.y, Bq.y, u) - 4 * u * (1 - u) * 1.5; if(pr){ M.strypas(K, pr.x, pr.y, pr.z, x, y, z, .3, MED2); for(const k of [-1, 1]){ const ox = (Bq.z - A.z) / 13.4 * .55 * k, oz = -(Bq.x - A.x) / 13.4 * .55 * k; M.strypas(K, pr.x + ox, pr.y + 1, pr.z + oz, x + ox, y + 1, z + oz, .04, 0x8a7a5a); if(q % 3 === 0) M.strypas(K, x + ox, y, z + oz, x + ox, y + 1, z + oz, .03, 0x8a7a5a); } } pr = { x, y, z }; }
    K.j = .05; for(const [d, y] of [[-7.4, 6], [7.4, 6.8]]){ K.at(Wx(c3, d, y)); K.b(1.6, .16, 2, MED, 0, -.1, 0); for(const x of [-.6, .6]) K.c(.1, .08, 1.5, MED, x, 0, d < 0 ? -.8 : .8, 5); }
    M.namas(Gx(c3 + 5, 13, .1), 0x6f4a35, { w: 3.2, d: 2.6, stog: 0x4f6f5a, akc: BALT }); DUM.push(Gx(c3 + 5, 13, .1).multiply(new THREE.Matrix4().makeTranslation(.64, 3.9, -.25))); }
  /* 4 – akmens arka per tarpeklį */
  { K.at(Mx(c4)); const y0 = -P(c4).y; K.j = .09; for(let a = 0; a < 14; a++){ const th = (a + .5) / 14 * PI, r1 = 6.6, r2 = 8.6; K.b(2.8 - Math.sin(th) * .6, 1.7, r2 * PI / 14 * 1.25, a % 2 ? UOL : UOL2, (a % 3 - 1) * .15, y0 + .3 + r2 * Math.sin(th), r1 * Math.cos(th), 0, 0, -(th + PI / 2)); }
    for(const z of [-6.8, 6.8]) K.s(1, UOL2, 0, y0 + 1.5, z, 2.2, 2.6, 1.8, 1); K.j = .05; }
  { const p = P(c4, .6), q = P(c4 - .6, -2.2); M.pusis(p.x, 9.5, p.z, 3.6, 1); M.pusis(q.x, 9.1, q.z, 2.8, 1); M.krumas(P(c4 + .4, 2).x, 9.2, P(c4 + .4, 2).z, .7); }
  /* 5 – lentpjūvė */
  { K.at(Gx(c5, 14, 0)); K.b(5, .2, 3.4, MED2, 0, .1, 0); for(const x of [-2.3, 2.3]) for(const z of [-1.5, 1.5]) K.c(.11, .1, 2.6, MED, x, .2, z, 5); K.prism(5.6, 1.3, 4.1, 0x4f6f5a, 0, 2.8, 0); K.b(3.2, .5, .9, 0x6f5238, 0, .55, 0); K.c(.75, .75, .06, 0xb9c2c8, .3, .5, -.03, 14, PI / 2); K.c(.24, .24, 2.6, 0xa4623f, -2.6, .95, 0, 7, 0, 0, -PI / 2);
    for(const [dx, dz] of [[-5, 1.6], [4.6, -2.4]]){ for(let q = 0; q < 6; q++) K.c(.22, .22, 2.6, q % 2 ? 0xa4623f : 0x94583a, dx - 1.3, .22 + Math.floor(q / 3) * .4 + (q > 4 ? .4 : 0), dz + (q % 3) * .46 - .4 + Math.floor(q / 3) * .23, 7, 0, 0, -PI / 2); }
    for(let q = 0; q < 6; q++) K.b(2.4, .08, .5, q % 2 ? 0xdcc089 : 0xcfae74, 4.3, .14 + q * .085, 1.6, .03 * q);
    for(let q = 0; q < 14; q++){ const d = 9.8 - q * .5, p = P(c5 - 3, d), y = lerp(15.4, 1.2, smooth(0, 13, q)); K.at(new THREE.Matrix4().setPosition(p.x, 0, p.z)); if(q % 3 === 0) K.c(.06, .06, Math.max(.5, y - B.H(p.x, p.z)), MED, 0, B.H(p.x, p.z), 0, 4); }
    K.at(); let pr = null; for(let q = 0; q < 14; q++){ const d = 9.8 - q * .5, p = P(c5 - 3, d), y = lerp(15.4, 1.2, smooth(0, 13, q)); if(pr) M.strypas(K, pr.x, pr.y, pr.z, p.x, y, p.z, .42, 0x8a6642); pr = { x: p.x, y, z: p.z }; }
    for(let q = 0; q < 4; q++){ const p = P(c5 - 1 + q * 2.4, (q % 2 ? 1 : -1) * 1.2); K.at(new THREE.Matrix4().makeRotationY(q * .8).setPosition(p.x, .06, p.z)); K.c(.22, .22, 2.4, 0xa4623f, -1.2, 0, 0, 7, 0, 0, -PI / 2); } }
  /* 6 – apžvalgos bokštas, palapinė ir laužas */
  { K.at(Gx(c6, 11.5, 0)); const W1 = 0x8a6642; for(const sx of [-1, 1]) for(const sz of [-1, 1]){ K.c(.13, .1, 7.2, W1, sx * 1.3, 0, sz * 1.3, 5, -sz * .07, 0, sx * .07); K.b(.08, 1.4, .08, W1, sx * .95, 7.7, sz * .95); }
    K.b(2.3, .14, 2.3, MED2, 0, 7, 0); for(const s of [-1, 1]){ K.b(2.1, .07, .07, W1, 0, 7.7, s * .95); K.b(.07, .07, 2.1, W1, s * .95, 7.7, 0); M.strypas(K, s * 1.25, .5, -1.2, s * .9, 6.8, 1.0, .08, W1); } K.k(1.9, 1, 0x4f6f5a, 0, 8.4, 0, 4, 0, PI / 4);
    for(let q = 1; q < 15; q++) K.b(.5, .05, .05, W1, 0, q * .46, 1.5 - q * .03); for(const x of [-.25, .25]) M.strypas(K, x, 0, 1.52, x, 7, 1.08, .06, W1);
    K.at(Gx(c6 + 4.6, 11, .4)); K.prism(2.2, 1.3, 1.9, 0xd98a3a, 0, 0, 0); K.b(.05, 1.3, .05, MED, 1.1, .65, 0);
    K.at(Gx(c6 + 3, 9.4, 0)); for(let q = 0; q < 6; q++) K.s(.16, AKM, Math.cos(q) * .45, .08, Math.sin(q) * .45, 1, .7, 1, 0); for(let q = 0; q < 3; q++) K.c(.06, .05, .7, 0x6b4a32, 0, .05, 0, 5, .9, q * 2.1, 0); K.k(.2, .5, 0xff9a2a, 0, .1, 0, 5); K.k(.12, .34, 0xffd23f, 0, .12, 0, 5); DUM.push(Gx(c6 + 3, 9.4, 0).multiply(new THREE.Matrix4().makeTranslation(0, .7, 0))); }
  /* 7 – dvigubas krioklys */
  krioklys(c7 - 2.6, 1.8); krioklys(c7 + 2.4, 2.4);
  /* 8 – erelio uola (smailė prie pat lyno) */
  { const p = P(c8, 4.6); K.at(new THREE.Matrix4().setPosition(p.x, 0, p.z)); K.j = .08; K.c(2.3, 1.5, 6, UOL, 0, -.5, 0, 7); K.c(1.5, 1.0, 5, UOL2, .2, 5.5, .1, 7); K.c(1.0, .55, 4.4, UOL, -.1, 10.5, 0, 6); K.c(.8, .7, .3, 0x6b5a48, -.1, 14.9, 0, 7); K.s(.3, 0xf3f0e8, -.1, 15.4, 0, 1, .8, 1); K.j = .05; M.pusis(p.x + 1.3, 5.2, p.z + .6, 2.6, 1); }
  /* kalnų viršūnė masyvo viduryje ir tolimi kalnai */
  { K.at(); K.j = .08; K.c(6, 2.5, 7, UOL2, 0, B.H(0, 0) - 1.5, 0, 7); K.c(2.6, .6, 5, UOL, .4, B.H(0, 0) + 5.2, -.3, 6);
    for(let q = 0; q < 14; q++){ const a = q / 14 * PI * 2 + R() * .3, r = 125 + R() * 40; K.k(26 + R() * 14, 30 + R() * 24, q % 2 ? 0x6f8f7a : 0x5f7f6c, Math.cos(a) * r, 10, Math.sin(a) * r, 6); } K.j = .05; }
  /* barstymas: eglės ir pušys plokščiakalnyje, akmenys ir rąstai dugne */
  [10, 9, 16, 9, 9, 6, 9, 9, 10].forEach((n, z) => B.barstyk(z, n, 9.8, 30, 12, 1.2, p => { const t = R(); if(t < .62) M.egle(p.x, p.y, p.z, 6 + R() * 4.5); else if(t < .8) M.pusis(p.x, p.y, p.z, 5 + R() * 3, R() < .5); else M.lapuotis(p.x, p.y, p.z, 4.5 + R() * 2.5, RUD); B.UZIMTA.push({ x: p.x, z: p.z, r: 1.5 }); }));
  const priesAtr = s => ST.some(gs => { const q = B.wrap(gs - s); return q < 16 || q > L - 5; });
  for(let z = 0; z < 9; z++){ B.barstyk(z, 9, -30, -10.5, 8, 1.2, (p, s, d) => { if(d > -19 && priesAtr(s)) return; const t = R(); if(t < .62) M.egle(p.x, p.y, p.z, 6 + R() * 4); else if(t < .8) M.lapuotis(p.x, p.y, p.z, 4.5 + R() * 2.5, RUD); else M.berzas(p.x, p.y, p.z, 5 + R() * 2); B.UZIMTA.push({ x: p.x, z: p.z, r: 1.5 }); });
    B.barstyk(z, 7, -7, 7, -2, .4, p => M.akmuo(p.x, Math.max(p.y, -.1), p.z, .4 + R() * .7, R() < .5 ? UOL : UOL2), 0, 1.5); B.barstyk(z, 5, 9.5, 24, 12, .5, p => M.krumas(p.x, p.y, p.z, .5 + R() * .4, [0x4f8a52, 0x5a9a5c][Math.floor(R() * 2)]));
    B.barstyk(z, 4, -6.5, 6.5, 2, .5, p => M.pusis(p.x, p.y, p.z, 2.4 + R() * 1.6, 1), 0, 10.5); B.barstyk(z, 3, -4.6, 4.6, .3, .4, p => M.egle(p.x, p.y, p.z, 3 + R() * 2), 3.2, 1.2); }
  g.add(K.mesh(matS));
  { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = "#f3ead2"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#3a4f3f"; x.font = "900 56px system-ui,-apple-system,'Segoe UI',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("MIŠKO TARPEKLIS", 256, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(3, .7), new THREE.MeshLambertMaterial({ map: t })); m.applyMatrix4(Mx(S0 - 27).multiply(new THREE.Matrix4().makeTranslation(0, -1.1, -8.5))); g.add(m);
    const kb = new Kaupas(3); kb.at(Mx(S0 - 27)); kb.b(3.2, .86, .08, MED, 0, -1.1, -8.56); g.add(kb.mesh(matS)); }
  /* kriokliai (viena medžiaga) */
  const krMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, fogC: { value: new THREE.Color(DNG.rukas) }, fN: { value: DNG.rN }, fF: { value: DNG.rF } },
    vertexShader: "varying vec2 vU; varying vec3 vW;\nvoid main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform float t, fN, fF; uniform vec3 fogC; varying vec2 vU; varying vec3 vW;\nvoid main(){ float st = sin(vU.x * 38. + sin(vU.x * 13.) * 3.) * .5 + .5; float fl = fract(vU.y * 1.6 - t * 1.5 + st * .7); vec3 c = mix(vec3(.62, .8, .86), vec3(1.), smoothstep(.45, 1., fl) * .75 + st * .25);\n float kr = smoothstep(0., .12, vU.x) * smoothstep(1., .88, vU.x); float f = smoothstep(fN, fF, length(vW - cameraPosition)); gl_FragColor = vec4(mix(c, fogC, f), (.8 + .2 * st) * kr);\n#include <colorspace_fragment>\n}" });
  for(const ge of krioklG){ const m = new THREE.Mesh(ge, krMat); m.renderOrder = 3; g.add(m); }

  /* =====================================================  judantys daiktai  ===================================================== */
  const pauk = []; { const zm = new THREE.MeshLambertMaterial({ color: 0x4a3a2e, side: THREE.DoubleSide }), spg = new THREE.BoxGeometry(1, .03, .34).translate(.5, 0, 0), kng = new THREE.BoxGeometry(.2, .14, .62);
    for(let i = 0; i < 4; i++){ const z = new THREE.Group(), a = new THREE.Mesh(spg, zm), b = new THREE.Mesh(spg, zm); b.scale.x = -1; z.add(new THREE.Mesh(kng, zm), a, b); g.add(z); const c = P(i ? ST[i * 2] + 8 : c8, i ? -3 : 4.6); pauk.push({ z, a, b, c, r: 7 + i * 3, h: 17 + i * 1.5, f: i * 1.7, v: (.3 + i * .05) * (i % 2 ? 1 : -1) }); } }
  /* užtvarai, jungtys, lempos */
  const KJ = new Kaupas(8); KJ.j = .03; KJ.c(.04, .04, 1.84, 0x4a4f5a, -.92, 0, 0, 6, 0, 0, -PI / 2); KJ.b(.42, .26, .26, 0xffc928, 0, 0, 0); for(const x of [-.3, .3]) KJ.b(.1, .34, .34, 0xe09a1e, x, 0, 0); KJ.b(.12, .12, .4, 0xffe9a0, 0, 0, 0); const gj = KJ.geom();
  const lempG = new THREE.SphereGeometry(.085, 10, 8), RD = 0xff3b30, ZL = 0x2fd36a, _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V3();
  const TS = ST.map((gs, i) => { const G = new THREE.Group(); G.applyMatrix4(Mx(gs - 2.6)); g.add(G);
    const Bk = new Kaupas(60 + i); Bk.j = 0; for(let q = 0; q < 7; q++) Bk.b(.14, .16, .52, q % 2 ? 0xfdf8ec : 0xd8402f, 0, 0, .26 + q * .52); Bk.b(.3, .34, .3, TAMS, 0, 0, -.1); const sv = Bk.mesh(matS); sv.position.set(.62, -1.95, -1.9); G.add(sv);
    const lempa = new THREE.Mesh(lempG, new THREE.MeshBasicMaterial({ color: RD })); lempa.position.set(.55, .75, -1.96); G.add(lempa);
    const j = new THREE.Mesh(gj, matS), M4 = Mx(gs), jp = V3(), jq = new THREE.Quaternion(); M4.decompose(jp, jq, V3()); j.visible = false; j.castShadow = true; g.add(j);
    return { b: "tuscia", sv, lempa, j, jp, jq, gs }; });
  const kibirk = (o, n) => dal.spjauk(o.jp, { n: n || 12, sp: [0xfff3a0, 0xffd23f, 0xffffff], v: 2.6, auk: 1.2, g: 6, dyd: .15, gyv: .7, skl: 1.4 });
  const kliutis = {
    atstatyk(){ for(const o of TS){ o.b = "tuscia"; o.j.visible = false; o.sv.rotation.x = 0; o.lempa.material.color.setHex(RD); } },
    arteja(i, k, t){ const o = TS[i]; if(!o || o.b !== "tuscia") return; o.lempa.material.color.setHex(k > .72 && Math.sin(t * 13) > 0 ? 0x7a1612 : RD); o.sv.rotation.x = Math.sin(t * 31) * .03 * smooth(.7, 1, k); },
    sekme(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "ok"; let b = false;
      return tw(.45, u => { o.j.visible = true; o.j.material = matS; const v = 1 - u * u; o.j.position.copy(o.jp); o.j.position.y -= v * 6; o.j.quaternion.copy(o.jq).multiply(_q.setFromEuler(_e.set(v * 5, v * 2, 0))); if(u >= 1 && !b){ b = true; kibirk(o, 16); ctx.krest(.3); } }, false)
        .then(() => tw(.4, u => { o.sv.rotation.x = -u * 1.25; if(u > .3) o.lempa.material.color.setHex(ZL); })); },
    klaida(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "klaida"; let b = false; supimas = 1;
      return tw(1.1, u => { o.j.visible = u < 1; o.j.material = matS; const a = Math.min(1, u / .35); o.j.position.copy(o.jp); o.j.position.y += -6 * (1 - a * a) - Math.max(0, u - .4) * Math.max(0, u - .4) * 40; o.j.position.x += Math.max(0, u - .4) * 2; o.j.quaternion.copy(o.jq).multiply(_q.setFromEuler(_e.set(u * 9, u * 3, .5)));
        o.sv.rotation.x = Math.sin(u * 40) * .12 * (1 - u); if(u >= .35 && !b){ b = true; dal.spjauk(o.jp, { n: 18, sp: [0xffd23f, 0xff8a1f, 0xffffff], v: 3, auk: 1, g: 9, dyd: .12, gyv: .6, skl: .8 }); ctx.krest(.7); } }, false); },
    lopyk(i, staigiai){ const o = TS[i]; if(!o || o.b === "ok" || o.b === "lopyta") return Promise.resolve(); o.b = "lopyta"; o.lempa.material.color.setHex(0xffb020); o.j.visible = true; o.j.material = matLop; o.j.quaternion.copy(o.jq); o.j.position.copy(o.jp);
      if(staigiai){ o.sv.rotation.x = -1.25; return Promise.resolve(); } return tw(.5, u => { o.j.position.copy(o.jp); o.j.position.y -= (1 - easeOut(Math.min(1, u * 2))) * 2.5; o.sv.rotation.x = -Math.max(0, u * 2 - 1) * 1.25; }, false).then(() => kibirk(o, 6)); },
    visos(){ TS.forEach((o, i) => { if(o.b === "tuscia" || o.b === "klaida") kliutis.lopyk(i, true); }); },
    busena: i => TS[i] && TS[i].b
  };

  /* =====================================================  kabina  ===================================================== */
  const tr = new THREE.Group(), kab = new THREE.Group(); g.add(tr); tr.add(kab); let supimas = 0;
  { const Bt = new Kaupas(4); Bt.j = .02; for(const x of [-.42, .42]) Bt.c(.2, .2, .1, TAMS, x, .16, -.05, 12, PI / 2); Bt.b(1.2, .12, .16, 0x5a5f6a, 0, .34, 0); tr.add(Bt.mesh(matS));
    const Bk = new Kaupas(5); Bk.j = .03; const GEL = 0xf2c23c, RAUD = 0xd8442f, FL = -2.75;
    Bk.b(.12, 1.25, .12, 0x5a5f6a, 0, -.3, 0); Bk.b(.9, .1, .12, 0x5a5f6a, 0, -.92, 0);
    Bk.b(2.1, .16, 1.6, RAUD, 0, -1.0, 0); Bk.b(1.9, .12, 1.4, 0xb53524, 0, -.88, 0); Bk.b(1.95, .1, 1.45, 0x7a5a3c, 0, FL - .05, 0);
    for(const z of [-.72, .72]){ Bk.b(1.95, .52, .06, GEL, 0, FL + .26, z); Bk.b(1.97, .1, .07, RAUD, 0, FL + .42, z); } for(const x of [-.96, .96]){ Bk.b(.06, .52, 1.45, GEL, x, FL + .26, 0); Bk.b(.07, .1, 1.47, RAUD, x, FL + .42, 0); }
    for(const x of [-.94, .94]) for(const z of [-.7, .7]) Bk.b(.08, 1.72, .08, BALT, x, FL + .86, z);
    Bk.b(.14, .18, .14, 0xffe9a0, 1.08, FL + .7, .5); kab.add(Bk.mesh(matS)); }
  const svirt = new THREE.Mesh(new THREE.BoxGeometry(.05, .36, .05).translate(0, .18, 0), new THREE.MeshLambertMaterial({ color: 0xd8442f })); svirt.position.set(.62, -2.35, 0); kab.add(svirt);
  const ulaT = new THREE.Group(); ulaT.position.set(.5, -2.75, 0); kab.add(ulaT);
  const _m = new THREE.Matrix4(); let tt = 0, vP = 0, pos = 0;
  const transportas = { g: tr, ulaT, ilgis: 2,
    vieta(s){ _m.copy(Mx(s)); tr.position.setFromMatrixPosition(_m); tr.quaternion.setFromRotationMatrix(_m); },
    kadras(dt, v, t, Ku){ tt = t; const a = dt > 0 ? (v - vP) / dt : 0; vP = v; pos += (clamp(-a * .012, -.22, .22) - pos) * Math.min(1, dt * 3); supimas *= Math.exp(-dt * 1.1);
      kab.rotation.z = pos + Math.sin(t * 5.2) * supimas * .16; kab.rotation.x = Math.sin(t * 1.6) * .025 + Math.sin(t * 6.3) * supimas * .22; svirt.rotation.z = -.5 + Math.sin(t * 2) * .08 * Math.min(1, Math.abs(v) / 2);
      return { hx: (.12 - Math.sin(svirt.rotation.z) * .36) / Ku, hy: (.4 + Math.cos(svirt.rotation.z) * .36) / Ku, hy0: .72 / Ku }; } };

  /* =====================================================  sąsaja  ===================================================== */
  let dumT = 0;
  return { g, L, P, T: B.T, st: ST, zonos: C, pradzia: S0 - 27, zeme: B.H, kliutis, transportas, dangus: DNG,
    stok: { pries: 4.9, eiga: 1.0, po: () => 7, klaidaS: -3.6 }, kibirkstys: false, pedsakas: null,
    slepykla: i => ({ s: ST[i] - 1.0, d: 2.5, h: -2.75, statS: ST[i] - 1.6, statD: 2.5, statH: -2.13 }),
    lape: { d: 0, h: .03, salia: 2.4, pagD: 0, pagH: -.12, t0: 3, t1: 8 },
    kelKam: [1, 3, 0, 2, 0, 3, 1, 3, 0],
    kam: {
      tilt: ({ g, k, asp }) => ({ a: [g - lerp(6.6, 6, k), lerp(-8.2, -7.4, k), lerp(1.5, 1.1, k)], b: [g - 2.7, 1, clamp(-1.5 + (1 / asp - .75) * 2.2, -1.5, .3)], dol: 1 }),
      sek: ({ s }) => ({ a: [s + 4.8, -4.2, -1.3], b: [s, 0, -1.8] }),
      kl: ({ g }) => ({ a: [g - 6.6, -7.5, -.4], b: [g - 2.7, 1.2, -1.6], dol: 1 }),
      kel0: ({ s }) => ({ a: [s - 7.5, -2.6, 1.6], b: [s + 5, .4, -1.6] }),
      kel1: ({ s }) => ({ a: [s + 9.5, -5, .6], b: [s - .3, .3, -1.8] }),
      kel2: ({ s }) => ({ a: [s - 6, 9.4, 5.5], b: [s + 3, -3, -4] }),
      kel3: ({ s }) => ({ a: [s + 1.5, -15, 3.5], b: [s + 1.5, 5, -1.5] }),
      gaud: ({ s }) => ({ a: [s - 6.8, -2.4, 1.5], b: [s + 6, 0, -.6] }),
      pag: ({ s, S }) => ({ a: [S.lapeS + 4.6, -3.6, .9], b: [(S.lapeS + s) / 2, 0, -.7], dol: 1 }) },
    kadras(dt, t){ vand.material.uniforms.t.value = t; krMat.uniforms.t.value = t;
      for(const z of pauk){ const a = z.f + t * z.v, k = z.v > 0 ? 1 : -1; z.z.position.set(z.c.x + Math.cos(a) * z.r, z.h + Math.sin(t * .5 + z.f) * 1.2, z.c.z + Math.sin(a) * z.r); z.z.rotation.set(0, Math.atan2(-Math.sin(a) * k, Math.cos(a) * k), -.3 * k); const s = Math.sin(t * 2.2 + z.f) * .3 + .12; z.a.rotation.z = s; z.b.rotation.z = -s; }
      dumT += dt; if(dumT > .2){ dumT = 0; for(const m of DUM){ _p.setFromMatrixPosition(m); dal.spjauk(_p, { n: 1, sp: [0xf4f1ec, 0xe7e3dc], v: .12, auk: .7, g: -.22, dyd: .45, gyv: 3.2, aug: 1.5, alf: .5, skl: .1 }); }
        for(const p of RUK) dal.spjauk(p, { n: 2, sp: [0xffffff, 0xeaf4f6], v: .9, auk: 1.1, g: 1.2, dyd: .5, gyv: 1.6, aug: 1.4, alf: .4, skl: 1.6 }); } },
    dispose(){ g.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
  };
}
