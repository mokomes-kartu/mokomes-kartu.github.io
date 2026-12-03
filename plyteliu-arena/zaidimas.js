/* Plytelių arena – žaidimas: dangaus arena, 13 plytelių, 8 peliukai, raundai, paaiškinimai, kolekcija, taisyklės. */
import * as THREE from "/slibino-sala/three.module.min.js";
const T = window.MK_T, MK = window.MK, RA = window.PA_RAUNDAI, PELE = window.MK_PELE, TEMOS = window.PA_TEMOS || {}, GAME = "plyteliu-arena", NR = 12, $ = id => document.getElementById(id);
const V3 = THREE.Vector3, PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = k => k * k * (3 - 2 * k), rnd = Math.random;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o[k] == null ? m : o[k]);
const store = () => Object.assign({ seen: {}, laim: 0, rek: {}, kep: "berete" }, MK.get(GAME, {}));
const mob = matchMedia("(pointer:coarse)").matches;

/* ---------- arenos ---------- */
const AR = {
  7: { laikas: 12, p: 0.86, hx: "#62d6c0", bg: "#dff7f1", sky: "linear-gradient(180deg,#4fc0f0 0%,#8fdcf6 30%,#c8efef 58%,#ffe8c9 82%,#ffd9b0 100%)", pal: [["#ff8fb4", "#ffc9da"], ["#4fd0b8", "#b2f1e4"], ["#ffc13d", "#ffe7a3"], ["#62b0ff", "#bcdcff"], ["#b094ff", "#ddd1ff"]] },
  8: { laikas: 11, p: 0.88, hx: "#ff8fb4", bg: "#ffe9f0", sky: "linear-gradient(180deg,#6aa8ff 0%,#a9c8ff 28%,#ffd3e2 60%,#ffe6c4 84%,#ffd2a6 100%)", pal: [["#ff7fa8", "#ffc4d6"], ["#ffb347", "#ffe0a8"], ["#7fc8ff", "#c9e7ff"], ["#ff9d7a", "#ffd4c2"], ["#c59bff", "#e6d6ff"]] },
  9: { laikas: 10, p: 0.90, hx: "#8f7bff", bg: "#ece8ff", sky: "linear-gradient(180deg,#5a7df0 0%,#8ea6ff 26%,#c9c2ff 54%,#ffd0e0 80%,#ffc9a8 100%)", pal: [["#8f7bff", "#d3caff"], ["#4cc9f0", "#b9ecfb"], ["#ff8fd0", "#ffcdea"], ["#5fe0a0", "#bff5d8"], ["#ffc13d", "#ffe7a3"]] },
  10: { laikas: 8.5, p: 0.92, hx: "#ffb21a", bg: "#fff1cf", sky: "linear-gradient(180deg,#2f9be8 0%,#74c8f5 24%,#ffe9a8 56%,#ffc98a 80%,#ff9f7a 100%)", pal: [["#ffb21a", "#ffe19a"], ["#ff6f61", "#ffc2bb"], ["#3fd0c9", "#b3efeb"], ["#5b9dff", "#bdd8ff"], ["#ff7fbf", "#ffc9e4"]] }
};
const ARENOS = [7, 8, 9, 10];

/* ---------- scena ---------- */
const cv = $("cv"), R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene(), kam = new THREE.PerspectiveCamera(25, 1, 1, 260);
const hemi = new THREE.HemisphereLight(0xffffff, 0xffd9c0, 1.3), sun = new THREE.DirectionalLight(0xfff4e0, 2.05);
sun.position.set(7, 16, 9); sun.castShadow = true; sun.shadow.mapSize.set(mob ? 1024 : 2048, mob ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 50 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
sc.add(hemi, sun, sun.target);
const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7, metalness: 0 }, o || {}));
const bas = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
const mesh = (geo, m, p, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); if(p) p.add(o); return o; };
const grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if(p) p.add(g); return g; };
function ctex(w, h, draw){ const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); if(draw) draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.g = g; return t; }
const FONT = '"Trebuchet MS","Segoe UI",system-ui,-apple-system,Roboto,sans-serif';

/* ---------- plytelės ---------- */
const RT = 1.56, STORIS = 0.62, EIL = [3, 2, 3, 2, 3], KLAV = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "Q", "W", "E"];
function hexForma(rad, rr){ const s = new THREE.Shape(), v = []; for(let i = 0; i < 6; i++){ const a = PI / 6 + i * PI / 3; v.push([Math.cos(a) * rad, Math.sin(a) * rad]); }
  for(let i = 0; i < 6; i++){ const p = v[i], a = v[(i + 5) % 6], b = v[(i + 1) % 6], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const p1 = [p[0] + (a[0] - p[0]) / la * rr, p[1] + (a[1] - p[1]) / la * rr], p2 = [p[0] + (b[0] - p[0]) / lb * rr, p[1] + (b[1] - p[1]) / lb * rr];
    if(i) s.lineTo(p1[0], p1[1]); else s.moveTo(p1[0], p1[1]); s.quadraticCurveTo(p[0], p[1], p2[0], p2[1]); }
  s.closePath(); return s; }
function plokste(rad, rr, h, b){ const g = new THREE.ExtrudeGeometry(hexForma(rad, rr), { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 5 }); g.rotateX(-PI / 2); g.translate(0, b - h, 0); return g; }
const gKun = plokste(RT * 0.95, 0.26, STORIS, 0.1), gVirs = plokste(RT * 0.80, 0.22, 0.07, 0.025), gApac = new THREE.ConeGeometry(RT * 0.7, 1.15, 6).rotateY(PI / 6).rotateX(PI), gUzr = new THREE.PlaneGeometry(2.4, 0.975).rotateX(-PI / 2);
const gZied = new THREE.RingGeometry(RT * 0.80, RT * 0.95, 6, 1).rotateZ(PI / 6).rotateX(-PI / 2), gPlys = new THREE.PlaneGeometry(2.3, 2.3).rotateX(-PI / 2);
const plysT = ctex(256, 256, g => { g.strokeStyle = "rgba(60,70,95,.8)"; g.lineCap = "round"; g.lineJoin = "round"; let sd = 7; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const saka = (x, y, a, n, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for(let i = 0; i < n; i++){ a += (r() - 0.5) * 0.9; x += Math.cos(a) * 24; y += Math.sin(a) * 24; g.lineTo(x, y); if(w > 2.5 && r() < 0.45){ g.stroke(); saka(x, y, a + (r() < 0.5 ? 0.9 : -0.9), 2, w * 0.55); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); } } g.stroke(); };
  for(let i = 0; i < 6; i++) saka(128 + (r() - 0.5) * 14, 120 + (r() - 0.5) * 14, i * 1.05 + r() * 0.5, 4, 5.5); });
const PILKA = new THREE.Color("#b9c2d2"), PILKA2 = new THREE.Color("#dde3ec");
const pl = []; { let k = 0; EIL.forEach((n, ri) => { for(let c = 0; c < n; c++){ const x = (c - (n - 1) / 2) * Math.sqrt(3) * RT, z = (ri - 2) * 1.5 * RT, g = grp(sc, x, 0, z);
  const kun = mesh(gKun, mat("#fff", { roughness: 0.55 }), g), virs = mesh(gVirs, mat("#fff", { roughness: 0.5 }), g, 0, 0.045, 0), apac = mesh(gApac, mat("#fff", { roughness: 0.8, flatShading: true }), g, 0, -STORIS - 0.52, 0);
  kun.castShadow = kun.receiveShadow = true; virs.receiveShadow = true;
  const tex = ctex(512, 208), uzr = mesh(gUzr, bas("#fff", { map: tex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }), g, 0, 0.062, RT * 0.44); uzr.renderOrder = 10;
  const zied = mesh(gZied, bas("#12d97c", { transparent: true, opacity: 0, depthWrite: false }), g, 0, 0.055, 0); zied.visible = false; zied.renderOrder = 1;
  const plys = mesh(gPlys, bas("#fff", { map: plysT, transparent: true, opacity: 0, depthWrite: false }), g, 0, 0.056, 0); plys.visible = false; plys.renderOrder = 1;
  pl.push({ i: k, g, kun, virs, apac, uzr, tex, zied, plys, x, z, y: 0, vy: 0, rx: 0, rz: 0, vrx: 0, vrz: 0, st: "ok", t: 0, ph: k * 1.7, occ: [null, null, null, null, null, null, null, null], txt: "", ok: false, why: "", c1: new THREE.Color(), c2: new THREE.Color(), pilk: 0, suk: [0, 0, 0], uzrK: 1, del: 0, bus: 0 }); k++; } }); }
