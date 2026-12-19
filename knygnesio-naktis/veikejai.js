/* Knygnešio naktis – veikėjai: knygnešė Morta (balta skarelė, knygų ryšulys ant nugaros), žandaras su žibintu, šuo
   ir patikrų žmonės (ūkininkas, keltininkas, daraktorius). Visi „žiūri“ +x kryptimi ir stovi ant y = 0.
   Animacija: obj.userData.anim(busena, t, o). Geometrijos ir medžiagos bendros – jų išmesti NEREIKIA (tik nuimti nuo scenos). */
import { THREE, lerp, clamp } from "./lipdymas.js";
const PI = Math.PI, JUO = 0x1c1a1a, VK = 1.25;                    /* VK – bendras veikėjų mastelis (kad telefone būtų gerai matomi) */
const MAT = new Map(), M = c => { let m = MAT.get(c); if(!m){ m = new THREE.MeshLambertMaterial({ color: c }); MAT.set(c, m); } return m; };
const MS = c => { const k = "s" + c; let m = MAT.get(k); if(!m){ m = new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .3 }); MAT.set(k, m); } return m; };      /* oda – šiek tiek šviečia, kad veidai būtų matomi naktį */
const GEO = new Map(), geo = (k, f) => { let g = GEO.get(k); if(!g){ g = f(); GEO.set(k, g); } return g; };
const SF = new THREE.SphereGeometry(1, 16, 12), BX = new THREE.BoxGeometry(1, 1, 1);
const CL = (rb, rt, h, seg) => geo("c" + [rb, rt, h, seg].join(), () => new THREE.CylinderGeometry(rt, rb, h, seg || 10).translate(0, h / 2, 0));
const KP = (r, l) => geo("k" + r + "_" + l, () => new THREE.CapsuleGeometry(r, l, 3, 8));
function d(g, col, tev, x, y, z, sx, sy, sz){ const m = new THREE.Mesh(g, typeof col === "number" ? M(col) : col); m.position.set(x || 0, y || 0, z || 0); if(sx != null) m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); m.castShadow = true; tev.add(m); return m; }
const gr = (tev, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); tev.add(g); return g; };

