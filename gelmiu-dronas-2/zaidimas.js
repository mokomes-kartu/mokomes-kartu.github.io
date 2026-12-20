/* Gelmių dronas – žaidimo eiga: meniu, užduočių kortelė, valdymas (pirštu, pele, klaviatūra), taškai, radiniai, finalas.
   Užduotys – uzduotys.js (window.GD_U), tekstai – tekstai.lt.js (window.MK_T), vaizdas – scena.js.
   Pažanga ta pati kaip senojoje versijoje: MK.best("gelmiu-dronas", "l1"…"l6") ir „mk-gelmiu-dronas-radiniai“. */
import { kurk } from "./scena.js";
const T = window.MK_T, U = window.GD_U, GAME = "gelmiu-dronas", GRADES = [6];
const $ = id => document.getElementById(id), f = T.f, p = T.p;
U.atmintis = { get: MK.get, set: MK.set };
const menu = $("menu"), zaid = $("zaid"), kort = $("kort"), app = $("app"), cv = $("cv");
const saved = MK.get("mokomeskartu-klase", 0), KEY = "mk-" + GAME + "-radiniai", TH = [3, 8, 15, 24, 35, 48, 63, 80, 100, 125];
const LEVELS = T.levels.map((l, i) => ({ id: "l" + (i + 1), name: l[0], sub: l[1] }));
const solved = () => MK.get(KEY, 0), gotN = n => TH.filter(t => n >= t).length;
app.prepend(MK.top({ title: T.title, grade: GRADES.includes(saved) ? saved : GRADES[0] }));
$("heroH").innerHTML = `${T.heroA} <em>${T.heroB}</em>`; $("heroP").textContent = T.hero; $("ptsL").textContent = T.pts;

let S = null;
try{ S = kurk(cv, $("zl")); }catch(e){ console.warn(e); }

/* ================= meniu ================= */
const FOTO = {};                                       /* laikini meniu paveikslėliai iš scenos (vėliau – iš anksto nupiešti failai) */
function fotoEile(){
  if(!S) return; const eile = [["h", 0, 960, 440]].concat([0, 1, 2, 3, 4, 5].map(i => ["l" + i, i, 240, 210])).filter(x => !FOTO[x[0]]);
  const kitas = () => { if(!eile.length || !menu.isConnected || menu.hidden) return; const [k, i, w, h] = eile.shift();
    try{ FOTO[k] = S.foto(i, w, h).url; }catch(e){ FOTO[k] = ""; } dekFoto(); setTimeout(kitas, 30); };
  setTimeout(kitas, 60);
}
function dekFoto(){
  if(FOTO.h) $("heroArt").innerHTML = `<img src="${FOTO.h}" alt="">`;
  document.querySelectorAll(".mk-lvl").forEach((b, i) => { const a = b.querySelector(".mk-lvl-art"); if(FOTO["l" + i] && a && !a.querySelector("img")) a.innerHTML = `<img src="${FOTO["l" + i]}" alt="">`; });
}
function renderCol(prev){
  const n = solved(), got = gotN(n), rank = T.ranks[got >= 10 ? 4 : got >= 8 ? 3 : got >= 5 ? 2 : got >= 2 ? 1 : 0];
  $("col").innerHTML = `<h2>${T.colH}</h2><p>${T.colP(n, got, TH.length, rank, got < TH.length ? TH[got] - n : 0)}</p>
    <div class="finds">${T.finds.map((s, i) => `<div class="find${i < got ? (prev != null && i >= prev ? " new" : "") : " off"}"><i class="fi f${i}"></i><small>${i < got ? s : "?"}</small></div>`).join("")}</div>`;
}
function showMenu(prev){
  eiga++; if(S) S.veikia(false); zaid.hidden = true; menu.hidden = false; document.body.classList.remove("zaidzia");
  renderCol(prev);
  MK.levels($("levels"), { game: GAME, levels: LEVELS.map((l, i) => Object.assign({ art: FOTO["l" + i] ? `<img src="${FOTO["l" + i]}" alt="">` : "" }, l)), onPick: start });
  MK.learn($("learn"), { topics: T.learn, onPlay: start });
  dekFoto(); fotoEile(); window.scrollTo(0, 0);
}

