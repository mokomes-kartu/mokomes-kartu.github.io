/* Kur nusileidome? – žaidimo modulis: 3D scena, žemėlapis, užuominos, kelionės, „Paskutinis signalas“, meniu. Tekstai – tekstai.lt.js, užduotys – uzduotys.js, salos – salos.js. */
import * as THREE from "/slibino-sala/three.module.min.js";
import { kurk } from "./salos.js";
const MK = window.MK, T = window.MK_T, U = window.KN_UZD, PELE = window.MK_PELE, ZM = window.MK_ZEMELAPIS, GAME = "kur-nusileidome", SAUG = "kn-duom";
const $ = id => document.getElementById(id), fmt = U.fmt, esc = MK.esc, PI = Math.PI;
const sk = n => String(n).replace("-", "−").replace(".", ","), kmT = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
const store = () => Object.assign({ seen: {}, rasta: {}, viet: {}, rek: 0, ist: 0 }, MK.get(SAUG, {}));
let C = store();
const E = U.ekspedicijos, rastaE = e => !!C.rasta[e.id], atrakinta = i => i === 0 || rastaE(E[i - 1]);

/* =====================================================================  3D scena  ===================================================================== */
const cv = $("cv"), R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene(), hemi = new THREE.HemisphereLight(0xffffff, 0xffc890, 1.25), sun = new THREE.DirectionalLight(0xfff0cc, 2.3);
sun.position.set(7, 12, 6); sun.castShadow = true; sun.shadow.mapSize.set(innerWidth < 700 ? 1024 : 2048, innerWidth < 700 ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 0.5, far: 40 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
sc.add(hemi, sun, sun.target);
const kam = new THREE.PerspectiveCamera(30, 1, 0.1, 120), KD = new THREE.Vector3(0, 8.65, 18.5).normalize(), K = { d: 20.4, k: 1, tx: 0, ty: 0.75, tz: 0, dy: 0, W: 1, H: 1 };
const SL = kurk(THREE), ORAS = SL.oras(); ORAS.g.forEach(o => sc.add(o));
const salaG = new THREE.Group(); sc.add(salaG);
let SALA = null;
const KAPS = SL.kapsule(); KAPS.g.position.set(SL.VIETA.kapsule[0], 0.34, SL.VIETA.kapsule[1]); KAPS.g.rotation.y = -0.5; KAPS.g.visible = false; salaG.add(KAPS.g);
function pele(o){ const m = PELE.make(THREE, o); m.scale.setScalar(1.25); m.traverse(x => { if(x.isMesh) x.castShadow = true; }); return m; }
const PIL = pele({ shirt: "#2f8fe0", stripe: "#ffd23f", shorts: "#3a4a6a", shoe: "#e5484d", hat: "cap", hatC: "#f0761a" }); PIL.visible = false; salaG.add(PIL);
const KAP = pele({ shirt: "#c9a35a", stripe: "#f0761a", shorts: "#7a8a4a", shoe: "#7a4a2a", sole: "#f2e6c8", hat: "cap", hatC: "#f2e6c8", scarf: "#e5484d" });
{ const r = KAP.userData.rig; SL.M(r.head, "disk", "#f2e6c8", 0, 0.118, 0.03, 0.31, 0.022, 0.33); SL.M(r.head, "cyl", "#a8662c", 0, 0.15, 0, 0.215, 0.035, 0.205); SL.M(r.torso, "box", "#8a5a34", 0, 0.08, -0.17, 0.22, 0.28, 0.12); SL.M(r.torso, "cyl", "#d9c8a6", 0, 0.38, -0.17, 0.05, 0.24, 0.05, 0, 0, PI / 2); }
KAP.visible = false; salaG.add(KAP);
const STOV = SL.stovykla(); STOV.g.position.set(SL.VIETA.stovykla[0], 0.34, SL.VIETA.stovykla[1]); STOV.g.visible = false; salaG.add(STOV.g);
const DKT = new THREE.Group(); DKT.visible = false; salaG.add(DKT);
const S = { st: "meniu", t: 0, pil: "idle", kap: "idle" };
/* trumpos animacijos */
const TW = []; const ease = { o: u => 1 - (1 - u) ** 3, io: u => u * u * (3 - 2 * u), b: u => { const c = 1.70158; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; }, l: u => u };
function tw(dur, fn, e){ return new Promise(r => TW.push({ t: 0, dur, fn, e: ease[e || "o"], r })); }
const wait = ms => tw(ms / 1000, () => {}, "l");
function dydis(){
  const r = cv.getBoundingClientRect(); if(!r.width || !r.height) return; K.W = r.width; K.H = r.height; R3.setSize(r.width, r.height, false);
  const platus = matchMedia("(min-width:900px) and (min-height:520px)").matches, virs = platus ? 0 : Math.min(r.height * 0.5, $("hud").getBoundingClientRect().bottom + 4), apa = platus ? 0 : 26, vh = Math.max(80, r.height - virs - apa), tg = Math.tan(15 * PI / 180);
  K.d = Math.max(4.3 * r.height / (tg * r.width), 3.1 * r.height / (tg * vh)); K.dy = virs + vh / 2 - r.height / 2; kamStatyk();
}
function kamStatyk(){ kam.aspect = K.W / K.H; kam.position.set(K.tx + KD.x * K.d * K.k, K.ty + KD.y * K.d * K.k, K.tz + KD.z * K.d * K.k); kam.lookAt(K.tx, K.ty, K.tz); if(K.dy) kam.setViewOffset(K.W, K.H, 0, -K.dy * K.k0(), K.W, K.H); else kam.clearViewOffset(); kam.updateProjectionMatrix(); }
K.k0 = () => 1;
addEventListener("resize", () => { dydis(); zemDydis(); });
function dangus(d, greit){ const g = `linear-gradient(180deg,${d[0]} 0%,${d[1]} 46%,${d[2]} 78%,#fff8ee 100%)`; if(greit){ $("dang").style.background = g; $("dang2").style.opacity = 0; return; } const d2 = $("dang2"); d2.style.transition = "none"; d2.style.background = g; d2.style.opacity = 0; void d2.offsetWidth; d2.style.transition = ""; d2.style.opacity = 1; setTimeout(() => { $("dang").style.background = g; }, 1000); }
function rodykSala(v, greit){
  const s = SL.sala(v.kr, v.zem, v.lat); if(SALA && SALA !== s) salaG.remove(SALA.g); SALA = s; salaG.add(s.g); ORAS.nustatyk(s.oras); dangus(s.dangus, greit);
  hemi.intensity = s.sv[0]; sun.intensity = s.sv[1]; sun.color.set(s.sv[2]); hemi.groundColor.set(SL.ZONOS[s.zona].zem[0]).lerp(new THREE.Color("#ffffff"), 0.35); return s;
}
let ciklas = false, pask = 0;
function kadras(now){
  const rdt = Math.min(0.25, (now - pask) / 1000), dt = Math.min(0.05, rdt); pask = now; if(S.st === "meniu"){ ciklas = false; return; } requestAnimationFrame(kadras); S.t += dt; const t = S.t;
  for(let i = TW.length - 1; i >= 0; i--){ const a = TW[i]; a.t += rdt; const u = Math.min(1, a.t / a.dur); a.fn(a.e(u)); if(u >= 1){ TW.splice(i, 1); a.r(); } }
  if(SALA) SALA.anim(t); ORAS.anim(t, dt); if(PIL.visible) PELE.animate(PIL, S.pil, t); if(KAP.visible) PELE.animate(KAP, S.kap, t + 0.4); if(STOV.g.visible) STOV.anim(t);
  if(DKT.visible){ DKT.rotation.y = t * 1.6; DKT.position.y = 0.34 + 1.25 + Math.sin(t * 2.4) * 0.08; }
  KAPS.lempa.material.emissiveIntensity = Math.sin(t * 6) > 0.2 ? 1.6 : 0.2;
  if(S.fin && S.finEina) finTik(rdt);
  R3.render(sc, kam);
}
function paleisk(){ if(!ciklas){ ciklas = true; pask = performance.now(); requestAnimationFrame(kadras); } }
document.addEventListener("visibilitychange", () => { pask = performance.now(); });

/* kapsulės nusileidimas: parašiutas, prisilietimas, pilotas iššoka */
async function leiskis(greit){
  const g = KAPS.g, par = KAPS.par, kup = KAPS.kup, [px, pz] = SL.VIETA.pilotas, [kx, kz] = SL.VIETA.kapsule; PIL.visible = false; g.visible = true; par.visible = true; par.rotation.set(0, 0, 0); par.position.set(0, 0.9, 0); kup.scale.set(1.25, 0.8, 1.25); kup.rotation.z = 0; par.scale.setScalar(1);
  if(greit){ g.position.y = 0.34; g.rotation.z = 0; } else { MK.sfx.whoosh(); await tw(2.1, u => { g.position.y = 0.34 + (1 - u) * 9; g.rotation.z = Math.sin(u * 9) * 0.16 * (1 - u); g.position.x = kx + Math.sin(u * 5) * 0.5 * (1 - u); }, "o"); g.rotation.z = 0; g.position.x = kx; MK.sfx.dig(); tw(0.35, u => { g.position.y = 0.34 + Math.sin(u * PI) * 0.12; }, "l"); }
  /* parašiutas subliūkšta ir nugula šalia */
  const pr = tw(greit ? 0.01 : 0.9, u => { par.rotation.z = -1.5 * u; par.rotation.x = 0.3 * u; kup.rotation.z = 1.05 * u; kup.scale.set(1.25 - 0.05 * u, 0.8 - 0.35 * u, 1.25 - 0.2 * u); par.scale.setScalar(1 - 0.42 * u); par.position.y = 0.9 - 0.72 * u; par.position.x = 0.25 * u; }, "io");
  if(!greit) await wait(350); PIL.visible = true; S.pil = "idle"; PIL.rotation.y = -0.35;
  if(greit){ PIL.position.set(px, 0.34, pz); PIL.scale.setScalar(1.25); } else { MK.sfx.hop(3); await tw(0.55, u => { PIL.position.set(kx + (px - kx) * u, 0.34 + 0.5 + Math.sin(u * PI) * 0.7 - 0.5 * u, kz + (pz - kz) * u); PIL.scale.setScalar(1.25 * Math.min(1, 0.3 + u)); }, "l"); PIL.position.set(px, 0.34, pz); }
  await pr;
}
/* sala nugrimzta, atplaukia nauja */
async function keiskSala(v, greit){
  if(SALA && !greit){ await tw(0.45, u => { salaG.position.y = -u * 13; salaG.rotation.y = u * 0.5; }, "io"); }
  STOV.g.visible = false; DKT.visible = false; KAP.visible = false; KAPS.g.visible = false; PIL.visible = false; K.k = 1; K.tx = 0; K.tz = 0; K.ty = 0.75; kamStatyk();
  rodykSala(v, greit); if(greit){ salaG.position.y = 0; salaG.rotation.y = 0; return; }
  MK.sfx.vroom(); await tw(0.7, u => { salaG.position.y = -(1 - u) * 13; salaG.rotation.y = -(1 - u) * 0.6; }, "o"); salaG.rotation.y = 0;
}

/* =====================================================================  piktogramos, klimatograma  ===================================================================== */
const IK = {
  klim: `<svg viewBox="0 0 18 18"><path d="M3 15V9h2.500v6zM7.800 15V5.500h2.500V15zM12.500 15v-4h2.500v4z" fill="#fff"/><path d="M2.500 6.500 7 3l4 2.500 4.500-3.500" fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  saule: `<svg viewBox="0 0 18 18"><circle cx="9" cy="9" r="4" fill="#fff"/><path d="M9 1v2.500M9 14.500V17M1 9h2.500M14.500 9H17M3.300 3.300l1.800 1.800M12.900 12.900l1.800 1.800M3.300 14.700l1.800-1.800M12.900 5.100l1.800-1.800" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></svg>`,
  zona: `<svg viewBox="0 0 18 18"><path d="M9 1.500 4 8h2.500L3 13h5v3.500h2V13h5l-3.500-5H14z" fill="#fff"/></svg>`,
  juosta: `<svg viewBox="0 0 18 18"><circle cx="9" cy="9" r="7" fill="none" stroke="#fff" stroke-width="1.800"/><path d="M2.500 6.500h13M2.500 11.500h13" stroke="#fff" stroke-width="1.600"/></svg>`,
  uz: `<svg viewBox="0 0 18 18"><ellipse cx="9" cy="12" rx="4" ry="3.300" fill="#fff"/><circle cx="4" cy="8" r="1.800" fill="#fff"/><circle cx="7.300" cy="5" r="1.800" fill="#fff"/><circle cx="10.700" cy="5" r="1.800" fill="#fff"/><circle cx="14" cy="8" r="1.800" fill="#fff"/></svg>`,
  rel: `<svg viewBox="0 0 18 18"><path d="M1 15 6.500 5l3 5 2-3L17 15z" fill="#fff"/></svg>`,
  zem: `<svg viewBox="0 0 18 18"><circle cx="9" cy="9" r="7" fill="none" stroke="#fff" stroke-width="1.800"/><path d="M2 9h14M9 2c3.500 3 3.500 11 0 14M9 2c-3.500 3-3.500 11 0 14" fill="none" stroke="#fff" stroke-width="1.500"/></svg>`,
  gaublys: `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="none" stroke="#fff" stroke-width="2.600"/><path d="M4 15h22M15 4c5 4 5 18 0 22M15 4c-5 4-5 18 0 22" fill="none" stroke="#fff" stroke-width="2"/></svg>`,
  antena: `<svg viewBox="0 0 30 30"><path d="M15 13v13M10 26h10" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><circle cx="15" cy="11" r="3" fill="#ffd76a"/><path d="M8.500 5.500a9 9 0 0 0 0 11M21.500 5.500a9 9 0 0 1 0 11M5 2.500a14 14 0 0 0 0 17M25 2.500a14 14 0 0 1 0 17" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`
};
const IKC = { klim: "#e5484d", saule: "#f2b01e", zona: "#3fae55", juosta: "#3aa0d8", uz0: "#8a6ad8", uz1: "#8a6ad8", uz2: "#8a6ad8", rel: "#a0764a", zem: "#f0761a" };
const ikU = id => IK[id.slice(0, 2) === "uz" ? "uz" : id];
/* Kapitono daiktų ir paties Kapitono piešinėliai */
const DK = {
  salmas: `<svg viewBox="0 0 48 48"><ellipse cx="24" cy="33" rx="20" ry="6" fill="#e2d2a8" stroke="#3a2a14" stroke-width="2"/><path d="M9 32c0-12 6-20 15-20s15 8 15 20z" fill="#f6ecd0" stroke="#3a2a14" stroke-width="2" stroke-linejoin="round"/><path d="M9.500 29h29v3.500h-29z" fill="#a8662c" stroke="#3a2a14" stroke-width="1.500"/><circle cx="24" cy="11" r="2.500" fill="#f6ecd0" stroke="#3a2a14" stroke-width="1.500"/></svg>`,
  dienorastis: `<svg viewBox="0 0 48 48"><rect x="9" y="7" width="30" height="35" rx="4" fill="#a8452a" stroke="#3a2a14" stroke-width="2"/><rect x="13" y="7" width="4" height="35" fill="#7a2f1c"/><rect x="21" y="14" width="14" height="9" rx="2" fill="#ffd23f" stroke="#3a2a14" stroke-width="1.500"/><path d="M36 30v14l-3.500-3-3.500 3V30z" fill="#e5484d" stroke="#3a2a14" stroke-width="1.500" stroke-linejoin="round"/></svg>`,
  kompasas: `<svg viewBox="0 0 48 48"><circle cx="24" cy="26" r="17" fill="#e2a83a" stroke="#3a2a14" stroke-width="2"/><circle cx="24" cy="26" r="12.500" fill="#fffaf0" stroke="#3a2a14" stroke-width="1.500"/><path d="M24 15.500 28 26h-8z" fill="#e5484d"/><path d="M24 36.500 20 26h8z" fill="#3a4352"/><circle cx="24" cy="26" r="2" fill="#e2a83a"/><rect x="20.500" y="4" width="7" height="6" rx="2" fill="#e2a83a" stroke="#3a2a14" stroke-width="1.500"/></svg>`,
  zemelapis: `<svg viewBox="0 0 48 48"><path d="M6 12l12-4 12 4 12-4v28l-12 4-12-4-12 4z" fill="#f6e6bc" stroke="#3a2a14" stroke-width="2" stroke-linejoin="round"/><path d="M18 8v28M30 12v28" stroke="#d9c08a" stroke-width="1.500"/><path d="M11 30c4-6 8 2 12-4s6-2 8-6" fill="none" stroke="#e5484d" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M33 16l4 4M37 16l-4 4" stroke="#e5484d" stroke-width="2.200" stroke-linecap="round"/></svg>`,
  ziuronai: `<svg viewBox="0 0 48 48"><rect x="19" y="14" width="10" height="10" rx="2" fill="#a8662c" stroke="#3a2a14" stroke-width="1.500"/><rect x="6" y="10" width="15" height="24" rx="6" fill="#4a5466" stroke="#3a2a14" stroke-width="2"/><rect x="27" y="10" width="15" height="24" rx="6" fill="#4a5466" stroke="#3a2a14" stroke-width="2"/><circle cx="13.500" cy="34" r="7.500" fill="#7fd8f5" stroke="#3a2a14" stroke-width="2"/><circle cx="34.500" cy="34" r="7.500" fill="#7fd8f5" stroke="#3a2a14" stroke-width="2"/><path d="M10 32a4 4 0 0 1 4-3M31 32a4 4 0 0 1 4-3" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg>`,
  kapitonas: `<svg viewBox="0 0 48 48"><circle cx="9" cy="20" r="7" fill="#c9cfdb" stroke="#3a2a14" stroke-width="2"/><circle cx="39" cy="20" r="7" fill="#c9cfdb" stroke="#3a2a14" stroke-width="2"/><circle cx="9" cy="20" r="3.500" fill="#f4a6b7"/><circle cx="39" cy="20" r="3.500" fill="#f4a6b7"/><ellipse cx="24" cy="29" rx="14" ry="13" fill="#c9cfdb" stroke="#3a2a14" stroke-width="2"/><circle cx="18.500" cy="27" r="2.300" fill="#23262f"/><circle cx="29.500" cy="27" r="2.300" fill="#23262f"/><ellipse cx="24" cy="33" rx="2.600" ry="2" fill="#f4a6b7"/><path d="M19.500 36.500c3 2.500 6 2.500 9 0" fill="none" stroke="#23262f" stroke-width="1.800" stroke-linecap="round"/><path d="M11 18c0-9 5-14 13-14s13 5 13 14z" fill="#f6ecd0" stroke="#3a2a14" stroke-width="2" stroke-linejoin="round"/><ellipse cx="24" cy="18.500" rx="18" ry="3.500" fill="#e2d2a8" stroke="#3a2a14" stroke-width="2"/><path d="M12 15.500h24" stroke="#a8662c" stroke-width="3"/><path d="M14 40c5 4 15 4 20 0l2 5H12z" fill="#e5484d" stroke="#3a2a14" stroke-width="1.800" stroke-linejoin="round"/></svg>`
};
/* klimatograma: stulpeliai – krituliai (mm), linija – temperatūra (°C); o.maza – žemesnė (variantams) */
function klimSVG(v, o){
  o = o || {}; const W = 320, H = o.maza ? 104 : 148, x0 = 30, x1 = W - 34, y0 = o.maza ? 9 : 14, y1 = H - 17, t = v.t, p = v.p;
  const tmin = Math.min(0, Math.floor(Math.min(...t) / 10) * 10), tmax = Math.max(30, Math.ceil(Math.max(...t) / 10) * 10), pm = Math.max(...p), pmax = [100, 200, 300, 400, 600, 800, 1200, 2000, 3000].find(m => m >= pm) || Math.ceil(pm / 1000) * 1000;
  const ty = c => y1 - (c - tmin) / (tmax - tmin) * (y1 - y0), py = mm => y1 - mm / pmax * (y1 - y0), bw = (x1 - x0) / 12, zin = (tmax - tmin) / 10 > 6 ? 20 : 10;
  let s = `<svg class="kg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T.uz.klim)}">`;
  for(let c = tmin; c <= tmax; c += zin) s += `<path class="${c === 0 ? "nl" : "gr"}" d="M${x0} ${ty(c).toFixed(1)}H${x1}"/><text class="ax" x="${x0 - 4}" y="${(ty(c) + 3).toFixed(1)}" text-anchor="end" fill="#c8402f">${sk(c)}</text>`;
  for(let k = 0; k <= 4; k++) s += `<text class="ax" x="${x1 + 4}" y="${(py(pmax * k / 4) + 3).toFixed(1)}" style="fill:#2f7fc0">${pmax * k / 4}</text>`;
  s += `<text class="tl" x="${x0 - 26}" y="${y0 - 5}" fill="#c8402f">°C</text><text class="tl" x="${x1 + 12}" y="${y0 - 5}" fill="#2f7fc0">mm</text>`;
  p.forEach((mm, i) => { const h = y1 - py(mm); s += `<rect class="br" x="${(x0 + i * bw + bw * 0.16).toFixed(1)}" y="${(y1 - h).toFixed(1)}" width="${(bw * 0.68).toFixed(1)}" height="${Math.max(0.5, h).toFixed(1)}" rx="1.500"/>`; });
  s += `<path class="ln" d="${t.map((c, i) => (i ? "L" : "M") + (x0 + (i + 0.5) * bw).toFixed(1) + " " + ty(c).toFixed(1)).join("")}"/>`;
  t.forEach((c, i) => { s += `<circle class="dt" cx="${(x0 + (i + 0.5) * bw).toFixed(1)}" cy="${ty(c).toFixed(1)}" r="2.300"/><text class="mn" x="${(x0 + (i + 0.5) * bw).toFixed(1)}" y="${H - 5}">${T.men[i]}</text>`; });
  return s + "</svg>";
}
/* Saulės aukščio schemėlė */
function sauleSVG(lat){ const s = U.saule(lat), a = s.aukstis * PI / 180, kr = s.kryptis === "s" ? -1 : 1, cx = 37, cy = 42, r = 30, x = cx + Math.cos(a) * r * kr, y = cy - Math.sin(a) * r;
  return `<svg class="sd" viewBox="0 0 74 50"><path d="M4 ${cy}h66" stroke="#b9a585" stroke-width="2" stroke-linecap="round"/><path d="M${cx - r} ${cy}a${r} ${r} 0 0 1 ${2 * r} 0" fill="none" stroke="#f0dfc0" stroke-width="1.500" stroke-dasharray="3 3"/><path d="M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#f2b01e" stroke-width="2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="#ffd23f" stroke="#e0941a" stroke-width="1.500"/><circle cx="${cx}" cy="${cy}" r="2.500" fill="#3a2a14"/><text x="5" y="${cy - 4}" style="font:900 8px var(--kid);fill:#a08a66">Š</text><text x="69" y="${cy - 4}" text-anchor="end" style="font:900 8px var(--kid);fill:#a08a66">P</text><text x="${cx}" y="${cy - 5}" text-anchor="middle" style="font:900 10px var(--kid);fill:#3a2a14">${Math.round(s.aukstis)}°</text></svg>`; }

/* =====================================================================  žemėlapis  ===================================================================== */
const mX = lon => (lon + 180) / 360 * 1000, mY = lat => (1 - Math.log(Math.tan(PI / 4 + lat * PI / 360)) / PI) / 2 * 1000;
const iLon = x => x / 1000 * 360 - 180, iLat = y => (2 * Math.atan(Math.exp(PI * (1 - 2 * y / 1000))) - PI / 2) * 180 / PI;
const YA = mY(-83), ZY0 = 45, ZY1 = YA + 26;   /* žemiau YA – Pietų ašigalio juosta */
const ANT = [[-180, -78], [-165, -78.5], [-150, -77], [-135, -74.5], [-120, -74], [-105, -74.5], [-100, -72.5], [-88, -73], [-78, -73.2], [-72, -70], [-67, -67], [-62, -64.5], [-57, -63.2], [-58.5, -65], [-61.500, -68], [-61, -72], [-60, -75], [-50, -78], [-38, -78], [-28, -76], [-18, -73], [-10, -71], [0, -70], [12, -70], [25, -70], [33, -69], [40, -68.5], [50, -67], [57, -67], [65, -67.800], [72, -69.500], [78, -68.5], [85, -66.800], [95, -66.2], [105, -66.3], [115, -66.2], [125, -66.5], [135, -66], [143, -67], [150, -68.5], [160, -70], [170, -71.5], [166, -75], [165, -77.800], [172, -78.3], [180, -78]];
const zem = $("zem"), ZV = { x: 0, y: 100, w: 1000, h: 700, cw: 1, ch: 1 }, PIN = { x: null, y: null };
let zemSukurtas = false;
function zemKurk(){
  if(zemSukurtas) return; zemSukurtas = true;
  let s = `<g id="zG"><rect x="-800" y="-200" width="2600" height="1500" fill="#8fd0f0"/>`;
  for(let lon = -150; lon <= 180; lon += 30) s += `<path class="gr" d="M${mX(lon)} ${ZY0}V${ZY1}"/>`;
  for(const lat of [60, 30, -30, -60]) s += `<path class="gr" d="M0 ${mY(lat).toFixed(1)}H1000"/>`;
  for(const id in ZM.p) s += `<path class="ln" d="${ZM.p[id]}"/>`;
  s += `<path class="ant" d="M0 ${ZY1}L${ANT.map(q => mX(q[0]).toFixed(1) + " " + mY(q[1]).toFixed(1)).join("L")}L1000 ${ZY1}z"/><rect class="asg" x="0" y="${YA.toFixed(1)}" width="1000" height="${(ZY1 - YA).toFixed(1)}"/><path class="gp" d="M0 ${YA.toFixed(1)}H1000"/>`;
  s += `<path class="gl" d="M0 500H1000"/>` + [23.44, -23.44, 66.56, -66.56].map(l => `<path class="gp" d="M0 ${mY(l).toFixed(1)}H1000"/>`).join("") + `</g><g id="zL"></g><g id="zO"></g>`;
  zem.innerHTML = s;
  new ResizeObserver(() => zemDydis()).observe(zem);
}
const ZL = [[66.56, T.z.polR + " 66,5°"], [60, "60°"], [30, "30°"], [23.44, T.z.atogr + " 23,5°"], [0, T.z.pusiaujas + " 0°"], [-23.44, T.z.atogr + " 23,5°"], [-30, "30°"], [-60, "60°"], [-66.56, T.z.polR + " 66,5°"]];
function zemVB(v, o){
  const a = ZV.cw / ZV.ch, wmax = Math.max(1000, (ZY1 - ZY0) * a); let w = Math.max(50, Math.min(wmax, v.w)), h = w / a, x = v.x, y = v.y;
  if(v.cx != null){ x = v.cx - w / 2; y = v.cy - h / 2; }
  x = w >= 1000 ? (1000 - w) / 2 : Math.max(0, Math.min(1000 - w, x)); y = h >= ZY1 - ZY0 ? ZY0 + (ZY1 - ZY0 - h) / 2 : Math.max(ZY0, Math.min(ZY1 - h, y));
  ZV.x = x; ZV.y = y; ZV.w = w; ZV.h = h; zem.setAttribute("viewBox", `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`);
  const k = w / ZV.cw; let s = ""; const smulk = w < 620;
  ZL.forEach(([lat, tx]) => { if(!smulk && (Math.abs(lat) === 30 || Math.abs(lat) === 60) && ZV.cw < 420) return; const yy = mY(lat); if(yy < y + 12 * k || yy > y + h - 3 * k) return; s += `<text x="${(x + 5 * k).toFixed(2)}" y="${(yy - 3 * k).toFixed(2)}" font-size="${(10 * k).toFixed(2)}" style="font-size:${(10 * k).toFixed(2)}px;stroke-width:${(2.5 * k).toFixed(2)}px">${tx}</text>`; });
  if(YA + 18 * k < y + h + 20 * k) s += `<text x="${(x + w / 2).toFixed(2)}" y="${(Math.min(YA + 14 * k, ZY1 - 3 * k)).toFixed(2)}" text-anchor="middle" style="font-size:${(10 * k).toFixed(2)}px;stroke-width:${(2.5 * k).toFixed(2)}px">↓ ${T.z.asigalis} ↓</text>`;
  $("zL").innerHTML = s; zemZym();
}
function zemDydis(){ if(!zemSukurtas) return; const r = zem.getBoundingClientRect(); if(r.width < 20 || r.height < 20) return; const cx = ZV.x + ZV.w / 2, cy = ZV.y + ZV.h / 2, k = ZV.cw > 1 ? ZV.w / ZV.cw : 0; ZV.cw = r.width; ZV.ch = r.height; zemVB({ cx, cy, w: ZV.pirmas ? Math.max(ZV.w, 50) : 1000 }); if(!ZV.pirmas){ ZV.pirmas = 1; zemPradzia(); } }
function zemPradzia(){ const a = ZV.cw / ZV.ch; if(S.eid === "europa" && S.st !== "meniu"){ zemVB({ cx: 545, cy: 322, w: Math.max(330, 215 * a) }); return; } zemVB({ cx: 500, cy: Math.min(470, ZY0 + 1000 / a / 2 + 30), w: 1000 }); }
/* žymekliai: smeigtukas, tikroji vieta, lankas – ekrane visada vienodo dydžio */
const ZO = { arc: "", ver: null, ratas: "", km: null };
function zemZym(){
  const k = ZV.w / ZV.cw; let s = ZO.ratas ? `<path class="rat" d="${ZO.ratas}"/>` : "";
  if(ZO.arc) s += `<path class="arc" d="${ZO.arc}"/>`;
  if(ZO.ver){ s += `<g class="vt" transform="translate(${ZO.ver.x.toFixed(2)} ${ZO.ver.y.toFixed(2)}) scale(${k.toFixed(4)})"><circle r="15" fill="rgba(46,158,91,.25)"><animate attributeName="r" values="9;19;9" dur="1.6s" repeatCount="indefinite"/></circle><path d="M0 -11l3.200 6.800 7.400.9-5.500 5 1.500 7.300L0 5.400-6.600 9l1.500-7.300-5.500-5 7.400-.9z" fill="#2e9e5b" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><text y="${ZO.ver.y - ZV.y < 46 * k ? 30 : -17}">${esc(ZO.ver.t)}</text></g>`; }
  if(PIN.x != null) s += `<g id="pin" transform="translate(${PIN.x.toFixed(2)} ${PIN.y.toFixed(2)}) scale(${k.toFixed(4)})">${S.st === "spek" ? `<circle r="20" fill="rgba(240,118,26,.16)" stroke="rgba(240,118,26,.6)" stroke-width="2.500"><animate attributeName="r" values="14;24;14" dur="1.4s" repeatCount="indefinite"/></circle>` : ""}<path d="M0 0C-8-11-12-16-12-21a12 12 0 0 1 24 0c0 5-4 10-12 21z" fill="#f0761a" stroke="#fff" stroke-width="2"/><circle cy="-21" r="4.500" fill="#fff"/></g>`;
  $("zO").innerHTML = s;
}
const ekrIZem = (cx, cy) => { const r = zem.getBoundingClientRect(); return [ZV.x + (cx - r.left) / r.width * ZV.w, ZV.y + (cy - r.top) / r.height * ZV.h]; };
const zemIEkr = (x, y) => { const r = zem.getBoundingClientRect(); return [r.left + (x - ZV.x) / ZV.w * r.width, r.top + (y - ZV.y) / ZV.h * r.height]; };
const pinVieta = () => PIN.x == null ? null : { lat: PIN.y > YA ? -90 : iLat(PIN.y), lon: iLon(PIN.x) };
function pinDek(x, y){ if(S.st !== "spek") return; PIN.x = Math.max(0, Math.min(1000, x)); PIN.y = Math.max(ZY0, Math.min(ZY1 - 4, y)); if(PIN.y > YA) PIN.y = (YA + ZY1) / 2; zemZym(); $("goT").innerHTML = T.z.padeta; $("bSp").disabled = false; MK.sfx.tap(); }
function zemArtink(f, ex, ey){ const p = ex == null ? [ZV.x + ZV.w / 2, ZV.y + ZV.h / 2] : ekrIZem(ex, ey), w = ZV.w * f, a = ZV.cw / ZV.ch, wmax = Math.max(1000, (ZY1 - ZY0) * a), w2 = Math.max(50, Math.min(wmax, w)), ff = w2 / ZV.w; zemVB({ x: p[0] - (p[0] - ZV.x) * ff, y: p[1] - (p[1] - ZV.y) * ff, w: w2 }); }
function zemSklandziai(tg, ms){ const a = { cx: ZV.x + ZV.w / 2, cy: ZV.y + ZV.h / 2, w: ZV.w }; return tw((ms || 600) / 1000, u => zemVB({ cx: a.cx + (tg.cx - a.cx) * u, cy: a.cy + (tg.cy - a.cy) * u, w: a.w + (tg.w - a.w) * u }), "io"); }
/* lietimas: bakstelėjimas – smeigtukas, tempimas – stumdymas, du pirštai – artinimas */
{ const P = new Map(); let jud = false, d0 = 0, t0 = 0;
  zem.addEventListener("pointerdown", e => { if(e.button > 0) return; zem.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); if(P.size === 1){ jud = false; t0 = performance.now(); } else { jud = true; const [a, b] = [...P.values()]; d0 = Math.hypot(a.x - b.x, a.y - b.y); } });
  zem.addEventListener("pointermove", e => { const p = P.get(e.pointerId); if(!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if(P.size === 1){ if(!jud && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 7) jud = true; if(jud) zemVB({ x: ZV.x - dx * ZV.w / ZV.cw, y: ZV.y - dy * ZV.h / ZV.ch, w: ZV.w }); p.x = e.clientX; p.y = e.clientY; }
    else if(P.size === 2){ p.x = e.clientX; p.y = e.clientY; const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if(d0 > 10 && d > 10){ zemArtink(d0 / d, mx, my); zemVB({ x: ZV.x - dx / 2 * ZV.w / ZV.cw, y: ZV.y - dy / 2 * ZV.h / ZV.ch, w: ZV.w }); } d0 = d; } });
  const gal = e => { const p = P.get(e.pointerId); if(!p) return; P.delete(e.pointerId); if(e.type === "pointerup" && !jud && P.size === 0 && performance.now() - t0 < 700){ const q = ekrIZem(e.clientX, e.clientY); pinDek(q[0], q[1]); } };
  zem.addEventListener("pointerup", gal); zem.addEventListener("pointercancel", gal);
  zem.addEventListener("wheel", e => { e.preventDefault(); zemArtink(e.deltaY > 0 ? 1.25 : 0.8, e.clientX, e.clientY); }, { passive: false });
  $("zP").onclick = () => { MK.sfx.tap(); const a = { w: ZV.w }; if(PIN.x != null && S.st === "spek" && PIN.x > ZV.x && PIN.x < ZV.x + ZV.w && PIN.y > ZV.y && PIN.y < ZV.y + ZV.h) zemSklandziai({ cx: PIN.x, cy: PIN.y, w: a.w * 0.5 }, 300); else zemSklandziai({ cx: ZV.x + ZV.w / 2, cy: ZV.y + ZV.h / 2, w: a.w * 0.5 }, 300); };
  $("zM").onclick = () => { MK.sfx.tap(); zemSklandziai({ cx: ZV.x + ZV.w / 2, cy: ZV.y + ZV.h / 2, w: ZV.w * 2 }, 300); };
}
/* didžiojo rato lankas tarp dviejų vietų (žemėlapio koordinatėmis) */
function lankas(a, b, n){ const R = PI / 180, f1 = a.lat * R, l1 = a.lon * R, f2 = b.lat * R, l2 = b.lon * R, d = 2 * Math.asin(Math.min(1, Math.sqrt(Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin((l2 - l1) / 2) ** 2))), pts = [];
  for(let i = 0; i <= n; i++){ const u = i / n; if(d < 1e-6){ pts.push([mX(a.lon), mYr(a.lat)]); continue; } const A = Math.sin((1 - u) * d) / Math.sin(d), B = Math.sin(u * d) / Math.sin(d), x = A * Math.cos(f1) * Math.cos(l1) + B * Math.cos(f2) * Math.cos(l2), y = A * Math.cos(f1) * Math.sin(l1) + B * Math.cos(f2) * Math.sin(l2), z = A * Math.sin(f1) + B * Math.sin(f2); pts.push([mX(Math.atan2(y, x) / R), mYr(Math.atan2(z, Math.hypot(x, y)) / R)]); } return pts; }
const mYr = lat => lat < -83 ? Math.min(ZY1 - 4, YA + (-83 - lat) / 7 * (ZY1 - YA - 4)) : Math.max(ZY0, mY(Math.min(84.5, lat)));
const kelias = (pts, iki) => { let s = ""; for(let i = 0; i < Math.min(pts.length, iki); i++) s += (i && Math.abs(pts[i][0] - pts[i - 1][0]) < 300 ? "L" : "M") + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1); return s; };
function ratasApie(v, km){ const R = PI / 180, d = km / 6371, f1 = v.lat * R, l1 = v.lon * R, pts = []; for(let i = 0; i <= 60; i++){ const br = i / 60 * 2 * PI, f2 = Math.asin(Math.sin(f1) * Math.cos(d) + Math.cos(f1) * Math.sin(d) * Math.cos(br)), l2 = l1 + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(f1), Math.cos(d) - Math.sin(f1) * Math.sin(f2)); let lon = l2 / R; lon = ((lon + 540) % 360) - 180; pts.push([mX(lon), mYr(f2 / R)]); } return kelias(pts, 99); }
function zemValyk(){ PIN.x = PIN.y = null; ZO.arc = ""; ZO.ver = null; ZO.ratas = ""; zemZym(); }
function zemI(host){ if(zem.parentNode !== host){ host.insertBefore(zem, host.firstChild); } zemDydis(); }

