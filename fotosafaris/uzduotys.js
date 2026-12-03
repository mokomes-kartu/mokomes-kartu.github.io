/* Fotosafaris – maršrutai ir užduočių generatorius.
   Užduotis: { key, tip, q, hint, zyma, grand, rodomi: [id…], teis: [id…], slapta, paaisk: { id: tekstas } }.
   Kiekvienas užduočių tipas turi taisyklę ok(rūšis, reikšmė): true – tinka (teisingas atsakymas), false – tikrai netinka (galima rodyti kaip klaidingą),
   null – neaišku arba ginčytina (tokia rūšis toje užduotyje iš viso nerodoma). */
(function(){
const R = window.FS_RUSYS, T = window.MK_T, BY = {}; R.forEach(r => { BY[r.id] = r; });
const MARS = [
  { id: "miskas", rusys: "stirna briedis elnias sernas vovere kiskis lusis vilkas stumbras kiaune lape pele genys zyle kekstas geguze kurtinys strazdas liepsnele angis driezas skruzdele voras sraige rupuze ezys", akc: { misle: 1.2, grandine: 1.2 } },
  { id: "pieva", rusys: "kiskis lape stirna kurmis pele sermuonelis ezys gandras vieversys pempe varnenas kregzde kukutis gerve bite kamane drugys boruze ziogas sliekas sraige driezas zaltys varle voras", akc: { vaidmuo: 2.4, kojos: 1.6, grupe: 1.3, stub: 1.5, negrupe: 1.4 } },
  { id: "ezeras", rusys: "bebras udra briedis antis gulbe garnys gerve erelis tulzys gandras varle tritonas zaltys rupuze lydeka eserys raude vezys laumzirgis angis sermuonelis", akc: { prisit: 1.6, vand: 1.6, daug: 1.5, danga: 1.4, grandine: 1.3 } },
  { id: "sodyba", rusys: "karve arklys avis ozka kiaule suo kate vista zasis gandras kregzde varnenas zvirblis sarka varna ezys pele bite sliekas kurmis sraige drugys boruze voras rupuze zyle kamane", akc: { naminis: 5, jauniklis: 3, vardas: 0.6 } },
  { id: "ziema", rusys: "sniegena svirbelis zyle genys zvirblis kekstas varna sarka kiskis lape stirna briedis elnias sernas vilkas lusis vovere sermuonelis stumbras kurtinys erelis peleda kiaune pele", akc: { ziema: 2.2, prisit: 1.5, mityba: 1.4, rk: 2, laikas: 0, daug: 0.5 } },
  { id: "naktis", rusys: "peleda siksnosparnis ezys lape barsukas vilkas kiaune rupuze pele sernas bebras lusis udra kiskis sraige sliekas vezys tritonas stirna", akc: { laikas: 3, misle: 1.3, ziema: 1.3 } }
];
MARS.forEach(m => { m.rusys = m.rusys.split(" "); });
/* Mitybos grandinės: augalas (gamintojas) → augalėdis → plėšrūnas (→ plėšrūnas). */
const GRAND = [
  ["javų grūdai", "pele", "lape"], ["sėklos", "pele", "peleda"], ["sėklos", "pele", "angis"], ["grūdai", "pele", "sermuonelis"], ["grūdai", "pele", "kate"], ["sėklos", "pele", "kiaune"], ["sėklos", "pele", "barsukas"],
  ["žolė", "kiskis", "lape"], ["žolė", "kiskis", "lusis"], ["žolė", "kiskis", "vilkas"], ["žolė", "stirna", "vilkas"], ["žolė", "stirna", "lusis"], ["medžių ūgliai", "briedis", "vilkas"], ["ūgliai ir žolė", "elnias", "vilkas"],
  ["medžių žievė", "bebras", "vilkas"], ["žolė", "avis", "vilkas"],
  ["nukritę lapai", "sliekas", "kurmis"], ["nukritę lapai", "sliekas", "strazdas"], ["nukritę lapai", "sliekas", "ezys"], ["nukritę lapai", "sliekas", "varnenas"], ["nukritę lapai", "sliekas", "pempe"], ["nukritę lapai", "sliekas", "vista", "lape"],
  ["nukritę lapai", "sliekas", "varle", "gandras"], ["nukritę lapai", "sliekas", "varle", "zaltys"], ["nukritę lapai", "sliekas", "varle", "garnys"], ["nukritę lapai", "sliekas", "varle", "peleda"], ["nukritę lapai", "sliekas", "varle", "udra"],
  ["augalų lapai", "sraige", "ezys"], ["augalų lapai", "sraige", "strazdas"], ["augalų lapai", "sraige", "barsukas"],
  ["žiedų nektaras", "drugys", "voras", "zyle"], ["žiedų nektaras", "drugys", "voras", "driezas", "angis"], ["žiedų nektaras", "drugys", "voras", "varle"],
  ["vandens augalai", "raude", "lydeka"], ["vandens augalai", "raude", "eserys", "lydeka"], ["vandens augalai", "raude", "garnys"], ["vandens augalai", "raude", "udra"], ["vandens augalai", "raude", "lydeka", "erelis"], ["vandens augalai", "raude", "erelis"]
];
/* Tikrai dažnos, į Raudonąją knygą neįrašytos rūšys (klaidingi atsakymai užduotyje apie Raudonąją knygą). */
const NERK = "kiskis lape stirna sernas vovere pele kurmis ezys varna sarka zvirblis zyle strazdas varnenas genys kekstas karve arklys avis ozka kiaule suo kate vista zasis bite boruze sliekas".split(" ");
/* Rūšys, kurioms požymis ginčytinas – tokioje užduotyje jų nerodome. */
const NEAISKU = { plev: ["tritonas", "rupuze"], brai: ["pempe"], sparn: ["skruzdele"], gelu: ["skruzdele", "voras", "angis"], ziaun: ["tritonas", "varle", "laumzirgis", "rupuze"], ragai2: ["avis"], balta: ["kiskis"],
  dirva: ["skruzdele", "sernas", "barsukas", "ezys", "pele"], sekl: ["vovere", "strazdas", "pele", "sniegena", "varnenas", "zyle", "skruzdele", "sernas", "kiaune", "barsukas", "lape"], zied: ["boruze", "elniavabalis", "skruzdele", "ziogas", "laumzirgis"] };
const STUB = { zin: 1, pau: 1, rop: 1, var: 1, zuv: 1 };
const GUDR = { pau: ["siksnosparnis", "drugys", "laumzirgis", "bite", "kamane"], vab: ["voras", "sliekas", "sraige", "vezys"], zuv: ["tritonas", "vezys", "udra", "bebras", "varle"], rop: ["tritonas", "varle", "rupuze", "sliekas"], var: ["driezas", "zaltys", "angis", "sraige"], zin: ["vista", "zasis", "rupuze", "driezas", "peleda", "varle"] };
const turi = (a, x) => !!a && a.indexOf(x) >= 0;
/* Jauniklio pavadinimas gali tikti ir giminingai rūšiai – tokių nerodome kaip klaidingų. */
const JAUN_NE = { varle: ["rupuze", "tritonas"], karve: ["stumbras", "briedis", "elnias"], kiaule: ["sernas"], sernas: ["kiaule"], vista: ["kurtinys"], ozka: ["stirna"] };
const pozymis = (lauk, v) => s => turi(s[lauk], v) ? true : (turi(NEAISKU[v], s.id) ? null : false);

/* tipas → { vals(pool) → reikšmės, ok(v) → s => true/false/null, w – dažnis, sl – slėpti pavadinimą ieškiklyje, k – kiek teisingų } */
const TIP = {
  vardas: { w: 1.0, sl: 1, vals: p => p, ok: v => s => s.id === v },
  misle: { w: 1.6, sl: 1, vals: p => [].concat(...p.map(id => BY[id].m.map((x, i) => id + "#" + i))), ok: v => s => s.id === v.split("#")[0] },
  grupe: { w: 1.0, vals: () => ["zin", "pau", "rop", "var", "zuv", "vab"], ok: v => s => s.gr === v },
  negrupe: { w: 0.8, vals: () => ["zin", "pau", "rop", "var", "zuv", "vab"], ok: v => s => s.gr !== v },
  grupe2: { w: 0.6, k: 2, vals: () => ["zin", "pau", "vab", "zuv", "var", "rop"], ok: v => s => s.gr === v },
  stub: { w: 0.7, vals: () => ["stub", "best"], ok: v => s => !!STUB[s.gr] === (v === "stub") },
  mityba: { w: 1.3, vals: () => ["aug", "gyv", "visa"], ok: v => s => s.mt ? s.mit === v : null },
  ziema: { w: 1.2, vals: () => ["isskrenda", "ziemoja", "miega", "aktyvus"], ok: v => s => { const pau = v === "isskrenda" || v === "ziemoja";
    if(s.nam || !s.ziem || (s.gr === "pau") !== pau) return null; return s.ziem === v; } },
  vand: { w: 0.5, vals: () => ["vand"], ok: () => s => s.apl[0] === "vand" ? true : (turi(s.apl, "vand") ? null : false) },
  naminis: { w: 0.4, vals: () => ["nam", "lauk"], ok: v => s => !!s.nam === (v === "nam") },
  laikas: { w: 0.7, vals: () => ["naktis", "diena"], ok: v => s => s.laik ? s.laik === v : null },
  daug: { w: 0.9, vals: () => ["kiaus", "gyvi", "ikrai"], ok: v => s => v === "gyvi" ? s.gr === "zin" : v === "kiaus" ? (s.daug === "kiaus" && (s.gr === "pau" || s.gr === "rop") ? true : (s.gr === "zin" ? false : null))
    : (s.daug === "ikrai" ? true : (s.gr === "zin" || s.gr === "pau" || s.gr === "rop" ? false : null)) },
  danga: { w: 0.9, vals: () => ["plunksnos", "plaukai", "zvynai", "oda", "sarvas"], ok: v => s => s.dang == null ? null : s.dang === v },
  kojos: { w: 0.8, vals: () => [2, 4, 6, 8, 0], ok: v => s => s.koj == null ? null : s.koj === v },
  kasEda: { w: 1.0, vals: () => Object.keys(T.din), ok: v => s => s.id === v ? null : (turi(s.gro, v) ? true : (s.mt && s.mit === "aug" ? false : null)) },
  prisit: { w: 1.3, vals: () => Object.keys(T.k.prisit), ok: v => pozymis("pri", v) },
  vaidmuo: { w: 0.6, vals: () => Object.keys(T.k.vaidmuo), ok: v => pozymis("vaid", v) },
  jauniklis: { w: 0.5, sl: 1, vals: p => p.filter(id => BY[id].jaun), ok: v => s => s.id === v ? true : (turi(JAUN_NE[v], s.id) ? null : false) },
  rk: { w: 0.4, vals: () => ["rk"], ok: () => s => s.rk ? true : (turi(NERK, s.id) ? false : null) },
  grandine: { w: 1.3 }
};

const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] == null ? m : o[k]);
const did = s => s.charAt(0).toUpperCase() + s.slice(1);
function paaisk(s, tip, v){
  const P = T.p, o = { V: s.v, v: s.v.toLowerCase(), gr: T.gr[s.gr].v, api: T.gr[s.gr].api, kuo: s.kuo, mit: T.mit[s.mit][s.l === "m" ? 1 : 0] };
  switch(tip){
    case "grupe": case "negrupe": case "grupe2": return fill(P.grupe, o);
    case "stub": return fill(STUB[s.gr] ? P.stub : P.best, o);
    case "mityba": return fill(P.mityba, o);
    case "kasEda": case "grandine": return fill(P.minta, o);
    case "ziema": o.ziem = s.sveciai ? T.ziem.sveciai : T.ziem[s.ziem]; return fill(P.ziema, o);
    case "vand": return fill(s.apl[0] === "vand" ? P.vandT : P.vandN, o);
    case "naminis": return fill(s.nam ? P.nam : P.lauk, o);
    case "laikas": return s.laik ? fill(P[s.laik], o) : s.f;
    case "daug": return fill(s.daug === "gyvi" ? (s.gr === "zin" ? P.gyvi : P.gyviN) : P[s.daug], o);
    case "danga": return s.dang ? fill(P.danga[s.dang], o) : s.f;
    case "kojos": return s.koj != null ? fill(P.kojos[s.koj], o) : s.f;
    case "jauniklis": return s.jaun ? fill(P.jauniklis, { J: did(s.jaun), kil: T.kil[s.id] }) : fill(P.tai, o);
    case "rk": return fill(s.rk ? P.rkT : P.rkN, o);
    case "vardas": case "misle": return fill(P.tai, o) + " " + s.f;
    default: return s.f;
  }
}

