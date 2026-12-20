/* Gelmių dronas – 3 vieta: ARKTIES LEDAI (apsiniaukę, šalta mėlyna šviesa, sninga).
   Virš vandens: ledo lytys, didelis ledkalnis (didžioji jo dalis – po vandeniu), ruoniai ant lyties, tolumoje vaikšto baltasis lokys,
   horizonte – ledyno siena ir sniego kalnai. Po vandeniu: ledkalnio papėdė, lyčių apačios, baltieji delfinai (belugos), narvalas,
   poliarinių menkių būrys, akmenuotas dugnas. Pingvinų čia nėra – jie gyvena pietuose. */
import { THREE, Kaupas, rnd, triuksmas, smooth, kurkDaleles } from "../lipdymas.js";
import { DUGNAS } from "../pasaulis.js";
import { mesh, juosta, veduokle } from "../modeliai.js";
import { PI, zuviesGeo, kurkBuri, kurkZuvedra, dugnoTinklas, sviesosStulpai, debesys, akmuo } from "./bendra.js";

/* ledo lytis: netaisyklingas daugiakampis; virš vandens balta, po vandeniu melsva */
function lytis(k, r, cx, cz, R, virs, apac){
  const N = 7 + Math.floor(r() * 3), zd = [], f0 = r() * 6.28;
  for(let i = 0; i <= N; i++){ const u = f0 + (i % N) / N * PI * 2, rr = R * (0.72 + ((i % N) * 37 % 11) / 11 * 0.4), x = cx + Math.cos(u) * rr, z = cz + Math.sin(u) * rr * 0.8;
    zd.push([[cx + (x - cx) * 0.9, virs, cz + (z - cz) * 0.9], [x, virs - 0.12, z], [x, 0, z], [cx + (x - cx) * 0.78, apac, cz + (z - cz) * 0.78]]); }
  veduokle(k, [[cx, virs + 0.04, cz]].concat(zd.map(q => q[0])), 0xfafdff);
  juosta(k, zd, 0, 1, 0xf2f9fd); juosta(k, zd, 1, 2, 0xdcedf8); juosta(k, zd, 2, 3, 0x8fc4e6);
  veduokle(k, [[cx, apac - 0.1, cz]].concat(zd.map(q => q[3])), 0x7ab4dc);
}
function kurkBanginiuka(narv){
  const g = new THREE.Group(), k = new Kaupas(narv ? 97 : 95), sp = narv ? 0xa9b4be : 0xf4f8fa, tams = narv ? 0x7d8994 : 0xdfe8ee; k.j = 0.02;
  k.s(0.55, sp, 0, 0, 0, 3.0, 0.98, 0.92, 2); k.s(0.5, 0xfafcfd, 0.1, -0.12, 0, 2.6, 0.75, 0.85, 1);
  k.s(0.36, sp, 1.25, 0.14, 0, 1.15, 1.0, 0.95, 2); k.s(0.16, sp, 1.68, -0.08, 0, 1.3, 0.7, 0.9, 1);                    /* kakta („melionas“) ir snukis */
  for(const s of [1, -1]){ k.s(0.035, 0x16202e, 1.42, 0.02, 0.3 * s, 1, 1, 0.5, 0); k.s(0.26, tams, 0.55, -0.34, 0.42 * s, 1.1, 0.16, 0.6, 1); }
  if(narv){ for(let a = 0; a < 9; a++) k.s(0.1, 0x6f7b86, -1.1 + a * 0.28, 0.28 + Math.sin(a) * 0.1, (a % 2 ? 0.25 : -0.25), 1.3, 0.3, 1, 0); k.c(0.045, 0.008, 1.9, 0xf3ead2, 1.82, -0.04, 0.06, 6, 0, 0, -PI / 2 + 0.04); }
  k.s(0.3, sp, -1.55, 0.0, 0, 1.6, 0.55, 0.5, 1);
  g.add(mesh(k));
  const uod = new THREE.Group(); uod.position.set(-1.95, 0, 0); const q = new Kaupas(99); q.j = 0.02;
  veduokle(q, [[0.1, 0, 0], [-0.5, 0, 0.62], [-0.32, 0, 0], [-0.5, 0, -0.62]], tams); uod.add(mesh(q)); g.add(uod);
  return { g, plauk(t){ uod.rotation.z = Math.sin(t * 2.4) * 0.5; g.rotation.z = Math.sin(t * 2.4 + 1.2) * 0.05; } };
}
function kurkRuoni(seed){
  const g = new THREE.Group(), k = new Kaupas(seed); k.j = 0.03;
  k.s(0.34, 0x8f9aa3, 0, 0.3, 0, 2.2, 0.85, 0.95, 2); k.s(0.3, 0xb4bdc4, 0.05, 0.22, 0, 2.0, 0.6, 0.9, 1);
  for(let a = 0; a < 7; a++) k.s(0.06, 0x6c7780, -0.5 + a * 0.17, 0.52 - Math.abs(a - 3) * 0.03, (a % 2 ? 0.14 : -0.12), 1.2, 0.4, 1, 0);
  veduokle(k, [[-0.7, 0.28, 0], [-1.05, 0.34, 0.26], [-0.92, 0.26, 0], [-1.05, 0.34, -0.26]], 0x7a858e);
  for(const s of [1, -1]) k.s(0.14, 0x7a858e, 0.32, 0.1, 0.3 * s, 1.2, 0.3, 0.7, 1);
  g.add(mesh(k));
  const gal = new THREE.Group(); gal.position.set(0.62, 0.36, 0); const q = new Kaupas(seed + 1); q.j = 0.02;
  q.s(0.2, 0x8f9aa3, 0.1, 0.05, 0, 1.15, 1, 1, 2); q.s(0.1, 0xb4bdc4, 0.28, 0, 0, 1, 0.8, 0.9, 1); q.s(0.03, 0x16202e, 0.37, 0.02, 0, 1, 1, 1, 0);
  for(const s of [1, -1]) q.s(0.03, 0x16202e, 0.2, 0.11, 0.12 * s, 1, 1, 1, 0);
  gal.add(mesh(q)); g.add(gal);
  return { g, gal };
}
function kurkLoki(){
  const g = new THREE.Group(), k = new Kaupas(103), B = 0xf6f1e2; k.j = 0.02;
  k.s(0.62, B, 0, 1.05, 0, 1.75, 0.95, 0.85, 2); k.s(0.5, B, -0.65, 1.12, 0, 1.2, 1.0, 0.9, 1); k.s(0.36, B, 1.0, 1.25, 0, 1.3, 0.95, 0.85, 1);
  k.s(0.27, B, 1.5, 1.3, 0, 1.2, 0.9, 0.85, 2); k.s(0.13, 0xe9e2cf, 1.82, 1.22, 0, 1.3, 0.8, 0.8, 1); k.s(0.045, 0x16202e, 1.97, 1.24, 0, 1, 1, 1, 0);
  for(const s of [1, -1]){ k.s(0.035, 0x16202e, 1.68, 1.4, 0.15 * s, 1, 1, 1, 0); k.s(0.08, B, 1.42, 1.56, 0.17 * s, 1, 1, 0.6, 0); }
  k.s(0.1, B, -1.22, 1.2, 0, 1, 1, 1, 0);
  g.add(mesh(k));
  const K = [[0.75, 0.3], [0.75, -0.3], [-0.7, 0.3], [-0.7, -0.3]].map(([x, z], i) => { const w = new THREE.Group(); w.position.set(x, 0.92, z); const q = new Kaupas(105 + i); q.j = 0.02; q.c(0.17, 0.2, 0.86, B, 0, -0.86, 0, 7); q.s(0.2, B, 0.05, -0.84, 0, 1.2, 0.5, 1, 1); w.add(mesh(q)); g.add(w); return w; });
  return { g, eik(t){ const u = Math.sin(t * 2.2); K[0].rotation.z = u * 0.4; K[3].rotation.z = u * 0.4; K[1].rotation.z = -u * 0.4; K[2].rotation.z = -u * 0.4; g.children[0].position.y = Math.abs(Math.cos(t * 2.2)) * 0.03; } };
}

