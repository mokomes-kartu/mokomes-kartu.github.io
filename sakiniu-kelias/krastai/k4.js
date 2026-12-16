/* Sakinių kelias – 4 kraštas „AUKŠTAPELKĖ“ (vakaras – naktis, mėnesiena).
   Siaurukas ant lieptų žiedu juosia pelkės ežerą. 8 iešmai: neteisingai nustatytas iešmas nuveda į aklą atšaką su nulūžusiu galu.
   Vietos: durpininkų namelis, spanguolynas, apžvalgos bokštas, ežerėliai su gervėmis, sausuolių raistas su pelėda ir švytinčiais
   grybais, durpių kūgiai, briedis rūke, mėnesienos kūdra su lieptu, koplytstulpis kryžkelėje. Šviečia vagonėlio žibintas,
   žibintai palei lieptą, jonvabaliai, žvaigždės.
   Mastelis: Ūla ~1,05 → vagonėlis 2,1 → lieptas 2,3 pločio → namelis ~4,5 → bokštas ~8 → eglės 7–11. */
import { pagrindas, vanduo, modeliai, PI, V3, THREE, Kaupas, lerp, clamp, smooth } from "./bendra.js";
import { kaupoMedz } from "../lipdymas.js";

export function kurk(ctx){
  const g = new THREE.Group(), dal = ctx.dal, tw = ctx.tw, matS = kaupoMedz(), matE = new THREE.MeshBasicMaterial({ vertexColors: true });
  const rad = th => 44 + 4 * Math.sin(2 * th + .2) + 2.4 * Math.sin(3 * th + 2.6), cp = []; for(let i = 0; i < 72; i++){ const th = i / 72 * PI * 2; cp.push(V3(Math.cos(th) * rad(th), 1 + .12 * Math.sin(3 * th), Math.sin(th) * rad(th))); }
  const B = pagrindas({ taskai: cp, st: L => [0, 1, 2, 3, 4, 5, 6, 7].map(i => L * (.085 + i * .108)), TL: [8, 8, 8, 8, 8, 8, 8, 8], seed: 53, tarpas: () => 6 });
  const { L, P, ST, C, R, N, Mx, Wx, Gx, ruoz, stac } = B, S0 = ST[0], [c0, c1, c2, c3, c4, c5, c6, c7, c8] = C;
  const SPG = B.laukas([0, 1, 0, 0, 0, 0, 0, 0, 0]), BAL = B.laukas([.2, .1, .3, 1, .5, 0, .3, .9, .2]);
  const K = new Kaupas(47), KE = new Kaupas(48); KE.j = 0; const M = modeliai(K, R, KE), { MED, MED2, TAMS, BALT, AKM, SVIES } = M, DURP = 0x4a3a2e;
  B.pad(S0 - 22, 8.6, 4.4, .75, true); B.pad(c2, 8, 3.2, .7, true); B.pad(c5, 8.5, 6, .7, true); B.pad(c8, 7.5, 3.4, .7, true);

  /* =====================================================  žemė, vanduo, dangus  ===================================================== */
  B.H = (x, z) => { const rr = Math.hypot(x, z); if(rr > 98) return 2.6;
    const q = B.poliar(x, z), d = q.d, s = q.s, n1 = N(x * .11 + 7, z * .11 + 1), n2 = N(x * .42, z * .42 + 30), n0 = N(x * .045 + 50, z * .045 + 9);
    let h = .3 + (n2 - .5) * .55 + (n1 - .5) * .45; h = lerp(h, -.55, smooth(.4 + BAL(s) * .12, .3 + BAL(s) * .1, n1 + (n0 - .5) * .3));
    if(d > 0) h += smooth(15, 34, d) * 2.6 * (.6 + .4 * n0); else h = lerp(h, -1.1, smooth(11, 19, -d) * (.75 + .25 * smooth(.5, .7, n0)));
    h = Math.min(h, lerp(.5, 9, smooth(.9, 2.4, Math.abs(d)))); return B.padai(x, z, h); };
  { const S1 = new THREE.Color(0x6f8f4f), S2 = new THREE.Color(0x8aa257), VR = new THREE.Color(0x8f68a8), KM = new THREE.Color(0xa8553c), SP = new THREE.Color(0xb8323a), DP = new THREE.Color(0x3d3028), DG = new THREE.Color(0x1d3138), MS = new THREE.Color(0x3f6a48);
    g.add(B.zeme((c, x, z, h) => { const s = B.pol.s, d = B.pol.d, n = N(x * .22 + 5, z * .22 + 60), m = N(x * .33 + 90, z * .33 + 4); c.copy(S1).lerp(S2, n); c.lerp(KM, smooth(.55, .75, m) * .7); c.lerp(VR, smooth(.6, .8, N(x * .3 + 20, z * .3 + 70)) * .75);
      c.lerp(SP, SPG(s) * smooth(.35, .6, n) * smooth(2.6, 4, Math.abs(d)) * .9); c.lerp(MS, smooth(17, 30, d) * .85); if(h < .14) c.lerp(DP, smooth(.14, -.05, h)); if(h < -.1) c.copy(DP).lerp(DG, smooth(-.1, -.5, h)); }, 200, 150)); }
  const DNG = { virs: 0x0a1230, vid: 0x1a2c58, hor: 0x4a5488, saule: V3(-.42, .5, -.76).normalize(), saulSp: 0xdfe6ff, rukas: 0x1b2946, rN: 16, rF: 125, pusD: 0x93a8dc, pusZ: 0x2c3838, pusI: .95, svSp: 0xc4d2ff, svI: 1.15 };
  const vand = new THREE.Mesh(new THREE.CircleGeometry(104, 48).rotateX(-PI / 2), vanduo({ m1: 0x142c46, m2: 0x1d3c5c, rukas: DNG.rukas, rN: DNG.rN, rF: DNG.rF, bang: .06, alfa: .93 })); vand.renderOrder = 2; g.add(vand);
  { const pl = new THREE.Mesh(new THREE.RingGeometry(96, 640, 48, 1).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x3f6a48 })); pl.position.y = 2.5; g.add(pl);
    for(const [y, op] of [[.62, .07], [.46, .06]]){ const m = new THREE.Mesh(new THREE.RingGeometry(8, 90, 64, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x5f78b0, transparent: true, opacity: op, depthWrite: false })); m.position.y = y; m.renderOrder = 3; g.add(m); }
    const zp = [], rz = B.R; for(let q = 0; q < 420; q++){ const a = rz() * PI * 2, e = .08 + rz() * 1.4, r = 560; zp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
    const zg = new THREE.BufferGeometry(); zg.setAttribute("position", new THREE.Float32BufferAttribute(zp, 3)); const zv = new THREE.Points(zg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .9 })); zv.frustumCulled = false; g.add(zv); }

  /* =====================================================  lieptas su bėgiais  ===================================================== */
  K.j = .09; for(let s = 0; s < L; s += 1.25) K.sweep(ruoz(s, Math.min(L, s + 1.2), .62), [[-1.15, -.3], [-1.15, -.2], [1.15, -.2], [1.15, -.3]], 0x9c7a55, false);
  K.j = .02; for(const d of [-.42, .42]) K.sweep(ruoz(0, L, .6), stac(d, -.2, .07, .2), 0x70747e, true);
  K.j = .07; for(let s = 1.2; s < L; s += 2.5){ K.at(Mx(s)); const y = P(s).y; for(const z of [-1, 1]) K.c(.09, .08, y + 1.2, 0x5f4a38, 0, -(y + 1.4), z, 5); K.b(.14, .12, 2.3, 0x5f4a38, 0, -.36, 0); }
  for(let s = 3.7, q = 0; s < L; s += 7.5, q++){ if(ST.some(gs => B.dS(s, gs) < 5.5)) continue; K.at(Mx(s)); M.zibintas(0, -.2, -1.25, 1.9, 0x4a4038); } K.at();
  /* iešmų atšakos (statinė dalis): atšaka į išorę, nulūžęs galas, Lapės aikštelė */
  const atsaka = (gs, q) => 2.4 * smooth(gs - .6, gs + 3.4, q);
  function iesmas(i){ const gs = ST[i], rs = ruoz(gs - .6, gs + 3.9, .3).map((r, j, a) => { const s = gs - .6 + 4.5 * j / (a.length - 1); r.p.addScaledVector(r.o, atsaka(gs, s)); return r; }); K.j = .09;
    for(let j = 0; j < rs.length - 1; j += 3) K.sweep(rs.slice(j, j + 4), [[-1.0, -.3], [-1.0, -.2], [1.0, -.2], [1.0, -.3]], 0x8a6a4a, false); K.j = .02; for(const d of [-.42, .42]) K.sweep(rs, stac(d, -.2, .07, .2), 0x70747e, true);
    K.j = .08; for(const ds of [.8, 2.4, 3.6]){ K.at(Mx(gs + ds, atsaka(gs, gs + ds))); const y = P(gs + ds).y; for(const z of [-.9, .9]) K.c(.09, .08, y + 1.2, 0x5f4a38, 0, -(y + 1.4), z, 5); }
    K.at(Mx(gs + 3.9, 2.4)); for(const z of [-.8, -.3, .3, .8]){ const ll = .3 + R() * .5; K.b(ll, .08, .34, 0x8a6a4a, ll / 2, -.27 - ll * .15, z, 0, -.2 - R() * .4); } for(const z of [-.42, .42]) K.b(.5, .1, .07, 0x70747e, .2, -.2, z, 0, -.5);
    K.b(.12, 1.0, .12, 0xd8402f, -.2, .25, -1.05); K.b(.13, .26, .13, BALT, -.2, .35, -1.05); KE.at(Mx(gs + 3.9, 2.4)); KE.b(.16, .16, .16, 0xff5a3a, -.2, .86, -1.05);
    /* Lapės aikštelė už atšakos: durpių krūva ir statinė */
    K.at(Mx(gs + 2.6, 4.2)); K.j = .1; for(let q = 0; q < 4; q++) K.b(.44, .1, 1.7, 0x8a6a4a, (q - 1.5) * .46, -.25, 0); for(const [x, z] of [[-.8, -.7], [.8, -.7], [-.8, .7], [.8, .7]]) K.c(.08, .07, 1.6, 0x5f4a38, x, -1.8, z, 5); M.statine(-.45, -.2, .35, 1);
    for(let q = 0; q < 5; q++) K.b(.5, .2, .3, q % 2 ? DURP : 0x5a4636, .55, -.1 + Math.floor(q / 2) * .2, -.35 + (q % 2) * .32 - Math.floor(q / 2) * .1, .2 * q);
    /* iešmo stulpelis (rodyklė ir lempa – judančios) */
    K.at(Mx(gs - 1.0)); K.c(.06, .05, 2.1, 0xf5f0e6, 0, -.2, -1.5, 6); K.b(.2, .3, .16, 0x2b2d33, 0, 1.75, -1.5); K.b(.3, .12, .3, TAMS, 0, -.14, 1.5); K.at(); KE.at(); K.j = .05; }
  for(let i = 0; i < 8; i++) iesmas(i);

  /* =====================================================  vietos  ===================================================== */
  const DUM = [];
  const sausuolis = (m, h) => { const sp = 0x6f6a66; K.at(m); K.c(.17, .07, h, sp, 0, -.2, 0, 5); K.c(.06, .02, h * .4, sp, 0, h * .5, 0, 4, 0, 0, .9); K.c(.05, .02, h * .33, sp, 0, h * .66, 0, 4, 0, 0, -1.1); K.c(.04, .015, h * .25, sp, 0, h * .38, 0, 4, .9); };
  const grybai = (x, y, z, n) => { for(let q = 0; q < n; q++){ const a = q * 2.4, r = .15 + q * .12, hh = .16 + (q % 3) * .08; K.at(); K.c(.03, .025, hh, 0xe9e2d0, x + Math.cos(a) * r, y, z + Math.sin(a) * r, 5); KE.at(); KE.k(.1, .08, q % 2 ? 0x6affd0 : 0x9dffb0, x + Math.cos(a) * r, y + hh, z + Math.sin(a) * r, 6); } };
  const gerve = (x, y, z, ry) => { K.at(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); for(const zz of [-.06, .06]) K.c(.016, .016, .75, 0x3a3a3a, 0, 0, zz, 4); K.s(1, 0xaab2bc, 0, .95, 0, .36, .2, .18); K.s(1, 0x3a3f48, -.3, .9, 0, .2, .14, .14); K.c(.05, .04, .5, 0xaab2bc, .24, 1.0, 0, 6, 0, 0, -.25); K.s(.07, 0xe9eef2, .37, 1.52, 0); K.s(.04, 0xd8402f, .36, 1.58, 0); K.c(.02, .004, .2, 0x8a8f6a, .42, 1.5, 0, 5, 0, 0, -PI / 2 - .2); K.at(); };
  /* 0 – durpininkų namelis */
  M.namas(Gx(S0 - 22, 8.6, 0), 0x6a4a36, { w: 4, stog: 0x4a5a52, akc: 0xc9552e, svies: 1 }); DUM.push(Gx(S0 - 22, 8.6, 0).multiply(new THREE.Matrix4().makeTranslation(.8, 3.9, -.25)));
  { K.at(); K.j = .09; K.sweep(ruoz(S0 - 30.5, S0 - 19, .8), stac(2.35, -.3, 2.2, .1), 0x9c7a55, true); K.j = .05; for(const s of [S0 - 30, S0 - 19.6]){ K.at(Mx(s)); M.zibintas(0, -.2, -3.3, 2.2, 0x4a4038); }
    K.at(Mx(S0 - 26.2)); for(const x of [-1.25, 1.25]) K.c(.06, .06, 1.9, 0xe9e2d0, x, -.2, -3.3, 6); K.b(3, .72, .08, 0xe9e2d0, 0, 1.45, -3.3);
    K.at(Gx(S0 - 17.6, 6.6, .2)); for(let q = 0; q < 6; q++) K.c(.16, .16, 1.6, q % 2 ? 0x94583a : 0x7d4a30, -.8, .16 + Math.floor(q / 3) * .3, (q % 3) * .34 - .3 + Math.floor(q / 3) * .17, 7, 0, 0, -PI / 2); }
  /* 1 – spanguolynas */
  for(const [ds, d] of [[-6, 4.2], [-2, 5.4], [3, 4.4], [6.5, 6]]){ K.at(Gx(c1 + ds, d, ds)); K.c(.34, .26, .34, 0xcaa46a, 0, 0, 0, 8); K.s(.3, 0xc0283a, 0, .34, 0, 1, .45, 1); K.b(.5, .04, .04, MED, 0, .5, 0); }
  { K.at(Gx(c1 + 1, 7.6, .1)); for(const x of [-1.2, 1.2]) K.c(.05, .05, 1.5, MED, x, -.1, 0, 5); for(const y of [.6, 1.1]) K.b(2.5, .05, .7, MED2, 0, y, 0); for(let q = 0; q < 6; q++) K.s(.13, 0xc0283a, -1 + q * .4, 1.2, (q % 2 - .5) * .3, 1, .5, 1, 0); }
  /* 2 – apžvalgos bokštas su žibintu */
  { K.at(Gx(c2, 8, 0)); const W1 = 0x7a6248; for(const sx of [-1, 1]) for(const sz of [-1, 1]){ K.c(.13, .1, 6.6, W1, sx * 1.25, 0, sz * 1.25, 5, -sz * .07, 0, sx * .07); K.b(.08, 1.4, .08, W1, sx * .9, 7.1, sz * .9); }
    K.b(2.2, .14, 2.2, MED2, 0, 6.4, 0); for(const s of [-1, 1]){ K.b(2, .07, .07, W1, 0, 7.1, s * .9); K.b(.07, .07, 2, W1, s * .9, 7.1, 0); M.strypas(K, s * 1.2, .4, -1.15, s * .85, 6.2, .95, .08, W1); } K.k(1.8, 1, 0x4a5a52, 0, 7.8, 0, 4, 0, PI / 4);
    for(let q = 1; q < 14; q++) K.b(.5, .05, .05, W1, 0, q * .46, 1.42 - q * .03); for(const x of [-.25, .25]) M.strypas(K, x, 0, 1.45, x, 6.4, 1.02, .06, W1); KE.at(Gx(c2, 8, 0)); KE.b(.26, .3, .26, SVIES, 0, 7.45, 0); KE.at(); }
  /* 3 – ežerėliai su miegančiomis gervėmis */
  for(const [ds, d, ry] of [[-3, 6.2, .5], [-1.6, 7.4, 2.2], [2.2, 5.6, 1.2], [4, -5, 3]]){ const p = P(c3 + ds, d); gerve(p.x, Math.max(-.25, B.H(p.x, p.z)), p.z, ry); }
  M.valtis(Wx(c3 + 6, 5.2, -.04, .7), 0x5a7a8a);
  /* 4 – sausuolių raistas: pelėda ir švytintys grybai */
  for(const [ds, d, kp, h] of [[-7, 4.6, .2, 3.4], [-4, 7.5, -.2, 4.4], [-1, 4.2, .1, 2.8], [3, 6.4, -.25, 4], [6, 4.4, .2, 3.2], [1.5, 9.5, .15, 4.6], [-6, 10.5, -.1, 3.6]]) sausuolis(Gx(c4 + ds, d).multiply(new THREE.Matrix4().makeRotationZ(kp)), h);
  { const m = Gx(c4 + 3, 6.4).multiply(new THREE.Matrix4().makeRotationZ(-.25)); K.at(m); K.s(1, 0x8a7a66, 0, 2.95, .1, .2, .28, .2); K.s(1, 0xe9e2d0, 0, 2.95, .2, .13, .2, .1); for(const x of [-.07, .07]) K.k(.05, .12, 0x8a7a66, x, 3.2, .1, 4); KE.at(m); for(const x of [-.07, .07]) KE.s(.045, 0xffd84a, x, 3.03, .27, 1, 1, .5);
    for(const [ds, d, n] of [[-5.5, 5.2, 5], [-2.6, 3.6, 4], [1, 5.6, 6], [4.6, 3.4, 4], [-3, 9, 5], [5.4, 8, 5], [0, -4.2, 4]]){ const p = P(c4 + ds, d); grybai(p.x, B.H(p.x, p.z), p.z, n); } }
  /* 5 – durpių kūgiai, karutis, nuvirtęs vagonėlis */
  { for(const [dx, dz, k] of [[-4, 1, 1], [-1.2, -1.6, 1.25], [1.8, 1.4, .9], [4.4, -.8, 1.1]]){ K.at(Gx(c5 + dx, 8.5 + dz, dx)); K.j = .12; for(let l = 0; l < 4; l++) for(let q = 0; q < (4 - l) * 2; q++){ const a = q / ((4 - l) * 2) * PI * 2 + l * .4, r = (.8 - l * .2) * k; K.b(.5 * k, .26 * k, .26 * k, q % 2 ? DURP : 0x5a4636, Math.cos(a) * r, .13 * k + l * .27 * k, Math.sin(a) * r, -a + PI / 2); } }
    K.j = .05; K.at(Gx(c5 + 6.6, 5, .5)); K.b(1, .34, .6, 0x4f6a5a, 0, .5, 0); K.c(.26, .26, .08, TAMS, .45, .26, -.04, 10, PI / 2); M.strypas(K, -.5, .5, .25, -1.3, .75, .25, .05, MED); M.strypas(K, -.5, .5, -.25, -1.3, .75, -.25, .05, MED);
    K.at(Gx(c5 - 6.6, 4.6, -.4).multiply(new THREE.Matrix4().makeRotationX(.9))); K.b(1.7, .7, 1.1, 0x7a5a48, 0, .5, 0); for(const x of [-.55, .55]) for(const z of [-.5, .5]) K.c(.22, .22, .08, TAMS, x, .12, z - .04, 10, PI / 2); K.at(); }
  /* 6 – briedis rūke tarp pelkinių pušaičių */
  M.gyvunas(Gx(c6 + 1, 7.2, 2.7), 0x5a4638, { k: 1.75, ragai: 0xcfc4ae, snuk: 0x3a3028, koj: 0x7a6a5c });
  /* 7 – mėnesienos kūdra su lieptu ir suoliuku */
  { for(let q = 0; q < 8; q++){ K.at(Wx(c7, 1.4 + q * .85 + 1.1, .52)); K.j = .1; K.b(1.5, .08, .8, 0x9c7a55, 0, 0, 0); K.j = .05; if(q % 3 === 2) for(const x of [-.65, .65]) K.c(.07, .07, 1.6, 0x5f4a38, x, -1.4, 0, 5); }
    K.at(Wx(c7, 9.2, .56)); K.b(3, .08, 2.4, 0x9c7a55, 0, 0, 0); K.b(1.4, .08, .4, MED2, -.6, .42, -.8); for(const x of [-1.15, -.05]) K.b(.08, .4, .36, MED, x, .2, -.8); K.b(1.4, .5, .06, MED2, -.6, .7, -1.0); M.zibintas(1.2, .04, -.9, 2, 0x4a4038);
    for(let q = 0; q < 12; q++){ const p = P(c7 - 5 + R() * 10, 6 + R() * 8); if(B.H(p.x, p.z) > -.2) continue; K.at(); K.c(.3, .3, .03, 0x4f8f48, p.x, .01, p.z, 8); if(q % 2) K.s(.1, 0xf5f0ff, p.x + .05, .11, p.z, 1, .8, 1, 0); else { K.s(.09, 0x5fae4f, p.x, .09, p.z, 1.2, .8, 1, 0); KE.at(); KE.s(.025, 0xfff08a, p.x + .06, .14, p.z + .03); KE.s(.025, 0xfff08a, p.x + .06, .14, p.z - .03); } } }
  /* 8 – koplytstulpis kryžkelėje */
  { K.at(Gx(c8, 7.5, 0)); K.c(.13, .1, 3, 0x6a4a36, 0, 0, 0, 6); K.b(.75, .65, .6, 0x7a5a42, 0, 3.2, 0); K.prism(1.1, .5, 1, 0x4a5a52, 0, 3.52, 0); K.b(.06, .5, .06, 0xd9b44a, 0, 4.25, 0); K.b(.3, .06, .06, 0xd9b44a, 0, 4.33, 0); KE.at(Gx(c8, 7.5, 0)); KE.b(.16, .22, .05, SVIES, 0, 3.15, .31); KE.at();
    for(let q = 0; q < 9; q++){ K.at(Wx(c8, 1.4 + q * .85 + 1.1, .52)); K.j = .1; K.b(1.5, .08, .8, 0x9c7a55, 0, 0, 0); K.j = .05; if(q % 3 === 2) for(const x of [-.65, .65]) K.c(.07, .07, 1.6, 0x5f4a38, x, -1.4, 0, 5); }
    K.at(Gx(c8 + 2.2, 5.6, .3)); K.c(.06, .05, 2.2, MED, 0, 0, 0, 5); K.b(.9, .2, .05, 0xe9e2d0, .3, 1.9, 0, .2); K.b(.9, .2, .05, 0xe9e2d0, -.3, 1.6, 0, -.5); }
  /* barstymas: pelkinės pušaitės, beržiukai, viržiai, švyliai, kelmai; miško siena */
  [8, 6, 9, 5, 4, 5, 14, 6, 8].forEach((n, z) => B.barstyk(z, n, 3.4, 16, .15, .8, p => { if(R() < .75) M.pusis(p.x, p.y, p.z, 2.2 + R() * 2.2, 1, 0x3f6a50); else M.berzas(p.x, p.y, p.z, 3 + R() * 1.6); B.UZIMTA.push({ x: p.x, z: p.z, r: 1 }); }));
  const priesIesma = s => ST.some(gs => { const q = B.wrap(gs - s); return q < 6 || q > L - 12; });
  for(let z = 0; z < 9; z++){ B.barstyk(z, 13, 20, 36, 1.2, 1.2, p => { M.egle(p.x, p.y, p.z, 7 + R() * 4.5, [0x234a40, 0x2a5548, 0x1f433a][Math.floor(R() * 3)]); B.UZIMTA.push({ x: p.x, z: p.z, r: 1.3 }); });
    B.barstyk(z, 3, -9, -3.6, .15, .8, (p, s) => { if(priesIesma(s)) return; M.pusis(p.x, p.y, p.z, 2 + R() * 1.6, 1, 0x3f6a50); });
    B.barstyk(z, 9, -9, 15, .15, .3, p => M.krumas(p.x, p.y - .1, p.z, .3 + R() * .3, [0x8f68a8, 0x9f78b8, 0x7a5a98][Math.floor(R() * 3)]), 2.6);
    B.barstyk(z, 16, -9, 16, .1, .1, p => { K.at(); for(let q = 0; q < 3; q++){ const hx = p.x + (R() - .5) * .4, hz = p.z + (R() - .5) * .4, hh = .35 + R() * .3; K.c(.012, .01, hh, 0x9aa86a, hx, p.y, hz, 3); K.s(.06, 0xf5f5f0, hx, p.y + hh, hz, 1, 1, 1, 0); } }, 2.6);
    B.barstyk(z, 3, -8, 14, .1, .3, p => { K.at(); K.c(.2, .24, .3 + R() * .3, 0x5a4a3c, p.x, p.y - .05, p.z, 6); }, 2.8); B.barstyk(z, 5, -12, 14, -1, .3, p => { if(p.y < 0) M.nendres(p.x, -.2, p.z, 5); }, 3); }
  g.add(K.mesh(matS)); { const m = new THREE.Mesh(KE.geom(), matE); g.add(m); }
  { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = "#efe6cf"; x.fillRect(0, 0, 512, 128); x.fillStyle = "#3a2f4f"; x.font = "900 62px system-ui,-apple-system,'Segoe UI',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("AUKŠTAPELKĖ", 256, 68);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, .66), new THREE.MeshBasicMaterial({ map: t, color: 0xb9b9c9 })); m.applyMatrix4(Mx(S0 - 26.2).multiply(new THREE.Matrix4().makeTranslation(0, 1.45, -3.25))); g.add(m); }

  /* =====================================================  iešmai (judančios dalys)  ===================================================== */
  const rodG = (() => { const Bk = new Kaupas(3); Bk.j = 0; Bk.b(.95, .13, .05, 0xffffff, .1, 0, 0); Bk.b(.42, .13, .05, 0xffffff, .44, .13, 0, 0, -.7); Bk.b(.42, .13, .05, 0xffffff, .44, -.13, 0, 0, .7); return Bk.geom(); })();
  const lempG = new THREE.SphereGeometry(.09, 10, 8), svG = new THREE.BoxGeometry(.06, .7, .06).translate(0, .35, 0), RD = 0xff4a3a, ZL = 0x3fe07a, _p = V3();
  const TS = ST.map((gs, i) => { const G = new THREE.Group(); G.applyMatrix4(Mx(gs - 1.0)); g.add(G);
    const rod = new THREE.Mesh(rodG, new THREE.MeshBasicMaterial({ color: RD })); rod.position.set(0, 2.2, -1.5); rod.rotation.y = .75; G.add(rod);
    const lempa = new THREE.Mesh(lempG, new THREE.MeshBasicMaterial({ color: RD })); lempa.position.set(0, 1.75, -1.4); G.add(lempa);
    const sv = new THREE.Mesh(svG, new THREE.MeshLambertMaterial({ color: 0xd8402f })); sv.position.set(0, -.1, 1.5); sv.rotation.x = -.6; G.add(sv);
    return { b: "tuscia", rod, lempa, sv, gs }; });
  const nustatyk = (o, u, sp) => { o.rod.rotation.y = lerp(.75, 0, u); o.sv.rotation.x = lerp(-.6, .6, u); if(sp != null){ o.rod.material.color.setHex(sp); o.lempa.material.color.setHex(sp); } };
  const kliutis = {
    atstatyk(){ for(const o of TS){ o.b = "tuscia"; nustatyk(o, 0, RD); } },
    arteja(i, k, t){ const o = TS[i]; if(!o || o.b !== "tuscia") return; const m = k > .72 && Math.sin(t * 13) > 0; o.lempa.material.color.setHex(m ? 0x7a1612 : RD); o.rod.material.color.setHex(m ? 0x7a1612 : RD); o.rod.rotation.y = .75 + Math.sin(t * 29) * .05 * smooth(.7, 1, k); },
    sekme(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "ok"; return tw(.5, u => nustatyk(o, u, u > .5 ? ZL : RD)).then(() => { P(o.gs - 1, 1.5, 2.2, _p); dal.spjauk(_p, { n: 14, sp: [0xfff3a0, 0x9dffb0, 0xffffff], v: 2.2, auk: 1.2, g: 4, dyd: .15, gyv: .8, skl: .6 }); ctx.krest(.2); }); },
    /* klaida: vagonėlis nurieda atšaka; gale – purvo pliūpsnis */
    klaida(i){ const o = TS[i]; if(!o) return Promise.resolve(); o.b = "klaida"; return tw(.55, () => {}, false).then(() => { P(o.gs + 3.7, 2.4, 0, _p); dal.spjauk(_p, { n: 20, sp: [0x4a3a2e, 0x6a5a48, 0x2f4a44], v: 2.2, auk: 2.6, g: 9, dyd: .2, gyv: .8, skl: .8 }); ctx.krest(.8); }); },
    /* lopas: vagonėlis grįžta atbulas, iešmas perjungiamas */
    lopyk(i, staigiai){ const o = TS[i]; if(!o || o.b === "ok" || o.b === "lopyta") return Promise.resolve(); if(staigiai){ o.b = "lopyta"; nustatyk(o, 1, 0xffb020); return Promise.resolve(); }
      const s0 = ctx.S.s, s1 = o.gs - 2.0; return tw(.75, u => { ctx.S.s = lerp(s0, s1, u); }).then(() => { o.b = "lopyta"; return tw(.3, u => nustatyk(o, u, 0xffb020)); }); },
    visos(){ TS.forEach((o, i) => { if(o.b === "tuscia" || o.b === "klaida") kliutis.lopyk(i, true); }); },
    busena: i => TS[i] && TS[i].b
  };

  /* =====================================================  vagonėlis  ===================================================== */
  const tr = new THREE.Group(); g.add(tr);
  { const Bk = new Kaupas(5); Bk.j = .04; const ZY = 0x2f8f8a; Bk.b(2.1, .1, 1.1, 0x5a4a3c, 0, .42, 0); for(const z of [-.54, .54]){ Bk.b(2.1, .5, .07, ZY, 0, .72, z); Bk.b(2.14, .08, .09, 0xf2c23c, 0, .98, z); } for(const x of [-1.03, 1.03]){ Bk.b(.07, .5, 1.1, ZY, x, .72, 0); Bk.b(.09, .08, 1.14, 0xf2c23c, x, .98, 0); }
    for(const x of [-.65, .65]) for(const z of [-.42, .42]) Bk.b(.14, .18, .1, TAMS, x, .3, z); Bk.b(.75, .32, .9, DURP, .5, .62, 0); Bk.s(.22, 0xcdb98c, .3, .86, -.2, 1, .7, 1); Bk.s(.2, 0xb9a57a, .62, .84, .22, 1, .7, 1);
    Bk.c(.03, .025, .7, TAMS, 1.0, .97, 0, 5); Bk.b(.26, .06, .26, TAMS, 1.0, 1.65, 0); Bk.k(.2, .16, TAMS, 1.0, 2.0, 0, 4, 0, PI / 4); Bk.c(.03, .03, .5, 0x5a4a3c, -.4, .47, 0, 5); tr.add(Bk.mesh(matS)); }
  const asys = [-.65, .65].map(x => { const Bk = new Kaupas(9); Bk.j = 0; for(const z of [-.42, .42]){ Bk.c(.2, .2, .08, 0x3c3e46, 0, 0, z - .04, 14, PI / 2); Bk.c(.15, .15, .1, 0xf2c23c, 0, 0, z - .05, 12, PI / 2); for(let q = 0; q < 2; q++) Bk.b(.3, .04, .11, 0x3c3e46, 0, 0, z, 0, q * PI / 2); } const a = Bk.mesh(matS); a.position.set(x, .2, 0); tr.add(a); return a; });
  const zib = new THREE.Mesh(new THREE.BoxGeometry(.22, .3, .22), new THREE.MeshBasicMaterial({ color: 0xfff0b0 })); zib.position.set(1.0, 1.83, 0); tr.add(zib);
  const sviesa = new THREE.PointLight(0xffc478, 22, 17, 1.7); sviesa.position.set(1.0, 1.9, 0); tr.add(sviesa);
  const suk = new THREE.Group(); suk.position.set(-.4, .98, 0); tr.add(suk); { const Bk = new Kaupas(6); Bk.j = 0; Bk.c(.16, .16, .05, 0xd8402f, 0, 0, -.025, 12, PI / 2); Bk.b(.26, .04, .04, TAMS, .06, 0, .05); Bk.c(.025, .025, .5, MED, .12, 0, -.25, 6, PI / 2); suk.add(Bk.mesh(matS)); }
  const ulaT = new THREE.Group(); ulaT.position.set(-.7, .47, 0); tr.add(ulaT);
  const _m = new THREE.Matrix4(); let faze = 0;
  const transportas = { g: tr, ulaT, ilgis: 2.1,
    vieta(s){ let dv = 0, yaw = 0; const o = TS[ctx.S.i]; if(o && o.b === "klaida"){ dv = atsaka(o.gs, s); yaw = Math.atan2(atsaka(o.gs, s + .25) - atsaka(o.gs, s - .25), .5); }
      _m.copy(Mx(s, dv)); tr.position.setFromMatrixPosition(_m); tr.quaternion.setFromRotationMatrix(_m); if(yaw) tr.rotateY(yaw); },
    kadras(dt, v, t, Ku){ for(const a of asys) a.rotation.z -= v * dt / .2; faze += v * dt * 2.2; suk.rotation.z = -faze; sviesa.intensity = 22 + Math.sin(t * 17) * 1.2;
      return { hx: (.3 + Math.cos(faze) * .12) / Ku, hy: (.51 - Math.sin(faze) * .12) / Ku, hy0: .51 / Ku }; } };

  /* =====================================================  sąsaja  ===================================================== */
  let jT = 0, dumT = 0;
  return { g, L, P, T: B.T, st: ST, zonos: C, pradzia: S0 - 27, zeme: B.H, kliutis, transportas, dangus: DNG,
    stok: { pries: 3.5, eiga: 1.3, po: () => 7.5, klaidaS: 2.3 }, pedsakas: null,
    slepykla: i => ({ s: ST[i] + 2.95, d: 3.75, h: -.2, statS: ST[i] + 2.15, statD: 3.85, statH: .42 }),
    lape: { d: 0, h: -.2, salia: 1.3, pagD: -1.2, pagH: -.3, t0: 2.6, t1: 8 },
    kelKam: [1, 0, 3, 3, 1, 3, 0, 3, 1],
    kam: {
      tilt: ({ g, k, asp }) => ({ a: [g + lerp(3.9, 3.5, k), lerp(-8.2, -7.4, k), lerp(5.2, 4.6, k)], b: [g - lerp(.5, .2, k), 1.4, clamp(.8 + (1 / asp - .75) * 2.2, .8, 2.6)], dol: 1 }),
      kl: ({ g }) => ({ a: [g + 7.2, -2.2, 2.4], b: [g + 2.3, 2.9, 1.1], dol: 1 }),
      kel2: ({ s }) => ({ a: [s - 7, 4.6, 4.6], b: [s + 2, -3.2, .4] }),
      kel3: ({ s }) => ({ a: [s + 1.5, -13, 2.6], b: [s + 1.5, 3, 3.4] }) },
    kadras(dt, t){ vand.material.uniforms.t.value = t; jT += dt; dumT += dt;
      if(jT > .12){ jT = 0; P(ctx.S.s - 6 + Math.random() * 30, -9 + Math.random() * 22, -.3 + Math.random() * 2.2, _p); dal.spjauk(_p, { n: 1, sp: [0xd8ff6a, 0xfff08a, 0xb8ffa0], v: .35, g: -.05, dyd: .13, gyv: 2.6, alf: .95 }); }
      if(dumT > .3){ dumT = 0; for(const m of DUM){ _p.setFromMatrixPosition(m); dal.spjauk(_p, { n: 1, sp: [0x8a93b0, 0x7a84a2], v: .12, auk: .7, g: -.22, dyd: .45, gyv: 3.2, aug: 1.5, alf: .4, skl: .1 }); } } },
    dispose(){ g.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
  };
}
