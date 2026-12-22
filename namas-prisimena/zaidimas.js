/* Namas, kuris prisimena – žaidimo eiga: meniu, namo pjūvis, kambariai, užuominos, rezultatai. Vaizdas – scena.js, lentos – pultai.js, taisyklės – galvosukiai.js. */
import { PULTAI } from "./pultai.js";
import { garsas } from "./garsas.js";
const T = window.NP_T, U = T.ui, G = window.NP_G.G, D = window.NP_D, $ = id => document.getElementById(id), esc = MK.esc, sfx = n => MK.sfx[n] && MK.sfx[n]();
const ID = "namas-prisimena", EIGA = "mk-namas-prisimena-eiga";
/* kambariai iš eilės: metai – kuriais įeinama, namuose – kurių metų namo pjūvyje matyti */
const KAMB = [
  { id: "prieskambaris", g: "laikrodis", m: 2026, n: [2026] }, { id: "seklycia", g: "svetimi", m: 1919, n: [1919] }, { id: "kamara", g: "frontai", m: 1919, n: [1919] }, { id: "valgomasis", g: "dauguma", m: 1926, n: [1926] },
  { id: "darbo", g: "planas", m: 1933, n: [1933] }, { id: "svetaine", g: "radijas", m: 1936, n: [1936] }, { id: "vaiku", g: "ziedai", m: 1936, n: [1936] }, { id: "virtuve", g: "kokliai", m: 2026, n: [1936, 2026] }
];
const METAI = [1919, 1926, 1933, 1936, 2026];
/* kambario taškai: p – galvosūkis, d – dokumentas */
const TASK = { frontai: [["stalas", "p"], ["laiskai", "d"]], dauguma: [["stalas", "p"], ["pastabos", "d"]], planas: [["stalas", "p"]], radijas: [["radijas", "p"], ["lapelis", "d"]], ziedai: [["stovas", "p"]], kokliai: [["krosnis", "p"]] };
const eiga = () => Object.assign({ atv: 0, laiskai: [], muz: [], matyti: [] }, MK.get(EIGA, {})), issaugok = e => MK.set(EIGA, e);

let S = null, Z = null, metai = 2026;                       /* Z – vykstantis kambarys */

/* ================= meniu ================= */
function meniu(){
  const e = eiga(), st = MK.best(ID), viso = KAMB.reduce((s, k) => s + (st[k.id] || 0), 0);
  $("men").innerHTML = `<div class="hero"><img src="virselis.jpg" alt="${esc(T.aria)}" width="1200" height="640"><span class="lap">${viso} / ${KAMB.length * 3} ★</span></div>
    <h1>${esc(T.heroA)} <em>${esc(T.heroB)}</em></h1><p class="lead">${esc(T.hero)}</p>
    <button type="button" class="mk-btn didelis" id="bPrad">${esc(e.atv ? T.testi : T.pradeti)}</button>
    <div class="dviese"><section class="dez"><h2>${esc(T.laisko)}</h2><p class="note">${esc(T.laiskoP(e.laiskai.length, KAMB.length))}</p><div class="laiskas">${KAMB.map(k => e.laiskai.includes(k.id) ? `<p>${esc(T.k[k.g].laisk)}</p>` : `<p class="tr" aria-hidden="true"></p>`).join("")}</div></section>
    <section class="dez"><h2>${esc(T.muziejus)}</h2><p class="note">${esc(T.muziejausP(e.muz.length, D.svetimi.length))}</p><div class="muz">${D.svetimi.map(x => e.muz.includes(x.id) ? `<details><summary>${esc(x.v)}</summary><p>${esc(x.t)}</p></details>` : `<span class="tr">?</span>`).join("")}</div></section></div><div id="mok"></div>`;
  $("bPrad").onclick = () => { MK.unlock(); MK.sfx.tap(); pradek(); };
  MK.learn($("mok"), { topics: T.learn });
}

