/* Gelmių dronas – 6 vieta: NUSKENDĘS LAIVAS (vėlyva popietė, šilta šviesa).
   Po tyrimų laivu ant dugno guli senas medinis burlaivis (~17 m, didesnis už tyrimų laivą): pasviręs, su skyle šone, nulūžusiu stiebu,
   suplyšusia bure; šalia – lobių skrynia su auksu, statinės, ąsočiai, patranka, inkaras. Kairėje – lygus smėlis sonaro tinkleliui
   (koordinačių plokštumai), už jo – rudadumblių miškas. Plaukioja žuvų būriai, raja, tolumoje – ryklys. Virš vandens: tolimas krovininis laivas. */
import { THREE, Kaupas, rnd, triuksmas, smooth } from "../lipdymas.js";
import { DUGNAS } from "../pasaulis.js";
import { mesh, bas, juosta, veduokle } from "../modeliai.js";
import { PI, TORS, zuviesGeo, kurkBuri, kurkZuvedra, dugnoTinklas, sviesosStulpai, debesys, burbulai, akmuo } from "./bendra.js";
import { kurkRadini, inkaras } from "../radiniai.js";

const GX = -13, GZ = -1.5;                                  /* sonaro tinklelio centras */
const MED = 0x6b4a2e, MED2 = 0x7a5636, TAMS = 0x3d2c1e, VID = 0x1c1410;

function kurkRykli(){
  const g = new THREE.Group(), k = new Kaupas(171); k.j = 0.02;
  k.s(0.42, 0x6f8798, 0, 0, 0, 3.0, 0.85, 0.75, 2); k.s(0.38, 0xe6edf2, 0.1, -0.1, 0, 2.7, 0.62, 0.7, 1); k.k(0.22, 0.55, 0x6f8798, 1.1, 0.02, 0, 6, 0, 0, -PI / 2);
  veduokle(k, [[0.0, 0.3, 0], [-0.5, 0.3, 0], [-0.42, 0.9, 0]], 0x5f7788);
  for(const s of [1, -1]){ veduokle(k, [[0.3, -0.15, 0.25 * s], [-0.15, -0.2, 0.3 * s], [-0.25, -0.45, 0.9 * s]], 0x5f7788); k.s(0.035, 0x0c1420, 0.95, 0.08, 0.2 * s, 1, 1, 0.5, 0); }
  g.add(mesh(k));
  const uod = new THREE.Group(); uod.position.set(-1.2, 0, 0); const q = new Kaupas(173); veduokle(q, [[0.1, 0, 0], [-0.6, 0.8, 0], [-0.3, 0, 0]], 0x5f7788); veduokle(q, [[0.1, 0, 0], [-0.3, 0, 0], [-0.45, -0.45, 0]], 0x5f7788); uod.add(mesh(q)); g.add(uod);
  return { g, plauk(t){ uod.rotation.y = Math.sin(t * 3) * 0.45; g.rotation.y = g.userData.ry + Math.sin(t * 3 + 1.4) * 0.06; } };
}
function kurkRaja(){
  const g = new THREE.Group(), k = new Kaupas(175); k.j = 0.02;
  k.s(0.3, 0x9a8a6a, 0.05, 0.02, 0, 1.9, 0.3, 0.8, 1); k.b(1.1, 0.03, 0.03, 0x7a6c52, -1.0, 0.02, 0); for(const s of [1, -1]) k.s(0.03, 0x0c1420, 0.42, 0.09, 0.12 * s, 1, 1, 1, 0);
  g.add(mesh(k));
  const sp = s => { const w = new THREE.Group(), q = new Kaupas(177); q.j = 0.02; veduokle(q, [[0.6, 0, 0], [-0.05, 0, 0.85 * s], [-0.5, 0, 0]], 0x9a8a6a); veduokle(q, [[0.3, 0.012, 0.1 * s], [0.02, 0.012, 0.45 * s], [-0.15, 0.012, 0.15 * s]], 0xb5a684); w.add(mesh(q)); g.add(w); return w; };
  const a = sp(1), b = sp(-1);
  return { g, plauk(t){ const u = Math.sin(t * 2.6) * 0.4; a.rotation.x = -u; b.rotation.x = u; } };
}

