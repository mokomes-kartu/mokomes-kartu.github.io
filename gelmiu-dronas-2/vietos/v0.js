/* Gelmių dronas – 1 vieta: BALTIJOS UOSTAS (ryto šviesa).
   Virš vandens: molas ant polių su turėklais ir žibintais, raudonai baltas švyturys ant betoninio pamato, prišvartuota valtelė,
   žuvėdros, toli – kopos su pušynu, burlaivis, debesys, saulė. Po vandeniu: smėlio dugnas su raibuliais, akmenys, dumbliai,
   strimėlių būriai, menkės, plekšnės, ausytosios medūzos, gintaro gabalėliai, šviesos stulpai, burbulai.
   Visa gyvybė – už grandinės (z ≤ −2), kad neužstotų skalės ir drono. */
import { THREE, Kaupas, rnd, triuksmas, smooth, kurkDaleles } from "../lipdymas.js";
import { DUGNAS } from "../pasaulis.js";
import { MAT, mesh, bas, juosta, veduokle } from "../modeliai.js";

const PI = Math.PI, TORT = new THREE.TorusGeometry(1, 0.018, 5, 28), TORS = new THREE.TorusGeometry(1, 0.3, 6, 14);
const LX = -5.6, LZ = -9;                                  /* švyturio vieta */

/* žuvis: priekis į +x, ilgis ~1.2 (didinama pagal rūšį) */
function zuviesGeo(nug, sonas, pelekas){
  const k = new Kaupas(61); k.j = 0.02;
  k.s(0.5, sonas, 0, -0.01, 0, 1, 0.36, 0.2, 1); k.s(0.46, nug, 0, 0.045, 0, 1, 0.3, 0.18, 1);
  for(const s of [1, -1]) k.s(0.035, 0x16202e, 0.34, 0.03, 0.085 * s, 1, 1, 0.5, 0);
  veduokle(k, [[-0.4, 0, 0], [-0.74, 0.21, 0], [-0.62, 0, 0], [-0.74, -0.21, 0]], pelekas);
  veduokle(k, [[0.12, 0.13, 0], [-0.22, 0.12, 0], [-0.12, 0.3, 0]], pelekas);
  veduokle(k, [[0.1, -0.14, 0], [-0.1, -0.13, 0], [-0.05, -0.27, 0]], pelekas);
  return k.geom();
}
function kurkBuri(g, geo, n, dyd, o){
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), n); m.frustumCulled = false; g.add(m);
  const r = rnd(o.seed || 5), F = []; for(let i = 0; i < n; i++) F.push({ x: (r() - 0.5) * o.ilg, y: (r() - 0.5) * o.auk, z: (r() - 0.5) * o.gyl, f: r() * 6.28, d: dyd * (0.8 + r() * 0.4) });
  const D = new THREE.Object3D();
  return t => { const kel = o.plotis + o.ilg, cx = ((t * o.v + (o.faze || 0)) % kel + kel) % kel - kel / 2, kr = o.v > 0 ? 1 : -1, cy = o.y + Math.sin(t * 0.23 + (o.faze || 0)) * (o.bang || 0.6);
    for(let i = 0; i < n; i++){ const f = F[i]; D.position.set(cx + f.x, cy + f.y + Math.sin(t * 1.7 + f.f) * 0.09, o.z + f.z); D.rotation.set(0, (kr > 0 ? 0 : PI) + Math.sin(t * 8 + f.f) * 0.13, Math.sin(t * 0.23 + (o.faze || 0) + 1.4) * 0.08 * kr); D.scale.setScalar(f.d); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }
    m.instanceMatrix.needsUpdate = true; };
}
function kurkZuvedra(){
  const g = new THREE.Group(), k = new Kaupas(71); k.j = 0.015;
  k.s(0.16, 0xfbfaf5, 0, 0, 0, 1.9, 0.75, 0.8, 1); k.s(0.09, 0xfbfaf5, 0.3, 0.07, 0, 1, 1, 1, 1); k.k(0.03, 0.13, 0xffb020, 0.37, 0.06, 0, 5, 0, 0, -PI / 2);
  k.b(0.2, 0.02, 0.14, 0xd9dfe6, -0.36, 0.02, 0); for(const s of [1, -1]) k.s(0.016, 0x16202e, 0.35, 0.1, 0.06 * s, 1, 1, 1, 0);
  g.add(mesh(k));
  const sp = s => { const w = new THREE.Group(), q = new Kaupas(73); q.j = 0.015; q.b(0.24, 0.025, 0.5, 0xe9edf2, 0, 0, 0.25 * s, 0.12 * s); q.b(0.16, 0.02, 0.36, 0xcfd6de, -0.05, 0, 0.64 * s, 0.3 * s); q.b(0.1, 0.018, 0.16, 0x2b3444, -0.11, 0, 0.86 * s, 0.45 * s); w.add(mesh(q)); g.add(w); return w; };
  const a = sp(1), b = sp(-1);
  return { g, mosuok(t, kiek){ const u = Math.sin(t) * 0.6 * kiek + 0.15; a.rotation.x = -u; b.rotation.x = u; } };
}
function kurkMeduza(){
  const g = new THREE.Group();
  const kup = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 6, 0, PI * 2, 0, PI / 2), bas(0xe6f0ff, { transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); g.add(kup);
  for(let a = 0; a < 4; a++){ const z = new THREE.Mesh(TORS, bas(0xf0a8d8, { transparent: true, opacity: 0.75, depthWrite: false })); z.scale.setScalar(0.085); z.rotation.x = PI / 2; z.position.set(Math.cos(a * PI / 2 + 0.7) * 0.15, 0.16, Math.sin(a * PI / 2 + 0.7) * 0.15); g.add(z); }
  const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.28, 12, 1, true), bas(0xe6f0ff, { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })); ct.position.y = -0.13; g.add(ct);
  return { g, kup, ct };
}