/* ================= paleidimas ================= */
async function pradek(){
  $("men").hidden = true; $("zaid").hidden = false; document.body.style.overflow = "hidden"; if(MK.music) MK.music.stop();
  if(!S){ try{ const m = await import("./scena.js"); S = m.kurk($("cv"), $("zl")); window.__S = S; S.kai.kamb = id => { const i = KAMB.findIndex(k => k.id === id); if(i >= 0){ sfx("tap"); ieik(i); } }; S.kai.taskas = id => Z && Z.taskas(id); S.kai.daiktas = id => Z && Z.v && Z.v.daiktas && Z.rez === "pultas" && Z.v.daiktas(id); S.kai.bakst = (...a) => Z && Z.v && Z.rez === "pultas" && !Z.galas && Z.v.bakst(...a); S.kai.vilk = (...a) => Z && Z.v && Z.rez === "pultas" && !Z.galas && Z.v.vilk && Z.v.vilk(...a); new ResizeObserver(dydziai).observe($("kort")); addEventListener("resize", dydziai); }
    catch(e){ console.error(e); $("zaid").hidden = true; $("men").hidden = false; document.body.style.overflow = ""; $("men").insertAdjacentHTML("afterbegin", `<p class="dez">${esc(U.nera3d)}</p>`); return; } }
  dydziai(null, true); S.veikia(true); const e = eiga(); if(!e.atv) return ieik(0); metai = KAMB[Math.min(e.atv, KAMB.length - 1)].m; namas(metai);
}
function dydziai(_, is){ if(!S || $("zaid").hidden) return; const W = innerWidth, H = innerHeight, k = $("kort").getBoundingClientRect(), hud = $("hud").getBoundingClientRect().height, sonas = matchMedia("(min-aspect-ratio: 11/10)").matches; document.body.classList.toggle("sonas", sonas); const vis = !$("kort").hidden && k.width; const mat = sonas ? { x: 6, y: hud + 4, w: W - 12 - (vis ? k.width + 10 : 0), h: H - hud - 12 } : { x: 4, y: hud + 4, w: W - 8, h: H - hud - 10 - (vis ? k.height + 6 : 0) }; S.dydis(W, H, mat, is !== true); }
function iMeniu(){ baikKamb(); S.veikia(false); $("zaid").hidden = true; $("men").hidden = false; document.body.style.overflow = ""; meniu(); scrollTo(0, 0); if(MK.music) MK.music.start(); }

/* ================= kortelė (apatinis ar šoninis skydelis) ================= */
function kortele(o){ const k = $("kort"); k.hidden = false; k.className = o.cls || ""; k.innerHTML = `${o.t ? `<div class="kt">${o.t}</div>` : ""}${o.h || ""}<div class="kz ${o.zc || ""}" role="status" aria-live="polite">${o.z || ""}</div><div class="kb n${(o.m || []).length}">${(o.m || []).map((q, i) => `<button type="button" class="btn ${q.cls || ""}" data-i="${i}">${esc(q.t)}</button>`).join("")}</div>`;
  k.querySelectorAll("[data-i]").forEach(b => { b.onclick = () => o.m[+b.dataset.i].fn(); }); dydziai(); }
function hud(o){ $("hT").innerHTML = `<b>${esc(o.v)}</b>${o.m ? `<span>${esc(o.m)}</span>` : ""}`; $("bUz").hidden = !o.uz; $("bDok").hidden = !o.dok; }

