/* Sakinių kelias – 6 kraštas „LAPĖS KALVA“ (audringas saulėlydis).
   Dantračių geležinkelis spirale kyla į kalvą (8 Lapės spąstai: spygliuota užtvara, nuleidžiamos grotos, akmenų griūtis),
   o finale – aplink Lapės bokštą iki pat viršūnės, kur guli pavogti ženklai. Kelias neuždaras (spiralė).
   Vietos: kalvos vartai, moliūgų laukas su baidykle, kreivas malūnas, erškėčių gyvatvorės, akmeninių ženklų kapinynas,
   Lapės stovykla, varnų medžiai, katapulta, bokšto kiemas. Žaibuoja, vėjas neša lapus.
   Mastelis: Ūla ~1,05 → vagonėlis 2,4 → spąstai 3–4 → malūnas ~7 → bokštas ~26 ant 20 aukščio kalvos. */
import { pagrindas, modeliai, PI, V3, THREE, Kaupas, lerp, clamp, smooth } from "./bendra.js";
import { kaupoMedz } from "../lipdymas.js";

export function kurk(ctx){
  const g = new THREE.Group(), dal = ctx.dal, tw = ctx.tw, matS = kaupoMedz(), matE = new THREE.MeshBasicMaterial({ vertexColors: true });
  const TH = 2.9 * PI, TA = PI, TT = 4 * PI, FT = TH + TA + TT, TH0 = .35;
  const rF = f => f <= TH ? 52 - 35 * f / TH : f <= TH + TA ? lerp(17, 6.4, smooth(0, 1, (f - TH) / TA)) : 6.4;
  const yF = f => f <= TH ? 1 + 19 * f / TH : f <= TH + TA ? 20 + .6 * (f - TH) / TA : 20.6 + 18.6 * (f - TH - TA) / TT;
  const cp = []; for(let i = 0; i <= 150; i++){ const f = i / 150 * FT; cp.push(V3(Math.cos(TH0 + f) * rF(f), yF(f), Math.sin(TH0 + f) * rF(f))); }
  const B = pagrindas({ taskai: cp, uzdaras: false, NS: 2600, st: () => [0, 1, 2, 3, 4, 5, 6, 7].map(i => 27 + i * 36), TL: [8, 8, 8, 8, 8, 8, 8, 8], seed: 79, tarpas: () => 6 });
  const { L, P, ST, C, R, N, Mx, Wx, Gx, ruoz, stac } = B, S0 = ST[0], [c0, c1, c2, c3, c4, c5, c6, c7, c8] = C;
  const K = new Kaupas(61), KE = new Kaupas(62); KE.j = .03; const M = modeliai(K, R, KE), { MED, MED2, TAMS, BALT, AKM, SVIES } = M, AKMV = 0x7a6a86, VIOL = 0x5a3d8a, ORL = 0xee7a26, LIEPS = 0xc27aff;
  /* kur baigiasi kalvos dalis ir prasideda bokšto spiralė (pagal aukštį) */
  let SB = 0, SK = 0; for(let s = 0; s < L; s += .5){ const y = P(s).y; if(!SK && y >= 19.98) SK = s; if(!SB && y >= 20.62){ SB = s; break; } }
  B.pad(S0 - 23, 7.5, 3.6, -.8); B.pad(c1, 8.5, 6, -3.2); B.pad(c2, -8.5, 3.6, 4.2); B.pad(c3, 8.5, 6, -3.4); B.pad(c4, 8.8, 6.5, -3.6); B.pad(c5, 8.3, 6, -3.4); B.pad(c6, -8.3, 3.8, 4.4); B.pad(c7, 8, 4.6, -3.2);

  /* =====================================================  žemė  ===================================================== */
  B.H = (x, z) => { const rr = Math.hypot(x, z), n1 = N(x * .09 + 3, z * .09 + 8), n2 = N(x * .3, z * .3 + 20); if(rr > 98) return .4;
    let th = (Math.atan2(z, x) - TH0) % (2 * PI); if(th < 0) th += 2 * PI; const r0 = rF(th), y0 = yF(th), f1 = th + 2 * PI, yra = f1 <= TH, r1 = yra ? rF(f1) : 15.5, y1 = yra ? yF(f1) : 20.4; let h;
    if(rr >= r0) h = lerp(y0 - .45, .4 + (n1 - .5) * .9, smooth(r0 + 1.9, r0 + 12, rr)) + (n2 - .5) * .5 * smooth(r0 + 2, r0 + 5, rr);
    else if(rr >= r1){ const k = smooth(r0 - 1.9, r1 + 1.9, rr); h = lerp(y0 - .45, y1 - .45, k) + (n1 - .35) * 2.2 * k * (1 - k) * 2 + (n2 - .5) * .5 * smooth(0, .15, k) * smooth(1, .85, k); }
    else h = yra ? lerp(y1 - .45, 19.95, smooth(r1 - 1.9, Math.max(6, r1 - 7), rr)) : 19.95;
    return B.padai(x, z, h); };
  { const Z1 = new THREE.Color(0x8a8448), Z2 = new THREE.Color(0x9a8f52), VR = new THREE.Color(0x7a5a88), UO = new THREE.Color(0x6f6478), TK = new THREE.Color(0x9a7a5a), LG = new THREE.Color(0x5f6a3f);
    g.add(B.zeme((c, x, z, h) => { const rr = Math.hypot(x, z), n = N(x * .22 + 5, z * .22 + 60), m = N(x * .31 + 44, z * .31 + 7); let th = (Math.atan2(z, x) - TH0) % (2 * PI); if(th < 0) th += 2 * PI; const r0 = rF(th), f1 = th + 2 * PI, r1 = f1 <= TH ? rF(f1) : -9;
      c.copy(Z1).lerp(Z2, n); c.lerp(VR, smooth(.58, .78, m) * .7); c.lerp(UO, smooth(.62, .8, N(x * .15 + 9, z * .15 + 90)) * .8); if(Math.abs(rr - r0) < 1.7 || Math.abs(rr - r1) < 1.7 || rr < 15.2) c.lerp(TK, .85); if(rr > r0 + 9) c.lerp(LG, smooth(r0 + 9, r0 + 16, rr) * .8); }, 200, 160)); }
  const DNG = { virs: 0x35275a, vid: 0xb04f6c, hor: 0xff8f4a, saule: V3(-.76, .13, -.63).normalize(), saulSp: 0xffc070, rukas: 0x7d4c6c, rN: 34, rF: 240, pusD: 0xffb894, pusZ: 0x4e3d62, pusI: 1.05, svSp: 0xff9a5c, svI: 1.7 };
  { const pl = new THREE.Mesh(new THREE.RingGeometry(96, 640, 48, 1).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x5f6a3f })); pl.position.y = .38; g.add(pl); }

  /* =====================================================  bėgiai ir bokšto rampa  ===================================================== */
  K.j = .02; for(const d of [-.42, .42]) K.sweep(ruoz(0, L, .6), stac(d, -.1, .07, .1), 0x70747e, true); K.sweep(ruoz(0, L, .6), stac(0, -.16, .12, .1), 0x3a3f4a, true);
  K.j = .09; for(let s = .3; s < L; s += .66){ K.at(Mx(s)); K.b(.2, .1, 1.3, 0x6a4a36, 0, -.15, 0); } K.at(); K.j = .03; K.sweep(ruoz(0, SB, 1), [[-1.5, -.5], [-1.0, -.2], [1.0, -.2], [1.5, -.5]], 0x8a7462, false);
  K.j = .08; for(let s = SB; s < L; s += 1.2) K.sweep(ruoz(s, Math.min(L, s + 1.15), .6), [[-1.35, -.34], [-1.35, -.2], [1.3, -.2], [1.3, -.34]], 0x8a6a4a, false);
  for(let s = SB + .6, q = 0; s < L - 1; s += 1.3, q++){ K.at(Mx(s)); M.strypas(K, 0, -.3, .9, 0, -1.9, 1.5, .14, 0x5f4630); K.b(.08, .9, .08, 0x5f4630, 0, .25, -1.25); if(q % 5 === 2){ KE.at(Mx(s)); K.c(.03, .03, .5, TAMS, 0, .7, -1.25, 4); KE.s(.11, LIEPS, 0, 1.3, -1.25); } } K.at(); KE.at(); K.sweep(ruoz(SB, L - 1, .7), stac(1.25, .62, .05, .05), 0x5f4630, true);

  /* =====================================================  Lapės bokštas  ===================================================== */
  { K.at(new THREE.Matrix4().setPosition(0, 19.9, 0)); KE.at(new THREE.Matrix4().setPosition(0, 19.9, 0)); K.j = .04; K.c(5.6, 5.2, 1.2, 0x62566e, 0, -.2, 0, 14); K.c(5.2, 4.7, 19.6, AKMV, 0, 1, 0, 14); for(const y of [6.5, 13]) K.c(5.06, 5.0, .35, 0x62566e, 0, y, 0, 14);
    for(let q = 0; q < 14; q++){ const a = q * 1.05, y = 3 + q * 1.15, r = 5.1 - y * .024; KE.b(.5, .9, .1, q % 3 ? 0xffb060 : 0xffd98a, Math.cos(a) * r, y, Math.sin(a) * r, -a + PI / 2); }
    K.c(7.9, 7.2, .5, 0x62566e, 0, 18.5, 0, 16); K.c(8, 8, .2, 0x8a6a4a, 0, 18.98, 0, 16); for(let a = 0; a < 20; a++){ if(a % 2) K.b(.9, .8, .5, AKMV, Math.cos(a / 20 * PI * 2) * 7.7, 19.6, Math.sin(a / 20 * PI * 2) * 7.7, -a / 20 * PI * 2 + PI / 2); }
    K.c(3.6, 3.2, 6, AKMV, 0, 19.2, 0, 12); K.k(4.3, 4.6, VIOL, 0, 25.2, 0, 12); for(const k of [-1, 1]){ K.k(1.15, 3.2, ORL, k * 2.3, 26.2, 0, 4, 0, PI / 4, -k * .28); K.k(.5, 1.2, 0x47291e, k * 2.77, 28.2, 0, 4, 0, PI / 4, -k * .28); KE.b(.9, .34, .1, 0xffe14a, k * 1.2, 23.2, 3.36, 0, k * .28); KE.b(.1, .34, .9, 0xffe14a, 3.36, 23.2, k * 1.2); KE.b(.9, .34, .1, 0xffe14a, k * 1.2, 23.2, -3.36, 0, -k * .28); KE.b(.1, .34, .9, 0xffe14a, -3.36, 23.2, k * 1.2); }
    K.c(.05, .04, 2.6, TAMS, 0, 29.6, 0, 4); K.b(1.3, .7, .04, 0xb8323a, .68, 31.6, 0); for(let a = 0; a < 5; a++){ const x = Math.cos(a * 1.257 + .4) * 7.7, z = Math.sin(a * 1.257 + .4) * 7.7; K.c(.3, .18, .4, TAMS, x, 20, z, 8); KE.k(.3, .8, 0xff9a2a, x, 20.4, z, 5); KE.k(.16, .5, 0xffe14a, x, 20.42, z, 5); }
    /* viršūnės aikštelėje – pavogti ženklai (švyti), skrynia ir Lapės sostas */
    const pv = P(L - 1.6, -1.9), mv = new THREE.Matrix4().setPosition(pv.x, 39.08, pv.z); K.at(mv); KE.at(mv); K.b(1.3, .7, .8, 0x7a4a2a, 0, .35, 0); K.b(1.36, .12, .86, 0xd9a441, 0, .72, 0);
    for(let q = 0; q < 9; q++){ const x = (R() - .5) * 2.2, z = (R() - .5) * 1.6, y = .2 + R() * .5; KE.s(.17, 0xffc928, x, y + .8, z); if(q % 2) KE.k(.12, .3, 0xffc928, x - .08, y + .62, z, 5, PI, 0, .5); else KE.s(.17, 0xffc928, x, y + .35, z); } }
  K.at(); KE.at();

  /* =====================================================  spąstai (statinė dalis)  ===================================================== */
  for(let i = 0; i < 8; i++){ const gs = ST[i], tp = i % 3; K.at(Mx(gs)); KE.at(Mx(gs)); K.j = .07;
    if(tp === 0){ for(const z of [-1.7, 1.7]){ K.c(.2, .16, 2.9, 0x5f4630, 0, -.45, z, 6); K.k(.2, .4, 0x47291e, 0, 2.45, z, 6); } K.b(.5, .7, .04, VIOL, 0, 2.2, -1.7); K.k(.14, .3, ORL, -.03, 2.25, -1.7, 4, 0, 0, PI / 2); }
    else if(tp === 1){ for(const z of [-1.75, 1.75]) K.b(.34, 4.9, .34, 0x5f4630, 0, 2, z); K.b(.4, .36, 4.2, 0x5f4630, 0, 4.4, 0); for(const z of [-1.75, 1.75]) M.strypas(K, 0, 4.3, z * .5, 0, 3, z, .14, 0x5f4630); K.c(.3, .3, .2, TAMS, 0, 4.75, -.1, 10, PI / 2); }
    else { for(const [x, y, z, r] of [[.3, .3, 2.6, .7], [-.6, .9, 3.4, .9], [.9, 1.5, 4.3, .8]]) K.s(r, AKMV, x, y, z, 1.2, .8, 1, 0); K.c(.05, .04, 1.6, MED, -1.4, -.45, -1.6, 5); K.prism(.06, .7, .8, 0xf2c23c, -1.4, 1.1, -1.6, PI / 2); K.b(.08, .32, .08, TAMS, -1.36, 1.38, -1.6); }
    /* akmuo, už kurio slepiasi Lapė (kalvos pusėje), ir violetinis žibintas */
    K.s(.62, 0x6f6478, -1.0, -.1, 1.8, 1.15, .9, 1, 0); K.c(.05, .04, 1.7, TAMS, -2.6, -.45, 1.7, 5); K.k(.2, .2, TAMS, -2.6, 1.6, 1.7, 4, 0, PI / 4); }
  K.at(); KE.at(); K.j = .05;

  /* =====================================================  vietos  ===================================================== */
  const sausuolis = (m, h) => { const sp = 0x4a3f48; K.at(m); K.c(.2, .08, h, sp, 0, -.2, 0, 5); K.c(.07, .02, h * .45, sp, 0, h * .5, 0, 4, 0, 0, 1.0); K.c(.06, .02, h * .38, sp, 0, h * .68, 0, 4, 0, 0, -1.1); K.c(.05, .015, h * .3, sp, 0, h * .4, 0, 4, 1.0); K.c(.04, .012, h * .25, sp, 0, h * .8, 0, 4, -.9, 0, .3); };
  const varna = (m, x, y, z) => { K.at(m); K.s(1, 0x23222a, x, y, z, .16, .13, .11); K.s(.07, 0x23222a, x + .15, y + .08, z); K.k(.03, .09, 0xd9a441, x + .21, y + .07, z, 4, 0, 0, -PI / 2); };
  const veliava = (x, y, z, sp) => { K.c(.04, .03, 2.4, TAMS, x, y, z, 4); K.b(.9, .55, .04, sp, x + .47, y + 2.05, z); K.k(.12, .26, ORL, x + .45, y + 2.0, z + .03, 4, 0, 0, PI / 2); };
  /* 0 – kalvos vartai ir bilietų būdelė */
  { K.at(Mx(S0 - 19)); for(const z of [-1.9, 1.9]){ K.b(.8, 3.6, .8, AKMV, 0, 1.3, z); K.k(.6, .7, VIOL, 0, 3.1, z, 4, 0, PI / 4); } K.b(.4, .4, 4.2, 0x5f4630, 0, 3.4, 0); K.b(.1, .9, 1.5, VIOL, 0, 2.7, 0); for(const z of [-.4, .4]) K.k(.22, .5, ORL, .06, 2.95, z, 4, 0, 0, 0); veliava(0, 3.4, -1.9, 0xb8323a); veliava(0, 3.4, 1.9, VIOL);
    M.namas(Gx(S0 - 23, 7.5, PI), 0x6a4a5a, { w: 3, d: 2.6, stog: VIOL, akc: ORL, svies: 1, zirg: false }); }
  /* 1 – moliūgų laukas su baidykle */
  { for(let q = 0; q < 15; q++){ const m = Gx(c1 - 4.5 + (q % 5) * 2.2 + R() * .6, 6.2 + Math.floor(q / 5) * 2.1 + R() * .5); K.at(m); const k = .7 + R() * .6; K.s(.42 * k, q % 4 ? 0xf08a2a : 0xe9a23a, 0, .28 * k, 0, 1.15, .78, 1.15); K.c(.05, .03, .16, 0x5f7a3a, 0, .55 * k, 0, 4); if(q % 3 === 0){ KE.at(m); KE.b(.1, .1, .06, 0xffe14a, -.14, .34 * k, .44 * k); KE.b(.1, .1, .06, 0xffe14a, .14, .34 * k, .44 * k); } }
    K.at(Gx(c1, 8.6, PI)); K.c(.06, .05, 2.3, MED, 0, 0, 0, 5); K.b(1.8, .07, .07, MED, 0, 1.6, 0); K.b(.7, .8, .3, 0x7a5a88, 0, 1.25, 0); K.s(.26, 0xe3c35f, 0, 2.1, 0); K.k(.34, .4, 0x47291e, 0, 2.28, 0, 8); for(const k of [-1, 1]) K.k(.08, .2, ORL, k * .14, 2.3, .12, 4); const mv = Gx(c1, 8.6, PI); varna(mv, .8, 1.72, 0); varna(mv, -.6, 1.72, .02); }
  /* 2 – kreivas malūnas kalvos šlaite */
  { const m = Gx(c2, -8.5, 0).multiply(new THREE.Matrix4().makeRotationZ(.12)); K.at(m); KE.at(m); K.j = .04; K.c(1.5, 1.05, 4.8, 0x7a6a7a, 0, -.2, 0, 8); K.k(1.3, 1.5, VIOL, 0, 4.6, 0, 8, 0, 0, -.1); K.b(.6, 1.1, .12, 0x47291e, 0, .55, -1.46); KE.b(.36, .46, .1, 0xffb060, 0, 2.6, -1.3); K.c(.1, .1, .8, MED, 0, 4.2, -1.0, 6, -PI / 2); K.j = .05; }
  /* 3 – erškėčių gyvatvorės su violetiniais žibintais */
  for(let q = 0; q < 3; q++) for(let a = 0; a < 9; a++){ const s = c3 - 4.5 + a * 1.1, d = 6.3 + q * 2 + Math.sin(a * .8 + q) * .7; if((a + q * 2) % 5 === 4) continue; K.at(Gx(s, d)); K.s(.75, [0x3f5a3a, 0x4a4a5a, 0x3a4f44][(a + q) % 3], 0, .5, 0, 1.1, .9, 1); for(let j = 0; j < 4; j++) K.k(.07, .4, 0x2f2a30, Math.cos(j * 1.7) * .5, .7 + (j % 2) * .3, Math.sin(j * 1.7) * .5, 4, Math.sin(j * 1.7) * 1.1, 0, -Math.cos(j * 1.7) * 1.1); }
  for(const [ds, d] of [[-5.4, 7.4], [0, 9.6], [5.2, 7]]){ K.at(Gx(c3 + ds, d)); KE.at(Gx(c3 + ds, d)); K.c(.05, .04, 1.9, TAMS, 0, 0, 0, 5); K.k(.2, .2, TAMS, 0, 2.2, 0, 4, 0, PI / 4); KE.b(.2, .3, .2, LIEPS, 0, 2.02, 0); }
  /* 4 – akmeninių skyrybos ženklų kapinynas */
  { const sf = (m, x, y, z, r) => { K.at(m); K.s(r, 0x8f8a94, x, y, z, 1, 1, .8, 1); }, uod = (m, x, y, z, k) => { K.at(m); K.c(.3 * k, .04, .8 * k, 0x8f8a94, x, y, z, 7, 0, 0, PI - .5); };
    let m = Gx(c4 - 4.6, 7.2, PI).multiply(new THREE.Matrix4().makeRotationZ(.2)); sf(m, 0, 1.6, 0, .55); uod(m, -.05, 1.3, 0, 1.3);                                         /* , */
    m = Gx(c4 - 1.6, 9.6, PI); sf(m, 0, 2.3, 0, .5); sf(m, 0, .9, 0, .5);                                                                                                  /* : */
    m = Gx(c4 + 1.4, 7, PI).multiply(new THREE.Matrix4().makeRotationZ(-.15)); sf(m, 0, 2.5, 0, .5); sf(m, 0, 1.2, 0, .5); uod(m, -.05, .95, 0, 1.1);                        /* ; */
    m = Gx(c4 + 4.4, 9.4, PI).multiply(new THREE.Matrix4().makeRotationZ(.5)); K.at(m); K.c(.3, .3, 2.2, 0x8f8a94, -1.1, .9, 0, 8, 0, 0, -PI / 2);                              /* – */
    m = Gx(c4 + 4.8, 6.6, PI); K.at(m); K.c(.24, .14, 1.6, 0x8f8a94, 0, .9, 0, 7); sf(m, 0, .4, 0, .3);                                                                     /* ! */
    m = Gx(c4 - 5.2, 10, PI).multiply(new THREE.Matrix4().makeRotationX(.3)); for(const x of [-.4, .4]){ sf(m, x, .6, 0, .32); uod(m, x - .04, .42, 0, .8); }                  /* „ */
    for(let q = 0; q < 6; q++){ const mm = Gx(c4 - 5 + q * 2 + R(), 6 + R() * 5); K.at(mm); K.s(.3, 0x5f7a3a, 0, .1, 0, 1.4, .5, 1.2, 0); } }
  /* 5 – Lapės stovykla */
  { for(const [ds, d, ry, sp] of [[-3.6, 7.2, .4, VIOL], [0, 9.6, -.2, 0xb8323a], [3.8, 7, .9, ORL]]){ K.at(Gx(c5 + ds, d, ry)); for(let q = 0; q < 5; q++) K.prism(.5, 1.8, 2.4, q % 2 ? 0xf3e2c0 : sp, -1 + q * .5, 0, 0); K.b(.06, 2.1, .06, MED, 1.28, 1.05, 0); K.b(.5, .3, .03, sp, 1.52, 1.95, 0); }
    const m = Gx(c5 + .2, 6.6, 0); K.at(m); KE.at(m); for(let q = 0; q < 6; q++) K.s(.16, AKM, Math.cos(q) * .5, .08, Math.sin(q) * .5, 1, .7, 1, 0); KE.k(.22, .55, 0xff9a2a, 0, .1, 0, 5); KE.k(.13, .36, 0xffe14a, 0, .12, 0, 5);
    for(const [x, z] of [[-1.3, .6], [1.5, -.4], [-.6, -1.2]]){ K.s(.34, 0xcdb98c, x, .26, z, 1, .85, 1); K.c(.1, .06, .14, 0xb19a6c, x, .5, z, 6); } KE.s(.07, 0xffc928, -1.25, .64, .62); }
  /* 6 – varnų medžiai */
  { const vt = [[c6 - 2, -8.3, 5.2, .1], [c6 + 2.2, -7.6, 4.4, -.2], [c6 - 6, 6.4, 4.6, .2], [c6 + .5, 8, 5.4, -.15], [c6 + 5.6, 6.2, 4, .25]]; for(const [s, d, h, kp] of vt){ const m = Gx(s, d).multiply(new THREE.Matrix4().makeRotationZ(kp)); sausuolis(m, h); varna(m, .5, h * .52 + .12, 0); varna(m, -.45, h * .7 + .1, .05); if(h > 4.5) varna(m, 0, h + .05, 0); } }
  /* 7 – katapulta */
  { const m = Gx(c7, 8, PI + .3); K.at(m); K.j = .07; for(const z of [-.7, .7]){ K.b(3, .2, .2, 0x5f4630, 0, .3, z); M.strypas(K, -.6, .3, z, 0, 1.9, z, .16, 0x5f4630); M.strypas(K, .9, .3, z, 0, 1.9, z, .16, 0x5f4630); for(const x of [-1.1, 1.1]) K.c(.36, .36, .14, TAMS, x, .36, z - .07, 10, PI / 2); }
    K.c(.07, .07, 1.7, TAMS, 0, 1.9, -.85, 6, PI / 2); M.strypas(K, -1.6, .9, 0, 1.3, 2.9, 0, .16, MED); K.c(.38, .28, .3, 0x5f4630, 1.45, 2.85, 0, 8); K.s(.34, AKMV, 1.45, 3.25, 0, 1, .9, 1, 0); K.b(.6, .7, .6, 0x4a3f48, -1.6, .75, 0);
    for(let q = 0; q < 6; q++) K.s(.34, AKMV, -2.6 + (q % 3) * .6, .3 + Math.floor(q / 3) * .5, 1.6 + (q % 2) * .4, 1, .9, 1, 0); K.j = .05; }
  /* 8 – bokšto kiemas: siena su vartais, ugniakurai, vėliavos */
  { K.at(); for(let a = 0; a < 26; a++){ const an = a / 26 * PI * 2, x = Math.cos(an) * 13.8, z = Math.sin(an) * 13.8, pp = P(SK + 6, 0); if(Math.hypot(x - pp.x, z - pp.z) < 5.5) continue; if(a % 3 === 1) continue; K.at(new THREE.Matrix4().makeRotationY(-an + PI / 2).setPosition(x, 19.9, z)); K.b(3.4, 1.7, .6, AKMV, 0, .85, 0); for(const xx of [-1.2, 0, 1.2]) K.b(.6, .5, .6, AKMV, xx, 1.95, 0);
      if(a % 6 === 0){ KE.at(new THREE.Matrix4().makeRotationY(-an + PI / 2).setPosition(x, 19.9, z)); K.c(.34, .2, .5, TAMS, 0, 2.2, 0, 8); KE.k(.3, .7, 0xff9a2a, 0, 2.6, 0, 5); KE.k(.16, .45, 0xffe14a, 0, 2.62, 0, 5); } } }
  K.at(); KE.at(); for(const [a, r] of [[.6, 10.5], [2.5, 10.8], [4.4, 10.4]]) veliava(Math.cos(a) * r, 19.9, Math.sin(a) * r, a > 2 ? VIOL : 0xb8323a);
  /* barstymas: sausuoliai, erškėčiai, akmenys, grybai, sausa žolė, žibintai */
  const priesSp = s => ST.some(gs => gs - s > -4 && gs - s < 14);
  for(let z = 0; z < 9; z++){ B.barstyk(z, 5, 3, 13, 1, 1, (p, s, d) => { if(priesSp(s) && d < 10) return; sausuolis(new THREE.Matrix4().makeRotationZ((R() - .5) * .5).setPosition(p.x, p.y, p.z), 3 + R() * 2.4); B.UZIMTA.push({ x: p.x, z: p.z, r: 1.2 }); });
    B.barstyk(z, 4, -9, -3.2, 1, 1, p => { sausuolis(new THREE.Matrix4().makeRotationZ((R() - .5) * .5).setPosition(p.x, p.y, p.z), 2.8 + R() * 2); B.UZIMTA.push({ x: p.x, z: p.z, r: 1.2 }); });
    B.barstyk(z, 9, -9, 14, 1, .5, p => M.krumas(p.x, p.y - .1, p.z, .45 + R() * .4, [0x4a4a5a, 0x5a3f5a, 0x3f5a3a][Math.floor(R() * 3)]), 2.7); B.barstyk(z, 7, -9, 14, 1, .4, p => M.akmuo(p.x, p.y, p.z, .3 + R() * .5, 0x6f6478), 2.6);
    B.barstyk(z, 16, -9, 16, .6, .2, p => M.kuokstas(p.x, p.y, p.z, [0xc9b45a, 0xb09a4a, 0xd9c46a]), 2.5); B.barstyk(z, 4, -8, 12, 1, .3, p => { K.at(); K.c(.05, .04, .22, 0xf3ecdc, p.x, p.y, p.z, 5); K.k(.16, .14, 0xd8402f, p.x, p.y + .2, p.z, 7); }, 2.6); }
  for(let s = 9; s < SB; s += 12){ if(ST.some(gs => Math.abs(gs - s) < 5)) continue; K.at(Mx(s)); KE.at(Mx(s)); K.c(.05, .04, 1.7, TAMS, 0, -.45, 1.75, 5); K.k(.2, .2, TAMS, 0, 1.6, 1.75, 4, 0, PI / 4); KE.b(.2, .3, .2, LIEPS, 0, 1.42, 1.75); }
  /* audros debesys */
  let debesys; { const kd = new Kaupas(17); kd.j = .05; for(let q = 0; q < 13; q++){ const a = q / 13 * PI * 2 + R(), r = 110 + R() * 90, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 62 + R() * 34, k = 13 + R() * 11; for(let j = 0; j < 5; j++) kd.s(k * (.55 + R() * .5), j % 2 ? 0x5a3f66 : 0x6f4a6a, x + (j - 2) * k * .62, y + (R() - .3) * k * .25, z + (R() - .5) * k * .5, 1, .45, .8, 2); }
    debesys = kd.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a1a22, fog: false }), false); g.add(debesys); }
  K.at(); for(let q = 0; q < 14; q++){ const a = q / 14 * PI * 2 + R() * .3, r = 135 + R() * 40; K.k(24 + R() * 12, 14 + R() * 14, q % 2 ? 0x4a3d5a : 0x5a4660, Math.cos(a) * r, 0, Math.sin(a) * r, 6); }
  g.add(K.mesh(matS)); g.add(new THREE.Mesh(KE.geom(), matE));
  { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = "#3a2a5a"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#ffb060"; x.font = "900 66px system-ui,-apple-system,'Segoe UI',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("LAPĖS KALVA", 256, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; for(const k of [-1, 1]){ const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .66), new THREE.MeshBasicMaterial({ map: t })); m.applyMatrix4(Mx(S0 - 19).multiply(new THREE.Matrix4().makeRotationY(k * PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, 4.1, .22))); g.add(m); } }

  /* =====================================================  judantys daiktai  ===================================================== */
  const sparnai = (() => { const Bk = new Kaupas(9); Bk.j = .06; for(let q = 0; q < 4; q++){ const a = q * PI / 2 + .2; Bk.b(.13, 3.2, .08, 0x5f4630, Math.sin(a) * -1.7, Math.cos(a) * 1.7, 0, 0, a); if(q !== 2) Bk.b(.65, 2.3 - q * .3, .03, 0xcfc0a0, Math.sin(a) * -1.9 + Math.cos(a) * .36, Math.cos(a) * 1.9 + Math.sin(a) * .36, 0, 0, a); }
    const m = Bk.mesh(matS); m.applyMatrix4(Gx(c2, -8.5, 0).multiply(new THREE.Matrix4().makeRotationZ(.12)).multiply(new THREE.Matrix4().makeTranslation(0, 4.2, -1.85))); g.add(m); return m; })(), sparnQ = sparnai.quaternion.clone(), _qq = new THREE.Quaternion(), ZA = V3(0, 0, 1);
  const pauk = []; { const zm = new THREE.MeshLambertMaterial({ color: 0x23222a, side: THREE.DoubleSide }), spg = new THREE.BoxGeometry(.6, .03, .22).translate(.3, 0, 0), kng = new THREE.BoxGeometry(.13, .11, .44);
    for(let i = 0; i < 9; i++){ const z = new THREE.Group(), a = new THREE.Mesh(spg, zm), b = new THREE.Mesh(spg, zm); b.scale.x = -1; z.add(new THREE.Mesh(kng, zm), a, b); g.add(z); pauk.push({ z, a, b, c: i < 5 ? V3(0, 0, 0) : P(c6, 0), r: i < 5 ? 8 + i * 1.6 : 5 + i, h: i < 5 ? 44 + i * 1.4 : P(c6).y + 7 + i * .5, f: i * 1.7, v: (.5 + (i % 3) * .12) * (i % 2 ? 1 : -1) }); } }
  /* spąstų judančios dalys */
  const lempG = new THREE.SphereGeometry(.09, 10, 8), RD = 0xff3b30, ZL = 0x2fd36a, _p = V3();
  const TS = ST.map((gs, i) => { const tp = i % 3, G = new THREE.Group(); G.applyMatrix4(Mx(gs)); g.add(G); const dl = [];
    if(tp === 0){ for(const sg of [1, -1]){ const Bk = new Kaupas(50 + i); Bk.j = .08; for(let q = 0; q < 4; q++){ Bk.b(.14, 1.9, .34, 0x7a5a3c, 0, .75, -sg * (.22 + q * .4)); Bk.k(.09, .3, 0x47291e, 0, 1.7, -sg * (.22 + q * .4), 4); Bk.k(.07, .34, 0xcfd3da, -.08, .9, -sg * (.22 + q * .4), 4, 0, 0, PI / 2); } Bk.b(.2, .14, 1.7, 0x47291e, 0, 1.2, -sg * .85); Bk.b(.2, .14, 1.7, 0x47291e, 0, .2, -sg * .85);
        const m = Bk.mesh(matS); m.position.set(0, -.2, sg * 1.65); G.add(m); dl.push({ m, ry: 1, a0: sg * .12, a1: -sg * 1.45 }); } }
    else if(tp === 1){ const Bk = new Kaupas(60 + i); Bk.j = .05; for(let q = 0; q < 7; q++){ Bk.b(.16, 2.5, .16, 0x5f4630, 0, 1.25, -1.35 + q * .45); Bk.k(.11, .34, 0xcfd3da, 0, 0, -1.35 + q * .45, 4, PI); } for(const y of [.5, 1.5, 2.4]) Bk.b(.2, .16, 3.1, 0x47291e, 0, y, 0); const m = Bk.mesh(matS); m.position.set(0, -.1, 0); G.add(m); dl.push({ m, ry: 0, a0: -.1, a1: 2.7 }); }
    else { for(const [x, z, r, q] of [[0, -.5, .72, 0], [.2, .55, .62, 1], [-.5, .1, .5, 2]]){ const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), new THREE.MeshLambertMaterial({ color: q % 2 ? 0x7a6a86 : 0x6f6478, flatShading: true })); m.castShadow = true; m.position.set(x, r * .8 - .2, z); G.add(m); dl.push({ m, akm: 1, p0: m.position.clone(), r }); } }
    const lempa = new THREE.Mesh(lempG, new THREE.MeshBasicMaterial({ color: RD })); lempa.position.set(-2.6, 1.42, 1.7); lempa.scale.setScalar(1.7); G.add(lempa);
    return { b: "tuscia", dl, lempa, u: 0, gs }; });
  const taikyk = (o, u) => { o.u = u; for(const e of o.dl){ if(e.akm){ e.m.visible = u < .98; e.m.position.set(e.p0.x + u * .6, e.p0.y + Math.sin(u * PI) * .9 - u * u * 3.5, e.p0.z - u * 4.6); e.m.rotation.set(u * 5, 0, u * 3); } else { const v = lerp(e.a0, e.a1, u); if(e.ry) e.m.rotation.y = v; else e.m.position.y = v; } } };
  const dulkes = (o, n, sp) => { P(o.gs, 0, .6, _p); dal.spjauk(_p, { n: n || 12, sp: sp || [0xcbb58a, 0x9a8a7a, 0xe9d7ae], v: 1.8, auk: 1.4, g: 4, dyd: .22, gyv: .8, skl: 1.6 }); };
  const kliutis = {
    atstatyk(){ for(const o of TS){ o.b = "tuscia"; taikyk(o, 0); o.lempa.material.color.setHex(LIEPS); } },
    arteja(i, k, t){ const o = TS[i]; if(!o || o.b !== "tuscia") return; o.lempa.material.color.setHex(k > .72 && Math.sin(t * 13) > 0 ? RD : LIEPS); if(!o.dl[0].akm) taikyk(o, Math.max(0, Math.sin(t * 29)) * .012 * smooth(.7, 1, k)); else for(const e of o.dl) e.m.position.y = e.p0.y + Math.max(0, Math.sin(t * 23 + e.r * 9)) * .05 * smooth(.6, 1, k); },
    sekme(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "ok"; dulkes(o, 8); return tw(.8, u => { taikyk(o, u); if(u > .3) o.lempa.material.color.setHex(ZL); }).then(() => { P(o.gs, 0, 1.6, _p); dal.spjauk(_p, { n: 14, sp: [0xfff3a0, 0xffd23f, 0xffffff], v: 2.6, auk: 1.4, g: 4, dyd: .16, gyv: .8, skl: 2 }); }); },
    klaida(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "klaida"; let pl = false;
      return tw(1.0, u => { if(!o.dl[0].akm) taikyk(o, u < .3 ? u / .3 * .2 : .2 * (1 - smooth(.3, .5, u)) + Math.sin(u * 46) * .02 * (1 - u)); else for(const e of o.dl) e.m.position.y = e.p0.y + Math.abs(Math.sin(u * 20 + e.r * 7)) * .25 * (1 - u);
        if(!pl && u > .4){ pl = true; dulkes(o, 16); ctx.krest(.8); } }, false); },
    lopyk(i, staigiai){ const o = TS[i]; if(!o || o.b === "ok" || o.b === "lopyta") return Promise.resolve(); o.b = "lopyta"; o.lempa.material.color.setHex(0xffb020); if(staigiai){ taikyk(o, 1); return Promise.resolve(); } const u0 = o.u; dulkes(o, 6); return tw(.55, u => taikyk(o, lerp(u0, 1, u))); },
    visos(){ TS.forEach((o, i) => { if(o.b === "tuscia" || o.b === "klaida") kliutis.lopyk(i, true); }); },
    busena: i => TS[i] && TS[i].b
  };

  /* =====================================================  kalnų vagonėlis  ===================================================== */
  const tr = new THREE.Group(); g.add(tr);
  { const Bk = new Kaupas(5); Bk.j = .03; const RA = 0xe5532d, ZA2 = 0x3f8f6a, GE = 0xf2c23c; Bk.b(2.4, .16, 1.1, TAMS, 0, .36, 0); Bk.b(1.05, .62, .96, RA, .6, .75, 0); Bk.c(.33, .33, 1.0, 0x4a4f5a, .12, 1.14, 0, 10, 0, 0, -PI / 2); Bk.c(.36, .36, .08, GE, 1.1, 1.14, 0, 10, 0, 0, -PI / 2); Bk.c(.1, .14, .5, TAMS, .85, 1.4, 0, 8); Bk.c(.17, .1, .12, TAMS, .85, 1.9, 0, 8);
    Bk.b(1.1, .08, 1.1, 0x7a5a3c, -.62, .44, 0); for(const z of [-.52, .52]){ Bk.b(1.1, .46, .07, ZA2, -.62, .7, z); Bk.b(1.14, .07, .09, GE, -.62, .95, z); } Bk.b(.07, .46, 1.1, ZA2, -1.15, .7, 0); for(const x of [-1.12, -.12]) for(const z of [-.5, .5]) Bk.b(.07, 1.3, .07, BALT, x, 1.1, z); Bk.b(1.3, .1, 1.3, GE, -.62, 1.78, 0); Bk.b(1.1, .08, 1.1, 0xd9a82a, -.62, 1.86, 0);
    for(const x of [-.75, .75]) for(const z of [-.42, .42]){ Bk.c(.2, .2, .09, 0x3c3e46, x, .2, z - .045, 14, PI / 2); Bk.c(.12, .12, .11, RA, x, .2, z - .055, 10, PI / 2); } Bk.b(.14, .18, .14, 0xffe9a0, 1.16, .78, 0); Bk.c(.04, .04, .5, TAMS, -.3, .48, 0, 5); tr.add(Bk.mesh(matS)); }
  const dantr = [-.56, .56].map(z => { const Bk = new Kaupas(8); Bk.j = 0; Bk.c(.3, .3, .07, 0x9a9fae, 0, 0, -.035, 14, PI / 2); for(let q = 0; q < 10; q++){ const a = q / 10 * PI * 2; Bk.b(.1, .1, .07, 0x9a9fae, Math.cos(a) * .33, Math.sin(a) * .33, 0, 0, a); } Bk.c(.08, .08, .1, 0xf2c23c, 0, 0, -.05, 8, PI / 2); const m = Bk.mesh(matS); m.position.set(0, .34, z); tr.add(m); return m; });
  const vair = new THREE.Mesh(new THREE.TorusGeometry(.14, .025, 6, 14), new THREE.MeshLambertMaterial({ color: 0xd8402f })); vair.position.set(-.3, 1.0, 0); vair.rotation.y = PI / 2; tr.add(vair);
  const ulaT = new THREE.Group(); ulaT.position.set(-.64, .48, 0); tr.add(ulaT);
  const _m = new THREE.Matrix4(); let garT = 0;
  const transportas = { g: tr, ulaT, ilgis: 2.4,
    vieta(s){ _m.copy(Mx(s)); tr.position.setFromMatrixPosition(_m); tr.quaternion.setFromRotationMatrix(_m); },
    kadras(dt, v, t, Ku){ for(const d of dantr) d.rotation.z -= v * dt / .3; vair.rotation.x = Math.sin(t * 1.4) * .5 * Math.min(1, Math.abs(v) / 2); garT += dt * (1 + Math.abs(v) * .4); if(garT > .16){ garT = 0; _p.set(.85, 2.05, 0); tr.localToWorld(_p); dal.spjauk(_p, { n: 1, sp: [0xf4eef0, 0xe2d6e0], v: .2, auk: 1.1, g: -.3, dyd: .32, gyv: 1.5, aug: 1.6, alf: .6 }); }
      return { hx: (.34 + Math.sin(t * 1.4) * .02) / Ku, hy: .52 / Ku, hy0: .52 / Ku }; } };

  /* =====================================================  sąsaja  ===================================================== */
  let zT = 3, zb = 0, lT = 0; const sv = ctx.sviesos;
  return { g, L, P, T: B.T, st: ST, zonos: C, pradzia: S0 - 25, zeme: B.H, kliutis, transportas, dangus: DNG, gaud: { sB: L - 3.6 },
    stok: { pries: 4.2, eiga: 1.4, po: () => 6.5, klaidaS: -2.5 }, pedsakas: { sp: [0xcbb58a, 0xb9a57a], d: .5, h: -.12 },
    slepykla: i => ({ s: ST[i] - .2, d: -1.9, h: -.4, statS: ST[i] - 1.0, statD: -1.8, statH: .42 }),
    lape: { d: 0, h: -.1, salia: -1.35, pagD: 1.35, pagH: -.12, t0: 2.6, t1: 8 },
    kelKam: [1, 3, 1, 0, 3, 0, 1, 3, 1],
    kam: {
      prad: ({ s }) => ({ a: [s - 12, 14, 8], b: [s + 9, -2, 2] }),
      tilt: ({ g, k, asp }) => ({ a: [g - lerp(8, 7.2, k), lerp(7.2, 6.4, k), lerp(4.4, 3.9, k)], b: [g - lerp(1.6, 1.2, k), -.7, clamp(1.4 + (1 / asp - .75) * 2.2, 1.4, 3)], dol: 1 }),
      sek: ({ s }) => ({ a: [s + 4.2, 3.8, 1.9], b: [s - .2, 0, 1.15] }),
      kl: ({ g }) => ({ a: [g - 5.6, 4.4, 2.3], b: [g - 1.3, -.9, 1.2], dol: 1 }),
      kel0: ({ s }) => ({ a: [s - 7, 2.8, 3.4], b: [s + 5, -.5, 1.3] }),
      kel1: ({ s }) => ({ a: [s + 9.5, 5, 2.7], b: [s - .3, -.3, 1.1] }),
      kel2: ({ s }) => ({ a: [s - 6, -4.6, 6.4], b: [s + 4, 3.5, .2] }),
      kel3: ({ s }) => ({ a: [s + 2, 20, .6], b: [s, 0, 3.6] }),
      gaud: ({ s }) => ({ a: [s - 6, 7.2, 3.6], b: [s + 2.5, -1.4, 1.8] }),
      pag: ({ s, S }) => ({ a: [L - 6, 5, 2.4], b: [L - 2.6, .2, 1.05], dol: 1 }) },
    kadras(dt, t){ debesys.rotation.y = t * .012; sparnai.quaternion.copy(sparnQ).multiply(_qq.setFromAxisAngle(ZA, t * .35));
      for(const z of pauk){ const a = z.f + t * z.v, k = z.v > 0 ? 1 : -1; z.z.position.set(z.c.x + Math.cos(a) * z.r, z.h + Math.sin(t * .9 + z.f) * .8, z.c.z + Math.sin(a) * z.r); z.z.rotation.set(0, Math.atan2(-Math.sin(a) * k, Math.cos(a) * k), -.3 * k); const s = Math.sin(t * 8 + z.f) * .6; z.a.rotation.z = s; z.b.rotation.z = -s; }
      /* žaibas: trumpas šviesos blyksnis kas kelias sekundes */
      zT -= dt; if(zT < 0){ zT = 4 + Math.random() * 6; zb = 1; } if(zb > 0){ zb = Math.max(0, zb - dt * 4.5); const f = zb * (.6 + .4 * Math.sin(t * 60)); sv.pus.intensity = DNG.pusI + f * 1.6; sv.dang.material.uniforms.v.value.setHex(DNG.virs).lerp(_bal, f * .35); }
      lT += dt; if(lT > .1){ lT = 0; P(ctx.S.s - 4 + Math.random() * 20, -8 + Math.random() * 18, 1 + Math.random() * 5, _p); dal.spjauk(_p, { n: 1, sp: [0xd9742a, 0xb5653a, 0xe3a02c], v: .6, g: .5, dyd: .14, gyv: 2.2, alf: .9 }); } },
    dispose(){ sv.pus.intensity = 1; g.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
  };
}
const _bal = new THREE.Color(0xffffff);
