/* Knygnešio naktis – slinkimo atkarpos taisyklės (gryna logika: be DOM, be scenos). Naršyklėje: window.KN_SL; node: module.exports.
   naujaAtkarpa(n, i, rnd) → planas A: takas p 0 → 1, žibintų ruožai, mėnulio aikštelės (nuo 4 nakties), šuo (nuo 5 nakties).
   pradzia(A, rnd) → būsena; zingsnis(busena, dt, laikoma) → { b: nauja būsena, ivykiai: [...] }.
   Taisyklės:
   – laikoma – Morta eina greičiu A.v (atkarpa ~12 s 1 naktyje … ~10 s 6 naktyje); atleidus – stovi ir per 0,15 s pritupia (pasislepia);
   – kiekvienas žibintas kartojasi: ramu (1,5–4 s) → perspėja (A.persp: 1,2 s … 0,6 s; šviesa ryškėja) → šviečia (1,2–2,2 s) → ramu;
   – pastebėta: kai kuris nors žibintas šviečia ir (a) Morta jo ruože matoma (eina arba dar nepritūpusi) arba (b) Morta stovi mėnulio aikštelėje,
     ilgiau nei 0,2 s (malonė) – įvykis „pastebeta“: p atgal 0,15 (ne mažiau 0), visi žibintai „ramu“ 1,5 s;
   – šuo: kartais (30 %) loja – to žibinto perspėjimas perpus trumpesnis;
   – p = 1 – atkarpa baigta (nepastebeta – ar per atkarpą nė karto nepastebėta). */