/* ---------- bendras žmogaus griaučių karkasas (aukštis ~1 × K) ---------- */
function zmogus(o){
  const G = new THREE.Group(), R = gr(G), oda = MS(o.oda || 0xf3c9a4), pl = o.pilvas || .17, kun = gr(R, 0, .32, 0), koj = [], rank = [], akys = [];
  for(const s of [-1, 1]){ const k = gr(R, 0, .32, s * .078); d(CL(.05, .06, .3, 8), o.keln, k, 0, -.3, 0); d(SF, o.batai, k, .03, -.285, 0, .1, .055, .07); if(o.aulai) d(CL(.062, .066, .17, 8), o.batai, k, 0, -.3, 0); koj.push(k); }
  d(SF, o.rubas, kun, 0, .19, 0, pl * .98, .235, pl * 1.08); d(CL(pl * .95, pl * .9, .2, 12), o.rubas, kun, 0, -.05, 0);                       /* apvali krūtinė ir klubai */
  if(o.sijonas) d(CL(o.sijR || .27, .15, .38, 14), o.sijonas, kun, 0, -.27, 0);
  if(o.dirzas) d(CL(pl * .97, pl * .95, .045, 12), o.dirzas, kun, 0, .07, 0);
  const gal = gr(kun, 0, .4, 0);
  d(SF, oda, gal, 0, .15, 0, .17, .165, .165); d(SF, MS(o.nosis || 0xe9b596), gal, .168, .125, 0, o.nosD || .026);
  for(const s of [-1, 1]){ akys.push(d(SF, JUO, gal, .148, .172, s * .068, .025, .035, .029)); d(SF, 0xffffff, gal, .171, .187, s * .061, .009).castShadow = false; d(SF, 0xe9a48a, gal, .122, .105, s * .105, .03, .02, .02).castShadow = false; }
  const burna = d(SF, 0x8a3a32, gal, .158, .062, 0, .014, .01, .03); burna.castShadow = false;
  for(const s of [-1, 1]){ const r = gr(kun, 0, .335, s * (pl + .005)); d(SF, o.rank || o.rubas, r, 0, 0, 0, .062); d(KP(.05, .15), o.rank || o.rubas, r, 0, -.11, 0); d(SF, oda, r, 0, -.24, 0, .054); rank.push(r); }
  const K = o.K || 1; G.scale.setScalar(K * VK);
  return { G, R, kun, gal, koj, rank, akys, burna, K, p: { ly: 0, lz: 0, ry: 0, k0: 0, k1: 0, r0: 0, r1: 0, x0: 0, x1: 0, gz: 0, gy: 0, ak: 1 }, tp: 0 };
}
/* poza: tikslinės reikšmės T sušvelninamos ir pritaikomos sąnariams */
function poza(z, t, T){
  const p = z.p, dt = clamp(t - z.tp, 0, .1), q = z.tp === 0 || dt === 0 && t !== z.tp ? 1 : Math.min(1, dt * (T.gr || 13)); z.tp = t;
  for(const k in p) p[k] += ((T[k] == null ? (k === "ak" ? 1 : 0) : T[k]) - p[k]) * q;
  z.R.position.set(T.px || 0, p.ly, 0); z.R.rotation.set(0, p.ry, p.lz); z.koj[0].rotation.z = p.k0; z.koj[1].rotation.z = p.k1;
  z.rank[0].rotation.set(p.x0, 0, p.r0); z.rank[1].rotation.set(p.x1, 0, p.r1); z.gal.rotation.set(0, p.gy, p.gz);
  const mirk = (t * .29 + z.K) % 1 > .96 ? .15 : 1; for(const a of z.akys){ a.scale.y = .035 * p.ak * mirk; a.scale.x = .025 * Math.max(1, p.ak); }
}
const zing = (T, t, f, kA, rA) => { const s = Math.sin(t * f); T.k0 = s * kA; T.k1 = -s * kA; T.r0 = (T.r0 || 0) - s * rA; T.r1 = (T.r1 || 0) + s * rA; return s; };

