/* Gelmių dronas – 5 vieta: GELMIŲ DUGNAS (tamsu; šviečia tik sonaras ir gelmių gyviai).
   Čia nėra nei laivo, nei grandinės – visas lygis vyksta koordinačių plokštumoje (sonaro tinklelis ant dugno, centras (0, dugnas, 0)).
   Aplink tinklelį: tamsios uolos su švytinčiomis dėmelėmis, švytinčios jūrų plunksnos, medūzos, žuvis meškeriotoja su žibintėliu,
   sonaro siųstuvai kampuose, nuo centro sklindantys sonaro žiedai, švytintis planktonas. Tinklelio plotas (±7 m) – lygus ir tuščias. */
import { THREE, Kaupas, rnd, triuksmas, smooth, kurkDaleles } from "../lipdymas.js";
import { DUGNAS } from "../pasaulis.js";
import { mesh, bas, veduokle } from "../modeliai.js";
import { PI, kurkMeduza, dugnoTinklas } from "./bendra.js";

export function kurkGelme(){
  const g = new THREE.Group(), r = rnd(505), n = triuksmas(61);
  const h = (x, z) => { const d = Math.max(Math.abs(x), Math.abs(z)), w = smooth(7.4, 11.5, d); return DUGNAS + w * ((n(x * 0.16, z * 0.16) - 0.5) * 2.2 + (n(x * 0.6 + 2, z * 0.6) - 0.5) * 0.5 + smooth(11, 24, -z) * 4); };
  const c2 = new THREE.Color();
  dugnoTinklas(g, h, (x, z, y, c) => { c.setHex(0x2f4c68); c2.setHex(0x233a54); c.lerp(c2, n(x * 0.4, z * 0.4)); c2.setHex(0x3c6486); c.lerp(c2, (1 - smooth(5.5, 8.5, Math.hypot(x, z))) * 0.65); }, { NX: 80, NZ: 56, x0: -42, x1: 42, z0: -40, z1: 18, isn0: -32, isn1: -42 });

  const k = new Kaupas(511); k.j = 0.05; const sv = new Kaupas(513); sv.j = 0;            /* sv – švytinčios detalės (be šešėliavimo) */
  const TAM = [0x1f3044, 0x293e54, 0x18283a], SVT = [0x7fffd4, 0x8fe6ff, 0xc8a0ff];
  const uola = (x, z, rr) => { const y = h(x, z); k.s(rr, TAM[Math.floor(r() * 3)], x, y + rr * 0.25, z, 1.2 + r() * 0.4, 0.7 + r() * 0.3, 1.0 + r() * 0.3, 1); for(let a = 0; a < 3; a++){ const u = r() * 6.28; sv.s(0.05 + r() * 0.04, SVT[Math.floor(r() * 3)], x + Math.cos(u) * rr * 0.8, y + rr * (0.5 + r() * 0.3), z + Math.sin(u) * rr * 0.7 + rr * 0.3, 1, 1, 1, 0); } };
  for(let i = 0; i < 70; i++){ const x = -24 + r() * 48, z = -22 + r() * 34; if(Math.max(Math.abs(x), Math.abs(z)) < 8.2) continue; uola(x, z, 0.4 + r() * 1.1); }
  for(let i = 0; i < 12; i++){ const x = -26 + i * 4.6 + r() * 2, z = -14 - r() * 9, hh = 4 + r() * 7; k.k(1.4 + r() * 1.3, hh, TAM[i % 3], x, h(x, z) - 0.3, z, 6, 0, r() * 3); for(let a = 0; a < 4; a++) sv.s(0.07, SVT[(i + a) % 3], x + (r() - 0.5) * 1.4, h(x, z) + hh * (0.15 + r() * 0.5), z + 0.9 + r() * 0.5, 1, 1, 1, 0); }
  /* sonaro siųstuvai trijuose kampuose */
  const lemp = [];
  for(const [x, z] of [[-6.5, -6.5], [6.5, -6.5], [-6.5, 6.5]]){ for(let a = 0; a < 3; a++){ const u = a * 2.094; k.c(0.03, 0.03, 0.7, 0x8a96a6, x + Math.cos(u) * 0.3, DUGNAS, z + Math.sin(u) * 0.3, 4, Math.sin(u) * 0.4, 0, -Math.cos(u) * 0.4); }
    k.c(0.17, 0.17, 0.4, 0xffc61a, x, DUGNAS + 0.55, z, 9); k.c(0.19, 0.19, 0.07, 0x26355a, x, DUGNAS + 0.7, z, 9); k.k(0.14, 0.14, 0x26355a, x, DUGNAS + 0.95, z, 8);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), bas(0x7fe9ff)); l.position.set(x, DUGNAS + 1.16, z); g.add(l); lemp.push(l); }
  g.add(mesh(k)); { const m = new THREE.Mesh(sv.geom(), new THREE.MeshBasicMaterial({ vertexColors: true })); g.add(m); }
  /* švytinčios jūrų plunksnos (linguoja) */
  const pl = [];
  for(let i = 0; i < 16; i++){ let x, z; do { x = -15 + r() * 30; z = -14 + r() * 24; } while(Math.max(Math.abs(x), Math.abs(z)) < 8 || z > 9.5);
    const q = new Kaupas(520 + i); q.j = 0; const col = SVT[i % 3], hh = 0.9 + r() * 1.2; q.c(0.03, 0.02, hh, 0xdfe9f2, 0, 0, 0, 5);
    for(let a = 0; a < 7; a++){ const y = hh * (0.3 + a * 0.1), ilg = 0.34 * (1 - a * 0.09); q.b(ilg, 0.035, 0.02, col, ilg * 0.5, y + ilg * 0.25, 0, 0, 0.6); q.b(ilg, 0.035, 0.02, col, -ilg * 0.5, y + ilg * 0.25, 0, 0, -0.6); }
    const m = new THREE.Mesh(q.geom(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.position.set(x, h(x, z) - 0.05, z); g.add(m); pl.push({ m, f: r() * 6 }); }
  /* medūzos */
  const med = [[-10.5, 3.2, -10], [10.2, 4.6, -11.5], [0.5, 5.4, -13.5], [-13, 2.4, 1], [13.2, 2.8, -2]].map((p, i) => { const m = kurkMeduza([0x9fe8ff, i % 2 ? 0xc8a0ff : 0x7fffd4]); m.kup.material.opacity = 0.7; m.g.position.set(p[0], DUGNAS + p[1], p[2]); m.g.scale.setScalar(0.9 + (i % 3) * 0.3); g.add(m.g); return { m, p, f: i * 1.9 }; });
  /* žuvis meškeriotoja su žibintėliu */
  const mes = new THREE.Group(); { const q = new Kaupas(541); q.j = 0.03; q.s(0.62, 0x1c2836, 0, 0, 0, 1.25, 1.0, 0.9, 2); q.s(0.5, 0x243446, 0.35, -0.16, 0, 1.0, 0.7, 0.85, 1);
    for(let a = 0; a < 7; a++){ q.k(0.035, 0.16, 0xf6f3ea, 0.3 + a * 0.085, -0.13, 0.3, 4, PI); q.k(0.035, 0.14, 0xf6f3ea, 0.34 + a * 0.085, -0.36, 0.3, 4); }
    for(const s of [1, -1]){ q.s(0.1, 0xf6f3ea, 0.42, 0.24, 0.42 * s, 1, 1, 0.6, 1); q.s(0.05, 0x0c1420, 0.45, 0.24, 0.47 * s, 1, 1, 0.5, 0); veduokle(q, [[-0.2, -0.1, 0.5 * s], [-0.6, -0.36, 0.72 * s], [-0.56, 0.02, 0.6 * s]], 0x2c3e52); }
    veduokle(q, [[-0.7, 0, 0], [-1.25, 0.42, 0], [-1.05, 0, 0], [-1.25, -0.42, 0]], 0x2c3e52); veduokle(q, [[0.1, 0.58, 0], [-0.5, 0.52, 0], [-0.3, 0.86, 0]], 0x2c3e52);
    q.c(0.022, 0.016, 0.62, 0x2c3e52, 0.3, 0.52, 0, 5, 0, 0, -0.5); q.c(0.016, 0.01, 0.42, 0x2c3e52, 0.6, 1.06, 0, 5, 0, 0, -1.7); mes.add(mesh(q)); }
  const zib = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), bas(0xfff3a0)); zib.position.set(1.04, 1.0, 0); mes.add(zib);
  const zibS = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), bas(0xfff3a0, { transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending })); zibS.position.copy(zib.position); mes.add(zibS);
  mes.position.set(-11.2, DUGNAS + 2.0, -8.6); mes.rotation.y = -0.5; mes.scale.setScalar(1.15); g.add(mes);
  /* sonaro žiedai nuo centro */
  const zG = new THREE.RingGeometry(0.965, 1, 56); zG.rotateX(-PI / 2);
  const zied = [0, 1].map(i => { const m = new THREE.Mesh(zG, bas(0x8fe9ff, { transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); m.position.set(0, DUGNAS + 0.035, 0); g.add(m); return m; });
  const plank = kurkDaleles(110); g.add(plank.obj); let pt = 0; const pp = new THREE.Vector3();

  return { g, laivas: null, tinklas: { x: 0, y: DUGNAS, z: 0 }, grandine: false,
    dangus: [0x1f4f78, 0x1f4f78], vanduo: [0x1f4f78, 0x0a1e36],
    sviesa: { hemi: [0xa8ccff, 0x1a2a44, 1.25], sv: [0xcfe0ff, 0.95, [4, 22, 10]] },
    pavojus: () => "srove",
    atnaujink(t, dt){
      lemp.forEach((l, i) => { l.visible = ((t * 0.9 + i * 0.33) % 1) < 0.3; });
      pl.forEach(o => { o.m.rotation.z = Math.sin(t * 0.9 + o.f) * 0.14; });
      med.forEach(o => { const u = (Math.sin(t * 1.6 + o.f) + 1) / 2; o.m.kup.scale.set(1 + u * 0.14, 1 - u * 0.2, 1 + u * 0.14); o.m.ct.scale.set(1 + u * 0.14, 1 + u * 0.3, 1 + u * 0.14); o.m.g.position.y = DUGNAS + o.p[1] + Math.sin(t * 0.25 + o.f) * 0.9; o.m.g.position.x = o.p[0] + Math.sin(t * 0.14 + o.f) * 1.2; });
      mes.position.y = DUGNAS + 2.0 + Math.sin(t * 0.6) * 0.25; mes.rotation.z = Math.sin(t * 0.5) * 0.06; const zu = (Math.sin(t * 2.2) + 1) / 2; zibS.scale.setScalar(0.8 + zu * 0.6); zibS.material.opacity = 0.2 + zu * 0.25;
      zied.forEach((m, i) => { const u = (t * 0.3 + i * 0.5) % 1; m.scale.setScalar(0.4 + u * 8.4); m.material.opacity = 0.55 * (1 - u) * Math.min(1, u * 8); });
      pt -= dt; if(pt < 0){ pt = 0.12; plank.spjauk(pp.set(-14 + Math.random() * 28, DUGNAS + 0.3 + Math.random() * 5, -13 + Math.random() * 22), { n: 1, sp: [0x8fe9ff, 0xffffff, 0x7fffd4], v: 0.12, auk: 0.12, g: 0, dyd: 0.05, gyv: 7, skl: 0.3 }); } plank.kadras(dt);
    } };
}
