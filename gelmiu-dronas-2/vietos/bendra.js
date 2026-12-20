/* Gelmių dronas – bendri vietų statybos įrankiai: žuvys ir jų būriai, žuvėdra, medūza, dugno tinklas, šviesos stulpai, debesys, burbulai. */
import { THREE, Kaupas, rnd, smooth, kurkDaleles } from "../lipdymas.js";
import { mesh, bas, veduokle } from "../modeliai.js";
export const PI = Math.PI, TORT = new THREE.TorusGeometry(1, 0.018, 5, 28), TORS = new THREE.TorusGeometry(1, 0.3, 6, 14);

/* žuvis: priekis į +x, ilgis ~1.2 (didinama pagal rūšį) */
export function zuviesGeo(nug, sonas, pelekas){
  const k = new Kaupas(61); k.j = 0.02;
  k.s(0.5, sonas, 0, -0.01, 0, 1, 0.36, 0.2, 1); k.s(0.46, nug, 0, 0.045, 0, 1, 0.3, 0.18, 1);
  for(const s of [1, -1]) k.s(0.035, 0x16202e, 0.34, 0.03, 0.085 * s, 1, 1, 0.5, 0);
  veduokle(k, [[-0.4, 0, 0], [-0.74, 0.21, 0], [-0.62, 0, 0], [-0.74, -0.21, 0]], pelekas);
  veduokle(k, [[0.12, 0.13, 0], [-0.22, 0.12, 0], [-0.12, 0.3, 0]], pelekas);
  veduokle(k, [[0.1, -0.14, 0], [-0.1, -0.13, 0], [-0.05, -0.27, 0]], pelekas);
  return k.geom();
}
export function kurkBuri(g, geo, n, dyd, o){
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), n); m.frustumCulled = false; g.add(m);
  const r = rnd(o.seed || 5), F = []; for(let i = 0; i < n; i++) F.push({ x: (r() - 0.5) * o.ilg, y: (r() - 0.5) * o.auk, z: (r() - 0.5) * o.gyl, f: r() * 6.28, d: dyd * (0.8 + r() * 0.4) });
  const D = new THREE.Object3D();
  return t => { const kel = o.plotis + o.ilg, cx = ((t * o.v + (o.faze || 0)) % kel + kel) % kel - kel / 2, kr = o.v > 0 ? 1 : -1, cy = o.y + Math.sin(t * 0.23 + (o.faze || 0)) * (o.bang || 0.6);
    for(let i = 0; i < n; i++){ const f = F[i]; D.position.set(cx + f.x, cy + f.y + Math.sin(t * 1.7 + f.f) * 0.09, o.z + f.z); D.rotation.set(0, (kr > 0 ? 0 : PI) + Math.sin(t * 8 + f.f) * 0.13, Math.sin(t * 0.23 + (o.faze || 0) + 1.4) * 0.08 * kr); D.scale.setScalar(f.d); D.updateMatrix(); m.setMatrixAt(i, D.matrix); }
    m.instanceMatrix.needsUpdate = true; };
}
export function kurkZuvedra(){
  const g = new THREE.Group(), k = new Kaupas(71); k.j = 0.015;
  k.s(0.16, 0xfbfaf5, 0, 0, 0, 1.9, 0.75, 0.8, 1); k.s(0.09, 0xfbfaf5, 0.3, 0.07, 0, 1, 1, 1, 1); k.k(0.03, 0.13, 0xffb020, 0.37, 0.06, 0, 5, 0, 0, -PI / 2);
  k.b(0.2, 0.02, 0.14, 0xd9dfe6, -0.36, 0.02, 0); for(const s of [1, -1]) k.s(0.016, 0x16202e, 0.35, 0.1, 0.06 * s, 1, 1, 1, 0);
  g.add(mesh(k));
  const sp = s => { const w = new THREE.Group(), q = new Kaupas(73); q.j = 0.015; q.b(0.24, 0.025, 0.5, 0xe9edf2, 0, 0, 0.25 * s, 0.12 * s); q.b(0.16, 0.02, 0.36, 0xcfd6de, -0.05, 0, 0.64 * s, 0.3 * s); q.b(0.1, 0.018, 0.16, 0x2b3444, -0.11, 0, 0.86 * s, 0.45 * s); w.add(mesh(q)); g.add(w); return w; };
  const a = sp(1), b = sp(-1);
  return { g, mosuok(t, kiek){ const u = Math.sin(t) * 0.6 * kiek + 0.15; a.rotation.x = -u; b.rotation.x = u; } };
}
export function kurkMeduza(sp){ sp = sp || [0xe6f0ff, 0xf0a8d8];
  const g = new THREE.Group();
  const kup = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 6, 0, PI * 2, 0, PI / 2), bas(sp[0], { transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); g.add(kup);
  for(let a = 0; a < 4; a++){ const z = new THREE.Mesh(TORS, bas(sp[1], { transparent: true, opacity: 0.75, depthWrite: false })); z.scale.setScalar(0.085); z.rotation.x = PI / 2; z.position.set(Math.cos(a * PI / 2 + 0.7) * 0.15, 0.16, Math.sin(a * PI / 2 + 0.7) * 0.15); g.add(z); }
  const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.28, 12, 1, true), bas(sp[0], { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })); ct.position.y = -0.13; g.add(ct);
  return { g, kup, ct };
}


