/* Plytelių arena – žaidimas: dangaus arena, 13 plytelių, 8 peliukai, raundai, paaiškinimai, kolekcija, taisyklės. */
import * as THREE from "/slibino-sala/three.module.min.js";
const T = window.MK_T, MK = window.MK, RA = window.PA_RAUNDAI, PELE = window.MK_PELE, TEMOS = window.PA_TEMOS || {}, GAME = "plyteliu-arena", NR = 8, $ = id => document.getElementById(id);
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
const ARENOS = [7, 8, 9, 10], L = T.cemp;
/* lygų metalas (taurės, skydai), kortelių fonas ir finalo dangus */
Object.assign(AR[7], { mc: "#e0955a", me: "#6a3008", lbg: "#fdeedf", bal: ["#ff7a3c", "#ffe1c4"], tams: "linear-gradient(180deg,#150d2c 0%,#37204f 38%,#7a3a55 70%,#d27a4c 100%)" });
Object.assign(AR[8], { mc: "#c9d3e2", me: "#46526a", lbg: "#eef2f8", bal: ["#9b5de5", "#ffffff"], tams: "linear-gradient(180deg,#0b1030 0%,#1f2c66 40%,#4c5a98 72%,#a49fc6 100%)" });
Object.assign(AR[9], { mc: "#ffcf3f", me: "#7a5200", lbg: "#fff5cf", bal: ["#2b2d42", "#ffcf3f"], tams: "linear-gradient(180deg,#130b29 0%,#341f5c 40%,#783a78 70%,#e08a3a 100%)" });
Object.assign(AR[10], { mc: "#8ee8ff", me: "#167a99", lbg: "#e2f7ff", bal: ["#3d348b", "#ffd23f"], tams: "linear-gradient(180deg,#04122a 0%,#0e2c5c 40%,#1b5c8c 72%,#53bfd2 100%)" });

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
const KEP = [["berete", 0], ["snapelis", 5], ["megzta", 15], ["sventine", 30], ["ausines", 50], ["cilindras", 80], ["burtininko", 120], ["sraigtas", 170], ["magistro", 230], ["karuna", 300], ["cempiono", 1e9]];   /* čempiono karūna – už visas 4 taures */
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
  else if(id === "cempiono"){ const am = mat("#ffcf3f", { roughness: 0.28, metalness: 0.5, emissive: "#7a5200", emissiveIntensity: 0.55 }), ra = mat("#c8102e", { roughness: 0.65, emissive: "#4a0510" });
    const d = M(new THREE.SphereGeometry(0.15, 20, 10, 0, PI * 2, 0, PI / 2), ra, 0, 0.2, 0); d.scale.set(1, 1.1, 1); M(cyl(0.178, 0.165, 0.1, 28), am, 0, 0.225, 0);
    const er = M(new THREE.TorusGeometry(0.172, 0.032, 8, 28), mat("#ffffff", { emissive: "#777777" }), 0, 0.172, 0); er.rotation.x = PI / 2;
    for(let i = 0; i < 9; i++){ const a = i / 9 * PI * 2; M(new THREE.SphereGeometry(0.013, 6, 4), mat("#1b2b4b"), Math.cos(a) * 0.203, 0.172, Math.sin(a) * 0.203); }
    for(let i = 0; i < 5; i++){ const a = i / 5 * PI * 2 + PI / 2; M(new THREE.ConeGeometry(0.036, 0.11, 8), am, Math.cos(a) * 0.168, 0.32, Math.sin(a) * 0.168); M(new THREE.SphereGeometry(0.018, 8, 6), am, Math.cos(a) * 0.168, 0.38, Math.sin(a) * 0.168); }
    for(let i = 0; i < 2; i++){ const l = M(new THREE.TorusGeometry(0.15, 0.017, 6, 20, PI), am, 0, 0.27, 0); l.rotation.y = i * PI / 2; }
    M(new THREE.SphereGeometry(0.042, 12, 8), am, 0, 0.44, 0); M(new THREE.BoxGeometry(0.022, 0.1, 0.022), am, 0, 0.51, 0); M(new THREE.BoxGeometry(0.07, 0.022, 0.022), am, 0, 0.52, 0);
    const dia = M(new THREE.OctahedronGeometry(0.05, 0), mat("#9ef0ff", { emissive: "#2aa8cc", emissiveIntensity: 0.85, flatShading: true, roughness: 0.2 }), 0, 0.228, 0.18); dia.scale.set(0.85, 1.1, 0.5);
    for(const s of [-1, 1]) M(new THREE.SphereGeometry(0.024, 10, 8), mat(s < 0 ? "#ff5a79" : "#4aa8ff", { emissive: s < 0 ? "#7a1020" : "#103a7a" }), Math.sin(s * 0.9) * 0.18, 0.225, Math.cos(0.9) * 0.18); }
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

/* ================= ČEMPIONATAS: finalo scena ================= */
/* prožektoriai ir šviesa – SpotLight pridedamas iš karto (intensyvumas 0), kad finale nereikėtų perkompiliuoti šešėliavimo programų */
const spot = new THREE.SpotLight(0xfff0d0, 0, 0, 0.44, 0.75, 0); spot.position.set(0, 21, 8); spot.target.position.set(0, -0.5, 0); sc.add(spot, spot.target);
const spindT = ctex(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,.32)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const gSpind = new THREE.CylinderGeometry(0.3, 3.2, 26, 28, 1, true).translate(0, -13, 0).rotateX(-PI / 2);
const spind = [[-11, 15, -8, "#fff1c4", 0], [11, 15, -8, "#e2d4ff", 2.1], [0, 17, -15, "#ffe0ee", 4.2]].map(c => { const m = mesh(gSpind, bas(c[3], { map: spindT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), sc, c[0], c[1], c[2]); m.visible = false; m.renderOrder = 2; return { m, ph: c[4] }; });
/* dūmų debesėliai (boso nusileidimas, skydų dužimas) */
const gPuf = new THREE.SphereGeometry(1, 12, 9), PUF = [];
for(let i = 0; i < 24; i++){ const m = mesh(gPuf, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true, opacity: 0, depthWrite: false, emissive: "#ffffff", emissiveIntensity: 0.45 }), sc); m.visible = false; m.renderOrder = 5; PUF.push({ m, t: 0, d: 1, vx: 0, vy: 0, vz: 0, s0: 0.2, s1: 1 }); }
function puf(x, y, z, n, r, sp, col){ let k = 0; for(const p of PUF){ if(p.m.visible) continue; const a = k / n * PI * 2 + rnd() * 0.5; p.m.visible = true; p.t = 0; p.d = 0.5 + rnd() * 0.35;
  p.m.position.set(x + Math.cos(a) * r * 0.35, y + rnd() * 0.3, z + Math.sin(a) * r * 0.35); p.vx = Math.cos(a) * sp; p.vz = Math.sin(a) * sp; p.vy = 0.5 + rnd() * 1.3; p.s0 = 0.2 + rnd() * 0.15; p.s1 = (0.45 + rnd() * 0.4) * r; p.m.material.color.set(col || "#ffffff"); if(++k >= n) break; } }
/* nuolaužos (byranti arena) */
const gDeb = new THREE.DodecahedronGeometry(0.16, 0), debMat = [mat("#c9d1de", { flatShading: true }), mat("#97a3b8", { flatShading: true })], DEB = [];
for(let i = 0; i < 40; i++){ const m = mesh(gDeb, debMat[i % 2], sc); m.visible = false; DEB.push({ m, v: new V3(), r: new V3(), t: 0 }); }
function nuolauzos(x, y, z, n){ let k = 0; for(const d of DEB){ if(d.t > 0) continue; d.m.visible = true; d.m.position.set(x + (rnd() - 0.5) * 2.4, y - 0.25 - rnd() * 0.4, z + (rnd() - 0.5) * 2.4); d.v.set((rnd() - 0.5) * 3.2, 0.8 + rnd() * 2.2, (rnd() - 0.5) * 3.2); d.r.set(rnd() * 7, rnd() * 7, rnd() * 7); d.t = 2.4; d.m.scale.setScalar(0.6 + rnd() * 1.1); if(++k >= n) break; } }

/* ---------- lygų metalas, taurės ---------- */
const METAL = {};
function metalas(lyga){ if(METAL[lyga]) return METAL[lyga]; const A = AR[lyga], dia = lyga === 10;
  const o = { roughness: dia ? 0.18 : 0.3, metalness: dia ? 0.12 : 0.5, emissive: A.me, emissiveIntensity: dia ? 0.6 : 0.5 };
  return METAL[lyga] = { m: mat(A.mc, o), c: mat(A.mc, Object.assign({ side: THREE.DoubleSide, flatShading: dia }, o)), d: mat(new THREE.Color(A.mc).multiplyScalar(0.62), { roughness: 0.4, metalness: 0.45, emissive: A.me, emissiveIntensity: 0.3 }) }; }
