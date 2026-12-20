/* Knygnešio naktis – 5 naktis: geležinkelio stotis (lietinga naktis, blausus mėnulis už debesų, balos, signalų šviesos).
   Kelias palei bėgius: pervaža su sargo būdele → sandėliai → vagonų eilė → stoties pastatas su laikrodžiu → peronas su žibintais →
   vandens bokštas ir garvežys → anglių krūvos ir kranas → iešmininko būdelė su semaforais. Tolumoje – fabrikų kaminai. */
import { THREE, PI } from "./bendra.js";
import { statykNakti } from "./statyba.js";
const C1 = new THREE.Color(), sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const B1 = -7.3, B2 = -9.6, PLYT = { tinkas: 1, sien: 0xa8563c, kamp: 0x8a4630, stog: 0x4a4a52, akc: 0x3a4a52 };

export function kurk(){
  return statykNakti({ seed: 53, kalv: 0, prof: z => -(z > 4 ? (z - 4) * .04 : 0),
    dangus: { virs: 0x0d1424, vid: 0x1a2438, hor: 0x3a4a64, rukas: 0x2e3c56, rN: 13, rF: 72, pusD: 0x93a8dc, pusZ: 0x2c3242, pusI: 1.28, svSp: 0xc8d4f0, svI: 1.15, menD: [-.45, .78, .5], menSp: 0x9aa6c4, menSv: 0x39445e, zv: 0, deb: .75, debSp: 0x4c586f },
    lapai: { sp: [0xaec4ee, 0xc8d8f8], daz: 70, g: 12, dyd: .05, gyv: .8, v: .15, y: 6.5, yp: 3, auk: -7, alf: .65 }, rukai: 5, rukSp: 0x8a9ab8, spind: 0,
    sp(x, z, c, N){
      c.setHex(0x55575d).lerp(C1.setHex(0x64666c), N.n); if(N.n2 > .56) c.lerp(C1.setHex(0x3c4250), .75);
      if(z < -5.9 && z > -11) c.lerp(C1.setHex(0x5c5046), sm(-5.9, -6.5, z) * (1 - sm(-10.4, -11, z)) * .85);
      const tk = 1 - sm(.78, 1.04, N.a + (N.kel - .5) * .1); if(tk > 0) c.lerp(C1.setHex(0x8f897e), tk * .9); },
    ruozas({ K, E, M, M2, R, xa, xb, L, i, hh, laisva }){
      const bala = (x, z, r) => { const j = K.j; K.j = 0; K.at(); K.s(r, 0x4f6aa0, x, 0, z, 1.4, .02, .8, 2); K.s(r * .3, 0xb8caf4, x + r * .3, .006, z - r * .12, 1.6, .05, .6, 1); K.j = j; };
      const sandelis = (dx, dz, w) => M2.namas(M.T4(xa + dx, 0, dz, 0), { w, d: 5, au: 1, sth: 2, sp: 0x9a4a36, stog: 0x4a4a52, galas: true, svies: .3 });
      M2.begiai(xa, xb, B1); M2.begiai(xa, xb, B2);
      for(let x = xa + 3; x < xb; x += 6.2) M2.stulpasT(x, -11.8, 5.2);
      for(let q = 0; q < L * 1.2; q++){ const x = xa + R() * L, z = -26 - R() * 24, t = R(); if(t < .55) M2.liepa(x, 0, z, 8 + R() * 5); else if(t < .9) M2.namas(M.T4(x, 0, z, 0), { w: 6, d: 5, au: 2 + Math.floor(R() * 2), svies: .2, sp: 0x7a5a52 }); else { K.at(); K.c(.9, .55, 15 + R() * 6, 0x7a4a3c, x, 0, z, 8); E.b(.3, .3, .3, 0xff4a3a, x, 14, z + .8); } }
      if(i !== 3) for(let q = 0; q < L * .12; q++){ const x = xa + R() * L, z = -14.5 - R() * 5; if(R() < .5) sandelis(x - xa, z, 6 + R() * 3); else M2.anglys(x, z, 1.4 + R()); }
      if(i !== 5 && i !== 0){ for(let x = xa + 2.5 + R() * 3; x < xb - 3; x += 5.2 + R() * 4) if(R() < (i === 2 || i === 9 ? .95 : .5)) M2.vagonas(x, R() < .65 ? B1 : B2, Math.floor(R() * 3)); }
      for(let x = xa + 4.5; x < xb - 1; x += 9) if(laisva(x)) M2.zibintas(x, -3.1, 3.2, i === 4 || i === 3 || R() < .35);
      for(let q = 0; q < L * .3; q++){ const x = xa + R() * L, z = -2.7 - R() * 2.6, t = R(); if(!laisva(x)) continue; if(t < .35) M2.deze(x, 0, z, .5 + R() * .35, R()); else if(t < .55) M2.statine(x, 0, z, 1 + R() * .2); else if(t < .65) M.rastas(x, 0, z, 2.2, .13, R(), 0x4a3a2c); else bala(x, z, .4 + R() * .4); }
      for(let q = 0; q < L * .34; q++){ const x = xa + R() * L, z = 1.2 + R() * 1.7, t = R(), lz = laisva(x); if(t < .5) bala(x, z + .3, .3 + R() * .35); else if(t < .68 && lz) M2.deze(x, 0, z + .4, .45, R()); else if(t < .8 && lz) M2.statine(x, 0, z + .3, .9); else M.akmuo(x, 0, z, .12 + R() * .1, 0x7a7c84); }
      for(let q = 0; q < L * .6; q++){ const x = xa + R() * L, z = 3 + R() * 6, t = R(); if(t < .55) bala(x, z, .5 + R() * .7); else if(t < .7) M2.deze(x, 0, z, .6 + R() * .4, R()); else if(t < .8) M.rastas(x, 0, z, 2.4, .14, R() * 3, 0x4a3a2c); else M.akmuo(x, 0, z, .2 + R() * .2, 0x7a7c84); }
      if(i === 0){ M2.namas(M.T4(xa + 6, 0, -4.6, 0), { w: 2.4, d: 2.2, au: 1, sth: 1.1, sp: 0xd9c9a8, stog: 0x8a4a3a, svies: 1, durys: 0 }); M2.semaforas(xa + 10.5, -5.4, false); K.at(); for(const x of [13.5, 18]){ K.b(.2, 1.1, .2, 0xf3f0e8, xa + x, .55, -3.4); for(let q = 0; q < 7; q++) K.b(.5, .1, .1, q % 2 ? 0xf3f0e8 : 0xc23b34, xa + x + .25 + q * .5 - (x > 15 ? 3.7 : 0), 1.05, -3.4); } }
      else if(i === 1){ sandelis(5.5, -13.4, 8.5); sandelis(16, -13.8, 8); for(const [dx, dz, k] of [[3, -4.2, .8], [3.9, -4.4, .7], [3.4, -4.3, .6], [12, -4.4, .9], [12.9, -4.2, .7]]) M2.deze(xa + dx, k === .6 ? .64 : 0, dz, k, dx); }
      else if(i === 3){ M2.stotis(M.T4(xa + 11, 0, -14.6)); K.at(); K.b(20, .25, 2.2, 0x8f897e, xa + 11, .12, -11.4); }
      else if(i === 4){ K.at(); for(const x of [5, 12.5]){ K.b(1.6, .08, .4, 0x8a6a48, xa + x, .45, -3.3); K.b(1.6, .5, .06, 0x8a6a48, xa + x, .75, -3.5); for(const s of [-.7, .7]) K.b(.08, .45, .36, 0x2a2a30, xa + x + s, .22, -3.3); }
        K.c(.07, .06, 2.8, 0x2a2a30, xa + 9, 0, -3.3, 6); K.c(.4, .4, .2, 0x2a2a30, xa + 9, 3.1, -3.4, 12, PI / 2); E.c(.33, .33, .22, 0xfff3c8, xa + 9, 3.1, -3.4, 12, PI / 2); K.b(.6, .4, .3, 0x6a3a2a, xa + 15.5, .2, -3.2); K.b(.5, .34, .28, 0x8a5a32, xa + 15.6, .57, -3.2, .3); }
      else if(i === 5){ M2.vBokstas(xa + 5, -12.6); M2.garvezys(xa + 12, B1); for(let q = 0; q < 4; q++) K.s(.5 + q * .14, 0xd6dde8, xa + 13.5 - q * .7, 3.6 + q * .7, B1, 1, .8, 1, 1); M2.vagonas(xa + 2.8, B1, 1); }
      else if(i === 6){ M2.anglys(xa + 5, -4.6, 1.3); M2.anglys(xa + 9.5, -5, 1.6); M2.anglys(xa + 15, -12.8, 2.4); K.at(M.T4(xa + 13, 0, -4.8, .3)); K.b(.5, 3.6, .5, 0x4a4a52, 0, 1.8, 0); K.b(3.4, .22, .22, 0x4a4a52, 1.2, 3.5, 0, 0, .18); K.b(.03, 1.6, .03, 0x1c1a1a, 2.7, 2.95, 0); K.b(.5, .4, .5, 0x9a7444, 2.7, 2, 0); K.b(1.2, 1, 1.2, 0x3a3a40, -.2, .5, 0); K.at(); M2.vagonas(xa + 18.5, B1, 1); }
      else if(i === 7){ M2.namas(M.T4(xa + 5.5, 0, -4.5, 0), { w: 2.6, d: 2.2, au: 2, sth: 1, sp: 0xa8563c, stog: 0x4a4a52, svies: 1, durys: 0 }); M2.semaforas(xa + 9.5, -5.6, true); M2.semaforas(xa + 17, -5.6, false); K.at(); for(let q = 0; q < 3; q++){ K.b(.08, 1, .08, 0x2a2a30, xa + 12 + q * .5, .5, -3.4, 0, .3); K.s(.08, 0xc23b34, xa + 11.85 + q * .5, 1.02, -3.4, 1, 1, 1, 0); } }
      else if(i === 9){ M2.semaforas(18, -5.4, true); M2.anglys(30, -4.8, 1.2); }
    },
    kliutis({ K, M, M2 }, x, q){ if(q % 2 === 0){ M2.deze(x, 0, -.35, .45, .2); M2.deze(x + .05, 0, .3, .4, -.3); } else { M.rastas(x, 0, 0, 2.3, .15, PI / 2, 0x4a3a2c); M.rastas(x + .3, 0, 0, 2.3, .15, PI / 2, 0x55433a); } },
    vieta: { troba: PLYT }, mok: { troba: PLYT }
  });
}
