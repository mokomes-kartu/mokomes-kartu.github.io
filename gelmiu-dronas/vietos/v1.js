/* Gelmių dronas – 2 vieta: KORALŲ RIFAS (vidurdienis, turkio vanduo).
   Virš vandens: smėlio sala su kokoso palmėmis ir valtimi, toli – kitos salelės, balti debesėliai, žuvėdros.
   Po vandeniu: nuo salos leidžiasi koralų siena (smegeniniai, šakotieji, staliniai koralai, kempinės, jūrų vėduoklės),
   baltas smėlis, aktinija su žuvimis klounais, geltonų ir mėlynų žuvų būriai, jūrų vėžlys, milžiniška geldelė. */
import { THREE, Kaupas, rnd, triuksmas, smooth } from "../lipdymas.js";
import { DUGNAS } from "../pasaulis.js";
import { mesh, bas, juosta, veduokle } from "../modeliai.js";
import { PI, TORS, zuviesGeo, kurkBuri, kurkZuvedra, dugnoTinklas, sviesosStulpai, debesys, burbulai } from "./bendra.js";

const IX = -14, IZ = -13, BX = 12.2, BZ = -8.6;             /* salos centras; koralų kauburio centras */
const KOR = [0xff7fa8, 0xb58cff, 0x6fc3ff, 0xfff1a0, 0xff9a5c, 0x7fe0c0];

function kurkVezli(){
  const g = new THREE.Group(), k = new Kaupas(81); k.j = 0.03;
  k.s(0.6, 0x5c8a4a, 0, 0.05, 0, 1.25, 0.48, 1.0, 2); k.s(0.56, 0xd9cf9a, 0, -0.06, 0, 1.2, 0.32, 0.95, 1);
  for(const [x, z] of [[0, 0], [0.38, 0.22], [0.38, -0.22], [-0.38, 0.22], [-0.38, -0.22], [0, 0.42], [0, -0.42]]) k.s(0.17, 0x47703a, x, 0.27 - Math.hypot(x, z) * 0.16, z, 1.1, 0.3, 1, 1);
  k.s(0.2, 0x8fb86a, 0.86, 0.04, 0, 1.25, 0.9, 0.9, 1); for(const s of [1, -1]) k.s(0.035, 0x16202e, 0.98, 0.09, 0.13 * s, 1, 1, 0.6, 0);
  k.prism(0.22, 0.05, 0.14, 0x8fb86a, -0.82, 0, 0, 0);
  g.add(mesh(k));
  const pel = (x, z, ilg, s) => { const w = new THREE.Group(); w.position.set(x, -0.02, z); const q = new Kaupas(83); q.j = 0.03; q.s(ilg * 0.5, 0x8fb86a, -0.1, 0, ilg * 0.48 * s, 0.5, 0.14, 1.0, 1); w.add(mesh(q)); g.add(w); return w; };
  const P = [pel(0.42, 0.5, 0.95, 1), pel(0.42, -0.5, 0.95, -1), pel(-0.5, 0.4, 0.5, 1), pel(-0.5, -0.4, 0.5, -1)];
  return { g, plauk(t){ const u = Math.sin(t * 2.2); P[0].rotation.x = -u * 0.55; P[1].rotation.x = u * 0.55; P[2].rotation.x = u * 0.25; P[3].rotation.x = -u * 0.25; P[0].rotation.y = 0.5 + u * 0.2; P[1].rotation.y = -0.5 - u * 0.2; } };
}
function kurkPalme(k, x, y, z, aukst, lenk, r){
  let px = x, py = y, kamp = 0; const N = 6, seg = aukst / N;
  for(let i = 0; i < N; i++){ k.c(0.19 - i * 0.012, 0.18 - i * 0.012, seg * 1.08, i % 2 ? 0xa3744a : 0x94663d, px, py, z, 7, 0, 0, -kamp); px += Math.sin(kamp) * seg; py += Math.cos(kamp) * seg; kamp += lenk / N; }
  const g = new THREE.Group(); g.position.set(px, py, z); const q = new Kaupas(91 + Math.floor(x * 7)); q.j = 0.06;
  for(let a = 0; a < 9; a++){ const u = a / 9 * PI * 2 + r() * 0.3, cx = Math.cos(u), cz = Math.sin(u), ilg = 2.1 + r() * 0.7, col = a % 2 ? 0x3fa34d : 0x58b858;
    q.b(ilg * 0.5, 0.05, 0.5, col, cx * ilg * 0.24, 0.16, cz * ilg * 0.24, -u, 0.42); q.b(ilg * 0.55, 0.045, 0.36, col, cx * ilg * 0.68, -0.12, cz * ilg * 0.68, -u, -0.42); q.b(ilg * 0.3, 0.04, 0.2, col, cx * ilg * 1.02, -0.62, cz * ilg * 1.02, -u, -0.95); }
  for(let a = 0; a < 3; a++) q.s(0.15, 0x6b4a2a, Math.cos(a * 2.1) * 0.2, -0.22, Math.sin(a * 2.1) * 0.2, 1, 1.1, 1, 1);
  g.add(mesh(q)); return g;
}

