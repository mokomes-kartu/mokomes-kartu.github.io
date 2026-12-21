/* Gelmių dronas – kolekcijos radiniai (0–9), žymės skaičių tiesėje ir signalas.
   Radiniai: 0 žuvėdros plunksna, 1 gintaro gabalėlis, 2 kriauklė, 3 sidabrinė žuvis, 4 jūrų žvaigždė, 5 medūza, 6 krabas,
   7 butelis su laišku, 8 senas inkaras, 9 lobių skrynia. Kiekvienas ~1 m dydžio, centras ties (0,0,0), gražioji pusė – į +z.
   Žymės: fish (žuvis), gull (žuvėdra), anchor (inkaras), balloon (oro zondas), plude (plūdė su skaičiumi). */
import { THREE, Kaupas } from "./lipdymas.js";
import { mesh, bas, veduokle } from "./modeliai.js";
import { zuviesGeo, kurkZuvedra, kurkMeduza, TORS } from "./vietos/bendra.js";

const PI = Math.PI;
export function inkaras(k, sp, rud){                                   /* inkaras: žiedas viršuje, skersinis, lenkti ragai su nagais */
  k.c(0.055, 0.055, 0.95, sp, 0, -0.42, 0, 7); k.b(0.62, 0.075, 0.075, sp, 0, 0.34, 0); k.s(0.06, sp, -0.31, 0.34, 0, 1, 1, 1, 0); k.s(0.06, sp, 0.31, 0.34, 0, 1, 1, 1, 0);
  k.add(TORS, 0, 0.62, 0, 0.11, 0.11, 0.11, sp);
  for(const s of [1, -1]){ k.c(0.06, 0.05, 0.5, sp, 0, -0.44, 0, 6, 0, 0, -s * 1.05); k.c(0.05, 0.04, 0.3, sp, s * 0.42, -0.2, 0, 6, 0, 0, -s * 0.25); veduokle(k, [[s * 0.5, 0.2, 0.02], [s * 0.36, 0.0, 0.02], [s * 0.66, -0.02, 0.02]], rud); veduokle(k, [[s * 0.5, 0.2, -0.02], [s * 0.36, 0.0, -0.02], [s * 0.66, -0.02, -0.02]], rud); }
  k.s(0.09, rud, 0, -0.45, 0, 1.2, 0.8, 1, 1); k.s(0.05, rud, 0.03, 0.05, 0.05, 1, 1.6, 0.6, 0);
}
const RAD = [
  k => { const P = [[0, 0, 0.02]]; for(let a = 0; a <= 16; a++){ const u = a / 16 * PI * 2; P.push([Math.sin(u) * 0.17 * (1 - Math.cos(u) * 0.25), -Math.cos(u) * 0.5, Math.sin(u * 2) * 0.03]); }
    veduokle(k, P, 0xfbfaf5); veduokle(k, [[0, 0.3, 0.03], [0.12, 0.2, 0.03], [0.08, 0.38, 0.03], [0, 0.5, 0.03], [-0.08, 0.38, 0.03], [-0.12, 0.2, 0.03]], 0x9aa6b3);
    k.b(0.022, 1.12, 0.022, 0xe6dcc8, 0, -0.08, 0.03); for(let a = 0; a < 5; a++){ k.b(0.2, 0.012, 0.012, 0xdfe6ee, 0.07, -0.3 + a * 0.14, 0.035, 0, 0.5); k.b(0.2, 0.012, 0.012, 0xdfe6ee, -0.07, -0.3 + a * 0.14, 0.035, 0, -0.5); } return 0.5; },
  k => { k.s(0.4, 0xffa51f, 0, 0, 0, 1.2, 0.85, 0.85, 0); k.s(0.28, 0xffc65a, -0.08, 0.1, 0.16, 1.2, 0.8, 0.7, 0); k.s(0.12, 0xffe6a8, -0.16, 0.18, 0.3, 1.3, 0.7, 0.5, 0); k.s(0.045, 0x7a3a12, 0.14, -0.08, 0.3, 1, 1.5, 0.5, 0); return 0; },
  k => { const N = 9; for(let a = 0; a < N; a++){ const u0 = 0.32 + a / N * (PI - 0.64), u1 = 0.32 + (a + 1) / N * (PI - 0.64), um = (u0 + u1) / 2, R = 0.62;
      veduokle(k, [[0, -0.34, 0], [Math.cos(u0) * R, -0.34 + Math.sin(u0) * R, 0.02], [Math.cos(um) * R * 1.05, -0.34 + Math.sin(um) * R * 1.05, 0.13]], a % 2 ? 0xffc9b8 : 0xfff1e2);
      veduokle(k, [[0, -0.34, 0], [Math.cos(um) * R * 1.05, -0.34 + Math.sin(um) * R * 1.05, 0.13], [Math.cos(u1) * R, -0.34 + Math.sin(u1) * R, 0.02]], a % 2 ? 0xf5a897 : 0xffe0cf); }
    k.b(0.3, 0.1, 0.1, 0xe8b9a4, 0, -0.36, 0.02); k.s(0.07, 0xf5a897, -0.17, -0.34, 0.02, 1, 1, 0.8, 0); k.s(0.07, 0xf5a897, 0.17, -0.34, 0.02, 1, 1, 0.8, 0); return 0; },
  null,                                                           /* 3 – sidabrinė žuvis (atskirai) */
  k => { for(let a = 0; a < 5; a++){ const u = a / 5 * PI * 2; k.k(0.15, 0.56, 0xff7a2a, 0, 0, 0, 5, 0, 0, u); k.s(0.045, 0xffd2a0, -Math.sin(u) * 0.24, Math.cos(u) * 0.24, 0.1, 1, 1, 0.6, 0); k.s(0.035, 0xffd2a0, -Math.sin(u) * 0.4, Math.cos(u) * 0.4, 0.07, 1, 1, 0.6, 0); }
    k.s(0.2, 0xff8a3a, 0, 0, 0.02, 1, 1, 0.6, 1); k.s(0.06, 0xffd2a0, 0, 0, 0.13, 1, 1, 0.5, 0); return 0; },
  null,                                                           /* 5 – medūza (atskirai) */
  k => { k.s(0.32, 0xe8452f, 0, 0, 0, 1.35, 0.62, 0.9, 2); k.s(0.26, 0xf06a4a, 0, 0.07, 0.02, 1.2, 0.5, 0.8, 1);
    for(const s of [1, -1]){ k.c(0.035, 0.03, 0.2, 0xe8452f, s * 0.14, 0.14, 0.2, 5, 0.3); k.s(0.06, 0xffffff, s * 0.14, 0.37, 0.26, 1, 1, 1, 1); k.s(0.03, 0x16202e, s * 0.14, 0.38, 0.31, 1, 1, 0.6, 0);
      k.c(0.06, 0.05, 0.3, 0xe8452f, s * 0.38, 0.02, 0.1, 6, 0, 0, -s * 0.9); k.s(0.17, 0xf06a4a, s * 0.7, 0.3, 0.14, 1.1, 1.3, 0.7, 1); k.k(0.07, 0.24, 0xe8452f, s * 0.66, 0.42, 0.14, 5, 0, 0, s * 0.35); k.k(0.06, 0.2, 0xc8382a, s * 0.8, 0.4, 0.14, 5, 0, 0, -s * 0.25);
      for(let a = 0; a < 3; a++){ k.c(0.03, 0.025, 0.3, 0xe8452f, s * 0.36, -0.06, 0.12 - a * 0.16, 5, 0, 0, -s * 1.35); k.c(0.025, 0.012, 0.26, 0xc8382a, s * 0.64, 0.0, 0.12 - a * 0.16, 5, 0, 0, -s * 2.6); } } return 0; },
  null,                                                           /* 7 – butelis su laišku (atskirai) */
  k => { inkaras(k, 0x4a5568, 0x9a5a3a); return 0; },
  k => { k.b(0.9, 0.42, 0.56, 0x8a5a2a, 0, -0.2, 0); for(const x of [-0.3, 0.3]) k.b(0.09, 0.44, 0.58, 0x3a3f47, x, -0.2, 0); k.b(0.92, 0.06, 0.58, 0x3a3f47, 0, -0.02, 0); k.b(0.14, 0.16, 0.05, 0xffd23f, 0, -0.14, 0.3);
    k.c(0.28, 0.28, 0.9, 0x9a6a36, -0.45, 0.2, -0.36, 10, 0, 0, -PI / 2); k.b(0.92, 0.3, 0.05, 0x7a4f24, 0, 0.14, -0.4, 0, 0, -0.35); for(const x of [-0.3, 0.3]) k.c(0.29, 0.29, 0.09, 0x3a3f47, x - 0.045, 0.2, -0.36, 10, 0, 0, -PI / 2);
    for(let a = 0; a < 16; a++) k.s(0.075, a % 5 ? 0xffd23f : 0xffe98a, -0.34 + (a % 6) * 0.135, 0.02 + (a % 3) * 0.06 + Math.floor(a / 6) * 0.03, -0.14 + Math.floor(a / 6) * 0.13, 1, 0.5, 1, 0);
    k.s(0.07, 0xe8452f, 0.2, 0.16, 0.05, 1, 1, 1, 0); k.s(0.06, 0x3f9bff, -0.18, 0.15, 0.0, 1, 1, 1, 0); k.s(0.05, 0x4be07a, 0.02, 0.19, -0.08, 1, 1, 1, 0); return 0; }
];

