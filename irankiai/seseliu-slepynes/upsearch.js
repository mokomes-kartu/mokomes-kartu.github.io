/* Viršutinės dalies paieška: lempa + 2–4 dėžės eilutėse 0..maxR; reikalaujama: įveikiama su atsarga, be šešėlių – ne, kiekviena dėžė būtina.
   node upsearch.js <nr> '<pasaulis>' '[x,z]' <maxR> <bandymų> <sėkla> */
const S = require('./solver.js'), L = S.L, H = require('./hand4.js'), base = H[+process.argv[2] - 1], wj = JSON.parse(process.argv[3]), from = JSON.parse(process.argv[4]), maxR = +process.argv[5], N = +process.argv[6];
let seed = +(process.argv[7] || 1); const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)], rad = d => d * Math.PI / 180;
const LAMPS = [() => ({ x: -4, z: ri(-6, -2), h: 2.8, a: 0, reach: 6, cone: pick([0.5, 0.6]) }), () => ({ x: 4, z: ri(-6, -2), h: 2.8, a: Math.PI, reach: 6, cone: pick([0.5, 0.6]) }),
  () => { const x = pick([-4, 4]), z = -7, tx = ri(-2, 2), tz = ri(-4, 0); return { x, z, h: pick([2.2, 2.6]), a: Math.atan2(tz - z, tx - x), reach: Math.hypot(tx - x, tz - z), cone: pick([0.5, 0.6, 0.7]) }; },
  () => ({ x: 0, z: -6, h: pick([2.0, 2.4]), a: rad(90), reach: pick([4, 6]), cone: pick([0.55, 0.65]) })];
const out = [];
for(let k = 0; k < N; k++){ const lv = JSON.parse(JSON.stringify(base)), lamp = pick(LAMPS)(), li = lv.lamps.length - 1; lv.lamps[li] = lamp; const g = lv.map.map(r => r.split(''));
  for(let r = 0; r <= maxR; r++) for(let c = 0; c < 9; c++) if(g[r][c] === '#') g[r][c] = '.';
  const lc = Math.round(lamp.x + 4), lr = Math.round(lamp.z + 7), cr = []; const n = ri(2, 4); for(let i = 0; i < n; i++){ for(let t = 0; t < 30; t++){ const c = ri(0, 8), r = ri(1, maxR); if(g[r][c] !== '.' || Math.abs(c - lc) + Math.abs(r - lr) < 2 || (r <= 1 && c >= 3 && c <= 5)) continue; g[r][c] = '#'; cr.push([c, r]); break; } }
  lv.map = g.map(r => r.join('')); const P = L.parse(lv), w = Object.assign(L.world0(P), wj);
  const a = S.solveStatic(lv, { world0: w, from, noAct: true, plan: true }); if(!a.ok) continue; if(S.solveStatic(lv, { world0: w, from, noAct: true, noShadow: true, opt: true }).ok) continue;
  let need = 0; for(const [c, r] of cr){ const v = JSON.parse(JSON.stringify(lv)); const gg = v.map.map(x => x.split('')); gg[r][c] = '.'; v.map = gg.map(x => x.join('')); if(!S.solveStatic(v, { world0: Object.assign(L.world0(L.parse(v)), wj), from, noAct: true, opt: true }).ok) need++; }
  if(need < 2) continue; const len = a.plan[0].path.length; out.push({ need, n: cr.length, len, lamp, map: lv.map.slice(0, maxR + 1) }); }
out.sort((a, b) => b.need - a.need || b.len - a.len); console.log('rasta', out.length);
for(const o of out.slice(0, +(process.env.TOPN || 4))){ console.log(JSON.stringify({ need: o.need, n: o.n, len: o.len, lamp: o.lamp })); console.log(o.map.join('\n')); }
