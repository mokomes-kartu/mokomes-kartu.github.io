/* Sakinių kelias – žaidimo modulis: meniu ir Skyrybos dėžutė, įžanga, kelionė (8 sustojimai), finalas „Lapės pėdsakais“, Lapės bokštas, sąsaja, klaviatūra, saugojimas.
   Scena – scena.js: naudojama TIK per jos sąsają (kurk → SC.krastas, dydis, kadras, stotele, artėja, sekme, klaida, ula, lape, gaudynes, zenklas, foto).
   Užduotys – sakiniai.js (SK_VAR), tekstai – tekstai.lt.js (MK_T). */
import { kurk } from "./scena.js";
const MK = window.MK, T = window.MK_T, V = window.SK_VAR, Z = T.z, F = T.fin, GAME = "sakiniu-kelias", SAUG = "sk-duom";
const $ = id => document.getElementById(id), esc = MK.esc, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o && o[k] != null ? o[k] : m);
const br = s => esc(s).replace(/\n/g, "<br>");
const TIPAS = [null, "tiltas", "sliuzas", "keltuvas", "iesmai", "peronas", "kalva"];
const ZEN = T.zen.map(z => z.id);                 /* kraštas n grąžina ženklą ZEN[n-1] */
const TASKAI = { uz: 100, uzuom: 50, greit: 25, fin: 200, finMin: 80, bos: 300, bosMin: 120 };
const store = () => Object.assign({ iv: {}, seen: {}, ist: 0, uzd: 0, rek: {} }, MK.get(SAUG, {}));
let C = store();
const DBG = { k: 1 };                             /* laiko greitis (testams) */
let S = { st: "meniu" }, SC = null, ZAID = false;
const atrakinta = n => n === 1 || !!C.iv[n - 1];
const IK = {
  lempa: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a4.5 4.5 0 0 0-2.6 8.2v1.8h5.2V9.7A4.5 4.5 0 0 0 8 1.5z" fill="#ffd23f" stroke="currentColor" stroke-width="1.2"/><path d="M6 13.5h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  lape: `<svg viewBox="0 0 86 70" aria-hidden="true"><path d="M14 8l14 18M72 8L58 26" stroke="#23324a" stroke-width="3" stroke-linecap="round"/><path d="M10 6l18 16-10 8zM76 6L58 22l10 8z" fill="#f07a1a" stroke="#23324a" stroke-width="3" stroke-linejoin="round"/><path d="M43 64C22 64 10 46 14 28c8-6 21-8 29-8s21 2 29 8c4 18-8 36-29 36z" fill="#f07a1a" stroke="#23324a" stroke-width="3" stroke-linejoin="round"/><path d="M43 64c-9 0-16-6-17-14 6 3 11 4 17 4s11-1 17-4c-1 8-8 14-17 14z" fill="#fff"/><circle cx="32" cy="38" r="4" fill="#23324a"/><circle cx="54" cy="38" r="4" fill="#23324a"/><path d="M39 49q4 4 8 0" fill="none" stroke="#23324a" stroke-width="2.5" stroke-linecap="round"/><circle cx="43" cy="47" r="3" fill="#23324a"/></svg>`
};

/* =====================================================================  scena ir ciklas  ===================================================================== */
function tusciaScena(){ const w = () => new Promise(r => setTimeout(r, 250)); return { krastas: () => Promise.resolve(), dydis(){}, kadras(){}, stotele: w, "artėja"(){}, sekme: w, klaida: w, ula(){}, lape(){}, gaudynes(){}, zenklas: w, foto: () => "" }; }
function scn(){ if(!SC){ try{ SC = kurk($("cv")); }catch(e){ SC = tusciaScena(); } } return SC; }
const platus = () => matchMedia("(min-width:900px) and (min-height:520px)").matches;
let dydisPask = "";
function dydis(){
  if(!SC || !ZAID) return; const r = $("cv").getBoundingClientRect(); if(!r.width || !r.height) return; let vis;
  if(platus()) vis = { x: 0, y: 0, w: r.width, h: r.height };
  else { const top = $("hud").getBoundingClientRect().bottom + 4, k = $("kort"), bot = k.classList.contains("sl") ? r.height : k.getBoundingClientRect().top; vis = { x: 0, y: Math.round(top), w: Math.round(r.width), h: Math.round(Math.max(90, bot - top)) }; }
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
document.addEventListener("visibilitychange", () => { pask = performance.now(); });
const sfx = (k, a) => { try{ if(MK.sfx[k]) MK.sfx[k](a); }catch(e){} };

/* =====================================================================  HUD  ===================================================================== */
function hudTsk(pop){ const e = $("tsk"); e.textContent = S.tsk; if(pop){ e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); } }
function hudTvirt(krat){ const e = $("tvirt"); e.innerHTML = [0, 1, 2, 3].map(i => `<i class="${i < S.tv ? "" : "x"}"></i>`).join(""); e.setAttribute("aria-label", Z.tvirt + ": " + S.tv + " iš 4"); e.title = Z.tvirt;
  if(krat){ e.classList.remove("krat"); void e.offsetWidth; e.classList.add("krat"); } }
