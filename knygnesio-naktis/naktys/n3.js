/* Knygnešio naktis – 3 naktis: kaimas ir dvaras (šilta vasaros naktis, jonvabaliai, šviečiantys trobų langai).
   Kelias: ganykla su arkliu → sodyba su šuliniu → rugių laukas ir vėjo malūnas → dvaro liepų alėja → dvaro rūmai → dvaro ūkis (svirnas, klojimas) →
   sodas su aviliais ir kaliause → kaimo galas su gandralizdžiu. Gaudynės – kaimo keliu tarp tvorų, gale – slapta mokykla troboje. */
import { THREE, PI } from "./bendra.js";
import { statykNakti } from "./statyba.js";
const C1 = new THREE.Color(), ZOL = [0x5f9a52, 0x6fa85a, 0x4f8a4a], GEL = [0xf6f0d8, 0xffd84a, 0xe88ab0, 0xb48ad8];

export function kurk(){
  return statykNakti({ seed: 37, kalv: .7,
    dangus: { virs: 0x0b1634, vid: 0x1e2f5e, hor: 0x66709f, rukas: 0x3c4c76, rN: 20, rF: 105, pusD: 0xa4b8ff, pusZ: 0x2c3a54, pusI: 1.3, svSp: 0xd9e4ff, svI: 1.55, menD: [-.45, .78, .5] },
    lapai: { sp: [0xd8ff6a, 0xfff08a, 0xc8f05a], daz: 3, g: -.03, dyd: .075, gyv: 4.5, v: .35, y: .35, yp: 1.8, alf: 1 }, rukai: 4, rukSp: 0x9db2e0, spind: 4,
    sp(x, z, c, N){
      c.setHex(0x416e3c).lerp(C1.setHex(0x55823f), N.n); if(N.n2 > .6) c.lerp(C1.setHex(0x6c9448), .55);
      if(!N.gaud && x > 2 * 30 - 1 && x < 3 * 30 - 7 && z < -4.6 && z > -24) c.lerp(C1.setHex(N.n2 > .5 ? 0xbfa650 : 0xa8924a), .85);      /* rugių laukas */
      const tk = 1 - smooth01(.68, 1.03, N.a + (N.kel - .5) * .34); if(tk > 0) c.lerp(C1.setHex(0xcdb88e), tk * .94); },
    ruozas({ K, E, M, M2, R, xa, xb, L, i, hh, laisva }){
      const Y = (x, z) => hh(x, z), geles = (x, z) => { K.at(); for(let q = 0; q < 4; q++) K.s(.05 + R() * .03, GEL[Math.floor(R() * 4)], x + (R() - .5) * .5, .16 + R() * .12, z + (R() - .5) * .5, 1, 1, 1, 0); M.kuokstas(x, 0, z, ZOL); };
      const troba = (dx, dz, ry, o) => M.troba(M.T4(xa + dx, Y(xa + dx, dz), dz, ry || 0), Object.assign({ svies: R() < .6, akc: M.rs([0x3f7a8a, 0x9a4a3a, 0x4f7a4a]) }, o));
      const laukas = i === 2, dvaras = i === 4;
      for(let q = 0; q < L * 1.7; q++){ const x = xa + R() * L, z = -27 - R() * 24; (R() < .7 ? M2.liepa : M.egle)(x, Y(x, z), z, 7 + R() * 5, 0); }
      if(!laukas && !dvaras) for(let q = 0; q < L * .3; q++){ const x = xa + R() * L, z = -12 - R() * 13, t = R(); if(t < .5) M2.obelis(x, Y(x, z), z, 3.6 + R() * 1.6); else if(t < .8) M2.liepa(x, Y(x, z), z, 6 + R() * 3); else M.kupeta(x, Y(x, z), z, .9 + R() * .4); }
      for(let q = 0; q < L * .7; q++){ const x = xa + R() * L, z = -3.3 - R() * 4.5, t = R(); if(!laisva(x)) continue; if(t < .25) M.krumas(x, Y(x, z), z, .4 + R() * .4, ZOL[q % 3]); else if(t < .6) geles(x, z); else M.kuokstas(x, Y(x, z), z, ZOL); }
      for(let q = 0; q < L * .6; q++){ const x = xa + R() * L, z = -1.25 - R() * 1.8; if(R() < .45) geles(x, z); else M.kuokstas(x, 0, z, ZOL); }
      for(let q = 0; q < L * .55; q++){ const x = xa + R() * L, z = 1.15 + R() * 1.6, t = R(), lz = laisva(x); if(t < .28 && lz) M.krumas(x, 0, z + .1, .34 + R() * .2, ZOL[q % 3]); else if(t < .6) geles(x, z); else if(t < .68 && lz) M.akmuo(x, 0, z, .16 + R() * .14); else M.kuokstas(x, 0, z, ZOL); }
      for(let q = 0; q < L * 1; q++){ const x = xa + R() * L, z = 2.8 + R() * 6, t = R(), y = Y(x, z); if(t < .18) M.krumas(x, y, z, .5 + R() * .5, 0x3f6a45); else if(t < .5) geles(x, z); else if(t < .56){ K.at(); K.c(.025, .02, 1.5, 0x4f8a4a, x, y, z, 4); K.s(.17, 0xffc83a, x, y + 1.5, z + .04, 1, 1, .3, 1); K.s(.08, 0x5a3a22, x, y + 1.5, z + .09, 1, 1, .3, 0); } else M.kuokstas(x, y, z, ZOL); }
      if(i === 0 || i === -1 || i === -3){ M.tvora(xa + .5, -3.2, xa + L * .45, -3.2, 0); M.tvora(xa + L * .55, -3.2, xa + L - 2, -3.2, 0); M.kupeta(xa + L * .7, 0, -6, 1.1); K.at(M.T4(xa + L * .32, Y(xa + L * .32, -6.4), -6.4, .5)); M2.arklys(K, 0x6a4a34, 1.25); K.at(); M2.obelis(xa + L * .5, 0, -5, 4.4); }
      else if(i === 1){ troba(5, -7.6, .08); troba(14.5, -8.4, -.1, { sien: 0x7d5636 }); M2.sulinys(xa + 10, 0, -4.6, .3); M2.obelis(xa + 2, 0, -4.4, 4.2, 0xd23a2a); M2.obelis(xa + 19, 0, -5, 4.6, 0xd23a2a); M.tvora(xa + .5, -3.1, xa + 8, -3.1, 0); M.tvora(xa + 12, -3.1, xa + 20.5, -3.1, 0); K.at(); K.b(1.3, .08, .36, 0x8a6a48, xa + 6.2, .42, -5.5); for(const x of [5.7, 6.7]) K.b(.08, .4, .3, 0x6f4a2e, xa + x, .2, -5.5); }
      else if(laukas){ M2.malunas(xa + 13, Y(xa + 13, -19), -19, 1.5); for(let q = 0; q < 18; q++){ const x = xa + 1 + (q % 6) * 3.6 + R(), z = -6 - Math.floor(q / 6) * 3.4 - R(); K.at(); K.k(.34, .9, 0xd6b85c, x, Y(x, z), z, 6); K.k(.2, .3, 0xc9a84a, x, Y(x, z) + .8, z, 6, PI); } M.tvora(xa + 1, -3.4, xa + 21, -3.4, 0); }
      else if(i === 3){ for(let q = 0; q < 6; q++) for(const z of [-3.8, -7.6]) M2.liepa(xa + 1.5 + q * 4, 0, z, 7.5 + R()); for(const x of [20.5, 23]){ K.at(); K.b(.6, 2.2, .6, 0xd9d2c4, xa + x, 1.1, -3.6); K.s(.3, 0xd9d2c4, xa + x, 2.4, -3.6, 1, 1, 1, 1); } }
      else if(dvaras){ M2.dvaras(M.T4(xa + 11, Y(xa + 11, -13.5), -13.5)); K.at(); for(let q = 0; q < 12; q++){ const x = xa + .5 + q * 1.9; K.b(.3, 1.3, .3, 0xd9d2c4, x, .65, -3.6); if(q < 11) for(let j = 1; j < 5; j++) K.b(.04, 1, .04, 0x2a2a30, x + j * .38, .55, -3.6); if(q < 11){ K.b(1.9, .05, .05, 0x2a2a30, x + .95, 1, -3.6); K.b(1.9, .05, .05, 0x2a2a30, x + .95, .25, -3.6); } }
        K.c(2.2, 2.2, .12, 0x8a6a48, xa + 11, .02, -7.6, 14); for(let q = 0; q < 14; q++){ const a = q / 14 * PI * 2; K.s(.2, GEL[q % 4], xa + 11 + Math.cos(a) * 1.5, .25, -7.6 + Math.sin(a) * 1.5, 1, 1, 1, 0); } M2.liepa(xa + 2, 0, -9, 8); M2.liepa(xa + 20.5, 0, -9.5, 8.5); }
      else if(i === 5){ troba(6, -8.2, .06, { w: 6.4, d: 4.2, h: 2.6, langai: [], svies: false, sien: 0x7a5636, stog: 0xb39a5c }); troba(15.5, -7.4, -.1, { w: 3.6, d: 3, h: 2, sien: 0x8f6540, langai: [.6] }); K.at(); for(let q = 0; q < 4; q++) K.b(.1, 1.1, .1, 0x6f4a2e, xa + 14 + q * 1, .55, -5.6); K.b(3.3, .08, .08, 0x6f4a2e, xa + 15.5, 1.1, -5.6);
        M2.statine(xa + 10.5, 0, -4.4, 1.2); M2.statine(xa + 11.3, 0, -4.7, 1.1); M.malkos(xa + 2.2, 0, -4, .2); M.tvora(xa + 17.5, -3.2, xa + 21, -3.2, 0); }
      else if(i === 6){ for(let q = 0; q < 8; q++) M2.obelis(xa + 1.5 + (q % 4) * 5.4 + R(), 0, -4.2 - Math.floor(q / 4) * 3.6, 4 + R(), q % 2 ? 0xd23a2a : 0xe8c24a); for(let q = 0; q < 5; q++) M2.avilys(xa + 4 + q * 1.5, 0, -2.9);
        K.at(M.T4(xa + 16.5, 0, -3)); K.c(.05, .04, 1.9, 0x6f4a2e, 0, 0, 0, 4); K.b(1.5, .07, .07, 0x6f4a2e, 0, 1.35, 0); K.k(.34, .9, 0x8a5a3c, 0, .75, 0, 6); K.s(.2, 0xe9dcc0, 0, 1.75, 0, 1, 1, 1, 1); K.c(.3, .3, .03, 0xd6b85c, 0, 1.92, 0, 9); K.k(.18, .22, 0xd6b85c, 0, 1.94, 0, 9); K.at(); }
      else if(i === 7 || i === 8 || i === -2){ if(i !== -2){ troba(4.5, -7.4, .1); troba(13.5, -8, -.08, { sien: 0x7d5636 }); } M.kryzius(xa + 9.5, 0, -3.2, 2.4); M.tvora(xa + .5, -3.1, xa + 7.5, -3.1, 0); M.tvora(xa + 11.5, -3.1, xa + Math.min(L, 20) - .5, -3.1, 0);
        if(i === 7){ K.at(M.T4(xa + 18.5, 0, -5.2)); K.c(.09, .07, 5.2, 0x6f4a2e, 0, 0, 0, 5); K.c(.7, .5, .25, 0x5a4634, 0, 5.2, 0, 8); K.s(.26, 0xfdfdfb, .05, 5.75, 0, 1.3, .8, .8, 1); K.c(.035, .03, .4, 0xfdfdfb, .3, 5.8, 0, 4, 0, 0, -.4); K.s(.09, 0xfdfdfb, .45, 6.22, 0, 1, 1, 1, 0); K.k(.03, .26, 0xe5532d, .52, 6.22, 0, 4, 0, 0, -PI / 2); for(const z of [-.06, .06]) K.c(.012, .012, .32, 0xe5532d, .02, 5.4, z, 4); K.at(); } }
      else if(i === 9){ M.tvora(2, -3, 12, -3, 0); M.tvora(22, -3.1, 34, -3.1, 0); M.kupeta(17.5, 0, -5, 1.1); M2.obelis(6, 0, -5.4, 4.4, 0xd23a2a); M2.obelis(28, 0, -5.8, 4.6); troba(36, -8.4, .05); M.tvora(8, 2.4, 16, 2.4, 0); }
    },
    kliutis({ K, M }, x, q){ if(q % 2 === 0) M.rastas(x, 0, 0, 2.5, .17, PI / 2 + (q - 2) * .08); else { K.at(); K.b(.75, .42, .5, 0xd6b85c, x, .21, -.3, .2); K.b(.6, .36, .45, 0xdcc068, x + .1, .18, .42, -.3); } },
    vieta: {}, mok: {}
  });
}
function smooth01(a, b, x){ const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
