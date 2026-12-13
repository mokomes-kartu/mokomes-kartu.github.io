/* Kvintų rato burės – žaidimo modulis: sąsaja, kelionės eiga, audra, finalas „Audros vartai“, meniu. Scena – scena.js, garsas – garsas.js, teorija ir užduotys – muzika.js, tekstai – tekstai.lt.js. */
import { kurk, SPALVOS } from "./scena.js";
import * as G from "./garsas.js";
const MK = window.MK, T = window.MK_T, KV = window.KV_MUZ, GAME = "kvintu-rato-bures", SAUG = "kv-duom";
const $ = id => document.getElementById(id), fmt = KV.fmt, Z = T.z, F = T.fin, esc = MK.esc, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const store = () => Object.assign({ seen: {}, nauja: {}, iv: {}, ist: 0, rek: 0, uzd: 0 }, MK.get(SAUG, {}));
let C = store();
const SVYT = [[0, 1], [2, 3], [11, 10], [4, 5], [9, 8], [7, 6]];                 /* kurie švyturiai užsidega įveikus 1–6 kelionę */
const uzdegti = () => { const s = {}; SVYT.forEach((p, i) => { if(C.iv[i + 1]) p.forEach(x => { s[x] = 1; }); }); return s; };
const atrakinta = r => r === 1 || !!C.iv[r - 1];
const DURP = [], MOLP = []; KV.TON.forEach(k => { (k.mode === "dur" ? DURP : MOLP)[k.pos] = (k.mode === "dur" ? DURP : MOLP)[k.pos] || []; (k.mode === "dur" ? DURP : MOLP)[k.pos].push(k); });
DURP[6].sort((a, b) => b.n - a.n); MOLP[6].sort((a, b) => b.n - a.n);
const salV = (i, mode, pilnas) => (mode === "dur" ? DURP : MOLP)[i].map(k => pilnas ? k.pav : k.id).join(pilnas ? " = " : "/");
const DBG = { k: 1 };
let S = { st: "meniu" }, SC = null, ZAID = false;

/* ---------- piktogramos ---------- */
const IK = {
  garsas: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6v4h3l4 3.500v-11L5 6z" fill="currentColor"/><path d="M11.500 5.500a3.500 3.500 0 0 1 0 5M13.300 3.500a6.300 6.300 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/></svg>`,
  lempa: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.500a4.500 4.500 0 0 0-2.600 8.200V11.500h5.200V9.700A4.500 4.500 0 0 0 8 1.500z" fill="#ffd23f" stroke="currentColor" stroke-width="1.200"/><path d="M6 13.500h4" stroke="currentColor" stroke-width="1.400" stroke-linecap="round"/></svg>`,
  dis: p => `<svg viewBox="0 0 92 72" aria-hidden="true"><path d="M22 52a16 16 0 0 1 2-32 22 22 0 0 1 42-2 15 15 0 0 1 6 29q-4 5-12 5z" fill="${p ? "#fff" : "#6a61a8"}" stroke="#2b2560" stroke-width="3" stroke-linejoin="round"/><ellipse cx="36" cy="32" rx="6" ry="7" fill="#fff"/><ellipse cx="56" cy="32" rx="6" ry="7" fill="#fff"/><circle cx="37.500" cy="33.500" r="3" fill="#1c1840"/><circle cx="54.500" cy="33.500" r="3" fill="#1c1840"/>${p ? `<path d="M39 42q7 6 14 0" fill="none" stroke="#2b2560" stroke-width="3" stroke-linecap="round"/><circle cx="29" cy="41" r="4" fill="#ff9fb5"/><circle cx="63" cy="41" r="4" fill="#ff9fb5"/>` : `<path d="M28 23l13 5M64 23l-13 5" stroke="#1c1840" stroke-width="3.500" stroke-linecap="round"/><path d="M39 45q7-6 14 0" fill="none" stroke="#1c1840" stroke-width="3" stroke-linecap="round"/><path d="M47 50l-7 11h6l-3 10 11-14h-6l4-7z" fill="#ffd23f" stroke="#2b2560" stroke-width="1.500" stroke-linejoin="round"/>`}</svg>`
};
/* mažas švyturio piešinėlis (meniu, rezultatai) */
function svytSVG(sp, dega){ const c = dega ? sp : "#aab0bf"; return `<svg viewBox="0 0 58 66" aria-hidden="true">${dega ? `<circle class="gl" cx="29" cy="16" r="15" fill="#ffe680" opacity=".75"/><path d="M29 16 4 6v20zM29 16l25-10v20z" fill="#fff3a0" opacity=".7"/>` : ""}<ellipse cx="29" cy="58" rx="24" ry="7" fill="#f6dc9a" stroke="#16304a" stroke-width="2"/><ellipse cx="29" cy="55.500" rx="15" ry="4" fill="#7fcf62"/><path d="M21 56 24 22h10l3 34z" fill="#fff" stroke="#16304a" stroke-width="2" stroke-linejoin="round"/><path d="M22.400 44h13.200l.700 8H21.700zM23.600 30h10.800l.500 6H23.100z" fill="${c}"/><rect x="20.500" y="19" width="17" height="4" rx="1.500" fill="#3a4a66"/><rect x="24" y="11" width="10" height="8.500" rx="2" fill="${dega ? "#fff3a0" : "#727888"}" stroke="#16304a" stroke-width="1.800"/><path d="M21 11.500 29 3l8 8.500z" fill="${c}" stroke="#16304a" stroke-width="2" stroke-linejoin="round"/></svg>`; }

/* =====================================================================  scena ir ciklas  ===================================================================== */
function scn(){ if(!SC){ SC = kurk($("cv")); const u = uzdegti(); for(let i = 0; i < 12; i++) SC.svyturys(i, !!u[i]); } return SC; }
const wait = ms => SC.tw(ms / 1000, () => {}, "l");
const platus = () => matchMedia("(min-width:900px) and (min-height:520px)").matches;
function dydis(){
  if(!SC || !ZAID) return; const r = $("cv").getBoundingClientRect(); if(!r.width || !r.height) return; let vis;
  if(platus()) vis = { x: 0, y: 0, w: r.width, h: r.height };
  else { const uk = $("uk"), h = uk.classList.contains("sl") ? $("hud").querySelector(".hv").getBoundingClientRect().bottom + 6 : $("hud").getBoundingClientRect().bottom + 4, sk = $("skyd"), b = sk.classList.contains("sl") ? r.height : r.height - sk.offsetHeight; vis = { x: 0, y: h, w: r.width, h: Math.max(90, b - h - 2) }; }
  SC.dydis(r.width, r.height, vis);
}
addEventListener("resize", dydis);
let ciklas = false, pask = 0, kd = 0;
function kadras(now){
  if(!ZAID){ ciklas = false; return; } requestAnimationFrame(kadras); const rdt = Math.min(0.25, (now - pask) / 1000); pask = now; if(kd++ % 10 === 0) dydis();
  tiks(rdt * DBG.k); SC.kadras(rdt * DBG.k); zymos();
}
function paleisk(){ if(!ciklas){ ciklas = true; pask = performance.now(); requestAnimationFrame(kadras); } }
document.addEventListener("visibilitychange", () => { pask = performance.now(); });

/* ---------- salų žymos virš scenos ---------- */
const CH = []; let chRod = "";
function chKurk(){ const ov = $("ov"); for(let i = 0; i < 12; i++){ const d = document.createElement("div"); d.className = "ch sl"; d.dataset.i = i; ov.appendChild(d); CH.push(d); }
  ov.addEventListener("pointerup", e => { const c = e.target.closest(".ch"); if(c) rink(+c.dataset.i); }); }
