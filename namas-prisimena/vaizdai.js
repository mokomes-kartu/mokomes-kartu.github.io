/* Namas, kuris prisimena – kambariai ir namo pjūvis. Čia tik vaizdas: taisyklės – galvosukiai.js, valdymas – pultai.js.
   kurkKambari(id, metai, d) → { g, taskai, pultas, pultas2?, daiktai, dalys, sviesa, lempos, atnaujink? }
     taskai  – vietos, kurias galima paliesti ir priartinti: { x, y, z, pl, au, kx, ky }
     pultas  – kur stovi galvosūkio lenta: { x, y, z, rx, ry, s }
     dalys   – judančios kambario dalys (pvz., laikrodžio durelės)
   ŠIUO METU – laikini kambariai: tikslas – išbandyti galvosūkius. Tikrą vaizdą pieš Fable. */
import { THREE, Kaupas, rnd } from "./lipdymas.js";
import { B, RAST, PAV, PI, BENDRA, MAT, tinklas, deze, zmogus, tekstura, rasyk } from "./baldai.js";
import { kurkDaikta } from "./daiktai3d.js";
export { BENDRA };
const KW = 4.4, KD = 3.4, KH = 2.7;
const FON = new Map();
export function fonas(sp){ const k = sp.join(); if(!FON.has(k)) FON.set(k, tekstura(8, 512, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); sp.forEach((c, i) => g.addColorStop(i / (sp.length - 1), c)); q.fillStyle = g; q.fillRect(0, 0, w, h); })); return FON.get(k); }
const SV = {
  rytas: { hemi: [0xfff4e2, 0x9a7a64, 1.25], sv: [0xffe0b0, 2.1, [-3.2, 5, 6]], fonas: ["#3b2c28", "#6a4c3a", "#3b2c28"] },
  vakaras: { hemi: [0xffe0bc, 0x6a4a44, 0.95], sv: [0xffc890, 1.6, [-3, 5, 6]], fonas: ["#2c2030", "#573a3a", "#2c2030"] },
  siandien: { hemi: [0xf2f4ff, 0x8a8078, 1.35], sv: [0xfff2e0, 1.9, [3, 5, 6]], fonas: ["#454c5c", "#6c7484", "#454c5c"] }
};
const T0 = { ky: 0.1 };
/* nematomas „taikinys“ aplink daiktą, kad pirštu lengva pataikyti */
const NEMAT = new THREE.MeshBasicMaterial({ visible: false }); BENDRA.add(NEMAT);
export function taikinys(g, min){ g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), d = b.getSize(new THREE.Vector3()); const m = new THREE.Mesh(new THREE.BoxGeometry(Math.max(min, d.x + .04), Math.max(min, d.y + .04), Math.max(min * .6, d.z + .04)), NEMAT); m.position.copy(c); m.userData.nem = 1; g.add(m); return g; }

