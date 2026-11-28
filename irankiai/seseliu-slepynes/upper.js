/* Ar viršutinė dalis (po galvosūkio arenoje) reikalauja šešėlių: node upper.js <nr> '<pasaulis>' '[x,z]' */
const S = require('./solver.js'), L = S.L, H = require('./hand4.js'), lv = H[+process.argv[2] - 1], P = L.parse(lv), w = Object.assign(L.world0(P), JSON.parse(process.argv[3])), from = JSON.parse(process.argv[4]);
const a = S.solveStatic(lv, { world0: w, from, noAct: true }), b = S.solveStatic(lv, { world0: w, from, noAct: true, noShadow: true, opt: true }), c = S.solveStatic(lv, { world0: w, from, noAct: true, noLight: true, plan: true });
console.log('viršus: su atsarga', a.ok ? 'įveikiamas' : 'NE', '| be šešėlių', b.ok ? 'ĮVEIKIAMAS (per lengva)' : 'ne (gerai)');