/* ====================================================  Morta  ==================================================== */
export function kurkMorta(){
  const SK = 0xd23a2e, z = zmogus({ rubas: 0x9a6238, rank: 0x9a6238, keln: 0xefe6d2, batai: 0x4a3324, sijonas: 0x2f5f86, K: 1 }), G = z.G;
  { const pm = new THREE.MeshLambertMaterial({ color: 0xf3ead6, side: THREE.DoubleSide }), jm = new THREE.MeshLambertMaterial({ color: 0xd23a2e, side: THREE.DoubleSide });        /* prijuostė su raudona juostele */
    d(geo("prij", () => new THREE.CylinderGeometry(.166, .283, .36, 10, 1, true, PI / 2 - .62, 1.24).translate(0, .18, 0)), pm, z.kun, 0, -.268, 0); d(geo("prij2", () => new THREE.CylinderGeometry(.262, .287, .04, 10, 1, true, PI / 2 - .62, 1.24).translate(0, .02, 0)), jm, z.kun, 0, -.225, 0).castShadow = false; }
  d(CL(.125, .128, .05, 12), 0xf3ead6, z.kun, 0, .385, 0);                                                                                     /* apykaklė */
  /* skarelė: kepurė ant galvos, mazgas po smakru, kampas ant nugaros; kirpčiukai ir kasa */
  const sk = d(geo("sk", () => new THREE.SphereGeometry(1, 16, 10, 0, PI * 2, 0, PI * .6)), new THREE.MeshLambertMaterial({ color: SK, side: THREE.DoubleSide }), z.gal, -.01, .155, 0, .186, .182, .184); sk.rotation.z = .42;
  const kmp = d(CL(.1, .01, .2, 5), SK, z.gal, -.13, .12, 0, 1, 1, .8); kmp.rotation.z = PI - .35;
  d(SF, 0xd9a640, z.gal, .1, .255, 0, .085, .05, .135); for(const [y, zz] of [[.3, .08], [.26, -.11], [.2, .15], [.33, -.03], [.17, -.16]]) d(SF, 0xfff6e0, z.gal, -.04 - (.33 - y) * .25, y + .02, zz, .017).castShadow = false;
  const kasa = gr(z.gal, -.14, .02, .05); d(SF, 0xc9953a, kasa, 0, -.05, 0, .036, .06, .036); d(SF, 0xc9953a, kasa, 0, -.14, 0, .032, .055, .032); d(SF, 0xc23b34, kasa, 0, -.2, 0, .03);
  /* knygų ryšulys ant nugaros */
  const rys = gr(z.kun, -.25, .2, 0);
  [[0x7a4a2a, 0], [0x8f2f2a, .058], [0x3f6a4a, -.058]].forEach(([c, x]) => { d(BX, c, rys, x, 0, 0, .05, .23, .21); d(BX, 0xf3ead2, rys, x, .003, .004, .04, .238, .2).castShadow = false; });
  d(BX, 0xe6d3a0, rys, 0, 0, 0, .185, .03, .225); d(BX, 0xe6d3a0, rys, 0, 0, 0, .185, .245, .03);
  G.userData.rys = rys; G.userData.K = 1; G.userData.z = z;
  G.userData.anim = (b, t, o) => {
    o = o || {}; const T = { gr: 13 }; let kas = .25;
    if(b === "eina"){ T.lz = -.16; const s = zing(T, t, 7.5, .55, .28); T.ly = Math.abs(s) * .025 - .02; T.gz = .08; T.r0 += .25; T.r1 += .25; T.gy = Math.sin(t * 1.9) * .25; }
    else if(b === "bega"){ T.lz = -.33; const s = zing(T, t, 14, 1, .95); T.ly = Math.abs(s) * .07; T.gz = .16; kas = 1.1 + Math.sin(t * 14) * .2; }
    else if(b === "tupi"){ T.ly = -.2; T.lz = -.22; T.k0 = -1.3; T.k1 = -1.45; T.r0 = 2.3; T.r1 = 2.3; T.x0 = -.45; T.x1 = .45; T.gz = -.12; T.gy = Math.sin(t * 2.3) * .3; T.ak = 1.15; T.gr = 16; }
    else if(b === "dziaugiasi"){ const s = Math.abs(Math.sin(t * 7.5)); T.ly = s * .2; T.r0 = 2.75 + Math.sin(t * 15) * .25; T.r1 = 2.75 - Math.sin(t * 15) * .25; T.x0 = -.35; T.x1 = .35; T.gz = .22; T.k0 = s * .35; T.k1 = -s * .25; T.ry = Math.sin(t * 3.7) * .5 - .5; T.ak = .5; }
    else if(b === "liudi"){ T.lz = -.2; T.gz = -.5; T.r0 = .18; T.r1 = .18; T.ak = .55; T.ly = -.01; }
    else if(b === "pastebeta"){ T.lz = .16; T.r0 = 2.2; T.r1 = 2.2; T.x0 = -.7; T.x1 = .7; T.gz = .12; T.ak = 1.5; T.ly = Math.abs(Math.sin(t * 18)) * .035; T.px = Math.sin(t * 45) * .012; T.gr = 22; }
    else if(b === "duoda"){ T.r1 = 1.5; T.r0 = 1.3; T.gz = .18; T.lz = -.06; T.ak = .8; }
    else { T.ly = Math.sin(t * 2.2) * .006; T.gy = Math.sin(t * .8) * .4; T.r0 = .06; T.r1 = .06; }
    if(o.sok) { T.k0 = .9; T.k1 = -.7; T.r0 = 2.4; T.r1 = 2.4; T.lz = -.2; }
    poza(z, t, T); z.burna.scale.set(.014, b === "dziaugiasi" || b === "pastebeta" ? .03 : .01, b === "liudi" ? .018 : .03);
    kasa.rotation.z = -kas - Math.sin(t * 5) * .06;
  };
  return G;
}

