/* Namas, kuris prisimena – namo kevalas, kiemas ir dangus penkiais laikais (kambarius į vidų įstato vaizdai.js).
   kevalas(metai) → { g, w, h, cx, cy, kryptis, sviesa, atnaujink(t, dt) }
   1919 – medinis namas žiemą · 1926 – pavasarį · 1933 – vasaros vakarą (kieme jau plytos naujam namui)
   1936 – mūrinis modernistinis namas rudenį · 2026 – tas pats namas apleistas, virš stogo – ekskavatoriaus strėlė.
   Priekinė siena nuimta (z = +KD / 2). Aukšti daiktai priekiniame kieme statomi toli (z ≥ 10), kad neuždengtų kambarių. */
import { THREE, Kaupas, Glotnus, rnd } from "./lipdymas.js";
import { tinklas, tekstura, PI, BENDRA } from "./baldai.js";
import { asmuo } from "./zmones.js";
const KW = 4.4, KD = 3.4, KH = 2.7, PR = .2, AK = KH + .2, W = 2 * KW + PR, X0 = W / 2, Z0 = KD / 2, Y0 = -.3;      /* Y0 – žemės lygis */
const SNG = 0xf4f8fd;
/* dangus – nuo viršaus iki horizonto (horizontas ekrane maždaug ties 40 %) */
const LK = {
  1919: { r: "med", sez: "ziema", dang: ["#4878bc", "#86aedc", "#d4e2f0", "#f6e4d4", "#f6e4d4", "#f6e4d4"], zeme: 0xe8eef6, zeme2: 0xd4e0f0, hemi: [0xdce8ff, 0xb0bcd4, 1.1], sv: [0xffdcb4, 2.2, [-8, 6.5, 9]], sil: [0x90a8c4, 0xb4c6dc], deb: 0xffffff },
  1926: { r: "med", sez: "pavasaris", dang: ["#3a82d8", "#7ebcf0", "#cfe8f8", "#eef6e4", "#eef6e4", "#eef6e4"], zeme: 0x9cc45c, zeme2: 0x86b04c, hemi: [0xf2f8ff, 0x98a870, 1.15], sv: [0xfff2d8, 2.4, [-6, 11, 9]], sil: [0x6f9a80, 0x8fb490], deb: 0xffffff },
  1933: { r: "med", sez: "vasara", dang: ["#456ac0", "#9a8cc4", "#f4b48e", "#ffe0a8", "#ffe0a8", "#ffe0a8"], zeme: 0x8aac4c, zeme2: 0x769a40, hemi: [0xffe6cc, 0x8a8a58, 1.0], sv: [0xffb878, 2.5, [-10, 5.5, 8]], sil: [0x7a6a84, 0xa88890], deb: 0xffd8c0 },
  1936: { r: "mur", sez: "ruduo", dang: ["#2e3a78", "#6c5290", "#e48a78", "#ffc88a", "#ffc88a", "#ffc88a"], zeme: 0xa9b462, zeme2: 0x98a455, hemi: [0xffdcc8, 0x8a7468, 1.05], sv: [0xff9c62, 1.9, [-9, 5, 8]], sil: [0x5c4a74, 0x8a6480], deb: 0xe89a8c },
  2026: { r: "mur", sez: "velyvas", dang: ["#788aa0", "#a4b0bc", "#ccd2d6", "#dcdcd6", "#dcdcd6", "#dcdcd6"], zeme: 0x8c9168, zeme2: 0x7c8260, hemi: [0xeef2f8, 0x8c8a84, 1.3], sv: [0xf2f2ff, 1.2, [5, 10, 8]], sil: [0x8c96a4, 0x9aa3ae], deb: 0xe4e7ea }
};
/* ---------- pagalbinės formos ir raštai ---------- */
/* strypas tarp dviejų taškų */
const jung = (k, a, b, st, col, au) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; k.b(Math.hypot(dx, dy, dz), au || st, st, col, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(-dz, dx), Math.atan2(dy, Math.hypot(dx, dz))); };
/* gulsčia plokštė apvalintais kampais (vid – žiedo sienelės storis) */
function kont(w, d, r){ const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, PI / 2, PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, PI, PI * 1.5); return s; }
const plokste = (w, d, r, h, vid) => { const s = kont(w, d, r); if(vid) s.holes.push(kont(w - 2 * vid, d - 2 * vid, Math.max(.05, r - vid))); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 6 }).rotateX(-PI / 2); };
const pusskr = a0 => new THREE.CylinderGeometry(1, 1, 1, 14, 1, false, a0, PI).translate(0, .5, 0);       /* pusskritulė plokštė: a0 = 0 – į +x, PI – į −x */
const plytos = () => (q, w, h) => { q.fillStyle = "#cbbba8"; q.fillRect(0, 0, w, h); const r = rnd(3), bh = 8, bw = 25; for(let y = 0, e = 0; y < h; y += bh, e++) for(let x = -(e % 2) * bw / 2; x < w; x += bw){ const v = r(); q.fillStyle = `hsl(${9 + v * 9},${46 + v * 12}%,${37 + v * 12}%)`; q.fillRect(x + 1, y + 1, bw - 2, bh - 2); } };
const betonas = () => (q, w, h) => { q.fillStyle = "#a9a39a"; q.fillRect(0, 0, w, h); q.strokeStyle = "rgba(60,54,48,.4)"; q.lineWidth = 1.5; for(let x = -h; x < w; x += 9){ q.beginPath(); q.moveTo(x, h); q.lineTo(x + h, 0); q.stroke(); } };
const gontai = sez => (q, w, h) => { const r = rnd(7), eil = 18, eh = h / eil, pw = eh * 1.6; q.fillStyle = "#5e4630"; q.fillRect(0, 0, w, h);
  for(let e = 0; e < eil; e++) for(let x = -(e % 2) * pw / 2; x < w; x += pw){ const v = r(), y = e * eh; q.fillStyle = `hsl(${24 + v * 10},${26 + v * 12}%,${sez === "vasara" ? 36 + v * 9 : 32 + v * 9}%)`; q.beginPath(); q.roundRect(x + 1, y, pw - 2, eh + 5, [0, 0, 7, 7]); q.fill(); q.fillStyle = "rgba(26,14,6,.3)"; q.fillRect(x + 1, y + eh - 1, pw - 2, 4); }
  if(sez === "pavasaris" || sez === "vasara") for(let i = 0; i < 26; i++){ q.fillStyle = `rgba(${96 + r() * 30},${128 + r() * 30},60,${.12 + r() * .16})`; q.beginPath(); q.ellipse(r() * w, h * (.25 + r() * .75), 14 + r() * 40, 6 + r() * 12, 0, 0, 7); q.fill(); }
  if(sez === "ziema"){ const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#e3ecf8"); q.fillStyle = g; q.beginPath(); q.moveTo(0, 0); q.lineTo(w, 0); q.lineTo(w, h * .93); for(let x = w; x >= 0; x -= 26) q.quadraticCurveTo(x - 13, h * (.93 + r() * .06), x - 26, h * (.9 + r() * .05)); q.closePath(); q.fill();
    q.strokeStyle = "rgba(150,176,214,.35)"; q.lineWidth = 3; for(let e = 2; e < eil; e += 3){ q.beginPath(); for(let x = 0; x <= w; x += 40) q.lineTo(x, e * eh + Math.sin(x * .03 + e) * 5); q.stroke(); } } };