/* =====================================================================  HUD ir skydas  ===================================================================== */
function hudDots(){ let s = ""; for(let i = 0; i < U.N; i++){ const r = S.rez[i]; s += `<i class="${r != null ? "g" + r : i === S.i && !S.fin ? "c" : ""}"></i>`; } s += `<i class="f ${S.fin ? (S.finRez ? "g3" : "c") : ""}"></i>`; $("zm").innerHTML = s; }
function hudTsk(pop){ $("tsk").textContent = S.tsk + " " + T.z.tsk; if(pop){ $("tsk").classList.remove("pop"); void $("tsk").offsetWidth; $("tsk").classList.add("pop"); } }
function hudEn(delta){ const e = Math.max(0, Math.min(U.EN.max, S.en)); $("sgI").style.width = e + "%"; $("sgN").textContent = Math.round(e); const sg = $("sg"); sg.classList.toggle("vid", e < 50 && e >= 25); sg.classList.toggle("maz", e < 25);
  if(delta){ const em = $("sgE"); em.textContent = (delta > 0 ? "+" : "−") + Math.abs(delta); em.className = delta > 0 ? "" : "m"; void em.offsetWidth; em.classList.add("r"); } }
function kortele(sm, q, h, fin){ const uk = $("uk"); uk.classList.toggle("fn", !!fin); $("ukA").innerHTML = fin ? IK.antena : IK.gaublys; $("ukS").textContent = sm; $("ukQ").textContent = q; $("ukH").textContent = h || ""; uk.classList.remove("sl"); requestAnimationFrame(dydis); }
function skydas(kas){   /* kas: "sm" (užuominos + žemėlapis), "var" (variantai), "rez" (rezultatas) */
  const sd = $("skyd"); sd.classList.toggle("sm", kas === "sm"); $("tabs").hidden = kas !== "sm"; $("pV").hidden = kas !== "var"; $("pR").hidden = kas !== "rez"; if(kas === "sm") tab(S.tab || "U"); else { $("pU").hidden = true; $("pZ").hidden = true; } $("finL").hidden = !(S.fin && kas === "sm"); }
