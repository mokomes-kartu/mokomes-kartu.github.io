/* Fotosafaris – žaidimas: pasaulis, vagonėlis, užduotys, vaizdo ieškiklis, albumas. */
import { THREE, kepti, kopija } from "./gyv/bendra.js";
import M0 from "./gyv/pirmi.js"; import M1 from "./gyv/a.js"; import M2 from "./gyv/b.js"; import M3 from "./gyv/c.js"; import M4 from "./gyv/d.js"; import M5 from "./gyv/e.js";
const MOD = Object.assign({}, M0, M1, M2, M3, M4, M5);
const T = window.MK_T, U = window.FS_UZD, BY = U.BY, RUS = window.FS_RUSYS, MK = window.MK, GAME = "fotosafaris", N = 8, $ = id => document.getElementById(id);
const V3 = THREE.Vector3, PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const store = () => Object.assign({ alb: {}, mat: {}, tsk: 0 }, MK.get(GAME, {}));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- rūšių rodymo nustatymai ---------- */
const DYD = { briedis: 2.7, elnias: 2.6, stumbras: 2.7, karve: 2.6, arklys: 2.6, stirna: 2.2, vilkas: 2.2, sernas: 2.2, lusis: 2.1, avis: 2.0, ozka: 2.1, kiaule: 2.1, suo: 1.9, lape: 2.1, barsukas: 1.9, bebras: 2.0, udra: 2.1,
  gandras: 2.1, gerve: 2.2, garnys: 2.1, gulbe: 2.0, erelis: 2.0, kurtinys: 1.8, zaltys: 2.2, lydeka: 2.0, angis: 1.6, voras: 1.8, siksnosparnis: 2.3 };
const VAND = { gulbe: 1, lydeka: 1, eserys: 1, raude: 1, varle: 1, vezys: 1 }, ZUV = { lydeka: 1, eserys: 1, raude: 1 }, TIKK = { voras: 1, sraige: 1, genys: 1 }, ORE = { siksnosparnis: 1.5 };
const PLASN = { bite: [30, 0.3], kamane: [30, 0.3], drugys: [4.5, 0.5], laumzirgis: [34, 0.13], siksnosparnis: [7, 0.45] }, UOD = { angis: 0.04, zaltys: 0.04, bebras: 0.07, lydeka: 0.3, eserys: 0.3, raude: 0.3, driezas: 0.06, tritonas: 0.06 };
const KEP = {};
function kepk(mid){ if(KEP[mid]) return KEP[mid]; const kep = kepti(MOD[mid]()), bb = new THREE.Box3().setFromObject(kopija(kep)); return KEP[mid] = { kep, bb }; }
function atlaisvink(){ for(const k in KEP){ KEP[k].kep.forEach(p => { if(p.std) p.std.dispose(); if(p.bas) p.bas.dispose(); }); delete KEP[k]; } }
function gyvunas(id, ziema){
  const K = kepk(id === "sermuonelis" && ziema ? "sermuonelisZ" : id), g = kopija(K.kep), sz = K.bb.getSize(new V3()), c = K.bb.getCenter(new V3()), sc = (DYD[id] || 1.55) / Math.max(sz.x, sz.y, sz.z);
  const o = new THREE.Group(); g.scale.setScalar(sc); g.position.y = -K.bb.min.y * sc; o.add(g);
  return { id, o, g, sc, y0: g.position.y, dal: g.userData.dalys, r: sz.length() / 2 * sc, cl: new V3(c.x * sc, (c.y - K.bb.min.y) * sc, c.z * sc), f: Math.random() * 6.28, c: new V3() };
}
const Q = new THREE.Quaternion(), E = new THREE.Euler(), AX = new V3(1, 0, 0);
function judink(a, t){
  const d = a.dal, f = a.f, id = a.id;
  if(d.galva){ E.set(0, Math.sin(t * 0.7 + f) * 0.2 + Math.sin(t * 1.9 + f * 2) * 0.05, Math.min(0, 0.86 - Math.sin(t * 0.45 + f * 3)) * 1.4); Q.setFromEuler(E); d.galva.quaternion.copy(d.galva.userData.q0).multiply(Q); }
  if(d.uodega){ E.set(0, Math.sin(t * (ZUV[id] ? 5 : 2.3) + f) * (UOD[id] || 0.13), 0); Q.setFromEuler(E); d.uodega.quaternion.copy(d.uodega.userData.q0).multiply(Q); }
  const P = PLASN[id]; if(P && d.sparnasK){ const an = Math.sin(t * P[0] + f) * P[1]; Q.setFromAxisAngle(AX, -an); d.sparnasK.quaternion.copy(Q).multiply(d.sparnasK.userData.q0); Q.setFromAxisAngle(AX, an); d.sparnasD.quaternion.copy(Q).multiply(d.sparnasD.userData.q0); }
  if(d.kunas) d.kunas.position.y = d.kunas.userData.p0.y + (Math.sin(t * 1.7 + f) * 0.5 + 0.5) * 0.012; else a.g.scale.y = a.sc * (1 + Math.sin(t * 1.5 + f) * 0.012);
  if(ORE[id]){ a.g.position.y = a.y0 + ORE[id] + Math.sin(t * 1.3 + f) * 0.16; a.g.position.x = Math.sin(t * 0.6 + f) * 0.25; }
  if(ZUV[id]){ const p = (t * 0.13 + f) % 1, u = p < 0.14 ? p / 0.14 : -1, w = t * 0.7 + f; a.g.position.set(Math.cos(w) * 0.42, a.y0 - a.cl.y + 0.06 + (u >= 0 ? Math.sin(u * PI) * 0.95 : Math.sin(t * 2 + f) * 0.03), Math.sin(w) * 0.42);
    a.g.rotation.set(0, -w - PI / 2, u >= 0 ? Math.cos(u * PI) * 0.7 : 0); }
  else if(id === "gulbe"){ a.g.position.y = a.y0 + 0.03 + Math.sin(t * 1.2 + f) * 0.02; }
}

/* ---------- miniatiūros (albumui, meniu) ---------- */
let mR = null, mS = null, mC = null; const MINI = {};
function mini(id, px){
  px = px || 160; const key = id + "@" + px; if(MINI[key]) return MINI[key];
  if(!mR){ mR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); mR.setPixelRatio(1); mS = new THREE.Scene(); mS.add(new THREE.HemisphereLight(0xffffff, 0xb8dca0, 1.4)); const l = new THREE.DirectionalLight(0xfff3d8, 2.1); l.position.set(3, 6, 5); mS.add(l); mC = new THREE.PerspectiveCamera(24, 1, 0.01, 100); }
  const buvo = !!KEP[id], K = kepk(id), g = kopija(K.kep), c = K.bb.getCenter(new V3()), R = K.bb.getSize(new V3()).length() / 2, d = R * 4.6, ry = TIKK[id] ? 0.25 : 0.62;
  mR.setSize(px, px, false); mS.add(g); mC.position.set(c.x + Math.sin(ry) * d * 0.95, c.y + d * 0.24, c.z + Math.cos(ry) * d * 0.95); mC.lookAt(c); mR.render(mS, mC); mS.remove(g);
  const url = mR.domElement.toDataURL("image/png"); if(!buvo){ K.kep.forEach(p => { if(p.std) p.std.dispose(); if(p.bas) p.bas.dispose(); }); delete KEP[id]; }
  return MINI[key] = url;
}