/* ---------- augalai ---------- */
function egle(c, x, z, s, sn){ const { k } = c; k.c(.17 * s, .1 * s, 1.1 * s, 0x6a4a30, x, Y0, z, 6);
  for(let i = 0; i < 5; i++){ const y = Y0 + (.7 + i * .95) * s, rr = (1.55 - i * .28) * s, hh = 1.6 * s; k.k(rr, hh, [0x2f5a3a, 0x356442, 0x2a5034][i % 3], x, y, z, 8, 0, i * .4); if(sn) k.k(rr * .8, hh * .8, SNG, x, y + hh * .215, z, 8, 0, i * .4); } }
/* lapuotis: o = { s, hk – kamieno aukštis, rl – lajos spindulys, rk, kam, berzas, laja: [spalvos] | null, n, rg, sak, sn, obuol } */
function medis(c, x, z, o){ const { k, G, r } = c, s = o.s || 1, hk = (o.hk || 2.4) * s, rl = (o.rl || 1.6) * s, rk = (o.rk || .2) * s, kam = o.kam || 0x6a4a34, cy = Y0 + hk + rl * .75, n = o.n || 9, ns = o.sak || 5;
  G.c(rk, rk * (o.laja ? .5 : .12), hk + rl * (o.laja ? .7 : .95), kam, x, Y0, z, 9, 0, 0, o.pasv || 0);
  if(o.berzas) for(let i = 0; i < 7; i++) k.b(.14 * s, .04 * s, .03, 0x2e2a28, x + (r() - .5) * .08 * s, Y0 + (.45 + i * .5) * s, z + rk * (1 - i * .06), 0, (r() - .5) * .3);
  for(let i = 0; i < ns; i++){ const u = i / ns * 6.28 + r(), il = rl * (.75 + r() * .5), kl = .45 + r() * .4, yb = Y0 + hk * (.7 + r() * .45), sp = o.kam2 || kam; k.c(.05 * s, .014 * s, il, sp, x, yb, z, 5, 0, u, kl);
    if(!o.laja) for(const [d, du, dk] of [[.4, .7, .25], [.62, -.6, .35]]){ const px = x - Math.sin(kl) * Math.cos(u) * il * d, py = yb + Math.cos(kl) * il * d, pz = z + Math.sin(kl) * Math.sin(u) * il * d; k.c(.026 * s, .008 * s, il * (.62 - d * .3), sp, px, py, pz, 4, 0, u + du, kl + dk); } }
  if(o.laja) for(let i = 0; i < n; i++){ const u = i / n * 6.28 + r() * .8, d = rl * (.2 + r() * .62); k.s((o.rg || .75) * s * (.75 + r() * .5), o.laja[Math.floor(r() * o.laja.length)], x + Math.cos(u) * d, cy + (r() - .4) * rl * .9, z + Math.sin(u) * d * .8, 1, .85, 1, 1); }
  if(o.sn) for(let i = 0; i < 7; i++) k.s(.26 * s, SNG, x + (r() - .5) * rl * 1.3, cy + (r() - .45) * rl, z + (r() - .5) * rl, 1.7, .42, 1.2, 1);
  if(o.obuol) for(let i = 0; i < o.obuol; i++){ const u = r() * 6.28; G.sm(.085 * s + .03, 0xd8382a, x + Math.cos(u) * rl * .8, cy - rl * (.15 + r() * .5), z + Math.abs(Math.sin(u)) * rl * .7 + .1); } }
function geles(c, x0, x1, z, tip, zing){ const { k, G, r } = c; for(let x = x0; x <= x1; x += (zing || .3) * (.8 + r() * .4)){ const zz = z + (r() - .5) * .3;
    if(tip === "saul"){ const h = 1.35 + r() * .5; k.b(.035, h, .035, 0x4a8a3a, x, Y0 + h / 2, zz); k.b(.2, .02, .1, 0x4a8a3a, x + .1, Y0 + h * .55, zz, 0, .4); k.c(.21, .21, .04, 0xf4c020, x, Y0 + h, zz + .02, 10, PI / 2 - .25); k.c(.1, .1, .05, 0x5a3a1a, x, Y0 + h, zz + .035, 8, PI / 2 - .25); }
    else if(tip === "astr"){ k.s(.17, 0x5a8a44, x, Y0 + .09, zz, 1.25, .75, 1, 1); for(let i = 0; i < 3; i++) G.sm(.062, [0x8a5ac8, 0xd84a8a, 0xf4f0f0, 0xa84ac0][Math.floor(r() * 4)], x + (i - 1) * .1, Y0 + .22 + (i % 2) * .05, zz + .08, 1, .75, 1); }
    else { const h = .3 + r() * .12; k.b(.022, h, .022, 0x4a8a3a, x, Y0 + h / 2, zz); G.sm(tip === "astr" ? .075 : .06, (tip === "astr" ? [0x8a5ac8, 0xd84a8a, 0xf4f0f0, 0xa84ac0] : [0xe8342a, 0xf4c020, 0xf07a9a, 0xfff0f0])[Math.floor(r() * 4)], x, Y0 + h + .03, zz, tip === "astr" ? 1 : .8, tip === "astr" ? .7 : 1.25, tip === "astr" ? 1 : .8); } } }

