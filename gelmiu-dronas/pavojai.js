/* Gelmių dronas – pavojaus juostos (maršrutų užduotyse „raudona juosta“: sustoti negalima, praskristi galima).
   Kiekviena juosta – raudonas ruožas su punktyrine riba ir judančiu pavojumi pagal vietą:
   vejas (vėjo gūsiai), puga (vėjas su sniegu), pelenai (vėjas su pelenais), banga (lūžtančios bangos ties jūros lygiu),
   srove (stipri srovė), meduzos (medūzų spiečius), ledas (ledo sangrūda), karstis (karštas vanduo iš versmių).
   Centras – (0, 0); plotis nuo X0 iki X1, aukštis ~0.86 (viena padala). */
import { THREE } from "./lipdymas.js";
import { bas } from "./modeliai.js";

const X0 = -2.7, X1 = 4.9, W = X1 - X0, CX = (X0 + X1) / 2, PI = Math.PI;
/* banguota juostelė (gūsis, srovės gija): ilgis L, storis nyksta į galus */
function gija(L, amp, stor){
  const N = 14, P = [], I = [];
  for(let i = 0; i <= N; i++){ const u = i / N, x = (u - 0.5) * L, y = Math.sin(u * PI * 2) * amp, s = Math.sin(u * PI) * stor; P.push(x, y + s, 0, x, y - s, 0); }
  for(let i = 0; i < N; i++){ const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
}

export function kurkPavoju(tipas){
  const g = new THREE.Group(), el = [];
  const juo = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.86), bas(0xff3b30, { transparent: true, opacity: 0.2, depthWrite: false })); juo.position.set(CX, 0, 0); g.add(juo);
  const brG = new THREE.PlaneGeometry(0.3, 0.05), brM = bas(0xff3b30, { transparent: true, opacity: 0.85, depthWrite: false });
  for(let x = X0 + 0.2; x < X1; x += 0.52) for(const y of [0.43, -0.43]){ const m = new THREE.Mesh(brG, brM); m.position.set(x, y, 0.01); g.add(m); }
  const prid = (m, o) => { g.add(m); el.push(Object.assign({ m, x: X0 + Math.random() * W, y: (Math.random() - 0.5) * 0.5, f: Math.random() * 6.28 }, o)); return m; };
  const vej = tipas === "vejas" || tipas === "puga" || tipas === "pelenai";
  if(vej){
    const gG = gija(2.4, 0.11, 0.035), gM = bas(0xffffff, { transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
    for(let i = 0; i < 5; i++) prid(new THREE.Mesh(gG, gM), { v: 4.5 + i * 0.7, tipas: "gija", y: -0.3 + i * 0.15 });
    const dG = new THREE.CircleGeometry(tipas === "vejas" ? 0.035 : 0.05, 6), dM = bas(tipas === "pelenai" ? 0x4a4248 : 0xffffff, { transparent: true, opacity: 0.9, depthWrite: false });
    for(let i = 0; i < (tipas === "vejas" ? 6 : 14); i++) prid(new THREE.Mesh(dG, dM), { v: 3.2 + Math.random() * 2.5, tipas: "taskas" });
  } else if(tipas === "banga"){
    const bG = new THREE.TorusGeometry(0.3, 0.07, 5, 10, PI), bM = bas(0xffffff, { transparent: true, opacity: 0.95, depthWrite: false });
    for(let i = 0; i < 5; i++) prid(new THREE.Mesh(bG, bM), { v: 1.6, tipas: "ketera", x: X0 + i * W / 5, y: -0.12 });
    const dG = new THREE.CircleGeometry(0.045, 6); for(let i = 0; i < 9; i++) prid(new THREE.Mesh(dG, bM), { v: 1.6, tipas: "purslas" });
  } else if(tipas === "meduzos"){
    const kG = new THREE.SphereGeometry(0.21, 10, 5, 0, PI * 2, 0, PI / 2), cG = new THREE.PlaneGeometry(0.28, 0.22);
    for(let i = 0; i < 7; i++){ const col = [0xff7fd0, 0xc88cff, 0xff9ab0][i % 3], m = new THREE.Group(), kup = new THREE.Mesh(kG, bas(col, { transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide })); m.add(kup);
      const c = new THREE.Mesh(cG, bas(col, { transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })); c.position.y = -0.11; m.add(c); m.userData.kup = kup; prid(m, { v: 0.35 + (i % 3) * 0.12, tipas: "meduza", x: X0 + (i + 0.5) * W / 7 }); }
  } else if(tipas === "ledas"){
    const lG = new THREE.IcosahedronGeometry(0.2, 0), lM = new THREE.MeshLambertMaterial({ color: 0xeaf6ff, flatShading: true });
    for(let i = 0; i < 7; i++) prid(new THREE.Mesh(lG, lM), { v: 1.1 + (i % 3) * 0.25, tipas: "luitas", x: X0 + (i + 0.3) * W / 7, d: 0.7 + (i * 37 % 10) / 14 });
    const gG = gija(2.0, 0.06, 0.02), gM = bas(0xbfe9ff, { transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }); for(let i = 0; i < 3; i++) prid(new THREE.Mesh(gG, gM), { v: 2.4 + i * 0.5, tipas: "gija" });
  } else if(tipas === "karstis"){
    juo.material.color.setHex(0xff5a1f); juo.material.opacity = 0.3;
    const gG = gija(W * 0.98, 0.07, 0.03), gM = bas(0xffc04a, { transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
    for(let i = 0; i < 3; i++){ const m = new THREE.Mesh(gG, gM); m.position.set(CX, -0.26 + i * 0.26, 0.02); g.add(m); el.push({ m, tipas: "kaitra", f: i * 2.1, y: -0.26 + i * 0.26 }); }
    const dG = new THREE.CircleGeometry(0.05, 7), dM = bas(0xfff1c8, { transparent: true, opacity: 0.9, depthWrite: false }); for(let i = 0; i < 12; i++) prid(new THREE.Mesh(dG, dM), { v: 0.9 + Math.random() * 0.7, tipas: "burbulas", x: X0 + (i + 0.5) * W / 12 });
  } else {                                                                                                  /* srove */
    const gG = gija(2.2, 0.07, 0.03), gM = bas(0xd8f6ff, { transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
    for(let i = 0; i < 6; i++) prid(new THREE.Mesh(gG, gM), { v: 5 + i * 0.6, tipas: "gija", y: -0.32 + i * 0.13 });
    const dG = new THREE.CircleGeometry(0.04, 6), dM = bas(0xffffff, { transparent: true, opacity: 0.9, depthWrite: false }); for(let i = 0; i < 9; i++) prid(new THREE.Mesh(dG, dM), { v: 4 + Math.random() * 2, tipas: "taskas" });
  }
  const krast = x => Math.min(1, Math.min(x - X0, X1 - x) / 0.9);                                             /* galuose elementai sumažėja */
  return { g, atnaujink(t, dt){
    for(const e of el){ const m = e.m;
      if(e.tipas === "kaitra"){ m.position.y = e.y + Math.sin(t * 2.4 + e.f) * 0.06; m.scale.x = 1 + Math.sin(t * 1.7 + e.f) * 0.03; m.position.x = CX + Math.sin(t * 3 + e.f) * 0.12; continue; }
      if(e.tipas === "burbulas"){ const u = (t * e.v + e.f) % 1; m.position.set(e.x + Math.sin(u * 9 + e.f) * 0.06, -0.4 + u * 0.8, 0.03); m.scale.setScalar((0.5 + u * 0.9) * Math.sin(u * PI)); continue; }
      e.x += e.v * dt; if(e.x > X1) e.x = X0 + (e.x - X1) % W; const s = Math.max(0.001, krast(e.x));
      if(e.tipas === "gija"){ m.position.set(e.x, e.y + Math.sin(t * 2 + e.f) * 0.04, 0.02); m.scale.set(s, s, 1); }
      else if(e.tipas === "taskas"){ m.position.set(e.x, e.y + Math.sin(t * 5 + e.f) * 0.1, 0.03); m.scale.setScalar(s); }
      else if(e.tipas === "ketera"){ const u = Math.sin(t * 3 + e.x * 1.4); m.position.set(e.x, e.y + u * 0.08, 0.03); m.scale.set(s * (1 + u * 0.15), s * (0.8 + u * 0.3), 1); m.rotation.z = -0.25; }
      else if(e.tipas === "purslas"){ const u = (t * 1.3 + e.f) % 1; m.position.set(e.x, -0.05 + Math.sin(u * PI) * 0.45, 0.04); m.scale.setScalar(s * (1 - u * 0.6)); }
      else if(e.tipas === "meduza"){ const u = (Math.sin(t * 3 + e.f) + 1) / 2; m.position.set(e.x, Math.sin(t * 0.8 + e.f) * 0.14, 0.03); m.scale.setScalar(s); m.userData.kup.scale.set(1 + u * 0.16, 1 - u * 0.22, 1); m.rotation.z = Math.sin(t * 0.7 + e.f) * 0.25; }
      else if(e.tipas === "luitas"){ m.position.set(e.x, e.y * 0.8 + Math.sin(t * 1.2 + e.f) * 0.05, 0.03); m.rotation.set(t * 0.5 + e.f, t * 0.3, e.f); m.scale.setScalar(s * e.d); }
    } } };
}
