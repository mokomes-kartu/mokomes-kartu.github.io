/* Gelmių dronas – piešiniai. ŠIUO METU – LAIKINOS FIGŪROS (Opus paruošta sąsaja); tikrus modelius piešia Fable.
   Scena (scena.js) iš čia ima tik objektus ir jų kadrų funkcijas; vietą, judėjimą ir žaidimo būsenas valdo pati.
   Visos funkcijos grąžina { g: THREE.Object3D, atnaujink?(t, dt, ...) }.

   kurkDrona()          – dronas, centras ties (0,0,0), žiūri į +x; atnaujink(t, dt, b): b = { po: ar po vandeniu, greitis 0–1, kryptis −1…1 }
   kurkLaiva()          – tyrimų laivas su operatoriumi; vandens linija y = 0; aikst: drono aikštelė denyje (vietinės koord.);
                          operatorius(busena): 'ramus' | 'dziaugiasi' | 'galvoja' | 'mojuoja'
   kurkGrandine()       – matavimo grandinė (stiebas virš vandens, plūdė ties 0, grandinė iki dugno su inkaru) ties x = 0, z = 0;
                          padalų brūkšnius ir skaičius piešia scena
   kurkVieta(i)         – 6 vietos (0 uostas, 1 rifas, 2 ledai, 3 vulkanas, 4 gelmių dugnas, 5 nuskendęs laivas):
                          { g, atnaujink(t, dt), laivas: { x, z } | null, tinklas: { x, y, z }, grandine: bool,
                            dangus: [viršus, horizontas], vanduo: [paviršius, gelmė], pavojus(n) → 'vejas' | 'banga' | 'srove' | 'meduzos' | 'karstis' | 'ledas' }
   kurkZyme(k)          – 'fish' | 'gull' | 'anchor' | 'balloon' | 'plude'
   kurkSignala()        – signalas (taikinys), pulsuoja
   kurkPavoju(tipas)    – pavojaus juosta (centras 0; plotis x nuo −2.6 iki 5.6, aukštis ~0.9)
   kurkKapsule()        – radinių kapsulė dugne (lygio tikslas); atnaujink(t, dt, k): k – švytėjimas 0–1
   kurkRadini(i)        – kolekcijos radinys 0–9 (žr. tekstai finds) */
import { THREE, Kaupas, kaupoMedz } from "./lipdymas.js";
import { DUGNAS, VIRSUS } from "./pasaulis.js";

const MAT = kaupoMedz(), mesh = k => { const m = k.mesh(MAT, false); m.userData.savMat = false; return m; };   /* bendra medžiaga – neišmetama */
const bas = (col, o) => new THREE.MeshBasicMaterial(Object.assign({ color: col }, o || {}));

export function kurkDrona(){
  const g = new THREE.Group(), k = new Kaupas(3);
  k.b(1.0, 0.36, 0.62, 0xffc61a, 0, 0, 0); k.b(0.5, 0.18, 0.5, 0xffe27a, -0.05, 0.25, 0);          /* korpusas */
  k.s(0.17, 0x1d2a4a, 0.52, -0.02, 0, 1, 1, 1, 1); k.s(0.08, 0x7fe0ff, 0.64, -0.02, 0, 1, 1, 1, 1); /* kamera */
  for(const [x, z] of [[-0.5, -0.5], [-0.5, 0.5], [0.42, -0.5], [0.42, 0.5]]){ k.b(Math.hypot(x, z) * 1.1, 0.08, 0.08, 0x3a4660, x / 2, 0.06, z / 2, -Math.atan2(z, x)); k.c(0.09, 0.09, 0.16, 0x3a4660, x, 0.02, z, 8); }
  k.b(0.08, 0.3, 0.08, 0x3a4660, -0.25, -0.3, 0.18); k.b(0.08, 0.3, 0.08, 0x3a4660, -0.25, -0.3, -0.18); k.b(0.7, 0.06, 0.08, 0x3a4660, -0.2, -0.44, 0.18); k.b(0.7, 0.06, 0.08, 0x3a4660, -0.2, -0.44, -0.18);
  g.add(mesh(k));
  const sr = [];
  for(const [x, z] of [[-0.5, -0.5], [-0.5, 0.5], [0.42, -0.5], [0.42, 0.5]]){
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.09), bas(0x1d2a4a)); s.position.set(x, 0.2, z); g.add(s); sr.push(s);
  }
  const lemp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bas(0xff4f5e)); lemp.position.set(-0.2, 0.36, 0); g.add(lemp);
  return { g, atnaujink(t, dt, b){ const v = b && b.po ? 9 : 34; sr.forEach((s, i) => s.rotation.y += dt * v * (i % 2 ? 1 : -1)); lemp.visible = (t * 2 % 1) < 0.6; } };
}