/* ---------- scena ---------- */
const cv = $("cv"), R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
const mob = matchMedia("(pointer:coarse)").matches; R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene(), kam = new THREE.PerspectiveCamera(42, 1, 0.5, 120), hemi = new THREE.HemisphereLight(0xffffff, 0xb5d89a, 1.25), sun = new THREE.DirectionalLight(0xfff2d6, 2.2), zib = new THREE.PointLight(0xffe2a8, 0, 16, 1.6), blyk = new THREE.PointLight(0xffffff, 0, 30, 1.2);
sun.castShadow = true; sun.shadow.mapSize.set(mob ? 1024 : 2048, mob ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 19, bottom: -15, near: 1, far: 60 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
sc.add(hemi, sun, sun.target, zib, blyk);
let W = 1, H = 1, stat = false;
function dydis(){ W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight; R3.setSize(W, H, false); kam.aspect = W / H; stat = W / H < 0.9; }
addEventListener("resize", dydis);

const TEMA = {
  miskas: { dangus: "linear-gradient(#9fd8ff,#e2f5ff 50%,#dcefc2)", rukas: 0xdcefc2, zeme: ["#8ccd60", "#7dc055", "#9bd86e"], takas: "#d6c092", hemi: [0xffffff, 0xb5d89a, 1.25], saule: [0xfff2d6, 2.2, 7, 13, 6], lap: 0.5, tank: 1, geles: 0.8, bg: "linear-gradient(135deg,#c9efae,#8fd674)", em: "stirna" },
  pieva: { dangus: "linear-gradient(#8fd2ff,#e8f8ff 52%,#e9f5b8)", rukas: 0xe9f5b8, zeme: ["#a4d95e", "#93cc52", "#b9e574"], takas: "#dcc99a", hemi: [0xffffff, 0xc4e08a, 1.3], saule: [0xfff4d0, 2.3, 6, 14, 5], lap: 0.9, tank: 0.22, geles: 2.6, bg: "linear-gradient(135deg,#f2f7a8,#b9e574)", em: "drugys" },
  ezeras: { dangus: "linear-gradient(#93d3ff,#e3f6ff 52%,#cdeccf)", rukas: 0xcdeccf, zeme: ["#86c868", "#78bb5e", "#96d478"], takas: "#cdbb92", hemi: [0xffffff, 0xa8d4c0, 1.25], saule: [0xfff2d6, 2.15, 7, 13, 6], lap: 0.8, tank: 0.5, geles: 0.5, ezeras: 1, bg: "linear-gradient(135deg,#bfe9f7,#7ec8e8)", em: "gulbe" },
  sodyba: { dangus: "linear-gradient(#9fd8ff,#e9f7ff 52%,#e3f1c0)", rukas: 0xe3f1c0, zeme: ["#96d062", "#88c458", "#a8dc70"], takas: "#d9c394", hemi: [0xffffff, 0xbfdc94, 1.28], saule: [0xfff0cc, 2.25, 7, 13, 6], lap: 1, tank: 0.3, geles: 1, sodyba: 1, bg: "linear-gradient(135deg,#ffe9b0,#f6c56b)", em: "karve" },
  ziema: { dangus: "linear-gradient(#bcd6f7,#eaf2ff 55%,#ffffff)", rukas: 0xeef4ff, zeme: ["#f3f7ff", "#e3ecfb", "#ffffff"], takas: "#d5deed", hemi: [0xffffff, 0xc9d8f0, 1.15], saule: [0xfff6ea, 1.9, 7, 11, 6], lap: 0.2, tank: 0.9, geles: 0, ziema: 1, bg: "linear-gradient(135deg,#f4f9ff,#c4dcf7)", em: "sniegena" },
  naktis: { dangus: "radial-gradient(circle at 78% 12%,#fff8d8 0 26px,rgba(255,248,216,.25) 27px 46px,transparent 47px),linear-gradient(#0d1738,#22346c 58%,#33497c)", rukas: 0x22346c, zeme: ["#45765a", "#3c6a50", "#4f8364"], takas: "#7f8696", hemi: [0xb4c4ff, 0x2c4a3a, 1.2], saule: [0xcdd8ff, 1.55, -6, 12, 5], lap: 0.5, tank: 1, geles: 0.15, naktis: 1, bg: "linear-gradient(135deg,#33497c,#0d1738)", em: "peleda", tamsi: 1 }
};
const bx = z => 1.0 * Math.sin(z * 0.19) + 0.45 * Math.sin(z * 0.071 + 1.3), ZC = k => -(20 + k * 26), GALAS = ZC(N) + 8;
const VIETOS = [[2.6, -1, 2.45], [1.0, 1, 2.5], [-1.6, -1, 2.6], [-3.4, 1, 2.65], [-5.4, -1, 2.8]];
let rs = 1; const rnd = () => { rs = (rs * 1664525 + 1013904223) % 4294967296; return rs / 4294967296; }, rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
function Rink(geo, o){ this.geo = geo; this.it = []; this.o = o || {}; }
Rink.prototype.d = function(x, y, z, sx, sy, sz, c, ry, rx, rz){ this.it.push([x, y, z, sx, sy, sz, c, ry || 0, rx || 0, rz || 0]); };
Rink.prototype.mesh = function(){ const m = new THREE.InstancedMesh(this.geo, new THREE.MeshStandardMaterial({ roughness: 0.92, flatShading: !!this.o.flat }), Math.max(1, this.it.length)), d = new THREE.Object3D(), col = new THREE.Color(); m.count = this.it.length;
  this.it.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.scale.set(q[3], q[4], q[5]); d.rotation.set(q[8], q[7], q[9]); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, col.set(q[6])); });
  m.castShadow = this.o.cast !== false; m.receiveShadow = !!this.o.recv; m.frustumCulled = false; return m; };
function juosta(z0, z1, fx0, fx1, y, col, o){ /* juosta palei bėgius: kraštai x = fx0(z) … fx1(z) */
  const pos = [], idx = []; let n = 0; for(let z = z0; z >= z1; z -= 0.5){ pos.push(fx0(z), y, z, fx1(z), y, z); if(n){ const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n++; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.95 }, o || {}))); m.receiveShadow = true; return m; }