const taurProf = [[0, 0.42], [0.1, 0.43], [0.2, 0.49], [0.29, 0.6], [0.345, 0.75], [0.37, 0.92], [0.385, 0.975], [0.35, 0.975], [0.33, 0.9], [0.305, 0.76], [0.25, 0.64], [0.16, 0.55], [0, 0.53]].map(q => new THREE.Vector2(q[0], q[1]));
const gTaure = new THREE.LatheGeometry(taurProf, 32), gTaureD = new THREE.LatheGeometry(taurProf, 8), gTPad = new THREE.CylinderGeometry(0.3, 0.34, 0.12, 28), gTPad2 = new THREE.CylinderGeometry(0.2, 0.27, 0.09, 28), gTKoj = new THREE.CylinderGeometry(0.045, 0.075, 0.26, 16);
const gTMaz = new THREE.SphereGeometry(0.075, 16, 10), gTRant = new THREE.TorusGeometry(0.37, 0.022, 8, 36).rotateX(PI / 2), gTAus = new THREE.TorusGeometry(0.14, 0.028, 8, 18, PI), gTLent = new THREE.BoxGeometry(0.3, 0.075, 0.02), gTGem = new THREE.OctahedronGeometry(0.13, 0);
const gTZv = (() => { const s = new THREE.Shape(); for(let i = 0; i < 10; i++){ const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.04 : 0.095; if(i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new THREE.ShapeGeometry(s); })();
const tZvM = mat("#fffbe8", { emissive: "#bba870", emissiveIntensity: 0.6 }), tLentM = mat("#3a2a1a", { roughness: 0.6 }), gemM = mat("#bff6ff", { emissive: "#3cc4e8", emissiveIntensity: 0.9, flatShading: true, roughness: 0.15 });
function taure(lyga){ const M = metalas(lyga), g = new THREE.Group(), dia = lyga === 10;
  mesh(gTPad, M.d, g, 0, 0.06, 0); mesh(gTPad2, M.m, g, 0, 0.165, 0); mesh(gTKoj, M.m, g, 0, 0.32, 0); mesh(gTMaz, M.m, g, 0, 0.36, 0); mesh(dia ? gTaureD : gTaure, M.c, g); mesh(gTRant, M.m, g, 0, 0.975, 0);
  mesh(gTAus, M.m, g, 0.34, 0.74, 0).rotation.z = -PI / 2; mesh(gTAus, M.m, g, -0.34, 0.74, 0).rotation.z = PI / 2; mesh(gTLent, tLentM, g, 0, 0.06, 0.335); mesh(gTZv, tZvM, g, 0, 0.73, 0.352);
  if(dia){ const d = mesh(gTGem, gemM, g, 0, 1.13, 0); d.scale.set(1, 1.35, 1); }
  g.traverse(o => { if(o.isMesh) o.castShadow = true; }); return g; }

/* ---------- bosai: svetainės peliukas + rekvizitai, ~1,4 karto didesni ---------- */
const BS = MS * 1.4, BOSAI = {};
const BOS_APR = {
  7: { o: { shirt: "#9a6a43", stripe: "#f3e3c3", shorts: "#4a3426", shoe: "#2b1d14", sole: "#e8d6b0" }, h: 1.2 },
  8: { o: { shirt: "#9b5de5", stripe: "#ffd23f", shorts: "#5a2d91", shoe: "#ffd23f", sole: "#ffffff", girl: true }, h: 1.24 },
  9: { o: { shirt: "#2b2d42", stripe: "#ffffff", shorts: "#1a1b2e", shoe: "#16171f", sole: "#9aa3b5" }, h: 1.33 },
  10: { o: { shirt: "#3d348b", stripe: "#ffd23f", shorts: "#2a2366", shoe: "#ffd23f", sole: "#ffffff" }, h: 1.5 }
};
const laikrT = ctex(128, 128, (g, w) => { g.fillStyle = "#fffdf4"; g.beginPath(); g.arc(64, 64, 62, 0, PI * 2); g.fill(); g.fillStyle = "#2b2d42"; for(let i = 0; i < 12; i++){ const a = i / 12 * PI * 2; g.beginPath(); g.arc(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50, i % 3 ? 3 : 6, 0, PI * 2); g.fill(); }
  g.strokeStyle = "#2b2d42"; g.lineCap = "round"; g.lineWidth = 7; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 30); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(92, 74); g.stroke(); g.fillStyle = "#c8102e"; g.beginPath(); g.arc(64, 64, 7, 0, PI * 2); g.fill(); });
const raidT = ctex(512, 256, (g, w, h) => { g.fillStyle = "#2d2a7a"; g.fillRect(0, 0, w, h); const R = ["A", "Ž", "b", "Ω", "?", "Q", "&", "é", "ß", "Ñ", "!", "z", "Ą", "x", "Ę"]; g.textAlign = "center"; g.textBaseline = "middle";
  for(let i = 0; i < 26; i++){ g.fillStyle = i % 3 ? "#ffd23f" : "#ffffff"; g.font = "900 " + (26 + (i * 7) % 18) + "px " + FONT; g.save(); g.translate((i * 97) % w + 10, 30 + ((i * 53) % 9) * 24); g.rotate(((i * 31) % 7 - 3) * 0.12); g.fillText(R[i % R.length], 0, 0); g.restore(); } });
function bosoModelis(lyga){ if(BOSAI[lyga]) return BOSAI[lyga];
  const A = BOS_APR[lyga], o = Object.assign({ hat: "beret", hatC: SLAPTA }, A.o), m = PELE.make(THREE, o), R = m.userData.rig, H = R.head, ex = {};
  H.children.filter(c => c.material && c.material.color && c.material.color.getHexString() === SLAPTA.slice(1)).forEach(c => H.remove(c));
  if(o.girl) H.children.filter(c => c.isGroup && Math.abs(c.position.x + 0.15) < 0.01 && Math.abs(c.position.y - 0.2) < 0.01).forEach(c => H.remove(c));   /* be kaspino – karūnai vietos */
  const M = (p, geo, mt, x, y, z) => { const q = mesh(geo, mt, p, x, y, z); q.castShadow = true; return q; }, cyl = (a, b, h, s) => new THREE.CylinderGeometry(a, b, h, s || 20), sf = (r, a, b) => new THREE.SphereGeometry(r, a || 14, b || 10);
  const P = R.arms[1].hand, zl = mat("#ffcf3f", { roughness: 0.3, metalness: 0.45, emissive: "#7a5200", emissiveIntensity: 0.5 }), balt = mat("#f4f4f8", { emissive: "#666670" });
  const peteliske = (c, e) => { const rd = mat(c, { emissive: e }); for(const s of [-1, 1]){ const k = M(R.torso, new THREE.ConeGeometry(0.046, 0.09, 10), rd, 0.046 * s, 0.335, 0.093); k.rotation.z = -PI / 2 * s; } M(R.torso, sf(0.025), rd, 0, 0.335, 0.098); };
  const apsiaustas = (c1, c2, ilg, plat) => { const sh = new THREE.Shape(); sh.moveTo(-0.11, 0); sh.lineTo(0.11, 0); sh.lineTo(plat, -ilg); sh.quadraticCurveTo(plat * 0.5, -ilg - 0.08, 0, -ilg - 0.04); sh.quadraticCurveTo(-plat * 0.5, -ilg - 0.08, -plat, -ilg); sh.closePath();
    const ag = new THREE.ShapeGeometry(sh, 6), gr = grp(R.torso, 0, 0.35, -0.1); M(gr, ag, mat(c1, { side: THREE.DoubleSide, emissive: new THREE.Color(c1).multiplyScalar(0.25) }), 0, 0, -0.006); M(gr, ag, mat(c2, { side: THREE.DoubleSide }), 0, 0, 0.004); return gr; };
  if(lyga === 7){ /* Profesorius Gramatikas: magistro kepurė, akiniai, ūsai, peteliškė, rodyklė */
    const juod = mat("#1b1d26", { roughness: 0.6 }), bronz = mat("#e0955a", { roughness: 0.35, metalness: 0.4, emissive: "#5a2a08", emissiveIntensity: 0.45 });
    const d = M(H, new THREE.SphereGeometry(0.205, 20, 10, 0, PI * 2, 0, PI / 2), juod, 0, 0.1, 0); d.scale.set(1.06, 0.72, 1.03);
    const lent = M(H, new THREE.BoxGeometry(0.42, 0.026, 0.42), juod, 0, 0.245, 0); lent.rotation.x = -0.12; lent.rotation.y = PI / 4; M(H, sf(0.028), bronz, 0, 0.27, 0);
    const kut = grp(H, 0.2, 0.25, 0.06); M(kut, cyl(0.009, 0.009, 0.17, 6), bronz, 0, -0.085, 0); M(kut, new THREE.ConeGeometry(0.035, 0.09, 8), bronz, 0, -0.18, 0); ex.kut = kut;
    const rem = mat("#2b1d14", { roughness: 0.4 }); for(const s of [-1, 1]){ M(H, new THREE.TorusGeometry(0.062, 0.013, 8, 22), rem, 0.088 * s, 0.04, 0.218); const k = M(H, cyl(0.008, 0.008, 0.17, 6), rem, 0.152 * s, 0.045, 0.13); k.rotation.x = PI / 2; }
    M(H, cyl(0.009, 0.009, 0.05, 6), rem, 0, 0.055, 0.225).rotation.z = PI / 2;
    const us = mat("#eeeeee", { emissive: "#555555" }); for(const s of [-1, 1]){ const u = M(H, sf(0.062), us, 0.058 * s, -0.048, 0.252); u.scale.set(1.25, 0.42, 0.55); u.rotation.z = 0.35 * s; }
    peteliske("#e5484d", "#5a1518");
    const lz = M(P, cyl(0.011, 0.017, 0.7, 8), mat("#7a4a2a"), 0, -0.02, 0.32); lz.rotation.x = PI / 2; M(P, sf(0.024), mat("#e5484d", { emissive: "#5a1518" }), 0, -0.02, 0.67); }
  else if(lyga === 8){ /* Žodžių Karalienė: karūna, apsiaustas su šermuonėlių apykakle, skeptras */
    M(H, cyl(0.165, 0.152, 0.1, 24), zl, 0, 0.2, 0); for(let i = 0; i < 5; i++){ const a = i / 5 * PI * 2 + PI / 2; M(H, new THREE.ConeGeometry(0.048, 0.16, 8), zl, Math.cos(a) * 0.152, 0.32, Math.sin(a) * 0.152); M(H, sf(0.026, 10, 8), balt, Math.cos(a) * 0.152, 0.405, Math.sin(a) * 0.152); }
    M(H, sf(0.032), mat("#e5484d", { emissive: "#7a1020" }), 0, 0.2, 0.165); for(const s of [-1, 1]) M(H, sf(0.024), mat(s < 0 ? "#4aa8ff" : "#34c77b", { emissive: s < 0 ? "#103a7a" : "#0c4a2a" }), Math.sin(s * 0.85) * 0.162, 0.2, Math.cos(0.85) * 0.162);
    ex.ap = apsiaustas("#c8102e", "#ffd23f", 0.74, 0.44);
    const er = M(R.torso, new THREE.TorusGeometry(0.1, 0.042, 8, 22), balt, 0, 0.355, 0); er.rotation.x = PI / 2; for(let i = 0; i < 7; i++){ const a = i / 7 * PI * 2; M(R.torso, sf(0.012, 6, 4), mat("#1b2b4b"), Math.cos(a) * 0.13, 0.37, Math.sin(a) * 0.13); }
    const sk = M(P, cyl(0.014, 0.014, 0.52, 8), zl, 0, -0.02, 0.2); sk.rotation.x = PI / 2; M(P, new THREE.TorusGeometry(0.036, 0.011, 6, 14), zl, 0, -0.02, 0.44); const gem = M(P, sf(0.055), mat("#ff4fa0", { emissive: "#8a1050", roughness: 0.25 }), 0, -0.02, 0.5); ex.gem = gem; }
  else if(lyga === 9){ /* Grafas Laikas: cilindras, monoklis, susukti ūsai, frakas, kišeninis laikrodis */
    const juod = mat("#15161d", { roughness: 0.5 }), vio = mat("#7b2cbf", { emissive: "#2a0a4a" });
    const kg = grp(H, 0, 0.16, 0); kg.rotation.z = -0.1; M(kg, cyl(0.25, 0.25, 0.022, 28), juod, 0, 0, 0); M(kg, cyl(0.15, 0.14, 0.36, 24), juod, 0, 0.19, 0); M(kg, cyl(0.152, 0.152, 0.06, 24), vio, 0, 0.05, 0);
    M(H, new THREE.TorusGeometry(0.064, 0.012, 8, 22), zl, 0.088, 0.04, 0.218); const gr = M(H, cyl(0.004, 0.004, 0.28, 4), zl, 0.155, -0.08, 0.2); gr.rotation.z = 0.3;
    for(const s of [-1, 1]){ const u = M(H, new THREE.TorusGeometry(0.036, 0.012, 6, 14, PI * 1.25), juod, 0.06 * s, -0.045, 0.248); u.rotation.z = -0.6 * s; u.scale.x = s; }
    peteliske("#c8102e", "#4a0510");
    const sh = new THREE.Shape(); sh.moveTo(-0.12, 0); sh.lineTo(0.12, 0); sh.lineTo(0.16, -0.5); sh.lineTo(0.04, -0.4); sh.lineTo(0, -0.18); sh.lineTo(-0.04, -0.4); sh.lineTo(-0.16, -0.5); sh.closePath(); M(grp(R.torso, 0, 0.22, -0.09), new THREE.ShapeGeometry(sh), mat("#1a1b2e", { side: THREE.DoubleSide }), 0, 0, 0).rotation.x = 0.18;
    const sv = grp(P, 0, -0.03, 0.03); M(sv, cyl(0.005, 0.005, 0.2, 4), zl, 0, -0.1, 0); const lk = grp(sv, 0, -0.27, 0); const disk = M(lk, cyl(0.085, 0.085, 0.03, 24), zl, 0, 0, 0); disk.rotation.x = PI / 2; mesh(new THREE.CircleGeometry(0.07, 24), bas("#ffffff", { map: laikrT }), lk, 0, 0, 0.017); M(lk, sf(0.018), zl, 0, 0.096, 0); ex.sv = sv; }
  else { /* Didysis Lingvistas: burtininko kepurė su raidėmis, ilga barzda, mantija, lazda su kristalu */
    const mel = mat("#2d2a7a", { emissive: "#0e0c30" });
    const kg = grp(H, 0, 0.15, -0.01); kg.rotation.set(-0.08, 0, 0.1); M(kg, cyl(0.29, 0.29, 0.024, 32), mel, 0, 0, 0); M(kg, new THREE.ConeGeometry(0.19, 0.62, 28, 1, true), mat("#ffffff", { map: raidT, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: raidT, emissiveIntensity: 0.25 }), 0, 0.31, 0); M(kg, cyl(0.186, 0.19, 0.05, 28), zl, 0, 0.04, 0);
    const vir = grp(kg, 0, 0.6, 0); vir.rotation.z = -0.7; M(vir, new THREE.ConeGeometry(0.045, 0.18, 10), mel, 0, 0.07, 0); M(vir, sf(0.04), zl, 0, 0.17, 0);
    const bz = M(H, new THREE.ConeGeometry(0.15, 0.62, 16), balt, 0, -0.36, 0.13); bz.rotation.x = PI + 0.2; bz.scale.set(1, 1, 0.62);
    for(const s of [-1, 1]){ const u = M(H, sf(0.066), balt, 0.062 * s, -0.06, 0.245); u.scale.set(1.3, 0.45, 0.55); u.rotation.z = -0.4 * s; const a = M(H, sf(0.05), balt, 0.09 * s, 0.118, 0.17); a.scale.set(1.35, 0.5, 0.6); a.rotation.z = 0.3 * s; }
    M(R.torso, cyl(0.135, 0.255, 0.46, 24), mat("#3d348b", { emissive: "#120e3a" }), 0, -0.17, 0); M(R.torso, cyl(0.257, 0.26, 0.04, 24), zl, 0, -0.39, 0);
    const lz = M(P, cyl(0.02, 0.026, 1.1, 8), mat("#8a5a3c"), 0, -0.02, 0.22); lz.rotation.x = PI / 2; const kr = M(P, new THREE.OctahedronGeometry(0.09, 0), mat("#7ff3ff", { emissive: "#21b8d8", emissiveIntensity: 0.9, flatShading: true, roughness: 0.2 }), 0, -0.02, 0.84); kr.scale.set(1, 1, 1.5); ex.kr = kr; }
  m.traverse(q => { if(q.isMesh) q.castShadow = true; });
  const g = new THREE.Group(); m.scale.setScalar(BS); g.add(m); g.visible = false;
  return BOSAI[lyga] = { g, m, R, ex, lyga, h: A.h * BS };
}

/* ---------- skydai virš boso: kiekvienas iš dviejų pusių, kurios dūžtant atsiskiria ---------- */
function skForma(s){ const f = new THREE.Shape(), Z = [[0, 0.5], [-0.035, 0.3], [0.04, 0.12], [-0.03, -0.08], [0.035, -0.3], [0, -0.62]];
  f.moveTo(0, 0.5); f.lineTo(0.42 * s, 0.5); f.lineTo(0.42 * s, 0.06); f.quadraticCurveTo(0.38 * s, -0.38, 0, -0.62); for(let i = Z.length - 2; i >= 0; i--) f.lineTo(Z[i][0], Z[i][1]); return f; }
const skOpt = { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 6 };
const gSkL = new THREE.ExtrudeGeometry(skForma(-1), skOpt).translate(0, 0, -0.04), gSkR = new THREE.ExtrudeGeometry(skForma(1), skOpt).translate(0, 0, -0.04), gSkZ = new THREE.PlaneGeometry(0.95, 1.2), gSkE = new THREE.CircleGeometry(0.15, 24);
const skM = [mat("#ffcf3f", { roughness: 0.5, metalness: 0.2, emissive: "#7a5200", emissiveIntensity: 0.55 }), mat("#a07a20", { roughness: 0.5, metalness: 0.2, emissive: "#3a2a00", emissiveIntensity: 0.4 })], skEM = mat("#d8203f", { emissive: "#5a0a18", emissiveIntensity: 0.6, roughness: 0.5 });
const SK = { g: grp(sc), s: [] }; SK.g.visible = false; SK.g.scale.setScalar(1.0);
const gSkJ = new THREE.BoxGeometry(0.4, 0.11, 0.03);   /* šviesi juosta per skydo vidurį (kiekvienoje pusėje savo dalis) */
for(let i = 0; i < 3; i++){ const g = grp(SK.g), L = mesh(gSkL, skM, g), R = mesh(gSkR, skM, g), z = mesh(gSkZ, bas("#ffffff", { map: plysT, transparent: true, opacity: 0, depthWrite: false }), g, 0, -0.04, 0.09);
  L.castShadow = R.castShadow = true; mesh(gSkJ, skEM, L, -0.2, 0.2, 0.07); mesh(gSkJ, skEM, R, 0.2, 0.2, 0.07); SK.s.push({ g, L, R, z, st: "ok", t: 0, ap: 1 }); }
function skParuosk(lyga){ const A = AR[lyga]; SK.kel = 0; skM[0].color.set(A.mc); skM[0].emissive.set(A.me); skM[1].color.set(A.mc).multiplyScalar(0.6); SK.s.forEach(s => { s.st = "slep"; s.t = 0; s.ap = 0; s.bx = s.by = null; s.sk = false; s.g.visible = false; s.L.position.set(0, 0, 0); s.R.position.set(0, 0, 0); s.L.rotation.set(0, 0, 0); s.R.rotation.set(0, 0, 0); s.L.scale.setScalar(1); s.R.scale.setScalar(1); s.z.material.opacity = 0; }); }
function skRodyk(i){ const s = SK.s[i]; s.st = "in"; s.t = 0; s.g.visible = true; MK.sfx.star(i); }
function skLuzta(i){ const s = SK.s[i]; if(!s || s.st === "luz" || s.st === "gone") return; s.st = "luz"; s.t = 0; }

/* ---------- boso balionas (pralaimėjęs bosas išskrenda) ---------- */
const BAL = { g: grp(sc), st: "", t: 0 }; BAL.g.visible = false;
{ const b = mesh(new THREE.SphereGeometry(0.95, 20, 14), mat("#ff5a79", { roughness: 0.55 }), BAL.g, 0, 3.05, 0); b.scale.set(1, 1.16, 1); BAL.b = b;
  BAL.j = []; for(let i = 0; i < 4; i++){ const j = mesh(new THREE.SphereGeometry(0.962, 20, 14, i * PI / 2, PI / 4), mat("#ffffff", { roughness: 0.55 }), BAL.g, 0, 3.05, 0); j.scale.set(1, 1.16, 1); BAL.j.push(j); }
  mesh(new THREE.ConeGeometry(0.12, 0.16, 10), mat("#ff5a79"), BAL.g, 0, 1.94, 0).rotation.x = PI; mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.95, 5), mat("#6b4a2b"), BAL.g, 0, 0.97, 0); }