/* ====================================================  žandaras ir patikrų žmonės  ==================================================== */
const TIPAI = {
  zandaras: { K: 1.2, rubas: 0x3f62a0, keln: 0x2e4472, batai: 0x17171a, aulai: 1, pilvas: .215, dirzas: 0x17171a, nosis: 0xe0a27e, nosD: .042 },
  kareivis: { K: 1.2, rubas: 0x6b735e, keln: 0x5a6150, batai: 0x17171a, aulai: 1, pilvas: .2, dirzas: 0x2a2a24, nosis: 0xe0a27e, nosD: .04 },      /* 1918 m. vokiečių kareivis (laikinas – pilka uniforma) */
  ukininkas: { K: 1.13, rubas: 0x8a5a3c, rank: 0xefe6d0, keln: 0x7a7468, batai: 0x6a4a2c, pilvas: .19, dirzas: 0xb5523a, nosD: .034 },
  keltininkas: { K: 1.15, rubas: 0x55607a, keln: 0x4a4038, batai: 0x2a2420, aulai: 1, pilvas: .18, dirzas: 0x3a2a1a, nosD: .034 },
  daraktorius: { K: 1.08, rubas: 0x4a3f3a, keln: 0x3a3230, batai: 0x221c18, pilvas: .165, sijonas: 0x4a3f3a, sijR: .215, nosD: .032 }
};
export function kurkZmogu(tipas){
  const z = zmogus(TIPAI[tipas] || TIPAI.ukininkas), G = z.G, g = z.gal, u = G.userData; let stik = null, lieps = null;
  const usai = (c, k) => { for(const s of [-1, 1]){ const m = d(SF, c, g, .152, .078, s * .062 * k, .034, .03 * k, .08 * k); m.rotation.x = s * .35; } };
  if(tipas === "zandaras" || tipas === "kareivis"){ const kar = tipas === "kareivis", KEP = kar ? 0x6b735e : 0x3f62a0, ANT = kar ? 0x5a6150 : 0xc23b34;
    d(CL(.172, .19, .085, 14), KEP, g, 0, .27, 0); d(CL(.176, .176, .04, 14), 0xc23b34, g, 0, .262, 0); d(SF, 0x17171a, g, .15, .268, 0, .1, .012, .13); d(SF, 0xe8c24a, g, .178, .312, 0, .022);
    usai(0x6a4426, 1.25); for(const s of [-1, 1]){ d(BX, 0x4a2f1c, g, .15, .222, s * .07, .02, .016, .07).rotation.x = s * -.3; d(BX, ANT, z.kun, 0, .392, s * .17, .12, .025, .1); }
    d(CL(.128, .13, .05, 12), ANT, z.kun, 0, .35, 0); for(let k = 0; k < 3; k++) d(SF, 0xe8c24a, z.kun, .212 - (k === 2 ? .024 : 0), .15 + k * .075, 0, .018).castShadow = false; d(BX, 0xe8c24a, z.kun, .212, .092, 0, .02, .055, .07);
    /* žibintas dešinėje rankoje (stiklas šviečia) */
    const zb = gr(z.rank[1], .03, -.33, 0); stik = new THREE.MeshBasicMaterial({ color: 0xffd98a });
    d(CL(.062, .062, .025, 8), JUO, zb, 0, -.07, 0); { const st = d(CL(.05, .05, .12, 8), stik, zb, 0, -.05, 0); st.castShadow = false; st.userData.savMat = 1; } d(CL(.066, .02, .05, 8), JUO, zb, 0, .07, 0); d(geo("ziedas", () => new THREE.TorusGeometry(.035, .008, 5, 10)), JUO, zb, 0, .13, 0);
    u.zib = zb;
  } else if(tipas === "ukininkas"){
    d(CL(.27, .27, .018, 14), 0xe0c069, g, 0, .262, 0); d(CL(.15, .13, .1, 12), 0xe0c069, g, 0, .27, 0); d(CL(.153, .153, .025, 12), 0x8a5a2a, g, 0, .285, 0); usai(0xb0895a, 1);
    d(SF, 0xefe6d0, z.kun, .085, .21, 0, .11, .2, .1);                    /* marškiniai po liemene */
  } else if(tipas === "keltininkas"){
    d(CL(.17, .16, .07, 12), 0x3a3f4a, g, 0, .27, 0); d(SF, 0x3a3f4a, g, .13, .275, 0, .1, .012, .12); d(SF, 0xb9b3a8, g, .1, .03, 0, .1, .1, .13); usai(0xb9b3a8, 1);
    const ir = gr(z.rank[1], 0, -.235, 0); d(CL(.018, .018, 1.25, 6), 0x9a7a4a, ir, 0, -.42, 0); d(BX, 0x9a7a4a, ir, 0, .95, 0, .03, .3, .12); u.irklas = ir;
  } else {
    d(SF, 0xe9e6e0, g, -.05, .19, 0, .165, .15, .17); d(SF, 0xe9e6e0, g, .095, .0, 0, .085, .11, .1); usai(0xe9e6e0, .9);
    for(const s of [-1, 1]) d(geo("akin", () => new THREE.TorusGeometry(.036, .007, 5, 12)), 0x2a2420, g, .162, .172, s * .068).rotation.y = PI / 2;
    const zv = gr(z.rank[1], .02, -.25, 0); d(CL(.045, .045, .012, 8), 0xb08a3a, zv, 0, .02, 0); d(CL(.014, .014, .11, 6), 0xf3ead2, zv, 0, .03, 0);
    lieps = d(SF, new THREE.MeshBasicMaterial({ color: 0xffd060 }), zv, 0, .17, 0, .018, .034, .018); lieps.castShadow = false; lieps.userData.savMat = 1; u.zvake = zv;
    d(BX, 0x8f2f2a, z.rank[0], .02, -.24, 0, .05, .16, .13);
  }
  u.K = z.K; u.tipas = tipas; u.stiklas = stik; u.z = z;
  u.anim = (b, t, o) => {
    o = o || {}; const T = { gr: 10 }, zn = tipas === "zandaras" || tipas === "kareivis", laiko = zn || tipas === "daraktorius" ? 1.15 : tipas === "keltininkas" ? .35 : 0;
    T.r1 = laiko; T.ly = Math.sin(t * 2 + z.K * 9) * .006;
    if(b === "ramu"){ T.r1 = .25; T.gy = Math.sin(t * .7 + z.K) * .5; T.r0 = -.2; T.x0 = .5; }
    else if(b === "perspeja"){ const k = o.u || 0; T.r1 = lerp(.5, 1.35, k); T.lz = -.14 * k; T.gz = .1; T.ak = 1.3; }
    else if(b === "sviecia"){ T.r1 = 1.45; T.lz = -.12; T.gy = Math.sin(t * 2.6) * .45; T.ak = 1.3; T.r0 = -.3; }
    else if(b === "eina"){ T.lz = -.06; const s = zing(T, t, 6.5, .5, 0); T.r0 = -s * .4; T.r1 = 1.2; T.ly = Math.abs(s) * .02; T.gy = Math.sin(t * 1.3) * .3; }
    else if(b === "bega"){ T.lz = -.24; const s = zing(T, t, 12, .95, 0); T.r0 = 2.75; T.x0 = .25; T.r1 = 1.05 + s * .35; T.ly = Math.abs(s) * .06; T.ak = 1.3; }
    else if(b === "svilpia"){ T.r0 = 2.35; T.x0 = .55; T.lz = .1; T.gz = .12; T.ly = Math.abs(Math.sin(t * 16)) * .03; T.ak = 1.4; T.r1 = 1.5; }
    else if(b === "ima"){ T.r0 = 1.5; T.lz = -.12; T.gz = -.1; }
    else if(b === "linkteli"){ T.gz = -Math.abs(Math.sin(t * 7)) * .32; T.r0 = zn ? 2.55 : 1.7 + Math.sin(t * 9) * .25; T.x0 = zn ? .45 : -.2; T.ak = .6; }
    else if(b === "purto"){ T.gy = Math.sin(t * 11) * .45; T.r0 = 2 + Math.sin(t * 11) * .3; T.lz = .05; T.ak = .7; }
    else if(b === "kalba"){ T.gz = Math.sin(t * 5) * .07; T.r0 = 1.1 + Math.sin(t * 3.1) * .35; T.gy = Math.sin(t * .9) * .15; }
    else { T.gy = Math.sin(t * .8 + z.K) * .3; }
    poza(z, t, T); z.burna.scale.y = b === "kalba" ? .012 + Math.abs(Math.sin(t * 9)) * .016 : b === "svilpia" ? .022 : .01;
    const laik = u.zib || u.zvake || u.irklas; if(laik) laik.rotation.set(-z.p.x1, 0, -z.p.r1);
    if(lieps) lieps.scale.set(.018 + Math.sin(t * 17) * .003, .034 + Math.sin(t * 23) * .006, .018);
  };
  return G;
}