/* dugno (ir salų) tinklas: h(x, z) – aukštis, spalva(x, z, y, c) – įrašo spalvą į c; po vandeniu tolumoje išnyksta ir susilieja su vandeniu */
export function dugnoTinklas(g, h, spalva, o){
  o = Object.assign({ NX: 84, NZ: 36, x0: -66, x1: 66, z0: -56, z1: 12, isn0: -30, isn1: -55 }, o || {});
  const P = [], C = [], I = [], c = new THREE.Color(), NX = o.NX, NZ = o.NZ;
  for(let iz = 0; iz <= NZ; iz++) for(let ix = 0; ix <= NX; ix++){ const x = o.x0 + (o.x1 - o.x0) * ix / NX, z = o.z0 + (o.z1 - o.z0) * iz / NZ, y = h(x, z); P.push(x, y, z); spalva(x, z, y, c); C.push(c.r, c.g, c.b, y > 0.02 ? 1 : 1 - smooth(o.isn0, o.isn1, z)); }
  for(let iz = 0; iz < NZ; iz++) for(let ix = 0; ix < NX; ix++){ const a = iz * (NX + 1) + ix, b = a + 1, d = a + NX + 1, e = d + 1; I.push(a, d, b, b, d, e); }
  const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute("color", new THREE.Float32BufferAttribute(C, 4)); ge.setIndex(I); ge.computeVertexNormals();
  const m = new THREE.Mesh(ge, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true })); m.renderOrder = -1; g.add(m); return m;
}
/* šviesos stulpai po vandeniu: sar – [[x, z, plotis], …]; grąžina kadro funkciją */
export function sviesosStulpai(g, sar, o){
  o = Object.assign({ sp: [0.9, 1, 0.95], alfa: 0.13, ilg: 12.5, kamp: 0.26 }, o || {}); const S = [];
  sar.forEach(([x, z, w], i) => { const ge = new THREE.PlaneGeometry(w, o.ilg, 1, 5); ge.translate(0, -o.ilg / 2, 0); const P = ge.attributes.position, col = new Float32Array(P.count * 4);
    for(let a = 0; a < P.count; a++){ const u = 1 + P.getY(a) / o.ilg; col[a * 4] = o.sp[0]; col[a * 4 + 1] = o.sp[1]; col[a * 4 + 2] = o.sp[2]; col[a * 4 + 3] = Math.pow(u, 1.6); }
    ge.setAttribute("color", new THREE.BufferAttribute(col, 4));
    const m = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: o.alfa, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(x, -0.05, z); m.rotation.z = o.kamp; g.add(m); S.push({ m, x, f: i * 1.7 }); });
  return t => S.forEach(q => { q.m.material.opacity = o.alfa * (0.75 + Math.sin(t * 0.6 + q.f) * 0.4); q.m.position.x = q.x + Math.sin(t * 0.25 + q.f) * 0.7; });
}
/* debesys: minkšti kamuoliai be šešėliavimo; o: { n, virs, apac, y0, y1, z0, z1, dyd0, dyd1, plok, v } */
export function debesys(g, r, o){
  o = Object.assign({ n: 8, virs: 0xffffff, apac: 0xe9f1f8, y0: 17, y1: 36, z0: -112, z1: -138, dyd0: 2.6, dyd1: 4.4, plok: 0.72, v: 0.5 }, o || {});
  const M = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), D = [];
  for(let i = 0; i < o.n; i++){ const q = new Kaupas(200 + i); q.j = 0; const nn = 4 + Math.floor(r() * 3), rr = o.dyd0 + r() * (o.dyd1 - o.dyd0);
    q.s(rr * 0.8, o.apac, 0, -rr * 0.28, -0.5, nn * 0.5, 0.34, 0.8, 2);
    for(let a = 0; a < nn; a++){ const u = a / (nn - 1) - 0.5; q.s(rr * (0.62 + (0.5 - Math.abs(u)) * 0.7 + r() * 0.15), o.virs, u * nn * rr * 0.72, (0.5 - Math.abs(u)) * rr * 0.45, r(), 1.25, o.plok, 0.8, 2); }
    const m = new THREE.Mesh(q.geom(), M); m.position.set(-115 + i * (230 / o.n) + r() * 10, o.y0 + (i * 7 % 17) / 17 * (o.y1 - o.y0) + r() * 2, o.z0 + r() * (o.z1 - o.z0)); g.add(m); D.push(m); }
  return (t, dt) => D.forEach((m, i) => { m.position.x += dt * (o.v + i * 0.05); if(m.position.x > 125) m.position.x = -125; });
}
/* burbulų versmės: sar – [[x, y, z], …]; o: { kas, n, sp, auk, gyv, dyd } */
export function burbulai(g, sar, o){
  o = Object.assign({ kas: 0.4, n: 48, sp: [0xe8fbff, 0xcff4ff], auk: 1.5, gyv: 5, dyd: 0.1 }, o || {}); const d = kurkDaleles(o.n); g.add(d.obj); let bt = 0; const p = new THREE.Vector3();
  return (t, dt) => { bt -= dt; if(bt < 0){ bt = o.kas * (0.6 + Math.random()); const v = sar[Math.floor(Math.random() * sar.length)]; d.spjauk(p.set(v[0], v[1], v[2]), { n: 1 + Math.floor(Math.random() * 2), sp: o.sp, v: 0.2, auk: o.auk, g: -0.5, dyd: o.dyd, gyv: o.gyv, aug: 0.6, skl: 0.2 }); } d.kadras(dt); };
}
/* akmuo (suplotas gumulas) su galima apnaša viršuje */
export function akmuo(k, r, h, x, z, rr, sp, virs){ const y = h(x, z); k.s(rr, sp[Math.floor(r() * sp.length)], x, y + rr * 0.22, z, 1.25 + r() * 0.3, 0.62 + r() * 0.2, 1.0 + r() * 0.3, 1); if(virs != null) k.s(rr * 0.82, virs, x - rr * 0.1, y + rr * 0.42, z, 1.2, 0.42, 1.0, 1); }
