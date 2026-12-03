/* derinimas: node dbg.js <nr.> – kiek toli nueina paieška (pasiektos būsenos pagal kambarį ir veiksmus) */
const S = require('./solver.js'), L = S.L, H = require(process.env.ROOMS || './hand4b.js'), lv = H[+process.argv[2] - 1];
const Ps = L.parseAll(lv); let ws = L.worlds0(Ps);
const opt = process.env.OPT ? { opt: true } : {}, LIMV = +process.env.LIM || (opt.opt ? 40 : 26);
function show(part, w, from){ const P = Ps[part], F = S.fields(P, w, opt), R = S.reach(F, [{ c: S.cellOf(from), m: 0 }], LIMV); const acts = new Map(); for(let c = 0; c < S.N; c++){ if(!F.free[c] || R.m[c] >= LIMV) continue; const a = L.action(P, w, S.X(c), S.Z(c)); if(a && a.ok){ const k = a.type + a.i + ',' + (a.dc || 0) + ',' + (a.dr || 0) + (a.thru ? 'T' : '') + (a.type !== 'push' && a.type !== 'roll' && a.type !== 'switch' && F.lit[c] ? '(šviesoje)' : ''); if(!acts.has(k)) acts.set(k, [S.X(c), S.Z(c)]); } }
  const door = S.goalOf(R, LIMV) >= 0; let back = false; for(let c = 0; c < S.N; c++) if(R.m[c] < LIMV && L.atBack(S.X(c), S.Z(c))) back = true;
  console.log('kambarys', part + 1, 'iš', from, '| durys:', door, '| atgal:', back, '| veiksmai:', [...acts.keys()].join(' ')); return acts; }
/* scenarijus: argumentai po numerio – veiksmų raktai iš eilės arba "go" (pro duris), "back" */
let part = 0, from = Ps[0].start;
for(const step of process.argv.slice(3)){ const acts = show(part, ws[part], from); if(step === 'go'){ part++; from = L.ENTRY; continue; } if(step === 'back'){ part--; from = L.BACK; continue; }
  const pos = acts.get(step); if(!pos){ console.log('NĖRA veiksmo', step); break; } const a = L.action(Ps[part], ws[part], pos[0], pos[1]); ws = L.act(Ps, ws, part, a, 0); from = pos; }
show(part, ws[part], from); console.log(S.map(L.chain(lv)[part], [0], ws[part], Ps[part]));