function tekstura(c){ const k = document.createElement("canvas"); k.width = k.height = 256; const g = k.getContext("2d"); g.fillStyle = c[0]; g.fillRect(0, 0, 256, 256);
  for(let i = 0; i < 46; i++){ g.fillStyle = c[1 + i % 2]; g.globalAlpha = 0.35 + rnd() * 0.3; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 10 + rnd() * 26, 7 + rnd() * 16, rnd() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1; const t = new THREE.CanvasTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(22, 60); t.colorSpace = THREE.SRGBColorSpace; return t; }

const pas = new THREE.Group(); sc.add(pas); let dal = null, vag = null, pele = null, fotoap = null, ratai = [], tema = null;
function valyk(o){ o.traverse(m => { if(m.geometry) m.geometry.dispose(); if(m.material){ if(m.material.map) m.material.map.dispose(); m.material.dispose(); } }); o.clear(); }
function kurkPasauli(mid){
  valyk(pas); tema = TEMA[mid]; const Tm = tema; rs = 7 + mid.length * 131 + mid.charCodeAt(1);
  $("zaid").style.background = Tm.dangus; sc.fog = new THREE.Fog(Tm.rukas, Tm.naktis ? 20 : 26, Tm.naktis ? 46 : 58);
  hemi.color.set(Tm.hemi[0]); hemi.groundColor.set(Tm.hemi[1]); hemi.intensity = Tm.hemi[2]; sun.color.set(Tm.saule[0]); sun.intensity = Tm.saule[1]; zib.intensity = Tm.naktis ? 40 : 0;
  $("vin").style.background = Tm.naktis ? "radial-gradient(120% 90% at 50% 50%,transparent 45%,rgba(4,8,30,.6))" : "";
  const zeme = new THREE.Mesh(new THREE.PlaneGeometry(130, 330), new THREE.MeshStandardMaterial({ map: tekstura(Tm.zeme), roughness: 1 })); zeme.rotation.x = -PI / 2; zeme.position.set(0, 0, -115); zeme.receiveShadow = true; pas.add(zeme);
  /* bėgiai */
  pas.add(juosta(30, GALAS - 40, z => bx(z) - 0.82, z => bx(z) + 0.82, 0.02, Tm.takas));
  const beg = new Rink(new THREE.BoxGeometry(1, 1, 1), { recv: 1 }); for(let z = 30; z > GALAS - 40; z -= 0.62){ const t = Math.atan(bx(z - 0.3) - bx(z + 0.3)) / 0.6; beg.d(bx(z), 0.06, z, 1.3, 0.08, 0.2, Tm.ziema ? "#7b5f4a" : "#8a6444", Math.atan2(bx(z + 0.3) - bx(z - 0.3), 0.6)); }
  pas.add(beg.mesh()); [-0.43, 0.43].forEach(s => pas.add(juosta(30, GALAS - 40, z => bx(z) + s - 0.045, z => bx(z) + s + 0.045, 0.13, Tm.naktis ? "#8f97aa" : "#6d7482", { metalness: 0.6, roughness: 0.4 })));
  /* užimtos vietos: gyvūnų aikštelės */
  const uzimta = []; for(let k = 0; k < N; k++) VIETOS.forEach(v => { const z = ZC(k) + v[0]; uzimta.push([bx(z) + v[1] * v[2], z]); });
  const laisva = (x, z, r) => Math.abs(x - bx(z)) > 1.25 && !uzimta.some(u => (u[0] - x) * (u[0] - x) + (u[1] - z) * (u[1] - z) < r * r);
  const kam1 = new Rink(new THREE.CylinderGeometry(0.75, 1, 1, 7)), laja = new Rink(new THREE.IcosahedronGeometry(1, 1), { flat: 1 }), kug = new Rink(new THREE.ConeGeometry(1, 1, 8)), akm = new Rink(new THREE.DodecahedronGeometry(1, 0), { flat: 1, recv: 1 }),
    kuo = new Rink(new THREE.ConeGeometry(1, 1, 4), { cast: false }), rut = new Rink(new THREE.SphereGeometry(1, 10, 8), { cast: false }), dez = new Rink(new THREE.BoxGeometry(1, 1, 1));
  const ZAL = Tm.naktis ? ["#3f8a55", "#357a4c", "#4a9a60", "#2f6e46"] : ["#4fae4e", "#62bf58", "#3f9a48", "#79c95c", "#57b04a"], SPY = Tm.ziema ? ["#4f8f72", "#5a9a7c", "#447f66"] : Tm.naktis ? ["#2c6b4a", "#337553"] : ["#2f8a55", "#3a9960", "#2a7d4c"];
  const lapuotis = (x, z, s, obel) => { kam1.d(x, 0.8 * s, z, 0.2 * s, 1.6 * s, 0.2 * s, "#8a6444"); const c = pick(ZAL); laja.d(x, 2.2 * s, z, 1.15 * s, 1.0 * s, 1.15 * s, c, rnd() * 3); laja.d(x + 0.6 * s, 1.8 * s, z + 0.3 * s, 0.75 * s, 0.7 * s, 0.75 * s, pick(ZAL), rnd() * 3); laja.d(x - 0.55 * s, 1.9 * s, z - 0.25 * s, 0.8 * s, 0.72 * s, 0.8 * s, c, rnd() * 3);
    if(obel) for(let i = 0; i < 7; i++){ const an = rnd() * 6.3; rut.d(x + Math.cos(an) * 1.0 * s, 1.7 * s + rnd() * 0.9 * s, z + Math.sin(an) * 1.0 * s, 0.12, 0.12, 0.12, "#e5483a"); } };
  const egle = (x, z, s) => { kam1.d(x, 0.35 * s, z, 0.16 * s, 0.7 * s, 0.16 * s, "#7a5a3e"); const c = pick(SPY); for(let i = 0; i < 3; i++){ kug.d(x, (1.0 + i * 0.85) * s, z, (1.15 - i * 0.28) * s, 1.5 * s, (1.15 - i * 0.28) * s, c, rnd()); if(Tm.ziema) kug.d(x, (1.42 + i * 0.85) * s, z, (0.62 - i * 0.15) * s, 0.72 * s, (0.62 - i * 0.15) * s, "#ffffff", rnd()); } };
  const berzas = (x, z, s) => { kam1.d(x, 1.3 * s, z, 0.12 * s, 2.6 * s, 0.12 * s, "#f4f1e8"); for(let i = 0; i < 4; i++) dez.d(x + (rnd() - 0.5) * 0.1, 0.4 + i * 0.6 * s, z + 0.1 * s, 0.1 * s, 0.05, 0.03, "#3b3a36");
    if(Tm.ziema){ for(let i = 0; i < 4; i++) kam1.d(x + (i % 2 ? 0.35 : -0.35) * s, (2.1 + i * 0.3) * s, z, 0.04 * s, 0.9 * s, 0.04 * s, "#e9e4d8", 0, 0, (i % 2 ? -0.8 : 0.8)); } else { laja.d(x, 3.0 * s, z, 0.9 * s, 1.1 * s, 0.9 * s, "#8fd06a", rnd() * 3); laja.d(x + 0.4 * s, 2.5 * s, z, 0.6 * s, 0.7 * s, 0.6 * s, "#9fdc78", rnd() * 3); } };
  const krumas = (x, z, s) => { const c = Tm.ziema ? "#ffffff" : pick(ZAL); laja.d(x, 0.4 * s, z, 0.7 * s, 0.5 * s, 0.7 * s, c, rnd() * 3); laja.d(x + 0.5 * s, 0.3 * s, z + 0.2 * s, 0.45 * s, 0.36 * s, 0.45 * s, Tm.ziema ? "#eaf1fb" : pick(ZAL), rnd() * 3); };
  const z0 = 24, z1 = GALAS - 30, ilg = z0 - z1;
  for(let i = 0; i < Math.round(ilg * 0.95 * Tm.tank); i++){ const z = rr(z1, z0), sn = rnd() < 0.5 ? -1 : 1, x = bx(z) + sn * rr(5.6, 19); if(Tm.ezeras && sn < 0) continue; const s = rr(0.85, 1.35), q = rnd();
    if(Tm.ziema ? q < 0.8 : q > Tm.lap) egle(x, z, s); else if(q < Tm.lap * 0.3) berzas(x, z, s); else lapuotis(x, z, s, Tm.sodyba); }
  for(let i = 0; i < Math.round(ilg * 0.8); i++){ const z = rr(z1, z0), sn = rnd() < 0.5 ? -1 : 1, x = bx(z) + sn * rr(3.6, 15); if(Tm.ezeras && sn < 0) continue; if(!laisva(x, z, 2.3)) continue; if(rnd() < 0.6) krumas(x, z, rr(0.7, 1.2)); else akm.d(x, 0.18, z, rr(0.3, 0.6), rr(0.22, 0.4), rr(0.3, 0.55), Tm.ziema ? "#dfe6f2" : pick(["#a9adb3", "#9a9ea6", "#b8b4a8"]), rnd() * 3); }
  if(!Tm.ziema) for(let i = 0; i < Math.round(ilg * 5.5); i++){ const z = rr(z1, z0), x = bx(z) + (rnd() < 0.5 ? -1 : 1) * rr(1.3, 13); if(Tm.ezeras && x < bx(z) - 5.4) continue; if(!laisva(x, z, 2.05)) continue; kuo.d(x, 0.13, z, 0.07, rr(0.2, 0.36), 0.07, pick(ZAL), rnd() * 3); }
  const GEL = ["#ffffff", "#ffd84a", "#ff8fb3", "#b58cf0", "#ff7043", "#7fc8ff"];
  for(let i = 0; i < Math.round(ilg * 1.5 * Tm.geles); i++){ const z = rr(z1, z0), x = bx(z) + (rnd() < 0.5 ? -1 : 1) * rr(1.35, 12); if(Tm.ezeras && x < bx(z) - 5.4) continue; if(!laisva(x, z, 2.05)) continue; const h = rr(0.22, 0.42); kuo.d(x, h / 2, z, 0.025, h, 0.025, "#4c9a45"); rut.d(x, h + 0.04, z, 0.1, 0.07, 0.1, pick(GEL)); }
  if(mid === "miskas" || Tm.naktis) for(let i = 0; i < 40; i++){ const z = rr(z1, z0), x = bx(z) + (rnd() < 0.5 ? -1 : 1) * rr(1.5, 9); if(!laisva(x, z, 1.2)) continue; kam1.d(x, 0.1, z, 0.06, 0.2, 0.06, "#fbf4e2"); rut.d(x, 0.22, z, 0.16, 0.1, 0.16, rnd() < 0.6 ? "#e5483a" : "#b9783a"); }
  if(Tm.ziema) for(let i = 0; i < 90; i++){ const z = rr(z1, z0), x = bx(z) + (rnd() < 0.5 ? -1 : 1) * rr(1.6, 14); if(!laisva(x, z, 1.5)) continue; rut.d(x, 0.02, z, rr(0.5, 1.3), rr(0.14, 0.3), rr(0.5, 1.1), "#ffffff"); }
  if(Tm.ezeras){ const kr = z => bx(z) - 5.7 + 0.5 * Math.sin(z * 0.45); pas.add(juosta(z0 + 6, z1 - 6, () => -60, kr, 0.04, "#6ec4ea", { roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.9 }));
    for(let i = 0; i < 150; i++){ const z = rr(z1, z0), x = kr(z) + rr(-1.4, 0.5), h = rr(1.0, 1.9); kam1.d(x, h / 2, z, 0.03, h, 0.03, "#7aa648", 0, 0, rr(-0.1, 0.1)); if(rnd() < 0.6) kam1.d(x, h, z, 0.07, 0.34, 0.07, "#6b4a2c"); }
    for(let i = 0; i < 60; i++){ const z = rr(z1, z0), x = kr(z) - rr(1.5, 14); rut.d(x, 0.06, z, rr(0.3, 0.5), 0.02, rr(0.3, 0.5), "#4faa56"); if(rnd() < 0.3) rut.d(x, 0.12, z, 0.12, 0.08, 0.12, pick(["#ffffff", "#ffd1e3"])); } }
  if(Tm.sodyba){ for(let z = z0; z > z1; z -= 1.7) [-1, 1].forEach(s => { const x = bx(z) + s * 4.9; dez.d(x, 0.4, z, 0.12, 0.8, 0.12, "#b98a5a"); dez.d(x, 0.62, z - 0.85, 0.06, 0.1, 1.7, "#c99b68"); dez.d(x, 0.32, z - 0.85, 0.06, 0.1, 1.7, "#c99b68"); });
    for(let k = 0; k < 5; k++){ const z = z0 - 20 - k * 44 - rr(0, 10), s = k % 2 ? -1 : 1, x = bx(z) + s * rr(10, 12.5), c = pick(["#fff3d6", "#ffe9b8", "#f6dfc0", "#e9f0f7"]); dez.d(x, 1.3, z, 4.2, 2.6, 3.4, c); kug.d(x, 3.5, z, 3.4, 1.9, 2.9, pick(["#c9503c", "#a8452f", "#7d5a48"]), PI / 4); dez.d(x - s * 2.12, 0.9, z + 0.5, 0.06, 1.7, 0.8, "#7a5234"); dez.d(x - s * 2.12, 1.5, z - 0.8, 0.06, 0.8, 0.8, "#9fd8ff"); }
    for(let i = 0; i < 16; i++){ const z = rr(z1, z0), x = bx(z) + (rnd() < 0.5 ? -1 : 1) * rr(6, 10); kam1.d(x, 0.55, z, 0.62, 1.0, 0.62, "#e9c85a", rnd() * 3, PI / 2); } }
  [kam1, laja, kug, akm, kuo, rut, dez].forEach(r => { if(r.it.length) pas.add(r.mesh()); });
  /* finišo arka */
  const ar = new THREE.Group(), stm = new THREE.MeshStandardMaterial({ color: 0xb98a5a, roughness: 0.9 }); [-1.7, 1.7].forEach(s => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 3.4, 8), stm); p.position.set(s, 1.7, 0); p.castShadow = true; ar.add(p); });
  const sk = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.5, 0.14), new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.8 })); sk.position.y = 3.3; ar.add(sk);
  for(let i = 0; i < 9; i++){ const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 3), new THREE.MeshStandardMaterial({ color: [0xe5483a, 0x3fae6a, 0x4a90e2][i % 3] })); f.position.set(-1.5 + i * 0.375, 2.85, 0); f.rotation.x = PI; ar.add(f); }
  ar.position.set(bx(GALAS), 0, GALAS); pas.add(ar);
  /* dalelės: snaigės arba jonvabaliai */
  dal = null; if(Tm.ziema || Tm.naktis){ const n = Tm.ziema ? 420 : 70, p = new Float32Array(n * 3); for(let i = 0; i < n; i++){ p[i * 3] = rr(-14, 14); p[i * 3 + 1] = rr(0.3, Tm.ziema ? 14 : 3); p[i * 3 + 2] = rr(-26, 8); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); dal = new THREE.Points(g, new THREE.PointsMaterial({ color: Tm.ziema ? 0xffffff : 0xfff29a, size: Tm.ziema ? 0.13 : 0.16, transparent: true, opacity: 0.9, fog: false, depthWrite: false })); dal.frustumCulled = false; pas.add(dal); }
  /* vagonėlis */
  vag = new THREE.Group(); const mt = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {})), dd = (w, h, d, c, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt(c)); m.position.set(x, y, z); m.castShadow = true; vag.add(m); return m; };
  dd(1.24, 0.14, 1.9, "#7a4a2a", 0, 0.42, 0); dd(1.24, 0.5, 0.1, "#e5683a", 0, 0.74, -0.9); dd(1.24, 0.5, 0.1, "#e5683a", 0, 0.74, 0.9); dd(0.1, 0.5, 1.9, "#f08a45", -0.57, 0.74, 0); dd(0.1, 0.5, 1.9, "#f08a45", 0.57, 0.74, 0); dd(1.32, 0.07, 0.14, "#ffd23f", 0, 1.0, -0.9); dd(1.32, 0.07, 0.14, "#ffd23f", 0, 1.0, 0.9); dd(0.14, 0.07, 1.94, "#ffd23f", -0.57, 1.0, 0); dd(0.14, 0.07, 1.94, "#ffd23f", 0.57, 1.0, 0); ratai = [];
  [[-0.5, 0.62], [0.5, 0.62], [-0.5, -0.62], [0.5, -0.62]].forEach(q => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.12, 14), mt("#3b3f4a", { metalness: 0.4 })); r.rotation.z = PI / 2; r.position.set(q[0] * 1.02, 0.36, q[1]); r.castShadow = true; vag.add(r); ratai.push(r); });
  const zb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: Tm.naktis ? 0xffe9a8 : 0xfff6d8 })); zb.position.set(0, 0.9, -1.0); vag.add(zb);
  pele = window.MK_PELE.make(THREE, { shirt: "#ffd23f", stripe: "#ff8a3c", shorts: "#3d6fb5", shoe: "#ffffff", sole: "#d94a3a", hat: Tm.ziema ? "beanie" : "cap", hatC: "#e5483a", scarf: Tm.ziema ? "#3fae6a" : null });
  pele.scale.setScalar(1.05); pele.position.set(0, 0.49, 0.1); pele.rotation.y = PI; pele.traverse(m => { if(m.isMesh) m.castShadow = true; }); vag.add(pele);
  fotoap = new THREE.Group(); const fk = (g, c, x, y, z, rx) => { const m = new THREE.Mesh(g, mt(c, { roughness: 0.4 })); m.position.set(x, y, z); if(rx) m.rotation.x = rx; fotoap.add(m); };
  fk(new THREE.BoxGeometry(0.34, 0.22, 0.16), "#2f3440", 0, 0, 0); fk(new THREE.CylinderGeometry(0.085, 0.095, 0.14, 14), "#1c1f27", 0, 0, 0.14, PI / 2); fk(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 14), "#8fd0ff", 0, 0, 0.215, PI / 2); fk(new THREE.BoxGeometry(0.1, 0.05, 0.08), "#e5483a", -0.09, 0.135, 0);
  fotoap.position.set(0, 0.68, 0.3); pele.add(fotoap); pas.add(vag);
}

