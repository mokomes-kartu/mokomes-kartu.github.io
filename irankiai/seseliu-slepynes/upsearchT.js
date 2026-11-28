/* Viršutinės dalies su šluojančiu prožektoriumi paieška: node upsearchT.js <nr> '<pasaulis>' '[x,z]' <maxR> <bandymų> <sėkla>
   Reikalaujama: iš bet kurios fazės įveikiama su atsarga; be šešėlių – iš jokios fazės; bent 2 dėžės būtinos. */
const S = require('./solver.js'), L = S.L, H = require('./hand4.js'), base = H[+process.argv[2] - 1], wj = JSON.parse(process.argv[3]), from = JSON.parse(process.argv[4]), maxR = +process.argv[5], N = +process.argv[6];
let seed = +(process.argv[7] || 1); const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
const out = []; const t0 = Date.now();
for(let k = 0; k < N; k++){ const lv = JSON.parse(JSON.stringify(base)), li = lv.lamps.length - 1, west = R() < 0.5, per = pick([6, 7, 8]);
  lv.lamps[li] = { x: west ? -4 : 4, z: ri(-6, -2), h: pick([2.8, 3.5]), a: west ? 0 : Math.PI, reach: 6, cone: pick([0.45, 0.55]), sw: [pick([0.5, 0.7, 0.9]), S.speedFor(Math.round(per / S.HT))] };
  const g = lv.map.map(r => r.split('')); for(let r = 0; r <= maxR; r++) for(let c = 0; c < 9; c++) if(g[r][c] === '#' || g[r][c] === 'X') g[r][c] = '.';
  const lc = Math.round(lv.lamps[li].x + 4), lr = Math.round(lv.lamps[li].z + 7), cr = [];
  const nw = ri(0, 2); for(let i = 0; i < nw; i++){ const r = ri(2, maxR - 1), c0 = ri(0, 6), len = ri(2, 4); for(let c = c0; c < Math.min(9, c0 + len); c++) if(g[r][c] === '.' && !(Math.abs(c - lc) <= 1 && Math.abs(r - lr) <= 1)) g[r][c] = 'X'; }
  const n = ri(2, 4); for(let i = 0; i < n; i++){ for(let t = 0; t < 30; t++){ const c = ri(0, 8), r = ri(1, maxR); if(g[r][c] !== '.' || Math.abs(c - lc) + Math.abs(r - lr) < 2 || (r <= 1 && c >= 3 && c <= 5)) continue; g[r][c] = '#'; cr.push([c, r]); break; } }
  lv.map = g.map(r => r.join('')); const P = L.parse(lv), w = Object.assign(L.world0(P), wj), PT = S.periodOf(P), ph = [0, 0.25, 0.5, 0.75].map(f => Math.round(f * PT));
  let bad = false; for(const s0 of ph){ if(S.solveTime(lv, { world: w, from, s0, noAct: true, opt: true, noShadow: true }).ok){ bad = true; break; } } if(bad) continue;
  let tmax = 0; for(const s0 of ph){ const a = S.solveTime(lv, { world: w, from, s0, noAct: true }); if(!a.ok){ bad = true; break; } tmax = Math.max(tmax, a.t); } if(bad) continue;
  let need = 0; for(const [c, r] of cr){ const v = JSON.parse(JSON.stringify(lv)), gg = v.map.map(x => x.split('')); gg[r][c] = '.'; v.map = gg.map(x => x.join('')); if(!S.solveTime(v, { world: w, from, noAct: true, opt: true }).ok) need++; }
  if(need < +(process.env.NEED || 2)) continue; out.push({ need, n: cr.length, tmax, lamp: lv.lamps[li], map: lv.map.slice(0, maxR + 1) }); console.log(JSON.stringify(out[out.length - 1])); }
console.log('rasta', out.length, 'iš', N, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
