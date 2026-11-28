/* Arenos galvosūkių paieška 4 aukštui (tikras tikrintuvas): node arena4.js <šablonas> <bandymų> <sėkla> [minGylis] [minKlaidingų]
   Viršutinė kambario dalis – didelė lempa, kurią užgesina dėžė ant mygtuko arenoje; arenoje – sienos, sūriai, dėžė, žema lempa. */
const S = require('./solver.js'), L = S.L, { analyse } = require('./deep.js');
let seed = +(process.argv[4] || 1); const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
const TOP = [".........", ".........", "T........", ".........", ".........", ".........", ".........", ".........", ".........", "........."];
const TPL = {
  /* trys sūriai, dėžė, mygtukas; žema lempa arenos vakaruose (šešėliai – į rytus) */
  s3: () => ({ rows: [12, 14], lamps: [{ x: 0, z: -1, h: 3.4, a: 0, reach: 0.01, cone: 1.05 }, { x: -4, z: ri(5, 7), h: pick([0.9, 1.2]), a: 0, reach: 6, cone: pick([0.35, 0.5]) }], walls: [1, 3], cheese: 3, box: 1, btn: 1, gate: pick(['XXXXXXXgg', 'ggXXXXXXX', 'XXXXggXXX']) }),
  /* tas pats, bet lempa arenos rytuose (šešėliai – į vakarus) */
  s3e: () => ({ rows: [12, 14], lamps: [{ x: 0, z: -1, h: 3.4, a: 0, reach: 0.01, cone: 1.05 }, { x: 4, z: ri(5, 7), h: pick([0.9, 1.2]), a: Math.PI, reach: 6, cone: pick([0.35, 0.5]) }], walls: [1, 3], cheese: 3, box: 1, btn: 1, gate: pick(['XXXXXXXgg', 'ggXXXXXXX', 'XXXXggXXX']) }),
  /* sūrio ratas: rieda, kol atsitrenkia; jį reikia sustabdyti ant mygtuko (penkių eilučių arena) */
  ice: () => ({ rows: [10, 14], lamps: [{ x: 0, z: -3, h: 3.4, a: 0, reach: 0.01, cone: 1.05 }, { x: pick([-4, 4]), z: ri(3, 7), h: pick([0.9, 1.2]), a: 0, reach: 6, cone: pick([0.35, 0.5]) }], walls: [4, 8], cheese: 0, box: 0, wheel: 1, btn: 1, gate: pick(['XXXXXXXgg', 'ggXXXXXXX', 'XXXXggXXX']) }),
  ice2: () => ({ rows: [10, 14], lamps: [{ x: 0, z: -3, h: 3.4, a: 0, reach: 0.01, cone: 1.05 }, { x: pick([-4, 4]), z: ri(3, 7), h: pick([0.9, 1.2]), a: 0, reach: 6, cone: pick([0.35, 0.5]) }], walls: [3, 7], cheese: 1, box: 0, wheel: 1, btn: 1, gate: pick(['XXXXXXXgg', 'ggXXXXXXX', 'XXXXggXXX']) }),
  /* dvi virvės ir dėžė: maišai krenta į areną (tampa kliūtimi ir šešėliu) */
  ropes: () => ({ rows: [11, 14], lamps: [{ x: 0, z: -2, h: 3.4, a: 0, reach: 0.01, cone: 1.05 }, { x: pick([-4, 4]), z: ri(4, 7), h: pick([0.9, 1.2]), a: 0, reach: 6, cone: pick([0.35, 0.5]) }], walls: [1, 3], cheese: 0, box: 1, btn: 1, ropes: 2, gate: pick(['XXXXXXXgg', 'ggXXXXXXX', 'XXXXggXXX']) }),
  /* du kabeliai (abi didžiosios lempos), mygtukas (antroji), dėžė, sūris */
  cab: () => ({ rows: [11, 14], lamps: [{ x: 0, z: -2, h: 3.4, a: 0, reach: 0.01, cone: 1.05 }, { x: pick([-4, 4]), z: ri(4, 7), h: pick([0.9, 1.2]), a: 0, reach: 6, cone: pick([0.35, 0.5]) }, { x: 0, z: -6, h: 3.2, a: 0, reach: 0.01, cone: 1.0 }], walls: [1, 3], cheese: 1, box: 1, btn: 1, cables: 2, gate: pick(['XXXXXXXgg', 'ggXXXXXXX', 'XXXXggXXX']) }),
  /* „Kabelis ar mygtukas?“: kabelis 0 – didžioji lempa, kabelis 1 – žema arenos lempa, mygtukas – durų lempa; dėžė, sūris */
  cab2: () => ({ rows: [11, 14], lamps: [{ x: 0, z: -2, h: 3.4, a: 0, reach: 0.01, cone: 1.05 }, { x: pick([-4, 4]), z: ri(4, 7), h: pick([0.9, 1.2]), a: 0, reach: 6, cone: pick([0.35, 0.5]) }, { x: 0, z: -6, h: 3.2, a: 0, reach: 0.01, cone: 1.0 }], walls: [2, 4], cheese: 1, box: 1, btn: 1, cables: 2, cabL: [0, 1], gate: pick(['XXXXXXXgg', 'ggXXXXXXX', 'XXXXggXXX', 'XXgXXXgXX']) }),
  /* keturių eilučių arena */
  s3b: () => ({ rows: [11, 14], lamps: [{ x: 0, z: -2, h: 3.4, a: 0, reach: 0.01, cone: 1.0 }, { x: pick([-4, 4]), z: ri(4, 7), h: pick([0.9, 1.2]), a: 0, reach: 6, cone: pick([0.35, 0.5]) }], walls: [2, 4], cheese: 3, box: 1, btn: 1, gate: pick(['XXXXXXXgg', 'ggXXXXXXX', 'XXXXggXXX']) })
};
const name = process.argv[2], NTRY = +(process.argv[3] || 100), DMIN = +(process.argv[5] || 7), XMIN = +(process.argv[6] || 3);
function make(){ const t = TPL[name](); const L2 = t.lamps[1]; if(L2.x > 0) L2.a = Math.PI; const g = TOP.concat([]).map(r => r.split('')); while(g.length < 15) g.push('.........'.split(''));
  const gr = t.rows[0] - 1; g[gr] = t.gate.split(''); const cells = []; for(let r = t.rows[0]; r <= t.rows[1]; r++) for(let c = 0; c < 9; c++) cells.push([c, r]);
  const lc = Math.round(L2.x + 4), lr = Math.round(L2.z + 7); const used = new Set([lc + ',' + lr]); const take = () => { for(let k = 0; k < 60; k++){ const [c, r] = pick(cells); if(used.has(c + ',' + r)) continue; used.add(c + ',' + r); return [c, r]; } return null; };
  for(let i = 0, n = ri(t.walls[0], t.walls[1]); i < n; i++){ const p = take(); g[p[1]][p[0]] = 'X'; }
  for(let i = 0; i < t.cheese; i++){ const p = take(); g[p[1]][p[0]] = 'S'; } for(let i = 0; i < t.box; i++){ const p = take(); g[p[1]][p[0]] = 'B'; } for(let i = 0; i < (t.wheel || 0); i++){ const p = take(); g[p[1]][p[0]] = 'W'; }
  const b = take(), m = take(); if(!b || !m) return null; g[m[1]][m[0]] = 'M';
  const lv = { map: g.map(r => r.join('')), lamps: t.lamps, buttons: [[b[0], b[1], [t.cables ? 2 : 0]]] };
  if(t.ropes){ lv.ropes = []; for(let i = 0; i < t.ropes; i++){ const a = take(), q = take(); if(!a || !q) return null; lv.ropes.push([a[0], a[1], q[0], q[1]]); } }
  if(t.cables){ lv.cables = []; for(let i = 0; i < t.cables; i++){ const a = take(); if(!a) return null; lv.cables.push([a[0], a[1], t.cabL ? t.cabL[i] : (i === 0 ? 0 : 2)]); } }
  return lv; }