/* finalo apšvietimas: k = 0 – diena, k = 1 – tamsus dangus, prožektoriai */
const DEB_D = new THREE.Color("#ffffff"), DEB_N = new THREE.Color("#7d74a8");
function sviesos(k, t){ hemi.intensity = lerp(1.3, 0.42, k); sun.intensity = lerp(2.05, 0.62, k); spot.intensity = k * 4.2; debM.emissiveIntensity = lerp(0.55, 0.1, k); debM.color.copy(DEB_D).lerp(DEB_N, k);
  for(const s of spind){ s.m.visible = k > 0.01; s.m.material.opacity = k * 0.2; s.m.lookAt(Math.sin(t * 0.45 + s.ph) * 2.4, -1.5, Math.cos(t * 0.37 + s.ph) * 1.7); } }
/* ---------- laiko juosta finalui: įvykių seka žaidimo laiku (lėtėja / greitėja kartu su S.greitis, sustoja per pauzę) ---------- */
const SEQ = { t: 0, a: [], i: 0 };
function seka(a){ SEQ.t = 0; SEQ.a = a; SEQ.i = 0; }

/* ---------- kamera: visos plytelės turi tilpti tarp kortelės ir ekrano apačios ---------- */
const K = { d: 30, tz: 0.4, td: 30, ttz: 0.4, kamp: 0.98, krat: 0 }, tmp = new V3();
let FIT = null, FITH = 4.6;   /* finale kamera taikoma tik į likusias plyteles ir aukštą bosą su skydais */
function kamStatyk(d, tz){ kam.position.set(0, Math.sin(K.kamp) * d, tz + Math.cos(K.kamp) * d); kam.lookAt(0, 0, tz); kam.updateMatrixWorld(); }
function ekr(x, y, z, W, H){ tmp.set(x, y, z).project(kam); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; }
function talpink(W, H, x0, y0, x1, y1){ kam.aspect = W / H; kam.updateProjectionMatrix(); K.kamp = W > H * 1.15 ? 0.84 : 0.9;
  let d = 30, tz = 0.4; const wpp = () => 2 * d * Math.tan(kam.fov * PI / 360) / H;
  for(let it = 0; it < 16; it++){ kamStatyk(d, tz); let a = 1e9, b = -1e9, c = 1e9, e = -1e9;
    const imk = (x, y, z) => { const p = ekr(x, y, z, W, H); a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); e = Math.max(e, p[1]); };
    for(const t of pl){ if(FIT && FIT.indexOf(t.i) < 0) continue; imk(t.x - RT * 0.87, 0, t.z); imk(t.x + RT * 0.87, 0, t.z); imk(t.x, 0, t.z - RT); imk(t.x, -STORIS, t.z + RT); imk(t.x, FIT ? FITH : MS * 1.2 + 1.0, t.z - 0.3); }
    const s = Math.max((b - a) / (x1 - x0), (e - c) / (y1 - y0)); d *= lerp(1, s, 0.85); tz += ((c + e) / 2 - (y0 + y1) / 2) * wpp() / Math.sin(K.kamp) * 0.85; }
  return { d, tz }; }
let VW = 1, VH = 1;
function dydis(staiga){ if($("zaid").hidden) return; VW = cv.clientWidth || innerWidth; VH = cv.clientHeight || innerHeight; R3.setSize(VW, VH, false);
  const hb = $("hud").getBoundingClientRect(), kort = $("uk").getBoundingClientRect(), virs = Math.max(hb.bottom, kort.top + 70 + 26) + 6, apac = VH - (VH > 600 ? 26 : 10), pl2 = VW > 700 ? 30 : 5;
  const f = talpink(VW, VH, pl2, virs, VW - pl2, apac); K.td = f.d; K.ttz = f.tz; if(staiga){ K.d = f.d; K.tz = f.tz; } kamStatyk(K.d, K.tz); }
addEventListener("resize", () => dydis(true));

/* ---------- būsena ---------- */
const S = { st: "meniu", arena: 7, tr: [], fin: [], faze: "reg", fin0: 99, sk: 3, tm: 0, tmT: 0, kortT: 0, kortR: true, laimejo: false, naujasCemp: false, k: 0, gyv: 3, tsk: 0, geri: 0, kl: 0, ser: 0, t: 0, liko: 0, T: 10, sel: -1, pauze: false, rez: null, laikas: 0, greitis: 1, paskSek: 9, pask: false, pasirinko: false, demo: false };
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
function hudZm(){ if(S.faze === "fin") return hudBos(); $("zm").className = "zm"; const gyvi = pel.filter(p => p.i && p.gyvas).length; $("zm").innerHTML = pel.map(p => `<i style="background:${p.sp}" class="${p.gyvas ? "" : "out"}"></i>`).join("") + `<span>${gyvi === 0 ? T.varzovai[0] : gyvi === 1 ? T.varzovai[1] : fmt(T.varzovai.n, { n: gyvi })}</span>`; }
function sirdys(){ return [0, 1, 2].map(i => `<i class="${i < S.gyv ? "" : "n"}">❤</i>`).join(""); }
function hudGy(){ $("gy").innerHTML = sirdys(); $("tsk").textContent = S.tsk; }
function kortele(r){ const m = /^(.*?)\[\[(.+?)\]\](.*)$/.exec(r.q), sak = /___/.test(m[2]) && m[2].length > 14;
  const fin = S.faze === "fin"; $("ukN").textContent = fin ? S.k - S.fin0 + 1 : S.k + 1; $("ukI").textContent = fin ? L.finalas : T.is + " " + NR; $("ukS").textContent = (fin ? L.finalas : T.raundas) + " · " + T.grupes[r.g];
  const q = $("ukQ"); q.className = sak ? "sak" : ""; q.innerHTML = esc(m[1]) + "<u>" + esc(m[2]).replace(/___/g, "<s></s>") + "</u>" + esc(m[3]); $("ukH").textContent = r.pap || ""; }
let patL = 0;
function pat(html, cls, ms){ const p = $("pat"); p.className = cls || ""; p.innerHTML = html; clearTimeout(patL); if(ms) patL = setTimeout(() => p.classList.add("sl"), ms); }
function stampas(tx, zalias){ const s = $("st"); s.textContent = tx; s.className = zalias === true ? "z" : zalias || ""; void s.offsetWidth; s.classList.add("r"); }

/* ---------- bosas: būsena, judesiai, kalba ---------- */
const B = { o: null, vis: false, tile: -1, x: 0, y: 0, z: 0, ox: 0, oz: -0.32, mv: null, kr: null, atv: null, kyla: null, dingo: false, mode: "idle", iki: 0, kalb: 0, spr: [], slydo: false, laiko: true };
const TR = { g: null, lyga: 0, st: "", t: 0, fx: 0, fy: 0, fz: 0, s0: 0.62 }, CT = { a: [], on: false, t: 0, kar: null, karT: 0, karOk: false };
const v1 = new V3(), imkA = a => a[Math.floor(rnd() * a.length)], VEL = [];
function veliau(sek, fn){ VEL.push({ t: sek, fn }); }            /* įvykis po sek žaidimo laiko */
const bosT = () => L.bosai[S.arena];
const OFS = [0, 0];
/* kai bosas ir mokinys ant tos pačios plytelės, bosas pasitraukia į arenos vidurio pusę (kad neišeitų iš kadro) */
function bosOfs(j){ const z = zaid(); if(!(S.faze === "fin" && z.w.visible && !z.kr && z.tile === j)){ OFS[0] = 0; OFS[1] = -0.32; return OFS; }
  const t = pl[j], d = Math.hypot(t.x, t.z); if(d < 0.5){ OFS[0] = 0.8; OFS[1] = -0.6; } else { OFS[0] = -t.x / d * 0.85; OFS[1] = -t.z / d * 0.85 - 0.3; } return OFS; }
function bosMode(md, sek){ B.mode = md; B.iki = laik + sek; }
function bosRodyk(){ const o = bosoModelis(S.arena); if(B.o && B.o !== o && B.o.g.parent === sc) sc.remove(B.o.g); B.o = o; sc.add(o.g); o.g.visible = false; o.g.rotation.set(0, 0, 0); o.m.rotation.set(0, 0, 0);
  Object.assign(B, { vis: false, mv: null, kr: null, atv: null, kyla: null, dingo: false, mode: "idle", iki: 0, spr: [], slydo: false, laiko: true }); skParuosk(S.arena); }
function bosAtvyksta(j, greit){ const o = B.o, t = pl[j], f = bosOfs(j); B.vis = true; o.g.visible = true; B.tile = j; B.ox = f[0]; B.oz = f[1]; B.x = t.x + B.ox; B.z = t.z + B.oz; B.kr = null; B.mv = null; B.dingo = false;
  B.atv = { t: 0, d: greit ? 0.45 : 0.62, y0: greit ? 11 : 15, greit: !!greit }; B.y = B.atv.y0; o.g.rotation.set(0, 0, 0); MK.sfx.whoosh(); }
function blyksnis(){ const b = $("blyk"); b.classList.remove("r"); void b.offsetWidth; b.classList.add("r"); }
function nusileido(greit){ const t = pl[B.tile]; puf(B.x, B.y + 0.15, B.z, greit ? 8 : 14, greit ? 1.8 : 2.6, greit ? 3 : 4.6); suplak(t, greit ? 4 : 7.5, 0, 0);
  if(greit){ MK.sfx.hop(2, true); return; }
  blyksnis(); K.krat = 0.55; MK.sfx.vroom(); MK.sfx.dig(); pl.forEach(q => { if(q !== t && q.st === "ok" && Math.hypot(q.x - t.x, q.z - t.z) < 3.3) suplak(q, 2.6, q.x - t.x, q.z - t.z); }); }
function bosEik(j){ if(!B.vis || B.kr || B.atv || B.kyla) return; const t = pl[j]; if(!t || (t.st !== "ok" && t.st !== "rise")) return;
  const f = bosOfs(j), tx = t.x + f[0], tz = t.z + f[1], d = Math.hypot(tx - B.x, tz - B.z); B.mv = { fx: B.x, fz: B.z, fy: B.y, tx, tz, t: 0, d: clamp(d / 8, 0.42, 0.9), h: 0.7 + d * 0.16 }; B.tile = j; B.ox = f[0]; B.oz = f[1]; }
/* raundo planas: 1–2 apgaulingi šuoliai, o likus nedaug laiko – ant teisingos plytelės (retkarčiais „paslysta“ – to niekada nereikia pergalei) */
function bosPlanas(){ B.spr = []; if(!B.vis || B.kr || B.atv) return; const akt = pl.filter(t => t.akt !== false && (t.st === "ok" || t.st === "rise")), ger = akt.filter(t => t.ok), blog = akt.filter(t => !t.ok), T0 = S.T, z = zaid(); if(!ger.length) return;
  const nf = rnd() < 0.55 ? 2 : 1; for(let i = 0; i < nf; i++) B.spr.push({ t: T0 * (0.12 + i * 0.27 + rnd() * 0.1), j: imkA(akt).i });
  const slyd = !B.slydo && S.k - S.fin0 >= 1 && S.sk > 1 && S.gyv > 1 && blog.length > 0 && rnd() < 0.14; let tg;
  if(slyd){ tg = imkA(blog); B.slydo = true; } else { const be = ger.filter(t => t.i !== z.tile); tg = imkA(be.length ? be : ger); }
  B.spr.push({ t: T0 * (0.8 + rnd() * 0.07), j: tg.i }); }
