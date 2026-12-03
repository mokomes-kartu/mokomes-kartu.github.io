/* Šešėlių slėpynės – žaidimo taisyklės be vaizdo: kambario langeliai, kliūtys, šviesa ir šešėlis, pelytės veiksmai.
   Tą patį failą naudoja ir žaidimas (slepynes.js), ir kambarių tikrintuvas, todėl patikrinti kambariai žaidime elgiasi lygiai taip pat.
   Kambarys – 9 × 15 langelių (langelis 1 × 1). Žemėlapio ženklai:
     .  grindys      #  dėžė           O  vaza (kolona)     =  žemas darbastalis (šviesos neužstoja)
     X  siena        B  stumiama dėžė  S  sūris (galima pragraužti)   W  sūrio ratas (pastumtas rieda, kol į ką nors atsitrenkia)
     M  pelytės pradžia               T  dažų tūbelė        g  grotelės grindyse (pelytė pereina, dėžės ant jų užstumti negalima)
     +  vielos tvorelė (pelytė ir dėžės nepraeina, šviesa – kiaurai)
   Durys visada viršuje per vidurį. Kiti dalykai aprašomi atskirai: lamps (lempos; blink: [dega s, nedega s] – žybsi; off – iš pradžių išjungta),
   switches ([c, r, [lempų nr.]] – jungiklis perjungia lempas), buttons ([c, r, [lempų nr.]] – grindų mygtukas: lempos nedega, kol ant jo stovi dėžė ar pelytė),
   timers ([c, r, [lempų nr.], sekundės] – jungiklis su laikmačiu: lempos užgęsta tik nurodytam laikui), ropes ([kuoliuko c, r, maišo c, r]),
   cables ([c, r, lempos nr.]), cat ({ p: kelio taškai, v: greitis, wait: kiek stovi apsisukdamas, range ir fov: kaip toli ir kokiu kampu mato }).
   4 aukšto daiktai: gates ([jutiklio c, r, [[vartų c, r], ...]] – vartai uždaryti, kol šviesos jutiklis apšviestas; kai jutiklis šešėlyje – atviri;
   pelytės nuspaustas mygtukas vartams įtakos neturi), drops ([kuoliuko c, r, lempos nr., naujas aukštis] – lempa ant virvės: nugraužus virvę ji nusileidžia,
   šviečia ta pačia kryptimi, todėl šviesos dėmė pasislenka arčiau lempos, o šešėliai pailgėja), holes ([c1, r1, c2, r2] – urvelis: įlindus viename gale išlendama kitame;
   pralenda tik pelytė). Lempos laukai: ride: dėžės nr. – prožektorius ant vežimėlio (važiuoja kartu su stumiama dėže), hang: true – kabo, be stovo.
   Keli kambariai iš eilės: kambario aprašas turi lauką up (kitas kambarys už durų; jo up – trečias ir t. t.). Kambariai numeruojami nuo 0.
   Ryšiai tarp kambarių: lempos numeris jungiklyje ar kabelyje 100 × (kambario nr. + 1) + lempos nr. – kito kambario lempa (pvz., 201 – antrojo kambario lempa nr. 1);
   gates ketvirtas narys – kambario nr., kuriame stovi vartai (jutiklis – šiame); ropes penktas narys – kambario nr., kuriame nukrenta maišas (kuoliukas – šiame);
   holes penktas narys – kambario nr., kuriame yra antrasis urvelio galas; thru: true – stumiamą dėžę galima prastumti pro duris į kitą kambarį:
   ten ji įvažiuoja pro duris ir slysta tiesiai (vidurine eile į šiaurę), kol į ką nors atsiremia; jei už durų (langelyje ARR) užimta – prastumti negalima. */