function hudKr(st){ $("hKr").textContent = T.k[S.n - 1].pav; $("hSt").textContent = st; }
function laikJuosta(dalis, sek, fin){ const l = $("lj"); dalis = clamp(dalis, 0, 1); $("ljI").style.transform = `scaleX(${dalis.toFixed(4)})`; $("ljT").textContent = sek != null ? Math.ceil(sek) + " s" : "";
  l.classList.toggle("fn", !!fin); l.classList.toggle("vid", !fin && dalis < 0.5 && dalis >= 0.25); l.classList.toggle("maz", dalis < 0.25); l.setAttribute("aria-valuenow", Math.round(dalis * 100)); }
function zinute(t, cls){ const e = $("msg"); e.textContent = t; e.className = "msg " + (cls || ""); void e.offsetWidth; e.classList.add("r"); }
function blyksnis(id){ const b = $(id); b.classList.remove("r"); void b.offsetWidth; b.classList.add("r"); }

/* =====================================================================  užduoties kortelė  ===================================================================== */
function slepkKort(){ $("kort").classList.add("sl"); setTimeout(dydis, 380); }
function korteleAntraste(u, fin){
  const bos = S.n === 6;
  return fin ? (bos ? F.bos : F.pav) + " · " + fmt(F.zing, { a: S.fin.i + 1, b: S.K.fin.length }) + " · " + u.pav : fmt(Z.sust, { a: S.i + 1, b: 8 }) + " · " + u.pav;
}
/* sakinys su tarpu (jungtis, ženklas, sudėk ženklus) */
function slotHTML(u, i, cls){
  if(i == null) return `${br(u.pries)} <span class="slot" id="slot">?</span> ${br(u.po)}`;
  const f = u.opts[i].f, m = f.match(/^(\s*)(.*?)(\s*)$/s);
  return `${br(u.pries)}${m[1]}<mark class="${cls || ""}">${br(m[2])}</mark>${br(m[3])}${br(u.po)}`;
}
function rodykUzd(u, fin){
  const k = $("kort"); k.classList.toggle("fn", !!fin); k.classList.remove("rz"); S.sel = new Set(); S.kur = -1; S.uzuom = false;
  $("kS").textContent = korteleAntraste(u, fin);
  const bu = $("bUz"); bu.hidden = !!fin; bu.disabled = false; bu.innerHTML = IK.lempa + esc(Z.uzuomina); bu.title = Z.uzuomKaina;
  $("uzT").hidden = true; $("kQ").hidden = false; $("kQ").textContent = u.q; $("kRez").hidden = true; $("kRez").className = "kr";
  const ks = $("kSak"), ko = $("kOpt"); ks.className = "ks"; ko.hidden = false; ko.className = "ko";
  if(u.ui === "tarpai"){
    ks.classList.add("tarpai"); ks.innerHTML = u.zod.map((w, i) => `<span class="w">${esc(w)}</span>` + (i < u.zod.length - 1 ? (u.gal.includes(i) ? `<button type="button" class="tp" data-g="${i}" aria-label="Tarpas po žodžio ${esc(w)}"></button>` : " ") : "")).join("");
    ko.innerHTML = `<div class="kb"><button type="button" class="mk-btn" id="bTik">${esc(Z.tikrinti)}</button></div>`;
  } else if(u.ui === "dalys"){
    ks.innerHTML = ""; ko.className = "ko dalys"; ko.innerHTML = `<div class="ks">${u.dalys.map((d, i) => `<button type="button" class="dl" data-i="${i}">${esc(d)}</button>`).join(" ")}</div>`;
  } else {
    ks.innerHTML = u.disp === "slot" ? slotHTML(u) : u.disp === "sak" ? br(u.sak) : "";
    ko.classList.add(u.stil);
    ko.innerHTML = u.opts.map((o, i) => `<button type="button" class="op" data-i="${i}"><u>${i + 1}</u>` + (u.stil === "sakiniai" ? `<span>${br(o.t)}</span>` : `<span><b>${esc(o.t)}</b>${o.vard || o.m ? `<small>${esc(o.vard || o.m)}</small>` : ""}</span>`) + `</button>`).join("");
  }
  k.classList.remove("sl"); k.scrollTop = 0; setTimeout(dydis, 40); setTimeout(dydis, 420);
}
/* užuomina: taisyklės priminimas, pusė taškų */
function uzuomina(){ if(S.st !== "uzd" || S.uzuom) return; S.uzuom = true; sfx("tap"); const e = $("uzT"); e.innerHTML = IK.lempa.replace("<svg", '<svg style="width:14px;height:14px;vertical-align:-2px;margin-right:4px"') + esc(S.u.hint); e.hidden = false; $("bUz").disabled = true; setTimeout(dydis, 40); }
$("bUz").onclick = uzuomina;
/* atsakymų paspaudimai */
$("kOpt").addEventListener("click", e => {
  const tp = e.target.closest(".tp"); if(tp){ perjunkTarpa(+tp.dataset.g); return; }
  if(e.target.closest("#bTik")){ tikrinkTarpus(); return; }
  const b = e.target.closest(".op,.dl"); if(!b || b.disabled) return; pasirink(+b.dataset.i);
});
$("kSak").addEventListener("click", e => { const tp = e.target.closest(".tp"); if(tp) perjunkTarpa(+tp.dataset.g); });
function dabartine(){ return S.st === "uzd" ? S.u : S.st === "fin" ? S.fz : null; }
function pasirink(i){
  const u = dabartine(); if(!u || i < 0) return; const ok = i === u.ok, sel = u.ui === "dalys" ? ".dl" : ".op", el = $("kOpt").querySelectorAll(sel)[i]; if(!el) return;
  if(S.st === "uzd"){ $("kOpt").querySelectorAll(sel).forEach((b, j) => { b.disabled = true; if(j === u.ok) b.classList.add("ok"); }); if(!ok) el.classList.add("ne"); atsakyk(ok, { pas: i }); }
  else { el.classList.add(ok ? "ok" : "ne"); if(!ok) el.disabled = true; else $("kOpt").querySelectorAll(sel).forEach(b => { b.disabled = true; }); finAts(ok); }
}
function perjunkTarpa(g){ const u = dabartine(); if(!u || u.ui !== "tarpai") return; if(S.sel.has(g)) S.sel.delete(g); else S.sel.add(g); sfx("tap");
  const b = $("kSak").querySelector(`.tp[data-g="${g}"]`); if(b) b.classList.toggle("on", S.sel.has(g)); }