/* Visi galimi vieno maršruto užduočių variantai: { key, tip, v, t: [teisingi], f: [klaidingi iš maršruto], fx: [klaidingi iš viso sąrašo] } */
function variantai(m){
  const pool = m.rusys.map(id => BY[id]), out = [];
  for(const tip in TIP){ if(tip === "grandine") continue; const D = TIP[tip];
    for(const v of D.vals(m.rusys)){ const ok = D.ok(v), t = pool.filter(s => ok(s) === true).map(s => s.id), f = pool.filter(s => ok(s) === false).map(s => s.id);
      if(t.length < (D.k || 1)) continue; const fx = R.filter(s => ok(s) === false && f.indexOf(s.id) < 0).map(s => s.id);
      if(f.length + fx.length < 3) continue;
      if(tip === "negrupe"){ if(f.length < 3) continue; const g = t.filter(id => turi(GUDR[v], id)); (g.length ? g : t).forEach(c => out.push({ key: tip + ":" + v + ":" + c, tip, v, t: [c], f, fx: [] })); }
      else if(D.k === 2){ if(f.length < 3) continue; out.push({ key: tip + ":" + v, tip, v, t, f, fx: [], k: 2 }); }
      else if(tip === "vardas" || tip === "misle" || tip === "jauniklis") out.push({ key: tip + ":" + v, tip, v, t, f, fx: [] });
      else t.forEach(c => out.push({ key: tip + ":" + v + ":" + c, tip, v, t: [c], f, fx })); } }
  GRAND.forEach((g, gi) => { for(let i = 1; i < g.length; i++){ const c = g[i]; if(m.rusys.indexOf(c) < 0) continue;
    const reikia = i === 1 ? "gyv" : "aug", tinka = s => s.mt && s.mit === reikia && g.indexOf(s.id) < 0;
    const f = pool.filter(tinka).map(s => s.id), fx = R.filter(s => tinka(s) && f.indexOf(s.id) < 0).map(s => s.id);
    if(f.length + fx.length >= 3) out.push({ key: "grandine:" + gi + ":" + i, tip: "grandine", v: gi, i, t: [c], f, fx }); } });
  return out;
}
const VAR = {}; MARS.forEach(m => { VAR[m.id] = variantai(m); });

