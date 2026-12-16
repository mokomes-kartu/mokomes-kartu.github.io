/* Sakinių kelias – 2 kraštas „NEMUNO KILPOS“ (diena).
   Upė teka žiedu aplink miškingą salą; plaustas plaukia pro 8 užtvaras: šliuzo vartus, pilies vartų grotas ir rąstų užtvaras.
   Išoriniame krante – devynios vietos: prieplauka, piliakalnis, šienapjūtė, raudona pilis, vėjo malūnas su rugių lauku,
   bažnytkaimis, ąžuolynas, vandens malūnas, keltas. Lapė bėga pakrantės taku.
   Mastelis: Ūla ~1,05 → plaustas 2,7 → vartai 6,5 pločio → namai ~4,5 → malūnas ~7 → bažnyčia ~11 → pilis ~10 ant 5,5 kalvos. */
import { pagrindas, vanduo, modeliai, PI, V3, THREE, Kaupas, lerp, clamp, smooth } from "./bendra.js";
import { kaupoMedz } from "../lipdymas.js";

export function kurk(ctx){
  const g = new THREE.Group(), dal = ctx.dal, tw = ctx.tw, matS = kaupoMedz();
  const rad = th => 44 + 5 * Math.sin(2 * th + 1.2) + 2.5 * Math.sin(3 * th + .3), cp = []; for(let i = 0; i < 72; i++){ const th = i / 72 * PI * 2; cp.push(V3(Math.cos(th) * rad(th), 0, Math.sin(th) * rad(th))); }
  const B = pagrindas({ taskai: cp, st: L => [0, 1, 2, 3, 4, 5, 6, 7].map(i => L * (.085 + i * .108)), TL: [6, 6, 6, 6, 6, 6, 6, 6], seed: 23, tarpas: () => 4.4 });
  const { L, P, ST, C, R, N, Mx, Wx, Gx, ruoz, stac } = B, S0 = ST[0], [c0, c1, c2, c3, c4, c5, c6, c7, c8] = C;
  const AMP = B.laukas([2, 5, 1.5, 4.5, 2.5, 3, 4, 3, 2]), RUG = B.laukas([0, 0, 0, 0, 1, 0, 0, 0, 0]), W = 4.6, TAK = .9;
  const K = new Kaupas(41), M = modeliai(K, R, null), { MED, MED2, TAMS, BALT, AKM } = M, PLYT = 0xb5533c, AKMS = 0xa7a29a;
  B.pad(S0 - 22, 11.5, 4.4, 1.15, true); B.pad(c1, 20, 9.5, 6.8, true); B.pad(c3, 18, 9, 5.5, true); B.pad(c4, 14.5, 5, 3.2, true); B.pad(c5 - 2.5, 15.5, 6.5, 2.2, true); B.pad(c5 + 6, 12, 4.2, 1.3, true); B.pad(c5 - 8, 11.5, 4, 1.2, true);
  B.pad(c6, 13.5, 4.4, 1.5, true); B.pad(c7, 11.6, 4.8, 1.1, true); B.pad(c8 + 4, 11.5, 4, 1.15, true);

  /* =====================================================  žemė ir vanduo  ===================================================== */
  B.H = (x, z) => { const rr = Math.hypot(x, z); if(rr > 98) return 1.1;
    const q = B.poliar(x, z), s = q.s, d = q.d, ad = Math.abs(d), n1 = N(x * .07 + 11, z * .07 + 3), n2 = N(x * .27, z * .27 + 40); let h;
    if(ad < W + 1.8) h = lerp(-1.4, d > 0 ? TAK : .7, smooth(W - .6, W + 1.8, ad));
    else if(d > 0) h = TAK + smooth(8.2, 10, d) * (.25 + (n2 - .5) * .5) + AMP(s) * smooth(8.6, 22, d) * (1 - smooth(36, 50, d)) * (.45 + .55 * n1);
    else h = .7 + smooth(6.4, 9, -d) * (.2 + (n2 - .5) * .4) + 7.5 * (1 - smooth(6, 27, rr)) * (.7 + .3 * n1);
    return B.padai(x, z, h); };
  { const c1_ = new THREE.Color(0x8fcf6a), c2_ = new THREE.Color(0x79bd5b), TM = new THREE.Color(0x67a850), RG = new THREE.Color(0xe9cf68), TK = new THREE.Color(0xdcc99b), PL = new THREE.Color(0xe6d8a6), DG = new THREE.Color(0x86c4ad), GL = new THREE.Color(0x3f8f9a);
    g.add(B.zeme((c, x, z, h) => { const s = B.pol.s, d = B.pol.d, n = N(x * .2 + 5, z * .2 + 60); c.copy(c1_).lerp(c2_, n).lerp(TM, smooth(3, 8, h) * .7);
      c.lerp(RG, RUG(s) * smooth(9.6, 11.5, d) * (1 - smooth(23, 26, d)) * (.85 + n * .15)); if(d > 6.3 && d < 8.3 && h < 1.4) c.lerp(TK, smooth(6.3, 6.7, d) * (1 - smooth(7.9, 8.3, d)) * .9);
      if(h < .55) c.lerp(PL, smooth(.55, .25, h)); if(h < 0) c.copy(DG).lerp(GL, smooth(0, -1.2, h)); }, 200, 150)); }
  const DNG = { virs: 0x3f9bf0, vid: 0xa9dcfb, hor: 0xe4f5ff, saule: V3(-.38, .78, -.5).normalize(), saulSp: 0xfff6dc, rukas: 0xdcf0f6, rN: 80, rF: 340, pusD: 0xf1f8ff, pusZ: 0xa7c986, pusI: 1.15, svSp: 0xfff8ea, svI: 1.95 };
  const vand = new THREE.Mesh(new THREE.CircleGeometry(104, 48).rotateX(-PI / 2), vanduo({ m1: 0x4fa9c4, m2: 0x62b8cc, rukas: DNG.rukas, rN: DNG.rN, rF: DNG.rF, bang: .16, alfa: .82, srove: .7 })); vand.renderOrder = 2; g.add(vand);
  { const pl = new THREE.Mesh(new THREE.RingGeometry(96, 640, 48, 1).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x86c765 })); pl.position.y = 1.0; g.add(pl); }

  /* =====================================================  užtvaros (statinė dalis)  ===================================================== */
  const lankas = (r, y0, plot, stor, sp) => { for(let a = 0; a < 10; a++){ const th = (a + .5) / 10 * PI; K.b(plot, stor, r * PI / 10 * 1.12, sp, 0, y0 + r * Math.sin(th), r * Math.cos(th), 0, 0, -(th + PI / 2)); } };
  function uztvara(i){ const tp = i % 3; K.at(Mx(ST[i])); K.j = .05;
    K.b(3.6, 4.2, 2.6, AKMS, .3, .5, -5.5); K.b(3.8, .22, 2.8, 0x8f8a82, .3, 2.6, -5.5); K.b(2.4, 2.9, 1.8, AKMS, 0, -.25, 5.1); K.b(2.6, .18, 2.0, 0x8f8a82, 0, 1.2, 5.1);
    for(const [x, y, z] of [[-1.3, .1, -4.3], [1.9, .0, -4.25], [-1.1, 0, 4.25], [1.2, .1, 4.3]]) K.s(.5, AKM, x, y, z, 1.2, .8, 1, 0);
    K.c(.06, .05, 1.7, TAMS, 1.75, 2.7, -4.55, 6); K.b(.2, .34, .16, 0x2b2d33, 1.75, 4.5, -4.55);
    if(tp === 1){ lankas(3.45, .1, 2.3, .75, AKMS); K.b(2.4, .55, 10.2, AKMS, 0, 4.05, 0); K.b(2.5, .9, 3.2, AKMS, 0, 3.2, -4.4); K.b(2.5, .9, 3.2, AKMS, 0, 3.2, 4.2);
      for(const x of [-1.1, 1.1]) for(let q = 0; q < 9; q++) K.b(.22, .5, .6, 0x8f8a82, x, 4.55, -4.6 + q * 1.15); for(const z of [-4.9, 4.9]){ K.c(.95, .9, 2.2, AKMS, 0, 4.3, z, 8); K.k(1.15, 1.4, 0x8a3b2e, 0, 6.5, z, 8); }
      M.statine(-.35, 4.32, -2.9, 1); K.b(.4, .4, .4, 0xc9a56b, .9, 4.52, -3.6, .3); }
    else { M.statine(.2, 2.71, -5.0, 1); K.b(.46, .44, .46, 0xc9a56b, 1.55, 2.93, -6.2, .3);
      if(tp === 0){ K.b(.5, .26, 9.4, MED, 0, 2.95, 0); for(const x of [-.3, .3]) for(let q = 0; q < 9; q++) K.b(.07, .6, .07, MED2, x, 3.35, -4 + q); for(const x of [-.3, .3]) K.b(.07, .07, 8.2, MED2, x, 3.65, 0); for(const z of [-3.5, 3.5]) K.b(.5, 3.3, .5, 0x6f5238, 0, 1.3, z); }
      else { for(const x of [-.6, .6]) K.b(.14, 1.5, .14, MED, x - .9, 3.35, -5.6); K.c(.3, .3, 1.2, 0x7a5a3c, -1.5, 3.7, -5.6, 8, 0, 0, -PI / 2); K.b(.08, .5, .08, TAMS, -.2, 3.7, -5.6, 0, .6); K.c(.2, .18, 1.2, 0x6f5238, 0, 1.6, 4.4, 6); M.strypas(K, -.9, 3.7, -5.3, 0, .2, -3.3, .05, 0x4a4a52); } }
    K.at(); }
  for(let i = 0; i < 8; i++) uztvara(i);

  /* =====================================================  vietos  ===================================================== */
  const kugis = (m, k) => { K.at(m); K.k(1.25 * k, 2 * k, 0xe3c35f, 0, 0, 0, 9); K.c(1.25 * k, 1.2 * k, .25 * k, 0xd4b24e, 0, -.2, 0, 9); K.c(.04, .03, .5, MED, 0, 1.9 * k, 0, 4); };
  const bokstelis = (x, z, h, W1) => { for(const sx of [-1, 1]) for(const sz of [-1, 1]) K.c(.1, .08, h, W1, x + sx * .8, 0, z + sz * .8, 5, -sz * .07, 0, sx * .07); K.b(2, .12, 2, MED2, x, h - .1, z); for(const sx of [-1, 1]) for(const sz of [-1, 1]) K.b(.07, 1.3, .07, W1, x + sx * .9, h + .6, z + sz * .9);
    for(const s of [-1, 1]){ K.b(1.9, .06, .06, W1, x, h + .55, z + s * .9); K.b(.06, .06, 1.9, W1, x + s * .9, h + .55, z); } K.k(1.6, .9, 0x8a5a3a, x, h + 1.25, z, 4, 0, PI / 4); };
  /* 0 – prieplauka */
  M.namas(Gx(S0 - 22, 11.5, 0), 0x9a5a3a, { w: 4, stog: 0x6f7f8a, akc: 0x2f6f5a });
  for(let q = 0; q < 5; q++){ K.at(Wx(S0 - 26.5, 6.7 - q * .8, .82)); K.j = .1; K.b(1.7, .08, .78, MED2, 0, 0, 0); K.j = .05; if(q % 2 === 0) for(const x of [-.72, .72]) K.c(.07, .07, 2.2, 0x6f5238, x, -2, 0, 6); }
  M.valtis(Wx(S0 - 23.8, 4.9, .04, .15), 0x3b6ea5); M.valtis(Wx(S0 - 20.6, 5.1, .04, -.1), 0xd8402f);
  { K.at(Gx(S0 - 17.5, 9.3, .1)); for(let q = 0; q < 6; q++) K.c(.17, .17, 2.3, q % 2 ? 0xa4623f : 0x94583a, -1.15, .17 + Math.floor(q / 3) * .31 + (q > 4 ? .31 : 0), (q % 3) * .36 - .32 + Math.floor(q / 3) * .18, 7, 0, 0, -PI / 2);
    K.at(Gx(S0 - 28.6, 9.2, 0)); for(const x of [-1.25, 1.25]) K.c(.06, .06, 2, BALT, x, 0, 0, 6); K.b(3, .74, .08, BALT, 0, 1.7, 0); K.b(3.1, .08, .12, 0x2f6f5a, 0, 2.1, 0); K.b(3.1, .08, .12, 0x2f6f5a, 0, 1.32, 0); }
  /* 1 – piliakalnis su medine pilaite */
  { K.at(Gx(c1, 20, 0)); K.j = .1; for(let a = 0; a < 40; a++){ const an = a / 40 * PI * 2; if(Math.abs(an - PI / 2) < .3) continue; const x = Math.cos(an) * 4.8, z = Math.sin(an) * 4.8; K.c(.19, .15, 1.7, 0x8a6642, x, -.1, z, 5); K.k(.17, .32, 0x7a5a3c, x, 1.6, z, 5); }
    for(const sx of [-1, 1]){ K.b(.3, 2.4, .3, 0x6f5238, sx * 1.35, 1.1, 4.7); } K.b(3.2, .28, .34, 0x6f5238, 0, 2.3, 4.7); K.j = .05;
    bokstelis(-1.6, -1.2, 4.2, 0x8a6642); K.b(2.1, 1.3, 1.7, 0x9a6b3f, 1.8, .65, -1); K.prism(2.6, 1.05, 2.3, 0xb8a171, 1.8, 1.3, -1); K.b(1.7, 1.1, 1.5, 0x9a6b3f, 1.4, .55, 1.6, .5); K.prism(2.1, .9, 2, 0xb8a171, 1.4, 1.1, 1.6, .5);
    K.c(.04, .03, 2.2, MED, -1.6, 6.3, -1.2, 5); K.b(.7, .42, .03, 0xd8402f, -1.25, 8.2, -1.2);
    for(let q = 0; q < 18; q++){ const d = 10.4 + q * .45; if(d > 15.6) break; K.at(Gx(c1 + .2, d)); K.b(1.5, .1, .5, MED2, 0, .07, 0); } }
  /* 2 – šienapjūtė */
  for(const [ds, d, k] of [[-7, 11.5, 1], [-3.5, 15, 1.15], [1, 11.8, .9], [4.5, 16.5, 1.1], [7.5, 12.5, 1], [-1, 20, 1.2]]) kugis(Gx(c2 + ds, d), k);
  for(const [ds, d, ry] of [[-5, 18.5, .6], [2.5, 14.5, 2.4], [6.5, 19.5, -.8]]) M.gyvunas(Gx(c2 + ds, d, ry), 0xf5f0e6, { demes: 0x2b2b2b, snuk: 0xe9a9a0, k: 1.15 });
  { const e = Gx(c2 - 3.5, 15).elements; M.gandras(e[12], e[13] + 2.25, e[14], .8); K.at(Gx(c2 + 4.2, 10.2, .3)); K.b(1.9, .5, 1, MED2, 0, .75, 0); K.s(1, 0xe3c35f, 0, 1.2, 0, 1, .5, .55); for(const z of [-.55, .55]) K.c(.42, .42, .08, MED, .4, .42, z - .04, 10, PI / 2); M.strypas(K, .95, .7, 0, 2.3, .45, 0, .06, MED); }
  M.tvora(Gx, c2 - 9, c2 + 9, 9.3, MED2);
  /* 3 – raudona pilis */
  { K.at(Gx(c3, 18, 0)); K.j = .035; K.b(5.2, 5.6, 4, PLYT, 0, 2.8, -.6); K.prism(5.6, 2.2, 4.6, 0x7a3328, 0, 5.6, -.6); K.b(9.4, 3.1, .7, PLYT, 0, 1.55, 3); for(let q = 0; q < 10; q++) K.b(.55, .5, .8, PLYT, -4.35 + q * .97, 3.35, 3);
    K.b(1.5, 2.1, .2, 0x3a2a22, 0, 1.05, 3.38); K.b(1.9, .26, .24, BALT, 0, 2.22, 3.38); for(const x of [-3.9, 3.9]){ K.c(1.6, 1.5, 7.6, PLYT, x, 0, 1.6, 10); K.c(1.72, 1.72, .3, BALT, x, 7.3, 1.6, 10); K.k(1.9, 2.8, 0x8a3b2e, x, 7.6, 1.6, 10); K.c(.03, .03, 1, TAMS, x, 10.4, 1.6, 4); K.b(.5, .3, .03, x < 0 ? 0xf2c23c : 0x3b6ea5, x + .28, 11.2, 1.6);
      for(const y of [2.6, 5.2]) K.b(.26, .7, .12, 0x2a2622, x, y, 3.14); }
    for(const x of [-1.5, 0, 1.5]) K.b(.5, .9, .1, 0x2a2622, x, 4, 1.42); K.b(5.3, .25, 4.1, BALT, 0, 5.5, -.6); K.j = .05; }
  /* 4 – vėjo malūnas ir rugių laukas */
  { K.at(Gx(c4, 14.5, 0)); K.j = .03; K.c(1.75, 1.25, 5.2, 0xf1ead9, 0, 0, 0, 8); K.c(1.8, 1.75, .5, AKMS, 0, 0, 0, 8); K.k(1.5, 1.4, 0x7a4a32, 0, 5.2, 0, 8); K.b(.7, 1.3, .12, 0x6f4a32, 0, .65, 1.72); for(const y of [2.4, 3.9]) K.b(.4, .5, .12, 0x86bfe6, 0, y, 1.62 - y * .09); K.c(.1, .1, .9, MED, 0, 4.75, 1.1, 6, PI / 2); K.j = .05;
    for(const [ds, d] of [[-7, 12], [-4.5, 16.5], [4, 12.5], [6.5, 17.5], [-6.5, 21], [2.5, 21.5], [7.5, 22.5], [-2, 20]]){ K.at(Gx(c4 + ds, d)); for(let q = 0; q < 5; q++) K.k(.2, .95, 0xdcb94f, Math.cos(q * 1.26) * .3, 0, Math.sin(q * 1.26) * .3, 5, Math.sin(q * 1.26) * .3, 0, -Math.cos(q * 1.26) * .3); } }
  /* 5 – bažnytkaimis */
  { K.at(Gx(c5 - 2.5, 15.5, 0)); K.j = .03; const SG = 0x6f7f8a; K.b(6.2, 3.5, 3.5, BALT, .6, 2.05, 0); K.prism(6.6, 2.1, 4.1, SG, .6, 3.8, 0); K.b(2.3, 6.6, 2.3, BALT, -3.4, 3.6, 0); K.b(2.6, .2, 2.6, SG, -3.4, 6.9, 0); K.k(1.6, 4.4, SG, -3.4, 7, 0, 4, 0, PI / 4);
    K.b(.08, .9, .08, 0xf2c23c, -3.4, 11.8, 0); K.b(.5, .08, .08, 0xf2c23c, -3.4, 12, 0); K.b(.9, 1.7, .12, 0x6f4a32, -3.4, 1.15, 1.2); for(const x of [-.9, .8, 2.5]) K.b(.6, 1.6, .1, 0x5f9fd0, x, 2.3, 1.78); K.b(.7, .7, .12, 0x5f9fd0, -3.4, 5.2, 1.18); K.b(6.6, .6, 3.8, AKMS, .4, .15, 0); K.j = .05; }
  M.namas(Gx(c5 + 6, 12, .12), 0xe9d9b0, { w: 3.7, stog: 0xb4472f, akc: 0x3f8f6a }); M.namas(Gx(c5 - 8, 11.5, -.1), 0xd9a441, { w: 3.4, stog: 0xb4472f }); M.tvora(Gx, c5 + 3.4, c5 + 8.8, 9.4, BALT);
  { K.at(Gx(c5 + 1.6, 10.2, 0)); K.c(.55, .55, .7, AKMS, 0, 0, 0, 8); K.c(.07, .06, 2.4, MED, .9, 0, 0, 5); M.strypas(K, -.9, 2.9, 0, 1.6, 1.9, 0, .07, MED); M.strypas(K, -.9, 2.9, 0, -.5, 1, 0, .03, TAMS); }
  /* 6 – ąžuolynas su milžinu ąžuolu, aviliais ir koplytstulpiu */
  { K.at(Gx(c6, 13.5, 0)); const Z = 0x4f8f45; K.c(1.15, .8, 3.4, 0x6b4a32, 0, -.2, 0, 8); K.s(1, 0x2a211c, .2, 1.2, .95, .35, .55, .2); for(const [x, y, z, r] of [[0, 5.6, 0, 3.2], [2.4, 4.6, .6, 2.3], [-2.3, 4.8, -.5, 2.4], [.5, 7.4, -.4, 2.3], [-.6, 4.4, 2, 2]]) K.s(r, Z, x, y, z, 1.1, .85, 1.1);
    for(const [x, z, ry] of [[-.8, 1.1, .9], [.9, .9, -.8], [0, -1.2, 0]]) K.c(.3, .16, 1.7, 0x6b4a32, x * .6, 2.6, z * .6, 5, ry ? Math.sign(z) * .7 : -.7, 0, -Math.sign(x) * .6);
    for(const [ds, d] of [[5, 11], [6.2, 12.4], [5.4, 13.6], [7, 10.6]]){ K.at(Gx(c6 + ds, d)); K.c(.3, .28, .75, MED2, 0, 0, 0, 7); K.k(.4, .3, 0xb8a171, 0, .75, 0, 7); K.b(.14, .05, .04, 0x2a211c, 0, .25, .29); }
    K.at(Gx(c6 - 5.5, 10.4, 0)); K.c(.11, .09, 2.5, MED, 0, 0, 0, 6); K.b(.6, .5, .5, MED2, 0, 2.7, 0); K.prism(.9, .4, .8, 0x8a5a3a, 0, 2.95, 0); K.b(.05, .4, .05, 0xf2c23c, 0, 3.55, 0); K.b(.24, .05, .05, 0xf2c23c, 0, 3.62, 0); }
  for(const [ds, d, ry] of [[-3, 17.5, 2.6], [-1.4, 18.6, 2.1]]) M.gyvunas(Gx(c6 + ds, d, ry), 0xb5814f, { k: .78, snuk: 0x3a3028 });
  /* 7 – vandens malūnas ir sodas */
  M.namas(Gx(c7, 11.6, 0), 0xf1ead9, { w: 4.4, stog: 0xb4472f, akc: 0x6f4a32, kamp: AKMS });
  { K.at(Gx(c7, 11.6, 0)); K.b(.3, .3, 1.2, MED, 2.9, 1.7, 1.6); for(let q = 0; q < 9; q++){ K.at(Gx(c7 + 2.9 + q * .1, 13.6 + q * 1.1)); K.b(.9, .3, 1.15, MED2, 0, 3.2 + q * .22 - (Gx(c7 + 2.9 + q * .1, 13.6 + q * 1.1).elements[13] - Gx(c7, 11.6).elements[13]), 0); if(q % 3 === 0) for(const x of [-.4, .4]) K.c(.06, .06, 3.4 + q * .2, MED, x, 0, 0, 5); } }
  /* 8 – keltas */
  { const sk = ST[7] + 17; for(const d of [6.4, -6.4]){ K.at(Wx(sk, d, d > 0 ? TAK : .7)); K.c(.15, .11, 3.6, MED, 0, 0, 0, 6); K.b(.5, .12, .12, MED, 0, 3.3, 0); } { const a = P(sk, 6.4), b = P(sk, -6.4); K.at(); M.strypas(K, a.x, TAK + 3.3, a.z, (a.x + b.x) / 2, 2.75, (a.z + b.z) / 2, .05, 0x8a7a5a); M.strypas(K, (a.x + b.x) / 2, 2.75, (a.z + b.z) / 2, b.x, 4, b.z, .05, 0x8a7a5a); }
    K.at(Wx(sk + 3.2, 3.6, 0, 0)); K.j = .08; for(const z of [-1.15, 1.15]){ K.b(3.9, .5, .7, 0x5a4330, 0, .1, z); K.b(.6, .5, .6, 0x5a4330, 1.95, .1, z, PI / 4); K.b(.6, .5, .6, 0x5a4330, -1.95, .1, z, PI / 4); } K.b(3.3, .1, 3.2, MED2, 0, .42, 0);
    for(const x of [-1.6, 1.6]){ for(const z of [-1.5, 0, 1.5]) K.b(.08, .8, .08, MED, x, .85, z); K.b(.07, .07, 3.1, MED, x, 1.25, 0); } K.j = .05; M.gyvunas(Wx(sk + 3.2, 3.6, .47, 1.35), 0x9a5a3a, { snuk: 0xe9a9a0, k: 1.05, demes: 0xf5f0e6 }); K.at(Wx(sk + 3.2, 3.6, .47, 0)); M.statine(1, 0, .9, .8); K.s(1, 0xe3c35f, -1, .35, -.8, .6, .4, .6);
    M.namas(Gx(c8 + 4, 11.5, .1), 0x8c6a4a, { w: 3.4, d: 2.8, stog: 0xb8a171, akc: BALT }); K.at(Gx(sk + 1.5, 8.7, 0)); K.c(.07, .06, 2.2, MED, 0, 0, 0, 5); K.b(.6, .08, .08, MED, .25, 2.15, 0); K.c(.16, .1, .24, 0xd9a441, .5, 1.8, 0, 7); }
  /* sala: griuvėsių bokštas viduryje */
  { K.at(new THREE.Matrix4().setPosition(0, B.H(0, 0) - .3, 0)); K.j = .06; K.c(2.4, 2.1, 5.4, AKMS, 0, 0, 0, 9); for(let a = 0; a < 9; a++) if(a % 3 !== 1) K.b(.9, .6 + (a % 2) * .7, .7, AKMS, Math.cos(a / 9 * PI * 2) * 1.95, 5.6 + (a % 2) * .3, Math.sin(a / 9 * PI * 2) * 1.95, -a / 9 * PI * 2); K.s(1.3, 0x5f9652, 1.6, 2.2, 1.4, 1, 1.2, .6); K.s(1, 0x6fa35a, -1.9, 1.2, .8, .8, 1.1, .8); K.j = .05; }
  /* tolimos kalvos horizonte */
  for(let q = 0; q < 16; q++){ const a = q / 16 * PI * 2 + R() * .2, r = 135 + R() * 50; K.at(); K.s(1, [0x7fb56a, 0x6fa860, 0x8fbf74][q % 3], Math.cos(a) * r, -3, Math.sin(a) * r, 30 + R() * 14, 10 + R() * 9, 26 + R() * 12, 1); }
  /* barstymas */
  [10, 7, 4, 8, 5, 8, 7, 7, 9].forEach((n, z) => B.barstyk(z, n, z === 4 ? 26 : 10.5, 32, 1, 1.3, p => { const t = R(); if(t < .5) M.lapuotis(p.x, p.y, p.z, 4.5 + R() * 2.5, z === 6 ? [0x4f8f45, 0x5a9a4c] : null); else if(t < .75) M.berzas(p.x, p.y, p.z, 5 + R() * 2); else M.egle(p.x, p.y, p.z, 5.5 + R() * 3); B.UZIMTA.push({ x: p.x, z: p.z, r: 1.4 }); }));
  const priesVartus = s => ST.some(gs => { const q = B.wrap(gs - s); return q < 14 || q > L - 4; });
  for(let z = 0; z < 9; z++) B.barstyk(z, 8, -28, [1, 3, 4, 5].includes(z) ? -18 : -9.5, 1, 1.2, (p, s, d) => { if(d > -18 && priesVartus(s)) return; const t = R(); if(t < .55) M.lapuotis(p.x, p.y, p.z, 4.5 + R() * 3); else if(t < .8) M.berzas(p.x, p.y, p.z, 5 + R() * 2.5); else M.egle(p.x, p.y, p.z, 6 + R() * 3); B.UZIMTA.push({ x: p.x, z: p.z, r: 1.4 }); });
  { const ZS = [0xffffff, 0xffe066, 0xf08fb0, 0xffffff, 0xc9a0f0]; for(let z = 0; z < 9; z++){ B.barstyk(z, 5, 9, 24, 1, .5, p => M.krumas(p.x, p.y, p.z, .5 + R() * .4)); B.barstyk(z, 3, -8, 14, -.2, .4, p => M.akmuo(p.x, p.y, p.z, .3 + R() * .35), 5.2);
      B.barstyk(z, 22, -20, 22, .65, .1, p => { K.at(); K.s(.09, ZS[Math.floor(R() * 5)], p.x, p.y + .12, p.z, 1, 1, 1, 0); K.s(.07, 0x6fae4f, p.x, p.y + .03, p.z, 1.4, .6, 1.4, 0); }, 6.4);
      B.barstyk(z, 5, -5.6, 5.6, -1, .3, (p, s, d) => { if(p.y < .1) M.nendres(p.x, Math.min(p.y, 0) - .1, p.z, 6); }, 4.5);
      B.barstyk(z, 6, -4.4, 4.4, -2, .2, p => { K.at(); K.c(.28, .28, .03, 0x5f9f48, p.x, .01, p.z, 8); if(R() < .6) K.s(.09, R() < .5 ? 0xffffff : 0xf7b6cf, p.x + .05, .1, p.z, 1, .8, 1, 0); }, 3.3); } }
  for(let q = 0; q < 6; q++){ const p = P(ST[q] + 14 + q, (q % 2 ? 1 : -1) * (1.5 + q * .35)); K.at(new THREE.Matrix4().makeRotationY(q * 1.3).setPosition(p.x, 0, p.z)); K.s(1, q % 2 ? 0x8a6a4a : 0xf5f0e6, 0, .1, 0, .26, .16, .17); K.s(.09, q % 2 ? 0x2f6f5a : 0xf5f0e6, .22, .27, 0); K.k(.04, .1, 0xf2a23c, .3, .26, 0, 4, 0, 0, -PI / 2); }
  K.at();
  /* debesys */
  let debesys; { const kd = new Kaupas(17); kd.j = .02; for(let q = 0; q < 10; q++){ const a = q / 10 * PI * 2 + R(), r = 150 + R() * 70, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 40 + R() * 30, k = 9 + R() * 9; for(let j = 0; j < 5; j++) kd.s(k * (.55 + R() * .5), 0xffffff, x + (j - 2) * k * .62, y + (R() - .3) * k * .25, z + (R() - .5) * k * .5, 1, .5, .8, 2); }
    debesys = kd.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xc4c8cc, fog: false }), false); g.add(debesys); }
  g.add(K.mesh(matS));
  { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = "#fdf8ec"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#1f5a48"; x.font = "900 60px system-ui,-apple-system,'Segoe UI',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("NEMUNO KILPOS", 256, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, .68), new THREE.MeshLambertMaterial({ map: t })); m.applyMatrix4(Gx(S0 - 28.6, 9.2, 0).multiply(new THREE.Matrix4().makeTranslation(0, 1.7, .05))); g.add(m); }

  /* =====================================================  judantys daiktai  ===================================================== */
  const sparnai = (() => { const Bk = new Kaupas(9); Bk.j = .04; for(let q = 0; q < 4; q++){ const a = q * PI / 2; Bk.b(.14, 3.6, .08, MED, Math.sin(a) * -1.9, Math.cos(a) * 1.9, 0, 0, a); Bk.b(.75, 2.9, .03, 0xf6ecd4, Math.sin(a) * -2.1 + Math.cos(a) * .4, Math.cos(a) * 2.1 + Math.sin(a) * .4, 0, 0, a); }
    const m = Bk.mesh(matS); m.applyMatrix4(Gx(c4, 14.5, 0).multiply(new THREE.Matrix4().makeTranslation(0, 4.75, 2.02))); g.add(m); return m; })();
  const ratas = (() => { const Bk = new Kaupas(10); Bk.j = .06; for(let q = 0; q < 12; q++){ const a = q / 12 * PI * 2; Bk.b(.5, .08, .7, 0x7a5a3c, Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0, 0, a + PI / 2); if(q % 2 === 0) Bk.b(3.5, .09, .09, MED, 0, 0, 0, 0, a); }
    for(const z of [-.32, .32]) for(let q = 0; q < 16; q++){ const a = (q + .5) / 16 * PI * 2; Bk.b(.72, .1, .06, MED, Math.cos(a) * 1.72, Math.sin(a) * 1.72, z, 0, a + PI / 2); }
    const m = Bk.mesh(matS); m.applyMatrix4(Gx(c7, 11.6, 0).multiply(new THREE.Matrix4().makeTranslation(2.9, 1.7, 2.1))); g.add(m); return m; })();
  const ratoV = V3().setFromMatrixPosition(ratas.matrix); ratas.matrix.decompose(ratas.position, ratas.quaternion, ratas.scale); const ratoQ = ratas.quaternion.clone(), sparnQ = sparnai.quaternion.clone(), _q = new THREE.Quaternion(), ZA = V3(0, 0, 1);
  const pauk = []; { const zm = new THREE.MeshLambertMaterial({ color: 0x2b3040, side: THREE.DoubleSide }), spg = new THREE.BoxGeometry(.42, .02, .14).translate(.21, 0, 0), kng = new THREE.BoxGeometry(.08, .07, .3);
    for(let i = 0; i < 7; i++){ const z = new THREE.Group(), a = new THREE.Mesh(spg, zm), b = new THREE.Mesh(spg, zm); b.scale.x = -1; z.add(new THREE.Mesh(kng, zm), a, b); g.add(z); pauk.push({ z, a, b, c: P(ST[(i * 3) % 8] + 6, -2 + (i % 3) * 5), r: 5 + i * 1.8, h: 4 + (i % 4) * 1.6, f: i * 1.7, v: (.5 + (i % 3) * .14) * (i % 2 ? 1 : -1) }); } }
  /* užtvarų judančios dalys */
  const lempG = new THREE.SphereGeometry(.08, 10, 8), RD = 0xff3b30, ZL = 0x2fd36a;
  const TS = ST.map((gs, i) => { const tp = i % 3, G = new THREE.Group(); G.applyMatrix4(Mx(gs)); g.add(G); const dl = [];
    if(tp === 0){ for(const sg of [1, -1]){ const Bk = new Kaupas(50 + i); Bk.j = .08; for(let q = 0; q < 6; q++) Bk.b(.2, 2.8, .52, 0x9a6b3f, 0, 1.2, -sg * (.3 + q * .55)); for(const y of [2.1, .35]) Bk.b(.26, .16, 3.3, 0x5f4630, 0, y, -sg * 1.68); Bk.b(.24, .14, 3.6, 0x5f4630, 0, 1.2, -sg * 1.68, 0, 0, sg * .55);
        const m = Bk.mesh(matS); m.position.set(0, 0, sg * 3.35); G.add(m); dl.push({ m, ry: 1, a0: sg * .2, a1: -sg * 1.42 }); } }
    else if(tp === 1){ const Bk = new Kaupas(60 + i); Bk.j = .04; for(let q = 0; q < 9; q++){ Bk.b(.14, 3.6, .14, 0x3a3f4a, 0, 1.5, -3 + q * .75); Bk.k(.1, .3, 0x3a3f4a, 0, -.3, -3 + q * .75, 4, PI); } for(let q = 0; q < 4; q++) Bk.b(.16, .14, 6.3, 0x4a4f5a, 0, .1 + q * .95, 0);
      const m = Bk.mesh(matS); G.add(m); dl.push({ m, ry: 0, a0: 0, a1: 3.45 }); }
    else { const Bk = new Kaupas(70 + i); Bk.j = .08; for(let q = 0; q < 4; q++){ Bk.c(.25, .23, 1.5, q % 2 ? 0xa4623f : 0x94583a, 0, .06, -.1 - q * 1.62, 7, -PI / 2); Bk.c(.06, .06, .2, 0x4a4a52, 0, .06, -1.56 - q * 1.62, 5, -PI / 2); }
      const m = Bk.mesh(matS); m.position.set(0, 0, 3.3); G.add(m); dl.push({ m, ry: 1, a0: 0, a1: -1.4 }); }
    const lempa = new THREE.Mesh(lempG, new THREE.MeshBasicMaterial({ color: RD })); lempa.position.set(1.75, 4.5, -4.46); G.add(lempa);
    return { b: "tuscia", dl, lempa, u: 0, gs }; });
  const taikyk = (o, u) => { o.u = u; for(const e of o.dl){ const v = lerp(e.a0, e.a1, u); if(e.ry) e.m.rotation.y = v; else e.m.position.y = v; } };
  const _p = V3(), purslai = (i, n) => { for(const d of [-3, 0, 3]){ P(ST[i], d, .1, _p); dal.spjauk(_p, { n: n || 8, sp: [0xffffff, 0xd8f3f0, 0x9fd6e2], v: 1.6, auk: 2.6, g: 8, dyd: .18, gyv: .8, skl: 1.2 }); } };
  const kliutis = {
    atstatyk(){ for(const o of TS){ o.b = "tuscia"; taikyk(o, 0); o.lempa.material.color.setHex(RD); } },
    arteja(i, k, t){ const o = TS[i]; if(!o || o.b !== "tuscia") return; o.lempa.material.color.setHex(k > .72 && Math.sin(t * 13) > 0 ? 0x7a1612 : RD); taikyk(o, Math.max(0, Math.sin(t * 29)) * .012 * smooth(.7, 1, k)); },
    sekme(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "ok"; purslai(i, 6); return tw(.85, u => { taikyk(o, u); if(u > .25) o.lempa.material.color.setHex(ZL); }).then(() => { P(ST[i], 0, 1.6, _p); dal.spjauk(_p, { n: 14, sp: [0xfff3a0, 0xffd23f, 0xffffff], v: 2.6, auk: 1.4, g: 4, dyd: .16, gyv: .8, skl: 3 }); }); },
    klaida(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "klaida"; let pl = false;
      return tw(1.0, u => { taikyk(o, u < .3 ? u / .3 * .22 : .22 * (1 - smooth(.3, .5, u)) + Math.sin(u * 46) * .02 * (1 - u) + .03); if(!pl && u > .42){ pl = true; purslai(i, 12); ctx.krest(.7); P(ST[i], 0, 1.4, _p); dal.spjauk(_p, { n: 10, sp: [0x9a6b3f, 0x6f5238, 0xcaa46a], v: 2, auk: 1.5, g: 8, dyd: .16, gyv: .7, skl: 2 }); } }, false); },
    lopyk(i, staigiai){ const o = TS[i]; if(!o || o.b === "ok" || o.b === "lopyta") return Promise.resolve(); o.b = "lopyta"; o.lempa.material.color.setHex(0xffb020); if(staigiai){ taikyk(o, 1); return Promise.resolve(); } const u0 = o.u; purslai(i, 5); return tw(.55, u => taikyk(o, lerp(u0, 1, u))); },
    visos(){ TS.forEach((o, i) => { if(o.b === "tuscia" || o.b === "klaida") kliutis.lopyk(i, true); }); },
    busena: i => TS[i] && TS[i].b
  };

  /* =====================================================  plaustas  ===================================================== */
  const tr = new THREE.Group(); g.add(tr);
  { const Bk = new Kaupas(5); Bk.j = .07; for(let q = 0; q < 6; q++) Bk.c(.155, .145, 2.7, q % 2 ? 0xb07a4a : 0x9c6a3f, -1.35, .12, -.725 + q * .29, 8, 0, 0, -PI / 2);
    for(const x of [-.95, .95]) Bk.b(.14, .1, 1.8, 0x6f5238, x, .3, 0); Bk.b(1.5, .05, 1.5, MED2, -.5, .33, 0);
    for(const x of [-1.15, .15]) for(const z of [-.64, .64]) Bk.c(.03, .03, 1.15, 0x6b4a32, x, .33, z, 5); for(let q = 0; q < 6; q++) Bk.prism(.25, .4, 1.5, q % 2 ? 0xfdf8ec : 0xd8442f, -1.125 + q * .25, 1.46, 0);
    M.statine(-.8, .35, -.3, .75, Bk); Bk.b(.42, .36, .42, 0xc9a56b, -.35, .53, .3, .3); Bk.s(.2, 0xcdb98c, -.95, .52, .35, 1, .8, 1); Bk.c(.03, .025, 2, 0x6b4a32, 1.2, .3, -.62, 5); Bk.b(.14, .18, .14, 0xffe9a0, 1.2, 2.36, -.62); Bk.k(.12, .1, TAMS, 1.2, 2.45, -.62, 4, 0, PI / 4); tr.add(Bk.mesh(matS)); }
  const vel = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, .12, 0, 0, -.12, 0, -.42, 0, 0], 3)), new THREE.MeshBasicMaterial({ color: 0x2fb36b, side: THREE.DoubleSide })); vel.position.set(1.2, 2.05, -.62); tr.add(vel);
  const kartis = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 3.4, 6), new THREE.MeshLambertMaterial({ color: 0x8a6642 })); kartis.castShadow = true; tr.add(kartis);
  const KD = V3(.42, -.9, .07).normalize(); kartis.quaternion.setFromUnitVectors(V3(0, 1, 0), KD.clone().negate());
  const ulaT = new THREE.Group(); ulaT.position.set(.72, .33, .5); tr.add(ulaT);
  let faze = 0, tt = 0; const _m = new THREE.Matrix4();
  const transportas = { g: tr, ulaT, ilgis: 2.7,
    vieta(s){ _m.copy(Mx(s)); tr.position.setFromMatrixPosition(_m); tr.quaternion.setFromRotationMatrix(_m); tr.position.y += Math.sin(tt * 1.6) * .03; tr.rotateZ(Math.sin(tt * 1.3) * .02); tr.rotateX(Math.sin(tt * 1.1) * .025); },
    kadras(dt, v, t, Ku){ tt = t; const j = Math.min(1, Math.abs(v) / 2.5); faze += dt * (1 + Math.abs(v) * 1.1); const sv = Math.sin(faze) * (.25 + .75 * j), hy = .5 + sv * .1, of = .45 - sv * .22;
      kartis.position.set(.72 + .22 * Ku + KD.x * of, .33 + hy * Ku + KD.y * of, .5 + KD.z * of); vel.rotation.y = Math.sin(t * 8) * .3; return { hx: .22, hy, hy0: .5 }; } };

  /* =====================================================  sąsaja  ===================================================== */
  let zuvT = 0;
  return { g, L, P, T: B.T, st: ST, zonos: C, pradzia: S0 - 27, zeme: B.H, kliutis, transportas, dangus: DNG,
    stok: { pries: 4.3, eiga: 1.6, po: () => 6.2, klaidaS: -2.0 }, kibirkstys: false,
    slepykla: i => i % 3 === 1 ? { s: ST[i] + .35, d: 2.9, h: 4.32, statS: ST[i] - 1.1, statD: 0, statH: 4.8 } : { s: ST[i] + 1.0, d: 5.35, h: 2.71, statS: ST[i], statD: i % 3 ? -.4 : 0, statH: i % 3 ? .33 : 3.08 },
    lape: { d: 7.3, h: TAK + .06, salia: 7.3, pagD: 7.3, pagH: TAK - .1, t0: 2.5, t1: 8 }, pedsakas: { sp: [0xffffff, 0xd8f3f0], d: .8, h: .08, dyd: .22 },
    kelKam: [1, 3, 0, 3, 3, 3, 0, { a: [3, -11, 3.4], b: [.5, 6, 2.4] }, 2],
    kam: {
      tilt: ({ g, k, asp }) => ({ a: [g - lerp(9, 8, k), lerp(-7.6, -6.8, k), lerp(4.6, 4.1, k)], b: [g - lerp(1.2, .8, k), 1.6, clamp(1.5 + (1 / asp - .75) * 2.2, 1.5, 3.1)], dol: 1 }),
      sek: ({ s, g }) => ({ a: [g + 2.6, -7.2, 6.2], b: [s + .3, 0, 1.0] }),
      kl: ({ g }) => ({ a: [g - 3.6, -7.2, 2.8], b: [g - .7, .2, 2.3], dol: 1 }),
      kel3: ({ s }) => ({ a: [s + 1.5, -13, 6.5], b: [s + 1.5, 6, 4.6] }),
      gaud: ({ s }) => ({ a: [s - 7, -3.8, 4.4], b: [s + 6, 4.2, 1] }),
      pag: ({ s, S }) => ({ a: [S.lapeS + 5.5, -1.5, 3.4], b: [(S.lapeS + s) / 2 + .5, 4.6, 1.2], dol: 1 }) },
    kadras(dt, t){ vand.material.uniforms.t.value = t; debesys.rotation.y = t * .005; sparnai.quaternion.copy(sparnQ).multiply(_q.setFromAxisAngle(ZA, t * .7)); ratas.quaternion.copy(ratoQ).multiply(_q.setFromAxisAngle(ZA, -t * .9));
      for(const z of pauk){ const a = z.f + t * z.v, k = z.v > 0 ? 1 : -1; z.z.position.set(z.c.x + Math.cos(a) * z.r, z.h + Math.sin(t * .9 + z.f) * .7, z.c.z + Math.sin(a) * z.r); z.z.rotation.set(0, Math.atan2(-Math.sin(a) * k, Math.cos(a) * k), -.3 * k); const s = Math.sin(t * 11 + z.f) * .6; z.a.rotation.z = s; z.b.rotation.z = -s; }
      zuvT += dt; if(zuvT > .22){ zuvT = 0; _p.copy(ratoV); _p.y -= 1.6; dal.spjauk(_p, { n: 2, sp: [0xffffff, 0xcfeef2], v: .8, auk: 1.2, g: 7, dyd: .15, gyv: .6, skl: .5 }); if(Math.random() < .06){ P(ctx.S.s + 8 + Math.random() * 14, (Math.random() - .5) * 6, .05, _p); dal.spjauk(_p, { n: 7, sp: [0xffffff, 0xd8f3f0], v: 1, auk: 2.2, g: 8, dyd: .13, gyv: .6, skl: .2 }); } } },
    dispose(){ g.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
  };
}
