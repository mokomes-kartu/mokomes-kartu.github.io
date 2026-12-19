/* Knygnešio naktis – žaidimo modulis: meniu (žemėlapis, Knygų lentyna, naktys), įžanga, naktis (8 atkarpos: slinkimas + patikra), finalas „Gaudynės“,
   didysis finalas, sąsaja, valdymas (laikymas, klaviatūra), saugojimas.
   Scena – scena.js: naudojama TIK per jos sąsają (kurk → SC.krastas, dydis, kadras, atkarpa, pozicija, morta, sviesa, pastebeta, patikra, artėja,
   sekme, klaida, gaudynes, sokti, pristatyta, leidinys, foto). Slinkimo taisyklės – slinkimas.js (KN_SL), užduotys – klausimai.js (KN_VAR), tekstai – tekstai.lt.js (KN_T). */
import { kurk } from "./scena.js";
const MK = window.MK, T = window.KN_T, V = window.KN_VAR, SL = window.KN_SL, Z = T.z, F = T.fin, GAME = "knygnesio-naktis", SAUG = "kn-duom";
const $ = id => document.getElementById(id), esc = MK.esc, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o && o[k] != null ? o[k] : m);
const TASKAI = { uz: 100, uzuom: 50, greit: 25, nep: 20, fin: 200, finMin: 50, bos: 300, bosMin: 80, finKl: 30, elem: 10, ausra: 40 };
const store = () => Object.assign({ iv: {}, seen: {}, ist: 0, uzd: 0, rek: {}, leid: {} }, MK.get(SAUG, {}));
let C = store();
const DBG = { k: 1, planas: null, laik: false };          /* laiko greitis, priverstinis planas ir laikymas (testams) */
let S = { st: "meniu" }, SC = null, ZAID = false;
const atrakinta = n => n === 1 || !!C.iv[n - 1];
const patT = t => S.n === 6 && t === "zandaras" ? T.pat.kareivis : T.pat[t];        /* 1918 m. – vokiečių kareivis */
const leidinys = n => { const r = V.R()[n]; return r && r.leidinys; };
const KNSP = ["#b5523a", "#3f6e9e", "#5a7a3a", "#7a4a8a", "#b07a1a", "#8a2a3a"];
const IK = {
  lempa: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a4.5 4.5 0 0 0-2.6 8.2v1.8h5.2V9.7A4.5 4.5 0 0 0 8 1.5z" fill="#ffd23f" stroke="currentColor" stroke-width="1.2"/><path d="M6 13.5h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  rys: c => `<svg viewBox="0 0 24 24" class="${c || ""}" aria-hidden="true"><rect x="3" y="8" width="18" height="12.5" rx="2" fill="#b0743c" stroke="#5e3c1b" stroke-width="1.6"/><path d="M3.8 13.5h16.4M12 8.6v11.4" stroke="#f3e2c0" stroke-width="2"/><path d="M8.5 8c0-3.6 7-3.6 7 0" fill="none" stroke="#5e3c1b" stroke-width="1.6"/></svg>`,
  zand: `<svg viewBox="0 0 86 70" aria-hidden="true"><path d="M20 30h46l-4-14c-8-6-30-6-38 0z" fill="#2d4f8f" stroke="#23324a" stroke-width="3" stroke-linejoin="round"/><path d="M14 30h58" stroke="#23324a" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="20" r="3.5" fill="#ffd23f" stroke="#23324a" stroke-width="2"/><path d="M22 32c0 18 9 30 21 30s21-12 21-30z" fill="#f5c9a0" stroke="#23324a" stroke-width="3" stroke-linejoin="round"/><circle cx="34" cy="41" r="3.2" fill="#23324a"/><circle cx="52" cy="41" r="3.2" fill="#23324a"/><path d="M28 52c6-5 10-3 15 0 5-3 9-5 15 0-6 2-10 1-15-1-5 2-9 3-15 1z" fill="#6b4a2a" stroke="#23324a" stroke-width="2" stroke-linejoin="round"/><path d="M74 40v14M70 42h8v12h-8z" fill="#ffd23f" stroke="#23324a" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
  namas: `<svg viewBox="0 0 18 18" class="jf" aria-hidden="true"><path d="M2 9 9 2.5 16 9v7H2z" fill="#8a6a48" stroke="#23324a" stroke-width="1.6" stroke-linejoin="round"/><rect x="7" y="9.5" width="4.5" height="4" fill="#ffd23f" stroke="#23324a" stroke-width="1.2"/></svg>`
};

/* =====================================================================  scena ir ciklas  ===================================================================== */
function tusciaScena(){ const w = () => new Promise(r => setTimeout(r, 200)), f = () => {};
  return { krastas: () => Promise.resolve(), dydis: f, kadras: f, atkarpa: w, pozicija: f, morta: f, sviesa: f, kliutys: f, atgal: w, pastebeta: w, patikra: w, "artėja": f, sekme: w, klaida: w, gaudynes: f, sokti: w, pristatyta: w, leidinys: w, foto: () => "" }; }
function scn(){ if(!SC){ try{ SC = kurk($("cv")); }catch(e){ SC = tusciaScena(); } } return SC; }
const platus = () => matchMedia("(min-width:900px) and (min-height:520px)").matches;
let dydisPask = "";
/* matomas scenos plotas: tarp HUD ir apatinio elemento (kortelės arba slinkimo mygtuko); plačiame ekrane – visa drobė */
function dydis(){
  if(!SC || !ZAID) return; const r = $("cv").getBoundingClientRect(); if(!r.width || !r.height) return; let vis;
  if(platus()) vis = { x: 0, y: 0, w: r.width, h: r.height };
  else { const top = $("hud").getBoundingClientRect().bottom + 4, k = $("kort"), sl = $("slk");
    const bot = !k.classList.contains("sl") ? k.getBoundingClientRect().top : !sl.hidden ? sl.getBoundingClientRect().top - 4 : r.height;
    vis = { x: 0, y: Math.round(top), w: Math.round(r.width), h: Math.round(Math.max(90, bot - top)) }; }
  const raktas = [r.width, r.height, vis.x, vis.y, vis.w, vis.h].map(Math.round).join(","); if(raktas === dydisPask) return; dydisPask = raktas;
  SC.dydis(Math.round(r.width), Math.round(r.height), vis);
}
addEventListener("resize", () => { dydisPask = ""; dydis(); });
let ciklas = false, pask = 0, kd = 0;
function kadras(now){
  if(!ZAID){ ciklas = false; return; } requestAnimationFrame(kadras);
  const dt = Math.min(0.1, Math.max(0, (now - pask) / 1000)); pask = now; if(kd++ % 12 === 0) dydis();
  tiks(dt * DBG.k); SC.kadras(dt * DBG.k);
}
function paleisk(){ if(!ciklas){ ciklas = true; pask = performance.now(); requestAnimationFrame(kadras); } }
document.addEventListener("visibilitychange", () => { pask = performance.now(); IN.ptr.clear(); IN.klav.clear(); });
const sfx = (k, a) => { try{ if(MK.sfx[k]) MK.sfx[k](a); else if(k === "svilpukas" && MK.sfx.bad) MK.sfx.bad(); }catch(e){} };
const wait = ms => new Promise(r => setTimeout(r, ms / DBG.k));

/* =====================================================================  valdymas: laikymas  ===================================================================== */
const IN = { ptr: new Set(), klav: new Set(), veik: false }, EJ = [" ", "arrowright", "d"], VK = ["arrowup", "w", "e"];      /* eiti: tarpas, →, D; veiksmas: ↑, W, E */
const slinkSt = () => S.st === "slink" || S.st === "pastebeta" || S.st === "atgal" || S.st === "krauna";
const laikoma = () => !S.pauze && (IN.ptr.size > 0 || IN.klav.size > 0 || DBG.laik);
$("zaid").addEventListener("pointerdown", e => {
  if(!ZAID) return; const t = e.target;
  if(t.closest("#bVeik")){ e.preventDefault(); if(S.st === "slink"){ IN.veik = true; MK.unlock && MK.unlock(); } return; }
  if(t === $("cv") || t.closest("#bEik")){ IN.ptr.add(e.pointerId); try{ t.setPointerCapture(e.pointerId); }catch(er){} e.preventDefault(); if(S.st === "slink") MK.unlock && MK.unlock(); }
});
const atleisk = e => { IN.ptr.delete(e.pointerId); };
["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => $("zaid").addEventListener(ev, atleisk));
$("zaid").addEventListener("contextmenu", e => e.preventDefault());
addEventListener("blur", () => { IN.ptr.clear(); IN.klav.clear(); });

/* =====================================================================  HUD  ===================================================================== */
function hudTsk(pop){ const e = $("tsk"); e.textContent = S.tsk; if(pop){ e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); } }
function hudRys(krat){ const e = $("rys"); e.innerHTML = [0, 1, 2, 3].map(i => IK.rys(i < S.rs ? "" : "x")).join(""); e.setAttribute("aria-label", Z.rysuliai + ": " + S.rs + " iš 4"); e.title = Z.rysuliai;
  if(krat){ e.classList.remove("krat"); void e.offsetWidth; e.classList.add("krat"); } }
function hudKr(st){ $("hKr").textContent = fmt(Z.naktis, { n: S.n }) + " · " + T.k[S.n - 1].pav; $("hSt").textContent = st; }
function laikJuosta(dalis, sek, fin){ const l = $("lj"); dalis = clamp(dalis, 0, 1); $("ljI").style.transform = `scaleX(${dalis.toFixed(4)})`; $("ljT").textContent = sek != null ? Math.ceil(sek) + " s" : "";
  l.classList.toggle("fn", !!fin); l.classList.toggle("vid", !fin && dalis < 0.5 && dalis >= 0.25); l.classList.toggle("maz", dalis < 0.25); l.setAttribute("aria-valuenow", Math.round(dalis * 100)); }
function zinute(t, cls){ const e = $("msg"); e.textContent = t; e.className = "msg " + (cls || ""); void e.offsetWidth; e.classList.add("r"); }
function blyksnis(id){ const b = $(id); b.classList.remove("r"); void b.offsetWidth; b.classList.add("r"); }
/* tako juosta (žibintų ruožai, mėnulio aikštelės, Morta) */
const JX = (a) => `calc(10px + (100% - 32px) * ${a.toFixed(4)})`;
const JW = (a, b) => `left:${JX(a)};width:calc((100% - 32px) * ${Math.max(0.006, b - a).toFixed(4)})`;
function juostaKurk(A){
  const kl = (A.kl || []).map(k => {
    if(k.t === "sok") return `<i class="jk js ${k.v === "properša" ? "jsp" : k.v === "tarpas" ? "jst" : ""}" style="${JW(k.a, k.b)}"></i>`;
    if(k.t === "led") return `<i class="jk jl ${k.v}" style="${JW(k.a, k.b)}"></i>`;
    if(k.t === "per") return `<i class="jk jp" data-k="${k.id}" style="${JW(k.a, k.b)}"></i>`;
    if(k.t === "uzd") return `<i class="jk ju" data-k="${k.id}" style="${JW(k.a, k.b)}"></i>`;
    if(k.t === "pat") return `<i class="jk jpr" style="${JW(k.a - k.w, k.b + k.w)}"></i>` + k.prieg.map(q => `<i class="jk jcv" style="${JW(q[0], q[1])}"></i>`).join("") + `<i class="jk jpd" data-k="${k.id}" style="${JW(0, k.w)}"></i>`;
    if(k.t === "suk") return `<i class="jk jpr" style="${JW(k.a, k.b)}"></i><i class="jk jpd" data-k="${k.id}" style="${JW(0, k.w)}"></i>`;
    if(k.t === "suo") return `<i class="jk jd" data-k="${k.id}" style="${JW(k.a, k.b)}"></i>`;
    if(k.t === "vez") return `<i class="jk jv" data-k="${k.id}" style="left:${JX(k.a)}"></i>`;
    if(k.t === "elem") return `<i class="jk je" data-k="${k.id}" style="left:${JX(k.a)}"></i>`;
    return ""; }).join("");
  $("juo").innerHTML = `<div class="jt"></div>` + A.atviros.map(o => `<i class="ja" style="${JW(o[0], o[1])}"></i>`).join("") +
    A.sviesos.map(z => `<i class="jz${z.v === "langas" ? " jlang" : ""}" data-id="${z.id}" style="${JW(z.a, z.b)}"></i>`).join("") + kl + `<i class="jm" id="jM"></i>` + IK.namas + `<i class="jaus" id="jAus"></i>`;
  $("juo").title = Z.juostaZ; S.jc = {}; S.jk = {}; ausra();
}
/* aušros juosta: kiek nakties laiko jau sunaudota */
function ausra(){ const e = $("jAus"); if(!e || !S.ausB) return; const u = clamp(S.ausT / S.ausB, 0, 1), r = Math.round(u * 200) / 200; if(S.jc && S.jc.aus === r) return; if(S.jc) S.jc.aus = r; e.style.transform = `scaleX(${r})`; e.classList.toggle("vel", u >= 1); }
function juosta(){
  if(!S.sl) return; const b = S.sl, jc = S.jc || (S.jc = {});
  b.sv.forEach(s => { if(jc[s.id] !== s.faze){ jc[s.id] = s.faze; const e = $("juo").querySelector(`.jz[data-id="${s.id}"]`); if(e) e.className = "jz " + s.faze; } });
  const p = Math.round((S.pVis != null ? S.pVis : b.p) * 500) / 500, tp = !b.laik && !b.sok, nm = !!b.vez;
  if(jc.p !== p || jc.tp !== tp || jc.nm !== nm){ jc.p = p; jc.tp = tp; jc.nm = nm; const m = $("jM"); if(m){ m.style.left = JX(p); m.classList.toggle("tupi", tp); m.classList.toggle("nemat", nm); } }
  /* kitos kliūtys: fazės ir slenkančios šviesos dėmės */
  const jk = S.jk || (S.jk = {});
  b.A.kl.forEach(k => { const s = b.kl[k.id]; let c = null, x = null;
    if(k.t === "per" || k.t === "uzd" || k.t === "suo") c = s.faze;
    else if(k.t === "vez") c = s.naud ? "nera" : ""; else if(k.t === "elem") c = s.paimta ? "nera" : "";
    else if(k.t === "pat" || k.t === "suk") x = (k.t === "pat" ? SL.patDeme(k, s) : SL.sukDeme(k, b.t)).map(q => Math.round(q * 400) / 400);
    if(c == null && x == null) return; const rk = c != null ? c : x.join(); if(jk[k.id] === rk) return; jk[k.id] = rk; const e = $("juo").querySelector(`[data-k="${k.id}"]`); if(!e) return;
    if(c != null){ e.classList.remove("ramu", "arteja", "vaziuoja", "atvira", "debesis", "reteja", "miega", "bunda", "budi", "grauzia", "nera"); if(c) e.classList.add(c); }
    else e.style.cssText = JW(x[0], x[1]); });
  ausra();
}
/* pavojaus užrašas ir spalva: perspeja / sviecia / aikstele – kaip anksčiau; pavoj – raudonai; gerai – žaliai */
const PAV = { perspeja: ["sustok", "perspeja"], sviecia: ["sviecia", "sviecia"], aikstele: ["aikst", "aikstele"], ledas: ["ledas", "pavoj"], cerpes: ["cerpes", "pavoj"], kupstas: ["kupstas", "pavoj"],
  patrulis: ["patrulisSl", "pavoj"], priedanga: ["priedanga", "gerai"], sargas: ["sargas", "perspeja"], suo: ["suoBudi", "pavoj"], roges: ["rogesSl", "pavoj"], traukinys: ["traukinysSl", "pavoj"],
  atvira: ["atvira", "sviecia"], debesis: ["debesis", "gerai"], vezime: ["vezime", "gerai"], prie: ["prie", "perspeja"] };
function eikMygtukas(){
  const b = S.sl, e = $("bEik"); if(!b) return; const pv = SL.pavojus(b), l = b.laik, v = SL.veiksmas(b), raktas = pv + "|" + l + "|" + (v ? v.k : "") + "|" + S.n;
  if(S.eikR === raktas) return; S.eikR = raktas; const q = PAV[pv];
  e.classList.toggle("laik", l); ["perspeja", "sviecia", "aikstele", "pavoj", "gerai"].forEach(c => e.classList.toggle(c, !!q && q[1] === c));
  let t = q ? Z[q[0]] : l ? Z.eini : Z.slepiesi; if(pv === "atvira" || pv === "debesis"){ const u = b.A.kl.find(k => k.t === "uzd" && b.p >= k.a - 0.08 && b.p <= k.b); if(u && u.v === "dumai") t = Z[pv + "D"]; }
  if(pv === "patrulis" && S.n === 6) t = Z.kareivisSl;
  $("eikS").textContent = t;
  const bv = $("bVeik"); bv.disabled = !v; bv.classList.toggle("ok", !!v); $("veikB").textContent = v ? Z.veik[v.k] : Z.veikNera;
}
function rodykSlk(taip){ $("slk").hidden = !taip; if(taip){ $("eikB").textContent = Z.laikyk; $("eikK").textContent = Z.klavisai; $("veikK").textContent = Z.veikKlav; S.eikR = ""; eikMygtukas(); } dydisPask = ""; setTimeout(dydis, 30); }
function sviesos(){ if(!S.sl) return; S.sl.sv.forEach(s => SC.sviesa(s.id, s.faze, SL.eiga(s))); }

/* =====================================================================  užduoties kortelė  ===================================================================== */
function slepkKort(){ $("kort").classList.add("sl"); $("uzT").hidden = true; setTimeout(dydis, 380); }
function rodykUzd(u, fin){
  const k = $("kort"); k.classList.toggle("fn", !!fin); k.classList.remove("rz"); S.sel = []; S.uzuom = false;
  $("kQ").textContent = (fin ? (S.n === 6 ? F.bos : F.pav) + " · " + fmt(F.zing, { a: S.fin.i + 1, b: S.K.fin.length }) + " · " : u.pav + " · ") + u.nur;
  const bu = $("bUz"); bu.hidden = !!fin; bu.disabled = false; bu.innerHTML = IK.lempa + esc(Z.uzuomina); bu.title = Z.uzuomKaina;
  $("uzT").hidden = true; $("kRez").hidden = true; $("kRez").className = "kr"; $("kSak").textContent = u.q;
  const ko = $("kOpt"); ko.hidden = false; ko.className = "ko";
  if(u.ui === "tiesa"){ ko.classList.add("tiesa", "du"); ko.innerHTML = u.opts.map((o, i) => `<button type="button" class="op" data-i="${i}"><u>${i ? "N" : "T"}</u><b>${esc(o.t)}</b></button>`).join(""); }
  else if(u.ui === "eile"){ ko.innerHTML = u.opts.map((o, i) => `<button type="button" class="op eil" data-i="${i}"><u></u><b>${esc(o.t)}</b></button>`).join(""); }
  else { if(u.opts.length === 4 && u.opts.every(o => o.t.length <= 34 && o.t.split(/\s+/).every(w => w.length <= 13))) ko.classList.add("du");
    ko.innerHTML = u.opts.map((o, i) => `<button type="button" class="op" data-i="${i}"><u>${i + 1}</u><b>${esc(o.t)}</b></button>`).join(""); }
  k.classList.remove("sl"); k.scrollTop = 0; setTimeout(dydis, 40); setTimeout(dydis, 420);
}
/* užuomina: pašalina vieną klaidingą variantą arba parodo žinyno punktą; pusė taškų */
function uzuomina(){
  if(S.st !== "uzd" || S.uzuom) return; const u = S.u; S.uzuom = true; sfx("tap"); $("bUz").disabled = true;
  if(u.hint && u.hint.sal != null){ const b = $("kOpt").querySelectorAll(".op")[u.hint.sal]; if(b){ b.classList.add("sal"); b.disabled = true; } }
  else { const e = $("uzT"); e.innerHTML = IK.lempa.replace("<svg", '<svg style="width:15px;height:15px;vertical-align:-2px;margin-right:4px"') + esc(u.hint ? u.hint.txt : T.h.tiesa); e.hidden = false; }
  setTimeout(dydis, 40);
}
$("bUz").onclick = uzuomina;
$("kOpt").addEventListener("click", e => { const b = e.target.closest(".op"); if(!b || b.disabled) return; const i = +b.dataset.i, u = dabartine(); if(!u) return; if(u.ui === "eile") eileBakst(i); else pasirink(i); });
function dabartine(){ return S.st === "uzd" ? S.u : S.st === "fin" ? S.fz : null; }
function pasirink(i){
  const u = dabartine(); if(!u || i < 0) return; const bs = $("kOpt").querySelectorAll(".op"), el = bs[i]; if(!el || el.disabled) return; const ok = i === u.ok;
  if(S.st === "uzd"){ bs.forEach((b, j) => { b.disabled = true; if(j === u.ok) b.classList.add("ok"); }); if(!ok) el.classList.add("ne"); atsakyk(ok, { pas: i }); }
  else { el.classList.add(ok ? "ok" : "ne"); if(!ok) el.disabled = true; else bs.forEach(b => { b.disabled = true; }); finAts(ok); }
}
/* eilė: bakstelėjimai numeruoja įvykius; pakartotinis – atšaukia jį ir vėlesnius; paskutinis įrašomas pats */
function eileBakst(i){
  const u = dabartine(); if(!u || u.ui !== "eile" || S.st !== "uzd" || S.eileTikr) return; const j = S.sel.indexOf(i); sfx("tap");
  if(j >= 0) S.sel = S.sel.slice(0, j); else S.sel.push(i);
  if(S.sel.length === u.opts.length - 1) S.sel.push(u.opts.map((o, k) => k).find(k => !S.sel.includes(k)));
  eileZymek();
  if(S.sel.length === u.opts.length){ S.eileTikr = true; const my = S; setTimeout(() => { if(S !== my || S.st !== "uzd") return; S.eileTikr = false; atsakyk(V.eileTeisinga(u, S.sel), { sel: S.sel.slice() }); }, 260 / DBG.k); }
}
function eileZymek(){ $("kOpt").querySelectorAll(".op").forEach((b, k) => { const j = S.sel.indexOf(k); b.classList.toggle("pas", j >= 0); b.querySelector("u").textContent = j >= 0 ? j + 1 : ""; }); }

/* =====================================================================  naktis  ===================================================================== */
function rodykZaid(){ $("zaid").hidden = false; document.body.style.overflow = "hidden"; ["pab", "fint", "isd"].forEach(id => { $(id).hidden = true; }); $("kort").classList.add("sl"); $("lj").hidden = true; $("juo").hidden = true; $("slk").hidden = true; ZAID = true; scn(); dydisPask = ""; dydis(); paleisk(); }
async function pradek(n){
  if(MK.music) MK.music.stop(); C = store(); rodykZaid();
  const my = S = { n, st: "krauna", i: 0, tsk: 0, rs: 4, kl: 0, nep: 0, pastebeta: 0, K: V.kelione(n, C.seen), fin: null, el: 0, L: 1, pauze: false, sl: null, elem: 0, atg: 0, ausT: 0, ausB: 0, ausD: false, ausP: false };
  S.planai = [0, 1, 2, 3, 4, 5, 6, 7].map(i => DBG.planas ? DBG.planas(n, i) : SL.naujaAtkarpa(n, i)); S.ausB = S.planai.reduce((s, A) => s + (A.par || 25), 0);
  hudKr(fmt(Z.atk, { a: 1, b: 8 })); hudTsk(); hudRys(); laikJuosta(1);
  await SC.krastas(n); if(S !== my) return; dydisPask = ""; dydis(); atkarpa();
}
async function atkarpa(){
  const my = S; if(S.i >= 8){ finIvadas(); return; }
  S.st = "krauna"; S.u = S.K.stops[S.i]; slepkKort(); $("lj").hidden = true; $("mokT").hidden = true; hudKr(fmt(Z.atk, { a: S.i + 1, b: 8 }));
  const A = DBG.planas ? DBG.planas(S.n, S.i) : S.planai[S.i]; if(!A.kl) A.kl = [];
  A.tipas = S.u ? S.u.tipas : "";                 /* scenai: kokia patikros vieta laukia atkarpos gale */
  S.A = A; S.sl = SL.pradzia(A); S.pVis = 0; juostaKurk(A); $("juo").hidden = false; juosta();
  SC.morta("laukia"); SC.pozicija(0); sviesos(); sfx("whoosh");
  await SC.atkarpa(S.i, A); if(S !== my) return;
  const mok = A.mok && Z[A.mok] ? (S.n === 6 && Z[A.mok + "6"] ? Z[A.mok + "6"] : Z[A.mok]) : "";
  if(mok){ $("mokT").textContent = mok; $("mokT").hidden = false; }
  if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
  S.st = "slink"; rodykSlk(true); SC.morta(laikoma() ? "eina" : "tupi");
}
function slinkTiks(dt){
  const r = SL.zingsnis(S.sl, dt, laikoma(), IN.veik); IN.veik = false; S.sl = r.b; S.pVis = S.sl.p;
  for(const e of r.ivykiai){
    if(e.t === "eina") SC.morta("eina"); else if(e.t === "tupia") SC.morta("tupi");
    else if(e.t === "lojimas"){ zinute(Z.lojimas, "f"); sfx("beep", true); if(SC.lojimas) SC.lojimas(e.id); }
    else if(e.t === "prie"){ SC.morta("laukia"); if(!S.prieRod){ S.prieRod = 1; zinute(Z.prieZin, "f"); } }
    else if(e.t === "sok"){ sfx("whoosh"); SC.morta("soka"); }
    else if(e.t === "nusileido") sfx("tap");
    else if(e.t === "traska"){ zinute(Z[e.v + "Traska"] || Z.ledasTraska, "f"); sfx("beep"); }
    else if(e.t === "faze"){ const k = S.sl.A.kl[e.id]; if(k && e.faze === "arteja" && Math.abs(S.sl.p - k.a) < 0.3){ zinute(Z[k.v + "Arteja"] || "", "f"); sfx("beep", true); } }
    else if(e.t === "kaulas"){ sfx("tap"); zinute(Z.kaulas, "g"); if(SC.veiksmas) SC.veiksmas("kaulas", e.id); }
    else if(e.t === "vez"){ sfx("whoosh"); zinute(Z.vezimas, "g"); if(SC.veiksmas) SC.veiksmas("vez", e.id); }
    else if(e.t === "islipo") SC.morta(laikoma() ? "eina" : "tupi");
    else if(e.t === "paima"){ SC.morta("paima"); if(SC.veiksmas) SC.veiksmas("paimk", e.id); }
    else if(e.t === "paimta"){ S.tsk += TASKAI.elem; S.elem++; hudTsk(true); zinute(fmt(Z.paimta, { t: TASKAI.elem }), "g"); sfx("coins"); SC.morta(laikoma() ? "eina" : "tupi"); }
    else if(e.t === "loja"){ sfx("beep", true); }
    else if(e.t === "atgal"){ atgal(e); break; }
    else if(e.t === "perspeja"){ const m = SL.artimiausias(S.sl); if(m && m.s.id === e.id && m.z.a - S.sl.p < 0.15) sfx("beep"); }
    else if(e.t === "pastebeta"){ pastebeta(e); break; }
    else if(e.t === "baigta"){ atkarpaBaigta(e.nepastebeta); break; }
  }
  SC.pozicija(S.pVis); juosta(); eikMygtukas();
}
async function pastebeta(e){
  const my = S; S.st = "pastebeta"; S.pastebeta++; S.rs = Math.max(0, S.rs - 1); S.pVis = e.p0; hudRys(true); S.eikR = "";
  sfx("svilpukas"); blyksnis("rem"); zinute(Z.priez[e.priez] ? fmt(Z.priezT, { k: Z.priez[e.priez] }) : Z.pastebeta, "b"); SC.morta("pastebeta");
  await SC.pastebeta(e.priez); if(S !== my) return;
  if(S.rs <= 0){ rodykSlk(false); konfiskuota(); return; }
  S.st = "slink"; S.pVis = S.sl.p; SC.morta(laikoma() ? "eina" : "tupi");
}
/* nuslydo, įlūžo, atšoko nuo traukinio – ryšulys lieka, bet tenka grįžti */
async function atgal(e){
  const my = S; S.st = "atgal"; S.atg++; S.eikR = ""; sfx("bad"); zinute(Z.atgalZ[e.rusis] || Z.atgalZ.ledas, "f"); SC.morta("pastebeta");
  await Promise.all([SC.atgal ? SC.atgal(e.rusis) : wait(700), wait(450)]); if(S !== my || S.st !== "atgal") return;
  S.st = "slink"; S.pVis = S.sl.p; SC.morta(laikoma() ? "eina" : "tupi");
}
async function atkarpaBaigta(nep){
  const my = S; if(!S.u){ S.i++; atkarpa(); return; } S.st = "patikra"; rodykSlk(false); $("juo").hidden = true; $("mokT").hidden = true;
  if(nep){ S.tsk += TASKAI.nep; S.nep++; hudTsk(true); }
  S.sl.sv.forEach(s => { s.faze = "ramu"; s.t = 0; }); sviesos();
  zinute(nep ? fmt(Z.nepastebeta, { t: TASKAI.nep }) : patT(S.u.tipas), nep ? "g" : "");
  SC.morta("laukia"); sfx(nep ? "coins" : "tap");
  await SC.patikra(S.u.tipas); if(S !== my) return;
  if(nep) zinute(patT(S.u.tipas));
  SC["artėja"](0); pradekUzd(S.u);
}
function pradekUzd(u){ S.u = u; S.el = 0; S.L = V.laikas(u, S.n); S.ispeta = false; S.eileTikr = false; $("lj").hidden = false; laikJuosta(1, S.L); rodykUzd(u, false); S.st = "uzd"; }
/* laikas: patrulis artėja; finale – bendras laikmatis ir gaudynės */
function tiks(dt){
  if(S.pauze) return;
  if(S.st === "slink") slinkTiks(dt);
  else if((S.st === "pastebeta" || S.st === "atgal") && S.sl){ S.pVis += (S.sl.p - S.pVis) * Math.min(1, dt * 4); SC.pozicija(S.pVis); juosta(); }
  if(S.sl && (S.st === "slink" || S.st === "pastebeta" || S.st === "atgal")){ sviesos(); if(SC.kliutys) SC.kliutys(S.sl);
    S.ausT += dt; if(!S.ausP && S.ausB && S.ausT > S.ausB){ S.ausP = true; zinute(Z.ausraVel, "f"); } }
  if(S.st === "uzd"){ S.el += dt; const k = S.el / S.L; SC["artėja"](clamp(k, 0, 1)); laikJuosta(1 - k, Math.max(0, S.L - S.el));
    if(!S.ispeta && k >= 0.75){ S.ispeta = true; zinute(Z.patrulis, "f"); }
    if(k >= 1) atsakyk(false, { laikas: true }); }
  if(S.fin){ const f = S.fin; if(f.eina){ f.L -= dt; finLaikas(); if(f.L <= 0){ finPralaimeta(); return; } }
    const tg = f.i / Math.max(1, S.K.fin.length); f.g += (tg - f.g) * Math.min(1, dt * 3); if(f.gaud) SC.gaudynes(f.g); }
}
function atsakyk(ok, o){
  if(S.st !== "uzd") return; S.st = "rez"; o = o || {}; const u = S.u, greit = ok && !S.uzuom && S.el <= S.L / 2; let pts = 0;
  if(ok){ pts = S.uzuom ? TASKAI.uzuom : TASKAI.uz; if(greit) pts += TASKAI.greit; S.tsk += pts; } else { S.rs = Math.max(0, S.rs - 1); S.kl++; }
  C = store(); C.seen[u.sid] = 1; if(ok) C.uzd = (C.uzd || 0) + 1; MK.set(SAUG, C);
  hudTsk(ok); hudRys(!ok);
  if(ok){ sfx("good"); SC.morta("dziaugiasi"); S.anim = SC.sekme(); zinute(greit ? Z.greit : "+" + pts, "g"); }
  else { sfx("bad"); blyksnis("rem"); SC.morta("liudi"); S.anim = SC.klaida(); zinute(Z.minus1, "b"); }
  rodykRez(u, ok, o, pts, greit);
}
/* paaiškinimo eilutė: tekstas arba { pre, h, t } (h – žyma: terminas, metai ar vardas) */
const eilute = x => !x ? "" : typeof x === "string" ? esc(x) : (x.pre ? esc(x.pre) + " " : "") + (x.h ? `<b class="ch">${esc(x.h)}</b> ` : "") + esc(x.t || "");
/* rezultatas: po klaidos – teisingas atsakymas, kodėl pasirinktas klaidingas, faktas ir paaiškinimas; po teisingo – faktas ir paaiškinimas */
function rodykRez(u, ok, o, pts, greit){
  const kr = $("kRez"); $("kort").classList.add("rz"); $("kOpt").hidden = true; $("uzT").hidden = true; $("bUz").hidden = true;
  let h = `<h3>${ok ? esc(MK.pick(Z.teisingai)) : esc(o.laikas ? Z.laikasBaigesi : Z.klaida)}` + (ok ? (greit ? `<em>${esc(Z.greit)}</em>` : "") + `<span>+${pts}</span>` : `<em class="m">${esc(Z.minus1)}</em>`) + `</h3>`;
  if(u.ui === "eile"){
    h += `<ol>${u.eilAts.map(x => `<li><b>${esc(x.m)}</b>${esc(x.t)}</li>`).join("")}</ol>`;
    if(!ok && o.sel && o.sel.length) h += `<p class="kod">✗ ${esc(fmt(T.p.eileTavo, { e: o.sel.map(i => u.opts[i].t).join(" → ") }))}</p>`;
  } else {
    if(!ok) h += `<p class="ta">${esc(Z.teisAts)}: ${esc(u.teis)}</p>`;
    if(!ok && o.pas != null && u.opts[o.pas] && u.opts[o.pas].kodel) h += `<p class="kod">✗ ${eilute(u.opts[o.pas].kodel)}</p>`;
    if(u.fakt && !(ok && u.ui === "tiesa")) h += `<p class="fk">${eilute(u.fakt)}</p>`;
    if(u.why) h += `<p>${esc(u.why)}</p>`;
  }
  h += `<button type="button" class="mk-btn" id="bTol">${esc(Z.toliau)}</button>`;
  kr.innerHTML = h; kr.className = "kr" + (ok ? " ok" : ""); kr.hidden = false; $("kort").scrollTop = 0;
  $("bTol").onclick = toliau; setTimeout(() => { const b = $("bTol"); if(b && !matchMedia("(pointer:coarse)").matches) b.focus({ preventScroll: true }); }, 60); setTimeout(dydis, 40);
}
async function toliau(){
  if(S.st !== "rez") return; sfx("tap"); const my = S; S.st = "laukia"; slepkKort(); $("lj").hidden = true;
  if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
  await S.anim; if(S !== my) return;
  if(S.rs <= 0){ konfiskuota(); return; } S.i++; atkarpa();
}
async function konfiskuota(){
  S.st = "pab"; const my = S; SC.morta("liudi"); sfx("bad"); await wait(800); if(S !== my) return;
  perdanga(`<div class="pk2 ne"><div class="an">${IK.zand}</div><h3>${esc(S.n === 6 ? Z.konf6 : Z.konf)}</h3><p>${esc(S.n === 6 ? Z.konfT6 : Z.konfT)}</p><button type="button" class="mk-btn" data-a="nauja">${esc(Z.isNaujo)}</button><button type="button" class="mk-btn ghost" data-a="meniu">${esc(Z.iMeniu)}</button></div>`);
}
function perdanga(h){ const p = $("pab"); p.innerHTML = h; p.hidden = false; const b = p.querySelector("[data-a]"); if(b) setTimeout(() => b.focus({ preventScroll: true }), 80); }
$("pab").addEventListener("click", e => {
  const b = e.target.closest("[data-a]"); if(b){ sfx("tap"); const a = b.dataset.a; $("pab").hidden = true;
    if(a === "nauja") pradek(S.n); else if(a === "meniu") iMeniu(); else if(a === "kita") pradek(Math.min(6, S.n + 1)); else if(a === "dar") finIvadas(true); return; }
  const kn = e.target.closest(".kn1"); if(kn) knygaRodyk(+kn.dataset.n);
});

/* =====================================================================  finalas „Gaudynės“ ir didysis finalas  ===================================================================== */
function finIvadas(naujas){
  const bos = S.n === 6, Fp = S.K.F; S.st = "finIv"; slepkKort(); $("lj").hidden = true; $("juo").hidden = true; rodykSlk(false); $("mokT").hidden = true;
  if(naujas){ const used = new Set(); S.K.stops.forEach(u => u.irasai.forEach(i => used.add(i))); S.K.fin = V.finalas(S.n, store().seen, used); }
  S.fin = null; SC.morta("laukia"); sfx("whoosh"); hudKr(bos ? F.bos : F.pav);
  if(!S.ausD){ S.ausD = true; if(S.ausT <= S.ausB){ S.tsk += TASKAI.ausra; hudTsk(true); setTimeout(() => zinute(fmt(Z.ausraOk, { t: TASKAI.ausra }), "g"), 300); } }
  $("finA").innerHTML = IK.zand; $("finT").textContent = bos ? F.bosT : F.ivT; $("finQ").textContent = bos ? F.bosQ : F.ivQ;
  $("finP").textContent = fmt(bos ? F.bosP : F.ivP, { n: S.K.fin.length, s: Fp.s, m: Fp.m }); $("finB").textContent = bos ? F.begtiBos : F.begti; $("fint").hidden = false; setTimeout(() => $("finB").focus({ preventScroll: true }), 80);
}
$("finB").onclick = () => { if(S.st !== "finIv") return; sfx("tap"); $("fint").hidden = true; finPradek(); };
function finPradek(){ const Fp = S.K.F; S.fin = { i: 0, L: Fp.s, L0: Fp.s, kl: 0, eina: false, g: 0, gaud: true, sek: null }; SC.morta("bega"); SC.gaudynes(0); $("lj").hidden = false; finLaikas(); finZing(); }
function finLaikas(){ const f = S.fin; laikJuosta(f.L / f.L0, Math.max(0, f.L), true); const s = Math.ceil(f.L); if(s !== f.sek){ f.sek = s; if(s <= 10 && s > 0 && f.eina) sfx("beep", s <= 3); } }
function finZing(){
  const f = S.fin, z = S.fz = S.K.fin[f.i]; if(!z){ finLaimeta(); return; }
  hudKr((S.n === 6 ? F.bos : F.pav) + " · " + fmt(F.zing, { a: f.i + 1, b: S.K.fin.length })); rodykUzd(z, true); S.st = "fin"; f.eina = true;
}
function finAts(ok){
  const f = S.fin, z = S.fz, my = S; if(S.st !== "fin" || !f) return;
  if(!ok){ f.kl++; f.L = Math.max(0, f.L - S.K.F.m); sfx("bad"); blyksnis("rem"); SC.morta("liudi"); zinute(fmt(F.minus, { m: S.K.F.m }), "b"); setTimeout(() => { if(S === my && S.fin === f && S.st === "fin") SC.morta("bega"); }, 600); finLaikas(); if(f.L <= 0) finPralaimeta(); return; }
  sfx("good"); C = store(); C.seen[z.sid] = 1; C.uzd = (C.uzd || 0) + 1; MK.set(SAUG, C);
  S.st = "finTarp"; f.eina = false; f.i++; SC.morta("bega");
  Promise.all([SC.sokti(), wait(450)]).then(() => { if(S === my && S.fin === f) finZing(); });
}
async function finPralaimeta(){
  const f = S.fin; if(!f || S.st === "pab") return; f.eina = false; f.gaud = false; S.st = "pab"; const my = S; slepkKort(); $("lj").hidden = true;
  SC.morta("liudi"); sfx("bad"); blyksnis("rem"); await wait(900); if(S !== my) return;
  perdanga(`<div class="pk2 ne"><div class="an">${IK.zand}</div><h3>${esc(S.n === 6 ? F.pralT6 : F.pralT)}</h3><p>${esc(F.pralP)}</p><button type="button" class="mk-btn" data-a="dar">${esc(Z.darFin)}</button><button type="button" class="mk-btn ghost" data-a="meniu">${esc(Z.iMeniu)}</button></div>`);
}
function knygaHTML(n){ const L = leidinys(n); if(!L) return ""; return `<button type="button" class="kn1" data-n="${n}" style="--kb:${KNSP[n - 1]}"><b>${esc(L.pav)}</b><span>${esc(fmt(T.lentMetai, { m: L.metai }))}</span></button>`; }
async function finLaimeta(){
  const f = S.fin, n = S.n, my = S, bos = n === 6; f.eina = false; S.st = "finAnim"; slepkKort(); $("lj").hidden = true;
  const ft = bos ? Math.max(TASKAI.bosMin, TASKAI.bos - TASKAI.finKl * f.kl) : Math.max(TASKAI.finMin, TASKAI.fin - TASKAI.finKl * f.kl); S.tsk += ft; hudTsk(true);
  const maks = 8 * TASKAI.uz + 8 * TASKAI.nep + TASKAI.ausra + (bos ? TASKAI.bos : TASKAI.fin), pct = Math.min(1, S.tsk / maks), zv = pct >= 0.85 ? 3 : pct >= 0.6 ? 2 : 1, buvo = !!C.iv[n];
  C = store(); C.iv[n] = 1; C.leid[n] = 1; C.rek[n] = Math.max(C.rek[n] || 0, S.tsk); MK.set(SAUG, C); MK.best(GAME, "k" + n, zv);
  f.g = 1; SC.gaudynes(1); f.gaud = false; SC.morta("dziaugiasi"); blyksnis("blyk"); sfx("win");
  await SC.pristatyta(); if(S !== my) return;
  await SC.leidinys(n); if(S !== my) return;
  S.st = "pab"; const L = leidinys(n);
  if(bos){ MK.confetti(90); perdanga(`<div class="pk2 isg"><h3>${esc(F.isgT)}</h3>${MK.starRow(zv, "big")}<p>${esc(F.isgP)}</p><div class="zem">${zemelapisHTML(6)}</div>${knygaHTML(n)}<p class="at">${esc(fmt(F.isgTsk, { t: S.tsk }))}</p><button type="button" class="mk-btn" data-a="meniu">${esc(Z.iMeniu)}</button><button type="button" class="mk-btn ghost" data-a="nauja">${esc(Z.dar)}</button></div>`); }
  else { MK.confetti(50); perdanga(`<div class="pk2"><h3>${esc(F.laimT)}</h3>${MK.starRow(zv, "big")}<p>${esc(fmt(F.laimP, { l: L ? L.pav : "—", t: S.tsk }))} ${esc(F.laim[zv])}</p>${knygaHTML(n)}${!buvo ? `<p class="at">${esc(fmt(F.atr, { k: T.k[n].pav }))}</p>` : ""}<button type="button" class="mk-btn" data-a="kita">${esc(Z.kita)}</button><button type="button" class="mk-btn ghost" data-a="nauja">${esc(Z.dar)}</button><button type="button" class="mk-btn ghost" data-a="meniu">${esc(Z.iMeniu)}</button></div>`); }
  const zs = $("pab").querySelectorAll(".mk-srow.big .mk-star"); zs.forEach((s, k) => { if(k < zv) setTimeout(() => { s.classList.add("show"); sfx("star", k); }, 400 + k * 330); });
}

/* ---------- išėjimas ---------- */
$("bIs").onclick = () => { sfx("tap"); if(S.st === "pab"){ iMeniu(); return; } S.pauze = true; IN.ptr.clear(); $("isT").textContent = Z.iseiti; $("isN").textContent = Z.ne; $("isY").textContent = Z.taip; $("isd").hidden = false; setTimeout(() => $("isN").focus({ preventScroll: true }), 60); };
$("isN").onclick = () => { sfx("tap"); $("isd").hidden = true; S.pauze = false; pask = performance.now(); };
$("isY").onclick = () => { sfx("tap"); $("isd").hidden = true; iMeniu(); };
function iMeniu(){ S = { st: "meniu" }; ZAID = false; IN.ptr.clear(); IN.klav.clear(); if(MK.music) MK.music.start(); $("zaid").hidden = true; document.body.style.overflow = ""; meniu(); scrollTo(0, 0); }

/* =====================================================================  meniu: žemėlapis, lentyna, naktys  ===================================================================== */
const KF = {};
function foto(tip, W, H, o, key){ if(KF[key] == null){ try{ scn(); KF[key] = SC.foto(tip, W, H, o) || ""; }catch(e){ KF[key] = ""; } } return KF[key]; }
const KSPALVA = ["#2f4a3a", "#3a4a72", "#2a4a3e", "#3e4a5e", "#3a3f4a", "#4a3a5e"];
/* Lietuvos kontūras (supaprastintas; x = (ilguma − 20,9) · 57,4 + 5, y = (56,5 − platuma) · 100 + 5) ir 6 mokyklos */
const LT = "M14 48L45 25L74 13L120 17L154 22L183 22L217 13L252 37L286 47L315 65L334 87L344 120L321 147L289 162L285 195L272 225L240 240L212 258L181 253L154 261L149 235L126 217L114 219L110 195L118 178L103 150L85 148L60 146L28 130L25 115L18 84L15 63Z";
const UPE = "M183 253L186 215L192 185L177 165L143 155L111 147L85 148L60 146L31 127";
const MOK = [[85, 130], [89, 81], [274, 59], [146, 199], [177, 165], [256, 186]];
function zemelapisHTML(nauj){
  C = store();
  return `<svg viewBox="0 0 350 270" role="img" aria-label="${esc(T.zemelapis)}"><path class="jura" d="M0 0H20L12 50L10 120L22 140V270H0Z"/><path class="lt" d="${LT}"/><path class="upe" d="${UPE}"/>` +
    MOK.map(([x, y], i) => { const n = i + 1, on = !!C.iv[n];
      return `<g class="lng${on ? " on" : ""}${nauj === n ? " nauj" : ""}" transform="translate(${x} ${y})"><title>${esc(fmt(T.zemLangas, { n }) + " – " + (on ? T.zemUzd : T.zemNeuzd))}</title><circle class="sv" r="17" style="transform-box:fill-box;transform-origin:center"/><path d="M-11 -2 0 -12 11 -2V10H-11Z"/><rect class="ln" x="-4.5" y="-1" width="9" height="8" rx="1"/><circle class="nr" cx="13" cy="-11" r="8"/><text x="13" y="-7" text-anchor="middle">${n}</text></g>`; }).join("") + `</svg>`;
}
function lentynaHTML(nauj){
  C = store();
  return [1, 2, 3, 4, 5, 6].map(n => { const L = leidinys(n), turi = !!(C.leid[n] || C.iv[n]) && L;
    return turi ? `<button type="button" class="kn${nauj === n ? " nauj" : ""}" data-n="${n}" style="--kb:${KNSP[n - 1]}"><b>${esc(L.pav)}</b><span>${esc(fmt(T.lentMetai, { m: L.metai }))}</span></button>`
      : `<button type="button" class="kn uz" data-n="${n}"><b>${esc(fmt(T.naktisN, { n }))}</b><span>?</span></button>`; }).join("");
}
function knygaRodyk(n){
  C = store(); const L = leidinys(n), turi = !!(C.leid[n] || C.iv[n]) && L; sfx("tap");
  $("kndT").textContent = turi ? L.pav : "?"; $("kndM").textContent = turi ? fmt(T.lentMetai, { m: L.metai }) : fmt(T.naktisN, { n }); $("kndM").hidden = false;
  $("kndA").textContent = turi ? L.apr : fmt(T.lentUz, { n }); $("kndA").className = turi ? "" : "ku"; $("kndB").textContent = T.uzdaryti; $("knd").hidden = false; setTimeout(() => $("kndB").focus({ preventScroll: true }), 60);
}
$("lent").addEventListener("click", e => { const b = e.target.closest(".kn"); if(b) knygaRodyk(+b.dataset.n); });
$("kndB").onclick = () => { sfx("tap"); $("knd").hidden = true; };
function meniu(){
  C = store(); const best = MK.best(GAME), zv = [1, 2, 3, 4, 5, 6].reduce((a, n) => a + (best["k" + n] || 0), 0), ivn = [1, 2, 3, 4, 5, 6].filter(n => C.iv[n]).length;
  const leidn = [1, 2, 3, 4, 5, 6].filter(n => (C.leid[n] || C.iv[n]) && leidinys(n)).length;
  const dab = Math.min(6, ivn + 1), hf = foto("krastas", 640, 300, { n: dab }, "h" + dab);
  if(hf) $("heroI").src = hf; else $("heroI").removeAttribute("src");
  $("heroZ").textContent = fmt(T.naktisN, { n: dab }) + " · " + T.k[dab - 1].pav; $("heroL").textContent = ivn >= 6 ? T.zemVisi : T.k[dab - 1].laikas;
  $("t1").innerHTML = T.h1; $("t2").textContent = T.lead; $("t3").textContent = T.note; $("t4").textContent = T.naktys;
  $("zemT").innerHTML = esc(T.zemelapis) + ` <small>${esc(ivn >= 6 ? T.zemVisi : fmt(T.zemT, { a: ivn }))}</small>`; $("zem").innerHTML = zemelapisHTML();
  $("lentT").innerHTML = esc(T.lentyna) + ` <small>${esc(leidn >= 6 ? T.lentVisos : fmt(T.lentT, { a: leidn }))}</small>`; $("lent").innerHTML = lentynaHTML();
  $("stat").innerHTML = `<div><b>${zv} / 18</b>${esc(T.statZv)}</div><div><b>${C.uzd || 0}</b>${esc(T.statUzd)}</div><div><b>${Object.keys(C.seen).length}</b>${esc(T.statMat)}</div>`;
  $("ms").innerHTML = T.k.map((k, i) => { const n = i + 1, atr = atrakinta(n), iv = !!C.iv[n], z = best["k" + n] || 0, img = foto("krastas", 192, 168, { n }, "k" + n);
    return `<button type="button" class="mr${atr ? "" : " uz"}${iv ? " iv" : ""}" data-n="${n}"${atr ? "" : " disabled"}><span class="mi" style="--kb:${KSPALVA[i]}">${img ? `<img src="${img}" alt="">` : ""}</span><span><em>${esc(fmt(T.naktisN, { n }) + " · " + k.laikas)}</em><b>${esc(k.pav)}</b><span>${esc(atr ? k.tema : T.uzrakinta)}</span><span class="bs"><span class="zv" aria-label="${z} iš 3">${"★".repeat(z)}<i>${"★".repeat(3 - z)}</i></span></span></span><span class="nr" title="${esc(fmt(T.zemLangas, { n }))}"></span></button>`; }).join("");
  $("bIst").textContent = T.istorija; $("bKaip").textContent = T.kaipZaisti; $("bZin").textContent = T.zinynas;
}
$("ms").addEventListener("click", e => { const b = e.target.closest(".mr"); if(!b || b.disabled) return; MK.unlock(); sfx("tap"); const n = +b.dataset.n; C = store(); if(!C.ist) istorija(() => pradek(n)); else pradek(n); });
/* įžanga – trys kadrai; prie kiekvieno – tikras faktas iš banko įrašo „siuzetas“ (jei jis yra) */
const IST = { i: 0, po: null };
function istFaktas(k){
  const r = V.R()[2], s = r && r.siuzetas; if(!s || !s.punktai || !s.punktai.length) return "";
  const rakt = new Set(k.raktai.toLowerCase().split(/\s+/).map(w => w.slice(0, 5)));
  let best = "", bs = 0; for(const p of s.punktai){ let sc = 0; for(const w of p.toLowerCase().split(/[^\p{L}\d]+/u)) if(w.length >= 4 && rakt.has(w.slice(0, 5))) sc++; if(sc > bs){ bs = sc; best = p; } }
  return best;
}
function istorija(po){ IST.po = po || null; IST.i = 0; $("istX").textContent = T.praleisti; $("ist").hidden = false; istRodyk(); }
function istRodyk(){ const k = T.ist[IST.i], p = $("istP"), src = foto("ivadas", 640, 400, { k: IST.i + 1 }, "i" + IST.i); if(src) $("istI").src = src; else $("istI").removeAttribute("src");
  $("istZ").textContent = k.z; $("istN").textContent = IST.i + 1; $("istT").textContent = k.t; const fk = istFaktas(k), fe = $("istF");
  fe.hidden = !fk; fe.innerHTML = fk ? `<b>${esc(T.istFaktas)}</b>${esc(fk)}` : "";
  $("istD").innerHTML = T.ist.map((_, j) => `<i class="${j === IST.i ? "on" : ""}"></i>`).join("");
  $("istB").textContent = IST.i < T.ist.length - 1 ? T.toliau : T.pradeti; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); setTimeout(() => $("istB").focus({ preventScroll: true }), 60); }
function istGalas(){ $("ist").hidden = true; C = store(); C.ist = 1; MK.set(SAUG, C); const po = IST.po; IST.po = null; if(po) po(); }
$("istB").onclick = () => { sfx("tap"); if(IST.i < T.ist.length - 1){ IST.i++; istRodyk(); } else istGalas(); };
$("istX").onclick = () => { sfx("tap"); istGalas(); };
$("bIst").onclick = () => { MK.unlock(); sfx("tap"); istorija(); };
$("bKaip").onclick = () => { MK.unlock(); sfx("tap"); $("kaipT").textContent = T.kaipZaisti; $("kaipL").innerHTML = T.kaip.map(x => `<li>${x}</li>`).join(""); $("kaipB").textContent = T.uzdaryti; $("kaip").hidden = false; setTimeout(() => $("kaipB").focus({ preventScroll: true }), 60); };
$("kaipB").onclick = () => { sfx("tap"); $("kaip").hidden = true; };
/* žinynas – po skyrių kiekvienai nakčiai iš banko įrašų „zinynas“ */
$("bZin").onclick = () => { MK.unlock(); sfx("tap"); $("zinT").textContent = T.zinynas; const R = V.R();
  const h = [1, 2, 3, 4, 5, 6].map(n => { const z = R[n] && R[n].zinynas; return z ? `<h4>${esc(fmt(T.zinNaktis, { n, p: z.pav }))}</h4>` + z.punktai.map(x => `<p>${esc(x)}</p>`).join("") : ""; }).join("");
  $("zinD").innerHTML = h || `<p>${esc(T.zinTuscias)}</p>`; $("zinD").scrollTop = 0; $("zinB").textContent = T.uzdaryti; $("zin").hidden = false; setTimeout(() => $("zinB").focus({ preventScroll: true }), 60); };
$("zinB").onclick = () => { sfx("tap"); $("zin").hidden = true; };

/* ---------- klaviatūra: tarpas / ↑ / W – eiti; 1–4 – atsakymai; T / N (← / →) – tiesa; Enter – toliau ---------- */
addEventListener("keydown", e => {
  if(e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, vis = id => !$(id).hidden;
  if(vis("ist")){ if(k === "Enter" || k === " "){ e.preventDefault(); $("istB").click(); } else if(k === "Escape") $("istX").click(); return; }
  for(const d of ["zin", "kaip", "knd"]) if(vis(d)){ if(k === "Enter" || k === "Escape"){ e.preventDefault(); $(d + "B").click(); } return; }
  if(!ZAID) return;
  if(vis("isd")){ if(k === "Escape"){ e.preventDefault(); $("isN").click(); } return; }
  if(vis("fint")){ if(k === "Enter" || k === " "){ e.preventDefault(); $("finB").click(); } return; }
  if(vis("pab")){ if(k === "Enter" && !(document.activeElement && document.activeElement.closest && document.activeElement.closest("#pab"))){ e.preventDefault(); const b = $("pab").querySelector("[data-a]"); if(b) b.click(); } return; }
  if(k === "Escape"){ $("bIs").click(); return; }
  if(EJ.includes(k.toLowerCase()) && (k === " " || slinkSt())){ e.preventDefault(); IN.klav.add(k.toLowerCase()); if(S.st === "slink" && MK.unlock) MK.unlock(); return; }
  if(VK.includes(k.toLowerCase()) && slinkSt()){ e.preventDefault(); if(!e.repeat && S.st === "slink") IN.veik = true; return; }
  if(S.st === "rez"){ if(k === "Enter"){ e.preventDefault(); toliau(); } return; }
  const u = dabartine(); if(!u) return;
  if(u.ui === "tiesa"){ const kk = k.toLowerCase(); const i = kk === "t" || k === "ArrowLeft" || k === "1" ? 0 : kk === "n" || k === "ArrowRight" || k === "2" ? 1 : -1; if(i >= 0){ e.preventDefault(); pasirink(i); } return; }
  const n = "1234".indexOf(k);
  if(n >= 0){ e.preventDefault(); if(u.ui === "eile") eileBakst(n); else pasirink(n); }
});
addEventListener("keyup", e => { IN.klav.delete(e.key.toLowerCase()); if(e.key === "Shift") IN.klav.clear(); });

/* ---------- paleidimas ---------- */
$("app").prepend(MK.top({ title: T.title, grade: 9 })); meniu();
/* testams ir derinimui */
window.KN_DBG = { DBG, V, SL, IN, get S(){ return S; }, get SC(){ return SC; }, store, pradek, atkarpa, atsakyk, toliau, finIvadas, finPradek, finLaimeta, finPralaimeta, iMeniu, meniu, istorija, dydis, knygaRodyk,
  iveik(n){ const c = store(); for(let r = 1; r <= 6; r++){ if(r <= n){ c.iv[r] = 1; c.leid[r] = 1; MK.best(GAME, "k" + r, 1); } else { delete c.iv[r]; delete c.leid[r]; } } c.ist = 1; MK.set(SAUG, c); meniu(); },
  /* dabartinę (ar artėjančią) užduotį pakeisti kita pagal id */
  uzd(id){ const u = V.pagalId(id); if(!u) return null;
    if(S.st === "uzd"){ S.K.stops[S.i] = u; pradekUzd(u); } else if(S.st === "fin"){ S.K.fin[S.fin.i] = u; S.fz = u; rodykUzd(u, true); } else if(S.K && S.i < 8){ S.K.stops[S.i] = u; S.u = u; } return u; },
  /* užduotis pagal rūšį (testams, nepriklauso nuo banko id): rusis("savoka", "z") */
  rusis(kind, v){ if(!S.K) return null; let id = null;
    if(kind === "eile"){ const e = V.kelione(S.n, {}).stops.find(u => u.kind === "eile"); id = e && e.id; }
    else { const a = V.aibe(S.n, kind).filter(q => !v || q.id.endsWith("|" + v)); id = a.length ? a[Math.floor(Math.random() * a.length)].id : null; }
    return id ? this.uzd(id) : null; },
  rys(v){ S.rs = v; hudRys(); }, atkarpaIki(){ if(S.sl && S.st === "slink"){ S.sl = Object.assign({}, S.sl, { p: 0.9995 }); DBG.laik = true; setTimeout(() => { DBG.laik = false; }, 300); } },
  sviesk(){ if(S.sl) S.sl = Object.assign({}, S.sl, { sv: S.sl.sv.map(s => Object.assign({}, s, { faze: "sviecia", t: 0, d: 5 })) }); },
  finIki(){ if(["slink", "uzd", "krauna", "patikra"].includes(S.st)){ S.i = 8; S.st = "laukia"; rodykSlk(false); finIvadas(); } } };
