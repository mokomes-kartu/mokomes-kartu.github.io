/* Sakinių kelias – užduočių variklis (nepriklauso nuo sąsajos ir scenos).
   Naršyklėje: window.SK_VAR; node: module.exports. Reikia: tekstai.lt.js (MK_T) ir duom/r1.js … r5.js (SK_R1 … SK_R5).
   Teisingas atsakymas VISADA imamas iš patikrinto banko (laukas s). Klaidingi variantai generuojami iš teisingo ir turi būti tikrai klaidingi:
   R1 su opt (pasirenkamas kablelis) ir R4 su optKab naudojami tik rūšiai; R3 – ženklai iš alt niekada nerodomi kaip klaidingi. */
(function(root){
"use strict";
const T = () => root.MK_T;
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o && o[k] != null ? o[k] : m);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function seeded(a){ a = a >>> 0 || 1; return function(){ a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pick = (a, rnd) => a[Math.floor(rnd() * a.length)];
const shuffle = (a, rnd) => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- bankas ---------- */
const BANK = {}, BY = {}, PROPER = new Set();
function init(){
  if(init.ok) return; init.ok = true;
  for(const n of [1, 2, 3, 4, 5]){ BANK[n] = root["SK_R" + n] || []; for(const x of BANK[n]) BY[x.id] = { b: n, x }; }
  /* tikriniai žodžiai – didžiąja raide sakinio viduryje (jų niekada neverčiame mažąja raide) */
  for(const n of [1, 2, 3, 4, 5]) for(const x of BANK[n]){ const t = x.s.split(/\s+/);
    for(let i = 1; i < t.length; i++){ const pr = t[i - 1], w = t[i].replace(/^[„“"–]+/, "").replace(/[^\p{L}]+$/u, "");
      if(w && /^\p{Lu}/u.test(w) && !/[.?!:]$/.test(pr) && pr !== "–" && !/^„/.test(t[i])) PROPER.add(w); } }
}
const ZOD = s => s.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;
const lc1 = s => s.charAt(0).toLowerCase() + s.slice(1), uc1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const pirmas = s => s.split(/\s+/)[0].replace(/[^\p{L}]+/gu, "");
const tikrinis = s => PROPER.has(pirmas(s));

/* ---------- jungtukai ir jungiamieji žodžiai ---------- */
const SUJ1 = ["o", "bet", "tačiau", "todėl", "tad", "užtat", "ir", "nei", "ar", "arba", "tai"], SUJ2 = ["dėl to", "vis dėlto", "bet užtat"];
const JUNGT = ["kad", "nes", "kai", "jei", "jeigu", "nors", "kol", "kadangi", "lyg", "tarsi"], JZOD = ["kada", "kur", "kiek", "kas", "ką", "kodėl", "kaip"];
const PRL = ["su", "į", "apie", "prie", "iš", "ant", "per", "be", "už", "po", "pas", "prieš", "nuo", "dėl", "ties", "pro"];
const RX_KUR = /^kur(is|i|į|ią|ie|ios|iuos|ias|io|iam|iai|iame|ioje|iuo|ia|iems|ioms|iais|iomis|iuose|iose)$/, RX_KOK = /^kok(s|ia|į|ią|ie|ios|io|iam|iais)$/;
const svarus = w => (w || "").toLowerCase().replace(/[^\p{L}]+/gu, "");
function prijTipas(w){ w = svarus(w); if(JUNGT.includes(w)) return "j"; if(JZOD.includes(w) || RX_KUR.test(w) || RX_KOK.test(w)) return "z"; return null; }
/* kas eina po kablelio, kai jis po i-tojo žodžio */
function poKablelio(w, i, s0){
  const a = svarus(w[i + 1]), b = svarus(w[i + 2]);
  if(SUJ2.includes(a + " " + b)) return { t: "suj", w: a + " " + b, multi: true };
  if(SUJ1.includes(a)) return { t: "suj", w: a, kart: svarus(s0.split(" ")[0]) === a };
  const pt = prijTipas(a); if(pt) return { t: "prij", w: a, jt: pt };
  if(PRL.includes(a) && prijTipas(b)) return { t: "prij", w: a + " " + b, jt: "z", prl: a, multi: true };
  return null;
}
/* dėmuo prieš kablelį (nuo ankstesnio ženklo ar sakinio pradžios) */
function demPries(w, kab, i){
  let j = i; while(j > 0 && !kab.includes(j - 1) && !/[:;–]$/.test(w[j - 1])) j--;
  const t = w.slice(j, i + 1).join(" ").replace(/\s–$/, ""); return { t, prij: !!prijTipas(w[j]) };
}
function kablPriez(w, kab, i, s0){
  const P = T().p.kp, p = poKablelio(w, i, s0);
  if(p && p.t === "suj") return fmt(p.kart ? P.sujK : P.suj, { w: p.w });
  if(p && p.t === "prij") return fmt(P.prij, { w: p.w });
  const d = demPries(w, kab, i); if(d.prij) return fmt(P.prijPo, { d: d.t });
  return P.bej;
}
const sarasas = a => a.length <= 1 ? (a[0] || "") : a.slice(0, -1).join(", ") + " ir " + a[a.length - 1];

/* ---------- žodžiai ir kableliai ---------- */
function zodziai(s){
  const out = []; for(const t of s.split(" ")){ if(t === "–" && out.length) out[out.length - 1] += " –"; else out.push(t); }
  const kab = [], w = out.map((t, i) => { if(/,$/.test(t)){ kab.push(i); return t.slice(0, -1); } return t; });
  return { w, kab };
}
const sudek = (w, kab) => w.map((t, i) => t + (kab.includes(i) ? "," : "")).join(" ");
/* tarpai, į kuriuos galima bakstelėti (ne po ženklo) */
const tarpai = w => w.slice(0, -1).map((t, i) => /[:;–.?!]$/.test(t) ? -1 : i).filter(i => i >= 0);

/* ---------- R5 tiesioginė kalba: išskaidymas ir sudėjimas ---------- */
const R5RX = { "kab-pries": /^(.+?): „(.+)([.?!])“$/, "kab-po": /^„(.+?)([?!]?)“(,?) – (.+)\.$/, "kab-vid": /^„(.+?)([,?!]) – (.+?)([,.]) – (.+)“$/,
  "bru-pries": /^(.+?):\n– (.+)$/, "bru-po": /^– (.+?)([,?!]) – (.+)\.$/, "bru-vid": /^– (.+?)([,?!]) – (.+?)([,.]) – (.+)$/ };
function r5skaid(x){
  const m = x.s.match(R5RX[x.f]); if(!m) return null; const f = x.f;
  if(f === "kab-pries") return { f, A: m[1], K: m[2], e: m[3] };
  if(f === "kab-po") return { f, K: m[1], e: m[2], A: m[4] };
  if(f === "bru-pries") return { f, A: m[1], K: m[2] };
  if(f === "bru-po") return { f, K: m[1], e: m[2] === "," ? "" : m[2], A: m[3] };
  return { f, K1: m[1], e1: m[2], A: m[3], sep: m[4], K2: m[5] };
}
function r5sudek(p){
  switch(p.f){
    case "kab-pries": return `${p.A}: „${p.K}${p.e}“`;
    case "kab-po": return `„${p.K}${p.e}“${p.e ? "" : ","} – ${p.A}.`;
    case "kab-vid": return `„${p.K1}${p.e1} – ${p.A}${p.sep} – ${p.K2}“`;
    case "bru-pries": return `${p.A}:\n– ${p.K}`;
    case "bru-po": return `– ${p.K}${p.e || ","} – ${p.A}.`;
    case "bru-vid": return `– ${p.K1}${p.e1} – ${p.A}${p.sep} – ${p.K2}`;
  }
}
const r5raktas = p => p.f === "kab-po" || p.f === "bru-po" ? p.f + (p.e ? "?" : "") : p.f === "kab-vid" || p.f === "bru-vid" ? p.f + p.sep : p.f;
function r5why(p){ const P = T().p; let w = P.r5[r5raktas(p)]; if((p.f === "kab-vid" || p.f === "bru-vid") && p.e1 !== ",") w = P.r5vq + w; return w; }
const r5vieta = f => /pries/.test(f) ? 0 : /po$/.test(f) ? 1 : 2;
/* klaidingi R5 variantai: [tekstas, kodėl klaidingas] – kiekvienas pažeidžia bent vieną taisyklę */
function r5klaidos(p){
  const K = T().p.r5k, o = [], add = (s, k) => o.push({ t: s, kodel: K[k] });
  const q = p.f.startsWith("kab"), Q1 = q ? "„" : "– ", Q2 = q ? "“" : "";
  switch(p.f){
    case "kab-pries":
      add(`${p.A} „${p.K}${p.e}“`, "noColon"); add(`${p.A}, „${p.K}${p.e}“`, "commaColon");
      if(!tikrinis(p.K)) add(`${p.A}: „${lc1(p.K)}${p.e}“`, "lcStart");
      add(`${p.A}: „${p.K}“${p.e}`, p.e === "." ? "endOutside" : "markOutside"); break;
    case "kab-po":
      if(!p.e){ add(`„${p.K},“ – ${p.A}.`, "commaInside"); add(`„${p.K}“ – ${p.A}.`, "noComma"); add(`„${p.K}“, ${p.A}.`, "noDash"); add(`„${p.K}.“ – ${p.A}.`, "periodInside");
        if(!tikrinis(p.A)) add(`„${p.K}“, – ${uc1(p.A)}.`, "ucAuthor"); }
      else { add(`„${p.K}${p.e}“, – ${p.A}.`, "extraComma"); if(!tikrinis(p.A)) add(`„${p.K}${p.e}“ – ${uc1(p.A)}.`, "ucAuthor");
        add(`„${p.K}${p.e}“ ${p.A}.`, "noDash"); add(`„${p.K}“${p.e} – ${p.A}.`, "markOutside"); }
      break;
    case "bru-po":
      if(!p.e){ add(`– ${p.K} – ${p.A}.`, "noComma"); add(`– ${p.K}. – ${p.A}.`, "period"); add(`– ${p.K}, ${p.A}.`, "noDash");
        if(!tikrinis(p.A)) add(`– ${p.K}, – ${uc1(p.A)}.`, "ucAuthor"); }
      else { add(`– ${p.K}${p.e}, – ${p.A}.`, "extraComma"); if(!tikrinis(p.A)) add(`– ${p.K}${p.e} – ${uc1(p.A)}.`, "ucAuthor"); add(`– ${p.K}${p.e} ${p.A}.`, "noDash"); }
      break;
    case "kab-vid": case "bru-vid": {
      const pre = (k1, e1) => `${Q1}${k1}${e1} – `;
      if(p.sep === ","){ if(!tikrinis(p.K2)) add(`${pre(p.K1, p.e1)}${p.A}, – ${uc1(p.K2)}${Q2}`, "ucCont");
        if(p.e1 === ",") add(`${pre(p.K1, "")}${p.A}, – ${p.K2}${Q2}`, "noComma1"); else add(`${pre(p.K1, p.e1 + ",")}${p.A}, – ${p.K2}${Q2}`, "extraComma");
        add(`${pre(p.K1, p.e1)}${p.A} – ${p.K2}${Q2}`, "noComma2"); if(!tikrinis(p.A)) add(`${pre(p.K1, p.e1)}${uc1(p.A)}, – ${p.K2}${Q2}`, "ucAuthor"); }
      else { if(!tikrinis(p.K2)) add(`${pre(p.K1, p.e1)}${p.A}. – ${lc1(p.K2)}${Q2}`, "lcNew");
        if(!tikrinis(p.A)) add(`${pre(p.K1, p.e1)}${uc1(p.A)}. – ${p.K2}${Q2}`, "ucAuthor"); add(`${pre(p.K1, p.e1)}${p.A}. ${p.K2}${Q2}`, "noDash2");
        if(p.e1 === ",") add(`${pre(p.K1, "")}${p.A}. – ${p.K2}${Q2}`, "noComma1"); else add(`${pre(p.K1, p.e1 + ",")}${p.A}. – ${p.K2}${Q2}`, "extraComma"); }
      break; }
    case "bru-pries":
      add(`${p.A}\n– ${p.K}`, "noColon"); add(`${p.A},\n– ${p.K}`, "commaColon"); if(!tikrinis(p.K)) add(`${p.A}:\n– ${lc1(p.K)}`, "lcStart"); add(`${p.A}:\n${p.K}`, "noDash1"); break;
  }
  return o;
}
/* „Sudėk ženklus“: vienas tarpas, keli ženklų rinkiniai (f – tikslus įterpiamas tekstas) */
function r5tarpai(p){
  const K = T().p.r5k, R = [];
  const opt = (f, k) => ({ t: f.trim(), f, kodel: k ? K[k] : null });
  switch(p.f){
    case "kab-pries":
      R.push({ v: "a", pries: p.A, po: `${p.K}${p.e}“`, o: [opt(": „"), opt(", „", "commaColon"), opt(" „", "noColon")] });
      R.push({ v: "b", pries: `${p.A}: „${p.K}`, po: "", o: [opt(`${p.e}“`), opt(`“${p.e}`, p.e === "." ? "endOutside" : "markOutside"), opt("“", "endNo")] }); break;
    case "kab-po":
      R.push({ v: "a", pries: `„${p.K}`, po: `${p.A}.`, o: p.e ? [opt(`${p.e}“ – `), opt(`${p.e}“, – `, "extraComma"), opt(`“${p.e} – `, "markOutside"), opt("“ – ", "markNo")]
        : [opt("“, – "), opt(",“ – ", "commaInside"), opt("“ – ", "noComma"), opt(".“ – ", "periodInside")] }); break;
    case "bru-po":
      R.push({ v: "a", pries: `– ${p.K}`, po: `${p.A}.`, o: p.e ? [opt(`${p.e} – `), opt(`${p.e}, – `, "extraComma"), opt(" – ", "markNo"), opt(`${p.e} `, "noDash")]
        : [opt(", – "), opt(". – ", "period"), opt(" – ", "noComma"), opt(", ", "noDash")] }); break;
    case "bru-pries":
      R.push({ v: "a", pries: p.A, po: `\n– ${p.K}`, o: [opt(":"), opt(",", "commaColon"), opt(";", "semiColon")] }); break;
    case "kab-vid": case "bru-vid": {
      const q = p.f === "kab-vid", Q1 = q ? "„" : "– ", Q2 = q ? "“" : "";
      R.push({ v: "a", pries: `${Q1}${p.K1}`, po: `${p.A}${p.sep} – ${p.K2}${Q2}`, o: p.e1 === ","
        ? [opt(", – "), opt(" – ", "noComma1"), q ? opt("“, – ", "quoteSplit") : opt(". – ", "period"), opt(", ", "noDash")]
        : [opt(`${p.e1} – `), opt(`${p.e1}, – `, "extraComma"), opt(" – ", "markNo"), q ? opt(`${p.e1}“ – `, "quoteSplit") : opt(`${p.e1} `, "noDash")] });
      R.push({ v: "b", pries: `${Q1}${p.K1}${p.e1} – ${p.A}`, po: `${p.K2}${Q2}`, o: p.sep === ","
        ? [opt(", – "), opt(". – ", "sepPeriod"), opt(" – ", "noComma2")]
        : [opt(". – "), opt(", – ", "sepComma"), opt(" – ", "sepNone")] }); break; }
  }
  return R;
}

/* ---------- paaiškinimai pagal banko dalį ---------- */
const RUSYS = ["vientisinis", "sujungiamasis", "prijungiamasis", "bejungtukis", "misrus"];
function r1j(x){ const kart = x.j.includes("…"); return { kart, j: kart ? x.j.split("…")[1] : x.j }; }
function r1why(x){ const P = T().p, a = r1j(x); return a.kart ? { why: fmt(P.r1k, { j: a.j }), tais: P.r1kt } : { why: fmt(P.r1, { j: a.j, rys: P.rys[x.rys] || "" }), tais: P.r1t }; }
function r2zodis(x){ const t = x.sal.split(" "), a = t[0].toLowerCase(); if(PRL.includes(a) && prijTipas(t[1])) return { w: a + " " + t[1], jt: "p", prl: a }; return { w: a, jt: prijTipas(a) || "j" }; }
function r2why(x){
  const P = T().p, z = r2zodis(x); let w = fmt(x.vieta === "pradzia" ? P.r2pr : x.vieta === "gale" ? P.r2ga : P.r2vi, { sal: x.sal });
  if(x.pazym && x.vieta !== "pradzia"){ const i = x.s.indexOf(", " + x.sal), pr = x.s.slice(0, i).split(" "); w += fmt(P.r2pz, { d: pr[pr.length - 1].replace(/[^\p{L}]+/gu, "") }); }
  if(z.prl) w += fmt(P.r2prl, { p: z.prl });
  return { why: w, tais: P.r2t };
}
function r3dalys(x){ const sep = x.z === "–" ? " – " : x.z + " ", i = x.s.indexOf(sep); return [x.s.slice(0, i), x.s.slice(i + sep.length)]; }
const r3sep = m => m === "–" ? " – " : m === "" ? " " : m + " ";
function r3why(x){ const P = T().p, Z = T().zv; let w = P.r3[x.z + x.rys] || P.r3[x.z]; if(x.alt && x.alt.length) w += fmt(P.r3alt, { a: x.alt.map(m => Z[m]).join(" ar ") }); return { why: w, tais: P.r3t }; }
/* R4: dėmenys pagal ženklus; ryšiai pagal ribas tarp dėmenų (ženklas ir pirmieji žodžiai) */
function r4dem(s){ return s.replace(/[.?!]$/, "").split(/, | – |: |; /); }
function r4rysiai(s){
  const R = T().p.rsR, a = s.replace(/[.?!]$/, "").split(/(, | – |: |; )/), d = a.filter((x, i) => i % 2 === 0), sep = a.filter((x, i) => i % 2 === 1);
  const pr = x => { const t = x.split(" "), p = svarus(t[0]), q = svarus(t[1]); return prijTipas(p) ? p : SUJ1.includes(p) && prijTipas(q) ? q : null; };
  let prij = null, suj = null, bej = false;
  d.forEach(x => { const w = pr(x); if(w && !prij) prij = w; });
  for(let i = 1; i < d.length; i++){
    const p = svarus(d[i].split(" ")[0]);
    if(sep[i - 1] !== ", ") bej = true;                       /* dvitaškis, brūkšnys, kabliataškis – bejungtukis ryšys */
    else if(SUJ1.includes(p)){ if(!suj) suj = p; }
    else if(!pr(d[i]) && !pr(d[i - 1])) bej = true;            /* kablelis tarp dėmenų be jungtuko */
  }
  const out = []; if(prij) out.push(fmt(R.prij, { w: prij })); if(suj) out.push(fmt(R.suj, { w: suj })); if(bej) out.push(R.bej);
  return out;
}
function r4why(x){
  const P = T().p;
  if(x.tipas === "vientisinis") return { why: P.r4v, tais: P.r4vt };
  const z = zodziai(x.s), list = z.kab.map(i => kablPriez(z.w, z.kab, i, x.s));
  return { why: fmt(list.length > 1 ? P.r4m2 : P.r4m, { list: sarasas(list) }), tais: P.r4t };
}
function rusisWhy(b, x){
  const P = T().p;
  if(b === 1){ const a = r1j(x); return fmt(P.rs1, { j: a.j }) + (x.opt ? fmt(P.rsOpt, { j: a.j }) : ""); }
  if(b === 2){ const z = r2zodis(x); return fmt(P.rs2, { sal: x.sal, jti: P.jtI[z.jt], w: z.w }); }
  if(b === 3) return fmt(P.rs3, { zv: T().zv[x.z] });
  if(x.tipas === "vientisinis") return P.rs4v + (/ ir /.test(x.s) ? P.rs4vIr : "");
  return fmt(P.rs4m, { dem: r4dem(x.s).map(d => "„" + d + "“").join(", "), rys: sarasas(r4rysiai(x.s)) });
}
const HINT = b => ({ 1: "r1", 2: "r2", 3: "r3", 4: "r4", 5: "r5" })[b];

/* ---------- kableliais pagrįsti klaidingi variantai (R1, R2, R4) ---------- */
function kablKlaidos(x){
  const P = T().p, z = zodziai(x.s), w = z.w, kab = z.kab, n = w.length, o = [], ok = tarpai(w);
  const add = (k2, kodel, tip) => o.push({ t: sudek(w, k2.slice().sort((a, b) => a - b)), kodel, tip });
  if(x.tipas === "vientisinis"){
    const ir = w.findIndex((t, i) => i > 0 && t === "ir"); if(ir > 0) add([ir - 1], P.vIr, "ir");
    /* papildomas kablelis tik ten, kur jis tikrai negalimas: po „ir“ ir po prielinksnio (ne po aplinkybės, kurią kartais leidžiama išskirti) */
    if(ir > 0 && ok.includes(ir)) add([ir], P.vPert, "pert");
    for(const g of ok) if(g > ir && PRL.includes(svarus(w[g])) && !/[,:;–]$/.test(w[g])) { add([g], P.vPert, "pert"); break; }
    return o;
  }
  for(const g of kab){
    const kur = kablPriez(w, kab, g, x.s), be = kab.filter(k => k !== g);
    add(be, fmt(P.vTr, { kur }), "drop");
    if(g - 1 >= 0 && !kab.includes(g - 1) && ok.includes(g - 1)) add(be.concat(g - 1), fmt(P.vNe, { kur }), "shift");
    if(g + 1 <= n - 2 && !kab.includes(g + 1) && ok.includes(g + 1)) add(be.concat(g + 1), fmt(P.vNe, { kur }), "shift");
    const p = poKablelio(w, g, x.s);
    if(p && !p.multi && g + 1 <= n - 2 && !kab.includes(g + 1) && ok.includes(g + 1)) add(kab.concat(g + 1), fmt(P.vPo, { jt: P.jtK[p.t === "prij" ? p.jt : "j"], w: p.w }), "po");
  }
  return o;
}

/* ---------- užduočių rūšys ---------- */
const NAUD = {
  jungtis: (b, x) => b === 1 ? !x.opt && (r1j(x).kart || (x.netinka && x.netinka.length > 0)) : b === 2 ? x.vieta !== "pradzia" : false,
  kableliai: (b, x) => b === 1 ? !x.opt : b === 2 ? true : b === 4 ? !x.optKab && (x.tipas === "misrus" || / ir /.test(x.s)) : false,
  /* variantas: keli to paties sakinio variantai turi tilpti telefono kortelėje, todėl tik trumpesni sakiniai (iki 66, R4 – iki 62 ženklų) */
  variantas: (b, x) => x.s.length <= (b === 4 ? 62 : 66) && (b === 1 ? !x.opt : b === 4 ? !x.optKab && (x.tipas === "misrus" || / ir /.test(x.s)) : b === 2 || b === 3 || b === 5),
  zenklas: (b) => b === 3, salutinis: (b) => b === 2,
  rusis: (b, x) => b === 1 ? !r1j(x).kart : b === 2 || b === 3 || b === 4,
  autorius: (b) => b === 5, kabutes: (b) => b === 5
};
const VARIANTAI = (kind, b, x) => kind === "kabutes" ? r5tarpai(r5skaid(x)).map(r => r.v) : [""];
const RUSIS_KIEK = 5;

function kurk(kind, sid, v, rnd){
  init(); rnd = rnd || Math.random; const rec = BY[sid]; if(!rec) return null; const b = rec.b, x = rec.x, Tt = T(), P = Tt.p;
  if(!NAUD[kind] || !NAUD[kind](b, x)) return null;
  const u = { id: kind + "|" + sid + (v ? "|" + v : ""), kind, sid, b, zodz: ZOD(x.s), teis: x.s, q: Tt.u[kind].q, pav: Tt.u[kind].pav, hint: Tt.h[HINT(b)] };
  const varOpts = (opts, stil) => { const sh = shuffle(opts, rnd); u.ui = "var"; u.stil = stil; u.opts = sh.map(o => ({ t: o.t, f: o.f, kodel: o.kodel || null })); u.ok = sh.findIndex(o => o.ok); };
  if(kind === "jungtis"){
    u.disp = "slot";
    if(b === 1){ const a = r1j(x), key = ", " + a.j + " ", i = x.s.indexOf(key); u.pries = x.s.slice(0, i); u.po = x.s.slice(i + key.length);
      const o = [{ t: ", " + a.j, f: ", " + a.j + " ", ok: 1 }, { t: a.j, f: " " + a.j + " ", kodel: fmt(P.beKab, { j: a.j }) }];
      if(a.kart) o.push({ t: a.j + ",", f: " " + a.j + ", ", kodel: fmt(P.poJ, { j: a.j }) });
      else { const n = pick(x.netinka, rnd); o.push({ t: ", " + n, f: ", " + n + " ", kodel: fmt(P.netinka, { n }) }); if(!a.j.includes(" ")) o.push({ t: a.j + ",", f: " " + a.j + ", ", kodel: fmt(P.poJ, { j: a.j }) }); }
      Object.assign(u, r1why(x)); varOpts(o, "trump"); }
    else { const z = r2zodis(x), i = x.s.indexOf(", " + x.sal); u.pries = x.s.slice(0, i); u.po = x.s.slice(i + 2 + z.w.length + 1);
      const jt = P.jtK[z.jt === "p" ? "z" : z.jt];
      varOpts([{ t: ", " + z.w, f: ", " + z.w + " ", ok: 1 }, { t: z.w, f: " " + z.w + " ", kodel: P.r2be }, { t: z.w + ",", f: " " + z.w + ", ", kodel: fmt(P.r2po, { jt, w: z.w }) }], "trump");
      Object.assign(u, r2why(x)); u.hint = Tt.h.r2; }
    return u;
  }
  if(kind === "kableliai"){
    const z = zodziai(x.s); u.ui = "tarpai"; u.zod = z.w; u.kab = z.kab; u.gal = tarpai(z.w); if(b === 4) u.q = Tt.u.kableliai.q4;
    Object.assign(u, b === 1 ? r1why(x) : b === 2 ? r2why(x) : r4why(x)); return u;
  }
  if(kind === "variantas"){
    let wr;
    if(b === 3){ const d = r3dalys(x); wr = [",", ";", ":", "–"].filter(m => m !== x.z && !(x.alt || []).includes(m)).map(m => ({ t: d[0] + r3sep(m) + d[1], kodel: fmt(P.r3ne, { Z: uc1(Tt.zv[m]) }), m }));
      wr.push({ t: d[0] + " " + d[1], kodel: P.r3be, m: "" }); Object.assign(u, r3why(x)); }
    else if(b === 5){ const p = r5skaid(x); wr = r5klaidos(p); u.why = r5why(p); u.tais = P.r5t; }
    else { wr = kablKlaidos(x); Object.assign(u, b === 1 ? r1why(x) : b === 2 ? r2why(x) : r4why(x)); }
    const seen = new Set([x.s]); wr = wr.filter(o => !seen.has(o.t) && seen.add(o.t));
    const kiek = Math.min(wr.length, x.s.length <= 40 && !x.s.includes("\n") ? 3 : 2), first = wr.find(o => o.tip === "drop" || o.tip === "ir"), rest = shuffle(wr.filter(o => o !== first), rnd);
    const chosen = (first ? [first] : []).concat(rest).slice(0, kiek);
    varOpts([{ t: x.s, ok: 1 }].concat(chosen), "sakiniai"); u.disp = "opts"; return u;
  }
  if(kind === "zenklas"){
    const d = r3dalys(x); u.disp = "slot"; u.pries = d[0]; u.po = d[1];
    const o = [",", ";", ":", "–"].filter(m => m === x.z || !(x.alt || []).includes(m)).map(m => ({ t: m, f: r3sep(m), ok: m === x.z, kodel: m === x.z ? null : fmt(P.r3ne, { Z: uc1(Tt.zv[m]) }), vard: Tt.zv[m] }));
    u.ui = "var"; u.stil = "zenklai"; u.opts = o.map(q => ({ t: q.t, f: q.f, kodel: q.kodel, vard: q.vard })); u.ok = o.findIndex(q => q.ok); Object.assign(u, r3why(x)); return u;
  }
  if(kind === "salutinis"){
    const i = x.s.indexOf(x.sal); let d;
    if(x.vieta === "pradzia") d = [x.s.slice(0, x.sal.length + 1), x.s.slice(x.sal.length + 2)];
    else if(x.vieta === "gale") d = [x.s.slice(0, i - 1), x.s.slice(i)];
    else { const j = i + x.sal.length + 1; d = [x.s.slice(0, i - 1), x.s.slice(i, j), x.s.slice(j + 1)]; }
    u.ui = "dalys"; u.dalys = d; u.ok = d.findIndex(t => t.startsWith(x.sal)); const z = r2zodis(x);
    u.why = fmt(P.sal, { sal: x.sal, jti: P.jtI[z.jt], w: z.w, pag: x.pag }); u.tais = P.salT; u.kodel = P.salNe; u.hint = Tt.h.sal; return u;
  }
  if(kind === "rusis"){
    const ats = b === 1 ? 1 : b === 2 ? 2 : b === 3 ? 3 : x.tipas === "vientisinis" ? 0 : 4;
    u.ui = "var"; u.stil = "zodziai"; u.disp = "sak"; u.sak = x.s; u.opts = Tt.rusys.map((r, i) => ({ t: r, m: Tt.rusysM[i] })); u.ok = ats;
    u.why = rusisWhy(b, x); u.tais = P.rsT; u.hint = Tt.h.rusis; u.ats = RUSYS[ats]; return u;
  }
  if(kind === "autorius"){
    const p = r5skaid(x), vt = r5vieta(x.f); u.ui = "var"; u.stil = "zodziai"; u.disp = "sak"; u.sak = x.s; u.opts = Tt.autV.map(t => ({ t })); u.ok = vt;
    u.why = fmt(P.au, { a: p.A, v: P.auV[vt] }); u.tais = r5why(p); u.hint = Tt.h.autorius; u.A = p.A; return u;
  }
  if(kind === "kabutes"){
    const p = r5skaid(x), r = r5tarpai(p).find(q => q.v === v); if(!r) return null;
    u.disp = "slot"; u.pries = r.pries; u.po = r.po; r.o[0].ok = 1; varOpts(r.o, "zenklai");
    u.why = r5why(p); u.tais = P.r5t; return u;
  }
  return null;
}
/* užpildytas tarpas (jungtis, ženklas, sudėk ženklus) */
const ikisk = (u, i) => u.pries + u.opts[i].f + u.po;
const pagalId = (id, rnd) => { const a = id.split("|"); return kurk(a[0], a[1], a[2] || "", rnd); };

/* ---------- kraštų užduočių aibės ---------- */
const PLANAS = {
  1: { jungtis: 3, kableliai: 3, variantas: 2 },
  2: { kableliai: 2, salutinis: 2, variantas: 2, jungtis: 2 },
  3: { zenklas: 5, variantas: 3 },
  4: { rusis: 4, kableliai: 2, variantas: 2 },
  5: { variantas: 3, autorius: 2, kabutes: 3 }
};
/* šaltinių grupės ir jų svoriai kiekvienai rūšiai */
const lengvasR2 = x => x.vieta === "gale" && !x.pazym && !["lyg", "tarsi"].includes(x.j);
const GRUPES = {
  1: { jungtis: [[1, 1]], kableliai: [[1, 0.8], [2, 0.2, lengvasR2]], variantas: [[1, 0.8], [2, 0.2, lengvasR2]] },
  2: { kableliai: [[2, 1]], salutinis: [[2, 1]], variantas: [[2, 1]], jungtis: [[2, 1]] },
  3: { zenklas: [[3, 1]], variantas: [[3, 1]] },
  4: { rusis: [[4, 0.55], [1, 0.15], [2, 0.15], [3, 0.15]], kableliai: [[4, 0.8, x => x.tipas === "misrus"], [4, 0.2, x => x.tipas === "vientisinis"]], variantas: [[4, 0.6, x => x.tipas === "misrus"], [4, 0.2, x => x.tipas === "vientisinis"], [1, 0.07], [2, 0.07], [3, 0.06]] },
  5: { variantas: [[5, 1]], autorius: [[5, 1]], kabutes: [[5, 1]] }
};
const POOL = {};
function aibe(n, kind){
  init(); const k = n + ":" + kind; if(POOL[k]) return POOL[k]; const out = [];
  for(const [b, w, f] of (GRUPES[n] && GRUPES[n][kind]) || []){
    const g = []; for(const x of BANK[b]) if(NAUD[kind](b, x) && (!f || f(x))) for(const v of VARIANTAI(kind, b, x)) g.push({ id: kind + "|" + x.id + (v ? "|" + v : ""), sid: x.id, zodz: ZOD(x.s), len: x.s.length });
    g.forEach(q => { q.w = w / g.length; }); out.push(...g);
  }
  return (POOL[k] = out);
}
function svertinis(a, rnd){ let s = 0; for(const q of a) s += q.w; let r = rnd() * s; for(const q of a){ r -= q.w; if(r <= 0) return q; } return a[a.length - 1]; }
/* parenka užduotį: dar nenaudotą šioje kelionėje, pirmiausia – dar nematytą */
function parink(n, kind, used, seen, rnd, trumpa){
  let a = aibe(n, kind).filter(q => !used.has(q.sid)); if(!a.length) return null;
  if(trumpa){ const t = a.filter(q => q.zodz <= 10 && (kind !== "variantas" || q.len <= 70)); if(t.length) a = t; }
  const nem = a.filter(q => !seen[q.sid]); return svertinis(nem.length ? nem : a, rnd);
}
function rusiuEile(n, rnd){
  const pl = PLANAS[n], a = []; for(const k in pl) for(let i = 0; i < pl[k]; i++) a.push(k);
  let best = null; for(let t = 0; t < 30; t++){ const s = shuffle(a, rnd); let bl = 0; for(let i = 1; i < s.length; i++) if(s[i] === s[i - 1]) bl++; if(!best || bl < best.bl) best = { s, bl }; if(!bl) break; }
  return best.s;
}
const svorRusis = (n, rnd) => { const pl = PLANAS[n], a = Object.keys(pl); let s = 0; a.forEach(k => { s += pl[k]; }); let r = rnd() * s; for(const k of a){ r -= pl[k]; if(r <= 0) return k; } return a[0]; };
const FIN = { n: 5, s: 60, m: 6 }, BOSAS = { n: 8, s: 100, m: 6 };
/* užduoties paėmimas iš krašto aibės (jei rūšies aibė išsemta – iš kitos to krašto rūšies) */
function imk(kr, kind, used, seen, rnd, trumpa){
  let q = parink(kr, kind, used, seen, rnd, trumpa);
  if(!q) for(const k of Object.keys(PLANAS[kr])){ q = parink(kr, k, used, seen, rnd, trumpa); if(q) break; }
  if(!q) return null; used.add(q.sid); const u = pagalId(q.id, rnd); if(u) u.kr = kr; return u;
}
const visiKrastai = rnd => shuffle([1, 2, 3, 4, 5].concat(shuffle([1, 2, 3, 4, 5], rnd).slice(0, 3)), rnd);
/* finalas „Lapės pėdsakais“ (5 trumpesni sakiniai iš krašto) arba bosas (8 iš visų temų); used – jau panaudoti sakiniai */
function finalas(n, seen, used, rnd){
  init(); rnd = rnd || Math.random; seen = seen || {}; used = used || new Set(); const fin = [];
  if(n <= 5) for(let i = 0; i < FIN.n; i++) fin.push(imk(n, svorRusis(n, rnd), used, seen, rnd, true));
  else for(const k of visiKrastai(rnd)) fin.push(imk(k, svorRusis(k, rnd), used, seen, rnd, true));
  return fin;
}
/* kelionė: 8 sustojimai + finalas (5) arba bosas (8); sakiniai nesikartoja */
function kelione(n, seen, rnd){
  init(); rnd = rnd || Math.random; seen = seen || {}; const used = new Set(), stops = [];
  if(n <= 5) for(const kind of rusiuEile(n, rnd)) stops.push(imk(n, kind, used, seen, rnd, false));
  else for(const k of visiKrastai(rnd)) stops.push(imk(k, svorRusis(k, rnd), used, seen, rnd, false));
  return { n, stops, fin: finalas(n, seen, used, rnd), F: n === 6 ? BOSAS : FIN, used };
}
/* laikas užduočiai: ~3 s + 0,9 s žodžiui (variante – skaitomi keli sakiniai, todėl ×1,4), 18–40 s; 1–2 kraštuose +30 % */
function laikas(u, n){ const base = clamp(3 + 0.9 * u.zodz * (u.kind === "variantas" ? 1.4 : 1), 18, 40); return Math.round(base * (n <= 2 ? 1.3 : 1) * 10) / 10; }
/* skirtingų užduočių kiekiai */
function kiekiai(){
  init(); const kr = {}, rus = {}; let viso = 0; const visi = new Set();
  for(const n of [1, 2, 3, 4, 5]){ kr[n] = {}; for(const kind of Object.keys(PLANAS[n])){ const a = aibe(n, kind); kr[n][kind] = a.length; a.forEach(q => visi.add(q.id)); } }
  for(const id of visi){ const k = id.split("|")[0]; rus[k] = (rus[k] || 0) + 1; viso++; }
  return { krastai: kr, rusys: rus, viso, krastas6: viso };
}
function visosId(){ init(); const out = []; for(const n of [1, 2, 3, 4, 5]) for(const x of BANK[n]) for(const kind of Object.keys(NAUD)) if(NAUD[kind](n, x)) for(const v of VARIANTAI(kind, n, x)) out.push(kind + "|" + x.id + (v ? "|" + v : "")); return out; }
/* kableliai: patikra (pasirinkti tarpai == privalomi) */
const kabTeisinga = (u, sel) => { const a = sel.slice().sort((p, q) => p - q), b = u.kab.slice().sort((p, q) => p - q); return a.length === b.length && a.every((v, i) => v === b[i]); };

const API = { init, kurk, pagalId, kelione, finalas, laikas, kiekiai, visosId, ikisk, sudek, zodziai, tarpai, kabTeisinga, r5skaid, r5sudek, r3dalys, aibe, PLANAS, FIN, BOSAS, RUSYS, BY: () => (init(), BY), BANK: () => (init(), BANK), seeded, PROPER: () => (init(), PROPER) };
root.SK_VAR = API; if(typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