const VID = 6;   /* vidurinė plytelė */
function spalvos(arena){ const P = AR[arena].pal; pl.forEach((t, i) => { const p = P[(i * 2 + Math.floor(i / 3)) % P.length]; t.c1.set(p[0]); t.c2.set(p[1]); t.pilk = 0; }); }
function roundRect(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/* užrašas ant plytelės: balta „lentelė“, tamsus tekstas, ilgos frazės – dviem eilutėmis */
function uzrasas(t, busena){ const g = t.tex.userData.g, W = 512, H = 208, tx = t.txt; g.clearRect(0, 0, W, H); if(!tx){ t.tex.needsUpdate = true; return; }
  const kl = rodKlav && busena === 0 ? 56 : 0, maxW = W - 84 - kl, plotis = (s, px) => { g.font = "900 " + px + "px " + FONT; return g.measureText(s).width; };
  /* teksto išdėstymas: viena eilutė, o jei netelpa – dvi */
  let px = 100, a = tx, b = ""; while(px > 58 && plotis(tx, px) > maxW) px -= 3;
  if(plotis(tx, px) > maxW){ const zd = tx.split(" ");
    if(zd.length > 1){ let ger = 1e9; for(let i = 1; i < zd.length; i++){ const l = zd.slice(0, i).join(" "), r = zd.slice(i).join(" "), m = Math.max(l.length, r.length); if(m < ger){ ger = m; a = l; b = r; } } }
    else { const br = tx.indexOf("-") > 0 ? tx.indexOf("-") + 1 : 0; if(br){ a = tx.slice(0, br); b = tx.slice(br); } }
    if(!b){ px = 58; while(px > 30 && plotis(tx, px) > maxW + 30) px -= 2; }
    else { px = 70; while(px > 34 && Math.max(plotis(a, px), plotis(b, px)) > maxW + 20) px -= 2; } }
  const tw = Math.max(plotis(a, px), b ? plotis(b, px) : 0), pw = Math.min(W - 24, Math.max(250, tw + 96 + kl)), x0 = (W - pw) / 2, cy = 10 + (H - 38) / 2 + 4, cx = W / 2 + kl / 2;
  g.fillStyle = "rgba(27,43,75,.25)"; roundRect(g, x0, 26, pw, H - 38, 62); g.fill();
  g.fillStyle = busena === 2 ? "#eef1f6" : busena === 1 ? "#eafff3" : "#ffffff"; roundRect(g, x0, 10, pw, H - 38, 62); g.fill();
  if(busena === 1){ g.lineWidth = 12; g.strokeStyle = "#22c777"; roundRect(g, x0 + 6, 16, pw - 12, H - 50, 56); g.stroke(); }
  g.fillStyle = busena === 2 ? "#8d98ad" : "#1b2b4b"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 " + px + "px " + FONT;
  if(b){ g.fillText(a, cx, cy - px * 0.52); g.fillText(b, cx, cy + px * 0.52); } else g.fillText(a, cx, cy);
  if(kl){ g.fillStyle = "#e8eef8"; roundRect(g, x0 + 20, cy - 27, 54, 54, 16); g.fill(); g.fillStyle = "#6a7a99"; g.font = "900 32px " + FONT; g.fillText(KLAV[t.i], x0 + 47, cy + 1); }
  t.tex.needsUpdate = true; }
let rodKlav = false;
const zymeklis = mesh(new THREE.RingGeometry(RT * 0.83, RT * 0.97, 6, 1).rotateZ(PI / 6).rotateX(-PI / 2), bas("#ffffff", { transparent: true, opacity: 0.9, depthWrite: false }), sc, 0, 0.07, 0); zymeklis.visible = false; zymeklis.renderOrder = 1;

/* ---------- aplinka: debesys, salos, oro balionai ---------- */
const debM = mat("#ffffff", { roughness: 1, emissive: "#c8d6ea", emissiveIntensity: 0.55 }), gSf = new THREE.SphereGeometry(1, 18, 12), debesys = [];
function debesis(x, y, z, s, v){ const g = grp(sc, x, y, z); [[0, 0, 0, 1.2], [1.2, 0.15, 0.1, 0.95], [-1.15, 0.05, 0.2, 0.85], [0.4, 0.5, -0.1, 0.9], [-0.5, 0.42, 0, 0.75], [2.1, -0.1, 0, 0.6], [-2.0, -0.15, 0, 0.55]].forEach(c => { const q = mesh(gSf, debM, g, c[0], c[1], c[2]); q.scale.set(c[3], c[3] * 0.72, c[3]); }); g.scale.setScalar(s); debesys.push({ g, v: v || 0.12, x0: x }); return g; }
[[-7.5, -9, 5, 1.8], [7, -11, 7.5, 2.0], [0.5, -14, 10, 2.5], [-8.5, -7, -6, 1.6], [8.5, -6, -8, 1.7], [0, -9.5, -11, 2.1], [-4, -13, 1, 1.5], [4.5, -15, 2, 1.7], [-13, -4, -12, 2.2], [13, -5, -3, 2.0], [-12, -10, 9, 2.4], [12, -12, 11, 2.3], [3, -3.5, -17, 1.9], [-6, -17, 12, 2.6], [8, -18, -4, 2.4]].forEach((c, i) => debesis(c[0], c[1], c[2], c[3], 0.08 + (i % 4) * 0.035));
const salos = [];
function sala(x, y, z, s, veliava){ const g = grp(sc, x, y, z); mesh(new THREE.CylinderGeometry(1.3, 0.25, 1.7, 7), mat("#c58f63", { flatShading: true }), g, 0, -0.85, 0); mesh(new THREE.CylinderGeometry(1.42, 1.3, 0.36, 7), mat("#7fd772", { flatShading: true }), g, 0, 0.12, 0);
  for(let i = 0; i < 3; i++){ const a = i * 2.2 + x, px = Math.cos(a) * 0.62, pz = Math.sin(a) * 0.62; mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.4, 6), mat("#8a5a3c"), g, px, 0.5, pz); mesh(new THREE.ConeGeometry(0.42, 0.9, 7), mat("#3fb86f", { flatShading: true }), g, px, 1.1, pz); mesh(new THREE.ConeGeometry(0.3, 0.6, 7), mat("#55cf85", { flatShading: true }), g, px, 1.55, pz); }
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), mat("#ffffff"), g, 0, 1.0, 0); const f = mesh(new THREE.PlaneGeometry(0.75, 0.42), mat(veliava, { side: THREE.DoubleSide }), g, 0.4, 1.52, 0); g.scale.setScalar(s); salos.push({ g, y0: y, f, ph: x }); return g; }
sala(4.3, -4.5, -11, 1.2, "#ffc93c"); sala(-7.6, -4.2, -8.5, 1.0, "#ff5a79"); sala(-9.5, -7, 6, 1.3, "#62b0ff"); sala(10, -8.5, 4, 1.15, "#b094ff");
const balionai = [];
function balionas(x, y, z, s, c1, c2){ const g = grp(sc, x, y, z); const b = mesh(new THREE.SphereGeometry(1, 20, 14), mat(c1, { roughness: 0.6 }), g, 0, 1.6, 0); b.scale.set(1, 1.15, 1);
  for(let i = 0; i < 4; i++){ const j = mesh(new THREE.SphereGeometry(1.012, 20, 14, i * PI / 2, PI / 4), mat(c2, { roughness: 0.6 }), g, 0, 1.6, 0); j.scale.set(1, 1.15, 1); }
  mesh(new THREE.CylinderGeometry(0.42, 0.2, 0.5, 12, 1, true), mat(c1, { side: THREE.DoubleSide }), g, 0, 0.42, 0); mesh(new THREE.BoxGeometry(0.34, 0.26, 0.34), mat("#a8703f"), g, 0, -0.35, 0);
  for(const sx of [-1, 1]) for(const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 4), mat("#6b4a2b"), g, sx * 0.16, -0.02, sz * 0.16);
  g.scale.setScalar(s); balionai.push({ g, x0: x, y0: y, ph: x * 0.7 }); }
balionas(-4.2, -5.5, -13, 1.1, "#ff5a79", "#ffffff"); balionas(8.6, -1, -15, 1.0, "#ffc93c", "#ff8a3c"); balionas(11.5, -4, -1, 0.85, "#62b0ff", "#ffffff");

