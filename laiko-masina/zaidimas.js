/* Laiko mašina – žaidimas: iškylanti knyga su 15 epochų scenų, laiko kapsulė, metų laikrodis, užduotys, Laiko knyga ir Laiko juosta. */
import * as THREE from "/slibino-sala/three.module.min.js";
const T = window.MK_T, Z = T.z, MK = window.MK, U = window.LM_UZD, SC = window.LM_SCENOS, PELE = window.MK_PELE, GAME = "laiko-masina", NK = 8, $ = id => document.getElementById(id);
const PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sm = k => k * k * (3 - 2 * k), rnd = Math.random;
const eBack = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }, eOut = k => 1 - Math.pow(1 - k, 3), eIn = k => k * k * k;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o[k] == null ? m : o[k]);
const store = () => Object.assign({ seen: {}, rink: {} }, MK.get(GAME, {}));
const mob = matchMedia("(pointer:coarse)").matches;
const FONT = '"Trebuchet MS","Segoe UI",system-ui,-apple-system,Roboto,sans-serif';

/* ---------- scena ---------- */
const cv = $("cv"), R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap;
const sc = new THREE.Scene(), kam = new THREE.PerspectiveCamera(30, 1, 1, 120), kamF = new THREE.PerspectiveCamera(30, 1, 1, 120);
const hemi = new THREE.HemisphereLight(0xffffff, 0xf0d9b8, 1.0), sun = new THREE.DirectionalLight(0xfff3da, 1.7);
sun.position.set(-6, 12, 10); sun.castShadow = true; sun.shadow.mapSize.set(mob ? 1024 : 2048, mob ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: 1, far: 40 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
sc.add(hemi, sun, sun.target); sun.target.position.set(0, 1, 0);
const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75, metalness: 0 }, o || {}));
const bas = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
const mesh = (geo, m, p, x, y, z, cast) => { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = cast !== false; o.receiveShadow = true; if(p) p.add(o); return o; };
const grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if(p) p.add(g); return g; };
function ctex(w, h, draw){ const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); if(draw) draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.g = g; return t; }
function rbox(w, h, d, r, seg){ r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3); const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, PI * 1.5); s.absarc(x, -y, r, PI * 1.5, PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: seg || 3, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * r) / 2); return g; }

/* ---------- stalas ir knyga ---------- */
const PY = 0.09;                                                       /* puslapio paviršiaus aukštis */
{ const medT = ctex(512, 512, (g, w, h) => { g.fillStyle = "#b8793f"; g.fillRect(0, 0, w, h); let sd = 3; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for(let i = 0; i < 60; i++){ g.strokeStyle = "rgba(" + (r() < 0.5 ? "90,50,20" : "230,170,100") + "," + (0.08 + r() * 0.14) + ")"; g.lineWidth = 1 + r() * 4; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 30, w * 0.7, y + (r() - 0.5) * 30, w, y + (r() - 0.5) * 16); g.stroke(); } });
  medT.wrapS = medT.wrapT = THREE.RepeatWrapping; medT.repeat.set(2.4, 2.4);
  const st = mesh(new THREE.CylinderGeometry(7.6, 7.3, 0.5, 64), mat("#c98a4a", { map: medT, roughness: 0.62 }), sc, 0, -0.53, 0, false); st.receiveShadow = true;
  mesh(new THREE.TorusGeometry(7.55, 0.12, 10, 72), mat("#e2a23a", { roughness: 0.35, metalness: 0.45 }), sc, 0, -0.3, 0, false).rotation.x = PI / 2;
  const zt = ctex(512, 512, (g, w) => { g.translate(w / 2, w / 2); g.strokeStyle = "rgba(255,225,160,.55)"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 236, 0, 7); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 214, 0, 7); g.stroke();
    g.fillStyle = "rgba(255,225,160,.6)"; g.font = "900 30px " + FONT; g.textAlign = "center"; g.textBaseline = "middle"; ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((t, i) => { g.save(); g.rotate(i * PI / 6); g.fillText(t, 0, -186); g.fillRect(-1.5, -228, 3, 14); g.restore(); }); });
  const zm = mesh(new THREE.PlaneGeometry(14.6, 14.6), bas("#fff", { map: zt, transparent: true, depthWrite: false }), sc, 0, -0.27, 0, false); zm.rotation.x = -PI / 2; zm.receiveShadow = false; }
const knyga = grp(sc, 0, 0, 0);
mesh(rbox(8.0, 0.24, 5.7, 0.1), mat("#2f7d86", { roughness: 0.6 }), knyga, 0, -0.15, 0);
mesh(rbox(8.0, 0.24, 5.7, 0.1), mat("#256a72", { roughness: 0.6 }), knyga, 0, -0.19, 0);
{ const auks = mat("#f0b840", { roughness: 0.35, metalness: 0.4 }); for(const sx of [-1, 1]) for(const sz of [-1, 1]) mesh(rbox(0.7, 0.29, 0.7, 0.09), auks, knyga, 3.7 * sx, -0.16, 2.55 * sz);
  mesh(new THREE.BoxGeometry(0.2, 0.02, 1.1), mat("#d7263d", { roughness: 0.6 }), knyga, 0.5, -0.02, 3.15).rotation.x = 0.25; }
/* puslapių tekstūros: apačioje (arčiau žiūrovo) – užrašas su metais ir įvykiu */
const PW = 720, PH = 990, pusl = [];
function eilutes(g, tx, maxW, maxN){ const zd = String(tx).split(" "), out = []; let e = ""; zd.forEach(z => { const b = e ? e + " " + z : z; if(g.measureText(b).width > maxW && e){ out.push(e); e = z; } else e = b; }); if(e) out.push(e); if(out.length > maxN){ out.length = maxN; out[maxN - 1] = out[maxN - 1].replace(/.{2}$/, "") + "…"; } return out; }
function pieskPusl(side, cap){ const t = pusl[side < 0 ? 0 : 1].tex, g = t.userData.g; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#fffaf0"; g.fillRect(0, 0, PW, PH);
  const gr = g.createLinearGradient(side > 0 ? 0 : PW, 0, side > 0 ? 130 : PW - 130, 0); gr.addColorStop(0, "rgba(120,80,30,.26)"); gr.addColorStop(1, "rgba(120,80,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
  g.strokeStyle = "rgba(190,150,90,.5)"; g.lineWidth = 4; g.strokeRect(22, 22, PW - 44, PH - 44); g.lineWidth = 1.5; g.strokeRect(32, 32, PW - 64, PH - 64);
  /* blankus kompaso ornamentas tuščiame atvarte */
  g.save(); g.translate(side < 0 ? 440 : 280, 330); g.globalAlpha = 0.28; for(let i = 0; i < 16; i++){ g.rotate(PI / 8); g.fillStyle = i % 2 ? "#c9963f" : "#e2c999"; g.beginPath(); g.moveTo(0, 0); g.lineTo(18, -40); g.lineTo(0, i % 4 === 3 ? -230 : i % 2 ? -150 : -100); g.lineTo(-18, -40); g.fill(); } g.strokeStyle = "#c9963f"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.stroke(); g.restore();
  g.textBaseline = "top"; g.textAlign = "left";
  if(side < 0){ if(cap){ g.save(); g.translate(50, 712); g.scale(1, 1.85); g.fillStyle = cap.ne ? "#8a7a6a" : "#c0392b"; g.font = "900 68px " + FONT; const m = String(cap.y).match(/^([0-9IVXL]+)(.*)$/) || [0, cap.y, ""]; g.fillText(m[1], 0, 0); const yw = g.measureText(m[1]).width; g.font = "900 30px " + FONT; g.fillText(m[2].trim(), yw + 10, 32); const sw = g.measureText(m[2].trim()).width;
      if(cap.ep){ g.textAlign = "right"; g.fillStyle = "#a8521a"; g.font = "900 21px " + FONT; const el = eilutes(g, T.ep[cap.ep], PW - 130 - yw - sw, 2); el.forEach((e, i) => g.fillText(e, PW - 100, 6 + i * 24)); g.fillStyle = "#7a6250"; g.font = "700 18px " + FONT; g.fillText(T.epLaikas[cap.ep], PW - 100, 8 + el.length * 24); g.textAlign = "left"; }
      g.fillStyle = "#3a2414"; g.font = "800 33px " + FONT; eilutes(g, cap.t, PW - 110, 2).forEach((e, i) => g.fillText(e, 0, 72 + i * 36)); g.restore(); } }
  else {
    /* nusileidimo aikštelė */ g.save(); g.translate(480, 862); g.scale(1, 0.95); g.strokeStyle = "rgba(154,123,255,.75)"; g.lineWidth = 7; g.setLineDash([16, 12]); g.beginPath(); g.arc(0, 0, 104, 0, 7); g.stroke(); g.setLineDash([]); g.strokeStyle = "rgba(122,208,255,.8)"; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke(); g.restore(); }
  t.needsUpdate = true; }
for(const s of [-1, 1]){ const pg = grp(knyga, 1.9 * s, 0, 0); pg.rotation.z = -0.03 * s; const bl = mesh(rbox(3.76, 0.16, 5.2, 0.05), mat("#efe2c6"), pg, 0, 0, 0);
  const tex = ctex(PW, PH), top = mesh(new THREE.PlaneGeometry(3.62, 5.0).rotateX(-PI / 2), mat("#fff", { map: tex, roughness: 1 }), pg, 0, 0.083, 0, false); pusl.push({ tex, top }); }
pieskPusl(-1, null); pieskPusl(1, null);
/* verčiami lapai */
const lapai = []; { const lm = mat("#fff6e2", { roughness: 1, side: THREE.DoubleSide });
  for(let i = 0; i < 3; i++){ const g = new THREE.PlaneGeometry(3.6, 4.9, 8, 1).rotateX(-PI / 2); g.translate(1.8, 0, 0); const base = new Float32Array(g.attributes.position.count); for(let k = 0; k < base.length; k++) base[k] = g.attributes.position.getX(k);
    const m = mesh(g, lm, knyga, 0, 0, 0); m.visible = false; m.frustumCulled = false; lapai.push({ m, g, base, p: 0 }); } }
function lapas(L, p){ L.p = p; const pos = L.g.attributes.position, th = PI * p, bend = Math.sin(PI * p) * 0.9; for(let k = 0; k < L.base.length; k++){ const r = L.base[k], a = th + bend * Math.pow(r / 3.6, 2) * (p < 0.5 ? 1 : 1); pos.setX(k, r * Math.cos(a)); pos.setY(k, r * Math.sin(a) + 0.13); } pos.needsUpdate = true; L.g.computeVertexNormals(); L.m.visible = p > 0.001 && p < 0.999; }

/* ---------- scenų sluoksniai ---------- */
let SY = 1.15; const TS = mob ? 128 : 160, NSL = 6, NJUD = 3, gSl = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), gJud = new THREE.PlaneGeometry(1, 1);
const tuscia = ctex(4, 4);
function slMat(){ return new THREE.MeshStandardMaterial({ map: tuscia, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, emissive: 0xffffff, emissiveMap: tuscia, emissiveIntensity: 0.22 }); }
const scen = grp(knyga, 0, PY, 0), sl = [], jud = [];
for(let i = 0; i < NSL; i++){ const piv = grp(scen), m = mesh(gSl, slMat(), piv); m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tuscia, alphaTest: 0.5 }); piv.visible = false; sl.push({ piv, m, k: 0, d: null }); }
for(let i = 0; i < NJUD; i++){ const m = mesh(gJud, slMat(), scen); m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tuscia, alphaTest: 0.5 }); m.visible = false; jud.push({ m, d: null }); }
/* iškarpa su baltu popieriaus apvadu */
function iskarpa(w, h, draw, sk){ const S = sk || TS, cw = Math.round(w * S), ch = Math.round(h * S), a = document.createElement("canvas"); a.width = cw; a.height = ch; const g = a.getContext("2d"); g.scale(S / 100, S / 100); draw(g, w * 100, h * 100);
  return ctex(cw, ch, q => { const c = document.createElement("canvas"); c.width = cw; c.height = ch; const k = c.getContext("2d"), pad = S * 0.035; for(let i = 0; i < 14; i++){ const an = i / 14 * PI * 2; k.drawImage(a, Math.cos(an) * pad, Math.sin(an) * pad); } k.globalCompositeOperation = "source-in"; k.fillStyle = "#fffdf6"; k.fillRect(0, 0, cw, ch); q.drawImage(c, 0, 0); q.drawImage(a, 0, 0); }); }