/* ---------- kiemo daiktai ---------- */
function tvora(c, z, o){ const { k, G, r } = c, x1 = 8.4, sp = o.sp, sp2 = o.sp2 || sp;
  if(o.tip === "stat"){
    for(let x = -x1; x <= x1; x += .21){ if(Math.abs(x) < .95) continue; const h = .82 + ((Math.round(x / .21) & 1) ? .05 : 0); k.b(.13, h, .03, sp, x, Y0 + h / 2 + .04, z); }
    for(const s of [-1, 1]){ for(const y of [.28, .66]) k.b(x1 - .95, .07, .05, sp2, s * (x1 + .95) / 2, Y0 + y, z - .03); for(let x = .95; x <= x1; x += 2.48) k.b(.13, 1.0, .13, sp2, s * x, Y0 + .5, z - .06); }
    k.at(new THREE.Matrix4().makeRotationY(1.15).setPosition(-.95, Y0, z - .06)); for(let i = 0; i < 8; i++) k.b(.13, .8, .03, sp, .16 + i * .21, .44, 0); for(const y of [.28, .66]) k.b(1.72, .07, .04, sp2, .9, y, -.03); k.at(null);
    if(o.sn){ for(const s of [-1, 1]){ for(let x = 1.3; x < x1; x += .8 + r() * .6) G.sm(.13, SNG, s * x, Y0 + .93, z, 2.6 + r(), .5, .6); for(let x = .95; x <= x1; x += 2.48) G.sm(.11, SNG, s * x, Y0 + 1.04, z - .06, 1, .6, 1); } }
  } else if(o.tip === "mur"){
    for(let x = 1.05; x <= x1 + 1; x += 2.1) for(const s of [-1, 1]){ k.b(.32, 1.15, .32, sp, s * x, Y0 + .575, z); k.b(.4, .07, .4, sp2, s * x, Y0 + 1.185, z); if(x > 1.1){ const xm = s * (x - 1.05); k.b(1.78, .36, .2, sp, xm, Y0 + .18, z); k.b(1.78, .035, .035, o.met, xm, Y0 + 1.04, z); for(let i = 0; i < 10; i++) k.b(.026, .7, .026, o.met, xm + (i - 4.5) * .178, Y0 + .7, z); } }
    for(const s of [-1, 1]){ k.at(new THREE.Matrix4().makeRotationY(s * 1.2).setPosition(s * .9, Y0, z)); for(let i = 0; i < 5; i++) k.b(.026, .95, .026, o.met, -s * (.1 + i * .17), .55, 0); for(const y of [.12, 1.0]) k.b(.84, .035, .035, o.met, -s * .43, y, 0); k.at(null); }
  } else {                                                                                   /* statybų aptvaras */
    for(let x = -7.7; x <= 7.71; x += 2.2){ const tar = Math.abs(x) < .1; k.b(.5, .16, .3, 0xb9b4aa, x - 1.1, Y0 + .08, z); if(tar) continue; for(const s of [-1, 1]) k.b(.045, 1.9, .045, 0x9aa0a6, x + s * 1.02, Y0 + 1.05, z); for(const y of [.2, 1.95]) k.b(2.08, .045, .045, 0x9aa0a6, x, Y0 + y, z); for(let i = 0; i < 11; i++) k.b(.014, 1.75, .014, 0xaab0b6, x + (i - 5) * .19, Y0 + 1.07, z); for(let i = 0; i < 5; i++) k.b(2.0, .014, .014, 0xaab0b6, x, Y0 + .45 + i * .32, z); }
    k.b(.5, .16, .3, 0xb9b4aa, 8.8, Y0 + .08, z); for(let i = 0; i < 11; i++) k.b(.2, .09, .012, i % 2 ? 0xf4f0ea : 0xd8322a, -1.0 + i * .2, Y0 + 1.05 - Math.sin(i / 10 * PI) * .1, z);
    k.prism(.03, .5, .58, 0xf4c020, -2.2, Y0 + 1.15, z + .04, PI / 2); k.b(.045, .2, .012, 0x1e1e1e, -2.2, Y0 + 1.38, z + .06); k.b(.045, .045, .012, 0x1e1e1e, -2.2, Y0 + 1.24, z + .06);
  } }
function sulinys(c, x, z, sn){ const { k, G } = c, M = 0x8a6a4c, M2 = 0x6f5238;
  for(let i = 0; i < 4; i++){ const y = Y0 + .11 + i * .2; for(const s of [-1, 1]){ G.c(.1, .1, 1.24, i % 2 ? M : M2, x - .62, y, z + s * .45, 8, 0, 0, -PI / 2); G.c(.1, .1, 1.24, i % 2 ? M2 : M, x + s * .45, y + .1, z - .62, 8, PI / 2); } }
  for(const s of [-1, 1]) k.b(.1, 1.5, .1, M2, x + s * .62, Y0 + .75, z); k.prism(1.7, .34, 1.2, 0x7a5a3c, x, Y0 + 1.46, z); if(sn) k.prism(1.75, .34, 1.26, SNG, x, Y0 + 1.52, z);
  G.c(.06, .06, 1.24, M, x - .62, Y0 + 1.18, z, 8, 0, 0, -PI / 2); k.b(.03, .26, .03, 0x3a3a40, x + .7, Y0 + 1.07, z); k.b(.03, .03, .2, 0x3a3a40, x + .7, Y0 + .95, z + .09); k.b(.02, .3, .02, 0xd8c8a0, x, Y0 + 1.02, z); G.c(.13, .16, .26, 0x8a7a68, x, Y0 + .72, z, 10); if(sn) G.sm(.2, SNG, x + .5, Y0 + .94, z + .45, 1.8, .4, 1.2); }
function vista(c, x, z, ry, sp, gaidys){ const q = new Glotnus(31), g = new THREE.Group(), s = gaidys ? 1.2 : 1; q.j = .02;
  q.sm(.16 * s, sp, 0, .24 * s, 0, .85, .82, 1.15); q.sm(.085 * s, sp, 0, .4 * s, .15 * s); q.k(.025 * s, .07 * s, 0xe8a030, 0, .4 * s, .22 * s, 6, PI / 2); q.sm(.035 * s, 0xd8322a, 0, .49 * s, .15 * s, .5, gaidys ? 1.5 : 1, 1.3); q.sm(.1 * s, gaidys ? 0x2a4a3a : sp, 0, .36 * s, -.2 * s, .5, gaidys ? 1.6 : 1.1, .9); for(const a of [-1, 1]){ q.c(.012, .012, .13 * s, 0xe8a030, a * .05, 0, 0, 5); q.sm(.014, 0x1e1410, a * .04 * s, .42 * s, .21 * s); }
  const m = tinklas(q); g.add(m); g.position.set(x, Y0, z); g.rotation.y = ry; c.g.add(g); const ph = x * 3 + z; c.an.push(t => { const a = Math.sin(t * 1.3 + ph); m.rotation.x = a > .3 ? Math.abs(Math.sin(t * 7 + ph)) * .55 : 0; }); }
function dumai(c, x, y, z, sp, n){ const P = []; for(let i = 0; i < (n || 6); i++){ const m = new THREE.Mesh(DG, new THREE.MeshBasicMaterial({ color: sp, transparent: true, opacity: 0, depthWrite: false })); c.g.add(m); P.push(m); }
  c.an.push(t => P.forEach((m, i) => { const p = (t * .1 + i / P.length) % 1; m.position.set(x + p * p * 2.4 + Math.sin(t * .7 + i * 2) * .12 * p, y + p * 3.4, z); m.scale.setScalar(.16 + p * .8); m.material.opacity = Math.min(1, p * 7) * (1 - p) * .62; })); }
const DG = new THREE.SphereGeometry(1, 8, 6); BENDRA.add(DG);
function krituliai(c, n, sp, dyd, gr, sup){ const ge = new THREE.BufferGeometry(), p = new Float32Array(n * 3), r = c.r, F = []; for(let i = 0; i < n; i++){ p[i * 3] = -11 + r() * 22; p[i * 3 + 1] = Y0 + r() * 13; p[i * 3 + 2] = -4 + r() * 16; F.push(r() * 6.28); } ge.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(ge, new THREE.PointsMaterial({ color: sp, size: dyd, map: tekstura(32, 32, q => { q.fillStyle = "#fff"; q.beginPath(); q.arc(16, 16, 14, 0, 7); q.fill(); }), alphaTest: .4, transparent: true, sizeAttenuation: true })); m.frustumCulled = false; c.g.add(m);
  c.an.push((t, dt) => { const d = dt || .016; for(let i = 0; i < n; i++){ p[i * 3 + 1] -= gr * d * (.7 + (i % 5) * .15); p[i * 3] += Math.sin(t * .9 + F[i]) * sup * d; if(p[i * 3 + 1] < Y0) p[i * 3 + 1] = Y0 + 13; } ge.attributes.position.needsUpdate = true; }); }