/* ---------- konfeti ---------- */
const KF = 90, kfG = new THREE.PlaneGeometry(0.16, 0.26), kfM = ["#ff5a79", "#ffc93c", "#4aa8ff", "#57d19a", "#a78bfa", "#ffffff"].map(c => bas(c, { side: THREE.DoubleSide })), konf = [];
for(let i = 0; i < KF; i++){ const m = mesh(kfG, kfM[i % 6], sc); m.visible = false; konf.push({ m, v: new V3(), r: new V3(), t: 0 }); }
function konfeti(x, y, z, n){ let k = 0; for(const c of konf){ if(c.t > 0) continue; c.m.visible = true; c.m.position.set(x + (rnd() - 0.5) * 1.2, y + rnd() * 0.6, z + (rnd() - 0.5) * 1.2); c.v.set((rnd() - 0.5) * 7, 5 + rnd() * 6, (rnd() - 0.5) * 7); c.r.set(rnd() * 9, rnd() * 9, rnd() * 9); c.t = 2 + rnd() * 1.2; if(++k >= n) break; } }

/* ---------- peliukai ir kepurės ---------- */
const MS = 1.95, SLAPTA = "#010203";
const VARZ = [
  { shirt: "#ff9f1a", stripe: "#ffffff", shorts: "#2b3a67", shoe: "#ff5a79" },   /* žaidėjas */
  { shirt: "#3b82f6", stripe: "#ffffff", shorts: "#1e3a8a", shoe: "#22c55e", hat: "cap", hatC: "#1e3a8a" },
  { shirt: "#ff6fae", stripe: "#fff3b0", shorts: "#7c3aed", shoe: "#7c3aed", hat: "beret", hatC: "#7c3aed", girl: true },
  { shirt: "#34c77b", stripe: "#fef08a", shorts: "#14532d", shoe: "#f59e0b", hat: "beanie", hatC: "#f59e0b" },
  { shirt: "#8b6cf6", stripe: "#ffffff", shorts: "#312e81", shoe: "#38bdf8", hat: "cap", hatC: "#f8fafc" },
  { shirt: "#ef4444", stripe: "#fde68a", shorts: "#450a0a", shoe: "#111827", hat: "beret", hatC: "#111827", girl: true },
  { shirt: "#14b8c4", stripe: "#ffffff", shorts: "#134e4a", shoe: "#ec4899", hat: "beanie", hatC: "#ec4899" },
  { shirt: "#f1f5f9", stripe: "#ef4444", shorts: "#475569", shoe: "#ef4444", hat: "cap", hatC: "#ef4444", scarf: "#ef4444" }
];
const KEP = [["berete", 0], ["snapelis", 5], ["megzta", 15], ["sventine", 30], ["ausines", 50], ["cilindras", 80], ["burtininko", 120], ["sraigtas", 170], ["magistro", 230], ["karuna", 300]];
function kepure(id){ /* papildomos kepurės – galvos koordinatėmis (galvos spindulys ~0,2) */
  const g = new THREE.Group(), M = (geo, m, x, y, z) => { const o = mesh(geo, m, g, x, y, z); o.castShadow = true; return o; }, cyl = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s || 20);
  if(id === "sventine"){ const k = M(new THREE.ConeGeometry(0.115, 0.3, 20), mat("#ff5a79"), 0, 0.31, 0); k.rotation.z = -0.12; for(let i = 0; i < 3; i++){ const j = M(cyl(0.1 - i * 0.03, 0.118 - i * 0.03, 0.03), mat("#ffd23f"), 0.008 * i, 0.2 + i * 0.075, 0); j.rotation.z = -0.12; } M(new THREE.SphereGeometry(0.04, 10, 8), mat("#ffffff"), 0.02, 0.47, 0); }
  else if(id === "ausines"){ const l = M(new THREE.TorusGeometry(0.215, 0.022, 8, 24, PI), mat("#1b2b4b"), 0, 0.02, 0); for(const s of [-1, 1]){ const a = M(cyl(0.075, 0.075, 0.06), mat("#ff5a79"), 0.215 * s, 0, 0); a.rotation.z = PI / 2; M(cyl(0.05, 0.05, 0.07), mat("#1b2b4b"), 0.22 * s, 0, 0).rotation.z = PI / 2; } }
  else if(id === "cilindras"){ M(cyl(0.21, 0.21, 0.025), mat("#1b2b4b"), 0, 0.17, 0); M(cyl(0.135, 0.13, 0.22), mat("#1b2b4b"), 0, 0.28, 0); M(cyl(0.137, 0.137, 0.05), mat("#ff5a79"), 0, 0.21, 0); }
  else if(id === "burtininko"){ M(cyl(0.25, 0.25, 0.022), mat("#6d4bd8"), 0, 0.165, 0); const k = M(new THREE.ConeGeometry(0.15, 0.42, 20), mat("#6d4bd8"), 0, 0.38, 0); k.rotation.z = 0.1; M(cyl(0.152, 0.152, 0.045), mat("#ffd23f"), 0, 0.195, 0); for(let i = 0; i < 5; i++) M(new THREE.SphereGeometry(0.018, 8, 6), bas("#ffe680"), Math.cos(i * 2.3) * (0.11 - i * 0.015), 0.27 + i * 0.05, Math.sin(i * 2.3) * (0.11 - i * 0.015)); }
  else if(id === "sraigtas"){ const d = M(new THREE.SphereGeometry(0.2, 20, 10, 0, PI * 2, 0, PI / 2), mat("#3b82f6"), 0, 0.105, 0); d.scale.set(1.06, 0.8, 1.02); for(let i = 0; i < 3; i++){ const j = M(new THREE.SphereGeometry(0.203, 20, 10, i * PI * 2 / 3, PI / 3, 0, PI / 2), mat("#ffd23f"), 0, 0.105, 0); j.scale.set(1.06, 0.8, 1.02); }
    const v = M(cyl(0.12, 0.12, 0.02), mat("#ff5a79"), 0, 0.118, 0.19); v.scale.z = 0.9; M(cyl(0.012, 0.012, 0.09, 8), mat("#1b2b4b"), 0, 0.3, 0); const pr = new THREE.Group(); pr.position.y = 0.345; g.add(pr); for(const s of [0, 1]){ const b = mesh(new THREE.BoxGeometry(0.3, 0.012, 0.06), mat("#ff5a79"), pr); b.rotation.y = s * PI / 2; b.castShadow = true; } g.userData.sraigtas = pr; }
  else if(id === "magistro"){ const d = M(new THREE.SphereGeometry(0.2, 20, 10, 0, PI * 2, 0, PI / 2), mat("#1b2b4b"), 0, 0.1, 0); d.scale.set(1.05, 0.7, 1.02); const l = M(new THREE.BoxGeometry(0.42, 0.022, 0.42), mat("#1b2b4b"), 0, 0.245, 0); l.rotation.y = PI / 4; M(new THREE.SphereGeometry(0.022, 8, 6), mat("#ffd23f"), 0, 0.262, 0); const v = M(cyl(0.008, 0.008, 0.2, 6), mat("#ffd23f"), 0.2, 0.17, 0.12); v.rotation.z = 0.15; M(new THREE.SphereGeometry(0.026, 8, 6), mat("#ffd23f"), 0.215, 0.07, 0.12); }
  else if(id === "karuna"){ const am = mat("#ffcf3f", { roughness: 0.3, metalness: 0.45, emissive: "#7a5200", emissiveIntensity: 0.5 }); M(cyl(0.155, 0.14, 0.09), am, 0, 0.2, 0); for(let i = 0; i < 6; i++){ const a = i / 6 * PI * 2; M(new THREE.ConeGeometry(0.04, 0.13, 8), am, Math.cos(a) * 0.135, 0.3, Math.sin(a) * 0.135); M(new THREE.SphereGeometry(0.022, 8, 6), mat(i % 2 ? "#ff5a79" : "#4aa8ff", { emissive: i % 2 ? "#7a1020" : "#103a7a" }), Math.cos(a) * 0.135, 0.375, Math.sin(a) * 0.135); } }
  return g; }
function peliukas(o, kep){ o = Object.assign({}, o);
  if(kep === "snapelis") Object.assign(o, { hat: "cap", hatC: "#3b82f6" }); else if(kep === "megzta") Object.assign(o, { hat: "beanie", hatC: "#ff5a79" }); else if(kep === "berete") Object.assign(o, { hat: "beret", hatC: "#e5484d" }); else if(kep) Object.assign(o, { hat: "beret", hatC: SLAPTA });
  const m = PELE.make(THREE, o), R = m.userData.rig; let sr = null;
  if(kep && o.hatC === SLAPTA){ R.head.children.filter(c => c.material && c.material.color && c.material.color.getHexString() === SLAPTA.slice(1)).forEach(c => R.head.remove(c)); const k = kepure(kep); R.head.add(k); sr = k.userData.sraigtas || null; }
  m.scale.setScalar(MS); const w = new THREE.Group(); w.add(m); return { w, m, sr }; }