function chTurinys(){ if(chRod === S.rod) return; chRod = S.rod; CH.forEach((d, i) => { const D = DURP[i], M = MOLP[i], sk = a => a.map(k => KV.skiem(k.t)).join("<br>");
    d.innerHTML = S.rod === "moll" ? `<span><b>${salV(i, "moll")}</b></span><i>${sk(M)}</i>` : `<span><b>${salV(i, "dur")}</b>` + (S.rod === "abu" ? `<u>${salV(i, "moll")}</u>` : "") + `</span><i>${sk(D)}</i>`; d.classList.toggle("dd", i === 6); }); }
function zymos(){
  if(!SC) return; chTurinys(); const v = SC.S.vis, lit = SC.ISL, W = SC.S.W;
  for(let i = 0; i < 12; i++){ const d = CH[i], z = SC.zyma(i), rodyti = (S.zym === "visos" || S.zym === "viena" && i === SC.LV.i && !SC.LV.plaukia) && z.y > v.y + 6 && z.y < v.y + v.h + 14 && z.x > -30 && z.x < W + 30;
    d.classList.toggle("sl", !rodyti); if(!rodyti) continue; const hw = d.offsetWidth / 2; d.style.transform = `translate(${clamp(z.x, hw + 2, W - hw - 2).toFixed(1)}px,${z.y.toFixed(1)}px) translate(-50%,-50%)`;
    d.classList.toggle("sel", S.sel === i && S.teis == null); d.classList.toggle("gr", S.teis === i); d.classList.toggle("cur", i === SC.LV.i && !SC.LV.plaukia && S.sel !== i && S.teis !== i); d.classList.toggle("lit", lit[i].lit); d.classList.toggle("ne", !(S.st === "uzd" && S.u && S.u.ui === "sala" || S.st === "fin" && S.fz && S.fz.ui === "sala")); }
}
/* bakstelėjimas tiesiai į salą scenoje */
{ let pd = null; const cv = $("cv"); cv.addEventListener("pointerdown", e => { pd = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", e => { if(!pd || !SC || Math.hypot(e.clientX - pd[0], e.clientY - pd[1]) > 14) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let b = -1, bd = 46; for(let i = 0; i < 12; i++){ const z = SC.zyma(i), d = Math.min(Math.hypot(z.cx - x, z.cy - y), Math.hypot(z.x - x, z.y - y)); if(d < bd){ bd = d; b = i; } } if(b >= 0) rink(b); }); }

/* =====================================================================  HUD, kortelė, skydas  ===================================================================== */
function hudTsk(pop){ const e = $("tsk"); e.textContent = S.tsk; if(pop){ e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); } }
function hudAudra(txt, blog){ const a = clamp(S.audra, 0, 100); $("sgI").style.width = Math.max(4, a) + "%"; $("sg").classList.toggle("arti", a >= 70); $("sgT").textContent = a >= 70 ? Z.audraArti : Z.audra;
  if(SC){ SC.S.audra = a / 100; SC.S.tems = clamp((a - 45) / 55, 0, 1) * 0.85; } $("tems").style.opacity = clamp((a - 50) / 50, 0, 1) * 0.8; G.audrosGarsas(a / 100);
  if(txt){ const e = $("sgE"); e.textContent = txt; e.classList.remove("r"); void e.offsetWidth; e.classList.add("r"); } }
function audraKeisk(d, txt){ S.audra = clamp(S.audra + d, 0, 100); hudAudra(txt, d > 0); }
function taskai(){ let h = ""; for(let i = 0; i < 8; i++){ const r = S.rez[i]; h += `<i class="${r != null ? "g" + r : i === S.i && !S.fin ? "c" : ""}"></i>`; } return `<span>${h}<i class="f${S.fin ? " c" : ""}"></i></span>`; }
function kortele(o){ const uk = $("uk"); uk.classList.toggle("fn", !!o.fin); $("ukS").innerHTML = esc(o.sm) + taskai(); $("ukQ").innerHTML = o.q; $("ukH").textContent = o.sub || ""; $("ukH").style.display = o.sub ? "" : "none";
  $("ukP").innerHTML = o.staff ? KV.penkline(Object.assign({ siaura: 1 }, o.staff)) : ""; uk.classList.toggle("pl", !!o.staff); uk.classList.remove("sl"); setTimeout(dydis, 60); }
function slepk(){ $("uk").classList.add("sl"); $("skyd").classList.add("sl"); }
function skydas(k){ ["V", "S", "P", "R"].forEach(x => { $("p" + x).hidden = x !== k; }); $("uzT").hidden = true; $("skyd").classList.remove("sl"); $("skyd").scrollTop = 0; setTimeout(dydis, 60); setTimeout(dydis, 480); }
function blyksnis(id){ const b = $(id); b.classList.remove("r"); void b.offsetWidth; b.classList.add("r"); }
function kratyk(){ const z = $("zaid"); z.classList.remove("krat"); void z.offsetWidth; z.classList.add("krat"); }

/* ---------- atsakymų variantai ---------- */
function varRodyk(u, fin){
  const vt = $("vt"); vt.innerHTML = (u.garsas ? `<button type="button" class="kl${u.rusis === 11 ? " did" : ""}" id="bKl">${IK.garsas}${Z.klausyti}</button>` : "") + (fin ? "" : `<button type="button" class="mini" id="bUz">${IK.lempa}${Z.uzuomina}</button>`);
  const trump = u.opts.every(o => o.t.length <= 15 && (o.s || "").length <= 24), v = $("var"); v.className = "var" + (trump ? " d2" : "");
  v.innerHTML = u.opts.map((o, i) => `<button type="button" data-i="${i}"><u>${i + 1}</u><span>${o.s ? `<b>${esc(o.t)}</b><small>${esc(o.s)}</small>` : `<b>${esc(o.t)}</b>`}</span></button>`).join("");
  if($("bKl")) $("bKl").onclick = klausyk; if($("bUz")) $("bUz").onclick = uzuomina; skydas("V");
}
$("var").addEventListener("click", e => { const b = e.target.closest("button"); if(!b || b.disabled) return; const i = +b.dataset.i;
  if(S.st === "uzd" && S.u.ui === "var"){ const u = S.u, ok = i === u.ok; $("var").classList.add("uzr"); b.classList.add(ok ? "ok" : "ne"); if(!ok) $("var").children[u.ok].classList.add("ok"); atsakyk(ok); }
  else if(S.st === "fin" && S.fz.ui === "var"){ const ok = i === S.fz.ok; b.classList.add(ok ? "ok" : "ne"); if(!ok) b.disabled = true; else $("var").classList.add("uzr"); finAts(ok); } });
function klausyk(){ const u = S.u; if(!u || !u.garsas) return; G.ac(); G.grok(u.garsas); S.klausyta = true; const b = $("bKl") || $("bKl2"); if(b){ b.classList.add("gr"); setTimeout(() => b.classList.remove("gr"), 900); } }
function uzuomina(){ if(S.st !== "uzd" || S.uzuom) return; S.uzuom = true; G.sfx.bakst(); const e = $("uzT"); e.innerHTML = IK.lempa.replace("<svg", '<svg style="width:15px;height:15px;vertical-align:-2px;margin-right:5px"') + esc(S.u.hint); e.hidden = false; ["bUz", "bUzS", "bUzP"].forEach(id => { if($(id)) $(id).disabled = true; }); audraKeisk(7, Z.artej); setTimeout(dydis, 60); }

/* ---------- vairas (kvintų ratas) ---------- */
function helmPiesk(){
  let h = `<svg viewBox="-120 -120 240 240" role="img" aria-label="Kvintų ratas">`; for(let i = 0; i < 8; i++){ const a = (i * 45 + 22.5) * Math.PI / 180; h += `<line x1="0" y1="0" x2="${(Math.cos(a) * 114).toFixed(1)}" y2="${(Math.sin(a) * 114).toFixed(1)}" stroke="#a9744a" stroke-width="9" stroke-linecap="round"/><circle cx="${(Math.cos(a) * 113).toFixed(1)}" cy="${(Math.sin(a) * 113).toFixed(1)}" r="7" fill="#8a5a2e"/>`; }
  h += `<circle r="100" fill="#fff8e8" stroke="#c98a1e" stroke-width="9"/><circle r="${S.rod === "abu" ? 53 : 44}" fill="none" stroke="#f1dfb8" stroke-width="1.500"/>`;
  const pt = (r, a) => (Math.cos(a) * r).toFixed(1) + " " + (Math.sin(a) * r).toFixed(1);
  for(let i = 0; i < 12; i++){ const a0 = (i * 30 - 105) * Math.PI / 180, a1 = (i * 30 - 75) * Math.PI / 180, am = (i * 30 - 90) * Math.PI / 180, r0 = 26, r1 = 95, abu = S.rod === "abu", rt = abu ? 75 : 68;
    const kl = (S.teis === i ? " gr" : S.sel === i ? " sel" : SC && SC.LV.i === i ? " cur" : "") + (S.blog === i ? " bd" : "") + (i === 6 ? " dd" : "");
    h += `<g class="s${kl}" data-i="${i}"><path class="bg" d="M${pt(r0 + 2, a0)}L${pt(r1, a0)}A${r1} ${r1} 0 0 1 ${pt(r1, a1)}L${pt(r0 + 2, a1)}A${r0 + 2} ${r0 + 2} 0 0 0 ${pt(r0 + 2, a0)}Z"/>`;
    const tx = (cls, r, dy, t, fs) => i === 6 ? t.split("/").map((q, j) => `<text class="${cls}" x="0" y="${(r + dy - 6 + j * (fs || 13))}">${q}</text>`).join("") : `<text class="${cls}"${fs && cls ? ` style="font-size:${fs}px"` : ""} x="${(Math.cos(am) * r).toFixed(1)}" y="${(Math.sin(am) * r + dy).toFixed(1)}">${t}</text>`;
    if(S.rod === "moll") h += tx("mn", rt, 5.5, salV(i, "moll"), 16); else { h += tx("", rt, 6, salV(i, "dur"), 14); if(abu) h += tx("mn", 40, 4.5, salV(i, "moll"), 0); }
    h += `<path class="sk" d="M0 0L${pt(118, a0)}A118 118 0 0 1 ${pt(118, a1)}Z"/></g>`; }
  h += `<circle r="24" fill="#c98a1e"/><circle r="11" fill="#ffd23f"/><path d="M0 -112l-6 -9h12z" fill="#e5484d"/></svg>`; $("helm").innerHTML = h;
}
$("helm").addEventListener("pointerup", e => { const g = e.target.closest("g.s"); if(g) rink(+g.dataset.i); });
function salosPav(i){ return S.rod === "moll" ? salV(i, "moll", 1) : S.rod === "dur" ? salV(i, "dur", 1) : salV(i, "dur", 1) + "<small>" + salV(i, "moll", 1) + "</small>"; }
function salaRodyk(fin){ S.sel = -1; S.teis = null; S.blog = null; helmPiesk(); $("kurE").textContent = Z.salaK; $("kurB").textContent = "–"; $("kurS").textContent = Z.salaT; const b = $("bPl"); b.textContent = Z.plaukti; b.disabled = true; b.hidden = !!fin; $("bUzS").hidden = !!fin; $("bUzS").disabled = false; $("bUzS").innerHTML = IK.lempa + Z.uzuomina; skydas("S"); SC.zymek(null); }
function rink(i){
  if(S.st === "uzd" && S.u.ui === "sala"){ if(i === SC.LV.i){ return; } S.sel = i; G.sfx.bakst(); helmPiesk(); SC.zymek(i); SC.kamera("pasir", { i }); $("kurB").innerHTML = salosPav(i); $("bPl").disabled = false; }
  else if(S.st === "fin" && S.fz.ui === "sala"){ if(i === SC.LV.i) return; finAts(i === S.fz.pos, i); }
}
$("bPl").onclick = () => { if(S.st === "uzd" && S.u.ui === "sala" && S.sel >= 0) plaukAts(); };
$("bUzS").onclick = uzuomina; $("bUzP").onclick = uzuomina;
async function plaukAts(){
  const u = S.u, sel = S.sel, ok = sel === u.sala.pos, my = S; S.st = "plaukia"; S.laik = (performance.now() - S.t0) / 1000; $("skyd").classList.add("sl"); S.zym = "visos"; SC.zymek(null); SC.S.pele = "vairas"; G.sfx.plaukiam(); SC.kamera("arti", { i: sel }); await SC.plauk(sel); if(S !== my) return;
  SC.S.pele = "idle"; S.sel = -1; if(!ok){ S.teis = u.sala.pos; S.rod = "abu"; SC.kamera("apzv"); SC.zymek(u.sala.pos, "#2e9e5b"); } else { S.teis = sel; S.rod = "abu"; }
  S.st = "uzd"; atsakyk(ok);
}

/* ---------- interaktyvi penklinė: sudėk prieraktinius ženklus ---------- */
let P = null;
function penklRodyk(u){ P = { clef: u.penkl.clef, n: u.penkl.n, tip: u.penkl.n > 0 ? "d" : "b", exp: KV.sigPoz(u.penkl.n, u.penkl.clef), pad: [], gh: null, kl: null, spaud: false }; penklPiesk(); $("bUzP").disabled = false; $("bUzP").innerHTML = IK.lempa + Z.uzuomina; skydas("P"); }
function penklPiesk(){ const PKk = KV.PK, zen = P.pad.map(p => ({ pos: p, t: P.tip })); if(P.kl != null) zen.push({ pos: P.kl, t: P.tip, kl: "bad" }); let pap = "";
  if(P.gh != null && P.kl == null && P.pad.length < P.exp.length){ const w = P.tip === "d" ? PKk.zD : PKk.zB, x = PKk.xZ + P.pad.length * w + w / 2, y = KV.pkY(P.gh), lin = P.gh % 2 === 0; pap = `<rect class="hl" x="2" y="${y - (lin ? 2.6 : 4.4)}" width="141" height="${lin ? 5.2 : 8.8}" rx="2"/><g class="gh">${KV.zenklSVG(P.tip, x, y, "acc")}</g>`; }
  $("pkW").innerHTML = KV.penkline({ clef: P.clef, zenklai: zen, plotis: 145, papild: pap }); const lik = P.exp.length - P.pad.length; $("pkT").innerHTML = fmt(Z.penklT, { n: lik }) + `<small>${Z.penklG}</small>`; }
function penklPoz(e){ const sv = $("pkW").querySelector("svg"), r = sv.getBoundingClientRect(), vb = sv.viewBox.baseVal, y = vb.y + (e.clientY - r.top) / r.height * vb.height; return clamp(Math.round((KV.PK.y0 + 40 - y) / 5), -2, 10); }
function penklDek(pos){ if(S.st !== "uzd" || !P || P.kl != null) return; const i = P.pad.length; if(pos === P.exp[i]){ P.pad.push(pos); P.gh = null; G.sfx.dek(i); penklPiesk(); if(P.pad.length === P.exp.length) atsakyk(true); } else { P.kl = pos; penklPiesk(); atsakyk(false); } }
{ const w = $("pkW"); w.addEventListener("pointerdown", e => { if(S.st !== "uzd" || !P || S.u.ui !== "penkl") return; P.spaud = true; try{ w.setPointerCapture(e.pointerId); }catch(er){} P.gh = penklPoz(e); penklPiesk(); e.preventDefault(); });
  w.addEventListener("pointermove", e => { if(S.st !== "uzd" || !P || S.u.ui !== "penkl" || (e.pointerType !== "mouse" && !P.spaud)) return; const p = penklPoz(e); if(p !== P.gh){ P.gh = p; penklPiesk(); } });
  w.addEventListener("pointerup", e => { if(!P || !P.spaud) return; P.spaud = false; const p = penklPoz(e); P.gh = e.pointerType === "mouse" ? p : null; penklDek(p); });
  w.addEventListener("pointercancel", () => { if(P){ P.spaud = false; P.gh = null; if(S.st === "uzd") penklPiesk(); } }); w.addEventListener("pointerleave", e => { if(P && e.pointerType === "mouse" && S.st === "uzd" && S.u.ui === "penkl" && P.gh != null){ P.gh = null; penklPiesk(); } }); }

/* =====================================================================  kelionė  ===================================================================== */
function rodykZaid(){ $("zaid").hidden = false; document.body.style.overflow = "hidden"; $("zaid").className = ""; ["pab", "fint", "isd", "nauj"].forEach(id => { $(id).hidden = true; }); $("finL").hidden = true; slepk(); ZAID = true; scn(); dydis(); paleisk(); }
async function pradek(r){
  G.ac(); if(MK.music) MK.music.stop(); C = store(); rodykZaid();
  S = { r, st: "plaukia", i: 0, tsk: 0, audra: 20, uzd: KV.kelione(r, C.seen), rez: [], kl: 0, sel: -1, teis: null, rod: "abu", zym: "visos", fin: null };
  const u = uzdegti(); for(let i = 0; i < 12; i++){ SC.svyturys(i, !!u[i]); SC.veliava(i, null); } SC.S.bosas = false; SC.S.finK = null; SC.S.draug = 0; SC.S.pele = "idle"; SC.statyk(0); SC.zymek(null); SC.kamera("apzv", { staigiai: 1 }); SC.K.greit = 2.6;
  hudTsk(); hudAudra(); $("zaid").classList.remove("fin", "gal"); G.osimas(true); const my = S; await wait(700); if(S !== my) return; kitas();
}
function naujaK(id){ return new Promise(res => { const n = T.nauja[id]; if(!n){ res(); return; } S.stPr = S.st; S.st = "nauja"; $("njE").textContent = Z.nauja; $("njH").textContent = n[0]; $("njP").innerHTML = n[1]; $("njV").innerHTML = (n[2] || []).map(pvz).join(""); $("njV").style.display = (n[2] || []).length ? "" : "none"; $("njB").textContent = T.supratau; $("nauj").hidden = false; G.sfx.zvaigzde(1);
  $("njB").onclick = () => { G.sfx.bakst(); $("nauj").hidden = true; C = store(); C.nauja[id] = 1; MK.set(SAUG, C); res(); }; }); }
/* penklinės pavyzdys kortelėje ir žinyne */
function pvz(p){ let st;
  if(p.gama){ const k = KV.TPAV[p.gama], g = KV.gamaOkt(k, p.ru || "nat", "g"), nat = KV.gama(k, "nat"); st = { clef: "g", n: 0, natos: g.map((x, i) => ({ pos: KV.poz(x, "g"), a: x.a || null, kl: p.zym ? p.zym[i] : (i < 7 && x.a !== nat[i].a ? "acc" : "") })) }; }
  else if(p.akordai){ const k = KV.TPAV[p.akordai], zz = KV.zenklai(k.n); st = { clef: "g", n: k.n, grupes: ["T", "S", "D"].map(f => KV.akordasOkt(k, f, "g").map(x => { const sg = zz.find(q => q.l === x.l), sa = sg ? sg.a : 0; return { pos: KV.poz(x, "g"), a: x.a !== sa ? (x.a === 0 ? "n" : x.a) : null, kl: x.a !== sa ? "acc" : "" }; })) }; }
  else if(p.natos) st = { clef: "g", n: 0, natos: p.natos.map(x => ({ pos: x[0], a: x[1] })) };
  else st = { clef: p.clef || "g", n: p.n };
  return `<figure>${KV.penkline(st)}<figcaption>${esc(p.cap || "")}</figcaption></figure>`; }
async function kitas(){
  const my = S; if(S.i >= 8){ finIvadas(); return; } const u = S.u = S.uzd[S.i]; S.sel = -1; S.teis = null; S.uzuom = false; S.klausyta = false; P = null; SC.zymek(null);
  if(u.ui === "sala"){ slepk(); S.zym = "visos"; S.rod = u.sala.rod; SC.kamera("apzv"); SC.S.pele = "idle"; if(u.sala.pos === SC.LV.i){ SC.S.pele = "vairas"; await SC.plauk(-1); if(S !== my) return; SC.S.pele = "idle"; } else await wait(350); if(S !== my) return; if(u.nauja && !C.nauja[u.nauja]){ await naujaK(u.nauja); if(S !== my) return; }
    kortele({ sm: fmt(Z.sust, { a: S.i + 1, b: 8 }) + (u.kart ? " · " + Z.kart : ""), q: u.q, sub: u.sub, staff: u.staff }); salaRodyk(); }
  else { slepk(); S.zym = "nera"; S.rod = "abu";
    if(u.pos !== SC.LV.i){ SC.kamera("arti", { i: u.pos }); SC.S.pele = "vairas"; G.sfx.plaukiam(); await SC.plauk(u.pos); if(S !== my) return; } else { SC.kamera("arti", { i: u.pos }); await wait(300); if(S !== my) return; }
    SC.S.pele = "idle"; if(u.nauja && !C.nauja[u.nauja]){ await naujaK(u.nauja); if(S !== my) return; }
    kortele({ sm: fmt(Z.sust, { a: S.i + 1, b: 8 }) + (u.kart ? " · " + Z.kart : ""), q: u.q, sub: u.sub, staff: u.staff });
    if(u.ui === "penkl") penklRodyk(u); else { varRodyk(u); if(u.rusis === 11) setTimeout(() => { if(S === my && S.st === "uzd" && S.u === u && !S.klausyta) klausyk(); }, 650); } }
  S.st = "uzd"; S.t0 = performance.now(); S.delsta = 0; S.ispeta = false;
}
function atsakyk(ok){
  if(S.st !== "uzd") return; S.st = "rez"; const u = S.u, sek = S.laik != null ? S.laik : (performance.now() - S.t0) / 1000; S.laik = null; const greit = sek < (u.garsas ? 24 : u.ui === "var" ? 12 : 16) && !S.uzuom; let dA, pts = 0;
  if(ok){ dA = greit ? -10 : -5; pts = S.uzuom ? 60 : 100; S.tsk += pts; } else { dA = 20; S.kl++; }
  S.rez[S.i] = ok ? (S.uzuom ? 2 : 3) : 0; C = store(); C.seen[u.id] = 1; if(ok) C.uzd = (C.uzd || 0) + 1; MK.set(SAUG, C);
  audraKeisk(dA, ok ? (greit ? Z.greit : Z.atstum) : Z.artej); hudTsk(ok); S.zym = u.ui === "sala" ? "visos" : "viena"; S.rod = "abu";
  const my = S, tk = u.tikslas || KV.TON.find(k => k.pos === u.pos && k.mode === "dur");
  if(ok){ G.sfx.teisingai(KV.pc(tk.t)); SC.S.pele = "cheer"; SC.veliava(SC.LV.i, "#2e9e5b"); setTimeout(() => { if(S === my && SC.S.pele === "cheer") SC.S.pele = "idle"; }, 1700 / DBG.k); }
  else { G.sfx.klaida(); SC.zaibas(); blyksnis("rem"); kratyk(); SC.S.pele = "liudi"; setTimeout(() => { if(S === my && SC.S.pele === "liudi") SC.S.pele = "idle"; }, 1900 / DBG.k); }
  $("ukS").innerHTML = esc(fmt(Z.sust, { a: S.i + 1, b: 8 })) + taskai();
  if(S.audra >= 100){ setTimeout(() => { if(S === my) pagauta(); }, 900 / DBG.k); }
  setTimeout(() => { if(S === my && S.st === "rez") rodykRez(ok, dA, pts); }, (u.ui === "var" ? 650 : 350) / DBG.k);
}
function rodykRez(ok, dA, pts){
  const u = S.u; let h = `<div class="rk${ok ? " ok" : ""}"><h3>${ok ? MK.pick(Z.teisingai) : Z.klaida}<em class="${dA > 0 ? "m" : ""}">${dA > 0 ? Z.artej : dA <= -10 ? Z.greit : Z.atstum}</em>${ok ? `<span>+${pts}</span>` : ""}</h3>`;
  if(!ok && u.ui === "var"){ const o = u.opts[u.ok]; h += `<p class="ta"><small>${Z.teisAts}</small>${esc(o.t)}${o.s ? " · " + esc(o.s) : ""}</p>`; }
  if(!ok && u.ui === "sala") h += `<p class="ta"><small>${Z.teisAts}</small>${esc(u.tikslas.pav)} · ${esc(u.tikslas.sk)}</p>`;
  h += u.whyStaff ? `<div class="wst">${KV.penkline(Object.assign({ siaura: 1 }, u.whyStaff))}<p>${u.why}</p></div>` : `<p>${u.why}</p>`;
  h += `<div class="rb">${u.garsas ? `<button type="button" class="kl" id="bKl2" aria-label="${Z.darKarta}">${IK.garsas}</button>` : ""}<button type="button" class="mk-btn" id="bTol">${T.toliau}</button></div></div>`;
  $("pR").innerHTML = h; skydas("R"); $("bTol").onclick = toliau; if($("bKl2")) $("bKl2").onclick = klausyk;
}
function toliau(){ if(S.st !== "rez" || S.audra >= 100) return; G.sfx.bakst(); S.st = "plaukia"; S.i++; kitas(); }
/* audra artėja delsiant; finale – laikmatis */
function tiks(dt){
  if(S.st === "uzd" && !S.fin){ const sek = (performance.now() - S.t0) / 1000, lauk = S.u.garsas ? 30 : S.u.ui === "var" ? 18 : 24; if(sek > lauk && S.delsta < 15 && S.audra < 99){ const d = dt * 1.1; S.delsta += d; S.audra = Math.min(99, S.audra + d); if(!S.ispeta){ S.ispeta = true; hudAudra(Z.delsi); } else if(Math.floor(S.delsta) !== Math.floor(S.delsta - d)) hudAudra(); } }
  if(S.fin && S.fin.eina){ const f = S.fin; f.L = Math.max(0, f.L - dt / DBG.k); finLaikas(); if(f.L <= 0) finPralaimeta(); }
}
async function pagauta(){
  if(S.st === "pab") return; S.st = "pab"; const my = S; slepk(); S.zym = "nera"; S.audra = 100; hudAudra(); SC.S.pele = "gnaw"; SC.kamera("laivas"); G.sfx.perkunas(); SC.zaibas(); blyksnis("blyk"); kratyk(); await wait(900); if(S !== my) return; G.sfx.disonansas(); SC.zaibas(); blyksnis("blyk"); await wait(1300); if(S !== my) return;
  C = store(); C.rek = Math.max(C.rek || 0, S.tsk); MK.set(SAUG, C);
  perdanga(`<div class="pk2 ne"><div class="an" style="width:92px;height:72px;margin:0 auto">${IK.dis()}</div><h3>${Z.pagauta}</h3><p>${fmt(Z.pagautaT, { n: S.i + 1 })}</p><button type="button" class="mk-btn" data-a="nauja">${Z.isNaujo}</button><button type="button" class="mk-btn ghost" data-a="meniu">${Z.iMeniu}</button></div>`);
}
function perdanga(h){ const p = $("pab"); p.innerHTML = h; p.hidden = false; const b = p.querySelector("[data-a]"); if(b) setTimeout(() => b.focus({ preventScroll: true }), 80); }
$("pab").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if(!b) return; G.sfx.bakst(); const a = b.dataset.a; $("pab").hidden = true;
  if(a === "nauja") pradek(S.r); else if(a === "meniu") iMeniu(); else if(a === "kita") pradek(Math.min(6, S.r + 1)); else if(a === "dar") finIvadas(); });