const TEKS = new Map(), TEKS_MAX = mob ? 3 : 6;
function uzkrauk(ep){ let t = TEKS.get(ep); if(t){ TEKS.delete(ep); TEKS.set(ep, t); return t; } const d = SC.s[ep];
  t = { sl: d.sl.map(l => ({ tex: iskarpa(l.w, l.h, l.d), l })), jud: (d.jud || []).map(j => ({ tex: iskarpa(j.w, j.h, j.d, TS * 1.25), j })) }; TEKS.set(ep, t);
  if(TEKS.size > TEKS_MAX){ const sen = TEKS.keys().next().value; if(sen !== S.ep){ TEKS.get(sen).sl.concat(TEKS.get(sen).jud).forEach(x => x.tex.dispose()); TEKS.delete(sen); } }
  return t; }
function statykScena(ep){ const t = uzkrauk(ep); S.ep = ep;
  sl.forEach((s, i) => { const d = t.sl[i]; s.d = d ? d.l : null; s.piv.visible = false; s.k = 0; if(!d) return; s.m.material.map = s.m.material.emissiveMap = d.tex; s.m.customDepthMaterial.map = d.tex; s.m.material.needsUpdate = true; s.m.customDepthMaterial.needsUpdate = true; s.m.scale.set(d.l.w, d.l.h * SY, 1); s.piv.position.set(d.l.x || 0, (d.l.y || 0) * SY, d.l.z); });
  jud.forEach((s, i) => { const d = t.jud[i]; s.d = d ? d.j : null; s.m.visible = false; if(!d) return; s.m.material.map = s.m.material.emissiveMap = d.tex; s.m.customDepthMaterial.map = d.tex; s.m.material.needsUpdate = true; s.m.customDepthMaterial.needsUpdate = true; s.m.scale.set(d.j.w, d.j.h, 1); s.m.rotation.z = 0; }); }
function iskilimas(s, k){ s.k = k; s.piv.visible = k > 0.01; s.piv.rotation.x = -(1 - k) * 1.5; }