function tikrinkTarpus(){ const u = dabartine(); if(!u || u.ui !== "tarpai") return; const ok = V.kabTeisinga(u, [...S.sel]);
  if(S.st === "uzd") atsakyk(ok, { sel: [...S.sel] });
  else { if(!ok){ zinute(Z.ne6, "b"); const ks = $("kSak"); ks.classList.remove("mk-shake"); void ks.offsetWidth; ks.classList.add("mk-shake"); } finAts(ok); } }

/* =====================================================================  kelionė  ===================================================================== */
function rodykZaid(){ $("zaid").hidden = false; document.body.style.overflow = "hidden"; ["pab", "fint", "isd"].forEach(id => { $(id).hidden = true; }); $("kort").classList.add("sl"); $("lj").hidden = true; ZAID = true; scn(); dydisPask = ""; dydis(); paleisk(); }
async function pradek(n){
  if(MK.music) MK.music.stop(); C = store(); rodykZaid();
  const my = S = { n, st: "vaziuoja", i: 0, tsk: 0, tv: 4, kl: 0, K: V.kelione(n, C.seen), fin: null, el: 0, L: 1, pauze: false };
  hudKr(fmt(Z.sust, { a: 1, b: 8 })); hudTsk(); hudTvirt(); laikJuosta(1);
  await SC.krastas(n); if(S !== my) return; dydisPask = ""; dydis(); SC.ula("vairuoja"); SC.lape("slepiasi"); kitas();
}
async function kitas(){
  const my = S; if(S.i >= 8){ finIvadas(); return; }
  const u = S.u = S.K.stops[S.i]; S.st = "vaziuoja"; slepkKort(); $("lj").hidden = true; hudKr(fmt(Z.sust, { a: S.i + 1, b: 8 }));
  SC.ula("vairuoja"); sfx("whoosh"); await SC.stotele(S.i, TIPAS[S.n]); if(S !== my) return;
  SC["artėja"](0); SC.ula("laukia"); pradekUzd(u);
}
function pradekUzd(u){ S.u = u; S.el = 0; S.L = V.laikas(u, S.n); S.ispeta = false; $("lj").hidden = false; laikJuosta(1, S.L); rodykUzd(u, false); S.st = "uzd"; }
/* laikas: kliūtis artėja; finale – bendras laikmatis ir gaudynės */
function tiks(dt){
  if(S.pauze) return;
  if(S.st === "uzd"){ S.el += dt; const k = S.el / S.L; SC["artėja"](clamp(k, 0, 1)); laikJuosta(1 - k, Math.max(0, S.L - S.el));
    if(!S.ispeta && k >= 0.75){ S.ispeta = true; zinute(Z.kliutis, "f"); }
    if(k >= 1) atsakyk(false, { laikas: true }); }
  if(S.fin){ const f = S.fin; if(f.eina){ f.L -= dt; finLaikas(); if(f.L <= 0){ finPralaimeta(); return; } }
    const tg = f.i / S.K.fin.length; f.g += (tg - f.g) * Math.min(1, dt * 3); if(f.gaud) SC.gaudynes(f.g); }
}
function atsakyk(ok, o){
  if(S.st !== "uzd") return; S.st = "rez"; o = o || {}; const u = S.u, greit = ok && !S.uzuom && S.el <= S.L / 2; let pts = 0;
  if(ok){ pts = S.uzuom ? TASKAI.uzuom : TASKAI.uz; if(greit) pts += TASKAI.greit; S.tsk += pts; } else { S.tv = Math.max(0, S.tv - 1); S.kl++; }
  C = store(); C.seen[u.sid] = 1; if(ok) C.uzd = (C.uzd || 0) + 1; MK.set(SAUG, C);
  hudTsk(ok); hudTvirt(!ok);
  if(ok){ sfx("good"); SC.ula("dziaugiasi"); SC.lape("slepiasi"); S.anim = SC.sekme(); zinute(greit ? Z.greit : "+" + pts, "g"); }
  else { sfx("bad"); blyksnis("rem"); SC.ula("liudi"); SC.lape("juokiasi"); S.anim = SC.klaida(); zinute(Z.lentele, "b"); }
  rodykRez(u, ok, o, pts, greit);
}
/* rezultatas: pataisytas sakinys, paaiškinimas (po klaidos – visada išsamiau), „Toliau“ */
function teisingasHTML(u, ok, o){
  if(u.ui === "tarpai"){ const sel = new Set(o.sel || []); return u.zod.map((w, i) => { let c = ""; const reik = u.kab.includes(i), yra = sel.has(i);
      if(reik && yra) c = `<mark>,</mark>`; else if(reik) c = `<mark class="tr">,</mark>`; else if(yra) c = `<mark class="ne">,</mark>`;
      return esc(w) + c; }).join(" "); }
  if(u.ui === "dalys") return u.dalys.map((d, i) => i === u.ok ? `<mark>${esc(d)}</mark>` : i === o.pas ? `<mark class="ne">${esc(d)}</mark>` : esc(d)).join(" ");
  if(u.disp === "slot") return slotHTML(u, u.ok);
  if(u.kind === "autorius"){ const i = u.sak.indexOf(u.A); return br(u.sak.slice(0, i)) + `<mark>${br(u.A)}</mark>` + br(u.sak.slice(i + u.A.length)); }
  if(u.disp === "sak") return br(u.sak);
  return `<mark>${br(u.teis)}</mark>`;
}
function rodykRez(u, ok, o, pts, greit){
  const kr = $("kRez"); $("kort").classList.add("rz"); $("kOpt").hidden = true; $("uzT").hidden = true; $("bUz").hidden = true;
  const ks = $("kSak"); ks.className = "ks"; ks.innerHTML = teisingasHTML(u, ok, o);
  let h = `<h3>${ok ? esc(MK.pick(Z.teisingai)) : esc(o.laikas ? Z.laikasBaigesi : Z.klaida)}` + (ok ? (greit ? `<em>${esc(Z.greit)}</em>` : "") + `<span>+${pts}</span>` : `<em class="m">${esc(Z.lentele)}</em>`) + `</h3>`;
  if(!ok && (u.kind === "rusis" || u.kind === "autorius")) h += `<p class="ta">${esc(Z.teisAts)}: ${esc(u.opts[u.ok].t)}</p>`;
  if(!ok && o.pas != null && u.opts && u.opts[o.pas] && u.opts[o.pas].kodel) h += `<p class="kod">✗ ${esc(u.opts[o.pas].kodel)}</p>`;
  if(!ok && u.ui === "dalys" && o.pas != null) h += `<p class="kod">✗ ${esc(u.kodel)}</p>`;
  if(u.ui === "tarpai" && !ok) h += `<p class="leg">${esc(Z.leg)}</p>`;
  h += `<p>${esc(u.why)}</p>`;
  if(u.tais) h += `<details${!ok && platus() ? " open" : ""}><summary>${esc(Z.taisykle)}</summary><p>${esc(u.tais)}</p></details>`;
  h += `<button type="button" class="mk-btn" id="bTol">${esc(Z.toliau)}</button>`;
  kr.innerHTML = h; kr.className = "kr" + (ok ? " ok" : ""); kr.hidden = false; $("kort").scrollTop = 0;
  $("bTol").onclick = toliau; setTimeout(() => { const b = $("bTol"); if(b && !matchMedia("(pointer:coarse)").matches) b.focus({ preventScroll: true }); }, 60); setTimeout(dydis, 40);
}
async function toliau(){
  if(S.st !== "rez") return; sfx("tap"); const my = S; S.st = "laukia"; slepkKort(); $("lj").hidden = true;
  await S.anim; if(S !== my) return;
  if(S.tv <= 0){ pabego(); return; } S.i++; kitas();
}
async function pabego(){
  S.st = "pab"; const my = S; SC.lape("bega"); SC.ula("liudi"); sfx("bad"); await wait(900); if(S !== my) return;
  perdanga(`<div class="pk2 ne"><div class="an" style="width:86px;height:70px;margin:0 auto">${IK.lape}</div><h3>${esc(Z.pabego)}</h3><p>${esc(Z.pabegoT)}</p><button type="button" class="mk-btn" data-a="nauja">${esc(Z.isNaujo)}</button><button type="button" class="mk-btn ghost" data-a="meniu">${esc(Z.iMeniu)}</button></div>`);
}
const wait = ms => new Promise(r => setTimeout(r, ms / DBG.k));
function perdanga(h){ const p = $("pab"); p.innerHTML = h; p.hidden = false; const b = p.querySelector("[data-a]"); if(b) setTimeout(() => b.focus({ preventScroll: true }), 80); }
$("pab").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if(!b) return; sfx("tap"); const a = b.dataset.a; $("pab").hidden = true;
  if(a === "nauja") pradek(S.n); else if(a === "meniu") iMeniu(); else if(a === "kita") pradek(Math.min(6, S.n + 1)); else if(a === "dar") finIvadas(true); });

