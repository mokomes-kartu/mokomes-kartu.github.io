/* Knygnešio naktis – 6 naktis: Vilniaus stogai (1918 m. žiema, sninga, violetinė naktis, šviečia miesto langai).
   Kelias – stogų kraigu: Aušros vartai → Šv. Kazimiero kupolas → Rotušė → Šv. Jonų varpinė → dviejų bokštų bažnyčia → Katedra su varpine →
   Gedimino kalnas su bokštu → Pilies gatvės namai. Kitoje gatvės pusėje – namų fasadai su šviečiančiais langais. */
import { THREE, PI } from "./bendra.js";
import { statykNakti } from "./statyba.js";
import { SN } from "./modeliai2.js";
const C1 = new THREE.Color(), sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const GAT = -7.2, MANS = { tinkas: 1, sien: 0xd9cdb8, kamp: 0xf3efe2, stog: SN, w: 3.9, d: 2.6, h: 1.7, sth: 1.4, akc: 0x5a4a6a };
const mat = (x, y, z, k, ry) => new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z).multiply(new THREE.Matrix4().makeScale(k, k, k));

export function kurk(){
  return statykNakti({ seed: 67, kalv: 0, profPlok: true,
    /* stogo profilis: plokščias kraigas, šlaitai į abi puses, už galinio šlaito – gatvės tarpeklis */
    prof: z => z > 2.4 ? -(z - 2.4) * .55 : z > -2.4 ? 0 : z > -7 ? (z + 2.4) * .5 : -2.3 + (GAT + 2.3) * sm(-7, -8.4, z),
    dangus: { virs: 0x0e0f2e, vid: 0x272b5e, hor: 0x8076b4, rukas: 0x4c4c86, rN: 20, rF: 112, pusD: 0xb4b8ff, pusZ: 0x3c3860, pusI: 1.25, svSp: 0xe2e4ff, svI: 1.4, menD: [-.45, .78, .5] },
    lapai: { sp: [0xffffff, 0xe8ecff, 0xf6f9ff], daz: 18, g: .09, dyd: .085, gyv: 9, v: .3, y: 5, yp: 4 }, rukai: 3, rukSp: 0xb8b8e8, spind: 2,
    sp(x, z, c, N){
      c.setHex(0x96483a).lerp(C1.setHex(0xa85a46), N.n); if(N.n2 > .4) c.lerp(C1.setHex(0xeaf0fa), sm(.4, .52, N.n2) * .95);
      const tk = 1 - sm(.7, 1, N.a + (N.kel - .5) * .2); if(tk > 0) c.lerp(C1.setHex(0xc3cbdc), tk * .9);
      if(z < -6.9) c.lerp(C1.setHex(z < -9 ? 0x2c2e40 : 0x5a5060), sm(-6.9, -7.6, z)); if(z > 7.5) c.lerp(C1.setHex(0x3a3448), sm(7.5, 9.5, z)); },
    ruozas({ K, E, M, M2, R, xa, xb, L, i, hh, laisva }){
      const Y = (x, z) => hh(x, z);
      /* kitoje gatvės pusėje – fasadų eilė; toliau – miesto stogai */
      for(let x = xa + R() * .5; x < xb - 1.5;){ const w = 4 + R() * 2.4; M2.namas(M.T4(x + w / 2, GAT, -12.4, 0), { w: w - .1, d: 5, au: 4 + Math.floor(R() * 2), svies: .34, sniegas: 1, galas: R() < .3 }); x += w; }
      for(let q = 0; q < L * .34; q++){ const x = xa + R() * L, z = -19 - R() * 22; M2.namas(M.T4(x, GAT, z, 0), { w: 5 + R() * 3, d: 6, au: 4 + Math.floor(R() * 4), svies: .2, sniegas: 1, galas: R() < .5 }); }
      /* galinis šlaitas: kaminai, pusnys; priekinis šlaitas: stoglangiai su šviesa, kaminėliai */
      for(let q = 0; q < L * .3; q++){ const x = xa + R() * L, z = -2.9 - R() * 3; if(!laisva(x)) continue; if(R() < .6) M2.kaminas(x, Y(x, z), z, 1 + R() * 1.1, .5 + R() * .25); else M2.snieg(x, Y(x, z), z, .5 + R() * .4, .4); }
      for(let q = 0; q < L * .22; q++){ const x = xa + R() * L, z = 3.4 + R() * 3.4, t = R(); if(t < .5) M2.stoglangis(x, Y(x, z) - .25, z, R() < .65); else if(t < .8) M2.kaminas(x, Y(x, z) - .1, z, .7 + R() * .4, .45); else M2.snieg(x, Y(x, z), z, .6 + R() * .5, .35); }
      for(let q = 0; q < L * .3; q++){ const x = xa + R() * L, s = R() < .5 ? -1 : 1, z = s * (1.3 + R() * .9); M2.snieg(x, 0, z, .2 + R() * .2, .5); }
      for(let x = xa + 1.5; x < xb; x += 5.4){ K.at(); K.b(.07, .5, .07, 0x2a2a30, x, .25, -2.35); K.b(.07, .5, .07, 0x2a2a30, x + 2.7, .25, -2.35); } K.at(); K.b(L, .05, .05, 0x2a2a30, xa + L / 2, .5, -2.35);
      /* tolimi orientyrai */
      if(i === 0){ at(K, E, mat(xa + 11, GAT, -17, 1)); K.b(8, 11, 5, 0xf1ece0, 0, 5.5, 0); K.b(3, 4.6, .3, 0x241c2a, 0, 2.3, 2.5); K.prism(5.2, 2, 8.4, SN, 0, 11, 0, PI / 2); K.b(2.4, 3.4, 2.4, 0xf1ece0, 0, 13.8, 0); K.k(1.8, 2.4, 0x5a7a6a, 0, 15.5, 0, 4, 0, PI / 4); K.b(.1, 1, .1, 0xe8c24a, 0, 18.3, 0); K.b(.5, .1, .1, 0xe8c24a, 0, 18.5, 0); E.b(2.2, 2.6, .1, 0xffc65a, 0, 7.6, 2.52); K.b(.1, 2.6, .14, 0xf1ece0, 0, 7.6, 2.54); for(const s of [-1, 1]) K.c(.3, .26, 4, 0xf1ece0, s * 1.7, 5.6, 2.7, 7); at(K, E); }
      else if(i === 1) M2.kupolas(mat(xa + 11, GAT, -19, 1.25));
      else if(i === 2) M2.katedra(mat(xa + 11, GAT, -19, 1));
      else if(i === 3) M2.varpine(mat(xa + 11, GAT, -18, 1.55));
      else if(i === 4) M2.baznycia(mat(xa + 11, GAT, -15, 1.25), { dvi: 1, bh: 10, sp: 0xe8c8c0, stog: 0x5a7a6a });
      else if(i === 5){ M2.katedra(mat(xa + 13, GAT, -21, 1.3)); M2.varpine(mat(xa + 3, GAT, -17, 1.15)); }
      else if(i === 6 || i === -1) M2.pilis(xa + (i === 6 ? 11 : 30), -34, 1.7);
      else if(i === 7 || i === 9 || i === -2){ M2.varpine(mat(xa + 17, GAT, -22, 1.1)); }
    },
    kliutis({ K, M, M2 }, x, q){ if(q % 2 === 0){ M2.snieg(x, 0, -.3, .5, .55); M2.snieg(x + .1, 0, .4, .4, .55); } else { K.at(); K.b(.5, .42, 2.2, 0x8a4630, x, .21, 0); K.b(.56, .08, 2.26, SN, x, .46, 0); } },
    vieta: { troba: MANS, kelt: "tiltelis" }, mok: { troba: Object.assign({}, MANS, { h: 2.1, sth: 1.9 }) }
  });
}
function at(K, E, m){ K.at(m); E.at(m); }