/* ---------- būsena ---------- */
const S = { st: "meniu", mid: "", tr: [], k: 0, z: 10, v: 0, gyv: [], seni: [], sel: null, liko: 0, tsk: 0, geri: 0, fot: [], nauji: [], rez: [], t: 0, dziaug: 0, zt: 0, klaida: false };
const kp = new V3(), kt = new V3(), gp = new V3(), gt = new V3(); let kf = 42, gf = 42, gn = 0.5;
function pagrPoza(){ const x = bx(S.z - 3.5), a = clamp((W / H - 0.5) / 1.0, 0, 1); gp.set(x, lerp(15.6, 14, a), S.z + lerp(11.6, 8, a)); gt.set(x, 0.5, S.z - lerp(5.4, 6, a)); gf = lerp(42, 40, a); gn = 0.5; }
function artPoza(a){ const half = Math.atan(Math.tan(14 * PI / 180) * Math.min(W / H * 0.74, 0.5)), dist = a.r * 0.92 / Math.tan(half), d = new V3(gp.x - a.c.x, 0, gp.z - a.c.z).normalize(), el = 0.3;
  gp.set(a.c.x + d.x * dist * Math.cos(el), a.c.y + dist * Math.sin(el), a.c.z + d.z * dist * Math.cos(el)); gt.set(a.c.x, a.c.y - a.r * 0.04, a.c.z); gf = 28; gn = Math.max(0.3, dist * 0.3); }