function tab(k){ S.tab = k; $("tabU").classList.toggle("on", k === "U"); $("tabZ").classList.toggle("on", k === "Z"); $("pU").hidden = k !== "U"; $("pZ").hidden = k !== "Z"; if(matchMedia("(min-width:900px) and (min-height:520px)").matches){ $("pU").hidden = false; $("pZ").hidden = false; } zemI($("zemW")); }
$("tabU").onclick = () => { MK.sfx.tap(); tab("U"); }; $("tabZ").onclick = () => { MK.sfx.tap(); tab("Z"); };
/* užuominų kortelės */
function uzPiesk(){
  const v = S.v, fin = S.fin, atv = S.atv, jau = fin && S.uz.some(u => u.id !== "klim" && atv.has(u.id));
  let s = `<div class="uzh"><b>${fin ? T.uz.pasirink : T.uz.kiek}</b><span>${fin ? "" : T.uz.kiekP}</span></div><div class="uzg" style="grid-auto-flow:dense">`;
  S.uz.forEach(u => { const ic = `<i style="background:${IKC[u.id]}">${ikU(u.id)}</i>`;
    if(atv.has(u.id)){ if(u.id === "klim") s += `<div class="uc atv kl" data-a="klim"><div class="kt">${ic}<div><small>${u.lais ? T.uz.nemokama : T.uz.atverta}</small><b style="font:900 13px var(--kid)">${u.pav}</b></div></div>${klimSVG(v)}<div class="kmet">${esc(u.t)}</div></div>`;
      else s += `<div class="uc atv" data-a="${u.id}">${ic}<div class="tx"><small>${u.pav}</small><b>${esc(u.t)}</b></div>${u.id === "saule" ? sauleSVG(v.lat) : ""}</div>`; }
    else if(!jau) s += `<button type="button" class="uc" data-u="${u.id}">${ic}<div><small>${T.uz.atverti}</small><b>${u.pav}</b></div><u>${fin ? (jau ? T.uz.uzrakinta : "1×") : fmt(T.uz.kaina, { n: u.kaina })}</u></button>`; });
  $("pU").innerHTML = s + "</div>"; const n = S.uz.filter(u => !atv.has(u.id)).length; $("tabU").innerHTML = T.z.tabU + (n && !jau ? ` <u>${n}</u>` : ""); $("tabZ").textContent = T.z.tabZ;
}
$("pU").addEventListener("click", e => { const b = e.target.closest("[data-u]"); if(!b || S.st !== "spek") return; atverk(b.dataset.u); });
function atverk(id){ const u = S.uz.find(x => x.id === id); if(!u || S.atv.has(id)) return; if(S.fin && S.uz.some(x => x.id !== "klim" && S.atv.has(x.id))) return; S.atv.add(id); MK.sfx.coins();
  if(!S.fin && !u.lais){ S.kaina += u.kaina; S.en -= U.EN.uzuomina; hudEn(-U.EN.uzuomina); if(S.en < 25) MK.sfx.beep(); }
  uzPiesk(); const el = $("pU").querySelector(`[data-a="${id}"]`); if(el && el.scrollIntoView) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }

/* =====================================================================  žaidimo eiga  ===================================================================== */
function pradek(eid){
  C = store(); const e = U.eksp(eid); Object.assign(S, { st: "leid", eid, e, K: U.kelione(eid, Math.random, C.seen), i: -1, tsk: 0, en: U.EN.pradzia, rez: [], fin: false, finRez: 0, band: 1, tab: "U", t: S.t || 0, finEina: false });
  MK.unlock(); $("zaid").hidden = false; document.body.style.overflow = "hidden"; $("zaid").className = ""; $("pab").hidden = true; $("fint").hidden = true; $("isd").hidden = true; $("skyd").classList.add("sl"); $("uk").classList.add("sl");
  $("sgT").textContent = T.z.signalas; $("sg").style.visibility = ""; hudDots(); hudTsk(); hudEn(); zemKurk(); dydis(); paleisk(); kitas(true);
}
async function kitas(pirmas){
  if(S.i + 1 >= U.N){ finIvadas(); return; }
  if(!pirmas && S.en - U.EN.nusileidimas <= 0){ prarasta(); return; }
  S.i++; S.en -= U.EN.nusileidimas; hudEn(-U.EN.nusileidimas); await nusileisk(S.K.uzd[S.i], false);
}
async function nusileisk(u, fin){
  const v = U.pagal(u.vid), e = S.e; Object.assign(S, { st: "leid", u, v, uz: null, atv: new Set(), kaina: 0, tab: "U" }); hudDots();
  $("skyd").classList.add("sl"); kortele(fin ? T.fin.pavad : fmt(T.z.sigNr, { n: S.i + 1, m: U.N }) + " · " + T.e[e.id][0], T.z.leidziames, T.z.leidH, fin);
  await keiskSala(v); if(S.st !== "leid" || S.u !== u) return; await leiskis(); if(S.st !== "leid" || S.u !== u) return;
  zemValyk(); zemPradzia(); S.st = "spek";
  if(u.tip === "smeigtukas"){ S.uz = U.uzuominos(v, e, fin); S.uz.forEach(x => { if(x.lais) S.atv.add(x.id); }); uzPiesk(); $("goT").innerHTML = T.z.padek; $("bSp").textContent = T.z.speti; $("bSp").disabled = true; skydas("sm"); kortele(fin ? T.fin.pavad : fmt(T.z.sigNr, { n: S.i + 1, m: U.N }) + " · " + T.e[e.id][0], u.q, fin ? fmt(T.fin.ribos, { km: kmT(e.finR) }) : u.nur, fin); if(fin) finStart(); }
  else { variantai(); skydas("var"); kortele(fmt(T.z.sigNr, { n: S.i + 1, m: U.N }) + " · " + T.e[e.id][0], u.q, u.nur); }
  $("skyd").classList.remove("sl"); MK.sfx.hop(5); setTimeout(() => { dydis(); zemDydis(); }, 450);
}
/* alternatyvios užduotys: klimatogramos, zonos, juostos */
function variantai(){
  const u = S.u, v = S.v, R = "ABCD"; let s = "";
  if(u.tip === "klimatograma") s = `<div class="var kv" id="var">${u.var.map((x, i) => `<button type="button" data-i="${i}"><u>${R[i]}</u>${klimSVG(U.pagal(x.id), { maza: 1 })}</button>`).join("")}</div>`;
  else s = `<div class="uc atv kl" style="flex:none"><div class="kt"><i style="background:${IKC.klim}">${IK.klim}</i><div><small>${T.uz.nemokama}</small><b style="font:900 13px var(--kid)">${T.uz.klim}</b></div></div>${klimSVG(v, { maza: 1 })}</div><div class="var" id="var">${u.var.map((x, i) => `<button type="button" data-i="${i}"><u>${R[i]}</u><span>${esc(x.t)}</span></button>`).join("")}</div>`;
  $("pV").innerHTML = s;
}
$("pV").addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if(b && S.st === "spek") rink(+b.dataset.i); });
function irasyk(v){ C = store(); C.seen[v.id] = (C.seen[v.id] || 0) + 1; C.viet[v.id] = 1; MK.set(SAUG, C); }
async function rink(i){
  const u = S.u, ok = i === u.ats, bs = $("var").querySelectorAll("button"); S.st = "rez"; $("var").classList.add("uzr"); bs[i].classList.add(ok ? "ok" : "ne"); bs[u.ats].classList.add("ok");
  const tsk = ok ? 100 : 0, en = ok ? U.EN.altGerai : 0; S.tsk += tsk; S.en = Math.min(U.EN.max, S.en + en); S.rez[S.i] = ok ? 3 : 0; hudDots(); hudTsk(ok); if(en) hudEn(en); irasyk(S.v);
  if(ok){ MK.sfx.good(); S.pil = "cheer"; setTimeout(() => { S.pil = "idle"; }, 1600); } else MK.sfx.bad();
  await wait(ok ? 900 : 1500); if(S.st !== "rez" || S.u !== u) return;
  rezultatas({ kl: ok ? 3 : 0, pav: ok ? T.z.rAltOk : T.z.rAltNe, tsk, en, alt: u.tip === "klimatograma" ? "" : fmt(T.z.rAltAts, { a: esc(u.var[u.ats].t) }), km: null });
}
/* spėjimas smeigtuku */
$("bSp").onclick = () => speti();
async function speti(laikas){
  if(S.st !== "spek" || S.u.tip !== "smeigtukas") return; const p = pinVieta(), v = S.v, e = S.e; if(!p && !laikas) return;
  S.st = "rez"; S.finEina = false; $("zaid").classList.remove("gal"); const km = p ? U.atstumas(p.lat, p.lon, v.lat, v.lon) : null; irasyk(v);
  if(S.fin){ finGalas(p, km); return; }
  const r = U.taskai(km, S.kaina, e), en = U.ikrova(r.baz), kl = r.baz >= 100 ? 3 : r.baz >= 50 ? 2 : r.baz > 0 ? 1 : 0; S.tsk += r.tsk; S.en = Math.min(U.EN.max, S.en + en); S.rez[S.i] = kl; hudDots(); hudTsk(r.tsk > 0); if(en) hudEn(en);
  if(kl >= 2){ MK.sfx.good(); S.pil = "cheer"; setTimeout(() => { S.pil = "idle"; }, 1800); } else if(kl === 1) MK.sfx.hop(2); else MK.sfx.bad();
  rezultatas({ kl, pav: T.z["r" + kl], tsk: r.tsk, en, km, p });
}
/* rezultato kortelė: žemėlapis su lanku, vieta, klimatograma, faktas */
async function rezultatas(o){
  const v = S.v, fin = S.fin, paskutine = S.i + 1 >= U.N;
  let s = `<div class="zmz" id="zmz">${o.km != null ? `<div class="kmz">${fmt(T.z.km, { n: kmT(o.km) })}</div>` : ""}</div><div class="rk g${o.kl}"><h3><i style="font-style:normal">${o.pav}</i>${o.en ? `<em>⚡ +${o.en}</em>` : ""}<span>${fmt(T.z.rTsk, { n: o.tsk })}</span></h3>`;
  if(o.km != null) s += `<p>${fmt(T.z.rKm, { km: kmT(o.km) })}</p>`; if(o.alt) s += `<p>${o.alt}</p>`;
  s += `<p class="vt"><small>${T.z.rCia}</small>${esc(U.vietaT(v))}</p><div class="zj"><u>${esc(U.zonaT(v))}</u><u>${esc(U.juostaT(v))}</u></div><div class="fk"><small>${T.z.rFaktas}</small>${esc(v.f)}</div>`;
  s += `<details${S.u.tip === "klimatograma" || !S.atv || !S.atv.has("klim") ? " open" : ""}><summary>${T.uz.klim}</summary>${klimSVG(v)}</details><button type="button" class="mk-btn" id="rzB">${paskutine ? T.z.iFinala : T.z.kitas}</button></div>`;
  $("pR").innerHTML = s; skydas("rez"); zemI($("zmz")); $("rzB").onclick = () => { MK.sfx.tap(); if(S.st === "rez") kitas(); };
  await zemRodykAts(o.p, v);
}
async function zemRodykAts(p, v, R){
  const tv = { x: mX(v.lon), y: mYr(v.lat) }; ZO.ver = { x: tv.x, y: tv.y, t: v.v.split(" (")[0] }; if(R) ZO.ratas = ratasApie(v, R);
  if(!p){ zemZym(); await zemSklandziai({ cx: tv.x, cy: tv.y, w: 420 }, 700); return; }
  const pts = lankas(p, v, 48), xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), a = ZV.cw / ZV.ch, w = Math.max(160, (x1 - x0) * 1.5 + 40, ((y1 - y0) * 1.7 + 50) * a);
  zemZym(); await zemSklandziai({ cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 - 6 * (w / ZV.cw), w }, 650); await tw(0.7, u => { ZO.arc = kelias(pts, Math.round(u * 49)); zemZym(); }, "io");
}
/* ----- signalas prarastas ----- */
function prarasta(){ S.st = "galas"; MK.sfx.bad(); $("skyd").classList.add("sl"); $("uk").classList.add("sl"); $("zaid").classList.add("trk"); setTimeout(() => $("zaid").classList.remove("trk"), 900); C = store(); C.rek = Math.max(C.rek || 0, S.tsk); MK.set(SAUG, C);
  perdanga(`<div class="pk ne"><div class="dk">${IK.antena.replace(/#fff/g, "#5a6070").replace("#ffd76a", "#e5484d")}</div><h3>${T.z.prarasta}</h3><p>${fmt(T.z.prarastaT, { t: S.tsk })}</p><button type="button" class="mk-btn" data-a="nauja">${T.z.naujaKel}</button><button type="button" class="mk-btn ghost" data-a="meniu">${T.z.meniu}</button></div>`); }
