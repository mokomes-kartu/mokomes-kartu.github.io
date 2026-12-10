/* Kur nusileidome? – užduočių generatorius (veikia ir naršyklėje, ir node).
   window.KN_UZD = { ekspedicijos, tipai, vietos(), pagal(id), kelione(eid, rnd, seen), atstumas, saule, taskai, uzuominos, ... }
   Kelionė: { uzd: [8 užduotys], fin: užduotis, ats: atsarginė finalo užduotis }.
   Užduotis: { tip: "smeigtukas" | "klimatograma" | "zona" | "juosta", key, vid: vietos id, q, nur, var: [{ id, t }], ats: teisingo varianto nr. } */
(function(){
"use strict";
const W = typeof window !== "undefined" ? window : global.window;
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o[k] == null ? m : o[k]);
const T = () => W.MK_T;
const ZONOS = ["arktines-dykumos", "tundra", "misko-tundra", "taiga", "misrieji", "placialapiai", "misko-stepe", "stepe", "vid-dykumos", "kietalapiai", "subtrop-misk", "atograzu-dykumos", "savanos", "dregnieji", "kalnai"];
const JUOSTOS = ["pusiaujo", "subekvatorinis", "atograzu", "subtropinis", "vidutinis", "subarktinis", "arktinis"];   /* antarktinis – tas pats eilės nr. kaip arktinis */
const ZEMYNAI = ["europa", "azija", "afrika", "s-amerika", "p-amerika", "australija", "antarktida"];
const MOD = ["pakrante", "upe", "kalnai", "ugnikalnis", "ezeras", "oaze", "miestas"];
/* gretimos (lengvai supainiojamos) zonos – jų nebūna tarp vienos užduoties variantų */
const GRETA = {
  "arktines-dykumos": ["tundra"], "tundra": ["arktines-dykumos", "misko-tundra", "kalnai"], "misko-tundra": ["tundra", "taiga"], "taiga": ["misko-tundra", "misrieji"],
  "misrieji": ["taiga", "placialapiai", "misko-stepe"], "placialapiai": ["misrieji", "misko-stepe", "subtrop-misk"], "misko-stepe": ["misrieji", "placialapiai", "stepe"],
  "stepe": ["misko-stepe", "vid-dykumos"], "vid-dykumos": ["stepe", "atograzu-dykumos"], "kietalapiai": ["subtrop-misk"], "subtrop-misk": ["kietalapiai", "placialapiai", "dregnieji"],
  "atograzu-dykumos": ["vid-dykumos", "savanos"], "savanos": ["atograzu-dykumos", "dregnieji"], "dregnieji": ["savanos", "subtrop-misk"], "kalnai": ["tundra"]
};
const greta = (a, b) => a === b || GRETA[a].indexOf(b) >= 0 || GRETA[b].indexOf(a) >= 0;
const SIAURES = ["arktines-dykumos", "tundra", "misko-tundra", "taiga", "misrieji", "misko-stepe", "stepe"], KARSTOS = ["atograzu-dykumos", "savanos", "dregnieji"];
const kMod = v => String(v.kr).split(":")[1] || "";
/* ekspedicijos: f – vietų atranka; pilnas / nulis – atstumas (km), iki kurio skiriami visi taškai / nuo kurio – 0; finR – finalo tikslumas; laisvos – nemokamos užuominos */
const EKSP = [
  { id: "europa", daiktas: "salmas", pilnas: 200, nulis: 2000, finR: 800, laisvos: ["klim", "saule"], f: v => v.zem === "europa" },
  { id: "siaure", daiktas: "dienorastis", pilnas: 300, nulis: 3000, finR: 1000, laisvos: ["klim"], f: v => v.lat >= 40 && SIAURES.indexOf(v.zona) >= 0 },
  { id: "karstis", daiktas: "kompasas", pilnas: 300, nulis: 3000, finR: 1000, laisvos: ["klim"], f: v => KARSTOS.indexOf(v.zona) >= 0 },
  { id: "pietus", daiktas: "zemelapis", pilnas: 300, nulis: 3000, finR: 1000, laisvos: ["klim"], f: v => v.lat < 0 },
  { id: "kalnai", daiktas: "ziuronai", pilnas: 300, nulis: 3000, finR: 1000, laisvos: ["klim"], f: v => v.zona === "kalnai" || v.alt >= 1500 || ["kalnai", "ugnikalnis", "pakrante"].indexOf(kMod(v)) >= 0 || v.kt === "musoninis" },
  { id: "pasaulis", daiktas: "kapitonas", pilnas: 300, nulis: 3000, finR: 1000, laisvos: [], f: () => true }
];
const TIPAI = ["smeigtukas", "klimatograma", "zona", "juosta"];
const N = 8, FIN_S = 45;
/* užuominų kainos (taškų dalis, %) – pigiausios pirmos */
const KAINOS = [["klim", 5], ["saule", 8], ["zona", 10], ["juosta", 10], ["uz0", 8], ["uz1", 8], ["uz2", 8], ["rel", 12], ["zem", 20]];
/* signalo energija */
const EN = { pradzia: 100, max: 100, nusileidimas: 10, uzuomina: 2, ikrova: 18, altGerai: 12 };

/* ---------- duomenys ---------- */
let V = null, PAGAL = {};
const sk = x => typeof x === "number" && isFinite(x);
function tinka(v){
  return v && typeof v.id === "string" && v.id && typeof v.v === "string" && v.v && typeof v.sal === "string" && v.sal && ZEMYNAI.indexOf(v.zem) >= 0 && sk(v.lat) && sk(v.lon) && Math.abs(v.lat) <= 90 && Math.abs(v.lon) <= 180
    && ZONOS.indexOf(v.zona) >= 0 && (JUOSTOS.indexOf(v.kl) >= 0 || v.kl === "antarktinis") && Array.isArray(v.t) && v.t.length === 12 && v.t.every(sk) && Array.isArray(v.p) && v.p.length === 12 && v.p.every(x => sk(x) && x >= 0)
    && typeof v.kr === "string" && v.kr.split(":")[0] === v.zona && (!kMod(v) || MOD.indexOf(kMod(v)) >= 0);
}
function paruosk(){
  if(V) return; V = []; PAGAL = {};
  [W.KN_V1, W.KN_V2].forEach(a => (a || []).forEach(v => { if(!tinka(v) || PAGAL[v.id]) return; const o = Object.assign({}, v, { alt: sk(v.alt) ? v.alt : 0, uz: (Array.isArray(v.uz) ? v.uz : []).filter(s => typeof s === "string" && s.trim()).slice(0, 3) }); PAGAL[o.id] = o; V.push(o); }));
}
function vietos(){ paruosk(); return V; }
function pagal(id){ paruosk(); return PAGAL[id]; }
function eksp(eid){ return EKSP.find(e => e.id === eid); }
function ekspVietos(eid){ const e = eksp(eid); return vietos().filter(e.f); }

/* ---------- skaičiavimai ---------- */
const RAD = Math.PI / 180;
function atstumas(la1, lo1, la2, lo2){   /* didžiojo rato atstumas km (haversinas) */
  const a = Math.sin((la2 - la1) * RAD / 2) ** 2 + Math.cos(la1 * RAD) * Math.cos(la2 * RAD) * Math.sin((lo2 - lo1) * RAD / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}
/* Saulė vidurdienį per lygiadienį: aukštis = 90° − |platuma|; kryptis: p – pietuose, s – šiaurėje, z – beveik zenite, h – ties horizontu */
function saule(lat){
  const a = Math.round((90 - Math.abs(lat)) * 10) / 10;
  return { aukstis: a, kryptis: a < 1 ? "h" : Math.abs(lat) <= 5 ? "z" : lat > 0 ? "p" : "s", poliar: Math.abs(lat) > 66.6 };
}
function sauleT(lat){ const s = saule(lat), U = T().uz, a = String(Math.round(s.aukstis)); return fmt({ p: U.saulePie, s: U.sauleSia, z: U.sauleZen, h: U.sauleHor }[s.kryptis], { a }) + (s.poliar ? " " + U.poliar : ""); }
function bazTaskai(km, e){ return km <= e.pilnas ? 100 : km >= e.nulis ? 0 : Math.round(100 * (e.nulis - km) / (e.nulis - e.pilnas)); }
/* taškai už smeigtuką: baziniai pagal atstumą, sumažinti atvertų (mokamų) užuominų kainų suma */
function taskai(km, kaina, e){ const baz = bazTaskai(km, e); return { baz, tsk: Math.round(baz * Math.max(10, 100 - kaina) / 100) }; }
function ikrova(baz){ return Math.round(EN.ikrova * baz / 100); }
function zvaigzdes(pct){ return pct >= 85 ? 3 : pct >= 60 ? 2 : 1; }
function klimSt(v){ const vid = v.t.reduce((a, b) => a + b, 0) / 12, sum = v.p.reduce((a, b) => a + b, 0); return { vid: Math.round(vid * 10) / 10, sum, min: Math.min(...v.t), max: Math.max(...v.t) }; }
/* dviejų klimatogramų skirtingumas: vidutinis mėnesio temperatūrų skirtumas (kas 5 °C – 1) + kritulių eigos skirtumas (≥ 1,5 – aiškiai skirtingos) */
function klimSkirt(a, b){ let dt = 0, dp = 0, sp = 100; for(let i = 0; i < 12; i++){ dt += Math.abs(a.t[i] - b.t[i]); dp += Math.abs(a.p[i] - b.p[i]); sp += a.p[i] + b.p[i]; } return dt / 12 / 5 + dp / sp / 0.45; }
/* teisinga klimatograma nuo klaidingos turi skirtis aiškiai: mėnesių temperatūros vidutiniškai ≥ 5 °C arba kritulių eiga ≥ 50 % */
function klimAisku(a, b){ let dt = 0, dp = 0, sp = 100; for(let i = 0; i < 12; i++){ dt += Math.abs(a.t[i] - b.t[i]); dp += Math.abs(a.p[i] - b.p[i]); sp += a.p[i] + b.p[i]; } return dt / 12 >= 5 || dp / sp >= 0.5; }
function zonaT(v){ return T().zona[v.zona === "arktines-dykumos" && v.lat < 0 ? "arktines-dykumos-p" : v.zona]; }
function juostaT(v){ const J = T().juosta[v.kl]; return v.kt && T().tipas[v.kt] ? J + ", " + T().tipas[v.kt] : J; }
function vietaT(v){ return v.v + ", " + v.sal; }

/* užuominos: [{ id, pav, t, kaina, lais }] – pigiausios pirmos; finale klimatograma nemokama, kitos nekainuoja (leidžiama tik viena) */
function uzuominos(v, e, finalas){
  const U = T().uz, lais = finalas ? ["klim"] : e.laisvos, out = [];
  KAINOS.forEach(([id, kaina]) => {
    let t = "";
    if(id === "klim"){ const s = klimSt(v); t = fmt(U.klimMet, { t: String(s.vid).replace(".", ",").replace("-", "−"), p: s.sum }); }
    else if(id === "saule") t = sauleT(v.lat);
    else if(id === "zona") t = zonaT(v);
    else if(id === "juosta") t = juostaT(v);
    else if(id === "rel"){ const van = v.van && !/^[–—-]?$/.test(String(v.van).trim()) ? fmt(U.vanT, { v: v.van }) : U.vanNera; t = (v.rel ? fmt(U.relT, { r: v.rel }) + " " : "") + van + (v.alt >= 1000 ? " " + fmt(U.altT, { a: Math.round(v.alt / 50) * 50 }) : ""); }
    else if(id === "zem") t = T().zem[v.zem];
    else { t = v.uz[+id.slice(2)]; if(!t) return; }
    const l = lais.indexOf(id) >= 0;
    out.push({ id, pav: U[id], t, kaina: l || finalas ? 0 : kaina, lais: l });
  });
  return out.sort((a, b) => a.kaina - b.kaina);
}

/* ---------- užduotys ---------- */
function maisyk(a, rnd){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function smeigtukas(v){ const Z = T().z; return { tip: "smeigtukas", key: "s:" + v.id, vid: v.id, q: Z.kur, nur: Z.kurH }; }
/* „Kuri klimatograma tinka šiai vietai?“ – 3 vietų iš aiškiai skirtingų zonų klimatogramos */
function uKlim(v, rnd){
  if(v.zona === "kalnai") return null;
  const kiti = [], pool = maisyk(vietos().filter(x => x.id !== v.id && x.zona !== "kalnai" && !greta(x.zona, v.zona) && klimAisku(x, v)), rnd);
  for(const x of pool){ if(kiti.every(y => !greta(y.zona, x.zona) && klimSkirt(x, y) >= 0.8)) kiti.push(x); if(kiti.length === 2) break; }
  if(kiti.length < 2) return null;
  const va = maisyk([v].concat(kiti), rnd), Z = T().z;
  return { tip: "klimatograma", key: "k:" + v.id + ":" + kiti.map(x => x.id).sort().join("+"), vid: v.id, q: Z.kKlim, nur: fmt(Z.kKlimH, { z: zonaT(v), p: T().pusr[v.lat >= 0 ? "s" : "p"] }), var: va.map(x => ({ id: x.id, t: "" })), ats: va.indexOf(v) };
}
/* „Kurioje geografinėje zonoje nusileidome?“ – 4 negretimos zonos */
function uZona(v, rnd){
  const kitos = []; for(const z of maisyk(ZONOS.filter(z => z !== "kalnai" && !greta(z, v.zona)), rnd)){ if(kitos.every(y => y !== z)) kitos.push(z); if(kitos.length === 3) break; }
  if(kitos.length < 3) return null;
  const va = maisyk([v.zona].concat(kitos), rnd), Z = T().z, pav = z => z === v.zona ? zonaT(v) : T().zona[z === "arktines-dykumos" && v.lat < 0 ? "arktines-dykumos-p" : z];
  return { tip: "zona", key: "z:" + v.id + ":" + kitos.slice().sort().join("+"), vid: v.id, q: Z.kZona, nur: Z.kZonaH, var: va.map(z => ({ id: z, t: pav(z) })), ats: va.indexOf(v.zona) };
}
/* „Kurioje klimato juostoje?“ – 4 juostos, ne gretimos teisingajai */
function uJuosta(v, rnd){
  const i0 = v.kl === "antarktinis" ? 6 : JUOSTOS.indexOf(v.kl), kitos = maisyk(JUOSTOS.map((j, i) => i).filter(i => Math.abs(i - i0) >= 2), rnd).slice(0, 3);
  if(kitos.length < 3) return null;
  const va = maisyk([i0].concat(kitos), rnd), Z = T().z, pav = i => T().juosta[i === 6 && v.lat < 0 ? "antarktinis" : JUOSTOS[i]];
  return { tip: "juosta", key: "j:" + v.id + ":" + kitos.slice().sort().join("+"), vid: v.id, q: Z.kJuosta, nur: Z.kJuostaH, var: va.map(i => ({ id: i === 6 && v.lat < 0 ? "antarktinis" : JUOSTOS[i], t: pav(i) })), ats: va.indexOf(i0) };
}
const ALT = { klimatograma: uKlim, zona: uZona, juosta: uJuosta };

/* Kelionė: 8 skirtingos vietos + finalo vieta + atsarginė finalo vieta. seen: { vietos id: kiek kartų matyta } – rečiau matytos pirmos; vienoje kelionėje – ne daugiau kaip 2 vietos iš tos pačios zonos (kol įmanoma). */
function kelione(eid, rnd, seen){
  rnd = rnd || Math.random; seen = seen || {};
  const pool = maisyk(ekspVietos(eid), rnd).map((v, i) => ({ v, k: (seen[v.id] || 0) + rnd() * 0.9 })).sort((a, b) => a.k - b.k).map(x => x.v);
  const imta = [], zk = {};
  for(const riba of [2, 3, 99]){ for(const v of pool){ if(imta.length >= N + 2) break; if(imta.indexOf(v) >= 0 || (zk[v.zona] || 0) >= riba) continue; imta.push(v); zk[v.zona] = (zk[v.zona] || 0) + 1; } }
  const vt = maisyk(imta, rnd), fin = vt[N], ats = vt[N + 1], uzd = vt.slice(0, N).map(smeigtukas);
  /* dvi skirtingų tipų alternatyvios užduotys 2–7 vietose */
  const tipai = maisyk(["klimatograma", "zona", "juosta"], rnd).slice(0, 2), vietosNr = maisyk([1, 2, 3, 4, 5, 6], rnd);
  tipai.forEach(tp => { for(const i of vietosNr){ if(uzd[i].tip !== "smeigtukas") continue; const u = ALT[tp](vt[i], rnd); if(u){ uzd[i] = u; break; } } });
  return { eid, uzd, fin: smeigtukas(fin), ats: ats ? smeigtukas(ats) : null };
}

W.KN_UZD = { ekspedicijos: EKSP, tipai: TIPAI, zonos: ZONOS, juostos: JUOSTOS, zemynai: ZEMYNAI, mod: MOD, N, FIN_S, EN, KAINOS, GRETA, greta,
  vietos, pagal, eksp, ekspVietos, kelione, atstumas, saule, sauleT, bazTaskai, taskai, ikrova, zvaigzdes, klimSt, klimSkirt, zonaT, juostaT, vietaT, uzuominos, fmt, alt: ALT };
})();