/* ================= išdėstymas: matomas scenos plotas (be HUD ir kortelės) ================= */
const sone = matchMedia("(min-width: 820px) and (min-aspect-ratio: 1/1)");
function isdestyk(){
  if(!S || zaid.hidden) return;
  /* kortelės vieta – pagal išdėstymą (offset*), o ne pagal ekraną: ji gali dar slinkti (transform) */
  const W = zaid.clientWidth, H = zaid.clientHeight, hud = $("hud"), hb = hud.offsetTop + hud.offsetHeight, slep = kort.classList.contains("sl");
  let mat;
  if(sone.matches && !slep) mat = { x: 0, y: hb, w: Math.max(50, kort.offsetLeft - 8), h: H - hb };
  else mat = { x: 0, y: hb, w: W, h: Math.max(60, (slep ? H : kort.offsetTop - 4) - hb) };
  S.dydis(W, H, mat);
}
addEventListener("resize", () => isdestyk());
if(window.ResizeObserver) new ResizeObserver(() => isdestyk()).observe(kort);
sone.addEventListener && sone.addEventListener("change", () => isdestyk());

/* ================= žaidimas ================= */
let L = 0, tasks = [], ti = 0, cur = null, okN = 0, pts = 0, dots = null, got0 = 0, eiga = 0, ctl = null;
async function start(i){
  if(!S){ alert(T.ui.nera3d); return; }
  const tok = ++eiga; L = i; tasks = U.lygis(i); ti = 0; okN = 0; pts = 0; got0 = gotN(solved());
  document.querySelectorAll(".mk-ov").forEach(o => o.remove());
  menu.hidden = true; zaid.hidden = false; document.body.classList.add("zaidzia"); $("isd").hidden = true;
  $("hkV").textContent = T.vietos[i]; $("hkL").textContent = T.levels[i][0]; $("pts").textContent = 0;
  dots = MK.dots($("dots"), tasks.length);
  kort.className = "sl"; kort.innerHTML = ""; ctl = null;
  isdestyk(); S.veikia(true); await S.vieta(i); isdestyk();
  pranesk(T.ui.tikslas, 2600);
  await S.kilk(); if(tok !== eiga) return;
  show();
}
function award(n){ if(n){ pts += n; const c = $("ptsChip"); $("pts").textContent = pts; c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); } }
function first(ok){ dots.mark(ti, ok); if(ok){ okN++; MK.set(KEY, solved() + 1); } }
function pranesk(s, ms){ const m = $("msg"); m.textContent = s; m.classList.remove("r"); void m.offsetWidth; m.classList.add("r"); m.style.animationDuration = (ms || 1800) + "ms"; }
function note(cls, s){ const n = $("note"); if(!n) return; n.className = "note " + (cls || ""); n.innerHTML = s; }
function addWhy(ok, w, ans){ const d = document.createElement("div"); d.innerHTML = MK.why({ ok, head: ok ? MK.praise() : (ans ? T.bad(ans) : T.badPlain), body: w.body, more: w.more, sum: T.rule, open: !ok }); $("flow").appendChild(d.firstElementChild); }
function nextBtn(){
  const go = document.createElement("button"); go.type = "button"; go.className = "mk-btn nx"; go.id = "next"; go.textContent = ti < tasks.length - 1 ? T.next : T.finish;
  go.onclick = () => { MK.sfx.tap(); ti++; ti < tasks.length ? show() : finish(); };
  $("flow").appendChild(go); ctl = { next: go };
  setTimeout(() => { go.scrollIntoView({ behavior: "smooth", block: "nearest" }); isdestyk(); }, 60);
}
function close(ok, tries, why, ans){
  first(ok && tries === 1); if(ok){ award(tries === 1 ? 10 : 5); MK.sfx.good(); } else MK.sfx.bad();
  addWhy(ok, why, ok ? "" : ans); nextBtn();
}
const sceneFor = c => {
  if(c.type === "tap") return S.linija({ R: c.R || 10, drone: c.drone });
  if(c.type === "grid") return S.tinklas({ drone: c.drone || null });
  if(c.type === "order") return S.linija({ R: 12 });
  if(c.type === "route") return S.linija({ R: c.R, drone: c.S, target: c.T, haz: c.haz });
  if(c.fig && c.fig.line) return S.linija({ R: c.fig.line.R, drone: c.fig.line.drone, target: c.fig.line.target });
  if(c.fig && c.fig.grid) return S.tinklas({ pts: c.fig.grid.pts });
  return S.linija({ R: 10 });
};
function show(){
  const tok = eiga; cur = tasks[ti]; dots.cur(ti); ctl = null;
  kort.className = ""; kort.scrollTop = 0;
  const head = `<div class="kh"><span class="kq">${T.ui.uzd(ti + 1, tasks.length)}</span></div><p class="kt">${cur.text}</p>`;
  ({ tap: cardTap, choice: cardChoice, order: cardOrder, route: cardRoute, grid: cardGrid })[cur.type](head, tok);
  isdestyk();
}
/* paruošta, kai scena baigė rodyti užduoties pradžią */
function ready(tok, fn){ return sceneFor(cur).then(() => { if(tok === eiga && fn) fn(); }); }