const why = {}, no = k => { why[k] = (why[k] || 0) + 1; return null; };
function evalLv(lv){ if(!S.startSafe(lv)) return no('start'); const P = L.parse(lv);
  if(S.solveStatic(lv, { noAct: true, opt: true }).ok) return no('noAct');
  const r = S.solveStatic(lv, { maxDepth: 18, maxStates: 6000 }); if(!r.ok) return no(r.over ? 'over' : 'unsolv'); if(r.depth < DMIN) return no('shallow');
  const items = [].concat(P.boxes.map((_, i) => ['push', i]), P.wheels.map((_, i) => ['roll', i]), P.cheese.map((_, i) => ['cheese', i]), P.ropes.map((_, i) => ['rope', i]), P.cables.map((_, i) => ['cable', i]));
  const trap = [];
  for(const [t, i] of items){ const q = S.solveStatic(lv, { opt: true, skip: a => a.type === t && a.i === i, maxDepth: 18, maxStates: 6000 }); if(q.ok || q.over){ if(t !== 'cable' && t !== 'rope') return no('unneeded');
      /* nereikalinga virvė ar kabelis tinka tik kaip spąstai: padarius iš karto – neįveikiama */
      const w = L.apply(P, L.world0(P), { type: t, i }, 0), z = S.solveStatic(lv, { opt: true, world0: w, maxDepth: 18, maxStates: 6000 }); if(z.ok || z.over) return no('unneeded'); trap.push([t, i]); } }
  if(trap.length > 1) return no('twoTraps'); if(trap.length) lv.traps = trap;
  for(let i = 0; i < P.buttons.length; i++){ const q = S.solveStatic(Object.assign({}, lv, { buttons: [] }), { opt: true, maxDepth: 18, maxStates: 6000 }); if(q.ok || q.over) return no('btnUnneeded'); }
  const a = analyse(lv); if(!a.ok) return no('analyse'); if(a.dead < XMIN) return no('fewDead');
  return { d: r.depth, dead: a.dead, alt: a.alt, steps: a.steps }; }
let found = 0; for(let k = 0; k < NTRY; k++){ let lv = null; for(let q = 0; q < 8 && !(lv && S.startSafe(lv)); q++) lv = make(); if(!lv) continue; const e = evalLv(lv); if(e){ found++; console.log(JSON.stringify({ tpl: name, e: { d: e.d, dead: e.dead, alt: e.alt }, lv })); console.log(lv.map.slice(9).join('\n'), '\nmygtukas', JSON.stringify(lv.buttons[0].slice(0, 2)), 'lempa', JSON.stringify([lv.lamps[1].x + 4, lv.lamps[1].z + 7])); console.log(e.steps.join('\n')); } }
console.log('#', name, 'rasta', found, 'iš', NTRY, JSON.stringify(why));