export function kurkLaiva(){
  const g = new THREE.Group(), k = new Kaupas(5);
  k.b(5.2, 1.3, 1.9, 0xd8483a, 0, -0.35, 0); k.prism(1.4, 1.3, 1.9, 0xd8483a, 3.25, -1.0, 0, 0, 0, 0);
  k.b(5.4, 0.18, 2.0, 0xf4f1e8, 0.1, 0.35, 0); k.b(1.7, 1.2, 1.4, 0xf4f1e8, -1.4, 1.0, 0); k.b(1.8, 0.16, 1.5, 0x2a6fb0, -1.4, 1.66, 0);
  k.b(0.5, 0.35, 1.42, 0x7fd3ff, -0.9, 1.15, 0); k.c(0.07, 0.07, 2.2, 0x3a4660, -1.9, 1.7, 0, 6);
  k.b(1.2, 0.06, 1.2, 0x3a4660, 1.4, 0.47, 0.1);                                                          /* drono aikštelė */
  g.add(mesh(k));
  const op = new THREE.Group(), ko = new Kaupas(9);                                                       /* operatorius */
  ko.c(0.22, 0.2, 0.7, 0xff8a1f, 0, 0, 0, 8); ko.s(0.2, 0xf2c9a0, 0, 0.88, 0, 1, 1, 1, 1); ko.c(0.21, 0.18, 0.12, 0x2a6fb0, 0, 1.02, 0, 8);
  ko.b(0.12, 0.45, 0.12, 0x2a6fb0, 0.1, -0.3, 0.12); ko.b(0.12, 0.45, 0.12, 0x2a6fb0, 0.1, -0.3, -0.12);
  op.add(mesh(ko)); const ran = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.1), bas(0xff8a1f)); ran.geometry.translate(0, -0.22, 0); ran.position.set(0, 0.55, 0.26); op.add(ran);
  op.position.set(0.2, 0.78, 0.35); g.add(op);
  let bus = "ramus", bt = 0;
  return { g, aikst: new THREE.Vector3(1.4, 0.95, 0.1),
    operatorius(b){ bus = b; bt = 0; },
    atnaujink(t, dt){ bt += dt; g.position.y = Math.sin(t * 1.3) * 0.06; g.rotation.z = Math.sin(t * 1.1) * 0.015;
      if(bus === "dziaugiasi"){ ran.rotation.x = -2.6 + Math.sin(bt * 14) * 0.4; op.position.y = 0.78 + Math.abs(Math.sin(bt * 7)) * 0.15; if(bt > 1.6) bus = "ramus"; }
      else if(bus === "galvoja"){ ran.rotation.x = -2.0; op.position.y = 0.78; if(bt > 1.6) bus = "ramus"; }
      else if(bus === "mojuoja"){ ran.rotation.x = -2.8 + Math.sin(bt * 8) * 0.5; op.position.y = 0.78; if(bt > 2.4) bus = "ramus"; }
      else { ran.rotation.x = Math.sin(t * 1.5) * 0.08; op.position.y = 0.78; } } };
}

export function kurkGrandine(){
  const g = new THREE.Group(), k = new Kaupas(11);
  k.c(0.09, 0.09, VIRSUS - 1 - 0.3, 0xb9c3cf, 0, 0.3, 0, 8);                        /* stiebas virš vandens */
  k.c(0.06, 0.06, -DUGNAS - 0.4, 0x8a96a6, 0, DUGNAS + 0.4, 0, 6);                 /* grandinė po vandeniu */
  k.c(0.55, 0.55, 0.5, 0xff8a1f, 0, -0.32, 0, 14); k.c(0.56, 0.56, 0.12, 0xf4f1e8, 0, -0.07, 0, 14);   /* plūdė ties jūros lygiu */
  k.b(1.1, 0.5, 0.8, 0x4a5568, 0, DUGNAS + 0.2, 0);                                 /* svoris dugne */
  k.s(0.22, 0xffd23f, 0, VIRSUS - 1.15, 0, 1, 1, 1, 1);                             /* švyturėlis viršuje */
  g.add(mesh(k));
  return { g };
}