(function(root){
"use strict";
const RW = 4.5, RL = 7.5, COLS = 9, ROWS = 15, MR = 0.32, SPEED = 3.4, EYE = 0.3;
const T_SEE = 0.75, T_HIDE = 0.5, T_GNAW = 1.0, T_CAT = 0.45, CAT_EYE = 1.0;          /* per kiek laiko lempa pastebi, per kiek juosta ištuštėja, kiek trunka graužimas */
const REACH = 1.12, SIDE = 0.46, NEAR = 0.85, CAT_R = 0.45, CAT_TOUCH = CAT_R + MR + 0.08, HOLE_R = 0.6, FAR = 100, GONE = -9, ARR = [4, 12];
const cx = c => c - 4, cz = r => r - 7;
const SHAPE = { "#": ["b", 0.92, 0.92, 1.7], X: ["b", 1, 1, 2.6], "=": ["b", 1, 1, 0.6], "+": ["b", 1, 1, 0.01], O: ["c", 0.42, 1.8], B: ["b", 0.9, 0.9, 1.5], S: ["b", 1, 1, 1.7], W: ["c", 0.44, 1.3], sack: ["c", 0.45, 1.4], cat: ["c", CAT_R, 1.3] };
/* kliūtis: ["b", x, z, plotis, gylis, aukštis, rūšis, nr.] arba ["c", x, z, spindulys, aukštis, rūšis, nr.] */
function ob(kind, x, z, id){ const s = SHAPE[kind]; return s[0] === "b" ? ["b", x, z, s[1], s[2], s[3], kind, id] : ["c", x, z, s[1], s[2], kind, id]; }
function parse(lv){
  const P = { fixed: [], boxes: [], wheels: [], cheese: [], tubes: [], grates: [], start: [0, 6.5], ropes: lv.ropes || [], cables: lv.cables || [], switches: lv.switches || [], buttons: lv.buttons || [], timers: lv.timers || [], lamps: lv.lamps || [], cat: lv.cat || null, gates: lv.gates || [], drops: lv.drops || [], holes: (lv.holes || []).slice(), thru: !!lv.thru, part: 0, n: 1, fgates: [], fsacks: [] };
  P.dyn = P.drops.length > 0 || P.lamps.some(l => l.ride !== undefined);
  lv.map.forEach((row, r) => { for(let c = 0; c < COLS; c++){ const ch = row[c];
    if(ch === "#" || ch === "X" || ch === "=" || ch === "O" || ch === "+") P.fixed.push(ob(ch, cx(c), cz(r))); else if(ch === "B") P.boxes.push([c, r]); else if(ch === "W") P.wheels.push([c, r]); else if(ch === "S") P.cheese.push([c, r]);
    else if(ch === "T") P.tubes.push([cx(c), cz(r)]); else if(ch === "M") P.start = [cx(c), cz(r)]; else if(ch === "g") P.grates.push([c, r]); } });
  P.ghost0 = P.boxes.length; return P;
}
/* keli kambariai iš eilės: aprašų grandinė ir jų parengimas su ryšiais tarp kambarių.
   fgates – vartai šiame kambaryje, kurių jutiklis kitame: [vartų langeliai, jutiklio kambarys, vartų nr. ten]; fsacks – maišai, kurių kuoliukas kitame: [c, r, kuoliuko kambarys, virvės nr. ten];
   urvelio į kitą kambarį antrasis galas įrašomas ir ten ([c, r, c kitur, r kitur, kambarys, 1, nr. ten]); kambariui, į kurį galima įstumti dėžes, pridedamos tuščios dėžių vietos (GONE). */
function chain(lv){ const a = []; for(let v = lv; v; v = v.up) a.push(v); return a; }
function parseAll(lv){ const Ps = chain(lv).map(parse);
  Ps.forEach((P, k) => { P.part = k; P.n = Ps.length; P.gates.forEach((g, i) => { if(g.length > 3) Ps[g[3]].fgates.push([g[2], k, i]); }); P.ropes.forEach((q, i) => { if(q.length > 4) Ps[q[4]].fsacks.push([q[2], q[3], k, i]); }); });
  Ps.forEach((P, k) => { P.holes.slice().forEach((h, i) => { if(h.length > 4 && !h[5]) Ps[h[4]].holes.push([h[2], h[3], h[0], h[1], k, 1, i]); }); });
  Ps.forEach((P, k) => { if(P.thru && Ps[k + 1]) P.boxes.forEach((_, i) => { if(!P.lamps.some(l => l.ride === i)) Ps[k + 1].boxes.push([GONE, GONE]); }); });
  return Ps; }
/* kambario būsena: kur stumiamos dėžės, kuris sūris dar sveikas, kurios virvės nugraužtos, kurios lempos įjungtos (on) ir kurių kabelis nugraužtas (dead) */
const world0 = P => ({ boxes: P.boxes.map(b => b.slice()), wheels: P.wheels.map(b => b.slice()), cheese: P.cheese.map(() => true), ropes: P.ropes.map(() => false), on: P.lamps.map(L => !L.off), dead: P.lamps.map(() => false), tmr: P.timers.map(() => -1), low: P.drops.map(() => false), cut: P.cables.map(() => false), fg: P.fgates.map(() => true), fs: P.fsacks.map(() => false), thru: false });
/* lempos tokios, kokios jos yra šioje kambario būsenoje: prožektorius ant vežimėlio stovi ten, kur jo dėžė; nuleista lempa – žemiau, o jos kryptis ta pati (taikinys arčiau) */
function lampsOf(P, w){ if(!P.dyn) return P.lamps; return P.lamps.map((l, i) => { let q = l; if(l.ride !== undefined){ const b = w.boxes[l.ride]; q = Object.assign({}, l, { x: cx(b[0]), z: cz(b[1]) }); }
  P.drops.forEach((d, k) => { if(d[2] === i && (w.low || [])[k]) q = Object.assign({}, q, { h: d[3], reach: q.reach * d[3] / q.h }); }); return q; }); }
/* ar mygtukas nuspaustas: ant jo stovi dėžė arba pelytė (x, z) */
const pressed = (P, w, i, x, z) => { const b = P.buttons[i]; return w.boxes.some(q => q[0] === b[0] && q[1] === b[1]) || (w.wheels || []).some(q => q[0] === b[0] && q[1] === b[1]) || (x !== undefined && Math.abs(x - cx(b[0])) < 0.5 && Math.abs(z - cz(b[1])) < 0.5); };
/* kurios lempos iš tikrųjų šviečia, kai pelytė stovi taške (x, z) laiku t (t === null – žybsinti lempa laikoma degančia) */
function onAt(P, w, x, z, t){ const on = P.lamps.map((L, i) => w.on[i] && !w.dead[i] && !(L.blink && t !== null && t !== undefined && (t + (L.blink[2] || 0)) % (L.blink[0] + L.blink[1]) >= L.blink[0]));
  P.buttons.forEach((b, i) => { if(pressed(P, w, i, x, z)) for(const k of b[2]) on[k] = false; });
  if(t !== null && t !== undefined) P.timers.forEach((b, i) => { if(t < w.tmr[i]) for(const k of b[2]) on[k] = false; }); return on; }
/* kliūtys be vartų: nejudami daiktai, dėžės, sūrio ratai, sūris, nukritę maišai (ir tie, kurių virvė nugraužta kitame kambaryje) */
function baseObs(P, w){
  const o = P.fixed.slice(); w.boxes.forEach((b, i) => { if(b[0] >= 0) o.push(ob("B", cx(b[0]), cz(b[1]), i)); }); (w.wheels || []).forEach((b, i) => o.push(ob("W", cx(b[0]), cz(b[1]), i))); P.cheese.forEach((s, i) => { if(w.cheese[i]) o.push(ob("S", cx(s[0]), cz(s[1]), i)); });
  P.ropes.forEach((q, i) => { if(w.ropes[i] && q.length < 5) o.push(ob("sack", cx(q[2]), cz(q[3]), i)); }); P.fsacks.forEach((q, i) => { if((w.fs || [])[i]) o.push(ob("sack", cx(q[0]), cz(q[1]), FAR + i)); });
  return o;
}
/* noShadow – tikrintuvui: jutikliai vertinami taip, lyg šešėlių nebūtų */
function obstacles(P, w, noShadow){
  const o = baseObs(P, w);
  /* vartai: kol jutiklis apšviestas – uždaryti (virbai praleidžia šviesą, bet ne pelytę ir ne dėžes); vartų, kurių jutiklis kitame kambaryje, būsena – w.fg */
  if(P.gates.length){ const shut = gatesShut(P, w, noShadow ? [] : o.slice()); P.gates.forEach((g, i) => { if(shut[i] && g.length < 4) for(const q of g[2]) o.push(["b", cx(q[0]), cz(q[1]), 1, 1, 0.01, "G", i]); }); }
  P.fgates.forEach((g, i) => { if(!w.fg || w.fg[i]) for(const q of g[0]) o.push(["b", cx(q[0]), cz(q[1]), 1, 1, 0.01, "G", FAR + i]); });
  return o;
}
/* kurių vartų jutikliai apšviesti (vartai uždaryti); base – kliūtys be vartų */
function gatesShut(P, w, base){ const lamps = lampsOf(P, w), on = onAt(P, w, undefined, undefined, null); return P.gates.map(g => lit(base, lamps, on, cx(g[0]), cz(g[1]), 0)); }
/* ryšiai tarp kambarių, kurie priklauso nuo kito kambario būsenos: nukritę maišai (fs), vartai su jutikliu kitame kambaryje (fg), ar už durų laisva vieta dėžei (thru) */
function sync(Ps, ws, noShadow){
  if(Ps.length < 2) return ws;
  let out = ws.map((w, k) => { const P = Ps[k]; if(!P.fsacks.length) return w; const fs = P.fsacks.map(q => !!ws[q[2]].ropes[q[3]]); return fs.join() === w.fs.join() ? w : Object.assign({}, w, { fs }); });
  const shut = Ps.map((P, k) => P.gates.some(g => g.length > 3) ? gatesShut(P, out[k], noShadow ? [] : baseObs(P, out[k])) : null);
  out = out.map((w, k) => { const fg = Ps[k].fgates.map(g => shut[g[1]][g[2]]); return fg.join() === w.fg.join() ? w : Object.assign({}, w, { fg }); });
  return out.map((w, k) => { const thru = !!(Ps[k].thru && Ps[k + 1] && cellFree(Ps[k + 1], out[k + 1], ARR[0], ARR[1])); return thru === !!w.thru ? w : Object.assign({}, w, { thru }); });
}
const worlds0 = (Ps, noShadow) => sync(Ps, Ps.map(world0), noShadow);
const lampAngle = (L, t) => L.a + (L.rot || 0) * t + (L.sw ? L.sw[0] * Math.sin(L.sw[1] * t) : 0), lampH = (L, t) => L.h + (L.hv ? L.hv[0] * Math.sin(L.hv[1] * t) : 0);
/* katinas laiku t: eina keliu pirmyn, gale sustoja ir apsisuka (tuo metu nežiūri), grįžta atgal. Grąžina [x, z, kryptis x, kryptis z, ar žiūri] */
function catPos(cat, t){
  const p = cat.p, seg = []; let len = 0; for(let i = 1; i < p.length; i++){ const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(d); len += d; }
  const T1 = len / cat.v, W = cat.wait === undefined ? 0.8 : cat.wait, n = seg.length, dir = i => [(p[i + 1][0] - p[i][0]) / (seg[i] || 1), (p[i + 1][1] - p[i][1]) / (seg[i] || 1)];
  let u = t % (2 * (T1 + W)), back = false; if(u >= T1 + W){ u -= T1 + W; back = true; }
  if(u >= T1){ const k = W ? (u - T1) / W : 1, e = back ? p[0] : p[n], d = dir(back ? 0 : n - 1), a = Math.atan2(back ? -d[1] : d[1], back ? -d[0] : d[0]) + Math.PI * k; return [e[0], e[1], Math.cos(a), Math.sin(a), false]; }
  let s = u * cat.v; if(back) s = len - s;
  for(let i = 0; i < n; i++){ if(s <= seg[i] || i === n - 1){ const k = seg[i] ? Math.min(1, s / seg[i]) : 0, d = dir(i); return [p[i][0] + (p[i + 1][0] - p[i][0]) * k, p[i][1] + (p[i + 1][1] - p[i][1]) * k, back ? -d[0] : d[0], back ? -d[1] : d[1], true]; } s -= seg[i]; }
  return [p[0][0], p[0][1], 0, -1, true];
}
/* ar katinas (būsena c iš catPos) mato tašką (x, z): žiūri, taškas regos kūgyje ir jo neužstoja kliūtis */
function catSees(obs, cat, c, x, z){
  if(!c[4]) return false; const dx = x - c[0], dz = z - c[1], d = Math.hypot(dx, dz), R = cat.range || 6, F = cat.fov || 0.7; if(d > R) return false; if(d < 0.05) return true;
  if((dx * c[2] + dz * c[3]) / d < Math.cos(F)) return false; return !blocked(obs, c[0], CAT_EYE, c[1], x, z);
}
const withCat = (obs, cat, t) => { if(!cat) return obs; const c = catPos(cat, t); return obs.concat([ob("cat", c[0], c[1])]); };
/* ar spindulį nuo lempos (px, py, pz) iki pelytės akių (x, EYE, z) užstoja kliūtis */
function blocked(obs, px, py, pz, x, z){
  const dx = x - px, dy = EYE - py, dz = z - pz;
  for(const o of obs){
    if(o[0] === "b"){ let t0 = 0, t1 = 1, hit = true; const lo = [o[1] - o[3] / 2, 0, o[2] - o[4] / 2], hi = [o[1] + o[3] / 2, o[5], o[2] + o[4] / 2], p = [px, py, pz], d = [dx, dy, dz];
      for(let k = 0; k < 3 && hit; k++){ if(Math.abs(d[k]) < 1e-9){ if(p[k] < lo[k] || p[k] > hi[k]) hit = false; } else { let a = (lo[k] - p[k]) / d[k], b = (hi[k] - p[k]) / d[k]; if(a > b){ const s = a; a = b; b = s; } t0 = Math.max(t0, a); t1 = Math.min(t1, b); if(t0 > t1) hit = false; } }
      if(hit) return true; }
    else { const fx = px - o[1], fz = pz - o[2], A = dx * dx + dz * dz, B = 2 * (fx * dx + fz * dz), C = fx * fx + fz * fz - o[3] * o[3], D = B * B - 4 * A * C; if(D < 0 || A < 1e-9) continue;
      const s = Math.sqrt(D), t0 = Math.max(0, (-B - s) / (2 * A)), t1 = Math.min(1, (-B + s) / (2 * A)); if(t0 > t1) continue; if(py + dy * t1 <= o[4]) return true; }
  }
  return false;
}
function litBy(obs, L, x, z, t){
  const a = lampAngle(L, t), h = lampH(L, t), ax = Math.cos(a) * L.reach, az = Math.sin(a) * L.reach, al = Math.hypot(ax, h, az), vx = x - L.x, vy = EYE - h, vz = z - L.z, vl = Math.hypot(vx, vy, vz);
  if((vx * ax + vy * -h + vz * az) / (vl * al) < Math.cos(L.cone * 0.94)) return false; return !blocked(obs, L.x, h, L.z, x, z);
}
function lit(obs, lamps, on, x, z, t){ for(let i = 0; i < lamps.length; i++) if(on[i] && litBy(obs, lamps[i], x, z, t)) return true; return false; }
function solid(obs, lamps, x, z, r){
  if(Math.abs(x) > RW - r || Math.abs(z) > RL - r) return true;
  for(const o of obs){ if(o[0] === "b"){ const qx = Math.max(o[1] - o[3] / 2, Math.min(x, o[1] + o[3] / 2)), qz = Math.max(o[2] - o[4] / 2, Math.min(z, o[2] + o[4] / 2)); if(Math.hypot(x - qx, z - qz) < r) return true; } else if(Math.hypot(x - o[1], z - o[2]) < o[3] + r) return true; }
  for(const L of lamps) if(!L.hang && L.ride === undefined && Math.hypot(x - L.x, z - L.z) < 0.3 + r) return true; return false;
}
const atDoor = (x, z) => z < -RL + 0.75 && Math.abs(x) < 1.15;
/* ar į langelį galima įstumti dėžę */
function cellFree(P, w, c, r){
  if(c < 0 || r < 0 || c >= COLS || r >= ROWS || (r === 0 && c >= 3 && c <= 5)) return false; const x = cx(c), z = cz(r);
  for(const o of obstacles(P, w)) if(Math.abs(o[1] - x) < 0.5 && Math.abs(o[2] - z) < 0.5) return false;
  for(const L of lampsOf(P, w)) if(L.ride === undefined && !(L.hang && L.h >= 2) && Math.abs(L.x - x) < 0.5 && Math.abs(L.z - z) < 0.5) return false;   /* po aukštai kabančia lempa dėžė telpa */
  for(const q of P.ropes) if((q[0] === c && q[1] === r) || (q.length < 5 && q[2] === c && q[3] === r)) return false; for(const k of P.cables.concat(P.switches, P.timers, P.grates, P.drops, P.gates, P.fsacks)) if(k[0] === c && k[1] === r) return false;
  for(const g of P.gates) if(g.length < 4) for(const q of g[2]) if(q[0] === c && q[1] === r) return false; for(const g of P.fgates) for(const q of g[0]) if(q[0] === c && q[1] === r) return false;
  for(const h of P.holes) if((h[0] === c && h[1] === r) || (h.length < 5 && h[2] === c && h[3] === r)) return false;
  if(P.part > 0 && c === 4 && r >= 13) return false;   /* įėjimas iš ankstesnio kambario lieka laisvas */
  return true;
}
/* ar pelytė stovi prie pat daikto šono: grąžina kryptį ir atstumą */
function facing(x, z, ox, oz){ const dx = ox - x, dz = oz - z;
  if(Math.abs(dx) >= Math.abs(dz)) return Math.abs(dx) <= REACH && Math.abs(dz) <= SIDE ? [Math.sign(dx), 0, Math.abs(dx)] : null; return Math.abs(dz) <= REACH && Math.abs(dx) <= SIDE ? [0, Math.sign(dz), Math.abs(dz)] : null; }
/* ką pelytė gali padaryti stovėdama taške (x, z): arčiausias daiktas, su kuriuo galima ką nors veikti */
function action(P, w, x, z){
  /* pirmenybė veiksmui, kurį galima atlikti: jei arčiausia dėžė įremta, o šalia yra kita, kurią galima pastumti – stumiama ši */
  let best = null; const take = (a, d) => { if(!best || (a.ok && !best.ok) || (a.ok === best.ok && d < best.d)){ best = a; best.d = d; } };
  w.boxes.forEach((b, i) => { if(b[0] < 0) return; const f = facing(x, z, cx(b[0]), cz(b[1])); if(!f) return;
    /* dėžė prie pat durų stumiama į šiaurę – pro duris į kitą kambarį (jei ten laisva ir dėžė be prožektoriaus) */
    if(P.thru && w.thru && b[0] === 4 && b[1] === 1 && f[1] === -1 && !P.lamps.some(l => l.ride === i)) take({ type: "push", i, dc: 0, dr: -1, ok: true, thru: true }, f[2]);
    else take({ type: "push", i, dc: f[0], dr: f[1], ok: cellFree(P, w, b[0] + f[0], b[1] + f[1]) }, f[2]); });
  (w.wheels || []).forEach((b, i) => { const f = facing(x, z, cx(b[0]), cz(b[1])); if(f) take({ type: "roll", i, dc: f[0], dr: f[1], ok: cellFree(P, w, b[0] + f[0], b[1] + f[1]) }, f[2]); });
  P.cheese.forEach((s, i) => { if(!w.cheese[i]) return; const f = facing(x, z, cx(s[0]), cz(s[1])); if(f) take({ type: "cheese", i, ok: true }, f[2]); });
  P.ropes.forEach((q, i) => { if(w.ropes[i]) return; const d = Math.hypot(cx(q[0]) - x, cz(q[1]) - z); if(d <= NEAR) take({ type: "rope", i, ok: true }, d); });
  P.cables.forEach((k, i) => { if(w.dead[k[2]] || (w.cut || [])[i]) return; const d = Math.hypot(cx(k[0]) - x, cz(k[1]) - z); if(d <= NEAR) take({ type: "cable", i, ok: true }, d); });
  P.switches.forEach((k, i) => { const d = Math.hypot(cx(k[0]) - x, cz(k[1]) - z); if(d <= NEAR) take({ type: "switch", i, ok: true }, d); });
  P.timers.forEach((k, i) => { const d = Math.hypot(cx(k[0]) - x, cz(k[1]) - z); if(d <= NEAR) take({ type: "timer", i, ok: true }, d); });
  P.drops.forEach((k, i) => { if((w.low || [])[i]) return; const d = Math.hypot(cx(k[0]) - x, cz(k[1]) - z); if(d <= NEAR) take({ type: "drop", i, ok: true }, d); });
  P.holes.forEach((h, i) => { const far = h.length > 4; for(const e of far ? [0] : [0, 1]){ const d = Math.hypot(cx(h[e * 2]) - x, cz(h[e * 2 + 1]) - z); if(d <= HOLE_R) take(far ? { type: "hole", i, end: e, ok: true, part: h[4] } : { type: "hole", i, end: e, ok: true }, d); } });
  return best;
}
function apply(P, w, a, t){
  const n = { boxes: w.boxes.map(b => b.slice()), wheels: (w.wheels || []).map(b => b.slice()), cheese: w.cheese.slice(), ropes: w.ropes.slice(), on: w.on.slice(), dead: w.dead.slice(), tmr: w.tmr.slice(), low: (w.low || []).slice(), cut: (w.cut || []).slice(), fg: w.fg || [], fs: w.fs || [], thru: !!w.thru };
  if(a.type === "push"){ if(a.thru) n.boxes[a.i] = [GONE, GONE]; else { n.boxes[a.i][0] += a.dc; n.boxes[a.i][1] += a.dr; } } else if(a.type === "roll"){ const q = n.wheels[a.i]; while(cellFree(P, n, q[0] + a.dc, q[1] + a.dr)){ q[0] += a.dc; q[1] += a.dr; } } else if(a.type === "cheese") n.cheese[a.i] = false; else if(a.type === "rope") n.ropes[a.i] = true; else if(a.type === "cable"){ n.cut[a.i] = true; if(P.cables[a.i][2] < FAR) n.dead[P.cables[a.i][2]] = true; }
  else if(a.type === "switch"){ for(const k of P.switches[a.i][2]) if(k < FAR) n.on[k] = !n.on[k]; } else if(a.type === "timer") n.tmr[a.i] = (t || 0) + P.timers[a.i][3]; else if(a.type === "drop") n.low[a.i] = true;
  return n;
}
/* urvelio veiksmas: kur pelytė išlenda */
const holeExit = (P, a) => { const h = P.holes[a.i], e = 1 - a.end; return [cx(h[e * 2]), cz(h[e * 2 + 1])]; };
/* veiksmo poveikis kitiems kambariams: [rūšis, kambario nr., numeris] – jungiklis perjungia (toggle), kabelis išjungia visam laikui (dead), pro duris prastumta dėžė atsiranda kitame kambaryje (box) */
const farLamp = k => [((k / FAR) | 0) - 1, k % FAR];
const farOf = (P, a) => a.type === "switch" ? P.switches[a.i][2].filter(k => k >= FAR).map(k => ["toggle"].concat(farLamp(k))) : a.type === "cable" && P.cables[a.i][2] >= FAR ? [["dead"].concat(farLamp(P.cables[a.i][2]))] : a.type === "push" && a.thru ? [["box", P.part + 1, 0]] : [];
/* veiksmas kambaryje k, kai kambarių keli: grąžina visų kambarių būsenas (su poveikiu kitiems kambariams ir atnaujintais ryšiais) */
function act(Ps, ws, k, a, t, noShadow){ const P = Ps[k], out = ws.slice(); out[k] = apply(P, ws[k], a, t);
  for(const [op, part, i] of farOf(P, a)){ const w = out[part], n = out[part] = Object.assign({}, w, { on: w.on.slice(), dead: w.dead.slice(), boxes: w.boxes.map(b => b.slice()) });
    if(op === "toggle") n.on[i] = !n.on[i]; else if(op === "dead") n.dead[i] = true; else { const j = n.boxes.findIndex((b, q) => q >= Ps[part].ghost0 && b[0] < 0); if(j >= 0){ let r = ARR[1]; while(cellFree(Ps[part], n, ARR[0], r - 1)) r--; n.boxes[j] = [ARR[0], r]; } } }
  return sync(Ps, out, noShadow); }
/* perėjimai tarp kambarių: pro kambario duris patenkama į kitą (ENTRY), iš jo pro tą pačią angą grįžtama (BACK) */
const atBack = (x, z) => z > RL - 0.75 && Math.abs(x) < 1.15, ENTRY = [0, RL - 1], BACK = [0, -RL + 1];
const API = { RW, RL, COLS, ROWS, MR, SPEED, EYE, T_SEE, T_HIDE, T_GNAW, T_CAT, CAT_EYE, NEAR, CAT_R, CAT_TOUCH, SHAPE, cx, cz, parse, world0, obstacles, lampAngle, lampH, catPos, catSees, withCat, blocked, pressed, onAt, lit, solid, atDoor, cellFree, action, apply, lampsOf, gatesShut, holeExit, farOf, farLamp, act, sync, worlds0, chain, parseAll, baseObs, atBack, ENTRY, BACK, FAR, HOLE_R, GONE, ARR };
if(typeof module !== "undefined" && module.exports) module.exports = API; else root.MK_SL = API;
})(typeof window !== "undefined" ? window : this);