export function kurkRifa(){
  const g = new THREE.Group(), r = rnd(77), n = triuksmas(17), jud = [];
  /* ---------- dugnas, rifo siena ir sala (vienas tinklas) ---------- */
  const prof = d => d < 4.2 ? 1.55 - d * 0.06 : d < 7.4 ? 1.3 - (d - 4.2) * 0.45 : d < 10.2 ? -0.14 - (d - 7.4) * 0.72 : d < 15.2 ? -2.16 - Math.pow((d - 10.2) / 5, 0.85) * (-DUGNAS - 2.16) : DUGNAS;
  const dAts = (x, z) => Math.hypot((x - IX) / 1.3, z - IZ) + (n(x * 0.22, z * 0.22) - 0.5) * 2.4;
  const h = (x, z) => { const w = smooth(2.2, 5.5, Math.hypot(x - 0.7, z * 1.3)), d = dAts(x, z);
    const d2 = Math.hypot(x - BX, (z - BZ) * 1.2), kaub = d2 < 4.8 ? 5.6 * (1 - Math.pow(d2 / 4.8, 2)) * (0.75 + n(x * 0.9, z * 0.9) * 0.5) : 0;
    const b = DUGNAS + (n(x * 0.2 + 5, z * 0.2) - 0.5) * 0.7 + Math.sin(x * 1.6 + z) * 0.04 + kaub, y = Math.max(b, prof(d) + (d > 7.4 ? (n(x * 0.8, z * 0.8) - 0.5) * 0.9 : 0)); return DUGNAS + w * (y - DUGNAS); };
  const c2 = new THREE.Color();
  dugnoTinklas(g, h, (x, z, y, c) => { const d = dAts(x, z);
    if(y > 0.05){ c.setHex(0xfbf1d2); if(d < 3.6){ c2.setHex(0x7fc46a); c.lerp(c2, smooth(3.6, 2.2, d)); } }
    else if(y > DUGNAS + 0.9){ c.setHex(0xe6bb9c); c2.setHex(0xb98a8e); c.lerp(c2, n(x * 0.5, z * 0.5)); const q = n(x * 0.9 + 20, z * 0.9 + y); c2.setHex(q > 0.5 ? 0xf0a070 : 0xa690d0); c.lerp(c2, Math.abs(q - 0.5) * 1.3); c2.setHex(0xf6ecd2); c.lerp(c2, smooth(-3, -0.5, y) * 0.8); }
    else { c.setHex(0xf6ecd2); c2.setHex(0xe6d6b0); c.lerp(c2, n(x * 0.3 + 2, z * 0.3) * 0.8); }
    c2.setHex(0x3fb2bd); if(y <= 0.05) c.lerp(c2, smooth(-12, -46, z) * 0.9); }, { NX: 110, NZ: 46, x0: -72, x1: 66, z0: -58, z1: 12 });

  const k = new Kaupas(111); k.j = 0.05;
  /* ---------- koralai ---------- */
  const smeg = (x, z, rr) => { const y = h(x, z); k.s(rr, [0xe8a94a, 0xd98a5a, 0xc7b24a, 0xe07a8a][Math.floor(r() * 4)], x, y + rr * 0.3, z, 1.2, 0.78, 1.1, 2); };
  const sak = (x, z, dyd) => { const y = h(x, z), col = KOR[Math.floor(r() * KOR.length)], nn = 6 + Math.floor(r() * 4); for(let a = 0; a < nn; a++){ const u = r() * 6.28, t = 0.15 + r() * 0.55; k.k(0.075 * dyd, (0.6 + r() * 0.8) * dyd, col, x + Math.cos(u) * 0.12, y - 0.05, z + Math.sin(u) * 0.12, 5, Math.sin(u) * t, 0, -Math.cos(u) * t); } };
  const stal = (x, z, dyd) => { const y = h(x, z), col = r() < 0.5 ? 0xd9b05a : 0xa8d07a; k.c(0.13 * dyd, 0.1 * dyd, 0.55 * dyd, 0x9a8468, x, y - 0.05, z, 6); k.c(0.95 * dyd, 0.8 * dyd, 0.13 * dyd, col, x, y + 0.5 * dyd, z, 9); k.c(0.55 * dyd, 0.45 * dyd, 0.1 * dyd, col, x + 0.3 * dyd, y + 0.72 * dyd, z - 0.1, 8); };
  const kemp = (x, z, dyd) => { const y = h(x, z), col = [0xffd23f, 0xff9a3c, 0x9a6cff][Math.floor(r() * 3)]; for(let a = 0; a < 3 + Math.floor(r() * 2); a++){ const hh = (0.5 + r() * 0.7) * dyd, dx = (a - 1.5) * 0.24 * dyd, dz = (r() - 0.5) * 0.3; k.c(0.11 * dyd, 0.15 * dyd, hh, col, x + dx, y - 0.05, z + dz, 7); k.s(0.1 * dyd, 0x3a2a3a, x + dx, y + hh - 0.03, z + dz, 1, 0.35, 1, 0); } };
  const RUS = [smeg, sak, stal, kemp, sak, smeg];
  for(let i = 0, dej = 0; i < 1600 && dej < 128; i++){ const x = -34 + r() * 44, z = -24 + r() * 21.5, d = dAts(x, z); if(d < 8 || d > 15.8) continue; if(Math.hypot(x - 0.7, z * 1.3) < 5.5) continue; RUS[dej % RUS.length](x, z, 0.85 + r() * 0.9); dej++; }
  for(let i = 0, dej = 0; i < 400 && dej < 30; i++){ const x = BX - 5 + r() * 10, z = BZ - 4 + r() * 8; if(Math.hypot(x - BX, (z - BZ) * 1.2) > 4.4) continue; RUS[dej % RUS.length](x, z, 0.75 + r() * 0.7); dej++; }
  for(const [x, z, f, dyd] of [[-7.4, -0.6, smeg, 0.75], [-5.2, 1.7, sak, 1.0], [-9.6, 1.2, stal, 1.1], [-4.1, -2.3, kemp, 1.0], [4.6, -2.6, smeg, 0.6], [6.4, 1.6, sak, 0.9], [9.2, -0.4, stal, 0.9], [11.4, 1.3, smeg, 0.8], [12.6, -2.4, kemp, 1.1], [8.0, -3.4, sak, 1.2], [14.6, -0.8, sak, 1.0], [-11.8, -0.9, kemp, 1.2]]) f(x, z, dyd);
  /* milžiniška geldelė */
  { const x = 5.6, z = 0.3, y = h(x, z); k.s(0.42, 0xe9e2d0, x, y + 0.14, z - 0.14, 1.3, 0.55, 0.6, 1); k.s(0.42, 0xe9e2d0, x, y + 0.14, z + 0.14, 1.3, 0.55, 0.6, 1); k.s(0.3, 0x2f7fff, x, y + 0.22, z, 1.5, 0.4, 0.5, 1); k.s(0.12, 0x7fe0ff, x, y + 0.3, z, 2.6, 0.3, 0.5, 0); }
  /* ---------- sala: akmenys, rąstas, valtis ---------- */
  k.s(0.7, 0x8f8478, IX + 5.4, 0.25, IZ + 4.6, 1.3, 0.7, 1, 1); k.s(0.45, 0x9a8f82, IX + 6.3, 0.15, IZ + 4.1, 1.2, 0.7, 1, 1); k.c(0.16, 0.14, 2.2, 0xb9a88a, IX + 1.5, h(IX + 1.5, IZ + 5.2) + 0.12, IZ + 5.2, 7, 0, 0.5, 1.5);
  { const q = k, X = [-1.7, -1.3, 0, 1.2, 1.8], B = [0.16, 0.3, 0.36, 0.28, 0], T = [0.46, 0.4, 0.36, 0.4, 0.52], M = new THREE.Matrix4().makeRotationY(0.5).setPosition(IX + 3.6, h(IX + 3.6, IZ + 4.4) + 0.1, IZ + 4.4); q.at(M);
    for(const s of [1, -1]){ const zd = X.map((x, i) => [[x, -0.1, 0], [x, 0, B[i] * 0.7 * s], [x, T[i], B[i] * s], [x, T[i], B[i] * 0.82 * s], [x, 0.04, 0]]); juosta(q, zd, 0, 1, 0xd9402f); juosta(q, zd, 1, 2, 0xd9402f); juosta(q, zd, 2, 3, 0xfff1a0); juosta(q, zd, 3, 4, 0xcfa873); }
    q.b(0.06, 0.05, 1.7, 0xb98f5c, -0.3, 0.42, 0.5); q.b(0.06, 0.05, 1.7, 0xb98f5c, 0.6, 0.42, 0.5); q.c(0.07, 0.07, 2.3, 0xcfa873, -0.95, 0.3, 1.3, 6, 0, 0, -PI / 2); q.at(null); }
  /* tolimos salelės */
  k.j = 0.03;
  for(const [x, rr] of [[-96, 13], [-58, 8], [44, 10], [86, 15], [128, 9]]){ k.k(rr * 1.5, 0.7, 0xfbf1d2, x, 0, -138, 8); k.k(rr, 2.0 + rr * 0.08, 0x8fd08a, x, 0.2, -139, 8); for(let a = 0; a < rr / 3; a++) k.k(0.9, 2.2, 0x6fbd78, x + (r() - 0.5) * rr, 1.6, -139.5, 5); }
  g.add(mesh(k));

  /* ---------- palmės (lajos linguoja) ---------- */
  const kp = new Kaupas(121); kp.j = 0.04; const lajos = [];
  for(const [dx, dz, a, l] of [[-1.6, 0.6, 6.4, 0.5], [0.9, 1.6, 5.2, -0.42], [2.6, -0.4, 6.9, 0.34], [-3.4, -0.8, 4.6, -0.55]]){ const x = IX + dx, z = IZ + dz; const lj = kurkPalme(kp, x, h(x, z) - 0.1, z, a, l, r); g.add(lj); lajos.push(lj); }
  g.add(mesh(kp));
  /* ---------- jūrų vėduoklės ir aktinija (linguoja) ---------- */
  const lin = [], vG = new THREE.CircleGeometry(1, 9, 0, PI);
  for(const [x, z, dyd, col] of [[-6.3, -2.9, 1.0, 0xb04ad8], [-10.6, -3.6, 1.3, 0xe8503a], [7.3, -4.4, 1.1, 0xb04ad8], [13.5, -3.9, 0.9, 0xff7fa8], [-3.2, -6.4, 1.2, 0xe8503a], [3.4, -7.2, 1.4, 0xb04ad8], [-13.6, -2.2, 1.1, 0xff7fa8], [10.2, -6.6, 1.2, 0xe8503a]]){
    const v = new THREE.Group(); v.position.set(x, h(x, z) - 0.05, z); const m1 = new THREE.Mesh(vG, bas(col, { side: THREE.DoubleSide })); m1.scale.setScalar(dyd * 0.8); m1.position.y = dyd * 0.25; v.add(m1);
    const m2 = new THREE.Mesh(vG, bas(0x000000, { side: THREE.DoubleSide, transparent: true, opacity: 0.16 })); m2.scale.setScalar(dyd * 0.52); m2.position.set(0, dyd * 0.25, 0.01); v.add(m2);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.07, dyd * 0.3, 0.07), bas(0x5a3a5a)); st.position.y = dyd * 0.13; v.add(st); v.rotation.y = (r() - 0.5) * 0.9; g.add(v); lin.push({ m: v, f: r() * 6, k: 0.13 }); }
  const AX = -7.9, AZ = 1.7, akt = new THREE.Group(); akt.position.set(AX, h(AX, AZ), AZ);
  { const q = new Kaupas(131); q.j = 0.05; q.c(0.34, 0.28, 0.3, 0xc8553d, 0, -0.05, 0, 9); for(let a = 0; a < 22; a++){ const u = a * 2.4, rr = 0.06 + (a % 5) * 0.06, t = 0.2 + rr * 1.6; q.c(0.035, 0.02, 0.5 + (a % 3) * 0.12, a % 3 ? 0xff6fb0 : 0xff9ac8, Math.cos(u) * rr, 0.22, Math.sin(u) * rr, 5, Math.sin(u) * t, 0, -Math.cos(u) * t); } akt.add(mesh(q)); }
  g.add(akt); lin.push({ m: akt, f: 1, k: 0.07 });
  /* ---------- žuvys ---------- */
  const gG = zuviesGeo(0xffd23f, 0xffe27a, 0xffb81f), gM = zuviesGeo(0x2a5fd8, 0x3f7df0, 0xffd23f), gA = zuviesGeo(0xff7f6a, 0xffb09a, 0xff5a4a);
  jud.push(kurkBuri(g, gG, 14, 0.38, { seed: 21, ilg: 5, auk: 1.6, gyl: 2, plotis: 58, v: 1.3, y: -5.2, z: -4.4, bang: 0.9 }));
  jud.push(kurkBuri(g, gM, 11, 0.42, { seed: 22, ilg: 5.5, auk: 1.5, gyl: 2.5, plotis: 64, v: -1.0, y: -8.8, z: -6.8, faze: 17, bang: 0.7 }));
  jud.push(kurkBuri(g, gA, 22, 0.24, { seed: 23, ilg: 6, auk: 1.4, gyl: 3, plotis: 50, v: 0.8, y: -2.6, z: -8.5, faze: 33, bang: 0.4 }));
  jud.push(kurkBuri(g, gA, 14, 0.22, { seed: 24, ilg: 4, auk: 1.2, gyl: 2, plotis: 56, v: -0.9, y: -11.2, z: -3.6, faze: 9, bang: 0.3 }));
  /* klounai prie aktinijos */
  const kl = (() => { const q = new Kaupas(141); q.j = 0.02; q.s(0.5, 0xff7a1a, 0, 0, 0, 1, 0.42, 0.24, 1); for(const x of [0.26, -0.02, -0.3]) q.s(0.2, 0xfbfaf5, x, 0, 0, 0.16, 1.02 - Math.abs(x) * 0.9, 0.62, 1);
    for(const s of [1, -1]) q.s(0.035, 0x16202e, 0.38, 0.04, 0.09 * s, 1, 1, 0.5, 0); veduokle(q, [[-0.4, 0, 0], [-0.68, 0.2, 0], [-0.6, 0, 0], [-0.68, -0.2, 0]], 0xff7a1a); veduokle(q, [[0.1, 0.18, 0], [-0.25, 0.17, 0], [-0.1, 0.33, 0]], 0x16202e); return q; })();
  const klG = kl.geom(), klM = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), klounai = [0, 1, 2].map(i => { const m = new THREE.Mesh(klG, klM); m.scale.setScalar(0.3 - i * 0.04); g.add(m); return m; });
  /* ---------- vėžlys ---------- */
  const vez = kurkVezli(); g.add(vez.g);
  /* ---------- žuvėdros, debesys, šviesa, burbulai ---------- */
  const zv = [[IX, 9.5, IZ, 6, 3, 0.4, 0], [6, 7.5, -16, 15, 5, -0.28, 3]].map(p => { const z = kurkZuvedra(); g.add(z.g); return { z, p }; });
  const deb = debesys(g, r, { n: 7, y0: 13, y1: 30, dyd0: 2.2, dyd1: 3.6, v: 0.4 });
  const stulp = sviesosStulpai(g, [[-10, -4.5, 1.8], [-6, -3, 1.2], [-3, -6, 2.2], [3, -4, 1.5], [6.6, -6.5, 2.0], [10.5, -3, 1.3], [14, -5.5, 1.9], [18, -4, 1.4]], { alfa: 0.19, sp: [0.85, 1, 0.92] });
  const burb = burbulai(g, [[-9.5, h(-9.5, -5) + 0.2, -5], [8.5, h(8.5, -3.6) + 0.2, -3.6]], { kas: 0.7 });

  return { g, laivas: { x: 7.8, z: -1.2 }, tinklas: { x: 16, y: DUGNAS, z: -4 }, grandine: true,
    dangus: [0x2b93e4, 0xcff2ff], vanduo: [0x3ed8d3, 0x0a5480],
    sviesa: { hemi: [0xffffff, 0x7fb3b0, 1.25], sv: [0xfffdf2, 1.7, [-6, 30, 14]] },
    pavojus: nn => nn > 0 ? "vejas" : nn === 0 ? "banga" : "meduzos",
    atnaujink(t, dt){
      for(const f of jud) f(t); deb(t, dt); stulp(t); burb(t, dt);
      lajos.forEach((l, i) => { l.rotation.z = Math.sin(t * 0.8 + i * 1.3) * 0.06; l.rotation.x = Math.sin(t * 0.6 + i) * 0.05; });
      lin.forEach(o => { o.m.rotation.z = Math.sin(t * 1.0 + o.f) * o.k; });
      klounai.forEach((m, i) => { const u = t * (0.9 + i * 0.25) + i * 2.1; m.position.set(AX + Math.cos(u) * (0.75 + i * 0.2), h(AX, AZ) + 0.75 + i * 0.28 + Math.sin(u * 1.7) * 0.12, AZ + Math.sin(u) * 0.4); m.rotation.y = Math.atan2(-Math.cos(u) * 0.4, -Math.sin(u) * (0.75 + i * 0.2)) + Math.sin(t * 9 + i) * 0.15; });
      const kel = 74, vx = ((t * 0.75 + 20) % kel) - kel / 2; vez.g.position.set(vx, -5.6 + Math.sin(t * 0.21) * 2.2, -5.4); vez.g.rotation.z = Math.cos(t * 0.21) * 0.16; vez.plauk(t);
      zv.forEach(({ z, p }, i) => { const u = t * p[5] + p[6], kr = p[5] > 0 ? 1 : -1; z.g.position.set(p[0] + Math.cos(u) * p[3], p[1] + Math.sin(u * 2.3) * 0.5, p[2] + Math.sin(u) * p[4]); z.g.rotation.y = Math.atan2(-Math.cos(u) * p[4] * kr, -Math.sin(u) * p[3] * kr); z.g.rotation.z = 0.25 * kr; z.mosuok(t * 6.5 + i * 2, 0.7); });
    } };
}