/* ================= namo pjūvis ir laikrodis ================= */
async function namas(m){
  baikKamb(); metai = m; const e = eiga(), st = MK.best(ID), mg = METAI.filter(y => KAMB.some((k, i) => k.n.includes(y) && i <= e.atv));
  hud({ v: T.title, m: m + " " + U.metai }); kortele({ cls: "namk", t: esc(U.rinkis), h: `<div class="metai" role="group" aria-label="Metai">${METAI.map(y => `<button type="button" data-y="${y}" class="${y === m ? "on" : ""}" ${mg.includes(y) ? "" : "disabled"} aria-pressed="${y === m}">${y === 2026 ? esc(U.dabar) : y}</button>`).join("")}</div><p class="maz">${esc(T.bus)}</p>`, m: [] });
  $("kort").querySelectorAll("[data-y]").forEach(b => { b.onclick = () => { const y = +b.dataset.y; if(y === metai) return; garsas.gongas(1); blyksnis(y); namas(y); }; });
  await S.namas(m, id => { const i = KAMB.findIndex(k => k.id === id && k.n.includes(m)); if(i < 0) return { cls: "be", html: "", gal: false }; const k = KAMB[i], atv = i <= e.atv, t = T.k[k.g]; return { cls: (atv ? "atv" : "uzr") + (i === e.atv && !st[k.id] ? " kitas" : ""), html: `<b>${i + 1}. ${esc(t.v)}</b>${atv ? MK.starRow(st[k.id] || 0, "sm") : `<i class="sp" aria-hidden="true"></i>`}`, gal: atv, aria: `${t.v}. ${t.g}` }; });
}
let blT = 0; function blyksnis(y){ const b = $("blyk"); b.textContent = y; b.className = "on"; clearTimeout(blT); blT = setTimeout(() => { b.className = ""; }, 1100); }

/* ================= kambarys ================= */
function baikKamb(){ if(Z){ if(Z.v && Z.v.stop) Z.v.stop(); garsas.tyla(); Z = null; } uzdaryk(); }
async function ieik(i){
  baikKamb(); const K = KAMB[i], t = T.k[K.g], g = G[K.g], e = eiga(), d = g.gen(K.g === "svetimi" ? { matyti: e.matyti } : undefined), b = g.prad(d);
  const z = Z = { i, K, t, g, d, b, kl: 0, uz: 0, uzN: 0, rez: "iz", m: { t: "", h: "", z: "", zc: "", m: [] }, dokM: false, pr: {} };
  if(K.g === "svetimi"){ e.matyti = [...new Set(e.matyti.concat(d.daiktai.filter(x => x.svet).map(x => x.id)))]; if(e.matyti.length >= D.svetimi.length - 2) e.matyti = d.daiktai.filter(x => x.svet).map(x => x.id); issaugok(e); }
  const gyvas = () => Z === z;
  const c = { S, G: g, d, b, T: t, U, sfx, garsas, pak: 0, dokNr: 1, laukti: s => S.laukti(s),
    tikslas(h){ z.m.t = h; rodyk(); }, turinys(h){ z.m.h = h; rodyk(); }, mygt(m){ z.m.m = m; rodyk(); }, zin(h, cl){ z.m.z = h; z.m.zc = cl || ""; rodyk(); },
    klaida(h){ z.kl++; sfx("bad"); z.m.z = h; z.m.zc = "bad"; rodyk(); }, papKl(n){ z.kl += n; }, rado(id){ const q = eiga(); if(!q.muz.includes(id)){ q.muz.push(id); issaugok(q); } }, baigta(){ baigta(z); } };
  z.c = c; let pakB = 0; const rodyk = () => { if(!gyvas()) return; if(c.pak !== pakB){ pakB = c.pak; z.uzN = 0; } if(z.rez === "pultas") kortele(Object.assign({ cls: "pult" }, z.m)); };
  z.rodyk = rodyk; hud({ v: t.v, m: K.g === "kokliai" ? "1936 · " + U.dabar : K.m === 2026 ? U.dabar : K.m + " " + U.metai, uz: false, dok: false }); if(K.m !== 2026 || K.g === "kokliai") blyksnis(K.m);
  kortele({ cls: "iz", t: `<span class="nr">${i + 1}</span> ${esc(t.g)}`, h: `<p>${esc(t.iz)}</p>`, m: [{ t: U.toliau, fn: () => { MK.sfx.tap(); z.rez = "kamb"; if(K.g === "svetimi"){ z.rez = "pultas"; rodyk(); hudK(); } else kambR(); } }] });
  z.v = PULTAI[K.g](c); await S.kambarys(K.id, K.m, .9, d); if(!gyvas()) return;
  if(K.g !== "laikrodis") z.v.start();
  z.taskas = id => { if(id.startsWith("d:")) return z.v.daiktas(id.slice(2)); sfx("tap"); if(K.g === "laikrodis") return priesk(z, id); const q = TASK[K.g].find(x => x[0] === id); if(q[1] === "d"){ dok(z); } else iPulta(z); };
}
const hudK = () => { const z = Z; $("bUz").hidden = false; $("bUz").classList.toggle("tuscias", z.uzN >= 3); $("bDok").hidden = !z.t.dok || z.K.g === "planas" || (z.K.g === "laikrodis" && !z.pr.nuotrauka); $("bDok").classList.toggle("nauj", !z.dokM); };
/* bendras kambario vaizdas su šviečiančiais taškais */
function kambR(txt){ const z = Z; if(!z) return; z.rez = "kamb"; hudK(); const K = S.K.taskai; let s;
  if(z.K.g === "laikrodis") s = ["paltas", "deze", "lagaminas", "laikrodis", "nuotrauka"]; else s = TASK[z.K.g].map(q => q[0]);
  S.taskai(s.map(id => Object.assign({ id, v: z.t.g }, K[id]))); if(!z.pans){ z.pans = 1; const p = K[z.K.g === "laikrodis" ? "laikrodis" : s[0]], v = S._b().vis; if(v > .1) S.panT_(p.x / v * .9); } S.artink("kamb", .8);
  const tik = z.K.g === "laikrodis" ? (z.pr.raktas ? z.t.t2 : z.t.t1) : typeof z.t.t === "string" ? z.t.t : z.t.t[z.c.pak] || z.t.t[0]; kortele({ cls: "kambk", t: esc(tik), z: esc(txt || U.apziurek), m: [] }); }