function ruosk(k){
  const u = S.tr[k], zc = ZC(k), eil = u.rodomi.slice(), viet = VIETOS.slice(0, eil.length).map((v, i) => i), ziema = !!tema.ziema;
  /* rūšys, kurias reikia rodyti iš kairės pusės, – į kairės vietas */
  const kair = viet.filter(i => VIETOS[i][1] < 0), des = viet.filter(i => VIETOS[i][1] > 0), tk = eil.filter(id => TIKK[id]), kt2 = eil.filter(id => !TIKK[id]), pl = [];
  tk.forEach(id => pl.push([id, kair.length ? kair.shift() : des.shift()])); const liko = kair.concat(des).sort(() => Math.random() - 0.5); kt2.forEach(id => pl.push([id, liko.shift()]));
  S.seni = S.seni.concat(S.gyv); S.gyv = pl.map(([id, vi]) => { const v = VIETOS[vi], z = zc + v[0], x = bx(z) + v[1] * v[2], a = gyvunas(id, ziema), ry = v[1] < 0 || TIKK[id] ? -0.6 : PI + 0.6;
    a.o.position.set(x, 0, z); if(!ZUV[id]) a.g.rotation.y = ry; a.s = v[1]; a.c.copy(a.cl).applyAxisAngle(new V3(0, 1, 0), ZUV[id] ? 0 : ry).add(a.o.position); if(ZUV[id]){ a.c.set(x, 0.3, z); a.r = Math.max(a.r, 1.25); } if(ORE[id]) a.c.y += ORE[id];
    if(VAND[id]){ const t = new THREE.Mesh(new THREE.CircleGeometry(1.75, 28), new THREE.MeshStandardMaterial({ color: 0x6ec4ea, roughness: 0.25, transparent: true, opacity: 0.88 })); t.rotation.x = -PI / 2; t.position.y = 0.05; t.receiveShadow = true; a.o.add(t);
      const kr = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.95, 28), new THREE.MeshStandardMaterial({ color: tema.ziema ? 0xdfe8f5 : 0x9a8f6a, roughness: 1 })); kr.rotation.x = -PI / 2; kr.position.y = 0.045; a.o.add(kr); }
    if(ORE[id]){ const se = new THREE.Mesh(new THREE.CircleGeometry(0.7, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.2, depthWrite: false })); se.rotation.x = -PI / 2; se.position.y = 0.06; a.o.add(se); }
    const zd = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 36), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, fog: false })); zd.rotation.x = -PI / 2; zd.position.y = 0.07; zd.scale.setScalar(Math.max(0.95, a.r * 0.95)); a.o.add(zd); a.zd = zd;
    pas.add(a.o); return a; });
  S.liko = u.teis.length; S.klaida = false; rodykUzd(u, k);
}
function metimas(){ S.seni = S.seni.filter(a => { if(a.o.position.z > S.z + 9){ pas.remove(a.o); a.o.traverse(m => { if(m.isMesh && m.geometry.type !== "BufferGeometry"){ m.geometry.dispose(); m.material.dispose(); } }); return false; } return true; }); }

