/* Gelmių dronas – 4 vieta: POVANDENINIS VULKANAS (sutemos, oranžinis švytėjimas).
   Virš vandens: tolumoje rūkstanti vulkaninė sala su švytinčiu krateriu ir lavos srautais, bazalto stulpų uola prie pat vandens,
   violetiniai debesys su oranžine apačia. Po vandeniu: juodas bazalto dugnas su švytinčiais plyšiais, pagalvinė lava,
   karštosios versmės (kaminai su sieros apnašomis, burbulų ir dūmų stulpai), mažas povandeninis kūgis, aštuonkojis ant akmens, žuvų būriai. */
import { THREE, Kaupas, rnd, triuksmas, smooth, kurkDaleles } from "../lipdymas.js";
import { DUGNAS } from "../pasaulis.js";
import { mesh, bas } from "../modeliai.js";
import { PI, zuviesGeo, kurkBuri, kurkZuvedra, dugnoTinklas, sviesosStulpai, debesys, burbulai } from "./bendra.js";

const VX = -12, VZ = -46, VH = 16.5;                         /* vulkano kūgio centras ir aukštis */

function kurkAstuonkoji(){
  const g = new THREE.Group(), k = new Kaupas(151); k.j = 0.03;
  k.s(0.36, 0xd8503a, 0, 0.42, -0.05, 1, 1.25, 1.05, 2); k.s(0.3, 0xe0624a, 0, 0.18, 0.05, 1.15, 0.7, 1.1, 1);
  for(const s of [1, -1]){ k.s(0.085, 0xfff3c8, 0.17 * s, 0.3, 0.27, 1, 1, 0.6, 1); k.s(0.04, 0x16202e, 0.17 * s, 0.3, 0.32, 1, 1.4, 0.5, 0); }
  g.add(mesh(k));
  const R = []; for(let a = 0; a < 7; a++){ const u = -0.5 + a / 6 * (PI + 1.0), w = new THREE.Group(); w.position.set(Math.cos(u) * 0.24, 0.1, Math.sin(u) * 0.2 + 0.05); w.rotation.y = -u;
    const q = new Kaupas(153 + a); q.j = 0.03; q.c(0.085, 0.06, 0.42, 0xd8503a, 0, 0, 0, 6, 0, 0, -1.25); q.c(0.06, 0.04, 0.4, 0xe0624a, 0.39, 0.13, 0, 6, 0, 0, -1.7); q.c(0.04, 0.015, 0.36, 0xe87a5a, 0.78, 0.08, 0, 5, 0, 0, -2.2);
    w.add(mesh(q)); g.add(w); R.push(w); }
  return { g, judek(t){ R.forEach((w, i) => { w.rotation.z = Math.sin(t * 1.3 + i * 0.9) * 0.16; }); g.children[0].scale.y = 1 + Math.sin(t * 1.8) * 0.04; } };
}