/* =====================================================================  finalas „Audros vartai“  ===================================================================== */
function finIvadas(){
  S.st = "finIv"; S.fin = null; SC.S.finK = null; slepk(); S.zym = "nera"; const bos = S.r === 6, Fn = S.F = KV.finalas(S.r); SC.S.bosas = bos; S.audra = Math.max(S.audra, 60); hudAudra(); SC.kamera("ratas"); SC.S.pele = "idle"; $("zaid").classList.add("fin");
  G.sfx.disonansas(); SC.zaibas(); blyksnis("blyk");
  $("finA").innerHTML = IK.dis(); $("finT").textContent = bos ? F.bosT : F.ivT; $("finQ").textContent = bos ? F.bosQ : F.ivQ; $("finP").textContent = fmt(bos ? F.bosP : F.ivP, { n: Fn.zing.length, s: Fn.laikas }); $("finB").textContent = F.pirmyn; $("fint").hidden = false; setTimeout(() => $("finB").focus({ preventScroll: true }), 80);
}
$("finB").onclick = async () => { if(S.st !== "finIv") return; G.sfx.bakst(); $("fint").hidden = true; const my = S, Fn = S.F; S.st = "plaukia"; S.fin = { i: 0, L: Fn.laikas, L0: Fn.laikas, kl: 0, eina: false }; S.zym = "visos"; S.rod = "abu"; S.sel = -1; S.teis = null; SC.S.finK = 0; SC.kamera("apzvF"); SC.K.greit = 4;
  $("finL").hidden = false; finLaikas(); if(Fn.start.pos !== SC.LV.i){ SC.S.pele = "vairas"; G.sfx.plaukiam(); await SC.plauk(Fn.start.pos, 1.1); if(S !== my) return; } SC.S.pele = "idle"; finZing(); };