/* =====================================================================  finalas „Lapės pėdsakais“ ir Lapės bokštas  ===================================================================== */
function finIvadas(naujas){
  const bos = S.n === 6, Fp = S.K.F; S.st = "finIv"; slepkKort(); $("lj").hidden = true;
  if(naujas){ const used = new Set(S.K.stops.map(u => u.sid)); S.K.fin = V.finalas(S.n, store().seen, used); }
  S.fin = null; SC.lape("bega"); SC.ula("laukia"); sfx("whoosh");
  $("finA").innerHTML = IK.lape; $("finT").textContent = bos ? F.bosT : F.ivT; $("finQ").textContent = bos ? F.bosQ : F.ivQ;
  $("finP").textContent = fmt(bos ? F.bosP : F.ivP, { n: S.K.fin.length, s: Fp.s, m: Fp.m }); $("finB").textContent = bos ? F.lipti : F.vytis; $("fint").hidden = false; setTimeout(() => $("finB").focus({ preventScroll: true }), 80);
}
$("finB").onclick = () => { if(S.st !== "finIv") return; sfx("tap"); $("fint").hidden = true; finPradek(); };
function finPradek(){ const Fp = S.K.F; S.fin = { i: 0, L: Fp.s, L0: Fp.s, kl: 0, eina: false, g: 0, gaud: true, sek: null }; SC.ula("vairuoja"); SC.lape("bega"); SC.gaudynes(0); $("lj").hidden = false; finLaikas(); finZing(); }
function finLaikas(){ const f = S.fin; laikJuosta(f.L / f.L0, Math.max(0, f.L), true); const s = Math.ceil(f.L); if(s !== f.sek){ f.sek = s; if(s <= 10 && s > 0 && f.eina) sfx("beep", s <= 3); } }
function finZing(){
  const f = S.fin, z = S.fz = S.K.fin[f.i]; if(!z){ finLaimeta(); return; }
  hudKr((S.n === 6 ? F.bos : F.pav) + " · " + fmt(F.zing, { a: f.i + 1, b: S.K.fin.length })); rodykUzd(z, true); S.st = "fin"; f.eina = true;
}
function finAts(ok){
  const f = S.fin, z = S.fz, my = S; if(S.st !== "fin" || !f) return;
  if(!ok){ f.kl++; f.L = Math.max(0, f.L - S.K.F.m); sfx("bad"); blyksnis("rem"); SC.lape("juokiasi"); zinute(fmt(F.minus, { m: S.K.F.m }), "b"); setTimeout(() => { if(S === my && S.fin === f) SC.lape("bega"); }, 700); finLaikas(); if(f.L <= 0) finPralaimeta(); return; }
  sfx("good"); C = store(); C.seen[z.sid] = 1; C.uzd = (C.uzd || 0) + 1; MK.set(SAUG, C); S.tsk += 20; hudTsk(true);
  S.st = "finTarp"; f.eina = false; f.i++;
  if(z.ui !== "var" && z.ui !== "dalys"){ $("kSak").innerHTML = teisingasHTML(z, true, { sel: z.kab }); $("kOpt").hidden = true; }
  else if(z.disp === "slot") $("kSak").innerHTML = slotHTML(z, z.ok);
  setTimeout(() => { if(S === my && S.fin === f) finZing(); }, 650 / DBG.k);
}
async function finPralaimeta(){
  const f = S.fin; if(!f || S.st === "pab") return; f.eina = false; f.gaud = false; S.st = "pab"; const my = S; slepkKort(); $("lj").hidden = true;
  SC.lape("juokiasi"); SC.ula("liudi"); sfx("bad"); blyksnis("rem"); await wait(900); if(S !== my) return; SC.lape("bega");
  perdanga(`<div class="pk2 ne"><div class="an" style="width:86px;height:70px;margin:0 auto">${IK.lape}</div><h3>${esc(F.pralT)}</h3><p>${esc(F.pralP)}</p><button type="button" class="mk-btn" data-a="dar">${esc(Z.darFin)}</button><button type="button" class="mk-btn ghost" data-a="meniu">${esc(Z.iMeniu)}</button></div>`);
}
function dezuteHTML(nauj){ C = store(); return T.zen.map((z, i) => `<i class="${C.iv[i + 1] ? "on" : ""}${nauj === i + 1 ? " nauj" : ""}"><b>${esc(z.z)}</b><small>${esc(z.pav)}</small></i>`).join(""); }
async function finLaimeta(){
  const f = S.fin, n = S.n, my = S, bos = n === 6; f.eina = false; S.st = "finAnim"; slepkKort(); $("lj").hidden = true;
  const ft = bos ? Math.max(TASKAI.bosMin, TASKAI.bos - 30 * f.kl) : Math.max(TASKAI.finMin, TASKAI.fin - 20 * f.kl); S.tsk += ft; hudTsk(true);
  const maks = 8 * TASKAI.uz + (bos ? TASKAI.bos : TASKAI.fin), pct = Math.min(1, S.tsk / maks), zv = pct >= 0.85 ? 3 : pct >= 0.6 ? 2 : 1, buvo = !!C.iv[n];
  C = store(); C.iv[n] = 1; C.rek[n] = Math.max(C.rek[n] || 0, S.tsk); MK.set(SAUG, C); MK.best(GAME, "k" + n, zv);
  f.g = 1; SC.gaudynes(1); f.gaud = false; SC.lape("pagauta"); SC.ula("dziaugiasi"); blyksnis("blyk"); sfx("win"); await wait(700); if(S !== my) return;
  await SC.zenklas(ZEN[n - 1]); if(S !== my) return;
  S.st = "pab"; const zn = T.zen[n - 1];
  if(bos){ MK.confetti(90); perdanga(`<div class="pk2 isg"><h3>${esc(F.isgT)}</h3>${MK.starRow(zv, "big")}<p>${esc(F.isgP)}</p><div class="dz">${dezuteHTML(6)}</div><p class="at">${esc(fmt(F.isgTsk, { t: S.tsk }))}</p><button type="button" class="mk-btn" data-a="meniu">${esc(Z.iMeniu)}</button><button type="button" class="mk-btn ghost" data-a="nauja">${esc(Z.dar)}</button></div>`); }
  else { MK.confetti(50); perdanga(`<div class="pk2"><div class="zg">${esc(zn.z)}</div><h3>${esc(F.laimT)}</h3>${MK.starRow(zv, "big")}<p>${esc(fmt(F.laimP, { z: zn.gal, t: S.tsk }))} ${esc(F.laim[zv])}</p>${!buvo ? `<p class="at">${esc(fmt(F.atr, { k: T.k[n].pav }))}</p>` : ""}<div class="dz">${dezuteHTML(n)}</div><button type="button" class="mk-btn" data-a="kita">${esc(Z.kitas)}</button><button type="button" class="mk-btn ghost" data-a="nauja">${esc(Z.dar)}</button><button type="button" class="mk-btn ghost" data-a="meniu">${esc(Z.iMeniu)}</button></div>`); }
  const zs = $("pab").querySelectorAll(".mk-srow.big .mk-star"); zs.forEach((s, k) => { if(k < zv) setTimeout(() => { s.classList.add("show"); sfx("star", k); }, 400 + k * 330); });
}