/* ---------- laiko kapsulė ---------- */
const KX = 2.55, KZ = 1.95, kap = grp(sc, KX, PY, KZ), kapV = grp(kap);
const zalv = mat("#ffc24a", { roughness: 0.32, metalness: 0.35, emissive: "#ff9a1f", emissiveIntensity: 0 }), var_ = mat("#c9772a", { roughness: 0.4, metalness: 0.35 }), tams = mat("#5a3518", { roughness: 0.8 });
let ekrT, lempM, gSv, zied = [], krump = [], pilotas, laikr, laikrR = [];
{ const R = 0.74, CY = 1.02;
  mesh(new THREE.SphereGeometry(R, 36, 18, 0, PI * 2, PI / 2, PI / 2), zalv, kapV, 0, CY, 0);
  mesh(new THREE.CircleGeometry(R * 0.97, 32).rotateX(-PI / 2), tams, kapV, 0, CY - 0.1, 0, false);
  mesh(new THREE.TorusGeometry(R, 0.075, 12, 40).rotateX(PI / 2), var_, kapV, 0, CY, 0);
  mesh(new THREE.TorusGeometry(R * 0.82, 0.05, 10, 36).rotateX(PI / 2), var_, kapV, 0, CY - 0.42, 0);
  for(let i = 0; i < 12; i++){ const a = i * PI / 6; mesh(new THREE.SphereGeometry(0.035, 8, 6), var_, kapV, Math.cos(a) * R * 0.99, CY - 0.16, Math.sin(a) * R * 0.99, false); }
  const lankas = new THREE.TorusGeometry(R, 0.045, 8, 32, PI); for(const ry of [0.5, 0.5 + PI / 2]) mesh(lankas, var_, kapV, 0, CY, 0).rotation.y = ry;
  mesh(new THREE.SphereGeometry(0.11, 14, 10), var_, kapV, 0, CY + R, 0); mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), var_, kapV, 0, CY + R + 0.2, 0);
  lempM = mat("#ff5a5a", { emissive: "#ff3030", emissiveIntensity: 0.7 }); mesh(new THREE.SphereGeometry(0.09, 14, 10), lempM, kapV, 0, CY + R + 0.42, 0);
  for(let i = 0; i < 3; i++){ const a = i * PI * 2 / 3 + PI / 2, k = mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.62, 8), var_, kapV, Math.cos(a) * 0.62, 0.3, Math.sin(a) * 0.62); k.rotation.z = -Math.cos(a) * 0.5; k.rotation.x = Math.sin(a) * 0.5; mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.06, 14), var_, kapV, Math.cos(a) * 0.76, 0.03, Math.sin(a) * 0.76); }
  /* metų ekranėlis priekyje */
  ekrT = ctex(256, 104); const ek = grp(kapV, 0, CY + 0.03, R + 0.1); ek.rotation.x = -0.85; mesh(rbox(0.74, 0.34, 0.08, 0.035), var_, ek, 0, 0, 0); mesh(new THREE.PlaneGeometry(0.64, 0.26), bas("#fff", { map: ekrT, toneMapped: false }), ek, 0, 0, 0.045, false);
  /* krumpliaračiai šonuose */
  const ks = new THREE.Shape(); for(let i = 0; i < 20; i++){ const a = i / 20 * PI * 2, r = i % 2 ? 0.2 : 0.15; ks[i ? "lineTo" : "moveTo"](Math.cos(a - 0.08) * r, Math.sin(a - 0.08) * r); ks.lineTo(Math.cos(a + 0.08) * r, Math.sin(a + 0.08) * r); } const kg = new THREE.ExtrudeGeometry(ks, { depth: 0.06, bevelEnabled: false });
  for(const s of [-1, 1]){ const k = mesh(kg, mat("#f0b840", { roughness: 0.35, metalness: 0.4 }), kapV, s * (R + 0.02), CY - 0.22, s > 0 ? 0.1 : -0.1); k.rotation.y = PI / 2; k.position.x -= s > 0 ? 0 : 0.06; krump.push(k); const k2 = mesh(kg, var_, kapV, s * (R - 0.04), CY - 0.5, s * 0.28); k2.rotation.y = PI / 2; k2.scale.setScalar(0.62); krump.push(k2); }
  /* pilotas */
  pilotas = PELE.make(THREE, { shirt: "#e8641f", stripe: "#ffd23f", shorts: "#3a2414", hat: "cap", hatC: "#8a5a2e", scarf: "#fff3d6" }); pilotas.scale.setScalar(1.0); pilotas.position.set(0, CY - 0.42, -0.05); pilotas.rotation.y = -0.25; kapV.add(pilotas);
  /* švytėjimas ir laiko žiedai */
  const sv = ctex(128, 128, g => { const q = g.createRadialGradient(64, 64, 2, 64, 64, 62); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.3, "rgba(255,236,160,.7)"); q.addColorStop(1, "rgba(255,200,80,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  gSv = new THREE.Sprite(new THREE.SpriteMaterial({ map: sv, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); gSv.position.set(0, CY, 0); gSv.scale.setScalar(4); kap.add(gSv);
  ["#9a7bff", "#7ad0ff", "#ffffff"].forEach((c, i) => { const z = mesh(new THREE.TorusGeometry(0.62 + i * 0.3, 0.035, 8, 48).rotateX(PI / 2), bas(c, { transparent: true, opacity: 0, depthWrite: false }), kap, 0, 0.5 - i * 0.16, 0, false); z.receiveShadow = false; zied.push(z); });
  /* laikrodžio ciferblatas už kapsulės: sukasi šuolio metu */
  laikr = grp(sc); laikr.visible = false; const lm = bas("#ffe9a8", { transparent: true, opacity: 0.9, depthWrite: false });
  mesh(new THREE.TorusGeometry(1.5, 0.04, 6, 48), lm, laikr, 0, 0, 0, false); for(let i = 0; i < 12; i++){ const a = i * PI / 6, b = mesh(new THREE.BoxGeometry(0.05, i % 3 ? 0.14 : 0.26, 0.02), lm, laikr, Math.sin(a) * 1.34, Math.cos(a) * 1.34, 0, false); b.rotation.z = -a; b.receiveShadow = false; }
  for(const [ilg, pl] of [[1.15, 0.07], [0.8, 0.1]]){ const r = grp(laikr); const h = mesh(new THREE.BoxGeometry(pl, ilg, 0.02), lm, r, 0, ilg / 2 - 0.1, 0, false); h.receiveShadow = false; laikrR.push(r); } }
function ekranas(tx){ const g = ekrT.userData.g; g.fillStyle = "#1c120a"; g.fillRect(0, 0, 256, 104); g.fillStyle = "#3a2414"; g.fillRect(6, 6, 244, 92); g.font = "900 " + (tx.length > 5 ? 50 : 66) + "px " + FONT; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffb52e"; g.shadowColor = "#ff8a1f"; g.shadowBlur = 12; g.fillText(tx, 128, 56); g.shadowBlur = 0; ekrT.needsUpdate = true; }
ekranas("----");

/* ---------- keleivis ---------- */
const KEL = { g: grp(sc, 1.2, PY, 2.2), m: null, mode: "idle", o: null };
KEL.g.visible = false;
const APR = [
  { shirt: "#19b5a5", stripe: "#ffd23f", shorts: "#3b5bdb", shoe: "#e5484d", hat: "beret", hatC: "#e5484d" }, { shirt: "#ff7fa8", stripe: "#fff", shorts: "#8f5fd0", shoe: "#fff", girl: true, hat: "beret", hatC: "#8f5fd0" },
  { shirt: "#5b8def", stripe: "#fff", shorts: "#2a3a6a", shoe: "#ffc13d", hat: "cap", hatC: "#2a3a6a" }, { shirt: "#7bd13a", stripe: "#fff", shorts: "#3a6a2a", shoe: "#e5484d", girl: true, hat: "beanie", hatC: "#ffc13d" },
  { shirt: "#ffb21a", stripe: "#e5484d", shorts: "#5a3518", shoe: "#3b5bdb", hat: "beanie", hatC: "#3b5bdb", scarf: "#e5484d" }, { shirt: "#b094ff", stripe: "#ffd23f", shorts: "#3a3550", shoe: "#19b5a5", girl: true, hat: "cap", hatC: "#ff7fa8" },
  { shirt: "#e5484d", stripe: "#fff", shorts: "#1f2a44", shoe: "#fff", hat: "cap", hatC: "#1f2a44" }, { shirt: "#3fc7d0", stripe: "#ff7fa8", shorts: "#e5484d", shoe: "#ffd23f", girl: true, hat: "beret", hatC: "#19b5a5", scarf: "#ffd23f" } ];
const REKV = { "senove": "vainikas", "viduramziai": "salmas", "ldk-kurimas": "karuna", "atradimai": "trikampe", "respublika": "karuna", "apsvieta": "trikampe", "pramone": "cilindras", "carine": "cilindras", "pirmasis-karas": "salmas", "tarpukaris": "cilindras", "antrasis-karas": "salmas", "sovietmetis": "", "saltasis-karas": "kosmosas", "atgimimas": "veliava", "siandiena": "veliava" };
function rekvizitas(m, tipas, girl){ const head = m.userData.rig.head, auks = mat("#f2c230", { roughness: 0.35, metalness: 0.4, emissive: "#6a4a00" }), add = (geo, mt, x, y, z) => mesh(geo, mt, head, x, y, z);
  if(tipas === "karuna"){ add(new THREE.CylinderGeometry(0.15, 0.14, 0.09, 16, 1, true), auks, 0, 0.25, 0).material.side = THREE.DoubleSide; for(let i = 0; i < 6; i++){ const a = i * PI / 3; add(new THREE.ConeGeometry(0.04, 0.11, 6), auks, Math.cos(a) * 0.145, 0.34, Math.sin(a) * 0.145); } add(new THREE.SphereGeometry(0.03, 8, 6), mat("#d7263d", { emissive: "#500" }), 0, 0.26, 0.15); }
  else if(tipas === "salmas"){ add(new THREE.SphereGeometry(0.225, 18, 10, 0, PI * 2, 0, PI / 2), mat("#9aa3ad", { roughness: 0.4, metalness: 0.5 }), 0, 0.08, 0).scale.set(1.06, 0.95, 1.04); add(new THREE.CylinderGeometry(0.25, 0.26, 0.03, 20), mat("#7a838d", { roughness: 0.4, metalness: 0.5 }), 0, 0.09, 0); }
  else if(tipas === "cilindras" && !girl){ const j = mat("#2a2a33"); add(new THREE.CylinderGeometry(0.14, 0.13, 0.26, 18), j, 0, 0.33, 0); add(new THREE.CylinderGeometry(0.23, 0.23, 0.025, 20), j, 0, 0.21, 0); add(new THREE.CylinderGeometry(0.135, 0.135, 0.05, 18), mat("#c1272d"), 0, 0.25, 0); }
  else if(tipas === "trikampe"){ const j = mat("#2a2a33"); const k = add(new THREE.ConeGeometry(0.27, 0.12, 3), j, 0, 0.25, 0); k.scale.set(1, 1, 0.9); k.rotation.y = PI; add(new THREE.TorusGeometry(0.2, 0.022, 6, 3), auks, 0, 0.21, 0).rotation.set(PI / 2, 0, PI / 2); }
  else if(tipas === "vainikas"){ const z = mat("#4f9f55", { emissive: "#0a2a0a" }); for(let i = 0; i < 9; i++){ const a = -PI * 0.1 + i * PI * 1.2 / 8, l = add(new THREE.SphereGeometry(0.045, 8, 6), z, Math.cos(a) * 0.2, 0.15, -Math.sin(a) * 0.19); l.scale.set(1, 0.5, 1.6); l.rotation.y = a; } }
  else if(tipas === "kosmosas"){ add(new THREE.SphereGeometry(0.33, 20, 14), new THREE.MeshStandardMaterial({ color: "#dff4ff", transparent: true, opacity: 0.32, roughness: 0.1, metalness: 0.2, depthWrite: false }), 0, 0.03, 0.03).castShadow = false; add(new THREE.TorusGeometry(0.2, 0.04, 8, 20), mat("#e6e9f2"), 0, -0.22, 0).rotation.x = PI / 2; }
  else if(tipas === "veliava"){ const st = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), mat("#8a5a2e"), m, 0.27, 0.62, 0.05); ["#fdb913", "#006a44", "#c1272d"].forEach((c, i) => mesh(new THREE.BoxGeometry(0.3, 0.065, 0.01), mat(c, { emissive: c, emissiveIntensity: 0.25 }), st, 0.16, 0.31 - i * 0.065, 0)); } }
function naujasKeleivis(nr, ep){ if(KEL.m){ KEL.g.remove(KEL.m); KEL.m.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); }); }
  const o = APR[nr % APR.length]; KEL.o = o; KEL.m = PELE.make(THREE, o); KEL.m.scale.setScalar(0.95); KEL.m.traverse(x => { if(x.isMesh) x.castShadow = true; }); const rk = REKV[ep]; if(rk) rekvizitas(KEL.m, rk, o.girl); KEL.g.add(KEL.m); KEL.g.position.set(1.2, PY, 2.2); KEL.g.rotation.y = 0.25; KEL.mode = "idle"; }
function avataras(o){ const c = o.shirt, h = o.hatC; return `<svg viewBox="0 0 56 56"><circle cx="28" cy="62" r="24" fill="${c}"/><circle cx="12" cy="17" r="10" fill="#c9cfdb"/><circle cx="44" cy="17" r="10" fill="#c9cfdb"/><circle cx="12" cy="17" r="6" fill="#f4a6b7"/><circle cx="44" cy="17" r="6" fill="#f4a6b7"/><ellipse cx="28" cy="30" rx="15.500" ry="14" fill="#d6dbe5"/><path d="M13 22q15-16 30 0q-15-7-30 0z" fill="${h}"/><circle cx="22" cy="29" r="2.600" fill="#23262f"/><circle cx="34" cy="29" r="2.600" fill="#23262f"/><circle cx="28" cy="35" r="2.400" fill="#f4a6b7"/><path d="M23.500 38.500q4.500 4 9 0" stroke="#23262f" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg>`; }

/* ---------- efektai: kibirkštys, dūmai, konfeti ---------- */
const zvT = ctex(96, 96, q => { q.translate(48, 48); q.fillStyle = "#fff"; q.beginPath(); for(let i = 0; i < 8; i++){ const an = i * PI / 4, r2 = i % 2 ? 7 : 46; q.lineTo(Math.cos(an) * r2, Math.sin(an) * r2); } q.fill(); });
const dmT = ctex(64, 64, g => { const q = g.createRadialGradient(32, 32, 2, 32, 32, 30); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
const NKIB = 40, kib = []; for(let i = 0; i < NKIB; i++){ const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zvT, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; sc.add(s); kib.push({ s, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, T: 1, dyd: 0.3, g: 0, dum: false }); }
let kibI = 0; const SPK = ["#ffffff", "#ffe08a", "#7ad0ff", "#c9b0ff", "#ffb347"].map(c => new THREE.Color(c)), PILK = new THREE.Color("#6f6a66");
function kibirkstis(x, y, z, greit, dyd, dumas, aukst){ const k = kib[kibI++ % NKIB], a = rnd() * PI * 2, b = rnd() * PI - PI / 2; k.x = x; k.y = y; k.z = z; k.vx = Math.cos(a) * Math.cos(b) * greit; k.vy = dumas ? 0.9 + rnd() * 0.7 : Math.sin(b) * greit + (aukst || 0); k.vz = Math.sin(a) * Math.cos(b) * greit; k.t = 0; k.T = dumas ? 1.3 : 0.6 + rnd() * 0.6; k.dyd = dyd * (0.6 + rnd() * 0.8); k.g = dumas ? 0 : 2.2; k.dum = !!dumas;
  k.s.material.map = dumas ? dmT : zvT; k.s.material.color.copy(dumas ? PILK : SPK[Math.floor(rnd() * SPK.length)]); k.s.material.blending = dumas ? THREE.NormalBlending : THREE.AdditiveBlending; k.s.visible = true; }
function pliupsnis(x, y, z, n, greit, dyd){ for(let i = 0; i < n; i++) kibirkstis(x, y, z, greit * (0.4 + rnd() * 0.8), dyd, false, 1.2); }
const NKONF = 70, konf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.18), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NKONF), KF = new Float32Array(NKONF * 9), dm = new THREE.Object3D(); let konfT = 9;
{ const cc = ["#d7263d", "#f2b01e", "#2f6fb5", "#2e9e5b", "#ffffff", "#ff7fa8", "#8f5fd0"]; const c = new THREE.Color(); for(let i = 0; i < NKONF; i++){ konf.setColorAt(i, c.set(cc[i % cc.length])); } konf.visible = false; konf.frustumCulled = false; sc.add(konf); }
function konfeti(){ konfT = 0; konf.visible = true; for(let i = 0; i < NKONF; i++){ const o = i * 9; KF[o] = (rnd() - 0.5) * 5.6; KF[o + 1] = 3.6 + rnd() * 2.6; KF[o + 2] = -1.6 + rnd() * 3; KF[o + 3] = (rnd() - 0.5) * 1.2; KF[o + 4] = -(0.8 + rnd() * 1.4); KF[o + 5] = (rnd() - 0.5) * 0.6; KF[o + 6] = rnd() * 6; KF[o + 7] = rnd() * 6; KF[o + 8] = 3 + rnd() * 5; } }

