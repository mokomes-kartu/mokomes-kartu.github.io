/* Namas, kuris prisimena – žmonės: lėlių namelio figūrėlės iš glotnių formų.
   zmogus(o) → THREE.Group; suaugęs ≈ 1,72 m (h = 1), priekis – į +z, „d“ ranka – +x pusėje, „l“ – −x.
   Apranga: kel (kelnės) arba sij (sijonas); viršus – svark (švarkas), liem (liemenė), dzemp (džemperis), virs (suknelės viršus), kitaip marškiniai (mar).
   Poza: lr, dr – ranka pirmyn (−) ar atgal (+); lz, dz – į šoną; la, da – alkūnės sulenkimas; gy, gx – galvos pasukimas; laiko: { l, d } – daiktas rankoje.
   userData.anim(t) – kvėpavimas, dairymasis, mirksėjimas, mostai (mos: { l, d, gr }).
   asmuo(vardas, vieta) – šeimos nariai pagal metus (ASM). */
import { THREE, Glotnus } from "./lipdymas.js";
import { tinklas, PI } from "./baldai.js";
const ODA = 0xf4cba8, ODA2 = 0xe6b38e, SKR = 0xf0a394, LUP = 0xa8483e, AKIS = 0x2a1c16, TAMS = 0x2a1a14;
const tams = (c, k) => (Math.min(255, Math.round((c >> 16 & 255) * k)) << 16) | (Math.min(255, Math.round((c >> 8 & 255) * k)) << 8) | Math.min(255, Math.round((c & 255) * k));