/* ---------- išėjimas ---------- */
$("bIs").onclick = () => { sfx("tap"); if(S.st === "pab"){ iMeniu(); return; } S.pauze = true; $("isT").textContent = Z.iseiti; $("isN").textContent = Z.ne; $("isY").textContent = Z.taip; $("isd").hidden = false; setTimeout(() => $("isN").focus({ preventScroll: true }), 60); };
$("isN").onclick = () => { sfx("tap"); $("isd").hidden = true; S.pauze = false; pask = performance.now(); };
$("isY").onclick = () => { sfx("tap"); $("isd").hidden = true; iMeniu(); };
function iMeniu(){ S = { st: "meniu" }; ZAID = false; if(MK.music) MK.music.start(); $("zaid").hidden = true; document.body.style.overflow = ""; meniu(); scrollTo(0, 0); }

/* =====================================================================  meniu  ===================================================================== */
const KF = {};
function foto(tip, W, H, o, key){ if(KF[key] == null){ try{ scn(); KF[key] = SC.foto(tip, W, H, o) || ""; }catch(e){ KF[key] = ""; } } return KF[key]; }
const KSPALVA = ["#f1dfa8", "#8fcf74", "#c9d3d8", "#6a7a9a", "#8a8f99", "#f0a07a"];
function meniu(){
  C = store(); const best = MK.best(GAME), zv = [1, 2, 3, 4, 5, 6].reduce((a, n) => a + (best["k" + n] || 0), 0), ivn = [1, 2, 3, 4, 5, 6].filter(n => C.iv[n]).length;
  const dab = Math.min(6, ivn + 1), hf = foto("krastas", 640, 300, { n: dab }, "h" + dab);
  if(hf) $("heroI").src = hf; else $("heroI").removeAttribute("src");
  $("heroZ").textContent = fmt(T.krastasN, { n: dab }) + " · " + T.k[dab - 1].pav; $("heroL").textContent = ivn >= 6 ? T.dezuteVisos : T.k[dab - 1].tr;
  $("t1").innerHTML = T.h1; $("t2").textContent = T.lead; $("t3").textContent = T.note; $("t4").textContent = T.krastai;
  $("dezT").innerHTML = esc(T.dezute) + ` <small>${esc(ivn >= 6 ? T.dezuteVisos : fmt(T.dezuteT, { a: ivn }))}</small>`; $("dz").innerHTML = dezuteHTML();
  const visoSak = Object.values(V.BANK()).reduce((a, b) => a + b.length, 0);
  $("stat").innerHTML = `<div><b>${zv} / 18</b>${esc(T.statZv)}</div><div><b>${C.uzd || 0}</b>${esc(T.statUzd)}</div><div><b>${Object.keys(C.seen).length} / ${visoSak}</b>${esc(T.statMat)}</div>`;
  $("ms").innerHTML = T.k.map((k, i) => { const n = i + 1, atr = atrakinta(n), iv = !!C.iv[n], z = best["k" + n] || 0, img = foto("krastas", 192, 168, { n }, "k" + n);
    return `<button type="button" class="mr${atr ? "" : " uz"}${iv ? " iv" : ""}" data-n="${n}"${atr ? "" : " disabled"}><span class="mi" style="--kb:${KSPALVA[i]}">${img ? `<img src="${img}" alt="">` : ""}</span><span><em>${esc(fmt(T.krastasN, { n }) + " · " + k.tr)}</em><b>${esc(k.pav)}</b><span>${esc(atr ? k.tema : T.uzrakinta)}</span><span class="bs"><span class="zv" aria-label="${z} iš 3">${"★".repeat(z)}<i>${"★".repeat(3 - z)}</i></span></span></span><span class="nr" title="${esc(T.zen[i].pav)}">${esc(T.zen[i].z)}</span></button>`; }).join("");
  $("bIst").textContent = T.istorija; $("bKaip").textContent = T.kaipZaisti; $("bZin").textContent = T.zinynas;
}
$("ms").addEventListener("click", e => { const b = e.target.closest(".mr"); if(!b || b.disabled) return; MK.unlock(); sfx("tap"); const n = +b.dataset.n; C = store(); if(!C.ist) istorija(() => pradek(n)); else pradek(n); });
/* istorija – trys kadrai iš scenos */
const IST = { i: 0, po: null };
function istorija(po){ IST.po = po || null; IST.i = 0; $("istX").textContent = T.praleisti; $("ist").hidden = false; istRodyk(); }
function istRodyk(){ const k = T.ist[IST.i], p = $("istP"), src = foto("ivadas", 640, 400, { k: IST.i + 1 }, "i" + IST.i); if(src) $("istI").src = src; else $("istI").removeAttribute("src");
  $("istZ").textContent = k.z; $("istN").textContent = IST.i + 1; $("istT").textContent = k.t; $("istD").innerHTML = T.ist.map((_, j) => `<i class="${j === IST.i ? "on" : ""}"></i>`).join("");
  $("istB").textContent = IST.i < T.ist.length - 1 ? T.toliau : T.pradeti; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); setTimeout(() => $("istB").focus({ preventScroll: true }), 60); }