const VIETOS = [
  { dangus: [0x7fc4f0, 0xe4f4ff], vanduo: [0x3fa0c8, 0x0b3a5c], dug: 0xd9c38f, laivas: { x: 8.4, z: -1.2 }, tinklas: { x: 16, z: -4 } },
  { dangus: [0x4fb6f0, 0xd8f6ff], vanduo: [0x2ec4c8, 0x0a4f74], dug: 0xf0dfb0, laivas: { x: 8.4, z: -1.2 }, tinklas: { x: 16, z: -4 } },
  { dangus: [0x9fc8e8, 0xf2f7fb], vanduo: [0x4f8fb5, 0x0d2c4f], dug: 0x8a97a3, laivas: { x: 8.4, z: -1.2 }, tinklas: { x: 16, z: -4 } },
  { dangus: [0x8fa7c4, 0xf3d9c0], vanduo: [0x3b7f9a, 0x14263a], dug: 0x4a4240, laivas: { x: 8.4, z: -1.2 }, tinklas: { x: 16, z: -4 } },
  { dangus: [0x7fa8d0, 0xdcecf8], vanduo: [0x245d86, 0x06182e], dug: 0x6c7a86, laivas: null, tinklas: { x: 0, z: 0 }, grandine: false },
  { dangus: [0x6fa0d0, 0xe0eef8], vanduo: [0x2c7aa0, 0x081f38], dug: 0xb8a57c, laivas: { x: 8.4, z: -1.2 }, tinklas: { x: 15, z: -3 } }
];
export function kurkVieta(i){
  const v = VIETOS[i], g = new THREE.Group(), k = new Kaupas(20 + i);
  k.b(90, 0.6, 46, v.dug, 0, DUGNAS - 0.3, -12);                                     /* dugnas */
  for(let a = 0; a < 26; a++){ const x = (a * 7.3 % 60) - 30, z = -6 - (a * 5.1 % 30); k.s(0.6 + (a % 4) * 0.4, v.dug - 0x181818, x, DUGNAS + 0.1, z, 1.4, 0.6, 1.1); }
  /* vietos ženklas (laikinas): 0 švyturys, 1 koralai, 2 ledkalnis, 3 vulkanas, 4 uolos, 5 nuskendęs laivas */
  if(i === 0){ k.c(0.9, 0.7, 7, 0xf4f1e8, -14, 0, -10, 10); k.c(0.75, 0.75, 1.3, 0xd8483a, -14, 2.5, -10, 10); k.b(14, 1.2, 3, 0x8a7a66, -18, 0.3, -6); }
  if(i === 1) for(let a = 0; a < 14; a++) k.k(0.6, 1.5 + a % 3, [0xff6f91, 0xffb347, 0xb084f5, 0x5fd38d][a % 4], -10 + a * 1.9, DUGNAS + 0.2, -3 - a % 3 * 2, 6);
  if(i === 2){ k.k(5, 16, 0xeaf6ff, 12, DUGNAS + 0.2, -16, 7); k.b(10, 1.1, 6, 0xf4fbff, 10, 0.1, -10); k.b(7, 0.9, 5, 0xf4fbff, -16, 0.05, -12); }
  if(i === 3){ k.k(9, 18, 0x5a4a44, 14, DUGNAS + 0.2, -22, 9); k.k(4, 6, 0x6a5650, -14, DUGNAS + 0.2, -8, 7); }
  if(i === 4) for(let a = 0; a < 10; a++) k.k(1.2, 2 + a % 3, 0x56606c, -14 + a * 3.2, DUGNAS + 0.2, -9 - a % 2 * 4, 5);
  if(i === 5){ k.b(9, 3, 3, 0x6b4a2a, 9, DUGNAS + 1.2, -7, 0.3, 0.25); k.c(0.15, 0.15, 6, 0x5a3c20, 8, DUGNAS + 2.5, -7, 6, 0.5, 0, 0.3); }
  g.add(mesh(k));
  const zuvys = []; if(i !== 4) for(let a = 0; a < 7; a++){ const z = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.3, 0.15), bas([0xffb347, 0x7fe0ff, 0xff6f91][a % 3])); z.position.set(-12 + a * 4, -3 - a * 1.3, -3 - a % 3); g.add(z); zuvys.push(z); }
  return { g, laivas: v.laivas, tinklas: { x: v.tinklas.x, y: DUGNAS, z: v.tinklas.z }, grandine: v.grandine !== false, dangus: v.dangus, vanduo: v.vanduo,
    pavojus: n => n > 0 ? "vejas" : n === 0 ? "banga" : (i === 1 ? "meduzos" : i === 3 ? "karstis" : "srove"),
    atnaujink(t){ zuvys.forEach((z, a) => { z.position.x = ((t * (0.8 + a % 3 * 0.3) + a * 6) % 36) - 18; }); } };
}

