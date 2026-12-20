/* Knygnešio naktis – 4 naktis: miestelis (pavasaris, ką tik nulijo – grindinys blizga, žydi alyvos ir vyšnios).
   Gatvė: turgaus aikštė su prekystaliais → bažnyčia su šventoriumi → krautuvės su stogeliais ir iškabomis → žandarų būstinė →
   karčema su vežimu → nameliai su sodeliais → varpinė ir dviejų bokštų bažnyčia → tiltas per upelį. Gaudynės – gatve tarp namų. */
import { THREE, PI } from "./bendra.js";
import { statykNakti } from "./statyba.js";
const C1 = new THREE.Color(), sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const ZIED = [0xf6e6ee, 0xf0d0e0, 0xffffff], TINK = { tinkas: 1, kamp: 0xf3efe2, sien: 0xd9c9a8, stog: 0xa5543f };

export function kurk(){
  return statykNakti({ seed: 41, kalv: 0, prof: z => -(z > 4 ? (z - 4) * .04 : 0),
    dangus: { virs: 0x0a1734, vid: 0x1b3560, hor: 0x6088aa, rukas: 0x3d5878, rN: 18, rF: 92, pusD: 0xa8c0ff, pusZ: 0x34405a, pusI: 1.25, svSp: 0xd9e6ff, svI: 1.5, menD: [-.45, .78, .5], deb: .42 },
    lapai: { sp: [0xfff0f4, 0xffd8e6, 0xffffff], daz: 2.6, g: .22, dyd: .09, gyv: 7, v: .4 }, rukai: 4, rukSp: 0xa8c0e0, spind: 2,
    sp(x, z, c, N){
      c.setHex(0x7c776f).lerp(C1.setHex(0x8e887c), N.n); if(N.n2 > .6) c.lerp(C1.setHex(0x565c6a), .7); else if(N.n2 < .25) c.lerp(C1.setHex(0x9a9486), .5);
      const tk = 1 - sm(.74, 1.02, N.a + (N.kel - .5) * .14); if(tk > 0) c.lerp(C1.setHex(0xb6ac9a), tk * .9); if(z < -6.4) c.lerp(C1.setHex(0x4a4c52), sm(-6.4, -7.4, z) * .7); },
    ruozas({ K, E, M, M2, R, xa, xb, L, i, hh, laisva }){
      const bala = (x, z, r) => { const j = K.j; K.j = 0; K.at(); K.s(r, 0x5670a6, x, 0, z, 1.4, .02, .8, 2); K.s(r * .3, 0xc4d4ff, x + r * .3, .006, z - r * .12, 1.6, .05, .6, 1); K.j = j; };
      const vysnia = (x, z, h) => M2.obelis(x, 0, z, h, null, ZIED);
      /* gatvės namų eilė: uzimta – ruožai [xa, xb], kur stovi temos pastatas */
      const eile = (z, uzimta, o) => { let x = xa + R() * .6; while(x < xb - 1.5){ const w = 3.4 + R() * 2.2; if(!(uzimta || []).some(u => x + w > u[0] && x < u[1])) M2.namas(M.T4(x + w / 2, 0, z, 0), Object.assign({ w: w - .12, d: 4, au: 1 + Math.floor(R() * 2.4), galas: R() < .4 }, o && o(x))); x += w; } };
      const uz = { 1: [[xa + 5, xa + 17]], 3: [[xa + 5.5, xa + 15.5]], 4: [[xa + 3, xa + 14]], 6: [[xa + 6, xa + 16]], 7: [[xa + 8, xa + 22]] }[i];
      eile(-8.7, uz, i === 2 || i === 9 ? x => ({ stogelis: M.rs([0xc23b34, 0x3f6e9e, 0x4f7a4a, 0xd9a02e]), iskaba: M.rs([0xe8c24a, 0x3f6e9e, 0xc23b34]), au: 2, galas: false }) : i === 5 ? () => ({ au: 1, galas: R() < .5 }) : null);
      eile(-15.5, null, () => ({ au: 3, svies: .25, d: 5 }));
      for(let q = 0; q < L * .9; q++){ const x = xa + R() * L, z = -24 - R() * 24; if(R() < .7) M2.liepa(x, 0, z, 8 + R() * 5); else M2.namas(M.T4(x, 0, z, 0), { w: 5, d: 5, au: 3, svies: .2 }); }
      for(let x = xa + 2 + R() * 2; x < xb - 1; x += 7.4) if(laisva(x)) M2.zibintas(x, -2.7, 3, false);
      for(let q = 0; q < L * .28; q++){ const x = xa + R() * L, z = -2.6 - R() * 3, t = R(); if(!laisva(x)) continue; if(t < .3) M2.alyva(x, 0, z - .6, .7 + R() * .3); else if(t < .55) M2.statine(x, 0, z, 1 + R() * .2); else if(t < .8) M2.deze(x, 0, z, .5 + R() * .3, R()); else bala(x, z, .4 + R() * .3); }
      for(let q = 0; q < L * .3; q++){ const x = xa + R() * L, z = 1.2 + R() * 1.7, t = R(), lz = laisva(x); if(t < .4) bala(x, z + .3, .3 + R() * .3); else if(t < .6 && lz) M2.statine(x, 0, z + .3, .9); else if(t < .8 && lz) M2.deze(x, 0, z + .4, .45, R()); else M.akmuo(x, 0, z, .16 + R() * .1, 0x9a958c); }
      for(let q = 0; q < L * .5; q++){ const x = xa + R() * L, z = 3 + R() * 6, t = R(); if(t < .45) bala(x, z, .5 + R() * .6); else if(t < .6) M2.deze(x, 0, z, .6 + R() * .4, R()); else if(t < .72) M2.statine(x, 0, z, 1.2); else if(t < .82) M2.alyva(x, 0, z, .8 + R() * .4); else M.akmuo(x, 0, z, .2 + R() * .2, 0x9a958c); }
      if(i === 0){ for(const [dx, dz, ry] of [[4, -4.6, .1], [9.5, -5, -.15], [15, -4.5, .2]]) M2.prekystalis(xa + dx, dz, ry); K.at(); K.c(.5, .5, .8, 0x8f8b84, xa + 19.5, 0, -4.2, 8); K.c(.06, .05, 1.6, 0x2a2a30, xa + 19.5, .8, -4.2, 5); K.b(.6, .07, .07, 0x2a2a30, xa + 19.8, 2.2, -4.2); M2.deze(xa + 7, 0, -3.6, .5, .3); M2.statine(xa + 12.5, 0, -3.8, 1); }
      else if(i === 1){ M2.baznycia(M.T4(xa + 11, 0, -10.5, 0), { bh: 10 }); K.at(); for(let q = 0; q < 9; q++){ const x = xa + 3.5 + q * 1.9; if(q === 4) continue; K.b(.34, 1.2, .34, 0xd9d2c4, x, .6, -5.4); K.b(1.6, .5, .2, 0xd9d2c4, x + .95, .25, -5.4); } M2.liepa(xa + 3, 0, -8, 7.5); M2.liepa(xa + 19.5, 0, -8.4, 8); }
      else if(i === 3){ M2.namas(M.T4(xa + 10.5, 0, -9, 0), { w: 9.6, d: 5, au: 2, sp: 0xd9b860, stog: 0x4a4a52, svies: .5, durys: 3 }); K.at(M.T4(xa + 4.6, 0, -5.6, 0)); for(let q = 0; q < 7; q++) K.b(1, .3, 1, q % 2 ? 0x1c1a1a : 0xf3f0e8, 0, .15 + q * .3, 0); K.prism(1.3, .5, 1.3, 0xc23b34, 0, 2.1, 0); K.b(.5, 1.3, .06, 0x24201e, 0, .8, .5); K.at(); M2.zibintas(xa + 8.3, -6, 3, true); M2.zibintas(xa + 12.7, -6, 3, true); K.b(.12, 2.6, .12, 0xf3f0e8, xa + 16.4, 1.3, -5.8); }
      else if(i === 4){ M2.namas(M.T4(xa + 8.5, 0, -9.2, 0), { w: 10.6, d: 5.4, au: 1, sth: 2.6, sp: 0xc9b08a, stog: 0x7a5a4a, svies: .8, durys: 3 }); M2.zibintas(xa + 8.5, -6.2, 2.6, true); M2.statine(xa + 3.5, 0, -6.1, 1.3); M2.statine(xa + 4.4, 0, -6.3, 1.3); M2.statine(xa + 3.9, .78, -6.2, 1.1);
        K.at(M.T4(xa + 14, 0, -5.2, .25)); K.b(2.4, .12, 1.2, 0x7a5232, 0, .75, 0); for(const sx of [-.8, .8]) for(const sz of [-.65, .55]) K.c(.38, .38, .1, 0x4a3424, sx, .38, sz, 12, PI / 2); K.b(1.6, .08, .08, 0x5a3a22, 1.9, .6, 0, 0, -.2); M2.deze(0, .8, 0, .6, .2); K.at(); }
      else if(i === 5){ for(let q = 0; q < 6; q++){ const x = xa + 2 + q * 3.5 + R(); if(q % 2) vysnia(x, -4.6, 3.6 + R()); else M2.alyva(x, 0, -5, 1 + R() * .3); } M.tvora(xa + 1, -3.4, xa + 9, -3.4, 0, 0xd9d2c4); M.tvora(xa + 12.5, -3.4, xa + 21, -3.4, 0, 0xd9d2c4); }
      else if(i === 6){ M2.baznycia(M.T4(xa + 11, 0, -11, 0), { dvi: 1, bh: 8.5, sp: 0xe8d8c8, stog: 0x4a6a5a }); M2.varpine(M.T4(xa + 4, 0, -7.5, 0), .62); vysnia(xa + 17.5, -5.2, 4.2); vysnia(xa + 19.5, -6.4, 3.8); }
      else if(i === 7){ K.at(); for(const z of [-2.5, 2.6]){ K.b(9, .7, .4, 0x9a958c, xa + 14, .35, z); for(let q = 0; q < 4; q++) K.b(.5, 1, .5, 0x8f8b84, xa + 10 + q * 2.67, .5, z); } M2.namas(M.T4(xa + 4, 0, -8.8, 0), { w: 5, au: 2, sp: 0xc9b08a }); M2.liepa(xa + 15, -.6, -6.5, 7); M2.liepa(xa + 18, -.6, -8, 8); M.nendres(xa + 13, -.5, -4, 6); M.nendres(xa + 15.5, -.5, 4.2, 6); }
    },
    kliutis({ K, M, M2 }, x, q){ if(q % 2 === 0){ M2.deze(x, 0, -.35, .45, .2); M2.deze(x + .05, 0, .3, .4, -.3); } else { K.at(); K.c(.2, .22, .9, 0x8a5a32, x, .22, -.45, 9, PI / 2); K.c(.225, .225, .05, 0x3a3a40, x, .22, -.2, 9, PI / 2); K.c(.225, .225, .05, 0x3a3a40, x, .22, .2, 9, PI / 2); } },
    vieta: { troba: TINK }, mok: { troba: TINK },
    extra({ g, H }){ const v = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 60).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ color: 0x2f4f86, emissive: 0x14244a })); v.position.set(7 * 30 + 14, -.5, -18); v.userData.savas = v.userData.savMat = 1; g.add(v); return {}; },
    Hx: (x, z) => { const d = Math.abs(x - (7 * 30 + 14)); return x > 0 && d < 2.6 && Math.abs(z) > 2.3 ? -.8 * (1 - sm(1.5, 2.6, d)) * sm(2.3, 3.2, Math.abs(z)) : 0; }
  });
}