async function iPulta(z){ if(z.K.g !== "laikrodis" && z.t.dok && !z.dokM && z.K.g !== "planas") $("bDok").classList.add("nauj"); S.beTasku(); z.rez = "pultas"; hudK(); z.rodyk(); await S.artink("pultas", 1.0); }

/* 1 kambarys: raktas, durelės, nuotrauka */
async function priesk(z, id){
  const t = z.t; S.beTasku(); z.rez = "tsk"; const atg = { t: U.atgal, cls: "alt", fn: () => { sfx("tap"); kambR(); } };
  if(id === "laikrodis"){ if(!z.pr.raktas){ kortele({ t: esc(t.g), z: esc(t.uzrakinta), m: [atg] }); return S.artink("laikrodis", .8); }
    if(!z.pr.atrak){ z.pr.atrak = true; await S.artink("laikrodis", .8); if(Z !== z) return; garsas.trekst(); const du = S.K.dalys.durys; await S.anim(.9, u => { du.rotation.y = -2.1 * (u * u * (3 - 2 * u)); }); if(Z !== z) return; z.v.start(); garsas.gongas(1); } return iPulta(z); }
  S.artink(id, .8);
  if(id === "paltas"){ if(z.pr.raktas) return kortele({ t: t.g, z: esc(t.raktas), m: [atg] }); return kortele({ t: esc(t.paltas), m: [{ t: "Paimti", fn: () => { z.pr.raktas = true; MK.sfx.good(); kortele({ t: esc(t.raktas), zc: "ok", z: esc(t.t2), m: [Object.assign({}, atg, { cls: "" })] }); } }, atg] }); }
  if(id === "nuotrauka"){ return kortele({ t: esc(t.nuotrauka), m: [{ t: "Apversti", fn: () => { z.pr.nuotrauka = true; sfx("tap"); hudK(); dok(z); } }, atg] }); }
  kortele({ t: esc(id === "deze" ? t.skrynute : t.lagaminas), m: [atg] });
}