/* ---------- HUD ---------- */
function rodykUzd(u, k){ const uk = $("uk"); uk.classList.add("sl"); setTimeout(() => { $("ukS").textContent = T.uzd + " " + (k + 1) + " " + T.is + " " + N + (u.zyma ? " · " + u.zyma : ""); $("ukQ").textContent = u.q; $("ukQ").classList.toggle("ilg", u.q.length > 38); $("ukH").textContent = u.hint || "";
    const G = $("ukG"); G.hidden = !u.grand; if(u.grand) G.innerHTML = u.grand.map(x => `<u${x === "?" ? ' class="k"' : ""}>${esc(x)}</u>`).join("<s>→</s>"); uk.classList.remove("sl"); }, 260);
  $("kel").innerHTML = S.tr.map((x, i) => `<i class="${S.rez[i] === 1 ? "g" : S.rez[i] === 0 ? "b" : i === k ? "d" : ""}"></i>`).join(""); $("tsk").textContent = S.tsk; }
const patar = t => { const p = $("pat"); if(t){ p.textContent = t; p.classList.remove("sl"); } else p.classList.add("sl"); };

/* ---------- eiga ---------- */
function pradek(mid, ids){
  MK.unlock(); S.mid = mid; S.tr = U.sudaryti(mid, N, store().mat); if(ids){ const u = S.tr[0]; u.rodomi = ids; u.teis = [ids[0]]; ids.forEach(id => { u.paaisk[id] = BY[id].f; }); } S.k = 0; S.z = 9; S.v = 0; S.tsk = 0; S.geri = 0; S.fot = []; S.nauji = []; S.rez = []; S.gyv.concat(S.seni).forEach(a => pas.remove(a.o)); S.gyv = []; S.seni = []; S.sel = null; atlaisvink();
  $("zaid").hidden = false; document.body.style.overflow = "hidden"; dydis(); kurkPasauli(mid); ruosk(0); S.st = "vaziuoja"; pagrPoza(); kp.copy(gp); kt.copy(gt); kf = gf; $("vf").hidden = true; $("rez").hidden = true; $("lk").classList.remove("r"); patar(""); MK.sfx.vroom();
  if(!ciklas) { ciklas = true; pask = performance.now(); requestAnimationFrame(kadras); }
}
function iseik(){ S.st = "meniu"; $("zaid").hidden = true; document.body.style.overflow = ""; S.gyv.concat(S.seni).forEach(a => pas.remove(a.o)); S.gyv = []; S.seni = []; valyk(pas); atlaisvink(); meniu(); }
function ziurek(a){ if(a.nufot) return; S.sel = a; S.pries = S.st; S.st = "ziuri"; S.zt = performance.now(); MK.sfx.tap(); $("vf").hidden = false; $("vfV").textContent = S.tr[S.k].slapta ? T.kasCia : BY[a.id].v; patar(""); }
function atgal(){ if(S.st !== "ziuri") return; S.sel = null; S.st = S.pries || "zona"; $("vf").hidden = true; MK.sfx.tap(); }
function nuotrauka(){ R3.render(sc, kam); const k = document.createElement("canvas"), s = Math.min(cv.width, cv.height) * 0.74, px = 240; k.width = k.height = px; k.getContext("2d").drawImage(cv, (cv.width - s) / 2, cv.height * 0.5 + s * 0.04 - s / 2, s, s, 0, 0, px, px); return k.toDataURL("image/jpeg", 0.82); }
function fotografuok(){
  if(S.st !== "ziuri" || performance.now() - S.zt < 250) return; const a = S.sel, u = S.tr[S.k], ok = u.teis.indexOf(a.id) >= 0, s = BY[a.id];
  const foto = nuotrauka(); const b = $("bl"); b.classList.remove("b"); void b.offsetWidth; b.classList.add("b"); blyk.intensity = tema.naktis ? 60 : 0; MK.sfx.beep(true);
  S.st = "rez"; let txt = u.paaisk[a.id]; const prad = x => x.indexOf(s.v) === 0 || x.indexOf("Tai –") === 0 ? x : "<b>" + esc(s.v) + ".</b> " + x;
  if(ok){ a.nufot = true; S.liko--; const greit = Math.round(40 * clamp(S.laikoDal || 0, 0, 1)); S.tsk += 100 + greit; S.dziaug = 1.6; const C = store(); if(!C.alb[a.id]) S.nauji.push(a.id); C.alb[a.id] = (C.alb[a.id] || 0) + 1; MK.set(GAME, C); S.fot.push([foto, 1]);
    setTimeout(() => MK.sfx.good(), 180); rodykRez(foto, true, T.taip[Math.floor(Math.random() * T.taip.length)], prad(txt) + (S.liko > 0 ? " <b>" + T.dar + "</b>" : "")); }
  else { S.klaida = true; S.liko = 0; S.fot.push([foto, 0]); setTimeout(() => MK.sfx.bad(), 180); const tv = u.teis.map(id => BY[id].v.toLowerCase()).join(", ");
    rodykRez(foto, false, T.ne, prad(txt) + "<br><b>" + T.teisingas + esc(tv) + ".</b> " + (u.tip === "vardas" || u.tip === "misle" ? "" : u.paaisk[u.teis[0]])); }
}
function rodykRez(foto, ok, ant, txt){ $("rzI").src = foto; const p = $("rzP"); p.classList.toggle("b", !ok); p.dataset.z = ok ? "✓" : "✗"; $("rzT").textContent = ant; $("rzT").className = ok ? "g" : "b"; $("rzX").innerHTML = txt; $("rzB").textContent = T.toliau; $("rez").hidden = false; $("vf").hidden = true; $("tsk").textContent = S.tsk; setTimeout(() => $("rzB").focus({ preventScroll: true }), 50); }
function praleista(){ const u = S.tr[S.k]; S.klaida = true; S.liko = 0; S.st = "rez"; MK.sfx.bad(); const id = u.teis[0]; rodykRez(mini(id, 200), false, T.pravaziavom, "<b>" + T.teisingas + esc(u.teis.map(x => BY[x].v.toLowerCase()).join(", ")) + ".</b> " + u.paaisk[id]); S.fot.push([mini(id, 200), 0]); }
function tesk(){
  if(S.st !== "rez") return; $("rez").hidden = true; blyk.intensity = 0; S.sel = null; MK.sfx.tap();
  if(S.liko > 0){ S.st = "zona"; patar(T.dar); return; }
  const u = S.tr[S.k], C = store(); C.mat[u.key] = (C.mat[u.key] || 0) + 1; MK.set(GAME, C); S.rez[S.k] = S.klaida ? 0 : 1; if(!S.klaida) S.geri++;
  S.k++; $("lk").classList.remove("r"); patar(""); if(S.k < N){ ruosk(S.k); S.st = "vaziuoja"; MK.sfx.vroom(); } else { S.st = "finisas"; $("uk").classList.add("sl"); $("kel").innerHTML = S.tr.map((x, i) => `<i class="${S.rez[i] ? "g" : "b"}"></i>`).join(""); MK.sfx.vroom(); }
}
function baik(){
  S.st = "pabaiga"; const zv = S.geri >= N ? 3 : S.geri >= N - 2 ? 2 : S.geri >= N / 2 ? 1 : 0, C = store(); if(S.tsk > (C.tsk || 0)){ C.tsk = S.tsk; MK.set(GAME, C); } MK.best(GAME, S.mid, zv);
  const i = U.MARS.findIndex(m => m.id === S.mid), kitas = U.MARS[i + 1], gal = kitas && zv >= 1;
  MK.result({ stars: zv, title: zv ? undefined : T.pabaiga, text: `${T.kadrai}: <b>${S.geri} ${T.is} ${N}</b> · ${T.taskai}: <b>${S.tsk}</b><span class="fot">${S.fot.map(f => `<img src="${f[0]}" class="${f[1] ? "" : "b"}" alt="">`).join("")}</span>${S.nauji.length ? T.nauji + ": <b>" + S.nauji.map(id => esc(BY[id].v.toLowerCase())).join(", ") + "</b>" : ""}`,
    next: gal ? () => pradek(kitas.id) : null, nextLabel: T.kitas + " →", again: () => pradek(S.mid), menu: iseik, menuLabel: T.iMarsrutus });
}