function finLaikas(){ const f = S.fin, s = Math.ceil(f.L); $("finJ").style.transform = `scaleX(${(f.L / f.L0).toFixed(4)})`; if(SC) SC.S.finK = 1 - f.L / f.L0; if(s !== f.sek){ f.sek = s; S.audra = Math.min(92, 60 + 32 * (1 - f.L / f.L0)); hudAudra(); $("finS").textContent = fmt(F.laikas, { s }); if(s <= 10 && s > 0 && f.eina){ G.sfx.tiks(s <= 3); $("zaid").classList.add("gal"); } } }
function finZing(){
  const f = S.fin, Fn = S.F, z = S.fz = Fn.zing[f.i]; if(!z){ finLaimeta(); return; } S.sel = -1; S.teis = null; S.blog = null;
  $("finR").textContent = fmt(Z.zing, { a: f.i + 1, b: Fn.zing.length }); kortele({ fin: 1, sm: (Fn.bosas ? Z.bosas : Z.fin) + " · " + fmt(Z.zing, { a: f.i + 1, b: Fn.zing.length }), q: esc(z.q), sub: z.sub });
  if(z.ui === "sala"){ S.rod = z.rod; S.zym = "visos"; SC.kamera("apzvF"); salaRodyk(true); } else { S.zym = "visos"; S.rod = "abu"; varRodyk(z, true); }
  S.st = "fin"; f.eina = true;
}
async function finAts(ok, sel){
  const f = S.fin, z = S.fz, my = S; if(S.st !== "fin") return;
  if(!ok){ f.kl++; f.L = Math.max(0, f.L - 5); G.sfx.klaida(); SC.zaibas(); blyksnis("rem"); kratyk(); const b = $("finS"); b.classList.remove("m"); void b.offsetWidth; b.classList.add("m"); const e = $("sgE"); e.textContent = F.klaida; e.classList.remove("r"); void e.offsetWidth; e.classList.add("r"); if(z.ui === "sala"){ S.blog = sel; helmPiesk(); setTimeout(() => { if(S === my && S.blog === sel){ S.blog = null; if(S.st === "fin" && S.fz === z) helmPiesk(); } }, 600); } finLaikas(); return; }
  S.st = "plaukia"; f.eina = false; $("zaid").classList.remove("gal"); G.sfx.teisingai(KV.pc(z.key.t));
  if(z.ui === "sala"){ S.teis = z.pos; helmPiesk(); SC.S.pele = "vairas"; await SC.plauk(z.pos, 0.85); if(S !== my) return; SC.S.pele = "idle"; SC.veliava(z.pos, "#2e9e5b"); } else { await wait(450); if(S !== my) return; }
  f.i++; finZing();
}
function finMarsrutas(){ const Fn = S.F; return `<ol>` + Fn.zing.map(z => `<li>${esc(z.q)}<b>${esc(z.key.pav)} · ${esc(z.key.sk)}</b></li>`).join("") + `</ol>`; }
async function finPralaimeta(){
  const f = S.fin; if(!f || S.st === "pab") return; f.eina = false; S.st = "pab"; const my = S; SC.S.finK = null; slepk(); $("finL").hidden = true; S.zym = "visos"; S.rod = "abu"; $("zaid").classList.remove("gal"); G.sfx.perkunas(); SC.zaibas(); blyksnis("blyk"); kratyk(); SC.S.pele = "liudi"; S.audra = 100; hudAudra(); await wait(1100); if(S !== my) return;
  C = store(); C.rek = Math.max(C.rek || 0, S.tsk); MK.set(SAUG, C);
  perdanga(`<div class="pk2 ne"><h3>${F.pralT}</h3><p>${F.pralP}</p>${finMarsrutas()}<button type="button" class="mk-btn" data-a="dar">${Z.darFin}</button><button type="button" class="mk-btn ghost" data-a="meniu">${Z.iMeniu}</button></div>`);
}
async function finLaimeta(){
  const f = S.fin, r = S.r, my = S, bos = r === 6; f.eina = false; S.st = "finAnim"; S.fin = null; SC.S.finK = null; slepk(); $("finL").hidden = true; $("zaid").classList.remove("fin", "gal"); S.zym = "nera";
  const ft = Math.max(80, 200 - 40 * f.kl); S.tsk += ft; hudTsk(true); const pct = S.tsk / 1000, zv = pct >= 0.85 ? 3 : pct >= 0.6 ? 2 : 1, buvo = !!C.iv[r];
  C = store(); C.iv[r] = 1; C.rek = Math.max(C.rek || 0, S.tsk); MK.set(SAUG, C); MK.best(GAME, "r" + r, zv);
  S.audra = 0; hudAudra(Z.atstum); SC.S.pele = "cheer"; SC.K.greit = 2.2; blyksnis("blyk"); G.sfx.pergale(0); SC.kamera("laivas"); await wait(1500); if(S !== my) return;
  const sv = SVYT[r - 1]; S.zym = "viena";
  for(const p of sv){ SC.kamera("svyt", { i: p }); await wait(950); if(S !== my) return; G.sfx.svyturys(KV.pc(DURP[p][0].t)); SC.svyturys(p, true, true); const q = SC.POS[p]; SC.fejerverkas(q[0], 4.2, q[1], SPALVOS[p]); await wait(600); if(S !== my) return; SC.fejerverkas(q[0] + 0.8, 3.6, q[1] - 0.5); await wait(1000); if(S !== my) return; }
  if(bos){ SC.kamera("ratas", { az: SC.K.az + 0.9 }); SC.K.greit = 1.2; await wait(600); if(S !== my) return; G.sfx.ratu(0.3); await SC.tw(2.4, u => { SC.S.draug = u; }, "io"); if(S !== my) return; SC.S.bosas = false;
    for(let i = 0; i < 12; i++){ const q = SC.POS[i]; SC.svyturys(i, true, true); SC.fejerverkas(q[0], 3.8 + (i % 3) * 0.5, q[1], SPALVOS[i]); await wait(150); if(S !== my) return; } MK.confetti(90); SC.kamera("ratas", { az: SC.K.az + 1.6 }); await wait(2000); if(S !== my) return; }
  else { SC.kamera("ratas", { az: SC.K.az + 0.5 }); MK.confetti(50); await wait(900); if(S !== my) return; }
  S.st = "pab"; const svp = sv.map(p => `<i>${svytSVG(SPALVOS[p], true)}</i>`).join(""), vard = sv.map(p => salV(p, "dur"));
  if(bos) perdanga(`<div class="pk2 isg"><div class="an" style="width:104px;height:80px;margin:0 auto">${IK.dis(1)}</div><h3>${F.isgT}</h3>${MK.starRow(zv, "big")}<p>${F.isgP}</p><p class="at">${fmt(F.laimP, { a: vard[0], b: vard[1], t: S.tsk, m: 1000 })}</p><button type="button" class="mk-btn" data-a="meniu">${F.isgB}</button><button type="button" class="mk-btn ghost" data-a="nauja">${Z.isNaujo}</button></div>`);
  else perdanga(`<div class="pk2"><div class="sv2">${svp}</div><h3>${F.laimT}</h3>${MK.starRow(zv, "big")}<p>${fmt(F.laimP, { a: vard[0], b: vard[1], t: S.tsk, m: 1000 })} ${F["laim" + zv]}</p>${!buvo ? `<p class="at">${fmt(F.atr, { n: T.r[r][0] })}</p>` : ""}<button type="button" class="mk-btn" data-a="kita">${Z.kitas}</button><button type="button" class="mk-btn ghost" data-a="nauja">${Z.isNaujo}</button><button type="button" class="mk-btn ghost" data-a="meniu">${Z.iMeniu}</button></div>`);
  const zs = $("pab").querySelectorAll(".mk-srow.big .mk-star"); zs.forEach((s, k) => { if(k < zv) setTimeout(() => { s.classList.add("show"); G.sfx.zvaigzde(k); }, 400 + k * 330); });
}

