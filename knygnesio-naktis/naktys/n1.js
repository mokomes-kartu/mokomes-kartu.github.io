/* Knygnešio naktis – 1 naktis: pasienio pušynas prie Prūsijos sienos (ruduo, rūkas, pilnatis).
   Kelias per 8 skirtingas vietas: siena su dryžuotais stulpais → upelis su lieptu → tankus pušynas su musmirėmis → kirtavietė →
   auksinis beržynas → akmenynas su kadagiais → pelkėta pieva su kupetomis → kaimo pakraštys. Gaudynės – miško keliu į kaimą, gale – slapta mokykla. */
import { THREE, Kaupas, lerp, clamp, smooth, rnd, triuksmas, LEN, SEGW, PI, MED, sav, ismesk, zeme, modeliai, kurkVieta, kurkMokykla, dekalas, tekst } from "./bendra.js";

export function kurk(){
  const g = new THREE.Group(), tr = triuksmas(17), tr2 = triuksmas(51), c1 = new THREE.Color(), UP = SEGW + 12.5, GX = 400, GT = 40, MX = -60;
  const kalv = (x, z) => (tr(x * .11, z * .11) - .5) * 1.6 + (tr2(x * .31, z * .31) - .5) * .5;
  const H0 = (x, z, kv) => { const a = Math.abs(z); return a < 2.4 ? 0 : smooth(2.4, 7, a) * kv + (z < -14 ? (-z - 14) * .09 : 0) - (z > 3 ? (z - 3) * .06 : 0); };
  const upD = (x, z) => Math.abs(x - UP - z * .12);
  /* patikrų vietose ir prie mokyklos žemė lygi */
  const plok = x => { let k = 0; if(x > -2 && x < 8 * SEGW + 2){ const m = ((x % SEGW) + SEGW) % SEGW; k = smooth(19.5, 21.5, m) * (1 - smooth(28.5, 29.9, m)); } return Math.max(k, smooth(MX - 7, MX - 5, x) * (1 - smooth(MX + 11, MX + 13, x))); };
  const H = (x, z) => { let h = H0(x, z, kalv(x, z) * (1 - plok(x) * smooth(-10, -6.5, z))); if(x > 20 && x < 70){ const d = upD(x, z); if(d < 1.5) h -= .55 * (1 - smooth(.45, 1.5, d)); } return h; };
  /* gaudynių plytelė kartojasi kas GT – aukštis ir spalva periodiški */
  const per = (f, lx, z) => { const k = smooth(GT - 7, GT, lx); return k > 0 ? lerp(f(lx + 900, z), f(lx + 900 - GT, z), k) : f(lx + 900, z); };
  const HG = (lx, z) => H0(lx, z, per(kalv, lx, z));
  const spalva = (x, z, c, n, n2, kel) => { const a = Math.abs(z);
    c.setHex(0x40603f).lerp(c1.setHex(0x5d6e3c), n); c.lerp(c1.setHex(0x6b583a), smooth(.34, .05, n) * .65); if(n2 > .52) c.lerp(c1.setHex(0xb48a38), smooth(.52, .72, n2) * .8);
    const tk = 1 - smooth(.68, 1.03, a + (kel - .5) * .34); if(tk > 0) c.lerp(c1.setHex(0xd0bb90), tk * .94); };
  const sp = (x, z, c) => { spalva(x, z, c, tr(x * .16 + 9, z * .16), tr2(x * .55, z * .55 + 4), tr2(x * .7, 3.3)); if(x > 20 && x < 70){ const d = upD(x, z); if(d < 1.3) c.lerp(c1.setHex(0x2f3f4a), (1 - smooth(.6, 1.3, d)) * .85); } };
  const spG = (lx, z, c) => spalva(lx, z, c, per((a, b) => tr(a * .16 + 9, b * .16), lx, z), per((a, b) => tr2(a * .55, b * .55 + 4), lx, z), per((a, b) => tr2(a * .7, 3.3), lx, 0));
  const zm = new THREE.MeshLambertMaterial({ vertexColors: true }), zmesh = (ge, x) => { const m = new THREE.Mesh(ge, zm); m.receiveShadow = true; m.position.x = x || 0; m.userData.savas = 1; g.add(m); return m; };
  zmesh(zeme({ x0: -98, x1: 8 * SEGW + 14, dx: .8, H, sp })).userData.savMat = 1;
  const gz = zeme({ x0: 0, x1: GT, dx: .8, H: HG, sp: spG }); for(let j = 0; j < 4; j++) zmesh(gz, GX + j * GT);

  /* ---------- miško barstymas: tema = { tank, arti, egl, ber, kad, prieki, spec(K, M, R, xa) }, drausti – [xa, xb] ruožai be aukštų daiktų prie tako ---------- */
  function ruozas(xa, xb, tema, seed, drausti, Hh){
    const K = new Kaupas(seed), R = rnd(seed * 7 + 3), M = modeliai(K, R, null), L = xb - xa, hh = Hh || H, T = Object.assign({ tank: 1, arti: 1, egl: .25, ber: 0, kad: 0, prieki: 1 }, tema);
    const laisva = x => !(drausti || []).some(d => x > d[0] && x < d[1]), med = (x, z, h, det) => { const t = R(), y = hh(x, z); if(t < T.ber) M.berzas(x, y, z, h * .9); else if(t < T.ber + T.egl) M.egle(x, y, z, h, det); else if(t < T.ber + T.egl + T.kad) M.kadagys(x, y, z, h * .33); else M.pusis(x, y, z, h, det); };
    for(let q = 0; q < L * 2.3 * T.tank; q++){ const x = xa + R() * L, z = -17 - R() * 33; (R() < .45 ? M.egle : M.pusis)(x, hh(x, z), z, 7.5 + R() * 5, 0); }
    for(let q = 0; q < L * .55 * T.tank; q++){ const x = xa + R() * L, z = -7.6 - R() * 9.4; med(x, z, 6.5 + R() * 4.5, 1); }
    const na = Math.round(L * .2 * T.arti); for(let q = 0; q < na; q++){ const x = xa + (q + .15 + R() * .7) * L / Math.max(1, na), z = -3.6 - R() * 3.6; if(laisva(x)) med(x, z, 7.5 + R() * 3.5, 1); }
    /* pomiškis už tako ir priedangos tako priekyje */
    for(let q = 0; q < L * .9; q++){ const x = xa + R() * L, z = -3.3 - R() * 5, t = R(); if(!laisva(x)) continue; if(t < .3) M.krumas(x, hh(x, z), z, .4 + R() * .45); else if(t < .6) M.papartis(x, hh(x, z), z, .8 + R() * .7); else if(t < .75) M.akmuo(x, hh(x, z), z, .2 + R() * .3); else M.kuokstas(x, hh(x, z), z); }
    for(let q = 0; q < L * .7; q++){ const x = xa + R() * L, z = -1.25 - R() * 1.9, t = R(); if(t < .7) M.kuokstas(x, 0, z); else if(t < .85) M.akmuo(x, 0, z, .08 + R() * .1); else M.grybas(x, 0, z, .8 + R() * .7); }
    for(let q = 0; q < L * .55 * T.prieki; q++){ const x = xa + R() * L, z = 1.12 + R() * 1.5, t = R(), lz = laisva(x); if(t < .34 && lz) M.krumas(x, 0, z + .1, .36 + R() * .2); else if(t < .52) M.papartis(x, 0, z, .7 + R() * .5); else if(t < .62 && lz) M.kelmas(x, 0, z + .3, .2 + R() * .1); else if(t < .7 && lz) M.rastas(x, 0, z + .45, 1.2 + R() * .8, .13, (R() - .5) * .5); else if(t < .8) M.akmuo(x, 0, z, .14 + R() * .16); else M.kuokstas(x, 0, z); }
    for(let q = 0; q < L * 1.1; q++){ const x = xa + R() * L, z = 2.8 + R() * 6, t = R(), y = hh(x, z); if(t < .2) M.krumas(x, y, z, .5 + R() * .5, t < .1 ? 0x3f6a45 : 0x9a5a2a); else if(t < .45) M.papartis(x, y, z, .9 + R() * .8); else if(t < .55) M.akmuo(x, y, z, .2 + R() * .3); else M.kuokstas(x, y, z); }
    /* balos ant tako (mėnulio atspindys) ir lapų krūvelės pakraščiuose */
    { const j = K.j; K.at(); for(let q = 0; q < L / 12; q++){ const x = xa + R() * L, z = (R() - .5) * .8; if(!Hh && Math.abs(x - UP) < 3) continue; K.j = 0; const rb = .3 + R() * .16; K.s(rb, 0x5670a6, x, 0, z, 1.4, .02, .8, 2); K.s(rb * .3, 0xc4d4ff, x + rb * .3, .006, z - rb * .12, 1.6, .05, .6, 1); }
      K.j = .08; for(let q = 0; q < L * .6; q++){ const x = xa + R() * L, s = R() < .5 ? -1 : 1, z = R() < .25 ? (R() - .5) * 1.5 : s * (1 + R() * 1.7); K.s(.09 + R() * .08, [0xe6b43a, 0xdca02c, 0xc9742a, 0xb8642a][q % 4], x, .015, z, 1.5, .14, 1.1, 0); } K.j = j; }
    if(T.kamienas !== false){ const x = xa + L * (.3 + R() * .35); if(laisva(x)){ K.at(); K.c(.15, .11, 12, 0x7a4a30, x, hh(x, 4.9) - .3, 4.9, 7, 0, 0, (R() - .5) * .08); } }
    if(T.spec) T.spec(K, M, R, xa);
    g.add(sav(K.mesh(MED))); return K;
  }
  const pat = x0 => [x0 + LEN + .4, x0 + SEGW - .4];
  const TEMOS = [
    /* 0 siena: dryžuoti stulpai, stulpas su ereliu, griovys */
    { arti: .8, spec: (K, M, R, xa) => { for(let q = 0; q < 4; q++) M.stulpas(xa + 2 + q * 6.2, 0, -2.75, 1.56, q === 1); M.stulpas(xa + 1.2, 0, 1.75, 1.3); M.akmuo(xa + 9, 0, -2.6, .4); M.tvora(xa + 14, -3.1, xa + 19.5, -3.1, 0, 0x6a5440); } },
    /* 1 upelis su lieptu */
    { egl: .4, kamienas: false, spec: (K, M, R, xa) => { K.at(); K.b(3.3, .08, 1.9, 0xb9976a, UP, .0, 0); for(let q = 0; q < 8; q++) K.b(.05, .09, 1.9, 0x8a6a48, UP - 1.45 + q * .414, .005, 0); for(const z of [-.8, .8]) K.c(.09, .09, 3.3, 0x7a5a3a, UP - 1.65, -.02, z, 6, 0, 0, -PI / 2);
        for(const x of [-1.4, 0, 1.4]) K.b(.08, .7, .08, 0x7a5a3a, UP + x, .4, -.9); K.b(3.0, .07, .07, 0x7a5a3a, UP, .72, -.9); M.nendres(UP + .2, -.3, 2.6, 7); M.nendres(UP - .5, -.3, -3.2, 8); M.akmuo(UP + 1.3, -.2, 1.9, .3); M.akmuo(UP - 1.2, -.25, -2.2, .36); } },
    /* 2 tankus pušynas: musmirės, paparčiai */
    { tank: 1.25, arti: 1.5, egl: .15, spec: (K, M, R, xa) => { for(let q = 0; q < 9; q++){ const x = xa + 2 + R() * 18, z = R() < .5 ? -1.3 - R() * 1.6 : 1.2 + R() * 1.6; M.grybas(x, 0, z, 1.2 + R() * .9); } for(let q = 0; q < 8; q++) M.papartis(xa + R() * 22, 0, -2 - R() * 1.4, 1.1 + R() * .5); } },
    /* 3 kirtavietė: kelmai, malkų rietuvės */
    { arti: .25, tank: .8, kamienas: false, spec: (K, M, R, xa) => { for(let q = 0; q < 9; q++){ const x = xa + 1 + R() * 20, z = -2.9 - R() * 5; M.kelmas(x, H(x, z), z, .26 + R() * .16); } M.malkos(xa + 6, 0, -3.4, .25); M.malkos(xa + 15.5, 0, -4, -.3); M.rastas(xa + 11, 0, -2.9, 3.4, .2, .12); M.rastas(xa + 11.3, .3, -3.05, 3, .18, .2); M.rastas(xa + 18.4, 0, 2.3, 2.6, .17, -.3); } },
    /* 4 auksinis beržynas */
    { ber: .75, egl: .05, arti: 1.3, spec: (K, M, R, xa) => { for(let q = 0; q < 16; q++){ const x = xa + R() * 22, z = R() < .6 ? -1.3 - R() * 2 : 1.2 + R() * 2.5; K.at(); K.s(.09 + R() * .06, [0xe6b43a, 0xdca02c, 0xc9742a][q % 3], x, .02, z, 1.4, .15, 1.1, 0); } } },
    /* 5 akmenynas su kadagiais */
    { kad: .4, egl: .1, arti: .9, spec: (K, M, R, xa) => { for(let q = 0; q < 7; q++){ const x = xa + 1.5 + q * 3 + R(), z = -2.9 - R() * 3.5; M.akmuo(x, H(x, z), z, .5 + R() * .7); } M.akmuo(xa + 7, 0, 2.2, .55); M.akmuo(xa + 16, 0, 1.9, .42); for(let q = 0; q < 4; q++) M.kadagys(xa + 3 + q * 5.2 + R(), 0, -2.9 - R(), 2.2 + R()); } },
    /* 6 pelkėta pieva: kupetos, nendrės, žiogrių tvora */
    { arti: .15, tank: .7, kamienas: false, spec: (K, M, R, xa) => { M.kupeta(xa + 5, 0, -4.2, 1.15); M.kupeta(xa + 12.5, 0, -5.6, 1.3); M.kupeta(xa + 18.5, 0, -3.9, 1); M.tvora(xa + 1, -3, xa + 9.4, -3, 0); M.tvora(xa + 13.6, -3, xa + 21, -3, 0); for(let q = 0; q < 5; q++) M.nendres(xa + 2 + q * 4.4, 0, 2 + R() * 1.6, 6); } },
    /* 7 kaimo pakraštys: kluonas, tvoros, stogastulpis */
    { arti: .3, tank: .85, kamienas: false, spec: (K, M, R, xa) => { M.troba(M.T4(xa + 8, H(xa + 8, -8.5), -8.5, .12), { w: 6.2, d: 4, h: 2.5, sien: 0x7a5636, stog: 0xb39a5c, langai: [] }); M.tvora(xa + .5, -3, xa + 6, -3, 0); M.tvora(xa + 12, -3, xa + 20.5, -3, 0); M.kryzius(xa + 10, 0, -3, 2.3); M.kupeta(xa + 16.5, 0, -5.4, 1.1); M.berzas(xa + 3.2, 0, -5.2, 7.5); } }
  ];
  ruozas(-98, -66, { tank: 1.1 }, 201); ruozas(-66, -44, { arti: .5, kamienas: false }, 202, [[MX - 4.5, MX + 10.5]]); ruozas(-44, 0, { arti: 1 }, 203);
  for(let i = 0; i < 8; i++) ruozas(i * SEGW, (i + 1) * SEGW, TEMOS[i], 211 + i, [pat(i * SEGW)]);
  ruozas(8 * SEGW, 8 * SEGW + 14, {}, 229);
  /* upelio vanduo */
  const vand = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 66).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x2f4f86, emissive: 0x14244a })); vand.rotation.y = Math.atan(.12); vand.position.set(UP - 2.5, -.33, -21); vand.userData.savas = vand.userData.savMat = 1; g.add(vand);
  const blz = []; for(let q = 0; q < 5; q++){ const z = 5 - q * 3.1, b = dekalas(tekst().apsk, .9, .35, 0xcfe0ff, .5); b.position.set(UP + z * .12, -.3, z); g.add(b); blz.push(b); }
  /* gaudynių plytelė: miško kelias į kaimą; kliūtys – rąstai skersai tako, kelmai, akmenys */
  const KL = [6, 14, 22, 30, 37], gk = ruozas(0, GT, { arti: .9, egl: .3, prieki: .6, kamienas: false, spec: (K, M, R) => {
    KL.forEach((x, q) => { if(q % 2 === 0) M.rastas(x, 0, 0, 2.5, .17, PI / 2 + (q - 2) * .08); else { M.kelmas(x, 0, -.35, .22); M.akmuo(x + .1, 0, .45, .24); } });
    M.tvora(3, -3, 11, -3, 0); M.tvora(24, -3.1, 33, -3.1, 0); M.kupeta(17.5, 0, -5, 1.1); M.kryzius(35.5, 0, -3, 2.2); } }, 251, null, HG);
  const gm = g.children[g.children.length - 1]; gm.position.x = GX; for(let j = 1; j < 4; j++){ const m = new THREE.Mesh(gm.geometry, MED); m.castShadow = m.receiveShadow = true; m.position.x = GX + j * GT; g.add(m); }
  /* slapta mokykla */
  const mok = kurkMokykla({ akc: 0x3f7a8a }); mok.g.position.set(MX, 0, 0); g.add(mok.g); mok.x = MX;

  return { g, H, mok, gaud: { x0: GX, T: GT, kl: KL },
    dangus: { virs: 0x0b1432, vid: 0x1b2d5c, hor: 0x5a70a6, rukas: 0x3b4e7c, rN: 15, rF: 86, pusD: 0x9db4ff, pusZ: 0x2c3654, pusI: 1.3, svSp: 0xd6e2ff, svI: 1.55, menD: [-.45, .78, .5] },
    lapai: { sp: [0xe8b23a, 0xd98a2a, 0xc9a03a, 0xb8642a], daz: 3 }, rukai: 10, rukSp: 0x9db2e0, spind: 5,
    vieta: (tipas, i, n) => kurkVieta(tipas, i, { n }),
    kadras(dt, t){ blz.forEach((b, q) => { b.material.opacity = .25 + .3 * Math.abs(Math.sin(t * 1.3 + q * 1.7)); }); },
    dispose(){ ismesk(g); mok.valyk(); } };
}