const VIETOS = [[0, -0.12], [0, -0.7], [-0.76, -0.36], [0.76, -0.36], [-0.5, -1.05], [0.5, -1.05], [-1.08, -0.78], [1.08, -0.78]];
const pel = [];
function kurkPeliukus(kep){ pel.forEach(p => sc.remove(p.w)); pel.length = 0;
  VARZ.forEach((o, i) => { const p = peliukas(o, i ? null : kep); sc.add(p.w); pel.push(Object.assign(p, { i, sp: o.shirt, tile: -1, slot: -1, x: 0, z: 0, y: 0, mv: null, mode: "idle", gyvas: true, kr: null, ph: i * 1.3, sk: 0, spr: [], bub: 0, kada: 0 })); }); }
/* žaidėjo žymės: žiedas po kojomis ir „TU“ virš galvos */
const zZied = mesh(new THREE.RingGeometry(0.34, 0.47, 28).rotateX(-PI / 2), bas("#ff9f1a", { transparent: true, opacity: 0.95, depthWrite: false }), sc); zZied.renderOrder = 3;
const tuT = ctex(160, 128, (g, w, h) => { g.fillStyle = "#c97200"; roundRect(g, 14, 16, w - 28, 70, 22); g.fill(); g.fillStyle = "#ff9f1a"; roundRect(g, 14, 8, w - 28, 70, 22); g.fill(); g.beginPath(); g.moveTo(w / 2 - 18, 76); g.lineTo(w / 2 + 18, 76); g.lineTo(w / 2, 104); g.closePath(); g.fill(); g.fillStyle = "#fff"; g.font = "900 46px " + FONT; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(T.tu, w / 2, 45); });
const tuS = new THREE.Sprite(new THREE.SpriteMaterial({ map: tuT, depthTest: false, transparent: true })); tuS.scale.set(0.95, 0.76, 1); tuS.renderOrder = 12; sc.add(tuS);
const burb = mesh(new THREE.SphereGeometry(1.25, 24, 16), new THREE.MeshStandardMaterial({ color: "#bfe9ff", transparent: true, opacity: 0.4, roughness: 0.1, metalness: 0, emissive: "#6fc3ff", emissiveIntensity: 0.35, depthWrite: false }), sc); burb.visible = false; burb.renderOrder = 4;

/* ---------- kamera: visos plytelės turi tilpti tarp kortelės ir ekrano apačios ---------- */
const K = { d: 30, tz: 0.4, td: 30, ttz: 0.4, kamp: 0.98 }, tmp = new V3();
function kamStatyk(d, tz){ kam.position.set(0, Math.sin(K.kamp) * d, tz + Math.cos(K.kamp) * d); kam.lookAt(0, 0, tz); kam.updateMatrixWorld(); }
function ekr(x, y, z, W, H){ tmp.set(x, y, z).project(kam); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; }
function talpink(W, H, x0, y0, x1, y1){ kam.aspect = W / H; kam.updateProjectionMatrix(); K.kamp = W > H * 1.15 ? 0.84 : 0.9;
  let d = 30, tz = 0.4; const wpp = () => 2 * d * Math.tan(kam.fov * PI / 360) / H;
  for(let it = 0; it < 16; it++){ kamStatyk(d, tz); let a = 1e9, b = -1e9, c = 1e9, e = -1e9;
    const imk = (x, y, z) => { const p = ekr(x, y, z, W, H); a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); e = Math.max(e, p[1]); };
    pl.forEach(t => { imk(t.x - RT * 0.87, 0, t.z); imk(t.x + RT * 0.87, 0, t.z); imk(t.x, 0, t.z - RT); imk(t.x, -STORIS, t.z + RT); imk(t.x, MS * 1.2 + 1.0, t.z - 0.12); });
    const s = Math.max((b - a) / (x1 - x0), (e - c) / (y1 - y0)); d *= lerp(1, s, 0.85); tz += ((c + e) / 2 - (y0 + y1) / 2) * wpp() / Math.sin(K.kamp) * 0.85; }
  return { d, tz }; }
let VW = 1, VH = 1;
function dydis(staiga){ if($("zaid").hidden) return; VW = cv.clientWidth || innerWidth; VH = cv.clientHeight || innerHeight; R3.setSize(VW, VH, false);
  const hb = $("hud").getBoundingClientRect(), kort = $("uk").getBoundingClientRect(), virs = Math.max(hb.bottom, kort.top + 70 + 26) + 6, apac = VH - (VH > 600 ? 26 : 10), pl2 = VW > 700 ? 30 : 5;
  const f = talpink(VW, VH, pl2, virs, VW - pl2, apac); K.td = f.d; K.ttz = f.tz; if(staiga){ K.d = f.d; K.tz = f.tz; } kamStatyk(K.d, K.tz); }
addEventListener("resize", () => dydis(true));

/* ---------- būsena ---------- */
const S = { st: "meniu", arena: 7, tr: [], k: 0, gyv: 3, tsk: 0, geri: 0, kl: 0, ser: 0, t: 0, liko: 0, T: 10, sel: -1, pauze: false, rez: null, laikas: 0, greitis: 1, paskSek: 9, pask: false, pasirinko: false, demo: false };
const zaid = () => pel[0];
function plytY(t){ return t.y + 0.07; }
function vieta(t, slot){ return [t.x + VIETOS[slot][0], t.z + VIETOS[slot][1]]; }
function statyk(p, j, slot){ const t = pl[j]; if(p.tile >= 0) pl[p.tile].occ[p.slot] = null; if(slot == null){ slot = p.i === 0 ? 0 : 1; while(slot < 7 && t.occ[slot] != null) slot++; } t.occ[slot] = p.i; p.tile = j; p.slot = slot; const v = vieta(t, slot); p.x = v[0]; p.z = v[1]; p.y = plytY(t); p.mv = null; p.kr = null; p.w.visible = true; p.w.rotation.set(0, 0, 0); p.w.position.set(p.x, p.y, p.z); }
function eik(p, j){ if(p.tile === j || !p.gyvas || p.kr) return; const t = pl[j]; if(t.st !== "ok" && t.st !== "rise") return;
  let slot = p.i === 0 ? 0 : 1; while(slot < 7 && t.occ[slot] != null) slot++; if(t.occ[slot] != null && p.i) return;
  const is = p.tile; pl[is].occ[p.slot] = null; t.occ[slot] = p.i; const v = vieta(t, slot), d = Math.hypot(v[0] - p.x, v[1] - p.z);
  p.mv = { fx: p.x, fz: p.z, fy: p.y, tx: v[0], tz: v[1], t: 0, d: clamp(d / (S.arena >= 10 ? 9.5 : 8.5), 0.34, 0.85), h: 0.45 + d * 0.13, is }; p.tile = j; p.slot = slot; }
function suplak(t, jega, dx, dz){ t.vy -= jega; t.vrx += dz * jega * 0.16; t.vrz -= dx * jega * 0.16; }

/* ---------- HUD ---------- */
function hudZm(){ const gyvi = pel.filter(p => p.i && p.gyvas).length; $("zm").innerHTML = pel.map(p => `<i style="background:${p.sp}" class="${p.gyvas ? "" : "out"}"></i>`).join("") + `<span>${gyvi === 0 ? T.varzovai[0] : gyvi === 1 ? T.varzovai[1] : fmt(T.varzovai.n, { n: gyvi })}</span>`; }
function sirdys(){ return [0, 1, 2].map(i => `<i class="${i < S.gyv ? "" : "n"}">❤</i>`).join(""); }
function hudGy(){ $("gy").innerHTML = sirdys(); $("tsk").textContent = S.tsk; }
function kortele(r){ const m = /^(.*?)\[\[(.+?)\]\](.*)$/.exec(r.q), sak = /___/.test(m[2]) && m[2].length > 14;
  $("ukN").textContent = S.k + 1; $("ukI").textContent = T.is + " " + S.tr.length; $("ukS").textContent = T.raundas + " · " + T.grupes[r.g];
  const q = $("ukQ"); q.className = sak ? "sak" : ""; q.innerHTML = esc(m[1]) + "<u>" + esc(m[2]).replace(/___/g, "<s></s>") + "</u>" + esc(m[3]); $("ukH").textContent = r.pap || ""; }
let patL = 0;
function pat(html, cls, ms){ const p = $("pat"); p.className = cls || ""; p.innerHTML = html; clearTimeout(patL); if(ms) patL = setTimeout(() => p.classList.add("sl"), ms); }
function stampas(tx, zalias){ const s = $("st"); s.textContent = tx; s.className = zalias ? "z" : ""; void s.offsetWidth; s.classList.add("r"); }

