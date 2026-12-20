/* Knygnešio naktis – bendras nakties statytojas (2–6 naktims): žemės juosta, ruožų barstymas, gaudynių plytelė, slapta mokykla.
   Naktis pateikia c = { seed, kalv, prof(z), profPlok, Hx(x, z), sp(x, z, spalva, N), ruozas(o), kliutis(o, x, q), vieta, mok, extra(o), dangus, lapai, rukai, rukSp, spind }.
   ruozas(o): o = { K, E, M, M2, R, xa, xb, L, i, hh, laisva(x) }; i: 0–7 – atkarpa, −3…−1 – prieš pradžią (−2 – mokyklos aikštelė), 8 – galas, 9 – gaudynių plytelė (vietinės x 0–GT). */
import { THREE, Kaupas, lerp, smooth, rnd, triuksmas, SEGW, LEN, MED, SVM, sav, ismesk, zeme, modeliai, kurkVieta, kurkMokykla } from "./bendra.js";
import { modeliai2 } from "./modeliai2.js";
export const GX = 400, GT = 40, MX = -60, KL = [6, 14, 22, 30, 37];
export function statykNakti(c){
  const g = new THREE.Group(), tr = triuksmas(c.seed), tr2 = triuksmas(c.seed + 34), kv = c.kalv == null ? 1 : c.kalv;
  const kalv = (x, z) => ((tr(x * .11, z * .11) - .5) * 1.6 + (tr2(x * .31, z * .31) - .5) * .5) * kv;
  const prof = c.prof || (z => (z < -14 ? (-z - 14) * .09 : 0) - (z > 3 ? (z - 3) * .06 : 0));
  /* patikrų vietose ir prie mokyklos žemė lygi */
  const plok = x => { let k = 0; if(x > -2 && x < 8 * SEGW + 2){ const m = ((x % SEGW) + SEGW) % SEGW; k = smooth(19.5, 21.5, m) * (1 - smooth(28.5, 29.9, m)); } return Math.max(k, smooth(MX - 7, MX - 5, x) * (1 - smooth(MX + 11, MX + 13, x))); };
  const H0 = (x, z, k, pl) => { const a = Math.abs(z); return (a < 2.4 ? 0 : smooth(2.4, 7, a) * k) + prof(z) * (c.profPlok && z < 2.4 ? 1 - pl * smooth(-9.5, -6.5, z) : 1); };
  const H = (x, z) => { const pl = plok(x); return H0(x, z, kalv(x, z) * (1 - pl * smooth(-10, -6.5, z)), pl) + (c.Hx ? c.Hx(x, z) : 0); };
  /* gaudynių plytelė kartojasi kas GT – aukštis ir spalva periodiški */
  const per = (f, lx, z) => { const k = smooth(GT - 7, GT, lx); return k > 0 ? lerp(f(lx + 900, z), f(lx + 900 - GT, z), k) : f(lx + 900, z); };
  const HG = (lx, z) => H0(lx, z, per(kalv, lx, z), 0) + (c.Hx ? c.Hx(-999, z) : 0);
  const f1 = (a, b) => tr(a * .16 + 9, b * .16), f2 = (a, b) => tr2(a * .55, b * .55 + 4), f3 = a => tr2(a * .7, 3.3), N = { n: 0, n2: 0, kel: 0, a: 0, gaud: false };
  const sp = (x, z, col) => { N.n = f1(x, z); N.n2 = f2(x, z); N.kel = f3(x); N.a = Math.abs(z); N.gaud = false; c.sp(x, z, col, N); };
  const spG = (lx, z, col) => { N.n = per(f1, lx, z); N.n2 = per(f2, lx, z); N.kel = per(f3, lx, 0); N.a = Math.abs(z); N.gaud = true; c.sp(lx, z, col, N); };
  const zm = new THREE.MeshLambertMaterial({ vertexColors: true }), zmesh = (ge, x) => { const m = new THREE.Mesh(ge, zm); m.receiveShadow = true; m.position.x = x || 0; m.userData.savas = 1; g.add(m); return m; };
  zmesh(zeme({ x0: -98, x1: 8 * SEGW + 14, dx: .8, H, sp })).userData.savMat = 1;
  const gz = zeme({ x0: 0, x1: GT, dx: .8, H: HG, sp: spG }); for(let j = 0; j < 4; j++) zmesh(gz, GX + j * GT);
  /* ruožai */
  function ruozas(xa, xb, i, seed, drausti, hh, po){
    const K = new Kaupas(seed), E = new Kaupas(seed + 1), R = rnd(seed * 7 + 3); K.j = .05; E.j = 0; const M = modeliai(K, R, E), M2 = modeliai2(K, R, E, M);
    const o = { K, E, M, M2, R, xa, xb, L: xb - xa, i, hh: hh || H, laisva: x => !(drausti || []).some(d => x > d[0] && x < d[1]) };
    c.ruozas(o); if(po) po(o); K.at(); E.at();
    const ms = [sav(K.mesh(MED))]; if(E.n) ms.push(sav(E.mesh(SVM, false))); ms.forEach(m => g.add(m)); return ms;
  }
  const S0 = c.seed * 100;
  ruozas(-98, -66, -3, S0 + 1); ruozas(-66, -44, -2, S0 + 2, [[MX - 4.5, MX + 10.5]]); ruozas(-44, 0, -1, S0 + 3);
  for(let i = 0; i < 8; i++) ruozas(i * SEGW, (i + 1) * SEGW, i, S0 + 11 + i, [[i * SEGW + LEN + .4, (i + 1) * SEGW - .4]]);
  ruozas(8 * SEGW, 8 * SEGW + 14, 8, S0 + 29);
  const gm = ruozas(0, GT, 9, S0 + 51, null, HG, o => KL.forEach((x, q) => c.kliutis(o, x, q)));
  for(const m of gm){ m.position.x = GX; for(let j = 1; j < 4; j++){ const k = new THREE.Mesh(m.geometry, m.material); k.castShadow = m.castShadow; k.receiveShadow = m.receiveShadow; k.position.x = GX + j * GT; g.add(k); } }
  const mok = kurkMokykla(c.mok || {}); mok.g.position.set(MX, 0, 0); g.add(mok.g); mok.x = MX;
  const ex = c.extra ? c.extra({ g, H }) : null;
  return { g, H, mok, gaud: { x0: GX, T: GT, kl: KL }, dangus: c.dangus, lapai: c.lapai, rukai: c.rukai || 0, rukSp: c.rukSp, spind: c.spind || 0,
    vieta: (tipas, i, n) => kurkVieta(tipas, i, Object.assign({ n }, c.vieta)),
    kadras(dt, t){ if(ex && ex.kadras) ex.kadras(dt, t); },
    dispose(){ ismesk(g); mok.valyk(); } };
}