function tekstas(u){
  const K = T.k, s = BY[u.t[0]]; let q, hint, zyma = "", grand = null;
  switch(u.tip){
    case "vardas": q = fill(K.vardas[0], { x: s.ga }); hint = K.vardas[1]; break;
    case "misle": q = s.m[+u.v.split("#")[1]]; hint = K.misle[0]; zyma = T.misle; break;
    case "grupe": q = fill(K.grupe[0], { x: T.gr[u.v].ga }); hint = T.gr[u.v].api; break;
    case "negrupe": q = fill(K.negrupe[0], { x: T.gr[u.v].v }); hint = fill(K.negrupe[1], { y: T.gr[u.v].dg }); break;
    case "grupe2": q = fill(K.grupe2[0], { x: T.gr[u.v].abu }); hint = K.grupe2[1]; break;
    case "kasEda": q = fill(K.kasEda[0], { x: T.din[u.v] }); hint = K.kasEda[1]; break;
    case "jauniklis": q = fill(K.jauniklis[0], { x: s.jaun }); hint = K.jauniklis[1]; break;
    case "grandine": q = K.grandine[0]; hint = K.grandine[1]; zyma = T.grandine; grand = GRAND[u.v].map((x, i) => i === u.i ? "?" : (i ? BY[x].v.toLowerCase() : x)); break;
    case "vand": case "rk": q = K[u.tip][0]; hint = K[u.tip][1]; break;
    default: q = K[u.tip][u.v][0]; hint = K[u.tip][u.v][1];
  }
  return { q, hint, zyma, grand };
}

