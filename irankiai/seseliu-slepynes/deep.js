/* Kambario „gylis“: kiek veiksmų, kokie klaidingi ėjimai (po kurių kambarys nebeįveikiamas) pasiekiami kelyje. node deep.js <rinkinys 4> <nr.> */
const S = require('./solver.js'), L = S.L;
const nm = a => a.type + a.i + (a.dc !== undefined && (a.dc || a.dr) ? (a.dc > 0 ? '→' : a.dc < 0 ? '←' : a.dr > 0 ? '↓' : '↑') : '');
function analyse(lv, verbose){
  const P = L.parse(lv), r = S.solveStatic(lv, { plan: true, maxDepth: 30, maxStates: 20000 }); if(!r.ok) return { ok: false };
  let w = L.world0(P), from = P.start, dead = 0, alt = 0, steps = [];
  for(let k = 0; k < r.plan.length; k++){ const step = r.plan[k], F = S.fields(P, w, { opt: true }), R = S.reach(F, [{ c: S.cellOf(from), m: 0 }], 40), seen = new Map();
    for(let c = 0; c < S.N; c++){ if(R.m[c] >= 40 || !F.free[c]) continue; const a = L.action(P, w, S.X(c), S.Z(c)); if(!a || !a.ok || a.type === 'hole') continue; const key = nm(a); if(!seen.has(key) && (a.type === 'push' || a.type === 'roll' || a.type === 'switch' || !F.lit[c])) seen.set(key, [a, c]); }
    const info = []; for(const [key, [a, c]] of seen){ const isPlan = step.act && nm(step.act) === key; if(isPlan) continue;
      const w2 = L.apply(P, w, a, 0), q = S.solveStatic(lv, { opt: true, world0: w2, from: [S.X(c), S.Z(c)], maxDepth: 30, maxStates: 8000 }); if(q.ok) alt++; else { dead++; info.push(key); } }
    steps.push((step.act ? nm(step.act) : 'durys') + (info.length ? '  [klaidingi: ' + info.join(' ') + ']' : ''));
    if(!step.act) break; const last = step.path[step.path.length - 1]; from = last; w = L.apply(P, w, step.act, 0); }
  return { ok: true, depth: r.depth, dead, alt, steps };
}
if(require.main === module){ const lv = require('./hand' + process.argv[2] + '.js')[+process.argv[3] - 1], a = analyse(lv); if(!a.ok) console.log('NEĮVEIKIAMAS'); else { console.log('veiksmų', a.depth, '| klaidingų ėjimų kelyje', a.dead, '| kitų įveikiamų ėjimų', a.alt); a.steps.forEach((s, i) => console.log('  ' + (i + 1) + '. ' + s)); } }
module.exports = { analyse };