const KAMB = {
  /* ---------- 1. Prieškambaris ---------- */
  prieskambaris(g, metai){
    deze(g, KW, KD, KH, { siena: RAST.sena(), grindys: RAST.parketas(["#a98a68", "#947656", "#9f8060", "#b09270"]), apv: 0x8a7a64, karnizas: 0xe4dcc8 });
    const k = new Kaupas(11); k.j = .02; const d = {};
    /* laikrodis */ const lx = .3, lz = -1.38; k.b(.74, .3, .46, 0x4a2a1a, lx, .15, lz); k.b(.62, 1.5, .36, 0x5b3420, lx, 1.0, lz); k.b(.8, .78, .44, 0x5b3420, lx, 2.02, lz); k.prism(.86, .24, .5, 0x4a2a1a, lx, 2.4, lz); k.c(.3, .3, .02, 0xfbf6ea, lx, 2.05, lz + .222, 28, PI / 2); for(let a = 0; a < 12; a++) k.b(.016, a % 3 ? .04 : .07, .01, 0x2a1a14, lx + Math.sin(a * PI / 6) * .25, 2.05 + Math.cos(a * PI / 6) * .25, lz + .248, 0, -a * PI / 6); k.b(.02, .2, .01, 0x2a1a14, lx, 2.13, lz + .252); k.b(.14, .02, .01, 0x2a1a14, lx + .06, 2.05, lz + .252); k.b(.5, 1.24, .02, 0x1e120c, lx, 1.02, lz + .175); k.b(.012, .7, .012, 0xd9a83a, lx, 1.2, lz + .19); k.c(.08, .08, .02, 0xd9a83a, lx, .82, lz + .19, 18, PI / 2);
    /* kabykla su paltu */ k.b(1.2, .12, .04, 0x7a4a2a, -1.35, 1.85, -1.66); for(const x of [-.45, -.15, .15, .45]) k.c(.018, .012, .12, 0xd9a83a, -1.35 + x, 1.83, -1.64, 6, PI / 2 - .4); k.c(.09, .24, .12, 0x7a3f52, -1.5, 1.62, -1.5, 12); k.c(.3, .24, 1.0, 0x7a3f52, -1.5, .64, -1.5, 12); for(const s of [-1, 1]) k.b(.12, .66, .14, 0x6c3648, -1.5 + s * .29, 1.32, -1.48, 0, s * .16); k.b(.18, .02, .02, 0x5a2c3c, -1.36, .98, -1.21); k.b(.18, .02, .02, 0x5a2c3c, -1.64, .98, -1.21); for(let i = 0; i < 4; i++) k.s(.024, 0xe8d8b0, -1.5, 1.5 - i * .18, -1.235 - i * .004, 1, 1, .5, 1); k.c(.17, .19, .1, 0x4a5a3a, -1.0, 1.66, -1.52, 14); k.c(.28, .28, .02, 0x4a5a3a, -1.0, 1.66, -1.52, 18);
    /* staliukas su nuotrauka */ B.stalas(k, 1.6, -1.35, .8, .42, .78, 0x9a6840); k.c(.06, .09, .18, 0x4f7f9a, 1.86, .81, -1.38, 10); for(let i = 0; i < 5; i++) k.s(.05, [0xc8a888, 0xb89878][i % 2], 1.86 + Math.cos(i * 1.26) * .07, 1.06 + i % 2 * .05, -1.38 + Math.sin(i * 1.26) * .06, 1, 1, 1, 1);
    /* batų dėžė, lagaminas, dėžės */ k.b(.5, .2, .32, 0xc8a878, -.62, .1, -1.35); k.b(.53, .05, .35, 0xb89464, -.62, .22, -1.35); k.b(.78, .5, .24, 0x8a5a34, -1.75, .26, -.2, .35); k.b(.8, .04, .26, 0x5a3820, -1.75, .38, -.2, .35); k.b(.2, .05, .06, 0x3a2416, -1.75, .54, -.2, .35); k.b(.62, .46, .5, 0xc49a68, 1.65, .23, -.1, -.3); k.b(.5, .36, .44, 0xb88a58, 1.6, .64, -.12, .1); k.b(.12, .47, .51, 0xe0c48a, 1.65, .235, -.1, -.3);
    k.c(.02, .02, .5, 0x3a3a40, .3, 2.45, .2, 5); g.add(tinklas(k)); { const l = new Kaupas(2); l.j = 0; l.s(.07, 0xfff4d0, .3, 2.4, .2, 1, 1.2, 1, 2); g.add(tinklas(l, { svieciantis: true })); }
    B.paveikslas(g, 1.5, .98, -1.38, .2, .28, PAV.savanoris, -.15); B.langas(g, -2.17, 1.5, .3, PI / 2, .9, 1.2, ["#b8c8d8", "#e8e4dc"]);
    const du = new THREE.Group(), kd = new Kaupas(3); kd.j = .01; kd.b(.54, 1.28, .03, 0x6b3f26, .27, 0, 0); kd.b(.4, .9, .012, 0x8a5636, .27, .06, .018); kd.c(.02, .02, .02, 0xd9a83a, .49, -.02, .015, 10, PI / 2); du.add(tinklas(kd)); du.position.set(lx - .27, 1.02, lz + .2); g.add(du); d.durys = du;
    B.kilimas(g, .2, .3, .85, [[128, "#7a6a5a"], [110, "#a89878"], [96, "#6a5a4e"], [50, "#a89878"], [42, "#7a6a5a"]]);
    return { dalys: d, sviesa: SV.siandien, lempos: [[.3, 2.2, .3, 0xffe4b8, 5, 5]], pultas: { x: lx, y: 1.12, z: lz + .3, s: .069 },
      taskai: { paltas: { x: -1.36, y: 1.05, z: -1.2, pl: .9, au: 1.1 }, deze: { x: -.62, y: .3, z: -1.18, pl: .9, au: .8, ky: .5 }, lagaminas: { x: -1.7, y: .5, z: -.05, pl: 1.1, au: 1, ky: .4 }, laikrodis: { x: lx + .12, y: 1.05, z: lz + .24, pl: .9, au: 1.6 }, nuotrauka: { x: 1.5, y: .98, z: -1.34, pl: .55, au: .7 } } };
  },
  /* ---------- 2. Seklyčia, 1919 ---------- */
  seklycia(g, metai, d){
    deze(g, KW, KD, KH, { siena: RAST.rastai(), grindys: RAST.lentos(), apv: 0x6a4424, karnizas: 0x7a5230 });
    const k = new Kaupas(21); k.j = .03; B.stalas(k, 0, -1.28, 1.9, .62, .78, 0xa8743e); k.b(1.7, .05, .3, 0x9a6638, 0, .44, -.72); for(const s of [-1, 1]) k.b(.06, .42, .26, 0x8a5630, s * .72, .22, -.72); B.lentyna(k, -1.55, 1.36, -1.55, 1.26, 0x9a6638); for(let i = 0; i < 5; i++) k.b(2.2, .012, .15, [0xc8482f, 0xf4ecd8, 0x3a6a58, 0xf4ecd8, 0xc8482f][i], 0, .014, .25 + i * .16); for(const z of [-.9, .5]) k.b(4.36, .14, .16, 0x7a5230, 0, KH - .1, z); g.add(tinklas(k)); B.langas(g, -2.17, 1.5, .1, PI / 2, .8, .95, ["#a8cce8", "#ffe9bc"]); B.langas(g, 2.17, 1.5, .1, -PI / 2, .8, .95, ["#a8cce8", "#ffe9bc"]);
    const VT = { g1: [-1.6, 0, -1.12, .4], g2: [1.62, 0, -1.12, -.4], g3: [0, 0, .98, -.12], s1: [-.62, .81, -1.28, .15], s2: [0, .81, -1.28, 0], s3: [.62, .81, -1.28, -.15], s4: [-1.86, 1.38, -1.52, .1], s5: [-1.24, 1.38, -1.52, 0], k1: [0, 1.62, -1.665, 0], k2: [1.25, 1.5, -1.665, 0] };
    const daiktai = []; for(const q of (d && d.daiktai) || [{ id: "zibaline", vieta: "s2" }, { id: "ratelis", vieta: "g2" }, { id: "skrynia", vieta: "g1" }, { id: "asotis", vieta: "s1" }, { id: "paveikslas", vieta: "k1" }]){ const o = taikinys(kurkDaikta(q.id), .3), v = VT[q.vieta]; o.position.set(v[0], v[1], v[2]); o.rotation.y += v[3]; g.add(o); daiktai.push({ id: q.id, g: o, vieta: v }); }
    return { daiktai, VT, sviesa: SV.rytas, lempos: [[-.1, 2.2, .2, 0xffd8a0, 6, 5]], taskai: {} };
  },
  /* ---------- 3. Kamara, 1919 ---------- */
  kamara(g){
    deze(g, KW, KD, KH, { siena: RAST.rastai(), grindys: RAST.lentos(), apv: 0x6a4424, karnizas: 0x7a5230 });
    const k = new Kaupas(31); k.j = .03; k.b(1.9, .07, 1.3, 0xa8743e, 0, .78, -.35); for(const a of [-1, 1]) for(const b of [-1, 1]) k.b(.1, .76, .1, 0x7a4a2a, a * .82, .38, -.35 + b * .5); { const m = new THREE.Matrix4().makeRotationX(-.95).setPosition(0, 1.27, -.42); k.at(m); k.b(1.24, 1.44, .04, 0x9a6638, 0, 0, -.05); k.at(null); k.b(.08, .7, .06, 0x7a4a2a, 0, 1.14, -.85); }
    for(const y of [.55, 1.1, 1.65]) B.lentyna(k, -1.45, y, -1.55, 1.3, 0x8a5630); for(let i = 0; i < 4; i++) k.c(.09, .07, .2, [0xb5673a, 0x8a5a3a, 0xc88a54, 0x7a5a4a][i], -1.95 + i * .32, 1.12, -1.55, 10); for(let i = 0; i < 3; i++) k.s(.12, [0xd8a848, 0xc88a38, 0xe0b860][i], -1.9 + i * .3, .68, -1.52, 1, .8, 1, 1); for(let i = 0; i < 4; i++) k.c(.06, .06, .2, [0x7a9a5a, 0xb8483a, 0xd8a03a, 0x8a5a7a][i], -1.9 + i * .28, 1.67, -1.55, 10);
    k.c(.3, .3, .8, 0x9a6638, 1.65, 0, -1.2, 14); for(const y of [.12, .62]) k.c(.315, .315, .05, 0x4a4a52, 1.65, y, -1.2, 14); k.c(.26, .16, .55, 0xd8c49a, 1.55, 0, -.2, 10); k.s(.19, 0xe4d4ac, 1.55, .55, -.2, 1, .5, 1, 1); for(let i = 0; i < 4; i++){ k.c(.014, .014, .3, 0x8a7a5a, .4 + i * .32, 2.2, -1.2, 4); k.s(.1, 0xe8dcc0, .4 + i * .32, 2.14, -1.2, .8, 1.4, .8, 1); } k.b(1.5, .05, .05, 0x7a4a2a, .9, 2.5, -1.2);
    /* laiškai */ for(let i = 0; i < 3; i++) k.b(.2, .012, .14, 0xf4ecd4, .72 + i * .03, .83 + i * .012, .1 - i * .02, .3 * i - .2); g.add(tinklas(k)); B.langas(g, 1.2, 1.55, -1.67, 0, .6, .6, ["#a8cce8", "#ffe9bc"]); const zi = kurkDaikta("zibaline"); zi.position.set(-.8, .82, -.75); g.add(zi);
    return { sviesa: SV.rytas, lempos: [[-.75, 1.5, -.2, 0xffcf88, 4, 4], [.4, 2.3, .8, 0xffe0b0, 4, 5]], pultas: { x: 0, y: 1.27, z: -.42, rx: -.95, s: .104 }, taskai: { stalas: { x: 0, y: 1.32, z: -.3, pl: 1.6, au: 1.4, ky: .7 }, laiskai: { x: .8, y: .92, z: .12, pl: .8, au: .8, ky: .8 } } };
  },
  /* ---------- 4. Valgomasis, 1926 ---------- */
  valgomasis(g){
    deze(g, KW, KD, KH, { siena: RAST.juostos("#c9a07c", "#d6b08e"), grindys: RAST.lentos() });
    const k = new Kaupas(41); k.j = .025; B.stalas(k, 0, -.3, 2.2, 1.0, .76, 0xa8683e); k.b(2.0, .02, .9, 0xfbf6ea, 0, .8, -.3); B.spinta(k, -1.65, -1.38, .9, 1.7, 0x7a4a2c); B.komoda(k, 1.6, -1.42, 1.0, .85); k.b(1.5, .06, .5, 0x8a5030, 0, .84, -.52); for(const s of [-1, 1]) k.b(.05, .55, .05, 0x7a4a2c, s * .4, 1.05, -.62, 0, 0, -.25);
    for(const [x, c] of [[-.85, 0xfbf6ea], [.85, 0xfbf6ea]]) k.c(.13, .13, .012, c, x, .815, -.05, 16); k.c(.06, .04, .1, 0x4f7f9a, .55, .815, .02, 10); k.b(.26, .012, .18, 0xf0e6cc, -.45, .82, .06, .25); g.add(tinklas(k)); B.langas(g, 0, 1.75, -1.67, 0, .9, .8); const kk = new Kaupas(42); B.uzuolaida(kk, 0, 1.7, -1.6, .9, 1.15, 0xa84a3a); g.add(tinklas(kk)); B.paveikslas(g, 1.6, 1.6, -1.66, .6, .42, PAV.peizazas); B.sviestuvas(g, 0, 2.25, .1); const ra = kurkDaikta("radijas"); ra.position.set(1.6, .9, -1.42); ra.visible = false; g.add(ra);
    g.add(zmogus({ x: -1.15, z: -.75, ry: .7, h: .98, kel: 0x4a4a5a, virs: 0x6a5a44, pl: 0x4a3020, sd: 41, dr: -1.1, lr: -.3 }), zmogus({ x: 1.2, z: -.75, ry: -.7, h: .96, kel: 0x3a3a48, virs: 0x4a5a78, pl: 0x8a8a8a, sd: 42, lr: -1.2 }), zmogus({ x: .72, z: -1.1, ry: -.3, h: .92, sij: 0x4f6f5a, virs: 0x6a8a74, pl: 0x7a4a28, kas: 1, prij: 1, sd: 43 }));
    return { sviesa: SV.vakaras, lempos: [[0, 2.05, .4, 0xffc070, 8, 6]], pultas: { x: 0, y: 1.42, z: -.3, rx: -.16, s: .092 }, taskai: { stalas: { x: 0, y: 1.35, z: -.1, pl: 1.6, au: 1.4 }, pastabos: { x: -.62, y: .9, z: .1, pl: .8, au: .8, ky: .8 } } };
  },
  /* ---------- 5. Darbo kambarys, 1933 ---------- */
  darbo(g){
    deze(g, KW, KD, KH, { siena: RAST.juostos("#7f9a78", "#8ea986"), grindys: RAST.parketas() });
    const k = new Kaupas(51); k.j = .025; B.stalas(k, 0, -.4, 1.9, 1.2, .76, 0x8a5030); { k.at(new THREE.Matrix4().makeRotationX(-.95).setPosition(0, 1.31, -.46)); k.b(1.2, 1.66, .04, 0xc8a070, 0, 0, -.05); k.at(null); k.b(.08, .8, .06, 0x7a4a2a, 0, 1.2, -.95); }
    B.spinta(k, 1.6, -1.42, 1.0, 1.9, 0x6a4024); for(let e = 0; e < 4; e++){ B.lentyna(k, -1.6, .5 + e * .42, -1.55, 1.05, 0x9c6038); B.knygos(k, -1.6, .52 + e * .42, -1.55, .9, 50 + e); }
    k.c(.07, .05, .04, 0xd9a83a, .78, .79, -.75, 10); k.c(.012, .012, .3, 0xd9a83a, .78, .82, -.75, 6); for(let i = 0; i < 4; i++) k.c(.035, .035, .7, 0xfbf6ea, 1.0 + i * .06, .1, .1 + i * .04, 8, -.15, 0, .08 * i); k.c(.16, .13, .4, 0x7a4a2c, 1.09, 0, .16, 12); B.kede(k, -.95, .3, .8); k.b(.22, .012, .3, 0xf4ecd4, .68, .8, 0, .2); k.b(.5, .012, .04, 0xe8c878, -.62, .8, .05, .3); g.add(tinklas(k)); const l = new Kaupas(52); l.j = 0; l.c(.16, .08, .14, 0x4fae7a, .78, 1.1, -.75, 14); g.add(tinklas(l, { svieciantis: true }));
    B.langas(g, .1, 1.6, -1.67, 0, 1.0, 1.05, ["#7fa8d8", "#ffdca0"]); g.add(zmogus({ x: -1.15, z: -.55, ry: .75, h: .98, kel: 0x3a3a48, virs: 0x7a6a52, pl: 0x5a4030, sd: 51, dr: -1.0, lr: -.5 }));
    return { sviesa: SV.vakaras, lempos: [[.75, 1.3, -.5, 0xffe0a0, 3, 3], [0, 2.3, .8, 0xffd4a0, 6, 6]], pultas: { x: 0, y: 1.31, z: -.46, rx: -.95, s: .104 }, taskai: { stalas: { x: 0, y: 1.32, z: -.3, pl: 1.6, au: 1.4, ky: .7 }, pastabos: { x: .7, y: .88, z: .05, pl: .8, au: .8, ky: .8 } } };
  },
  /* ---------- 6. Svetainė, 1936 ---------- */
  svetaine(g){
    deze(g, KW, KD, KH, { siena: RAST.geles("#a8584a", "#c8806a"), grindys: RAST.parketas() });
    const k = new Kaupas(61); k.j = .025; B.pianinas(k, .95, -1.4); B.komoda(k, -1.05, -1.42, 1.05, .78); B.radijas(k, -1.05, .83, -1.42); B.apvalus(k, -1.5, .5, .42, 0xfbf6ea); k.c(.05, .09, .16, 0x4f7f9a, -1.5, .77, .5, 9); for(let i = 0; i < 5; i++) k.s(.06, [0xd8482f, 0xf0b040, 0xffffff][i % 3], -1.5 + Math.cos(i * 1.26) * .08, 1.0 + (i % 2) * .05, .5 + Math.sin(i * 1.26) * .08, 1, 1, 1, 1); k.b(.14, .1, .012, 0xf4ecd4, -.62, .88, -1.22, -.2, 0, -.3); k.c(.05, .04, .05, 0xd9a83a, .4, 1.23, -1.4, 7); k.c(.018, .018, .16, 0xfbf6ea, .4, 1.27, -1.4, 6); k.c(.2, .2, .06, 0x9a4038, 1.0, .46, -.55, 16); k.c(.03, .03, .46, 0x4a2a1c, 1.0, 0, -.55, 8);
    k.b(.9, .42, .75, 0x4f6f5a, 1.7, .3, .75, -.9); k.b(.9, .5, .18, 0x587a64, 1.95, .72, .92, -.9 + PI); g.add(tinklas(k)); B.kilimas(g, 0, .55, 1.0); B.sviestuvas(g, 0, 2.2, .3); B.paveikslas(g, -1.05, 1.85, -1.66, .7, .46, PAV.peizazas); B.paveikslas(g, .55, 1.8, -1.66, .36, .46, PAV.portretas); B.paveikslas(g, 1.35, 1.8, -1.66, .36, .46, PAV.savanoris); B.langas(g, -2.17, 1.5, .1, PI / 2, 1.0, 1.2, ["#4a5a8a", "#e8a070"]);
    g.add(zmogus({ x: 1.88, z: -.95, ry: -.7, h: .92, sij: 0x9a3a3a, virs: 0xb04a48, pl: 0x7a4a28, kas: 1, sd: 61, lr: -.8 }), zmogus({ x: -.2, z: .25, ry: .15, h: .62, sij: 0xe0b040, virs: 0xf0e6d0, pl: 0xc89048, sd: 62 }));
    return { sviesa: SV.vakaras, lempos: [[0, 2.0, .6, 0xffc070, 8, 6], [-1.05, 1.1, -.9, 0xffd890, 1.4, 2]], pultas: { x: -1.05, y: 1.2, z: -1.2, s: .082 }, pultas2: { x: .95, y: 1.05, z: -.98, rx: -.35, s: .125 }, taskai: { radijas: { x: -1.05, y: 1.1, z: -1.2, pl: 1.1, au: 1 }, lapelis: { x: -.6, y: .95, z: -1.15, pl: .5, au: .5 }, pianinas: { x: .95, y: .95, z: -.9, pl: 1.6, au: 1.4, ky: .3 } } };
  },
  /* ---------- 7. Vaikų kambarys, 1936 ---------- */
  vaiku(g){
    deze(g, KW, KD, KH, { siena: RAST.geles("#7d93b8", "#cfd9ea"), grindys: RAST.parketas() });
    const k = new Kaupas(71); k.j = .025; B.lova(k, -1.55, -.6, 0x3a6a9a); B.komoda(k, 1.65, -1.42, .8, .9, 0x8a6a4a); for(const [x, z, c] of [[1.2, .2, 0xc8482f], [1.42, .3, 0x3a6a9a], [1.3, .24, 0xe0b040]]) k.b(.2, .2, .2, c, x, c === 0xe0b040 ? .3 : .1, z, x * 3); k.s(.15, 0xd8482f, .75, .15, .6, 1, 1, 1, 2);
    /* dėlionės stovas */ for(const s of [-1, 1]) k.b(.07, 1.9, .07, 0x9c6038, s * .62, .92, -1.4, 0, s * .08); k.b(1.5, .07, .12, 0x9c6038, 0, .52, -1.33); k.c(.68, .68, .06, 0x7a4a2c, 0, 1.28, -1.36, 40, PI / 2); g.add(tinklas(k)); const la = kurkDaikta("lituanica"); la.scale.setScalar(1.5); la.position.set(1.65, .96, -1.4); la.rotation.y = -.5; g.add(la); B.kilimas(g, .5, .5, .9, [[128, "#3a5a7a"], [112, "#e8d8b0"], [100, "#4a6a8a"], [52, "#e8d8b0"], [44, "#c8583a"]]); B.sviestuvas(g, .1, 2.3, .4, 0xffe0a0, .24); B.langas(g, 2.17, 1.5, .1, -PI / 2, 1.0, 1.2, ["#7fb0e0", "#ffe6b8"]); B.paveikslas(g, -1.55, 1.75, -1.66, .6, .42, PAV.peizazas);
    g.add(zmogus({ x: .95, z: -.75, ry: -.6, h: .68, kel: 0x3a4a6a, virs: 0xf0e6d0, pl: 0xc89048, sd: 71, lr: -1.5 }));
    return { sviesa: SV.rytas, lempos: [[.1, 2.1, .7, 0xffd8a0, 6, 6]], pultas: { x: 0, y: 1.28, z: -1.28, s: .124 }, taskai: { stovas: { x: 0, y: 1.28, z: -1.2, pl: 1.6, au: 1.5 } } };
  },
  /* ---------- 8. Virtuvė, 1936 ir 2026 ---------- */
  virtuve(g, metai){
    const s = metai >= 2000; deze(g, KW, KD, KH, { siena: s ? RAST.sena() : RAST.plyteles("#f1ead8", "#d8ccb0", "#4f7f8a"), grindys: RAST.sachmatai(s ? "#cfc8b8" : "#e9dfc8", s ? "#8f9a9a" : "#7fa0a6"), apv: 0x4f7f8a });
    const k = new Kaupas(81); k.j = s ? .05 : .025; /* koklinė krosnis */ k.b(1.66, 2.1, .5, s ? 0xd8d0c0 : 0xf4f0e6, 0, 1.05, -1.45); k.b(1.8, .1, .62, s ? 0xc4bcaa : 0xe4dcc8, 0, 2.14, -1.43); k.b(1.8, .14, .62, 0x8a8a8a, 0, .07, -1.43); k.b(.5, .26, .03, 0x2a2a30, 0, .36, -1.18); k.c(.024, .024, .03, 0xd9a83a, .16, .36, -1.165, 8, PI / 2);
    B.stalas(k, 1.6, -.2, .9, .6, .76, 0xcfa878);
    if(!s){ B.krosnis(k, -1.55, -1.3); B.puodas(k, -1.55, .92, -1.25); B.puodas(k, -1.25, .92, -1.4, 0x9ab0b8); k.s(.17, 0xb8763a, 1.45, .88, -.2, 1.5, .8, 1, 2); k.c(.07, .055, .18, 0xf6f3ea, 1.85, .79, -.15, 10); for(let i = 0; i < 5; i++) k.c(.09, .07, .02, 0xf4ecd8, 1.3 + i * .16, 1.62, -1.5, 12, PI / 2 - .2); B.lentyna(k, 1.6, 1.55, -1.55, 1.1); }
    else { k.b(.6, .85, .6, 0xe4e8ec, -1.6, .43, -1.35); for(let i = 0; i < 4; i++) k.c(.09, .09, .01, 0x2a2a30, -1.74 + i % 2 * .28, .86, -1.47 + Math.floor(i / 2) * .26, 12); k.b(.5, .4, .4, 0xc49a68, 1.7, .2, .7, .3); const q = rnd(8); for(let i = 0; i < 8; i++) k.b(.16, .02, .16, [0xd8a848, 0x4f7f8a, 0xf4f0e6][i % 3], -.9 + q() * 1.8, .02, -.9 + q() * .7, q() * 3); }
    g.add(tinklas(k)); B.langas(g, -2.17, 1.5, .1, PI / 2, .9, 1.1, s ? ["#b8c8d8", "#e8e4dc"] : ["#7fb0e0", "#ffe6b8"]); if(!s){ B.sviestuvas(g, 0, 2.3, .3, 0xfff0c8, .22); g.add(zmogus({ x: -1.05, z: -.55, ry: -.4, h: .9, sij: 0x4f6f8a, virs: 0x6a8aa4, pl: 0xb8b4ac, kas: 1, prij: 1, sd: 81, lr: -.9, dr: -.7 })); }
    return { sviesa: s ? SV.siandien : SV.vakaras, lempos: s ? [[0, 2.3, .8, 0xf4f0ff, 5, 6]] : [[0, 2.1, .6, 0xffd9a0, 7, 6]], pultas: { x: 0, y: 1.3, z: -1.17, s: .152 }, taskai: { krosnis: { x: 0, y: 1.3, z: -1.1, pl: 1.7, au: 1.7 } } };
  },
  /* ---------- tuščias (dar kuriamas) ---------- */
  tuscias(g){ deze(g, KW, KD, KH, { siena: RAST.sena(), grindys: RAST.parketas(["#8a7864", "#7a6a58", "#82705c", "#927f6a"]), apv: 0x7a6c5a, karnizas: 0xcfc6b4 }); const k = new Kaupas(91); k.j = .04; k.b(.7, .5, .5, 0xc49a68, -1.2, .25, -1, .3); k.b(.5, .4, .4, 0xb88a58, 1.3, .2, -.8, -.2); k.s(.6, 0xe4dcc8, .3, .45, -1.0, 1.4, .8, .8, 2); g.add(tinklas(k)); return { sviesa: SV.siandien, lempos: [], taskai: {} }; }
};
export function kurkKambari(id, metai, d){ const g = new THREE.Group(), r = (KAMB[id] || KAMB.tuscias)(g, metai, d); return Object.assign({ g, id, metai, taskai: {}, dalys: {}, daiktai: null, pultas: { x: 0, y: 1.2, z: 0, s: .1 } }, r); }

