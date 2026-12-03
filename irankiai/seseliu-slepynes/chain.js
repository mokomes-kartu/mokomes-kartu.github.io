/* Kelių kambarių (laukas up) patikra – bendra pick.js ir tn.js: įveikiamas su atsarga ir „patogiai“ (juosta ≤ 40 %), be šešėlių – ne (ir su veiksmais),
   kiekvienas daiktas būtinas (palankiausiu vertinimu), spąstai (traps, early, decoys – aprašomi tame kambaryje, kuriame yra daiktas), pelytės neužspaudžia vartai, tūbelės paimamos.
   Kambarys su judančia lempa: jame negali būti veiksmų, o įėjimo vietos turi būti visada tamsios. */
const S = require('./solver.js'), L = S.L, B = { maxDepth: 40, maxStates: +process.env.MAXS || 80000 };
const nm = a => a.type + a.i + (a.thru ? '⇑' : a.dc || a.dr ? (a.dc > 0 ? '→' : a.dc < 0 ? '←' : a.dr > 0 ? '↓' : '↑') : '');
const planS = r => r.plan.map(p => '[' + (p.part + 1) + '] ' + (p.act ? nm(p.act) : p.go === 'door' ? 'durys' : (p.hole ? 'urveliu į ' : p.dyn ? 'perbėga į ' : 'į ') + (p.go + 1))).join(' → ');
function check(lv, verbose){
  const lvs = L.chain(lv), Ps = L.parseAll(lv), say = verbose ? (...a) => console.log(...a) : () => {}, solve = o => S.solveChain(lv, Object.assign({}, B, o)), bad = [];
  const desc = r => r.ok ? 'veiksmų ' + r.depth + (r.plan ? ': ' + planS(r) : '') : 'NE' + (r.over ? ' (per daug būsenų)' : '');
  const safe = S.startSafe(lv); say('pradžia saugi:', safe); if(!safe) bad.push('PRADŽIA NESAUGI');
  const r = solve({ plan: verbose }); say('su atsarga:', desc(r)); if(!r.ok) bad.push('NEĮVEIKIAMAS');
  const cf = solve({ LIM: 16 }); say('patogiai (juosta ≤ 40 %):', cf.ok ? 'taip' : 'NE'); if(!cf.ok) bad.push('NEPATOGUS');
  const ro = solve({ opt: true, plan: verbose }); say('palankiai:', desc(ro));
  const ns = solve({ opt: true, noShadow: true }); say('be šešėlių (palankiai):', ns.ok ? 'ĮVEIKIAMAS – blogai' : ns.over ? 'PER DAUG BŪSENŲ' : 'ne (gerai)'); if(ns.ok || ns.over) bad.push('BE ŠEŠĖLIŲ ĮVEIKIAMAS');
  if(verbose) say('be veiksmų (palankiai):', solve({ opt: true, noAct: true }).ok ? 'įveikiamas' : 'ne');
  const trap = (r.trapped || 0) + (ro.trapped || 0); if(trap){ bad.push('UŽSPAUDIMAS VARTUOSE'); say('[!] užspaudimas vartuose ×' + trap); }
  let n = 0; const skipSet = new Set(); lvs.forEach((v, pi) => { for(const k of ['traps', 'decoys']) (v[k] || []).forEach(d => skipSet.add(pi + ':' + d.join())); });
  Ps.forEach((P, pi) => {
    const items = [].concat(P.boxes.slice(0, P.ghost0).map((_, i) => ['push', i]), P.wheels.map((_, i) => ['roll', i]), P.cheese.map((_, i) => ['cheese', i]), P.ropes.map((_, i) => ['rope', i]), P.cables.map((_, i) => ['cable', i]), P.switches.map((_, i) => ['switch', i]), P.drops.map((_, i) => ['drop', i]), P.holes.map((h, i) => h[5] ? null : ['hole', i]).filter(Boolean), P.thru ? [['thru', 0]] : []); n += items.length + P.buttons.length;
    if(S.dynPart(P)){ if(items.length) bad.push((pi + 1) + ':JUDANČIOS LEMPOS KAMBARYJE YRA VEIKSMŲ'); if(!S.entryDark(P, L.worlds0(Ps)[pi])) bad.push((pi + 1) + ':ĮĖJIMAS NE VISADA TAMSUS'); }
    for(const [t, i] of items){ if(skipSet.has(pi + ':' + t + ',' + i)) continue;
      const skip = t === 'hole' ? (a, part, Pq) => a.type === 'hole' && S.holeKey(Pq, a) === pi + ':' + i : t === 'thru' ? (a, part) => part === pi && a.type === 'push' && a.thru : (a, part) => part === pi && a.type === t && a.i === i;
      const q = solve({ opt: true, skip, plan: verbose }); say('  [' + (pi + 1) + '] be ' + t + i + ':', q.ok ? 'ĮVEIKIAMAS – nebūtinas! ' + planS(q) : q.over ? 'PER DAUG BŪSENŲ' : 'ne (gerai)'); if(q.ok || q.over) bad.push((pi + 1) + ':' + t + i + ':NEBŪTINAS'); }
    P.buttons.forEach((_, k) => { const v = JSON.parse(JSON.stringify(lv)); L.chain(v)[pi].buttons.splice(k, 1); const q = S.solveChain(v, Object.assign({ opt: true }, B)); say('  [' + (pi + 1) + '] be mygtuko' + k + ':', q.ok ? 'ĮVEIKIAMAS – nebūtinas!' : 'ne (gerai)'); if(q.ok || q.over) bad.push((pi + 1) + ':mygtukas' + k + ':NEBŪTINAS'); });
    for(const [t, i] of lvs[pi].decoys || []){ const v = JSON.parse(JSON.stringify(lv)), c = L.chain(v), w = S.without(c[pi], t, i); if(pi) c[pi - 1].up = w; const q = S.solveChain(pi ? v : w, Object.assign({ opt: true }, B)); say('  [' + (pi + 1) + '] skydas ' + t + i + ': be jo', q.ok ? 'ĮVEIKIAMAS – nebūtinas!' : 'ne (gerai)'); if(q.ok || q.over) bad.push((pi + 1) + ':' + t + i + ':SKYDAS NEBŪTINAS'); }
    for(const [t, i] of (lvs[pi].traps || []).concat(lvs[pi].early || [])){ const ws = L.act(Ps, L.worlds0(Ps), pi, { type: t, i }, 0), q = solve({ opt: true, worlds: ws }); say('  [' + (pi + 1) + '] spąstai ' + t + i + ': padarius iš karto', q.ok ? 'ĮVEIKIAMAS – ne spąstai!' : 'neįveikiamas (gerai)'); if(q.ok || q.over) bad.push((pi + 1) + ':' + t + i + ':NE SPĄSTAI'); }
    for(const [x, z] of P.tubes){ const ok = S.tubeOK(lv, pi, x, z, B); say('  [' + (pi + 1) + '] tūbelė', (x + 4) + ',' + (z + 7), ok ? 'paimama' : 'NEPAIMAMA (arba po jos nebeįveikiama)'); if(!ok) bad.push((pi + 1) + ':TŪBELĖ NEPAIMAMA'); }
  });
  const tubes = Ps.reduce((s, P) => s + P.tubes.length, 0);
  return { ok: !bad.length, r, bad, info: (Ps.length === 2 ? 'dvigubas' : Ps.length + ' kambariai') + ': ' + (r.ok ? 'veiksmų ' + r.depth : 'NE') + ', patogiai ' + (cf.ok ? 'taip' : 'NE') + ', be šešėlių ' + (ns.ok ? 'ĮVEIKIAMAS' : 'ne') + ', daiktų ' + n + (bad.length ? ' – ' + bad.join(' ') : ' – visi būtini') + ' – tūbelių ' + tubes };
}
module.exports = { check, planS, nm, B };
