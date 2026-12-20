/* Knygnešio naktis – nakčių bendri įrankiai: žemės juosta, modeliai (medžiai, priedangos, trobos…), patikrų vietos ir slapta mokykla.
   Koordinatės: takas eina išilgai +x (z = 0), kamera žiūri iš +z pusės. Atkarpa i prasideda ties x = i · SEGW, jos ilgis LEN, gale – patikros vieta. */
import { THREE, Kaupas, kaupoMedz, lerp, clamp, smooth, rnd, triuksmas } from "../lipdymas.js";
import { kurkZmogu } from "../veikejai.js";
export { THREE, Kaupas, lerp, clamp, smooth, rnd, triuksmas };
export const LEN = 22, SEGW = 30, PI = Math.PI;
export const MED = kaupoMedz(), SVM = new THREE.MeshBasicMaterial({ vertexColors: true });
const PL = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2);
export const sav = m => { m.userData.savas = 1; return m; };
/* išmeta tik savas (ne bendras) geometrijas ir medžiagas */
export function ismesk(o){ if(!o) return; o.removeFromParent(); o.traverse(m => { if(m.userData.savas && m.geometry) m.geometry.dispose(); if(m.userData.savMat && m.material) m.material.dispose(); if(m.userData.tex) m.userData.tex.dispose(); }); }
let _tx = null;
export function tekst(){
  if(_tx) return _tx; const mk = f => { const c = document.createElement("canvas"); c.width = c.height = 128; f(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  _tx = { apsk: mk(g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.45, "rgba(255,255,255,.5)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }),
    ruoz: mk(g => { const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };
      g.fillStyle = "#fff"; g.shadowColor = "#fff"; g.shadowBlur = 16; rr(16, 30, 96, 68, 26); g.shadowBlur = 8; g.globalAlpha = .6; rr(14, 28, 100, 72, 28); }) };
  return _tx;
}
/* šviesos dėmė ant žemės (pridedamasis maišymas) */
export function dekalas(tx, w, d, col, op){ const m = new THREE.Mesh(PL, new THREE.MeshBasicMaterial({ map: tx, color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); m.scale.set(w, 1, d); m.userData.savMat = 1; m.renderOrder = 2; return m; }

/* ---------- žemės juosta: o = { x0, x1, dx, H(x, z), sp(x, z, spalva) } ---------- */
const ZR = [11, 8.6, 6.6, 5, 3.8, 2.8, 2.05, 1.45, 1.08, .82, .42, 0, -.42, -.82, -1.08, -1.45, -2.05, -2.8, -3.8, -5, -6.6, -8.6, -11, -14, -17.5, -22, -27, -33, -41, -52];
export function zeme(o){
  const nx = Math.round((o.x1 - o.x0) / o.dx) + 1, nz = ZR.length, P = new Float32Array(nx * nz * 3), C = new Float32Array(nx * nz * 3), I = [], c = new THREE.Color();
  for(let a = 0; a < nx; a++) for(let b = 0; b < nz; b++){ const x = o.x0 + a * o.dx, z = ZR[b], k = (a * nz + b) * 3; P[k] = x; P[k + 1] = o.H(x, z); P[k + 2] = z; o.sp(x, z, c); C[k] = c.r; C[k + 1] = c.g; C[k + 2] = c.b; }
  for(let a = 0; a < nx - 1; a++) for(let b = 0; b < nz - 1; b++){ const p = a * nz + b, q = p + nz; I.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/* ---------- modeliai į kaupą K (R – atsitiktinumas, E – šviečiančių detalių kaupas) ---------- */
export function modeliai(K, R, E){
  const M = {}, rs = a => a[Math.floor(R() * a.length)], T4 = (x, y, z, ry) => new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z); M.T4 = T4; M.rs = rs;
  /* aukšta pušis plikais kamienais */
  M.pusis = (x, y, z, h, det) => { K.at(); const tr = h * .026 + .07, lin = (R() - .5) * .14, zl = rs([0x2f6a4c, 0x37755a, 0x2a5f47]), dx = lin * h * .8, yv = y + h * .8, dt = det ? 1 : 0;
    K.c(tr, tr * .55, h * .84, 0xb06a40, x, y - .3, z, det ? 7 : 5, 0, 0, -lin); K.s(1, zl, x + dx, yv, z, h * .2, h * .085, h * .2, dt); K.s(1, zl, x + dx + h * .1, yv + h * .085, z - h * .05, h * .14, h * .07, h * .14, dt);
    K.s(1, zl, x + dx - h * .11, yv - h * .03, z + h * .05, h * .12, h * .055, h * .12, dt); if(det){ K.s(1, 0x3f8866, x + dx + h * .02, yv + h * .075, z + h * .02, h * .13, h * .04, h * .13, 1); K.s(1, zl, x + dx + h * .02, yv - h * .09, z - h * .08, h * .1, h * .045, h * .1, 1); K.c(.035, .02, h * .12, 0x8a5636, x + dx * .6, y + h * .5, z, 4, 0, 0, -1.1); K.c(.03, .02, h * .1, 0x8a5636, x + dx * .7, y + h * .6, z, 4, 0, 0, 1.2); } };
  M.egle = (x, y, z, h, det) => { K.at(); const zl = rs([0x244f43, 0x2b5a4a, 0x1f463c]); K.c(h * .03 + .05, h * .02, h * .3, 0x7a4f36, x, y - .3, z, 5); for(let j = 0; j < 4; j++) K.k(h * (.21 - j * .042), h * .3, zl, x, y + h * (.13 + j * .2), z, det ? 7 : 5); };
  M.berzas = (x, y, z, h, sp) => { K.at(); const lin = (R() - .5) * .16; K.c(h * .024 + .04, h * .016, h * .74, 0xf1eee6, x, y - .3, z, 6, 0, 0, -lin); for(let q = 0; q < 3; q++) K.b(h * .045 + .07, .05, h * .045 + .07, 0x34343a, x + lin * h * (.14 + q * .17), y + h * (.14 + q * .17), z, R() * 3);
    const c = rs(sp || [0xe6b43a, 0xdca02c, 0xefc64e]), cx = x + lin * h * .74; K.s(h * .2, c, cx, y + h * .76, z, 1, 1.3, 1); K.s(h * .15, c, cx + h * .1, y + h * .62, z + h * .05, 1, 1.2, 1); K.s(h * .13, c, cx - h * .09, y + h * .66, z - h * .04, 1, 1.2, 1); };
  M.kadagys = (x, y, z, h) => { K.at(); K.k(h * .17, h, 0x2c5647, x, y - .1, z, 6); K.k(h * .12, h * .7, 0x346352, x + h * .14, y - .1, z + h * .05, 5); };
  M.krumas = (x, y, z, r, sp) => { K.at(); const c = sp || rs([0x4f7f4a, 0x5c8a4f, 0xb5682e, 0xc98a2e, 0x8a4a2a]); K.s(r, c, x, y + r * .4, z, 1.25, .8, 1.1); K.s(r * .7, c, x + r * .8, y + r * .28, z + r * .15, 1.1, .8, 1); K.s(r * .6, c, x - r * .75, y + r * .25, z - r * .1, 1.1, .8, 1); };
  M.akmuo = (x, y, z, r, sp) => { K.at(); K.s(r, sp || rs([0x8e9099, 0x7d8089, 0x9a9a9c]), x, y + r * .22, z, 1.2 + R() * .3, .7, 1 + R() * .3, 0); };
  M.kuokstas = (x, y, z, sp) => { K.at(); for(let q = 0; q < 4; q++) K.k(.045, .3 + R() * .35, sp ? sp[q % sp.length] : (q % 2 ? 0xb9a85a : 0x7f9a55), x + (R() - .5) * .3, y - .05, z + (R() - .5) * .3, 4, (R() - .5) * .6, 0, (R() - .5) * .6); };
  M.papartis = (x, y, z, k, sp) => { K.at(); const c = sp || rs([0x5f9a52, 0xb9862e, 0x6fa85a]); for(let q = 0; q < 6; q++) K.k(.075 * k, (.5 + R() * .2) * k, c, x, y, z, 4, .95 + R() * .3, q * PI / 3 + R() * .4, 0); };
  M.grybas = (x, y, z, k) => { K.at(); K.c(.035 * k, .03 * k, .13 * k, 0xf3ead8, x, y, z, 5); K.s(.1 * k, 0xd23a2a, x, y + .14 * k, z, 1, .55, 1); K.s(.02 * k, 0xffffff, x + .04 * k, y + .19 * k, z + .03 * k); K.s(.018 * k, 0xffffff, x - .05 * k, y + .18 * k, z - .02 * k); };
  M.kelmas = (x, y, z, r) => { K.at(); K.c(r * 1.2, r, r * 1.1, 0x7a5638, x, y - .05, z, 8); K.c(r * .93, r * .93, .03, 0xdcbd8c, x, y + r * 1.05, z, 8); K.s(r * .5, 0x7a5638, x + r, y, z + r * .3, 1.2, .5, .8, 0); K.s(r * .45, 0x7a5638, x - r * .8, y, z - r * .6, 1.2, .5, .8, 0); };
  /* gulintis rąstas: centras (x, z), ilgis l, kryptis ry (0 – išilgai x) */
  M.rastas = (x, y, z, l, r, ry, sp) => { K.at(T4(x, y + r * .92, z, ry)); K.c(r, r * .9, l, sp || 0x8a6240, -l / 2, 0, 0, 8, 0, 0, -PI / 2); K.c(r * .82, r * .82, .03, 0xdcbd8c, -l / 2 - .012, 0, 0, 8, 0, 0, -PI / 2); K.c(r * .74, r * .74, .03, 0xdcbd8c, l / 2 - .012, 0, 0, 8, 0, 0, -PI / 2); K.at(); };
  M.malkos = (x, y, z, ry) => { for(const [dx, dy] of [[-.34, 0], [0, 0], [.34, 0], [-.17, .3], [.17, .3], [0, .6]]){ K.at(T4(x, y + .17 + dy, z, ry)); K.c(.17, .165, 1.9, rs([0x8a6240, 0x94683f]), dx, 0, -.95, 7, PI / 2); K.c(.14, .14, .03, 0xdcbd8c, dx, 0, .945, 7, PI / 2); } K.at(); };
  /* dryžuotas pasienio stulpas */
  M.stulpas = (x, y, z, h, erelis) => { K.at(); const n = Math.round(h / .26); for(let q = 0; q < n; q++) K.b(.19, .26, .19, q % 2 ? 0x1c1a1a : 0xf3f0e8, x, y + .13 + q * .26, z); K.k(.16, .2, 0xe07a2a, x, y + n * .26, z, 4, 0, PI / 4); if(erelis){ K.b(.42, .42, .05, 0xe8c24a, x, y + n * .26 - .45, z + .12); K.b(.2, .26, .06, 0x1c1a1a, x, y + n * .26 - .45, z + .13); } };
  M.kupeta = (x, y, z, k) => { K.at(); K.c(1.0 * k, .8 * k, .7 * k, 0xd6b85c, x, y - .05, z, 9); K.k(.84 * k, 1.0 * k, 0xdcc068, x, y + .62 * k, z, 9); K.c(.03, .03, .5 * k, 0x7a5638, x, y + 1.5 * k, z, 4); };
  M.tvora = (xa, za, xb, zb, y, col) => { const l = Math.hypot(xb - xa, zb - za), n = Math.max(1, Math.round(l / .85)), ry = Math.atan2(-(zb - za), xb - xa); K.at(T4(xa, y, za, ry)); for(let q = 0; q <= n; q++) K.b(.09, .78, .09, col || 0x8a6a48, q * l / n, .36, 0, 0, (R() - .5) * .12); K.b(l + .1, .06, .05, col || 0x8a6a48, l / 2, .58, .04, 0, .02); K.b(l + .1, .06, .05, col || 0x8a6a48, l / 2, .3, .04, 0, -.015); K.at(); };
  /* stogastulpis su kryžiumi */
  M.kryzius = (x, y, z, h) => { K.at(T4(x, y, z)); K.c(.09, .07, h, 0x6f4a2e, 0, 0, 0, 6); K.b(.5, .4, .34, 0x8a5f3c, 0, h * .78, 0); K.b(.3, .24, .04, 0xf3ead2, 0, h * .78, .18); K.prism(.9, .32, .9, 0x5a3a22, 0, h * .78 + .2, 0, 0); K.b(.05, .46, .05, 0x2a2420, 0, h + .42, 0); K.b(.28, .05, .05, 0x2a2420, 0, h + .5, 0); K.at(); };
  M.nendres = (x, y, z, n) => { K.at(); for(let q = 0; q < n; q++){ const hx = x + (R() - .5) * 1.3, hz = z + (R() - .5) * 1.3, hh = .9 + R() * .8, sp = [0xb9b565, 0xa7a45e, 0xc7bd6e][q % 3]; if(q % 3 === 0){ K.c(.03, .02, hh, sp, hx, y, hz, 4); K.c(.05, .05, .22, 0x6b4a32, hx, y + hh - .05, hz, 5); } else K.k(.04, hh, sp, hx, y, hz, 4, (R() - .5) * .25, 0, (R() - .5) * .25); } };
  M.valtis = (m, sp) => { K.at(m); K.b(2.1, .34, .86, sp, 0, .17, 0); K.b(.6, .34, .6, sp, 1.05, .17, 0, PI / 4); K.b(.52, .34, .52, sp, -1.05, .17, 0, PI / 4); K.b(1.95, .05, .7, 0x4a3a2a, 0, .3, 0); K.b(.1, .05, .84, 0xb9976a, -.35, .36, 0); K.b(.1, .05, .84, 0xb9976a, .5, .36, 0); K.at(); };
  /* rąstinė troba šiaudiniu stogu: priekis (+z) su durimis ir langais; o: w, d, h, sien, stog, akc, svies (langai šviečia), langai [x], beLango */
  const q0 = t => .035;
  M.troba = (m, o) => { o = o || {}; K.at(m); const w = o.w || 4.4, dd = o.d || 3.3, h = o.h || 2.1, RST = o.sien || 0x8a5f3c, j = K.j, y0 = .3, sh = o.sth || 1.9, zf = dd / 2 + .04, xd = -w * .24; K.j = .035;
    K.b(w + .3, .4, dd + .3, 0x8f8b84, 0, .12, 0); K.b(w, h, dd, RST, 0, y0 + h / 2, 0); if(!o.tinkas) for(let q = 1; q < 6; q++) K.b(w + .07, .035, dd + .07, 0x5a3c26, 0, y0 + q * h / 6, 0);
    for(const sx of [-1, 1]) for(const sz of [-1, 1]) K.b(.2, h, .2, o.kamp || 0x6f4a2e, sx * w / 2, y0 + h / 2, sz * dd / 2);
    K.prism(w + .02, sh - .25, dd, RST, 0, y0 + h, 0); { const sg = o.stog || 0xc2ab6c, jj = K.j; K.j = .07; for(let q = 0; q < 4; q++) K.prism(w + .9 - q * .06, sh + q * .07, dd + 1.1 - q * .56, sg, 0, y0 + h - .1, 0); K.j = jj; } K.b(w + .95, .1, .16, 0x9a8450, 0, y0 + h + sh - .12, 0); for(const t of [.3, .54, .78]) for(const s of [-1, 1]) K.b(w + .93, .05, .1, 0x9a8450, 0, y0 + h - .08 + sh * (1 - t) + q0(t), s * t * (dd + 1.1) / 2 + s * .02);
    for(const sx of [-1, 1]){ K.b(.07, .7, .1, 0xf3ead2, sx * (w / 2 + .47), y0 + h + sh + .1, 0, 0, 0, .5); K.b(.07, .7, .1, 0xf3ead2, sx * (w / 2 + .47), y0 + h + sh + .1, 0, 0, 0, -.5); }
    K.b(.5, 1.0, .5, 0xa8563c, w * .22, y0 + h + sh * .55, -.35); K.b(.6, .1, .6, 0x8a4630, w * .22, y0 + h + sh * .55 + .52, -.35);
    K.b(.98, 1.66, .1, 0x4f3420, xd, y0 + .83, zf); K.b(.78, 1.5, .12, o.dur || 0x7a5232, xd, y0 + .77, zf + .01); K.b(.06, .06, .08, 0xe8c24a, xd + .26, y0 + .78, zf + .07); K.b(1.4, .14, .75, 0x8f8b84, xd, .2, zf + .36);
    const AKC = o.akc || 0x3f7a8a, L = o.svies && E ? E : K; if(L !== K) L.at(m);
    for(const xl of o.langai || [w * .2]){ const yl = y0 + h * .6; K.b(.98, .98, .1, 0xf3efe2, xl, yl, zf); if(!o.beLango) L.b(.74, .74, .12, o.svies ? 0xffc65a : 0x2a3a5c, xl, yl, zf + .012);
      K.b(.05, .74, .14, 0xf3efe2, xl, yl, zf + .02); K.b(.74, .05, .14, 0xf3efe2, xl, yl, zf + .02); for(const k of [-1, 1]) K.b(.26, .98, .07, AKC, xl + k * .63, yl, zf); K.b(1.1, .07, .2, 0xf3efe2, xl, yl - .52, zf + .06); }
    K.j = j; K.at(); if(L !== K) L.at(); };
  return M;
}

/* ---------- patikros vieta atkarpos gale. Vietinis nulis – tako taškas 1,6 už Mortos sustojimo vietos; veikėjas žiūri į ją. ---------- */
export function kurkVieta(tipas, i, st){
  st = st || {}; const g = new THREE.Group(), K = new Kaupas(31 + i * 7), E = new Kaupas(5), R = rnd(91 + i * 13 + tipas.length), M = modeliai(K, R, E), tx = tekst(), V = { g, zm: null, tipas, sviesa: null }; K.j = .04; E.j = 0;
  const T4 = (x, z, ry) => M.T4(x, 0, z, ry), akc = [0x3f7a8a, 0x9a4a3a, 0x4f7a4a][i % 3], stog = [0xc2ab6c, 0xb39a5c, 0x8a7a5a][i % 3], glow = (x, z, w, d, op) => { const q = dekalas(tx.apsk, w, d, 0xffa94a, op); q.position.set(x, .04, z); g.add(q); return q; };
  let sija = null, peleda = null;
  if(tipas === "zandaras"){
    K.at(T4(2.5, -2.5, -.3)); for(let q = 0; q < 7; q++) K.b(1.05, .3, 1.05, q % 2 ? 0x1c1a1a : 0xf3f0e8, 0, .15 + q * .3, 0); K.prism(1.4, .55, 1.4, 0xc23b34, 0, 2.1, 0); K.b(.56, 1.4, .06, 0x24201e, 0, .8, .52); K.b(.3, .3, .05, 0xe8c24a, 0, 1.8, .54);
    K.at(); K.b(.22, 1.05, .22, 0xf3f0e8, 1.15, .52, -1.4); K.b(.24, .22, .24, 0x1c1a1a, 1.15, .22, -1.4); K.b(.1, .85, .1, 0x5a4634, 1.15, .42, 1.42); K.b(.1, .1, .3, 0x5a4634, 1.15, .88, 1.42);
    K.c(.05, .04, 2.3, 0x2a2a30, 3.3, 0, -1.5, 6); E.b(.22, .26, .22, 0xffd27a, 3.3, 2.42, -1.5); K.k(.2, .16, 0x2a2a30, 3.3, 2.55, -1.5, 4, 0, PI / 4); glow(3.3, -1.3, 4.2, 3.2, .55);
    const B = new Kaupas(3); B.j = 0; for(let q = 0; q < 8; q++) B.b(.11, .11, .37, q % 2 ? 0xf3f0e8 : 0xc23b34, 0, 0, .18 + q * .37); B.b(.24, .24, .34, 0x2a2a30, 0, 0, -.22);
    sija = new THREE.Group(); sija.position.set(1.15, .95, -1.4); sija.add(sav(B.mesh(MED))); g.add(sija); V.sviesa = [2.6, 2.2, -1];
  } else if(tipas === "kryzkele"){
    K.at(); K.c(.07, .055, 2.3, 0x6f4a2e, 1.1, 0, -1.5, 6);
    [[2.0, .25, 0xdcbd8c], [1.68, PI - .3, 0xcfae7a], [1.36, -PI / 2 + .2, 0xdcbd8c]].forEach(([y, ry, c]) => { K.at(M.T4(1.1, y, -1.5, ry)); K.b(.95, .2, .05, c, .42, 0, .05); K.b(.2, .2, .05, c, .92, 0, .05, 0, PI / 4); }); K.at();
    M.kryzius(3.6, 0, -2.6, 2.3); M.akmuo(2.9, 0, -2.2, .34); M.akmuo(.4, 0, -1.9, .22); M.krumas(4.4, 0, -3, .55, 0xb5682e);
    { const jj = K.j; K.j = 0; for(let q = 0; q < 17; q++) K.c(1.08 - q * .02, 1.08 - q * .02, .02, 0xd6c196, 2.05 + q * .14, .004, -.5 - q * .78, 12); K.j = jj; }           /* šalutinis kelias į gilumą */
    const O = new Kaupas(8); O.j = 0; O.s(.15, 0x8a6a48, 0, .17, 0, 1, 1.25, .95); O.s(.13, 0x9a7a55, 0, .36, 0, 1.1, .9, 1); O.s(.075, 0xe9dcc0, .08, .15, 0, .7, 1.3, 1);
    for(const s of [-1, 1]){ O.s(.042, 0xffd23f, .1, .38, s * .055, .6, 1, 1, 2); O.s(.02, 0x1c1a1a, .125, .38, s * .055, .6, 1, 1, 0); O.k(.035, .1, 0x8a6a48, -.01, .44, s * .09, 4, 0, 0, s * -.0); }
    O.k(.022, .05, 0xe8a23a, .13, .33, 0, 4, 0, 0, -PI / 2 - .4);
    peleda = new THREE.Group(); peleda.position.set(1.1, 2.3, -1.5); peleda.add(sav(O.mesh(MED))); g.add(peleda);
  } else if(tipas === "keltininkas"){
    if(st.kelt === "tiltelis"){ K.at(M.T4(3.4, 0, -3.6, .25)); K.b(4.6, .1, 1.1, 0x8a6a48, 0, .28, 0); for(let q = 0; q < 9; q++) K.b(.05, .12, 1.1, 0x5a4634, -2.1 + q * .52, .29, 0); for(const sx of [-2.2, 0, 2.2]){ K.b(.09, 1, .09, 0x6f4a2e, sx, .7, -.5); } K.b(4.6, .07, .07, 0x6f4a2e, 0, 1.15, -.5); K.c(.2, .2, .34, 0x9a7a4a, -1.2, .33, .2, 8); K.b(.5, .4, .4, 0x8a5a32, 1.4, .53, .15, .4); K.at(); } else {
    const vsp = st.vand || [0x2f4f86, 0x16284e], v = new THREE.Mesh(new THREE.CircleGeometry(1, 26).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: vsp[0], emissive: vsp[1] })); v.scale.set(4.6, 1, 2.5); v.position.set(3.4, .035, -4.1); v.userData.savas = v.userData.savMat = 1; v.receiveShadow = true; g.add(v);
    const bl = dekalas(tx.apsk, 2.6, .5, 0xcfe0ff, .5); bl.position.set(3.9, .05, -4.3); g.add(bl);
    M.valtis(M.T4(2.3, .02, -2.3, .35), [0x7a5a3a, 0x5a6a5a, 0x8a4a3a][i % 3]); M.nendres(5.3, 0, -2.5, 7); M.nendres(.5, 0, -3.3, 6); M.nendres(6, 0, -4.8, 6); }
    K.at(); K.c(.07, .06, 1.1, 0x5a4634, 1.0, 0, -1.6, 6); K.c(.07, .06, .9, 0x5a4634, 3.7, 0, -1.5, 6); E.b(.18, .22, .18, 0xffd27a, 1.0, 1.22, -1.6); K.k(.17, .14, 0x2a2a30, 1.0, 1.33, -1.6, 4, 0, PI / 4); glow(1.1, -1.3, 3.2, 2.6, .5); V.sviesa = [1.2, 1.3, -1];
  } else {
    const dar = tipas === "daraktorius";
    M.troba(T4(2.7, -3.6, 0), Object.assign({ akc, stog, svies: true, sien: dar ? 0x7d5636 : 0x8f6540, langai: dar ? [.2, 1.55] : [.95] }, st.troba));
    glow(dar ? 3.7 : 3.6, -1.2, 4.4, 2.8, .6);
    if(dar){ K.at(); K.b(1.3, .08, .36, 0x8a6a48, 4.4, .42, -1.55); for(const x of [3.9, 4.9]) K.b(.08, .4, .3, 0x6f4a2e, x, .2, -1.55); [[0x8f2f2a, 4.2], [0x3f6a4a, 4.45], [0x7a4a2a, 4.3]].forEach(([c, x], q) => K.b(.3, .07, .22, c, x, .5 + q * .075, -1.55, q * .5)); }
    else { M.tvora(-.6, -1.5, .95, -1.5, 0); M.tvora(1.9, -1.5, 5.6, -1.5, 0); K.at(); for(const x of [1.0, 1.85]){ K.b(.13, 1.25, .13, 0x6f4a2e, x, .62, -1.5); } K.b(1.05, .1, .13, 0x6f4a2e, 1.42, 1.25, -1.5); if(i % 3 === 0) M.malkos(5.6, 0, -2.3, .2); else if(i % 3 === 2) M.kupeta(6.1, 0, -3.2, .8); }
    V.sviesa = [dar ? 2.9 : 3.5, 1.5, -1.2]; V.dumai = [3.67, 4.1, -3.95];
  }
  g.add(sav(K.mesh(MED))); if(E.n) g.add(sav(E.mesh(SVM, false)));
  if(tipas !== "kryzkele"){ V.zm = kurkZmogu(st.n === 6 && tipas === "zandaras" ? "kareivis" : tipas); V.zm.position.set(tipas === "zandaras" ? 1.95 : .25, 0, tipas === "zandaras" ? -.5 : -.72); V.zm.rotation.y = PI + .5; g.add(V.zm); }
  /* bus: "" – laukia, "lauk" – klausia, "sekme", "klaida" */
  let sj = 0;
  V.kadras = (t, bus, dt) => {
    if(V.zm) V.zm.userData.anim(bus === "sekme" ? "linkteli" : bus === "klaida" ? "purto" : bus === "lauk" ? "kalba" : "laukia", t);
    if(sija){ sj += ((bus === "sekme" ? 1 : 0) - sj) * Math.min(1, dt * 4); sija.rotation.x = -1.25 * sj; }
    if(peleda){ peleda.rotation.y = bus === "klaida" ? Math.sin(t * 12) * .5 : Math.sin(t * .9) * .9 - .5; peleda.position.y = 2.3 + (bus === "sekme" ? Math.abs(Math.sin(t * 8)) * .16 : 0); peleda.rotation.z = bus === "lauk" ? Math.sin(t * 2.4) * .12 : 0; }
  };
  return V;
}

/* ---------- slapta mokykla (finalo pabaiga): troba, užsidegantis langas, vaikų siluetai, daraktorius prie durų ---------- */
export function kurkMokykla(st){
  st = st || {}; const g = new THREE.Group(), K = new Kaupas(77), E = new Kaupas(5), R = rnd(313), M = modeliai(K, R, E), tx = tekst(), w = 4.8, x0 = 2.7, z0 = -3.6; K.j = .04;
  M.troba(M.T4(x0, 0, z0), Object.assign({ akc: st.akc || 0x3f7a8a, stog: st.stog }, st.troba, { w, beLango: true, langai: [w * .2] })); M.tvora(-3.5, -1.6, .6, -1.6, 0); M.tvora(5.4, -1.6, 9, -1.6, 0); M.malkos(6.3, 0, -2.6, .15); M.krumas(-1.5, 0, -2.6, .6, 0xb5682e);
  K.at(); K.b(1.2, .08, .34, 0x8a6a48, 4.6, .42, -1.62); for(const x of [4.15, 5.05]) K.b(.08, .4, .3, 0x6f4a2e, x, .2, -1.62);
  g.add(sav(K.mesh(MED)));
  const lx = x0 + w * .2, ly = .3 + 2.1 * .6, lz = z0 + 1.65 + .115, lm = new THREE.MeshBasicMaterial({ color: 0x24324f }), lang = new THREE.Mesh(new THREE.PlaneGeometry(.74, .74), lm); lang.position.set(lx, ly, lz); lang.userData.savas = lang.userData.savMat = 1; g.add(lang);
  const sm = new THREE.MeshBasicMaterial({ color: 0x3a2618 }), vaikai = [];
  for(const [dx, k] of [[-.22, 1], [.02, .8], [.23, .92]]){ const v = new THREE.Group(); v.position.set(lx + dx, ly - .37, lz + .012); const a = new THREE.Mesh(new THREE.CircleGeometry(.125 * k, 14), sm), b = new THREE.Mesh(new THREE.PlaneGeometry(.34 * k, .2), sm); a.position.y = .31 * k; b.position.y = .1; a.userData.savas = b.userData.savas = a.userData.savMat = 1; v.add(a, b); v.scale.y = .001; g.add(v); vaikai.push(v); }
  const sv = dekalas(tx.apsk, 5, 3.4, 0xffa94a, 0); sv.position.set(lx, .04, -1.1); g.add(sv);
  const zm = kurkZmogu("daraktorius"); zm.position.set(1.45, 0, -1.25); zm.rotation.y = PI + .6; g.add(zm);
  return { g, zm, langasP: [lx, ly, lz], sviesa: [lx, ly, lz + .9], dumai: [x0 + w * .22, 4.1, z0 - .35],
    /* u 0–1: langas užsidega, vaikai iškyla */
    langas(u){ lm.color.setRGB(lerp(.14, 1, u), lerp(.2, .78, u), lerp(.31, .32, u)); sv.material.opacity = u * .7; vaikai.forEach((v, q) => { v.scale.y = Math.max(.001, clamp(u * 2.4 - .5 - q * .3, 0, 1)); }); },
    valyk(){ sm.dispose(); } };
}