/* ====================================================  šuo  ==================================================== */
export function kurkSuni(){
  const G = new THREE.Group(), R = gr(G), RUD = 0x9a6a3c, TAM = 0x5a3a22, kun = gr(R, 0, .27, 0), koj = [];
  d(SF, RUD, kun, 0, 0, 0, .25, .14, .125); d(SF, 0xf1e2c4, kun, .08, -.04, 0, .15, .1, .1);
  const gal = gr(kun, .22, .1, 0); d(SF, RUD, gal, .04, .07, 0, .12, .115, .115); d(SF, 0xf1e2c4, gal, .14, .04, 0, .07, .055, .065); d(SF, JUO, gal, .2, .055, 0, .026);
  for(const s of [-1, 1]){ const a = d(SF, TAM, gal, 0, .08, s * .105, .05, .1, .03); a.rotation.x = s * .35; d(SF, JUO, gal, .125, .105, s * .055, .017, .024, .017); }
  d(CL(.068, .068, .03, 10), 0xc23b34, kun, .17, .04, 0).rotation.z = -.9;
  for(const [x, s] of [[.14, 1], [.14, -1], [-.15, 1], [-.15, -1]]){ const k = gr(kun, x, -.05, s * .075); d(CL(.03, .036, .22, 6), RUD, k, 0, -.22, 0); d(SF, 0xf1e2c4, k, .012, -.215, 0, .04, .025, .036); koj.push(k); }
  const uod = gr(kun, -.23, .06, 0); d(CL(.03, .012, .2, 6), RUD, uod, 0, 0, 0); G.userData.K = 1; G.scale.setScalar(VK); let tp = 0, ly = 0, lz = 0;
  G.userData.anim = (b, t) => {
    const dt = clamp(t - tp, 0, .1), q = tp === 0 ? 1 : Math.min(1, dt * 12); tp = t; let ty = 0, tz = 0, gz = 0;
    if(b === "bega"){ const s = Math.sin(t * 16); koj[0].rotation.z = koj[1].rotation.z = s * .9; koj[2].rotation.z = koj[3].rotation.z = -s * .9; ty = Math.abs(s) * .07; tz = s * .12; uod.rotation.z = 1; gz = .1; }
    else if(b === "loja"){ const s = Math.abs(Math.sin(t * 13)); for(const k of koj) k.rotation.z = 0; ty = s * .06; tz = .12 + s * .1; gz = .35 + s * .3; uod.rotation.z = .5 + Math.sin(t * 20) * .4; }
    else { koj[0].rotation.z = koj[1].rotation.z = .25; koj[2].rotation.z = koj[3].rotation.z = 1.25; ty = -.06; tz = .38; gz = -.2 + Math.sin(t * 1.1) * .1; uod.rotation.z = .9 + Math.sin(t * 6) * .25; }
    ly += (ty - ly) * q; lz += (tz - lz) * q; R.position.y = ly; kun.rotation.z = lz; gal.rotation.z = gz - lz * .6; gal.rotation.y = b === "bega" ? 0 : Math.sin(t * .9) * .3;
  };
  return G;
}
