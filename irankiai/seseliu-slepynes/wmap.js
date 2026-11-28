/* žemėlapis su pakeistu pasauliu: node wmap.js <nr> '<world json>' */
const S = require('./solver.js'), L = S.L, H = require('./hand4.js'), lv = H[+process.argv[2] - 1], P = L.parse(lv), w = Object.assign(L.world0(P), JSON.parse(process.argv[3] || '{}'));
console.log(S.map(lv, [+(process.argv[4] || 0)], w));