export function zmogus(o){
  const G = new THREE.Group(), sk = new THREE.Group(), vid = new THREE.Group(); G.add(sk); sk.add(vid);
  const sd = o.sd || 5, oda = o.oda || ODA, vk = !!o.vaikas, R = .158 * (o.gal || (vk ? 1.14 : 1)), pl = o.pl == null ? 0x5a3a22 : o.pl, bat = o.bat == null ? 0x3a2418 : o.bat, mar = o.mar == null ? 0xf6f1e6 : o.mar, mot = o.sij != null;
  const virs = o.svark != null ? o.svark : o.liem != null ? o.liem : o.dzemp != null ? o.dzemp : mot ? o.virs : mar;      /* liemens spalva */
  const rnk = o.svark != null ? o.svark : o.dzemp != null ? o.dzemp : mot && o.liem == null ? o.virs : mar;               /* rankovių spalva */
  const k = new Glotnus(sd); k.j = .012;
  /* ---- kojos ---- */
  for(const s of [-1, 1]) k.rb(.105, .08, .25, .036, bat, s * .09, .04, .035);
  if(mot){ const hm = o.ilg == null ? (vk ? .52 : .4) : o.ilg, pr = o.siaur ? .21 : .27;
    for(const s of [-1, 1]) k.c(.04, .052, hm, o.koj == null ? tams(oda, .96) : o.koj, s * .085, .07, 0, 9);
    k.suk([[pr, hm], [pr * .97, hm + .08], [.185, .86], [.136, 1.0]], o.sij, 0, 0, 0, 16, { sz: .84 });
    if(o.prij != null){ k.suk([[pr + .012, hm + .07], [pr * .97 + .012, hm + .14], [.196, .86], [.148, .99]], o.prij, 0, 0, 0, 10, { nuo: -.8, lankas: 1.6, sz: .86 }); k.rb(.19, .2, .02, .009, o.prij, 0, 1.14, .13); k.tor(.15, .013, o.prij, 0, 1.0, 0, PI / 2, 0, 0, 0, 1, .84); }
  } else {
    if(o.sortai) for(const s of [-1, 1]){ k.c(.047, .05, .27, o.koj == null ? 0xe8e2d2 : o.koj, s * .09, .07, 0, 9); k.c(.05, .056, .2, oda, s * .09, .33, 0, 9); k.c(.078, .09, .4, o.kel, s * .09, .5, 0, 10); }
    else for(const s of [-1, 1]) k.c(.068, .09, .83, o.kel, s * .09, .07, 0, 10);
    k.sf(.166, o.kel, 0, .9, 0, 1, .36, .78); k.tor(.162, .014, o.dirz == null ? TAMS : o.dirz, 0, .955, 0, PI / 2, 0, 0, 0, 1, .78);
  }
  /* ---- liemuo ---- */
  const y0 = mot ? 1.0 : .9, th = mot ? .355 : .455, ax = mot ? .138 : .165, az = mot ? .112 : .128, kk = mot ? 1.2 : 1.13, zf = y => az * (1 + (kk - 1) * (y - y0) / th) + .003;
  k.ce(ax, az, kk, th, virs, 0, y0, 0, 14); k.sf(1, virs, 0, y0 + th - .012, 0, ax * kk + .004, .065, az * kk + .002); k.c(.05, .05, .1, oda, 0, y0 + th + .02, 0, 10);
  if(o.svark != null){ const lap = tams(o.svark, .8);
    k.ce(ax + .012, az + .012, .97, .16, o.svark, 0, y0 - .1, 0, 14);
    k.rb(.1, .22, .02, .008, mar, 0, 1.235, zf(1.235) - .008); for(const s of [-1, 1]) k.rb(.07, .25, .018, .007, lap, s * .056, 1.215, zf(1.215), 0, -s * .3);
    if(o.kakl != null){ k.rb(.034, .17, .012, .005, o.kakl, 0, 1.235, zf(1.235) + .005); k.sm(.021, o.kakl, 0, 1.33, zf(1.33) + .002); }
    for(const y of [1.07, .99]) k.sm(.013, TAMS, 0, y, zf(y) + .006);
  } else if(o.liem != null){
    k.rb(.09, .14, .02, .008, mar, 0, 1.275, zf(1.275) - .008); for(const s of [-1, 1]) k.sm(.04, mar, s * .045, 1.365, az * kk * .62, 1.2, .45, .8);
    if(o.kakl != null){ k.rb(.032, .12, .012, .005, o.kakl, 0, 1.27, zf(1.27) + .004); k.sm(.02, o.kakl, 0, 1.335, zf(1.335)); }
    for(const y of [1.17, 1.09, 1.01]) k.sm(.012, tams(o.liem, .55), 0, y, zf(y) + .004);
  } else if(o.dzemp != null){
    k.rb(.2, .1, .02, .009, tams(o.dzemp, .85), 0, 1.0, zf(1.0) - .004); k.sf(.11, o.dzemp, 0, 1.4, -.1, 1.15, .7, .9); for(const s of [-1, 1]) k.c(.006, .006, .13, 0xf4f4f0, s * .03, 1.17, zf(1.25) + .004, 5);
  } else if(mot){
    if(o.apyk != null) for(const s of [-1, 1]) k.sm(.052, o.apyk, s * .047, 1.36, az * kk * .6, 1.15, .34, .85);
    if(o.karol != null) k.tor(.078, .011, o.karol, 0, 1.345, .02, PI / 2 - .45, 0, 0, 0, 1, .9);
    if(o.dirz != null) k.tor(ax + .006, .015, o.dirz, 0, 1.012, 0, PI / 2, 0, 0, 0, 1, az / ax);
    if(o.sagos != null) for(const y of [1.27, 1.19, 1.11]) k.sm(.011, o.sagos, 0, y, zf(y) + .004);
  } else {
    for(const s of [-1, 1]) k.sm(.04, mar, s * .045, 1.365, az * kk * .62, 1.2, .45, .8);
    if(o.petn != null) for(const s of [-1, 1]) k.rb(.03, .44, .012, .005, o.petn, s * .085, 1.13, zf(1.13) + .001);
    for(const y of [1.24, 1.14, 1.04]) k.sm(.01, 0xd8d0c0, 0, y, zf(y) + .003);
  }
  if(o.skara != null){ k.sf(1, o.skara, 0, 1.31, -.01, ax * kk + .032, .11, az * kk + .03); k.sm(.045, o.skara, 0, 1.24, az * kk + .03, 1, 1.3, .7); }
  if(o.kupr != null){ const zb = -(az * kk + .06); k.rb(.27, .36, .14, .05, o.kupr, 0, 1.15, zb); k.rb(.2, .13, .05, .02, tams(o.kupr, .84), 0, 1.07, zb - .08); for(const s of [-1, 1]) k.rb(.036, .36, .014, .006, tams(o.kupr, .84), s * .1, 1.18, zf(1.18) + .002); }
  vid.add(tinklas(k));
  /* ---- rankos (atskiri tinklai, kad galėtų judėti) ---- */
  const pet = mot ? .178 : .205, L1 = .27, L2 = .25;
  const ranka = (s, rx, rz, alk, laiko) => { const a = new Glotnus(sd + (s > 0 ? 21 : 22)); a.j = .012; const basas = o.trump || o.pasirait;
    a.sf(.062, rnk, 0, 0, 0, 1, .9, 1);
    if(o.trump){ a.c(.058, .054, L1 * .5, rnk, 0, 0, 0, 10, PI); a.c(.046, .044, L1 * .55, oda, 0, -L1 * .45, 0, 9, PI); } else a.c(.057, .05, L1, rnk, 0, 0, 0, 10, PI);
    a.sm(.05, basas ? oda : rnk, 0, -L1, 0);
    const M = new THREE.Matrix4().makeRotationX(-alk).setPosition(0, -L1, 0); a.at(M);
    a.c(.047, .04, L2, basas ? oda : rnk, 0, 0, 0, 9, PI);
    if(o.pasirait) a.c(.057, .057, .05, rnk, 0, .015, 0, 10, PI); else if(!o.trump && (o.svark != null || o.liem != null || (!mot && o.dzemp == null))) a.c(.044, .044, .028, mar, 0, -L2 + .022, 0, 9, PI);
    a.sm(.047, oda, 0, -L2 - .03, 0, .88, 1.15, .72);
    if(laiko === "piestukas"){ a.c(.008, .008, .15, 0xe8b030, 0, -L2 - .04, -.03, 6, PI / 2); a.k(.008, .025, 0x3a2a1a, 0, -L2 - .04, .12, 6, PI / 2); }
    else if(laiko === "saukstas"){ a.c(.009, .009, .3, 0xb8864a, 0, -L2 - .04, -.02, 6, PI / 2); a.sm(.036, 0xb8864a, 0, -L2 - .04, .3, 1, .5, 1.3); }
    else if(laiko === "telefonas"){ a.at(M.clone().multiply(new THREE.Matrix4().makeRotationX(-1.0).setPosition(0, -L2 - .06, .03))); a.rb(.075, .15, .012, .008, 0x16181e, 0, .05, 0); a.rb(.064, .135, .004, .002, 0x9fd8f4, 0, .05, .007); }
    a.at(null); const g = new THREE.Group(); g.add(tinklas(a)); g.position.set(s * pet, 1.315, 0); g.rotation.set(rx, 0, s > 0 ? rz : -rz); vid.add(g); return g; };
  const rl = ranka(-1, o.lr || 0, o.lz == null ? .1 : o.lz, o.la == null ? .22 : o.la, o.laiko && o.laiko.l), rd = ranka(1, o.dr || 0, o.dz == null ? .1 : o.dz, o.da == null ? .22 : o.da, o.laiko && o.laiko.d);
  /* ---- galva ---- */
  const gal = new THREE.Group(); gal.position.set(0, 1.44, 0); vid.add(gal); const h = new Glotnus(sd + 3); h.j = .01; const cy = R * .9;
  const P = (r_, x, y, z, sx, sy, sz, c) => h.sf(R * r_, c == null ? pl : c, R * x, cy + R * y, R * z, sx, sy, sz), Pm = (r_, x, y, z, sx, sy, sz, c) => h.sm(R * r_, c == null ? pl : c, R * x, cy + R * y, R * z, sx, sy, sz);
  h.sf(R, oda, 0, cy, 0, 1, 1.07, .98);
  for(const s of [-1, 1]){ Pm(.2, s * .97, -.06, -.02, .5, 1, .8, ODA2); Pm(.2, s * .53, -.3, .76, 1, .75, .4, SKR); }
  Pm(.115, 0, -.1, .985, 1, 1.15, .9, ODA2);
  const ant = tams(pl, (pl >> 16 & 255) > 170 ? .78 : .7);
  for(const s of [-1, 1]) h.rb(R * .27, R * .055, R * .05, R * .022, ant, s * R * .37, cy + R * .32, R * .875, s * .38, s * -(o.ant == null ? .08 : o.ant));
  if(o.veid === "rimtas") h.rb(R * .26, R * .045, R * .04, R * .02, LUP, 0, cy - R * .5, R * .85);
  else if(o.veid === "kalba") Pm(.09, 0, -.5, .83, 1.25, 1, .5, 0x7a2f2a);
  else h.tor(R * .2, R * .028, LUP, 0, cy - R * .34, R * .86, 0, 0, PI * 1.5 - 1.0, 2.0);
  if(o.usai) for(const s of [-1, 1]) Pm(.17, s * .15, -.3, .9, 1.25, .5, .55, ant);
  if(o.akiniai){ for(const s of [-1, 1]) h.tor(R * .215, R * .024, 0x3f3226, s * R * .37, cy + R * .04, R * .935); h.rb(R * .2, R * .03, R * .03, R * .012, 0x3f3226, 0, cy + R * .07, R * .95); }
  switch(o.suk){
    case "plike": for(const s of [-1, 1]) P(.62, s * .62, .05, -.3, .7, .85, 1); P(.8, 0, -.02, -.5, 1.05, .8, .7); break;
    case "kuodas": P(1, 0, .27, -.1, 1.07, .9, 1.05); P(.42, 0, .2, -1.08); for(const s of [-1, 1]) Pm(.3, s * .93, -.05, -.05, .55, 1.3, 1); break;
    case "bangos": P(1, 0, .27, -.1, 1.07, .9, 1.05); for(const s of [-1, 1]){ Pm(.46, s * .86, -.28, -.12, .8, 1, 1); Pm(.3, s * .8, -.62, -.05, .8, .8, 1); } P(.5, 0, -.3, -.75, 1.5, .9, .8); break;
    case "kasos": P(1, 0, .27, -.1, 1.07, .9, 1.05); P(.6, 0, .62, .52, 1.35, .42, .8);
      for(const s of [-1, 1]){ for(let i = 0; i < 4; i++) Pm(.2 - i * .012, s * (.98 + i * .03), -.45 - i * .3, -.1 + i * .03); for(const d of [-1, 1]) Pm(.12, s * 1.07 + d * .1, -1.7 + .04 * d, -.02, 1, .8, .6, o.kasp == null ? 0xc8322a : o.kasp); } break;
    case "uodega": P(1, 0, .27, -.1, 1.06, .9, 1.05); Pm(.3, 0, .55, -1.0); Pm(.26, 0, .1, -1.25, .9, 1.4, .9); Pm(.2, 0, -.45, -1.3, .9, 1.5, .9); Pm(.13, 0, .5, -.9, 1, 1, 1, o.kasp == null ? 0xc8322a : o.kasp); break;
    case "skarele": { const c = o.skar; P(1, 0, .2, -.08, 1.1, 1.0, 1.0, c); P(.5, 0, .6, .52, 1.25, .4, .7); Pm(.17, 0, -1.02, .6, 1.2, .8, .8, c); for(const s of [-1, 1]) Pm(.13, s * .13, -1.27, .64, .7, 1.4, .5, c); P(.5, 0, -.72, -.66, 1.1, 1.25, .5, c); break; }
    case "bern": P(1, 0, .3, -.12, 1.05, .86, 1.03); P(.55, .25, .68, .48, 1.3, .45, .8); break;
    default: P(1, 0, .3, -.12, 1.05, .86, 1.03); P(.5, .3, .84, .3, 1.3, .45, 1.1);
  }
  gal.add(tinklas(h));
  const akys = new THREE.Group(), e = new Glotnus(sd + 4); e.j = 0; akys.position.set(0, cy + R * .04, 0);
  for(const s of [-1, 1]){ e.sm(R * .085, AKIS, s * R * .37, 0, R * .88, 1, 1.3, .55); e.sm(R * .028, 0xffffff, s * R * .37 + R * .025, R * .045, R * .925); }
  { const m = tinklas(e); m.castShadow = false; akys.add(m); gal.add(akys); }
  /* ---- vieta ir gyvybė ---- */
  G.position.set(o.x || 0, o.y || 0, o.z || 0); G.rotation.y = o.ry || 0; sk.scale.setScalar(o.h || 1);
  const ph = sd * 1.7, dair = o.dair == null ? .2 : o.dair, gy = o.gy || 0, gx = o.gx || 0, mos = o.mos || {}, bl = rl.rotation.x, bd = rd.rotation.x;
  G.userData.anim = t => { vid.scale.y = 1 + .005 * Math.sin(t * 1.6 + ph);
    gal.rotation.y = gy + dair * (Math.sin(t * .37 + ph) + .5 * Math.sin(t * .83 + ph * 2)) * .6; gal.rotation.x = gx + .03 * Math.sin(t * .5 + ph); gal.rotation.z = .025 * Math.sin(t * .6 + ph * 3);
    akys.scale.y = ((t * .21 + ph * .13) % 1) > .965 ? .1 : 1;
    rl.rotation.x = bl + (mos.l || .015) * Math.sin(t * (mos.gr || 1.3) + ph); rd.rotation.x = bd + (mos.d || .015) * Math.sin(t * (mos.gr || 1.3) + ph + 1.3); };
  G.userData.anim(0); return G;
}

