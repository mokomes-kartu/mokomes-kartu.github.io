/* Naujų 4 aukšto kambarių (hand4.js) patikra: node tn.js <nr.> [plan]
   Tikrina: pradžia saugi; įveikiamas su atsarga ir „patogiai“ (juosta ≤ 40 %); be šešėlių – ne; kiekvienas daiktas būtinas (palankiausiu vertinimu);
   spąstai (traps – veiksmo daryti nereikia, padarius neįveikiama; early – veiksmas būtinas, bet padarius jį pirmą neįveikiama; decoys – daikto liesti negalima);
   ar pelytės niekur neužspaudžia vartai. Keli kambariai iš eilės (laukas up) tikrinami chain.js (solveChain). */
const S = require('./solver.js'), L = S.L, H = require(process.env.ROOMS || './hand4.js'), lv = H[+process.argv[2] - 1], dbl = !!lv.up, lvs = L.chain(lv), Ps = L.parseAll(lv);
if(dbl){ const C = require('./chain.js'), q = C.check(lv, true); console.log(q.ok ? 'OK –' : 'BLOGAI –', q.info); const ws = L.worlds0(Ps); lvs.forEach((v, pi) => { console.log('--- ' + (pi + 1) + ' kambarys'); console.log(S.map(v, S.dynPart(Ps[pi]) ? [0, 1.5, 3] : [0], ws[pi], Ps[pi])); });
  if(process.argv[3] && q.r.ok){ let w2 = ws; console.log('-- po visų veiksmų:'); for(const p of S.solveChain(lv, Object.assign({ plan: true }, C.B)).plan) if(p.act) w2 = L.act(Ps, w2, p.part, p.act, 0); lvs.forEach((v, pi) => { console.log('--- ' + (pi + 1) + ' kambarys'); console.log(S.map(v, [0], w2[pi], Ps[pi])); }); }
  process.exit(0); }
const base = { maxDepth: 40, maxStates: 20000 }, solve = o => S.solveStatic(lv, Object.assign({}, base, o));
const nm = a => a.type + a.i + (a.dc || a.dr ? (a.dc > 0 ? '→' : a.dc < 0 ? '←' : a.dr > 0 ? '↓' : '↑') : '');
const planS = r => r.plan.map(p => (dbl ? '[' + (p.part + 1) + '] ' : '') + (p.act ? nm(p.act) : p.go === 'door' || p.go === undefined || p.go === null ? 'durys' : p.go === 1 ? 'į antrą' : 'atgal į pirmą')).join(' → ');
const desc = r => r.ok ? 'veiksmų ' + r.depth + (r.plan ? ': ' + planS(r) : '') + (r.trapped ? '  [!] UŽSPAUDIMAS VARTUOSE ×' + r.trapped : '') : 'NE' + (r.over ? ' (per daug būsenų)' : '');
console.log('pradžia saugi:', S.startSafe(lv));
const r = solve({ plan: true }); console.log('su atsarga:', desc(r));
console.log('patogiai (juosta ≤ 40 %):', solve({ LIM: 16 }).ok ? 'taip' : 'NE', '| (≤ 50 %):', solve({ LIM: 20 }).ok ? 'taip' : 'NE');
const ro = solve({ opt: true, plan: true }); console.log('palankiai:', desc(ro));
console.log('be šešėlių (palankiai):', solve({ opt: true, noShadow: true }).ok ? 'ĮVEIKIAMAS – blogai' : 'ne (gerai)');
console.log('be veiksmų (palankiai):', solve({ opt: true, noAct: true }).ok ? 'ĮVEIKIAMAS – blogai' : 'ne (gerai)');
const skipSet = new Set(); for(const k of ['traps', 'decoys']) lvs.forEach((v, pi) => (v[k] || []).forEach(d => skipSet.add(pi + ':' + d.join())));
Ps.forEach((P, pi) => { const items = [].concat(P.boxes.map((_, i) => ['push', i]), P.wheels.map((_, i) => ['roll', i]), P.cheese.map((_, i) => ['cheese', i]), P.ropes.map((_, i) => ['rope', i]), P.cables.map((_, i) => ['cable', i]), P.switches.map((_, i) => ['switch', i]), P.drops.map((_, i) => ['drop', i]), P.holes.map((_, i) => ['hole', i]));
  for(const [t, i] of items){ if(skipSet.has(pi + ':' + t + ',' + i)) continue; const q = solve({ opt: true, plan: true, skip: (a, part) => (part === undefined || part === pi) && a.type === t && a.i === i }); console.log('  ' + (dbl ? '[' + (pi + 1) + '] ' : '') + 'be ' + t + i + ':', q.ok ? 'ĮVEIKIAMAS – nebūtinas! ' + planS(q) : 'ne (gerai)'); }
  P.buttons.forEach((_, k) => { const v = JSON.parse(JSON.stringify(lvs)); v[pi].buttons.splice(k, 1); const q = S.solveStatic(v[0], Object.assign({ opt: true }, base)); console.log('  be mygtuko' + k + ':', q.ok ? 'ĮVEIKIAMAS – nebūtinas!' : 'ne (gerai)'); }); });
