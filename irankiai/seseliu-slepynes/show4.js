/* kandidato peržiūra: node show4.js <failas> <nr> */
const S = require('./solver.js'), L = S.L, fs = require('fs'), { analyse } = require('./deep.js');
const c = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(l => l.startsWith('{"tpl"')).map(l => JSON.parse(l))[+process.argv[3]], lv = c.lv;
console.log(JSON.stringify(lv)); console.log(lv.map.join('\n')); const a = analyse(lv); console.log(a.steps.join('\n'));
const P = L.parse(lv), r = S.solveStatic(lv, { plan: true, maxDepth: 30, maxStates: 8000 }); let w = L.world0(P);
console.log(S.map(lv, [0], w).split('\n').slice(21).join('\n'));
for(const p of r.plan){ if(!p.act) break; w = L.apply(P, w, p.act, 0); console.log('-- po ' + p.act.type + p.act.i + (p.act.dc || p.act.dr ? '(' + p.act.dc + ',' + p.act.dr + ')' : '')); console.log(S.map(lv, [0], w).split('\n').slice(21).join('\n')); }
