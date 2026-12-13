/* Kvintų rato burės – muzikos teorijos variklis, užduočių generatoriai, penklinės piešimas (SVG).
   Veikia naršyklėje (window.KV_MUZ) ir node (module.exports) – testams. Tekstai – tekstai.lt.js (MK_T.m, MK_T.u). */
(function(root){
"use strict";
const TT = root.MK_T, M = TT.m, U = TT.u, KV = {};
const fmt = KV.fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o && o[k] != null ? o[k] : m);

/* =====================================================================  garsai  ===================================================================== */
const ORD = [3, 0, 4, 1, 5, 2, 6];                       /* kvintų eilė: f c g d a e h */
const LET = "cdefgah", SEMI = [0, 2, 4, 5, 7, 9, 11];
const N = (l, a, okt) => ({ l: ((l % 7) + 7) % 7, a: a || 0, okt });
const lof = k => { const j = k + 1; return N(ORD[((j % 7) + 7) % 7], Math.floor(j / 7)); };
const lofOf = n => ORD.indexOf(n.l) - 1 + 7 * n.a;
/* raidinis (vokiškas) pavadinimas: fis, es, as, b (= si bemol), h (= si) */
function vard(n){ const b = LET[n.l]; if(!n.a) return b; if(n.a > 0) return b + "is".repeat(n.a); if(n.l === 6) return n.a === -1 ? "b" : "heses"; if(n.l === 2 || n.l === 5) return b + "s" + "es".repeat(-n.a - 1); return b + "es".repeat(-n.a); }
const skiem = n => M.skiem[n.l] + (n.a > 0 ? " " + M.diez : n.a < 0 ? " " + M.bemol : "");
const gs = n => vard(n) + " (" + skiem(n) + ")";           /* „fis (fa diez)“ */
const pc = n => (((SEMI[n.l] + n.a) % 12) + 12) % 12;
const midi = n => 12 * (n.okt + 1) + SEMI[n.l] + n.a;
const zing = n => n.okt * 7 + n.l;                         /* diatoninis žingsnis */
const BAZE = { g: 30, f: 18 };                             /* apatinė linija: smuiko – e4, boso – g2 */
const poz = (n, clef) => zing(n) - BAZE[clef];
const isPoz = (p, clef, a) => { const z = p + BAZE[clef]; return N(z % 7, a || 0, Math.floor(z / 7)); };
Object.assign(KV, { N, lof, lofOf, vard, skiem, gs, pc, midi, poz, isPoz, LET, SEMI });

/* =====================================================================  tonacijos  ===================================================================== */
function ton(n, mode){
  const t = lof(mode === "dur" ? n : n + 3), v = vard(t), id = mode === "dur" ? v[0].toUpperCase() + v.slice(1) : v;
  return { n, mode, t, id, pav: id + (mode === "dur" ? "-dur" : "-moll"), sk: skiem(t) + " " + (mode === "dur" ? M.mazoras : M.minoras), pos: ((n % 12) + 12) % 12 };
}
const TON = [], TPAV = {};
for(let n = -6; n <= 6; n++) for(const m of ["dur", "moll"]){ const k = ton(n, m); TON.push(k); TPAV[k.pav] = k; }
const K = (n, mode) => (n < -6 || n > 6) ? null : TON[(n + 6) * 2 + (mode === "dur" ? 0 : 1)];
const DUR = [0, 2, 4, -1, 1, 3, 5], MOLL = [0, 2, -3, -1, 1, -4, -2];
/* gama: 7 garsai (I–VII); r: nat | harm | mel (kylant) */
function gama(k, r){
  const t = lofOf(k.t), o = (k.mode === "dur" ? DUR : MOLL).slice();
  if(k.mode === "moll" && (r === "harm" || r === "mel")) o[6] = 5; if(k.mode === "moll" && r === "mel") o[5] = 3;
  return o.map(x => lof(t + x));
}
/* gama su oktavomis penklinei: 8 garsai nuo tonikos aukštyn */
function gamaOkt(k, r, clef){
  const g = gama(k, r), l0 = g[0].l, okt = clef === "f" ? (l0 <= 1 ? 3 : 2) : (l0 === 6 ? 3 : 4), z0 = okt * 7 + l0;
  return g.concat([g[0]]).map((n, i) => N(n.l, n.a, Math.floor((z0 + i) / 7)));
}
const zenklai = n => { const r = []; for(let i = 0; i < Math.abs(n); i++) r.push(n > 0 ? lof(6 + i) : lof(-2 - i)); return r; };
const SIG = { g: { d: [8, 5, 9, 6, 3, 7, 4], b: [4, 7, 3, 6, 2, 5, 1] }, f: { d: [6, 3, 7, 4, 1, 5, 2], b: [2, 5, 1, 4, 0, 3, -1] } };
const sigPoz = (n, clef) => SIG[clef][n > 0 ? "d" : "b"].slice(0, Math.abs(n));
/* T, S, D akordai (minore – harmoninis: D mažorinis) */
function akordas(k, f){ const g = gama(k, k.mode === "moll" ? "harm" : "nat"), d = { T: 0, S: 3, D: 4, VI: 5 }[f]; return [g[d], g[(d + 2) % 7], g[(d + 4) % 7]]; }
function akordasOkt(k, f, clef){ const a = akordas(k, f), l0 = a[0].l, okt = clef === "f" ? (l0 <= 1 ? 3 : 2) : (l0 === 6 ? 3 : 4), z0 = okt * 7 + l0; return a.map((n, i) => N(n.l, n.a, Math.floor((z0 + i * 2) / 7))); }
const lygiagreti = k => K(k.n, k.mode === "dur" ? "moll" : "dur");
const domTon = k => K(k.n + 1, k.mode), subTon = k => K(k.n - 1, k.mode);
const enh = k => Math.abs(k.n) === 6 ? K(-k.n, k.mode) : null;
const lygios = (a, b) => a && b && a.mode === b.mode && (a.n === b.n || Math.abs(a.n) === 6 && a.n === -b.n);
function giminingos(k){ const r = [lygiagreti(k)]; for(const x of [domTon(k), subTon(k)]) if(x){ r.push(x); r.push(lygiagreti(x)); } return r; }
Object.assign(KV, { ton, TON, TPAV, K, gama, gamaOkt, zenklai, SIG, sigPoz, akordas, akordasOkt, lygiagreti, domTon, subTon, enh, giminingos });

/* ---------- lietuviški pagalbiniai ---------- */
function zn(n, lks){ if(!n) return M.beZ; const a = Math.abs(n), f = M.zn[n > 0 ? "d" : "b"][lks || "nom"]; return a + " " + (a === 1 ? f[0] : f[1]); }
const zenklSk = n => zenklai(n).map(x => M.skiem[x.l]).join(", ");
const zenklV = n => zenklai(n).map(vard).join(", ");
const tn = k => "<b>" + k.pav + "</b>";
const gamaTxt = g => g.map(vard).join(", ");
const laipsR = i => M.laips[i];
const pozPav = p => p < -2 ? M.poz.zem2 : p === -2 ? M.poz.pap1 : p === -1 ? M.poz.po1 : p === 9 ? M.poz.virs5 : p === 10 ? M.poz.papV : p > 10 ? M.poz.virsV : p % 2 === 0 ? fmt(M.poz.lin, { k: M.kelintaF[p / 2] }) : fmt(M.poz.tarp, { k: M.kelintas[(p - 1) / 2] });
/* tonacijos ženklų paaiškinimas */
function aisk(k){
  if(k.mode === "moll"){ const d = lygiagreti(k); return fmt(k.n ? U.aiskMoll : U.aiskMoll0, { t: tn(k), d: tn(d), z: zn(k.n), s: zenklSk(k.n) }); }
  if(k.n === 0) return fmt(U.aisk0, { t: tn(k) });
  if(k.n > 0){ const p = zenklai(k.n).pop(); return fmt(U.aiskD, { t: tn(k), z: zn(k.n), s: zenklSk(k.n), p: gs(p), tk: gs(k.t) }); }
  if(k.n === -1) return fmt(U.aiskF, { t: tn(k) });
  const pp = zenklai(k.n)[-k.n - 2]; return fmt(U.aiskB, { t: tn(k), z: zn(k.n), s: zenklSk(k.n), p: gs(pp) });
}
Object.assign(KV, { zn, zenklSk, aisk, pozPav });

/* =====================================================================  atsitiktinumas, variantai  ===================================================================== */
KV.rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (a, r) => a[Math.floor(r() * a.length)];
const shuffle = (a, r) => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function varz(r, ok, cand, n){ n = n || 4; const seen = {}; seen[ok.v] = 1; const c = []; for(const x of shuffle(cand.filter(Boolean), r)){ if(!seen[x.v]){ seen[x.v] = 1; c.push(x); } if(c.length >= n - 1) break; } const i = Math.floor(r() * (c.length + 1)); c.splice(i, 0, ok); return { opts: c, ok: i }; }
const fiks = (list, ok) => ({ opts: list.map((t, i) => typeof t === "string" ? { t, v: "f" + i } : Object.assign({ v: "f" + i }, t)), ok });
const oT = k => k && { t: k.pav, s: k.sk, v: k.pav };
const oN = n => ({ t: vard(n), s: skiem(n), v: vard(n) });
const oNN = a => ({ t: a.map(vard).join(" – "), s: a.map(skiem).join(" – "), v: a.map(vard).join("-") });
/* panašios tonacijos klaidingiems variantams (be teisingos ir jos enharmoninės) */
function panasios(k, mode, kiek){ const r = []; mode = mode || k.mode; for(let d = -(kiek || 3); d <= (kiek || 3); d++){ const x = K(k.n + d, mode); if(x && !lygios(x, k)) r.push(x); } const y = K(-k.n, mode); if(y && !lygios(y, k)) r.push(y); return r.map(oT); }
const vienvTonika = k => TON.find(x => x.mode !== k.mode && x.t.l === k.t.l && x.t.a === k.t.a);

/* =====================================================================  užduočių generatoriai  ===================================================================== */
const DURAI = n => { const r = []; for(let i = Math.min(0, n); i <= Math.max(0, n); i++) r.push(K(i, "dur")); return n < 0 ? r.reverse() : r; };
const MOLIAI = n => DURAI(n).map(lygiagreti);
const R1K = [K(0, "dur"), K(1, "dur"), K(-1, "dur"), K(0, "moll"), K(1, "moll"), K(-1, "moll")];
const DIEZ = DURAI(6).slice(1), BEM = DURAI(-6).slice(1), VISI_D = TON.filter(k => k.mode === "dur"), VISI_M = TON.filter(k => k.mode === "moll");
const MIN11 = VISI_M.filter(k => k.n <= 4);                                   /* be gis-moll ir dis-moll (jų harmoninėje gamoje – dvigubas diezas) */
const TSD_K = TON.filter(k => Math.abs(k.n) <= 4);
const PC_D = [0, -5, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5].map(n => K(n, "dur")), PC_M = [-3, 4, -1, -6, 1, -4, 3, -2, 5, 0, -5, 2].map(n => K(n, "moll"));
const modeB = k => k.mode === "dur" ? M.mazorine : M.minorine, modeBA = k => k.mode === "dur" ? M.mazorineA : M.minorineA;

function add(P, o){ P.push(Object.assign({ lyg: 1, w: 1 }, o)); }
const baz = (o, t) => Object.assign({ ui: "var", pos: 0, staff: null, sub: "", hint: "", garsas: null }, o, t);

/* ---- 14: alteracijos ženklai, pavadinimai, natų skaitymas ---- */
function bZenkl(P){
  const X = { tipas: "zenkl", rusis: 14, nauja: "diezbemol" };
  for(const l of [0, 1, 3, 4, 5]) add(P, Object.assign({ id: "z1:d" + l, kurk: r => baz(X, Object.assign({ q: fmt(U.z1d, { g: gs(N(l)) }), why: fmt(U.z1dW, { g: vard(N(l)), x: gs(N(l, 1)) }), hint: U.hZenkl }, varz(r, oN(N(l, 1)), [oN(N(l, -1)), oN(N(l + 1, 1)), oN(N(l + 1, -1)), oN(N(l))]))) }, X));
  for(const l of [6, 2, 5, 1, 4]) add(P, Object.assign({ id: "z1:b" + l, kurk: r => baz(X, Object.assign({ q: fmt(U.z1b, { g: gs(N(l)) }), why: fmt(l === 6 ? U.z1bWh : U.z1bW, { g: vard(N(l)), x: gs(N(l, -1)) }), hint: U.hZenkl }, varz(r, oN(N(l, -1)), [oN(N(l, 1)), oN(N(l - 1, -1)), oN(N(l - 1, 1)), oN(N(l)), oN(N(l + 1, -1))]))) }, X));
  const visi = []; for(let l = 0; l < 7; l++) visi.push(N(l)); for(const l of [0, 1, 3, 4, 5]) visi.push(N(l, 1)); for(const l of [6, 2, 5, 1, 4]) visi.push(N(l, -1));
  visi.forEach(n => {
    const kaim = [N(n.l, -n.a), N(n.l, n.a ? 0 : 1), N(n.l + 1, n.a), N(n.l - 1, n.a), N(n.l, n.a ? 0 : -1), N(6, 0), N(6, -1)];
    add(P, Object.assign({ id: "z2:" + vard(n), kurk: r => baz(X, Object.assign({ q: fmt(U.z2, { g: "<b>" + vard(n) + "</b>" }), why: fmt(n.l === 6 ? (n.a ? U.z2Wb : U.z2Wh) : U.z2W, { g: vard(n), s: skiem(n) }), hint: U.hPav }, varz(r, { t: skiem(n), v: skiem(n) }, kaim.map(x => ({ t: skiem(x), v: skiem(x) }))))) }, X));
    add(P, Object.assign({ id: "z3:" + vard(n), kurk: r => baz(X, Object.assign({ q: fmt(U.z3, { g: "<b>" + skiem(n) + "</b>" }), why: fmt(n.l === 6 ? (n.a ? U.z2Wb : U.z2Wh) : U.z2W, { g: vard(n), s: skiem(n) }), hint: U.hPav }, varz(r, { t: vard(n), v: vard(n) }, kaim.map(x => ({ t: vard(x), v: vard(x) }))))) }, X));
  });
  add(P, Object.assign({ id: "z4:d", kurk: () => baz(X, Object.assign({ q: U.z4d, why: U.z4W }, fiks(U.z4o, 0))) }, X));
  add(P, Object.assign({ id: "z4:b", kurk: () => baz(X, Object.assign({ q: U.z4b, why: U.z4W }, fiks(U.z4o, 1))) }, X));
}
function bSkait(P, clefs){
  for(const c of clefs) for(let p = -2; p <= 10; p++){ const n = isPoz(p, c), X = { tipas: "skait", rusis: 14, nauja: c === "f" ? "bosoraktas" : null };
    add(P, Object.assign({ id: "sk:" + c + ":" + p, kurk: r => baz(X, Object.assign({ q: U.skait, staff: { clef: c, n: 0, natos: [{ pos: p, kl: "acc" }] }, why: fmt(U.skaitW, { v: pozPav(p), r: M.raktas[c], g: gs(n) }), hint: c === "g" ? U.hSmuiko : U.hBoso }, varz(r, oN(N(n.l)), [1, 2, -1, -2, 3].map(d => oN(N(n.l + d)))))) }, X)); }
}
function bSkaitZ(P, keys, clefs){
  for(const k of keys) for(const c of clefs) for(let p = -2; p <= 10; p++){ const b = isPoz(p, c), z = zenklai(k.n).find(x => x.l === b.l), n = N(b.l, z ? z.a : 0), X = { tipas: "skaitZ", rusis: 14, lyg: 2, nauja: c === "f" ? "bosoraktas" : null };
    add(P, Object.assign({ id: "sz:" + c + ":" + k.n + ":" + p, kurk: r => baz(X, Object.assign({ pos: k.pos, q: U.skaitZ, staff: { clef: c, n: k.n, natos: [{ pos: p, kl: "acc" }] }, why: fmt(z ? U.skaitZW1 : U.skaitZW0, { z: skiem(z || n), g: gs(n), zz: zn(k.n) + ": " + zenklSk(k.n) }), hint: U.hSkaitZ }, varz(r, oN(n), [oN(N(n.l)), oN(N(n.l, k.n > 0 ? 1 : -1)), oN(N(n.l + 1)), oN(N(n.l - 1)), oN(N(n.l + 1, k.n > 0 ? 1 : -1)), oN(N(n.l + 2))]))) }, X)); }
}
/* ---- 8: laipsniai ---- */
function bLaips(P, keys, degs, lyg, beVII){
  const pav = (k, d) => d === 6 && k.mode === "moll" ? M.laipsPav[7] : M.laipsPav[d], opt = d => M.laipsOpt[d];
  for(const k of keys){ const dk = degs.filter(d => !(d === 6 && k.mode === "moll" && (beVII || !MIN11.includes(k))));
    for(const d of dk){ const g = gama(k, k.mode === "moll" && d === 6 ? "harm" : "nat"), X = { tipas: d === 3 ? "laips4" : "laips", rusis: 8, lyg: lyg || 1, nauja: d === 3 ? "tsd" : "laipsniai" };
      const why = fmt(U.laipsW, { t: tn(k), g: gamaTxt(g), l: laipsR(d), p: pav(k, d), x: gs(g[d]) });
      add(P, Object.assign({ id: "lp:" + k.pav + ":" + d, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.laipsF, { t: tn(k), p: pav(k, d) }), why, hint: U.hLaips }, varz(r, oN(g[d]), g.filter((x, i) => i !== d).map(oN)))) }, X));
      add(P, Object.assign({ id: "lr:" + k.pav + ":" + d, kurk: () => baz(X, Object.assign({ pos: k.pos, q: fmt(U.laipsR, { t: tn(k), g: "<b>" + gs(g[d]) + "</b>" }), why, hint: U.hLaips }, fiks(dk.map(opt), dk.indexOf(d)))) }, X)); } }
}
/* ---- 7: gamos ---- */
function bGamaT(P, keys, rus, clefs){
  for(const k of keys) for(const ru of rus) for(let i = 1; i <= 6; i++){ const X = { tipas: ru === "nat" ? "gamaT" : "gamaTm", rusis: ru === "nat" ? 7 : 10, lyg: 2, nauja: ru === "nat" ? (k.mode === "moll" && !R1K.includes(k) ? "lygiagrecios" : "tonacija") : "minororusys" };
    add(P, Object.assign({ id: "gt:" + k.pav + ":" + ru + ":" + i, kurk: r => { const c = pick(clefs, r), g = gamaOkt(k, ru, c), n = g[i];
      return baz(X, Object.assign({ pos: k.pos, q: fmt(U.gamaT[ru], { t: tn(k) }), sub: g.map((x, j) => j === i ? "＿" : vard(x)).join(", "), staff: { clef: c, n: 0, natos: g.map((x, j) => j === i ? { pos: poz(x, c), tuscia: 1 } : { pos: poz(x, c), a: x.a || null }) },
        why: (ru === "nat" ? aisk(k) : U.minW[ru]) + " " + fmt(U.gamaTW, { g: gamaTxt(g), l: laipsR(i), x: gs(n) }), hint: ru === "nat" ? U.hGama : U.hMin }, varz(r, oN(n), [oN(N(n.l)), oN(N(n.l, 1)), oN(N(n.l, -1)), oN(g[i - 1]), oN(g[i + 1])]))); } }, X)); }
}
function bGamaK(P, keys, clefs){
  const blog = n => (n.l === 2 || n.l === 6) && n.a === 1 || (n.l === 3 || n.l === 0) && n.a === -1;
  for(const k of keys){ const g0 = gama(k, "nat"); for(let i = 1; i <= 6; i++) for(const a of (g0[i].a ? [0] : [1, -1])){ const kl = N(g0[i].l, a); if(blog(kl)) continue; const X = { tipas: "gamaK", rusis: 7, lyg: 3, nauja: "tonacija" };
    add(P, Object.assign({ id: "gk:" + k.pav + ":" + i + ":" + a, kurk: r => { const c = pick(clefs, r), g = gamaOkt(k, "nat", c), rod = g.map((x, j) => j === i ? N(x.l, a, x.okt) : x), ki = shuffle([1, 2, 3, 4, 5, 6].filter(j => j !== i), r).slice(0, 3);
      return baz(X, Object.assign({ pos: k.pos, q: fmt(U.gamaK, { t: tn(k) }), sub: rod.map(vard).join(", "), staff: { clef: c, n: 0, natos: rod.map(x => ({ pos: poz(x, c), a: x.a || null })) },
        why: aisk(k) + " " + fmt(U.gamaKW, { l: laipsR(i), x: gs(g[i]), y: gs(kl) }), hint: U.hGama }, varz(r, oN(kl), ki.map(j => oN(g[j]))))); } }, X)); } }
}
/* ---- 3: kiek ir kurie ženklai, eilė ---- */
function bKiek(P, keys, lyg){
  for(const k of keys){ const X = { tipas: "kiek", rusis: 3, lyg: lyg || 1, nauja: k.mode === "moll" && !R1K.includes(k) ? "lygiagrecios" : R1K.includes(k) ? "pirmosios" : k.n > 0 ? "diezutaisykle" : "bemoliutaisykle" };
    add(P, Object.assign({ id: "kiek:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.kiek, { t: tn(k) }), why: aisk(k), whyStaff: { clef: "g", n: k.n }, hint: k.mode === "moll" ? U.hLyg : k.n > 0 ? U.hDiez : U.hBem }, varz(r, { t: zn(k.n), v: "n" + k.n }, [k.n + 1, k.n - 1, -k.n, k.n + 2, k.n - 2, -k.n + 1, -k.n - 1].filter(x => Math.abs(x) <= 7).map(x => ({ t: zn(x), v: "n" + x }))))) }, X)); }
}
function sarasas(n, nuo){ const z = []; for(let i = 0; i < Math.abs(n); i++) z.push(n > 0 ? lof(6 + i + (nuo || 0)) : lof(-2 - i - (nuo || 0))); return { t: z.map(x => M.skiem[x.l]).join(", "), s: zn(n), v: (n > 0 ? "d" : "b") + z.map(x => x.l).join("") }; }
function bKurie(P, keys, lyg){
  for(const k of keys){ if(!k.n) continue; const X = { tipas: "kurie", rusis: 3, lyg: lyg || 2, nauja: k.mode === "moll" && !R1K.includes(k) ? "lygiagrecios" : R1K.includes(k) ? "pirmosios" : k.n > 0 ? "diezueile" : "bemoliueile" }, s = Math.sign(k.n), a = Math.abs(k.n);
    add(P, Object.assign({ id: "kurie:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.kurie, { t: tn(k) }), why: aisk(k), whyStaff: { clef: "g", n: k.n }, hint: k.n > 0 ? U.hDiezE : U.hBemE }, varz(r, sarasas(k.n), [a > 1 && sarasas(s * (a - 1)), a < 7 && sarasas(s * (a + 1)), sarasas(-k.n), a < 6 && sarasas(k.n, 1), a < 5 && sarasas(k.n, 2), a > 2 && sarasas(s * (a - 2)), a === 1 && sarasas(-2)]))) }, X)); }
}
function bKuriT(P, keys, lyg){
  for(const k of keys){ const X = { tipas: "kuriT", rusis: 2, lyg: lyg || 2, nauja: k.mode === "moll" && !R1K.includes(k) ? "lygiagrecios" : R1K.includes(k) ? "pirmosios" : k.n > 0 ? "diezutaisykle" : "bemoliutaisykle" };
    add(P, Object.assign({ id: "kuriT:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(k.n ? U.kuriT : U.kuriT0, { m: modeB(k), z: zn(k.n, "acc") }), why: aisk(k), whyStaff: { clef: "g", n: k.n }, hint: k.mode === "moll" ? U.hLyg : k.n > 0 ? U.hDiez : U.hBem }, varz(r, oT(k), panasios(k)))) }, X)); }
}
function bEile(P, t){
  const s = t === "d" ? 1 : -1, z = zenklai(7 * s), X = { tipas: "eile", rusis: 3, nauja: t === "d" ? "diezueile" : "bemoliueile" }, zo = n => ({ t: M.skiem[n.l], s: vard(n), v: vard(n) }), W = fmt(U.eileW, { z: M.zn[t].Gen, e: z.map(x => M.skiem[x.l]).join(" – ") }), H = t === "d" ? U.hDiezE : U.hBemE;
  for(let i = 0; i < 7; i++){
    add(P, Object.assign({ id: "e1:" + t + i, kurk: r => baz(X, Object.assign({ q: fmt(U.e1, { z: M.zn[t].nom[0], k: M.kelintas[i] }), why: W, hint: H }, varz(r, zo(z[i]), z.map(zo)))) }, X));
    add(P, Object.assign({ id: "e5:" + t + i, kurk: r => baz(X, Object.assign({ q: fmt(U.e5, { z: M.zn[t].gen, g: "<b>" + M.skiem[z[i].l] + "</b>" }), why: W, hint: H }, varz(r, { t: M.kelintas[i], v: "k" + i }, [0, 1, 2, 3, 4, 5, 6].map(j => ({ t: M.kelintas[j], v: "k" + j }))))) }, X));
    if(i < 6) add(P, Object.assign({ id: "e2:" + t + i, kurk: r => baz(X, Object.assign({ q: fmt(U.e2, { z: M.zn[t].nom[0], g: "<b>" + M.skiem[z[i].l] + "</b>" }), why: W, hint: H }, varz(r, zo(z[i + 1]), z.filter((x, j) => j !== i).map(zo)))) }, X));
    if(i < 6){ const a = K(i * s, "dur"), b = K((i + 1) * s, "dur"), X2 = Object.assign({}, X, { lyg: 2, nauja: t === "d" ? "kvintaaukstyn" : "kvintazemyn" });
      add(P, Object.assign({ id: "e4:" + t + i, kurk: r => baz(X2, Object.assign({ pos: b.pos, q: fmt(U.e4[t], { a: tn(a), b: tn(b) }), why: fmt(U.e4W[t], { a: tn(a), b: tn(b), za: zn(a.n), zb: zn(b.n), x: gs(z[i]) }), hint: H }, varz(r, zo(z[i]), z.map(zo)))) }, X2)); }
  }
  const e = z.map(x => M.skiem[x.l]), sek = a => ({ t: a.join(" – "), v: a.join("") });
  add(P, Object.assign({ id: "e3:" + t, kurk: r => baz(X, Object.assign({ q: fmt(U.e3, { z: M.zn[t].gen }), why: W, hint: H }, varz(r, sek(e), [sek(e.slice().reverse()), sek(e.slice(1).concat(e[0])), sek([e[1], e[0]].concat(e.slice(2))), sek(M.skiem)]))) }, X));
}
function bYra(P, t){
  const s = t === "d" ? 1 : -1, z = zenklai(7 * s), X = { tipas: "yra", rusis: 3, lyg: 2, nauja: t === "d" ? "diezueile" : "bemoliueile" }, zo = n => ({ t: M.skiem[n.l], s: vard(n), v: vard(n) });
  for(let n = 1; n <= 6; n++){ const k = K(n * s, "dur"), W = aisk(k);
    if(n <= 5) for(let i = 0; i < n; i++) add(P, Object.assign({ id: "yra:" + k.pav + ":" + i, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.yra, { z: M.zn[t].gen, t: tn(k) }), why: W, whyStaff: { clef: "g", n: k.n }, hint: t === "d" ? U.hDiez : U.hBem }, varz(r, zo(z[i]), z.slice(n).map(zo)))) }, X));
    if(n >= 2) for(let i = n; i < 7; i++) add(P, Object.assign({ id: "nera:" + k.pav + ":" + i, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.nera, { z: M.zn[t].gen, t: tn(k) }), why: W, whyStaff: { clef: "g", n: k.n }, hint: t === "d" ? U.hDiez : U.hBem }, varz(r, zo(z[i]), z.slice(0, n).map(zo)))) }, X)); }
}
function bSudekN(P, t, clefs){
  const s = t === "d" ? 1 : -1, X = { tipas: "sudek", rusis: 4, lyg: 2, nauja: "sudek" };
  for(const c of clefs) for(let n = 1; n <= 7; n++) add(P, Object.assign({ id: "sudN:" + c + ":" + n * s, kurk: () => baz(X, { ui: "penkl", pos: ((n * s % 12) + 12) % 12, q: fmt(U.sudekN, { z: zn(n * s, "acc") }), sub: U.sudekS, penkl: { clef: c, n: n * s }, why: fmt(U.eileW, { z: M.zn[t].Gen, e: zenklSk(7 * s).split(", ").join(" – ") }) + " " + fmt(U.sudekW, { s: zenklSk(n * s) }), whyStaff: { clef: c, n: n * s }, hint: t === "d" ? U.hDiezE : U.hBemE }) }, X));
}
function bTais(P, t){
  if(t === "d") for(const k of DIEZ){ const p = zenklai(k.n).pop(), X = { tipas: "tais", rusis: 2, lyg: 2, nauja: "diezutaisykle" };
    add(P, Object.assign({ id: "t1:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.t1d, { g: "<b>" + gs(p) + "</b>" }), why: aisk(k), whyStaff: { clef: "g", n: k.n }, hint: U.hDiez }, varz(r, oT(k), panasios(k).concat([oT(TON.find(x => x.mode === "dur" && x.t.l === p.l && x.n >= 0))])))) }, X));
    add(P, Object.assign({ id: "t2:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.t2d, { t: tn(k) }), why: aisk(k), whyStaff: { clef: "g", n: k.n }, hint: U.hDiez }, varz(r, oN(p), zenklai(7).map(oN)))) }, X)); }
  else { for(const k of BEM.slice(1)){ const z = zenklai(k.n), p = z[z.length - 2], X = { tipas: "tais", rusis: 2, lyg: 2, nauja: "bemoliutaisykle" };
    add(P, Object.assign({ id: "t1:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.t1b, { g: "<b>" + gs(p) + "</b>" }), why: aisk(k), whyStaff: { clef: "g", n: k.n }, hint: U.hBem }, varz(r, oT(k), panasios(k)))) }, X));
    add(P, Object.assign({ id: "t2:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.t2b, { t: tn(k) }), why: aisk(k), whyStaff: { clef: "g", n: k.n }, hint: U.hBem }, varz(r, oN(p), zenklai(-7).map(oN)))) }, X)); }
    const F = K(-1, "dur"), X = { tipas: "tais", rusis: 2, nauja: "bemoliutaisykle" }; add(P, Object.assign({ id: "t3:F", kurk: r => baz(X, Object.assign({ pos: F.pos, q: U.t3b, why: aisk(F), whyStaff: { clef: "g", n: -1 }, hint: U.hBem }, varz(r, oT(F), panasios(F)))) }, X)); }
}
function bKvinta(P, dir){
  const X = { tipas: "kvinta", rusis: 14, lyg: 2, nauja: dir > 0 ? "kvintaaukstyn" : "kvintazemyn" };
  for(let l = 0; l < 7; l++){ const a = N(l), b = lof(lofOf(a) + dir); add(P, Object.assign({ id: "kv:" + dir + ":" + l, kurk: r => baz(X, Object.assign({ q: fmt(dir > 0 ? U.kvA : U.kvZ, { g: "<b>" + gs(a) + "</b>" }), why: fmt(U.kvW, { a: gs(a), b: gs(b), k: dir > 0 ? U.aukstyn : U.zemyn }), hint: U.hKvinta }, varz(r, oN(b), [oN(lof(lofOf(a) - dir)), oN(N(b.l)), oN(N(b.l + 1)), oN(N(b.l - 1)), oN(N(b.l, 1)), oN(N(b.l, -1))]))) }, X)); }
}
/* ---- 2: kokia tonacija (penklinė) ---- */
function bKokia(P, keys, clefs, lyg){
  for(const k of keys) for(const c of clefs){ const X = { tipas: "kokia", rusis: 2, lyg: lyg || 1, nauja: c === "f" ? "bosoraktas" : k.mode === "moll" && !R1K.includes(k) ? "lygiagrecios" : R1K.includes(k) ? "pirmosios" : k.n > 0 ? "diezutaisykle" : "bemoliutaisykle" };
    add(P, Object.assign({ id: "kokia:" + c + ":" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.kokia, { m: modeB(k) }), staff: { clef: c, n: k.n }, why: aisk(k), hint: k.mode === "moll" ? U.hLyg : k.n > 0 ? U.hDiez : k.n < 0 ? U.hBem : U.hPirm }, varz(r, oT(k), panasios(k)))) }, X)); }
}
/* ---- 4: sudėk ženklus ---- */
function bSudek(P, keys, clefs, lyg){
  for(const k of keys) for(const c of clefs){ if(!k.n) continue; const X = { tipas: "sudek", rusis: 4, lyg: lyg || 2, nauja: "sudek" };
    add(P, Object.assign({ id: "sud:" + c + ":" + k.pav, kurk: () => baz(X, { ui: "penkl", pos: k.pos, q: fmt(U.sudek, { t: tn(k) }), sub: U.sudekS, penkl: { clef: c, n: k.n }, why: aisk(k) + " " + fmt(U.sudekW, { s: zenklSk(k.n) }), whyStaff: { clef: c, n: k.n }, hint: (k.n > 0 ? U.hDiezE : U.hBemE) + " " + (k.mode === "moll" ? U.hLyg : k.n > 0 ? U.hDiez : U.hBem) }) }, X)); }
}
/* ---- 1: plauk į tonaciją ---- */
function bPlauk(P, keys, formos, o){
  o = o || {};
  for(const k of keys) for(const f of formos){ const rod = o.rod || (k.mode === "dur" ? "dur" : "moll"), X = { tipas: "plauk" + f, rusis: 1, lyg: o.lyg || 1, nauja: o.nauja || "ratas" }, S = { ui: "sala", pos: k.pos, sala: { pos: k.pos, rod: f === "V" ? (o.rodV || "abu") : rod }, tikslas: k, whyStaff: { clef: "g", n: k.n }, why: aisk(k), hint: k.mode === "moll" ? U.hLyg : k.n > 0 ? U.hDiez : k.n < 0 ? U.hBem : U.hPirm };
    if(f === "V") add(P, Object.assign({ id: "plV:" + k.pav, kurk: () => baz(X, Object.assign({ q: fmt(U.plV, { t: tn(k) }), sub: k.sk }, S, { why: fmt(U.plVW, { t: tn(k) }) + " " + aisk(k) })) }, X));
    if(f === "Z") add(P, Object.assign({ id: "plZ:" + k.pav, kurk: () => baz(X, Object.assign({ q: fmt(k.n ? U.plZ : U.plZ0, { m: modeBA(k), z: zn(k.n, "acc") }) }, S)) }, X));
    if(f === "P") for(const c of (o.clefs || ["g"])) add(P, Object.assign({ id: "plP:" + c + ":" + k.pav, kurk: () => baz(X, Object.assign({ q: fmt(U.plP, { m: modeBA(k) }), staff: { clef: c, n: k.n } }, S)) }, X));
    if(f === "T" && k.mode === "dur" && (k.n > 0 || k.n < -1)){ const z = zenklai(k.n), p = k.n > 0 ? z[z.length - 1] : z[z.length - 2]; add(P, Object.assign({ id: "plT:" + k.pav, kurk: () => baz(X, Object.assign({ q: fmt(k.n > 0 ? U.plTd : U.plTb, { g: gs(p) }) }, S)) }, X)); }
    if(f === "K"){ const s = k.n > 0 || o.dir > 0 ? 1 : -1, a = K(k.n - s, k.mode); if(!a || !k.n && !o.dir) continue; const X2 = Object.assign({}, X, { nauja: s > 0 ? "kvintaaukstyn" : "kvintazemyn" });
      add(P, Object.assign({ id: "plK:" + s + ":" + k.pav, kurk: () => baz(X2, Object.assign({ q: fmt(s > 0 ? U.plKa : U.plKz, { t: tn(a) }) }, S, { why: fmt(s > 0 ? U.plKaW : U.plKzW, { a: tn(a), b: tn(k), za: zn(a.n), zb: zn(k.n) }) })) }, X2)); }
  }
}
/* ---- 5: lygiagrečios ---- */
function bLyg(P){
  for(const k of TON){ const l = lygiagreti(k), X = { tipas: "lyg", rusis: 5, lyg: 1, nauja: "lygiagrecios" }, W = fmt(k.mode === "dur" ? U.lygWd : U.lygWm, { a: tn(k), b: tn(l), z: zn(k.n) });
    add(P, Object.assign({ id: "lyg:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.lyg, { t: tn(k) }), why: W, whyStaff: { clef: "g", n: k.n }, hint: U.hLyg }, varz(r, oT(l), panasios(l, l.mode, 4).concat([oT(vienvTonika(k))])))) }, X));
    if(k.mode === "dur") add(P, Object.assign({ id: "lygP:" + k.pav, kurk: r => { const pora = x => ({ t: k.pav + " " + U.ir + " " + x.pav, v: x.pav }); return baz(X, Object.assign({ pos: k.pos, q: U.lygP, why: W, whyStaff: { clef: "g", n: k.n }, hint: U.hLyg }, varz(r, pora(l), VISI_M.filter(x => !lygios(x, l) && Math.abs(x.n - k.n) <= 4).map(pora).concat([vienvTonika(k) && pora(vienvTonika(k))])))); } }, X)); }
}
/* ---- 10: minoro rūšys ---- */
function bMin(P){
  const X = { tipas: "min", rusis: 10, lyg: 2, nauja: "minororusys" };
  for(const k of MIN11){ const g = gama(k, "nat"), h = gama(k, "harm"), m = gama(k, "mel"), kel = n => N(n.l, n.a + 1);
    add(P, Object.assign({ id: "minH:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.minH, { t: tn(k) }), why: fmt(U.minHW, { t: tn(k), g: gamaTxt(h), a: gs(g[6]), b: gs(h[6]) }), hint: U.hMin }, varz(r, oN(h[6]), [oN(m[5]), oN(kel(g[3])), oN(kel(g[2])), oN(g[6]), oN(kel(g[4]))].filter(x => x.t.indexOf("isis") < 0)))) }, X));
    add(P, Object.assign({ id: "minM:" + k.pav, kurk: r => { const o2 = (a, b) => ({ t: vard(a) + ", " + vard(b), s: skiem(a) + ", " + skiem(b), v: vard(a) + vard(b) }); return baz(X, Object.assign({ pos: k.pos, q: fmt(U.minM, { t: tn(k) }), why: fmt(U.minMW, { t: tn(k), g: gamaTxt(m), a: gs(m[5]), b: gs(m[6]) }), hint: U.hMin }, varz(r, o2(m[5], m[6]), [o2(g[5], h[6]), o2(m[5], g[6]), o2(kel(g[2]), h[6]), o2(kel(g[3]), h[6]), o2(kel(g[3]), m[5])].filter(x => x.t.indexOf("isis") < 0)))); } }, X));
    ["nat", "harm", "mel"].forEach((ru, ri) => add(P, Object.assign({ id: "minR:" + k.pav + ":" + ru, kurk: r => { const c = "g", go = gamaOkt(k, ru, c), zz = zenklai(k.n);
      const natos = go.map((x, j) => { const sig = zz.find(q => q.l === x.l), sa = sig ? sig.a : 0; return { pos: poz(x, c), a: x.a !== sa ? (x.a === 0 ? "n" : x.a) : null, kl: x.a !== sa ? "acc" : "" }; });
      return baz(X, Object.assign({ pos: k.pos, q: fmt(U.minR, { t: tn(k) }), sub: go.map(vard).join(", "), staff: { clef: c, n: k.n, natos }, garsas: { tip: "sek", natos: go.map(midi), tr: 0.3 }, why: U.minRW[ru] + " " + fmt(U.gamaS, { g: gamaTxt(go) }), hint: U.hMin }, fiks(U.minO, ri))); } }, X)));
  }
  add(P, Object.assign({ id: "minL:h", kurk: () => baz(X, Object.assign({ q: U.minLh, why: U.minW.harm, hint: U.hMin }, fiks(U.minLo, 1))) }, X));
  add(P, Object.assign({ id: "minL:m", kurk: () => baz(X, Object.assign({ q: U.minLm, why: U.minW.mel, hint: U.hMin }, fiks(U.minLo, 2))) }, X));
  add(P, Object.assign({ id: "minL:n", kurk: () => baz(X, Object.assign({ q: U.minLn, why: U.minW.mel, hint: U.hMin }, fiks(U.minO, 0))) }, X));
}
/* ---- 11: iš klausos ---- */
const MEL = [[1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [1, 3, 5, 3, 1], [3, 2, 1, 2, 3, 1], [1, 3, 2, 1], [5, 3, 4, 2, 1], [1, 5, 6, 5, 3, 1], [3, 4, 5, 3, 1], [8, 6, 5, 3, 1], [1, 2, 3, 5, 3, 1], [5, 6, 5, 3, 2, 1], [3, 1, 3, 5, 8]];
function tonMidi(k, lo){ let m = 60 + pc(k.t); while(m > (lo || 55) + 11) m -= 12; while(m < (lo || 55)) m += 12; return m; }
function gamaMidi(k, ru, lo){ const g = gama(k, ru), t = tonMidi(k, lo), p0 = pc(g[0]); return g.map(n => t + ((pc(n) - p0 + 12) % 12)).concat([t + 12]); }
function bKlMm(P, formos){
  const X = { tipas: "klMm", rusis: 11, lyg: 1, nauja: "klausaMm" }, O = k => fiks(U.mmO, k.mode === "dur" ? 0 : 1);
  for(let p = 0; p < 12; p++) for(const k of [PC_D[p], PC_M[p]]){
    if(formos.includes("a")) for(let inv = 0; inv < 3; inv++) add(P, Object.assign({ id: "kla:" + k.pav + ":" + inv, kurk: () => { const t = tonMidi(k, 53), a = akordas(k, "T"), d = a.map(n => (pc(n) - pc(a[0]) + 12) % 12), v = [t + d[0], t + d[1], t + d[2]]; for(let i = 0; i < inv; i++) v.push(v.shift() + 12);
      return baz(X, Object.assign({ ui: "var", pos: k.pos, q: U.klA, sub: U.klS, garsas: { tip: "akordai", ak: [[t - 12].concat(v)], arp: 1 }, why: fmt(U.klAW[k.mode], { t: tn(k), a: a.map(vard).join(" – ") }), hint: U.hMm }, O(k))); } }, X));
    if(formos.includes("g")) for(const ru of (k.mode === "dur" ? ["nat"] : formos.includes("h") ? ["nat", "harm"] : ["nat"])) add(P, Object.assign({ id: "klg:" + k.pav + ":" + ru, lyg: ru === "harm" ? 2 : 1, kurk: () => baz(X, Object.assign({ pos: k.pos, q: U.klG, sub: U.klS, garsas: { tip: "sek", natos: gamaMidi(k, ru), tr: 0.3 }, why: fmt(U.klGW[k.mode], { t: tn(k), g: gamaTxt(gama(k, ru)) }), hint: U.hMm }, O(k))) }, X));
    if(formos.includes("m")) MEL.forEach((pt, mi) => add(P, Object.assign({ id: "klm:" + k.pav + ":" + mi, lyg: 2, kurk: () => { const g = gamaMidi(k, "nat", 57); return baz(X, Object.assign({ pos: k.pos, q: U.klM, sub: U.klS, garsas: { tip: "sek", natos: pt.map(d => g[d - 1]), tr: 0.36, pask: 1 }, why: fmt(U.klMW[k.mode], { t: tn(k) }), hint: U.hMm }, O(k))); } }, X)));
  }
}
function bKlMin(P){
  const X = { tipas: "klMin", rusis: 11, lyg: 3, nauja: "minororusys" };
  for(const k of PC_M) ["nat", "harm", "mel"].forEach((ru, ri) => add(P, Object.assign({ id: "kln:" + k.pav + ":" + ru, kurk: () => baz(X, Object.assign({ pos: k.pos, q: U.klN, sub: U.klS, garsas: { tip: "sek", natos: gamaMidi(k, ru), tr: 0.34 }, why: U.minRW[ru], hint: U.hMin }, fiks(U.minO, ri))) }, X)));
}
/* keturbalsės kadencijos: bosas – pagrindinis garsas, trys viršutiniai balsai artima padėtimi, sklandus balsų vedimas (Viterbi per visus išdėstymus) */
const KAD = { aut: [0, 3, 4, 0], plag: [0, 5, 3, 0], pus: [0, 5, 3, 4], vyl: [0, 3, 4, 5] }, KAD_T = ["aut", "plag", "pus", "vyl"];
function kadencija(k, tip){
  const g = gama(k, k.mode === "moll" ? "harm" : "nat"), seq = KAD[tip], ton0 = pc(g[0]), ved = pc(g[6]);
  const ak = seq.map(d => ({ d, r: pc(g[d]), t: pc(g[(d + 2) % 7]), f: pc(g[(d + 4) % 7]) }));
  const bosai = a => { const r = []; for(let m = 36 + a.r; m <= 55; m += 12) r.push(m); return r; };
  function kand(a, i){
    const r = [], vyl = i > 0 && ak[i - 1].d === 4 && a.d === 5, tones = [a.r, a.t, a.f];
    for(let v1 = 52; v1 <= 72; v1++) for(let v2 = v1 + 1; v2 <= v1 + 11; v2++) for(let v3 = v2 + 1; v3 <= Math.min(v1 + 12, 79); v3++){
      const p = [v1 % 12, v2 % 12, v3 % 12]; if(!p.every(x => tones.includes(x))) continue; if(!p.includes(a.t) || !p.includes(a.f)) continue;
      const nt = p.filter(x => x === a.t).length, nf = p.filter(x => x === a.f).length; let c = Math.abs((v1 + v3) / 2 - 65) * 0.9;
      if(nt === 2){ if(!vyl) continue; } else if(vyl) c += 60; if(nf === 2) c += 12; if(a.d === 4 && nt > 1) continue;
      if(i === seq.length - 1 && a.d === 0 && v3 % 12 === ton0) c -= 5;
      for(const b of bosai(a)){ if(v1 - b < 3) continue; r.push({ v: [b, v1, v2, v3], c: c + (b < 41 || b > 53 ? 3 : 0) }); }
    }
    return r;
  }
  function per(A, B, i){
    let c = 0; const a = ak[i - 1], b = ak[i];
    for(let j = 1; j < 4; j++){ const d = B.v[j] - A.v[j]; c += Math.abs(d); if(Math.abs(d) > 5) c += 1000; if(a.d === 4 && A.v[j] % 12 === ved && (b.d === 0 || b.d === 5) && d !== 1) c += 80; if(Math.abs(d) === 3 && k.mode === "moll" && (A.v[j] % 12 === ved || B.v[j] % 12 === ved)) c += 200; }
    for(let x = 0; x < 4; x++) for(let y = x + 1; y < 4; y++){ const i1 = (A.v[y] - A.v[x]) % 12, i2 = (B.v[y] - B.v[x]) % 12, dx = B.v[x] - A.v[x], dy = B.v[y] - A.v[y]; if(i1 === i2 && (i1 === 0 || i1 === 7) && dx !== 0 && dy !== 0) c += 1000; }
    const db = B.v[0] - A.v[0]; c += Math.abs(db) * 0.5; if(Math.abs(db) > 7) c += 40; if(Math.abs(db) === 6) c += 40;
    if(db && [1, 2, 3].every(j => Math.sign(B.v[j] - A.v[j]) === Math.sign(db))) c += 25;
    return c;
  }
  let prev = kand(ak[0], 0).map(x => ({ x, c: x.c, kel: [x.v] }));
  for(let i = 1; i < seq.length; i++){ const cur = kand(ak[i], i).map(x => { let best = null; for(const p of prev){ const c = p.c + per(p.x, x, i) + x.c; if(!best || c < best.c) best = { x, c, kel: p.kel.concat([x.v]) }; } return best; }); prev = cur; }
  const b = prev.reduce((a, x) => x.c < a.c ? x : a);
  return { ak: b.kel, kaina: b.c, laipsniai: seq, tip };
}
function bKlKad(P){
  const X = { tipas: "klKad", rusis: 11, lyg: 3, nauja: "kadencijos" };
  for(let p = 0; p < 12; p++) for(const k of [PC_D[p], PC_M[p]]) KAD_T.forEach((tip, ti) => add(P, Object.assign({ id: "klk:" + k.pav + ":" + tip, kurk: () => baz(X, Object.assign({ pos: k.pos, q: U.klK, sub: U.klS, garsas: { tip: "akordai", ak: kadencija(k, tip).ak, tr: 0.95 }, why: U.kadW[tip], hint: U.hKad }, fiks(U.kadO, ti))) }, X)));
}
/* ---- 9: T, S, D akordai ---- */
function bAkord(P, keys){
  const fp = (k, f) => M.fn[k.mode][f], fo = k => ["T", "S", "D"].map(f => M.fnO[k.mode][f]);
  for(const k of keys) ["T", "S", "D"].forEach((f, fi) => { const a = akordas(k, f), X = { tipas: "akord", rusis: 9, lyg: 2, nauja: "tsd" }, g = gama(k, "nat");
    const W = fmt(U.akW, { t: tn(k), f: fp(k, f), l: laipsR([0, 3, 4][fi]), a: a.map(vard).join(" – ") }) + (f === "D" && k.mode === "moll" ? " " + fmt(U.akWm, { x: gs(a[1]) }) : "");
    const kiti = ["T", "S", "D", "VI"].filter(x => x !== f).map(x => oNN(akordas(k, x))).concat([oNN([g[1], g[3], g[5]]), oNN([g[2], g[4], g[6]]), f === "D" && k.mode === "moll" ? oNN([g[4], g[6], g[1]]) : null, oNN(akordas(lygiagreti(k), f))]);
    add(P, Object.assign({ id: "ak1:" + k.pav + ":" + f, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.ak1, { t: tn(k), f: fp(k, f) }), why: W, hint: U.hTSD }, varz(r, oNN(a), kiti))) }, X));
    add(P, Object.assign({ id: "ak2:" + k.pav + ":" + f, kurk: () => baz(X, Object.assign({ pos: k.pos, q: fmt(U.ak2, { t: tn(k), a: "<b>" + a.map(vard).join(" – ") + "</b>" }), sub: a.map(skiem).join(" – "), why: W, hint: U.hTSD }, fiks(fo(k), fi))) }, X));
    for(const c of ["g", "f"]){ const X3 = Object.assign({}, X, { lyg: 3 }); add(P, Object.assign({ id: "ak3:" + c + ":" + k.pav + ":" + f, kurk: () => { const ao = akordasOkt(k, f, c), zz = zenklai(k.n); return baz(X3, Object.assign({ pos: k.pos, q: fmt(U.ak3, { t: tn(k) }), staff: { clef: c, n: k.n, akordas: 1, natos: ao.map(x => { const sig = zz.find(q => q.l === x.l), sa = sig ? sig.a : 0; return { pos: poz(x, c), a: x.a !== sa ? (x.a === 0 ? "n" : x.a) : null }; }) }, garsas: { tip: "akordai", ak: [ao.map(midi)], arp: 1 }, why: W, hint: U.hTSD }, fiks(fo(k), fi))); } }, X3)); }
  });
  const X = { tipas: "akord", rusis: 9, lyg: 1, nauja: "tsd" }; ["T", "S", "D"].forEach((f, fi) => add(P, Object.assign({ id: "ak4:" + f, kurk: () => baz(X, Object.assign({ q: fmt(U.ak4, { f: M.fn.dur[f] }), why: U.ak4W, hint: U.hTSD }, fiks(U.ak4o, fi))) }, X)));
}
/* ---- 6: dominantės ir subdominantės tonacija ---- */
function bDomSub(P){
  for(const k of TON) for(const d of [1, -1]){ const b = d > 0 ? domTon(k) : subTon(k); if(!b) continue; const X = { tipas: "domsub", rusis: 6, lyg: 2, nauja: "domsub" }, fpav = d > 0 ? U.domP : U.subP, W = fmt(d > 0 ? U.domW : U.subW, { a: tn(k), b: tn(b), za: zn(k.n), zb: zn(b.n), g: gs(b.t) }), kt = d > 0 ? subTon(k) : domTon(k);
    const cand = panasios(b, b.mode, 2).concat([oT(lygiagreti(k)), oT(lygiagreti(b))]).filter(x => x && x.v !== k.pav).concat(kt && !lygios(kt, b) ? [oT(kt), oT(kt)] : []);
    add(P, Object.assign({ id: "ds:" + d + ":" + k.pav, kurk: r => baz(X, Object.assign({ pos: b.pos, q: fmt(U.ds, { t: tn(k), f: fpav }), why: W, hint: U.hDomSub }, varz(r, oT(b), cand))) }, X));
    add(P, Object.assign({ id: "dsR:" + d + ":" + b.pav, kurk: r => baz(X, Object.assign({ lyg: 3, pos: k.pos, q: fmt(U.dsR, { t: tn(b), f: fpav }), why: W, hint: U.hDomSub }, varz(r, oT(k), panasios(k, k.mode, 3).filter(x => !lygios(TPAV[x.v], b))))) }, X));
    const X2 = Object.assign({}, X, { tipas: "plaukDS", rusis: 1 }); add(P, Object.assign({ id: "plDS:" + d + ":" + k.pav, kurk: () => baz(X2, { ui: "sala", pos: b.pos, sala: { pos: b.pos, rod: k.mode }, tikslas: b, q: fmt(U.plDS, { t: tn(k), f: fpav }), why: W, whyStaff: { clef: "g", n: b.n }, hint: U.hDomSub }) }, X2)); }
}
/* ---- kadencijų teorija ---- */
function bKad(P, keys){
  const X = { tipas: "kad", rusis: 9, lyg: 2, nauja: "kadencijos" };
  KAD_T.forEach((tip, ti) => { add(P, Object.assign({ id: "k1:" + tip, kurk: () => baz(X, Object.assign({ q: fmt(U.k1, { a: "<b>" + U.kadA[ti] + "</b>" }), why: U.kadW[tip], hint: U.hKad }, fiks(U.kadO, ti))) }, X));
    add(P, Object.assign({ id: "k2:" + tip, kurk: () => baz(X, Object.assign({ q: fmt(U.k2, { k: "<b>" + U.kadO[ti].toLowerCase() + "</b>" }), why: U.kadW[tip], hint: U.hKad }, fiks(U.kadA, ti))) }, X)); });
  for(const k of keys) KAD_T.forEach((tip, ti) => { const f = ["D", "S", "D", "VI"][ti], a = akordas(k, f), X3 = Object.assign({}, X, { lyg: 3 });
    add(P, Object.assign({ id: "k3:" + k.pav + ":" + tip, kurk: r => baz(X3, Object.assign({ pos: k.pos, q: fmt(U.k3[tip], { t: tn(k) }), garsas: { tip: "akordai", ak: kadencija(k, tip).ak, tr: 0.95 }, why: U.kadW[tip] + " " + fmt(U.k3W[tip], { a: a.map(vard).join(" – ") }), hint: U.hKad }, varz(r, oNN(a), ["T", "S", "D", "VI"].map(x => oNN(akordas(k, x))).concat([oNN(akordas(lygiagreti(k), "D"))])))) }, X3)); });
}
/* ---- giminingos, moduliacija, enharmonija, ratas ---- */
function bGim(P){
  const X = { tipas: "gim", rusis: 15, lyg: 2, nauja: "giminingos" };
  for(const k of TON.filter(x => Math.abs(x.n) <= 5)){ const G = giminingos(k), ne = TON.filter(x => !lygios(x, k) && !G.some(g => lygios(g, x)) && !(enh(k) && lygios(x, enh(k)))), W = fmt(U.gimW, { t: tn(k), g: G.map(x => x.pav).join(", ") });
    for(const g of G) add(P, Object.assign({ id: "gim:" + k.pav + ":" + g.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.gim, { t: tn(k) }), why: W, hint: U.hGim }, varz(r, oT(g), ne.filter(x => Math.abs(x.n - k.n) <= 4 && !G.some(q => enh(q) && lygios(enh(q), x))).map(oT)))) }, X));
    const art = ne.filter(x => { const d = Math.abs(x.n - k.n); return d >= 2 && d <= 3 || d === 0; }); art.forEach(x => add(P, Object.assign({ id: "gimN:" + k.pav + ":" + x.pav, lyg: 3, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.gimN, { t: tn(k) }), why: W, hint: U.hGim }, varz(r, oT(x), G.map(oT)))) }, X)));
  }
}
const ZING = { D: domTon, S: subTon, L: lygiagreti };
function bMod(P){
  const X = { tipas: "mod", rusis: 13, lyg: 3, nauja: "moduliacija" };
  for(const k of TON){
    for(const ab of ["DD", "DL", "SS", "SL", "LD", "LS"]){ const a = ZING[ab[0]](k), b = a && ZING[ab[1]](a); if(!b) continue;
      const q = fmt(U.mod, { t: tn(k), a: U.modZ[ab[0]], b: U.modZ2[ab[1]] }), W = fmt(U.modW, { t: tn(k), a: tn(a), b: tn(b), fa: U.modP[ab[0]], fb: U.modP[ab[1]] }), kiti = ["DD", "DL", "SS", "SL", "LD", "LS", "D", "S", "L"].map(x => { let y = k; for(const ch of x) y = y && ZING[ch](y); return y; }).filter(y => y && !lygios(y, b)).map(oT);
      add(P, Object.assign({ id: "mod:" + k.pav + ":" + ab, kurk: r => baz(X, Object.assign({ pos: b.pos, q, why: W, hint: U.hMod }, varz(r, oT(b), kiti))) }, X));
      add(P, Object.assign({ id: "modS:" + k.pav + ":" + ab, kurk: () => baz(X, { ui: "sala", pos: b.pos, sala: { pos: b.pos, rod: b.mode }, tikslas: b, q, why: W, whyStaff: { clef: "g", n: b.n }, hint: U.hMod }) }, X)); }
    ["D", "S", "L"].forEach((z, zi) => { const b = ZING[z](k); if(!b) return; const X1 = Object.assign({}, X, { lyg: 2 }); add(P, Object.assign({ id: "mod1:" + k.pav + ":" + z, kurk: () => baz(X1, Object.assign({ pos: b.pos, q: fmt(U.mod1, { a: tn(k), b: tn(b) }), why: fmt(U.mod1W[z], { a: tn(k), b: tn(b), za: zn(k.n), zb: zn(b.n) }), hint: U.hMod }, fiks(U.mod1O, zi))) }, X1)); });
  }
}
function bEnh(P){
  const X = { tipas: "enh", rusis: 12, lyg: 2, nauja: "enharmonines" };
  for(const k of TON){ const e = enh(k); if(!e) continue; const W = fmt(U.enhW, { a: tn(k), b: tn(e), za: zn(k.n), zb: zn(e.n) });
    add(P, Object.assign({ id: "en1:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.en1, { t: tn(k) }), why: W, hint: U.hEnh }, varz(r, oT(e), panasios(k, k.mode, 2).concat(TON.filter(x => x.mode === k.mode && Math.abs(x.n) >= 4 && !lygios(x, k)).map(oT))))) }, X));
    add(P, Object.assign({ id: "en4:" + k.pav, kurk: r => { const pora = x => ({ t: k.pav + " " + U.ir + " " + x.pav, v: x.pav }); return baz(X, Object.assign({ pos: k.pos, q: U.en4, why: W, hint: U.hEnh }, varz(r, pora(e), [lygiagreti(k), domTon(k), subTon(k), vienvTonika(k), K(k.n > 0 ? 5 : -5, k.mode)].filter(x => x && !lygios(x, k)).map(pora)))); } }, X));
    add(P, Object.assign({ id: "en5:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.en5, { a: tn(k), za: zn(k.n, "acc"), b: tn(e) }), why: W, whyStaff: { clef: "g", n: e.n }, hint: U.hEnh }, varz(r, { t: zn(e.n), v: "n" + e.n }, [5, 6, 7, 4].map(x => ({ t: zn(x * Math.sign(e.n)), v: "n" + x * Math.sign(e.n) })).concat([{ t: zn(k.n), v: "n" + k.n }])))) }, X)); }
  const poros = [[N(0, 1), N(1, -1)], [N(1, 1), N(2, -1)], [N(3, 1), N(4, -1)], [N(4, 1), N(5, -1)], [N(5, 1), N(6, -1)], [N(2, 1), N(3)], [N(6, 1), N(0)], [N(0, -1), N(6)], [N(3, -1), N(2)]];
  for(const pr of poros) for(const [a, b] of [pr, [pr[1], pr[0]]]) add(P, Object.assign({ id: "en2:" + vard(a), kurk: r => baz(X, Object.assign({ q: fmt(U.en2, { g: "<b>" + gs(a) + "</b>" }), why: fmt(U.en2W, { a: gs(a), b: gs(b) }), hint: U.hEnh }, varz(r, oN(b), [N(a.l + 1, 1), N(a.l - 1, -1), N(a.l + 1), N(a.l - 1), N(b.l, -b.a || 1), N(a.l + 2, -1)].filter(x => pc(x) !== pc(a)).map(oN)))) }, X));
}
function bRatas(P){
  const X = { tipas: "ratas", rusis: 15, lyg: 2, nauja: "ratas" };
  for(const k of TON){ const a = K(k.n - 1, k.mode), b = K(k.n + 1, k.mode); if(a && b) add(P, Object.assign({ id: "r1:" + k.pav, kurk: r => baz(X, Object.assign({ pos: k.pos, q: fmt(U.r1, { m: modeB(k), a: tn(a), b: tn(b) }), why: fmt(U.r1W, { a: tn(a), t: tn(k), b: tn(b), za: zn(a.n), z: zn(k.n), zb: zn(b.n) }), hint: U.hRatas }, varz(r, oT(k), panasios(k, k.mode, 4).filter(x => x.v !== a.pav && x.v !== b.pav)))) }, X));
    for(const d of [2, -2, 3, -3]){ const c = K(k.n + d, k.mode); if(!c || Math.abs(k.n) === 6) continue; add(P, Object.assign({ id: "r2:" + k.pav + ":" + d, kurk: r => baz(X, Object.assign({ pos: c.pos, q: fmt(d > 0 ? U.r2a : U.r2z, { t: tn(k), n: U.salos[Math.abs(d)], m: modeB(k) }), why: fmt(U.r2W, { t: tn(k), c: tn(c), z: zn(k.n), zc: zn(c.n) }), hint: U.hRatas }, varz(r, oT(c), panasios(c, c.mode, 3).filter(x => x.v !== k.pav)))) }, X)); }
  }
}

/* ---------- reisų rinkiniai ---------- */
const POOL = {};
function pool(r){
  if(POOL[r]) return POOL[r]; const P = [];
  if(r === 1){ bZenkl(P); bSkait(P, ["g"]); bLaips(P, R1K, [0, 4, 6], 1, true); bGamaT(P, R1K, ["nat"], ["g"]); bGamaK(P, R1K, ["g"]); bKiek(P, R1K); bKurie(P, R1K); bKokia(P, R1K, ["g"]); bKuriT(P, R1K, 1); bPlauk(P, R1K, ["V", "Z", "P"], { rod: "abu" }); bKlMm(P, ["a", "g", "m"]); }
  if(r === 2){ bEile(P, "d"); bTais(P, "d"); bYra(P, "d"); bSudekN(P, "d", ["g"]); bKiek(P, DIEZ); bKurie(P, DIEZ); bKuriT(P, DIEZ); bKokia(P, DIEZ, ["g"]); bSudek(P, DIEZ, ["g"]); bPlauk(P, DIEZ, ["Z", "P", "T", "K"]); bKvinta(P, 1); bSkaitZ(P, DIEZ, ["g"]); bGamaT(P, DIEZ.slice(1), ["nat"], ["g"]); bGamaK(P, DIEZ.slice(1), ["g"]); bLaips(P, DIEZ.slice(1), [0, 4, 6], 2); }
  if(r === 3){ bEile(P, "b"); bTais(P, "b"); bYra(P, "b"); bSudekN(P, "b", ["g", "f"]); bKiek(P, BEM); bKurie(P, BEM); bKuriT(P, BEM); bKokia(P, BEM, ["g", "f"]); bKokia(P, DIEZ, ["f"], 2); bSudek(P, BEM, ["g", "f"]); bSudek(P, DIEZ, ["f"], 3); bPlauk(P, BEM, ["Z", "P", "T", "K"], { clefs: ["g", "f"] }); bKvinta(P, -1); bSkait(P, ["f"]); bSkaitZ(P, BEM, ["g", "f"]); bGamaT(P, BEM.slice(1), ["nat"], ["g", "g", "f"]); bGamaK(P, BEM.slice(1), ["g", "g", "f"]); bLaips(P, BEM.slice(1), [0, 4, 6], 2); }
  if(r === 4){ const mm = VISI_M.filter(k => !R1K.includes(k)); bLyg(P); bKiek(P, mm, 2); bKurie(P, mm); bKuriT(P, mm); bKokia(P, mm, ["g", "f"], 2); bSudek(P, mm, ["g", "f"], 3); bPlauk(P, mm, ["V", "Z", "P"], { rodV: "dur", rod: "dur", nauja: "lygiagrecios", lyg: 2, clefs: ["g", "f"] }); bMin(P); bGamaT(P, mm, ["nat"], ["g", "g", "f"]); bGamaT(P, MIN11, ["harm", "mel"], ["g", "g", "f"]); bLaips(P, MIN11, [0, 4, 6], 2); bKlMm(P, ["g", "h"]); bKlMin(P); }
  if(r === 5){ bAkord(P, TSD_K); bLaips(P, TSD_K, [0, 3, 4, 6], 2); bDomSub(P); bKad(P, TSD_K); bKlKad(P); }
  if(r === 6){ bGim(P); bMod(P); bEnh(P); bRatas(P); }
  const seen = {}; POOL[r] = P.filter(x => seen[x.id] ? false : (seen[x.id] = 1)); return POOL[r];
}
/* tipų svoriai reise (kuo didesnis – tuo dažniau) */
const SV = { 1: { zenkl: 1.2, skait: 1, laips: 1.2, gamaT: 1.2, gamaK: 0.8, kiek: 1, kurie: 0.6, kokia: 1, kuriT: 0.6, plaukV: 0.7, plaukZ: 1.2, plaukP: 0.8, klMm: 1.6 },
  2: { eile: 1.4, tais: 1.4, yra: 0.8, kiek: 1, kurie: 1, kuriT: 0.8, kokia: 1.2, sudek: 1.6, plaukZ: 1, plaukP: 0.7, plaukT: 0.8, plaukK: 1, kvinta: 0.6, skaitZ: 0.8, gamaT: 1, gamaK: 0.7, laips: 0.7 },
  3: { eile: 1.4, tais: 1.4, yra: 0.8, kiek: 1, kurie: 1, kuriT: 0.8, kokia: 1.4, sudek: 1.6, plaukZ: 1, plaukP: 0.8, plaukT: 0.8, plaukK: 1, kvinta: 0.6, skait: 0.8, skaitZ: 0.8, gamaT: 1, gamaK: 0.7, laips: 0.7 },
  4: { lyg: 2, kiek: 0.9, kurie: 0.7, kuriT: 0.8, kokia: 1, sudek: 0.9, plaukV: 1.2, plaukZ: 0.8, plaukP: 0.6, min: 2, gamaT: 0.7, gamaTm: 1, laips: 0.6, klMm: 0.9, klMin: 1.2 },
  5: { akord: 2.4, laips4: 0.8, laips: 0.4, domsub: 1.6, plaukDS: 1.2, kad: 1.2, klKad: 1.8 },
  6: { gim: 1.6, mod: 2.2, enh: 1.3, ratas: 0.9 } };
const KARTOJ = { 1: [], 2: [3], 3: [2, 5], 4: [2, 5], 5: [3, 6], 6: [1, 4, 6] };       /* kartojimo vietos (iš 8) – ankstesnių reisų užduotys */

/* 8 sustojimų kelionė. seen – jau matytų užduočių id ({id: 1}); rnd – atsitiktinių skaičių funkcija */
function kelione(r, seen, rnd){
  seen = seen || {}; rnd = rnd || Math.random;
  for(let band = 0; band < 40; band++){
    const out = [], ids = {}, kt = {}, kr = {};
    for(let i = 0; i < 8; i++){
      const kart = KARTOJ[r].includes(i), rr = kart ? 1 + Math.floor(rnd() * (r - 1)) : r, P = pool(rr), sv = SV[rr], maxL = i < 2 ? 1 : i < 5 ? 2 : 3, minL = i >= 6 && !kart ? 2 : 1;
      const l2 = out.length >= 2 && out[out.length - 1].rusis === out[out.length - 2].rusis ? out[out.length - 1].rusis : null, pask = out.length ? out[out.length - 1].tipas : null;
      let c = P.filter(x => !ids[x.id] && (kt[x.tipas] || 0) < 2 && x.rusis !== l2 && x.tipas !== pask && sv[x.tipas]);
      if(!c.length) break; const mn = Math.min.apply(null, c.map(x => x.lyg)), mL = Math.max(maxL, mn); let c2 = c.filter(x => x.lyg <= mL && x.lyg >= minL); if(!c2.length) c2 = c.filter(x => x.lyg <= mL); c = c2;
      const tip = {}; c.forEach(x => { (tip[x.tipas] = tip[x.tipas] || []).push(x); });
      const tk = Object.keys(tip); if(!tk.length) break; let sum = 0; const w = tk.map(t => { const v = sv[t] / (1 + 1.5 * (kr[tip[t][0].rusis] || 0)) / (1 + (kt[t] || 0)); sum += v; return v; });
      let z = rnd() * sum, ti = 0; while(ti < tk.length - 1 && z > w[ti]){ z -= w[ti]; ti++; }
      const L = tip[tk[ti]], nem = L.filter(x => !seen[x.id]), x = pick(nem.length ? nem : L, rnd), u = x.kurk(rnd);
      u.id = x.id; u.tipas = x.tipas; u.rusis = x.rusis; u.lyg = x.lyg; u.nauja = x.nauja; u.kart = kart; ids[x.id] = 1; kt[x.tipas] = (kt[x.tipas] || 0) + 1; kr[x.rusis] = (kr[x.rusis] || 0) + 1; out.push(u);
    }
    if(out.length === 8 && Object.keys(kr).length >= 4) return out;
  }
  throw new Error("kelione: nepavyko sudaryti " + r);
}
/* viena konkreti užduotis pagal id (derinimui ir testams) */
function uzduotis(id, rnd){ for(let r = 1; r <= 6; r++){ const x = pool(r).find(q => q.id === id); if(x){ const u = x.kurk(rnd || Math.random); u.id = x.id; u.tipas = x.tipas; u.rusis = x.rusis; u.nauja = x.nauja; return u; } } return null; }

/* ---------- finalas „Audros vartai“: moduliacijų maršrutas ---------- */
const FIN_S = { 1: 60, 2: 60, 3: 55, 4: 55, 5: 50, 6: 90 };
function finalas(r, rnd){
  rnd = rnd || Math.random; const Z = [], F = U.fin;
  const sala = (k, q, rod, sub, why) => { Z.push({ ui: "sala", key: k, pos: k.pos, rod, q, sub: sub || "", why: why || aisk(k) }); return k; };
  const vr = (k, q, cand, why) => { Z.push(Object.assign({ ui: "var", key: k, pos: k.pos, q, sub: "", why }, varz(rnd, oT(k), cand, 4))); return k; };
  const lygZ = c => { const l = lygiagreti(c); return vr(l, fmt(F.lyg, { t: c.pav }), panasios(l, l.mode, 3).concat([oT(vienvTonika(c))]), fmt(c.mode === "dur" ? U.lygWd : U.lygWm, { a: tn(c), b: tn(l), z: zn(c.n) })); };
  const domZ = (c, d) => { const k = d > 0 ? domTon(c) : subTon(c); return sala(k, fmt(d > 0 ? F.dom : F.sub, { t: c.pav }), c.mode, "", fmt(d > 0 ? U.domW : U.subW, { a: tn(c), b: tn(k), za: zn(c.n), zb: zn(k.n), g: gs(k.t) })); };
  let c = K(0, "dur"), start = c;
  if(r === 1){ let pr = null; for(let i = 0; i < 4; i++){ const k = pick(R1K.filter(x => x.pos !== c.pos && x !== pr), rnd); pr = c; c = sala(k, i === 1 ? fmt(F.vard, { t: k.pav }) : fmt(k.n ? F.zenkl : F.zenkl0, { m: modeBA(k), z: zn(k.n, "ins") }), "abu"); } }
  else if(r === 2 || r === 3){ const s = r === 2 ? 1 : -1, fz = ["K", "N", "T", "K", "N"]; if(rnd() < 0.5) fz.reverse();
    for(const f of fz){ let k;
      if(f === "K"){ const m = c.n * s, d = m === 0 ? s : m >= 5 ? -s : rnd() < 0.7 ? s : -s; k = K(c.n + d, "dur"); sala(k, fmt(d > 0 ? F.kvA : F.kvZ, { t: c.pav }), "dur", d > 0 ? F.kvAs : F.kvZs, fmt(d > 0 ? U.plKaW : U.plKzW, { a: tn(c), b: tn(k), za: zn(c.n), zb: zn(k.n) })); }
      else if(f === "N"){ k = pick(DURAI(6 * s).filter(x => x.pos !== c.pos && Math.abs(x.n - c.n) > 1), rnd); sala(k, fmt(k.n ? F.zenkl : F.zenkl0, { m: M.mazorineA, z: zn(k.n, "ins") }), "dur"); }
      else { k = pick((s > 0 ? DIEZ : BEM.slice(1)).filter(x => x.pos !== c.pos), rnd); const z = zenklai(k.n); sala(k, fmt(s > 0 ? F.pask : F.priesp, { g: gs(s > 0 ? z[z.length - 1] : z[z.length - 2]) }), "dur"); }
      c = k; } }
  else if(r === 4){ const fz = shuffle(["V", "Z", "L", "V", "L"], rnd); let prL = true;
    for(const f of fz){ if(f === "L" && !prL){ c = lygZ(c); prL = true; continue; } prL = false; const k = pick(VISI_M.filter(x => x.pos !== c.pos && x.n !== 6), rnd); c = sala(k, f === "Z" ? fmt(k.n ? F.zenkl : F.zenkl0, { m: M.minorineA, z: zn(k.n, "ins") }) : fmt(F.vard, { t: k.pav }), "dur"); } }
  else if(r === 5){ c = start = K(pick([-2, -1, 0, 1, 2], rnd), "dur"); const fz = shuffle(["D", "S", "L", "D", "S", "L"], rnd).slice(0, 5); let pr = "";
    for(let f of fz){ if(f === "L" && pr === "L") f = "D"; if(f === "D" && pr === "S") f = "S"; else if(f === "S" && pr === "D") f = "D"; if(f === "D" && c.n >= 5) f = "S"; if(f === "S" && c.n <= -5) f = "D"; pr = f; c = f === "L" ? lygZ(c) : domZ(c, f === "D" ? 1 : -1); } }
  else { const tr = [["D", "L", "D"], ["L", "D", "D"], ["D", "D", "L"]], A = pick(tr, rnd), B = pick(tr, rnd), eik = f => { c = f === "L" ? lygZ(c) : domZ(c, 1); };
    A.forEach(eik); const fis = K(6, "dur"); c = sala(fis, fmt(F.zenkl, { m: M.mazorineA, z: zn(6, "ins") }), "dur");
    const ges = K(-6, "dur"); c = vr(ges, fmt(F.enh, { t: fis.pav }), [oT(K(-5, "dur")), oT(K(-6, "moll")), oT(K(-4, "dur")), oT(K(5, "dur"))], fmt(U.enhW, { a: tn(fis), b: tn(ges), za: zn(6), zb: zn(-6) }));
    B.forEach(eik); const C = K(0, c.mode); c = sala(C, fmt(F.zenkl0, { m: modeBA(C) }), c.mode); }
  return { r, start, laikas: FIN_S[r], zing: Z, bosas: r === 6 };
}
Object.assign(KV, { pool, kelione, uzduotis, finalas, kadencija, KAD_T, gamaMidi, tonMidi, SV, FIN_S, PC_D, PC_M, MIN11, TSD_K, R1K });

/* =====================================================================  penklinė (SVG, savi kontūrai)  ===================================================================== */
/* Raktų ir alteracijos ženklų kontūrai – iš šrifto FreeSerif (GNU FreeFont), kaip ir „Natų laiptuose“; piešiami kaip <path>, šrifto nereikia. */
const G_RAKT = "M434 2Q464 -103 464 -170Q464 -223 427.0 -257.0Q390 -291 337 -291Q287 -291 250.0 -261.5Q213 -232 213 -190Q213 -160 233.5 -133.5Q254 -107 283.5 -107.0Q313 -107 331.5 -128.5Q350 -150 350 -178Q350 -240 280 -240Q298 -268 338 -268Q353 -268 368.5 -263.5Q384 -259 401.0 -248.0Q418 -237 428.5 -213.5Q439 -190 439 -157Q439 -136 411 -6Q389 -12 356 -12Q259 -12 189.5 60.0Q120 132 120 232Q120 267 131.5 303.0Q143 339 157.5 366.5Q172 394 200.5 428.5Q229 463 248.5 483.5Q268 504 303 539Q280 621 280 689Q280 779 313.0 839.5Q346 900 379 900Q389 900 401.5 887.0Q414 874 426.0 851.0Q438 828 446.5 790.5Q455 753 455 710Q455 551 342 447L368 329Q384 332 397 332Q458 332 500.0 282.5Q542 233 542 162Q542 44 434 2ZM426 746Q426 801 394 801Q358 801 333.0 748.0Q308 695 308 630Q308 588 321 557Q359 580 392.5 639.5Q426 699 426 746ZM498 128Q498 183 466.0 216.0Q434 249 383 249L428 23Q498 52 498 128ZM407 17 361 247Q334 241 311.5 214.0Q289 187 289 158Q289 143 295.0 128.5Q301 114 309.5 104.0Q318 94 327.0 86.0Q336 78 342.0 74.5Q348 71 348 71L340 66Q307 75 277.5 106.0Q248 137 248 184Q248 231 277.5 270.5Q307 310 343 323L325 430Q168 299 168 177Q168 104 223.0 55.0Q278 6 348 6Q365 6 407 17Z";
const F_RAKT = "M564 704Q582 704 594.5 691.0Q607 678 607.0 661.0Q607 644 593.0 631.0Q579 618 563 618Q521 618 521 663Q521 681 534.0 692.5Q547 704 564 704ZM607 469Q607 450 594.0 437.0Q581 424 564 424Q521 424 521 469Q521 485 533.5 498.0Q546 511 564.0 511.0Q582 511 594.5 497.0Q607 483 607 469ZM285 757Q366 757 421.0 701.5Q476 646 476 569Q476 531 465.5 495.0Q455 459 432.0 426.5Q409 394 386.0 367.0Q363 340 326.0 313.0Q289 286 264.0 267.5Q239 249 196.5 226.0Q154 203 135.5 193.5Q117 184 80 166L75 182Q76 183 102.0 200.0Q128 217 144.0 227.5Q160 238 191.5 263.0Q223 288 244.0 309.5Q265 331 291.5 363.5Q318 396 334.0 427.0Q350 458 361.5 498.0Q373 538 373 578Q373 735 262 735Q225 735 199.0 725.5Q173 716 161.5 702.0Q150 688 145.0 677.5Q140 667 140 659Q140 644 160 644Q168 644 179.0 647.5Q190 651 194 651Q221 651 239.0 634.0Q257 617 257 592Q257 563 235.0 544.0Q213 525 183 525Q144 525 119.0 548.0Q94 571 94 607Q94 673 150.5 715.0Q207 757 285 757Z";
const BEMOL = "M222 441Q275 441 302.0 408.0Q329 375 329 317Q329 273 299.5 234.0Q270 195 192.5 117.0Q115 39 56 -34V783L99 802V402Q148 441 222 441ZM232 308Q232 373 183 373Q159 373 134.5 358.5Q110 344 99 319V87Q159 155 195.5 214.5Q232 274 232 308Z";
const DIEZAS = "M365 24 319 6V-193L275 -209V-10L138 -63V-262L94 -279V-80L50 -96V0L94 17V262L50 245V341L94 358V589L138 606V376L275 429V659L319 675V446L365 464V366L319 348V104L365 122ZM275 88V332L138 279V34Z";
const BEKAR = "M324 -273 280 -290V3L56 -87V656L99 675V344L324 433ZM280 93V328L99 254V19Z";
const PK = KV.PK = { sp: 10, y0: 36, xZ: 43, zD: 10.6, zB: 9.2, h: 112 };              /* tarpas tarp linijų, viršutinės linijos y, ženklų pradžia */
const pkY = KV.pkY = p => PK.y0 + 40 - p * 5;
const SPV = { ok: "#1f8a4c", bad: "#d2452f", acc: "#d9641a" };
function zenklSVG(tip, x, y, sp){
  const c = sp ? ` fill="${SPV[sp] || sp}"` : "", s = 0.0297;
  if(tip === 1 || tip === "d") return `<path d="${DIEZAS}" transform="translate(${(x - 207 * s).toFixed(2)} ${(y + 198 * s).toFixed(2)}) scale(${s} ${-s})" fill-rule="evenodd"${c}/>`;
  if(tip === -1 || tip === "b") return `<path d="${BEMOL}" transform="translate(${(x - 185 * s).toFixed(2)} ${(y + 232 * s).toFixed(2)}) scale(${s} ${-s})" fill-rule="evenodd"${c}/>`;
  return `<path d="${BEKAR}" transform="translate(${(x - 190 * s).toFixed(2)} ${(y + 192 * s).toFixed(2)}) scale(${s} ${-s})" fill-rule="evenodd"${c}/>`;
}
const NATA = "M-8.6 0C-8.6-3.2-4.9-5.4 0-5.4S8.6-3.2 8.6 0 4.9 5.4 0 5.4-8.6 3.2-8.6 0ZM-3.9-1.5C-2.9-4.1 .6-4.9 2.6-3.4 4.6-1.9 4.9 .2 3.9 1.9 2.7 4 -.4 4.9-2.5 3.5-4.2 2.4-4.6 .3-3.9-1.5Z";
/* o: { clef: g|f, n: prieraktiniai ženklai (−7…7) arba zenklai: [{pos, t: d|b, kl}], natos: [{pos, a: 1|−1|"n"|null, kl, tuscia}], akordas, plotis, be: nerodyti rakto } */
function penkline(o){
  const clef = o.clef || "g"; let x = PK.xZ, s = "";
  const zl = o.zenklai || sigPoz(o.n || 0, clef).map(p => ({ pos: p, t: o.n > 0 ? "d" : "b" }));
  zl.forEach(z => { const w = z.t === "d" ? PK.zD : PK.zB; s += zenklSVG(z.t, x + w / 2, pkY(z.pos), z.kl); x += w; });
  x += zl.length ? 9 : 4; if(o.vietos) x = Math.max(x, PK.xZ + o.vietos * PK.zD + 9);
  const nat = o.natos || [], led = (p, cx) => { let t = ""; for(let q = -2; q >= p; q -= 2) t += `<line x1="${cx - 12.5}" x2="${cx + 12.5}" y1="${pkY(q)}" y2="${pkY(q)}"/>`; for(let q = 10; q <= p; q += 2) t += `<line x1="${cx - 12.5}" x2="${cx + 12.5}" y1="${pkY(q)}" y2="${pkY(q)}"/>`; return t; };
  let L = "", minP = 0, maxP = 8;
  const stulp = o.grupes ? o.grupes : o.akordas ? [nat] : nat.map(n => [n]);
  stulp.forEach(col => { const zn = col.filter(n => n.a).sort((p, q) => q.pos - p.pos), dvig = zn.length > 1, daug = col.length > 1, cx = x + (zn.length ? (dvig ? 31 : 20) : (daug ? 13 : 11));
    col.forEach(n => { const y = pkY(n.pos), c = n.kl ? ` fill="${SPV[n.kl]}"` : ""; minP = Math.min(minP, n.pos); maxP = Math.max(maxP, n.pos);
      if(n.tuscia){ const yy = Math.max(pkY(9), Math.min(pkY(-1), y)); s += `<rect x="${cx - 9.5}" y="${yy - 11}" width="19" height="22" rx="5" fill="#fff3dc" stroke="${SPV.acc}" stroke-width="1.4" stroke-dasharray="3 2.4"/><text x="${cx}" y="${yy + 5.2}" text-anchor="middle" font-size="14" font-weight="900" font-family="Trebuchet MS,Segoe UI,sans-serif" fill="${SPV.acc}">?</text>`; return; }
      L += led(n.pos, cx); s += `<path d="${NATA}" fill-rule="evenodd" transform="translate(${cx} ${y})"${c}/>`; if(n.a) s += zenklSVG(n.a, cx - 16.5 - (dvig && zn.indexOf(n) % 2 ? 10.5 : 0), y, n.kl); });
    x = cx + (daug ? 21 : 15); });
  const W = Math.max(o.plotis || 0, Math.ceil(x + 4)), top = Math.min(o.siaura ? 11 : 0, pkY(maxP) - 14), bot = Math.max(o.siaura ? 103 : PK.h, pkY(minP) + 14), sc = 10 / 163.6;
  let h = `<svg class="pk" viewBox="0 ${top} ${W} ${bot - top}" width="${W}" height="${bot - top}" role="img" aria-label="${M.penkline}" fill="currentColor"><g stroke="currentColor" stroke-width="1" fill="none">`;
  for(let i = 0; i < 5; i++) h += `<line x1="1.5" x2="${W - 1.5}" y1="${PK.y0 + i * 10}" y2="${PK.y0 + i * 10}"/>`;
  h += `</g><g stroke="currentColor" stroke-width="1.3">${L}</g><line x1="${W - 1.5}" x2="${W - 1.5}" y1="${PK.y0 - 0.5}" y2="${PK.y0 + 40.5}" stroke="currentColor" stroke-width="1.6"/><line x1="1.5" x2="1.5" y1="${PK.y0 - 0.5}" y2="${PK.y0 + 40.5}" stroke="currentColor" stroke-width="1"/>`;
  if(!o.be) h += clef === "g" ? `<path d="${G_RAKT}" transform="translate(${(7 - 120 * sc).toFixed(2)} ${(pkY(2) + 180 * sc).toFixed(2)}) scale(${sc.toFixed(5)} ${(-sc).toFixed(5)})"/>` : `<path d="${F_RAKT}" transform="translate(${(8 - 75 * sc).toFixed(2)} ${(pkY(6) + 565 * sc).toFixed(2)}) scale(${sc.toFixed(5)} ${(-sc).toFixed(5)})"/>`;
  return h + s + (o.papild || "") + `</svg>`;
}
KV.penkline = penkline; KV.zenklSVG = zenklSVG;

if(typeof module !== "undefined" && module.exports) module.exports = KV; root.KV_MUZ = KV;
})(typeof window !== "undefined" ? window : globalThis);
