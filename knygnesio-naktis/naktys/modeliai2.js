/* Knygnešio naktis – papildomi modeliai 2–6 naktims (į kaupą K; E – šviečiančios detalės: langai, lempos; M – pagrindiniai modeliai iš bendra.js).
   Žiema: snieguotos eglės, pliki medžiai, pusnys. Kaimas: obelys, šulinys su svirtimi, aviliai, malūnas, dvaras. Miestelis: namai, bažnyčia, žibintai, prekystaliai.
   Stotis: bėgiai, vagonai, garvežys, stoties pastatas, vandens bokštas, semaforas. Vilniaus stogai: kaminai, varpinė, kupolas, katedra, Gedimino kalnas. */
import { THREE, PI } from "./bendra.js";
export const SN = 0xeef4fb;
export function modeliai2(K, R, E, M){
  const M2 = {}, rs = M.rs, T4 = M.T4, at = m => { K.at(m); E.at(m); }, at0 = () => { K.at(); E.at(); };
  const LANG = [0xffc65a, 0xffb84a, 0xffd88a];
  /* langas: šviečiantis (E) arba tamsus (K) su baltu rėmu */
  const langas = (x, y, z, w, h, lit, rem) => { K.b(w + .16, h + .16, .06, rem || 0xf3efe2, x, y, z); (lit ? E : K).b(w, h, .08, lit ? rs(LANG) : 0x26344f, x, y, z + .012); if(lit){ K.b(.04, h, .1, rem || 0xf3efe2, x, y, z + .02); } };
  M2.langas = langas;
  /* ---------- žiema ---------- */
  M2.snieg = (x, y, z, r, k) => { K.at(); K.s(r, SN, x, y + r * .1, z, 1.5, k || .45, 1.2, 1); };
  M2.egleS = (x, y, z, h, det) => { K.at(); const zl = rs([0x2a5548, 0x315f50, 0x244a40]); K.c(h * .03 + .05, h * .02, h * .3, 0x6a4632, x, y - .3, z, 5);
    for(let j = 0; j < 4; j++){ const r = h * (.21 - j * .042), yy = y + h * (.13 + j * .2); K.k(r, h * .3, zl, x, yy, z, det ? 7 : 5); K.k(r * .8, h * .2, SN, x, yy + h * .112, z, det ? 7 : 5); } };
  M2.plikas = (x, y, z, h, sp) => { K.at(); const c = sp || rs([0x4a3a34, 0x55433a]), lin = (R() - .5) * .16; K.c(h * .03 + .05, h * .012, h, c, x, y - .2, z, 5, 0, 0, -lin);
    for(let q = 0; q < 6; q++){ const u = .35 + q * .11; K.c(h * .013 + .018, .012, h * (.34 - q * .035), sp ? 0x55433a : c, x + lin * h * u, y + h * u, z, 4, .85 + R() * .35, R() * 6.28, 0); } };
  M2.berzasZ = (x, y, z, h) => { M2.plikas(x, y, z, h, 0xf1eee6); K.at(); for(let q = 0; q < 3; q++) K.b(h * .04 + .07, .05, h * .04 + .07, 0x34343a, x, y + h * (.12 + q * .15), z, R() * 3); };
  M2.gluosnis = (x, y, z, h) => { K.at(); const c = 0x4f4034; K.c(.34, .3, h * .42, c, x, y - .2, z, 7); K.s(.4, c, x, y + h * .42, z, 1, .7, 1, 0); for(let q = 0; q < 9; q++) K.c(.035, .012, h * (.5 + R() * .2), 0x6a5a40, x, y + h * .42, z, 4, .25 + R() * .5, q * .7 + R() * .3, 0); K.s(.3, SN, x, y + h * .47, z, 1.1, .4, 1.1, 0); };
  M2.sniegoSenis = (x, y, z) => { K.at(); K.s(.42, SN, x, y + .36, z); K.s(.3, SN, x, y + .92, z); K.s(.21, SN, x, y + 1.34, z); K.k(.04, .22, 0xe8762a, x + .2, y + 1.34, z, 5, 0, 0, -PI / 2); for(const s of [-1, 1]){ K.s(.028, 0x1c1a1a, x + .19, y + 1.41, z + s * .08, 1, 1, 1, 0); K.c(.02, .012, .5, 0x4a3a34, x, y + .98, z + s * .26, 4, s * 1.1, 0, 0); } K.c(.16, .13, .2, 0x2a2a30, x, y + 1.5, z, 8); };
  /* ---------- kaimas ---------- */
  M2.obelis = (x, y, z, h, vais, sp) => { K.at(); const c = rs(sp || [0x3f7a44, 0x4a8a4c, 0x356e40]); K.c(.13, .08, h * .46, 0x5a4030, x, y - .2, z, 6, 0, 0, (R() - .5) * .2); K.s(h * .36, c, x, y + h * .68, z, 1.15, .9, 1.1); K.s(h * .25, c, x + h * .26, y + h * .6, z + h * .1, 1, .9, 1); K.s(h * .24, c, x - h * .25, y + h * .62, z - h * .08, 1, .9, 1);
    if(vais) for(let q = 0; q < 6; q++) K.s(.075, vais, x + (R() - .5) * h * .8, y + h * (.48 + R() * .34), z + h * (.25 + R() * .1), 1, 1, 1, 0); };
  M2.liepa = (x, y, z, h) => { K.at(); const c = rs([0x2f6a44, 0x377548]); K.c(h * .035 + .06, h * .025, h * .5, 0x4a3828, x, y - .2, z, 6); K.s(h * .26, c, x, y + h * .7, z, 1, 1.35, 1); K.s(h * .18, c, x + h * .12, y + h * .56, z, 1, 1.1, 1); };
  M2.sulinys = (x, y, z, ry) => { K.at(T4(x, y, z, ry)); K.c(.6, .6, .7, 0x8f8b84, 0, 0, 0, 8); K.c(.48, .48, .72, 0x1c2a44, 0, 0, 0, 8); K.c(.09, .07, 2.7, 0x6f4a2e, -1.2, 0, 0, 5); K.b(3.6, .09, .09, 0x7a5232, -.25, 2.6, 0, 0, .33); K.b(.025, 1.25, .025, 0x3a2a1a, 1.42, 2.55, 0); K.c(.13, .15, .22, 0x8a6a48, 1.42, 1.75, 0, 6); K.b(.3, .3, .3, 0x6f6a62, -1.9, 2.02, 0); K.at(); };
  M2.avilys = (x, y, z, sp) => { K.at(); K.b(.5, .5, .5, sp || rs([0xd9b23c, 0x6a9ac4, 0xc86a4a]), x, y + .5, z); K.prism(.62, .2, .62, 0x6f4a2e, x, y + .75, z); for(const s of [-1, 1]) K.b(.06, .26, .06, 0x5a4030, x + s * .18, y + .13, z); };
  M2.malunas = (x, y, z, k) => { K.at(T4(x, y, z, .5)); K.c(1.25 * k, .85 * k, 4.3 * k, 0x6a4f3a, 0, 0, 0, 8); K.k(1 * k, 1 * k, 0x4a3628, 0, 4.3 * k, 0, 8); for(let q = 0; q < 4; q++){ K.at(T4(x, y, z, .5).multiply(new THREE.Matrix4().makeTranslation(0, 4.25 * k, 1 * k)).multiply(new THREE.Matrix4().makeRotationZ(q * PI / 2 + .35))); K.b(.1 * k, 3.5 * k, .06, 0x8a6a48, 0, 1.75 * k, 0); K.b(.6 * k, 2.6 * k, .03, 0xcdbf9f, .3 * k, 2.1 * k, 0); } K.at(); };
  /* dvaras: balti rūmai su kolonų portiku */
  M2.dvaras = m => { at(m); const w = 12, h = 4.3, d = 5, B = 0xf1ece0; K.b(w, h, d, B, 0, h / 2 + .3, 0); K.b(w + .4, .4, d + .4, 0x9a958c, 0, .2, 0); K.prism(w + .7, 1.9, d + .8, 0x7a4636, 0, h + .3, 0);
    K.b(4.8, .35, 1.9, 0x9a958c, 0, .32, d / 2 + .9); for(const x of [-1.9, -.65, .65, 1.9]) K.c(.2, .17, 3.6, B, x, .5, d / 2 + 1.5, 8); K.b(4.9, .36, 1.9, B, 0, 4.25, d / 2 + .9); K.prism(1.9, 1.15, 4.9, B, 0, 4.42, d / 2 + .9, PI / 2); K.prism(1.95, .95, 4.4, 0x7a4636, 0, 4.65, d / 2 + .9, PI / 2);
    for(let a = 0; a < 2; a++) for(let q = 0; q < 8; q++){ const x = -w / 2 + (q + .5) * w / 8; if(a === 0 && (q === 3 || q === 4)) continue; langas(x, .3 + 1.15 + a * 1.9, d / 2 + .02, .55, a ? .8 : 1.05, R() < .45); }
    K.b(1.1, 2.1, .1, 0x5a3c26, 0, 1.35, d / 2 + .03); for(const x of [-w * .32, w * .32]) K.b(.5, 1, .5, 0x8a4630, x, h + 1.6, 0); at0(); };
  /* ---------- miestelis ---------- */
  /* namas: o = { w, d, au (aukštai), sp, stog, galas (kraigas į gilumą), svies (šviečiančių langų dalis), durys, iskaba, stogelis, sniegas } */
  M2.namas = (m, o) => { o = o || {}; at(m); const w = o.w || 4, d = o.d || 4, au = o.au || 2, h = au * 1.75 + .3, sp = o.sp || rs([0xd9c9a8, 0xc9b08a, 0xb9c0b0, 0xd8b8a0, 0xa8b4c4, 0xcfa88a]), st = o.sniegas ? SN : (o.stog || rs([0xa5543f, 0x8a4a3a, 0x7a5a4a])), sth = o.sth || 1.5, zf = d / 2 + .03, j = K.j; K.j = .03;
    K.b(w, h, d, sp, 0, h / 2, 0); K.b(w + .12, .36, d + .12, 0x8f8b84, 0, .18, 0); K.b(w + .1, .1, d + .1, 0xf3efe2, 0, h - .05, 0);
    if(o.galas){ K.prism(d + .4, sth, w + .34, st, 0, h, 0, PI / 2); K.prism(d - .04, sth - .22, w - .04, sp, 0, h, 0, PI / 2); if(o.sniegas) K.prism(d + .44, sth * .5, w * .56, o.stog || 0xa5543f, 0, h - .02, 0, PI / 2); }
    else { K.prism(w + .4, sth, d + .5, st, 0, h, 0); if(o.sniegas) K.b(w + .44, .1, .2, o.stog || 0xa5543f, 0, h + .04, d / 2 + .2); }
    K.b(.42, .9, .42, 0x8a4630, w * .26, h + sth * .62, -.35); if(o.sniegas) K.b(.5, .1, .5, SN, w * .26, h + sth * .62 + .5, -.35);
    const n = Math.max(1, Math.round(w / 1.3)), dq = o.durys == null ? Math.floor(R() * n) : o.durys;
    for(let a = 0; a < au; a++) for(let q = 0; q < n; q++){ const x = -w / 2 + (q + .5) * w / n, y = .3 + a * 1.75 + 1.0; if(a === 0 && q === dq){ K.b(.82, 1.5, .06, 0xf3efe2, x, 1.04, zf); K.b(.68, 1.4, .08, rs([0x5a3c26, 0x3f5a4a, 0x6a2f2a]), x, 1, zf + .01); continue; } langas(x, y, zf, .56, .8, R() < (o.svies == null ? .35 : o.svies)); }
    if(o.galas) langas(0, h + sth * .35, zf, .4, .4, R() < .5);
    if(o.iskaba){ K.b(.06, .06, .7, 0x2a2a30, w * .28, 2.75, zf + .3); K.b(.8, .5, .06, o.iskaba, w * .28, 2.45, zf + .6, PI / 2); }
    if(o.stogelis){ K.b(w * .82, .06, 1.1, o.stogelis, 0, 2.2, zf + .5, 0, 0, .3); K.b(w * .82, .06, 1.1, 0xf3efe2, 0, 2.205, zf + .5, 0, 0, .3); for(let q = 0; q < 5; q++) K.b(w * .082, .065, 1.1, o.stogelis, -w * .41 + (q * 2 + .5) * w * .082, 2.21, zf + .5, 0, 0, .3); }
    K.j = j; at0(); };
  /* bažnyčia su bokštu priekyje: o = { sp, stog, bh (bokšto aukštis), dvi (du bokštai) } */
  M2.baznycia = (m, o) => { o = o || {}; at(m); const sp = o.sp || 0xf1ece0, st = o.stog || 0x7a4636, bh = o.bh || 9;
    K.b(5.4, 5.2, 10, sp, 0, 2.6, -5.5); K.prism(10.4, 2.6, 5.9, st, 0, 5.2, -5.5, PI / 2);
    for(const bx of o.dvi ? [-1.9, 1.9] : [0]){ const bw = o.dvi ? 2.3 : 3.1; K.b(bw, bh, bw, sp, bx, bh / 2, 0); K.b(bw + .3, .28, bw + .3, 0xd9d2c4, bx, bh * .5, 0); K.b(bw + .3, .28, bw + .3, 0xd9d2c4, bx, bh - .14, 0);
      K.k(bw * .72, bh * .38, st, bx, bh, 0, 4, 0, PI / 4); K.b(.1, 1.2, .1, 0xe8c24a, bx, bh * 1.38 + .5, 0); K.b(.6, .1, .1, 0xe8c24a, bx, bh * 1.38 + .75, 0); langas(bx, bh * .74, bw / 2 + .02, .5, 1.1, true); langas(bx, bh * .3, bw / 2 + .02, .5, .9, false); }
    K.b(1.3, 2.4, .1, 0x5a3c26, 0, 1.2, (o.dvi ? 0 : 1.56) + (o.dvi ? 1.16 : 0)); if(o.dvi){ K.b(1.6, 6.4, 2.2, sp, 0, 3.2, 0); K.prism(2.3, 1.2, 1.7, sp, 0, 6.4, 0, PI / 2); }
    for(const s of [-1, 1]) for(let q = 0; q < 3; q++) langas(s * 2.72, 3, -3 - q * 2.6, .08, 1.6, q === 1); at0(); };
  M2.zibintas = (x, z, h, on, y) => { K.at(); K.c(.07, .05, h, 0x2a2a30, x, y || 0, z, 6); K.b(.3, .05, .05, 0x2a2a30, x, (y || 0) + h * .86, z); (on ? E : K).b(.24, .3, .24, on ? 0xffd27a : 0x55607a, x, (y || 0) + h + .15, z); if(on) E.at(); K.k(.22, .16, 0x2a2a30, x, (y || 0) + h + .3, z, 4, 0, PI / 4); };
  M2.prekystalis = (x, z, ry, sp) => { K.at(T4(x, 0, z, ry)); K.b(1.9, .1, 1, 0x8a6a48, 0, .85, 0); for(const sx of [-.85, .85]) for(const sz of [-.4, .4]) K.b(.08, sz < 0 ? 2.1 : .85, .08, 0x6f4a2e, sx, sz < 0 ? 1.05 : .42, sz); const c = sp || rs([0xc23b34, 0x3f6e9e, 0x4f7a4a]);
    for(let q = 0; q < 6; q++) K.b(.34, .05, 1.25, q % 2 ? c : 0xf3efe2, -.85 + q * .34, 2.05, .1, 0, 0, .28); for(let q = 0; q < 5; q++) K.s(.11, rs([0xd23a2a, 0xe8a23a, 0x6aa84a]), -.6 + q * .3, .96, .1 + (q % 2) * .2, 1, 1, 1, 0); K.at(); };
  M2.statine = (x, y, z, k) => { K.at(); K.c(.27 * k, .31 * k, .32 * k, 0x8a5a32, x, y, z, 9); K.c(.31 * k, .27 * k, .32 * k, 0x8a5a32, x, y + .32 * k, z, 9); K.c(.318 * k, .318 * k, .04 * k, 0x3a3a40, x, y + .14 * k, z, 9); K.c(.318 * k, .318 * k, .04 * k, 0x3a3a40, x, y + .46 * k, z, 9); };
  M2.deze = (x, y, z, k, ry) => { K.at(T4(x, y, z, ry || 0)); K.b(k, k * .8, k, rs([0x9a7444, 0xa8824e, 0x8a6a3c]), 0, k * .4, 0); K.b(k + .04, .07, .08, 0x6f4a2e, 0, k * .4, k / 2); K.b(.08, k * .8, .08, 0x6f4a2e, k * .3, k * .4, k / 2); K.at(); };
  M2.alyva = (x, y, z, r) => { K.at(); K.s(r, 0x3f6a45, x, y + r * .55, z, 1.2, 1, 1.1); for(let q = 0; q < 7; q++) K.k(r * .16, r * .42, rs([0xb48ad8, 0xc9a2e8, 0x9a72c4]), x + (R() - .5) * r * 1.6, y + r * (.75 + R() * .5), z + r * (.3 + R() * .5), 5, .3, 0, (R() - .5) * .8); };
  /* ---------- geležinkelio stotis ---------- */
  M2.begiai = (xa, xb, z, y) => { K.at(); const j = K.j; K.j = .03; for(const dz of [-.36, .36]) K.b(xb - xa, .09, .08, 0x7a808c, (xa + xb) / 2, (y || 0) + .11, z + dz); for(let x = xa + .3; x < xb; x += .66) K.b(.22, .07, 1.2, 0x4a3a2c, x, (y || 0) + .035, z); K.j = j; };
  M2.ratai = (xs, z, r, sp) => { for(const sx of xs) for(const sz of [-.68, .58]) K.c(r, r, .1, sp || 0x1c1c20, sx, r, z + sz, 10, PI / 2); };
  M2.vagonas = (x, z, tip, sp) => { K.at(T4(x, 0, z)); K.b(4.7, .2, 1.5, 0x2a2a30, 0, .62, 0); M2.ratai([-1.5, 1.5], 0, .34); K.b(.5, .12, .12, 0x2a2a30, 2.55, .6, 0); const c = sp || rs([0x7a3a2a, 0x5a4a3a, 0x3f5a4a]);
    if(tip === 1){ K.b(4.5, .9, 1.45, 0x3a3a40, 0, 1.17, 0); for(let q = 0; q < 6; q++) K.s(.45, 0x17171a, -1.7 + q * .7, 1.6, (q % 2 - .5) * .4, 1.1, .6, 1, 0); }
    else if(tip === 2){ K.b(4.5, .12, 1.45, 0x5a4634, 0, .78, 0); for(let q = 0; q < 3; q++) K.c(.2, .19, 4.2, 0x8a6240, -2.1, 1.05 + (q === 2 ? .36 : 0), q === 2 ? 0 : (q - .5) * .42, 7, 0, 0, -PI / 2); }
    else { K.b(4.5, 1.75, 1.45, c, 0, 1.6, 0); K.b(4.7, .1, 1.7, 0x2a2a30, 0, 2.52, 0); K.b(1.1, 1.5, .05, 0x2a2a30, 0, 1.55, .74); for(let q = 0; q < 8; q++) K.b(.04, 1.75, .03, 0x2a2a30, -2.1 + q * .6, 1.6, .735); } K.at(); };
  M2.garvezys = (x, z) => { at(T4(x, 0, z)); const J = 0x23252b; K.c(.72, .72, 3.3, J, -1.1, 1.5, 0, 12, 0, 0, -PI / 2); K.c(.76, .76, .12, 0x8a2a2a, 2.1, 1.5, 0, 12, 0, 0, -PI / 2); K.b(1.6, 2, 1.7, J, -1.9, 1.75, 0); K.b(1.9, .12, 1.9, 0x8a2a2a, -1.9, 2.8, 0);
    K.c(.2, .28, .9, J, 1.5, 2.15, 0, 8); K.c(.3, .3, .1, J, 1.5, 3.05, 0, 8); K.s(.3, 0xe8c24a, .4, 2.2, 0, 1, .8, 1, 1); K.b(4.6, .22, 1.5, J, -.4, .72, 0); M2.ratai([-1.6, -.5, .6], 0, .5, 0x8a2a2a); M2.ratai([1.7], 0, .3, 0x8a2a2a);
    K.prism(1.5, .5, .9, 0x8a2a2a, 2.5, .2, 0, PI / 2, 0, 0); E.s(.17, 0xfff0b8, 2.24, 1.5, 0, 1, 1, 1, 1); langas(-1.9, 2.1, .86, .5, .5, true, J);
    K.b(2.4, 1.4, 1.5, J, -4.3, 1.42, 0); M2.ratai([-5, -3.6], 0, .34); for(let q = 0; q < 4; q++) K.s(.4, 0x17171a, -5 + q * .5, 2.1, 0, 1.1, .6, 1, 0); at0(); };
  M2.stotis = m => { at(m); const P = 0xa8563c, ST = 0x4a4a52; K.b(13, 3.5, 4.6, P, 0, 1.75, 0); K.prism(13.6, 1.7, 5.4, ST, 0, 3.5, 0); K.b(3.6, 4.8, 4.8, P, 0, 2.4, 0); K.prism(5, 1.5, 3.9, ST, 0, 4.8, 0, PI / 2);
    K.c(.55, .55, .08, 0xf3efe2, 0, 4.05, 2.42, 14, PI / 2); E.c(.44, .44, .09, 0xfff3c8, 0, 4.05, 2.43, 14, PI / 2); K.b(.04, .3, .02, 0x1c1a1a, 0, 4.15, 2.54); K.b(.2, .04, .02, 0x1c1a1a, .1, 4.05, 2.54);
    K.b(1.3, 2.3, .1, 0x5a3c26, 0, 1.15, 2.42); for(const s of [-1, 1]) for(let q = 0; q < 3; q++){ const x = s * (2.7 + q * 1.7); langas(x, 1.9, 2.32, .7, 1.3, R() < .6); K.b(1, .12, .1, 0xf3efe2, x, 2.72, 2.33); }
    K.b(13.4, .12, 2.4, ST, 0, 3, 3.5, 0, 0, .1); for(let q = 0; q < 6; q++) K.c(.07, .07, 2.9, 0x2a2a30, -6.2 + q * 2.48, 0, 4.5, 6); for(const x of [-4.8, 4.8]) K.b(.5, 1.1, .5, 0x8a4630, x, 4.4, 0); at0(); };
  M2.vBokstas = (x, z) => { K.at(T4(x, 0, z)); K.c(.95, .8, 3.8, 0xa8563c, 0, 0, 0, 8); K.c(1.6, 1.6, 1.8, 0x7a5a3a, 0, 3.8, 0, 10); K.c(1.64, 1.64, .1, 0x2a2a30, 0, 4.3, 0, 10); K.c(1.64, 1.64, .1, 0x2a2a30, 0, 5.1, 0, 10); K.k(1.8, .9, 0x4a4a52, 0, 5.6, 0, 10); K.b(.14, .14, 2.2, 0x2a2a30, 0, 3.6, 1.6); K.b(.14, 1, .14, 0x2a2a30, 0, 3.1, 2.7); K.at(); };
  M2.semaforas = (x, z, zalia) => { at(T4(x, 0, z)); K.c(.07, .05, 3.6, 0x2a2a30, 0, 0, 0, 6); K.b(1.1, .2, .06, 0xc23b34, .5, 3.35, .08, 0, zalia ? -.6 : 0); K.b(.2, .2, .07, 0xf3efe2, .85, 3.35 - (zalia ? .2 : 0), .09); E.s(.1, zalia ? 0x3fe07a : 0xff4a3a, -.02, 3.1, .12, 1, 1, 1, 1); for(let q = 0; q < 5; q++) K.b(.3, .03, .03, 0x2a2a30, 0, .5 + q * .55, .08); at0(); };
  M2.stulpasT = (x, z, h) => { K.at(); K.c(.08, .06, h, 0x4a3828, x, 0, z, 5); for(const dy of [.3, .7]) K.b(.07, .07, 1.2, 0x4a3828, x, h - dy, z); for(const dz of [-.5, .5]) K.c(.04, .04, .12, 0xdfe8f4, x, h - .28, z + dz, 5); };
  M2.anglys = (x, z, r) => { K.at(); K.s(r, 0x17171a, x, r * .2, z, 1.4, .6, 1.1, 1); K.s(r * .6, 0x23252b, x + r * .8, r * .1, z + r * .3, 1.2, .6, 1, 0); };
  /* ---------- Vilniaus stogai ---------- */
  M2.kaminas = (x, y, z, h, w) => { w = w || .6; K.at(); K.b(w, h, w, rs([0xa8563c, 0x9a4a36]), x, y + h / 2, z); K.b(w + .12, .12, w + .12, 0x8a4630, x, y + h, z); K.b(w + .14, .09, w + .14, SN, x, y + h + .1, z); };
  M2.stoglangis = (x, y, z, lit) => { at(T4(x, y, z)); K.b(.9, .8, .7, 0xd9cdb8, 0, .4, 0); K.prism(.8, .45, 1.1, SN, 0, .8, 0, PI / 2); langas(0, .42, .36, .42, .46, lit); at0(); };
  /* varpinė – sluoksniais siaurėjantis bokštas su kupolu */
  M2.varpine = (m, k, sp) => { at(m); const B = sp || 0xf1ece0; let y = 0, w = 3 * k; for(let q = 0; q < 4; q++){ const h = (4 - q * .5) * k; K.b(w, h, w, B, 0, y + h / 2, 0); K.b(w + .25, .22, w + .25, 0xd9d2c4, 0, y + h, 0); if(q) langas(0, y + h * .5, w / 2 + .02, .4 * k, h * .5, q === 2); y += h; w *= .8; }
    K.s(w * .62, 0x5a7a6a, 0, y + w * .2, 0, 1, 1.1, 1, 1); K.c(.12 * k, .05 * k, 1.4 * k, 0xe8c24a, 0, y + w * .7, 0, 5); K.b(.5 * k, .08, .08, 0xe8c24a, 0, y + w * .7 + 1 * k, 0); K.b(w + .5, .1, w + .5, SN, 0, y + .06, 0); at0(); };
  M2.kupolas = m => { at(m); const B = 0xe8c8b8; K.b(7, 6, 7, B, 0, 3, 0); K.prism(7.4, 1.6, 7.4, SN, 0, 6, 0); K.c(2.3, 2.3, 2, B, 0, 7, 0, 10); K.s(2.5, 0x4a6a5a, 0, 9, 0, 1, .95, 1, 1); K.s(2.52, SN, 0, 9.5, 0, .7, .6, .7, 1); K.c(.5, .4, 1.1, B, 0, 11.2, 0, 8); K.s(.5, 0xe8c24a, 0, 12.5, 0, 1, .7, 1, 1); K.b(.08, .9, .08, 0xe8c24a, 0, 13.2, 0);
    for(const x of [-2, 0, 2]) langas(x, 3.4, 3.52, .6, 1.5, x === 0); at0(); };
  M2.katedra = m => { at(m); const B = 0xf1ece0; K.b(11, 6, 8, B, 0, 3, 0); K.prism(11.6, 2, 8.6, SN, 0, 6, 0); for(let q = 0; q < 6; q++) K.c(.4, .35, 5.2, B, -4.5 + q * 1.8, .4, 5, 8); K.b(10.4, .5, 2.2, B, 0, 5.85, 4.6); K.prism(2.2, 1.7, 10.4, B, 0, 6.1, 4.6, PI / 2); K.prism(2.3, .5, 10.6, SN, 0, 7.4, 4.6, PI / 2); K.b(10.6, .4, 2.4, 0x9a958c, 0, .2, 4.8);
    for(const x of [-3, -1, 1, 3]) langas(x, 3, 4.02, .7, 2, R() < .5); at0(); };
  /* Gedimino kalnas su bokštu ir vėliava */
  M2.pilis = (x, z, k) => { K.at(T4(x, 0, z)); K.s(9 * k, 0x3a4a52, 0, -1.5 * k, 0, 1.6, .75, 1.1, 1); K.s(7 * k, SN, 0, .2 * k, 0, 1.3, .62, .9, 1); K.c(1.5 * k, 1.35 * k, 4.2 * k, 0xa8563c, 0, 4.2 * k, 0, 8); K.c(1.6 * k, 1.6 * k, .3 * k, 0x8a4630, 0, 8.4 * k, 0, 8); for(let q = 0; q < 8; q++){ const a = q / 8 * PI * 2; K.b(.4 * k, .5 * k, .4 * k, 0x8a4630, Math.cos(a) * 1.45 * k, 8.95 * k, Math.sin(a) * 1.45 * k, -a); }
    K.c(.05 * k, .04 * k, 2.2 * k, 0x2a2a30, 0, 8.7 * k, 0, 4); K.b(1.1 * k, .22 * k, .03, 0xe8c24a, .6 * k, 10.6 * k, 0); K.b(1.1 * k, .22 * k, .03, 0x3f7a4a, .6 * k, 10.38 * k, 0); K.b(1.1 * k, .22 * k, .03, 0xc23b34, .6 * k, 10.16 * k, 0); E.at(T4(x, 0, z)); E.b(.35 * k, .6 * k, .05, 0xffc65a, 0, 6.6 * k, 1.42 * k); E.at(); K.at(); };
  /* arklys (rogėms ir vežimui): stovi išilgai x, galva į +x */
  M2.arklys = (K2, sp, k) => { const c = sp || 0x6a4a34; k = k || 1; K2.s(1, c, 0, .95 * k, 0, .62 * k, .36 * k, .3 * k); for(const x of [-.4, .4]) for(const z of [-.15, .15]) K2.c(.07 * k, .055 * k, .72 * k, c, x * k, 0, z * k, 5); K2.c(.17 * k, .12 * k, .6 * k, c, .5 * k, 1 * k, 0, 6, 0, 0, -.75); K2.s(1, c, .98 * k, 1.5 * k, 0, .26 * k, .15 * k, .13 * k); for(const z of [-.09, .09]) K2.k(.045 * k, .13 * k, c, .82 * k, 1.63 * k, z * k, 4); K2.c(.05 * k, .01, .6 * k, 0x2a2018, -.6 * k, 1.05 * k, 0, 4, 0, 0, 2.3); K2.s(1, 0x2a2018, .68 * k, 1.42 * k, 0, .08 * k, .3 * k, .05 * k); };
  return M2;
}