(function(root){
"use strict";
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const tarp = (a, b, rnd) => a + (b - a) * rnd();
/* parametrai (testai ir žaidimas skaito iš čia) */
const P = {
  ejimas: n => 12 - (clamp(n, 1, 6) - 1) * 0.4,         /* s grynai einant per visą atkarpą */
  persp: n => 1.2 - (clamp(n, 1, 6) - 1) * 0.12,        /* perspėjimo trukmė */
  sviec: [1.2, 2.2], ramu: [1.5, 4], malone: 0.2, tupimas: 0.15, atgal: 0.15, ramybe: 1.5,
  plotis: [0.15, 0.3], tarpas: 0.06, pradzia: 0.1, galas: 0.04, aikst: [0.06, 0.1], lojimas: 0.3,
  kiek: (n, i) => clamp(Math.round(1 + (clamp(n, 1, 6) - 1) * 0.4 + i * 0.12), 1, 3),
  aikstKiek: n => n >= 5 ? 2 : n >= 4 ? 1 : 0
};
function maisyk(a, rnd){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- planas ---------- */
function naujaAtkarpa(n, i, rnd){
  rnd = rnd || Math.random; n = clamp(n | 0 || 1, 1, 6); i = clamp(i | 0, 0, 7);
  const mok = n === 1 && i === 0;
  if(mok){                                        /* mokomoji: vienas lėtas žibintas, daug vietos */
    return { n, i, v: 1 / P.ejimas(n), mokomoji: true, suo: false, atviros: [],
      sviesos: [{ id: 0, a: 0.4, b: 0.62, persp: 2, sviec: [1.6, 1.6], ramu: [2.6, 3.6], t0: tarp(2.2, 3, rnd) }] };
  }
  const kiek = P.kiek(n, i), ak = Math.min(P.aikstKiek(n), kiek >= 3 ? 1 : 2);   /* 3 žibintai + 2 aikštelės netelpa */
  /* elementai: žibintų ruožai ir aikštelės atsitiktine tvarka (aikštelė ne pirmoje vietoje, kad nebūtų prie pat starto) */
  let el = []; for(let k = 0; k < kiek; k++) el.push({ t: "z", w: tarp(P.plotis[0], P.plotis[1], rnd) });
  for(let k = 0; k < ak; k++) el.push({ t: "o", w: tarp(P.aikst[0], P.aikst[1], rnd) });
  el = maisyk(el, rnd); if(el[0].t === "o" && el.length > 1){ const j = el.findIndex(x => x.t === "z"); [el[0], el[j]] = [el[j], el[0]]; }
  const vieta = 1 - P.pradzia - P.galas, minTarp = (el.length - 1) * P.tarpas;
  let suma = el.reduce((s, x) => s + x.w, 0);
  for(let k = 0; k < 6 && suma + minTarp > vieta + 1e-9; k++){     /* per plačiai – siauriname žibintų ruožus (ne mažiau 0,15), paskui aikšteles */
    const per = suma + minTarp - vieta, lanks = el.filter(x => x.t === "z" && x.w > P.plotis[0] + 1e-9), sl = lanks.reduce((s, x) => s + x.w - P.plotis[0], 0);
    if(sl > 1e-9) lanks.forEach(x => { x.w = Math.max(P.plotis[0], x.w - per * (x.w - P.plotis[0]) / sl); });
    else el.filter(x => x.t === "o").forEach(x => { x.w = P.aikst[0]; });
    suma = el.reduce((s, x) => s + x.w, 0);
  }
  /* likusi vieta – atsitiktinai į tarpus (prieš pirmą, tarp, po paskutinio) */
  const laisva = Math.max(0, vieta - suma - minTarp), sv = []; let ss = 0;
  for(let k = 0; k <= el.length; k++){ const v = 0.2 + rnd(); sv.push(v); ss += v; }
  let x = P.pradzia + laisva * sv[0] / ss; const sviesos = [], atviros = [];
  el.forEach((e, k) => {
    const a = x, b = x + e.w;
    if(e.t === "z") sviesos.push({ id: sviesos.length, a: +a.toFixed(4), b: +b.toFixed(4), persp: P.persp(n), sviec: P.sviec.slice(), ramu: P.ramu.slice(), t0: tarp(0.8, 4, rnd) });
    else atviros.push([+a.toFixed(4), +b.toFixed(4)]);
    x = b + P.tarpas + laisva * sv[k + 1] / ss;
  });
  return { n, i, v: 1 / P.ejimas(n), mokomoji: false, suo: n >= 5, sviesos, atviros };
}

/* ---------- būsena ---------- */
function pradzia(A, rnd){
  rnd = rnd || Math.random;
  return { A, rnd, p: 0, t: 0, laik: false, tupi: 1, malone: 0, pastebeta: 0, baigta: false, nepastebeta: true,
    sv: A.sviesos.map(s => ({ id: s.id, faze: "ramu", t: 0, d: s.t0, lojo: false })) };
}
const ruoze = (z, p) => p >= z.a && p <= z.b;
const atviroje = (A, p) => A.atviros.some(o => p >= o[0] && p <= o[1]);
/* artimiausias dar nepraeitas žibinto ruožas (kuriame Morta yra arba kuris prieš ją) */
function artimiausias(b){
  let best = null;
  b.A.sviesos.forEach((z, k) => { if(z.b >= b.p && (!best || z.a < best.z.a)) best = { z, s: b.sv[k], k }; });
  return best;
}
/* pavojaus ženklas sąsajai: artimiausias žibintas perspėja / šviečia ir yra arti (≤ 0,12) arba Morta jo ruože; arba šviečia, o Morta aikštelėje */
function pavojus(b){
  const m = artimiausias(b), atv = atviroje(b.A, b.p), sv = b.sv.some(s => s.faze === "sviecia");
  if(atv && (sv || b.sv.some(s => s.faze === "perspeja"))) return "aikstele";
  if(m && m.s.faze !== "ramu" && m.z.a - b.p <= 0.12) return m.s.faze;
  return "";
}

function kitaFaze(s, z, A, rnd, ev){
  if(s.faze === "ramu"){
    s.faze = "perspeja"; s.d = z.persp; s.lojo = false;
    if(A.suo && rnd() < P.lojimas){ s.d *= 0.5; s.lojo = true; ev.push({ t: "lojimas", id: s.id }); }
  } else if(s.faze === "perspeja"){ s.faze = "sviecia"; s.d = tarp(z.sviec[0], z.sviec[1], rnd); }
  else { s.faze = "ramu"; s.d = tarp(z.ramu[0], z.ramu[1], rnd); s.lojo = false; }
  ev.push({ t: s.faze, id: s.id });
}

function zingsnis(b0, dt, laikoma){
  const b = Object.assign({}, b0, { sv: b0.sv.map(s => Object.assign({}, s)) }), ev = [], A = b.A;
  if(b.baigta || !(dt > 0)) return { b, ivykiai: ev };
  b.t += dt; laikoma = !!laikoma;
  /* žibintai */
  b.sv.forEach((s, k) => { s.t += dt; let apsauga = 0; while(s.t >= s.d && apsauga++ < 8){ s.t -= s.d; kitaFaze(s, A.sviesos[k], A, b.rnd, ev); } });
  /* judėjimas ir pritūpimas */
  if(laikoma){ b.p = Math.min(1, b.p + A.v * dt); b.tupi = Math.max(0, b.tupi - dt / P.tupimas); }
  else b.tupi = Math.min(1, b.tupi + dt / P.tupimas);
  if(laikoma !== b.laik) ev.push({ t: laikoma ? "eina" : "tupia" });
  b.laik = laikoma;
  /* ar matoma */
  const matoma = laikoma || b.tupi < 1, kasSviecia = b.sv.some(s => s.faze === "sviecia");
  let rizika = false;
  A.sviesos.forEach((z, k) => { if(b.sv[k].faze === "sviecia" && ruoze(z, b.p) && matoma) rizika = true; });
  if(kasSviecia && !laikoma && atviroje(A, b.p)) rizika = true;
  b.malone = rizika ? b.malone + dt : 0;
  if(b.malone > P.malone){
    const p0 = b.p; b.p = Math.max(0, b.p - P.atgal); b.malone = 0; b.pastebeta++; b.nepastebeta = false;
    b.sv.forEach(s => { s.faze = "ramu"; s.t = 0; s.d = P.ramybe; s.lojo = false; });
    ev.push({ t: "pastebeta", p0, p: b.p });
  }
  if(b.p >= 1){ b.p = 1; b.baigta = true; ev.push({ t: "baigta", nepastebeta: b.nepastebeta }); }
  return { b, ivykiai: ev };
}
/* žibinto fazės eiga 0–1 (scenai) */
const eiga = s => clamp(s.t / Math.max(0.001, s.d), 0, 1);

const API = { P, naujaAtkarpa, pradzia, zingsnis, artimiausias, atviroje, pavojus, eiga, ruoze };
root.KN_SL = API; if(typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