function bosZingsnis(dt, t){ if(!B.o) return; const g = B.o.g; if(!B.vis){ g.visible = false; return; }
  if(B.atv){ const a = B.atv; a.t += dt; const k = Math.min(1, a.t / a.d), tt = pl[B.tile]; B.x = tt.x + B.ox; B.z = tt.z + B.oz; B.y = lerp(a.y0, plytY(tt), k * k); g.rotation.set(0, (1 - k) * (a.greit ? 4 : 7), 0); g.visible = true; if(k >= 1){ B.atv = null; g.rotation.y = 0; nusileido(a.greit); } }
  else if(B.kyla){ const k = B.kyla; k.t += dt; B.y += (0.5 + k.t * 1.7) * dt; B.x += 0.8 * dt; g.rotation.set(0, Math.sin(t * 0.9) * 0.4, Math.sin(t * 2.2) * 0.12); if(B.y > 24){ B.vis = false; g.visible = false; } }
  else if(B.kr){ const k = B.kr; if(k.del > 0){ k.del -= dt; B.y = plytY(pl[B.tile]); } else { k.vy -= 21 * dt; B.y += k.vy * dt; g.rotation.x += k.rx * dt; g.rotation.z += k.rz * dt; } if(B.y < -22){ g.visible = false; B.dingo = true; } else g.visible = true; }
  else if(B.mv){ const m = B.mv; m.t += dt; const k = Math.min(1, m.t / m.d), e = sm(k), tt = pl[B.tile]; B.x = lerp(m.fx, m.tx, e); B.z = lerp(m.fz, m.tz, e); B.y = lerp(m.fy, plytY(tt), e) + Math.sin(PI * k) * m.h;
    if(Math.hypot(m.tx - m.fx, m.tz - m.fz) > 0.2){ const ky = Math.atan2(m.tx - m.fx, m.tz - m.fz); let dk = ky - g.rotation.y; while(dk > PI) dk -= 2 * PI; while(dk < -PI) dk += 2 * PI; g.rotation.y += dk * Math.min(1, dt * 14); }
    if(k >= 1){ B.mv = null; suplak(tt, 3.4, B.x - tt.x, B.z - tt.z); MK.sfx.hop(3, true); } }
  else { const tt = pl[B.tile], f = bosOfs(B.tile), kk = Math.min(1, dt * 5); B.ox += (f[0] - B.ox) * kk; B.oz += (f[1] - B.oz) * kk; B.x = tt.x + B.ox; B.z = tt.z + B.oz; B.y = plytY(tt);
    let dk = -g.rotation.y; while(dk > PI) dk -= 2 * PI; while(dk < -PI) dk += 2 * PI; g.rotation.y += dk * Math.min(1, dt * 6); g.rotation.x = tt.rx; g.rotation.z = tt.rz + (tt.st === "shake" && tt.t > 0 ? Math.sin(t * 40) * 0.08 : 0); }
  g.position.set(B.x, B.y, B.z); if(B.mode !== "idle" && laik > B.iki) B.mode = "idle"; bosAnim(t); }
function bosAnim(t){ const o = B.o, R = o.R, Lr = R.arms[0], P = R.arms[1], m = o.m, ex = o.ex, lg = o.lyga, md = B.mode; m.rotation.y = 0;
  if(B.kr || B.atv){ PELE.animate(m, "cheer", t * 2 + 1); return; }
  if(md === "gloat"){ PELE.animate(m, "dance", t, 1); return; }
  if(md === "bal"){ PELE.animate(m, "idle", t); P.sh.rotation.set(-0.15, 0, 2.95 * P.s); P.el.rotation.set(0, 0, 0); Lr.sh.rotation.set(0.25, 0, (0.55 + Math.sin(t * 7) * 0.35) * Lr.s); Lr.el.rotation.set(-0.3, 0, 0);
    R.legs[0].rotation.x = Math.sin(t * 6) * 0.55; R.legs[1].rotation.x = -Math.sin(t * 6) * 0.55; R.head.rotation.x = 0.25; return; }
  PELE.animate(m, B.mv ? "run" : "idle", B.mv ? t * 0.85 : t * 1.2);
  if(B.laiko){ Lr.sh.rotation.set(-0.95, 0, 0.12 * Lr.s); Lr.el.rotation.set(-0.7, 0, 0); }
  if(B.mv) return;
  let px = -0.45, pz = 0.28, pe = -1.25;
  if(lg === 7){ const c = t % 3.2; if(c < 0.7) pe -= Math.abs(Math.sin(c * 9)) * 0.5; }        /* bakst bakst rodykle */
  else if(lg === 8){ pz += Math.sin(t * 1.6) * 0.14; }
  else if(lg === 9){ pe = -0.55; px = -0.8; if((t % 4.5) < 1.4) R.head.rotation.x = 0.3; }        /* žvilgsnis į laikrodį */
  else if(ex.kr){ ex.kr.rotation.y = t * 1.6; }
  if(laik < B.kalb){ px += Math.sin(t * 7) * 0.3; R.head.rotation.x = Math.sin(t * 13) * 0.08; R.head.rotation.z = Math.sin(t * 5) * 0.07; }
  P.sh.rotation.set(px, 0, pz * P.s); P.el.rotation.set(pe, 0, 0);
  if(md === "juok"){ R.torso.rotation.x = -0.24 + Math.sin(t * 26) * 0.07; R.head.rotation.x = -0.38; R.hips.position.y = R.hy + Math.abs(Math.sin(t * 18)) * 0.035; P.sh.rotation.set(-0.6, 0, 0.5 * P.s); P.el.rotation.set(-1.6, 0, 0); }
  else if(md === "sok"){ m.rotation.y = Math.sin(t * 38) * 0.07; R.torso.rotation.x = -0.12; R.head.rotation.x = -0.32; P.sh.rotation.set(-0.3, 0, 2.35 * P.s); P.el.rotation.set(-0.2, 0, 0); if(!B.laiko){ Lr.sh.rotation.set(-0.3, 0, 2.35 * Lr.s); Lr.el.rotation.set(-0.2, 0, 0); } }
  if(ex.sv) ex.sv.rotation.set(-(P.sh.rotation.x + P.el.rotation.x), 0, Math.sin(t * 2.6) * 0.45);
  if(ex.kut) ex.kut.rotation.z = Math.sin(t * 2.3) * 0.25;
  if(ex.ap){ ex.ap.rotation.x = 0.28 + Math.sin(t * 2.1) * 0.06; } }
/* skydai: atsiradimas, siūbavimas, dužimas */
function skZingsnis(dt, t){ if(!B.vis || !SK.g.visible || !B.o) return; SK.kel = (SK.kel || 0) + ((B.mode === "gloat" ? 1.1 : 0) - (SK.kel || 0)) * Math.min(1, dt * 3); SK.g.position.set(B.x, B.y + B.o.h + 0.95 + SK.kel, B.z); SK.g.quaternion.copy(kam.quaternion);
  let n = 0; for(const s of SK.s) if(s.st === "ok" || s.st === "in") n++; let j = 0;
  SK.s.forEach((s, i) => { if(s.st === "slep" || s.st === "gone") return; s.t += dt; const lik = s.st === "ok" || s.st === "in", jj = lik ? j++ : 0;
    /* likę skydai persirikiuoja į centrą virš boso */
    if(lik){ const tx = (jj - (n - 1) / 2) * 1.08, ty = n === 3 ? (jj === 1 ? 0.32 : 0) : n === 2 ? 0.12 : 0.3; s.bx = s.bx == null ? tx : s.bx + (tx - s.bx) * Math.min(1, dt * 4); s.by = s.by == null ? ty : s.by + (ty - s.by) * Math.min(1, dt * 4); }
    const g = s.g, bx = s.bx == null ? (i - 1) * 1.08 : s.bx, by = (s.by == null ? 0 : s.by) + Math.sin(t * 2.1 + i * 1.7) * 0.07;
    if(s.st === "in"){ const k = Math.min(1, s.t / 0.45); g.scale.setScalar(Math.max(0.01, sm(k) * (1 + Math.sin(k * PI) * 0.35))); g.position.set(bx, by + (1 - k) * 0.9, 0); g.rotation.y = (1 - k) * 4; if(k >= 1) s.st = "ok"; }
    else if(s.st === "ok"){ g.scale.setScalar(1); g.position.set(bx, by, 0); g.rotation.y = Math.sin(t * 1.4 + i) * 0.3; }
    else { const tt = s.t; g.position.set(bx + (tt < 0.32 ? Math.sin(tt * 90) * 0.06 : 0), by, 0); g.rotation.y = 0; s.z.material.opacity = Math.min(1, tt / 0.22);
      if(tt > 0.32){ const u = tt - 0.32; if(!s.sk){ s.sk = true; g.getWorldPosition(v1); puf(v1.x, v1.y - 0.3, v1.z, 8, 1.3, 3.2, AR[S.arena].mc); konfeti(v1.x, v1.y, v1.z, 22); MK.sfx.whoosh(); MK.sfx.coins(); }
        s.L.position.set(-u * 1.8, -u * u * 7 + u * 1.5, 0); s.R.position.set(u * 1.8, -u * u * 7 + u * 1.5, 0); s.L.rotation.z = u * 3.6; s.R.rotation.z = -u * 3.6; s.z.material.opacity = Math.max(0, 1 - u * 5);
        const q = Math.max(0.01, 1 - Math.max(0, u - 0.45) * 2); s.L.scale.setScalar(q); s.R.scale.setScalar(q); if(u > 1.0){ s.st = "gone"; g.visible = false; } } } }); }
function skLuztaGarsas(){ MK.sfx.dig(); MK.sfx.beep(true); }
/* taurė: boso rankoje → skrenda pas mokinį → virš jo galvos; pralaimėjus – bosas ją iškelia */
function taureRodyk(){ if(TR.g) sc.remove(TR.g); TR.g = taure(S.arena); TR.lyga = S.arena; sc.add(TR.g); TR.st = "rankoje"; TR.g.visible = false; }
function trZingsnis(dt, t){ if(!TR.g || !TR.st) return; const g = TR.g, z = zaid();
  if(TR.st === "rankoje"){ if(!B.vis || !B.laiko){ g.visible = false; return; } g.visible = true; B.o.R.arms[0].hand.getWorldPosition(v1); g.position.set(v1.x, v1.y - 0.1, v1.z + 0.12); g.rotation.set(0, Math.sin(t * 0.8) * 0.4, 0); g.scale.setScalar(TR.s0); }
  else if(TR.st === "kelia"){ g.visible = B.vis; g.position.set(B.x, B.y + B.o.h + 0.25 + Math.abs(Math.sin(t * 4)) * 0.28, B.z); g.rotation.set(0, g.rotation.y + dt * 2.5, 0); g.scale.setScalar(0.8); }
  else if(TR.st === "skrenda"){ TR.t += dt; const k = Math.min(1, TR.t / 1.05), e = sm(k), tx = z.x, ty = z.y + MS * 1.2 + 1.45, tz = z.z; g.visible = true;
    g.position.set(lerp(TR.fx, tx, e), lerp(TR.fy, ty, e) + Math.sin(PI * k) * 2.6, lerp(TR.fz, tz, e)); g.rotation.set(0, g.rotation.y + dt * 9, 0); g.scale.setScalar(lerp(TR.s0, 1.15, e));
    if(k >= 1){ TR.st = "virs"; konfeti(tx, ty + 0.4, tz, 40); MK.sfx.coins(); } }
  else if(TR.st === "virs"){ g.visible = true; g.position.set(z.x, z.y + MS * 1.2 + 1.45 + Math.sin(t * 3) * 0.08, z.z); g.rotation.set(0, g.rotation.y + dt * 1.6, 0); g.scale.setScalar(1.15); } }
function balZingsnis(dt, t){ if(!BAL.st || !B.o) return; const g = BAL.g; B.o.R.arms[1].hand.getWorldPosition(v1);
  if(BAL.st === "leidziasi"){ BAL.t += dt; const k = Math.min(1, BAL.t / 0.9); g.visible = true; g.position.set(v1.x, v1.y + (1 - sm(k)) * 10, v1.z); g.rotation.z = Math.sin(t * 2) * 0.08; if(k >= 1) BAL.st = "laiko"; }
  else { g.position.set(v1.x, v1.y, v1.z); g.rotation.z = Math.sin(t * 2.2) * 0.1; if(!B.vis){ g.visible = false; BAL.st = ""; } } }
/* čempiono šventė: keturios taurės sukasi aplink, karūna nusileidžia ant galvos */
function cemZingsnis(dt, t){ if(!CT.on) return; CT.t += dt; const z = zaid();
  CT.a.forEach((g, i) => { const a = CT.t * 1.0 + i * PI / 2, k = Math.min(1, CT.t / 0.7); g.position.set(z.x + Math.cos(a) * 2.5, z.y + 1.3 + Math.sin(CT.t * 2.2 + i) * 0.25, z.z + Math.sin(a) * 1.8); g.rotation.y += dt * 2; g.scale.setScalar(Math.max(0.01, 0.95 * sm(k))); });
  if(CT.kar && !CT.karOk){ CT.karT += dt; const k = Math.min(1, CT.karT / 1.2), hy = z.y + 0.925 * MS; CT.kar.position.set(z.x, lerp(hy + 7, hy, sm(k)), z.z); CT.kar.rotation.y += dt * 5 * (1 - k * 0.8);
    if(k >= 1){ CT.karOk = true; sc.remove(CT.kar); CT.kar = null; zaidejoKepure("cempiono"); puf(z.x, z.y + 2.4, z.z, 10, 1.4, 2.6, "#ffe27a"); konfeti(z.x, z.y + 3, z.z, 50); [0, 1, 2].forEach(i => setTimeout(() => MK.sfx.star(i), i * 140)); } } }