/* ---------- medinis namas (1919–1933) ---------- */
function medinis(c){ const { k, G, g, r, sez } = c, H = AK, zm = sez === "ziema", RS = 0x9a6c40, GAL = 0xdcb680;
  k.b(W + .5, .3, KD + .3, 0x6f6a64, 0, -.16, -.02);
  for(let x = -X0 - .35; x <= X0 + .36; x += .4) G.sm(.16 + r() * .06, [0x8f8a84, 0xa39c92, 0x7d7a78, 0xb0a698][Math.floor(r() * 4)], x + (r() - .5) * .05, -.15, Z0 + .13, 1.3, .95, 1);
  k.b(W + .56, .07, .08, 0x7a5030, 0, -.03, Z0 + .03); k.b(1.7, .13, .5, 0x8a6240, 0, Y0 + .07, Z0 + .52); if(zm) G.sm(.3, SNG, 0, Y0 + .13, Z0 + .52, 2.6, .25, .8);
  /* rąstų sienos: priekyje matyti apvalūs galai */
  for(const s of [-1, 1]) for(let i = 0; i < 11; i++){ const y = .135 + i * .252, x = s * (X0 + .15); G.c(.135, .135, KD + .46, RS, x, y, -Z0 - .28, 12, PI / 2); G.c(.118, .118, .014, GAL, x, y, Z0 + .178, 12, PI / 2); G.c(.055, .055, .016, 0xc89c62, x + .01, y - .005, Z0 + .18, 8, PI / 2); }
  for(let i = 0; i < 14; i++){ const y = .097 + i * .193; G.c(.097, .097, KD + .16, RS, 0, y, -Z0, 10, PI / 2); G.c(.085, .085, .014, GAL, 0, y, Z0 + .158, 10, PI / 2); G.c(.04, .04, .016, 0xc89c62, .006, y, Z0 + .16, 7, PI / 2); }
  k.b(W + .6, H, .2, RS, 0, H / 2, -Z0 - .12); k.b(W + .64, .2, KD + .5, 0x8a5c34, 0, KH + .1, -.05); for(let x = -4.3; x <= 4.31; x += .86) k.b(.17, .15, .08, GAL, x, KH + .1, Z0 + .22);
  /* gontų stogas */
  const hr = 2.2, e = .8, zs = Z0 + e, Ls = Math.hypot(hr, zs), kam = Math.atan2(hr, zs), SW = W + 1.5;
  k.prism(SW - .1, hr - .03, 2 * zs - .1, 0x6a4c30, 0, H + .04, 0);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(SW, Ls + .12), new THREE.MeshLambertMaterial({ map: tekstura(1060, 340, gontai(sez)) })); st.position.set(0, H + .04 + hr / 2, zs / 2); st.rotation.x = kam - PI / 2; st.translateZ(.03); st.castShadow = st.receiveShadow = true; g.add(st);
  k.b(SW, .09, .05, 0x5a3c22, 0, H + .01, zs + .02); for(let x = -SW / 2 + .3; x < SW / 2; x += .92) k.b(.09, .11, .5, 0x7a5434, x, H - .04, zs - .27);
  for(const s of [-1, 1]){ k.b(.08, .18, Ls + .16, zm ? 0xe6edf6 : 0x8a6240, s * SW / 2, H + .1 + hr / 2, zs / 2, 0, 0, kam); k.b(.06, .5, .06, 0x8a6240, s * SW / 2, H + hr + .22, 0); }
  if(zm){ k.b(SW + .06, .1, .5, SNG, 0, H + hr + .04, -.05); for(let x = -SW / 2 + .15; x < SW / 2; x += .14 + r() * .32) G.k(.03, .1 + r() * r() * .5, 0xdcecfa, x, H + .0, zs + .02, 6, PI); }
  /* kaminas */
  const kx = 1.9, kz = -.5, ky = H + hr * (1 - Math.abs(kz) / zs), km = new THREE.Mesh(new THREE.BoxGeometry(.62, 1.4, .62), new THREE.MeshLambertMaterial({ map: tekstura(124, 280, plytos()) })); km.position.set(kx, ky + .4, kz); km.castShadow = true; g.add(km);
  k.b(.76, .09, .76, 0x8a4a34, kx, ky + 1.12, kz); if(zm) G.sm(.3, SNG, kx, ky + 1.2, kz, 1.25, .4, 1.25); dumai(c, kx, ky + 1.3, kz, zm ? 0xf4f6fa : 0xe4ded8);
}