/* ---------- animacijos ---------- */
const tw = []; function anim(d, fn, del, e){ return new Promise(res => tw.push({ t: -(del || 0), d, fn, res, e: e || sm })); }
const lauk = s => anim(s, () => {});
const J = { krat: 0, svyt: 0, suk: 0, zied: 0, laikr: 0, kyl: 0, kamK: 0 };       /* šuolio būsena */

/* ---------- kamera ---------- */
let EL = 0.5; const PTS = [[-4.1, -0.3, 2.95], [4.1, -0.3, 2.95], [-4.1, 0, -2.85], [4.1, 0, -2.85], [-3.1, 4.75, -2.3], [3.1, 4.75, -2.3], [3.4, 2.5, 2.3], [-3.3, 1.2, 0.8]], v3 = new THREE.Vector3();
const K = { d: 26, ty: 1.4, td: 26, tty: 1.4, F: { x: 0, y: 0, w: 100, h: 100 }, tF: { x: 0, y: 0, w: 100, h: 100 } }; let VW = 0, VH = 0;
function talpink(fw, fh){ const kf = clamp((fw / fh - 0.7) / 0.6, 0, 1); EL = lerp(0.72, 0.5, kf); const sy = lerp(1.38, 1.12, kf); if(Math.abs(sy - SY) > 0.01){ SY = sy; sl.forEach(s => { if(s.d){ s.m.scale.y = s.d.h * SY; s.piv.position.y = (s.d.y || 0) * SY; } }); } PTS[4][1] = PTS[5][1] = 4.6 * SY; kamF.aspect = fw / fh; kamF.updateProjectionMatrix(); let d = 26, ty = 1.4; const tg = Math.tan(kamF.fov * PI / 360);
  for(let it = 0; it < 14; it++){ kamF.position.set(0, ty + Math.sin(EL) * d, Math.cos(EL) * d); kamF.lookAt(0, ty, 0); kamF.updateMatrixWorld(); let a = 1e9, b = -1e9, c = 1e9, e = -1e9;
    PTS.forEach(p => { v3.set(p[0], p[1], p[2]).project(kamF); a = Math.min(a, v3.x); b = Math.max(b, v3.x); c = Math.min(c, v3.y); e = Math.max(e, v3.y); });
    const s = Math.max(Math.max(-a, b) / 0.97, (e - c) / 2 / 0.95); d *= lerp(1, s, 0.9); ty += (c + e) / 2 * d * tg / Math.cos(EL) * 0.9; }
  return { d, ty }; }
function kamStatyk(){ const F = K.F; kam.aspect = F.w / F.h; kam.setViewOffset(F.w, F.h, -F.x, -F.y, VW, VH); const kr = J.krat * 0.05;
  kam.position.set(Math.sin(S.t * 71) * kr, K.ty + Math.sin(EL) * K.d + Math.sin(S.t * 93) * kr, Math.cos(EL) * K.d * (1 - J.kamK * 0.06)); kam.lookAt(0, K.ty, 0); }
function dydis(staiga){ if($("zaid").hidden) return; VW = cv.clientWidth || innerWidth; VH = cv.clientHeight || innerHeight; R3.setSize(VW, VH, false);
  const son = $("son").getBoundingClientRect(), tF = K.tF;
  if(son.width < VW - 40){ tF.x = 12; tF.y = 12; tF.w = Math.max(200, son.left - 30); tF.h = VH - 24; }
  else { const uk = $("uk"), virs = uk.offsetTop + uk.offsetHeight + 14, apac = $("apac").offsetTop - 4; tF.x = 3; tF.w = VW - 6; tF.y = virs; tF.h = Math.max(120, apac - virs); }
  const f = talpink(tF.w, tF.h); K.td = f.d; K.tty = f.ty; if(staiga){ K.d = f.d; K.ty = f.ty; Object.assign(K.F, tF); } kamStatyk(); }
addEventListener("resize", () => dydis(true));

/* ---------- būsena ---------- */
const S = { st: "meniu", t: 0, mid: "senove", tr: [], k: 0, u: null, band: 0, maxB: 3, tsk: 0, rez: [], uzr: true, zet: 0, ep: null, nauji: 0, sel: [], pask: 0 };
let C = store();
const D = { rez: "metai", sk: [1, 0, 0, 0], pr: false, am: 15, kur: 0, n: 4 };
const PRADZ = { senove: [1000, 10], naujieji: [1600, 17], xix: [1850, 19], xx1: [1930, 20], xx2: [1970, 20], visa: [1500, 15] };

/* ---------- kadras ---------- */
let ciklas = false, pask = 0;
function kadras(now){ const dt = Math.min(0.05, (now - pask) / 1000) * (S.gr || 1); pask = now; if(S.st === "meniu"){ ciklas = false; return; } requestAnimationFrame(kadras); S.t += dt; const t = S.t;
  for(let i = tw.length - 1; i >= 0; i--){ const a = tw[i]; a.t += dt; if(a.t < 0) continue; const k = a.d <= 0 ? 1 : clamp(a.t / a.d, 0, 1); a.fn(a.e(k)); if(k >= 1){ tw.splice(i, 1); a.res(); } }
  /* sluoksniai: lengvas popieriaus virpėjimas, bangos */
  sl.forEach((s, i) => { if(!s.d || s.k < 0.99) return; s.piv.rotation.x = Math.sin(t * 0.9 + i * 1.3) * 0.012; if(s.d.a === "banga"){ s.piv.position.y = (s.d.y || 0) * SY + Math.sin(t * 1.5) * 0.035; s.piv.rotation.z = Math.sin(t * 1.1) * 0.012; } });
  const isk = sl[0].k; jud.forEach(o => { const j = o.d; if(!j){ o.m.visible = false; return; } o.m.visible = isk > 0.6; const m = o.m, f = (t / (j.T || 10)) % 1; let x = lerp(j.x0, j.x1, f), y = j.y * SY, s = 1;
    if(j.suk) m.rotation.z -= dt * j.suk; if(j.bang) y += Math.sin(t * 2.2) * j.bang; if(j.kyla){ y += f * j.kyla; s = f < 0.15 ? f / 0.15 : f > 0.75 ? Math.max(0, (1 - f) / 0.25) : 1; s *= 0.5 + f * 0.7; } else if(j.x0 !== j.x1){ s = f < 0.06 ? f / 0.06 : f > 0.94 ? (1 - f) / 0.06 : 1; }
    s *= sm(clamp((isk - 0.6) / 0.4, 0, 1)); m.position.set(x, y, j.z); m.scale.set(j.w * s * (j.x1 < j.x0 && !j.kyla ? 1 : 1), j.h * s, 1); });
  /* kapsulė */
  const kr = J.krat; kapV.position.set(Math.sin(t * 61) * kr * 0.05, J.kyl + Math.sin(t * 2) * 0.015 + Math.abs(Math.sin(t * 47)) * kr * 0.05, Math.sin(t * 53) * kr * 0.04); kapV.rotation.y += dt * J.suk; kapV.rotation.z = Math.sin(t * 39) * kr * 0.06;
  krump.forEach((k, i) => { k.rotation.z += dt * (i % 2 ? -1 : 1) * (1.2 + J.svyt * 14); }); lempM.emissiveIntensity = 0.6 + Math.sin(t * (4 + J.svyt * 22)) * 0.4 + J.svyt * 1.5; zalv.emissiveIntensity = J.svyt * 0.55;
  gSv.material.opacity = J.svyt * 0.85; gSv.scale.setScalar(3 + J.svyt * 3.5 + Math.sin(t * 20) * 0.3 * J.svyt); gSv.position.y = 1.02 + J.kyl;
  zied.forEach((z, i) => { z.material.opacity = J.zied * (0.9 - i * 0.2); z.rotation.y = t * (3 + i) * (i % 2 ? -1 : 1); z.scale.setScalar(1 + Math.sin(t * 6 + i) * 0.08 * J.zied); z.position.y = 0.5 - i * 0.16 + J.kyl * 0.5; });
  if(J.laikr > 0.01){ laikr.visible = true; laikr.position.set(KX, PY + 1.1 + J.kyl, KZ - 0.3); laikr.quaternion.copy(kam.quaternion); laikr.scale.setScalar(J.laikr * 1.25); laikrR[0].rotation.z = -t * 14; laikrR[1].rotation.z = -t * 3.1; laikr.children[0].material.opacity = Math.min(1, J.laikr) * 0.9; } else laikr.visible = false;
  if(J.svyt > 0.3 && rnd() < 0.6) kibirkstis(KX + (rnd() - 0.5), PY + 0.6 + J.kyl + rnd() * 1.2, KZ + (rnd() - 0.5), 1.6, 0.34, false, 0.6);
  PELE.animate(pilotas, J.svyt > 0.2 ? "push" : S.pilD > t ? "cheer" : "idle", t); if(KEL.m && KEL.g.visible) PELE.animate(KEL.m, KEL.mode, t + 0.7);
  if(KEL.m && KEL.mode === "ne"){ PELE.animate(KEL.m, "idle", t); KEL.m.userData.rig.head.rotation.y = Math.sin(t * 9) * 0.5; }
  /* kibirkštys */
  for(let i = 0; i < NKIB; i++){ const k = kib[i]; if(!k.s.visible) continue; k.t += dt; const f = k.t / k.T; if(f >= 1){ k.s.visible = false; continue; } k.vy -= k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.s.position.set(k.x, k.y, k.z); const d = k.dum ? k.dyd * (0.6 + f * 1.4) : k.dyd * (1 - f * 0.6); k.s.scale.set(d, d, 1); k.s.material.opacity = k.dum ? 0.55 * (1 - f) : 1 - f * f; k.s.material.rotation = k.dum ? 0 : t * 3 + i; }
  if(konf.visible){ konfT += dt; if(konfT > 3.2) konf.visible = false; else { for(let i = 0; i < NKONF; i++){ const o = i * 9; KF[o] += KF[o + 3] * dt; KF[o + 1] += KF[o + 4] * dt; KF[o + 2] += KF[o + 5] * dt; KF[o + 6] += KF[o + 8] * dt; dm.position.set(KF[o] + Math.sin(konfT * 3 + i) * 0.15, Math.max(PY + 0.02, KF[o + 1]), KF[o + 2]); dm.rotation.set(KF[o + 6], KF[o + 7] + konfT * 2, KF[o + 6] * 0.7); dm.scale.setScalar(konfT > 2.6 ? Math.max(0.01, (3.2 - konfT) / 0.6) : 1); dm.updateMatrix(); konf.setMatrixAt(i, dm.matrix); } konf.instanceMatrix.needsUpdate = true; } }
  /* kamera seka laisvą ekrano plotą */
  const q = Math.min(1, dt * 7), F = K.F, tF = K.tF; K.d = lerp(K.d, K.td, q); K.ty = lerp(K.ty, K.tty, q); F.x = lerp(F.x, tF.x, q); F.y = lerp(F.y, tF.y, q); F.w = lerp(F.w, tF.w, q); F.h = lerp(F.h, tF.h, q); kamStatyk();
  R3.render(sc, kam); }
