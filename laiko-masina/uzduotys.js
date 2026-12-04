/* Laiko mašina – užduočių generatorius (veikia ir naršyklėje, ir node).
   window.LM_UZD = { tipai, marsrutai, sudaryti(marsrutas, n, seen, rnd, o), audra(marsrutas, seen, rnd, sutikti, o), ... }
   Užduotis: { tip, key, ev: [visų joje minimų įvykių id], pag: pagrindinio įvykio id (scena, faktas), ep, q, nur,
               ivestis: "metai" | "amzius" | "skaicius" | "pasirink" | "eile", ats, var: [{ t, id, at }], pa, f, rink: [id] } */
(function(){
"use strict";
const W = typeof window !== "undefined" ? window : global.window;
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o[k] == null ? m : o[k]);
const EPOCHOS = ["senove", "viduramziai", "ldk-kurimas", "atradimai", "respublika", "apsvieta", "pramone", "carine", "pirmasis-karas", "tarpukaris", "antrasis-karas", "sovietmetis", "saltasis-karas", "atgimimas", "siandiena"];
const MARSRUTAI = [
  { id: "senove", ep: ["senove", "viduramziai", "ldk-kurimas"] },
  { id: "naujieji", ep: ["atradimai", "respublika", "apsvieta"] },
  { id: "xix", ep: ["pramone", "carine", "pirmasis-karas"] },
  { id: "xx1", ep: ["tarpukaris", "antrasis-karas"] },
  { id: "xx2", ep: ["sovietmetis", "saltasis-karas", "atgimimas", "siandiena"] },
  { id: "visa", ep: EPOCHOS.slice() }
];
const TIPAI = ["metai", "amzius", "desimt", "pirmiau", "eile", "skirt", "tarp", "valdovas", "valdymas", "kartu"];
const KARTU_N = 5, KARTU_TOLI = 30;

/* ---------- duomenys ---------- */
let E = null, PAGAL = {}, VALD = [];
function paruosk(){
  if(E) return;
  const id = {}; E = [];
  [[W.LM_LT, true], [W.LM_PAS, false]].forEach(([a, lt]) => (a || []).forEach(e => {
    if(!e || typeof e.y !== "number" || !isFinite(e.y) || e.y === 0 || e.y !== Math.round(e.y) || !e.pav || !e.pr || !e.f || EPOCHOS.indexOf(e.ep) < 0) return;
    let k = String(e.id || e.pav); while(id[k]) k += "-2"; id[k] = 1;
    E.push({ id: k, y: e.y, d: e.d || "", pav: String(e.pav), pr: String(e.pr), f: String(e.f), ep: e.ep, sv: e.sv === 1 || e.sv === 3 ? e.sv : 2, k: e.k || 0, lt: lt });
  }));
  /* tas pats įvykis abiejose rinkmenose (tie patys metai ir bent du bendri pavadinimo žodžiai) – paliekamas tik Lietuvos įrašas */
  const kam = s => s.toLowerCase().split(/[^a-ząčęėįšųūž]+/).filter(z => z.length >= 5).map(z => z.slice(0, 5));
  E = E.filter(e => e.lt || !E.some(x => x.lt && x.y === e.y && kam(x.pav).filter(z => kam(e.pav).indexOf(z) >= 0).length >= 2));
  E.sort((a, b) => a.y - b.y || (a.id < b.id ? -1 : 1));
  E.forEach(e => { PAGAL[e.id] = e; });
  VALD = (W.LM_VALDOVAI || []).filter(v => v && v.v && typeof v.nuo === "number" && (v.iki == null || typeof v.iki === "number")).map(v => ({ v: String(v.v), nuo: v.nuo, iki: v.iki == null ? null : v.iki, tit: String(v.tit || "") }));
}

/* ---------- skaičiai ir žodžiai ---------- */
function romen(n){ const R = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]; let s = ""; n = Math.abs(n); R.forEach(([v, r]) => { while(n >= v){ s += r; n -= v; } }); return s; }
/* amžius: 1410 → 15, 1900 → 19, 2001 → 21; pr. Kr.: −776 → −8, −500 → −5 */
function amzius(y){ const a = Math.floor((Math.abs(y) + 99) / 100); return y < 0 ? -a : a; }
function T(){ return W.MK_T.u; }
function metaiT(y){ return y < 0 ? fmt(T().metaiPr, { y: -y }) : fmt(T().metai, { y: y }); }
function amziusT(a){ return a < 0 ? fmt(T().amzPr, { a: romen(a) }) : fmt(T().amz, { a: romen(a) }); }
/* forma: 0 – vardininkas (21 metai), 1 – įnagininkas (2 metais per vėlai); kilmininkas (10 metų) – kai baigiasi 0 arba 11–19 */
function metuZodis(n, forma){ n = Math.abs(n); const d = n % 10, s = n % 100; return (d === 0 || (s > 10 && s < 20)) ? T().met[2] : T().met[forma ? 1 : 0]; }
function ivT(e){ return fmt(T().ivykis, { y: metaiT(e.y), pav: e.pav }); }
function laikT(v){ return fmt(v.iki == null ? T().pa.laikNuo : v.iki === v.nuo ? T().pa.laikVien : T().pa.laik, v); }
function desimtT(a){ return fmt(T().desimt, { a: a, b: a + 9 }); }
/* kurią epochos sceną rodyti nukeliavus į metus y (lt – ar užduotis apie Lietuvą) */
function epochaMetams(y, lt){
  if(y < 476) return "senove"; if(y < 1009) return "viduramziai"; if(y <= 1492) return lt ? "ldk-kurimas" : "viduramziai";
  if(y <= 1648) return lt ? "respublika" : "atradimai"; if(y <= 1795) return lt ? "respublika" : "apsvieta";
  if(y < 1914) return lt ? "carine" : "pramone"; if(y <= 1918) return "pirmasis-karas"; if(y < 1939) return "tarpukaris"; if(y <= 1945) return "antrasis-karas";
  if(y < 1988) return lt ? "sovietmetis" : "saltasis-karas"; if(y <= 1993) return lt || y > 1991 ? "atgimimas" : "saltasis-karas"; return "siandiena";
}
/* artimiausias banko įvykis metams y (užuomina suklydus); be – praleidžiami id */
function artimiausias(y, be){ paruosk(); let ger = null, gd = 1e9; E.forEach(e => { if(be && be.indexOf(e.id) >= 0) return; const d = Math.abs(e.y - y) + (e.sv - 1) * 0.2; if(d < gd){ gd = d; ger = e; } }); return ger; }
/* valdovai, valdę metais y (ribiniais metais – abu) */
function valdovaiMetais(y){ paruosk(); return VALD.filter(v => v.nuo <= y && y <= (v.iki == null ? 9999 : v.iki)); }
/* vienareikšmis valdovas: metai griežtai valdymo viduje ir niekas kitas tais metais nevaldė */
function valdovasTikras(y){ const a = valdovaiMetais(y); if(a.length !== 1) return null; const v = a[0]; return v.nuo < y && (v.iki == null || y < v.iki) ? v : null; }