function zaidejoKepure(kep){ const p = pel[0], n = peliukas(VARZ[0], kep); sc.remove(p.w); sc.add(n.w); p.w = n.w; p.m = n.m; p.sr = n.sr; n.w.position.set(p.x, p.y, p.z); }
/* kalbos burbulas – toje pačioje vietoje kaip užduoties kortelė, todėl niekada neuždengia plytelių */
let bbRod = false, bbIki = 0, bbX0 = 0, bbW = 300, bbTx = -1;
function sako(tx, sek){ const b = bosT(); $("bbP").src = portretas(S.arena); $("bbV").textContent = b.vardas; $("bbT").textContent = "„" + tx + "“"; $("uk").classList.add("sl"); const e = $("bb"); e.classList.remove("sl");
  const r = e.getBoundingClientRect(); bbX0 = r.left; bbW = r.width; bbTx = -1; bbRod = true; bbIki = laik + (sek || 2.6); B.kalb = laik + Math.min(2.2, 0.6 + tx.length * 0.03); }
function tyli(){ bbRod = false; bbIki = 0; $("bb").classList.add("sl"); }
function juokas(){ [9, 7, 5, 8, 6, 4].forEach((n, i) => setTimeout(() => MK.sfx.hop(n, true), i * 105)); }
function bugnai(sek){ const n = Math.round(sek / 0.075); for(let i = 0; i < n; i++) setTimeout(() => { if(S.st !== "meniu") MK.sfx.dig(); }, i * 75); }
const SKYD_SVG = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M2.5 2.5h19v9.5c0 7-4.6 11.2-9.5 13.8C7.1 23.2 2.5 19 2.5 12z" fill="currentColor" stroke="#1b2b4b" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 3v22" stroke="rgba(255,255,255,.6)" stroke-width="2"/></svg>';
function hudBos(){ const b = bosT(); $("zm").className = "zm bos"; $("zm").innerHTML = `<img src="${portretas(S.arena)}" alt=""><b>${esc(b.vardas)}</b><div class="sk" role="img" aria-label="${esc(fmt(L.bosoSkydai, { n: S.sk }))}">${[0, 1, 2].map(i => `<em class="${i < S.sk ? "" : "x"}">${SKYD_SVG}</em>`).join("")}</div>`; }
function laisva(bos){ const z = zaid(); for(const i of [6, 9, 8, 4, 3, 5, 7, 1, 11, 0, 2, 10, 12]){ const t = pl[i]; if(t.akt === false || (t.st !== "ok" && t.st !== "rise")) continue; if(bos ? (z.w.visible && !z.kr && z.tile === i) : (B.vis && !B.kr && B.tile === i)) continue; return i; } return VID; }
function artimiausia(nuo, akt, ne){ const a = pl[nuo]; let ger = akt[0], gd = 1e9; akt.forEach(i => { if(i === ne) return; const t = pl[i], d = Math.hypot(t.x - a.x, t.z - a.z); if(d < gd){ gd = d; ger = i; } }); return ger; }
const arCempionas = best => { best = best || MK.best(GAME); return ARENOS.every(a => (best[a] || 0) >= 1); };
const zvaigzdes = () => !S.laimejo ? 0 : S.kl === 0 ? 3 : S.kl === 1 ? 2 : 1;
function isejimas(p, n){ const t = pl[p.tile]; if(t && p.slot >= 0) t.occ[p.slot] = null; const d = Math.hypot(p.x, p.z) || 1; p.lv = { t: -n * 0.13, fx: p.x, fy: p.y, fz: p.z, tx: p.x + p.x / d * 9, tz: p.z + p.z / d * 5 - 3, puf: 0 }; p.mode = "cheer"; p.mv = null; }
function finaloValymas(){ seka([]); VEL.length = 0; tyli(); S.faze = "reg"; S.tmT = 0; S.tm = 0; sviesos(0, 0); FIT = null; FITH = 4.6; $("zaid").classList.remove("fin"); $("zm").className = "zm"; $("uk").classList.remove("fin"); $("lk").classList.remove("fin"); $("cmp").hidden = true;
  B.vis = false; B.mv = B.kr = B.atv = B.kyla = null; B.dingo = false; B.spr = []; if(B.o){ B.o.g.visible = false; B.o.g.rotation.set(0, 0, 0); if(B.o.g.parent === sc) sc.remove(B.o.g); }
  SK.g.visible = false; TR.st = ""; if(TR.g) TR.g.visible = false; BAL.st = ""; BAL.g.visible = false; CT.on = false; CT.a.forEach(g => sc.remove(g)); CT.a = []; if(CT.kar){ sc.remove(CT.kar); CT.kar = null; } K.krat = 0; }