/* ---------- skaičių tiesė: pasirinkti padalą ---------- */
function cardTap(head, tok){
  const c = cur, Rg = c.R || 10; let sel = null, tries = 0, done = false, busy = true;
  kort.innerHTML = head + `<div class="selr"><button type="button" class="nud" id="dnB" aria-label="${T.ui.zemyn}">▼</button><div class="selv" id="selv">${T.selNone}</div><button type="button" class="nud" id="upB" aria-label="${T.ui.aukstyn}">▲</button></div>
    <p class="note" id="note" role="status" aria-live="polite">&nbsp;</p><button type="button" class="mk-btn bigbtn" id="goB" disabled>${T.fly}</button><div id="flow"></div>`;
  const setSel = n => { sel = n; S.pasirink(n); $("goB").disabled = n == null || busy; $("selv").innerHTML = n == null ? T.selNone : T.sel(`<b>${f(n)}</b>`); };
  const nud = d => { if(done || busy) return; MK.unlock(); const base = sel != null ? sel : (S._busena().dronas != null && typeof S._busena().dronas === "number" ? S._busena().dronas : 0); const n = Math.max(-Rg, Math.min(Rg, base + d)); if(n !== sel){ MK.sfx.tap(); setSel(n); } };
  $("upB").onclick = () => nud(1); $("dnB").onclick = () => nud(-1);
  const fly = async () => {
    if(done || busy || sel == null) return; MK.unlock(); busy = true; tries++; const n = sel; setSel(null); $("goB").disabled = true; note("", "&nbsp;"); MK.sfx.whoosh();
    await S.skrisk(n); if(tok !== eiga) return;
    if(n === c.ans){ done = true; S.juosta(n, true); if(c.marks) S.zymes(c.marks); $("goB").hidden = true; $("selv").parentNode.hidden = true; note("good", "&nbsp;"); S.dziaugsmas(); close(true, tries, c.why); }
    else if(tries < 2){ S.juosta(n, false); MK.sfx.bad(); S.liudesys(); note("warn", T.again); await MK.wait(650); if(tok !== eiga) return; await S.skrisk(c.drone); if(tok !== eiga) return; busy = false; setSel(null); }
    else { done = true; S.juosta(n, false); S.liudesys(); await MK.wait(400); if(tok !== eiga) return; await S.skrisk(c.ans); if(tok !== eiga) return; S.juosta(c.ans, true); if(c.marks) S.zymes(c.marks);
      $("goB").hidden = true; $("selv").parentNode.hidden = true; note("", "&nbsp;"); close(false, tries, c.why, f(c.ans)); }
  };
  $("goB").onclick = fly;
  ctl = { pick: v => { if(done || busy || typeof v !== "number") return; if(v !== sel){ MK.sfx.tap(); setSel(v); } }, key: k => { if(k === "ArrowUp") nud(1); else if(k === "ArrowDown") nud(-1); else if(k === "Enter") fly(); } };
  ready(tok, () => { busy = false; setSel(sel); });
}
/* ---------- koordinačių plokštuma: pažymėti tašką ---------- */
function cardGrid(head, tok){
  const c = cur, start0 = c.drone || [0, 0]; let sel = null, tries = 0, done = false, busy = true;
  kort.innerHTML = head + `<div class="selr"><div class="selv" id="selv">${T.selPtNone}</div></div>
    <p class="note" id="note" role="status" aria-live="polite">&nbsp;</p><button type="button" class="mk-btn bigbtn" id="goB" disabled>${T.mark}</button><div id="flow"></div>`;
  const setSel = q => { sel = q; S.pasirink(q); $("goB").disabled = !q || busy; $("selv").innerHTML = q ? T.selPt(q[0], q[1]) : T.selPtNone; };
  const mark = async () => {
    if(done || busy || !sel) return; MK.unlock(); busy = true; tries++; const q = sel, ok = U.tinka.grid(c, q); setSel(null); $("goB").disabled = true; MK.sfx.whoosh();
    await S.skrisk(q); if(tok !== eiga) return;
    if(ok){ done = true; S.ziedas(q, true); $("goB").hidden = true; $("selv").parentNode.hidden = true; note("good", "&nbsp;"); S.dziaugsmas(); close(true, tries, c.why); }
    else if(tries < 2){ S.ziedas(q, false); MK.sfx.bad(); S.liudesys(); note("warn", T.againPt); await MK.wait(600); if(tok !== eiga) return; await S.skrisk(start0); if(tok !== eiga) return; busy = false; setSel(null); }
    else { done = true; S.ziedas(q, false); S.ziedas(c.ans, true); await MK.wait(350); if(tok !== eiga) return; await S.skrisk(c.ans); if(tok !== eiga) return;
      $("goB").hidden = true; $("selv").parentNode.hidden = true; note("", "&nbsp;"); close(false, tries, c.why, T.pt(c.ans[0], c.ans[1])); }
  };
  $("goB").onclick = mark;
  const mv = (dx, dy) => { if(done || busy) return; MK.unlock(); const b = sel || start0, q = [Math.max(-5, Math.min(5, b[0] + dx)), Math.max(-5, Math.min(5, b[1] + dy))]; MK.sfx.tap(); setSel(q); };
  ctl = { pick: v => { if(done || busy || !Array.isArray(v)) return; if(!sel || v[0] !== sel[0] || v[1] !== sel[1]){ MK.sfx.tap(); setSel(v); } },
    key: k => { if(k === "ArrowUp") mv(0, 1); else if(k === "ArrowDown") mv(0, -1); else if(k === "ArrowLeft") mv(-1, 0); else if(k === "ArrowRight") mv(1, 0); else if(k === "Enter") mark(); } };
  ready(tok, () => { busy = false; setSel(sel); });
}
/* ---------- pasirinkimas ---------- */
function cardChoice(head, tok){
  const c = cur; let done = false;
  kort.innerHTML = head + `<div class="ans${c.two ? " two" : ""}" id="ans">${c.opts.map((o, i) => `<button type="button" class="a" data-i="${i}"><u>${i + 1}</u>${o}</button>`).join("")}</div><div id="flow"></div>`;
  const pick = async i => {
    const ans = $("ans"); if(done) return; done = true; ans.classList.add("done"); MK.unlock(); const ok = U.tinka.choice(c, i);
    ans.children[i].classList.add(ok ? "ok" : "no"); if(!ok) ans.children[c.right].classList.add("ok");
    close(ok, 1, c.why, c.ans);
    if(c.after && c.after.line){ await S.linija({ R: c.after.line.R }); if(tok !== eiga) return; S.zymes(c.after.line.marks, { krenta: true }); }
    if(c.after && c.after.grid) c.after.grid.pts.forEach(q => S.taskas(q));
    if(c.fly != null){ MK.sfx.whoosh(); await S.skrisk(c.fly); if(tok !== eiga) return; }
    if(ok) S.dziaugsmas(); else S.liudesys();
  };
  $("ans").onclick = e => { const b = e.target.closest(".a"); if(b) pick(+b.dataset.i); };
  ctl = { key: k => { const i = "12345".indexOf(k); if(i >= 0 && i < c.opts.length) pick(i); } };
  ready(tok);
}
/* ---------- rikiavimas ---------- */
function cardOrder(head, tok){
  const c = cur, n = c.nums.length; let seq = [], tries = 0, done = false;
  kort.innerHTML = head + `<div class="pool" id="pool"></div><div class="seq" id="seq"></div>
    <p class="note" id="note" role="status" aria-live="polite">&nbsp;</p><button type="button" class="mk-btn bigbtn" id="goB" disabled>${T.check}</button><div id="flow"></div>`;
  const draw = res => {
    $("pool").innerHTML = c.nums.map((v, i) => seq.includes(i) ? "" : `<button type="button" class="nb" data-i="${i}">${f(v)}</button>`).join("");
    $("seq").innerHTML = seq.length ? seq.map((i, k) => (k ? `<span class="lt">${c.asc ? "&lt;" : ">"}</span>` : "") + `<button type="button" class="nb${res ? (c.nums[i] === c.sorted[k] ? " ok" : " no") : ""}" data-k="${k}">${f(c.nums[i])}</button>`).join("") : `<em>${T.ordHint}</em>`;
    $("goB").disabled = seq.length < n || done;
  };
  draw();
  const add = i => { if(done || seq.includes(i)) return; MK.unlock(); MK.sfx.tap(); seq.push(i); draw(); };
  $("pool").onclick = e => { const b = e.target.closest(".nb"); if(b) add(+b.dataset.i); };
  $("seq").onclick = e => { const b = e.target.closest(".nb"); if(!b || done) return; MK.sfx.tap(); seq.splice(+b.dataset.k, 1); draw(); };
  const check = () => {
    if(done || seq.length < n) return; MK.unlock(); tries++; const ok = U.tinka.order(c, seq);
    if(ok || tries >= 2){ done = true; draw(true); $("goB").hidden = true; note("", "&nbsp;"); close(ok, tries, c.why, c.sorted.map(f).join(c.asc ? " &lt; " : " > "));
      S.zymes(c.nums.map(v => ({ n: v, k: "num" })), { krenta: true }); if(ok) S.dziaugsmas(); else S.liudesys(); }
    else { draw(true); MK.sfx.bad(); note("warn", T.againOrd); setTimeout(() => { if(!done && tok === eiga){ seq = []; draw(); } }, 1100); }
  };
  $("goB").onclick = check;
  ctl = { key: k => { if(k === "Enter") check(); else if(k === "Backspace"){ if(seq.length && !done){ seq.pop(); draw(); } } else { const i = "123456".indexOf(k); const left = c.nums.map((v, j) => j).filter(j => !seq.includes(j)); if(i >= 0 && i < left.length) add(left[i]); } } };
  ready(tok);
}
/* ---------- maršrutas kortelėmis ---------- */
function cardRoute(head, tok){
  const c = cur; let pos = c.S, used = [], tries = 0, done = false, busy = true, log = [];
  kort.innerHTML = head + `<div class="bar"><span>${T.cards}</span><span class="fuel" id="fuel"></span></div><div class="cards" id="cards"></div><div class="log" id="log"></div>
    <p class="note" id="note" role="status" aria-live="polite">&nbsp;</p><button type="button" class="mk-btn ghost rst" id="rstB" hidden>${T.resetBtn}</button><div id="flow"></div>`;
  const draw = sol => {
    $("rstB").hidden = done || !used.length;
    $("cards").innerHTML = c.cards.map((o, i) => `<button type="button" class="cd${used.includes(i) ? " used" : ""}${sol && c.sol.includes(i) ? " sol" : ""}" data-i="${i}">${U.opL(o)}</button>`).join("");
    $("fuel").innerHTML = T.fuel + ": " + Array.from({ length: c.M }, (_, i) => `<i${i < c.M - used.length ? "" : ' class="e"'}></i>`).join("");
    $("log").innerHTML = log.length ? log.map(s => `<span>${s}</span>`).join("") : T.logEmpty;
  };
  const step = async i => { const o = c.cards[i], nx = U.ap(pos, o); used.push(i); log.push(`${f(pos)} ${U.opL(o)} = ${f(nx)}`); draw(); MK.sfx.whoosh(); await S.skrisk(nx); pos = nx; };
  const fail = async msg => {
    tries++; MK.sfx.bad();
    if(tries >= 3){
      done = true; note("warn", msg + " " + T.failEnd); await MK.wait(1100); if(tok !== eiga) return; used = []; log = []; pos = c.S; draw(); await S.skrisk(c.S);
      for(const i of c.sol){ if(tok !== eiga) return; await step(i); }
      if(tok !== eiga) return; draw(true); first(false); MK.sfx.bad(); addWhy(false, { body: T.wRoute(log), more: T.wRouteMore[c.lv] }); nextBtn();
    } else { note("warn", msg + T.retry(3 - tries)); await MK.wait(1300); if(tok !== eiga) return; used = []; log = []; pos = c.S; draw(); await S.skrisk(c.S); if(tok !== eiga) return; busy = false; }
  };
  draw();
  const play = async i => {
    if(done || busy || used.includes(i)) return; MK.unlock();
    const z = U.zingsnis(c, pos, used, i);
    if(z.klaida === "nesidalija"){ MK.sfx.bad(); return note("warn", T.notDiv(f(pos), p(z.o.v))); }
    if(z.klaida === "uz"){ MK.sfx.bad(); return note("warn", T.outOf); }
    busy = true; note("", "&nbsp;"); await step(i); if(tok !== eiga) return;
    if(z.pabaiga === "pasiekta"){ done = true; first(tries === 0); award([10, 6, 3][tries]); MK.sfx.good(); note("good", T.win); draw(); S.dziaugsmas();
      addWhy(true, { body: T.wRoute(log), more: T.wRouteMore[c.lv] }); nextBtn(); }
    else if(z.pabaiga === "pavojus"){ await S.smugis(); if(tok !== eiga) return; await fail(T.hitHaz(f(pos))); }
    else if(z.pabaiga === "kuras") await fail(T.noFuel);
    else if(z.pabaiga === "aklavietė") await fail(T.dead);
    else busy = false;
  };
  $("cards").onclick = e => { const b = e.target.closest(".cd"); if(b) play(+b.dataset.i); };
  $("rstB").onclick = () => { if(done || busy || !used.length) return; busy = true; fail(T.gaveUp); };
  ctl = { key: k => { const i = "123456".indexOf(k); if(i >= 0 && i < c.cards.length) play(i); } };
  ready(tok, () => { busy = false; });
}

