/* Knygnešio naktis – slinkimo atkarpos taisyklės (gryna logika: be DOM, be scenos). Naršyklėje: window.KN_SL; node: module.exports.
   naujaAtkarpa(n, i, rnd) → planas A: takas p 0 → 1; žibintai A.sviesos, mėnulio aikštelės A.atviros, kitos kliūtys A.kl, šuo prie žibintų A.suo.
   pradzia(A, rnd) → būsena; zingsnis(busena, dt, laikoma, veiksmas) → { b: nauja būsena, ivykiai: [...] }; veiksmas(busena) → kas dabar galima.
   Valdymas: laikoma – Morta eina greičiu A.v; atleidus – stovi ir per 0,15 s pritupia (pasislepia). Veiksmas (mygtukas) – šuolis, kaulas, vežimas, paimti.
   Kliūtys:
   – žibintas: ramu → perspėja → šviečia → ramu; šviečiant ruože matoma (eina ar dar nepritūpusi) > 0,2 s – „pastebeta“;
   – mėnulio aikštelė: stovi joje, kai kuris nors žibintas šviečia – „pastebeta“;
   – sok (šuolis): prie kliūties Morta sustoja; veiksmu (ne toliau kaip 0,07 prieš) peršoka per 0,55 s; šuolio metu matoma;
     skesta – nusileidus ant kupsto galima stovėti ≤ 1,3 s, paskui – „atgal“ prieš properšas;
   – led (ledas, čerpės): ruože stovėti ≤ 0,8 s, paskui – „atgal“ prieš ruožą;
   – per (rogės, traukinys): ramu → artėja → važiuoja; važiuojant ruože: rogės – „pastebeta“, traukinys – „atgal“;
   – uzd (garai, dūmai): ruože šviesu – „pastebeta“ (pritūpimas nepadeda), kol nedengia debesis (debesis → retėja → atvira);
   – pat (patrulis): vaikšto [a, b] pirmyn atgal, šviečia prieš save (plotis w), kelio galuose sustoja ir apsidairo į abi puses; jo šviesoje saugu tik pritūpus priedangoje;
   – suk (sargo žibintas): šviesos dėmė slenka pirmyn atgal; matoma dėmėje – „pastebeta“;
   – suo (šuo prie būdos): miega → bunda → budi; budint ruože – loja ir „pastebeta“; kaulas – graužia 7 s;
   – vez (šieno vežimas): įlipus Morta nematoma ir pavežama iki b;
   – elem (elementorius): paimti – 0,5 s stovi matoma; +taškai (žaidime).
   Po „pastebeta“: p atgal 0,15 (ne į kliūtį), žibintai „ramu“, 1,5 s niekas nemato. Po „atgal“ – 0,8 s ramybė. */