function paleisk(){ if(!ciklas){ ciklas = true; pask = performance.now(); requestAnimationFrame(kadras); } }
document.addEventListener("visibilitychange", () => { pask = performance.now(); });

/* ---------- scenos veiksmai ---------- */
function sulenk(d){ return Promise.all(sl.map((s, i) => s.d && s.k > 0 ? anim(d || 0.28, k => iskilimas(s, 1 - k), (sl.length - i) * 0.025, eIn) : null)); }
function iskelk(){ return Promise.all(sl.map((s, i) => s.d ? anim(0.55, k => iskilimas(s, k), i * 0.11, eBack).then(() => { if(i % 2 === 0) MK.sfx.hop(i); }) : null)); }
function verskLapus(){ return Promise.all(lapai.map((L, i) => anim(0.5, k => lapas(L, k), i * 0.11, sm))); }
function keleivisI(vid){ /* įšoka į kapsulę arba iššoka */ const g = KEL.g, x0 = 1.2, z0 = 2.2; KEL.g.visible = true; return anim(0.34, k => { const f = vid ? k : 1 - k; g.position.set(lerp(x0, KX, f), PY + Math.sin(f * PI) * 0.9 + f * 0.5, lerp(z0, KZ, f)); g.scale.setScalar(1 - f * 0.75); if(k >= 1 && vid) g.visible = false; }, 0, sm); }
/* šuolis per laiką: kapsulė dreba ir švyti, senoji scena susilanksto, verčiasi lapai, iškyla nauja scena */
async function suolis(ep, cap, zet){ const z = S.zet; $("zaid").classList.add("sok"); MK.sfx.vroom();
  await keleivisI(true); if(z !== S.zet) return;
  anim(0.5, k => { J.krat = k; J.svyt = k; J.zied = k; J.laikr = k; });
  await lauk(0.45); if(z !== S.zet) return; MK.sfx.whoosh();
  sulenk(); anim(0.55, k => { J.kyl = k * 1.7; J.suk = k * 16; J.kamK = k; }, 0, eOut);
  await lauk(0.3); if(z !== S.zet) return; const b = $("blyksnis"); b.classList.remove("r"); void b.offsetWidth; b.classList.add("r");
  await lauk(0.12); if(z !== S.zet) return;
  const v = verskLapus(); await lauk(0.3); if(z !== S.zet) return; statykScena(ep); cap.ep = ep; pieskPusl(-1, cap); await v; if(z !== S.zet) return; lapai.forEach(L => lapas(L, 0));
  const isk = iskelk(); anim(0.4, k => { J.svyt = 1 - k; J.krat = 1 - k; J.laikr = 1 - k; J.suk = (1 - k) * 16; J.kamK = 1 - k; });
  await lauk(0.35); if(z !== S.zet) return; await anim(0.42, k => { J.kyl = 1.7 * (1 - k); }, 0, k => { const n = 7.5625, d = 2.75; return k < 1 / d ? n * k * k : k < 2 / d ? n * (k -= 1.5 / d) * k + 0.75 : k < 2.5 / d ? n * (k -= 2.25 / d) * k + 0.9375 : n * (k -= 2.625 / d) * k + 0.984375; });
  if(z !== S.zet) return; kapV.rotation.y = 0; J.suk = 0; pliupsnis(KX, PY + 0.3, KZ, 14, 2.6, 0.4); MK.sfx.dig(); anim(0.6, k => { J.zied = 1 - k; });
  await isk; if(z !== S.zet) return; $("zaid").classList.remove("sok"); await keleivisI(false); }
async function kosulys(){ MK.sfx.bad(); anim(0.5, k => { J.krat = Math.sin(k * PI); }); for(let i = 0; i < 7; i++){ kibirkstis(KX + (rnd() - 0.5) * 0.8, PY + 1.1 + rnd() * 0.6, KZ + 0.2, 0.3, 0.9, true); } KEL.mode = "ne"; await lauk(0.55); KEL.mode = "idle"; }
function dziaugsmas(){ KEL.mode = "cheer"; S.pilD = S.t + 1.6; konfeti(); pliupsnis(0, 3.4, -0.5, 16, 3.2, 0.5); MK.sfx.good(); }
/* scena iš karto (meniu paveikslėliui ir bandymams) */
function rodyk(ep, cap){ statykScena(ep); sl.forEach(s => { if(s.d) iskilimas(s, 1); }); pieskPusl(-1, cap ? Object.assign({ ep }, cap) : null); }

/* ---------- laiko juosta skyde ---------- */
const TLR = { a: 0, b: 2000 };
function tlX(y){ return clamp((y - TLR.a) / (TLR.b - TLR.a) * 100, 0, 100); }
function tlKurk(){ const ev = U.ivykiai(S.mid), ys = ev.map(e => e.y), a0 = Math.min.apply(null, ys), b0 = Math.max.apply(null, ys), sp = b0 - a0, zing = [10, 20, 25, 50, 100, 200, 250, 500, 1000].find(z => sp / z <= (a0 < 0 ? 4 : 7)) || 1000;
  TLR.a = Math.floor(a0 / zing) * zing; TLR.b = Math.ceil(b0 + sp * 0.04); let h = ""; for(let y = TLR.a; y <= TLR.b; y += zing) h += `<i style="left:${tlX(y)}%"></i><s style="left:${tlX(y)}%"${y === TLR.a ? ' class="k"' : ""}>${y < 0 ? -y + " " + Z.prKr : y === 0 ? "1" : y}</s>`;
  $("tl").innerHTML = h + `<div class="et" id="tlE"></div><div class="rod" id="tlR"></div>`; }
function tlRod(){ if($("tl").hidden) return; const v = D.rez === "amzius" ? amzVid(D.am * (D.pr ? -1 : 1)) : dVal(), x = tlX(v || 1), e = $("tlE"); $("tlR").style.left = x + "%"; e.style.left = clamp(x, 9, 91) + "%"; e.textContent = U.amziusT(D.rez === "amzius" ? D.am * (D.pr ? -1 : 1) : U.amzius(v || 1)); }
function tlZyma(y, ger){ if($("tl").hidden) return; const m = document.createElement("div"); m.className = "m" + (ger ? " g" : ""); m.style.left = tlX(y) + "%"; $("tl").appendChild(m); }
const amzVid = a => a > 0 ? a * 100 - 50 : a * 100 + 50;

/* ---------- metų laikrodis ---------- */
function dVal(){ if(D.rez === "amzius") return D.am * (D.pr ? -1 : 1); const v = D.sk.slice(4 - D.n).reduce((a, b) => a * 10 + b, 0); return D.rez === "metai" && D.pr ? -v : v; }
function dPiesk(){ const r = $("rat"); r.className = "rat" + (D.rez === "amzius" ? " am" : ""); let h = "";
  if(D.rez === "amzius") h = `<div class="sk" data-i="0"><button type="button" class="au" aria-label="+">▲</button><div class="lg"><b id="dg0"></b></div><button type="button" class="zm" aria-label="−">▼</button></div><span class="vn">a.</span>`;
  else { for(let i = 4 - D.n; i < 4; i++) h += `<div class="sk" data-i="${i}"><button type="button" class="au" aria-label="+">▲</button><div class="lg"><b id="dg${i}"></b></div><button type="button" class="zm" aria-label="−">▼</button></div>`; if(D.rez === "skaicius") h += `<span class="vn">${Z.metu}</span>`; }
  const bc = S.u.bc && D.rez !== "skaicius"; if(bc) h += `<button type="button" class="prk" id="bPr"></button>`; r.classList.toggle("bc", bc); r.innerHTML = h; dAtn(); }
function dAtn(i, kr){ if(D.rez === "amzius"){ const b = $("dg0"); b.textContent = U.romen(D.am); if(kr){ b.className = ""; void b.offsetWidth; b.className = kr > 0 ? "au" : "zm2"; } }
  else for(let k = 4 - D.n; k < 4; k++){ const b = $("dg" + k); b.textContent = D.sk[k]; if(k === i && kr){ b.className = ""; void b.offsetWidth; b.className = kr > 0 ? "au" : "zm2"; } b.parentNode.parentNode.classList.toggle("zym", !mob && k === D.kur); }
  const p = $("bPr"); if(p){ p.textContent = D.pr ? Z.prKr : Z.poKr; p.classList.toggle("on", D.pr); }
  const v = dVal(); ekranas(D.rez === "amzius" ? U.romen(D.am) : D.rez === "skaicius" ? String(v) : String(Math.abs(v)).padStart(4, "0")); tlRod(); $("kurP").textContent = ""; }