/* ================= langeliai: dokumentas, užuomina ================= */
function uzdaryk(){ $("lang").hidden = true; $("lang").innerHTML = ""; }
function langas(html, cls){ const l = $("lang"); l.className = cls || ""; l.innerHTML = `<div class="lap" role="dialog" aria-modal="true">${html}</div>`; l.hidden = false; const b = l.querySelector("button"); if(b) b.focus({ preventScroll: true }); return l; }
function dok(z){ z.dokM = true; hudK(); const t = z.t, d = z.d; let h;
  if(z.K.g === "laikrodis") h = `<h3>${esc(t.dok)}</h3><p class="rs">${esc(t.uz[d.uz])}</p>`;
  else if(z.K.g === "frontai") h = `<h3>${esc(t.dok)}</h3>${d.laiskai.map(l => `<p class="rs">${esc(t.laiskai[l.p][l.v])}</p>`).join("")}`;
  else if(z.K.g === "dauguma") h = `<h3>${esc(z.c.dokNr === 2 ? t.dok2 : t.dok)}</h3><ul>${(z.c.dokNr === 2 ? t.dok2T : t.dokT).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  else h = `<h3>${esc(t.dok)}</h3><p class="rs">${esc(t.uz(t.mk[d.kair], t.mk[d.des], d.arciau === "vidury" ? "" : t.mk[d.arciau]))}</p><p class="rs">${esc(t.uz2)}</p>`;
  langas(`${h}<button type="button" class="btn" id="lU">${esc(U.supratau)}</button>`, "pop"); $("lU").onclick = () => { sfx("tap"); uzdaryk(); if(z.rez === "tsk") kambR(); }; }
function uzuomina(){ const z = Z; if(!z || z.galas) return; const vis = z.v.padeda ? z.v.padeda() : z.t.padeda; sfx("tap"); if(z.uzN >= 3){ langas(`<h3>${esc(U.uzuomina)}</h3>${vis.map(x => `<p>${esc(x)}</p>`).join("")}<p class="maz">${esc(U.uzDaugiau)}</p><button type="button" class="btn" id="lU">${esc(U.supratau)}</button>`); $("lU").onclick = uzdaryk; return; }
  langas(`<h3>${esc(U.uzuomina)} ${z.uzN + 1} / 3</h3>${vis.slice(0, z.uzN).map(x => `<p class="maz">${esc(x)}</p>`).join("")}<p>${esc(U.uzKlaus)}</p><div class="eil"><button type="button" class="btn" id="lT">${esc(U.taip)}</button><button type="button" class="btn alt" id="lN">${esc(U.ne)}</button></div>`);
  $("lN").onclick = () => { sfx("tap"); uzdaryk(); }; $("lT").onclick = () => { sfx("tap"); z.uzN++; z.uz++; const n = z.uzN; hudK(); langas(`<h3>${esc(U.uzuomina)} ${n} / 3</h3><p class="did">${esc(vis[n - 1])}</p><button type="button" class="btn" id="lU">${esc(U.supratau)}</button>`); $("lU").onclick = () => { sfx("tap"); uzdaryk(); if(n === 3 && z.rez !== "pultas" && z.K.g !== "laikrodis") iPulta(z).then(() => { if(Z === z) z.v.uz(n); }); else if(z.rez === "pultas") z.v.uz(n); }; };
}

/* ================= kambarys įveiktas ================= */
async function baigta(z){
  if(z.galas) return; z.galas = true; const sv = window.NP_G.zvaigzdes(z.kl, z.uz), e = eiga(), nauj = !e.laiskai.includes(z.K.id); MK.best(ID, z.K.id, sv); if(nauj) e.laiskai.push(z.K.id); e.atv = Math.max(e.atv, Math.min(KAMB.length, z.i + 1)); issaugok(e);
  $("bUz").hidden = $("bDok").hidden = true; z.m.m = []; z.m.z = `<b>${esc(U.teisingai)}</b>`; z.m.zc = "ok"; z.rodyk(); MK.sfx.win(); if(S.P){ const p = S.P.g.localToWorld(S.P.g.position.clone().set(S.P.cx, S.P.cy, 3)); S.kibirkstys(p); } if(z.K.g === "laikrodis") garsas.gongas(3);
  await S.laukti(1.5); if(Z !== z) return; S.apziura(null); S.artink("kamb", 1.1); kortele({ cls: "kambk", t: esc(U.namoSl), m: [] }); await S.laukti(1.0); if(Z !== z) return;
  const kitas = z.i + 1 < KAMB.length; langas(`<div class="zv">${MK.starRow(sv, "big")}</div><h3 class="c">${esc(z.t.g)}</h3>${MK.why({ ok: true, head: esc(U.namoSl), body: z.t.why.body, more: z.t.why.more, sum: "Plačiau" })}<div class="lskas"><b>${esc(U.laiskas)}</b><p>${esc(z.t.laisk)}</p></div>
    <div class="eil">${kitas ? `<button type="button" class="btn" id="lK">${esc(U.kitas)}</button>` : ""}<button type="button" class="btn alt" id="lH">${esc(U.visi)}</button><button type="button" class="btn alt" id="lA">${esc(U.kartoti)}</button></div>`, "rez");
  $("lang").querySelectorAll(".mk-srow.big .mk-star").forEach((s, i) => { if(i < sv) setTimeout(() => { s.classList.add("show"); MK.sfx.star(i); }, 250 + i * 280); }); if(sv === 3) MK.confetti(30);
  if(kitas) $("lK").onclick = () => { sfx("tap"); uzdaryk(); const m = KAMB[z.i + 1].m; if(m !== z.K.m) garsas.gongas(1); ieik(z.i + 1); };
  $("lH").onclick = () => { sfx("tap"); uzdaryk(); namas(kitas ? KAMB[z.i + 1].n[0] : 1936); }; $("lA").onclick = () => { sfx("tap"); uzdaryk(); ieik(z.i); };
}

/* ================= valdymas ================= */
function atgal(){ sfx("tap"); if(!$("lang").hidden && !$("lang").classList.contains("rez")) return uzdaryk(); if(!Z) return iMeniu(); if(Z.galas) return; if(Z.rez === "tsk") return kambR(); if(Z.rez === "pultas" && Z.K.g !== "svetimi") return kambR(); namas(KAMB[Z.i].n[0]); }
$("bAtg").onclick = atgal; $("bUz").onclick = uzuomina; $("bDok").onclick = () => { if(Z){ sfx("tap"); dok(Z); } };
$("bAtg").setAttribute("aria-label", U.atgal); $("bUz").setAttribute("aria-label", U.uzuomina); $("bUz").querySelector("span").textContent = U.uzuomina; $("bDok").setAttribute("aria-label", U.uzrasai); $("bDok").querySelector("span").textContent = U.uzrasai;
addEventListener("keydown", e => { if($("zaid").hidden) return; if(e.key === "Escape"){ e.preventDefault(); atgal(); return; } if(!$("lang").hidden) return; if(Z && Z.rez === "pultas" && Z.v.klav && !Z.galas && Z.v.klav(e.key)){ e.preventDefault(); return; } if(Z && Z.rez === "kamb" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) S.panT_(S._b().pan + (e.key === "ArrowLeft" ? -.5 : .5)); });
document.addEventListener("visibilitychange", () => { if(S && !$("zaid").hidden) S.veikia(!document.hidden); });
$("app").prepend(MK.top({ title: T.title, grade: 10 })); meniu();
window.__Z = () => Z; window.__eik = { ieik, namas, KAMB };