/* ---------- mūrinis namas (1936, 2026) ---------- */
function murinis(c){ const { k, G, sv, g, r, m } = c, H = 2 * AK, sen = m > 2000, T = sen ? 0xd0cabd : 0xf6efe0, T2 = sen ? 0xb9b2a4 : 0xe4dac4, MET = sen ? 0x7a4e38 : 0x2c3038;
  k.b(W + 1.0, .32, KD + .7, 0x8f8a86, 0, -.16, -.1); k.b(W + 1.8, .1, 1.1, sen ? 0xa29c92 : 0xb8b0a4, 0, Y0 + .05, Z0 + .8);
  for(const s of [-1, 1]) k.b(.34, H, KD + .34, T, s * (X0 + .17), H / 2, -.17);
  k.b(PR - .03, H, KD, T2, 0, H / 2, 0); k.b(W + .68, H, .3, T, 0, H / 2, -Z0 - .19); k.b(W, .2, KD, 0xb9b1a4, 0, AK - .1, 0);
  /* pjūvio paviršiai: plytos ir betonas */
  const pj = (w, h, x, y, fn, dz) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tekstura(w * 110, h * 110, fn) })); q.position.set(x, y, Z0 + (dz || .004)); q.receiveShadow = true; g.add(q); };
  for(const s of [-1, 1]) pj(.27, H, s * (X0 + .155), H / 2, plytos()); pj(PR - .07, H, 0, H / 2, plytos()); pj(W, .2, 0, AK - .1, betonas(), .007); pj(W + .6, .28, 0, -.16, betonas(), .355);
  /* plokščias stogas su parapetu apvalintais kampais */
  const RW = W + 1.3, RD = KD + 1.0, ty = H + .29;
  k.add(plokste(RW - .3, RD - .3, .4, .1), 0, H - .005, 0, 1, 1, 1, T2); k.add(plokste(RW, RD, .5, .2), 0, H + .09, 0, 1, 1, 1, T); k.add(plokste(RW, RD, .5, .42, .18), 0, ty, 0, 1, 1, 1, T); k.add(plokste(RW + .08, RD + .08, .54, .05, .27), 0, ty + .42, 0, 1, 1, 1, sen ? 0x6a6660 : 0x565c66); k.add(plokste(RW - .34, RD - .34, .34, .03), 0, ty, 0, 1, 1, 1, 0x8a867e);
  for(const y of [.14, .26]) k.b(RW - 1.3, .022, .02, T2, 0, ty + y, RD / 2 + .004);
  /* laiptinės bokštelis su apvaliu langu */
  const tx = -2.7, tz = -.7; G.rb(1.8, 1.35, 1.5, .24, T, tx, ty + .66, tz); G.rb(2.0, .1, 1.7, .05, T2, tx, ty + 1.38, tz); G.tor(.31, .05, T2, tx, ty + .78, tz + .755);
  (sen ? G : sv).c(.27, .27, .03, sen ? 0x56626e : 0xffdf9a, tx, ty + .78, tz + .736, 18, PI / 2); G.rb(.035, .52, .03, .01, T2, tx, ty + .78, tz + .775); G.rb(.52, .035, .03, .01, T2, tx, ty + .78, tz + .775);
  /* kaminas */
  k.b(.56, 1.1, .56, T, 2.7, ty + .55, -1.05); k.b(.6, .26, .6, 0xa8553a, 2.7, ty + 1.2, -1.05); k.b(.7, .06, .7, 0x4a4a50, 2.7, ty + 1.36, -1.05);
  if(!sen){ dumai(c, 2.7, ty + 1.5, -1.05, 0xd8c8cc, 5);
    /* radijo antena */
    for(const s of [-1, 1]){ G.c(.035, .02, 2.5, 0x5a4634, s * 4.4, ty + .3, -1.7, 6); G.sm(.04, 0xf4f0e6, s * 4.2, ty + 2.77, -1.7); } jung(k, [-4.4, ty + 2.78, -1.7], [0, ty + 2.56, -1.7], .016, 0x2a2a2a); jung(k, [0, ty + 2.56, -1.7], [4.4, ty + 2.78, -1.7], .016, 0x2a2a2a); jung(k, [-4.4, ty + 2.78, -1.7], [tx - .5, ty + 1.42, tz - .2], .014, 0x2a2a2a);
    /* gultai ir vazonai stogo terasoje */
    for(const [x, ry] of [[.4, .25], [1.6, -.2]]){ k.at(new THREE.Matrix4().makeRotationY(ry).setPosition(x, ty, .5)); for(const i of [-1, 0, 1]) k.b(.17, .02, 1.0, i ? 0xf4f0e6 : 0xd8482f, i * .17, .52, -.1, 0, 0, .72); for(const s of [-1, 1]){ k.b(.03, .03, 1.15, 0x8a6240, s * .27, .5, -.1, 0, 0, .72); k.b(.03, .03, .9, 0x8a6240, s * .27, .3, .02, 0, 0, -.55); } k.at(null); }
    for(const x of [-4.35, 4.35]){ G.c(.2, .26, .3, 0xb5673a, x, ty, 1.5, 12); k.s(.3, 0x4a7a3a, x, ty + .52, 1.5, 1, 1, 1, 1); }
  } else {
    /* palydovinė lėkštė, sena televizijos antena, lietaus dryžiai, nukritęs tinkas, balandžiai */
    G.sf(.42, 0xd8dce0, tx + .55, ty + 1.86, tz + .3, 1, 1, .2, -.45, .5); G.c(.022, .022, .5, 0x6a6e74, tx + .55, ty + 1.4, tz + .2, 5);
    G.c(.022, .022, 1.7, 0x7a4e38, 2.98, ty + .9, -1.05, 5); k.b(.03, .03, 1.2, 0x7a4e38, 2.98, ty + 2.5, -1.05); for(let i = 0; i < 5; i++) k.b(.95 - i * .13, .022, .022, 0x7a4e38, 2.98, ty + 2.5, -1.55 + i * .25);
    for(let i = 0; i < 10; i++){ const h = .14 + r() * .2; k.b(.04 + r() * .06, h, .012, 0xa49e90, -4.7 + r() * 9.4, ty + .42 - h / 2, RD / 2 + .004); }
    for(const [x, w] of [[-3.4, .7], [1.3, .5], [3.8, .62]]){ k.b(w, .2, .014, 0xa8553a, x, ty + .16, RD / 2 + .006); k.b(w * .5, .1, .014, 0xa8553a, x + .15, ty + .3, RD / 2 + .006); }
    for(const x of [-.7, -.3, 3.3]){ G.sm(.09, 0x8a909a, x, ty + .56, RD / 2 - .1, 1, .85, 1.4); G.sm(.05, 0x7a808a, x, ty + .66, RD / 2 - .02); G.k(.012, .04, 0xe8a030, x, ty + .66, RD / 2 + .025, 5, PI / 2); }
  }
  /* apvalus balkonas dešinėje */
  const bx = X0 + .34, by = AK - .14, bz = .15, bR = 1.15; k.add(pusskr(0), bx, by, bz, bR, .16, bR, T);
  for(let i = 0; i <= 10; i++){ const u = i / 10 * PI, px = bx + Math.sin(u) * (bR - .06), pz = bz + Math.cos(u) * (bR - .06); k.b(.03, .9, .03, MET, px, by + .61, pz); if(i){ const v = (i - 1) / 10 * PI, qx = bx + Math.sin(v) * (bR - .06), qz = bz + Math.cos(v) * (bR - .06); for(const y of [.5, .78, 1.06]) jung(k, [qx, by + y, qz], [px, by + y, pz], .03, MET); } }
  if(!sen) for(const u of [.55, 1.57, 2.6]){ const px = bx + Math.sin(u) * (bR + .02), pz = bz + Math.cos(u) * (bR + .02); k.b(.5, .16, .18, 0x8a5a34, px, by + .98, pz, u - PI / 2); for(let i = -1; i <= 1; i++) G.sm(.075, i ? 0xd8322a : 0xf07a6a, px + Math.cos(u) * i * .14, by + 1.12, pz - Math.sin(u) * i * .14); }
  /* įėjimo stogelis kairėje */
  const ex = -X0 - .34, ez = .2; k.add(pusskr(PI), ex, 2.3, ez, 1.0, .1, 1.0, T); G.c(.07, .07, 2.6, T, ex - .78, Y0, ez, 10); for(const [rr, hh] of [[1.25, .1], [.95, .2]]) k.add(pusskr(PI), ex, Y0, ez, rr, hh, rr, 0xa8a094);
  G.rb(.06, 2.0, .9, .02, sen ? 0x6a5a48 : 0x5a3a22, ex + .02, 1.0, ez); if(sen) G.sm(.09, 0xc8ccd0, ex - .4, 2.2, ez); else sv.s(.09, 0xffe9a8, ex - .4, 2.2, ez, 1, 1, 1, 2);
}