export function kurkZyme(k){
  const g = new THREE.Group(), q = new Kaupas(31);
  if(k === "fish"){ q.s(0.4, 0xff8a1f, 0, 0, 0, 1.4, 0.7, 0.5); q.prism(0.45, 0.5, 0.15, 0xff8a1f, -0.6, -0.25, 0, 0, Math.PI / 2); q.s(0.07, 0x1d2a4a, 0.35, 0.08, 0.17, 1, 1, 1, 0); }
  else if(k === "gull"){ q.s(0.25, 0xf4f1e8, 0, 0, 0, 1.6, 0.8, 0.8); q.b(0.9, 0.05, 0.3, 0xdfe6ee, -0.05, 0.1, 0.4, 0, 0.3); q.b(0.9, 0.05, 0.3, 0xdfe6ee, -0.05, 0.1, -0.4, 0, 0.3); q.k(0.07, 0.25, 0xffb347, 0.42, 0, 0, 5, 0, 0, -Math.PI / 2); }
  else if(k === "anchor"){ q.c(0.07, 0.07, 1.0, 0x5a6472, 0, -0.5, 0, 6); q.b(0.7, 0.12, 0.12, 0x5a6472, 0, -0.45, 0); q.b(0.4, 0.08, 0.08, 0x5a6472, 0, 0.35, 0); q.c(0.12, 0.12, 0.1, 0x5a6472, 0, 0.5, 0, 8, Math.PI / 2); }
  else if(k === "balloon"){ q.s(0.42, 0xff4f5e, 0, 0.2, 0, 1, 1.15, 1, 1); q.c(0.015, 0.015, 0.7, 0x3a4660, 0, -0.75, 0, 4); q.b(0.18, 0.14, 0.18, 0xf4f1e8, 0, -0.82, 0); }
  else { q.c(0.26, 0.26, 0.5, 0xff4f5e, 0, -0.25, 0, 12); q.c(0.265, 0.265, 0.14, 0xf4f1e8, 0, -0.07, 0, 12); q.k(0.05, 0.4, 0x3a4660, 0, 0.25, 0, 6); }
  g.add(mesh(q));
  return { g, atnaujink(t){ if(k === "fish") g.rotation.y = Math.sin(t * 3) * 0.15; else if(k === "gull") g.position.y += Math.sin(t * 4) * 0.002; } };
}

export function kurkSignala(){
  const g = new THREE.Group();
  const z = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 8, 28), bas(0xff3d9a)); g.add(z);
  const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), bas(0xff8ac4)); g.add(b);
  const p = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 6, 28), bas(0xff3d9a, { transparent: true, opacity: 0.6, depthWrite: false })); g.add(p);
  return { g, atnaujink(t){ b.rotation.y = t * 2; const u = (t * 0.8) % 1; p.scale.setScalar(1 + u * 1.4); p.material.opacity = 0.7 * (1 - u); } };
}

export function kurkPavoju(tipas){
  const g = new THREE.Group(), col = { vejas: 0xbfe3ff, banga: 0xffffff, srove: 0xff6b4a, meduzos: 0xff8ad8, karstis: 0xff8a1f, ledas: 0xdff3ff }[tipas] || 0xff6b4a;
  const juo = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 0.86), bas(0xff4a3a, { transparent: true, opacity: 0.32, depthWrite: false })); juo.position.x = 1.5; g.add(juo);
  const rod = []; for(let a = 0; a < 7; a++){ const m = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 3), bas(col)); m.rotation.z = -Math.PI / 2; g.add(m); rod.push(m); }
  return { g, atnaujink(t){ rod.forEach((m, a) => { m.position.set(((t * 1.6 + a * 1.2) % 8.2) - 2.6, Math.sin(t * 3 + a) * 0.2, 0.05); }); } };
}

export function kurkKapsule(){
  const g = new THREE.Group(), q = new Kaupas(41);
  q.b(0.9, 0.5, 0.6, 0x8a5a2a, 0, 0.25, 0); q.b(0.94, 0.18, 0.64, 0xb07a3a, 0, 0.58, 0); q.b(0.16, 0.2, 0.05, 0xffd23f, 0, 0.42, 0.33);
  g.add(mesh(q));
  const sv = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), bas(0xffe27a, { transparent: true, opacity: 0.25, depthWrite: false })); sv.position.y = 0.4; g.add(sv);
  return { g, atnaujink(t, dt, k){ sv.scale.setScalar(1 + Math.sin(t * 3) * 0.15); sv.material.opacity = 0.12 + 0.25 * (k == null ? 1 : k); } };
}

const RAD = [0xf4f1e8, 0xffa51f, 0xffc0cb, 0xc0c8d8, 0xff8a5a, 0xc8a0ff, 0xff5a3a, 0x7fd3a0, 0x5a6472, 0xb07a3a];
export function kurkRadini(i){
  const g = new THREE.Group(), q = new Kaupas(50 + i), c = RAD[(i % 10 + 10) % 10];
  q.s(0.35, c, 0, 0, 0, 1.2, 0.8, 0.8, 1); g.add(mesh(q));
  return { g, atnaujink(t){ g.rotation.y = t * 1.5; } };
}