/* ================= namo pjūvis ================= */
export const NAMAI = { 1919: { r: "med", k: [["seklycia", 0, 0], ["kamara", 1, 0]] }, 1926: { r: "med", k: [["valgomasis", 0, 0], ["kamara", 1, 0]] }, 1933: { r: "med", k: [["darbo", 0, 0], ["valgomasis", 1, 0]] }, 1936: { r: "mur", k: [["svetaine", 0, 0], ["virtuve", 1, 0], ["vaiku", 0, 1], ["darbo", 1, 1]] }, 2026: { r: "mur", k: [["prieskambaris", 0, 0], ["virtuve", 1, 0], ["tuscias", 0, 1], ["tuscias", 1, 1]] } };
const DANG = { 1919: ["#7fb0dc", "#cfe4ee", "#f4ecd0"], 1926: ["#5f7fb8", "#e8a878", "#ffdca0"], 1933: ["#6f9ad0", "#d8dce0", "#ffe6b8"], 1936: ["#5f7fb8", "#e8a878", "#ffdca0"], 2026: ["#8fa8c8", "#cfd8e0", "#e8e4dc"] };
export function kurkNama(metai){
  const N = NAMAI[metai], g = new THREE.Group(), kamb = [], lempos = [], med = N.r === "med", s = metai >= 2000, PR = .2, AK = KH + .2, W = 2 * KW + PR, au = med ? 1 : 2;
  for(const [id, sx, sy] of N.k){ const K = kurkKambari(id, metai); const x = (sx - .5) * (KW + PR), y = sy * AK; K.g.position.set(x, y, 0); g.add(K.g); if(K.daiktai) K.g.traverse(m => { if(m.userData.nem) m.visible = false; }); kamb.push({ id, x, y: y + .78, z: KD / 2 }); if(K.lempos[0]) lempos.push([x, y + 2.0, .6, K.lempos[0][3], 9, 6]); }
  const k = new Kaupas(900 + metai); k.j = .03; const C = med ? 0xa87a4c : s ? 0xd8d0c0 : 0xf4ead6, C2 = med ? 0x8a5c34 : 0xe2d2b4, H = au * AK;
  k.b(W + .7, .3, KD + .5, med ? 0x9a9284 : 0xb9a88c, 0, -.16, 0); for(const q of [-1, 1]) k.b(.24, H, KD + .06, C, q * (W / 2 + .14), H / 2, 0); k.b(PR - .04, H, KD + .02, C2, 0, H / 2, 0); k.b(W + .4, H, .12, C, 0, H / 2, -KD / 2 - .08); if(!med) k.b(W + .5, .17, KD + .1, C2, 0, AK - .1, 0);
  if(med){ const zi = 0xc8a860, e = .75; k.b(W + .5, .14, KD + .3, C2, 0, H + .03, 0); k.prism(W + 1.6, 2.1, KD + 2 * e, zi, 0, H + .08, 0); for(let i = 0; i < 6; i++) k.b(W + 1.64, .03, .06, 0xa88848, 0, H + .25 + i * .33, (KD / 2 + e) * (1 - (.17 + i * .33) / 2.1) + .02); k.b(.6, 1.0, .5, 0xb0583a, 1.6, H + 2.1, 0); k.b(.7, .1, .6, 0x8a4a30, 1.6, H + 2.62, 0); }
  else { k.b(W + 1.0, .24, KD + .5, C, 0, H + .02, 0); k.b(W + 1.0, .36, .12, C, 0, H + .3, -KD / 2 - .2); for(const q of [-1, 1]) k.b(.12, .36, KD + .5, C, q * (W / 2 + .44), H + .3, 0); k.b(.9, 1.2, .6, C, -2.2, H + .7, -.8); k.b(1.04, .1, .74, C2, -2.2, H + 1.32, -.8); }
  k.c(16, 16, .4, s ? 0x9aa878 : 0xa9b06a, 0, -.7, -2, 44); const r = rnd(metai); for(const [x, z, t] of [[-7.2, -2.5, 1.5], [7.4, -3, 1.7], [-6.9, 2.4, 1.0], [6.8, 2.8, .9]]){ k.c(.17 * t, .1 * t, 1.8 * t, 0x7a5638, x, -.35, z, 6); for(let a = 0; a < 7; a++) k.s((.6 + r() * .3) * t, (s ? [0xc8a040, 0xb88a3a, 0xd8b050] : [0xe08a34, 0xd96a2c, 0xf0b040, 0x8a9a4a])[a % 3], x + (r() - .5) * 1.2 * t, (1.7 + r() * 1.1) * t, z + (r() - .5) * t, 1, .9, 1, 1); }
  k.b(1.8, .05, 5, 0xd9c8a4, 0, -.48, 4.4); g.add(tinklas(k));
  return { g, kamb, w: W + 1.0, h: H + (med ? 2.4 : 1.4), d: KD, cx: 0, cy: (H + (med ? 2.2 : 1.0)) / 2 - .1, kryptis: [0.1, 0.12], sviesa: { hemi: s ? [0xf2f4ff, 0x8a8078, 1.3] : [0xffe9cf, 0x8a6a58, 1.05], sv: s ? [0xfff2e0, 2.0, [-5, 10, 12]] : [0xffd0a0, 2.3, [-6, 10, 12]], fonas: DANG[metai], ribos: 9, cy: 3 }, lempos };
}