/* ---------- raundo eiga ---------- */
function pradek(arena, tr){
  MK.unlock(); const C = store(); finaloValymas(); S.arena = arena; S.tr = tr || RA.sudaryti(arena, NR, C.seen); S.fin = RA.finalas(arena, 5, C.seen, Math.random, S.tr); S.fin0 = 99; S.sk = 3; S.laimejo = false; S.naujasCemp = false;
  S.k = 0; S.gyv = 3; S.tsk = 0; S.geri = 0; S.kl = 0; S.ser = 0; S.pauze = false; S.pask = false; S.demo = false;
  const zd = $("zaid"); zd.hidden = false; zd.style.background = AR[arena].sky; zd.style.setProperty("--tams", AR[arena].tams); zd.style.setProperty("--mc", AR[arena].mc); $("rez").hidden = true; $("isd").hidden = true; document.body.style.overflow = "hidden"; rodKlav = !mob && innerWidth > 700;
  spalvos(arena); kurkPeliukus(C.kep); pl.forEach(t => { t.occ.fill(null); t.st = "gone"; t.g.visible = false; t.y = -12; t.txt = ""; t.akt = true; t.trup = false; });
  const lais = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].sort(() => rnd() - 0.5); pel.forEach((p, i) => statyk(p, i ? lais[i - 1] : VID));
  hudZm(); hudGy(); $("uk").classList.add("sl"); $("lk").classList.remove("r"); pat("", "sl"); dydis(true); naujas(true);
  if(!ciklas){ ciklas = true; pask = performance.now(); requestAnimationFrame(kadras); }
}
function naujas(pirmas){
  const r = S.tr[S.k], C = store(), fin = S.faze === "fin", akt = fin && r.akt ? r.akt : null; C.seen[r.key] = (C.seen[r.key] || 0) + 1; MK.set(GAME, C);
  S.st = "intro"; S.t = 0; S.rez = null; S.sel = -1; S.pasirinko = false; S.laikas = pirmas ? 2.3 : 1.7; S.T = AR[S.arena].laikas - (fin ? 2 : 0) + (r.ilgas ? 3 : 0); S.liko = S.T; S.paskSek = 9; S.kortT = pirmas ? 0.5 : 0.25; S.kortR = false;
  pl.forEach((t, i) => { t.akt = !akt || akt.indexOf(i) >= 0; t.zied.visible = false;
    if(!t.akt){ t.txt = ""; t.ok = false; t.why = ""; return; }   /* finale nubyrėjusios plytelės nebegrįžta */
    t.txt = r.tiles[i].t; t.ok = r.tiles[i].ok; t.why = r.tiles[i].why; t.plys.visible = false; t.pilk = 0; t.bus = 0;
    if(t.st === "gone" || t.st === "fall" || t.st === "shake"){ t.st = "rise"; t.t = 0; t.del = (pirmas ? 0.05 : 0.03) * ((i * 5) % 13); t.y = -11; t.vy = 0; t.rx = t.rz = 0; t.g.rotation.set(0, 0, 0); t.g.visible = false; uzrasas(t, 0); t.uzrK = 1; }
    else { t.uzrK = 0; t.del = 0.02 * ((i * 5) % 13); } });
  const z = zaid(); if(!z.w.visible || z.kr){ statyk(z, fin ? laisva(false) : VID, 0); z.bub = 0.001; z.mode = "idle"; }
  $("uk").classList.add("sl"); $("uk").classList.toggle("fin", fin); $("lk").classList.remove("r", "g"); $("lk").classList.toggle("fin", fin); $("lkI").style.transform = "scaleX(1)";
  if(fin){ FIT = akt; if(B.vis && (B.kr || B.dingo)) bosAtvyksta(laisva(true), true);
    if(S.k > S.fin0 && rnd() < 0.7){ S.kortT += 1.5; S.laikas += 1.5; sako(imkA(bosT().erz), 1.6); bosMode("kalb", 1.6); } else tyli();
    dydis(); }
  if(pirmas){ setTimeout(() => { if(S.st === "intro") stampas(T.pasiruosk, true); }, 300); pat(rodKlav ? T.patarimasK : T.patarimas, "sv", 5200); }
}
function planuok(){ /* varžovų sprendimai šiam raundui */
  const A = AR[S.arena], ger = pl.filter(t => t.ok), blog = pl.filter(t => !t.ok);
  pel.forEach(p => { p.spr = []; if(!p.i || !p.gyvas) return; const teis = rnd() < A.p, is = teis ? ger : blog;
    let ger2 = null, gv = -1; is.forEach(t => { const d = Math.hypot(t.x - p.x, t.z - p.z), v = rnd() * 1.4 + 1 / (1 + d * 0.25) - t.occ.filter(x => x != null).length * 0.25; if(v > gv){ gv = v; ger2 = t; } });
    const kada = S.T * (0.22 + rnd() * 0.55); if(rnd() < 0.3) p.spr.push({ t: S.T * (0.08 + rnd() * 0.14), j: Math.floor(rnd() * 13) }); p.spr.push({ t: kada, j: ger2.i });
    if(rnd() < 0.1) p.spr.push({ t: S.T * 0.86, j: -1 }); });
}
function rinkis(j){ if(S.st !== "play" || S.pauze || j < 0) return; const tt = pl[j]; if(tt.st !== "ok" && tt.st !== "rise") return; const z = zaid(); S.sel = j; if(z.tile === j && !z.mv) { suplak(tt, 0.6, 0, 0); return; } MK.sfx.tap(); S.pasirinko = true; eik(z, j); }
function laikasBaigesi(){ S.st = "laikas"; S.t = 0; stampas(T.laikas); MK.sfx.beep(true); $("lk").classList.remove("r"); S.sel = -1; }
function atskleisk(){
  S.st = "krit"; S.t = 0; const z = zaid(), zt = pl[z.tile], fin = S.faze === "fin"; S.rez = zt.ok;
  pl.forEach(t => { if(t.akt === false || (t.st !== "ok" && t.st !== "rise")) return; if(t.ok){ t.zied.visible = true; uzrasas(t, 1); t.vy += 2.2; } else { t.st = "shake"; t.t = -rnd() * 0.25; t.plys.visible = true; t.suk = [(rnd() - 0.5) * 2.4, (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 2.4]; uzrasas(t, 2); } });
  pel.forEach(p => { if(p.gyvas && !p.kr && pl[p.tile].ok) p.mode = "cheer"; });
  if(S.rez){ S.geri++; S.ser++; const tsk = (fin ? 150 : 100) + Math.min(5, S.ser - 1) * 10; S.tsk += tsk; MK.sfx.good(); konfeti(z.x, z.y + 2.2, z.z, 34);
    pat(`<b>✓ ${esc(T.teisingai[Math.floor(rnd() * T.teisingai.length)])}</b> <i>+${tsk}</i>${S.ser > 2 ? " · " + S.ser + " " + T.serija : ""}<small>${esc(zt.why)}</small>`, "", 3400); }
  else { S.kl++; S.ser = 0; S.gyv--; setTimeout(() => MK.sfx.bad(), 650); pat("", "sl"); }
  if(fin){ const b = bosT();
    if(S.rez){ S.sk--; skLuzta(S.sk); skLuztaGarsas(); bosMode("sok", 1.8); veliau(0.3, () => { sako(S.sk ? imkA(b.teis) : b.nugal[0], 2.4); hudBos(); }); }
    else { bosMode("juok", 2); juokas(); veliau(0.25, () => sako(imkA(b.klaid), 2.2)); }
    if(B.vis && !B.kr && !pl[B.tile].ok) veliau(1.2, () => sako(b.slyd[0], 1.8)); }
  setTimeout(() => MK.sfx.whoosh(), 600); hudGy();
}
function poKritimo(){
  pel.forEach(p => { if(p.i && p.gyvas && !pl[p.tile].ok) p.gyvas = false; }); hudZm();
  if(S.rez){ if(S.faze === "fin" && S.sk <= 0) return nugaletas(); toliau(); return; }
  S.st = "paaisk"; tyli(); const r = S.tr[S.k], zt = pl[zaid().tile], teis = [], m = {}; (r.akt ? r.akt.map(i => r.tiles[i]) : r.tiles).forEach(x => { if(x.ok && !m[x.t]){ m[x.t] = 1; teis.push(x); } });
  $("rzT").textContent = T.nukrito; $("rzG").innerHTML = sirdys(); $("rzS1").textContent = T.stovejai; $("rzB1").innerHTML = suPar(zt.txt, zt.why);
  $("rzS2").textContent = teis.length > 1 ? T.teisingos : T.teisinga; const vien = r.vienas || teis.every(x => x.why === teis[0].why);
  $("rzB2").innerHTML = vien && !r.vienas ? `<p><b>${teis.map(x => esc(x.t)).join(", ")}</b></p>` : teis.slice(0, 6).map(x => `<p>${suPar(x.t, x.why)}</p>`).join("");
  const tais = r.pilnas ? r.pilnas : r.pa, rodyk = r.pilnas || !teis.some(x => x.why === r.pa); $("rzE3").hidden = !rodyk; $("rzS3").textContent = r.pilnas ? T.sakinys : T.taisykle; $("rzB3").innerHTML = r.pilnas ? `<b>${esc(tais)}</b>` : esc(tais);
  $("rzB").textContent = T.toliau; $("rez").hidden = false; setTimeout(() => $("rzB").focus({ preventScroll: true }), 50);
}
function suPar(tx, why){ const i = why.indexOf(tx); return i >= 0 && i <= 12 ? esc(why.slice(0, i)) + "<b>" + esc(tx) + "</b>" + esc(why.slice(i + tx.length)) : "<b>" + esc(tx) + "</b> – " + esc(why); }
function toliau(){
  $("rez").hidden = true; const gyvi = pel.filter(p => p.i && p.gyvas).length;
  if(S.gyv <= 0) return S.faze === "fin" ? gloat() : pabaiga(false);
  if(S.faze === "fin"){ S.k++; if(S.k >= S.tr.length) S.tr = S.tr.concat(RA.finalas(S.arena, 2, store().seen, Math.random, S.tr, S.k - S.fin0)); return trauk(); }
  if(gyvi <= 1 || S.k + 1 >= NR) return finalPradzia();
  S.k++; naujas(false);
}
/* ---------- FINALAS ---------- */
function finalPradzia(){
  S.st = "finIntro"; S.t = 0; S.faze = "fin"; S.fin0 = S.k + 1; S.tr = S.tr.slice(0, S.k + 1).concat(S.fin); S.sk = 3; S.sel = -1;
  $("uk").classList.add("sl"); $("lk").classList.remove("r", "g"); pat("", "sl"); tyli(); bosRodyk(); taureRodyk(); FITH = B.o.h + 1.8;   /* kamera palieka vietos boso galvai ir skydams */
  BAL.b.material.color.set(AR[S.arena].bal[0]); BAL.j.forEach(j => j.material.color.set(AR[S.arena].bal[1]));
  /* boso, skydų ir taurės medžiagos sukompiliuojamos iš anksto – kad nusileidimas netrūkčiotų */
  try { const g = B.o.g; g.visible = true; g.position.set(0, -60, 0); SK.g.visible = true; SK.s.forEach(s => { s.g.visible = true; }); TR.g.visible = true; R3.compile(sc, kam); g.visible = false; SK.s.forEach(s => { s.g.visible = false; }); TR.g.visible = false; } catch(e){ console.warn(e); }
  seka([
    [0, () => { let n = 0; pel.forEach(p => { if(p.i && p.gyvas && p.w.visible && !p.kr) isejimas(p, n++); }); MK.sfx.whoosh(); }],
    [0.35, () => { pl.forEach((t, i) => { t.txt = ""; t.ok = false; t.akt = true; t.zied.visible = false; t.plys.visible = false; t.pilk = 0; uzrasas(t, 0); t.uzrK = 1;
      if(t.st === "gone" || t.st === "fall"){ t.st = "rise"; t.t = 0; t.del = 0.03 * ((i * 5) % 13); t.y = -11; t.vy = 0; t.rx = t.rz = 0; t.g.rotation.set(0, 0, 0); t.g.visible = false; } }); }],
    [0.6, () => { S.tmT = 1; $("zaid").classList.add("fin"); bugnai(1.7); hudBos(); FIT = RA.AKT[0]; dydis(); }],
    [1.25, () => { const z = zaid(); if(!z.w.visible || z.kr){ statyk(z, 9, 0); z.bub = 0.001; z.mode = "idle"; } else if(z.tile === VID) eik(z, 9); }],
    [1.6, () => stampas(L.finalasStamp, "f")],
    [2.3, () => bosAtvyksta(VID)],
    [3.15, () => { sako(imkA(bosT().atv), 3.2); bosMode("kalb", 2.4); SK.g.visible = true; }],
    [3.5, () => skRodyk(0)], [3.75, () => skRodyk(1)], [4.0, () => skRodyk(2)],
    [6.3, () => { tyli(); S.k++; naujas(false); }]
  ]);
}
/* arena mažėja: išorinės plytelės sutrūkinėja ir nukrenta, veikėjai nuo jų pašoka */
function trauk(){ const r = S.tr[S.k], akt = r.akt || RA.AKT[0], salin = pl.filter(t => akt.indexOf(t.i) < 0 && t.akt !== false);
  S.st = "trauk"; S.t = 0; $("uk").classList.add("sl"); $("lk").classList.remove("r", "g"); tyli();
  pl.forEach((t, i) => { t.zied.visible = false; if(akt.indexOf(i) < 0) return; t.txt = ""; uzrasas(t, 0); t.uzrK = 1; t.pilk = 0; t.plys.visible = false;
    if(t.st === "gone" || t.st === "fall"){ t.st = "rise"; t.t = 0; t.del = 0.03 * ((i * 5) % 13); t.y = -11; t.vy = 0; t.rx = t.rz = 0; t.g.rotation.set(0, 0, 0); t.g.visible = false; } });
  if(!salin.length){ seka([[0.5, () => naujas(false)]]); return; }
  /* jau nukritusios išorinės plytelės grįžta suskilusios – kad būtų matyti, kaip arena byra */
  salin.forEach((t, i) => { t.txt = ""; uzrasas(t, 0); t.akt = false; if(t.st === "gone" || t.st === "fall"){ t.st = "rise"; t.t = 0; t.del = 0.05 * i; t.y = -11; t.vy = 0; t.rx = t.rz = 0; t.g.rotation.set(0, 0, 0); t.g.visible = false; t.pilk = 0.55; t.plys.visible = true; t.plys.material.opacity = 0.7; } });
  seka([
    [0.35, () => { const z = zaid(); if(z.w.visible && !z.kr && akt.indexOf(z.tile) < 0) eik(z, artimiausia(z.tile, akt, B.vis ? B.tile : -1)); if(B.vis && !B.kr && !B.atv && akt.indexOf(B.tile) < 0) bosEik(artimiausia(B.tile, akt, z.tile)); }],
    [1.05, () => { salin.forEach(t => { t.st = "shake"; t.t = -rnd() * 0.15; t.plys.visible = true; t.suk = [(rnd() - 0.5) * 2.4, (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 2.4]; }); stampas(L.mazeja, "v"); MK.sfx.dig(); K.krat = 0.22; bosMode("juok", 1.1); }],
    [1.7, () => { salin.forEach(t => nuolauzos(t.x, t.y, t.z, 6)); MK.sfx.whoosh(); FIT = akt; dydis(); }],
    [2.5, () => naujas(false)]
  ]); }
/* pergalė: paskutinis skydas sudužo – bosas išskrenda balionu, taurė skrenda pas mokinį */
function nugaletas(){ S.st = "nugaletas"; S.t = 0; S.laimejo = true; $("uk").classList.add("sl"); $("lk").classList.remove("r", "g"); pat("", "sl"); const b = bosT();
  const buvoC = arCempionas(); MK.best(GAME, S.arena, zvaigzdes()); S.naujasCemp = !buvoC && arCempionas() && !store().cemp;
  if(!B.vis || B.kr || B.dingo) bosAtvyksta(laisva(true), true);
  seka([
    [0, () => bosMode("sok", 1.3)],
    [0.9, () => { BAL.st = "leidziasi"; BAL.t = 0; MK.sfx.whoosh(); }],
    [1.85, () => { B.mode = "bal"; B.iki = 1e9; B.kyla = { t: 0 }; sako(b.nugal[1], 3.6); MK.sfx.hop(0); }],
    [2.45, () => { B.o.R.arms[0].hand.getWorldPosition(v1); B.laiko = false; TR.fx = v1.x; TR.fy = v1.y; TR.fz = v1.z; TR.t = 0; TR.st = "skrenda"; MK.sfx.whoosh(); }],
    [3.55, () => { const z = zaid(); z.mode = "dance"; stampas(L.tavo, "f"); MK.sfx.win(); konfeti(z.x, z.y + 2.5, z.z, 70); S.tmT = 0; $("zaid").classList.remove("fin"); hudGy(); }],
    [4.4, () => { konfeti(0, 3, 0, 60); MK.confetti(); }],
    [6.8, () => S.naujasCemp ? cempionas() : rezultatas()]
  ]); }
/* pralaimėjimas finale: bosas džiūgauja iškėlęs taurę */
function gloat(){ S.st = "gloat"; S.t = 0; S.laimejo = false; $("uk").classList.add("sl"); $("lk").classList.remove("r", "g"); pat("", "sl"); const b = bosT();
  if(!B.vis || B.kr || B.dingo) bosAtvyksta(laisva(true), true);
  seka([
    [0.35, () => { B.mode = "gloat"; B.iki = 1e9; TR.st = "kelia"; sako(b.laim[0], 4); juokas(); }],
    [1.5, () => juokas()],
    [3.4, () => rezultatas()]
  ]); }
function cempionas(){ S.st = "cempionas"; S.t = 0; const C = store(); C.cemp = 1; C.kep = "cempiono"; MK.set(GAME, C); meniu.kep = null; TR.st = ""; if(TR.g) TR.g.visible = false;
  CT.a.forEach(g => sc.remove(g)); CT.a = ARENOS.map(a => { const g = taure(a); g.scale.setScalar(0.01); sc.add(g); return g; }); CT.on = true; CT.t = 0;
  /* kamera prisitraukia prie čempiono: kadre – jo plytelė ir artimiausios vietos aplink */
  const zt = pl[zaid().tile]; FIT = pl.filter(t => Math.hypot(t.x - zt.x, t.z - zt.z) < 2.9).map(t => t.i); FITH = 4.2; dydis();
  seka([
    [0, () => { const z = zaid(); stampas(L.cempStamp, "f"); MK.sfx.win(); konfeti(z.x, 3, z.z, 80); z.mode = "dance"; }],
    [1.0, () => { CT.kar = kepure("cempiono"); CT.kar.scale.setScalar(0.72 * MS); sc.add(CT.kar); CT.karT = 0; CT.karOk = false; MK.sfx.whoosh(); }],
    [2.5, () => { $("cmpT").textContent = L.cempT; $("cmpP").textContent = L.cempP; $("cmpI").innerHTML = ARENOS.map(a => `<img src="${taurePav(a)}" alt="${esc(L.taures[a])}">`).join(""); $("cmpB").textContent = L.toliau; $("cmp").hidden = false; MK.confetti(); MK.sfx.win(); setTimeout(() => $("cmpB").focus({ preventScroll: true }), 60); }],
    [10, () => cempBaik()]
  ]); }
function cempBaik(){ if(S.st !== "cempionas") return; $("cmp").hidden = true; seka([]); rezultatas(); }
function pabaiga(laimejo){
  S.st = "pabaiga"; S.t = 0; S.laimejo = laimejo; $("uk").classList.add("sl"); $("lk").classList.remove("r"); pat("", "sl");
}
function rezultatas(){
  S.st = "rezult"; const zv = zvaigzdes(), C = store(), buvo = C.laim || 0, lyg = S.arena, b = L.bosai[lyg], fin = S.faze === "fin";
  C.laim = buvo + S.geri; const rek = S.tsk > (C.rek[lyg] || 0); if(rek) C.rek[lyg] = S.tsk; MK.set(GAME, C); MK.best(GAME, lyg, zv);
  const naujos = KEP.filter(k => k[0] !== "cempiono" && k[1] > buvo && k[1] <= C.laim).map(k => T.kep[k[0]]), kitaA = lyg < 10 && zv >= 1 ? lyg + 1 : 0, stat = fmt(T.rezT, { g: S.geri, n: S.k + 1, t: S.tsk });
  let title, text;
  if(S.laimejo){ title = S.naujasCemp ? L.cempT : L.nugaletas; text = fmt(L.rezLaim, { b: b.kil, taure: L.taures[lyg] }) + "<br>" + stat + (kitaA ? "<br>" + fmt(L.atrakinta, { l: L.lygos[kitaA] }) : "") + (S.naujasCemp ? "<br>" + L.rezCemp : ""); }
  else if(fin){ title = L.pralFinT; text = fmt(L.rezPralFin, { n: 3 - S.sk }) + "<br>" + stat + "<br>" + T.rezPral; }
  else { title = T.pralaimeta; text = stat + "<br>" + L.rezIkiFin + " " + T.rezPral; }
  text += (rek && S.tsk ? "<br>" + T.rezRek : "") + (naujos.length ? "<br>" + fmt(T.rezNauja, { k: naujos.join(", ") }) : "");
  MK.result({ stars: zv, title, text, next: kitaA ? () => pradek(kitaA) : null, nextLabel: L.kitaLyga, again: () => pradek(lyg), menu: iMeniu, menuLabel: L.visosLygos });
  if(!S.laimejo){ const a = document.querySelector('.mk-ov [data-a="again"]'); if(a) a.textContent = L.bandyti; }
}
function iMeniu(){ S.st = "meniu"; finaloValymas(); $("zaid").hidden = true; document.body.style.overflow = ""; meniu(); }

/* ---------- kadras ---------- */
let ciklas = false, pask = 0, laik = 0;
function kadras(now){
  const dt = Math.min(0.05, (now - pask) / 1000); pask = now; if(S.st === "meniu"){ ciklas = false; return; } requestAnimationFrame(kadras);
  for(let i = 0; i < S.greitis; i++) zingsnis(S.pauze ? 0 : dt);   /* S.greitis > 1 – tik testams (lėtas programinis vaizdavimas) */
  if(bbRod && B.vis && B.o){ const e = ekr(B.x, B.y + B.o.h * 0.9, B.z, VW, VH), tx = Math.round(clamp(e[0] - bbX0, 30, bbW - 30)); if(Math.abs(tx - bbTx) > 1){ bbTx = tx; $("bb").style.setProperty("--tx", tx + "px"); } }
  R3.render(sc, kam);
}
function zingsnis(dt){
  laik += dt; const t = laik;
  /* būsenų laikmatis, finalo įvykių seka ir atidėti įvykiai */
  S.t += dt;
  if(SEQ.i < SEQ.a.length){ SEQ.t += dt; while(SEQ.i < SEQ.a.length && SEQ.a[SEQ.i][0] <= SEQ.t){ const f = SEQ.a[SEQ.i++][1]; f(); } }
  for(let i = VEL.length - 1; i >= 0; i--){ const v = VEL[i]; v.t -= dt; if(v.t <= 0){ VEL.splice(i, 1); v.fn(); } }
  if(bbRod && bbIki && laik > bbIki && S.st !== "intro") tyli();
  if(S.st === "intro" && !S.kortR && S.t >= S.kortT){ S.kortR = true; tyli(); kortele(S.tr[S.k]); $("uk").classList.remove("sl"); dydis(); MK.sfx.whoosh(); }
  if(S.st === "intro" && S.t > S.laikas){ S.st = "play"; S.t = 0; S.liko = S.T; planuok(); if(S.faze === "fin") bosPlanas(); $("lk").classList.add("r"); if(S.k === 0) stampas(T.pirmyn, true); }
  else if(S.st === "play"){ S.liko -= dt; const k = clamp(S.liko / S.T, 0, 1); $("lkI").style.transform = "scaleX(" + k.toFixed(3) + ")"; const sek = Math.ceil(S.liko);
    if(sek <= 3 && sek !== S.paskSek && sek > 0){ S.paskSek = sek; MK.sfx.beep(); $("lk").classList.add("g"); }
    const el = S.T - S.liko; pel.forEach(p => { while(p.spr.length && p.spr[0].t <= el){ const s = p.spr.shift(); if(s.j === -1){ if(S.pasirinko) eik(p, zaid().tile); } else eik(p, s.j); } });
    while(B.spr.length && B.spr[0].t <= el) bosEik(B.spr.shift().j);
    if(S.liko <= 0) laikasBaigesi(); }
  else if(S.st === "laikas" && S.t > 0.7 && !pel.some(p => p.mv) && !B.mv) atskleisk();
  else if(S.st === "krit" && S.t > (S.faze === "fin" ? (S.rez ? 3.1 : 2.6) : (S.rez ? 2.5 : 2.2))) poKritimo();
  else if(S.st === "pabaiga" && S.t > (S.laimejo ? 3.2 : 0.9)) rezultatas();
  /* plytelės */
  for(const p of pl){ const g = p.g;
    if(p.st === "ok"){ const tiks = Math.sin(t * 1.15 + p.ph) * 0.05; p.vy += ((tiks - p.y) * 60 - p.vy * 7) * dt; p.y += p.vy * dt; p.vrx += (-p.rx * 70 - p.vrx * 6) * dt; p.rx += p.vrx * dt; p.vrz += (-p.rz * 70 - p.vrz * 6) * dt; p.rz += p.vrz * dt; g.rotation.set(p.rx, 0, p.rz); }
    else if(p.st === "shake"){ p.t += dt; if(p.t > 0){ p.pilk = Math.min(1, p.pilk + dt * 3.2); const a = Math.min(1, p.t / 0.6) * 0.07; g.rotation.set(Math.sin(t * 61 + p.ph) * a, 0, Math.cos(t * 53 + p.ph) * a); p.plys.material.opacity = Math.min(1, p.t * 2.6); }
      if(p.t > 0.62){ p.st = "fall"; p.vy = 0; pel.forEach(q => { if(q.tile === p.i && !q.kr && !q.lv){ q.kr = { vy: 2.5 + rnd() * 2, rx: (rnd() - 0.5) * 7, rz: (rnd() - 0.5) * 7, del: rnd() * 0.14 }; q.mv = null; q.mode = "cheer"; } });
        if(B.vis && B.tile === p.i && !B.kr && !B.mv && !B.atv && !B.kyla) B.kr = { vy: 2.5 + rnd() * 2, rx: (rnd() - 0.5) * 5, rz: (rnd() - 0.5) * 5, del: rnd() * 0.12 }; } }
    else if(p.st === "fall"){ p.vy -= 24 * dt; p.y += p.vy * dt; g.rotation.x += p.suk[0] * dt; g.rotation.y += p.suk[1] * dt; g.rotation.z += p.suk[2] * dt; if(p.y < -24){ p.st = "gone"; g.visible = false; p.occ.fill(null); } }
    else if(p.st === "rise"){ p.t += dt; if(p.t > p.del){ g.visible = true; p.vy += ((0 - p.y) * 46 - p.vy * 9) * dt; p.y += p.vy * dt; if(Math.abs(p.y) < 0.02 && Math.abs(p.vy) < 0.3) p.st = "ok"; } }
    g.position.y = p.y; p.kun.material.color.copy(p.c1).lerp(PILKA, p.pilk); p.virs.material.color.copy(p.c2).lerp(PILKA2, p.pilk); p.apac.material.color.copy(p.c1).multiplyScalar(0.72).lerp(PILKA, p.pilk * 0.8);
    if(p.zied.visible){ p.zied.material.opacity = 0.88 + Math.sin(t * 8) * 0.12; }
    if(p.uzrK < 1){ if(S.t > p.del + 0.15){ if(p.uzrK === 0){ uzrasas(p, 0); } p.uzrK = Math.min(1, p.uzrK + dt * 5); } p.uzr.scale.set(sm(p.uzrK), 1, 0.3 + 0.7 * sm(p.uzrK)); } else p.uzr.scale.set(1, 1, 1);
    p.uzr.material.opacity = p.txt ? 1 : 0; p.uzr.material.depthTest = p.st === "fall";
  }
  /* peliukai */
  for(const p of pel){ if(!p.w.visible) continue; const w = p.w;
    if(p.lv){ const v = p.lv; v.t += dt; if(v.t >= 0){ if(!v.puf){ v.puf = 1; puf(v.fx, v.fy + 0.4, v.fz, 5, 1.1, 2); MK.sfx.hop(p.i + 5); } const k = Math.min(1, v.t / 1.1);
        p.x = lerp(v.fx, v.tx, k); p.z = lerp(v.fz, v.tz, k); p.y = v.fy + Math.sin(PI * k * 0.7) * 3.2 - k * k * 3; w.rotation.y += dt * 6; w.scale.setScalar(1 - k * 0.6); if(k >= 1){ w.visible = false; p.lv = null; p.gyvas = false; } }
      PELE.animate(p.m, "cheer", t * 1.8 + p.ph); w.position.set(p.x, p.y, p.z); continue; }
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
  /* finalas: bosas, skydai, taurė, balionas, dūmai, nuolaužos, tamsesnė šviesa ir prožektoriai */
  bosZingsnis(dt, t); skZingsnis(dt, t); trZingsnis(dt, t); balZingsnis(dt, t); cemZingsnis(dt, t);
  for(const p of PUF){ if(!p.m.visible) continue; p.t += dt; const k = p.t / p.d; if(k >= 1){ p.m.visible = false; continue; } p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; const dm = 1 - Math.min(1, dt * 2.6); p.vx *= dm; p.vz *= dm; p.m.scale.setScalar(lerp(p.s0, p.s1, 1 - (1 - k) * (1 - k))); p.m.material.opacity = 0.9 * (1 - k * k); }
  for(const d of DEB){ if(d.t <= 0) continue; d.t -= dt; d.v.y -= 18 * dt; d.m.position.addScaledVector(d.v, dt); d.m.rotation.x += d.r.x * dt; d.m.rotation.y += d.r.y * dt; if(d.t <= 0) d.m.visible = false; }
  if(Math.abs(S.tmT - S.tm) > 0.001 || S.tm > 0.001){ S.tm += (S.tmT - S.tm) * Math.min(1, dt * 1.3); sviesos(S.tm, t); }
  const kk = Math.min(1, dt * 4); K.d = lerp(K.d, K.td, kk); K.tz = lerp(K.tz, K.ttz, kk); kamStatyk(K.d, K.tz);
  if(K.krat > 0.003){ kam.position.x += (rnd() - 0.5) * K.krat; kam.position.y += (rnd() - 0.5) * K.krat; kam.updateMatrixWorld(); K.krat *= Math.max(0, 1 - dt * 5); }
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
  if(S.st === "cempionas" && !$("cmp").hidden && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); $("cmpB").click(); return; }
  if(e.key === "Escape"){ $("bIs").click(); return; }
  if(S.st !== "play") return;
  const ki = KLAV.indexOf(e.key.toUpperCase()); if(ki >= 0 && !e.ctrlKey && !e.metaKey){ rinkis(ki); return; }
  if(KAIM[e.key]){ e.preventDefault(); const d = KAIM[e.key], c = pl[S.sel >= 0 ? S.sel : zaid().tile]; let ger = -1, gv = 1e9; for(const t of pl){ if(t === c || t.akt === false || (t.st !== "ok" && t.st !== "rise")) continue; const dx = t.x - c.x, dz = t.z - c.z, pro = dx * d[0] + dz * d[1]; if(pro < 0.5) continue; const sk = Math.abs(dx * d[1] - dz * d[0]), v = pro + sk * 1.6; if(v < gv){ gv = v; ger = t.i; } } if(ger >= 0) S.sel = ger; }
  else if(e.key === "Enter" || e.key === " "){ e.preventDefault(); if(S.sel >= 0) rinkis(S.sel); }
});
$("rzB").addEventListener("click", () => { if(S.st !== "paaisk") return; MK.sfx.tap(); toliau(); });
$("bIs").addEventListener("click", () => { if(S.st === "meniu" || S.st === "rezult") return; MK.sfx.tap(); S.pauze = true; $("isT").textContent = T.iseitiKl; $("isN").textContent = T.ne; $("isY").textContent = T.taip; $("isd").hidden = false; });
$("isN").addEventListener("click", () => { MK.sfx.tap(); S.pauze = false; $("isd").hidden = true; });
$("isY").addEventListener("click", () => { MK.sfx.tap(); S.pauze = false; $("isd").hidden = true; $("rez").hidden = true; iMeniu(); });
document.addEventListener("visibilitychange", () => { pask = performance.now(); });

/* ---------- paveikslėliai: meniu herojus ir kepurių miniatiūros ---------- */
function herojus(){ /* arenos kadras meniu viršuje */
  const W = 760, H = 400, C = store(), r = RA.vienasRaundas("pp", "", 8) || RA.vienasRaundas("kl-n", "", 7); if(!r) return ""; FIT = null;
  const buvo = !$("zaid").hidden; rodKlav = false; spalvos(7); kurkPeliukus(C.kep); pl.forEach((t, i) => { t.occ.fill(null); t.st = "ok"; t.g.visible = true; t.y = 0; t.rx = t.rz = 0; t.g.position.y = 0; t.g.rotation.set(0, 0, 0); t.txt = r.tiles[i].t; t.ok = r.tiles[i].ok; t.pilk = 0; t.zied.visible = t.ok; t.zied.material.opacity = 0.95; t.plys.visible = false; uzrasas(t, t.ok ? 1 : 0); t.uzr.scale.set(1, 1, 1); t.uzr.material.opacity = 1; t.kun.material.color.copy(t.c1); t.virs.material.color.copy(t.c2); t.apac.material.color.copy(t.c1).multiplyScalar(0.72); });
  const ger = pl.filter(t => t.ok).map(t => t.i), blog = pl.filter(t => !t.ok).map(t => t.i); const zt = ger.indexOf(VID) >= 0 ? VID : ger[Math.floor(ger.length / 2)];
  pel.forEach((p, i) => { statyk(p, i === 0 ? zt : i < 6 ? ger[i % ger.length] : blog[(i * 3) % blog.length]); PELE.animate(p.m, i === 0 ? "dance" : i < 6 ? "cheer" : "idle", 0.35 + i * 0.47, 1); });
  [blog[1], blog[4]].forEach((j, n) => { if(j == null) return; const t = pl[j]; t.pilk = 1; t.kun.material.color.copy(PILKA); t.virs.material.color.copy(PILKA2); t.apac.material.color.copy(PILKA); t.plys.visible = true; t.plys.material.opacity = 1; uzrasas(t, 2); t.g.position.y = -1.6 - n * 2.2; t.g.rotation.set(0.35 - n * 0.5, 0.2, n ? -0.4 : 0.3); t.zied.visible = false;
    pel.forEach(p => { if(p.tile === j){ p.w.position.y = t.g.position.y + 0.9; p.w.rotation.set(0.5, 0, n ? 0.8 : -0.7); PELE.animate(p.m, "cheer", 1.3); } }); });
  const z = zaid(); zZied.visible = tuS.visible = true; zZied.position.set(z.x, 0.1, z.z); zZied.scale.setScalar(1); tuS.position.set(z.x, MS * 1.2 + 0.62, z.z); zymeklis.visible = false; burb.visible = false;
  /* anonsas: kitos lygos bosas su skydais ir taure stovi galinėje eilėje */
  const best = MK.best(GAME), lyga = ARENOS.find(a => !((best[a] || 0) >= 1)) || 10, o = bosoModelis(lyga), bj = [1, 0, 2].find(j => j !== blog[1] && j !== blog[4] && j !== zt), bt = pl[bj == null ? 1 : bj], tg = taure(lyga), R = o.R;
  pel.forEach(p => { if(p.i && p.tile === bt.i) p.w.visible = false; });
  if(o.g.parent) o.g.parent.remove(o.g); sc.add(o.g); o.g.visible = true; o.g.position.set(bt.x, 0.07, bt.z - 0.32); o.g.rotation.set(0, 0, 0); o.m.rotation.set(0, 0, 0); PELE.animate(o.m, "idle", 0.8);
  R.arms[0].sh.rotation.set(-0.95, 0, 0.12 * R.arms[0].s); R.arms[0].el.rotation.set(-0.7, 0, 0); R.arms[1].sh.rotation.set(-0.45, 0, 0.28 * R.arms[1].s); R.arms[1].el.rotation.set(lyga === 9 ? -0.55 : -1.25, 0, 0); if(o.ex.sv) o.ex.sv.rotation.set(1.35, 0, 0);
  skParuosk(lyga); SK.g.visible = true; SK.g.position.set(o.g.position.x, 0.07 + o.h + 0.95, o.g.position.z); SK.s.forEach((s, i) => { s.st = "ok"; s.g.visible = true; s.g.scale.setScalar(1); s.g.position.set((i - 1) * 1.08, i === 1 ? 0.32 : 0, 0); s.g.rotation.set(0, (i - 1) * 0.3, 0); });
  sc.add(tg); o.g.updateMatrixWorld(true); R.arms[0].hand.getWorldPosition(v1); tg.position.set(v1.x, v1.y - 0.1, v1.z + 0.12); tg.scale.setScalar(0.62);
  R3.setPixelRatio(1); R3.setSize(W, H, false); const kf = kam.fov; FIT = RA.AKT[0]; FITH = o.h + 1.95; const f = talpink(W, H, 20, 30, W - 20, H + 110); FIT = null; FITH = 4.6; kamStatyk(f.d, f.tz); SK.g.quaternion.copy(kam.quaternion); R3.render(sc, kam); const url = cv.toDataURL("image/png");
  sc.remove(o.g); o.g.visible = false; SK.g.visible = false; skParuosk(lyga); sc.remove(tg);
  kam.fov = kf; R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); if(buvo) dydis(true); return url; }