/* ---------- ekskavatoriaus strėlė už namo (2026) ---------- */
function ekskavatorius(c){ const q = new Kaupas(77), Y = 0xf0b414, D = 0x2a2c30, CH = 0xc8ccd0, isor = new THREE.Group(), vid = new THREE.Group(); q.j = .02;
  const a = [0, 0, 0], b = [3.0, 4.6, 0], d = [5.4, 3.9, 0];
  jung(q, a, b, .45, Y, .72); jung(q, b, d, .38, Y, .5); for(const p of [b, d]) q.c(.36, .36, .52, D, p[0], p[1], -.26, 10, PI / 2);
  jung(q, [.9, -.1, .3], [2.0, 2.4, .3], .2, D); jung(q, [.9, -.1, -.3], [2.0, 2.4, -.3], .2, D); jung(q, [1.6, 3.3, 0], [3.2, 5.25, 0], .2, D); jung(q, [2.4, 4.3, 0], [3.3, 5.35, 0], .1, CH); jung(q, [4.3, 4.6, 0], [5.5, 4.35, 0], .18, D);
  /* kaušas */ q.b(1.0, .09, 1.02, 0x4a4c50, 5.95, 3.42, 0, 0, -1.25); q.b(.95, .09, 1.02, 0x4a4c50, 5.75, 2.92, 0, 0, -.2); for(const s of [-1, 1]) q.b(.95, .85, .07, 0x5a5c60, 5.72, 3.3, s * .5, 0, -.3); for(let i = 0; i < 4; i++) q.k(.07, .3, CH, 5.25, 2.98, -.36 + i * .24, 4, 0, 0, PI / 2 + .2);
  vid.add(tinklas(q)); isor.add(vid); isor.position.set(2.7, 3.75, -5.7); isor.rotation.y = -2.04; c.g.add(isor); c.an.push(t => { vid.rotation.z = Math.sin(t * .5) * .012; }); }