function dKeisk(i, kr){ if(S.uzr) return; if(D.rez === "amzius") D.am = clamp(D.am + kr, 1, 21); else { D.sk[i] = (D.sk[i] + kr + 10) % 10; D.kur = i; } MK.sfx.tap(); dAtn(i, kr); }
{ const r = $("rat"); let brk = null;
  r.addEventListener("click", e => { const b = e.target.closest("button"); if(!b) return; if(b.id === "bPr"){ if(S.uzr) return; D.pr = !D.pr; MK.sfx.tap(); dAtn(); return; } if(brk && brk.jud) return; const s = b.closest(".sk"); if(s) dKeisk(+s.dataset.i, b.classList.contains("au") ? 1 : -1); });
  r.addEventListener("pointerdown", e => { const s = e.target.closest(".sk"); if(!s) return; brk = { i: +s.dataset.i, y: e.clientY, jud: false, id: e.pointerId }; });
  addEventListener("pointermove", e => { if(!brk || e.pointerId !== brk.id) return; const dy = e.clientY - brk.y; if(Math.abs(dy) >= 18){ brk.jud = true; dKeisk(brk.i, dy < 0 ? 1 : -1); brk.y = e.clientY; } });
  const gal = () => { if(brk){ const b = brk; setTimeout(() => { if(brk === b) brk = null; }, 60); } }; addEventListener("pointerup", gal); addEventListener("pointercancel", gal); }

/* ---------- užduoties rodymas ---------- */
function kuras(){ let h = ""; for(let i = 0; i < S.maxB; i++) h += `<i class="${i < S.maxB - S.band ? "" : "n"}"></i>`; $("kurI").innerHTML = h; }
function taskeliai(){ $("zm").innerHTML = S.tr.map((u, i) => `<i class="${i < S.rez.length ? "g" + S.rez[i] : i === S.k ? "c" : ""}"></i>`).join(""); $("tsk").textContent = S.tsk; }
function rodykUzd(){ const u = S.u = S.tr[S.k]; S.band = 0; S.sel = []; S.maxB = u.ivestis === "pasirink" ? (u.var.length > 2 ? 2 : 1) : 3;
  $("ukS").textContent = fmt(Z.keleivis, { k: S.k + 1, n: S.tr.length }) + " · " + T.u.tip[u.tip]; $("ukQ").textContent = "„" + u.q + "“"; $("ukH").textContent = u.nur; $("ukA").innerHTML = avataras(KEL.o);
  const dial = u.ivestis === "metai" || u.ivestis === "amzius" || u.ivestis === "skaicius"; $("ivM").hidden = !dial; $("ivP").hidden = dial; $("bSu2").hidden = u.ivestis !== "eile"; $("tl").hidden = !(u.ivestis === "metai" || u.ivestis === "amzius");
  /* kontekstas: įvykiai, apie kuriuos klausiama */
  const kt = $("kont"); kt.hidden = !(u.tip === "skirt" || u.tip === "tarp"); if(u.tip === "skirt") kt.innerHTML = u.var.map((v, i) => `<div><u>${"AB"[i]}</u>${esc(v.t)}</div>`).join(""); else if(u.tip === "tarp") kt.innerHTML = `<div><u>${esc(u.rib[0].at.replace(" m.", ""))}</u>${esc(u.rib[0].t)}</div><div class="tp">▼ ? ▼</div><div><u>${esc(u.rib[1].at.replace(" m.", ""))}</u>${esc(u.rib[1].t)}</div>`;
  if(dial){ D.rez = u.ivestis; D.n = u.ivestis === "skaicius" ? 3 : 4; if(u.ivestis === "skaicius"){ D.sk = [0, 0, 1, 0]; D.kur = 1; } else { if(S.metai) D.sk = S.metai.slice(); D.kur = 0; } if(!u.bc) D.pr = false; if(u.ivestis === "metai") tlNauj(); dPiesk(); if(u.ivestis === "amzius") tlNauj(); tlRod(); }
  else { const p = $("ivP"); p.className = "var" + (u.tip === "desimt" ? " d2" : ""); p.innerHTML = u.var.map((v, i) => `<button type="button" data-i="${i}">${u.tip === "desimt" ? "" : `<u>${u.ivestis === "eile" ? "·" : "ABCD"[i]}</u>`}<span>${esc(v.t)}</span><small></small></button>`).join(""); ekranas("????"); eileAtn(); }
  $("kurT").textContent = Z.kuras; $("kurP").textContent = ""; kuras(); taskeliai(); }
function tlNauj(){ $("tl").querySelectorAll(".m").forEach(m => m.remove()); }
function eileAtn(){ if(S.u.ivestis !== "eile") return; const n = S.u.var.length; [...$("ivP").children].forEach((b, i) => { const k = S.sel.indexOf(i); b.querySelector("u").textContent = k >= 0 ? k + 1 : "·"; b.classList.toggle("pas", k >= 0 && !b.classList.contains("ok")); });
  const kiek = S.sel.filter(x => x != null).length; $("bSu2").disabled = kiek < n; }
async function ateina(){ naujasKeleivis(S.k + S.pask, S.tr[S.k].ep); KEL.g.visible = true; KEL.g.scale.setScalar(0.01); rodykUzd(); $("uk").classList.remove("sl"); $("skyd").classList.remove("sl"); $("skyd").hidden = false; $("rez").hidden = true; dydis(); MK.sfx.hop(3);
  pliupsnis(1.2, PY + 0.6, 2.2, 8, 1.6, 0.3); await anim(0.4, k => KEL.g.scale.setScalar(Math.max(0.01, k)), 0, eBack); S.uzr = false; $("skyd").classList.remove("uzr"); }

/* ---------- atsakymai ---------- */
function uzrakink(){ S.uzr = true; $("skyd").classList.add("uzr"); }
function atrakink(){ S.uzr = false; $("skyd").classList.remove("uzr"); }
function capGeras(){ const u = S.u; return { y: U.metaiT(u.y), t: u.pav || u.vald }; }
function rodykRez(o){ const rk = $("rk"); rk.className = "rk" + (o.ok ? " ok" : ""); $("rzT").textContent = o.tit; $("rzG").textContent = o.tsk || ""; $("rzG").hidden = !o.tsk; const tv = x => String(x || "").replace(/\.(<\/b>)?\.+/g, ".$1"); $("rzP").innerHTML = tv(o.pa); $("rzP").hidden = !o.pa;
  $("rzU").hidden = !o.uz; $("rzUS").textContent = Z.uzuomina; $("rzUT").innerHTML = tv(o.uz); $("rzF").hidden = !o.f; $("rzFS").textContent = Z.faktas; $("rzFT").textContent = o.f || ""; const b = $("rzB"); b.textContent = o.btn; b.className = "mk-btn" + (o.ok ? "" : " alt"); b.onclick = () => { MK.sfx.tap(); b.onclick = null; o.fn(); };
  $("skyd").hidden = true; $("rez").hidden = false; rk.style.animation = "none"; void rk.offsetWidth; rk.style.animation = ""; dydis(); if(!mob) setTimeout(() => b.focus({ preventScroll: true }), 50); }
function baikUzd(tsk){ const u = S.u; S.rez.push(tsk); S.tsk += tsk; C = store(); u.ev.forEach(id => { C.seen[id] = (C.seen[id] || 0) + 1; }); C.seen["t:" + u.key] = (C.seen["t:" + u.key] || 0) + 1;
  if(tsk > 0) u.rink.forEach(id => { if(!C.rink[id]){ C.rink[id] = 1; S.nauji++; } }); MK.set(GAME, C); taskeliai(); }
function pavyko(){ const u = S.u, tsk = Math.max(1, 4 - S.band); baikUzd(tsk); dziaugsmas(); const pask = S.k === S.tr.length - 1;
  rodykRez({ ok: true, tit: MK.pick(Z.teisingai), tsk: "+" + tsk, pa: esc(u.pa), f: u.f, btn: pask ? Z.pabaiga : Z.toliau, fn: toliau }); }
async function nepavyko(jauVietoje){ const u = S.u, z = S.zet; if(!jauVietoje){ await suolis(u.ep, capGeras()); if(z !== S.zet) return; } baikUzd(0); KEL.mode = "idle"; MK.sfx.beep();
  const ats = u.ivestis === "metai" ? U.metaiT(u.ats) : u.ivestis === "amzius" ? U.amziusT(u.ats) : u.ivestis === "skaicius" ? u.ats + " " + U.metuZodis(u.ats, 0) : u.ivestis === "pasirink" ? u.var[u.ats].t : "";
  rodykRez({ ok: false, tit: Z.nepavyko, pa: (ats ? fmt(Z.teisAts, { a: "<b>" + esc(ats) + "</b>" }).replace(/\.\.$/, ".") + " " : "") + esc(u.pa) + " <i>" + Z.autopilotas + "</i>", f: u.f, btn: S.k === S.tr.length - 1 ? Z.pabaiga : Z.toliau, fn: toliau }); }
function toliau(){ S.k++; uzrakink(); $("rez").hidden = true; $("skyd").hidden = false; $("skyd").classList.add("sl"); $("uk").classList.add("sl"); dydis(); const z = S.zet;
  anim(0.25, k => KEL.g.scale.setScalar(Math.max(0.01, 1 - k)), 0, eIn).then(() => { if(z !== S.zet) return; KEL.g.visible = false; if(S.k >= S.tr.length) pabaiga(); else ateina(); }); }