/* ---------- išėjimas ---------- */
$("bIs").onclick = () => { G.sfx.bakst(); if(S.st === "pab"){ iMeniu(); return; } if(S.fin){ S.pauze = S.fin.eina; S.fin.eina = false; } $("isT").textContent = Z.iseiti; $("isN").textContent = Z.ne; $("isY").textContent = Z.taip; $("isd").hidden = false; };
$("isN").onclick = () => { G.sfx.bakst(); $("isd").hidden = true; if(S.fin && S.pauze) S.fin.eina = true; }; $("isY").onclick = () => { G.sfx.bakst(); $("isd").hidden = true; iMeniu(); };
function iMeniu(){ S = { st: "meniu" }; ZAID = false; G.osimas(false); $("zaid").hidden = true; document.body.style.overflow = ""; meniu(); scrollTo(0, 0); }

/* =====================================================================  meniu  ===================================================================== */
function heroSVG(){
  const u = uzdegti(), n = Object.keys(u).length; let h = `<svg viewBox="0 0 600 340" role="img" aria-label="${esc(fmt(T.svyt, { a: n, b: 12 }))}">`;
  for(let i = 0; i < 26; i++){ const x = (i * 97) % 600, y = 20 + (i * 53) % 310; h += `<path d="M${x} ${y}q6-5 12 0t12 0" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" opacity=".5"/>`; }
  h += `<ellipse cx="300" cy="178" rx="232" ry="112" fill="none" stroke="#fff" stroke-width="2.500" stroke-dasharray="2 9" stroke-linecap="round" opacity=".7"/>`;
  const el = [];
  for(let i = 0; i < 12; i++){ const a = (i * 30 - 90) * Math.PI / 180, x = 300 + Math.cos(a) * 232, y = 178 + Math.sin(a) * 112, s = 0.78 + (y - 66) / 224 * 0.3; el.push({ y, h: `<g class="sv" transform="translate(${(x - 29 * s).toFixed(1)} ${(y - 52 * s).toFixed(1)}) scale(${s.toFixed(3)})">${svytSVG(SPALVOS[i], !!u[i]).replace(/<\/?svg[^>]*>/g, "")}<g transform="translate(29 76)"><rect x="${i === 6 ? -30 : -17}" y="-11" width="${i === 6 ? 60 : 34}" height="20" rx="8" fill="#fff" stroke="#16304a" stroke-width="2"/><text y="4.500" text-anchor="middle" style="font:900 14px 'Trebuchet MS','Segoe UI',sans-serif" fill="#16304a">${salV(i, "dur")}</text></g></g>` }); }
  el.sort((p, q) => p.y - q.y).forEach(e => { h += e.h; });
  h += `<g class="lv" style="transform-origin:300px 190px"><path d="M262 196h80l-12 20h-56z" fill="#e5584d" stroke="#16304a" stroke-width="3" stroke-linejoin="round"/><path d="M258 196h88" stroke="#fff3d6" stroke-width="5" stroke-linecap="round"/><path d="M302 132v62" stroke="#8a5a2e" stroke-width="4" stroke-linecap="round"/><path d="M306 138l34 50h-34z" fill="#fffaf0" stroke="#16304a" stroke-width="2.500" stroke-linejoin="round"/><path d="M298 142l-28 46h28z" fill="#fffaf0" stroke="#16304a" stroke-width="2.500" stroke-linejoin="round"/><path d="M309 168h20l8 12h-28zM282 172h14v8h-19z" fill="#ffb03a"/><path d="M302 132l14-5-14-5z" fill="#e5484d"/><circle cx="286" cy="188" r="7" fill="#c9cfdb" stroke="#16304a" stroke-width="2"/><circle cx="281" cy="182" r="3.500" fill="#f4a6b7" stroke="#16304a" stroke-width="1.500"/><circle cx="291" cy="182" r="3.500" fill="#f4a6b7" stroke="#16304a" stroke-width="1.500"/><path d="M279 183.500h14l-2-5h-10z" fill="#fff" stroke="#16304a" stroke-width="1.500"/></g>`;
  h += n < 12 ? `<g class="dis" transform="translate(492 8) scale(1.05)">${IK.dis().replace(/<\/?svg[^>]*>/g, "")}</g>` : `<g transform="translate(486 14)"><path d="M0 60a46 46 0 0 1 92 0" fill="none" stroke="#e5484d" stroke-width="6"/><path d="M8 60a38 38 0 0 1 76 0" fill="none" stroke="#ffd23f" stroke-width="6"/><path d="M16 60a30 30 0 0 1 60 0" fill="none" stroke="#3f86e0" stroke-width="6"/></g>`;
  return h + `</svg><div class="hz">${n === 12 ? T.svytVisi : fmt(T.svyt, { a: n, b: 12 })}</div>`;
}
const KF = {};
function kortFoto(i, iv){ const k = i + ":" + (iv ? 1 : 0); if(KF[k] == null){ try{ scn(); KF[k] = SC.foto(4, 200, 200, { i, lit: iv }); dydis(); }catch(e){ KF[k] = ""; } } return KF[k] ? `<img src="${KF[k]}" alt="">` : svytSVG(SPALVOS[i], iv); }
function meniu(){
  C = store(); const best = MK.best(GAME), u = uzdegti(), zv = [1, 2, 3, 4, 5, 6].reduce((a, r) => a + (best["r" + r] || 0), 0);
  $("hero").innerHTML = heroSVG(); $("t1").innerHTML = T.h1; $("t2").textContent = T.lead; $("t3").textContent = T.note; $("t4").textContent = T.reisai;
  $("stat").innerHTML = `<div><b>${zv} / 18</b>${T.statZv}</div><div><b>${C.uzd || 0}</b>${T.statUzd}</div><div><b>${C.rek || 0}</b>${T.statRek}</div>`;
  $("ms").innerHTML = T.r.map((e, i) => { const r = i + 1, atr = atrakinta(r), iv = !!C.iv[r], z = best["r" + r] || 0, sv = SVYT[i];
    return `<button type="button" class="mr${atr ? "" : " uz"}${iv ? " iv" : ""}" data-r="${r}"${atr ? "" : " disabled"}><span class="mi">${kortFoto(sv[0], iv)}</span><span><em>${fmt(T.uzdeg, { s: sv.map(p => salV(p, "dur")).join(", ") })}</em><b>${esc(e[0])}</b><span>${atr ? esc(e[1]) : T.uzrakinta}</span><span class="bs"><span class="zv">${"★".repeat(z)}<i>${"★".repeat(3 - z)}</i></span><u>${T.sust}</u></span></span><span class="nr">${atr ? r : `<svg viewBox="0 0 16 16" style="width:16px;height:16px;vertical-align:-2px"><rect x="3" y="7" width="10" height="7" rx="1.500" fill="#4a2a05"/><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="#4a2a05" stroke-width="1.800"/></svg>`}</span></button>`; }).join("");
  $("bIst").textContent = T.istorija; $("bKaip").textContent = T.kaipZaisti; $("bZin").textContent = T.zinynas;
}
$("ms").addEventListener("click", e => { const b = e.target.closest(".mr"); if(!b || b.disabled) return; G.ac(); G.sfx.bakst(); const r = +b.dataset.r; C = store(); if(!C.ist) istorija(() => pradek(r)); else pradek(r); });
/* istorija – trys kadrai, nufotografuoti iš 3D scenos */
const IST = { i: 0, po: null, img: [] };
function istorija(po){ IST.po = po || null; IST.i = 0; scn(); if(!IST.img.length){ try{ SC.dydis(640, 400); IST.img = [1, 2, 3].map(k => SC.foto(k, 640, 400)); }catch(e){ IST.img = ["", "", ""]; } dydis(); }
  $("istX").textContent = T.praleisti; $("ist").hidden = false; istRodyk(); }