export function kurkRadini(i){
  i = ((i % 10) + 10) % 10; const g = new THREE.Group(), v = new THREE.Group(); g.add(v); let pos = 0, extra = null;
  if(i === 3){ const m = new THREE.Mesh(zuviesGeo(0x8fa6bd, 0xeef4fa, 0xb4c4d4), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); m.scale.setScalar(0.92); m.position.x = 0.1; v.add(m); }
  else if(i === 5){ const m = kurkMeduza([0xffb8e0, 0xff6fb0]); m.g.scale.setScalar(1.25); m.g.position.y = 0.12; v.add(m.g); extra = m;
    for(let a = 0; a < 6; a++){ const t = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.006, 0.55, 4), bas(0xff9ad0, { transparent: true, opacity: 0.8 })); t.position.set(Math.cos(a) * 0.28, -0.28, Math.sin(a) * 0.2); m.g.add(t); } }
  else if(i === 7){ const k = new Kaupas(77); k.j = 0.02; k.c(0.1, 0.1, 0.42, 0xf6ecd2, 0, -0.3, 0, 8); k.c(0.105, 0.105, 0.05, 0xd9402f, 0, -0.12, 0, 8); k.c(0.065, 0.055, 0.1, 0xb07a4a, 0, 0.6, 0, 7); v.add(mesh(k));
    const st = new THREE.MeshLambertMaterial({ color: 0x5fc98f, transparent: true, opacity: 0.55, flatShading: true }), kor = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 10), st); kor.position.y = -0.14; v.add(kor);
    const pet = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.2, 0.2, 10), st); pet.position.y = 0.27; v.add(pet); const kak = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.26, 10), st); kak.position.y = 0.5; v.add(kak); v.rotation.z = -0.5; }
  else { const k = new Kaupas(60 + i); k.j = 0.025; pos = RAD[i](k); v.add(mesh(k)); }
  if(i === 0) v.rotation.z = -0.55;
  if(i === 1 || i === 9){ const sv = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 8), bas(i === 1 ? 0xffc65a : 0xffe27a, { transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(sv); extra = { sv }; }
  return { g, atnaujink(t){ v.rotation.y = Math.sin(t * 1.3) * 0.55 + (i === 9 ? 0.35 : 0); v.position.y = Math.sin(t * 2) * 0.05;
    if(extra && extra.kup){ const u = (Math.sin(t * 3) + 1) / 2; extra.kup.scale.set(1 + u * 0.14, 1 - u * 0.2, 1 + u * 0.14); }
    if(extra && extra.sv){ extra.sv.scale.setScalar(0.9 + Math.sin(t * 3) * 0.12); } } };
}