/* ---------- kiemas pagal metų laiką ---------- */
function kiemas(c){ const { k, G, sv, r, sez, m } = c, F = 13.2;                         /* F – tvoros vieta */
  if(sez === "ziema"){
    for(let z = Z0 + 1; z < F + 2.5; z += .5){ const rr = .55 + r() * .2; k.c(rr, rr, .016, 0xcfdcec, (r() - .5) * .25, Y0 + .004, z, 7); } for(let i = 0; i < 18; i++) k.b(.1, .012, .2, 0xaec0d8, (i % 2 ? .14 : -.14), Y0 + .022, Z0 + 1.3 + i * .5, .1);
    for(const [x, z, s] of [[-3.7, 2.5, 1.3], [3.9, 2.7, 1.1], [-5.8, 6, 1.6], [5.4, 7, 1.5], [-2.6, F + .7, 1.2], [3.4, F + .8, 1.3], [-6.5, F + .5, 1.5], [6.6, F + .6, 1.4], [-1.9, 8.2, 1.0], [2.2, 6.2, .9], [5.6, -1, 1.6], [-5.8, -1.5, 1.5]]) G.sf(1, SNG, x, Y0 - .03, z, 1.5 * s, .3 * s, .8 * s);
    tvora(c, F, { tip: "stat", sp: 0x8a6a4c, sp2: 0x6f5238, sn: 1 }); sulinys(c, 3.3, F - 1.0, 1);
    egle(c, -7.4, -3.5, 1.25, 1); egle(c, 7.8, -5, 1.5, 1); egle(c, -2.6, -8.5, 1.8, 1); egle(c, 6.2, 2.2, .7, 1); egle(c, -3.0, F - .9, .42, 1);
    medis(c, 3.6, -7.5, { berzas: 1, s: 1.35, hk: 4.4, rl: 2.1, kam: 0xf2efe6, kam2: 0x5a4a44, sak: 9 }); medis(c, -6.6, 2.8, { berzas: 1, s: .9, hk: 3.6, rl: 1.7, kam: 0xf2efe6, kam2: 0x5a4a44, sak: 7 });
    /* rogės, malkos, varnos */
    for(const s of [-1, 1]){ k.b(.05, .05, 1.2, 0x7a5434, -2.2 + s * .22, Y0 + .03, 5.6, .5); k.b(.04, .2, .04, 0x7a5434, -2.2 + s * .22, Y0 + .14, 5.6, .5); } k.b(.52, .04, .9, 0xa87a4c, -2.2, Y0 + .26, 5.6, .5);
    for(let j = 0; j < 4; j++) for(let i = 0; i < 6 - (j > 2 ? 1 : 0); i++){ G.c(.11, .11, .55, 0x9a6c40, -5.4 - i * .225 - (j % 2) * .11, Y0 + .11 + j * .2, 1.0, 8, PI / 2); G.c(.095, .095, .012, 0xdcb680, -5.4 - i * .225 - (j % 2) * .11, Y0 + .11 + j * .2, 1.55, 8, PI / 2); } G.sm(.3, SNG, -5.95, Y0 + .9, 1.25, 2.4, .35, 1.1);
    for(const x of [-4.6, -4.25, 5.3]){ G.sm(.1, 0x1e2026, x, Y0 + 1.06, F, 1, .9, 1.5); G.sm(.06, 0x1e2026, x, Y0 + 1.16, F + .1); G.k(.018, .07, 0x3a3a40, x, Y0 + 1.16, F + .15, 5, PI / 2); }
    krituliai(c, 150, 0xffffff, .17, .8, .35);
  } else if(sez === "pavasaris" || sez === "vasara"){ const vas = sez === "vasara";
    for(let z = Z0 + 1; z < F + 2.5; z += .55){ const rr = .5 + r() * .15; k.c(rr, rr, .016, 0xd8c49a, (r() - .5) * .2, Y0 + .004, z, 7); }
    tvora(c, F, { tip: "stat", sp: vas ? 0xe9e2d0 : 0xa8845c, sp2: vas ? 0xcfc6b0 : 0x8a6a4c }); sulinys(c, 3.3, F - 1.0);
    egle(c, -7.4, -3.5, 1.3); egle(c, 7.8, -5, 1.55); egle(c, -2.6, -8.5, 1.85);
    const lj = vas ? [0x6fa646, 0x5f963c, 0x82b452] : [0xb4d86a, 0xa2cc5c, 0xc6e27a];
    medis(c, 3.6, -7.5, { berzas: 1, s: 1.4, hk: 4.4, rl: 2.1, kam: 0xf2efe6, kam2: 0x5a4a44, laja: lj, n: 13, rg: .9 }); medis(c, -6.6, 2.8, { berzas: 1, s: .95, hk: 3.6, rl: 1.7, kam: 0xf2efe6, kam2: 0x5a4a44, laja: lj, n: 10 });
    medis(c, -3.2, F - .9, vas ? { s: .5, hk: 2.2, rl: 1.6, laja: [0x5f963c, 0x6fa646, 0x548a36], n: 10, obuol: 12 } : { s: .42, hk: 2.2, rl: 1.6, laja: [0xfff2f6, 0xffd6e2, 0xf8e6ee, 0xb4d86a], n: 11 });
    medis(c, 6.4, 3.0, vas ? { s: .8, hk: 2.0, rl: 1.9, laja: [0x5f963c, 0x6fa646, 0x548a36], n: 12, obuol: 16 } : { s: .75, hk: 2.0, rl: 1.9, laja: [0xfff2f6, 0xffd6e2, 0xf8e6ee, 0xb4d86a], n: 13 });
    if(vas){ geles(c, -7.6, -1.3, F - .45, "saul", .62); geles(c, 1.4, 7.6, F - .45, "saul", .62);
      /* plytos ir smėlis naujam namui, kuoliukai su virve */
      for(const [bx, bz, n] of [[1.6, 6.4, 6], [2.8, 6.9, 4]]) for(let j = 0; j < n; j++) for(let i = 0; i < 8; i++) k.b(.25, .08, .12, [0xb0583a, 0xa04e32, 0xbc6444][(i + j) % 3], bx + (i % 4) * .27 - .4, Y0 + .045 + j * .085, bz + (i > 3 ? .14 : 0) + (j % 2) * .02, j % 2 ? 0 : .04);
      k.k(.9, .55, 0xe0c890, 2.2, Y0, 8.9, 9); k.b(.05, 1.1, .05, 0x8a6240, 2.5, Y0 + .5, 8.8, 0, .35); k.b(.24, .3, .03, 0x6a6e74, 2.7, Y0 + .98, 8.8, 0, .35);
      const K = [[-3.9, 6.6], [-1.3, 6.6], [-1.3, 10.2], [-3.9, 10.2]]; K.forEach((p, i) => { k.b(.06, .5, .06, 0xe8dcc0, p[0], Y0 + .25, p[1]); const q = K[(i + 1) % 4]; jung(k, [p[0], Y0 + .42, p[1]], [q[0], Y0 + .42, q[1]], .016, 0xd8482f); });
    } else { geles(c, -1.05, -.95, Z0 + 1.2, "tulp"); for(const s of [-1, 1]) for(let z = 3.4; z < F - .6; z += 1.5) geles(c, s * .95 - .25, s * .95 + .25, z, "tulp", .2); geles(c, -4.4, -1.2, Z0 + .9, "tulp", .34); geles(c, 1.2, 4.4, Z0 + .9, "tulp", .34); }
    vista(c, -2.0, 5.6, .8, 0xf4ecd8); vista(c, -1.4, 6.5, -1.9, 0xb8763a); vista(c, 1.9, 7.4, 2.6, 0xf4ecd8); vista(c, 2.4, 4.6, -.6, 0xa85a2a, 1);
  } else { const sen = m > 2000, T = sen ? 0xc9c3b6 : 0xf2ead8;
    /* plytelių takas */ for(let z = Z0 + 1.6, i = 0; z < 13.5; z += .62, i++) k.b(1.1, .03, .55, (sen ? [0xa09a90, 0x969088] : [0xcfc4b0, 0xc2b6a0])[i % 2], sen ? (r() - .5) * .12 : 0, Y0 + .012, z, sen ? (r() - .5) * .2 : 0);
    if(!sen){ tvora(c, F, { tip: "mur", sp: T, sp2: 0xe0d6c0, met: 0x2c3038 });
      medis(c, -6.2, -7.5, { s: 1.45, hk: 3.4, rl: 2.5, laja: [0xe08a34, 0xd96a2c, 0xf0b040, 0xc8502a], n: 15, rg: 1.0 }); medis(c, 7.6, -3.5, { s: 1.25, hk: 2.8, rl: 2.2, laja: [0xf0b040, 0xe8a030, 0xe08a34], n: 13 }); medis(c, -7.8, -2.5, { s: 1.1, hk: 2.8, rl: 2.2, laja: [0xd96a2c, 0xc8502a, 0xe08a34], n: 12 });
      for(let i = 0; i < 90; i++){ const u = r() * 6.28, d = 2 + r() * 9; k.b(.13, .014, .09, [0xe08a34, 0xd96a2c, 0xf0b040, 0xc8502a][i % 4], Math.cos(u) * d * 1.1, Y0 + .012, 6 + Math.sin(u) * d * .6, r() * 6); }
      geles(c, -4.4, -.9, Z0 + 1.55, "astr", .36); geles(c, .9, 4.4, Z0 + 1.55, "astr", .36);
      /* žibintas, suolas, katė */
      { const lx = -2.7, lz = F - .8; G.c(.1, .06, .5, 0x2a3038, lx, Y0, lz, 10); G.c(.045, .035, 2.7, 0x2a3038, lx, Y0 + .5, lz, 8); G.tor(.22, .02, 0x2a3038, lx + .2, Y0 + 3.05, lz, 0, 0, 0, PI); sv.c(.11, .16, .3, 0xffe6a0, lx + .42, Y0 + 2.72, lz, 6); k.k(.2, .13, 0x2a3038, lx + .42, Y0 + 3.02, lz, 6); }
      for(const s of [-1, 1]){ k.b(.06, .42, .4, 0x2c3038, 2.5 + s * .6, Y0 + .21, 7.6); k.b(.06, .5, .06, 0x2c3038, 2.5 + s * .6, Y0 + .62, 7.42); } for(let i = 0; i < 3; i++) k.b(1.4, .035, .1, 0xa8c47a, 2.5, Y0 + .44, 7.46 + i * .13); for(let i = 0; i < 2; i++) k.b(1.4, .1, .03, 0xa8c47a, 2.5, Y0 + .62 + i * .15, 7.4);
      G.sm(.13, 0x3a3a40, 2.2, Y0 + .6, 7.6, .9, 1.15, 1); G.sm(.09, 0x3a3a40, 2.2, Y0 + .82, 7.66); for(const s of [-1, 1]) G.k(.03, .06, 0x3a3a40, 2.2 + s * .05, Y0 + .88, 7.66, 4); G.sm(.03, 0x3a3a40, 2.36, Y0 + .5, 7.56, 3, .8, .8); for(const s of [-1, 1]) G.sm(.014, 0xf4d040, 2.2 + s * .035, Y0 + .83, 7.745);
      krituliai(c, 26, 0xe8862e, .26, .55, .9);
    } else { tvora(c, F - .4, { tip: "apt" });
      medis(c, -6.2, -7.5, { s: 1.9, hk: 3.4, rl: 2.6, kam: 0x5a4a40, sak: 11 }); medis(c, 7.6, -3.5, { s: 1.5, hk: 2.8, rl: 2.2, kam: 0x5a4a40, sak: 9 });
      for(let i = 0; i < 60; i++){ const u = r() * 6.28, d = 2 + r() * 9; k.b(.13, .014, .09, [0x8a6a44, 0x7a5a3a, 0x9a7a4c][i % 3], Math.cos(u) * d * 1.1, Y0 + .012, 6 + Math.sin(u) * d * .6, r() * 6); } for(let i = 0; i < 30; i++){ const x = -6 + r() * 12, z = 2.6 + r() * 7; if(Math.abs(x) < .9) continue; for(let j = 0; j < 3; j++) k.k(.05, .3 + r() * .25, 0x7c8a50, x + j * .06, Y0, z, 4, 0, 0, (j - 1) * .3); }
      /* statybinių atliekų konteineris, kūgiai */
      k.b(2.2, 1.0, 1.2, 0x3a6a8a, -2.9, Y0 + .6, 7.8, .15); k.b(2.3, .08, 1.3, 0x2f5a78, -2.9, Y0 + 1.12, 7.8, .15); for(let i = 0; i < 6; i++) k.s(.22, [0xb9b4aa, 0xa8553a, 0x9a9488][i % 3], -3.6 + i * .3, Y0 + 1.2 + (i % 2) * .08, 7.8 + (i % 3 - 1) * .25, 1.2, .6, 1, 0); for(const [x, z] of [[1.6, 8.6], [2.5, 9.2]]){ k.b(.34, .03, .34, 0xe8642a, x, Y0 + .015, z); k.k(.13, .5, 0xe8642a, x, Y0 + .03, z, 8); k.c(.1, .078, .1, 0xf4f0ea, x, Y0 + .18, z, 8); }
      ekskavatorius(c);
      { const u = asmuo("ugne26", { x: 0, y: Y0, z: 6.3, ry: PI + .12, h: .93, sd: 91, dr: -.9, da: 1.5, laiko: { d: "telefonas" }, dair: .12 }); c.g.add(u); c.an.push(u.userData.anim); }
    } }
}