/* ---------- kadras ---------- */
let ciklas = false, pask = 0; const pv = new V3();
function ekr(a){ pv.copy(a.c).project(kam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H, pv.z]; }
function kadras(now){
  if(S.st === "meniu"){ ciklas = false; return; } requestAnimationFrame(kadras);
  const dt = Math.min(0.05, (now - pask) / 1000); pask = now; S.t += dt; const t = S.t, zc = ZC(Math.min(S.k, N - 1)), u = S.tr[Math.min(S.k, N - 1)];
  if(S.st === "vaziuoja" || S.st === "zona" || S.st === "finisas"){
    const zin = zc + 10.5, zout = zc + 0.2 - (u.rodomi.length > 4 ? 1.4 : 0); let tikslas = 6.8;
    if(S.st === "vaziuoja"){ if(S.z <= zin){ S.st = "zona"; $("lk").classList.add("r"); patar(T.paliesk); } else tikslas = clamp((S.z - zin) * 1.6 + 0.9, 0.9, 6.8); }
    if(S.st === "zona"){ tikslas = S.mid === "miskas" ? 0.6 : 0.7; S.laikoDal = (S.z - zout) / (zin - zout); $("lkI").style.transform = "scaleX(" + clamp(S.laikoDal, 0, 1).toFixed(3) + ")"; if(S.z <= zout) praleista(); }
    if(S.st === "finisas"){ tikslas = S.z > GALAS + 2 ? 6.8 : 0; if(S.z <= GALAS + 2.2 && S.v < 0.3) baik(); }
    S.v = lerp(S.v, tikslas, 1 - Math.exp(-dt * 3)); S.z -= S.v * dt; ratai.forEach(r => { r.rotation.x -= S.v * dt / 0.26; });
  }
  /* vagonėlis ir peliukas */
  vag.position.set(bx(S.z), 0.02 + Math.sin(t * 9) * 0.006 * Math.min(1, S.v), S.z); vag.rotation.y = Math.atan2(bx(S.z - 0.6) - bx(S.z + 0.6), -1.2) + PI;
  const taik = S.sel ? Math.atan2(S.sel.c.x - vag.position.x, S.sel.c.z - vag.position.z) - vag.rotation.y : PI; let dr = taik - pele.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); pele.rotation.y += dr * (1 - Math.exp(-dt * 8));
  S.dziaug = Math.max(0, S.dziaug - dt); window.MK_PELE.animate(pele, S.dziaug > 0 ? "cheer" : "idle", t); zib.position.set(vag.position.x, 2.2, S.z - 1.5);
  /* gyvūnai */
  const art = !!S.sel && (S.st === "ziuri" || S.st === "rez"); S.gyv.forEach(a => { a.o.visible = !art || a === S.sel; judink(a, t); const akt = S.st === "zona" || S.st === "vaziuoja"; a.zd.visible = akt && !a.nufot; if(a.zd.visible){ const p = 1 + Math.sin(t * 4 + a.f) * 0.06; a.zd.scale.setScalar(Math.max(0.95, a.r * 0.95) * p); a.zd.material.opacity = 0.6 + Math.sin(t * 4 + a.f) * 0.25; } });
  S.seni.forEach(a => { a.o.visible = !art; judink(a, t); }); if(S.seni.length) metimas();
  if(dal){ const p = dal.geometry.attributes.position, zi = tema.ziema; for(let i = 0; i < p.count; i++){ let y = p.getY(i) + (zi ? -dt * 1.5 : Math.sin(t * 1.3 + i) * dt * 0.25); if(y < 0.1) y = 14; p.setY(i, y); if(zi) p.setX(i, p.getX(i) + Math.sin(t + i) * dt * 0.3); } p.needsUpdate = true; dal.position.set(bx(S.z) * 0.5, 0, S.z - 2); }
  /* kamera */
  pagrPoza(); if((S.st === "ziuri" || S.st === "rez") && S.sel) artPoza(S.sel);
  const k = 1 - Math.exp(-dt * (S.sel ? 9 : 14)); kp.lerp(gp, k); kt.lerp(gt, k); kf = lerp(kf, gf, k); kam.position.copy(kp); kam.lookAt(kt); kam.fov = kf; kam.near = S.sel ? lerp(kam.near, gn, k) : 0.5; kam.updateProjectionMatrix(); blyk.position.copy(kp); if(tema.naktis && S.st !== "rez") blyk.intensity = art ? 34 : 0;
  vag.visible = !(art && kp.distanceTo(vag.position) < kp.distanceTo(S.sel.c) + 1.2);
  sun.position.set(vag.position.x + tema.saule[2], tema.saule[3], S.z - 4 + tema.saule[4]); sun.target.position.set(vag.position.x, 0, S.z - 4);
  R3.render(sc, kam);
}