/* laikrodžio atsakymas: metai, amžius arba metų skirtumas */
async function sok(){ if(S.uzr) return; const u = S.u, v = dVal(), z = S.zet; if(u.ivestis === "metai" && v === 0){ $("kurP").textContent = Z.nulis; $("rat").classList.remove("ne"); void $("rat").offsetWidth; $("rat").classList.add("ne"); return; }
  uzrakink(); S.band++; kuras(); if(u.ivestis !== "skaicius") S.metai = D.sk.slice(); const ok = v === u.ats;
  if(u.ivestis === "skaicius"){ if(ok){ await suolis(u.ep, capGeras()); if(z !== S.zet) return; pavyko(); return; } await kosulys(); if(z !== S.zet) return; $("rat").classList.remove("ne"); void $("rat").offsetWidth; $("rat").classList.add("ne");
    if(S.band >= S.maxB){ await nepavyko(); return; } $("kurP").textContent = (v < u.ats ? Z.skirtMaz : Z.skirtDaug) + (S.band === 2 ? " " + fmt(Z.skirtUz, { a: "A – " + u.var[0].at }).replace("..", ".") : ""); atrakink(); return; }
  const am = u.ivestis === "amzius", yv = am ? amzVid(v) : v;
  if(ok){ tlZyma(am ? amzVid(v) : v, true); await suolis(u.ep, capGeras()); if(z !== S.zet) return; pavyko(); return; }
  tlZyma(yv, false); await suolis(U.epochaMetams(yv, u.lt !== false), { y: am ? U.amziusT(v) : U.metaiT(v), t: am ? Z.capAmz : Z.capNe, ne: true }); if(z !== S.zet) return; KEL.mode = "ne"; MK.sfx.bad(); setTimeout(() => { if(KEL.mode === "ne") KEL.mode = "idle"; }, 1400);
  if(S.band >= S.maxB){ await lauk(0.9); if(z !== S.zet) return; await nepavyko(); return; }
  /* užuomina: kryptis, atstumas ir artimiausias banko įvykis */
  const velai = (am ? v > u.ats : v > u.ats), kr = velai ? Z.perVelai : Z.perAnksti, sk = Math.abs(v - u.ats); let pa, uz = "";
  if(am){ pa = fmt(Z.nukeliavai, { y: "<b>" + U.amziusT(v) + "</b>", k: kr }); const tame = U.visi().filter(e => U.amzius(e.y) === v && u.ev.indexOf(e.id) < 0).sort((a, b) => a.sv - b.sv || Math.abs(a.y - yv) - Math.abs(b.y - yv))[0]; if(tame) uz = fmt(Z.tameAmz, { y: U.metaiT(tame.y), pav: esc(tame.pav) }); else { const art = U.artimiausias(yv, u.ev); if(art) uz = fmt(Z.netoliAmz, { y: U.metaiT(art.y), a: U.amziusT(U.amzius(art.y)), pav: esc(art.pav) }); } }
  else { pa = S.band >= 2 ? fmt(Z.tiksliai, { y: "<b>" + U.metaiT(v) + "</b>", n: sk, m: U.metuZodis(sk, 1), k: kr }) : fmt(Z.nukeliavai, { y: "<b>" + U.metaiT(v) + "</b>", k: kr }) + " " + Z.apytiksliai[sk < 10 ? 0 : sk < 50 ? 1 : sk <= 100 ? 2 : sk <= 500 ? 3 : 4];
    const art = U.artimiausias(v, u.ev); if(art) uz = art.y === v ? fmt(Z.taisMetais, { pav: esc(art.pav) }) : fmt(Z.netoli, { y: U.metaiT(art.y), pav: esc(art.pav) });
    if(u.tip === "valdymas"){ const vl = U.valdovaiMetais(v).filter(x => x.v !== u.vald)[0]; if(vl) uz = fmt(v >= 1900 ? Z.vadovavo : Z.valde, { y: U.metaiT(v), v: esc(vl.v) }); } }
  pa = pa.replace(/m\.\./g, "m."); uz = uz.replace(/m\.\./g, "m.").replace(/a\.\./g, "a.");
  rodykRez({ ok: false, tit: Z.neTen, tsk: fmt(Z.liko, { n: S.maxB - S.band }), pa, uz, btn: Z.dar, fn(){ $("rez").hidden = true; $("skyd").hidden = false; dydis(); atrakink(); } }); }
$("bSu").onclick = sok;
/* variantų atsakymas */
async function rinkis(i){ if(S.uzr) return; const u = S.u, z = S.zet, btn = $("ivP").children[i]; if(!btn || btn.classList.contains("ne")) return;
  if(u.ivestis === "eile"){ if(btn.classList.contains("ok")) return; const k = S.sel.indexOf(i); if(k >= 0) S.sel[k] = null; else { let j = S.sel.indexOf(null); if(j < 0) j = S.sel.length; if(j < u.var.length) S.sel[j] = i; } while(S.sel.length && S.sel[S.sel.length - 1] == null) S.sel.pop(); MK.sfx.tap(); eileAtn(); return; }
  uzrakink(); S.band++; kuras(); const atv = () => { [...$("ivP").children].forEach((x, j) => { x.querySelector("small").textContent = u.var[j].at; }); };
  if(i === u.ats){ btn.classList.add("ok"); atv(true); MK.sfx.tap(); await suolis(u.ep, capGeras()); if(z !== S.zet) return; pavyko(); return; }
  btn.classList.add("ne"); if(u.var[i].at) btn.querySelector("small").textContent = u.var[i].at; await kosulys(); if(z !== S.zet) return;
  if(S.band >= S.maxB){ $("ivP").children[u.ats].classList.add("ok"); atv(true); await lauk(0.5); if(z !== S.zet) return; await nepavyko(); return; }
  $("kurP").textContent = u.var[i].at ? fmt(Z.varNe, { t: u.var[i].t.length > 26 ? u.var[i].t.slice(0, 24) + "…" : u.var[i].t, at: u.var[i].at }) : Z.varNe0; atrakink(); }
$("ivP").addEventListener("click", e => { const b = e.target.closest("button"); if(b) rinkis(+b.dataset.i); });
async function eileTikrink(){ if(S.uzr) return; const u = S.u, z = S.zet, n = u.var.length; if(S.sel.filter(x => x != null).length < n) return; uzrakink(); S.band++; kuras(); const ch = $("ivP").children; let ger = 0; for(let k = 0; k < n; k++) if(S.sel[k] === u.ats[k]) ger++;
  if(ger === n){ [...ch].forEach((b, j) => { b.classList.remove("pas"); b.classList.add("ok"); b.querySelector("small").textContent = u.var[j].at; }); await suolis(u.ep, capGeras()); if(z !== S.zet) return; pavyko(); return; }
  await kosulys(); if(z !== S.zet) return;
  if(S.band >= S.maxB){ [...ch].forEach((b, j) => { b.classList.remove("pas"); b.classList.add("ok"); b.querySelector("u").textContent = u.ats.indexOf(j) + 1; b.querySelector("small").textContent = u.var[j].at; }); await lauk(0.5); if(z !== S.zet) return; await nepavyko(); return; }
  for(let k = 0; k < n; k++){ if(S.sel[k] === u.ats[k]) ch[S.sel[k]].classList.add("ok"); else S.sel[k] = null; } while(S.sel.length && S.sel[S.sel.length - 1] == null) S.sel.pop(); eileAtn(); [...ch].forEach(b => { if(b.classList.contains("ok")) b.classList.remove("pas"); });
  $("kurP").textContent = fmt(Z.eileNe, { n: ger, k: n }); atrakink(); }
$("bSu2").onclick = eileTikrink;