/* ---------- lygio pabaiga: radinių kapsulės iškėlimas ---------- */
async function finish(){
  const tok = eiga, total = tasks.length, stars = MK.starsFor(okN, total); MK.best(GAME, LEVELS[L].id, stars);
  const g1 = gotN(solved()), gain = T.finds.slice(got0, g1);
  kort.className = "sl"; ctl = { fin: true }; isdestyk(); pranesk(T.ui.finalas, 3200);
  await S.finalas(g1 > got0 ? g1 - 1 : -1); if(tok !== eiga) return;
  MK.result({ stars, title: `${okN} / ${total}`, text: T.res(okN, total, pts, gain),
    next: L < LEVELS.length - 1 ? () => start(L + 1) : null, again: () => start(L), menu: () => showMenu(gain.length ? got0 : null) });
}

/* ---------- valdymas: pirštas / pelė ant scenos, klaviatūra ---------- */
let tempia = false;
cv.addEventListener("pointerdown", e => {
  if(!ctl) return; if(ctl.fin){ S.skubink(); return; }
  if(!ctl.pick) return; const v = S.paimk(e.clientX, e.clientY); if(v === undefined) return;
  tempia = true; try{ cv.setPointerCapture(e.pointerId); }catch(er){} ctl.pick(v);
});
cv.addEventListener("pointermove", e => { if(!tempia || !ctl || !ctl.pick) return; const v = S.paimk(e.clientX, e.clientY); if(v !== undefined) ctl.pick(v); });
const atleisk = () => { tempia = false; }; cv.addEventListener("pointerup", atleisk); cv.addEventListener("pointercancel", atleisk);
addEventListener("keydown", e => {
  if(zaid.hidden || document.querySelector(".mk-ov")) return;
  if(e.key === "Escape"){ klausk(); e.preventDefault(); return; }
  if(!$("isd").hidden) return;
  if(!ctl) return; if(ctl.next && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); ctl.next.click(); return; }
  if(ctl.key && (/^Arrow|^Enter$|^Backspace$|^[1-6]$/.test(e.key))){ if(document.activeElement && document.activeElement.tagName === "BUTTON" && e.key === "Enter") return; e.preventDefault(); ctl.key(e.key); }
});
function klausk(){ const d = $("isd"); d.hidden = !d.hidden; if(!d.hidden) d.querySelector("[data-a=tesk]").focus(); }
$("bAtgal").onclick = () => { MK.sfx.tap(); klausk(); };
$("isd").onclick = e => { const b = e.target.closest("[data-a]"); if(!b) return; MK.sfx.tap(); $("isd").hidden = true; if(b.dataset.a === "meniu") showMenu(); };
$("isd").innerHTML = `<div><b>${T.ui.nutraukQ}</b><p>${T.ui.nutraukP}</p><button type="button" class="mk-btn" data-a="tesk">${T.ui.tesk}</button><button type="button" class="mk-btn alt" data-a="meniu">${T.ui.meniu}</button></div>`;
$("bAtgal").setAttribute("aria-label", T.ui.atgal);

/* testams */
Object.defineProperty(window, "__cur", { get: () => cur });
window.__GD = { get S(){ return S; }, get ti(){ return ti; }, get L(){ return L; }, start, showMenu, U, T };
showMenu();