function istGalas(){ $("ist").hidden = true; C = store(); C.ist = 1; MK.set(SAUG, C); const po = IST.po; IST.po = null; if(po) po(); }
$("istB").onclick = () => { sfx("tap"); if(IST.i < T.ist.length - 1){ IST.i++; istRodyk(); } else istGalas(); };
$("istX").onclick = () => { sfx("tap"); istGalas(); };
$("bIst").onclick = () => { MK.unlock(); sfx("tap"); istorija(); };
$("bKaip").onclick = () => { MK.unlock(); sfx("tap"); $("kaipT").textContent = T.kaipZaisti; $("kaipL").innerHTML = T.kaip.map(x => `<li>${x}</li>`).join(""); $("kaipB").textContent = T.uzdaryti; $("kaip").hidden = false; setTimeout(() => $("kaipB").focus({ preventScroll: true }), 60); };
$("kaipB").onclick = () => { sfx("tap"); $("kaip").hidden = true; };
$("bZin").onclick = () => { MK.unlock(); sfx("tap"); $("zinT").textContent = T.zinynas; $("zinD").innerHTML = T.zin.map(([h, ps]) => `<h4>${h}</h4>` + ps.map(x => `<p>${x}</p>`).join("")).join(""); $("zinD").scrollTop = 0; $("zinB").textContent = T.uzdaryti; $("zin").hidden = false; setTimeout(() => $("zinB").focus({ preventScroll: true }), 60); };
$("zinB").onclick = () => { sfx("tap"); $("zin").hidden = true; };