(function(root){
"use strict";
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const tarp = (a, b, rnd) => a + (b - a) * rnd();
/* parametrai (testai ir žaidimas skaito iš čia) */
const P = {
  ejimas: n => 12 - (clamp(n, 1, 6) - 1) * 0.4,         /* s grynai einant per visą atkarpą */
  persp: n => 1.2 - (clamp(n, 1, 6) - 1) * 0.12,        /* perspėjimo trukmė */
  sviec: [1.2, 2.2], ramu: [1.5, 4], malone: 0.2, tupimas: 0.15, atgal: 0.15, ramybe: 1.5, atgRamybe: 0.8,
  plotis: [0.15, 0.3], tarpas: 0.06, pradzia: 0.1, galas: 0.04, aikst: [0.06, 0.1], lojimas: 0.3,
  sok: { langas: 0.07, T: 0.55, plotis: 0.05, prie: 0.004 },
  kup: { duobe: 0.045, kupstas: 0.024, kiek: 3, laikas: 1.3 },
  led: { plotis: [0.1, 0.15], laikas: 0.8, ispejimas: 0.25 },
  per: { ramu: [3, 5.5], arteja: 1.6, vaziuoja: 1.6, plotis: [0.06, 0.09] },
  uzd: { atvira: [2.4, 4], debesis: 2.6, reteja: 0.8, plotis: [0.08, 0.11] },
  pat: { plotis: [0.24, 0.3], v: 0.055, pauze: 1.3, w: 0.07, prieg: 0.06 },
  suk: { plotis: [0.2, 0.26], T: [4.6, 6], w: 0.08 },
  suo: { r: 0.06, pries: 0.14, miega: [3, 5], bunda: 1, budi: [2.5, 3.5], grauzia: 7 },
  vez: { ilgis: 0.34, T: 3.2, langas: 0.06 },
  elem: { langas: 0.035, T: 0.5, tikimybe: 0.45 },
  /* aušra: atkarpos laiko norma = (ėjimas + kliūčių laukimas) × koef */
  norma: { koef: 1.45, z: 2.2, o: 0.3, sok: 0.6, kup: 1.8, led: 0.2, ledsok: 0.8, per: 2.6, uzd: 3, pat: 6.5, suk: 2.2, suo: 2.4, vezsuk: 1.2, elem: 0.8 },
  kiek: (n, i) => clamp(Math.round(1 + (clamp(n, 1, 6) - 1) * 0.4 + i * 0.12), 1, 3),
  aikstKiek: n => n >= 5 ? 2 : n >= 4 ? 1 : 0
};
/* kiekvienos nakties kliūčių rinkinys (svoriai), naujos kliūtys ir jų mokomosios atkarpos */
const NAKTYS = {
  1: { pool: { z: 3, sok: 1 }, ivad: { 1: ["sok", "mokSok"] }, sokV: "rastas" },
  2: { pool: { z: 2, sok: 0.6, led: 1.1, kup: 1, per: 1 }, ivad: { 0: ["led", "mokLed"], 1: ["per", "mokRoges"], 2: ["kup", "mokKup"] }, sokV: "rastas", perV: "roges", ledV: "ledas" },
  3: { pool: { z: 1.6, sok: 0.6, suo: 1.2, suk: 1, vezsuk: 0.7 }, ivad: { 0: ["suo", "mokBuda"], 1: ["suk", "mokSargas"], 2: ["vezsuk", "mokVez"] }, sokV: "tvora" },
  4: { pool: { z: 2, o: 1, pat: 1.3, sok: 0.6 }, ivad: { 0: ["pat", "mokPat"], 1: ["o", "mokAikst"] }, sokV: "statines", patV: "zandaras" },
  5: { pool: { z: 2, o: 0.8, per: 1.2, uzd: 1.2, sok: 0.5 }, ivad: { 0: ["uzd", "mokGarai"], 1: ["per", "mokTraukinys"], 2: ["z", "mokSuo"] }, sokV: "dezes", perV: "traukinys", uzdV: "garai" },
  6: { pool: { z: 1.2, o: 0.6, sok: 1, ledsok: 1.2, uzd: 1, pat: 1 }, ivad: { 0: ["sok", "mokTarpas"], 1: ["ledsok", "mokCerpes"], 2: ["uzd", "mokDumai"] }, sokV: "tarpas", ledV: "cerpes", uzdV: "dumai", patV: "kareivis" }
};
function maisyk(a, rnd){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function svoris(pool, rnd, isk){ const ks = Object.keys(pool).filter(k => !isk.has(k)); let s = ks.reduce((q, k) => q + pool[k], 0), x = rnd() * s; for(const k of ks){ x -= pool[k]; if(x <= 0) return k; } return ks[ks.length - 1]; }

/* ---------- elementai: plotis ir išdėstymas nuo a ---------- */
function elementas(t, n, rnd){
  const N = NAKTYS[n], kl = (A, o) => { o.id = A.kl.length; A.kl.push(o); return o; };
  switch(t){
    case "z": { const w = tarp(P.plotis[0], P.plotis[1], rnd), lang = n === 4 && rnd() < 0.5; return { t, w, min: P.plotis[0], det(a, A, w){ A.sviesos.push({ id: A.sviesos.length, a: +a.toFixed(4), b: +(a + w).toFixed(4), persp: P.persp(n), sviec: P.sviec.slice(), ramu: P.ramu.slice(), t0: tarp(0.8, 4, rnd), v: lang ? "langas" : "" }); } }; }
    case "o": { const w = tarp(P.aikst[0], P.aikst[1], rnd); return { t, w, det(a, A, w){ A.atviros.push([+a.toFixed(4), +(a + w).toFixed(4)]); } }; }
    case "sok": return { t, w: P.sok.plotis, det(a, A){ kl(A, { t: "sok", a, b: a + P.sok.plotis, v: N.sokV }); } };
    case "kup": { const d = P.kup.duobe, k = P.kup.kupstas, w = P.kup.kiek * d + (P.kup.kiek - 1) * k;
      return { t, w, det(a, A){ for(let q = 0; q < P.kup.kiek; q++){ const x = a + q * (d + k); kl(A, { t: "sok", a: x, b: x + d, v: "properša", skesta: q < P.kup.kiek - 1, g0: a, g1: a + w }); } } }; }
    case "led": { const w = tarp(P.led.plotis[0], P.led.plotis[1], rnd); return { t, w, det(a, A){ kl(A, { t: "led", a, b: a + w, v: N.ledV || "ledas" }); } }; }
    case "ledsok": { const wl = tarp(P.led.plotis[0], P.led.plotis[1], rnd); return { t, w: wl + P.sok.plotis, det(a, A){ kl(A, { t: "led", a, b: a + wl, v: N.ledV || "cerpes" }); kl(A, { t: "sok", a: a + wl, b: a + wl + P.sok.plotis, v: N.sokV }); } }; }
    case "per": { const w = tarp(P.per.plotis[0], P.per.plotis[1], rnd); return { t, w, det(a, A){ kl(A, { t: "per", a, b: a + w, v: N.perV || "roges", t0: tarp(1.5, 4, rnd) }); } }; }
    case "uzd": { const w = tarp(P.uzd.plotis[0], P.uzd.plotis[1], rnd); return { t, w, det(a, A){ kl(A, { t: "uzd", a, b: a + w, v: N.uzdV || "garai", t0: tarp(0.5, 3, rnd) }); } }; }
    case "pat": { const L = tarp(P.pat.plotis[0], P.pat.plotis[1], rnd), w = P.pat.w, c = tarp(0.4, 0.6, rnd);
      return { t, w: L + 2 * w, det(a, A){ const ra = a + w, rb = a + w + L, cc = ra + L * c; kl(A, { t: "pat", a: ra, b: rb, w, v: N.patV || "zandaras", prieg: [[cc - P.pat.prieg / 2, cc + P.pat.prieg / 2]], x0: tarp(0, 1, rnd), dir0: rnd() < 0.5 ? 1 : -1 }); } }; }
    case "suk": { const w = tarp(P.suk.plotis[0], P.suk.plotis[1], rnd); return { t, w, det(a, A){ kl(A, { t: "suk", a, b: a + w, w: P.suk.w, T: tarp(P.suk.T[0], P.suk.T[1], rnd), f: rnd() }); } }; }
    case "suo": { const r = P.suo.r, w = P.suo.pries + 2 * r; return { t, w, det(a, A){ const x = a + P.suo.pries + r; kl(A, { t: "suo", a: x - r, b: x + r, x, t0: tarp(1, 3, rnd) }); } }; }
    case "vezsuk": { const L = P.vez.ilgis; return { t, w: L, det(a, A){ kl(A, { t: "vez", a: a + 0.02, b: a + L }); kl(A, { t: "suk", a: a + 0.07, b: a + L - 0.05, w: P.suk.w, T: tarp(P.suk.T[0], P.suk.T[1], rnd), f: rnd() }); } }; }
  }
  return null;
}

/* ---------- planas ---------- */
function naujaAtkarpa(n, i, rnd){
  rnd = rnd || Math.random; n = clamp(n | 0 || 1, 1, 6); i = clamp(i | 0, 0, 7);
  const N = NAKTYS[n], v = 1 / P.ejimas(n), A = { n, i, v, mokomoji: false, mok: "", suo: n >= 5, sviesos: [], atviros: [], kl: [], par: 0 };
  if(n === 1 && i === 0){                         /* mokomoji: vienas lėtas žibintas, daug vietos */
    A.mokomoji = true; A.mok = "mok"; A.sviesos.push({ id: 0, a: 0.4, b: 0.62, persp: 2, sviec: [1.6, 1.6], ramu: [2.6, 3.6], t0: tarp(2.2, 3, rnd), v: "" });
    A.par = +(P.ejimas(n) * P.norma.koef + P.norma.z).toFixed(2); return A;
  }
  /* sudėtis: įvedama kliūtis (jei ši atkarpa mokomoji) + atsitiktinės pagal svorius; vienos rūšies (išskyrus žibintus) – ne daugiau kaip viena */
  const iv = N.ivad[i], kiek = clamp(Math.round(1.6 + (n - 1) * 0.22 + i * 0.2), 2, 4), vieta = 1 - P.pradzia - P.galas, el = [], isk = new Set();
  if(iv){ A.mok = iv[1]; const e = elementas(iv[0], n, rnd); el.push(e); if(iv[0] !== "z") isk.add(iv[0]); }
  if(!el.some(e => e.t === "z")){ el.push(elementas("z", n, rnd)); }
  const telpa = e => { const s = el.reduce((q, x) => q + (x.min || x.w), 0) + (e.min || e.w), g = el.length * P.tarpas + (el.concat([e]).some(x => x.t === "pat") ? 0.04 : 0); return s + g <= vieta; };
  for(let bandymai = 0; el.length < kiek && bandymai < 8; bandymai++){
    const t = svoris(N.pool, rnd, isk), e = elementas(t, n, rnd);
    if(el.filter(x => x.t === "z").length >= 2 && t === "z") continue;
    if(!telpa(e)) continue;
    el.push(e); if(t !== "z") isk.add(t);
  }
  /* tvarka: atsitiktinė, bet pirmas – ne aikštelė; per platu – siauriname žibintus */
  let tv = maisyk(el, rnd); if(tv[0].t === "o" && tv.length > 1){ const j = tv.findIndex(x => x.t !== "o"); [tv[0], tv[j]] = [tv[j], tv[0]]; }
  const tarpPo = e => P.tarpas + (e.t === "pat" ? 0.04 : 0);          /* po patrulio – erdvesnė laukimo vieta */
  const minTarp = tv.slice(0, -1).reduce((s, e) => s + tarpPo(e), 0); let suma = tv.reduce((s, x) => s + x.w, 0);
  if(suma + minTarp > vieta){ const per = suma + minTarp - vieta, lanks = tv.filter(x => x.min && x.w > x.min), sl = lanks.reduce((s, x) => s + x.w - x.min, 0);
    if(sl > 1e-9) lanks.forEach(x => { x.w = Math.max(x.min, x.w - per * (x.w - x.min) / sl); }); suma = tv.reduce((s, x) => s + x.w, 0); }
  const laisva = Math.max(0, vieta - suma - minTarp), sv = []; let ss = 0;
  for(let k = 0; k <= tv.length; k++){ const q = 0.2 + rnd(); sv.push(q); ss += q; }
  let x = P.pradzia + laisva * sv[0] / ss;
  tv.forEach((e, k) => { e.det(x, A, e.w); x = x + e.w + tarpPo(e) + laisva * sv[k + 1] / ss; });
  A.kl.forEach(k => { k.a = +k.a.toFixed(4); k.b = +k.b.toFixed(4); if(k.x != null) k.x = +k.x.toFixed(4); if(k.g0 != null){ k.g0 = +k.g0.toFixed(4); k.g1 = +k.g1.toFixed(4); } if(k.prieg) k.prieg = k.prieg.map(q => q.map(y => +y.toFixed(4))); });
  /* elementorius – žibinto ruože, sargo šviesoje arba prie šuns (nuo 2 atkarpos) */
  if(i >= 1 && rnd() < P.elem.tikimybe){
    const vietos = A.sviesos.map(z => [z.a + 0.03, z.b - 0.03]).concat(A.kl.filter(k => k.t === "suk" || k.t === "suo").map(k => [k.a + 0.02, k.b - 0.02])).filter(q => q[1] > q[0]);
    if(vietos.length){ const q = vietos[Math.floor(rnd() * vietos.length)], xe = +tarp(q[0], q[1], rnd).toFixed(4); A.kl.push({ id: A.kl.length, t: "elem", a: xe, b: xe }); }
  }
  /* laiko norma */
  A.par = +(P.norma.koef * (P.ejimas(n) + el.reduce((s, e) => s + (P.norma[e.t] || 0), 0) + (A.kl.some(k => k.t === "elem") ? P.norma.elem : 0))).toFixed(2);
  return A;
}

/* ---------- būsena ---------- */
function klBusena(k){
  switch(k.t){
    case "per": return { id: k.id, faze: "ramu", t: 0, d: k.t0 };
    case "uzd": return { id: k.id, faze: "atvira", t: 0, d: k.t0 };
    case "pat": return { id: k.id, x: k.a + (k.b - k.a) * k.x0, dir: k.dir0, pauze: 0 };
    case "suo": return { id: k.id, faze: "miega", t: 0, d: k.t0, kaulas: true };
    case "vez": return { id: k.id, naud: false };
    case "elem": return { id: k.id, paimta: false };
    default: return { id: k.id };
  }
}
function pradzia(A, rnd){
  rnd = rnd || Math.random; if(!A.kl) A.kl = [];
  return { A, rnd, p: 0, t: 0, laik: false, tupi: 1, malone: 0, pastebeta: 0, baigta: false, nepastebeta: true, ramyb: 0,
    sok: null, vez: null, paima: null, ant: null, stov: 0, traska: -1, prie: -1, elem: 0, atgal: 0,
    sv: A.sviesos.map(s => ({ id: s.id, faze: "ramu", t: 0, d: s.t0, lojo: false })), kl: A.kl.map(klBusena) };
}
const ruoze = (z, p) => p >= z.a && p <= z.b;
const atviroje = (A, p) => A.atviros.some(o => p >= o[0] && p <= o[1]);
/* patrulio šviesos dėmė [a, b] ir sargo žibinto dėmė */
const patDeme = (k, s) => s.pauze > 0 ? [s.x - k.w, s.x + k.w] : s.dir > 0 ? [s.x, s.x + k.w] : [s.x - k.w, s.x];      /* sustojęs kelio gale apsidairo į abi puses */
const sukCentras = (k, t) => { const L = k.b - k.a - k.w, u = 0.5 - 0.5 * Math.cos(2 * Math.PI * (t / k.T + k.f)); return k.a + k.w / 2 + L * u; };
const sukDeme = (k, t) => { const c = sukCentras(k, t); return [c - k.w / 2, c + k.w / 2]; };
const priedangoje = (k, p) => (k.prieg || []).some(q => p >= q[0] && p <= q[1]);
/* artimiausias dar nepraeitas žibinto ruožas (kuriame Morta yra arba kuris prieš ją) */
function artimiausias(b){
  let best = null;
  b.A.sviesos.forEach((z, k) => { if(z.b >= b.p && (!best || z.a < best.z.a)) best = { z, s: b.sv[k], k }; });
  return best;
}
/* kita šuolio kliūtis (dar nepraeita) */
function kitasSok(b){ let best = null; b.A.kl.forEach(k => { if(k.t === "sok" && k.b > b.p + 1e-6 && (!best || k.a < best.a)) best = k; }); return best; }
/* kas dabar galima veiksmo mygtuku: { k: 'sok'|'kaulas'|'vez'|'paimk', id } arba null */
function veiksmas(b){
  if(b.baigta || b.sok || b.vez || b.paima) return null;
  const s = kitasSok(b); if(s && b.p >= s.a - P.sok.langas - 1e-9 && b.p <= s.a) return { k: "sok", id: s.id };
  for(const k of b.A.kl){ const st = b.kl[k.id];
    if(k.t === "suo" && st.kaulas && st.faze !== "grauzia" && b.p >= k.a - P.suo.pries && b.p <= k.b) return { k: "kaulas", id: k.id };
    if(k.t === "vez" && !st.naud && Math.abs(b.p - k.a) <= P.vez.langas) return { k: "vez", id: k.id };
    if(k.t === "elem" && !st.paimta && Math.abs(b.p - k.a) <= P.elem.langas) return { k: "paimk", id: k.id }; }
  return null;
}
/* pavojaus ženklas sąsajai (mygtuko užrašas) */
function pavojus(b){
  const A = b.A, p = b.p, sv = b.sv.some(s => s.faze === "sviecia");
  if(b.vez) return "vezime";
  if(b.ant) return "kupstas";
  for(const k of A.kl){ const s = b.kl[k.id];
    if(k.t === "led" && ruoze(k, p)) return k.v;
    if(k.t === "pat"){ const d = patDeme(k, s), pries = (s.dir < 0 && p < s.x) || (s.dir > 0 && p > s.x);
      if(p >= d[0] - 0.12 && p <= d[1] + 0.12 && pries) return priedangoje(k, p) && !b.laik ? "priedanga" : "patrulis"; }
    if(k.t === "suk"){ const d = sukDeme(k, b.t); if(p >= d[0] - 0.06 && p <= d[1] + 0.06) return "sargas"; }
    if(k.t === "suo" && (s.faze === "budi" || s.faze === "bunda") && p >= k.a - 0.1 && p <= k.b) return "suo";
    if(k.t === "per" && s.faze !== "ramu" && p >= k.a - 0.1 && p <= k.b) return k.v;
    if(k.t === "uzd" && p >= k.a - 0.08 && p <= k.b) return s.faze === "atvira" || s.faze === "reteja" ? "atvira" : "debesis";
  }
  if(atviroje(A, p) && (sv || b.sv.some(s => s.faze === "perspeja"))) return "aikstele";
  const m = artimiausias(b);
  if(m && m.s.faze !== "ramu" && m.z.a - p <= 0.12) return m.s.faze;
  if(b.prie >= 0) return "prie";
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
/* kitų kliūčių fazės */
function klFaze(k, s, rnd, ev){
  if(k.t === "per"){ if(s.faze === "ramu"){ s.faze = "arteja"; s.d = P.per.arteja; } else if(s.faze === "arteja"){ s.faze = "vaziuoja"; s.d = P.per.vaziuoja; } else { s.faze = "ramu"; s.d = tarp(P.per.ramu[0], P.per.ramu[1], rnd); } }
  else if(k.t === "uzd"){ if(s.faze === "atvira"){ s.faze = "debesis"; s.d = P.uzd.debesis; } else if(s.faze === "debesis"){ s.faze = "reteja"; s.d = P.uzd.reteja; } else { s.faze = "atvira"; s.d = tarp(P.uzd.atvira[0], P.uzd.atvira[1], rnd); } }
  else if(k.t === "suo"){ if(s.faze === "miega"){ s.faze = "bunda"; s.d = P.suo.bunda; } else if(s.faze === "bunda"){ s.faze = "budi"; s.d = tarp(P.suo.budi[0], P.suo.budi[1], rnd); } else { s.faze = "miega"; s.d = tarp(P.suo.miega[0], P.suo.miega[1], rnd); } }
  ev.push({ t: "faze", id: k.id, kl: k.t, faze: s.faze });
}
/* po nesėkmės Morta nestovi kliūties viduryje: atitraukiama prieš ją */
function saugiVieta(A, p){
  for(let q = 0; q < 6; q++){ let kito = false;
    for(const k of A.kl){
      if(k.t === "sok" && k.g0 != null && p > k.g0 - 0.03 && p < k.g1){ p = k.g0 - 0.03; kito = true; }
      else if(k.t === "sok" && p > k.a - P.sok.prie && p < k.b){ p = k.a - P.sok.prie - 0.002; kito = true; }
      else if((k.t === "led" || k.t === "per" || k.t === "uzd" || k.t === "suo") && p >= k.a - 0.005 && p <= k.b){ p = k.a - 0.012; kito = true; }
      else if(k.t === "pat" && p >= k.a - k.w - 0.005 && p <= k.b + k.w && !priedangoje(k, p)){ p = k.a - k.w - 0.012; kito = true; }
    }
    if(!kito) break; }
  return Math.max(0, p);
}

function zingsnis(b0, dt, laikoma, veik){
  const cp = o => o && Object.assign({}, o);
  const b = Object.assign({}, b0, { sv: b0.sv.map(cp), kl: b0.kl.map(cp), sok: cp(b0.sok), vez: cp(b0.vez), paima: cp(b0.paima), ant: cp(b0.ant) }), ev = [], A = b.A;
  if(b.baigta || !(dt > 0)) return { b, ivykiai: ev };
  b.t += dt; laikoma = !!laikoma; if(b.ramyb > 0) b.ramyb = Math.max(0, b.ramyb - dt);
  /* žibintai ir kitų kliūčių fazės */
  b.sv.forEach((s, k) => { s.t += dt; let ap = 0; while(s.t >= s.d && ap++ < 8){ s.t -= s.d; kitaFaze(s, A.sviesos[k], A, b.rnd, ev); } });
  A.kl.forEach(k => { const s = b.kl[k.id];
    if(k.t === "per" || k.t === "uzd" || k.t === "suo"){ s.t += dt; let ap = 0; while(s.t >= s.d && ap++ < 8){ s.t -= s.d; if(s.faze === "grauzia"){ s.faze = "miega"; s.d = tarp(P.suo.miega[0], P.suo.miega[1], b.rnd); ev.push({ t: "faze", id: k.id, kl: k.t, faze: s.faze }); } else klFaze(k, s, b.rnd, ev); } }
    else if(k.t === "pat"){ if(s.pauze > 0){ s.pauze -= dt; if(s.pauze <= 0){ s.pauze = 0; s.dir = -s.dir; } }
      else { s.x += s.dir * P.pat.v * dt; if(s.x >= k.b){ s.x = k.b; s.pauze = P.pat.pauze; } else if(s.x <= k.a){ s.x = k.a; s.pauze = P.pat.pauze; } } }
  });
  /* veiksmas */
  if(veik){ const v = veiksmas(b);
    if(v){ const k = A.kl[v.id], s = b.kl[v.id];
      if(v.k === "sok"){ b.sok = { id: k.id, p0: b.p, t: 0 }; b.ant = null; b.prie = -1; b.tupi = 0; ev.push({ t: "sok", id: k.id }); }
      else if(v.k === "kaulas"){ s.kaulas = false; s.faze = "grauzia"; s.t = 0; s.d = P.suo.grauzia; ev.push({ t: "kaulas", id: k.id }); }
      else if(v.k === "vez"){ s.naud = true; b.vez = { id: k.id, p0: b.p, t: 0 }; ev.push({ t: "vez", id: k.id }); }
      else if(v.k === "paimk"){ b.paima = { id: k.id, t: 0 }; b.tupi = 0; ev.push({ t: "paima", id: k.id }); } } }
  /* judėjimas */
  const p0 = b.p; let juda = false;
  if(b.vez){ const k = A.kl[b.vez.id]; b.vez.t += dt; const u = Math.min(1, b.vez.t / P.vez.T); b.p = b.vez.p0 + (k.b - b.vez.p0) * u; juda = true; b.tupi = 1;
    if(u >= 1){ b.p = k.b + 0.004; b.vez = null; ev.push({ t: "islipo", id: k.id }); } }
  else if(b.sok){ const k = A.kl[b.sok.id]; b.sok.t += dt; const u = Math.min(1, b.sok.t / P.sok.T); b.p = b.sok.p0 + (k.b + 0.003 - b.sok.p0) * u; juda = true; b.tupi = 0;
    if(u >= 1){ b.sok = null; ev.push({ t: "nusileido", id: k.id }); if(k.skesta) b.ant = { id: k.id, t: 0 }; } }
  else if(b.paima){ b.paima.t += dt; b.tupi = 0; if(b.paima.t >= P.elem.T){ b.kl[b.paima.id].paimta = true; b.elem++; ev.push({ t: "paimta", id: b.paima.id }); b.paima = null; } }
  else if(laikoma){ let np = Math.min(1, b.p + A.v * dt); const s = kitasSok(b);
    if(s && np > s.a - P.sok.prie){ np = Math.max(b.p, s.a - P.sok.prie); if(b.prie !== s.id){ b.prie = s.id; ev.push({ t: "prie", id: s.id }); } }
    juda = np > b.p + 1e-9; b.p = np; b.tupi = Math.max(0, b.tupi - dt / P.tupimas); }
  else b.tupi = Math.min(1, b.tupi + dt / P.tupimas);
  if(b.prie >= 0 && !(A.kl[b.prie] && b.p >= A.kl[b.prie].a - P.sok.prie - 1e-6)) b.prie = -1;
  if(b.sok || b.vez || b.paima) b.laik = false;                 /* šuolio, važiavimo ir ėmimo metu „eina/tupia“ neskelbiama */
  else { if(laikoma !== b.laik) ev.push({ t: laikoma ? "eina" : "tupia" }); b.laik = laikoma; }
  /* ledas, čerpės, kupstai: stovėti negalima */
  let atg = null;
  const ledas = A.kl.find(k => k.t === "led" && ruoze(k, b.p));
  if(ledas && !juda && !b.vez){ b.stov += dt; if(b.traska !== ledas.id && b.stov > P.led.ispejimas){ b.traska = ledas.id; ev.push({ t: "traska", id: ledas.id, v: ledas.v }); } if(b.stov > P.led.laikas) atg = { rusis: ledas.v, p: ledas.a - 0.03 }; }
  else { b.stov = Math.max(0, b.stov - dt * 1.5); if(!ledas) b.traska = -1; }
  if(b.ant && !b.sok){ const k = A.kl[b.ant.id]; b.ant.t += dt; if(b.p > k.g1 + 1e-6 || b.p < k.b - 0.01) b.ant = null; else if(b.ant.t > P.kup.laikas) atg = { rusis: "kupstas", p: k.g0 - 0.03 }; }
  /* matomumas ir pavojai */
  const matoma = !b.vez && (b.laik || b.tupi < 1 || !!b.sok || !!b.paima), kasSviecia = b.sv.some(s => s.faze === "sviecia");
  let priez = "";
  if(!b.vez && b.ramyb <= 0 && !atg){
    A.sviesos.forEach((z, k) => { if(!priez && b.sv[k].faze === "sviecia" && ruoze(z, b.p) && matoma) priez = z.v === "langas" ? "langas" : "zibintas"; });
    if(!priez && kasSviecia && !juda && atviroje(A, b.p)) priez = "aikstele";
    for(const k of A.kl){ if(priez) break; const s = b.kl[k.id];
      if(k.t === "pat"){ const d = patDeme(k, s); if(b.p >= d[0] && b.p <= d[1] && !(b.tupi >= 1 && !b.sok && !b.paima && priedangoje(k, b.p))) priez = k.v === "kareivis" ? "kareivis" : "patrulis"; }
      else if(k.t === "suk"){ const d = sukDeme(k, b.t); if(b.p >= d[0] && b.p <= d[1] && matoma) priez = "sargas"; }
      else if(k.t === "suo"){ if(s.faze === "budi" && ruoze(k, b.p)) priez = "suo"; }
      else if(k.t === "per"){ if(s.faze === "vaziuoja" && ruoze(k, b.p) && !b.sok){ if(k.v === "traukinys") atg = { rusis: "traukinys", p: k.a - 0.04 }; else priez = "roges"; } }
      else if(k.t === "uzd"){ if(s.faze === "atvira" && ruoze(k, b.p)) priez = k.v; }
    }
  }
  b.malone = priez ? b.malone + dt : 0;
  if(atg){
    const pa = b.p; b.p = saugiVieta(A, Math.max(0, atg.p)); b.stov = 0; b.ant = null; b.sok = null; b.paima = null; b.prie = -1; b.malone = 0; b.atgal++; b.ramyb = Math.max(b.ramyb, P.atgRamybe); b.traska = -1;
    ev.push({ t: "atgal", rusis: atg.rusis, p0: pa, p: b.p });
  } else if(b.malone > P.malone){
    const pa = b.p; b.p = saugiVieta(A, Math.max(0, b.p - P.atgal)); b.malone = 0; b.pastebeta++; b.nepastebeta = false; b.sok = null; b.paima = null; b.ant = null; b.prie = -1; b.stov = 0; b.ramyb = P.ramybe;
    b.sv.forEach(s => { s.faze = "ramu"; s.t = 0; s.d = P.ramybe; s.lojo = false; });
    A.kl.forEach(k => { const s = b.kl[k.id]; if(k.t === "pat" && s.pauze <= 0) s.dir = 1; });
    if(priez === "suo") ev.push({ t: "loja", id: (A.kl.find(k => k.t === "suo" && ruoze(k, pa)) || {}).id });
    ev.push({ t: "pastebeta", p0: pa, p: b.p, priez });
  }
  if(b.p >= 1){ b.p = 1; b.baigta = true; ev.push({ t: "baigta", nepastebeta: b.nepastebeta }); }
  return { b, ivykiai: ev };
}
/* žibinto ar kliūties fazės eiga 0–1 (scenai) */
const eiga = s => clamp(s.t / Math.max(0.001, s.d), 0, 1);

const API = { P, NAKTYS, naujaAtkarpa, pradzia, zingsnis, artimiausias, atviroje, pavojus, eiga, ruoze, veiksmas, kitasSok, patDeme, sukDeme, sukCentras, priedangoje };
root.KN_SL = API; if(typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