/* ---------- raundo eiga ---------- */
function pradek(arena, tr){
  MK.unlock(); const C = store(); S.arena = arena; S.tr = tr || RA.sudaryti(arena, NR, C.seen); S.k = 0; S.gyv = 3; S.tsk = 0; S.geri = 0; S.kl = 0; S.ser = 0; S.pauze = false; S.pask = false; S.demo = false;
  $("zaid").hidden = false; $("zaid").style.background = AR[arena].sky; $("rez").hidden = true; $("isd").hidden = true; document.body.style.overflow = "hidden"; rodKlav = !mob && innerWidth > 700;
  spalvos(arena); kurkPeliukus(C.kep); pl.forEach(t => { t.occ.fill(null); t.st = "gone"; t.g.visible = false; t.y = -12; t.txt = ""; });
  const lais = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].sort(() => rnd() - 0.5); pel.forEach((p, i) => statyk(p, i ? lais[i - 1] : VID));
  hudZm(); hudGy(); $("uk").classList.add("sl"); $("lk").classList.remove("r"); pat("", "sl"); dydis(true); naujas(true);
  if(!ciklas){ ciklas = true; pask = performance.now(); requestAnimationFrame(kadras); }
}
function naujas(pirmas){
  const r = S.tr[S.k], C = store(); C.seen[r.key] = (C.seen[r.key] || 0) + 1; MK.set(GAME, C);
  S.st = "intro"; S.t = 0; S.rez = null; S.sel = -1; S.pasirinko = false; S.laikas = pirmas ? 2.3 : 1.7; S.T = AR[S.arena].laikas + (r.ilgas ? 3 : 0); S.liko = S.T; S.paskSek = 9;
  pl.forEach((t, i) => { t.txt = r.tiles[i].t; t.ok = r.tiles[i].ok; t.why = r.tiles[i].why; t.zied.visible = false; t.plys.visible = false; t.pilk = 0; t.bus = 0;
    if(t.st === "gone" || t.st === "fall" || t.st === "shake"){ t.st = "rise"; t.t = 0; t.del = (pirmas ? 0.05 : 0.03) * ((i * 5) % 13); t.y = -11; t.vy = 0; t.rx = t.rz = 0; t.g.rotation.set(0, 0, 0); t.g.visible = false; uzrasas(t, 0); t.uzrK = 1; }
    else { t.uzrK = 0; t.del = 0.02 * ((i * 5) % 13); } });
  const z = zaid(); if(!z.w.visible || z.kr){ statyk(z, VID, 0); z.bub = 0.001; z.mode = "idle"; }
  $("uk").classList.add("sl"); $("lk").classList.remove("r", "g"); $("lkI").style.transform = "scaleX(1)";
  setTimeout(() => { if(S.tr[S.k] !== r || S.st === "meniu") return; kortele(r); $("uk").classList.remove("sl"); dydis(); MK.sfx.whoosh(); }, pirmas ? 500 : 250);
  if(pirmas){ setTimeout(() => { if(S.st === "intro") stampas(T.pasiruosk, true); }, 300); pat(rodKlav ? T.patarimasK : T.patarimas, "sv", 5200); }
}
function planuok(){ /* varžovų sprendimai šiam raundui */
  const A = AR[S.arena], ger = pl.filter(t => t.ok), blog = pl.filter(t => !t.ok);
  pel.forEach(p => { p.spr = []; if(!p.i || !p.gyvas) return; const teis = rnd() < A.p, is = teis ? ger : blog;
    let ger2 = null, gv = -1; is.forEach(t => { const d = Math.hypot(t.x - p.x, t.z - p.z), v = rnd() * 1.4 + 1 / (1 + d * 0.25) - t.occ.filter(x => x != null).length * 0.25; if(v > gv){ gv = v; ger2 = t; } });
    const kada = S.T * (0.22 + rnd() * 0.55); if(rnd() < 0.3) p.spr.push({ t: S.T * (0.08 + rnd() * 0.14), j: Math.floor(rnd() * 13) }); p.spr.push({ t: kada, j: ger2.i });
    if(rnd() < 0.1) p.spr.push({ t: S.T * 0.86, j: -1 }); });
}
function rinkis(j){ if(S.st !== "play" || S.pauze || j < 0) return; const z = zaid(); S.sel = j; if(z.tile === j && !z.mv) { suplak(pl[j], 0.6, 0, 0); return; } MK.sfx.tap(); S.pasirinko = true; eik(z, j); }
function laikasBaigesi(){ S.st = "laikas"; S.t = 0; stampas(T.laikas); MK.sfx.beep(true); $("lk").classList.remove("r"); S.sel = -1; }
function atskleisk(){
  S.st = "krit"; S.t = 0; const z = zaid(), zt = pl[z.tile], r = S.tr[S.k]; S.rez = zt.ok;
  pl.forEach(t => { if(t.ok){ t.zied.visible = true; uzrasas(t, 1); t.vy += 2.2; } else { t.st = "shake"; t.t = -rnd() * 0.25; t.plys.visible = true; t.suk = [(rnd() - 0.5) * 2.4, (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 2.4]; uzrasas(t, 2); } });
  pel.forEach(p => { if(p.gyvas && !p.kr && pl[p.tile].ok) p.mode = "cheer"; });
  if(S.rez){ S.geri++; S.ser++; const tsk = 100 + Math.min(5, S.ser - 1) * 10; S.tsk += tsk; MK.sfx.good(); konfeti(z.x, z.y + 2.2, z.z, 34);
    pat(`<b>✓ ${esc(T.teisingai[Math.floor(rnd() * T.teisingai.length)])}</b> <i>+${tsk}</i>${S.ser > 2 ? " · " + S.ser + " " + T.serija : ""}<small>${esc(zt.why)}</small>`, "", 3400); }
  else { S.kl++; S.ser = 0; S.gyv--; setTimeout(() => MK.sfx.bad(), 650); pat("", "sl"); }
  setTimeout(() => MK.sfx.whoosh(), 600); hudGy();
}
function poKritimo(){
  pel.forEach(p => { if(p.i && p.gyvas && !pl[p.tile].ok) p.gyvas = false; }); hudZm();
  if(S.rez){ toliau(); return; }
  S.st = "paaisk"; const r = S.tr[S.k], zt = pl[zaid().tile], teis = [], m = {}; r.tiles.forEach(x => { if(x.ok && !m[x.t]){ m[x.t] = 1; teis.push(x); } });
  $("rzT").textContent = T.nukrito; $("rzG").innerHTML = sirdys(); $("rzS1").textContent = T.stovejai; $("rzB1").innerHTML = suPar(zt.txt, zt.why);
  $("rzS2").textContent = teis.length > 1 ? T.teisingos : T.teisinga; const vien = r.vienas || teis.every(x => x.why === teis[0].why);
  $("rzB2").innerHTML = vien && !r.vienas ? `<p><b>${teis.map(x => esc(x.t)).join(", ")}</b></p>` : teis.slice(0, 6).map(x => `<p>${suPar(x.t, x.why)}</p>`).join("");
  const tais = r.pilnas ? r.pilnas : r.pa, rodyk = r.pilnas || !teis.some(x => x.why === r.pa); $("rzE3").hidden = !rodyk; $("rzS3").textContent = r.pilnas ? T.sakinys : T.taisykle; $("rzB3").innerHTML = r.pilnas ? `<b>${esc(tais)}</b>` : esc(tais);
  $("rzB").textContent = T.toliau; $("rez").hidden = false; setTimeout(() => $("rzB").focus({ preventScroll: true }), 50);
}
function suPar(tx, why){ const i = why.indexOf(tx); return i >= 0 && i <= 12 ? esc(why.slice(0, i)) + "<b>" + esc(tx) + "</b>" + esc(why.slice(i + tx.length)) : "<b>" + esc(tx) + "</b> – " + esc(why); }
function toliau(){
  $("rez").hidden = true; const gyvi = pel.filter(p => p.i && p.gyvas).length;
  if(S.gyv <= 0) return pabaiga(false); if(S.k + 1 >= S.tr.length) return pabaiga(true); if(gyvi === 0){ S.pask = true; return pabaiga(true); }
  S.k++; naujas(false);
}
function pabaiga(laimejo){
  S.st = "pabaiga"; S.t = 0; S.laimejo = laimejo; $("uk").classList.add("sl"); $("lk").classList.remove("r"); pat("", "sl");
  if(laimejo){ pl.forEach((t, i) => { t.txt = ""; uzrasas(t, 0); t.zied.visible = false; t.plys.visible = false; t.pilk = 0; if(t.st !== "ok"){ t.st = "rise"; t.t = 0; t.del = 0.03 * i; t.y = -11; t.vy = 0; t.rx = t.rz = 0; t.g.rotation.set(0, 0, 0); } });
    const z = zaid(); if(!z.w.visible || z.kr) statyk(z, VID, 0); else eik(z, VID); z.mode = "dance"; pel.forEach(p => { if(p.i && p.gyvas) p.mode = "cheer"; }); stampas(S.pask ? T.paskutinis : T.pergale, true); MK.sfx.win(); konfeti(z.x, z.y + 2.5, z.z, 80); setTimeout(() => S.st === "pabaiga" && konfeti(0, 3, 0, 60), 900); }
}
function rezultatas(){
  S.st = "rezult"; const zv = !S.laimejo ? 0 : S.kl === 0 ? 3 : S.kl === 1 ? 2 : 1, C = store(), buvo = C.laim || 0, n = S.k + (S.laimejo || S.rez ? 1 : 1);
  C.laim = buvo + S.geri; const rek = S.tsk > (C.rek[S.arena] || 0); if(rek) C.rek[S.arena] = S.tsk; MK.set(GAME, C); MK.best(GAME, S.arena, zv);
  const naujos = KEP.filter(k => k[1] > buvo && k[1] <= C.laim).map(k => T.kep[k[0]]), kitaA = S.arena < 10 && zv >= 1 ? S.arena + 1 : 0;
  MK.result({ stars: zv, title: !S.laimejo ? T.pralaimeta : S.pask ? T.pergale : undefined,
    text: fmt(T.rezT, { g: S.geri, n: Math.min(S.tr.length, S.k + 1), t: S.tsk }) + (S.pask ? "<br>" + T.rezPask : "") + (rek && S.tsk ? "<br>" + T.rezRek : "") + (naujos.length ? "<br>" + fmt(T.rezNauja, { k: naujos.join(", ") }) : "") + (!S.laimejo ? "<br>" + T.rezPral : ""),
    next: kitaA ? () => pradek(kitaA) : null, nextLabel: T.kita, again: () => pradek(S.arena), menu: iMeniu, menuLabel: T.visos });
}
function iMeniu(){ S.st = "meniu"; $("zaid").hidden = true; document.body.style.overflow = ""; meniu(); }

/* ---------- kadras ---------- */
let ciklas = false, pask = 0, laik = 0;
function kadras(now){
  const dt = Math.min(0.05, (now - pask) / 1000); pask = now; if(S.st === "meniu"){ ciklas = false; return; } requestAnimationFrame(kadras);
  for(let i = 0; i < S.greitis; i++) zingsnis(S.pauze ? 0 : dt);   /* S.greitis > 1 – tik testams (lėtas programinis vaizdavimas) */
  R3.render(sc, kam);
}
function zingsnis(dt){
  laik += dt; const t = laik;
  /* būsenų laikmatis */
  S.t += dt;
  if(S.st === "intro" && S.t > S.laikas){ S.st = "play"; S.t = 0; S.liko = S.T; planuok(); $("lk").classList.add("r"); if(S.k === 0) stampas(T.pirmyn, true); }
  else if(S.st === "play"){ S.liko -= dt; const k = clamp(S.liko / S.T, 0, 1); $("lkI").style.transform = "scaleX(" + k.toFixed(3) + ")"; const sek = Math.ceil(S.liko);
    if(sek <= 3 && sek !== S.paskSek && sek > 0){ S.paskSek = sek; MK.sfx.beep(); $("lk").classList.add("g"); }
    const el = S.T - S.liko; pel.forEach(p => { while(p.spr.length && p.spr[0].t <= el){ const s = p.spr.shift(); if(s.j === -1){ if(S.pasirinko) eik(p, zaid().tile); } else eik(p, s.j); } });
    if(S.liko <= 0) laikasBaigesi(); }
  else if(S.st === "laikas" && S.t > 0.7 && !pel.some(p => p.mv)) atskleisk();
  else if(S.st === "krit" && S.t > (S.rez ? 2.5 : 2.2)) poKritimo();
  else if(S.st === "pabaiga" && S.t > (S.laimejo ? 3.2 : 0.9)) rezultatas();
  /* plytelės */
  for(const p of pl){ const g = p.g;
    if(p.st === "ok"){ const tiks = Math.sin(t * 1.15 + p.ph) * 0.05; p.vy += ((tiks - p.y) * 60 - p.vy * 7) * dt; p.y += p.vy * dt; p.vrx += (-p.rx * 70 - p.vrx * 6) * dt; p.rx += p.vrx * dt; p.vrz += (-p.rz * 70 - p.vrz * 6) * dt; p.rz += p.vrz * dt; g.rotation.set(p.rx, 0, p.rz); }
    else if(p.st === "shake"){ p.t += dt; if(p.t > 0){ p.pilk = Math.min(1, p.pilk + dt * 3.2); const a = Math.min(1, p.t / 0.6) * 0.07; g.rotation.set(Math.sin(t * 61 + p.ph) * a, 0, Math.cos(t * 53 + p.ph) * a); p.plys.material.opacity = Math.min(1, p.t * 2.6); }
      if(p.t > 0.62){ p.st = "fall"; p.vy = 0; pel.forEach(q => { if(q.tile === p.i && !q.kr){ q.kr = { vy: 2.5 + rnd() * 2, rx: (rnd() - 0.5) * 7, rz: (rnd() - 0.5) * 7, del: rnd() * 0.14 }; q.mv = null; q.mode = "cheer"; } }); } }
    else if(p.st === "fall"){ p.vy -= 24 * dt; p.y += p.vy * dt; g.rotation.x += p.suk[0] * dt; g.rotation.y += p.suk[1] * dt; g.rotation.z += p.suk[2] * dt; if(p.y < -24){ p.st = "gone"; g.visible = false; p.occ.fill(null); } }
    else if(p.st === "rise"){ p.t += dt; if(p.t > p.del){ g.visible = true; p.vy += ((0 - p.y) * 46 - p.vy * 9) * dt; p.y += p.vy * dt; if(Math.abs(p.y) < 0.02 && Math.abs(p.vy) < 0.3) p.st = "ok"; } }
    g.position.y = p.y; p.kun.material.color.copy(p.c1).lerp(PILKA, p.pilk); p.virs.material.color.copy(p.c2).lerp(PILKA2, p.pilk); p.apac.material.color.copy(p.c1).multiplyScalar(0.72).lerp(PILKA, p.pilk * 0.8);
    if(p.zied.visible){ p.zied.material.opacity = 0.88 + Math.sin(t * 8) * 0.12; }
    if(p.uzrK < 1){ if(S.t > p.del + 0.15){ if(p.uzrK === 0){ uzrasas(p, 0); } p.uzrK = Math.min(1, p.uzrK + dt * 5); } p.uzr.scale.set(sm(p.uzrK), 1, 0.3 + 0.7 * sm(p.uzrK)); } else p.uzr.scale.set(1, 1, 1);
    p.uzr.material.opacity = p.txt ? 1 : 0; p.uzr.material.depthTest = p.st === "fall";
  }
  /* peliukai */
  for(const p of pel){ if(!p.w.visible) continue; const w = p.w;
    if(p.kr){ const k = p.kr; if(k.del > 0){ k.del -= dt; p.y = plytY(pl[p.tile]); } else { k.vy -= 21 * dt; p.y += k.vy * dt; w.rotation.x += k.rx * dt; w.rotation.z += k.rz * dt; } if(p.y < -22){ w.visible = false; } PELE.animate(p.m, "cheer", t * 1.9 + p.ph); }
    else if(p.mv){ const m = p.mv; m.t += dt; const k = Math.min(1, m.t / m.d), e = sm(k); p.x = lerp(m.fx, m.tx, e); p.z = lerp(m.fz, m.tz, e); p.y = lerp(m.fy, plytY(pl[p.tile]), e) + Math.sin(PI * k) * m.h;
      const ky = Math.atan2(m.tx - m.fx, m.tz - m.fz); let dk = ky - w.rotation.y; while(dk > PI) dk -= 2 * PI; while(dk < -PI) dk += 2 * PI; w.rotation.y += dk * Math.min(1, dt * 16); PELE.animate(p.m, "run", t + p.ph);
      if(k >= 1){ p.mv = null; const tt = pl[p.tile]; suplak(tt, p.i ? 1.5 : 2.2, p.x - tt.x, p.z - tt.z); if(!p.i) MK.sfx.hop(S.k); } }
    else { const tt = pl[p.tile]; let y = plytY(tt);
      if(p.bub > 0){ p.bub += dt; const k = Math.min(1, p.bub / 1.5); y += (1 - sm(k)) * 9; burb.visible = true; burb.position.set(p.x, y + MS * 0.62, p.z); const s = k < 1 ? 1 : 1 + (p.bub - 1.5) * 3; burb.scale.setScalar(s * (1 + Math.sin(t * 5) * 0.03)); burb.material.opacity = k < 1 ? 0.42 : Math.max(0, 0.42 - (p.bub - 1.5) * 1.9); if(p.bub > 1.75){ p.bub = 0; burb.visible = false; suplak(tt, 1.6, 0, 0); } }
      p.y = y; let dk = -w.rotation.y; while(dk > PI) dk -= 2 * PI; while(dk < -PI) dk += 2 * PI; w.rotation.y += dk * Math.min(1, dt * 8); w.rotation.x = tt.rx; w.rotation.z = tt.rz;
      if(tt.st === "shake" && tt.t > 0){ PELE.animate(p.m, "cheer", t * 2.2 + p.ph); w.rotation.z = Math.sin(t * 40 + p.ph) * 0.08; }
      else PELE.animate(p.m, p.mode, t + p.ph); }
    w.position.set(p.x, p.y, p.z); if(p.sr) p.sr.rotation.y += dt * 16;
  }
  if(S.st === "intro" && S.t > 0.4) pel.forEach(p => { if(p.mode === "cheer" && !p.kr) p.mode = "idle"; });
  const z = zaid(); zZied.visible = tuS.visible = z.w.visible && !z.kr && S.st !== "rezult";
  if(zZied.visible){ zZied.position.set(z.x, plytY(pl[z.tile]) + 0.02, z.z); zZied.scale.setScalar(1 + Math.sin(t * 5) * 0.08); tuS.position.set(z.x, z.y + MS * 1.2 + 0.55 + Math.sin(t * 4) * 0.06, z.z); }
  if(S.sel >= 0 && (S.st === "play") && pl[S.sel].st === "ok"){ zymeklis.visible = true; zymeklis.position.set(pl[S.sel].x, pl[S.sel].y + 0.075, pl[S.sel].z); zymeklis.material.opacity = 0.7 + Math.sin(t * 7) * 0.25; } else zymeklis.visible = false;
  /* aplinka */
  for(const d of debesys){ d.g.position.x += d.v * dt; if(d.g.position.x > 22) d.g.position.x = -22; }
  for(const s of salos){ s.g.position.y = s.y0 + Math.sin(t * 0.6 + s.ph) * 0.25; s.g.rotation.y = Math.sin(t * 0.2 + s.ph) * 0.3; s.f.rotation.y = Math.sin(t * 3 + s.ph) * 0.4; }
  for(const b of balionai){ b.g.position.y = b.y0 + Math.sin(t * 0.35 + b.ph) * 0.8; b.g.position.x = b.x0 + Math.sin(t * 0.12 + b.ph) * 1.4; b.g.rotation.y = t * 0.1; }
  for(const c of konf){ if(c.t <= 0) continue; c.t -= dt; c.v.y -= 9 * dt; c.v.multiplyScalar(1 - dt * 0.9); c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.r.x * dt; c.m.rotation.y += c.r.y * dt; c.m.rotation.z += c.r.z * dt; if(c.t <= 0) c.m.visible = false; }
  const kk = Math.min(1, dt * 4); K.d = lerp(K.d, K.td, kk); K.tz = lerp(K.tz, K.ttz, kk); kamStatyk(K.d, K.tz);
}

/* ---------- valdymas ---------- */
function plytPo(cx, cy){ const r = cv.getBoundingClientRect(), x = cx - r.left, y = cy - r.top; let ger = -1, gd = 1;
  for(const t of pl){ if(t.st !== "ok" && t.st !== "rise") continue; const c = ekr(t.x, t.y, t.z, VW, VH), k = ekr(t.x + RT * 0.9, t.y, t.z, VW, VH), rad = Math.abs(k[0] - c[0]), d = Math.hypot((x - c[0]) / rad, (y - c[1]) / (rad * 0.86)); if(d < gd){ gd = d; ger = t.i; } }
  return ger; }
cv.addEventListener("pointerdown", e => { e.preventDefault(); rinkis(plytPo(e.clientX, e.clientY)); });
cv.addEventListener("pointermove", e => { if(e.pointerType === "mouse" && S.st === "play") S.sel = plytPo(e.clientX, e.clientY); });
const KAIM = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
addEventListener("keydown", e => {
  if(S.st === "meniu" || S.st === "rezult") return;
  if(!$("isd").hidden){ if(e.key === "Escape"){ $("isN").click(); } return; }
  if(S.st === "paaisk"){ if(e.key === "Enter" || e.key === " "){ e.preventDefault(); $("rzB").click(); } return; }
  if(e.key === "Escape"){ $("bIs").click(); return; }
  if(S.st !== "play") return;
  const ki = KLAV.indexOf(e.key.toUpperCase()); if(ki >= 0 && !e.ctrlKey && !e.metaKey){ rinkis(ki); return; }
  if(KAIM[e.key]){ e.preventDefault(); const d = KAIM[e.key], c = pl[S.sel >= 0 ? S.sel : zaid().tile]; let ger = -1, gv = 1e9; for(const t of pl){ if(t === c) continue; const dx = t.x - c.x, dz = t.z - c.z, pro = dx * d[0] + dz * d[1]; if(pro < 0.5) continue; const sk = Math.abs(dx * d[1] - dz * d[0]), v = pro + sk * 1.6; if(v < gv){ gv = v; ger = t.i; } } if(ger >= 0) S.sel = ger; }
  else if(e.key === "Enter" || e.key === " "){ e.preventDefault(); if(S.sel >= 0) rinkis(S.sel); }
});
$("rzB").addEventListener("click", () => { if(S.st !== "paaisk") return; MK.sfx.tap(); toliau(); });
$("bIs").addEventListener("click", () => { if(S.st === "meniu" || S.st === "rezult") return; MK.sfx.tap(); S.pauze = true; $("isT").textContent = T.iseitiKl; $("isN").textContent = T.ne; $("isY").textContent = T.taip; $("isd").hidden = false; });
$("isN").addEventListener("click", () => { MK.sfx.tap(); S.pauze = false; $("isd").hidden = true; });
$("isY").addEventListener("click", () => { MK.sfx.tap(); S.pauze = false; $("isd").hidden = true; $("rez").hidden = true; iMeniu(); });
document.addEventListener("visibilitychange", () => { pask = performance.now(); });

/* ---------- paveikslėliai: meniu herojus ir kepurių miniatiūros ---------- */
function herojus(){ /* arenos kadras meniu viršuje */
  const W = 760, H = 400, C = store(), r = RA.vienasRaundas("pp", "", 8) || RA.vienasRaundas("kl-n", "", 7); if(!r) return "";
  const buvo = !$("zaid").hidden; rodKlav = false; spalvos(7); kurkPeliukus(C.kep); pl.forEach((t, i) => { t.occ.fill(null); t.st = "ok"; t.g.visible = true; t.y = 0; t.rx = t.rz = 0; t.g.position.y = 0; t.g.rotation.set(0, 0, 0); t.txt = r.tiles[i].t; t.ok = r.tiles[i].ok; t.pilk = 0; t.zied.visible = t.ok; t.zied.material.opacity = 0.95; t.plys.visible = false; uzrasas(t, t.ok ? 1 : 0); t.uzr.scale.set(1, 1, 1); t.uzr.material.opacity = 1; t.kun.material.color.copy(t.c1); t.virs.material.color.copy(t.c2); t.apac.material.color.copy(t.c1).multiplyScalar(0.72); });
  const ger = pl.filter(t => t.ok).map(t => t.i), blog = pl.filter(t => !t.ok).map(t => t.i); const zt = ger.indexOf(VID) >= 0 ? VID : ger[Math.floor(ger.length / 2)];
  pel.forEach((p, i) => { statyk(p, i === 0 ? zt : i < 6 ? ger[i % ger.length] : blog[(i * 3) % blog.length]); PELE.animate(p.m, i === 0 ? "dance" : i < 6 ? "cheer" : "idle", 0.35 + i * 0.47, 1); });
  [blog[1], blog[4]].forEach((j, n) => { if(j == null) return; const t = pl[j]; t.pilk = 1; t.kun.material.color.copy(PILKA); t.virs.material.color.copy(PILKA2); t.apac.material.color.copy(PILKA); t.plys.visible = true; t.plys.material.opacity = 1; uzrasas(t, 2); t.g.position.y = -1.6 - n * 2.2; t.g.rotation.set(0.35 - n * 0.5, 0.2, n ? -0.4 : 0.3); t.zied.visible = false;
    pel.forEach(p => { if(p.tile === j){ p.w.position.y = t.g.position.y + 0.9; p.w.rotation.set(0.5, 0, n ? 0.8 : -0.7); PELE.animate(p.m, "cheer", 1.3); } }); });
  const z = zaid(); zZied.visible = tuS.visible = true; zZied.position.set(z.x, 0.1, z.z); zZied.scale.setScalar(1); tuS.position.set(z.x, MS * 1.2 + 0.62, z.z); zymeklis.visible = false; burb.visible = false;
  R3.setPixelRatio(1); R3.setSize(W, H, false); const kf = kam.fov; const f = talpink(W, H, 20, 16, W - 20, H + 110); kamStatyk(f.d, f.tz); R3.render(sc, kam); const url = cv.toDataURL("image/png");
  kam.fov = kf; R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); if(buvo) dydis(true); return url; }