let mR = null, mS = null, mC = null; const MINI = {}, PORT = {}, TPAV = {};
function miniInit(){ if(mR) return; mR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); mR.setPixelRatio(1); mR.setSize(240, 240, false); mS = new THREE.Scene(); mS.add(new THREE.HemisphereLight(0xffffff, 0xffd9c0, 1.4)); const l = new THREE.DirectionalLight(0xfff4e0, 2); l.position.set(3, 6, 5); mS.add(l); mC = new THREE.PerspectiveCamera(24, 1, 0.1, 50); }
/* boso portretas (iš 3D modelio) – meniu kopėčioms, HUD juostai ir kalbos burbului */
const PORT_K = { 7: [1.0, 1.75], 8: [1.03, 1.8], 9: [1.08, 1.95], 10: [1.12, 2.25] };
function portretas(lyga){ if(PORT[lyga]) return PORT[lyga]; miniInit(); const o = bosoModelis(lyga), g = o.g, tev = g.parent, vis = g.visible, R = o.R, k = PORT_K[lyga], px = g.position.clone(), rt = g.rotation.clone();
  if(tev) tev.remove(g); mS.add(g); g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0.3, 0); o.m.scale.setScalar(1); PELE.animate(o.m, "idle", 0.6);
  R.arms[0].sh.rotation.set(-0.95, 0, 0.12 * R.arms[0].s); R.arms[0].el.rotation.set(-0.7, 0, 0); R.arms[1].sh.rotation.set(-0.45, 0, 0.28 * R.arms[1].s); R.arms[1].el.rotation.set(lyga === 9 ? -0.55 : -1.25, 0, 0); if(o.ex.sv) o.ex.sv.rotation.set(1.35, 0, 0);
  mC.position.set(0, k[0] + 0.12, k[1]); mC.lookAt(0, k[0], 0); mR.render(mS, mC); const url = mR.domElement.toDataURL("image/png");
  mS.remove(g); o.m.scale.setScalar(BS); g.position.copy(px); g.rotation.copy(rt); g.visible = vis; if(tev) tev.add(g); return PORT[lyga] = url; }