/* Šešelgių šeima ir artimieji pagal metus */
export const ASM = {
  jonas26: { kel: 0x5e544a, liem: 0x7a5a3a, kakl: 0x6a2f2a, pl: 0x5a3a22, suk: "trumpi", usai: 1, veid: "kalba" },
  jonas33: { kel: 0x565662, liem: 0x5f6f5a, kakl: 0x34405a, pl: 0x5a3a22, suk: "trumpi", usai: 1, akiniai: 1, pasirait: 1, veid: "rimtas", laiko: { d: "piestukas" } },
  ona26: { sij: 0x4f7a62, virs: 0x4f7a62, apyk: 0xfbf6ea, sagos: 0xfbf6ea, prij: 0xfbf6ea, pl: 0x7a4a28, suk: "kuodas" },
  ona36: { sij: 0xa83a3a, virs: 0xa83a3a, apyk: 0xfbf6ea, karol: 0xfff4e0, dirz: 0x5a1f1f, bat: 0x5a1f1f, pl: 0x7a4a28, suk: "bangos", ilg: .36, siaur: 1 },
  dede26: { kel: 0x4c4e5c, svark: 0x4f6080, kakl: 0x7a2f2a, pl: 0xcfcbc4, suk: "plike", usai: 1, veid: "kalba" },
  mociute36: { sij: 0x4f6480, virs: 0x5c7490, prij: 0xfbf6ea, skar: 0xb8504a, pl: 0xcfcac0, suk: "skarele", ilg: .3 },
  vytukas36: { vaikas: 1, gal: 1.08, sortai: 1, kel: 0x5a6070, petn: 0x7a4a2c, pl: 0xc8964a, suk: "bern" },
  aldona36: { vaikas: 1, sij: 0xe8b23a, virs: 0xe8b23a, apyk: 0xfbf6ea, pl: 0xd8a85a, suk: "kasos", kasp: 0xc8322a, koj: 0xfbf6ea, trump: 1 },
  ugne26: { kel: 0x3f5f8a, dzemp: 0x2f8f8a, pl: 0x8a5a34, suk: "uodega", kasp: 0xf07a4a, bat: 0xf4f4f0, kupr: 0xe8684a, veid: "rimtas" }
};
export const asmuo = (v, o) => zmogus(Object.assign({}, ASM[v], o));