function perdanga(html){ const p = $("pab"); p.innerHTML = html; p.hidden = false; }
$("pab").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if(!b) return; MK.sfx.tap(); const a = b.dataset.a; $("pab").hidden = true;
  if(a === "nauja") pradek(S.eid); else if(a === "meniu") iMeniu(); else if(a === "kita"){ const i = E.findIndex(x => x.id === S.eid); pradek(E[Math.min(E.length - 1, i + 1)].id); } else if(a === "dar") finDar(); else if(a === "valio"){ MK.confetti(60); iMeniu(); } });

/* =====================================================================  finalas „Paskutinis signalas“  ===================================================================== */
function finIvadas(){
  S.st = "finIv"; S.fin = true; hudDots(); $("skyd").classList.add("sl"); $("uk").classList.add("sl"); $("sg").style.visibility = "hidden"; $("zaid").classList.add("fin", "trk"); setTimeout(() => $("zaid").classList.remove("trk"), 1100);
  MK.sfx.beep(true); setTimeout(() => MK.sfx.beep(true), 300); setTimeout(() => MK.sfx.vroom(), 600); hemi.intensity *= 0.55; sun.intensity *= 0.5;
  $("finA").innerHTML = IK.antena; $("finT").textContent = S.band > 1 ? T.fin.dar : T.fin.atejo; $("finQ").textContent = T.fin.kss; $("finP").innerHTML = (S.band > 1 ? T.fin.darT + " " : "") + fmt(T.fin.taisykle, { s: U.FIN_S, km: kmT(S.e.finR) }); $("finB").textContent = T.fin.pirmyn; $("fint").hidden = false;
}
$("finB").onclick = async () => { if(S.st !== "finIv") return; MK.sfx.tap(); $("fint").hidden = true; await nusileisk(S.band > 1 ? S.K.ats : S.K.fin, true); hemi.intensity *= 0.62; sun.intensity *= 0.55; };
function finStart(){ S.finL = U.FIN_S; S.finEina = true; S.finSek = U.FIN_S; $("finS").textContent = fmt(T.fin.laikas, { s: U.FIN_S }); $("finJ").style.transform = "scaleX(1)"; $("finR").textContent = fmt(T.fin.ribos, { km: kmT(S.e.finR) }); }
function finTik(dt){ S.finL = Math.max(0, S.finL - dt); $("finJ").style.transform = `scaleX(${(S.finL / U.FIN_S).toFixed(4)})`; const s = Math.ceil(S.finL); if(s !== S.finSek){ S.finSek = s; $("finS").textContent = fmt(T.fin.laikas, { s }); if(s <= 10){ $("zaid").classList.add("gal"); MK.sfx.beep(s <= 3); } } if(S.finL <= 0){ S.finEina = false; speti(true); } }
async function finGalas(p, km){
  const v = S.v, e = S.e, ok = km != null && km <= e.finR; $("skyd").classList.add("sl"); S.st = "finRez";
  /* žemėlapis pilname skyde: lankas, leistinas spindulys */
  $("pR").innerHTML = `<div class="zmz" id="zmz" style="height:100%;flex:1">${km != null ? `<div class="kmz">${fmt(T.z.km, { n: kmT(km) })}</div>` : ""}</div>`; skydas("rez"); zemI($("zmz")); $("skyd").classList.remove("sl"); $("uk").classList.add("sl");
  await zemRodykAts(p, v, e.finR); await wait(700); if(S.st !== "finRez") return;
  if(ok) finLaimeta(km); else finPralaimeta(km);
}
async function finLaimeta(km){
  const e = S.e, v = S.v, pask = e.daiktas === "kapitonas", pct = Math.round(S.tsk / (U.N * 100) * 100), zv = U.zvaigzdes(pct), i = E.indexOf(e), buvo = rastaE(e);
  S.finRez = 1; hudDots(); C = store(); C.rasta[e.id] = 1; C.rek = Math.max(C.rek || 0, S.tsk); MK.set(SAUG, C); MK.best(GAME, e.id, zv);
  $("zaid").classList.remove("fin", "gal"); $("blyksnis").classList.remove("r"); void $("blyksnis").offsetWidth; $("blyksnis").classList.add("r"); MK.sfx.good(); rodykSala(v, true); $("skyd").classList.add("sl");
  /* stovykla, daiktas arba pats Kapitonas */
  const [sx, sz] = SL.VIETA.stovykla; STOV.g.visible = true; STOV.g.scale.setScalar(0.01); tw(0.6, u => STOV.g.scale.setScalar(Math.max(0.01, u)), "b"); S.pil = "cheer";
  { const platus = matchMedia("(min-width:900px) and (min-height:520px)").matches, dy0 = K.dy, dy1 = platus ? 0 : Math.min(0, 118 - K.H / 2), kk = platus ? 0.3 : 0.4; tw(1.2, u => { K.k = 1 - kk * u; K.tx = (sx + 0.5) * u; K.tz = sz * u * 0.6; K.ty = 0.75 + 0.15 * u; K.dy = dy0 + (dy1 - dy0) * u; kamStatyk(); }, "io"); }
  if(pask){ KAP.visible = true; KAP.position.set(sx - 0.15, 0.34, sz - 0.2); KAP.rotation.y = 0.2; KAP.scale.setScalar(0.01); S.kap = "cheer"; await wait(500); MK.sfx.hop(6); await tw(0.7, u => { KAP.scale.setScalar(1.3 * Math.max(0.01, u)); KAP.position.set(sx - 0.15 + 0.5 * u, 0.34 + Math.sin(u * PI) * 0.6, sz - 0.2 + 0.75 * u); }, "o"); }
  else { while(DKT.children.length) DKT.remove(DKT.children[0]); const d = SL.daiktas(e.daiktas); d.scale.setScalar(1.25); DKT.add(d); DKT.position.set(sx + 0.55, 1.6, sz + 0.55); DKT.visible = true; DKT.scale.setScalar(0.01); await wait(450); MK.sfx.coins(); await tw(0.6, u => DKT.scale.setScalar(Math.max(0.01, u)), "b"); }
  MK.confetti(pask ? 90 : 50); MK.sfx.win(); await wait(pask ? 2200 : 1700);
  const D = T.mis.daiktai[e.daiktas], kitaE = E[i + 1], st = MK.starRow(zv, "big");
  if(pask){ perdanga(`<div class="pk isg"><div class="dk">${DK.kapitonas}</div><h3>${T.fin.isgelb}</h3><div class="dj">${E.slice(0, 5).map((x, k) => `<i style="animation-delay:${0.3 + k * 0.15}s">${DK[x.daiktas]}</i>`).join("")}</div>${st}<p>${T.fin.isgelbT}</p><p class="sm">${fmt(T.fin.zv, { t: S.tsk, m: U.N * 100, p: pct })}</p><button type="button" class="mk-btn" data-a="valio">${T.fin.isgelbB}</button><button type="button" class="mk-btn ghost" data-a="nauja">${T.fin.darKarta}</button></div>`); setTimeout(() => MK.confetti(80), 900); setTimeout(() => MK.confetti(80), 2200); }
  else perdanga(`<div class="pk"><div class="dk">${DK[e.daiktas]}</div><h3>${T.fin.pagauta}</h3><h4>${fmt(T.fin.radai, { d: D[0] })}</h4>${st}<p>${D[1]} ${fmt(T.fin.radaiT, { v: esc(U.vietaT(v)), k: kmT(km) })}</p><p class="sm">${fmt(T.fin.zv, { t: S.tsk, m: U.N * 100, p: pct })}</p>${kitaE && !buvo ? `<p class="at">🔓 ${fmt(T.fin.atrak, { e: T.e[kitaE.id][0] })}</p>` : ""}${kitaE ? `<button type="button" class="mk-btn" data-a="kita">${T.fin.kita}</button>` : ""}<button type="button" class="mk-btn alt" data-a="nauja">${T.fin.darKarta}</button><button type="button" class="mk-btn ghost" data-a="meniu">${T.z.meniu}</button></div>`);
  const zs = $("pab").querySelectorAll(".mk-srow.big .mk-star"); zs.forEach((s, k) => { if(k < zv) setTimeout(() => { s.classList.add("show"); MK.sfx.star(k); }, 400 + k * 330); });
}
function finPralaimeta(km){
  const e = S.e, v = S.v, galima = S.band === 1 && S.K.ats; MK.sfx.bad(); $("zaid").classList.add("trk"); setTimeout(() => $("zaid").classList.remove("trk"), 900); $("zaid").classList.remove("gal"); C = store(); C.rek = Math.max(C.rek || 0, S.tsk); MK.set(SAUG, C);
  perdanga(`<div class="pk ne"><div class="dk">${IK.antena.replace(/#fff/g, "#5a6070").replace("#ffd76a", "#e5484d")}</div><h3>${T.fin.nepavyko}</h3><p>${km == null ? fmt(T.fin.nepLaikas, { v: esc(U.vietaT(v)) }) : fmt(T.fin.nepT, { km: kmT(km), r: kmT(e.finR), v: esc(U.vietaT(v)) })}</p>${galima ? `<button type="button" class="mk-btn" data-a="dar">${T.fin.dar}</button>` : ""}<button type="button" class="mk-btn${galima ? " alt" : ""}" data-a="nauja">${T.z.naujaKel}</button><button type="button" class="mk-btn ghost" data-a="meniu">${T.z.meniu}</button></div>`);
}
function finDar(){ S.band = 2; $("skyd").classList.add("sl"); finIvadas(); }