function marsrutas(id){ return MARSRUTAI.find(m => m.id === id) || MARSRUTAI[0]; }
function ivykiai(id){ paruosk(); const m = marsrutas(id); return E.filter(e => m.ep.indexOf(e.ep) >= 0); }
function turiPrKr(id){ return ivykiai(id).some(e => e.y < 0); }

/* ---------- sudarymas ---------- */
function sudaryti(mid, n, seen, rnd, o){
  paruosk(); o = o || {}; seen = seen || {}; rnd = rnd || Math.random; n = n || 8;
  const pool = ivykiai(mid), used = {}, keys = {}, out = [];
  const matyta = pool.filter(e => seen[e.id]).length / Math.max(1, pool.length), sunkus = matyta >= 0.6;
  const ri = k => Math.floor(rnd() * k), maisyk = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = ri(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const laisvas = e => !used[e.id];
  /* svertinis įvykio parinkimas: nematyti pirmiau; sv 1–2 pirmiau, sv 3 – kai didžioji maršruto dalis jau matyta */
  function imk(sar, be){
    let viso = 0; const w = sar.map(e => { if(!laisvas(e) || (be && be[e.id])) return 0; const s = seen[e.id] || 0;
      let k = e.sv === 1 ? 3 : e.sv === 2 ? (matyta < 0.25 ? 1.5 : 2.2) : (sunkus ? 1.6 : 0.04); k *= s ? 1 / (1 + s) : 4; viso += k; return k; });
    if(viso <= 0) return null; let r = rnd() * viso; for(let i = 0; i < sar.length; i++){ r -= w[i]; if(r < 0) return sar[i]; } return sar[sar.length - 1];
  }
  const arti = (e, sar, nuo, iki, f) => sar.filter(x => x.id !== e.id && laisvas(x) && Math.abs(x.y - e.y) >= nuo && Math.abs(x.y - e.y) <= iki && (!f || f(x)));
  const vr = (e, at) => ({ t: e.pav, id: e.id, at: at == null ? metaiT(e.y) : at });

  const GEN = {
    metai(){ const e = imk(pool); if(!e) return null;
      return { tip: "metai", key: "metai:" + e.id, ev: [e.id], pag: e.id, q: e.pr, nur: T().nur.metai, ivestis: "metai", ats: e.y, pa: fmt(T().pa.metai, { pav: e.pav, y: metaiT(e.y) }), rink: [e.id] }; },
    amzius(){ const e = imk(pool); if(!e) return null; const a = amzius(e.y);
      return { tip: "amzius", key: "amzius:" + e.id, ev: [e.id], pag: e.id, q: e.pr, nur: T().nur.amzius, ivestis: "amzius", ats: a, pa: fmt(T().pa.amzius, { pav: e.pav, y: metaiT(e.y), a: amziusT(a) }), rink: [e.id] }; },
    desimt(){ const e = imk(pool.filter(x => x.y >= 1000 && x.sv >= 2)); if(!e) return null; const d = Math.floor(e.y / 10) * 10;
      const kiti = maisyk([-30, -20, -10, 10, 20, 30].filter(k => d + k >= 1000 && d + k <= 2020)).slice(0, 3); if(kiti.length < 3) return null;
      const v = kiti.map(k => d + k).concat([d]).sort((a, b) => a - b);
      return { tip: "desimt", key: "desimt:" + e.id, ev: [e.id], pag: e.id, q: e.pr, nur: T().nur.desimt, ivestis: "pasirink", ats: v.indexOf(d), var: v.map(x => ({ t: desimtT(x), at: "" })), pa: fmt(T().pa.desimt, { pav: e.pav, y: metaiT(e.y) }), rink: [e.id] }; },
    pirmiau(){ const a = imk(pool); if(!a) return null; const k = arti(a, pool, 1, 120); const b = imk(k); if(!b) return null;
      const pr = a.y < b.y ? a : b, vl = pr === a ? b : a, v = rnd() < 0.5 ? [a, b] : [b, a];
      return { tip: "pirmiau", key: "pirmiau:" + [a.id, b.id].sort().join("+"), ev: [a.id, b.id], pag: pr.id, q: T().q.pirmiau, nur: T().nur.pirmiau, ivestis: "pasirink", ats: v.indexOf(pr), var: v.map(x => vr(x)), pa: fmt(T().pa.pirmiau, { a: ivT(pr), b: ivT(vl) }), rink: [a.id, b.id] }; },
    eile(){ const kiek = sunkus || rnd() < 0.35 ? 4 : 3, a = imk(pool); if(!a) return null; const s = [a], be = {}; be[a.id] = 1;
      for(let i = 1; i < kiek; i++){ const k = pool.filter(x => laisvas(x) && !be[x.id] && s.every(z => z.y !== x.y) && Math.abs(x.y - a.y) <= 250); const b = imk(k); if(!b) return null; s.push(b); be[b.id] = 1; }
      const tv = s.slice().sort((x, y) => x.y - y.y), v = maisyk(s); if(v.every((x, i) => x === tv[i])) v.reverse();
      return { tip: "eile", key: "eile:" + s.map(x => x.id).sort().join("+"), ev: s.map(x => x.id), pag: tv[0].id, q: T().q.eile, nur: T().nur.eile, ivestis: "eile", ats: tv.map(x => v.indexOf(x)), var: v.map(x => vr(x)), pa: fmt(T().pa.eile, { s: tv.map(ivT).join(" → ") }), rink: s.map(x => x.id) }; },
    skirt(){ const a = imk(pool.filter(x => x.sv <= 2 || sunkus)); if(!a) return null; const k = arti(a, pool, 1, 300, x => (x.y < 0) === (a.y < 0) && (x.sv <= 2 || sunkus)); const b = imk(k); if(!b) return null;
      const pr = a.y < b.y ? a : b, vl = pr === a ? b : a, d = vl.y - pr.y;
      return { tip: "skirt", key: "skirt:" + [a.id, b.id].sort().join("+"), ev: [a.id, b.id], pag: vl.id, q: T().q.skirt, nur: T().nur.skirt, ivestis: "skaicius", ats: d, var: [vr(pr), vr(vl)], pa: fmt(T().pa.skirt, { a: ivT(pr), b: ivT(vl), n: d, m: metuZodis(d, 0) }), rink: [a.id, b.id] }; },
    tarp(){ const c = imk(pool); if(!c) return null;
      const a = imk(arti(c, pool, 1, 150, x => x.y < c.y)), b = imk(arti(c, pool, 1, 150, x => x.y > c.y)); if(!a || !b) return null;
      const be = {}; [a, b, c].forEach(x => { be[x.id] = 1; }); const kl = [];
      for(let i = 0; i < 2; i++){ const d = imk(pool.filter(x => !be[x.id] && (x.y < a.y || x.y > b.y) && x.y > a.y - 400 && x.y < b.y + 400)); if(!d) return null; kl.push(d); be[d.id] = 1; }
      const v = maisyk([c].concat(kl));
      return { tip: "tarp", key: "tarp:" + a.id + "+" + b.id + ">" + c.id, ev: [a.id, b.id, c.id].concat(kl.map(x => x.id)), pag: c.id, q: T().q.tarp, nur: T().nur.tarp, ivestis: "pasirink", ats: v.indexOf(c), rib: [vr(a), vr(b)], var: v.map(x => vr(x)), pa: fmt(T().pa.tarp, { a: ivT(a), b: ivT(b), c: ivT(c) }), rink: [c.id] }; },
    valdovas(){ const e = imk(pool.filter(x => x.lt && valdovasTikras(x.y))); if(!e) return null; const v = valdovasTikras(e.y), i = VALD.indexOf(v);
      const kiti = [], vard = {}; vard[v.v] = 1; let zing = 1; const eil = [];
      while(eil.length < VALD.length){ [i - zing, i + zing].forEach(j => { if(j >= 0 && j < VALD.length) eil.push(VALD[j]); }); zing++; if(zing > VALD.length) break; }
      const kand = eil.filter(x => { if(vard[x.v]) return false; vard[x.v] = 1; return true; }).slice(0, 6); maisyk(kand).slice(0, 3).forEach(x => kiti.push(x)); if(kiti.length < 3) return null;
      const vv = maisyk([v].concat(kiti)), nauj = e.y >= 1900;
      return { tip: "valdovas", key: "valdovas:" + e.id, ev: [e.id, "v:" + v.v], pag: e.id, q: e.pr, nur: nauj ? T().nur.valdovasN : T().nur.valdovas, ivestis: "pasirink", ats: vv.indexOf(v), var: vv.map(x => ({ t: x.v, at: VALD.filter(z => z.v === x.v).map(laikT).join(", ") })), pa: fmt(nauj ? T().pa.valdovasN : T().pa.valdovas, { pav: e.pav, y: metaiT(e.y), v: v.v, tit: v.tit, laik: laikT(v) }), rink: [e.id], vald: v.v }; },
    valdymas(){ const y0 = Math.min.apply(null, pool.map(e => e.y)), y1 = Math.max.apply(null, pool.map(e => e.y));
      const k = VALD.filter(v => !v.x && VALD.filter(z => z.v === v.v).length === 1 && v.nuo >= y0 && v.nuo <= y1 && !used["v:" + v.v]); if(!k.length) return null;
      let v = null, gs = 1e9; for(let i = 0; i < 3; i++){ const x = k[ri(k.length)], s = seen["t:valdymas:" + x.v] || 0; if(s < gs){ gs = s; v = x; } }
      const sab = /^karalius$/i.test(v.tit) ? T().q.valdymasK : /kunigaik|karalius/i.test(v.tit) ? T().q.valdymasD : T().q.valdymasP;
      return { tip: "valdymas", key: "valdymas:" + v.v, ev: ["v:" + v.v], pag: null, lt: true, y: v.nuo, q: fmt(sab, { v: v.v }), nur: T().nur.valdymas, ivestis: "metai", ats: v.nuo, pa: fmt(T().pa.valdymas, { v: v.v, tit: v.tit, laik: laikT(v) }), rink: [], vald: v.v }; },
    kartu(){ const pasVisi = E.filter(x => !x.lt), e = imk(pool.filter(x => x.lt && pasVisi.some(p => Math.abs(p.y - x.y) <= KARTU_N && laisvas(p)))); if(!e) return null;
      const c = imk(pasVisi.filter(p => Math.abs(p.y - e.y) <= KARTU_N)); if(!c) return null;
      const toli = pasVisi.filter(p => laisvas(p) && Math.abs(p.y - e.y) >= KARTU_TOLI).sort((x, y) => Math.abs(x.y - e.y) - Math.abs(y.y - e.y)).slice(0, 9); if(toli.length < 3) return null;
      const kl = maisyk(toli).slice(0, 3), v = maisyk([c].concat(kl));
      return { tip: "kartu", key: "kartu:" + e.id + ">" + c.id, ev: [e.id, c.id].concat(kl.map(x => x.id)), pag: e.id, q: fmt(T().q.kartu, { pav: e.pav }), nur: fmt(T().nur.kartu, { n: KARTU_N }), ivestis: "pasirink", ats: v.indexOf(c), var: v.map(x => vr(x)), pa: fmt(T().pa.kartu, { a: ivT(e), b: ivT(c) }), rink: [e.id, c.id] }; }
  };

  /* tipų planas: trys „tikslių metų“ užduotys ir po vieną kitų tipų; pirmoji visada – metai */
  let planas = o.tipai ? o.tipai.slice() : null;
  if(!planas){ const kiti = maisyk(TIPAI.filter(t => t !== "metai")); planas = ["metai", "metai", "metai"].concat(kiti.slice(0, Math.max(0, n - 3))); while(planas.length < n) planas.push("metai");
    planas = ["metai"].concat(maisyk(planas.slice(1, n))); }
  for(let i = 0; i < n; i++){
    let ger = null, gs = 1e9; const eil = [planas[i % planas.length]].concat(o.tipai ? [] : ["metai", "amzius", "pirmiau"]);
    for(let ti = 0; ti < eil.length && !ger; ti++){
      for(let b = 0, rasta = 0; b < 30 && rasta < 3; b++){
        const u = GEN[eil[ti]](); if(!u || keys[u.key] || u.ev.some(id => used[id])) continue;
        const s = (seen["t:" + u.key] || 0) * 3 + u.ev.reduce((a, id) => a + (seen[id] ? 1 : 0), 0) / u.ev.length; rasta++; if(s < gs){ gs = s; ger = u; }
      }
    }
    if(!ger) break;
    const pg = ger.pag ? PAGAL[ger.pag] : null;
    ger.ep = pg ? pg.ep : epochaMetams(ger.y, true); ger.f = pg ? pg.f : ""; if(pg){ ger.y = pg.y; ger.lt = pg.lt; ger.pav = pg.pav; }
    ger.pa = ger.pa.replace(/\.\.+/g, "."); ger.bc = turiPrKr(mid); keys[ger.key] = 1; ger.ev.forEach(id => { used[id] = 1; }); out.push(ger);
  }
  return out;
}

/* ---------- Laiko audra: 5 maršruto įvykiai, kuriuos reikia sudėti nuo seniausio iki naujausio ----------
   audra(marsrutas, seen, rnd, sutikti, o) → { ev: [id], var: [{ t, id, at, y }] (sumaišyta), ats: [kortelių indeksai chronologine tvarka], pa }
   Pirmenybė – šioje kelionėje sutiktiems (sutikti: id sąrašas) ir sv 1–2 įvykiams; bet kurių dviejų įvykių metai skiriasi bent AUDRA_TARPAS metų;
   „Visa istorija“ – visi penki iš skirtingų epochų; o.be – ankstesnės audros įvykiai (kartojant audrą parenkami kiti). */
const AUDRA_N = 5, AUDRA_TARPAS = 5;
function audra(mid, seen, rnd, sutikti, o){
  paruosk(); o = o || {}; seen = seen || {}; rnd = rnd || Math.random;
  const pool = ivykiai(mid), visa = marsrutas(mid).ep.length > 6, met = {}, be = {}; (sutikti || []).forEach(id => { met[id] = 1; }); (o.be || []).forEach(id => { be[id] = 1; });
  const sunkus = pool.filter(e => seen[e.id]).length / Math.max(1, pool.length) >= 0.6;
  const metK = Math.max(8, pool.length / 6), svoris = e => (met[e.id] ? metK : 1) * (e.sv === 1 ? 3 : e.sv === 2 ? 2 : sunkus ? 0.5 : 0.03) * (be[e.id] ? 0.05 : 1);
  const tinka = (e, s) => s.every(x => x.id !== e.id && Math.abs(x.y - e.y) >= AUDRA_TARPAS && x.pav !== e.pav && (!visa || x.ep !== e.ep));
  let s = null;
  for(let b = 0; b < 80 && !s; b++){ const r = [];
    while(r.length < AUDRA_N){ const k = pool.filter(e => (b >= 60 || sunkus || e.sv <= 2 || met[e.id]) && tinka(e, r));   /* sv 3 – tik sutikti kelionėje arba kai maršrutas jau pažįstamas */ if(!k.length) break; let viso = 0; const w = k.map(e => { const v = svoris(e); viso += v; return v; }); let x = rnd() * viso, i = 0; while(i < k.length - 1 && (x -= w[i]) >= 0) i++; r.push(k[i]); }
    if(r.length === AUDRA_N) s = r; }
  if(!s){ /* atsarginis kelias: iš eilės nuo seniausio, kas AUDRA_TARPAS metų */ const r = []; pool.forEach(e => { if(r.length < AUDRA_N && tinka(e, r)) r.push(e); }); if(r.length < AUDRA_N) return null; s = r; }
  const tv = s.slice().sort((a, b) => a.y - b.y); let v = s.slice(); for(let i = v.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)), t = v[i]; v[i] = v[j]; v[j] = t; } if(v.every((x, i) => x === tv[i])) v.reverse();
  return { ev: tv.map(x => x.id), var: v.map(x => ({ t: x.pav, id: x.id, at: metaiT(x.y), y: x.y })), ats: tv.map(x => v.indexOf(x)), pa: fmt(T().pa.eile, { s: tv.map(ivT).join(" → ") }).replace(/\.\.+/g, ".") };
}

W.LM_UZD = { tipai: TIPAI, marsrutai: MARSRUTAI, epochos: EPOCHOS, KARTU_N: KARTU_N, KARTU_TOLI: KARTU_TOLI, AUDRA_N: AUDRA_N, AUDRA_TARPAS: AUDRA_TARPAS, sudaryti, audra, ivykiai, visi(){ paruosk(); return E; }, pagal(id){ paruosk(); return PAGAL[id]; }, valdovai(){ paruosk(); return VALD; },
  romen, amzius, metaiT, amziusT, metuZodis, epochaMetams, artimiausias, valdovaiMetais, valdovasTikras, turiPrKr, fmt };
})();