/* ================= žymės skaičių tiesėje ================= */
export function kurkZyme(tip){
  const g = new THREE.Group(), v = new THREE.Group(); g.add(v); let fn = null;
  if(tip === "fish"){ const m = new THREE.Mesh(zuviesGeo(0xff8a1f, 0xffc45a, 0xe0651a), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); m.rotation.y = PI; v.add(m); v.scale.setScalar(1.05);
    fn = t => { m.rotation.y = PI + Math.sin(t * 6) * 0.18; v.position.y = Math.sin(t * 1.8) * 0.06; }; }
  else if(tip === "gull"){ const z = kurkZuvedra(); z.g.rotation.y = PI; z.g.scale.setScalar(1.2); v.add(z.g); fn = t => { z.mosuok(t * 7, 0.8); v.position.y = Math.sin(t * 3.5) * 0.07; }; }
  else if(tip === "anchor"){ const k = new Kaupas(801); k.j = 0.02; inkaras(k, 0x5a6472, 0x8a96a6); for(let a = 0; a < 3; a++) k.add(TORS, 0, 0.85 + a * 0.2, 0, 0.07, 0.1, 0.07, 0x8a96a6, 0, a % 2 ? PI / 2 : 0); v.add(mesh(k)); v.scale.setScalar(0.95);
    fn = t => { v.rotation.z = Math.sin(t * 1.2) * 0.07; }; }
  else if(tip === "balloon"){ const k = new Kaupas(803); k.j = 0.02; k.s(0.48, 0xfbfaf5, 0, 0.3, 0, 1, 1.12, 1, 2); k.c(0.49, 0.49, 0.14, 0xd9402f, 0, 0.26, 0, 14); k.k(0.1, 0.14, 0xfbfaf5, 0, -0.3, 0, 6, PI); k.c(0.008, 0.008, 0.5, 0x26355a, 0, -0.86, 0, 4);
    k.b(0.24, 0.2, 0.2, 0xf6f3ea, 0, -0.96, 0); k.b(0.25, 0.05, 0.21, 0xff7a1a, 0, -0.96, 0); k.c(0.006, 0.006, 0.26, 0x26355a, 0.08, -0.88, 0, 4, 0, 0, -0.5); v.add(mesh(k));
    fn = t => { v.position.y = Math.sin(t * 1.4) * 0.08; v.rotation.z = Math.sin(t * 0.9) * 0.06; }; }
  else { const k = new Kaupas(805); k.j = 0.02; k.c(0.26, 0.2, 0.3, 0xd9402f, 0, -0.3, 0, 12); k.c(0.27, 0.27, 0.16, 0xf6f3ea, 0, 0, 0, 12); k.c(0.27, 0.12, 0.18, 0xd9402f, 0, 0.16, 0, 12); k.c(0.012, 0.012, 0.3, 0x26355a, 0, 0.34, 0, 4); k.s(0.045, 0xffd23f, 0, 0.66, 0, 1, 1, 1, 0); v.add(mesh(k));
    fn = t => { v.rotation.z = Math.sin(t * 1.6 + g.position.y) * 0.1; }; }
  return { g, atnaujink(t){ fn(t); } };
}