/* =====================================================================  meniu, istorija  ===================================================================== */
function iMeniu(){ S.st = "meniu"; S.finEina = false; TW.length = 0; $("zaid").hidden = true; $("zaid").className = ""; document.body.style.overflow = ""; meniu(); }
$("bIs").onclick = () => { MK.sfx.tap(); if(S.st === "galas" || S.st === "finRez" && !$("pab").hidden){ iMeniu(); return; } S.pauze = S.finEina; S.finEina = false; $("isT").textContent = T.z.iseiti; $("isN").textContent = T.z.ne; $("isY").textContent = T.z.taip; $("isd").hidden = false; };
$("isN").onclick = () => { MK.sfx.tap(); $("isd").hidden = true; if(S.pauze) S.finEina = true; }; $("isY").onclick = () => { MK.sfx.tap(); $("isd").hidden = true; iMeniu(); };
/* nuotrauka iš 3D scenos (meniu paveikslėliams ir istorijai) */
function foto(W, H, kr, zem, lat, o){
  o = o || {}; try{ const senas = SALA, st = { k: K.k, tx: K.tx, ty: K.ty, tz: K.tz, d: K.d, dy: K.dy, W: K.W, H: K.H }; salaG.position.y = 0; salaG.rotation.y = 0; rodykSala({ kr, zem, lat }, true);
    KAPS.g.visible = !!o.kaps; PIL.visible = !!o.pil; KAP.visible = !!o.kap; STOV.g.visible = !!o.stov; DKT.visible = false; ORAS.g.forEach(g => g.visible = false);
    if(o.kaps){ KAPS.g.position.set(SL.VIETA.kapsule[0] - (o.ore ? 0.8 : 0), 0.34 + (o.ore || 0), SL.VIETA.kapsule[1]); KAPS.g.rotation.z = o.ore ? 0.12 : 0; KAPS.par.rotation.set(0, 0, 0); KAPS.kup.rotation.z = 0; KAPS.par.position.set(0, 0.9, 0); KAPS.par.scale.setScalar(1); KAPS.kup.scale.set(1.25, 0.8, 1.25); if(!o.ore){ KAPS.par.rotation.z = -1.5; KAPS.par.rotation.x = 0.3; KAPS.kup.rotation.z = 1.05; KAPS.par.scale.setScalar(0.58); KAPS.par.position.set(0.25, 0.18, 0); KAPS.kup.scale.set(1.2, 0.45, 1.05); } }
    if(o.pil){ PIL.position.set(SL.VIETA.pilotas[0], 0.34, SL.VIETA.pilotas[1]); PIL.rotation.y = -0.35; PELE.animate(PIL, o.pil, 0.2); }
    if(o.kap){ KAP.position.set(SL.VIETA.pilotas[0] - 0.2, 0.34, SL.VIETA.pilotas[1] - 0.1); KAP.rotation.y = -0.2; KAP.scale.setScalar(1.45); PELE.animate(KAP, o.kap, 0.17); }
    if(o.stov){ STOV.g.scale.setScalar(1); STOV.anim(1.2); } s_anim(o.t || 2);
    R3.setPixelRatio(1); R3.setSize(W, H, false); const tg = Math.tan(15 * PI / 180); Object.assign(K, { W, H, dy: 0, k: o.k || 1, tx: o.tx || 0, ty: o.ty == null ? 0.75 : o.ty, tz: 0, d: Math.max(4.35 * H / (tg * W), 3.75 / tg) }); kamStatyk(); R3.render(sc, kam); const url = cv.toDataURL("image/png");
    R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); Object.assign(K, st); KAPS.g.visible = PIL.visible = KAP.visible = STOV.g.visible = false; KAPS.g.position.set(SL.VIETA.kapsule[0], 0.34, SL.VIETA.kapsule[1]); KAPS.g.rotation.z = 0; KAP.scale.setScalar(1.25); if(senas && senas !== SALA){ salaG.remove(SALA.g); SALA = null; } return url; } catch(err){ console.error(err); return ""; }
}
function s_anim(t){ if(SALA) SALA.anim(t); }
const MINI = { europa: ["kietalapiai:pakrante", "europa", 40], siaure: ["taiga:upe", "azija", 60], karstis: ["savanos", "afrika", 5], pietus: ["arktines-dykumos:pakrante", "antarktida", -70], kalnai: ["kalnai", "p-amerika", -15], pasaulis: ["dregnieji:upe", "p-amerika", -3] }, MINIURL = {};
const TASKAI = { europa: [14, 49], siaure: [100, 63], karstis: [22, 10], pietus: [134, -25], kalnai: [-68, -18], pasaulis: [-102, 42] };
function herojus(){
  const na = E.filter(rastaE).length, dab = Math.min(E.length - 1, na); let s = `<svg viewBox="40 150 920 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`;
  for(const id in ZM.p) s += `<path class="ln" d="${ZM.p[id]}"/>`;
  const P = E.map(e => [mX(TASKAI[e.id][0]), mY(TASKAI[e.id][1])]), kr = (a, b) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${((a[0] + b[0]) / 2).toFixed(1)} ${(Math.min(a[1], b[1]) - 46).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  for(let i = 0; i < P.length - 1; i++) s += `<path class="rt${i < na ? " pr" : ""}" d="${kr(P[i], P[i + 1])}"/>`;
  E.forEach((e, i) => { const r = rastaE(e); s += `<g class="tsk ${r ? "ra" : i === dab ? "da" : ""}" transform="translate(${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)})"><circle r="16"/>${r ? `<g transform="translate(-12 -12) scale(.5)">${DK[e.daiktas].replace(/<\/?svg[^>]*>/g, "")}</g>` : `<text y="5">${i === E.length - 1 ? "?" : i + 1}</text>`}</g>`; });
  if(na < E.length) s += `<g transform="translate(${P[dab][0].toFixed(1)} ${(P[dab][1] - 30).toFixed(1)})"><g class="kps"><path d="M-13 -8a13 11 0 0 1 26 0z" fill="#f0761a" stroke="#3a2a14" stroke-width="1.600"/><path d="M-13 -8 -3 6M13 -8 3 6M0 -8v14" stroke="#3a2a14" stroke-width="1"/><rect x="-5" y="5" width="10" height="9" rx="3" fill="#fff" stroke="#3a2a14" stroke-width="1.600"/></g></g>`;
  $("hero").innerHTML = s + `</svg><div class="hz">${T.mis.marsrutas}</div>`;
}
function meniu(){
  C = store(); const best = MK.best(GAME), na = E.filter(rastaE).length, visi = na === E.length, zv = E.reduce((a, e) => a + (best[e.id] || 0), 0);
  $("t1").innerHTML = T.h1; $("t2").textContent = T.lead; $("t3").textContent = T.note; $("t4").textContent = T.ekspedicijos; $("bIst").textContent = T.istorija; $("bKaip").textContent = T.kaipZaisti; $("bZin").textContent = T.zinynas; herojus();
  const tk = $("tk"); tk.className = "tk" + (visi ? " vs" : ""); tk.innerHTML = `<div class="tv">${DK.kapitonas}</div><div><b>${visi ? T.mis.rastas : T.mis.dingo}</b><span>${fmt(T.mis.tikslas, { a: Math.min(5, na), b: 5 })}${na === 5 ? " · " + T.mis.arti : ""}</span><div class="tj">${E.map((e, i) => `<i class="${rastaE(e) ? "on" : ""}" title="${esc(T.mis.daiktai[e.daiktas][0])}">${rastaE(e) ? DK[e.daiktas] : i === 5 ? "?" : i + 1}</i>`).join("")}</div></div>`;
  $("stat").innerHTML = `<div><b>${zv} / ${E.length * 3}</b>${T.statZv}</div><div><b>${Object.keys(C.viet).filter(id => U.pagal(id)).length} / ${U.vietos().length}</b>${T.statViet}</div><div><b>${C.rek || 0}</b>${T.statRek}</div>`;
  $("ms").innerHTML = E.map((e, i) => { const atr = atrakinta(i), r = rastaE(e), z = best[e.id] || 0; return `<button type="button" class="mr${atr ? "" : " uz"}${r ? " atk" : ""}" data-e="${e.id}"${atr ? "" : " disabled"}><span class="mi"><img alt="" data-m="${e.id}"${MINIURL[e.id] ? ` src="${MINIURL[e.id]}"` : ""}></span><span><em>${fmt(T.vietu, { n: U.ekspVietos(e.id).length })}</em><b>${T.e[e.id][0]}</b><span>${atr ? T.e[e.id][1] : T.uzrakinta}</span><span class="bs"><span class="zv">${"★".repeat(z)}<i>${"★".repeat(3 - z)}</i></span>${atr ? `<u>${T.nusileidimu}</u>` : ""}</span></span><span class="nr">${r ? DK[e.daiktas] : atr ? i + 1 : "🔒"}</span></button>`; }).join("");
  setTimeout(miniatiuros, 60);
}
function miniatiuros(){ if(S.st !== "meniu") return; const e = E.find(x => !MINIURL[x.id]); if(!e) return; const m = MINI[e.id]; MINIURL[e.id] = foto(192, 168, m[0], m[1], m[2], { k: 0.9, ty: 0.9 }); const im = document.querySelector(`img[data-m="${e.id}"]`); if(im && MINIURL[e.id]) im.src = MINIURL[e.id]; setTimeout(miniatiuros, 30); }
$("ms").addEventListener("click", e => { const b = e.target.closest(".mr"); if(!b || b.disabled) return; MK.unlock(); MK.sfx.tap(); const eid = b.dataset.e; C = store(); if(!C.ist){ istorija(() => pradek(eid)); } else pradek(eid); });
/* istorijos įžanga: 3 kadrai */
const IST = { i: 0, url: [], po: null };
function istKadras(i){ if(!IST.url[i]) IST.url[i] = i === 0 ? foto(640, 400, "savanos", "afrika", 5, { kap: "cheer", stov: 1, k: 0.74, tx: 0.2, ty: 1.0 }) : i === 1 ? foto(640, 400, "tundra:pakrante", "azija", 70, { stov: 1, k: 0.7, tx: -0.2, ty: 0.9 }) : foto(640, 400, "misrieji:ezeras", "europa", 55, { kaps: 1, ore: 2.6, k: 0.92, ty: 1.9 }); return IST.url[i]; }
function istRodyk(){ const k = T.mis.ist[IST.i], p = $("istP"); p.className = "ip" + (IST.i === 1 ? " k2" : ""); void p.offsetWidth; p.classList.add("in"); $("istI").src = istKadras(IST.i); $("istZ").textContent = k.z; $("istN").textContent = IST.i + 1; $("istT").textContent = k.t; $("istD").innerHTML = T.mis.ist.map((x, j) => `<i class="${j === IST.i ? "on" : ""}"></i>`).join(""); $("istB").textContent = IST.i === T.mis.ist.length - 1 ? T.mis.pradeti : T.mis.toliau; $("istX").textContent = T.mis.praleisti; $("istX").style.visibility = IST.i === T.mis.ist.length - 1 ? "hidden" : ""; }
function istorija(po){ IST.i = 0; IST.po = po || null; $("ist").hidden = false; istRodyk(); }
function istGalas(){ $("ist").hidden = true; C = store(); C.ist = 1; MK.set(SAUG, C); const po = IST.po; IST.po = null; if(po) po(); }
$("istB").onclick = () => { MK.unlock(); MK.sfx.tap(); if(IST.i < T.mis.ist.length - 1){ IST.i++; istRodyk(); MK.sfx.hop(IST.i * 2); } else istGalas(); };
$("istX").onclick = () => { MK.sfx.tap(); istGalas(); };
$("bIst").onclick = () => { MK.unlock(); MK.sfx.tap(); istorija(); };
$("bKaip").onclick = () => { MK.unlock(); MK.sfx.tap(); $("kaipT").textContent = T.kaipZaisti; $("kaipL").innerHTML = T.kaip.map(x => `<li>${x}</li>`).join(""); $("kaipB").textContent = T.mis.toliau; $("kaip").hidden = false; };
$("kaipB").onclick = () => { MK.sfx.tap(); $("kaip").hidden = true; };
$("bZin").onclick = () => { MK.unlock(); MK.sfx.tap(); $("zinT").textContent = T.zinynas; $("zinD").innerHTML = T.zin.map(([h, ps]) => `<h4>${h}</h4>` + ps.map(x => `<p>${x}</p>`).join("")).join(""); $("zinD").scrollTop = 0; $("zinB").textContent = T.mis.toliau; $("zin").hidden = false; };
$("zinB").onclick = () => { MK.sfx.tap(); $("zin").hidden = true; };

/* klaviatūra */
addEventListener("keydown", e => {
  if(!$("ist").hidden){ if(e.key === "Enter" || e.key === " " || e.key === "ArrowRight"){ e.preventDefault(); $("istB").click(); } else if(e.key === "Escape") $("istX").click(); return; }
  if(!$("kaip").hidden){ if(e.key === "Enter" || e.key === "Escape"){ e.preventDefault(); $("kaipB").click(); } return; }
  if(!$("zin").hidden){ if(e.key === "Enter" || e.key === "Escape"){ e.preventDefault(); $("zinB").click(); } return; }
  if(S.st === "meniu") return;
  if(!$("isd").hidden){ if(e.key === "Escape") $("isN").click(); return; }
  if(e.key === "Escape"){ $("bIs").click(); return; }
  if(!$("fint").hidden){ if(e.key === "Enter"){ e.preventDefault(); $("finB").click(); } return; }
  if(!$("pab").hidden){ if(e.key === "Enter"){ e.preventDefault(); const b = $("pab").querySelector("[data-a]"); if(b) b.click(); } return; }
  if(S.st === "rez"){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); const b = $("rzB"); if(b) b.click(); } return; }
  if(S.st !== "spek") return;
  if(S.u.tip !== "smeigtukas"){ const i = "1234".indexOf(e.key) >= 0 ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase()); if(i >= 0 && i < S.u.var.length) rink(i); return; }
  const zing = ZV.w * 0.02, ar = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if(ar){ e.preventDefault(); if($("pZ").hidden) tab("Z"); if(PIN.x == null) pinDek(ZV.x + ZV.w / 2, ZV.y + ZV.h / 2); else pinDek(PIN.x + ar[0] * zing, PIN.y + ar[1] * zing); if(PIN.x < ZV.x + zing || PIN.x > ZV.x + ZV.w - zing || PIN.y < ZV.y + zing || PIN.y > ZV.y + ZV.h - zing) zemVB({ cx: PIN.x, cy: PIN.y, w: ZV.w }); }
  else if(e.key === "+" || e.key === "=") $("zP").click(); else if(e.key === "-" || e.key === "_") $("zM").click();
  else if(e.key === "Enter"){ e.preventDefault(); if(PIN.x != null) speti(); else if($("pZ").hidden) tab("Z"); }
  else if(e.key === "Tab" && !matchMedia("(min-width:900px)").matches){ e.preventDefault(); tab(S.tab === "U" ? "Z" : "U"); }
});

