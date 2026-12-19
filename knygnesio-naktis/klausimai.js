/* Knygnešio naktis – užduočių generatoriai (nepriklauso nuo sąsajos ir scenos).
   Naršyklėje: window.KN_VAR; node: module.exports. Reikia: tekstai.lt.js (KN_T) ir duom/k1.js … k6.js (KN_K1 … KN_K6).
   Teisingas atsakymas VISADA imamas iš banko įrašo; klaidingi variantai – iš kitų tos nakties įrašų arba (metai) pasislinkę ±2…±25 m.
   Užduoties id: rūšis|įrašo id[|variantas], eilės – eile|id1+id2+id3[+id4] (chronologine tvarka).
   Paaiškinimo eilutės (fakt, kodel) – tekstas arba { pre?, h, t }: h – terminas / metai / vardas (sąsaja rodo kaip žymą), t – banko sakinys nepakeistas
   (pirmoji raidė niekada automatiškai nemažinama, kad nenukentėtų tikriniai vardai). */
(function(root){
"use strict";
const T = () => root.KN_T;
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o && o[k] != null ? o[k] : m);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function seeded(a){ a = a >>> 0 || 1; return function(){ a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shuffle = (a, rnd) => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
const ZOD = s => String(s).split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
const MET = new Date().getFullYear();

/* ---------- bankas ---------- */
const NAKTYS = [1, 2, 3, 4, 5, 6];
const RUSYS = ["metai", "eile", "asmuo", "savoka", "tiesa", "klausimas", "pasekme"];
const TRUMPOS = ["tiesa", "metai", "asmuo", "savoka", "klausimas"];
const PATIKRA = { metai: "keltininkas", eile: "kryzkele", asmuo: "daraktorius", savoka: "daraktorius", tiesa: "zandaras", klausimas: "ukininkas", pasekme: "kryzkele" };
const FIN = { n: 5, s: 60, m: 6 }, BOSAS = { n: 8, s: 100, m: 6 };
let BANK = {}, BY = {}, R = {};
function init(jega){
  if(init.ok && !jega) return; init.ok = true; BANK = {}; BY = {}; R = {};
  for(const n of NAKTYS){ BANK[n] = (root["KN_K" + n] || []).filter(x => x && x.id); R[n] = { ivykis: [], asmuo: [], savoka: [], teiginys: [], klausimas: [], priezastis: [], leidinys: null, zinynas: null, siuzetas: null, epilogas: null };
    for(const x of BANK[n]){ BY[x.id] = { n, x }; const r = R[n];
      if(Array.isArray(r[x.tipas])) r[x.tipas].push(x); else if(x.tipas in r) r[x.tipas] = x; } }
}
const visiIvykiai = () => NAKTYS.reduce((a, n) => a.concat(R[n].ivykis), []);

/* ---------- pagalbinės ---------- */
const metuT = (nuo, iki) => iki ? nuo + "–" + iki + " m." : nuo + " m.";
const ivMetai = x => metuT(x.nuo, x.iki);
const taskas = s => /[.?!…]$/.test(s) ? s : s + ".";
/* žinyno punktas, labiausiai susijęs su tekstu (bendros žodžių šaknys ir metai) */
const kamienai = s => new Set(String(s).toLowerCase().split(/[^\p{L}\d]+/u).filter(w => w.length >= 4 || /^\d{4}$/.test(w)).map(w => /^\d+$/.test(w) ? w : w.slice(0, 5)));
function zinynoPunktas(n, tekstas){
  const Z = R[n] && R[n].zinynas; if(!Z || !Z.punktai || !Z.punktai.length) return null;
  const k = kamienai(tekstas); let best = null, bs = 0;
  for(const p of Z.punktai){ let s = 0; for(const w of kamienai(p)) if(k.has(w)) s += /^\d+$/.test(w) ? 2 : 1; if(s > bs){ bs = s; best = p; } }
  return bs > 0 ? best : null;
}
/* eilė: chronologiškai rikiuojama, gretimų įvykių pradžios skiriasi ≥ 2 m. ir laikotarpiai nepersidengia */
function eileGalima(a){
  const s = a.slice().sort((p, q) => p.nuo - q.nuo);
  for(let i = 1; i < s.length; i++){ const p = s[i - 1], q = s[i]; if(q.nuo - p.nuo < 2 || q.nuo <= (p.iki || p.nuo)) return false; }
  return true;
}
const chrono = a => a.slice().sort((p, q) => p.nuo - q.nuo || (p.iki || p.nuo) - (q.iki || q.nuo));

/* ---------- klaidingi metai ---------- */
function klaidingiMetai(x, n, rnd){
  const rakt = (a, b) => a + "|" + (b || ""), tikras = rakt(x.nuo, x.iki), out = [], nuos = [x.nuo];
  const tinka = (a, b) => { if(a < 100 || (b || a) > MET) return false; if(rakt(a, b) === tikras) return false; if(nuos.some(v => Math.abs(v - a) < 2)) return false; return true; };
  const ideti = (a, b) => { if(out.length < 3 && tinka(a, b)){ out.push([a, b || null]); nuos.push(a); } };
  /* 1–2 iš kitų tos nakties įvykių (to paties pavidalo: metai ar laikotarpis) */
  const kiti = shuffle(R[n].ivykis.filter(y => y.id !== x.id && !!y.iki === !!x.iki), rnd); const kiekKitu = 1 + Math.floor(rnd() * 2);
  for(const y of kiti){ if(out.length >= kiekKitu) break; ideti(y.nuo, y.iki); }
  /* likę – pasislinkę ±2…±25 m. (laikotarpio trukmė išlaikoma) */
  for(let k = 0; k < 80 && out.length < 3; k++){ const d = (2 + Math.floor(rnd() * 24)) * (rnd() < 0.5 ? -1 : 1); ideti(x.nuo + d, x.iki ? x.iki + d : null); }
  for(let d = 2; out.length < 3 && d < 60; d++){ ideti(x.nuo - d, x.iki ? x.iki - d : null); ideti(x.nuo + d, x.iki ? x.iki + d : null); }
  return out;
}
function kitasIvykisSuMetais(n, a, b, beId){ return R[n].ivykis.find(y => y.id !== beId && y.nuo === a && (y.iki || null) === (b || null)); }

/* ---------- užduoties kūrimas ---------- */
function bazinis(kind, id, n, nur, q, kortos, okT, rnd){
  /* kortos – [{t, kodel?}], pirmoji – teisinga; sumaišoma */
  const ord = shuffle(kortos.map((o, i) => i), rnd), opts = ord.map(i => kortos[i]), ok = ord.indexOf(0);
  const kl = opts.map((o, i) => i).filter(i => i !== ok);
  return { id, sid: id, kind, kr: n, ui: "var", pav: T().u[kind].pav, nur, q, opts, ok, teis: okT || kortos[0].t, hint: { sal: pick(kl, rnd) }, tipas: PATIKRA[kind] };
}
function kurk(kind, rid, v, rnd){
  init(); rnd = rnd || Math.random; const U = T().u, Pp = T().p;
  if(kind === "eile") return kurkEile(rid.split("+"), rnd);
  const rec = BY[rid]; if(!rec) return null; const x = rec.x, n = rec.n; let u = null;
  if(kind === "metai" && x.tipas === "ivykis"){
    const kl = klaidingiMetai(x, n, rnd); if(kl.length < 3) return null;
    const kortos = [{ t: ivMetai(x) }].concat(kl.map(([a, b]) => { const y = kitasIvykisSuMetais(n, a, b, x.id); return { t: metuT(a, b), kodel: y ? { h: metuT(a, b), t: taskas(y.eil) } : "" }; }));
    u = bazinis(kind, "metai|" + x.id, n, U.metai.nur, x.klaus, kortos, null, rnd);
    u.fakt = { h: ivMetai(x), t: taskas(x.eil) }; u.why = x.apr; u.irasai = [x.id];
  }
  else if(kind === "asmuo" && x.tipas === "asmuo"){
    const i = +v || 0; if(!x.klaus[i]) return null; const ne = new Set((x.ne || []).concat([x.vardas]));
    /* klaidingi variantai – tos pačios lyties (kad atsakymo nebūtų galima atspėti iš „Kuri…“ / „Kuris…“); jei nakties neužtenka – iš kitų nakčių */
    const tinka = y => y.id !== x.id && !ne.has(y.vardas) && !(y.ne || []).includes(x.vardas) && (y.lytis || "v") === (x.lytis || "v");
    let kiti = shuffle(R[n].asmuo.filter(tinka), rnd).slice(0, 3);
    if(kiti.length < 3){ const jau = new Set(kiti.map(y => y.vardas)); for(const k of NAKTYS) if(k !== n) for(const y of shuffle(R[k].asmuo.filter(tinka), rnd)) if(kiti.length < 3 && !jau.has(y.vardas)){ jau.add(y.vardas); kiti.push(y); } }
    if(kiti.length < 3) return null;
    const kortos = [{ t: x.vardas }].concat(kiti.map(y => ({ t: y.vardas, kodel: { h: y.vardas, t: y.apr } })));
    u = bazinis(kind, "asmuo|" + x.id + "|" + i, n, U.asmuo.nur, x.klaus[i], kortos, null, rnd);
    u.fakt = { h: x.vardas, t: x.apr }; u.why = ""; u.irasai = [x.id];
  }
  else if(kind === "savoka" && x.tipas === "savoka"){
    const kiti = shuffle(R[n].savoka.filter(y => y.id !== x.id && y.zodis.toLowerCase() !== x.zodis.toLowerCase()), rnd);
    if(v === "a"){                                 /* „Ką reiškia …?“ – 3 apibrėžimai */
      if(kiti.length < 2) return null; const k2 = kiti.slice(0, 2);
      const kortos = [{ t: taskas(x.apibr) }].concat(k2.map(y => ({ t: taskas(y.apibr), kodel: fmt(Pp.kitaSavA, { z: y.zodis }) })));
      u = bazinis(kind, "savoka|" + x.id + "|a", n, U.savoka.nurA, "„" + x.zodis + "“", kortos, null, rnd); u.ilgi = true;
    } else {                                       /* „Kaip vadinama: …?“ – 4 sąvokos */
      if(kiti.length < 3) return null; const k3 = kiti.slice(0, 3);
      const kortos = [{ t: x.zodis }].concat(k3.map(y => ({ t: y.zodis, kodel: { h: "„" + y.zodis + "“", t: taskas(y.apibr) } })));
      u = bazinis(kind, "savoka|" + x.id + "|z", n, U.savoka.nurZ, taskas(x.apibr), kortos, null, rnd);
    }
    u.fakt = { h: "„" + x.zodis + "“", t: taskas(x.apibr) }; u.why = ""; u.irasai = [x.id];
  }
  else if(kind === "tiesa" && x.tipas === "teiginys"){
    const opts = T().tiesaV.map(t => ({ t })), ok = x.tiesa ? 0 : 1;
    u = { id: "tiesa|" + x.id, sid: "tiesa|" + x.id, kind, kr: n, ui: "tiesa", pav: U.tiesa.pav, nur: U.tiesa.nur, q: x.t, opts, ok, teis: opts[ok].t, tipas: PATIKRA[kind],
      fakt: x.tiesa ? Pp.tiesaT : Pp.tiesaN, why: x.paaisk, irasai: [x.id] };
    const zp = zinynoPunktas(n, x.t); u.hint = { txt: zp ? fmt(T().h.zin, { p: zp }) : T().h.tiesa };
  }
  else if(kind === "klausimas" && x.tipas === "klausimas"){
    const kortos = [{ t: x.ats }].concat(x.kl.map(t => ({ t, kodel: "" })));
    u = bazinis(kind, "klausimas|" + x.id, n, U.klausimas.nur, x.q, kortos, null, rnd); u.fakt = ""; u.why = x.paaisk; u.irasai = [x.id];
  }
  else if(kind === "pasekme" && x.tipas === "priezastis"){
    const kiti = shuffle(R[n].priezastis.filter(y => y.id !== x.id && y.pasek !== x.pasek), rnd).slice(0, 2); if(kiti.length < 2) return null;
    const kortos = [{ t: x.pasek }].concat(kiti.map(y => ({ t: y.pasek, kodel: { pre: Pp.kitaPasek, h: Pp.priez, t: taskas(y.prie) } })));
    u = bazinis(kind, "pasekme|" + x.id, n, U.pasekme.nur, x.prie.replace(/[.]$/, "") + "…", kortos, null, rnd); u.ilgi = true;
    u.fakt = ""; u.why = x.paaisk; u.irasai = [x.id];
  }
  if(!u) return null;
  u.zodz = ZOD(u.q) + u.opts.reduce((s, o) => s + ZOD(o.t), 0);
  return u;
}
function kurkEile(ids, rnd){
  const xs = ids.map(id => BY[id] && BY[id].x).filter(x => x && x.tipas === "ivykis"); if(xs.length < 3 || xs.length !== ids.length || !eileGalima(xs)) return null;
  const ch = chrono(xs), id = "eile|" + ch.map(x => x.id).join("+"), nt = new Set(ch.map(x => BY[x.id].n)), n = nt.size === 1 ? BY[ch[0].id].n : 0;
  const opts = shuffle(ch, rnd).map(x => ({ t: x.eil, m: ivMetai(x), id: x.id })), ok = ch.map(x => opts.findIndex(o => o.id === x.id));
  const U = T().u, zp = zinynoPunktas(BY[ch[0].id].n, ch.map(x => x.eil).join(" "));
  const u = { id, sid: id, kind: "eile", kr: n, ui: "eile", pav: U.eile.pav, nur: U.eile.nur, q: U.eile.q, opts, ok, tipas: PATIKRA.eile, irasai: ch.map(x => x.id),
    teis: ch.map(x => x.eil).join(" → "), fakt: "", why: "", eilAts: ch.map(x => ({ t: x.eil, m: ivMetai(x) })), hint: { txt: zp ? fmt(T().h.zin, { p: zp }) : fmt(T().h.eile, { e: ch[0].eil }) } };
  u.zodz = ZOD(u.q) + opts.reduce((s, o) => s + ZOD(o.t), 0);
  return u;
}
const pagalId = (id, rnd) => { const a = String(id).split("|"); return kurk(a[0], a[1], a[2] || "", rnd); };

/* ---------- galimos užduotys ---------- */
const POOL = {};
function aibe(n, kind){                              /* n = 1–6 (įrašų naktis); eilės čia nėra */
  init(); const k = n + ":" + kind; if(POOL[k]) return POOL[k]; const r = R[n], out = [];
  if(kind === "metai") r.ivykis.forEach(x => out.push({ id: "metai|" + x.id, ir: [x.id], tr: true }));
  if(kind === "asmuo" && r.asmuo.length >= 4) r.asmuo.forEach(x => x.klaus.forEach((q, i) => out.push({ id: "asmuo|" + x.id + "|" + i, ir: [x.id], tr: q.length <= 110 })));
  if(kind === "savoka"){ if(r.savoka.length >= 4) r.savoka.forEach(x => out.push({ id: "savoka|" + x.id + "|z", ir: [x.id], tr: x.apibr.length <= 100 }));
    if(r.savoka.length >= 3) r.savoka.forEach(x => out.push({ id: "savoka|" + x.id + "|a", ir: [x.id], tr: false })); }
  if(kind === "tiesa") r.teiginys.forEach(x => out.push({ id: "tiesa|" + x.id, ir: [x.id], tr: x.t.length <= 120 }));
  if(kind === "klausimas") r.klausimas.forEach(x => out.push({ id: "klausimas|" + x.id, ir: [x.id], tr: x.q.length <= 90 && [x.ats].concat(x.kl).every(o => o.length <= 34) }));
  if(kind === "pasekme" && r.priezastis.length >= 3) r.priezastis.forEach(x => out.push({ id: "pasekme|" + x.id, ir: [x.id], tr: false }));
  return (POOL[k] = out);
}
/* atsitiktinė eilė iš įvykių telkinio (be jau panaudotų įrašų), pirmiausia nematyta */
function eileIs(pool, used, seen, rnd){
  pool = pool.filter(x => !used.has(x.id)); if(pool.length < 3) return null; let bent = null;
  for(let t = 0; t < 60; t++){
    const k = rnd() < 0.5 ? 3 : 4, a = [];
    for(const x of shuffle(pool, rnd)){ if(a.length >= k) break; if(eileGalima(a.concat([x]))) a.push(x); }
    if(a.length < 3) continue; const id = "eile|" + chrono(a).map(x => x.id).join("+");
    if(!seen[id]) return id; if(!bent) bent = id;
  }
  return bent;
}
/* parenka užduotį: įrašai dar nenaudoti šioje kelionėje, pirmiausia – nematyta */
function imk(n, kind, used, seen, rnd, trumpa){
  let id = null;
  if(kind === "eile"){ id = eileIs(n === 6 ? visiIvykiai() : R[n].ivykis, used, seen, rnd); }
  else {
    let a = aibe(n, kind).filter(q => q.ir.every(i => !used.has(i))); if(!a.length) return null;
    if(trumpa){ a = a.filter(q => q.tr); if(!a.length) return null; }
    const nem = a.filter(q => !seen[q.id]); id = pick(nem.length ? nem : a, rnd).id;
  }
  if(!id) return null; const u = pagalId(id, rnd); if(!u) return null;
  u.irasai.forEach(i => used.add(i)); return u;
}
/* rūšių planas nakčiai: visos 7 rūšys + viena papildoma, be gretimų pasikartojimų */
function rusiuEile(rnd){
  const a = RUSYS.concat([pick(["klausimas", "tiesa", "asmuo", "metai", "savoka"], rnd)]); let best = null;
  for(let t = 0; t < 40; t++){ const s = shuffle(a, rnd); let bl = 0; for(let i = 1; i < s.length; i++) if(s[i] === s[i - 1]) bl++; if(!best || bl < best.bl) best = { s, bl }; if(!bl) break; }
  return best.s;
}
function imkBetKuri(n, kind, used, seen, rnd, trumpa, rusys){
  let u = imk(n, kind, used, seen, rnd, trumpa); if(u) return u;
  for(const k of shuffle(rusys, rnd)){ u = imk(n, k, used, seen, rnd, trumpa); if(u) return u; }
  if(trumpa) return imkBetKuri(n, kind, used, seen, rnd, false, rusys);
  return null;
}
/* finalas „Gaudynės“ (5 trumpi iš nakties) arba didysis finalas (8: trys iš 6 nakties ir po vieną iš 1–5) */
function finalas(n, seen, used, rnd){
  init(); rnd = rnd || Math.random; seen = seen || {}; used = used || new Set(); const fin = [], ru = shuffle(TRUMPOS, rnd);
  const naktys = n === 6 ? shuffle([6, 6, 6, 1, 2, 3, 4, 5], rnd) : Array(FIN.n).fill(n);
  naktys.forEach((m, i) => { const u = imkBetKuri(m, ru[i % ru.length], used, seen, rnd, true, TRUMPOS) || imkBetKuri(n === 6 ? 6 : n, ru[i % ru.length], used, seen, rnd, true, TRUMPOS); if(u) fin.push(u); });
  return fin;
}
/* kelionė: 8 atkarpų užduotys + finalas; įrašai nesikartoja */
function kelione(n, seen, rnd){
  init(); rnd = rnd || Math.random; seen = seen || {}; const used = new Set(), stops = [], plan = rusiuEile(rnd);
  const naktys = n === 6 ? shuffle([6, 6, 6, 1, 2, 3, 4, 5], rnd) : Array(8).fill(n);
  plan.forEach((kind, i) => { const m = kind === "eile" && n === 6 ? 6 : naktys[i]; const u = imkBetKuri(m, kind, used, seen, rnd, false, RUSYS) || imkBetKuri(n, kind, used, seen, rnd, false, RUSYS); if(u) stops.push(u); });
  return { n, stops, fin: finalas(n, seen, used, rnd), F: n === 6 ? BOSAS : FIN, used };
}
/* laikas klausimui: ~6 s + 0,35 s žodžiui (klausimas ir variantai), 15–35 s; 1–2 naktyse +25 % */
function laikas(u, n){ const base = clamp(6 + 0.35 * u.zodz, 15, 35); return Math.round(base * (n <= 2 ? 1.25 : 1) * 10) / 10; }

/* ---------- skaičiavimai testams ---------- */
function eiliuKiekis(pool){ let c = 0; const m = pool.length;
  for(let a = 0; a < m; a++) for(let b = a + 1; b < m; b++) for(let d = b + 1; d < m; d++){ const t = [pool[a], pool[b], pool[d]]; if(!eileGalima(t)) continue; c++;
    for(let e = d + 1; e < m; e++) if(eileGalima(t.concat([pool[e]]))) c++; }
  return c; }
function kiekiai(){
  init(); const nak = {}; let viso = 0;
  for(const n of NAKTYS){ nak[n] = {}; for(const k of RUSYS){ const c = k === "eile" ? eiliuKiekis(n === 6 ? visiIvykiai() : R[n].ivykis) : aibe(n, k).length; nak[n][k] = c; if(!(k === "eile" && n === 6)) viso += c; }
    nak[n].viso = RUSYS.reduce((s, k) => s + nak[n][k], 0); }
  viso += nak[6].eile; return { naktys: nak, viso };
}
/* visos ne eilės užduotys + visos 1–5 nakčių eilės (6 nakties – atsitiktinė imtis) */
function visosId(rnd){
  init(); rnd = rnd || seeded(5); const out = [];
  for(const n of NAKTYS) for(const k of RUSYS) if(k !== "eile") aibe(n, k).forEach(q => out.push(q.id));
  for(const n of [1, 2, 3, 4, 5, 6]){ const p = R[n].ivykis, m = p.length;
    for(let a = 0; a < m; a++) for(let b = a + 1; b < m; b++) for(let d = b + 1; d < m; d++){ const t = [p[a], p[b], p[d]]; if(eileGalima(t)) out.push("eile|" + chrono(t).map(x => x.id).join("+")); } }
  const vis = visiIvykiai(); for(let t = 0; t < 400; t++){ const id = eileIs(vis, new Set(), {}, rnd); if(id) out.push(id); }
  return out;
}
const eileTeisinga = (u, sel) => sel.length === u.ok.length && sel.every((v, i) => v === u.ok[i]);

const API = { init, kurk, pagalId, kelione, finalas, laikas, kiekiai, visosId, aibe, eileGalima, eileTeisinga, klaidingiMetai, zinynoPunktas, metuT, ivMetai,
  RUSYS, TRUMPOS, PATIKRA, FIN, BOSAS, seeded, BY: () => (init(), BY), BANK: () => (init(), BANK), R: () => (init(), R) };
root.KN_VAR = API; if(typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
