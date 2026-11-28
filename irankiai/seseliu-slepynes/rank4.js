/* Kandidatų įvertinimas: node rank4.js <failas> — ar žemoji arenos lempa svarbi (be jos – mažiau veiksmų ar ne visi daiktai būtini), kiek klaidingų graužimų */
const S = require('./solver.js'), L = S.L, fs = require('fs');
const rows = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(l => l.startsWith('{"tpl"')).map(l => JSON.parse(l));
for(const [k, c] of rows.entries()){ const lv = c.lv, P = L.parse(lv), noL = Object.assign({}, lv, { lamps: [lv.lamps[0]] });
  const a = S.solveStatic(noL, { maxDepth: 18, maxStates: 6000 }); let unneeded = 0;
  for(const [t, i] of [].concat(P.boxes.map((_, i) => ['push', i]), P.wheels.map((_, i) => ['roll', i]), P.cheese.map((_, i) => ['cheese', i]))){ const q = S.solveStatic(noL, { opt: true, skip: x => x.type === t && x.i === i, maxDepth: 18, maxStates: 6000 }); if(q.ok) unneeded++; }
  const gnawDead = (c.e.steps || []).join(' ').match(/klaidingi:[^\]]*cheese/g);
  console.log(k, JSON.stringify(c.e), '| be žemos lempos:', a.ok ? 'veiksmų ' + a.depth : 'NE', 'nebūtinų daiktų', unneeded); }