/* ================= signalas (maršruto tikslas) ================= */
export function kurkSignala(){
  const g = new THREE.Group();
  const br = new THREE.Mesh(new THREE.OctahedronGeometry(0.26), bas(0xff3d9a)); g.add(br);
  const br2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), bas(0xffd0e8)); br2.position.z = 0.16; g.add(br2);
  const z1 = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 6, 28), bas(0xff3d9a)); g.add(z1);
  const zG = new THREE.TorusGeometry(0.46, 0.028, 5, 28), bang = [0, 1].map(i => { const m = new THREE.Mesh(zG, bas(0xff3d9a, { transparent: true, opacity: 0.6, depthWrite: false })); g.add(m); return m; });
  const sv = new THREE.Mesh(new THREE.CircleGeometry(0.9, 20), bas(0xff8ac4, { transparent: true, opacity: 0.18, depthWrite: false })); sv.position.z = -0.05; g.add(sv);
  return { g, atnaujink(t){ br.rotation.y = t * 2; br.rotation.z = t * 0.7; bang.forEach((m, i) => { const u = (t * 0.8 + i * 0.5) % 1; m.scale.setScalar(1 + u * 1.5); m.material.opacity = 0.7 * (1 - u); }); sv.scale.setScalar(0.9 + Math.sin(t * 4) * 0.12); } };
}