/* ---------- klaviatūra ---------- */
addEventListener("keydown", e => { if(S.st !== "zaid" || !$("isd").hidden || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key;
  if(!$("rez").hidden){ if(k === "Enter" || k === " "){ e.preventDefault(); const b = $("rzB"); if(b.onclick) b.click(); } return; }
  if(S.uzr || !S.u) return; const u = S.u;
  if(u.ivestis === "pasirink" || u.ivestis === "eile"){ const i = "1234".indexOf(k) >= 0 ? +k - 1 : "abcd".indexOf(k.toLowerCase()); if(i >= 0 && i < u.var.length && k.length === 1){ e.preventDefault(); rinkis(i); } else if(k === "Enter" && u.ivestis === "eile"){ e.preventDefault(); eileTikrink(); } return; }
  if(k === "Enter"){ e.preventDefault(); sok(); return; }
  if(D.rez === "amzius"){ if(k === "ArrowUp" || k === "ArrowRight"){ e.preventDefault(); dKeisk(0, 1); } else if(k === "ArrowDown" || k === "ArrowLeft"){ e.preventDefault(); dKeisk(0, -1); } }
  else { const a = 4 - D.n; if(/^\d$/.test(k)){ e.preventDefault(); D.sk[D.kur] = +k; const i = D.kur; D.kur = Math.min(3, D.kur + 1); MK.sfx.tap(); dAtn(i, 1); } else if(k === "ArrowUp"){ e.preventDefault(); dKeisk(D.kur, 1); } else if(k === "ArrowDown"){ e.preventDefault(); dKeisk(D.kur, -1); }
    else if(k === "ArrowLeft" || k === "Backspace"){ e.preventDefault(); D.kur = Math.max(a, D.kur - 1); dAtn(); } else if(k === "ArrowRight"){ e.preventDefault(); D.kur = Math.min(3, D.kur + 1); dAtn(); } }
  if((k === "-" || k.toLowerCase() === "p") && $("bPr")){ D.pr = !D.pr; dAtn(); } });

/* ---------- kelionės pradžia ir pabaiga ---------- */
const sukT = { a: null, b: null };
function sukuriai(){ if(sukT.a) return; const pies = (greit) => { const c = document.createElement("canvas"); c.width = c.height = 1024; const g = c.getContext("2d"); g.translate(512, 512);
    if(!greit){ for(let i = 0; i < 9; i++){ g.strokeStyle = `rgba(190,130,70,${0.09 + i * 0.012})`; g.lineWidth = 7 + i * 2.4; g.beginPath(); g.ellipse(0, 0, 70 + i * 50, 60 + i * 46, 0.2 * i, 0, 7); g.stroke(); }
      g.fillStyle = "rgba(150,95,40,.2)"; g.font = "900 34px " + FONT; g.textAlign = "center"; ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"].forEach((t, i) => { const a = i * 0.62, rr = 190 + i * 13; g.save(); g.rotate(a); g.fillText(t, 0, -rr); g.restore(); }); }
    else { for(let i = 0; i < 46; i++){ const a = i * 0.41, r0 = 60 + (i * 37 % 200), r1 = r0 + 120 + (i * 53 % 160); g.strokeStyle = `rgba(255,${230 + (i % 3) * 10},${170 + (i % 4) * 20},${0.25 + (i % 5) * 0.08})`; g.lineWidth = 3 + i % 5; g.lineCap = "round"; g.beginPath(); g.arc(0, 0, (r0 + r1) / 2, a, a + 0.5 + (i % 4) * 0.12); g.stroke(); } }
    return "url(" + c.toDataURL("image/png") + ")"; };
  sukT.a = pies(false); sukT.b = pies(true); $("sukurys").style.backgroundImage = sukT.a; $("sukurys2").style.backgroundImage = sukT.b; }
function pradek(mid, o){ MK.unlock(); C = store(); S.mid = mid; S.zet++; tw.length = 0; S.tr = U.sudaryti(mid, o && o.tipai ? o.tipai.length : NK, C.seen, Math.random, o); S.k = 0; S.tsk = 0; S.rez = []; S.nauji = 0; S.st = "zaid"; S.pask = Math.floor(rnd() * 8); S.rangas0 = rangas().i;
  const p = PRADZ[mid] || PRADZ.visa; S.metai = String(p[0]).split("").map(Number); D.sk = S.metai.slice(); D.am = p[1]; D.pr = false; Object.assign(J, { krat: 0, svyt: 0, suk: 0, zied: 0, laikr: 0, kyl: 0, kamK: 0 }); kapV.rotation.y = 0;
  sukuriai(); $("zaid").hidden = false; $("zaid").classList.remove("sok"); $("meniu").parentNode.hidden = true; $("rez").hidden = true; $("isd").hidden = true; $("skyd").hidden = false; $("skyd").classList.add("sl"); $("uk").classList.add("sl"); uzrakink();
  sl.forEach(s => { s.piv.visible = false; s.k = 0; s.d = null; }); jud.forEach(j => { j.d = null; j.m.visible = false; }); S.ep = null; pieskPusl(-1, null); pieskPusl(1, null); lapai.forEach(L => lapas(L, 0)); konf.visible = false; kib.forEach(k => { k.s.visible = false; }); KEL.g.visible = false;
  tlKurk(); naujasKeleivis(S.pask, S.tr[0].ep); rodykUzd(); dydis(true); paleisk(); const z = S.zet; setTimeout(() => { if(z === S.zet) ateina(); }, 350); }
function iMeniu(){ S.st = "meniu"; S.zet++; tw.length = 0; $("zaid").hidden = true; $("meniu").parentNode.hidden = false; meniu(); scrollTo(0, 0); }
const RIB = [8, 14, 20];
function pabaiga(){ const max = S.tr.length * 3, zv = S.tsk >= RIB[2] ? 3 : S.tsk >= RIB[1] ? 2 : S.tsk >= RIB[0] ? 1 : 0, i = U.marsrutai.findIndex(m => m.id === S.mid), kitas = U.marsrutai[i + 1];
  if(zv) MK.best(GAME, S.mid, zv); else MK.best(GAME, S.mid, 0); const rg = rangas();
  let tx = fmt(Z.rezT, { t: S.tsk, n: max, k: S.nauji }); if(rg.i > S.rangas0) tx += "<br>" + fmt(Z.rezRang, { r: rg.t }); if(!zv) tx += "<br>" + fmt(Z.rez0, { n: RIB[0] });
  MK.result({ stars: zv, title: Z.rezTit[zv], text: tx, next: zv && kitas ? () => pradek(kitas.id) : null, nextLabel: Z.kitas, again: () => pradek(S.mid), menu: iMeniu, menuLabel: Z.visi }); }
$("bIs").onclick = () => { MK.sfx.tap(); $("isT").textContent = Z.iseitiKl; $("isN").textContent = Z.ne; $("isY").textContent = Z.taip; $("isd").hidden = false; };
$("isN").onclick = () => { MK.sfx.tap(); $("isd").hidden = true; }; $("isY").onclick = () => { MK.sfx.tap(); iMeniu(); };

/* ---------- meniu, Laiko knyga, Laiko juosta ---------- */
function rangas(){ const viso = U.visi().length, tur = U.visi().filter(e => C.rink[e.id]).length, d = tur / Math.max(1, viso), rib = [0, 0.03, 0.1, 0.25, 0.45, 0.7, 1]; let i = 0; rib.forEach((r, k) => { if(d >= r && (r > 0 || k === 0) && (k < 6 || tur >= viso)) i = k; }); if(tur === 0) i = 0;
  return { i, t: T.rangai[i], tur, viso, rib, kitas: i < 6 ? Math.ceil(rib[i + 1] * viso) : viso }; }
function herojus(){ const W = 1140, H = 600; try { naujasKeleivis(1, "ldk-kurimas"); rodyk("ldk-kurimas", { y: "1410 m.", t: (U.visi().find(e => e.y === 1410) || { pav: T.ep["ldk-kurimas"] }).pav }); KEL.g.visible = true; KEL.g.scale.setScalar(1); KEL.g.position.set(1.2, PY, 2.2); PELE.animate(KEL.m, "cheer", 0.52); PELE.animate(pilotas, "cheer", 0.35); ekranas("1410");
    S.t = 1.3; jud.forEach(o => { if(o.d){ o.m.visible = true; o.m.position.set(-1.2, o.d.y, o.d.z); o.m.scale.set(o.d.w, o.d.h, 1); } });
    R3.setPixelRatio(1); R3.setSize(W, H, false); VW = W; VH = H; Object.assign(K.F, { x: 0, y: 10, w: W, h: H + 150 }); const f = talpink(K.F.w, K.F.h); K.d = f.d * 0.9; K.ty = f.ty; kamStatyk(); R3.render(sc, kam); const url = cv.toDataURL("image/png");
    R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); KEL.g.visible = false; return url; } catch(e){ console.error(e); return ""; } }
function meniu(){ C = store(); const best = MK.best(GAME), rg = rangas(), zv = U.marsrutai.reduce((a, m) => a + (best[m.id] || 0), 0);
  $("t1").innerHTML = T.h1; $("t2").textContent = T.lead; $("t3").textContent = T.note; $("t4").textContent = T.marsrutai; $("bKol").textContent = "📖 " + T.kolekcija; $("bTeo").textContent = "🧭 " + T.teorija;
  $("stat").innerHTML = `<div><b>${rg.tur} / ${rg.viso}</b>${T.statIvykiai}</div><div><b>${zv} / ${U.marsrutai.length * 3}</b>${T.statZv}</div><div class="rg"><b>${rg.t}</b>${T.statRangas}</div>`;
  $("ms").innerHTML = U.marsrutai.map((m, i) => { const atr = i === 0 || (best[U.marsrutai[i - 1].id] || 0) >= 1, z = best[m.id] || 0;
    return `<button type="button" class="mr${atr ? "" : " uz"}" data-m="${m.id}" ${atr ? "" : 'aria-disabled="true"'}><img alt="" src="${SC.miniatiura(m.id === "visa" ? "atgimimas" : m.ep[m.ep.length > 3 ? 1 : m.ep.length - 1], 276, 240)}"><div><b>${T.m[m.id][0]}</b><span>${atr ? T.m[m.id][1] : T.uzrakinta}</span><div class="zv">${"★".repeat(z)}<i>${"★".repeat(3 - z)}</i></div></div><div class="nr">${atr ? i + 1 : "🔒"}</div></button>`; }).join(""); }
$("ms").onclick = e => { const b = e.target.closest(".mr"); if(!b || b.classList.contains("uz")) return; MK.sfx.tap(); pradek(b.dataset.m); };
function rodykKol(){ C = store(); const rg = rangas(); $("kolT").textContent = T.kolT; $("kolN").innerHTML = fmt(T.kolN, { a: rg.tur, b: rg.viso, r: rg.t }); $("kolJ").style.width = (rg.tur / Math.max(1, rg.viso) * 100) + "%";
  $("kolR").innerHTML = T.rangai.map((r, i) => `<span class="${i === rg.i ? "on" : i < rg.i ? "da" : ""}">${r}${i > rg.i ? " · " + Math.max(1, Math.ceil(rg.rib[i] * rg.viso)) : ""}</span>`).join("");
  $("kolG").innerHTML = U.epochos.map(ep => { const ev = U.visi().filter(e => e.ep === ep), tur = ev.filter(e => C.rink[e.id]).length; if(!ev.length) return "";
    return `<details class="epk"><summary><img alt="" loading="lazy" src="${SC.miniatiura(ep, 288, 216)}"><div><b>${T.ep[ep]}</b><small>${T.epLaikas[ep]}</small></div><span class="kk${tur === ev.length ? " v" : ""}">${tur} / ${ev.length}</span></summary><div class="vid">${ev.filter(e => C.rink[e.id]).map(e => `<div class="iv"><b><u>${U.metaiT(e.y)}</u>${esc(e.pav)}</b>${esc(e.f)}</div>`).join("")}${tur < ev.length ? `<div class="iv n"><b><u>${"?".repeat(Math.min(4, ev.length - tur))}</u>${fmt(T.kolNera, { n: ev.length - tur })}</b>${T.kolNeraP}</div>` : ""}</div></details>`; }).join("");
  $("kol").hidden = false; $("kol").scrollTop = 0; }
function rodykTeo(){ $("teoT").textContent = T.teoT; $("teoN").textContent = T.teoN;
  $("teoG").innerHTML = `<div class="te iv0"><div class="tx"><h3>${T.teoAmzT}</h3>${T.teoAmz}</div></div>` + U.epochos.map(ep => { const ev = U.visi().filter(e => e.ep === ep); let d = ev.filter(e => e.sv === 1); if(d.length < 4) d = d.concat(ev.filter(e => e.sv === 2).slice(0, 5 - d.length)).sort((a, b) => a.y - b.y);
    return `<div class="te"><img alt="" loading="lazy" src="${SC.miniatiura(ep, 440, 330)}"><div class="tx"><h3>${T.ep[ep]}</h3><div class="lk">${T.epLaikas[ep]}</div><p>${T.epApie[ep]}</p><ul>${d.map(e => `<li><b>${U.metaiT(e.y)}</b>${esc(e.pav)}</li>`).join("")}</ul></div></div>`; }).join("");
  $("teo").hidden = false; $("teo").scrollTop = 0; }
$("bKol").onclick = () => { MK.sfx.tap(); rodykKol(); }; $("bTeo").onclick = () => { MK.sfx.tap(); rodykTeo(); };
document.querySelectorAll(".lang .hb").forEach(b => b.onclick = () => { MK.sfx.tap(); $(b.dataset.u).hidden = true; });

/* ---------- paleidimas ---------- */
$("app").prepend(MK.top({ title: T.title, grade: 10 }));
$("bSu").innerHTML = `${Z.suolis}<small>${Z.suolisS}</small>`; $("bSu2").innerHTML = `${Z.suolis}<small>${Z.suolisS}</small>`;
meniu();
setTimeout(() => { const u = herojus(); if(u){ const i = $("heroI"); i.onload = () => i.classList.add("r"); i.src = u; } }, 30);
window.LM_DBG = { S, D, K, J, U, pradek, rodyk, iMeniu, dydis, sl, jud, KEL, tw, get C(){ return store(); },
  /* teisingas dabartinės užduoties atsakymas (bandymams) */
  ats(){ const u = S.u; return u ? { tip: u.tip, ivestis: u.ivestis, ats: u.ats, n: u.var ? u.var.length : 0, bc: u.bc } : null; } };