function istRodyk(){ const k = T.ist[IST.i], p = $("istP"); $("istI").src = IST.img[IST.i]; $("istZ").textContent = k.z; $("istN").textContent = IST.i + 1; $("istT").textContent = k.t; $("istD").innerHTML = T.ist.map((_, j) => `<i class="${j === IST.i ? "on" : ""}"></i>`).join(""); $("istB").textContent = IST.i < T.ist.length - 1 ? T.toliau : T.pradeti; p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); if(IST.i === 1) G.sfx.disonansas(); else if(IST.i === 2) G.sfx.pergale(0); }
function istGalas(){ $("ist").hidden = true; C = store(); C.ist = 1; MK.set(SAUG, C); const po = IST.po; IST.po = null; if(po) po(); }
$("istB").onclick = () => { G.ac(); G.sfx.bakst(); if(IST.i < T.ist.length - 1){ IST.i++; istRodyk(); } else istGalas(); };
$("istX").onclick = () => { G.sfx.bakst(); istGalas(); };
$("bIst").onclick = () => { G.ac(); G.sfx.bakst(); istorija(); };
$("bKaip").onclick = () => { G.ac(); G.sfx.bakst(); $("kaipT").textContent = T.kaipZaisti; $("kaipL").innerHTML = T.kaip.map(x => `<li>${x}</li>`).join(""); $("kaipB").textContent = T.uzdaryti; $("kaip").hidden = false; };
$("kaipB").onclick = () => { G.sfx.bakst(); $("kaip").hidden = true; };
/* žinynas su penklinėmis ir kvintų rato schema */
function ratasSVG(){ let h = `<svg viewBox="-150 -150 300 300" role="img" aria-label="Kvintų ratas"><circle r="140" fill="#fff8e8" stroke="#c98a1e" stroke-width="5"/><circle r="92" fill="#eef7fc" stroke="#cfe4f1" stroke-width="2"/><circle r="50" fill="#fff" stroke="#cfe4f1" stroke-width="2"/>`;
  for(let i = 0; i < 12; i++){ const a = (i * 30 - 90) * Math.PI / 180, b = (i * 30 - 105) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), n = DURP[i][0].n; h += `<line x1="${(Math.cos(b) * 50).toFixed(1)}" y1="${(Math.sin(b) * 50).toFixed(1)}" x2="${(Math.cos(b) * 140).toFixed(1)}" y2="${(Math.sin(b) * 140).toFixed(1)}" stroke="#e6d2ac" stroke-width="1.500"/><text x="${(c * 117).toFixed(1)}" y="${(s * 117 + 6).toFixed(1)}" text-anchor="middle" style="font:900 ${i === 6 ? 13 : 17}px 'Trebuchet MS','Segoe UI',sans-serif" fill="#16304a">${salV(i, "dur")}</text><text x="${(c * 72).toFixed(1)}" y="${(s * 72 + 5).toFixed(1)}" text-anchor="middle" style="font:800 ${i === 6 ? 11 : 14}px 'Trebuchet MS','Segoe UI',sans-serif" fill="#1f5f9a">${salV(i, "moll")}</text><text x="${(c * 37).toFixed(1)}" y="${(s * 37 + 3.5).toFixed(1)}" text-anchor="middle" style="font:800 9.500px 'Segoe UI',sans-serif" fill="${i === 6 ? "#16304a" : n > 0 ? "#c2410c" : n < 0 ? "#5b3fc4" : "#5d7186"}">${i === 6 ? "6" : n === 0 ? "0" : Math.abs(n)}</text>`; }
  h += `<text y="-6" text-anchor="middle" style="font:800 8.500px 'Segoe UI',sans-serif" fill="#c2410c">${T.zinD}</text><text y="6" text-anchor="middle" style="font:800 8.500px 'Segoe UI',sans-serif" fill="#5b3fc4">${T.zinB}</text>`;
  return h + `</svg>`; }