function taurePav(lyga){ if(TPAV[lyga]) return TPAV[lyga]; miniInit(); const g = taure(lyga); mS.add(g); g.rotation.y = -0.4; mC.position.set(0, 0.7, 2.85); mC.lookAt(0, 0.6, 0); mR.render(mS, mC); const url = mR.domElement.toDataURL("image/png"); mS.remove(g); return TPAV[lyga] = url; }
function mini(id){ if(MINI[id]) return MINI[id]; miniInit();
  const p = peliukas(VARZ[0], id); p.m.scale.setScalar(1); PELE.animate(p.m, "idle", 0.4); mS.add(p.w); p.w.rotation.y = 0.45; mC.position.set(0, 1.12, 2.05); mC.lookAt(0, 0.98, 0); mR.render(mS, mC); mS.remove(p.w);
  p.w.traverse(o => { if(o.material) o.material.dispose(); if(o.geometry) o.geometry.dispose(); });
  return MINI[id] = mR.domElement.toDataURL("image/png"); }

/* ---------- meniu, kolekcija, taisyklės ---------- */
const zvaigzd = n => [0, 1, 2].map(i => i < n ? "★" : "<i>★</i>").join("");
const turiKep = (k, C, best) => k[0] === "cempiono" ? arCempionas(best) : k[1] <= (C.laim || 0);
function meniu(){
  const best = MK.best(GAME), C = store(), turi = KEP.filter(k => turiKep(k, C, best)).length, zv = ARENOS.reduce((a, x) => a + (best[x] || 0), 0), nug = ARENOS.filter(a => (best[a] || 0) >= 1), cemp = nug.length === ARENOS.length;
  /* taurių lentyna – bendras tikslas */
  $("lent").innerHTML = `<div class="lv"><h2>${esc(fmt(L.lentyna, { a: nug.length, b: ARENOS.length }))}</h2>${cemp ? `<span class="cb">👑 ${esc(L.cempionas)}</span>` : ""}</div><div class="lp">` +
    ARENOS.map(a => `<div class="lt${(best[a] || 0) >= 1 ? "" : " n"}"><img src="${taurePav(a)}" alt="${esc(L.taures[a])}"><span class="pk"></span><small>${esc(L.taurTrump[a])}</small></div>`).join("") + `</div><p class="lm">${esc(cemp ? L.lentCemp : L.lentTiks)}</p>`;
  $("stat").innerHTML = `<div><b>${C.laim || 0}</b>${T.laimeta}</div><div><b>${zv} / 12</b>${T.zvaigzdutes}</div><div><b>${turi} / ${KEP.length}</b>${T.kolekcija}</div>`;
  /* lygų kopėčios: lyga, bosas, taurė, žvaigždutės. Senų išsaugojimų ≥ 1 žvaigždutė = bosas nugalėtas (taurė ir kita lyga lieka atrakintos) */
  $("ms").className = "ms lyg";
  $("ms").innerHTML = ARENOS.map((a, i) => { const w = (best[a] || 0) >= 1, atr = i === 0 || (best[ARENOS[i - 1]] || 0) >= 1 || w, r = (C.rek || {})[a], bb = L.bosai[a];
    return `<button type="button" class="mr lg${atr ? "" : " uz"}${w ? " w" : ""}" data-a="${a}" style="--bg:${AR[a].lbg};--hx:${AR[a].mc}"${atr ? "" : ` aria-disabled="true"`}><div class="bp"><img src="${portretas(a)}" alt=""></div>` +
      `<div class="mi"><small>${esc(fmt(L.klase, { k: a }))}</small><b>${esc(L.lygos[a])}</b><span>${esc(atr ? fmt(L.bosas, { b: bb.vardas }) : fmt(L.uzrakinta, { b: L.bosai[ARENOS[i - 1]].kil }))}</span><div class="zv">${zvaigzd(best[a] || 0)}${r ? `<em class="rkd">${T.rekordas}: ${r}</em>` : ""}</div></div>` +
      `<div class="tr"><img src="${taurePav(a)}" alt=""><i>${esc(w ? L.laimeta : L.neLaimeta)}</i></div></button>`; }).join("");
  const hk = C.kep + "|" + nug.length; if(!$("heroI").src || meniu.kep !== hk){ meniu.kep = hk; try { const u = herojus(); if(u){ $("heroI").src = u; $("heroI").classList.add("r"); } } catch(e){ console.warn(e); } }
}
function kolekcija(){
  const C = store(), best = MK.best(GAME), n = C.laim || 0, KR = KEP.filter(k => k[0] !== "cempiono"), turiR = KR.filter(k => k[1] <= n), kita = KR.find(k => k[1] > n), turi = KEP.filter(k => turiKep(k, C, best));
  $("kolT").textContent = T.kolT; $("kolN").innerHTML = esc(T.kolN) + " <b>" + esc(fmt(T.kolTuri, { a: turi.length, b: KEP.length })) + (kita ? " · " + esc(fmt(T.kolIki, { n: kita[1] - n })) : "") + "</b>";
  $("kolJ").style.width = (kita ? Math.round(100 * (n - turiR[turiR.length - 1][1]) / (kita[1] - turiR[turiR.length - 1][1])) : 100) + "%";
  $("kolG").innerHTML = KEP.map(k => { const yra = turiKep(k, C, best), dev = C.kep === k[0]; return `<div class="kk${yra ? "" : " n"}${dev ? " d" : ""}${k[0] === "cempiono" ? " ck" : ""}"><img src="${mini(k[0])}" alt=""><b>${esc(T.kep[k[0]])}</b>${yra ? `<button type="button" data-k="${k[0]}">${dev ? "✓ " + T.kolDevi : T.kolImti}</button>` : `<small>${esc(k[0] === "cempiono" ? L.kepCemp : fmt(T.kolReikia, { n: k[1] }))}</small>`}</div>`; }).join("");
  $("kol").hidden = false; $("kol").scrollTop = 0;
}
$("kolG").addEventListener("click", e => { const b = e.target.closest("[data-k]"); if(!b) return; MK.sfx.tap(); const C = store(); if(!turiKep(KEP.find(k => k[0] === b.dataset.k), C, MK.best(GAME))) return; C.kep = b.dataset.k; MK.set(GAME, C); kolekcija(); });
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
$("t1").textContent = T.title; $("t2").textContent = T.lead; $("t3").textContent = T.note; $("t4").textContent = L.cempionatas; $("bKol").textContent = "🎩 " + T.kolekcija; $("bTeo").textContent = "📘 " + T.taisykles; $("bIs").setAttribute("aria-label", T.iseiti); $("cmpB").addEventListener("click", () => { MK.sfx.tap(); cempBaik(); });
$("app").prepend(MK.top({ title: T.title, grade: 8 }));
meniu();

/* derinimo sąsaja testams */
window.PA_DBG = { S, pl, pel, KEP, B, SK, TR, seqT: () => SEQ.t,
  visasBosas: (lyga, ry, zoom) => { miniInit(); const o = bosoModelis(lyga), g = o.g, tev = g.parent, vis = g.visible; if(tev) tev.remove(g); mS.add(g); g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, ry || 0, 0); o.m.scale.setScalar(1); PELE.animate(o.m, "idle", 0.6);
    const R = o.R; R.arms[0].sh.rotation.set(-0.95, 0, 0.12 * R.arms[0].s); R.arms[0].el.rotation.set(-0.7, 0, 0); R.arms[1].sh.rotation.set(-0.45, 0, 0.28 * R.arms[1].s); R.arms[1].el.rotation.set(lyga === 9 ? -0.55 : -1.25, 0, 0); if(o.ex.sv) o.ex.sv.rotation.set(1.35, 0, 0);
    mC.position.set(0, 0.9, zoom || 4.2); mC.lookAt(0, 0.75, 0); mR.render(mS, mC); const u = mR.domElement.toDataURL(); mS.remove(g); o.m.scale.setScalar(BS); g.visible = vis; if(tev) tev.add(g); return u; }, pradek, herojus, mini, portretas, taurePav, finalPradzia, meniu,
  lygos: a => { (a || [7, 8, 9]).forEach(x => MK.best(GAME, x, 3)); meniu(); },          /* testams: pažymėti lygas laimėtomis */
  iFinala: () => { if(S.st === "meniu" || S.faze === "fin" || S.st === "paaisk") return false; seka([]); pel.forEach(p => { p.mv = null; }); finalPradzia(); return true; },
  bosas: () => { if(!B.o || !B.vis) return { vis: false, sk: S.sk }; const e = ekr(B.x, B.y + B.o.h * 0.55, B.z, VW, VH); return { vis: true, tile: B.tile, sk: S.sk, mode: B.mode, x: Math.round(e[0]), y: Math.round(e[1]), skydai: SK.s.map(s => s.st), taure: TR.st }; },
  ekranas: () => { const r = cv.getBoundingClientRect(); return pl.map(t => { const e = ekr(t.x, t.y, t.z + 0.25, VW, VH); return { i: t.i, x: Math.round(e[0] + r.left), y: Math.round(e[1] + r.top), ok: t.ok, t: t.txt, st: t.st, akt: t.akt !== false }; }); },
  zaidejas: () => ({ tile: pel[0] ? pel[0].tile : -1, juda: !!(pel[0] && pel[0].mv), gyv: S.gyv }) };
