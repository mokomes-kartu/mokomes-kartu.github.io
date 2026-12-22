/* Namas, kuris prisimena – galvosūkių logika be vaizdo. Naršyklėje: window.NP_G, testuose (node): module.exports.
   Kiekvienas galvosūkis: { gen(o) → duomenys, prad(d) → būsena, ok(d, b, pakopa) → tiesa / netiesa }.
   Vaizdas ir valdymas – pultai.js, tekstai – tekstai.lt.js. */
(function(root){
"use strict";
const D = root.NP_D;
let atsit = Math.random;
const R = (a, b) => a + Math.floor(atsit() * (b - a + 1)), P = a => a[Math.floor(atsit() * a.length)];
const SH = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(atsit() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kart = (fn, n) => { for(let i = 0; i < (n || 4000); i++){ const v = fn(i); if(v) return v; } throw new Error("negaliu sugeneruoti"); };
const G = {};

/* 1. Sustojęs laikrodis: keturi skaitmenų būgneliai */
G.laikrodis = {
  gen(){ return { ans: [1, 9, 1, 9], uz: R(0, 2) }; },
  prad(){ return { s: [2, 0, 2, 6] }; },
  suk(b, i, k){ b.s[i] = (b.s[i] + k + 10) % 10; },
  ok(d, b){ return b.s.join("") === d.ans.join(""); }
};

/* 2. Kas ne iš čia? – kambario vietose stovi savi ir paklydę daiktai.
   Kiekvienam paklydusiam – trys metai, iš kurių tik vienais jis buvo įprastas. */
const VIETOS = { g: ["g1", "g2", "g3"], s: ["s1", "s2", "s3", "s4", "s5"], k: ["k1", "k2"] };
function metuVar(it, metai){
  const tinka = D.metai.filter(y => y > metai && y >= it.iprasta[0] && y <= it.iprasta[1]), ne = D.metai.filter(y => y > metai && (y < it.iprasta[0] || y > it.iprasta[1]));
  if(!tinka.length || ne.length < 2) return null; const t = P(tinka); return { opts: [t].concat(SH(ne).slice(0, 2)).sort((a, b) => a - b), tinka: t };
}
G.svetimi = {
  VIETOS,
  gen(o){ o = o || {}; const matyti = o.matyti || [], kiek = o.kiek || 3, savu = o.savu || 6;
    return kart(() => { const nauji = SH(D.svetimi.filter(x => !matyti.includes(x.id))), seni = SH(D.svetimi.filter(x => matyti.includes(x.id))), sv = nauji.concat(seni).slice(0, kiek), gud = SH(D.savi.filter(x => x.g)).slice(0, 2), pap = SH(D.savi.filter(x => !x.g)).slice(0, savu - 2);
      const lai = { g: SH(VIETOS.g), s: SH(VIETOS.s), k: SH(VIETOS.k) }, daiktai = [];
      for(const [x, svet] of sv.map(x => [x, true]).concat(gud.concat(pap).map(x => [x, false]))){ const v = lai[x.vt].pop(); if(!v) return null; const m = svet ? metuVar(x, 1919) : null; if(svet && !m) return null; daiktai.push({ id: x.id, v: x.v, t: x.t, vieta: v, svet, metai: m }); }
      const pr = daiktai.find(q => q.vieta === "g3" && D.svetimi.some(x => x.id === q.id && x.h)); if(pr){ const kt = daiktai.find(q => q.vieta[0] === "g" && q !== pr && !D.svetimi.some(x => x.id === q.id && x.h)), uz = daiktai.map(q => q.vieta), lv = ["g1", "g2"].find(v => !uz.includes(v)); if(lv) pr.vieta = lv; else if(kt){ pr.vieta = kt.vieta; kt.vieta = "g3"; } else return null; }
      return { metai: 1919, daiktai, kiek }; }); },
  prad(){ return { rasta: [] }; },
  ok(d, b){ return b.rasta.length === d.kiek; }
};

/* 3. Trys frontai: priešas ↔ kryptis, metai, mūšis */
G.frontai = {
  PRIESAI: ["raud", "berm", "lenk"], KRYPTYS: ["R", "S", "PR"],
  tiesa: { raud: { kr: "R", met: "m1", mus: "zar" }, berm: { kr: "S", met: "m2", mus: "rad" }, lenk: { kr: "PR", met: "m3", mus: "gie" } },
  gen(){ return { laiskai: SH(["raud", "berm", "lenk"]).map(p => ({ p, v: R(0, 1) })), eil: { f: SH(["raud", "berm", "lenk"]), met: SH(["m1", "m2", "m3"]), mus: SH(["zar", "rad", "gie"]) } }; },
  prad(){ return { R: {}, S: {}, PR: {} }; },
  /* pakopa: 0 – figūros, 1 – metai, 2 – mūšiai */
  ok(d, b, pak){ const T = this.tiesa; return this.PRIESAI.every(p => { const q = b[T[p].kr]; return pak === 0 ? q.f === p : pak === 1 ? q.met === T[p].met : q.mus === T[p].mus; }); },
  klaidos(d, b, pak){ const T = this.tiesa, r = []; for(const kr of this.KRYPTYS){ const p = this.PRIESAI.find(x => T[x].kr === kr), k = pak === 0 ? "f" : pak === 1 ? "met" : "mus", t = pak === 0 ? p : T[p][k]; if(b[kr][k] !== t) r.push(kr); } return r; }
};

/* 4. Dauguma: III Seimo (1926) mandatai. Tikslas – ne mažiau kaip 43 iš 85, be krikščionių demokratų (jie liko opozicijoje) ir be nereikalingų */
G.dauguma = {
  PART: [{ id: "kd", n: 30 }, { id: "ld", n: 22 }, { id: "sd", n: 15 }, { id: "tm", n: 13 }, { id: "tt", n: 3 }, { id: "up", n: 2 }], VISO: 85, REIK: 43,
  IVYKIAI: [{ id: "steig", d: 19200515 }, { id: "konst", d: 19220801 }, { id: "litas", d: 19221002 }, { id: "rink", d: 19260508 }, { id: "grin", d: 19260607 }, { id: "radij", d: 19260612 }, { id: "perv", d: 19261217 }, { id: "smet", d: 19261219 }],
  gen(){ const v = ["rink", "grin", "perv", "smet"], kiti = SH(["steig", "konst", "litas", "radij"]).slice(0, 1), id = v.concat(kiti); return { eil: SH(this.PART.map(p => p.id)), kort: kart(() => { const s = SH(id); return this.rik(s).join() !== s.join() ? s : null; }) }; },
  prad(){ return { bl: [], eile: [] }; },
  suma(bl){ return bl.reduce((s, id) => s + this.PART.find(p => p.id === id).n, 0); },
  /* grąžina "" jei gerai, kitaip – klaidos rūšį */
  kl(b){ const s = this.suma(b.bl); if(b.bl.includes("kd")) return "kd"; if(s < this.REIK) return "maza"; if(b.bl.some(id => this.suma(b.bl.filter(x => x !== id)) >= this.REIK)) return "per"; return ""; },
  rik(ids){ return ids.slice().sort((a, b) => this.IVYKIAI.find(x => x.id === a).d - this.IVYKIAI.find(x => x.id === b).d); },
  ok(d, b, pak){ return pak === 0 ? this.kl(b) === "" : b.eile.join() === this.rik(d.kort).join(); }
};

/* 5. Namo planas: 5 × 4 langelių, penki kambariai (figūros), sąlygos iš architekto pastabų */
const W = 5, H = 4;
const suk = f => { const h = Math.max(...f.map(c => c[1])) + 1; const r = f.map(([x, y]) => [h - 1 - y, x]); const mx = Math.min(...r.map(c => c[0])), my = Math.min(...r.map(c => c[1])); return r.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
const norm = f => { const mx = Math.min(...f.map(c => c[0])), my = Math.min(...f.map(c => c[1])); return f.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
const rakt = f => f.map(c => c.join()).join(";");
const SALYG = {   /* k – kambario langeliai plane [[x, y]], y = 0 – šiaurė (viršus), y = 3 – pietūs (gatvė) */
  pietus: k => k.some(c => c[1] === H - 1), siaure: k => k.some(c => c[1] === 0), rytai: k => k.some(c => c[0] === W - 1), vakarai: k => k.some(c => c[0] === 0),
  kampas: k => k.some(c => (c[0] === 0 || c[0] === W - 1) && (c[1] === 0 || c[1] === H - 1)),
  salia: (k, m) => k.some(a => m.some(b => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1)), nesalia: (k, m) => !SALYG.salia(k, m)
};
G.planas = {
  W, H, KAMB: ["svet", "valg", "virt", "mieg", "darb"], DYD: { svet: 5, valg: 4, virt: 3, mieg: 4, darb: 4 }, SALYG, suk, norm,
  dalink(){ return kart(() => { const g = Array.from({ length: H }, () => Array(W).fill(null)), vis = {};
      for(const id of SH(this.KAMB)){ let st = null; for(let y = 0; y < H && !st; y++) for(let x = 0; x < W && !st; x++) if(!g[y][x]) st = [x, y]; const k = [st]; g[st[1]][st[0]] = id;
        while(k.length < this.DYD[id]){ const kr = []; for(const [x, y] of k) for(const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const a = x + dx, b = y + dy; if(a >= 0 && b >= 0 && a < W && b < H && !g[b][a]) kr.push([a, b]); } if(!kr.length) return null; const c = P(kr); g[c[1]][c[0]] = id; k.push(c); }
        const n = norm(k); if(Math.max(...n.map(c => c[0])) > 3 || Math.max(...n.map(c => c[1])) > 3) return null; vis[id] = k; }
      return vis; }); },
  gen(){ return kart(() => { const vis = this.dalink(), s = []; const deti = (t, a, b) => { if(SALYG[t](vis[a], b && vis[b])) s.push({ t, a, b }); return s.length; };
      if(!SALYG.pietus(vis.svet) || !SALYG.salia(vis.virt, vis.valg)) return null; s.push({ t: "pietus", a: "svet" }, { t: "salia", a: "virt", b: "valg" });
      const pap = SH([["rytai", "mieg"], ["kampas", "darb"], ["siaure", "virt"], ["nesalia", "mieg", "virt"], ["nesalia", "darb", "virt"], ["vakarai", "valg"], ["salia", "svet", "valg"]]); for(const q of pap) if(s.length < 4) deti(...q); if(s.length < 4) return null;
      const fig = {}, n = {}; for(const id of this.KAMB){ let f = norm(vis[id]); const k = R(0, 3); for(let i = 0; i < k; i++) f = suk(f); fig[id] = f; }
      const d = { fig, sal: s, spr: vis }; const sk = this.spresk(d, 40); if(sk < 1 || sk > 24) return null; d.nSpr = sk; return d; }, 600); },
  /* kiek skirtingų išdėstymų tenkina visas sąlygas (iki max) */
  spresk(d, max){ let sk = 0; const g = Array.from({ length: H }, () => Array(W).fill(null)), P0 = {}, var_ = {};
    for(const id of this.KAMB){ const m = new Map(); let f = d.fig[id]; for(let i = 0; i < 4; i++){ m.set(rakt(f), f); f = suk(f); } var_[id] = [...m.values()]; }
    const eik = liko => { if(sk >= max) return; if(!liko.length){ if(this.salOk(d, P0).every(Boolean)) sk++; return; } let c0 = null; for(let y = 0; y < H && !c0; y++) for(let x = 0; x < W && !c0; x++) if(!g[y][x]) c0 = [x, y];
      for(const id of liko) for(const f of var_[id]){ const a = f[0], ox = c0[0] - a[0], oy = c0[1] - a[1], k = f.map(([x, y]) => [x + ox, y + oy]); if(k.some(([x, y]) => x < 0 || y < 0 || x >= W || y >= H || g[y][x])) continue; for(const [x, y] of k) g[y][x] = id; P0[id] = k; eik(liko.filter(q => q !== id)); for(const [x, y] of k) g[y][x] = null; delete P0[id]; } };
    eik(this.KAMB.slice()); return sk; },
  salOk(d, vis){ return d.sal.map(s => !!vis[s.a] && (!s.b || !!vis[s.b]) && SALYG[s.t](vis[s.a], s.b && vis[s.b])); },
  prad(d){ const b = { fig: {}, vt: {} }; for(const id of this.KAMB){ b.fig[id] = d.fig[id]; b.vt[id] = null; } return b; },
  uzima(b, id, vt){ const [ox, oy] = vt || b.vt[id]; return b.fig[id].map(([x, y]) => [x + ox, y + oy]); },
  telpa(b, id, vt){ const k = this.uzima(b, id, vt); if(k.some(([x, y]) => x < 0 || y < 0 || x >= W || y >= H)) return false; const uz = new Set(); for(const q of this.KAMB) if(q !== id && b.vt[q]) this.uzima(b, q).forEach(c => uz.add(c.join())); return !k.some(c => uz.has(c.join())); },
  vis(b){ const v = {}; for(const id of this.KAMB) if(b.vt[id]) v[id] = this.uzima(b, id); return v; },
  ok(d, b){ return this.KAMB.every(id => b.vt[id]) && this.salOk(d, this.vis(b)).every(Boolean); },
  /* antra pakopa: trys modernizmo bruožai ir trys iš kitų stilių; nG, nB – kiek jų yra tekstuose */
  bruozai(nG, nB){ const im = (n, g) => SH(Array.from({ length: n }, (_, i) => i)).slice(0, 3).map(i => ({ g, i })); return SH(im(nG, true).concat(im(nB, false))); }
};

/* 6. Radijas ir pianinas */
G.radijas = {
  MIESTAI: ["ryga", "varsuva", "berlynas", "stokholmas", "praha"], TIKSL: 1.6,
  gen(){ return kart(() => { const k = R(22, 78), m = SH(this.MIESTAI), vt = []; for(const id of m){ const gal = []; for(let q = 5; q <= 95; q++) if(Math.abs(q - k) >= 9 && vt.every(v => Math.abs(v.x - q) >= 12)) gal.push(q); if(!gal.length) return null; vt.push({ id, x: P(gal) }); } vt.sort((a, b) => a.x - b.x);
      const kair = vt.filter(v => v.x < k).pop(), des = vt.find(v => v.x > k); if(!kair || !des) return null; const a = k - kair.x, b = des.x - k; if(Math.abs(a - b) < 6 && a !== b) return null; if(a + b < 22) return null;
      const mel = this.melodija(5); return { kaunas: k, miestai: vt, kair: kair.id, des: des.id, arciau: a === b ? "vidury" : a < b ? kair.id : des.id, mel }; }, 6000); },
  /* baltieji klavišai 0–7 = C D E F G A H C; greta nesikartoja, ne daugiau kaip vienas šuolis per 3 */
  melodija(n){ return kart(() => { const m = [R(0, 7)]; while(m.length < n){ const s = P([-3, -2, -1, -1, 1, 1, 2, 3]), q = m[m.length - 1] + s; if(q < 0 || q > 7) continue; m.push(q); } return new Set(m).size >= 3 ? m : null; }); },
  stipr(d, x){ return Math.exp(-Math.pow((x - d.kaunas) / 3, 2)); },
  prad(){ return { x: 0, gr: [] }; },
  ok(d, b, pak){ return pak === 0 ? Math.abs(b.x - d.kaunas) <= this.TIKSL : b.gr.join() === d.mel.join(); }
};

/* 7. „Lituanicos“ žiedai: 4 žiedai po 8 padėtis; pasukus žiedą kartu pasisuka ir susietas */
G.ziedai = {
  N: 4, M: 8, RYSIAI: [[[0, 1], [1, 1], [2, 1], [3, 0]], [[0, 0], [1, 1], [2, -1], [3, 0]], [[0, 1], [1, 0], [2, 1], [3, 1]]],
  /* rysys[i] = kiek pasisuka žiedas (i + 1) % 4, kai sukamas i (0, 1 arba −1) */
  gen(){ return kart(() => { const r = [P([1, -1]), P([1, -1]), P([1, -1]), 0]; let s = [0, 0, 0, 0], n = R(5, 7); for(let i = 0; i < n * 3; i++) s = this.pasuk(r, s, R(0, 3), P([1, -1])); const a = this.atst(r, s); return a >= 5 && a <= 8 && s.every(q => q) ? { rys: r, pr: s, atst: a } : null; }); },
  pasuk(r, s, i, k){ s = s.slice(); s[i] = (s[i] + k + 8) % 8; if(r[i]){ const j = (i + 1) % 4; s[j] = (s[j] + k * r[i] + 16) % 8; } return s; },
  atst(r, s){ const T = "0,0,0,0"; let fr = [s], buv = new Set([s.join()]), n = 0; if(s.join() === T) return 0; while(fr.length && n < 20){ n++; const kt = []; for(const q of fr) for(let i = 0; i < 4; i++) for(const k of [1, -1]){ const a = this.pasuk(r, q, i, k), kk = a.join(); if(kk === T) return n; if(!buv.has(kk)){ buv.add(kk); kt.push(a); } } fr = kt; } return -1; },
  /* geriausias kitas ėjimas (užuominai) */
  kitas(d, b){ let g = null, m = 99; for(let i = 0; i < 4; i++) for(const k of [1, -1]){ const a = this.atst(d.rys, this.pasuk(d.rys, b.s, i, k)); if(a >= 0 && a < m){ m = a; g = { i, k }; } } return g; },
  prad(d){ return { s: d.pr.slice() }; },
  ok(d, b){ return b.s.every(q => q === 0); }
};

/* 8. Krosnies raštas: 4 × 4 kokliai, padėtis 0–3 = lankelis viršuje kairėje, viršuje dešinėje, apačioje dešinėje, apačioje kairėje.
   1936 m. matyti tik kairė pusė, raštas veidrodinis. */
G.kokliai = {
  N: 4, veid: [1, 0, 3, 2],
  gen(){ return kart(() => { const t = []; for(let y = 0; y < 4; y++){ const a = R(0, 3), b = R(0, 3); t.push(a, b, this.veid[b], this.veid[a]); } if(new Set(t.filter((q, i) => i % 4 < 2)).size < 3) return null; const pr = t.map(() => R(0, 3)); return pr.filter((q, i) => q !== t[i]).length >= 10 ? { t, pr } : null; }); },
  prad(d){ return { s: d.pr.slice() }; },
  suk(b, i){ b.s[i] = (b.s[i] + 1) % 4; },
  ok(d, b){ return b.s.every((q, i) => q === d.t[i]); }
};

/* žvaigždutės: 3 – be užuominų ir ne daugiau kaip 1 klaida; 2 – ne daugiau kaip 3 klaidos ir užuominos kartu (užuomina = 1); kitaip 1 */
const zvaigzdes = (kl, uz) => uz === 0 && kl <= 1 ? 3 : kl + uz <= 4 ? 2 : 1;
const U = { G, D, metuVar, zvaigzdes, sek(fn){ atsit = fn || Math.random; } };
root.NP_G = U;
if(typeof module !== "undefined" && module.exports) module.exports = U;
})(typeof window !== "undefined" ? window : globalThis);
