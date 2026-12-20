/* Knygnešio naktis – 2 naktis: užšalusios pelkės ir upė (žiema, sninga, šalta mėlyna šviesa).
   Kelias palei užšalusią upę: lieptas per pelkę → šieno kupetos po sniegu → žvejų būda ir eketės → nendrynas → įšalusi valtis ir tinklai →
   pliki gluosniai → vaikų sniego senis → snieguotas kaimo pakraštys. Gaudynės – pusnynų keliu, gale – apsnigta slapta mokykla. */
import { THREE, PI, smooth, dekalas, tekst } from "./bendra.js";
import { statykNakti } from "./statyba.js";
import { SN } from "./modeliai2.js";
const C1 = new THREE.Color(), UPE = [-13.6, -7.4];                 /* užšalusios upės juosta (z) */

export function kurk(){
  return statykNakti({ seed: 23, kalv: .4,
    dangus: { virs: 0x081230, vid: 0x17316c, hor: 0x7f9fd6, rukas: 0x6283bd, rN: 17, rF: 95, pusD: 0xb4c8ff, pusZ: 0x5a6a94, pusI: 1.18, svSp: 0xdfe8ff, svI: 1.3, menD: [-.45, .78, .5] },
    lapai: { sp: [0xffffff, 0xe6eefc, 0xf6f9ff], daz: 16, g: .09, dyd: .085, gyv: 9, v: .3, y: 5, yp: 4 }, rukai: 5, rukSp: 0xd6e2f8, spind: 3,
    Hx: (x, z) => -smooth(UPE[0] - 1, UPE[0] + .6, z) * (1 - smooth(UPE[1] - .6, UPE[1] + .9, z)) * .5,
    sp(x, z, c, N){
      c.setHex(0xd6e1f1).lerp(C1.setHex(0xbfd0ea), N.n); if(N.n2 > .58) c.lerp(C1.setHex(0xf6f9fe), .7);
      const u = smooth(UPE[0] - .4, UPE[0] + .8, z) * (1 - smooth(UPE[1] - .8, UPE[1] + .4, z)); if(u > 0) c.lerp(C1.setHex(N.n2 > .5 ? 0xa9cdea : 0x8fbde2), u * .92);
      const tk = 1 - smooth(.6, 1, N.a + (N.kel - .5) * .3); if(tk > 0) c.lerp(C1.setHex(0x9db1d2), tk * .92); },
    ruozas({ K, E, M, M2, R, xa, xb, L, i, hh, laisva }){
      const Y = (x, z) => hh(x, z), kaimas = i === 7 || i === -2;
      for(let q = 0; q < L * 2; q++){ const x = xa + R() * L, z = -20 - R() * 30; (R() < .72 ? M2.egleS : M2.plikas)(x, Y(x, z), z, 7 + R() * 5, 0); }
      for(let q = 0; q < L * .34; q++){ const x = xa + R() * L, z = UPE[0] - 1.6 - R() * 4.5, t = R(); (t < .5 ? M2.egleS : t < .8 ? M2.berzasZ : M2.plikas)(x, Y(x, z), z, 6 + R() * 3.5, 1); }
      for(let q = 0; q < L * .5; q++){ const x = xa + R() * L, s = R() < .5 ? UPE[0] - .3 : UPE[1] + .5; M.nendres(x, Y(x, s) - .1, s, 5); M2.snieg(x + R(), Y(x, s), s + (R() - .5), .5 + R() * .4); }
      const na = Math.round(L * .13); for(let q = 0; q < na; q++){ const x = xa + (q + .2 + R() * .6) * L / Math.max(1, na), z = -3.7 - R() * 2.6, t = R(); if(laisva(x)) (t < .4 ? M2.egleS : t < .75 ? M2.berzasZ : M2.plikas)(x, Y(x, z), z, 6 + R() * 3, 1); }
      for(let q = 0; q < L * .8; q++){ const x = xa + R() * L, z = -3 - R() * 3.6, t = R(); if(!laisva(x)) continue; if(t < .5) M2.snieg(x, Y(x, z), z, .5 + R() * .7); else if(t < .7){ M.akmuo(x, Y(x, z), z, .25 + R() * .3); M2.snieg(x, Y(x, z) + .18, z, .3, .5); } else M.kuokstas(x, Y(x, z), z, [0xb9a85a, 0xa7985a, 0xc9b86a]); }
      for(let q = 0; q < L * .55; q++){ const x = xa + R() * L, z = -1.25 - R() * 1.7; if(R() < .6) M2.snieg(x, 0, z, .22 + R() * .2, .5); else M.kuokstas(x, 0, z, [0xb9a85a, 0xa7985a]); }
      for(let q = 0; q < L * .5; q++){ const x = xa + R() * L, z = 1.15 + R() * 1.6, t = R(), lz = laisva(x); if(t < .45) M2.snieg(x, 0, z + .1, .32 + R() * .3, .55); else if(t < .6 && lz){ M.kelmas(x, 0, z + .3, .2 + R() * .08); M2.snieg(x, .25, z + .3, .22, .5); } else if(t < .75) M.kuokstas(x, 0, z, [0xb9a85a, 0xa7985a]); else M.akmuo(x, 0, z, .14 + R() * .14, 0xc4cfe0); }
      for(let q = 0; q < L * .9; q++){ const x = xa + R() * L, z = 2.8 + R() * 6, t = R(), y = Y(x, z); if(t < .5) M2.snieg(x, y, z, .6 + R() * .9, .4); else if(t < .65) M.kuokstas(x, y, z, [0xb9a85a, 0xa7985a]); else if(t < .72) M2.plikas(x, y, z, 1.2 + R(), 0x55433a); else M.akmuo(x, y, z, .2 + R() * .3, 0xc4cfe0); }
      if(kaimas){ const x0 = i === 7 ? xa : xa + 26; for(const [dx, dz, ry] of [[4, -5.6, .1], [12.5, -5.2, -.12]]) if(laisva(x0 + dx)) M.troba(M.T4(x0 + dx, Y(x0 + dx, dz), dz, ry), { stog: SN, sien: 0x7a5636, svies: true, akc: 0x3f6e9e }); M.tvora(xa + 1, -3, xa + 9, -3, 0, 0x6a5440); M2.plikas(xa + 9.5, 0, -4.4, 5.5); }
      else if(i === 0){ K.at(); for(let q = 0; q < 14; q++) K.b(.5, .06, 1.5, q % 3 ? 0x8a6a48 : 0x7a5a3a, xa + 1 + q * .62, .03, 1.75, (R() - .5) * .08); for(let q = 0; q < 6; q++){ K.c(.04, .03, 1.5, 0x6f4a2e, xa + 3 + q * 3.4, 0, -1.5, 4); K.k(.12, .35, 0xd6b85c, xa + 3 + q * 3.4, 1.4, -1.5, 5); } }
      else if(i === 1){ for(const [dx, dz, k] of [[4, -4.4, 1.1], [10.5, -5.2, 1.3], [17, -4.2, 1]]){ M.kupeta(xa + dx, 0, dz, k); K.at(); K.k(.86 * k, .62 * k, SN, xa + dx, 1.02 * k, dz, 9); } }
      else if(i === 2){ K.at(M.T4(xa + 9, -.35, -10.2, .2)); K.b(2, 1.7, 1.7, 0x6a4a34, 0, .85, 0); K.prism(2.3, .8, 2, SN, 0, 1.7, 0); K.b(.6, 1.2, .06, 0x3a2a1a, -.4, .6, .86); E.at(M.T4(xa + 9, -.35, -10.2, .2)); E.b(.42, .42, .08, 0xffc65a, .5, 1, .86); E.at(); K.at();
        for(const [dx, dz] of [[5, -9.6], [13, -11.2], [16.5, -9.2]]){ K.at(); K.c(.42, .42, .04, 0x1c2f52, xa + dx, -.47, dz, 10); K.c(.5, .46, .06, SN, xa + dx, -.5, dz, 10); } }
      else if(i === 3){ for(let q = 0; q < 16; q++){ const x = xa + R() * 21, z = R() < .5 ? -1.6 - R() * 1.8 : 1.3 + R() * 2; M.nendres(x, 0, z, 6); } }
      else if(i === 4){ M.valtis(M.T4(xa + 8, -.38, UPE[1] - .9, .3), 0x6a4a34); M2.snieg(xa + 8, -.1, UPE[1] - .9, .7, .3); K.at(); for(let q = 0; q < 4; q++){ K.c(.05, .04, 2, 0x6f4a2e, xa + 12 + q * 1.5, 0, -4.2, 4); } for(let q = 0; q < 3; q++) K.b(1.5, .9, .02, 0x8a8a7a, xa + 12.75 + q * 1.5, 1.4, -4.2); }
      else if(i === 5){ for(let q = 0; q < 5; q++) M2.gluosnis(xa + 2.5 + q * 4.3 + R(), 0, -3.4 - R() * 1.6, 3.4 + R()); }
      else if(i === 6){ M2.sniegoSenis(xa + 9, 0, -2.9); K.at(); K.b(1.2, .08, .5, 0x8a5a32, xa + 11.2, .22, -2.6, .4); for(const s of [-1, 1]) K.b(1.4, .06, .06, 0x6f4a2e, xa + 11.2, .08, -2.6 + s * .2, .4); M2.snieg(xa + 14.5, 0, -3.6, 1.1, .5); M2.snieg(xa + 4.5, 0, -3.5, .9, .55); }
    },
    kliutis({ K, M, M2 }, x, q){ if(q % 2 === 0){ M.rastas(x, 0, 0, 2.5, .17, PI / 2 + (q - 2) * .08); M2.snieg(x, .2, 0, .5, .3); } else { M2.snieg(x, 0, -.3, .5, .6); M2.snieg(x + .15, 0, .45, .38, .6); } },
    vieta: { troba: { stog: SN, sien: 0x7a5636 }, vand: [0x9fc4e6, 0x2f4a6a] }, mok: { troba: { stog: SN, sien: 0x7a5636 } },
    extra({ g }){ const bl = []; for(let q = 0; q < 10; q++){ const b = dekalas(tekst().apsk, 2.4, .5, 0xdfeaff, .3); b.position.set(q * 27 - 20, -.42, -10.5 + (q % 3) * 1.2); g.add(b); bl.push(b); }
      return { kadras(dt, t){ bl.forEach((b, q) => { b.material.opacity = .14 + .2 * Math.abs(Math.sin(t * .5 + q * 1.3)); }); } }; }
  });
}