/* =====================================================================  paleidimas  ===================================================================== */
$("app").prepend(MK.top({ title: T.title, grade: 8 }));
meniu();
window.KN_DBG = { S, K, SL, U, ZV, PIN, TW, THREE, sc, kam, R3, pradek, kitas, speti, rink, atverk, tab, iMeniu, meniu, istorija, finIvadas, zemVB, zemIEkr, ekrIZem, pinDek, mX, mY, mYr, iLat, iLon, foto, rodykSala, dydis, paleisk, leiskis, klimSVG,
  get C(){ return store(); }, get sala(){ return SALA; },
  /* testams: pažymi ekspedicijas 1..n įveiktomis */
  iveik(n){ const c = store(); E.slice(0, n).forEach(e => { c.rasta[e.id] = 1; MK.best(GAME, e.id, 1); }); c.ist = 1; MK.set(SAUG, c); meniu(); },
  /* testams: rodo vieną salą be sąsajos */
  tikSala(kr, zem, lat, o){ o = o || {}; S.st = "perz"; $("zaid").hidden = false; $("son").style.display = "none"; dydis(); K.dy = 0; kamStatyk(); rodykSala({ kr, zem, lat }, true); salaG.position.y = 0; KAPS.g.visible = !!o.kaps; if(o.kaps) leiskis(true); paleisk(); },
  vietaEkrane(id){ const v = U.pagal(id); return zemIEkr(mX(v.lon), mYr(v.lat)); }
};
