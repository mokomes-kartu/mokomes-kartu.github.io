/* Greita 4 aukšto kambario patikra: node t4.js <nr> [plan] */
const S = require('./solver.js'), L = S.L, H = require('./hand4.js'), lv = H[+process.argv[2] - 1], P = L.parse(lv), dyn = S.isDyn(P);
const without = S.without;
const solve = (v, o) => dyn ? S.solveTime(v, Object.assign({ path: !!o.plan }, o)) : S.solveStatic(v, Object.assign({ maxDepth: 30, maxStates: 8000 }, o));
const desc = r => r.ok ? (dyn ? r.t.toFixed(1) + ' s, ' + (r.acts || []).map(a => (a.s * S.HT).toFixed(1) + ':' + a.type + a.i).join(' ') : 'veiksmų ' + r.depth + (r.plan ? ' ' + r.plan.map(p => p.act ? p.act.type + p.act.i + (p.act.type === 'push' ? '(' + p.act.dc + ',' + p.act.dr + ')' : '') : 'durys').join(' → ') : '')) : 'NE' + (r.over ? ' (per daug)' : '');
console.log('pradžia saugi:', S.startSafe(lv));
const r = solve(lv, { plan: true }); console.log('su atsarga:', desc(r));
console.log('palankiai:', desc(solve(lv, { opt: true, plan: true })));
console.log('be šešėlių (palankiai):', solve(lv, { opt: true, noShadow: true, noAct: true }).ok ? 'ĮVEIKIAMAS – blogai' : 'ne (gerai)');
const dec = (lv.decoys || []).concat(lv.traps || []).map(d => d.join());
const items = [].concat(P.boxes.map((_, i) => ['push', i]), P.wheels.map((_, i) => ['roll', i]), P.cheese.map((_, i) => ['cheese', i]), P.ropes.map((_, i) => ['rope', i]), P.cables.map((_, i) => ['cable', i]), P.switches.map((_, i) => ['switch', i]));
const trp = (lv.traps || []).map(d => d.join());
for(const [t, i] of items){ if(trp.includes(t + ',' + i)) continue; if(dec.includes(t + ',' + i)){ const q = solve(without(lv, t, i), { opt: true }); console.log('  spąstai ' + t + i + ': be jo (palankiai)', q.ok ? 'ĮVEIKIAMAS – skydas nebūtinas!' : 'ne (gerai)'); const g = solve(lv, { opt: true, skip: a => !(a.type === t && a.i === i) }); continue; }
  const q = solve(lv, { opt: true, skip: a => a.type === t && a.i === i }); console.log('  be ' + t + i + ' (palankiai):', q.ok ? 'ĮVEIKIAMAS – nebūtinas! ' + desc(q) : 'ne (gerai)'); }
P.buttons.forEach((_, k) => { const q = solve(Object.assign({}, lv, { buttons: lv.buttons.filter((_, j) => j !== k) }), { opt: true }); console.log('  be mygtuko' + k + ':', q.ok ? 'ĮVEIKIAMAS – nebūtinas!' : 'ne (gerai)'); });
for(const [t, i] of lv.traps || []){ const w = L.apply(P, L.world0(P), { type: t, i }, 0), q = dyn ? S.solveTime(lv, { opt: true, world: w }) : S.solveStatic(lv, { opt: true, maxDepth: 30, maxStates: 8000, world0: w }); console.log('  spąstai ' + t + i + ': padarius iš karto (palankiai)', q.ok ? 'ĮVEIKIAMAS – ne spąstai!' : 'neįveikiamas (gerai)'); }
if(!dyn){ /* ar spąstus galima pasiekti ir pradėti graužti (kad jie viliotų) */
  for(const d of lv.decoys || []){ const F = S.fields(P, L.world0(P), {}), R = S.reach(F, [{ c: S.cellOf(P.start), m: 0 }], 26); let ok = false; for(let c = 0; c < S.N; c++){ if(R.m[c] >= 26 || F.lit[c]) continue; const a = L.action(P, L.world0(P), S.X(c), S.Z(c)); if(a && a.type === d[0] && a.i === d[1]) ok = true; } console.log('  spąstus', d.join(''), 'pasiekti galima:', ok); } }
console.log(S.map(lv, dyn ? [0, S.periodOf(P) * S.HT / 4, S.periodOf(P) * S.HT * 3 / 4] : [0]));
if(process.argv[3] && r.ok && !dyn){ let w = L.world0(P); for(const p of r.plan) if(p.act) w = L.apply(P, w, p.act); console.log('-- po veiksmų:'); console.log(S.map(lv, [0], w)); }
/* tūbelės: ar kiekvieną galima paimti (nuo pradžios iki tūbelės ir nuo jos iki durų, su atsarga) */
for(const [x, z] of P.tubes){ const g = (a, b) => Math.hypot(a - x, b - z) < 0.45, A = S.solveTime(lv, { goal: g, path: true });
  const B = A.ok ? S.solveTime(lv, { world: A.finalW, from: [x, z], s0: A.steps }) : null; console.log('  tūbelė', (x + 4) + ',' + (z + 7), A.ok ? (B.ok ? 'paimama' : 'paimama, bet po to NEPASIEKIAMOS durys') : 'NEPASIEKIAMA'); }