$("bZin").onclick = () => { G.ac(); G.sfx.bakst(); $("zinT").textContent = T.zinynas; $("zinD").innerHTML = T.zin.map(([h, ps]) => `<h4>${h}</h4>` + ps.map(x => typeof x === "string" ? `<p>${x}</p>` : x.ratas ? `<div class="pvz"><figure class="rt">${ratasSVG()}</figure></div>` : `<div class="pvz">${x.st.map(pvz).join("")}</div>`).join("")).join(""); $("zinD").scrollTop = 0; $("zinB").textContent = T.uzdaryti; $("zin").hidden = false; };
$("zinB").onclick = () => { G.sfx.bakst(); $("zin").hidden = true; };

/* ---------- klaviatūra ---------- */
addEventListener("keydown", e => {
  if(e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, vis = id => !$(id).hidden;
  if(vis("ist")){ if(k === "Enter" || k === " "){ e.preventDefault(); $("istB").click(); } else if(k === "Escape") $("istX").click(); return; }
  if(vis("zin")){ if(k === "Enter" || k === "Escape"){ e.preventDefault(); $("zinB").click(); } return; } if(vis("kaip")){ if(k === "Enter" || k === "Escape"){ e.preventDefault(); $("kaipB").click(); } return; }
  if(!ZAID) return;
  if(vis("isd")){ if(k === "Escape" || k === "Enter"){ e.preventDefault(); $("isN").click(); } return; }
  if(vis("nauj")){ if(k === "Enter" || k === " "){ e.preventDefault(); $("njB").click(); } return; }
  if(vis("fint")){ if(k === "Enter" || k === " "){ e.preventDefault(); $("finB").click(); } return; }
  if(vis("pab")){ if(k === "Enter"){ e.preventDefault(); const b = $("pab").querySelector("[data-a]"); if(b) b.click(); } return; }
  if(k === "Escape"){ $("bIs").click(); return; }
  if(S.st === "rez"){ if(k === "Enter"){ e.preventDefault(); if($("bTol")) $("bTol").click(); } else if(k === " "){ e.preventDefault(); if($("bKl2")) klausyk(); } return; }
  const sala = S.st === "uzd" && S.u.ui === "sala" || S.st === "fin" && S.fz.ui === "sala", vr = S.st === "uzd" && S.u.ui === "var" || S.st === "fin" && S.fz.ui === "var";
  if(vr){ const n = "1234".indexOf(k) >= 0 ? +k - 1 : "abcd".indexOf(k.toLowerCase()); if(n >= 0 && k.length === 1){ const b = $("var").children[n]; if(b){ e.preventDefault(); b.click(); } } else if(k === " " && S.st === "uzd"){ e.preventDefault(); klausyk(); } return; }
  if(sala){ if(k === "ArrowRight" || k === "ArrowLeft" || k === "ArrowUp" || k === "ArrowDown"){ e.preventDefault(); const d = k === "ArrowRight" || k === "ArrowDown" ? 1 : -1; let i = ((S.sel < 0 ? SC.LV.i : S.sel) + d + 12) % 12; if(i === SC.LV.i) i = (i + d + 12) % 12; if(S.st === "fin"){ S.sel = i; helmPiesk(); SC.zymek(i); $("kurB").innerHTML = salosPav(i); } else rink(i); }
    else if(k === "Enter"){ e.preventDefault(); if(S.st === "fin"){ if(S.sel >= 0){ const i = S.sel; S.sel = -1; SC.zymek(null); finAts(i === S.fz.pos, i); } } else $("bPl").click(); } return; }
  if(S.st === "uzd" && S.u.ui === "penkl" && P){ if(k === "ArrowUp" || k === "ArrowDown"){ e.preventDefault(); P.gh = clamp((P.gh == null ? 4 : P.gh) + (k === "ArrowUp" ? 1 : -1), -2, 10); penklPiesk(); } else if(k === "Enter" && P.gh != null){ e.preventDefault(); penklDek(P.gh); } }
});

/* ---------- paleidimas ---------- */
$("app").prepend(MK.top({ title: T.title, grade: 7 })); chKurk(); meniu();
window.KV_DBG = { DBG, get S(){ return S; }, get SC(){ return SC; }, KV, G, store, pradek, kitas, atsakyk, finIvadas, finLaimeta, finPralaimeta, pagauta, iMeniu, meniu, istorija, scn, dydis, rink,
  iveik(n){ const c = store(); for(let r = 1; r <= 6; r++){ if(r <= n){ c.iv[r] = 1; MK.best(GAME, "r" + r, 1); } else delete c.iv[r]; } c.ist = 1; MK.set(SAUG, c); if(SC){ const u = {}; SVYT.forEach((p, i) => { if(i < n) p.forEach(x => { u[x] = 1; }); }); for(let i = 0; i < 12; i++) SC.svyturys(i, !!u[i]); } meniu(); },
  zinomos(){ const c = store(); Object.keys(T.nauja).forEach(k => { c.nauja[k] = 1; }); MK.set(SAUG, c); },
  uzd(id){ const u = KV.uzduotis(id); if(u && S.uzd){ S.uzd[S.i] = u; } return u; } };