if(!dbl){ const P = Ps[0];
  for(const [t, i] of lv.decoys || []){ const q = S.solveStatic(S.without(lv, t, i), Object.assign({ opt: true }, base)); console.log('  skydas ' + t + i + ': be jo', q.ok ? 'ĮVEIKIAMAS – nebūtinas!' : 'ne (gerai)'); }
  for(const [t, i] of (lv.traps || []).concat(lv.early || [])){ const w = L.apply(P, L.world0(P), { type: t, i }, 0), q = S.solveStatic(lv, Object.assign({ opt: true, world0: w }, base)); console.log('  spąstai ' + t + i + ': padarius iš karto', q.ok ? 'ĮVEIKIAMAS – ne spąstai!' : 'neįveikiamas (gerai)'); }
  /* tūbelės: pasiekiama ir po to dar galima baigti (su atsarga); paieška per būsenas – iki tūbelės, tada nuo jos */
  for(const [x, z] of P.tubes){ const c0 = S.cellOf([x, z]); let got = null;
    /* būsenų paieška: kurioje būsenoje tūbelė pasiekiama ir iš ten kambarys dar įveikiamas */
    const seen = new Set(), queue = [{ w: L.world0(P), from: P.start }];
    for(let h = 0; h < queue.length && h < 400 && !got; h++){ const nd = queue[h], F = S.fields(P, nd.w, {}), R = S.reach(F, [{ c: S.cellOf(nd.from), m: 0 }], 26), key = JSON.stringify(nd.w) + '|' + R.m.reduce((s, v, c) => v === 0 ? (s * 31 + c) >>> 0 : s, 0); if(seen.has(key)) continue; seen.add(key);
      let tc = -1; for(let c = 0; c < S.N; c++) if(R.m[c] < 26 && Math.hypot(S.X(c) - x, S.Z(c) - z) < 0.45){ tc = c; break; }
      if(tc >= 0 && S.solveStatic(lv, Object.assign({ world0: nd.w, from: [S.X(tc), S.Z(tc)] }, base)).ok){ got = true; break; }
      const acts = new Map(); for(let c = 0; c < S.N; c++){ if(!F.free[c] || R.m[c] >= 26) continue; const a = L.action(P, nd.w, S.X(c), S.Z(c)); if(!a || !a.ok || a.type === 'hole') continue; if(!(a.type === 'push' || a.type === 'roll' || a.type === 'switch') && F.lit[c]) continue; const k = nm(a); if(!acts.has(k)) acts.set(k, [a, c]); }
      for(const [a, c] of acts.values()) queue.push({ w: L.apply(P, nd.w, a, 0), from: [S.X(c), S.Z(c)] }); }
    console.log('  tūbelė', (x + 4) + ',' + (z + 7), got ? 'paimama' : 'NEPAIMAMA (arba po jos nebeįveikiama)'); } }
lvs.forEach((v, pi) => { if(dbl) console.log('--- ' + (pi + 1) + ' kambarys'); console.log(S.map(v, [0])); });
if(process.argv[3] && r.ok && !dbl){ const P = Ps[0]; let w = L.world0(P); for(const p of r.plan) if(p.act) w = L.apply(P, w, p.act); console.log('-- po veiksmų:'); console.log(S.map(lv, [0], w)); }