export function kurkVulkana(){
  const g = new THREE.Group(), r = rnd(909), n = triuksmas(53), jud = [];
  /* povandeninis kūgis dešinėje */
  const KX = 11.5, KZ = -12.5, KH = 7.2;
  const h = (x, z) => { const w = smooth(2.2, 5.5, Math.hypot(x - 0.7, z * 1.3)), d = Math.hypot(x - KX, z - KZ);
    const kug = d < 9 ? Math.max(0, KH * (1 - d / 8.5)) - (d < 1.3 ? (1.3 - d) * 1.4 : 0) : 0;
    return DUGNAS + w * ((n(x * 0.2, z * 0.2) - 0.5) * 1.5 + (n(x * 0.7 + 3, z * 0.7) - 0.5) * 0.5 + kug) + Math.min(2.6, Math.pow(Math.max(0, -z - 14), 2) * 0.008); };
  const c2 = new THREE.Color();
  dugnoTinklas(g, h, (x, z, y, c) => { c.setHex(0x3d373c); c2.setHex(0x2a2629); c.lerp(c2, n(x * 0.5, z * 0.5)); c2.setHex(0x6a6468); c.lerp(c2, Math.pow(n(x * 0.18 + 11, z * 0.18), 2) * 0.7); c2.setHex(0x244a5c); c.lerp(c2, smooth(-9, -46, z) * 0.95); }, { NX: 96, NZ: 40 });

  const k = new Kaupas(411); k.j = 0.05;
  /* ---------- pagalvinė lava ir rieduliai ---------- */
  const TAM = [0x2f2a2e, 0x3a3438, 0x262226];
  for(let i = 0; i < 46; i++){ const x = -30 + r() * 62, z = -2.6 - r() * 16, y = h(x, z), rr = 0.4 + r() * 0.8; k.s(rr, TAM[Math.floor(r() * 3)], x, y + rr * 0.3, z, 1.3 + r() * 0.4, 0.7, 1.1 + r() * 0.3, 2); if(r() < 0.5) k.s(rr * 0.7, TAM[Math.floor(r() * 3)], x + rr * 0.9, y + rr * 0.2, z + 0.2, 1.2, 0.7, 1, 2); }
  for(const [x, z, rr] of [[-7.6, -0.8, 0.8], [-4.6, 1.8, 0.45], [5.4, 1.4, 0.6], [9.6, 0.2, 0.9], [12.4, -1.6, 0.55], [-11, 1.0, 1.0], [-3.1, -2.4, 0.5]]){ const y = h(x, z); k.s(rr, TAM[Math.floor(r() * 3)], x, y + rr * 0.3, z, 1.3, 0.7, 1.1, 2); }
  /* ---------- karštųjų versmių kaminai ---------- */
  const KAM = [[-6.4, -3.6, 3.2], [5.0, -4.2, 2.3], [11.2, -6.2, 3.8], [-2.4, -7.4, 2.6], [-13.5, -5.2, 2.0]], vers = [];
  for(const [x, z, hh] of KAM){ const y = h(x, z) - 0.2; let yy = y, rr = 0.5; const N = 4;
    for(let i = 0; i < N; i++){ const s = hh / N * (0.85 + r() * 0.3); k.c(rr, rr * 0.78, s, i % 2 ? 0x2b2528 : 0x383034, x + (r() - 0.5) * 0.12, yy, z + (r() - 0.5) * 0.12, 7, 0, r() * 3); yy += s; rr *= 0.8; }
    k.c(rr * 1.25, rr * 1.0, 0.16, 0xd8c23a, x, yy - 0.05, z, 7); k.s(0.5, 0xc9b534, x + 0.35, y + 0.25, z + 0.3, 1.2, 0.3, 1, 1); k.s(0.4, 0xe07a3a, x - 0.4, y + 0.2, z + 0.25, 1.1, 0.35, 1, 1);
    k.c(0.22, 0.16, hh * 0.45, 0x2b2528, x + 0.62, y, z - 0.1, 6); vers.push([x, yy + 0.1, z]); }
  vers.push([KX, h(KX, KZ) + 0.5, KZ]);
  /* ---------- bazalto stulpų uola (nuo dugno iki virš vandens) ---------- */
  for(let i = 0; i < 46; i++){ const u = r() * 6.28, d = Math.pow(r(), 0.7) * 3.6, x = -9.2 + Math.cos(u) * d * 1.15, z = -8.2 + Math.sin(u) * d * 0.7, vir = 3.9 - d * 0.95 + r() * 1.2 - (x > -8 ? (x + 8) * 0.5 : 0);
    k.c(0.52, 0.52, vir - DUGNAS + 0.6, [0x3a3438, 0x443c40, 0x2f2a2e, 0x4c4448][i % 4], x, DUGNAS - 0.6, z, 6, 0, r() * 1.05); }
  /* ---------- vulkaninė sala tolumoje ---------- */
  k.j = 0.04;
  k.c(14.5, 2.6, VH, 0x4a4046, VX, 0, VZ, 11); k.c(17.5, 14.5, 1.2, 0x3c3438, VX, -0.2, VZ, 11); k.c(2.9, 2.5, 0.5, 0x3a3034, VX, VH - 0.1, VZ, 9);
  for(let a = 0; a < 9; a++){ const u = a / 9 * PI * 2 + 0.3, hh = 5 + r() * 6; k.k(4.2 + r() * 2, hh, a % 2 ? 0x54484e : 0x40363c, VX + Math.cos(u) * 9.5, 0, VZ + Math.sin(u) * 9.5 * 0.6 + 1, 6, 0, r() * 3); }
  for(const [x, rr, hh] of [[-70, 9, 5], [48, 12, 7], [95, 8, 4]]) k.k(rr, hh, 0x5a5262, x, 0, -138, 6);
  g.add(mesh(k));

  /* ---------- švytintys dalykai: krateris, lavos srautai, plyšiai dugne ---------- */
  const lavM = bas(0xff6a1f), lavos = [];
  const krat = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.2, 10), bas(0xffa03a)); krat.position.set(VX, VH + 0.42, VZ); g.add(krat);
  const svyt = new THREE.Mesh(new THREE.SphereGeometry(4.2, 14, 10), bas(0xff8a3a, { transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); svyt.position.set(VX, VH + 1.2, VZ); g.add(svyt);
  for(const [u, ilg, pl] of [[0.95, 11, 0.6], [2.1, 7.5, 0.45], [0.2, 5.5, 0.4]]){ const nuol = Math.atan2(VH, 14.5 - 2.6), ge = new THREE.BoxGeometry(pl, ilg, 0.12); ge.translate(0, -ilg / 2, 0);
    const m = new THREE.Mesh(ge, lavM); const cx = Math.cos(u), cz = Math.sin(u); m.position.set(VX + cx * (2.9 + Math.sin(nuol) * 0.2), VH - 0.2 + Math.cos(nuol) * 0.2, VZ + cz * (2.9 + Math.sin(nuol) * 0.2)); m.rotation.order = "YXZ"; m.rotation.y = -u + PI / 2; m.rotation.x = -(PI / 2 - nuol); g.add(m); lavos.push(m); }
  const plys = [], plG = new THREE.PlaneGeometry(1, 1); plG.rotateX(-PI / 2);
  for(const [x, z, ilg, kamp] of [[-5.2, -1.6, 2.4, 0.4], [-8.4, 0.9, 1.8, -0.6], [4.4, 0.6, 2.0, 0.9], [8.2, -2.0, 2.8, -0.3], [11.6, 0.9, 1.6, 0.5], [-2.2, -4.6, 2.2, 1.2], [6.6, -5.4, 3.0, 0.1], [-11.4, -2.6, 2.6, -0.2], [13.6, -3.4, 2.0, 0.8]]){
    const m = new THREE.Mesh(plG, bas(0xff7a1f, { transparent: true, opacity: 0.9 })); m.scale.set(ilg, 1, 0.16); m.position.set(x, h(x, z) + 0.09, z); m.rotation.y = kamp; g.add(m); plys.push({ m, f: r() * 6 });
    const m2 = new THREE.Mesh(plG, bas(0xffd23f)); m2.scale.set(ilg * 0.6, 1, 0.06); m2.position.set(x, h(x, z) + 0.1, z); m2.rotation.y = kamp; g.add(m2); }
  const kgl = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 8), bas(0xff8a2a, { transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending })); kgl.position.set(KX, h(KX, KZ) + 0.6, KZ); g.add(kgl);
  /* ---------- dūmai: krateris (virš vandens) ir kaminai (po vandeniu) ---------- */
  const dumG = new THREE.IcosahedronGeometry(1, 1), dum = [];
  for(let i = 0; i < 9; i++){ const m = new THREE.Mesh(dumG, bas(i % 2 ? 0x7a7088 : 0x5e566c, { transparent: true, opacity: 0.6, depthWrite: false, fog: false })); g.add(m); dum.push({ m, f: i / 9, x: VX, y: VH + 0.8, z: VZ, auk: 15, dyd: 2.2, vej: 9 }); }
  KAM.forEach(([x, z], j) => { for(let i = 0; i < 3; i++){ const m = new THREE.Mesh(dumG, bas(0x1c1a20, { transparent: true, opacity: 0.32, depthWrite: false })); g.add(m); dum.push({ m, f: i / 3 + j * 0.13, x, y: vers[j][1], z, auk: 5.5, dyd: 0.5, vej: 0.8 }); } });
  const kib = kurkDaleles(60); g.add(kib.obj); let kt = 0; const kp = new THREE.Vector3();
  /* ---------- gyvybė ---------- */
  const ast = kurkAstuonkoji(); { const x = 4.3, z = -2.5; ast.g.position.set(x, h(x, z) + 0.72, z); ast.g.rotation.y = -0.3; } g.add(ast.g);
  { const q = new Kaupas(451); q.s(0.75, 0x332d31, 4.3, h(4.3, -2.5) + 0.22, -2.5, 1.3, 0.75, 1.1, 2); g.add(mesh(q)); }
  jud.push(kurkBuri(g, zuviesGeo(0x2f4a6a, 0x9fb4c8, 0x52708f), 18, 0.36, { seed: 41, ilg: 6, auk: 1.6, gyl: 2.4, plotis: 62, v: 1.2, y: -5.6, z: -5, bang: 0.9 }));
  jud.push(kurkBuri(g, zuviesGeo(0xff8a2a, 0xffa85a, 0xe0651a), 7, 0.4, { seed: 42, ilg: 5, auk: 1.2, gyl: 2, plotis: 58, v: -0.75, y: -10.4, z: -4, faze: 21, bang: 0.4 }));
  jud.push(kurkBuri(g, zuviesGeo(0x2f4a6a, 0x9fb4c8, 0x52708f), 14, 0.28, { seed: 43, ilg: 5, auk: 1.4, gyl: 3, plotis: 66, v: -1.0, y: -3.0, z: -9, faze: 40, bang: 0.5 }));
  const zv = [[-9.2, 7.5, -8.2, 5, 2.6, 0.4, 0]].map(p => { const z = kurkZuvedra(); g.add(z.g); return { z, p }; });
  const deb = debesys(g, r, { n: 9, virs: 0x7c6fa8, apac: 0xffa070, y0: 16, y1: 36, dyd0: 3.2, dyd1: 5.4, plok: 0.55, v: 0.5 });
  const stulp = sviesosStulpai(g, [[-9, -4.5, 1.6], [-3.4, -6, 2], [3, -4, 1.3], [8.4, -6.5, 1.8], [13.5, -3, 1.2]], { alfa: 0.07, sp: [1, 0.82, 0.6] });
  const burb = burbulai(g, vers, { kas: 0.12, n: 150, auk: 2.0, gyv: 6, dyd: 0.11 });

  return { g, laivas: { x: 7.8, z: -1.2 }, tinklas: { x: 16, y: DUGNAS, z: -4 }, grandine: true,
    dangus: [0x35498a, 0xffb877], vanduo: [0x4494a8, 0x0c1a2a],
    sviesa: { hemi: [0xffdcc0, 0x4a5a7c, 1.05], sv: [0xffb478, 1.5, [-22, 11, 14]] },
    pavojus: nn => nn > 0 ? "pelenai" : nn === 0 ? "banga" : "karstis",
    atnaujink(t, dt){
      for(const f of jud) f(t); deb(t, dt); stulp(t); burb(t, dt); ast.judek(t);
      const u = (Math.sin(t * 1.7) + Math.sin(t * 2.9 + 1)) * 0.25 + 0.5; svyt.material.opacity = 0.1 + 0.16 * u; svyt.scale.setScalar(0.9 + u * 0.25); krat.material.color.setHex(u > 0.6 ? 0xffc04a : 0xff9a3a); lavM.color.setRGB(1, 0.36 + u * 0.16, 0.1);
      kgl.material.opacity = 0.18 + 0.2 * u; plys.forEach(o => { o.m.material.opacity = 0.55 + 0.4 * (Math.sin(t * 2.3 + o.f) * 0.5 + 0.5); });
      dum.forEach(o => { const w = (t * (o.auk > 10 ? 0.07 : 0.16) + o.f) % 1; o.m.position.set(o.x + w * w * o.vej + Math.sin(w * 9 + o.f * 20) * o.dyd * 0.25, o.y + w * o.auk, o.z); o.m.scale.setScalar(o.dyd * (0.5 + w * 2.2)); o.m.material.opacity = (o.auk > 10 ? 0.6 : 0.32) * Math.sin(Math.min(1, w * 5) * PI / 2) * (1 - w); o.m.rotation.set(w * 2, o.f * 9 + w, 0); });
      kt -= dt; if(kt < 0){ kt = 0.25; kib.spjauk(kp.set(VX + (Math.random() - 0.5) * 3, VH + 0.6, VZ), { n: 2, sp: [0xffb03a, 0xff6a1f, 0xffe27a], v: 2.2, auk: 5.5, g: 3.2, dyd: 0.5, gyv: 2.6 }); } kib.kadras(dt);
      zv.forEach(({ z, p }, i) => { const uu = t * p[5] + p[6]; z.g.position.set(p[0] + Math.cos(uu) * p[3], p[1] + Math.sin(uu * 2.3) * 0.5, p[2] + Math.sin(uu) * p[4]); z.g.rotation.y = Math.atan2(-Math.cos(uu) * p[4], -Math.sin(uu) * p[3]); z.g.rotation.z = 0.25; z.mosuok(t * 6.5, 0.7); });
    } };
}