export function kurkUosta(){
  const g = new THREE.Group(), r = rnd(2026), n = triuksmas(41), jud = [];
  /* ---------- dugnas ---------- */
  const h = (x, z) => { const w = smooth(2.2, 5.5, Math.hypot(x - 0.7, z * 1.3)), tol = Math.max(0, -z - 14);
    return DUGNAS + w * ((n(x * 0.16, z * 0.16) - 0.5) * 0.9 + (n(x * 0.5 + 9, z * 0.5) - 0.5) * 0.3 + Math.sin(x * 1.9 + n(x * 0.3, z * 0.3) * 5) * 0.045) + Math.min(2.2, tol * tol * 0.007); };
  { const NX = 84, NZ = 36, x0 = -66, x1 = 66, z0 = -56, z1 = 12, P = [], C = [], I = [], c = new THREE.Color(), c2 = new THREE.Color();
    for(let iz = 0; iz <= NZ; iz++) for(let ix = 0; ix <= NX; ix++){ const x = x0 + (x1 - x0) * ix / NX, z = z0 + (z1 - z0) * iz / NZ; P.push(x, h(x, z), z);
      c.setHex(0xe3cf9f); c2.setHex(0xbfa878); c.lerp(c2, n(x * 0.35 + 3, z * 0.35) * 0.9); c2.setHex(0x55989d); c.lerp(c2, smooth(-9, -46, z) * 0.96); C.push(c.r, c.g, c.b, 1 - smooth(-30, -55, z)); }
    for(let iz = 0; iz < NZ; iz++) for(let ix = 0; ix < NX; ix++){ const a = iz * (NX + 1) + ix, b = a + 1, d = a + NX + 1, e = d + 1; I.push(a, d, b, b, d, e); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute("color", new THREE.Float32BufferAttribute(C, 4)); ge.setIndex(I); ge.computeVertexNormals();
    const m = new THREE.Mesh(ge, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true })); m.renderOrder = -1; g.add(m); }

  const k = new Kaupas(101); k.j = 0.04;
  /* ---------- akmenys, nuskendę daiktai, plekšnės ---------- */
  const AKM = [0x8f9488, 0x7d8377, 0xa09a8a, 0x6f7a72];
  const akmuo = (x, z, rr, dumb) => { const y = h(x, z); k.s(rr, AKM[Math.floor(r() * 4)], x, y + rr * 0.22, z, 1.25 + r() * 0.3, 0.62 + r() * 0.2, 1.0 + r() * 0.3, 1); if(dumb) k.s(rr * 0.82, 0x4f7f4a, x - rr * 0.1, y + rr * 0.42, z, 1.2, 0.42, 1.0, 1); };
  for(let i = 0; i < 34; i++){ const x = -30 + r() * 60, z = -2.6 - r() * 15; akmuo(x, z, 0.35 + r() * 0.75, r() < 0.45); }
  for(const [x, z, rr] of [[-7.3, -1.2, 0.7], [-4.4, 1.6, 0.4], [4.9, 1.2, 0.55], [9.3, 0.3, 0.8], [12.2, -1.5, 0.6], [-10.5, 0.8, 0.9], [6.6, -1.9, 0.38], [-2.9, -2.2, 0.5]]) akmuo(x, z, rr, r() < 0.5);
  for(let a = 0; a < 9; a++){ const u = a / 9 * PI * 2; akmuo(LX + Math.cos(u) * (2.0 + r() * 0.8), LZ + Math.sin(u) * (2.0 + r() * 0.8), 0.6 + r() * 0.5, r() < 0.6); }      /* akmenys aplink švyturio pamatą */
  k.b(0.75, 0.5, 0.62, 0x7a5a36, 4.4, h(4.4, -2.8) + 0.18, -2.8, 0.5, 0.18); k.b(0.78, 0.06, 0.07, 0x5b4226, 4.4, h(4.4, -2.8) + 0.3, -2.48, 0.5, 0.18);   /* dėžė */
  k.add(TORS, -8.8, h(-8.8, -2.4) + 0.12, -2.4, 0.36, 0.36, 0.36, 0x1c1f26, PI / 2 - 0.2);                                                                 /* padanga */
  k.c(0.3, 0.3, 0.85, 0x6b4a2a, 10.4, h(10.4, -3.4) + 0.3, -3.4, 10, 0, 0.5, 1.4); k.c(0.31, 0.31, 0.07, 0x3a3f47, 10.2, h(10.4, -3.4) + 0.33, -3.3, 10, 0, 0.5, 1.4);
  for(const [x, z, ry] of [[-3.6, 2.4, 0.4], [7.2, 1.9, -0.9]]){ const y = h(x, z) + 0.05; k.s(0.34, 0xb9a57c, x, y, z, 1.35, 0.14, 0.95, 1); k.s(0.06, 0x8a7550, x + 0.12, y + 0.04, z + 0.1, 1, 0.5, 1, 0); k.s(0.05, 0x8a7550, x - 0.15, y + 0.04, z - 0.08, 1, 0.5, 1, 0); k.s(0.03, 0x16202e, x + 0.3, y + 0.05, z + 0.06, 1, 1, 1, 0); k.s(0.03, 0x16202e, x + 0.3, y + 0.05, z - 0.06, 1, 1, 1, 0); k.prism(0.26, 0.03, 0.3, 0xa8946c, x - 0.52, y - 0.02, z, 0); }
  /* ---------- molas ant polių ---------- */
  const MX0 = -47, MX1 = -7.15, MC = (MX0 + MX1) / 2, ML = MX1 - MX0;
  k.b(ML, 0.3, 2.9, 0xc2c0b6, MC, 1.15, -9); k.b(ML, 0.1, 0.14, 0xa3a197, MC, 1.27, -7.6); k.b(ML, 0.1, 0.14, 0xa3a197, MC, 1.27, -10.4);
  k.b(ML, 0.24, 0.26, 0x5b4632, MC, 0.88, -8); k.b(ML, 0.24, 0.26, 0x5b4632, MC, 0.88, -10);
  for(let x = -45.4, i = 0; x < -8; x += 3.6, i++) for(const z of [-10, -8]){
    k.c(0.18, 0.17, 1.0 - DUGNAS + 0.5, 0x5b4632, x, DUGNAS - 0.5, z, 8); k.c(0.2, 0.2, 1.5, 0x4f7f4a, x, -1.45, z, 8); k.c(0.21, 0.2, 1.3, 0x2c3b3c, x, -2.9, z, 8);
    if(z === -8 && x < -9) k.b(3.75, 0.09, 0.09, 0x6b5338, x + 1.8, 0.42, -7.95, 0, i % 2 ? 0.17 : -0.17);
  }
  for(let x = -46.5; x <= -7.4; x += 1.95) k.c(0.035, 0.035, 0.95, 0xe6ebf0, x, 1.3, -10.3, 5);
  k.b(ML - 0.4, 0.045, 0.045, 0xe6ebf0, MC, 2.24, -10.3); k.b(ML - 0.4, 0.035, 0.035, 0xe6ebf0, MC, 1.8, -10.3);
  const zib = [];
  for(const x of [-12.5, -24, -36]){ k.c(0.055, 0.04, 2.7, 0x26355a, x, 1.3, -10.05, 6); k.b(0.55, 0.05, 0.05, 0x26355a, x + 0.25, 3.98, -10.05); k.b(0.26, 0.08, 0.16, 0x26355a, x + 0.48, 3.93, -10.05); zib.push([x + 0.48, 3.86, -10.05]); }
  for(const x of [-8.4, -13.2, -18.4, -27]){ k.c(0.13, 0.1, 0.3, 0x26355a, x, 1.3, -7.95, 8); k.c(0.17, 0.17, 0.07, 0x26355a, x, 1.6, -7.95, 8); }
  for(const s of [-0.19, 0.19]) k.c(0.028, 0.028, 2.9, 0x8a96a6, -10.2 + s, -1.3, -7.52, 5); for(let y = -1.0; y < 1.2; y += 0.42) k.b(0.38, 0.035, 0.035, 0x8a96a6, -10.2, y, -7.52);   /* kopėčios */
  for(const x of [-11.9, -15.6, -21]) k.add(TORS, x, 0.72, -7.5, 0.25, 0.25, 0.25, 0x1c1f26);                                                               /* padangos-atmušos */
  k.b(0.62, 0.36, 0.44, 0x2a8fc4, -16.3, 1.48, -8.9, 0.1); k.b(0.62, 0.36, 0.44, 0xff8a1f, -16.25, 1.84, -8.92, 0.3); k.b(0.62, 0.36, 0.44, 0x2a8fc4, -15.5, 1.48, -9.15, -0.3);   /* žuvų dėžės */
  k.add(TORS, -14.1, 1.38, -8.5, 0.24, 0.24, 0.24, 0xdcc79a, PI / 2); k.add(TORS, -14.1, 1.5, -8.5, 0.2, 0.2, 0.2, 0xdcc79a, PI / 2);                      /* virvės ritė */
  /* ---------- švyturys ---------- */
  k.c(1.6, 1.48, 1.25 - DUGNAS + 0.5, 0xc2c0b6, LX, DUGNAS - 0.5, LZ, 14); k.c(1.56, 1.52, 1.7, 0x86957f, LX, -1.6, LZ, 14); k.c(1.6, 1.56, 1.6, 0x55665c, LX, -3.2, LZ, 14);
  k.c(1.8, 1.8, 0.2, 0xa3a197, LX, 1.25, LZ, 14);
  for(let a = 0; a < 12; a++){ const u = a / 12 * PI * 2; k.c(0.03, 0.03, 0.85, 0xe6ebf0, LX + Math.cos(u) * 1.7, 1.45, LZ + Math.sin(u) * 1.7, 5); }
  k.add(TORT, LX, 2.3, LZ, 1.7, 1.7, 1.7, 0xe6ebf0, PI / 2); k.add(TORT, LX, 1.9, LZ, 1.7, 1.7, 1.7, 0xe6ebf0, PI / 2);
  const TR = y => 1.0 - (y - 1.45) * 0.0446;
  for(let i = 0; i < 5; i++){ const y = 1.45 + i * 1.66; k.c(TR(y), TR(y + 1.66), 1.66, i % 2 ? 0xf8f5ec : 0xd9402f, LX, y, LZ, 12); }
  k.b(0.52, 1.0, 0.08, 0x1f6f78, LX, 1.95, LZ + 0.96); k.b(0.62, 0.08, 0.1, 0xf8f5ec, LX, 2.48, LZ + 0.96); k.b(0.9, 0.12, 0.45, 0xa3a197, LX, 1.5, LZ + 1.15); k.s(0.03, 0xffd23f, LX + 0.17, 1.95, LZ + 1.01, 1, 1, 1, 0);
  for(const y of [4.5, 7.2]){ k.b(0.24, 0.38, 0.08, 0x26355a, LX, y, LZ + TR(y) - 0.01); k.b(0.32, 0.05, 0.1, 0xf8f5ec, LX, y - 0.22, LZ + TR(y)); }
  k.c(1.02, 1.02, 0.13, 0x26355a, LX, 9.75, LZ, 12); k.c(0.75, 1.0, 0.16, 0x26355a, LX, 9.6, LZ, 12);
  for(let a = 0; a < 10; a++){ const u = a / 10 * PI * 2; k.c(0.02, 0.02, 0.6, 0x26355a, LX + Math.cos(u) * 0.96, 9.88, LZ + Math.sin(u) * 0.96, 4); }
  k.add(TORT, LX, 10.48, LZ, 0.96, 0.96, 0.96, 0x26355a, PI / 2);
  k.c(0.56, 0.56, 0.22, 0xf8f5ec, LX, 9.88, LZ, 10); for(let a = 0; a < 6; a++){ const u = a / 6 * PI * 2 + 0.26; k.b(0.045, 0.86, 0.045, 0x26355a, LX + Math.cos(u) * 0.5, 10.53, LZ + Math.sin(u) * 0.5); }
  k.c(0.62, 0.62, 0.08, 0x26355a, LX, 10.94, LZ, 10); k.k(0.7, 0.62, 0xd9402f, LX, 11.0, LZ, 10); k.s(0.09, 0x26355a, LX, 11.66, LZ, 1, 1, 1, 1); k.c(0.012, 0.012, 0.5, 0x26355a, LX, 11.7, LZ, 4);
  /* ---------- tolimas krantas: kopos su pušynu ---------- */
  k.j = 0.03;
  for(let x = -176; x <= 176; x += 6){ k.k(9 + r() * 5, 1.3 + r() * 1.3, r() < 0.5 ? 0xf6ecd0 : 0xf0e3c0, x + r() * 3, 0, -137 - r() * 3, 7); }
  for(let x = -170; x <= 170; x += 2.1){ if(x > 40 && x < 78) continue; const hh = 1.5 + r() * 1.3; k.k(0.7 + r() * 0.4, hh, r() < 0.5 ? 0x8fb3a3 : 0x7fa898, x + r(), 1.0 + r() * 0.7, -140 - r() * 2, 5); }
  g.add(mesh(k));

  /* ---------- švyturio žibintas, žibintų lemputės ---------- */
  const stik = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.86, 12), bas(0xfff1a8, { transparent: true, opacity: 0.9 })); stik.position.set(LX, 10.53, LZ); g.add(stik);
  const blyk = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 8), bas(0xfff6c8, { transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending })); blyk.position.copy(stik.position); g.add(blyk);
  const lmpG = new THREE.SphereGeometry(0.1, 8, 6); for(const p of zib){ const l = new THREE.Mesh(lmpG, bas(0xfff1a8)); l.position.set(p[0], p[1], p[2]); g.add(l); }
  /* ---------- saulė ir debesys ---------- */
  const saule = new THREE.Mesh(new THREE.CircleGeometry(3.6, 28), bas(0xfffbe6, { fog: false })); saule.position.set(30, 27, -146); g.add(saule);
  const aur = new THREE.Mesh(new THREE.CircleGeometry(9, 28), bas(0xfff3c8, { transparent: true, opacity: 0.3, depthWrite: false, fog: false })); aur.position.set(30, 27, -146.5); g.add(aur);
  const deb = [], debM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  for(let i = 0; i < 9; i++){ const q = new Kaupas(200 + i); q.j = 0; const nn = 4 + Math.floor(r() * 3), rr = 2.6 + r() * 1.8;
    q.s(rr * 0.8, 0xe9f1f8, 0, -rr * 0.28, -0.5, nn * 0.5, 0.34, 0.8, 2);
    for(let a = 0; a < nn; a++){ const u = a / (nn - 1) - 0.5; q.s(rr * (0.62 + (0.5 - Math.abs(u)) * 0.7 + r() * 0.15), 0xffffff, u * nn * rr * 0.72, (0.5 - Math.abs(u)) * rr * 0.45, r(), 1.25, 0.72, 0.8, 2); }
    const m = new THREE.Mesh(q.geom(), debM); m.position.set(-110 + i * 26 + r() * 10, 17 + (i * 7 % 17) + r() * 3, -112 - r() * 26); g.add(m); deb.push(m); }
  /* ---------- burlaivis tolumoje, prišvartuota valtelė, plūduras ---------- */
  const burl = new THREE.Group(); { const q = new Kaupas(301); q.b(6, 1.0, 1.6, 0xf8f5ec, 0, 0.4, 0); q.prism(1.6, 1.0, 1.6, 0xf8f5ec, 3.8, -0.1, 0, 0); q.b(6.2, 0.16, 1.7, 0x2a6fb0, 0, 0.95, 0); q.c(0.09, 0.07, 8.5, 0x8a6a48, 0.4, 0.9, 0, 5); burl.add(mesh(q));
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute([0.55, 1.6, 0, 0.55, 9.2, 0, -3.4, 1.6, 0, 0.7, 1.9, 0, 0.7, 8.6, 0, 3.6, 1.9, 0], 3)); const sm = new THREE.Mesh(sg, bas(0xfffdf5, { side: THREE.DoubleSide })); burl.add(sm); }
  burl.position.set(-34, 0, -64); g.add(burl);
  const valt = new THREE.Group(); { const q = new Kaupas(311); q.j = 0.03; const X = [-1.35, -1.1, 0, 0.9, 1.45], B = [0.4, 0.5, 0.56, 0.4, 0], T = [0.42, 0.4, 0.38, 0.44, 0.52];
    for(const s of [1, -1]){ const zd = X.map((x, i) => [[x, -0.16, 0], [x, -0.08, B[i] * 0.7 * s], [x, T[i] - 0.1, B[i] * s], [x, T[i], B[i] * 1.03 * s], [x, T[i], B[i] * 0.9 * s], [x, 0.0, B[i] * 0.6 * s], [x, -0.04, 0]]);
      juosta(q, zd, 0, 1, 0x2f8f6b); juosta(q, zd, 1, 2, 0x2f8f6b); juosta(q, zd, 2, 3, 0xf8f5ec); juosta(q, zd, 3, 4, 0xf8f5ec); juosta(q, zd, 4, 5, 0xcfa873); juosta(q, zd, 5, 6, 0xb98f5c);
      veduokle(q, [[X[0], T[0], 0], [X[0], T[0], B[0] * 1.03 * s], [X[0], -0.08, B[0] * 0.7 * s], [X[0], -0.16, 0]], 0x2f8f6b); }
    q.b(0.16, 0.05, 1.0, 0xcfa873, -0.5, 0.3, 0); q.b(0.16, 0.05, 0.84, 0xcfa873, 0.55, 0.32, 0); q.b(1.5, 0.04, 0.05, 0xb98f5c, 0.1, 0.44, 0.3, 0.12);
    valt.add(mesh(q)); }
  valt.position.set(-14.6, 0, -6.3); g.add(valt);
  const plud = mesh((() => { const q = new Kaupas(321); q.s(0.22, 0xff5a2a, 0, 0, 0, 1, 0.9, 1, 1); q.c(0.02, 0.02, 0.4, 0x26355a, 0, 0.15, 0, 4); q.s(0.05, 0xffd23f, 0, 0.58, 0, 1, 1, 1, 0); return q; })()); plud.position.set(-3.2, 0, -5.2); g.add(plud);
  /* ---------- žuvėdros ---------- */
  const zv = [[LX, 11.9, LZ, 4.2, 2.6, 0.55, 0], [3, 8.6, -15, 17, 5, 0.3, 2], [-15, 6.2, -12, 7.5, 3, -0.42, 4]].map(p => { const z = kurkZuvedra(); g.add(z.g); return { z, p }; });
  for(const [x, ry] of [[-13.2, 0.5], [-27, -2.2]]){ const q = new Kaupas(331); q.j = 0.015; q.s(0.16, 0xfbfaf5, 0, 0.16, 0, 1.6, 0.85, 0.9, 1); q.s(0.09, 0xfbfaf5, 0.2, 0.36, 0, 1, 1, 1, 1); q.k(0.03, 0.12, 0xffb020, 0.27, 0.35, 0, 5, 0, 0, -PI / 2); q.b(0.3, 0.07, 0.2, 0xcfd6de, -0.08, 0.2, 0); q.b(0.14, 0.03, 0.1, 0x2b3444, -0.3, 0.18, 0);
    const m = mesh(q); m.position.set(x, 1.67, -7.95); m.rotation.y = ry; g.add(m); }
  /* ---------- dumbliai (linguoja) ---------- */
  const dumb = [];
  const DV = [[-7.6, -1.5], [-10.2, 0.4], [-5.2, -3.2], [-12.6, -3.8], [4.6, -3.4], [8.4, -1.2], [11.6, -2.6], [13.4, -4.6], [-2.6, -3.0], [6.2, 2.2], [-17, -5], [16.5, -3.2], [LX - 2.2, LZ + 1.4], [LX + 2.1, LZ + 1.8], [-22, -8.4], [20, -7], [-9.4, -7.4], [2.2, -6.2]];
  DV.forEach(([x, z], i) => { const q = new Kaupas(400 + i); q.j = 0.08; const nn = 5 + Math.floor(r() * 4), rud = r() < 0.35;
    for(let a = 0; a < nn; a++){ const hh = 0.7 + r() * 1.7, dx = (r() - 0.5) * 0.7, dz = (r() - 0.5) * 0.5, ln = (r() - 0.5) * 0.5, col = rud ? (r() < 0.5 ? 0x8a7a34 : 0x6f6a2c) : (r() < 0.5 ? 0x3f8a4a : 0x5c9a3e);
      q.b(0.1, hh * 0.55, 0.03, col, dx, hh * 0.27, dz, r() * 3, ln * 0.5); q.b(0.075, hh * 0.5, 0.03, col, dx - Math.sin(ln * 0.5) * hh * 0.3 - Math.sin(ln) * hh * 0.2, hh * 0.72, dz, r() * 3, ln); }
    const m = mesh(q); m.position.set(x, h(x, z) - 0.03, z); g.add(m); dumb.push({ m, f: r() * 6 }); });
  /* ---------- žuvys ---------- */
  const gS = zuviesGeo(0x4f7fa6, 0xd6e2ec, 0x88a4bd), gM = zuviesGeo(0x6f6f42, 0xd9d2b0, 0x8a8456);
  jud.push(kurkBuri(g, gS, 18, 0.4, { seed: 11, ilg: 5.5, auk: 1.6, gyl: 2.2, plotis: 60, v: 1.5, y: -4.6, z: -4.6, bang: 0.9 }));
  jud.push(kurkBuri(g, gS, 24, 0.3, { seed: 12, ilg: 7, auk: 1.8, gyl: 3, plotis: 70, v: -1.15, y: -8.2, z: -9.5, faze: 20, bang: 0.7 }));
  jud.push(kurkBuri(g, gS, 12, 0.34, { seed: 14, ilg: 4, auk: 1.2, gyl: 2, plotis: 52, v: 1.9, y: -2.4, z: -6.5, faze: 44, bang: 0.5 }));
  jud.push(kurkBuri(g, gM, 3, 0.95, { seed: 13, ilg: 7, auk: 0.6, gyl: 2.4, plotis: 64, v: 0.55, y: -11.5, z: -4.4, faze: 31, bang: 0.25 }));
  /* ---------- medūzos ---------- */
  const med = [[-9.5, -5.2, -6.5], [5.2, -7.8, -7.5], [12.5, -3.6, -6]].map((p, i) => { const m = kurkMeduza(); m.g.position.set(p[0], p[1], p[2]); m.g.scale.setScalar(0.8 + i * 0.25); g.add(m.g); return { m, p, f: i * 2.1 }; });
  /* ---------- gintaras ---------- */
  const gint = [], gG = new THREE.OctahedronGeometry(0.15), sG = new THREE.CircleGeometry(0.2, 10);
  for(const [x, z] of [[-6.1, 1.2], [-4.2, -0.9], [-2.6, 1.9], [4.0, 0.4], [5.9, 2.3], [8.1, 0.9], [10.8, 1.6], [-9.2, 1.8]]){
    const a = new THREE.Mesh(gG, bas(r() < 0.5 ? 0xffa51f : 0xffc04a)); a.position.set(x, h(x, z) + 0.1, z); a.rotation.set(r() * 3, r() * 3, r() * 3); a.scale.set(1.2, 0.7, 0.9); g.add(a);
    const s = new THREE.Mesh(sG, bas(0xffe9a8, { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(x, h(x, z) + 0.16, z + 0.12); g.add(s); gint.push({ s, f: r() * 6 }); }
  /* ---------- šviesos stulpai po vandeniu ---------- */
  const stulp = [];
  for(const [x, z, w] of [[-10.5, -5, 1.8], [-6.2, -3.5, 1.2], [-2.8, -6, 2.2], [3.4, -4, 1.4], [7.2, -6.5, 2.0], [11.8, -3, 1.3], [16, -6, 1.9]]){
    const ge = new THREE.PlaneGeometry(w, 12.5, 1, 5); ge.translate(0, -6.25, 0); const P = ge.attributes.position, col = new Float32Array(P.count * 4);
    for(let i = 0; i < P.count; i++){ const u = 1 + P.getY(i) / 12.5; col[i * 4] = 0.9; col[i * 4 + 1] = 1; col[i * 4 + 2] = 0.95; col[i * 4 + 3] = Math.pow(u, 1.6); }
    ge.setAttribute("color", new THREE.BufferAttribute(col, 4));
    const m = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x, -0.05, z); m.rotation.z = 0.26; g.add(m); stulp.push({ m, x, f: r() * 6 }); }
  /* ---------- burbulai iš dugno ---------- */
  const burb = kurkDaleles(48); g.add(burb.obj); let bt = 0; const BV = [[-3.4, -2.6], [6.9, -3.3], [-11.2, -2.2]], bp = new THREE.Vector3();

  return { g, laivas: { x: 7.8, z: -1.2 }, tinklas: { x: 16, y: DUGNAS, z: -4 }, grandine: true,
    dangus: [0x5eaae6, 0xfdeed8], vanduo: [0x58b0b6, 0x0c3d52],
    sviesa: { hemi: [0xfff8ea, 0x6f8f9c, 1.2], sv: [0xfff0d6, 1.6, [-14, 26, 18]] },
    pavojus: nn => nn > 0 ? "vejas" : nn === 0 ? "banga" : "srove",
    atnaujink(t, dt){
      for(const f of jud) f(t);
      deb.forEach((m, i) => { m.position.x += dt * (0.5 + i * 0.05); if(m.position.x > 125) m.position.x = -125; });
      burl.position.x += dt * 0.25; if(burl.position.x > 80) burl.position.x = -80; burl.rotation.z = Math.sin(t * 0.8) * 0.02;
      valt.position.y = Math.sin(t * 1.4 + 1) * 0.05; valt.rotation.z = Math.sin(t * 1.1) * 0.04; plud.position.y = Math.sin(t * 1.7) * 0.06; plud.rotation.z = Math.sin(t * 1.3) * 0.12;
      zv.forEach(({ z, p }, i) => { const u = t * p[5] + p[6]; z.g.position.set(p[0] + Math.cos(u) * p[3], p[1] + Math.sin(u * 2.3) * 0.5, p[2] + Math.sin(u) * p[4]);
        const kr = p[5] > 0 ? 1 : -1; z.g.rotation.y = Math.atan2(-Math.cos(u) * p[4] * kr, -Math.sin(u) * p[3] * kr); z.g.rotation.z = 0.25 * kr; z.mosuok(t * 6.5 + i * 2, 0.6 + 0.4 * Math.sin(t * 0.7 + i)); });
      dumb.forEach(o => { o.m.rotation.z = Math.sin(t * 0.9 + o.f) * 0.11; o.m.rotation.x = Math.sin(t * 0.7 + o.f * 1.7) * 0.07; });
      med.forEach(o => { const u = (Math.sin(t * 1.6 + o.f) + 1) / 2; o.m.kup.scale.set(1 + u * 0.14, 1 - u * 0.2, 1 + u * 0.14); o.m.ct.scale.set(1 + u * 0.14, 1 + u * 0.3, 1 + u * 0.14); o.m.g.position.y = o.p[1] + Math.sin(t * 0.22 + o.f) * 1.3; o.m.g.position.x = o.p[0] + Math.sin(t * 0.13 + o.f) * 1.6; o.m.g.rotation.z = Math.sin(t * 0.3 + o.f) * 0.2; });
      gint.forEach(o => { const u = Math.max(0, Math.sin(t * 1.3 + o.f)); o.s.material.opacity = Math.pow(u, 6) * 0.9; o.s.scale.setScalar(0.6 + Math.pow(u, 6) * 0.9); });
      stulp.forEach(o => { o.m.material.opacity = 0.11 + Math.sin(t * 0.6 + o.f) * 0.06; o.m.position.x = o.x + Math.sin(t * 0.25 + o.f) * 0.7; });
      const bu = (Math.sin(t * 1.9) + 1) / 2; blyk.material.opacity = 0.18 + 0.5 * Math.pow(bu, 4); blyk.scale.setScalar(0.9 + Math.pow(bu, 4) * 0.9);
      bt -= dt; if(bt < 0){ bt = 0.35 + Math.random() * 0.5; const v = BV[Math.floor(Math.random() * BV.length)]; burb.spjauk(bp.set(v[0], h(v[0], v[1]) + 0.1, v[1]), { n: 1 + Math.floor(Math.random() * 2), sp: [0xe8fbff, 0xcff4ff], v: 0.2, auk: 1.5, g: -0.5, dyd: 0.1, gyv: 5, aug: 0.6, skl: 0.2 }); }
      burb.kadras(dt);
    } };
}