/* ---------- tolis: horizonto siluetai, debesys, mėnulis ---------- */
function tolis(c){ const { sv, r, L, m, g, an } = c, [s1, s2] = L.sil, z = -60, nauj = m > 2000, sp = () => r() < .5 ? s1 : s2;
  if(L.r === "med"){ for(let x = -95; x <= 95; x += 1.8 + r() * 2.8) sv.k(1.7 + r() * 1.4, 6 + r() * 8, sp(), x, Y0 - .3, z - r() * 10, 6);
    for(const [x, w, h] of [[-19, 4.4, 2.8], [15, 5, 3], [30, 4, 2.6], [-36, 4.6, 2.8]]){ sv.b(w, h, 3, s2, x, Y0 + h / 2, z + 5); sv.prism(w + .8, h * .8, 3.6, s1, x, Y0 + h, z + 5); sv.b(.5, 1.2, .5, s1, x + w * .2, Y0 + h * 1.6, z + 5); }
  } else if(!nauj){ /* tarpukario miestas: dvišlaičiai stogai, tuopos, kaminai, pirmieji žiburiai languose */
    for(let x = -95; x <= 95; x += 4.2 + r() * 3.4){ const w = 3.4 + r() * 3, h = 3.6 + r() * 4.4, zz = z - r() * 8, a = sp(); sv.b(w, h, 4, a, x, Y0 + h / 2, zz); sv.prism(w + .5, 1.6 + r() * 1.2, 4.4, a === s1 ? s2 : s1, x, Y0 + h, zz); sv.b(.45, 1.1, .45, a, x + w * .22, Y0 + h + 1.5, zz);
      for(let j = 0; j < Math.floor(h / 2.2); j++) for(let i = 0; i < Math.floor(w / 1.5); i++) if(r() < .45) sv.b(.42, .62, .05, 0xffd98a, x - w / 2 + .9 + i * 1.5, Y0 + 1.5 + j * 2.2, zz + 2.03);
      if(r() < .5) sv.k(.9, 8 + r() * 5, s1, x + w / 2 + 1.3, Y0, zz - 1, 6); }
    sv.c(.75, .5, 15, s1, -24, Y0, z + 2, 8); sv.c(.65, .42, 12, s2, 27, Y0, z + 1, 8);
  } else { for(let x = -95; x <= 95; x += 5.4 + r() * 5){ const w = 5 + r() * 4, h = 7 + r() * 9, zz = z - r() * 8; sv.b(w, h, 4, sp(), x, Y0 + h / 2, zz); for(let j = 0; j < Math.floor(h / 3.0); j++) for(let i = 0; i < Math.floor(w / 1.5); i++) if(r() < .8) sv.b(.7, 1.1, .05, 0xb4bcc6, x - w / 2 + .85 + i * 1.5, Y0 + 2 + j * 3.0, zz + 2.03); }
    const kx = -9; sv.b(.5, 24, .5, s1, kx, Y0 + 12, z + 3); sv.b(16, .4, .4, s1, kx + 4.5, Y0 + 23.6, z + 3); sv.b(1.6, 1.2, 1.2, s1, kx - 2.6, Y0 + 23, z + 3); jung(sv, [kx, Y0 + 26.4, z + 3], [kx + 12, Y0 + 23.8, z + 3], .12, s1); jung(sv, [kx, Y0 + 26.4, z + 3], [kx - 3, Y0 + 23.8, z + 3], .12, s1); sv.b(.5, 2.8, .5, s1, kx, Y0 + 25, z + 3); sv.b(.07, 6, .07, s1, kx + 9, Y0 + 20.6, z + 3); }
  const D = new Kaupas(11), rr = rnd(m); D.j = .035; const plok = nauj || m === 1936;   /* vakaro ir apsiniaukusio dangaus debesys – plokšti ruožai */
  for(const [x, y, zz, s] of nauj ? [[-6, 15.4, -30, 1.4], [6, 16.2, -32, 1.6]] : m === 1936 ? [[7, 13.4, -32, 1.2], [-3, 15.6, -34, 1.4]] : [[-7.5, 14.2, -30, 1.0], [5.5, 15.2, -32, 1.15], [.5, 12.8, -34, .8]]) for(let a = 0; a < (plok ? 8 : 6); a++) D.s((.8 + rr() * .7) * s, L.deb, x + (a - 2.5) * s * (plok ? 1.2 : .95), y + rr() * .5 * s, zz, 1.25, plok ? .3 : .62, 1, 1);
  const dm = tinklas(D, { svieciantis: true }); g.add(dm); an.push(t => { dm.position.x = Math.sin(t * .02) * 4; });
  if(m === 1936) sv.c(.75, .75, .05, 0xfff6de, -1.6, 15.4, -40, 24, PI / 2);
}
function zeme(c){ const { k, L, r } = c; k.c(64, 64, .5, L.zeme, 0, Y0 - .5, -8, 44); for(let i = 0; i < 30; i++){ const u = r() * 6.28, d = 6 + r() * 30, rr = 1.2 + r() * 2.8; k.c(rr, rr, .02, L.zeme2, Math.cos(u) * d, Y0 - .012, Math.sin(u) * d * .6 - 4, 7); } }

export function kevalas(metai){
  const L = LK[metai], g = new THREE.Group(), k = new Kaupas(900 + metai), G = new Glotnus(700 + metai), sv = new Kaupas(3), an = [], c = { L, g, k, G, sv, r: rnd(metai * 7 + 1), an, m: metai, sez: L.sez }, med = L.r === "med";
  k.j = .035; G.j = .02; sv.j = 0;
  zeme(c); if(med) medinis(c); else murinis(c); kiemas(c); tolis(c);
  g.add(tinklas(k), tinklas(G), tinklas(sv, { svieciantis: true }));
  const top = med ? AK + 3.0 : metai > 2000 ? 2 * AK + 3.2 : 2 * AK + 2.4;
  return { g, w: W + (med ? 1.8 : 2.9), h: top + .5, cx: 0, cy: (top - .5) / 2, kryptis: [.1, .12], sviesa: { hemi: L.hemi, sv: L.sv, fonas: L.dang, ribos: 13, cy: 3 }, atnaujink(t, dt){ for(const f of an) f(t, dt); } };
}