export function kurkLedus(){
  const g = new THREE.Group(), r = rnd(303), n = triuksmas(29), jud = [];
  const h = (x, z) => { const w = smooth(2.2, 5.5, Math.hypot(x - 0.7, z * 1.3)); return DUGNAS + w * ((n(x * 0.14, z * 0.14) - 0.5) * 1.3 + (n(x * 0.6 + 4, z * 0.6) - 0.5) * 0.35) + Math.min(2.4, Math.pow(Math.max(0, -z - 14), 2) * 0.007); };
  const c2 = new THREE.Color();
  dugnoTinklas(g, h, (x, z, y, c) => { c.setHex(0x8792a0); c2.setHex(0x6a7684); c.lerp(c2, n(x * 0.4, z * 0.4)); c2.setHex(0xa9b6c4); c.lerp(c2, n(x * 0.15 + 7, z * 0.15) * 0.5); c2.setHex(0x3f77a6); c.lerp(c2, smooth(-9, -46, z) * 0.95); });

  const k = new Kaupas(211); k.j = 0.03;
  /* ---------- akmenys dugne ---------- */
  const AK = [0x5f6b78, 0x707c88, 0x4f5a66];
  for(let i = 0; i < 36; i++){ const x = -30 + r() * 62, z = -2.6 - r() * 16; akmuo(k, r, h, x, z, 0.35 + r() * 0.9, AK, r() < 0.25 ? 0x9fb0be : null); }
  for(const [x, z, rr] of [[-7.6, -0.8, 0.8], [-4.6, 1.8, 0.45], [5.2, 1.4, 0.6], [9.6, 0.2, 0.9], [12.4, -1.6, 0.55], [-11, 1.0, 1.0], [-3.1, -2.4, 0.5], [7, -2.2, 0.4]]) akmuo(k, r, h, x, z, rr, AK, null);
  /* ---------- ledkalnis: smailės virš vandens, didelė masė po vandeniu ---------- */
  const LX = -9.6, LZ = -15;
  k.k(4.3, 10.2, 0xffffff, LX, 0, LZ, 5, 0, 0.4); k.k(3.1, 6.6, 0xf4fafe, LX + 2.9, 0, LZ + 1.2, 5, 0, 1.1); k.k(3.6, 4.6, 0xffffff, LX - 3.2, 0, LZ - 0.8, 6, 0, 0.2); k.k(2.2, 3.0, 0xdcedf8, LX + 0.6, 0, LZ + 3.0, 5, 0, 0.8);
  k.k(6.8, 11.6, 0x9fd0ea, LX, 0.02, LZ, 6, PI, 0.3); k.k(4.8, 8.2, 0x86c0e2, LX + 3.6, 0.02, LZ + 0.8, 5, PI, 0.9); k.k(5.2, 9.6, 0xaed9f0, LX - 3.6, 0.02, LZ - 1.4, 6, PI, 0.1); k.k(3.4, 5.4, 0x9fd0ea, LX + 0.8, 0.02, LZ + 3.6, 5, PI, 0.5);
  k.k(2.6, 5.2, 0xf6fbff, 27, 0, -33, 5, 0, 0.7); k.k(3.8, 6.5, 0x9fd0ea, 27, 0.02, -33, 5, PI, 0.2);
  /* ---------- ledo lytys ---------- */
  const LYT = [[-3.6, -6.2, 3.1, 0.5], [3.2, -9.5, 2.6, 0.42], [12.5, -7.2, 3.4, 0.46], [15, -18.5, 5.2, 0.55], [-18, -8.5, 3.6, 0.44], [-24, -19, 4.6, 0.5], [22, -11, 2.8, 0.4], [6, -17, 3.4, 0.45], [-2, -23, 4.4, 0.5], [30, -22, 4.2, 0.48], [-33, -12, 3.2, 0.42], [18, -4.6, 1.7, 0.34], [-12.5, -4.4, 1.5, 0.32], [37, -9, 3, 0.42], [-8, -31, 5, 0.5], [10, -29, 4.5, 0.5]];
  for(const [x, z, R, v] of LYT) lytis(k, r, x, z, R, v, -(0.8 + R * 0.28));
  for(const [x, z, R] of [[-6.4, 2.6, 0.7], [11.6, 2.9, 0.55], [14.2, 1.2, 0.8], [-10.8, 3.2, 0.5]]) lytis(k, r, x, z, R, 0.22, -0.55);      /* ledo luitai priekyje */
  /* ---------- horizontas: ledyno siena ir sniego kalnai ---------- */
  k.b(360, 2.6, 4, 0xeaf4fb, 0, 1.3, -139); k.b(360, 0.5, 4.2, 0xcfe4f2, 0, 0.25, -138.8);
  for(let x = -170; x <= 170; x += 11){ const hh = 1.6 + r() * 2.6; k.k(7 + r() * 5, hh, r() < 0.5 ? 0xe2ebf4 : 0xd6e2ee, x + r() * 6, 2.4, -143, 5, 0, r() * 3); }
  g.add(mesh(k));

  /* ---------- ruoniai ant lyties, baltasis lokys tolumoje ---------- */
  const r1 = kurkRuoni(301), r2 = kurkRuoni(305); r1.g.position.set(-4.5, 0.5, -5.9); r1.g.rotation.y = 0.35; r2.g.position.set(-2.4, 0.5, -6.7); r2.g.rotation.y = 2.6; r2.g.scale.setScalar(0.85); g.add(r1.g, r2.g);
  const lok = kurkLoki(); lok.g.position.set(15, 0.55, -18.5); g.add(lok.g);
  /* ---------- belugos, narvalas, poliarinės menkės ---------- */
  const bel = [kurkBanginiuka(false), kurkBanginiuka(false), kurkBanginiuka(true)]; bel.forEach(b => g.add(b.g)); bel[1].g.scale.setScalar(0.78);
  jud.push(kurkBuri(g, zuviesGeo(0x66788a, 0xc9d3dc, 0x8f9dab), 22, 0.3, { seed: 31, ilg: 7, auk: 1.4, gyl: 3, plotis: 62, v: 1.0, y: -10.6, z: -5.2, bang: 0.5 }));
  jud.push(kurkBuri(g, zuviesGeo(0x66788a, 0xc9d3dc, 0x8f9dab), 16, 0.26, { seed: 32, ilg: 6, auk: 1.6, gyl: 3, plotis: 70, v: -0.8, y: -6.4, z: -11, faze: 25, bang: 0.8 }));
  /* ---------- paukščiai, debesys, šviesa, sniegas ---------- */
  const zv = [[LX, 11.6, LZ, 5.5, 3, 0.35, 1], [8, 7.2, -14, 16, 5, -0.25, 4]].map(p => { const z = kurkZuvedra(); g.add(z.g); return { z, p }; });
  const deb = debesys(g, r, { n: 10, virs: 0xf4f7fa, apac: 0xcdd8e3, y0: 20, y1: 38, dyd0: 3.6, dyd1: 6, plok: 0.5, v: 0.7 });
  const stulp = sviesosStulpai(g, [[-1.5, -3.6, 1.6], [7.6, -4.4, 1.2], [-13, -6.6, 1.8], [20, -7.5, 1.6]], { alfa: 0.09, sp: [0.8, 0.92, 1] });
  const snieg = kurkDaleles(170); g.add(snieg.obj); let st = 0; const sp0 = new THREE.Vector3();

  return { g, laivas: { x: 7.8, z: -1.2 }, tinklas: { x: 16, y: DUGNAS, z: -4 }, grandine: true,
    dangus: [0x8fb2d2, 0xeef3f8], vanduo: [0x5e9fc6, 0x061c3a],
    sviesa: { hemi: [0xeef4ff, 0x7f95ac, 1.3], sv: [0xf4f8ff, 1.1, [-8, 22, 16]] },
    pavojus: nn => nn > 0 ? "puga" : nn === 0 ? "banga" : "ledas",
    atnaujink(t, dt){
      for(const f of jud) f(t); deb(t, dt); stulp(t);
      r1.gal.rotation.z = Math.max(0, Math.sin(t * 0.5)) * 0.5; r1.gal.rotation.y = Math.sin(t * 0.9) * 0.4; r2.gal.rotation.z = Math.max(0, Math.sin(t * 0.37 + 2)) * 0.35;
      const lu = t * 0.12, lx = Math.sin(lu) * 3.2; lok.g.position.x = 15 + lx; lok.g.rotation.y = Math.cos(lu) > 0 ? 0 : PI; lok.eik(t);
      const kel = 78; bel.forEach((b, i) => { const v = i === 2 ? -0.9 : 1.1, x = (((t * v + i * 3.4 + 30) % kel) + kel) % kel - kel / 2; b.g.position.set(x, (i === 2 ? -8.8 : -5.2 - i * 1.3) + Math.sin(t * 0.3 + i) * 1.1, i === 2 ? -9.5 : -6.2 - i * 0.8); b.g.rotation.y = v > 0 ? 0 : PI; b.plauk(t + i); });
      zv.forEach(({ z, p }, i) => { const u = t * p[5] + p[6], kr = p[5] > 0 ? 1 : -1; z.g.position.set(p[0] + Math.cos(u) * p[3], p[1] + Math.sin(u * 2.3) * 0.5, p[2] + Math.sin(u) * p[4]); z.g.rotation.y = Math.atan2(-Math.cos(u) * p[4] * kr, -Math.sin(u) * p[3] * kr); z.g.rotation.z = 0.25 * kr; z.mosuok(t * 6.5 + i * 2, 0.7); });
      st -= dt; while(st < 0){ st += 0.09; snieg.spjauk(sp0.set(-22 + Math.random() * 48, 14.5, -12 + Math.random() * 15), { n: 1, sp: [0xffffff], v: 0.2, auk: -1.0, g: 0, dyd: 0.075, gyv: 8.5, skl: 0.5 }); }
      snieg.kadras(dt);
    } };
}