let mR = null, mS = null, mC = null; const MINI = {};
function mini(id){ if(MINI[id]) return MINI[id];
  if(!mR){ mR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); mR.setPixelRatio(1); mR.setSize(240, 240, false); mS = new THREE.Scene(); mS.add(new THREE.HemisphereLight(0xffffff, 0xffd9c0, 1.4)); const l = new THREE.DirectionalLight(0xfff4e0, 2); l.position.set(3, 6, 5); mS.add(l); mC = new THREE.PerspectiveCamera(24, 1, 0.1, 50); }
  const p = peliukas(VARZ[0], id); p.m.scale.setScalar(1); PELE.animate(p.m, "idle", 0.4); mS.add(p.w); p.w.rotation.y = 0.45; mC.position.set(0, 1.12, 2.05); mC.lookAt(0, 0.98, 0); mR.render(mS, mC); mS.remove(p.w);
  p.w.traverse(o => { if(o.material) o.material.dispose(); if(o.geometry) o.geometry.dispose(); });
  return MINI[id] = mR.domElement.toDataURL("image/png"); }

/* ---------- meniu, kolekcija, taisyklės ---------- */
const zvaigzd = n => [0, 1, 2].map(i => i < n ? "★" : "<i>★</i>").join("");
function meniu(){
  const best = MK.best(GAME), C = store(), turi = KEP.filter(k => k[1] <= C.laim).length, zv = ARENOS.reduce((a, x) => a + (best[x] || 0), 0), rek = Math.max(0, ...Object.values(C.rek || {}));
  $("stat").innerHTML = `<div><b>${C.laim || 0}</b>${T.laimeta}</div><div><b>${zv} / 12</b>${T.zvaigzdutes}</div><div><b>${turi} / ${KEP.length}</b>${T.kolekcija}</div>`;
  $("ms").innerHTML = ARENOS.map((a, i) => { const atr = i === 0 || (best[ARENOS[i - 1]] || 0) >= 1 || (best[a] || 0) >= 1, r = (C.rek || {})[a];
    return `<button type="button" class="mr${atr ? "" : " uz"}" data-a="${a}" style="--bg:${AR[a].bg};--hx:${AR[a].hx}"${atr ? "" : ` aria-disabled="true" title="${esc(T.uzrakinta)}"`}><div class="hx"><i>${a}</i></div><div><b>${esc(T.a[a][0])}</b><span>${esc(atr ? T.a[a][1] : T.uzrakinta)}</span><div class="zv">${zvaigzd(best[a] || 0)}</div></div>${r ? `<em class="rk">${T.rekordas}: ${r}</em>` : ""}</button>`; }).join("");
  if(!$("heroI").src || meniu.kep !== C.kep){ meniu.kep = C.kep; try { const u = herojus(); if(u){ $("heroI").src = u; $("heroI").classList.add("r"); } } catch(e){ console.warn(e); } }
}
function kolekcija(){
  const C = store(), n = C.laim || 0, turi = KEP.filter(k => k[1] <= n), kita = KEP.find(k => k[1] > n);
  $("kolT").textContent = T.kolT; $("kolN").innerHTML = esc(T.kolN) + " <b>" + esc(fmt(T.kolTuri, { a: turi.length, b: KEP.length })) + (kita ? " · " + esc(fmt(T.kolIki, { n: kita[1] - n })) : "") + "</b>";
  $("kolJ").style.width = (kita ? Math.round(100 * (n - turi[turi.length - 1][1]) / (kita[1] - turi[turi.length - 1][1])) : 100) + "%";
  $("kolG").innerHTML = KEP.map(k => { const yra = k[1] <= n, dev = C.kep === k[0]; return `<div class="kk${yra ? "" : " n"}${dev ? " d" : ""}"><img src="${mini(k[0])}" alt=""><b>${esc(T.kep[k[0]])}</b>${yra ? `<button type="button" data-k="${k[0]}">${dev ? "✓ " + T.kolDevi : T.kolImti}</button>` : `<small>${esc(fmt(T.kolReikia, { n: k[1] }))}</small>`}</div>`; }).join("");
  $("kol").hidden = false; $("kol").scrollTop = 0;
}
$("kolG").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if(!b) return; MK.sfx.tap(); const C = store(); if(KEP.find(k => k[0] === b.dataset.k)[1] > (C.laim || 0)) return; C.kep = b.dataset.k; MK.set(GAME, C); kolekcija(); });
function taisykles(){
  $("teoT").textContent = T.teoT; $("teoN").textContent = T.teoN; const HX = { gram: "#ff8fb4", zod: "#62d6c0", dkt: "#ffc13d", bdv: "#62b0ff", vks: "#b094ff", frz: "#ff9d7a" }, apr = {};
  let h = T.teorija.map(s => { s.temos.forEach(t => t.tip.forEach(id => { apr[id] = 1; })); return `<h3 class="tgr" style="--hx:${HX[s.g]}">${esc(T.grupes[s.g])}</h3><div class="tl">` + s.temos.filter(t => t.tip.some(id => RA.tipai[id])).map(t => `<div class="te"><h3>${esc(t.v)}</h3><p>${esc(t.t)}</p>${t.pvz.map(x => `<span class="pv">${esc(x)}</span>`).join("")}</div>`).join("") + "</div>"; }).join("");
  /* jei duomenyse atsirado nauja gramatikos tema – parodome ją su pavyzdžiais iš sakinių */
  const nauj = Object.keys(TEMOS).filter(g => !apr["g-" + g]); if(nauj.length) h += `<div class="tl" style="margin-top:10px">` + nauj.map(g => `<div class="te"><h3>${esc(TEMOS[g].lt)}</h3>` + window.PA_SAKINIAI.filter(s => s.g === g).slice(0, 3).map(s => `<span class="pv">${esc(s.q.replace("___", s.ok))}</span><p>${esc(s.lt)}</p>`).join("") + "</div>").join("") + "</div>";
  $("teoG").innerHTML = h; $("teo").hidden = false; $("teo").scrollTop = 0;
}
document.querySelectorAll(".lang [data-u]").forEach(b => { b.setAttribute("aria-label", T.visos); b.addEventListener("click", () => { MK.sfx.tap(); $(b.dataset.u).hidden = true; if(b.dataset.u === "kol") meniu(); }); });
$("ms").addEventListener("click", e => { const b = e.target.closest(".mr"); if(!b || b.classList.contains("uz")) return; MK.sfx.tap(); pradek(+b.dataset.a); });
$("bKol").addEventListener("click", () => { MK.unlock(); MK.sfx.tap(); kolekcija(); }); $("bTeo").addEventListener("click", () => { MK.unlock(); MK.sfx.tap(); taisykles(); });
$("t1").textContent = T.title; $("t2").textContent = T.lead; $("t3").textContent = T.note; $("t4").textContent = T.arenos; $("bKol").textContent = "🎩 " + T.kolekcija; $("bTeo").textContent = "📘 " + T.taisykles; $("bIs").setAttribute("aria-label", T.iseiti);
$("app").prepend(MK.top({ title: T.title, grade: 8 }));
meniu();

/* derinimo sąsaja testams */
window.PA_DBG = { S, pl, pel, KEP, pradek, herojus, mini,
  ekranas: () => { const r = cv.getBoundingClientRect(); return pl.map(t => { const e = ekr(t.x, t.y, t.z + 0.25, VW, VH); return { i: t.i, x: Math.round(e[0] + r.left), y: Math.round(e[1] + r.top), ok: t.ok, t: t.txt, st: t.st }; }); },
  zaidejas: () => ({ tile: pel[0] ? pel[0].tile : -1, juda: !!(pel[0] && pel[0].mv), gyv: S.gyv }) };