export function kurkLaivoVieta(){
  const g = new THREE.Group(), r = rnd(1212), n = triuksmas(73), jud = [];
  const h = (x, z) => { const w = smooth(2.2, 5.5, Math.hypot(x - 0.7, z * 1.3)) * smooth(7.6, 10.5, Math.max(Math.abs(x - GX), Math.abs(z - GZ)));
    return DUGNAS + w * ((n(x * 0.16, z * 0.16) - 0.5) * 1.0 + (n(x * 0.5 + 9, z * 0.5) - 0.5) * 0.3 + Math.sin(x * 1.8 + n(x * 0.3, z * 0.3) * 5) * 0.045) + Math.min(2.2, Math.pow(Math.max(0, -z - 14), 2) * 0.007); };
  const c2 = new THREE.Color();
  dugnoTinklas(g, h, (x, z, y, c) => { c.setHex(0xdcc99c); c2.setHex(0xbfa97c); c.lerp(c2, n(x * 0.35 + 3, z * 0.35) * 0.9); c2.setHex(0x4a94a4); c.lerp(c2, smooth(-9, -46, z) * 0.96); });

  const k = new Kaupas(611); k.j = 0.04;
  /* ---------- akmenys, statinės, ąsočiai, patranka, inkaras ---------- */
  const AK = [0x8a8f84, 0x777d72, 0x9a9484];
  for(let i = 0; i < 26; i++){ const x = -30 + r() * 62, z = -9.5 - r() * 9; akmuo(k, r, h, x, z, 0.4 + r() * 0.9, AK, r() < 0.5 ? 0x4f7f4a : null); }
  for(const [x, z, rr] of [[-4.6, 1.9, 0.45], [4.9, 1.3, 0.5], [13.2, 1.4, 0.7], [15.5, -2.2, 0.9], [-3.3, -3.6, 0.5]]) akmuo(k, r, h, x, z, rr, AK, null);
  const statine = (x, z, guli, ry) => { const y = h(x, z); if(guli){ k.c(0.34, 0.34, 0.85, MED2, x, y + 0.32, z, 10, 0, ry, 1.5); k.c(0.36, 0.36, 0.07, 0x3a3f47, x, y + 0.32, z, 10, 0, ry, 1.5); }
    else { k.c(0.3, 0.34, 0.45, MED2, x, y - 0.05, z, 10); k.c(0.34, 0.3, 0.45, MED2, x, y + 0.4, z, 10); k.c(0.35, 0.35, 0.06, 0x3a3f47, x, y + 0.14, z, 10); k.c(0.35, 0.35, 0.06, 0x3a3f47, x, y + 0.6, z, 10); k.c(0.27, 0.27, 0.03, TAMS, x, y + 0.85, z, 10); } };
  statine(6.9, -2.4, false); statine(7.7, -2.9, true, 0.6); statine(10.4, -2.2, true, -0.4); statine(-4.4, -2.9, false);
  for(const [x, z, rz] of [[8.6, 1.5, 1.1], [12.7, 0.6, -1.25], [5.6, -0.6, 0.2], [-6.2, 2.4, 1.3]]){ const y = h(x, z) + 0.3, M = new THREE.Matrix4().makeRotationZ(rz).setPosition(x, y, z); k.at(M); k.s(0.27, 0xb5673a, 0, 0, 0, 1, 1.35, 1, 1); k.c(0.1, 0.12, 0.24, 0xb5673a, 0, 0.3, 0, 7); k.c(0.14, 0.14, 0.05, 0x9a5530, 0, 0.52, 0, 7); k.at(null); }
  { const y = h(12.6, -3.6) + 0.24; k.c(0.21, 0.15, 1.6, 0x2f343c, 11.9, y, -3.9, 9, 0, 0.5, -1.5); k.c(0.23, 0.23, 0.1, 0x3d434c, 11.95, y, -3.88, 9, 0, 0.5, -1.5); k.c(0.19, 0.19, 0.08, 0x3d434c, 12.6, y + 0.04, -3.55, 9, 0, 0.5, -1.5); k.s(0.16, 0x2f343c, 11.85, y, -3.93, 1, 1, 1, 1); }
  { const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(1.2, 0.5, 0.5)).scale(new THREE.Vector3(2.2, 2.2, 2.2)).setPosition(16.2, h(16.2, -4.6) + 0.45, -4.6); k.at(M); inkaras(k, 0x4a5568, 0x9a5a3a); k.at(null); }
  /* aukso monetos ant smėlio (prie skrynios) */
  g.add(mesh(k));
  const auks = new Kaupas(613); auks.j = 0; for(let a = 0; a < 16; a++){ const x = 4.0 + r() * 2.6, z = -4.2 + r() * 1.6; auks.c(0.09, 0.09, 0.025, a % 3 ? 0xffd23f : 0xffe98a, x, h(x, z) + 0.02, z, 8, (r() - 0.5) * 0.5, 0, (r() - 0.5) * 0.5); }
  g.add(new THREE.Mesh(auks.geom(), new THREE.MeshBasicMaterial({ vertexColors: true })));
  const skr = kurkRadini(9); skr.g.scale.setScalar(1.35); skr.g.position.set(4.7, h(4.7, -3.5) + 0.52, -3.5); skr.g.rotation.y = 0.35; g.add(skr.g);
  const zyb = [], zG = new THREE.CircleGeometry(0.16, 8); for(let a = 0; a < 6; a++){ const m = new THREE.Mesh(zG, bas(0xfff6c8, { transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(4.1 + r() * 2.2, h(4.7, -3.5) + 0.3 + r() * 0.8, -3.2 + r() * 0.5); g.add(m); zyb.push({ m, f: r() * 6 }); }

  /* ---------- nuskendęs burlaivis ---------- */
  const wg = new THREE.Group(); wg.position.set(9.3, DUGNAS - 0.55, -7.4); wg.rotation.order = "YXZ"; wg.rotation.y = -0.2; wg.rotation.x = 0.3; g.add(wg);
  const q = new Kaupas(621); q.j = 0.05;
  const X = [-8.3, -7.7, -6.0, -5.9, -3.0, 0, 3.0, 5.5, 5.6, 7.3, 8.4], B = [1.5, 2.0, 2.3, 2.3, 2.5, 2.5, 2.3, 1.75, 1.7, 0.9, 0.0], Dk = [4.3, 4.3, 4.2, 2.8, 2.7, 2.6, 2.7, 2.8, 3.5, 3.6, 3.9], Kl = [0.5, 0.1, 0, 0, 0, 0, 0, 0.1, 0.1, 0.5, 1.6];
  for(const s of [1, -1]){
    const zd = X.map((x, i) => [[x, Kl[i], 0], [x, Kl[i] + 0.6, B[i] * 0.72 * s], [x, Dk[i] - 1.1, B[i] * s], [x, Dk[i] - 0.85, B[i] * 1.03 * s], [x, Dk[i], B[i] * 0.98 * s], [x, Dk[i] + 0.5, B[i] * 0.98 * s], [x, Dk[i] + 0.5, B[i] * 0.9 * s], [x, Dk[i], B[i] * 0.9 * s]]);
    const dalys = s > 0 ? [zd.slice(0, 5), zd.slice(5)] : [zd];                                   /* kameros pusėje – skylė tarp x = −3 ir 0 */
    juosta(q, zd, 0, 1, 0x4a3423);
    for(const d of dalys){ juosta(q, d, 1, 2, MED); juosta(q, d, 2, 3, TAMS); juosta(q, d, 3, 4, MED2); juosta(q, d, 4, 5, 0x5e4229); juosta(q, d, 5, 6, MED2); juosta(q, d, 6, 7, 0x4a3423);
      juosta(q, d.map(p => [[p[0][0], p[4][1], 0], [p[0][0], p[4][1], p[7][2]]]), 0, 1, 0x8a6a48); }
    veduokle(q, [[X[0], 2.4, 0], [X[0], Dk[0] + 0.5, 0], [X[0], Dk[0] + 0.5, B[0] * 0.98 * s], [X[0], Dk[0] - 1.1, B[0] * s], [X[0], Kl[0] + 0.6, B[0] * 0.72 * s], [X[0], Kl[0], 0]], MED);
  }
  q.b(2.9, 2.3, 4.5, VID, -1.5, 1.45, 0); for(const x of [-2.6, -1.5, -0.4]){ q.b(0.15, 2.0, 0.15, TAMS, x, 1.85, 2.42); q.b(0.15, 0.15, 1.2, TAMS, x, 2.72, 1.85); }     /* tamsus vidus ir šonkauliai skylėje */
  for(const z of [-0.85, 0, 0.85]){ q.b(0.06, 0.55, 0.46, VID, X[0] - 0.02, 3.5, z); q.b(0.08, 0.06, 0.56, 0xcfa873, X[0] - 0.03, 3.82, z); }                               /* laivagalio langai */
  q.b(0.16, 2.6, 0.75, 0x4a3423, X[0] - 0.2, 1.7, 0); q.b(0.26, 0.4, 0.26, 0x3a3f47, X[0] - 0.1, 5.05, 0); q.k(0.2, 0.25, 0x3a3f47, X[0] - 0.1, 5.25, 0, 5);                 /* vairas, žibintas */
  for(const [x, i] of [[1.5, 5], [4.0, 6], [-4.4, 3]]) q.b(0.5, 0.46, 0.08, VID, x, Dk[i] - 0.95, B[i] * 1.01 + 0.02);                                                       /* patrankų angos */
  for(let x = -8.0; x <= -6.1; x += 0.6) for(const s of [1, -1]) q.b(0.08, 0.5, 0.08, TAMS, x, 5.05, 1.6 * s + (x > -7 ? 0.5 * s : 0.1 * s));
  q.b(1.2, 0.14, 1.2, TAMS, 2.0, 2.72, 0); q.b(1.0, 0.04, 1.0, VID, 2.0, 2.8, 0);                                                                                           /* liukas */
  q.add(TORS, -6.9, 5.1, 0, 0.36, 0.36, 0.36, MED2, 0, PI / 2); q.c(0.05, 0.05, 0.9, TAMS, -6.9, 4.2, 0, 5); for(let a = 0; a < 4; a++) q.b(0.05, 0.9, 0.05, MED2, -6.9, 5.1, 0, 0, 0, a * PI / 4);   /* šturvalas */
  q.c(0.17, 0.15, 1.5, 0x5a4028, -7.2, 4.3, 0, 7); q.k(0.15, 0.3, 0x5a4028, -7.2, 5.8, 0, 5, 0, 0, 0.3);                                                                   /* bizanstiebio kelmas */
  q.c(0.25, 0.21, 2.4, 0x5a4028, 0.7, 2.6, 0, 8); q.k(0.21, 0.45, 0x5a4028, 0.7, 5.0, 0, 5, 0, 0, -0.4);                                                                    /* grotstiebio kelmas */
  q.c(0.2, 0.13, 7.6, 0x5a4028, 4.3, 2.7, 0, 8); q.b(0.14, 0.14, 4.8, 0x5a4028, 4.3, 7.7, 0); q.c(0.52, 0.44, 0.42, MED2, 4.3, 8.7, 0, 9); q.c(0.46, 0.46, 0.05, TAMS, 4.3, 8.7, 0, 9);   /* fokstiebis, rėja, „varnos lizdas“ */
  q.c(0.15, 0.09, 3.8, 0x5a4028, 7.7, 3.7, 0, 7, 0, 0, -1.12);                                                                                                           /* bugšpritas */
  for(let a = 0; a < 16; a++){ const i = 1 + Math.floor(r() * 8), x = X[i] + r() * (X[i + 1] - X[i]), s = r() < 0.6 ? 1 : -1; if(r() < 0.5) q.s(0.4 + r() * 0.3, r() < 0.5 ? 0x4f8a4a : 0x6a9a4a, x, Dk[i] + 0.04, (r() - 0.5) * B[i] * 1.4, 1.4, 0.16, 1.1, 1); else q.s(0.35 + r() * 0.3, 0x4f8a4a, x, Dk[i] - 0.4 - r() * 1.4, B[i] * 0.98 * s, 1.3, 0.9, 0.16, 1); }
  wg.add(mesh(q));
  /* nuvirtęs stiebas su rėja, suplyšusi burė, vimpelas */
  const stM = new THREE.MeshLambertMaterial({ color: 0x5a4028, flatShading: true }), nuv = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 9, 7), stM), kr = new THREE.Vector3(-0.42, -0.3, 0.86).normalize();
  nuv.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), kr); nuv.position.set(0.9, 3.0, 0.5).addScaledVector(kr, 4.4); wg.add(nuv);
  const reja = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 6), stM); reja.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.86, 0.1, 0.42).normalize()); reja.position.set(0.9, 3.0, 0.5).addScaledVector(kr, 6.4); wg.add(reja);
  const bG = new THREE.PlaneGeometry(4.4, 2.8, 8, 4); { const P = bG.attributes.position; for(let i = 0; i < P.count; i++){ if(P.getY(i) < -1.3) P.setY(i, -1.4 + ((i * 53) % 10) / 10 * 1.1); else if(P.getY(i) < -0.5 && i % 3 === 0) P.setY(i, P.getY(i) + 0.3); } bG.translate(0, -1.4, 0); bG.rotateY(PI / 2); }
  const bure = new THREE.Mesh(bG, new THREE.MeshLambertMaterial({ color: 0xc4cfae, transparent: true, opacity: 0.86, side: THREE.DoubleSide, flatShading: true })); bure.position.set(4.3, 7.62, 0); wg.add(bure);
  const vG = new THREE.BufferGeometry(); vG.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0.5, 0, -1.3, 0.2, 0], 3)); const vimp = new THREE.Mesh(vG, bas(0xc2604e, { side: THREE.DoubleSide })); vimp.position.set(4.3, 10.3, 0); wg.add(vimp);

  /* ---------- rudadumblių miškas už tinklelio ir dešinėje tolumoje ---------- */
  const dumb = [];
  const dumblis = (x, z, hh, i) => { const d = new Kaupas(640 + i); d.j = 0.07; const N = Math.round(hh / 0.7); let px = 0;
    for(let a = 0; a < N; a++){ const y = a * 0.7, nx = Math.sin(a * 0.9 + i) * 0.16; d.b(0.07, 0.75, 0.07, 0x6a7a2a, (px + nx) / 2, y + 0.35, 0, 0, Math.atan2(px - nx, 0.7)); const col = a % 2 ? 0x8a9a34 : 0x758a2c, s = a % 2 ? 1 : -1; d.b(0.62, 0.05, 0.2, col, nx + s * 0.34, y + 0.62, 0, 0, s * 0.5); d.s(0.06, 0xa8b44a, nx + s * 0.06, y + 0.5, 0.02, 1, 1, 1, 0); px = nx; }
    const m = mesh(d); m.position.set(x, h(x, z) - 0.1, z); g.add(m); dumb.push({ m, f: r() * 6 }); };
  for(let i = 0; i < 18; i++) dumblis(-25 + i * 1.05 + r() * 0.6, -10.6 - r() * 4.6, 5 + r() * 4.4, i);
  for(let i = 0; i < 6; i++) dumblis(19 + i * 1.3 + r() * 0.6, -9.4 - r() * 3, 4 + r() * 3.5, 30 + i);
  /* ---------- virš vandens: tolimas krovininis laivas, saulė, debesys, žuvėdros ---------- */
  const krov = new THREE.Group(); { const d = new Kaupas(661); d.j = 0.03; d.b(12, 1.3, 2.2, 0x34506e, 0, 0.5, 0); d.prism(2.2, 1.3, 2.2, 0x34506e, 7.1, -0.15, 0, 0); d.b(12.4, 0.2, 2.3, 0xb5523a, 0, -0.05, 0); d.b(2, 1.8, 2, 0xf6f3ea, -4.6, 2.0, 0); d.c(0.3, 0.3, 0.9, 0xd9402f, -4.9, 2.9, 0, 7);
    for(let a = 0; a < 6; a++) for(let b2 = 0; b2 < 1 + (a * 7 % 3); b2++) d.b(1.25, 0.6, 1.9, [0xd9402f, 0x2a8fc4, 0xffc61a, 0x4f9a58][(a + b2) % 4], -2.6 + a * 1.35, 1.45 + b2 * 0.62, 0); krov.add(mesh(d)); }
  krov.position.set(-42, 0, -124); g.add(krov);
  const saule = new THREE.Mesh(new THREE.CircleGeometry(3.4, 28), bas(0xffeeb8, { fog: false })); saule.position.set(26, 15, -146); g.add(saule);
  const aur = new THREE.Mesh(new THREE.CircleGeometry(9, 28), bas(0xffd98a, { transparent: true, opacity: 0.3, depthWrite: false, fog: false })); aur.position.set(26, 15, -146.5); g.add(aur);
  const deb = debesys(g, r, { n: 7, virs: 0xfff6ea, apac: 0xffd2a8, y0: 14, y1: 32, v: 0.4 });
  const zv = [[2, 8.5, -12, 14, 4, 0.3, 1], [-12, 6, -9, 6, 3, -0.4, 3]].map(p => { const z = kurkZuvedra(); g.add(z.g); return { z, p }; });
  /* ---------- gyvybė po vandeniu ---------- */
  jud.push(kurkBuri(g, zuviesGeo(0x5a7fa0, 0xdde6ee, 0x8fa6ba), 18, 0.36, { seed: 51, ilg: 6, auk: 1.6, gyl: 2, plotis: 60, v: 1.3, y: -7.6, z: -4.6, bang: 0.9 }));
  jud.push(kurkBuri(g, zuviesGeo(0xffd23f, 0xfff1a0, 0x26355a), 13, 0.3, { seed: 52, ilg: 5, auk: 1.4, gyl: 2.4, plotis: 66, v: -0.9, y: -4.2, z: -9.4, faze: 28, bang: 0.6 }));
  jud.push(kurkBuri(g, zuviesGeo(0x5a7fa0, 0xdde6ee, 0x8fa6ba), 12, 0.28, { seed: 53, ilg: 4, auk: 1, gyl: 2, plotis: 54, v: 1.0, y: -11.3, z: -3.4, faze: 12, bang: 0.3 }));
  const ryk = kurkRykli(); g.add(ryk.g); const raja = kurkRaja(); g.add(raja.g);
  const stulp = sviesosStulpai(g, [[-16, -5, 1.8], [-9, -3.4, 1.3], [-3, -6, 2.1], [3.6, -4, 1.4], [8, -9.5, 2.0], [12.5, -3, 1.3], [17, -6, 1.8]], { alfa: 0.14, sp: [1, 0.95, 0.8] });
  const burb = burbulai(g, [[8.4, DUGNAS + 2.4, -6.6], [11.4, DUGNAS + 2.2, -6.8], [4.7, DUGNAS + 1.0, -3.5]], { kas: 0.6 });

  return { g, laivas: { x: 7.8, z: -1.2 }, tinklas: { x: GX, y: DUGNAS, z: GZ }, grandine: true,
    dangus: [0x4585d2, 0xffe6bc], vanduo: [0x48aab8, 0x082a44],
    sviesa: { hemi: [0xfff2dc, 0x6a8296, 1.18], sv: [0xffe2b0, 1.55, [16, 17, 14]] },
    pavojus: nn => nn > 0 ? "vejas" : nn === 0 ? "banga" : "srove",
    atnaujink(t, dt){
      for(const f of jud) f(t); deb(t, dt); stulp(t); burb(t, dt); skr.atnaujink(0);
      dumb.forEach(o => { o.m.rotation.z = Math.sin(t * 0.7 + o.f) * 0.09; o.m.rotation.x = Math.sin(t * 0.5 + o.f * 1.7) * 0.05; });
      bure.rotation.z = Math.sin(t * 0.8) * 0.06; bure.rotation.x = Math.sin(t * 0.6) * 0.04; vimp.rotation.y = Math.sin(t * 2) * 0.5; vimp.scale.y = 1 + Math.sin(t * 3.4) * 0.2;
      zyb.forEach(o => { const u = Math.max(0, Math.sin(t * 1.5 + o.f)); o.m.material.opacity = Math.pow(u, 5); o.m.scale.setScalar(0.5 + Math.pow(u, 5)); });
      const kel = 90, rx = (((t * -0.8 + 20) % kel) + kel) % kel - kel / 2; ryk.g.position.set(rx, -6.2 + Math.sin(t * 0.17) * 1.6, -13.5); ryk.g.userData.ry = PI; ryk.plauk(t);
      const rj = ((t * 0.9 + 44) % 70) - 35; raja.g.position.set(rj, DUGNAS + 1.1 + Math.sin(t * 0.5) * 0.35, -3.1); raja.g.rotation.z = Math.cos(t * 0.5) * 0.12; raja.plauk(t);
      krov.position.x += dt * 0.2; if(krov.position.x > 90) krov.position.x = -90;
      zv.forEach(({ z, p }, i) => { const u = t * p[5] + p[6], kr2 = p[5] > 0 ? 1 : -1; z.g.position.set(p[0] + Math.cos(u) * p[3], p[1] + Math.sin(u * 2.3) * 0.5, p[2] + Math.sin(u) * p[4]); z.g.rotation.y = Math.atan2(-Math.cos(u) * p[4] * kr2, -Math.sin(u) * p[3] * kr2); z.g.rotation.z = 0.25 * kr2; z.mosuok(t * 6.5 + i * 2, 0.7); });
    } };
}