/* ---------- valdymas ---------- */
function rink(x, y){ let g = null, gd = 1e9; S.gyv.forEach(a => { if(a.nufot) return; const e = ekr(a); if(e[2] > 1) return; pv.set(a.c.x + a.r, a.c.y, a.c.z).project(kam); const rpx = Math.max(mob ? 44 : 34, Math.abs((pv.x + 1) / 2 * W - e[0]) * 0.9), d = Math.hypot(e[0] - x, e[1] - y); if(d < rpx && d < gd){ gd = d; g = a; } }); return g; }
cv.addEventListener("pointerdown", e => { if(S.st !== "zona" && S.st !== "vaziuoja") return; const b = cv.getBoundingClientRect(), a = rink(e.clientX - b.left, e.clientY - b.top); if(a) ziurek(a); });
$("fo").addEventListener("click", fotografuok); $("at").addEventListener("click", atgal); $("rzB").addEventListener("click", tesk); $("bIs").addEventListener("click", () => { MK.sfx.tap(); iseik(); });
addEventListener("keydown", e => { if($("zaid").hidden || document.querySelector(".mk-ov")) return; const k = e.key;
  if(S.st === "rez" && (k === "Enter" || k === " ")){ e.preventDefault(); tesk(); }
  else if(S.st === "ziuri"){ if(k === "Enter" || k === " "){ e.preventDefault(); fotografuok(); } else if(k === "Escape" || k === "Backspace") atgal(); }
  else if((S.st === "zona" || S.st === "vaziuoja") && k >= "1" && k <= "5"){ const a = S.gyv.filter(x => !x.nufot).map(x => [ekr(x)[0], x]).sort((p, q) => p[0] - q[0])[+k - 1]; if(a) ziurek(a[1]); } });

/* ---------- meniu, albumas, užrašai ---------- */
function meniu(){
  const best = MK.best(GAME), C = store(), n = RUS.filter(r => C.alb[r.id]).length, ribos = [0, 10, 25, 45, RUS.length], ri = n >= ribos[4] ? 4 : ribos.findIndex((r, i) => n < ribos[i + 1]), kita = ribos[Math.min(4, ri + 1)];
  $("rang").innerHTML = `<div><b>${T.rangai[ri]}</b><br>${T.albumas}: ${n} / ${RUS.length}</div><div class="jb"><i style="width:${Math.round(100 * (n - ribos[ri]) / Math.max(1, kita - ribos[ri]))}%"></i></div>`;
  $("ms").innerHTML = U.MARS.map((m, i) => { const tm = TEMA[m.id], zv = best[m.id] || 0, atr = i === 0 || (best[U.MARS[i - 1].id] || 0) >= 1;
    return `<button type="button" class="mr${atr ? "" : " uz"}${tm.tamsi ? " tamsi" : ""}" data-m="${atr ? m.id : ""}" style="--bg:${tm.bg}" ${atr ? "" : `aria-disabled="true" title="${T.uzrakinta}"`}><img src="${mini(tm.em, 152)}" alt=""><div><b>${T.m[m.id][0]}</b><span>${T.m[m.id][1]}</span><div class="zv">${"★".repeat(zv)}<i>${"★".repeat(3 - zv)}</i></div></div></button>`; }).join("");
  $("bAlb").textContent = "📒 " + T.albumas + " (" + n + ")";
}
$("ms").addEventListener("click", e => { const b = e.target.closest("[data-m]"); if(!b) return; if(!b.dataset.m){ MK.sfx.bad(); return; } MK.sfx.tap(); pradek(b.dataset.m); });
function albumas(){
  const C = store(), n = RUS.filter(r => C.alb[r.id]).length; $("albT").textContent = T.albAnt; $("albN").textContent = n + " / " + RUS.length + " " + T.albIs;
  $("albG").innerHTML = RUS.map(r => C.alb[r.id] ? `<button type="button" class="ak" data-g="${r.id}"><img data-mi="${r.id}" alt=""><b>${esc(r.v)}</b></button>` : `<div class="ak n"><div class="tu">?</div><b>???</b></div>`).join("");
  $("alb").hidden = false; const eil = Array.from($("albG").querySelectorAll("img[data-mi]")); (function kitas(){ const im = eil.shift(); if(!im || $("alb").hidden) return; im.src = mini(im.dataset.mi, 152); setTimeout(kitas, 0); })();
}
$("albG").addEventListener("click", e => { const b = e.target.closest("[data-g]"); if(!b) return; MK.sfx.tap(); const r = BY[b.dataset.g], K = T.kort, g = document.createElement("div"); g.className = "gk";
  g.innerHTML = `<div><img src="${mini(r.id, 420)}" alt=""><h3>${esc(r.v)}</h3>${r.pv !== r.v ? `<em>${esc(r.pv)}</em>` : ""}<div class="zy"><u>${T.gr[r.gr].v}</u>${r.mt ? `<u>${T.mit[r.mit][r.l === "m" ? 1 : 0]}</u>` : ""}${r.ziem && !r.nam ? `<u>${r.sveciai ? T.ziem.sveciai : T.ziem[r.ziem]}</u>` : ""}${r.rk ? `<u class="r">${K.rk}</u>` : ""}</div><p>${esc(r.f)}</p><p><b>${K.minta}:</b> ${esc(r.kuo)}.</p><button type="button" class="mk-btn" style="width:100%">${T.atgal}</button></div>`;
  g.addEventListener("click", ev => { if(ev.target === g || ev.target.closest(".mk-btn")) g.remove(); }); document.body.appendChild(g); });
function uzrasai(){ $("teoT").textContent = T.uzrasai; $("teoG").innerHTML = T.teorija.map(x => `<div class="te"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join(""); $("teo").hidden = false; }
document.addEventListener("click", e => { const b = e.target.closest("[data-u]"); if(b){ MK.sfx.tap(); $(b.dataset.u).hidden = true; meniu(); } });
$("bAlb").addEventListener("click", () => { MK.unlock(); MK.sfx.tap(); albumas(); }); $("bTeo").addEventListener("click", () => { MK.unlock(); MK.sfx.tap(); uzrasai(); });

$("app").prepend(MK.top({ title: T.title, grade: 5 }));
$("t1").textContent = T.title; $("t2").textContent = T.lead; $("t3").textContent = T.note; $("t4").textContent = T.marsrutai; $("bTeo").textContent = "📖 " + T.uzrasai; $("at").textContent = "← " + T.atgal;
["lape", "peleda", "drugys", "varle"].forEach(id => { const d = document.createElement("div"); d.className = "pol"; d.innerHTML = `<img src="${mini(id, 220)}" alt="">`; $("hero").appendChild(d); });
meniu();
window.FS_DBG = { S, ekranas: () => S.gyv.map(a => { const e = ekr(a); return { id: a.id, x: Math.round(e[0]), y: Math.round(e[1]), teis: S.tr[S.k] ? S.tr[S.k].teis.indexOf(a.id) >= 0 : false, nufot: !!a.nufot }; }), pradek, mini };
