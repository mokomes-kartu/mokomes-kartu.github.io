/* Gelmių dronas – užduočių logika be jokio vaizdo (generatoriai, maršrutų sprendėjas, lygių sąrašai).
   Naršyklėje: window.GD_U; testuose (node): module.exports. Tekstai – window.MK_T (tekstai.lt.js).
   Užduoties tipai:
     tap    – skaičių tiesė: { ans, drone, R?, marks? }             (pasirenkama padala, dronas skrenda)
     choice – pasirinkimas: { opts, right, ans, two?, fig?, after? } (fig/after – scenos aprašai, ne paveikslėliai)
     order  – rikiavimas:   { nums, sorted, asc }
     grid   – koordinačių plokštuma: { ans: [x, y], drone?: [x, y] }
     route  – maršrutas kortelėmis: { R, S, T, cards, M, haz, sol }
   Scenos aprašai: { line: { R, drone, target, marks: [{ n, k, hi }] } } arba { grid: { pts: [{ x, y, l, c }] } }. */
(function(root){
"use strict";
const T = root.MK_T;
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const P = a => a[Math.floor(Math.random() * a.length)];
const SH = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const f = T.f, p = T.p;

/* atmintis „jau matyta“ (faktai ir tekstiniai uždaviniai): naršyklėje – localStorage per MK, testuose – paprastas objektas */
const MEM = {};
const U = { atmintis: { get: (k, d) => k in MEM ? MEM[k] : d, set: (k, v) => { MEM[k] = v; } } };
const AKEY = "mk-gelmiu-dronas-matyta";
function sviezias(raktas, n, laikyti){
  const vis = U.atmintis.get(AKEY, {}) || {}, buv = Array.isArray(vis[raktas]) ? vis[raktas].filter(i => i < n) : [];
  let galima = []; for(let i = 0; i < n; i++) if(!buv.includes(i)) galima.push(i);
  if(!galima.length) galima = Array.from({ length: n }, (_, i) => i);
  const i = P(galima); buv.push(i); vis[raktas] = buv.slice(-Math.max(1, laikyti == null ? n - 1 : laikyti)); U.atmintis.set(AKEY, vis);
  return i;
}

const nz = (a, b) => { let n; do n = R(a, b); while(!n); return n; };
const ng = m => Math.random() < .68 ? -R(1, m) : R(1, m);
const sg = n => Math.random() < .5 ? n : -n;
const opL = o => `${o.t} ${p(o.v)}`;
const ap = (x, o) => { const v = o.v; if(o.t === "+") return x + v; if(o.t === "−") return x - v; if(o.t === "·") return (x * v) || 0; return x % v === 0 ? (x / v) || 0 : null; };
const cross = (a, r) => (a > 0 && r < 0) || (a < 0 && r > 0);
function optsNum(right, cand, u){
  const s = [right]; cand.forEach(c => { if(s.length < 4 && Number.isInteger(c) && !s.includes(c)) s.push(c); });
  for(let d = 1; s.length < 4; d++) [right + d, right - d].forEach(c => { if(s.length < 4 && !s.includes(c)) s.push(c); });
  const o = SH(s); return { opts: o.map(n => f(n) + (u || "")), right: o.indexOf(right), ans: f(right) + (u || ""), two: true };
}
function optsStr(right, others){ const o = SH([right].concat(others)); return { opts: o, right: o.indexOf(right), ans: right }; }
function until(fn){ for(let i = 0; i < 5000; i++){ const v = fn(); if(v) return v; } throw new Error("gen"); }

/* ================= užduočių generatoriai ================= */
const G = {
  place(){ const n = ng(10); return { type: "tap", id: "place", drone: 0, text: T.q.place(f(n)), ans: n, why: T.w.place(n) }; },
  ctx(){ const c = P(T.ctx), m = R(2, 10), n = c.s * m; return { type: "tap", id: "ctx", drone: 0, text: c.t(m), ans: n, marks: [{ n, k: c.k }], why: T.w.ctx(m, n) }; },
  opp(){ const n = nz(-10, 10); return { type: "tap", id: "opp", drone: n, text: T.q.opp(f(n)), ans: -n, why: T.w.opp(n) }; },
  between(){ const a = Math.random() < .8 ? R(-10, -2) : R(0, 7); return { type: "tap", id: "between", drone: 0, text: T.q.between(f(a), f(a + 2)), ans: a + 1, why: T.w.between(a, a + 1, a + 2) }; },
  step(){ return until(() => { const a = R(-8, 8), d = R(2, 9), up = Math.random() < .5, r = up ? a + d : a - d; if(Math.abs(r) > 10 || (!cross(a, r) && Math.random() < .7)) return null;
    return { type: "tap", id: "step", drone: a, text: T.q.step(f(a), d, up), ans: r, why: T.w.step(a, d, up, r) }; }); },
  cmp(){ const max = Math.random() < .5; const nums = until(() => { const s = new Set(); while(s.size < 4) s.add(max ? (Math.random() < .15 ? 0 : -R(1, 10)) : R(-10, 10)); const a = [...s]; return a.filter(x => x < 0).length >= 2 ? a : null; });
    const r = max ? Math.max(...nums) : Math.min(...nums), o = SH(nums);
    return { type: "choice", id: "cmp", text: T.q.cmp(max), opts: o.map(f), right: o.indexOf(r), ans: f(r), two: true, why: T.w.cmp(max, r),
      after: { line: { R: 10, marks: nums.map(n => ({ n, k: "num", hi: n === r })) } } }; },
  stmt(){ const pair = () => until(() => { const a = Math.random() < .75 ? -R(1, 12) : R(0, 12), b = -R(1, 12); return a !== b ? [Math.max(a, b), Math.min(a, b)] : null; });
    const str = (big, small, ok) => Math.random() < .5 ? `${f(ok ? big : small)} > ${f(ok ? small : big)}` : `${f(ok ? small : big)} &lt; ${f(ok ? big : small)}`;
    return until(() => { const t = pair(), right = str(t[0], t[1], true), wrong = [0, 1, 2].map(() => { const q = pair(); return str(q[0], q[1], false); });
      if(new Set(wrong.concat(right)).size < 4) return null;
      return Object.assign({ type: "choice", id: "stmt", text: T.q.stmt, why: T.w.stmt(right, t[0], t[1]), after: { line: { R: 12, marks: [{ n: t[0], k: "num", hi: true }, { n: t[1], k: "num" }] } } }, optsStr(right, wrong), { two: true }); }); },
  order(n){ n = n || 4; const asc = Math.random() < .7; const nums = until(() => { const s = new Set(); while(s.size < n) s.add(R(-12, 12)); const a = [...s]; return a.filter(x => x < 0).length >= n - 2 ? a : null; });
    const sorted = nums.slice().sort((a, b) => asc ? a - b : b - a);
    return { type: "order", id: "order", text: T.q.order(asc), nums: SH(nums), sorted, asc, why: T.w.order(sorted.map(f).join(asc ? " &lt; " : " > "), asc) }; },
  fact(){ const t = T.factsT[sviezias("faktai", T.factsT.length, 4)], wr = SH(T.factsF).slice(0, 3);
    return Object.assign({ type: "choice", id: "fact", text: T.q.fact, why: T.w.fact(t, wr) }, optsStr(t, wr.map(x => x[0]))); },

  predAdd(mode){ return until(() => { const a = R(-9, 9), b = nz(-9, 9), r = a + b; if(Math.abs(r) > 10) return null;
      if(mode === 0 && !(a < 0 && b < 0)) return null; if(mode === 1 && !cross(a, r)) return null; if(mode === 2 && !(b < 0)) return null;
      return { type: "tap", id: "predAdd", drone: a, text: T.q.pred(f(a), `+ ${p(b)}`), ans: r, why: T.w.add(a, b, r) }; }); },
  which(){ return until(() => { const a = R(-8, 8), b = R(-10, 10), d = b - a; if(Math.abs(d) < 2 || a === 0) return null;
      const vals = [d]; [-d, a + b, -(a + b), d + 2, d - 2].forEach(v => { if(vals.length < 4 && v && !vals.includes(v)) vals.push(v); }); if(vals.length < 4) return null;
      const lab = v => `+ ${p(v)}`;
      return Object.assign({ type: "choice", id: "which", text: T.q.which(f(a), f(b)), fig: { line: { R: 10, drone: a, target: b } }, why: T.w.which(a, b, lab(d)), fly: b }, optsStr(lab(d), vals.slice(1).map(lab)), { two: true }); }); },
  zero(){ const a = nz(-25, 25); return Object.assign({ type: "choice", id: "zero", text: T.q.zero(f(a)), why: T.w.zero(a) }, optsNum(-a, [a, 0, -a + 1])); },
  sum(){ return until(() => { const a = sg(R(6, 30)), b = sg(R(6, 30)), r = a + b; if(a > 0 && b > 0) return null; const A = Math.abs(a), B = Math.abs(b);
      return Object.assign({ type: "choice", id: "sum", text: T.q.calc(`${f(a)} + ${p(b)}`), why: T.w.add(a, b, r) }, optsNum(r, [-r, A + B, -(A + B), a - b, b - a])); }); },
  word(kind){ const list = T.words[kind], i = sviezias("w-" + kind, list.length), w = list[i];
    return until(() => { const a = R(w.a[0], w.a[1]), b = R(w.b[0], w.b[1]); if(a === b || a === -b) return null; const r = w.c(a, b), A = Math.abs(a), B = Math.abs(b);
      return Object.assign({ type: "choice", id: "word-" + kind + i, text: w.t(a, b), why: T.w.word(w.e(a, b), r, w.u, w.m), _w: { kind, i, a, b } }, optsNum(r, [-r, A + B, -(A + B), A - B, B - A, A * B, -A * B], w.u)); }); },

  predSub(mode){ return until(() => { const a = R(-9, 9), b = nz(-9, 9), r = a - b; if(Math.abs(r) > 10) return null;
      if(mode === 0 && !(b > 0 && r < 0)) return null; if(mode === 1 && !(b < 0)) return null; if(mode === 2 && !cross(a, r)) return null;
      return { type: "tap", id: "predSub", drone: a, text: T.q.pred(f(a), `− ${p(b)}`), ans: r, why: T.w.sub(a, b, r) }; }); },
  equiv(){ const v = R(2, 9), F = [`+ ${v}`, `+ (−${v})`, `− ${v}`, `− (−${v})`], gi = P([3, 3, 1, 2, 0]), ri = 3 - gi;
    return Object.assign({ type: "choice", id: "equiv", text: T.q.equiv(F[gi]), why: T.w.equiv(F[gi], F[ri]) }, optsStr(F[ri], F.filter((x, i) => i !== gi && i !== ri)), { two: true }); },
  diff(){ return until(() => { const a = sg(R(2, 20)), b = sg(R(2, 20)), r = a - b; if(a > 0 && b > 0 && a > b) return null;
      return Object.assign({ type: "choice", id: "diff", text: T.q.calc(`${f(a)} − ${p(b)}`), why: T.w.sub(a, b, r) }, optsNum(r, [-r, a + b, -(a + b), Math.abs(a) + Math.abs(b), -(Math.abs(a) + Math.abs(b))])); }); },
  back(){ return until(() => { const o = { t: P(["+", "−"]), v: nz(-8, 8) }, a = R(-10, 10), b = ap(a, o); if(Math.abs(b) > 10) return null;
      return { type: "tap", id: "back", drone: b, text: T.q.back(opL(o), f(b)), ans: a, why: T.w.back(a, opL(o), b, `${o.t === "+" ? "−" : "+"} ${p(o.v)}`), _o: o }; }); },
  alg(n){ return until(() => { const a = nz(-12, 12), ts = []; for(let i = 1; i < n; i++) ts.push({ t: P(["+", "−", "−"]), v: nz(-12, 12) });
      if(!ts.some(t => t.v < 0) || !ts.some(t => t.t === "−")) return null;
      const cs = ts.map(t => t.t === "+" ? t.v : -t.v), r = cs.reduce((s, c) => s + c, a), e = f(a) + ts.map(t => ` ${t.t} ${p(t.v)}`).join(""), re = f(a) + cs.map(c => ` + ${p(c)}`).join("");
      const steps = []; let s = a; cs.forEach(c => { steps.push(`${f(s)} + ${p(c)} = ${f(s + c)}`); s += c; });
      return Object.assign({ type: "choice", id: "alg" + n, text: T.q.calc(e), why: T.w.alg(e, re, steps, r) }, optsNum(r, cs.map(c => r - 2 * c).concat(-r))); }); },

  sign(mode){ return until(() => { const a = sg(R(2, 12)), b = sg(R(2, 12)), c = sg(R(2, 9)); let e, right, why;
      if(mode === 0){ if(a > 0 && b > 0) return null; e = `${f(a)} · ${p(b)}`; right = a * b > 0 ? 0 : 1; why = T.w.sign2((a < 0) === (b < 0), false); }
      else if(mode === 1){ if(a > 0 && b > 0) return null; e = `${f(a * b)} : ${p(b)}`; right = a > 0 ? 0 : 1; why = T.w.sign2(a > 0, true); }
      else if(mode === 2){ if([a, b, c].filter(x => x < 0).length < 2) return null; e = `${f(a)} · ${p(b)} · ${p(c)}`; right = a * b * c > 0 ? 0 : 1; why = T.w.sign3([`${f(a)} · ${p(b)} = ${f(a * b)}`, `${f(a * b)} · ${p(c)} = ${f(a * b * c)}`], a * b * c < 0); }
      else { if(a > 0 || c > 0) return null; e = P([`${f(a)} · 0 · ${p(c)}`, `0 · ${p(a)} · ${p(c)}`, `${f(a)} · ${p(c)} · 0`]); right = 2; why = T.w.sign0(); }
      return { type: "choice", id: "sign" + mode, text: T.q.sign(e), opts: T.signOpts.slice(), right, ans: T.signOpts[right].toLowerCase(), why }; }); },
  prod(){ return until(() => { const a = sg(R(2, 12)), b = sg(R(2, 12)), r = a * b; if(a > 0 && b > 0) return null; const e = `${f(a)} · ${p(b)}`;
      return Object.assign({ type: "choice", id: "prod", text: T.q.calc(e), why: T.w.mul(e, a, b, r, false) }, optsNum(r, [-r, a + b, -(Math.abs(a) + Math.abs(b)), r + b, -r - b])); }); },
  quot(){ return until(() => { const b = sg(R(2, 9)), q = sg(R(2, 12)), a = b * q; if(a > 0 && b > 0) return null; const e = `${f(a)} : ${p(b)}`;
      return Object.assign({ type: "choice", id: "quot", text: T.q.calc(e), why: T.w.mul(e, a, b, q, true) }, optsNum(q, [-q, q + 1, -(q + 1), a + b])); }); },
  miss(){ return until(() => { const x = sg(R(2, 9)), b = sg(R(2, 9)), m = R(0, 2); if(x > 0 && b > 0) return null; let e, inv, chk, ans;
      if(m === 0){ ans = x; e = `▢ · ${p(b)} = ${f(x * b)}`; inv = `${f(x * b)} : ${p(b)} = ${f(x)}`; chk = `${f(x)} · ${p(b)} = ${f(x * b)}`; }
      else if(m === 1){ ans = x * b; e = `▢ : ${p(b)} = ${f(x)}`; inv = `${f(x)} · ${p(b)} = ${f(x * b)}`; chk = `${f(x * b)} : ${p(b)} = ${f(x)}`; }
      else { ans = x; e = `${f(b)} · ▢ = ${f(x * b)}`; inv = `${f(x * b)} : ${p(b)} = ${f(x)}`; chk = `${f(b)} · ${p(x)} = ${f(x * b)}`; }
      return Object.assign({ type: "choice", id: "miss" + m, text: T.q.miss(e), why: T.w.miss(inv, chk) }, optsNum(ans, [-ans, ans + b, -(ans + b), ans - b])); }); },
  predMul(){ return until(() => { const div = Math.random() < .4; let a, k, r;
      if(div){ k = P([-4, -3, -2, -2, 2, 3]); r = nz(-4, 4); a = r * k; } else { k = P([-3, -2, -2, -1, 2, 3]); a = nz(-6, 6); r = a * k; }
      if(Math.abs(a) > 12 || Math.abs(r) > 12 || Math.abs(a) < 2) return null;
      return { type: "tap", id: div ? "predDiv" : "predMul", R: 12, drone: a, text: T.q.pred(f(a), `${div ? ":" : "·"} ${p(k)}`), ans: r, why: div ? T.w.predDiv(a, k, r) : T.w.predMul(a, k, r) }; }); },
  expr(){ return until(() => { const m = R(0, 3), a = sg(R(2, 6)), b = sg(R(2, 6)), c = nz(-12, 12); let e, steps, r, cand;
      if(m === 0){ if(a > 0 && b > 0) return null; r = a * b + c; e = `${f(a)} · ${p(b)} + ${p(c)}`; steps = [`${f(a)} · ${p(b)} = ${f(a * b)}`, `${f(a * b)} + ${p(c)} = ${f(r)}`]; cand = [a * (b + c), -a * b + c, a * b - c, -r]; }
      else if(m === 1){ if(a > 0 && b > 0) return null; r = c - a * b; e = `${f(c)} − ${p(a)} · ${p(b)}`; steps = [`${f(a)} · ${p(b)} = ${f(a * b)}`, `${f(c)} − ${p(a * b)} = ${f(r)}`]; cand = [(c - a) * b, c + a * b, -r]; }
      else if(m === 2){ const x = nz(-9, 9), y = nz(-9, 9); if(x + y === 0 || (x > 0 && y > 0 && b > 0)) return null; r = (x + y) * b; e = `(${f(x)} + ${p(y)}) · ${p(b)}`; steps = [`${f(x)} + ${p(y)} = ${f(x + y)}`, `${f(x + y)} · ${p(b)} = ${f(r)}`]; cand = [x + y * b, -r, (x - y) * b]; }
      else { const q = sg(R(2, 8)); if(q > 0 && b > 0) return null; r = q - c; e = `${f(q * b)} : ${p(b)} − ${p(c)}`; steps = [`${f(q * b)} : ${p(b)} = ${f(q)}`, `${f(q)} − ${p(c)} = ${f(r)}`]; cand = [q + c, -q - c, -r]; }
      return Object.assign({ type: "choice", id: "expr" + m, text: T.q.calc(e), why: T.w.expr(e, steps, r) }, optsNum(r, cand)); }); },

  tapPt(){ return until(() => { const x = R(-5, 5), y = R(-5, 5); if((x >= 0 && y >= 0) || (x === 0 && y === 0)) return null;
      return { type: "grid", id: "tapPt", text: T.q.tapPt(x, y), ans: [x, y], why: T.w.tapPt(x, y) }; }); },
  readPt(){ return until(() => { const x = nz(-5, 5), y = nz(-5, 5); if(Math.abs(x) === Math.abs(y) || (x > 0 && y > 0) || Math.abs(x) < 2) return null;
      return Object.assign({ type: "choice", id: "readPt", text: T.q.readPt("A"), fig: { grid: { pts: [{ x, y, l: "A" }] } }, why: T.w.readPt("A", x, y), _pt: [x, y] },
        optsStr(T.pt(x, y), [T.pt(y, x), T.pt(-x, y), T.pt(x, -y)]), { two: true }); }); },
  quad(axis){ let x, y; if(axis){ if(Math.random() < .5){ x = 0; y = R(-5, 5); } else { x = R(-5, 5); y = 0; } } else { x = nz(-5, 5); y = nz(-5, 5); }
    const q = x > 0 && y > 0 ? 1 : x < 0 && y > 0 ? 2 : x < 0 && y < 0 ? 3 : x > 0 && y < 0 ? 4 : 5;
    return { type: "choice", id: axis ? "quadAxis" : "quad", text: T.q.quad(x, y), opts: T.quadOpts.slice(), right: q - 1, ans: T.quadOpts[q - 1], why: q === 5 ? T.w.quadAxis(x, y) : T.w.quad(x, y, q),
      fig: { grid: { pts: [] } }, after: { grid: { pts: [{ x, y }] } }, _pt: [x, y] }; },
  whichPt(){ const L = SH(["A", "B", "C", "D"]), q = R(1, 4), sx = [0, 1, -1, -1, 1], sy = [0, 1, 1, -1, -1];
    const pts = [1, 2, 3, 4].map((k, i) => ({ x: sx[k] * R(2, 5), y: sy[k] * R(1, 5), l: L[i], c: "#ffc61a" })), r = pts[q - 1];
    return { type: "choice", id: "whichPt", text: T.q.whichPt(q), fig: { grid: { pts } }, opts: ["A", "B", "C", "D"], right: "ABCD".indexOf(r.l), ans: r.l, two: true, why: T.w.whichPt(r.l, r.x, r.y, q), _q: q }; },
  move(){ return until(() => { const x = R(-5, 5), y = R(-5, 5), dx = nz(-7, 7), dy = nz(-7, 7), nx = x + dx, ny = y + dy;
      if(Math.abs(nx) > 5 || Math.abs(ny) > 5 || !(cross(x, nx) || cross(y, ny)) || Math.abs(dx) < 2) return null;
      return { type: "grid", id: "move", text: T.q.move(x, y, dx, dy), drone: [x, y], ans: [nx, ny], why: T.w.move(x, y, dx, dy, nx, ny) }; }); },
  route(cfg, lv){ const c = genRoute(cfg); c.lv = lv; c.id = "route" + cfg.M + (cfg.haz ? "h" : ""); c.text = T.routeQ(f(c.S), f(c.T), c.M, c.haz.length); return c; }
};

/* ---------- maršrutai: korteles renkamės taip, kad būtų vienintelis tinkamas kortelių rinkinys ---------- */
function solve(c){
  const out = [];
  (function rec(pos, used){
    for(let i = 0; i < c.cards.length; i++){
      if(used.includes(i)) continue; const nx = ap(pos, c.cards[i]); if(nx === null || Math.abs(nx) > c.R) continue;
      const u = used.concat(i); if(nx === c.T){ out.push(u); continue; } if(c.haz.includes(nx) || u.length >= c.M) continue; rec(nx, u);
    }
  })(c.S, []);
  return out;
}
function randOp(cfg){
  const t = P(cfg.ops);
  if(t === "·") return { t, v: P([-3, -2, -2, -1, 2, 2, 3, 4, -4]) };
  if(t === ":") return { t, v: P([-4, -3, -2, -2, 2, 2, 3, 4]) };
  return { t, v: Math.random() < .6 ? -R(1, 9) : R(1, 9) };
}
function genRoute(cfg){
  return until(() => {
    const Rg = cfg.R, S0 = R(-Rg + 1, Rg - 1); if(cfg.need && Math.abs(S0) < 1) return null;
    let x = S0; const sol = [], seen = [S0];
    for(let i = 0; i < cfg.M; i++){
      let o = null;
      for(let k = 0; k < 40 && !o; k++){ const q = randOp(cfg), nx = ap(x, q); if(nx !== null && Math.abs(nx) <= Rg && !seen.includes(nx)) o = q; }
      if(!o) return null; sol.push(o); x = ap(x, o); seen.push(x);
    }
    if(cfg.need && !sol.some(o => cfg.need.includes(o.t))) return null;
    const labs = new Set(sol.map(opL)), cards = sol.slice();
    for(let k = 0; k < 200 && cards.length < cfg.H; k++){ const o = randOp(cfg); if(labs.has(opL(o))) continue; labs.add(opL(o)); cards.push(o); }
    if(cards.length < cfg.H) return null;
    const c = { type: "route", R: Rg, S: S0, T: x, cards: SH(cards), M: cfg.M, haz: [] };
    let sols = solve(c); if(!sols.length || sols.some(s => s.length < cfg.M)) return null;
    if(cfg.haz){
      const main = P(sols), path = []; let q = S0; main.forEach(i => { q = ap(q, c.cards[i]); path.push(q); });
      const pr = [], oth = [];
      sols.forEach(s => { let z = S0; s.slice(0, -1).forEach(i => { z = ap(z, c.cards[i]); if(z !== S0 && !path.includes(z) && !pr.includes(z)) pr.push(z); }); });
      c.cards.forEach(o => { const z = ap(S0, o); if(z !== null && Math.abs(z) <= Rg && z !== S0 && z !== c.T && !path.includes(z) && !pr.includes(z) && !oth.includes(z)) oth.push(z); });
      c.haz = SH(pr).concat(SH(oth)).slice(0, cfg.haz); if(c.haz.length < cfg.haz) return null;
      sols = solve(c);
    }
    if(new Set(sols.map(s => s.slice().sort().join(","))).size !== 1) return null;
    let gx = S0, gok = true; for(let i = 0; i < c.M && gok && gx !== c.T; i++){ const nx = ap(gx, c.cards[i]); if(nx === null || Math.abs(nx) > Rg || c.haz.includes(nx)) gok = false; else gx = nx; }
    if(gok && gx === c.T) return null; /* kortelės iš eilės neturi būti sprendimas */
    /* vienodos kortelės leidžiamos tik tada, kai visos jos reikalingos sprendimui (kitaip atrodytų kaip klaida) */
    if(c.cards.some((o, i) => !sols[0].includes(i) && c.cards.some((q, k) => k !== i && opL(q) === opL(o)))) return null;
    c.sol = sols[0]; c.nSol = sols.length; return c;
  });
}
const RC = {
  a2: { R: 10, ops: ["+"], M: 2, H: 4, haz: 0 }, a3: { R: 10, ops: ["+"], M: 3, H: 5, haz: 1 },
  s2: { R: 10, ops: ["+", "−", "−"], M: 2, H: 5, haz: 1 }, s3: { R: 10, ops: ["+", "−", "−"], M: 3, H: 5, haz: 1 }, s3x: { R: 10, ops: ["+", "−", "−"], M: 3, H: 6, haz: 2 },
  m2: { R: 12, ops: ["+", "−", "·", "·", ":", ":"], need: ["·", ":"], M: 2, H: 4, haz: 0 }, m3: { R: 12, ops: ["+", "−", "·", "·", ":", ":"], need: ["·", ":"], M: 3, H: 5, haz: 1 },
  m3x: { R: 12, ops: ["+", "−", "·", ":"], need: ["·", ":"], M: 3, H: 6, haz: 2 }
};
/* lygių sąrašai: generatorių „gamyklos“; vienodos užduotys (tas pats tekstas) viename rate pergeneruojamos */
const LVF = [
  () => [G.place, G.ctx, G.opp, G.cmp, P([G.between, G.step]), G.stmt, () => G.order(4), G.fact],
  () => [() => G.predAdd(0), () => G.predAdd(1), G.which, G.zero, G.sum, () => G.word("add"), () => G.route(RC.a2, 1), () => G.route(RC.a3, 1)],
  () => [() => G.predSub(0), G.equiv, (m => () => G.predSub(m))(P([1, 2])), G.diff, P([G.back, () => G.word("sub")]), () => G.alg(3), () => G.route(RC.s2, 2), () => G.route(RC.s3, 2)],
  () => [(m => () => G.sign(m))(P([0, 1])), G.prod, G.predMul, G.quot, (m => () => G.sign(m))(P([2, 2, 3])), P([G.miss, () => G.word("mul")]), () => G.route(RC.m2, 3), () => G.route(RC.m3, 3)],
  () => [G.tapPt, G.readPt, () => G.quad(false), G.tapPt, G.whichPt, G.move, () => G.quad(true), G.move],
  () => [() => G.order(5), () => G.alg(4), () => G.route(RC.s3x, 2), G.expr, (k => () => G.word(k))(P(["add", "sub", "mul"])), G.move, () => G.route(RC.m3, 3), P([G.back, G.miss, G.diff]), P([G.fact, () => G.sign(2), () => G.quad(true)]), () => G.route(RC.m3x, 5)]
];
const raktas = t => t.type === "route" ? "r:" + t.S + ">" + t.T + ":" + t.cards.map(opL).sort().join(",") : t.type + ":" + t.text + ":" + (t.type === "order" ? t.nums.slice().sort((a, b) => a - b).join(",") : "");
function lygis(i){
  const fab = LVF[i](), out = [], buvo = new Set();
  for(const g of fab){ let t; for(let k = 0; k < 60; k++){ t = g(); if(!buvo.has(raktas(t))) break; } buvo.add(raktas(t)); out.push(t); }
  return out;
}

/* tikrinimas (žaidimas naudoja tuos pačius patikrinimus kaip ir testai) */
const tinka = {
  tap: (t, n) => n === t.ans,
  grid: (t, q) => !!q && q[0] === t.ans[0] && q[1] === t.ans[1],
  choice: (t, i) => i === t.right,
  order: (t, seq) => seq.length === t.nums.length && seq.every((i, k) => t.nums[i] === t.sorted[k])
};
/* maršruto žingsnis: ką padarytų kortelė i esant padėtyje pos */
function zingsnis(c, pos, used, i){
  const o = c.cards[i], nx = ap(pos, o);
  if(used.includes(i)) return { klaida: "panaudota" };
  if(nx === null) return { klaida: "nesidalija", o };
  if(Math.abs(nx) > c.R) return { klaida: "uz", o };
  const u = used.concat(i);
  if(nx === c.T) return { nx, pabaiga: "pasiekta" };
  if(c.haz.includes(nx)) return { nx, pabaiga: "pavojus" };
  if(u.length >= c.M) return { nx, pabaiga: "kuras" };
  if(!c.cards.some((q, k) => { const z = ap(nx, q); return !u.includes(k) && z !== null && Math.abs(z) <= c.R; })) return { nx, pabaiga: "aklavietė" };
  return { nx };
}

Object.assign(U, { G, RC, LVF, lygis, solve, genRoute, ap, opL, cross, tinka, zingsnis, raktas, sviezias, AKEY });
root.GD_U = U;
if(typeof module !== "undefined" && module.exports) module.exports = U;
})(typeof window !== "undefined" ? window : globalThis);