/* Sudaro n užduočių kelionei. matyta – { key: kiek kartų jau buvo }, rnd – atsitiktinių skaičių funkcija. */
function sudaryti(mid, n, matyta, rnd){
  rnd = rnd || Math.random; matyta = matyta || {};
  const m = MARS.find(x => x.id === mid), visi = VAR[mid], akc = m.akc || {}, out = [], tipK = {}, buvoV = {}, buvoT = {}, rodyta = {};
  const sver = (arr, w) => { let sum = 0; const ws = arr.map(x => { const q = Math.max(0, w(x)); sum += q; return q; }); if(sum <= 0) return null; let r = rnd() * sum; for(let i = 0; i < arr.length; i++){ r -= ws[i]; if(r <= 0) return arr[i]; } return arr[arr.length - 1]; };
  const maisyk = a => { for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const galima = u => !buvoV[u.tip + ":" + u.v] && !u.t.every(c => buvoT[c]) && !out.some(o => o.key === u.key);
  let pask = "";
  for(let k = 0; k < n; k++){
    const tipai = Object.keys(TIP).filter(tp => tp !== pask && (tipK[tp] || 0) < 2 && visi.some(u => u.tip === tp && galima(u)));
    const tip = sver(tipai, tp => TIP[tp].w * (akc[tp] == null ? 1 : akc[tp]) * (tipK[tp] ? 0.35 : 1)) || sver(Object.keys(TIP).filter(tp => visi.some(u => u.tip === tp && galima(u))), () => 1);
    if(!tip) break;
    const u = sver(visi.filter(x => x.tip === tip && galima(x)), x => { const c = matyta[x.key] || 0; return c ? 0.12 / c : 1; });
    /* teisingi atsakymai */
    let teis; if(u.k === 2){ teis = maisyk(u.t.filter(c => !buvoT[c]).concat(u.t.filter(c => buvoT[c]))).slice(0, 0); const a = maisyk(u.t.slice()).sort((x, y) => (buvoT[x] ? 1 : 0) - (buvoT[y] ? 1 : 0)); teis = a.slice(0, 2); }
    else if(u.t.length > 1){ teis = [sver(u.t.filter(c => !buvoT[c]).length ? u.t.filter(c => !buvoT[c]) : u.t, () => 1)]; } else teis = u.t.slice();
    /* klaidingi: pirmiausia iš šio maršruto, rečiau rodyti – dažniau; vardo ir mįslės užduotyse – panašesni (tos pačios grupės) */
    const reikia = u.k === 2 ? 3 : 3, kl = [], gr0 = BY[teis[0]].gr;
    const imk = src => { const a = src.filter(id => teis.indexOf(id) < 0 && kl.indexOf(id) < 0); while(kl.length < reikia && a.length){ const id = sver(a, x => (1 / (1 + (rodyta[x] || 0) * 1.5)) * ((u.tip === "vardas" || u.tip === "misle") && BY[x].gr === gr0 ? 3 : 1)); kl.push(id); a.splice(a.indexOf(id), 1); } };
    imk(u.f); if(kl.length < reikia) imk(u.fx);
    const rodomi = maisyk(teis.concat(kl)); rodomi.forEach(id => { rodyta[id] = (rodyta[id] || 0) + 1; });
    const tx = tekstas(Object.assign({}, u, { t: teis })), pa = {}; rodomi.forEach(id => { pa[id] = paaisk(BY[id], u.tip, u.v); });
    out.push({ key: u.key, tip: u.tip, v: u.v, q: tx.q, hint: tx.hint, zyma: tx.zyma, grand: tx.grand, rodomi, teis, slapta: !!TIP[u.tip].sl, paaisk: pa });
    tipK[tip] = (tipK[tip] || 0) + 1; buvoV[u.tip + ":" + u.v] = 1; teis.forEach(c => { buvoT[c] = 1; }); pask = tip;
  }
  return out;
}
window.FS_UZD = { MARS, GRAND, TIP, BY, VAR, sudaryti, paaisk };
})();