/* ---------- klaviatūra: 1–5 – atsakymai, rodyklės + tarpas – tarpai, Enter – tikrinti / toliau ---------- */
function kursorius(d){ const u = dabartine(); if(!u || u.ui !== "tarpai") return; const g = u.gal; let j = g.indexOf(S.kur); j = j < 0 ? (d > 0 ? 0 : g.length - 1) : clamp(j + d, 0, g.length - 1); S.kur = g[j];
  $("kSak").querySelectorAll(".tp").forEach(b => b.classList.toggle("cur", +b.dataset.g === S.kur)); }
addEventListener("keydown", e => {
  if(e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, vis = id => !$(id).hidden;
  if(vis("ist")){ if(k === "Enter" || k === " "){ e.preventDefault(); $("istB").click(); } else if(k === "Escape") $("istX").click(); return; }
  if(vis("zin")){ if(k === "Enter" || k === "Escape"){ e.preventDefault(); $("zinB").click(); } return; }
  if(vis("kaip")){ if(k === "Enter" || k === "Escape"){ e.preventDefault(); $("kaipB").click(); } return; }
  if(!ZAID) return;
  if(vis("isd")){ if(k === "Escape"){ e.preventDefault(); $("isN").click(); } return; }
  if(vis("fint")){ if(k === "Enter" || k === " "){ e.preventDefault(); $("finB").click(); } return; }
  if(vis("pab")){ if(k === "Enter" && !(document.activeElement && document.activeElement.closest && document.activeElement.closest("#pab"))){ e.preventDefault(); const b = $("pab").querySelector("[data-a]"); if(b) b.click(); } return; }
  if(k === "Escape"){ $("bIs").click(); return; }
  if(S.st === "rez"){ if(k === "Enter"){ e.preventDefault(); toliau(); } return; }
  const u = dabartine(); if(!u) return;
  if(u.ui === "tarpai"){
    if(k === "ArrowRight" || k === "ArrowDown"){ e.preventDefault(); kursorius(1); } else if(k === "ArrowLeft" || k === "ArrowUp"){ e.preventDefault(); kursorius(-1); }
    else if(k === " " && S.kur >= 0){ e.preventDefault(); perjunkTarpa(S.kur); } else if(k === "Enter"){ e.preventDefault(); tikrinkTarpus(); }
    return; }
  const n = "12345".indexOf(k); const sel = u.ui === "dalys" ? ".dl" : ".op";
  if(n >= 0){ const b = $("kOpt").querySelectorAll(sel)[n]; if(b && !b.disabled){ e.preventDefault(); pasirink(n); } return; }
  if(k === "ArrowRight" || k === "ArrowDown" || k === "ArrowLeft" || k === "ArrowUp"){ e.preventDefault(); const bs = [...$("kOpt").querySelectorAll(sel)], c = bs.findIndex(b => b.classList.contains("kc")); let j = c + (k === "ArrowRight" || k === "ArrowDown" ? 1 : -1); j = (j + bs.length) % bs.length; bs.forEach((b, i) => b.classList.toggle("kc", i === j)); return; }
  if(k === "Enter"){ const bs = [...$("kOpt").querySelectorAll(sel)], c = bs.findIndex(b => b.classList.contains("kc")); if(c >= 0){ e.preventDefault(); pasirink(c); } }
});

/* ---------- paleidimas ---------- */
$("app").prepend(MK.top({ title: T.title, grade: 9 })); meniu();
/* testams ir derinimui */
window.SK_DBG = { DBG, V, get S(){ return S; }, get SC(){ return SC; }, store, pradek, kitas, atsakyk, toliau, finIvadas, finPradek, finLaimeta, finPralaimeta, iMeniu, meniu, istorija, dydis,
  iveik(n){ const c = store(); for(let r = 1; r <= 6; r++){ if(r <= n){ c.iv[r] = 1; MK.best(GAME, "k" + r, 1); } else delete c.iv[r]; } c.ist = 1; MK.set(SAUG, c); meniu(); },
  /* dabartinę užduotį pakeisti kita (pagal id „rūšis|sakinys[|v]“) */
  uzd(id){ const u = V.pagalId(id); if(!u) return null; if(S.st === "uzd"){ S.K.stops[S.i] = u; pradekUzd(u); } else if(S.st === "fin"){ S.K.fin[S.fin.i] = u; S.fz = u; rodykUzd(u, true); } return u; },
  tvirt(v){ S.tv = v; hudTvirt(); }, finIki(){ if(S.st === "uzd"){ S.i = 8; S.st = "laukia"; finIvadas(); } } };
