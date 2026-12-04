/* Laiko mašina – 15 epochų popierinės iškarpų scenos. Kiekviena scena – sluoksniai (nuo tolimiausio iki artimiausio),
   piešiami canvas 2D: 100 piešimo vienetų = 1 scenos vienetas. Tie patys piešiniai naudojami ir 3D knygoje, ir miniatiūrose.
   window.LM_SCENOS = { s: { id: { sl: [{ w, h, z, x, y, d(g, w, h), a }], jud: [...] } }, miniatiura(id, W, H) } */
(function(){
"use strict";
const PI = Math.PI;
/* ---------- piešimo įrankiai ---------- */
function rng(seed){ return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
function kel(g, x, y, w, h, r){ r = Math.min(r || 0, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function rc(g, c, x, y, w, h, r){ g.fillStyle = c; if(r){ kel(g, x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h); }
function ci(g, c, x, y, r){ g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function el(g, c, x, y, rx, ry, rot){ g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); g.fill(); }
function po(g, c, p){ g.fillStyle = c; g.beginPath(); for(let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.closePath(); g.fill(); }
function li(g, c, lw, p, cap){ g.strokeStyle = c; g.lineWidth = lw; g.lineCap = cap || "round"; g.lineJoin = "round"; g.beginPath(); for(let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.stroke(); }
function gr(g, x0, y0, x1, y1, st){ const q = g.createLinearGradient(x0, y0, x1, y1); for(let i = 0; i < st.length; i += 2) q.addColorStop(st[i], st[i + 1]); return q; }
/* dangaus fonas suapvalintais viršutiniais kampais */
function dangus(g, w, h, o){
  const R = 150; g.beginPath(); g.moveTo(0, h); g.lineTo(0, R); g.quadraticCurveTo(0, 0, R, 0); g.lineTo(w - R, 0); g.quadraticCurveTo(w, 0, w, R); g.lineTo(w, h); g.closePath();
  g.fillStyle = gr(g, 0, 0, 0, h, [0, o.c[0], 0.6, o.c[1], 1, o.c[2]]); g.fill(); g.save(); g.clip();
  if(o.zv){ const r = rng(o.zv); for(let i = 0; i < 70; i++){ const x = r() * w, y = r() * h * 0.75, s = 0.8 + r() * 1.8; ci(g, "rgba(255,255,255," + (0.5 + r() * 0.5) + ")", x, y, s); if(i % 9 === 0){ li(g, "rgba(255,255,255,.8)", 1.2, [x - 6, y, x + 6, y]); li(g, "rgba(255,255,255,.8)", 1.2, [x, y - 6, x, y + 6]); } } }
  if(o.spind){ g.save(); g.translate(o.spind[0], o.spind[1]); for(let i = 0; i < 14; i++){ g.rotate(PI / 7); po(g, o.spind[2] || "rgba(255,255,255,.16)", [0, 0, 900, -70, 900, 70]); } g.restore(); }
  if(o.saule){ const s = o.saule; ci(g, s[4] || "rgba(255,236,170,.35)", s[0], s[1], s[2] * 1.6); ci(g, s[3] || "#ffe08a", s[0], s[1], s[2]); }
  if(o.menulis){ const s = o.menulis; ci(g, "rgba(255,250,220,.16)", s[0], s[1], s[2] * 1.9); ci(g, "#fff6d0", s[0], s[1], s[2]); ci(g, "rgba(210,200,160,.55)", s[0] - s[2] * 0.3, s[1] - s[2] * 0.2, s[2] * 0.2); ci(g, "rgba(210,200,160,.45)", s[0] + s[2] * 0.25, s[1] + s[2] * 0.3, s[2] * 0.14); }
  (o.deb || []).forEach(d => debesis(g, d[0], d[1], d[2], d[3] || "#fff"));
  if(o.pauk) o.pauk.forEach(p => { g.strokeStyle = o.paukC || "#4f6f85"; g.lineWidth = 2.5; g.lineCap = "round"; g.beginPath(); g.moveTo(p[0] - 9, p[1]); g.quadraticCurveTo(p[0] - 4, p[1] - 7, p[0], p[1]); g.quadraticCurveTo(p[0] + 4, p[1] - 7, p[0] + 9, p[1]); g.stroke(); });
  if(o.pap) o.pap(g, w, h);
  g.restore();
}
function debesis(g, x, y, s, c){ g.fillStyle = c; [[0, 0, 26], [28, -12, 30], [58, 0, 24], [30, 8, 28], [-4, 8, 18], [64, 8, 16]].forEach(p => { g.beginPath(); g.arc(x + p[0] * s, y + p[1] * s, p[2] * s, 0, 7); g.fill(); }); }
/* kalva per tolygiai išdėstytus aukščius (ys – y reikšmės), užpildyta iki apačios */
function kalva(g, c, w, h, ys){ const n = ys.length - 1, dx = w / n; g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, ys[0]);
  for(let i = 0; i < n; i++){ const xm = (i + 0.5) * dx; g.bezierCurveTo(xm, ys[i], xm, ys[i + 1], (i + 1) * dx, ys[i + 1]); } g.lineTo(w, h); g.closePath(); g.fill(); }
function bangos(g, c, w, h, y0, zing, amp){ g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, y0); for(let x = 0; x < w; x += zing) g.quadraticCurveTo(x + zing / 2, y0 - amp, x + zing, y0); g.lineTo(w, h); g.closePath(); g.fill(); }
function bangeles(g, c, w, y0, y1, n, sd){ const r = rng(sd || 5); g.strokeStyle = c; g.lineWidth = 3; g.lineCap = "round"; for(let i = 0; i < n; i++){ const x = r() * (w - 30) + 6, y = y0 + r() * (y1 - y0); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y - 6, x + 18, y); g.stroke(); } }
function egle(g, x, y, s, c, c2){ rc(g, "#6b4a2e", x - 2 * s, y - 6 * s, 4 * s, 8 * s); po(g, c, [x, y - 44 * s, x + 16 * s, y - 2 * s, x - 16 * s, y - 2 * s]); po(g, c, [x, y - 62 * s, x + 12 * s, y - 28 * s, x - 12 * s, y - 28 * s]); po(g, c, [x, y - 76 * s, x + 8 * s, y - 50 * s, x - 8 * s, y - 50 * s]);
  if(c2){ po(g, c2, [x, y - 44 * s, x + 16 * s, y - 2 * s, x + 2 * s, y - 2 * s]); po(g, c2, [x, y - 62 * s, x + 12 * s, y - 28 * s, x + 1 * s, y - 28 * s]); po(g, c2, [x, y - 76 * s, x + 8 * s, y - 50 * s, x + 1 * s, y - 50 * s]); } }
function medis(g, x, y, s, c, c2){ rc(g, "#7a5433", x - 3 * s, y - 26 * s, 6 * s, 28 * s); li(g, "#7a5433", 3 * s, [x, y - 20 * s, x - 9 * s, y - 34 * s]); ci(g, c, x, y - 44 * s, 20 * s); ci(g, c, x - 15 * s, y - 34 * s, 14 * s); ci(g, c, x + 15 * s, y - 34 * s, 14 * s); ci(g, c2 || "rgba(255,255,255,.18)", x - 6 * s, y - 50 * s, 10 * s); }
function kiparisas(g, x, y, s, c){ rc(g, "#6b4a2e", x - 2 * s, y - 8 * s, 4 * s, 10 * s); g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 78 * s); g.bezierCurveTo(x + 14 * s, y - 50 * s, x + 12 * s, y - 14 * s, x, y - 6 * s); g.bezierCurveTo(x - 12 * s, y - 14 * s, x - 14 * s, y - 50 * s, x, y - 78 * s); g.fill(); }
function palme(g, x, y, s){ g.strokeStyle = "#9a6a3a"; g.lineWidth = 6 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10 * s, y - 34 * s, x + 4 * s, y - 68 * s); g.stroke();
  for(let i = 0; i < 7; i++){ const a = -PI + i * PI / 6 + 0.1; g.strokeStyle = i % 2 ? "#3f9a5b" : "#2f8a4f"; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x + 4 * s, y - 68 * s); g.quadraticCurveTo(x + 4 * s + Math.cos(a) * 22 * s, y - 68 * s + Math.sin(a) * 22 * s - 10 * s, x + 4 * s + Math.cos(a) * 38 * s, y - 62 * s + Math.sin(a) * 16 * s); g.stroke(); } ci(g, "#7a4a22", x + 2 * s, y - 64 * s, 4 * s); ci(g, "#7a4a22", x + 8 * s, y - 62 * s, 4 * s); }
function krumas(g, x, y, s, c){ ci(g, c, x, y - 8 * s, 12 * s); ci(g, c, x - 12 * s, y - 4 * s, 9 * s); ci(g, c, x + 12 * s, y - 4 * s, 9 * s); }
function gele(g, x, y, c, s){ s = s || 1; rc(g, "#3f9a4a", x - 1, y - 14 * s, 2, 14 * s); ci(g, c, x, y - 16 * s, 5 * s); ci(g, "#ffe08a", x, y - 16 * s, 2 * s); }
function zole(g, c, w, h, y0, zing){ g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, y0); for(let x = 0; x < w; x += zing) g.quadraticCurveTo(x + zing / 2, y0 - zing * (x / zing % 2 ? 0.9 : 1.3), x + zing, y0); g.lineTo(w, h); g.closePath(); g.fill(); }
function plytos(g, x, y, w, h, c, sv){ g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = c; g.fillRect(x, y, w, h);
  g.fillStyle = gr(g, x, 0, x + w, 0, [0, "rgba(255,230,200,.22)", 0.55, "rgba(0,0,0,0)", 1, "rgba(50,10,0,.25)"]); g.fillRect(x, y, w, h);
  g.strokeStyle = sv || "rgba(255,215,185,.35)"; g.lineWidth = 1; for(let yy = y + 8; yy < y + h; yy += 9){ g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); for(let xx = x + (Math.floor(yy / 9) % 2 ? 6 : 14); xx < x + w; xx += 16){ g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 9); g.stroke(); } } g.restore(); }
function seselis(g, x, y, w, h, k){ g.fillStyle = gr(g, x, 0, x + w, 0, [0, "rgba(255,255,255," + (k || 0.16) + ")", 0.5, "rgba(0,0,0,0)", 1, "rgba(0,0,30," + (k || 0.16) + ")"]); g.fillRect(x, y, w, h); }
function langas(g, x, y, w, h, c, ark){ g.fillStyle = c; g.beginPath(); if(ark){ g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, PI, 0); g.lineTo(x + w, y + h); } else g.rect(x, y, w, h); g.closePath(); g.fill(); }
function langai(g, x, y, nx, ny, dx, dy, w, h, c, ark){ for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++) langas(g, x + i * dx, y + j * dy, w, h, c, ark); }
/* vėliava: stiebas ir juostos (horizontalios arba vertikalios) */
function veliava(g, x, y, H, cols, o){ o = o || {}; const d = o.d || 1, fw = (o.w || 34) * d, fh = o.h || 22; li(g, o.stiebas || "#5a4632", o.st || 2.6, [x, y, x, y - H]); ci(g, "#e8c15a", x, y - H, 2.6);
  const n = cols.length; g.save(); g.translate(x, y - H + 2);
  for(let i = 0; i < n; i++){ g.fillStyle = cols[i]; g.beginPath(); if(o.vert){ const a = fw * i / n, b = fw * (i + 1) / n, ya = k => Math.sin(k / fw * PI * 1.3) * 3; g.moveTo(a, ya(a)); g.lineTo(b, ya(b)); g.lineTo(b, ya(b) + fh); g.lineTo(a, ya(a) + fh); }
    else { const a = fh * i / n, b = fh * (i + 1) / n; g.moveTo(0, a); g.quadraticCurveTo(fw * 0.5, a - 5, fw, a + 2); g.lineTo(fw, b + 2.4); g.quadraticCurveTo(fw * 0.5, b - 5, 0, b + 0.4); } g.closePath(); g.fill(); }
  if(o.zenkl) o.zenkl(g, fw, fh); g.restore(); }
const TRISP = ["#fdb913", "#006a44", "#c1272d"];
/* popierinis žmogeliukas be veido; s = 1 → ~0,6 vieneto aukščio */
function zm(g, x, y, s, o){ o = o || {}; g.save(); g.translate(x, y); g.scale(s * (o.d || 1), s); const c = o.c || "#3f6fb5", k = o.k || "#3a3550", sk = o.sk || "#f2c9a0";
  if(o.ilg){ po(g, c, [-9, -30, 9, -30, 13, 0, -13, 0]); } else { rc(g, k, -7, -24, 6, 24, 2); rc(g, k, 1, -24, 6, 24, 2); rc(g, "#2a2433", -8, -3, 8, 4, 2); rc(g, "#2a2433", 0, -3, 8, 4, 2); }
  g.strokeStyle = c; g.lineWidth = 5.5; g.lineCap = "round";
  if(o.rank === "virs"){ li(g, c, 5.5, [-8, -42, -16, -58]); li(g, c, 5.5, [8, -42, 16, -58]); ci(g, sk, -17, -60, 3.2); ci(g, sk, 17, -60, 3.2); }
  else if(o.rank === "viena"){ li(g, c, 5.5, [-8, -42, -12, -26]); li(g, c, 5.5, [8, -42, 17, -56]); ci(g, sk, 18, -58, 3.2); }
  else if(o.rank === "sonai"){ li(g, c, 5.5, [-8, -41, -22, -34]); li(g, c, 5.5, [8, -41, 22, -34]); ci(g, sk, -24, -33, 3.2); ci(g, sk, 24, -33, 3.2); }
  else { li(g, c, 5.5, [-9, -41, -12, -25]); li(g, c, 5.5, [9, -41, 12, -25]); }
  rc(g, c, -9.5, -46, 19, 25, 6); if(o.dir) rc(g, o.dir, -9.5, -29, 19, 4);
  ci(g, sk, 0, -53, 7.6);
  const h = o.kep, hc = o.kc || "#3a3550";
  if(h === "salm"){ g.fillStyle = hc; g.beginPath(); g.arc(0, -54, 8.6, PI, 0); g.fill(); rc(g, hc, -9.5, -55.5, 19, 3, 1); }
  else if(h === "kep"){ g.fillStyle = hc; g.beginPath(); g.arc(0, -55, 8, PI, 0); g.fill(); rc(g, hc, -2, -57, 13, 3, 1.5); }
  else if(h === "cil"){ rc(g, hc, -6.5, -72, 13, 14, 1.5); rc(g, hc, -10.5, -60, 21, 3.4, 1.5); }
  else if(h === "skr"){ rc(g, hc, -12.5, -60, 25, 3.4, 1.5); g.fillStyle = hc; g.beginPath(); g.arc(0, -60, 7, PI, 0); g.fill(); }
  else if(h === "tri"){ po(g, hc, [-13, -58, 13, -58, 8, -66, 0, -62, -8, -66]); }
  else if(h === "kar"){ po(g, "#f2c230", [-7.5, -59, -7.5, -68, -3.5, -63, 0, -69, 3.5, -63, 7.5, -68, 7.5, -59]); }
  else if(h === "skar"){ g.fillStyle = hc; g.beginPath(); g.arc(0, -54, 8.8, PI * 0.95, PI * 0.05); g.fill(); po(g, hc, [-8.5, -55, -9.5, -44, -4, -48]); }
  else if(h === "plauk"){ g.fillStyle = hc; g.beginPath(); g.arc(0, -55, 8.2, PI, 0); g.fill(); if(o.ilgpl){ rc(g, hc, -8.4, -56, 4, 14, 2); rc(g, hc, 4.4, -56, 4, 14, 2); } }
  else if(h === "pilotk"){ po(g, hc, [-8, -58, 7, -62, 9, -57, -8, -55]); }
  g.restore(); }
function ietis(g, x, y, s, c){ li(g, "#6b4a2e", 2.6 * s, [x, y, x, y - 86 * s]); po(g, c || "#cfd6e0", [x, y - 98 * s, x + 4 * s, y - 86 * s, x - 4 * s, y - 86 * s]); }
function skydas(g, x, y, s, c, c2){ g.fillStyle = c; g.beginPath(); g.moveTo(x - 9 * s, y - 12 * s); g.lineTo(x + 9 * s, y - 12 * s); g.lineTo(x + 9 * s, y + 2 * s); g.quadraticCurveTo(x, y + 16 * s, x - 9 * s, y + 2 * s); g.closePath(); g.fill(); if(c2) rc(g, c2, x - 2 * s, y - 10 * s, 4 * s, 18 * s); if(c2) rc(g, c2, x - 7 * s, y - 5 * s, 14 * s, 4 * s); }
function dumai(g, x, y, s, c, n){ for(let i = 0; i < (n || 5); i++) ci(g, c, x + i * 13 * s + Math.sin(i * 1.7) * 6 * s, y - i * 15 * s, (9 + i * 3.6) * s); }
function ugnis(g, x, y, s){ po(g, "#ff8a1f", [x - 9 * s, y, x - 12 * s, y - 14 * s, x - 5 * s, y - 9 * s, x, y - 28 * s, x + 5 * s, y - 11 * s, x + 11 * s, y - 17 * s, x + 9 * s, y]); po(g, "#ffd35c", [x - 5 * s, y, x - 5 * s, y - 8 * s, x, y - 16 * s, x + 5 * s, y - 7 * s, x + 5 * s, y]); }
function raitelis(g, x, y, s, horse, cloth, trim, pen, shield, dir){ g.save(); g.translate(x, y); g.scale(s * (dir || 1), s);
  g.strokeStyle = horse; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(-36, -44); g.quadraticCurveTo(-56, -40, -52, -14); g.stroke();
  [[-28, 8], [-14, -6], [18, 6], [32, -8]].forEach(l => { g.save(); g.translate(l[0], -26); g.rotate(l[1] * 0.02); g.fillStyle = horse; g.fillRect(-3.5, 0, 7, 27); g.fillStyle = "#3a2a22"; g.fillRect(-4, 22, 8, 5); g.restore(); });
  g.fillStyle = cloth; g.beginPath(); g.moveTo(-40, -58); g.quadraticCurveTo(0, -66, 38, -58); g.lineTo(40, -22); for(let i = 0; i < 8; i++) g.quadraticCurveTo(35 - i * 10, -12, 30 - i * 10, -22); g.closePath(); g.fill(); g.fillStyle = trim; g.fillRect(-40, -32, 80, 5);
  po(g, horse, [26, -60, 46, -88, 62, -84, 74, -66, 66, -60, 52, -68, 44, -46]); po(g, horse, [48, -88, 50, -97, 56, -88]); ci(g, "#2a1c14", 60, -77, 1.8);
  li(g, trim, 2.2, [64, -66, 52, -76, 20, -70]);
  rc(g, "#b9c2cf", -8, -96, 24, 38, 7); rc(g, "#8f99a8", -8, -74, 24, 4); ci(g, "#b9c2cf", 4, -104, 11); rc(g, "#4a5260", 3, -107, 11, 3.5);
  g.fillStyle = pen; g.beginPath(); g.moveTo(2, -114); g.quadraticCurveTo(-12, -126, -16, -110); g.quadraticCurveTo(-8, -114, 2, -112); g.fill();
  rc(g, "#b9c2cf", 0, -66, 9, 22); rc(g, "#6b7480", -1, -46, 12, 5);
  g.fillStyle = shield; g.beginPath(); g.moveTo(8, -92); g.lineTo(28, -92); g.lineTo(28, -76); g.quadraticCurveTo(18, -62, 8, -76); g.closePath(); g.fill(); ci(g, "#fff", 18, -81, 4.2);
  li(g, "#6b4a2e", 3, [-6, -64, 30, -168], "butt"); po(g, pen, [30, -168, 60, -160, 34, -150]); po(g, "#cfd6e0", [30, -168, 34, -180, 26, -172]); g.restore(); }
function akmenys(g, w, y, c, c2, sd, n){ const r = rng(sd); for(let i = 0; i < (n || 14); i++){ const x = r() * w, s = 8 + r() * 14; el(g, i % 2 ? c : c2, x, y + r() * 20, s, s * 0.6, 0); } }
function grindinys(g, w, h, y0, c, c2){ rc(g, c, 0, y0, w, h - y0); g.fillStyle = c2; for(let y = y0 + 6, r = 0; y < h; y += 13, r++) for(let x = (r % 2) * 13 - 6; x < w; x += 26){ kel(g, x, y, 22, 9, 4); g.fill(); } }

/* ---------- scenos ---------- */
const S = {};
/* bendros sluoksnių vietos: dangus, tolis, pagrindinis, artimas, priekis */
const Z = [-2.3, -1.6, -0.85, -0.05, 0.72];

/* 1. Senovė: piramidės, graikų šventykla, galera */
S["senove"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#58b7ea", "#bfe6f2", "#ffe7b0"], saule: [470, 105, 44, "#ffd24a"], deb: [[70, 120, 1], [250, 60, 0.7], [520, 220, 0.8]], pauk: [[190, 150], [222, 132], [380, 190]] }); } },
  { w: 6.4, h: 2.5, z: Z[1], d(g, w, h){ kalva(g, "#f3d491", w, h, [150, 120, 150, 110, 140, 120]);
      const pir = (x, y, s) => { po(g, "#e7b85f", [x, y - 110 * s, x + 95 * s, y, x - 95 * s, y]); po(g, "#c89443", [x, y - 110 * s, x + 95 * s, y, x + 22 * s, y]); g.strokeStyle = "rgba(120,80,20,.28)"; g.lineWidth = 1.2; for(let i = 1; i < 9; i++){ const yy = y - i * 12 * s, hw = (110 * s - i * 12 * s) / (110 * s) * 95 * s; g.beginPath(); g.moveTo(x - hw, yy); g.lineTo(x + hw, yy); g.stroke(); } };
      pir(130, 180, 1.1); pir(265, 176, 0.75); pir(40, 186, 0.6);
      /* amfiteatro arkos dešinėje */
      rc(g, "#e9d2a6", 430, 72, 180, 110, 10); for(let j = 0; j < 3; j++) for(let i = 0; i < 6; i++) langas(g, 440 + i * 28, 82 + j * 34, 18, 26, j === 2 ? "#b98f5a" : "#c9a070", true); rc(g, "#d9bf8c", 426, 106, 188, 5); rc(g, "#d9bf8c", 426, 140, 188, 5); po(g, "#f3d491", [520, 60, 640, 60, 640, 120, 600, 76]);
      kalva(g, "#eac77c", w, h, [190, 170, 186, 172, 180, 176]); palme(g, 350, 186, 0.8); palme(g, 388, 192, 0.6); } },
  { w: 5.2, h: 3.1, z: Z[2], d(g, w, h){ kalva(g, "#d8c28e", w, h, [300, 200, 176, 180, 200, 300]); kalva(g, "#c9b07a", w, h, [310, 250, 228, 232, 252, 310]);
      /* šventykla */
      const x0 = 120, y0 = 184; rc(g, "#efe6d0", x0 - 18, y0 - 6, 316, 12); rc(g, "#e2d6ba", x0 - 28, y0 + 6, 336, 12); rc(g, "#d3c5a4", x0 - 38, y0 + 18, 356, 12);
      rc(g, "#8a7a66", x0 + 6, y0 - 112, 268, 106);
      for(let i = 0; i < 7; i++){ const x = x0 + i * 44; rc(g, "#fbf5e6", x, y0 - 108, 18, 102); g.fillStyle = "rgba(150,130,100,.35)"; for(let k = 0; k < 3; k++) g.fillRect(x + 3 + k * 5, y0 - 104, 1.6, 96); rc(g, "#efe6d0", x - 4, y0 - 114, 26, 8, 2); rc(g, "#efe6d0", x - 3, y0 - 10, 24, 6, 1); }
      rc(g, "#efe6d0", x0 - 12, y0 - 132, 306, 20); g.fillStyle = "#c7553a"; for(let i = 0; i < 15; i++) g.fillRect(x0 - 6 + i * 20, y0 - 127, 10, 10);
      po(g, "#fbf5e6", [x0 - 18, y0 - 132, x0 + 141, y0 - 190, x0 + 300, y0 - 132]); po(g, "#e9c46a", [x0 + 20, y0 - 138, x0 + 141, y0 - 180, x0 + 262, y0 - 138]); ci(g, "#c7553a", x0 + 141, y0 - 152, 9); po(g, "#c7553a", [x0 + 141, y0 - 200, x0 + 149, y0 - 188, x0 + 133, y0 - 188]);
      kiparisas(g, 60, 232, 1.3, "#2f7a4f"); kiparisas(g, 92, 240, 1.0, "#3f8f5b"); kiparisas(g, 470, 236, 1.25, "#2f7a4f"); medis(g, 30, 262, 0.9, "#8fae5a"); medis(g, 498, 262, 0.8, "#8fae5a");
      /* statula */
      rc(g, "#efe6d0", 430, 212, 16, 34); ci(g, "#efe6d0", 438, 196, 7); rc(g, "#efe6d0", 432, 200, 12, 16, 3); li(g, "#efe6d0", 4, [444, 204, 452, 190]); } },
  { w: 6.3, h: 1.55, z: Z[3], a: "banga", d(g, w, h){ bangos(g, "#3fa9dc", w, h, 60, 42, 16); bangos(g, "#2f93c9", w, h, 96, 36, 12); bangeles(g, "rgba(255,255,255,.75)", w, 70, 140, 16, 3);
      /* galera */
      const x = 250, y = 84; g.fillStyle = "#8a5a2e"; g.beginPath(); g.moveTo(x - 110, y - 30); g.quadraticCurveTo(x - 100, y + 18, x - 60, y + 18); g.lineTo(x + 80, y + 18); g.quadraticCurveTo(x + 124, y + 14, x + 140, y - 6); g.lineTo(x + 112, y - 12); g.lineTo(x - 90, y - 12); g.quadraticCurveTo(x - 104, y - 26, x - 100, y - 44); g.closePath(); g.fill();
      rc(g, "#6b4320", x - 90, y - 12, 204, 6); ci(g, "#fff", x + 106, y + 2, 5); ci(g, "#2a1c14", x + 107, y + 2, 2.2);
      for(let i = 0; i < 9; i++) li(g, "#d9b98a", 2.6, [x - 70 + i * 19, y + 6, x - 84 + i * 19, y + 44]);
      li(g, "#5a3a22", 4, [x, y - 12, x, y - 120]); po(g, "#fff3d6", [x - 62, y - 112, x + 62, y - 112, x + 54, y - 34, x - 54, y - 34]); g.fillStyle = "#d7263d"; for(let i = 0; i < 3; i++) po(g, "#d7263d", [x - 60 + i * 44, y - 112, x - 40 + i * 44, y - 112, x - 34 + i * 40, y - 34, x - 52 + i * 40, y - 34]); li(g, "#5a3a22", 3, [x - 66, y - 113, x + 66, y - 113]);
      for(let i = 0; i < 5; i++){ ci(g, "#f2c9a0", x - 60 + i * 30, y - 20, 5); rc(g, i % 2 ? "#c7553a" : "#e9c46a", x - 65 + i * 30, y - 15, 10, 6, 2); }
      /* žvejų valtelė */
      po(g, "#b3743a", [500, 96, 580, 96, 566, 116, 512, 116]); li(g, "#5a3a22", 3, [540, 96, 540, 40]); po(g, "#fff", [544, 44, 544, 90, 580, 90]); } },
  { w: 6.6, h: 0.95, z: Z[4], d(g, w, h){ bangos(g, "#f2dba4", w, h, 42, 60, 10); kalva(g, "#e6c98a", w, h, [70, 62, 72, 64, 70, 62]);
      const amf = (x, y, s) => { g.fillStyle = "#c7663a"; g.beginPath(); g.moveTo(x - 5 * s, y - 40 * s); g.lineTo(x + 5 * s, y - 40 * s); g.lineTo(x + 5 * s, y - 32 * s); g.bezierCurveTo(x + 22 * s, y - 24 * s, x + 12 * s, y, x, y + 2 * s); g.bezierCurveTo(x - 12 * s, y, x - 22 * s, y - 24 * s, x - 5 * s, y - 32 * s); g.closePath(); g.fill(); rc(g, "#2a1c14", x - 12 * s, y - 22 * s, 24 * s, 5 * s); li(g, "#c7663a", 3 * s, [x - 5 * s, y - 38 * s, x - 14 * s, y - 30 * s, x - 10 * s, y - 22 * s]); li(g, "#c7663a", 3 * s, [x + 5 * s, y - 38 * s, x + 14 * s, y - 30 * s, x + 10 * s, y - 22 * s]); };
      amf(90, 72, 1); amf(126, 78, 0.75); palme(g, 610, 80, 0.9);
      /* nuvirtusi kolona */
      rc(g, "#fbf5e6", 250, 52, 22, 34); rc(g, "#efe6d0", 246, 46, 30, 8, 2); g.save(); g.translate(330, 76); g.rotate(-0.12); rc(g, "#fbf5e6", 0, 0, 80, 20, 3); g.fillStyle = "rgba(150,130,100,.35)"; for(let k = 0; k < 3; k++) g.fillRect(4, 4 + k * 5, 72, 1.6); g.restore();
      zm(g, 470, 84, 0.95, { c: "#fff", ilg: 1, dir: "#c7553a", kep: "plauk", kc: "#5a3a22" }); zm(g, 510, 86, 0.95, { c: "#e9c46a", ilg: 1, dir: "#3f6fb5", kep: "plauk", kc: "#2a1c14", rank: "viena" }); } }
], jud: [{ w: 0.9, h: 0.5, z: -2.0, y: 3.3, x0: -3.2, x1: 3.2, T: 26, d(g){ debesis(g, 22, 30, 0.62, "#fff"); } }] };

/* 2. Viduramžiai: gotikinė katedra, riteriai */
S["viduramziai"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#6fb1e6", "#c6e3f3", "#f6ecd2"], saule: [110, 110, 38, "#fff0b0"], deb: [[330, 80, 1.1], [500, 200, 0.8], [150, 230, 0.7]], pauk: [[420, 120], [450, 104]] }); } },
  { w: 6.4, h: 2.4, z: Z[1], d(g, w, h){ kalva(g, "#a5d58a", w, h, [120, 90, 130, 100, 80, 110]);
      /* laukų rėžiai */
      g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); ["#e9d57a", "#c9e08f", "#d9c56a"].forEach((c, i) => po(g, c, [60 + i * 150, 130, 150 + i * 150, 120, 210 + i * 150, 200, 90 + i * 150, 210])); g.restore();
      /* kaimelis ir malūnas */
      const nm = (x, y, c) => { rc(g, "#f6ecd2", x, y, 30, 22); po(g, c, [x - 4, y, x + 15, y - 16, x + 34, y]); rc(g, "#6b4a2e", x + 12, y + 8, 7, 14); };
      nm(60, 96, "#b5523a"); nm(100, 104, "#8a5a2e"); nm(30, 108, "#b5523a");
      rc(g, "#e6dcc0", 520, 52, 26, 50); po(g, "#8a5a2e", [514, 52, 533, 30, 552, 52]); g.save(); g.translate(533, 50); g.rotate(0.5); for(let i = 0; i < 4; i++){ g.rotate(PI / 2); rc(g, "#6b4a2e", -2, 0, 4, 44); rc(g, "#f6ecd2", 2, 12, 12, 30); } g.restore();
      /* pilis ant kalvos tolumoje */
      rc(g, "#b9b3a6", 300, 56, 70, 40); for(let i = 0; i < 5; i++) rc(g, "#b9b3a6", 300 + i * 15, 48, 9, 9); rc(g, "#a39c8e", 322, 30, 26, 66); po(g, "#7a4a3a", [318, 30, 335, 8, 352, 30]);
      for(let i = 0; i < 14; i++) egle(g, 180 + i * 31 + (i % 3) * 7, 140 + Math.sin(i * 1.7) * 12, 0.5 + (i % 3) * 0.1, i % 2 ? "#3f9a5b" : "#56b06a"); kalva(g, "#8cc97a", w, h, [170, 150, 172, 156, 168, 160]); } },
  { w: 4.6, h: 3.5, z: Z[2], d(g, w, h){ const st = "#d9d2c2", st2 = "#c2baa8", tm = "#4a4458";
      /* nava */
      rc(g, st, 120, 170, 220, 180); po(g, "#6f7f9a", [110, 172, 230, 96, 350, 172]); rc(g, st2, 120, 170, 220, 8);
      /* bokštai */
      for(const x of [70, 300]){ rc(g, st, x, 110, 90, 240); seselis(g, x, 110, 90, 240, 0.14); po(g, "#5f6f8a", [x - 6, 112, x + 45, 6, x + 96, 112]); po(g, "#7f8fa8", [x - 6, 112, x + 45, 6, x + 40, 112]); li(g, "#e8c15a", 3, [x + 45, 8, x + 45, -8]); li(g, "#e8c15a", 3, [x + 39, -2, x + 51, -2]);
        langas(g, x + 16, 132, 18, 46, tm, true); langas(g, x + 56, 132, 18, 46, tm, true); langas(g, x + 33, 200, 24, 60, tm, true); rc(g, st2, x - 4, 186, 98, 7); rc(g, st2, x - 4, 276, 98, 7); for(let i = 0; i < 5; i++) po(g, st, [x + i * 20, 112, x + 5 + i * 20, 96, x + 10 + i * 20, 112]); }
      /* rozetė ir portalas */
      ci(g, st2, 230, 214, 36); ci(g, "#3a4a8a", 230, 214, 29); for(let i = 0; i < 8; i++){ const a = i * PI / 4; ci(g, ["#e9c46a", "#d7263d", "#4fb3d9", "#7bd13a"][i % 4], 230 + Math.cos(a) * 17, 214 + Math.sin(a) * 17, 7); } ci(g, "#e9c46a", 230, 214, 7); g.strokeStyle = st; g.lineWidth = 2.4; for(let i = 0; i < 8; i++){ const a = i * PI / 4 + PI / 8; g.beginPath(); g.moveTo(230, 214); g.lineTo(230 + Math.cos(a) * 29, 214 + Math.sin(a) * 29); g.stroke(); }
      langas(g, 196, 272, 68, 78, st2, true); langas(g, 206, 284, 48, 66, "#6b4a2e", true); li(g, "#4a3220", 2, [230, 290, 230, 350]);
      langas(g, 136, 250, 18, 50, tm, true); langas(g, 306 - 0, 250, 18, 50, tm, true);
      /* kontraforsai */
      po(g, st2, [40, 350, 70, 230, 70, 350]); po(g, st2, [420, 350, 390, 230, 390, 350]); } },
  { w: 6.0, h: 2.0, z: Z[3], y: -0.05, d(g, w, h){ raitelis(g, 110, 196, 0.95, "#6b4a2e", "#d7263d", "#f2b01e", "#d7263d", "#d7263d"); raitelis(g, 300, 198, 1.05, "#f3ead8", "#2f6fb5", "#f2b01e", "#f2b01e", "#2f6fb5"); raitelis(g, 490, 196, 0.95, "#3a2e2a", "#f2b01e", "#d7263d", "#2f9e5b", "#2f9e5b", -1); } },
  { w: 6.6, h: 1.0, z: Z[4], d(g, w, h){ zole(g, "#63bb5c", w, h, 58, 22); zole(g, "#4fa84f", w, h, 80, 26);
      const pal = (x, c) => { po(g, "#fff8e6", [x, 6, x + 44, 74, x - 44, 74]); for(let i = -1; i <= 1; i += 2) po(g, c, [x, 6, x + i * 16, 74, x + i * 31, 74]); po(g, "#4a2a1a", [x, 34, x + 10, 74, x - 10, 74]); po(g, c, [x, 6, x + 14, 0, x, -5]); };
      pal(64, "#d7263d"); pal(598, "#2f6fb5"); [[150, "#ffd35c"], [215, "#fff"], [330, "#ff9ecb"], [420, "#ffd35c"], [505, "#fff"]].forEach(f => gele(g, f[0], 76, f[1]));
      skydas(g, 262, 68, 1.1, "#d7263d", "#fff"); skydas(g, 380, 70, 1.1, "#2f6fb5", "#f2b01e"); } }
], jud: [{ w: 0.9, h: 0.5, z: -2.0, y: 3.4, x0: -3.2, x1: 3.2, T: 30, d(g){ debesis(g, 22, 30, 0.62, "#fff"); } }] };

/* 3. Lietuvos valstybės kūrimasis: mūrinė ir medinė pilis ant kalvos, raudona vėliava su baltu raiteliu */
function vytis(g, fw, fh){ const d = fw < 0 ? -1 : 1, cx = fw / 2, cy = fh / 2 + 1; g.save(); g.translate(cx, cy); g.scale(d * fh / 26, fh / 26); g.fillStyle = "#fff";
  el(g, "#fff", 0, 2, 8.5, 4.2, 0); po(g, "#fff", [6, 0, 10, -7, 13, -5, 12, 1]); g.fillRect(-7, 4, 2.2, 6); g.fillRect(4.5, 4, 2.2, 6); li(g, "#fff", 2, [-8, 1, -12, 5]); rc(g, "#fff", -2.4, -8, 5, 8, 2); ci(g, "#fff", 0.2, -10, 2.6); li(g, "#fff", 1.6, [1, -6, 6, -12]); g.restore(); }
S["ldk-kurimas"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#ffb36b", "#ffd9a0", "#fff1cf"], saule: [300, 250, 60, "#fff0a8", "rgba(255,240,170,.45)"], spind: [300, 250, "rgba(255,255,255,.14)"], deb: [[70, 110, 0.9, "#fff3df"], [440, 80, 1.0, "#fff3df"], [520, 210, 0.6, "#ffe9cc"]], pauk: [[160, 170], [190, 152], [410, 180]], paukC: "#8a5a3a" }); } },
  { w: 6.4, h: 2.4, z: Z[1], d(g, w, h){ kalva(g, "#5f9f6a", w, h, [110, 80, 120, 90, 70, 100]); for(let i = 0; i < 26; i++) egle(g, 10 + i * 25 + (i % 3) * 5, 108 + Math.sin(i * 1.3) * 22, 0.6 + (i % 4) * 0.1, i % 2 ? "#2f7a4f" : "#3f8f5b");
      kalva(g, "#7fbf74", w, h, [160, 140, 164, 150, 132, 150]); /* upė */ g.fillStyle = "#6cc0e8"; g.beginPath(); g.moveTo(0, 200); g.bezierCurveTo(150, 150, 260, 230, 400, 180); g.bezierCurveTo(500, 150, 560, 190, 640, 170); g.lineTo(640, 196); g.bezierCurveTo(560, 214, 500, 180, 400, 206); g.bezierCurveTo(260, 250, 150, 180, 0, 226); g.fill();
      kalva(g, "#74b86a", w, h, [236, 214, 230, 216, 228, 220]); } },
  { w: 5.0, h: 3.3, z: Z[2], d(g, w, h){ /* piliakalnis */ kalva(g, "#6fb563", w, h, [330, 250, 150, 132, 160, 260, 330]); kalva(g, "#5fa556", w, h, [330, 290, 250, 240, 256, 296, 330]);
      /* medinė užtvara su bokšteliais */
      const kuol = (x0, x1, y) => { for(let x = x0; x < x1; x += 11) po(g, (x / 11 | 0) % 2 ? "#a8733f" : "#8f5f32", [x, y, x, y - 44, x + 5.5, y - 52, x + 11, y - 44, x + 11, y]); rc(g, "#6b4320", x0, y - 30, x1 - x0, 4); };
      kuol(96, 400, 214);
      const bokst = (x, y) => { rc(g, "#9a6a3a", x, y - 96, 56, 96); g.fillStyle = "rgba(60,30,10,.28)"; for(let i = 1; i < 8; i++) g.fillRect(x, y - 96 + i * 12, 56, 2); rc(g, "#8a5a2e", x - 8, y - 110, 72, 18); po(g, "#6b3a22", [x - 14, y - 108, x + 28, y - 150, x + 70, y - 108]); po(g, "#8a4a2a", [x - 14, y - 108, x + 28, y - 150, x + 22, y - 108]); rc(g, "#2a1c14", x + 21, y - 80, 14, 22); };
      bokst(88, 216); bokst(360, 216);
      /* mūrinis aštuonkampis bokštas */
      plytos(g, 200, 70, 100, 150, "#c95c3f"); po(g, "#a84630", [300, 70, 322, 84, 322, 220, 300, 220]); plytos(g, 196, 60, 108, 14, "#b9502f"); for(let i = 0; i < 5; i++) plytos(g, 196 + i * 23, 46, 14, 16, "#c95c3f");
      langas(g, 218, 96, 16, 34, "#3a1712", true); langas(g, 262, 96, 16, 34, "#3a1712", true); langas(g, 240, 150, 18, 38, "#3a1712", true); langas(g, 232, 186, 36, 34, "#3a1712", true); g.strokeStyle = "#7a4a22"; g.lineWidth = 2; for(let x = 236; x < 268; x += 7){ g.beginPath(); g.moveTo(x, 220); g.lineTo(x, 198); g.stroke(); }
      veliava(g, 250, 48, 62, ["#c1272d"], { w: 56, h: 36, st: 3.4, zenkl: vytis });
      /* vartai ir takas */
      po(g, "#d9c08a", [236, 222, 266, 222, 300, 330, 190, 330]); medis(g, 60, 262, 1.0, "#3f8f4f"); medis(g, 448, 266, 1.1, "#4f9f55"); medis(g, 26, 288, 0.8, "#56a85a"); } },
  { w: 6.3, h: 1.6, z: Z[3], d(g, w, h){ bangos(g, "#62b8e2", w, h, 76, 40, 10); bangeles(g, "rgba(255,255,255,.7)", w, 90, 150, 14, 9);
      /* luotas */ g.fillStyle = "#8a5a2e"; g.beginPath(); g.moveTo(396, 96); g.quadraticCurveTo(450, 124, 520, 96); g.lineTo(512, 88); g.lineTo(404, 88); g.fill(); zm(g, 440, 92, 0.8, { c: "#b5523a", kep: "plauk", kc: "#5a3a22" }); li(g, "#5a3a22", 3, [470, 60, 492, 118]);
      /* kariai su ietimis ir skydais krante */
      kalva(g, "#6fb563", 250, h, [84, 70, 96]);
      [[50, "#8f2f24", "#d7263d"], [100, "#3a5a8a", "#f2b01e"], [150, "#5a6a3a", "#d7263d"], [200, "#8f2f24", "#f2b01e"]].forEach((k, i) => { ietis(g, k[0] + 14, 104, 0.95); zm(g, k[0], 106, 1.0, { c: k[1], kep: "salm", kc: "#9aa3ad", k: "#4a3a2a" }); skydas(g, k[0] - 4, 74, 1.0, k[2], i % 2 ? null : "#fff"); });
      veliava(g, 232, 110, 96, ["#c1272d"], { w: 40, h: 26, zenkl: vytis }); } },
  { w: 6.6, h: 0.95, z: Z[4], d(g, w, h){ zole(g, "#5fb85a", w, h, 54, 22); zole(g, "#4a9f4a", w, h, 76, 26);
      /* laužas */ li(g, "#6b4320", 6, [300, 70, 340, 58]); li(g, "#6b4320", 6, [340, 70, 300, 58]); ugnis(g, 320, 62, 1.2);
      /* akmenys ir ąžuoliukai */ el(g, "#b9b3a6", 110, 72, 26, 14, 0); el(g, "#9a9488", 140, 76, 16, 10, 0); medis(g, 590, 78, 0.8, "#3f8f4f"); krumas(g, 520, 72, 1, "#3f9a4a"); krumas(g, 40, 70, 1.1, "#3f9a4a"); [[200, "#fff"], [250, "#ffd35c"], [400, "#fff"], [450, "#ff9ecb"]].forEach(f => gele(g, f[0], 74, f[1])); } }
], jud: [{ w: 0.9, h: 0.5, z: -2.0, y: 3.5, x0: -3.2, x1: 3.2, T: 30, d(g){ debesis(g, 22, 30, 0.62, "#fff3df"); } }] };

/* 4. Atradimai ir Renesansas: karavelės, gaublys */
function karavele(g, x, y, s, kryz){ g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "#7a4a22"; g.beginPath(); g.moveTo(-120, -46); g.lineTo(-84, -46); g.lineTo(-80, -20); g.lineTo(70, -20); g.lineTo(84, -40); g.lineTo(128, -40); g.quadraticCurveTo(118, 14, 84, 22); g.lineTo(-84, 22); g.quadraticCurveTo(-116, 8, -120, -46); g.fill();
  rc(g, "#9a6230", -84, -10, 168, 6); rc(g, "#5a3518", -116, -30, 34, 5); rc(g, "#5a3518", 84, -24, 40, 5); g.fillStyle = "#2a1c14"; for(let i = 0; i < 6; i++){ g.beginPath(); g.arc(-60 + i * 24, 6, 4, 0, 7); g.fill(); }
  li(g, "#5a3518", 4, [128, -40, 170, -62]);
  const stieb = (mx, hh, bw) => { li(g, "#4a2a12", 5, [mx, -20, mx, -hh - 30]); const b = (y0, w0, h0) => { g.fillStyle = "#fff8e6"; g.beginPath(); g.moveTo(mx - w0, y0); g.quadraticCurveTo(mx + w0 * 0.3, y0 + h0 * 0.5, mx - w0 * 0.9, y0 + h0); g.lineTo(mx + w0 * 0.9, y0 + h0); g.quadraticCurveTo(mx + w0 * 1.45, y0 + h0 * 0.5, mx + w0, y0); g.closePath(); g.fill(); if(kryz){ rc(g, "#d7263d", mx + w0 * 0.2 - 3, y0 + h0 * 0.2, 6, h0 * 0.6); rc(g, "#d7263d", mx + w0 * 0.2 - h0 * 0.22, y0 + h0 * 0.42, h0 * 0.44, 6); } };
    b(-hh - 20, bw, hh * 0.52); b(-hh * 0.42 - 18, bw * 1.15, hh * 0.38); po(g, "#d7263d", [mx, -hh - 30, mx + 26, -hh - 24, mx, -hh - 16]); };
  stieb(-52, 150, 30); stieb(14, 190, 38); stieb(84, 130, 26);
  g.restore(); }
S["atradimai"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#3fb6d6", "#a8e4e8", "#fff3c9"], saule: [120, 110, 40, "#ffe08a"], deb: [[380, 70, 1.1], [520, 180, 0.7], [60, 240, 0.7]], pauk: [[250, 130], [282, 116], [470, 260]],
      pap(g){ /* vėjų rožė */ g.save(); g.translate(500, 96); g.globalAlpha = 0.55; for(let i = 0; i < 8; i++){ g.rotate(PI / 4); po(g, i % 2 ? "#fff" : "#f6d98a", [0, 0, 7, -14, 0, i % 2 ? -34 : -52, -7, -14]); } ci(g, "#fff", 0, 0, 5); g.restore(); } }); } },
  { w: 6.4, h: 2.2, z: Z[1], d(g, w, h){ bangos(g, "#35a6d2", w, h, 112, 48, 8);
      /* salos */ kalva(g, "#7fc77a", 250, h, [140, 96, 84, 110, 140]); palme(g, 90, 100, 0.8); palme(g, 130, 96, 0.9); palme(g, 170, 110, 0.7); g.save(); g.translate(430, 0); kalva(g, "#8fd08a", 210, h, [140, 110, 92, 118, 140]); g.restore(); palme(g, 540, 104, 0.7);
      /* ugnikalnis */ po(g, "#8a7a8a", [20, 100, 60, 40, 76, 40, 110, 96]); po(g, "#ff8a4a", [58, 42, 66, 30, 76, 42]);
      karavele(g, 340, 122, 0.38, false); bangos(g, "#2f97c4", w, h, 150, 44, 10); bangeles(g, "rgba(255,255,255,.7)", w, 160, 210, 14, 4); } },
  { w: 5.0, h: 3.3, z: Z[2], a: "banga", d(g, w, h){ karavele(g, 235, 268, 1.12, true); bangos(g, "#2b8fc0", w, h, 276, 46, 14); bangeles(g, "rgba(255,255,255,.75)", w, 290, 322, 9, 8); } },
  { w: 6.3, h: 1.3, z: Z[3], d(g, w, h){ bangos(g, "#3fa9dc", w, h, 50, 40, 14); bangos(g, "#2f93c9", w, h, 86, 36, 11); bangeles(g, "rgba(255,255,255,.8)", w, 62, 120, 16, 6);
      /* delfinai */ const delf = (x, y, d) => { g.save(); g.translate(x, y); g.scale(d, 1); g.fillStyle = "#5f7f9a"; g.beginPath(); g.moveTo(-30, 10); g.quadraticCurveTo(-6, -30, 30, 2); g.quadraticCurveTo(8, -6, -14, 14); g.closePath(); g.fill(); po(g, "#5f7f9a", [-2, -12, 4, -24, 10, -10]); po(g, "#5f7f9a", [-30, 10, -42, 4, -36, 18]); ci(g, "#1f2a44", 20, -4, 1.6); g.restore(); };
      delf(90, 56, 1); delf(150, 62, 1); delf(560, 58, -1); } },
  { w: 6.6, h: 1.05, z: Z[4], d(g, w, h){ bangos(g, "#f2dba4", w, h, 50, 66, 10); kalva(g, "#e6c98a", w, h, [80, 70, 78, 72, 80]);
      /* gaublys */ rc(g, "#7a4a22", 96, 78, 44, 8, 3); rc(g, "#7a4a22", 114, 60, 8, 20); ci(g, "#3fa0d0", 118, 34, 28); g.save(); g.beginPath(); g.arc(118, 34, 28, 0, 7); g.clip(); el(g, "#7fc77a", 106, 28, 12, 16, 0.3); el(g, "#7fc77a", 132, 42, 9, 13, -0.3); el(g, "#7fc77a", 126, 16, 8, 5, 0); g.restore(); g.strokeStyle = "#c9963f"; g.lineWidth = 3.4; g.beginPath(); g.arc(118, 34, 32, -1.2, 1.9); g.stroke();
      /* skrynia */ rc(g, "#8a5a2e", 220, 56, 60, 34, 3); g.fillStyle = "#a8733f"; g.beginPath(); g.moveTo(220, 56); g.quadraticCurveTo(250, 30, 280, 56); g.fill(); rc(g, "#e8c15a", 218, 54, 64, 5); rc(g, "#e8c15a", 246, 52, 9, 12, 2); ci(g, "#ffd35c", 232, 50, 5); ci(g, "#ffd35c", 262, 49, 5); ci(g, "#ffe89a", 248, 46, 5);
      /* žemėlapio ritinys ir kompasas */ g.save(); g.translate(360, 60); g.rotate(-0.08); rc(g, "#fff3d6", 0, 0, 90, 30, 3); el(g, "#e9d7a8", 0, 15, 6, 15, 0); el(g, "#e9d7a8", 90, 15, 6, 15, 0); g.strokeStyle = "#b5523a"; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(12, 20); g.quadraticCurveTo(40, 2, 74, 14); g.stroke(); g.setLineDash([]); li(g, "#b5523a", 2.4, [70, 10, 78, 18]); li(g, "#b5523a", 2.4, [78, 10, 70, 18]); g.restore();
      zm(g, 500, 92, 1.0, { c: "#8f2f24", kep: "tri", kc: "#2a1c14", rank: "viena", k: "#e9d7a8" }); li(g, "#c9963f", 4, [515, 36, 535, 28]); palme(g, 610, 88, 0.95); } }
], jud: [{ w: 0.9, h: 0.5, z: -2.0, y: 3.4, x0: -3.2, x1: 3.2, T: 28, d(g){ debesis(g, 22, 30, 0.62, "#fff"); } }] };

/* 5. LDK ir Abiejų Tautų Respublika: renesanso rūmai, universitetas, spaustuvė */
S["respublika"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#7cc0ea", "#d4ecf4", "#fff0d2"], saule: [480, 120, 40, "#ffe08a"], deb: [[90, 90, 1.1], [300, 60, 0.7], [420, 240, 0.8]], pauk: [[230, 160], [262, 146]] }); } },
  { w: 6.4, h: 2.5, z: Z[1], d(g, w, h){ kalva(g, "#9fd08a", w, h, [130, 100, 124, 110, 96, 120]);
      /* barokinių bažnyčių bokštai */
      const bok = (x, y, s, c) => { rc(g, "#fff8ea", x - 11 * s, y - 70 * s, 22 * s, 70 * s); rc(g, "#f0e2c6", x - 14 * s, y - 74 * s, 28 * s, 6 * s); g.fillStyle = c; g.beginPath(); g.moveTo(x - 11 * s, y - 74 * s); g.bezierCurveTo(x - 16 * s, y - 96 * s, x - 3 * s, y - 96 * s, x, y - 116 * s); g.bezierCurveTo(x + 3 * s, y - 96 * s, x + 16 * s, y - 96 * s, x + 11 * s, y - 74 * s); g.fill(); li(g, "#e8c15a", 2, [x, y - 116 * s, x, y - 128 * s]); li(g, "#e8c15a", 2, [x - 4 * s, y - 123 * s, x + 4 * s, y - 123 * s]); langas(g, x - 4 * s, y - 60 * s, 8 * s, 18 * s, "#6b5a4a", true); langas(g, x - 4 * s, y - 32 * s, 8 * s, 18 * s, "#6b5a4a", true); };
      rc(g, "#fff8ea", 70, 96, 90, 50); po(g, "#b5523a", [64, 98, 115, 66, 166, 98]); bok(74, 140, 1.0, "#5f8f7a"); bok(156, 140, 1.0, "#5f8f7a");
      rc(g, "#f6e2c0", 420, 100, 110, 46); po(g, "#b5523a", [414, 102, 475, 74, 536, 102]); bok(475, 104, 0.9, "#8a5a4a"); bok(560, 150, 0.8, "#5f8f7a");
      /* stogų jūra */ for(let i = 0; i < 12; i++){ const x = 190 + i * 22 + (i % 2) * 6, y = 132 + (i % 3) * 6; rc(g, i % 2 ? "#f6ecd2" : "#efe0c0", x, y, 24, 30); po(g, i % 3 ? "#b5523a" : "#9a4530", [x - 3, y + 1, x + 12, y - 14, x + 27, y + 1]); }
      kalva(g, "#8cc97a", w, h, [180, 166, 176, 168, 172, 176]); for(let i = 0; i < 8; i++) medis(g, 30 + i * 84, 196, 0.5, i % 2 ? "#4f9f55" : "#63b05f"); } },
  { w: 5.2, h: 3.1, z: Z[2], d(g, w, h){ /* rūmai su arkadomis */
      const sn = "#fbf0dc", sn2 = "#ecdcbf";
      rc(g, sn, 40, 110, 440, 200); seselis(g, 40, 110, 440, 200, 0.1); po(g, "#b5523a", [26, 114, 60, 62, 460, 62, 494, 114]); po(g, "#c9684a", [26, 114, 60, 62, 240, 62, 240, 114]); g.fillStyle = "rgba(90,30,15,.2)"; for(let i = 0; i < 20; i++) g.fillRect(40 + i * 23, 66, 2, 46);
      /* stoglangiai */ for(const x of [110, 250, 390]){ rc(g, sn, x, 74, 26, 26); po(g, "#9a4530", [x - 5, 76, x + 13, 58, x + 31, 76]); langas(g, x + 7, 80, 12, 16, "#5a4a5a", true); }
      /* antras aukštas */ for(let i = 0; i < 8; i++){ langas(g, 62 + i * 52, 128, 26, 46, "#4a5a7a", true); rc(g, sn2, 58 + i * 52, 174, 34, 5); li(g, sn, 2, [75 + i * 52, 130, 75 + i * 52, 174]); }
      rc(g, sn2, 34, 190, 452, 8);
      /* arkada */ rc(g, "#6f5f55", 52, 206, 416, 104); for(let i = 0; i < 7; i++){ const x = 52 + i * 59.4; rc(g, sn, x, 204, 14, 106); rc(g, sn2, x - 3, 204, 20, 7); g.fillStyle = sn; g.beginPath(); g.moveTo(x + 14, 240); g.arc(x + 36.7, 240, 22.7, PI, 0); g.lineTo(x + 59.4, 204); g.lineTo(x + 14, 204); g.fill(); } rc(g, sn, 454, 204, 14, 106);
      /* herbas virš vartų */ skydas(g, 260, 108, 1.5, "#c1272d", null); ci(g, "#fff", 260, 106, 5);
      /* bokštas su laikrodžiu */ rc(g, sn, 420, 20, 54, 96); po(g, "#5f8f7a", [414, 22, 447, -20, 480, 22]); ci(g, "#fff", 447, 56, 14); ci(g, "#3a3550", 447, 56, 11.5); ci(g, "#fff", 447, 56, 10); li(g, "#3a3550", 2, [447, 56, 447, 48]); li(g, "#3a3550", 2, [447, 56, 453, 58]);
      veliava(g, 150, 62, 56, ["#c1272d"], { w: 40, h: 26, zenkl: vytis }); veliava(g, 340, 62, 56, ["#fff", "#d7263d"], { w: 40, h: 26 }); } },
  { w: 6.2, h: 1.7, z: Z[3], d(g, w, h){ grindinys(g, w, h, 118, "#d9c9a8", "#cbb890");
      /* spaudos staklės */ const x = 250, y = 120; rc(g, "#7a4a22", x - 6, y - 96, 12, 96); rc(g, "#7a4a22", x + 84, y - 96, 12, 96); rc(g, "#5a3518", x - 12, y - 104, 114, 12, 3); rc(g, "#8a5a2e", x - 12, y - 30, 114, 10); rc(g, "#5a3518", x + 40, y - 92, 10, 38); rc(g, "#3a3a44", x + 22, y - 56, 46, 10, 2); li(g, "#3a3a44", 5, [x + 45, y - 78, x + 86, y - 64]); ci(g, "#e8c15a", x + 88, y - 63, 5); rc(g, "#fffaf0", x + 16, y - 40, 58, 8); g.fillStyle = "#8a7a6a"; for(let i = 0; i < 5; i++) g.fillRect(x + 20 + i * 10, y - 38, 7, 1.6);
      /* spaustuvininkas ir lapai */ zm(g, 388, 124, 1.15, { c: "#5a7a4a", kep: "kep", kc: "#8f2f24", rank: "viena" }); g.save(); g.translate(402, 40); g.rotate(0.1); rc(g, "#fffaf0", 0, 0, 30, 40, 2); g.fillStyle = "#8a7a6a"; for(let i = 0; i < 6; i++) g.fillRect(4, 5 + i * 5.6, 22, 1.6); rc(g, "#c1272d", 4, 4, 7, 7); g.restore();
      /* profesorius su knyga ir studentas */ zm(g, 500, 126, 1.15, { c: "#2a2a3a", ilg: 1, kep: "kep", kc: "#2a2a3a", dir: "#e8c15a" }); rc(g, "#8f2f24", 506, 84, 16, 20, 2); zm(g, 548, 126, 1.0, { c: "#3f6fb5", ilg: 1, kep: "plauk", kc: "#6b4a2e" });
      /* bajorai su kontušais */ zm(g, 86, 126, 1.2, { c: "#c1272d", ilg: 1, dir: "#e8c15a", kep: "skr", kc: "#4a2a1a" }); li(g, "#9aa3ad", 3, [98, 96, 122, 122]); zm(g, 150, 126, 1.15, { c: "#2f6f8f", ilg: 1, dir: "#e8c15a", kep: "kep", kc: "#8f2f24", rank: "viena" }); rc(g, "#fff3d6", 166, 46, 22, 14, 2); li(g, "#c1272d", 2, [177, 60, 177, 68]); } },
  { w: 6.6, h: 0.9, z: Z[4], d(g, w, h){ grindinys(g, w, h, 40, "#cdbb96", "#bda982");
      /* knygų krūvos */ const kn = (x, y, cs) => cs.forEach((c, i) => { rc(g, c, x + (i % 2) * 4, y - i * 11, 44, 10, 2); rc(g, "#fff8e6", x + (i % 2) * 4 + 3, y - i * 11 + 2.5, 38, 5); rc(g, c, x + (i % 2) * 4, y - i * 11, 9, 10, 2); });
      kn(60, 70, ["#8f2f24", "#2f6f8f", "#5a7a4a", "#c9963f"]); kn(540, 72, ["#2f6f8f", "#8f2f24", "#5a3a6a"]);
      /* statinės */ for(const x of [150, 190]){ rc(g, "#9a6a3a", x, 34, 32, 44, 8); rc(g, "#5a3518", x, 42, 32, 4); rc(g, "#5a3518", x, 66, 32, 4); }
      /* plunksna ir rašalinė */ rc(g, "#2a2a3a", 300, 56, 18, 18, 4); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(310, 58); g.quadraticCurveTo(340, 20, 350, 6); g.quadraticCurveTo(330, 24, 314, 60); g.fill();
      /* antspauduotas dokumentas */ g.save(); g.translate(390, 44); g.rotate(-0.06); rc(g, "#fff3d6", 0, 0, 90, 34, 3); g.fillStyle = "#8a7a6a"; for(let i = 0; i < 4; i++) g.fillRect(8, 6 + i * 6, 60 - i * 6, 2); ci(g, "#c1272d", 76, 24, 8); g.restore(); } }
], jud: [{ w: 0.9, h: 0.5, z: -2.0, y: 3.4, x0: -3.2, x1: 3.2, T: 30, d(g){ debesis(g, 22, 30, 0.62, "#fff"); } }] };

/* 6. Apšvieta ir revoliucijos: barikada su trispalve */
S["apsvieta"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#6a7fc0", "#f2b8a0", "#ffe9b8"], saule: [310, 330, 70, "#fff1b0", "rgba(255,240,170,.5)"], spind: [310, 330, "rgba(255,255,255,.12)"], deb: [[60, 110, 1.1, "#8f93c8"], [420, 90, 1.2, "#9a9ad0"], [250, 170, 0.7, "#f9d6c8"]] }); } },
  { w: 6.4, h: 2.5, z: Z[1], d(g, w, h){ /* miesto stogai */ const r = rng(11); for(let i = 0; i < 16; i++){ const x = i * 41 - 8, hh = 70 + r() * 60, c = ["#8a86a8", "#9a94b4", "#7f7a9c"][i % 3]; rc(g, c, x, 250 - hh - 80, 43, hh + 80); po(g, "#5f5a7c", [x - 2, 250 - hh - 78, x + 21, 250 - hh - 100, x + 45, 250 - hh - 78]); rc(g, "#5f5a7c", x + 28, 250 - hh - 108, 7, 18); langai(g, x + 8, 250 - hh - 66, 2, 3, 17, 24, 8, 13, r() < 0.5 ? "#ffe9a8" : "#56527a"); }
      /* tvirtovė su bokštais (Bastilija) */ rc(g, "#6f6a8c", 200, 40, 230, 130); for(const x of [190, 262, 334, 406]){ rc(g, "#7f7a9c", x, 22, 44, 150, 4); for(let i = 0; i < 3; i++) rc(g, "#7f7a9c", x + i * 16, 12, 10, 12); langas(g, x + 17, 60, 10, 22, "#3a3558", true); }
      dumai(g, 330, 30, 1.3, "rgba(90,84,120,.75)", 5); ugnis(g, 320, 44, 1.2); kalva(g, "#77709a", w, h, [210, 200, 206, 198, 204, 210]); } },
  { w: 5.2, h: 3.0, z: Z[2], d(g, w, h){ /* barikada */ const dez = (x, y, ww, hh, c, rot) => { g.save(); g.translate(x, y); g.rotate(rot || 0); rc(g, c, 0, 0, ww, hh, 3); g.strokeStyle = "rgba(60,30,10,.4)"; g.lineWidth = 3; g.strokeRect(3, 3, ww - 6, hh - 6); g.beginPath(); g.moveTo(3, 3); g.lineTo(ww - 3, hh - 3); g.stroke(); g.restore(); };
      const stat = (x, y, s) => { rc(g, "#9a6a3a", x, y, 40 * s, 54 * s, 9); rc(g, "#5a3518", x, y + 10 * s, 40 * s, 5); rc(g, "#5a3518", x, y + 38 * s, 40 * s, 5); };
      kalva(g, "#8a7f72", w, h, [300, 250, 232, 240, 300]);
      dez(60, 220, 80, 60, "#a8733f", -0.1); dez(150, 206, 90, 70, "#8f5f32", 0.06); dez(250, 214, 86, 62, "#b3803f", -0.04); dez(350, 222, 90, 60, "#9a6a3a", 0.1); dez(110, 160, 70, 52, "#b3803f", 0.12); dez(210, 150, 80, 60, "#a8733f", -0.08); dez(310, 166, 70, 52, "#8f5f32", 0.05); stat(430, 216, 1.1); stat(20, 226, 1.0); stat(180, 108, 0.8);
      /* vežimo ratas */ g.strokeStyle = "#5a3518"; g.lineWidth = 7; g.beginPath(); g.arc(300, 130, 34, 0, 7); g.stroke(); g.lineWidth = 4; for(let i = 0; i < 4; i++){ const a = i * PI / 4 + 0.3; g.beginPath(); g.moveTo(300 - Math.cos(a) * 34, 130 - Math.sin(a) * 34); g.lineTo(300 + Math.cos(a) * 34, 130 + Math.sin(a) * 34); g.stroke(); } ci(g, "#5a3518", 300, 130, 6);
      /* žmogus su didele trispalve */ zm(g, 240, 150, 1.3, { c: "#f6ecd2", k: "#3a4a8a", kep: "plauk", kc: "#6b4a2e", rank: "viena", dir: "#c1272d" }); veliava(g, 262, 80, 104, ["#2f4fb5", "#ffffff", "#d7263d"], { vert: 1, w: 92, h: 58, st: 4 });
      zm(g, 150, 162, 1.1, { c: "#5a6a8a", kep: "tri", kc: "#2a2a3a", rank: "virs" }); zm(g, 346, 170, 1.1, { c: "#8f2f24", kep: "kep", kc: "#c1272d", rank: "viena" }); li(g, "#5a4632", 3, [362, 108, 380, 170]); zm(g, 420, 216, 1.1, { c: "#3f6f5a", kep: "skr", kc: "#2a2a3a" }); } },
  { w: 6.2, h: 1.6, z: Z[3], d(g, w, h){ grindinys(g, w, h, 112, "#9a8f86", "#8a7f76");
      const sp = [["#3f6fb5", "tri", "#2a2a3a", "virs"], ["#f6ecd2", "kep", "#c1272d", "viena"], ["#8f2f24", "plauk", "#6b4a2e", "virs"], ["#5a7a4a", "skar", "#fff", ""], ["#e9c46a", "tri", "#2a2a3a", "viena"], ["#5a6a8a", "kep", "#c1272d", "virs"], ["#b5523a", "skar", "#f6ecd2", "viena"], ["#3f6f5a", "tri", "#2a2a3a", ""], ["#f6ecd2", "plauk", "#2a1c14", "virs"]];
      sp.forEach((p, i) => { const x = 46 + i * 66, y = 124 + (i % 2) * 8; if(i % 3 === 1) ietis(g, x + 20, y - 4, 1.0, "#cfd6e0"); zm(g, x, y, 1.15, { c: p[0], kep: p[1], kc: p[2], rank: p[3], ilg: p[1] === "skar", k: "#3a3550" }); });
      veliava(g, 84, 124, 118, ["#2f4fb5", "#ffffff", "#d7263d"], { vert: 1, w: 46, h: 30 }); veliava(g, 480, 126, 112, ["#2f4fb5", "#ffffff", "#d7263d"], { vert: 1, w: 46, h: 30, d: -1 }); } },
  { w: 6.6, h: 0.9, z: Z[4], d(g, w, h){ grindinys(g, w, h, 38, "#8f847a", "#7f746a");
      /* patranka */ ci(g, "#5a3518", 110, 62, 22); ci(g, "#8a5a2e", 110, 62, 16); ci(g, "#5a3518", 110, 62, 5); g.save(); g.translate(110, 50); g.rotate(-0.25); rc(g, "#3a3a44", -10, -9, 96, 18, 8); rc(g, "#2a2a33", 80, -11, 10, 22, 3); g.restore(); for(let i = 0; i < 3; i++) ci(g, "#2a2a33", 200 + i * 17, 74, 8); ci(g, "#2a2a33", 217, 60, 8);
      /* deklaracijos ritinys */ g.save(); g.translate(380, 34); g.rotate(0.05); rc(g, "#fff3d6", 0, 0, 120, 44, 3); el(g, "#e9d7a8", 0, 22, 6, 22, 0); el(g, "#e9d7a8", 120, 22, 6, 22, 0); g.fillStyle = "#8a7a6a"; for(let i = 0; i < 5; i++) g.fillRect(14, 8 + i * 7, 92 - (i === 4 ? 40 : 0), 2); g.restore();
      /* kokarda */ ci(g, "#d7263d", 560, 58, 18); ci(g, "#fff", 560, 58, 12); ci(g, "#2f4fb5", 560, 58, 6); } }
], jud: [{ w: 0.9, h: 0.5, z: -2.0, y: 3.6, x0: -3.2, x1: 3.2, T: 30, d(g){ debesis(g, 22, 30, 0.62, "#f9d6c8"); } }] };

/* 7. Pramonės amžius: fabrikai, garvežys */
S["pramone"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#f2a65a", "#f7d19a", "#fbe9c9"], saule: [470, 150, 44, "#fff0b8", "rgba(255,240,180,.4)"], deb: [[80, 120, 1.2, "#c9b8a8"], [300, 80, 1.0, "#d9c8b4"], [440, 250, 0.8, "#e6d6c0"]] }); } },
  { w: 6.4, h: 2.6, z: Z[1], d(g, w, h){ /* fabrikų siluetai su kaminais */ const kam = (x, hh, c) => { po(g, c, [x - 9, 250, x - 6, 250 - hh, x + 6, 250 - hh, x + 9, 250]); rc(g, "#8f3f2f", x - 7, 250 - hh, 14, 7); dumai(g, x, 250 - hh - 8, 0.9, "rgba(120,110,110,.7)", 5); };
      rc(g, "#b98a7a", 0, 150, 640, 110); kam(60, 190, "#a8705f"); kam(150, 150, "#b97f6a"); kam(330, 200, "#a8705f"); kam(520, 170, "#b97f6a"); kam(600, 130, "#a8705f");
      for(let i = 0; i < 8; i++){ const x = i * 84 - 10; po(g, "#9a6f62", [x, 150, x, 120, x + 42, 150]); po(g, "#9a6f62", [x + 42, 150, x + 42, 120, x + 84, 150]); langai(g, x + 10, 166, 3, 2, 24, 26, 14, 16, "#ffe2a0"); }
      kalva(g, "#a88f7a", w, h, [226, 220, 224, 220, 226]); } },
  { w: 5.2, h: 3.1, z: Z[2], d(g, w, h){ /* didelis plytinis fabrikas */ plytos(g, 60, 150, 300, 160, "#c2603f"); for(let i = 0; i < 4; i++){ plytos(g, 60 + i * 75, 110, 75, 42, "#c2603f"); po(g, "#fbe9c9", [60 + i * 75, 110, 60 + i * 75 + 75, 110, 60 + i * 75 + 75, 76]); po(g, "#6f7f8a", [60 + i * 75, 112, 135 + i * 75, 76, 135 + i * 75, 86, 70 + i * 75, 116]); }
      langai(g, 82, 176, 5, 2, 56, 62, 30, 42, "#ffe9a8", true); g.strokeStyle = "#8f3f2f"; g.lineWidth = 2; for(let i = 0; i < 5; i++) for(let j = 0; j < 2; j++){ g.beginPath(); g.moveTo(97 + i * 56, 176 + j * 62); g.lineTo(97 + i * 56, 218 + j * 62); g.moveTo(82 + i * 56, 198 + j * 62); g.lineTo(112 + i * 56, 198 + j * 62); g.stroke(); }
      /* kaminai */ for(const k of [[110, 150], [300, 190]]){ po(g, "#a84f35", [k[0] - 14, 112, k[0] - 9, 112 - k[1] + 40, k[0] + 9, 112 - k[1] + 40, k[0] + 14, 112]); rc(g, "#8f3f2f", k[0] - 11, 112 - k[1] + 40, 22, 9); rc(g, "#fbe9c9", k[0] - 10, 112 - k[1] + 70, 20, 6); }
      /* vandens bokštas ir krumpliaračiai */ rc(g, "#6f7f8a", 410, 150, 8, 160); rc(g, "#6f7f8a", 462, 150, 8, 160); li(g, "#6f7f8a", 4, [414, 300, 466, 160]); li(g, "#6f7f8a", 4, [466, 300, 414, 160]); rc(g, "#8a5a3a", 396, 90, 88, 64, 6); po(g, "#6b4320", [390, 92, 440, 60, 490, 92]); rc(g, "#5a3518", 396, 104, 88, 5); rc(g, "#5a3518", 396, 134, 88, 5);
      const kr = (x, y, r, c) => { g.save(); g.translate(x, y); for(let i = 0; i < 10; i++){ g.rotate(PI / 5); rc(g, c, -r * 0.16, -r * 1.22, r * 0.32, r * 0.4, 1.5); } ci(g, c, 0, 0, r); ci(g, "#c2603f", 0, 0, r * 0.38); g.restore(); };
      kr(200, 128, 22, "#e8c15a"); kr(238, 142, 14, "#c9963f"); } },
  { w: 6.3, h: 1.7, z: Z[3], d(g, w, h){ /* pylimas ir bėgiai */ kalva(g, "#8f7f6a", w, h, [130, 126, 130, 126, 130]); rc(g, "#5a4a3f", 0, 122, w, 5); for(let x = 0; x < w; x += 18) rc(g, "#6b4a2e", x, 127, 10, 6);
      /* garvežys */ const y = 120, x = 300; rc(g, "#2f3f4a", x - 40, y - 62, 150, 44, 12); rc(g, "#c1272d", x - 44, y - 22, 170, 8, 3); rc(g, "#1f2a33", x + 100, y - 60, 16, 40, 5); po(g, "#3a4a55", [x + 122, y - 14, x + 150, y - 14, x + 122, y - 34]);
      rc(g, "#243038", x + 70, y - 96, 20, 36, 3); po(g, "#243038", [x + 62, y - 96, x + 98, y - 96, x + 92, y - 108, x + 68, y - 108]); rc(g, "#e8c15a", x + 20, y - 76, 16, 16, 7);
      rc(g, "#3f6f5a", x - 110, y - 92, 76, 74, 5); rc(g, "#2f5546", x - 118, y - 98, 92, 9, 3); rc(g, "#ffe9a8", x - 98, y - 78, 22, 24, 3); rc(g, "#ffe9a8", x - 68, y - 78, 22, 24, 3);
      for(const k of [x - 86, x - 10, x + 40, x + 90]){ ci(g, "#1f2a33", k, y - 2, 21); ci(g, "#c1272d", k, y - 2, 15); ci(g, "#1f2a33", k, y - 2, 5); g.strokeStyle = "#1f2a33"; g.lineWidth = 2.4; for(let i = 0; i < 4; i++){ const a = i * PI / 4; g.beginPath(); g.moveTo(k - Math.cos(a) * 15, y - 2 - Math.sin(a) * 15); g.lineTo(k + Math.cos(a) * 15, y - 2 + Math.sin(a) * 15); g.stroke(); } }
      li(g, "#cfd6e0", 5, [x - 10, y - 2, x + 90, y - 2]);
      /* vagonai */ for(const vx of [40, 500]){ rc(g, vx < 100 ? "#8f5f32" : "#5a6a8a", vx, y - 80, 124, 62, 5); rc(g, "#3a2a22", vx - 4, y - 86, 132, 8, 3); langai(g, vx + 12, y - 68, 4, 1, 27, 0, 18, 22, "#ffe9a8"); ci(g, "#1f2a33", vx + 26, y - 6, 14); ci(g, "#1f2a33", vx + 98, y - 6, 14); ci(g, "#8a8f98", vx + 26, y - 6, 5); ci(g, "#8a8f98", vx + 98, y - 6, 5); }
      rc(g, "#1f2a33", 164, y - 30, 30, 5); rc(g, "#1f2a33", 470, y - 30, 30, 5); } },
  { w: 6.6, h: 0.95, z: Z[4], d(g, w, h){ kalva(g, "#7f705c", w, h, [50, 44, 50, 46, 50]); akmenys(g, w, 62, "#6b5d4c", "#8f7f6a", 5, 22);
      /* telegrafo stulpai ir žibintas */ for(const x of [90, 330, 570]){ rc(g, "#5a3f2a", x - 3, -40, 6, 110); rc(g, "#5a3f2a", x - 22, -30, 44, 5); for(const k of [-18, 18]) ci(g, "#8fd0c0", x + k, -32, 4); }
      li(g, "#3a2a22", 1.6, [90, -30, 210, -14, 330, -30, 450, -14, 570, -30]);
      /* darbininkai */ zm(g, 200, 78, 1.0, { c: "#5a6a8a", kep: "kep", kc: "#3a3550" }); li(g, "#5a3f2a", 4, [212, 46, 232, 78]); zm(g, 450, 80, 1.0, { c: "#8a5a3a", kep: "cil", kc: "#2a2a33", ilg: 0 }); rc(g, "#c9963f", 240, 64, 36, 22, 3); } }
], jud: [{ w: 1.1, h: 0.8, z: -0.35, y: 1.55, x0: 0.5, x1: -1.2, T: 5, kyla: 1.3, d(g){ ci(g, "rgba(250,250,250,.92)", 30, 50, 22); ci(g, "rgba(250,250,250,.92)", 58, 40, 28); ci(g, "rgba(250,250,250,.92)", 84, 52, 20); } }] };

/* 8. Lietuva Rusijos imperijoje: naktinis kaimas, knygnešys */
S["carine"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#1f2f6a", "#3f5a9a", "#8fa8d0"], menulis: [460, 110, 40], zv: 21, deb: [[90, 150, 1.0, "rgba(160,180,225,.55)"], [330, 240, 0.9, "rgba(160,180,225,.45)"]] }); } },
  { w: 6.4, h: 2.4, z: Z[1], d(g, w, h){ kalva(g, "#2f4a6a", w, h, [120, 90, 110, 80, 100, 120]); for(let i = 0; i < 24; i++) egle(g, 10 + i * 27 + (i % 3) * 5, 116 + Math.sin(i * 1.3) * 20, 0.6 + (i % 4) * 0.12, i % 2 ? "#1f3a52" : "#27445e");
      /* medinė bažnytėlė ant kalvos */ rc(g, "#5a4a52", 290, 74, 70, 50); po(g, "#3a2f3a", [282, 76, 325, 44, 368, 76]); rc(g, "#5a4a52", 312, 30, 26, 46); po(g, "#3a2f3a", [308, 32, 325, 4, 342, 32]); li(g, "#e8d9a0", 2.6, [325, 6, 325, -10]); li(g, "#e8d9a0", 2.6, [319, -4, 331, -4]); langas(g, 320, 86, 10, 22, "#ffd98a", true);
      kalva(g, "#3a5a7a", w, h, [170, 150, 166, 150, 160, 170]); } },
  { w: 5.2, h: 2.9, z: Z[2], d(g, w, h){ kalva(g, "#3f6a5f", w, h, [200, 180, 190, 180, 200]);
      /* trobos šiaudiniais stogais */ const troba = (x, y, ww, s) => { rc(g, "#7a5a3f", x, y - 60 * s, ww, 60 * s); g.fillStyle = "rgba(40,25,15,.3)"; for(let i = 1; i < 6; i++) g.fillRect(x, y - 60 * s + i * 10 * s, ww, 2); po(g, "#c9a85a", [x - 14, y - 58 * s, x + ww * 0.2, y - 122 * s, x + ww * 0.8, y - 122 * s, x + ww + 14, y - 58 * s]); po(g, "#b3924a", [x - 14, y - 58 * s, x + ww * 0.2, y - 122 * s, x + ww * 0.3, y - 122 * s, x + 6, y - 58 * s]); li(g, "#8f7238", 3, [x + ww * 0.2 - 6, y - 128 * s, x + ww * 0.2 + 8, y - 112 * s]); li(g, "#8f7238", 3, [x + ww * 0.2 + 8, y - 128 * s, x + ww * 0.2 - 6, y - 112 * s]);
          rc(g, "#ffd98a", x + ww * 0.14, y - 44 * s, 26 * s, 24 * s, 2); li(g, "#7a5a3f", 2.4, [x + ww * 0.14 + 13 * s, y - 44 * s, x + ww * 0.14 + 13 * s, y - 20 * s]); li(g, "#7a5a3f", 2.4, [x + ww * 0.14, y - 32 * s, x + ww * 0.14 + 26 * s, y - 32 * s]); rc(g, "#4a3220", x + ww * 0.62, y - 46 * s, 24 * s, 46 * s, 2); rc(g, "#8f5f32", x + ww * 0.52, y - 142 * s, 14, 30 * s); };
      troba(40, 220, 170, 1.0); troba(310, 214, 150, 0.9); ci(g, "rgba(255,217,138,.25)", 80, 188, 36);
      /* šulinys su svirtimi */ rc(g, "#8a8f98", 236, 196, 44, 30, 4); rc(g, "#6b7078", 232, 192, 52, 8, 3); li(g, "#6b4a2e", 5, [276, 226, 276, 110]); li(g, "#6b4a2e", 4, [220, 150, 310, 92]); li(g, "#3a2a22", 1.6, [222, 150, 250, 192]); rc(g, "#6b4a2e", 242, 180, 14, 14, 2);
      /* koplytstulpis */ rc(g, "#6b4a2e", 478, 130, 7, 90); po(g, "#4a3220", [462, 132, 481, 110, 500, 132]); rc(g, "#8f5f32", 470, 132, 22, 22); li(g, "#e8d9a0", 2.4, [481, 110, 481, 96]); li(g, "#e8d9a0", 2.4, [476, 102, 486, 102]);
      medis(g, 16, 226, 1.2, "#2f5a4a", "rgba(255,255,255,.08)"); medis(g, 506, 232, 0.9, "#2f5a4a", "rgba(255,255,255,.08)"); } },
  { w: 6.2, h: 1.7, z: Z[3], d(g, w, h){ kalva(g, "#3a6a55", w, h, [112, 104, 112, 106, 112]);
      /* tvora */ for(let x = 6; x < 250; x += 16) po(g, "#8f6f4a", [x, 124, x, 82, x + 5, 74, x + 10, 82, x + 10, 124]); rc(g, "#6b4f32", 0, 92, 252, 5); rc(g, "#6b4f32", 0, 110, 252, 5);
      /* knygnešys su knygų ryšuliu ir žibintu */ const x = 360, y = 128; g.save(); g.translate(x, y); g.scale(1.9, 1.9); rc(g, "#3a3550", -7, -24, 6, 24, 2); g.save(); g.translate(2, -24); g.rotate(-0.35); rc(g, "#3a3550", 0, 0, 6, 25, 2); g.restore(); rc(g, "#2a2433", -9, -3, 9, 4, 2); rc(g, "#2a2433", 8, -6, 9, 4, 2);
        /* ryšulys */ rc(g, "#c9a06a", -32, -56, 24, 34, 6); rc(g, "#8f2f24", -29, -52, 18, 6, 1); rc(g, "#2f6f8f", -29, -44, 18, 6, 1); rc(g, "#5a7a4a", -29, -36, 18, 6, 1); li(g, "#6b4a2e", 2, [-32, -40, -8, -40]); li(g, "#6b4a2e", 2, [-20, -56, -20, -22]);
        g.save(); g.rotate(0.14); rc(g, "#6b5a45", -9.5, -47, 19, 26, 6); li(g, "#6b5a45", 5.5, [8, -42, 20, -30]); li(g, "#6b5a45", 5.5, [-8, -42, -12, -30]); ci(g, "#f2c9a0", 2, -54, 7.6); rc(g, "#3a2f2a", -11, -60.5, 25, 3.4, 1.5); g.fillStyle = "#3a2f2a"; g.beginPath(); g.arc(2, -60, 7, PI, 0); g.fill(); g.restore();
        /* žibintas */ li(g, "#3a2f2a", 1.6, [22, -30, 22, -24]); ci(g, "rgba(255,217,138,.35)", 22, -18, 16); rc(g, "#3a2f2a", 17, -24, 10, 3); rc(g, "#ffd35c", 18, -21, 8, 9, 2); rc(g, "#3a2f2a", 17, -12, 10, 3); g.restore();
      /* paslėptos knygos šiene */ el(g, "#c9a85a", 530, 122, 54, 30, 0); el(g, "#b3924a", 530, 130, 54, 22, 0); rc(g, "#8f2f24", 500, 104, 30, 9, 2); rc(g, "#2f6f8f", 520, 96, 30, 9, 2); rc(g, "#fff8e6", 523, 98, 24, 5); } },
  { w: 6.6, h: 0.9, z: Z[4], d(g, w, h){ zole(g, "#2f5f4a", w, h, 50, 22); zole(g, "#27503f", w, h, 72, 26);
      /* saulėgrąžos ir krūmai */ for(const x of [60, 96, 580]){ rc(g, "#3f7a4a", x - 2, 10, 4, 60); for(let i = 0; i < 10; i++){ const a = i * PI / 5; el(g, "#e8b530", x + Math.cos(a) * 11, 10 + Math.sin(a) * 11, 6, 3.4, a); } ci(g, "#5a3a22", x, 10, 8); }
      krumas(g, 200, 70, 1.3, "#2f6a4a"); krumas(g, 470, 70, 1.4, "#2f6a4a"); krumas(g, 330, 76, 1.0, "#3a7a55");
      /* slapta mokykla: elementorius ir žvakė */ rc(g, "#fff8e6", 250, 44, 46, 30, 3); li(g, "#8a7a6a", 1.6, [273, 46, 273, 72]); g.fillStyle = "#8a7a6a"; for(let i = 0; i < 3; i++){ g.fillRect(255, 52 + i * 6, 14, 1.6); g.fillRect(277, 52 + i * 6, 14, 1.6); } rc(g, "#fff", 400, 48, 8, 26, 2); ugnis(g, 404, 48, 0.5); ci(g, "rgba(255,217,138,.3)", 404, 40, 20); } }
], jud: [{ w: 0.9, h: 0.5, z: -2.0, y: 3.3, x0: -3.2, x1: 3.2, T: 34, d(g){ debesis(g, 22, 30, 0.62, "rgba(190,205,240,.8)"); } }] };

/* 9. Pirmasis pasaulinis karas: apkasai, biplanas */
function biplanas(g, x, y, s, c){ g.save(); g.translate(x, y); g.scale(s, s); rc(g, c, -44, -8, 80, 16, 8); po(g, c, [-44, -8, -70, -22, -66, 6, -44, 8]); po(g, "#fff3d6", [-66, -24, -52, -40, -48, -18]); rc(g, "#e9d7a8", -30, -36, 62, 7, 3); rc(g, "#e9d7a8", -30, 6, 62, 7, 3); li(g, "#5a4632", 2.4, [-20, -30, -20, 8]); li(g, "#5a4632", 2.4, [20, -30, 20, 8]); li(g, "#5a4632", 1.4, [-20, -30, 20, 8]);
  ci(g, "#3a3a44", 38, 0, 9); el(g, "rgba(90,90,100,.45)", 46, 0, 4, 30, 0); ci(g, "#f2c9a0", -2, -12, 6); rc(g, "#5a3518", -8, -18, 12, 6, 3); li(g, "#3a3a44", 3, [-10, 14, -14, 26]); li(g, "#3a3a44", 3, [10, 14, 14, 26]); ci(g, "#3a3a44", -14, 28, 6); ci(g, "#3a3a44", 14, 28, 6); g.restore(); }
function spygliuota(g, x0, x1, y, c){ for(let x = x0; x <= x1; x += 44){ li(g, "#5a4632", 4, [x, y, x + 4, y - 40]); li(g, "#5a4632", 4, [x + 18, y, x + 8, y - 36]); } g.strokeStyle = c || "#6b6f78"; g.lineWidth = 1.6; for(let k = 0; k < 3; k++){ g.beginPath(); for(let x = x0 - 10; x <= x1 + 30; x += 6) g.lineTo(x, y - 14 - k * 10 + Math.sin(x * 0.5 + k) * 3); g.stroke(); } }
S["pirmasis-karas"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#7f8f8a", "#c2c8b0", "#ead9b0"], saule: [120, 140, 34, "#f6e6b0", "rgba(246,230,176,.3)"], deb: [[330, 90, 1.3, "#9aa39a"], [60, 230, 1.0, "#aab3a6"], [470, 220, 1.1, "#8f988f"]],
      pap(g){ /* zepelinas */ el(g, "#b9b3a0", 420, 150, 70, 20, -0.05); po(g, "#9a9484", [352, 150, 336, 136, 340, 164]); rc(g, "#6b6558", 404, 168, 34, 9, 3); } }); } },
  { w: 6.4, h: 2.4, z: Z[1], d(g, w, h){ kalva(g, "#9a8f6a", w, h, [120, 100, 124, 106, 96, 116]);
      /* nudegę medžiai ir sugriauta bažnyčia */ const kelm = (x, y, s) => { li(g, "#4a3f35", 6 * s, [x, y, x + 2 * s, y - 50 * s]); li(g, "#4a3f35", 3.4 * s, [x + 1 * s, y - 30 * s, x + 16 * s, y - 46 * s]); li(g, "#4a3f35", 3 * s, [x + 1 * s, y - 38 * s, x - 12 * s, y - 52 * s]); };
      [40, 120, 250, 520, 590].forEach((x, i) => kelm(x, 126 + (i % 2) * 10, 0.9 + (i % 3) * 0.2));
      po(g, "#8f8778", [340, 130, 340, 60, 356, 46, 372, 66, 372, 90, 400, 84, 414, 100, 440, 96, 440, 130]); langas(g, 350, 80, 12, 26, "#5a5448", true); dumai(g, 420, 80, 1.0, "rgba(90,90,84,.6)", 5);
      kalva(g, "#8a7f5a", w, h, [170, 156, 168, 158, 166, 172]); spygliuota(g, 20, 600, 190); } },
  { w: 5.2, h: 2.6, z: Z[2], d(g, w, h){ kalva(g, "#8f7a52", w, h, [130, 110, 124, 112, 126, 130]);
      /* patranka */ const x = 250, y = 118; ci(g, "#4a4a44", x - 30, y, 30); ci(g, "#6b6b60", x - 30, y, 22); ci(g, "#4a4a44", x - 30, y, 7); g.strokeStyle = "#4a4a44"; g.lineWidth = 3; for(let i = 0; i < 4; i++){ const a = i * PI / 4; g.beginPath(); g.moveTo(x - 30 - Math.cos(a) * 22, y - Math.sin(a) * 22); g.lineTo(x - 30 + Math.cos(a) * 22, y + Math.sin(a) * 22); g.stroke(); }
      g.save(); g.translate(x - 30, y - 22); g.rotate(-0.42); rc(g, "#5a6050", -14, -11, 130, 22, 8); rc(g, "#3f4438", 106, -13, 14, 26, 3); g.restore(); po(g, "#5a6050", [x - 62, y - 6, x - 30, y - 60, x - 12, y - 56, x - 40, y]); li(g, "#4a4a44", 6, [x - 40, y + 10, x - 110, y + 26]);
      for(let i = 0; i < 4; i++) rc(g, "#c9963f", x + 60 + i * 13, y + 2, 9, 26, 4);
      /* apkasas su smėlio maišais */ rc(g, "#5a4a32", 0, 150, w, 110); const mais = (x0, y0, n) => { for(let i = 0; i < n; i++){ kel(g, x0 + i * 44, y0, 42, 20, 9); g.fillStyle = i % 2 ? "#c9b98a" : "#b9a878"; g.fill(); li(g, "rgba(90,70,40,.5)", 1.4, [x0 + i * 44 + 8, y0 + 4, x0 + i * 44 + 8, y0 + 16]); } };
      mais(-10, 136, 13); mais(12, 154, 12);
      /* kareiviai apkase */ [[60, "#6b7058", "#5a6050"], [150, "#6b7058", "#5a6050"], [400, "#7a7f8f", "#5a6070"], [470, "#6b7058", "#5a6050"]].forEach((k, i) => { zm(g, k[0], 232, 1.5, { c: k[1], kep: "salm", kc: k[2], rank: i === 2 ? "viena" : "" }); li(g, "#3a2f22", 4, [k[0] + 16, 176, k[0] + 44, 118]); });
      mais(-20, 214, 13); mais(4, 234, 12); rc(g, "#6b5a3f", 0, 250, w, 20); } },
  { w: 6.3, h: 1.3, z: Z[3], d(g, w, h){ kalva(g, "#7a6a48", w, h, [70, 54, 72, 58, 70]); spygliuota(g, 10, 610, 74, "#555a62");
      /* krateriai */ el(g, "#5a4a32", 120, 96, 60, 14, 0); el(g, "#5a4a32", 430, 104, 70, 14, 0); el(g, "#6b5a3f", 290, 112, 40, 9, 0);
      /* šalmas ir šautuvas */ g.fillStyle = "#5a6050"; g.beginPath(); g.arc(520, 76, 14, PI, 0); g.fill(); rc(g, "#5a6050", 502, 74, 36, 5, 2); li(g, "#3a2f22", 4, [220, 88, 290, 70]); } },
  { w: 6.6, h: 0.85, z: Z[4], d(g, w, h){ kalva(g, "#6b5a3f", w, h, [46, 36, 46, 40, 46]); akmenys(g, w, 56, "#5a4a32", "#7a6a48", 8, 18);
      for(let i = 0; i < 6; i++){ kel(g, 30 + i * 44, 22 + (i % 2) * 3, 42, 20, 9); g.fillStyle = i % 2 ? "#c9b98a" : "#b9a878"; g.fill(); } for(let i = 0; i < 5; i++){ kel(g, 400 + i * 44, 24 + (i % 2) * 3, 42, 20, 9); g.fillStyle = i % 2 ? "#b9a878" : "#c9b98a"; g.fill(); }
      /* aguonos */ for(const x of [250, 276, 310, 340, 362]){ rc(g, "#4a6a3a", x - 1, 30, 2, 20); ci(g, "#d7263d", x, 28, 6); ci(g, "#2a1c14", x, 28, 2); } } }
], jud: [{ w: 1.5, h: 0.8, z: -1.9, y: 3.2, x0: -3.6, x1: 3.6, T: 11, bang: 0.12, d(g){ biplanas(g, 80, 40, 0.9, "#8f5f32"); } }] };

/* 10. Tarpukaris: laikinoji sostinė – modernizmas, Karo muziejaus bokštas, autobusas */
S["tarpukaris"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#4fb0ea", "#bfe4f6", "#fff3d6"], saule: [110, 110, 40, "#ffe08a"], deb: [[300, 90, 1.1], [480, 60, 0.8], [520, 240, 0.7], [70, 250, 0.7]], pauk: [[230, 190], [260, 176]] }); } },
  { w: 6.4, h: 2.6, z: Z[1], d(g, w, h){ kalva(g, "#8fcf86", w, h, [120, 100, 86, 96, 110, 130]);
      /* balta bažnyčia ant kalvos (aukštas bokštas) */ rc(g, "#fff", 250, 70, 130, 50); rc(g, "#fff", 366, 0, 34, 120); rc(g, "#e6eef2", 366, 0, 34, 6); li(g, "#8a8f98", 3, [383, 0, 383, -16]); li(g, "#8a8f98", 3, [377, -9, 389, -9]); g.fillStyle = "#9ab8c8"; for(let i = 0; i < 6; i++) g.fillRect(262 + i * 18, 80, 8, 30); g.fillRect(376, 20, 5, 70); g.fillRect(386, 20, 5, 70);
      /* funikulierius */ li(g, "#8a8f98", 3, [60, 190, 190, 104]); rc(g, "#f2c230", 108, 128, 36, 22, 4); rc(g, "#fff", 113, 132, 9, 9); rc(g, "#fff", 130, 132, 9, 9); rc(g, "#fff8ea", 176, 86, 34, 24); po(g, "#b5523a", [172, 88, 193, 72, 214, 88]);
      for(let i = 0; i < 9; i++) medis(g, 450 + i * 24, 124 + (i % 3) * 8, 0.6, i % 2 ? "#4f9f55" : "#63b05f"); for(let i = 0; i < 5; i++) medis(g, 10 + i * 22, 140 + (i % 2) * 8, 0.6, i % 2 ? "#4f9f55" : "#63b05f");
      /* namai */ for(let i = 0; i < 14; i++){ const x = i * 46 - 6, hh = 34 + (i * 37 % 30); rc(g, ["#fff8ea", "#f6e2c0", "#ffe9d0"][i % 3], x, 200 - hh, 44, hh + 60); po(g, "#b5523a", [x - 2, 202 - hh, x + 22, 186 - hh, x + 46, 202 - hh]); langai(g, x + 8, 208 - hh, 2, 2, 18, 20, 9, 12, "#7f9fb8"); } } },
  { w: 5.2, h: 3.2, z: Z[2], d(g, w, h){ /* modernistinis pastatas užapvalintu kampu */ const b = "#fffdf6";
      rc(g, b, 20, 150, 300, 170, 0); g.fillStyle = b; g.beginPath(); g.moveTo(250, 320); g.lineTo(250, 120); g.arcTo(340, 120, 340, 180, 46); g.lineTo(340, 320); g.fill(); rc(g, "#e6e0d2", 14, 142, 240, 10); seselis(g, 20, 150, 320, 170, 0.08);
      for(let j = 0; j < 3; j++){ rc(g, "#5f8fb5", 36, 168 + j * 46, 196, 22, 3); g.fillStyle = b; for(let i = 1; i < 7; i++) g.fillRect(36 + i * 28, 168 + j * 46, 3, 22); rc(g, "#5f8fb5", 258, 150 + j * 46, 70, 22, 8); g.fillStyle = b; g.fillRect(292, 150 + j * 46, 3, 22); }
      rc(g, "#3a4a5a", 120, 280, 60, 40, 3); rc(g, "#c1272d", 104, 268, 92, 12, 4); /* laikrodis */ ci(g, "#3a4a5a", 296, 104, 0);
      /* Karo muziejaus bokštas */ rc(g, "#e9dcc4", 380, 70, 80, 250); seselis(g, 380, 70, 80, 250, 0.12); rc(g, "#d9c9ac", 372, 62, 96, 12); rc(g, "#e9dcc4", 392, 22, 56, 44); po(g, "#6f8f7a", [386, 24, 420, -14, 454, 24]); langas(g, 410, 30, 20, 30, "#5a6a7a", true); ci(g, "#fff", 420, 110, 18); ci(g, "#3a3550", 420, 110, 15); ci(g, "#fff", 420, 110, 13); li(g, "#3a3550", 2.4, [420, 110, 420, 100]); li(g, "#3a3550", 2.4, [420, 110, 428, 113]);
      langai(g, 398, 150, 2, 4, 30, 40, 14, 26, "#5a6a7a", true); rc(g, "#d9c9ac", 372, 300, 96, 20);
      veliava(g, 420, -12, 50, TRISP, { w: 44, h: 27, st: 3 }); veliava(g, 150, 142, 60, TRISP, { w: 40, h: 24 });
      /* liepos */ medis(g, 490, 320, 1.2, "#4f9f55"); medis(g, 4, 322, 1.0, "#63b05f"); } },
  { w: 6.2, h: 1.6, z: Z[3], d(g, w, h){ rc(g, "#b9b3a8", 0, 112, w, 60); rc(g, "#d9d2c2", 0, 106, w, 8);
      /* autobusas */ const y = 114; rc(g, "#d7263d", 70, y - 74, 200, 62, 14); rc(g, "#fff8e6", 70, y - 74, 200, 28, 14); rc(g, "#fff8e6", 70, y - 56, 200, 10); langai(g, 84, y - 68, 6, 1, 30, 0, 22, 20, "#7fc4e8"); rc(g, "#2a2a33", 62, y - 18, 216, 7, 3); ci(g, "#2a2a33", 112, y - 6, 15); ci(g, "#2a2a33", 228, y - 6, 15); ci(g, "#cfd6e0", 112, y - 6, 6); ci(g, "#cfd6e0", 228, y - 6, 6); ci(g, "#ffe08a", 272, y - 28, 5);
      /* automobilis */ rc(g, "#2f3f5a", 360, y - 34, 110, 26, 8); g.fillStyle = "#2f3f5a"; g.beginPath(); g.moveTo(380, y - 32); g.quadraticCurveTo(388, y - 62, 414, y - 62); g.lineTo(440, y - 62); g.quadraticCurveTo(452, y - 60, 458, y - 32); g.fill(); rc(g, "#bfe4f6", 392, y - 56, 22, 20, 4); rc(g, "#bfe4f6", 420, y - 56, 26, 20, 4); ci(g, "#2a2a33", 384, y - 6, 13); ci(g, "#2a2a33", 448, y - 6, 13); ci(g, "#cfd6e0", 384, y - 6, 5); ci(g, "#cfd6e0", 448, y - 6, 5); ci(g, "#ffe08a", 468, y - 24, 5);
      /* praeiviai */ zm(g, 520, 118, 1.15, { c: "#5a4a6a", kep: "skr", kc: "#3a3550" }); zm(g, 560, 120, 1.1, { c: "#d98fb0", ilg: 1, kep: "skr", kc: "#fff3d6" }); zm(g, 30, 120, 1.1, { c: "#8a5a3a", kep: "kep", kc: "#3a3550", rank: "viena" }); rc(g, "#fff", 40, 46, 22, 16, 2); } },
  { w: 6.6, h: 0.95, z: Z[4], d(g, w, h){ rc(g, "#e6dfd0", 0, 46, w, 60); g.fillStyle = "#d3cab8"; for(let x = 0; x < w; x += 40) g.fillRect(x, 46, 2, 60);
      /* žibintai, kioskas, suoliukas */ for(const x of [100, 560]){ rc(g, "#3a4a5a", x - 2.5, -20, 5, 90); ci(g, "#fff3c0", x, -24, 10); rc(g, "#3a4a5a", x - 9, -16, 18, 4, 2); }
      rc(g, "#3f8f6a", 300, 4, 70, 70, 6); po(g, "#2f6f52", [292, 8, 335, -18, 378, 8]); rc(g, "#fff8e6", 310, 20, 50, 26, 3); rc(g, "#c1272d", 310, 50, 50, 6); g.fillStyle = "#8a7a6a"; for(let i = 0; i < 3; i++) g.fillRect(316, 26 + i * 6, 38, 2);
      rc(g, "#8f5f32", 430, 50, 70, 6, 2); rc(g, "#8f5f32", 430, 36, 70, 5, 2); rc(g, "#3a4a5a", 436, 50, 4, 22); rc(g, "#3a4a5a", 490, 50, 4, 22);
      krumas(g, 200, 70, 1.3, "#4f9f55"); krumas(g, 30, 72, 1.2, "#63b05f"); krumas(g, 620, 72, 1.2, "#63b05f"); [[220, "#ff9ecb"], [180, "#fff"]].forEach(f => gele(g, f[0], 60, f[1])); } }
], jud: [{ w: 1.3, h: 0.6, z: -1.9, y: 3.4, x0: -3.6, x1: 3.6, T: 13, bang: 0.1, d(g){ /* oranžinis lėktuvas */ g.save(); g.translate(64, 32); rc(g, "#f28a1f", -40, -7, 76, 14, 7); po(g, "#f28a1f", [-40, -7, -58, -22, -52, 4]); rc(g, "#d9740f", -22, -4, 50, 9, 4); po(g, "#d9740f", [-8, 0, 20, 0, 4, 22, -12, 22]); ci(g, "#3a3a44", 36, 0, 6); el(g, "rgba(90,90,100,.4)", 42, 0, 3, 20, 0); rc(g, "#bfe4f6", 8, -9, 14, 6, 3); g.restore(); } }] };

/* 11. Antrasis pasaulinis karas: griuvėsiai, tankai */
function tankas(g, x, y, s, c, c2, d){ g.save(); g.translate(x, y); g.scale(s * (d || 1), s); kel(g, -62, -22, 124, 26, 13); g.fillStyle = "#2a2a2a"; g.fill(); for(let i = 0; i < 6; i++){ ci(g, "#4a4a44", -48 + i * 19.2, -9, 9); ci(g, "#2a2a2a", -48 + i * 19.2, -9, 3); }
  po(g, c, [-58, -22, -50, -40, 50, -40, 64, -22]); rc(g, c2, -24, -60, 54, 22, 7); rc(g, c2, 26, -54, 64, 8, 3); rc(g, "#2a2a2a", 86, -56, 8, 12, 2); rc(g, c2, -8, -66, 20, 8, 3); g.restore(); }
S["antrasis-karas"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#4a4a5f", "#a8706a", "#f2b47a"], deb: [[60, 120, 1.4, "#5f5a6a"], [340, 80, 1.5, "#565262"], [460, 230, 1.1, "#6a6270"], [200, 250, 0.9, "#7a6a72"]],
      pap(g, w, h){ /* prožektorių spinduliai */ po(g, "rgba(255,245,200,.16)", [100, h, 250, 0, 330, 0]); po(g, "rgba(255,245,200,.13)", [480, h, 300, 0, 380, 0]); po(g, "rgba(255,245,200,.1)", [320, h, 520, 0, 580, 0]); } }); } },
  { w: 6.4, h: 2.6, z: Z[1], d(g, w, h){ /* degančio miesto siluetas */ const r = rng(23); for(let i = 0; i < 15; i++){ const x = i * 44 - 8, hh = 70 + r() * 90, c = ["#5a4a52", "#6a5458", "#4f434c"][i % 3]; g.fillStyle = c; g.beginPath(); g.moveTo(x, 260); g.lineTo(x, 260 - hh); g.lineTo(x + 10, 260 - hh - 12 * r()); g.lineTo(x + 18, 260 - hh + 14); g.lineTo(x + 28, 260 - hh - 18 * r()); g.lineTo(x + 46, 260 - hh + 8); g.lineTo(x + 46, 260); g.fill(); langai(g, x + 8, 260 - hh + 26, 2, 3, 18, 24, 9, 13, r() < 0.4 ? "#ff9a3a" : "#3a3038"); }
      for(const x of [90, 300, 500]){ ugnis(g, x, 150, 2.0); dumai(g, x + 8, 110, 1.6, "rgba(60,54,64,.7)", 5); } kalva(g, "#5a4a4a", w, h, [220, 206, 216, 208, 220]); } },
  { w: 5.2, h: 3.1, z: Z[2], d(g, w, h){ /* sugriauti namai */ const gr2 = (x, y, ww, hh, c, kr) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - hh); kr.forEach(k => g.lineTo(x + k[0] * ww, y - hh + k[1])); g.lineTo(x + ww, y); g.closePath(); g.fill(); };
      gr2(20, 310, 180, 210, "#a8948a", [[0.14, -26], [0.22, 14], [0.36, -6], [0.5, 40], [0.64, 30], [0.78, 80], [1, 96]]); gr2(210, 310, 150, 250, "#b9a49a", [[0.2, 20], [0.3, -20], [0.5, 0], [0.62, 46], [0.8, 34], [1, 110]]); gr2(370, 310, 140, 170, "#9a877f", [[0.2, -18], [0.4, 22], [0.6, 4], [0.8, 60], [1, 50]]);
      langai(g, 40, 130, 3, 4, 46, 44, 22, 30, "#3f3640", false); langai(g, 230, 100, 2, 4, 50, 50, 24, 32, "#3f3640"); langai(g, 392, 170, 2, 3, 48, 46, 22, 30, "#3f3640"); langai(g, 40, 130, 1, 1, 0, 0, 22, 30, "#f2a05a");
      /* sijos ir skylės */ li(g, "#5a4a44", 6, [150, 110, 230, 60]); li(g, "#5a4a44", 5, [340, 160, 400, 130]); ci(g, "#7a6a66", 300, 226, 20); ci(g, "#7a6a66", 108, 250, 14);
      kalva(g, "#8a7a72", w, h, [290, 270, 284, 268, 290]); akmenys(g, w, 282, "#7a6a66", "#9a8a82", 3, 26); ugnis(g, 470, 286, 1.6); dumai(g, 474, 256, 1.0, "rgba(70,62,70,.6)", 4); } },
  { w: 6.3, h: 1.6, z: Z[3], d(g, w, h){ kalva(g, "#7a6a60", w, h, [116, 108, 118, 110, 116]); tankas(g, 170, 122, 1.3, "#5f6a4a", "#6f7a58", 1); tankas(g, 460, 126, 1.15, "#6a6a5a", "#7a7a68", -1);
      /* prieštankiniai ežiai */ for(const x of [300, 340]){ li(g, "#3a3a3a", 6, [x - 16, 136, x + 16, 104]); li(g, "#3a3a3a", 6, [x + 16, 136, x - 16, 104]); li(g, "#3a3a3a", 6, [x, 140, x, 100]); } } },
  { w: 6.6, h: 0.9, z: Z[4], d(g, w, h){ kalva(g, "#6a5a52", w, h, [48, 38, 50, 40, 48]); akmenys(g, w, 52, "#5a4c46", "#8a7a72", 12, 30); spygliuota(g, 30, 250, 52, "#4a4a4a"); spygliuota(g, 430, 620, 54, "#4a4a4a");
      /* plytų krūva ir sulaužytas ratas */ for(let i = 0; i < 7; i++) rc(g, i % 2 ? "#b5523a" : "#9a4530", 300 + (i % 4) * 22 + (i > 3 ? 11 : 0), 52 - (i > 3 ? 11 : 0), 20, 10, 2); } }
], jud: [{ w: 1.5, h: 0.7, z: -1.9, y: 3.5, x0: 3.6, x1: -3.6, T: 9, d(g){ /* bombonešių siluetai */ const b = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); el(g, "#3a3640", 0, 0, 30, 5, 0); po(g, "#3a3640", [4, -2, 14, -22, 20, -22, 14, 0]); po(g, "#3a3640", [4, 2, 14, 18, 20, 18, 14, 0]); po(g, "#3a3640", [24, 0, 34, -10, 34, 0]); g.restore(); }; b(50, 26, 1); b(104, 46, 0.8); b(110, 14, 0.7); } }] };

/* 12. Sovietmetis Lietuvoje: partizanų bunkeris miške */
S["sovietmetis"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#2f4a5a", "#6f9a8a", "#d9e0b0"], menulis: [130, 120, 34], zv: 31, deb: [[360, 110, 1.1, "rgba(200,220,210,.5)"], [480, 220, 0.8, "rgba(200,220,210,.4)"]] }); } },
  { w: 6.4, h: 3.0, z: Z[1], d(g, w, h){ for(let i = 0; i < 20; i++) egle(g, 14 + i * 33, 250 + (i % 3) * 14, 2.4 + (i % 4) * 0.35, i % 2 ? "#1f4a3f" : "#27584a"); kalva(g, "#2f5f4a", w, h, [250, 236, 246, 240, 250]); } },
  { w: 5.4, h: 3.2, z: Z[2], d(g, w, h){ for(const k of [[40, 2.6], [130, 3.1], [430, 3.0], [510, 2.5]]) egle(g, k[0], 250, k[1], "#2f6a4f", "#3f7f5f");
      /* kalvelė su bunkerio pjūviu */ kalva(g, "#4f8a55", w, h, [260, 220, 170, 160, 176, 230, 260]);
      g.save(); kel(g, 170, 196, 220, 110, 12); g.fillStyle = "#5a4632"; g.fill(); kel(g, 180, 204, 200, 96, 8); g.fillStyle = "#e9d2a0"; g.fill(); g.clip();
        g.fillStyle = "rgba(120,80,40,.35)"; for(let i = 0; i < 8; i++) g.fillRect(180 + i * 26, 204, 3, 96); rc(g, "#8f6a45", 180, 286, 200, 14);
        /* gultai, stalas, lempa, rašomoji mašinėlė */ rc(g, "#8f5f32", 186, 250, 64, 7); rc(g, "#8f5f32", 186, 250, 5, 38); rc(g, "#8f5f32", 245, 250, 5, 38); rc(g, "#6f8f6a", 190, 240, 56, 10, 4); rc(g, "#8f5f32", 290, 256, 70, 6); rc(g, "#8f5f32", 296, 262, 5, 26); rc(g, "#8f5f32", 349, 262, 5, 26);
        rc(g, "#3a3a44", 302, 240, 30, 16, 3); rc(g, "#fff", 308, 226, 18, 16); g.fillStyle = "#8a7a6a"; for(let i = 0; i < 3; i++) g.fillRect(311, 230 + i * 4, 12, 1.4); ci(g, "rgba(255,217,138,.4)", 348, 232, 22); rc(g, "#3a2f2a", 344, 244, 10, 12, 2); rc(g, "#ffd35c", 345, 232, 8, 12, 3);
        zm(g, 272, 288, 0.95, { c: "#5a6a4a", kep: "kep", kc: "#4a5a3a" });
      g.restore();
      /* liukas su kopėčiomis */ rc(g, "#5a4632", 262, 150, 40, 54); rc(g, "#e9d2a0", 268, 156, 28, 48); li(g, "#8f5f32", 3, [274, 158, 274, 204]); li(g, "#8f5f32", 3, [290, 158, 290, 204]); for(let i = 0; i < 5; i++) li(g, "#8f5f32", 2.4, [274, 164 + i * 9, 290, 164 + i * 9]);
      g.save(); g.translate(262, 150); g.rotate(-0.9); rc(g, "#6f8f5a", -6, -8, 52, 10, 3); ci(g, "#4f7a45", 10, -8, 7); ci(g, "#4f7a45", 30, -9, 8); g.restore();
      /* trispalvė prie eglės */ veliava(g, 130, 196, 78, TRISP, { w: 44, h: 27 }); } },
  { w: 6.2, h: 1.7, z: Z[3], d(g, w, h){ kalva(g, "#3f7a4a", w, h, [116, 106, 118, 108, 116]);
      /* partizanai */ [[70, "#5a6a4a", "pilotk"], [130, "#6a6a52", "kep"], [470, "#5a6a4a", "kep"], [540, "#4f5f45", "pilotk"]].forEach((k, i) => { zm(g, k[0], 128, 1.25, { c: k[1], kep: k[2], kc: "#3f4a35", k: "#4a4a3a", dir: "#3a2f22", d: i > 1 ? -1 : 1 }); li(g, "#3a2f22", 4, [k[0] + (i > 1 ? -14 : 14), 104, k[0] + (i > 1 ? -26 : 26), 50]); });
      /* laužas su katiliuku ir kelmai */ li(g, "#6b4320", 6, [290, 130, 330, 118]); li(g, "#6b4320", 6, [330, 130, 290, 118]); ugnis(g, 310, 122, 1.2); li(g, "#3a3a3a", 3, [280, 126, 310, 76, 340, 126]); rc(g, "#3a3a3a", 300, 86, 20, 14, 5);
      rc(g, "#8f6a45", 220, 108, 34, 22, 4); el(g, "#c9a87a", 237, 108, 17, 5, 0); egle(g, 410, 128, 1.2, "#2f6a4f", "#3f7f5f"); egle(g, 20, 130, 1.0, "#2f6a4f", "#3f7f5f"); egle(g, 600, 130, 1.3, "#27584a", "#3f7f5f"); } },
  { w: 6.6, h: 0.9, z: Z[4], d(g, w, h){ zole(g, "#2f6a45", w, h, 50, 22); zole(g, "#27583a", w, h, 72, 26);
      /* paparčiai, grybai, kelmas */ const pap = (x, y, s) => { for(let i = -3; i <= 3; i++){ g.strokeStyle = "#4f9a5a"; g.lineWidth = 4 * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + i * 8 * s, y - 26 * s, x + i * 16 * s, y - 20 * s + Math.abs(i) * 5 * s); g.stroke(); } };
      pap(70, 74, 1.2); pap(250, 76, 1.0); pap(560, 74, 1.3); pap(430, 78, 0.9);
      for(const k of [[150, 1], [172, 0.7], [370, 0.9]]){ rc(g, "#fff3d6", k[0] - 4 * k[1], 56, 8 * k[1], 18 * k[1], 3); g.fillStyle = "#c1272d"; g.beginPath(); g.arc(k[0], 58, 13 * k[1], PI, 0); g.fill(); ci(g, "#fff", k[0] - 5 * k[1], 52, 2 * k[1]); ci(g, "#fff", k[0] + 4 * k[1], 50, 2 * k[1]); }
      /* pogrindžio laikraštis */ g.save(); g.translate(480, 44); g.rotate(-0.1); rc(g, "#fff8e6", 0, 0, 52, 34, 2); rc(g, "#3a3a44", 5, 5, 42, 6); g.fillStyle = "#8a7a6a"; for(let i = 0; i < 3; i++) g.fillRect(5, 16 + i * 5, 42, 1.6); g.restore(); } }
], jud: [{ w: 0.6, h: 0.5, z: -0.5, y: 2.9, x0: -2.8, x1: 2.8, T: 14, bang: 0.2, d(g){ /* pelėda */ el(g, "#8f6a45", 30, 26, 12, 15, 0); po(g, "#8f6a45", [20, 22, 0, 10, 4, 30]); po(g, "#8f6a45", [40, 22, 60, 10, 56, 30]); ci(g, "#fff", 25, 22, 5); ci(g, "#fff", 35, 22, 5); ci(g, "#2a1c14", 25, 22, 2.4); ci(g, "#2a1c14", 35, 22, 2.4); po(g, "#e8b530", [28, 26, 32, 26, 30, 31]); } }] };

/* 13. Šaltasis karas: raketa, palydovas, siena */
S["saltasis-karas"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#1a1f4a", "#3a3f8a", "#8f7fc0"], zv: 7, menulis: [500, 100, 30],
      pap(g, w, h){ /* Žemės lankas */ ci(g, "rgba(120,190,255,.25)", 300, 900, 560); ci(g, "#3f8fd0", 300, 900, 540); g.save(); g.beginPath(); g.arc(300, 900, 540, 0, 7); g.clip(); el(g, "#6fc77a", 200, 420, 110, 46, 0.2); el(g, "#6fc77a", 430, 400, 70, 30, -0.3); el(g, "rgba(255,255,255,.7)", 320, 384, 60, 10, 0.1); g.restore(); } }); } },
  { w: 6.4, h: 2.4, z: Z[1], d(g, w, h){ /* miestas, padalytas į dvi puses */ const r = rng(41); for(let i = 0; i < 15; i++){ const x = i * 44 - 8, hh = 60 + r() * 80, kair = i < 7; rc(g, kair ? ["#7a7f9a", "#6a6f8a"][i % 2] : ["#c98f6a", "#b9805f", "#d9a07a"][i % 3], x, 240 - hh, 42, hh + 20); langai(g, x + 7, 250 - hh, 2, 4, 17, 18, 9, 10, kair ? (r() < 0.3 ? "#ffe9a8" : "#4a4f6a") : (r() < 0.7 ? "#ffe9a8" : "#8a5a45")); }
      /* televizijos bokštas ir radaras */ rc(g, "#9aa0b8", 196, 40, 6, 200); el(g, "#b9bfd6", 199, 86, 16, 12, 0); li(g, "#c1272d", 3, [199, 40, 199, 12]); kalva(g, "#5a5f7a", w, h, [226, 220, 224, 220, 226]); } },
  { w: 5.2, h: 3.4, z: Z[2], d(g, w, h){ /* starto aikštelė */ rc(g, "#6a6f84", 60, 300, 400, 40); rc(g, "#7f849a", 40, 290, 440, 14, 4);
      /* aptarnavimo bokštas */ for(let i = 0; i < 6; i++){ li(g, "#c1272d", 4, [330, 290 - i * 42, 390, 290 - i * 42]); li(g, "#d94a3a", 3, [330, 290 - i * 42, 390, 248 - i * 42]); } rc(g, "#c1272d", 326, 40, 6, 252); rc(g, "#c1272d", 388, 40, 6, 252); li(g, "#8a8f98", 5, [330, 130, 290, 130]); li(g, "#8a8f98", 5, [330, 210, 290, 210]);
      /* raketa */ const x = 250; g.fillStyle = "#f4f4f8"; g.beginPath(); g.moveTo(x - 30, 270); g.lineTo(x - 30, 110); g.quadraticCurveTo(x - 30, 50, x, 14); g.quadraticCurveTo(x + 30, 50, x + 30, 110); g.lineTo(x + 30, 270); g.closePath(); g.fill(); g.fillStyle = gr(g, x - 30, 0, x + 30, 0, [0, "rgba(255,255,255,.4)", 0.5, "rgba(0,0,0,0)", 1, "rgba(30,30,80,.28)"]); g.fillRect(x - 30, 14, 60, 256);
      po(g, "#d7263d", [x - 30, 110, x - 30, 100, x, 14, x + 30, 100, x + 30, 110, x + 22, 70, x, 40, x - 22, 70]); g.fillStyle = "#d7263d"; g.beginPath(); g.moveTo(x - 24, 76); g.quadraticCurveTo(x - 18, 40, x, 14); g.quadraticCurveTo(x + 18, 40, x + 24, 76); g.closePath(); g.fill();
      ci(g, "#3a4a6a", x, 124, 15); ci(g, "#7fd0f0", x, 124, 11); rc(g, "#2f4fb5", x - 30, 170, 60, 12); rc(g, "#3a3a44", x - 30, 222, 60, 6); po(g, "#d7263d", [x - 30, 210, x - 62, 280, x - 30, 270]); po(g, "#d7263d", [x + 30, 210, x + 62, 280, x + 30, 270]); po(g, "#3a3a44", [x - 20, 270, x + 20, 270, x + 26, 290, x - 26, 290]);
      /* garai */ for(const k of [[150, 300, 26], [190, 290, 34], [300, 292, 34], [350, 304, 24], [110, 312, 20], [400, 314, 20], [250, 306, 30]]) ci(g, "rgba(255,255,255,.92)", k[0], k[1], k[2]); ugnis(g, x, 318, 1.5);
      /* radaro lėkštė */ rc(g, "#8a8f98", 76, 230, 8, 62); g.save(); g.translate(80, 220); g.rotate(-0.5); g.fillStyle = "#d9dde6"; g.beginPath(); g.arc(0, 0, 36, 0, PI); g.fill(); li(g, "#8a8f98", 3, [0, 0, 0, -22]); ci(g, "#c1272d", 0, -24, 4); g.restore(); } },
  { w: 6.2, h: 1.5, z: Z[3], d(g, w, h){ /* betoninė siena su piešiniais ir sargybos bokštelis */ for(let i = 0; i < 16; i++){ rc(g, i % 2 ? "#c9ccd6" : "#b9bcc8", i * 40 - 10, 60, 40, 100, 0); } el(g, "#c9ccd6", 310, 60, 330, 9, 0); rc(g, "#9a9eac", 0, 144, w, 16);
      const dem = [["#ff6f91", 60, 100, 22], ["#ffc13d", 110, 116, 16], ["#4fd0b8", 150, 96, 20], ["#62b0ff", 420, 104, 22], ["#b094ff", 470, 118, 16], ["#7bd13a", 520, 98, 18]]; dem.forEach(d => ci(g, d[0], d[1], d[2], d[3]));
      g.strokeStyle = "#ff4f5e"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(200, 122); g.bezierCurveTo(200, 96, 232, 96, 232, 116); g.bezierCurveTo(232, 96, 264, 96, 264, 122); g.quadraticCurveTo(250, 140, 232, 150); g.quadraticCurveTo(214, 140, 200, 122); g.stroke(); li(g, "#fff", 4, [330, 96, 350, 130, 370, 96, 390, 130]);
      /* plyšys sienoje */ po(g, "#8f7fc0", [296, 62, 310, 90, 300, 112, 316, 160, 328, 160, 318, 110, 326, 88, 314, 62]);
      rc(g, "#6a6f84", 570, -10, 8, 80); rc(g, "#7f849a", 548, -40, 52, 34, 3); po(g, "#5a5f74", [542, -38, 574, -58, 606, -38]); rc(g, "#ffe9a8", 556, -32, 36, 14, 2); } },
  { w: 6.6, h: 0.9, z: Z[4], d(g, w, h){ rc(g, "#7a7f94", 0, 44, w, 60); g.fillStyle = "#8a8fa4"; for(let x = 0; x < w; x += 54) g.fillRect(x, 60, 30, 5);
      /* valdymo pultas */ rc(g, "#3a3f5a", 60, 14, 150, 62, 6); rc(g, "#1f2a44", 72, 22, 60, 34, 4); li(g, "#7bd13a", 2.4, [78, 44, 92, 34, 104, 46, 116, 30, 126, 40]); [["#ff4f5e", 150], ["#ffc13d", 170], ["#7bd13a", 190]].forEach(k => ci(g, k[0], k[1], 32, 7)); rc(g, "#8a8fa4", 144, 46, 54, 8, 3);
      /* kosmonautas ir vėliavėlės */ zm(g, 300, 80, 1.1, { c: "#f4f4f8", k: "#f4f4f8", sk: "#7fd0f0", rank: "viena" }); g.strokeStyle = "#f4f4f8"; g.lineWidth = 4; g.beginPath(); g.arc(300, 80 - 58.3, 11, 0, 7); g.stroke();
      zm(g, 440, 82, 1.0, { c: "#5a6a8a", kep: "kep", kc: "#3a3550" }); zm(g, 480, 82, 1.0, { c: "#c98f6a", ilg: 1, kep: "plauk", kc: "#6b4a2e", ilgpl: 1, rank: "viena" });
      /* spygliuota viela */ spygliuota(g, 540, 640, 60, "#555a62"); } }
], jud: [{ w: 0.9, h: 0.6, z: -1.9, y: 3.3, x0: -3.4, x1: 3.4, T: 10, bang: 0.25, d(g){ /* palydovas */ li(g, "#d9dde6", 2.4, [44, 30, 8, 8]); li(g, "#d9dde6", 2.4, [44, 30, 4, 26]); li(g, "#d9dde6", 2.4, [44, 30, 6, 44]); li(g, "#d9dde6", 2.4, [44, 30, 12, 56]); ci(g, "#e6e9f2", 52, 30, 15); ci(g, "#fff", 47, 25, 5); } }] };

/* 14. Atgimimas: Baltijos kelias */
S["atgimimas"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#6fb8f0", "#ffd9c0", "#fff0b0"], saule: [310, 300, 70, "#fff6c0", "rgba(255,246,190,.55)"], spind: [310, 300, "rgba(255,255,255,.2)"], deb: [[70, 100, 1.0], [460, 90, 1.1], [520, 230, 0.7, "#fff3df"]], pauk: [[200, 150], [232, 134], [400, 170], [430, 156]] }); } },
  { w: 6.4, h: 2.6, z: Z[1], d(g, w, h){ kalva(g, "#9fd68f", w, h, [130, 90, 120, 100, 80, 120]);
      /* pilies bokštas ant kalno su trispalve */ kalva(g, "#7fc474", 260, h, [150, 80, 70, 100, 150]); plytos(g, 100, 20, 56, 62, "#c95c3f"); for(let i = 0; i < 3; i++) plytos(g, 100 + i * 21, 10, 14, 12, "#c95c3f"); langas(g, 120, 36, 14, 28, "#3a1712", true); veliava(g, 128, 12, 50, TRISP, { w: 42, h: 26, st: 3 });
      /* televizijos bokštas */ po(g, "#d9dde6", [470, 180, 478, 20, 486, 180]); el(g, "#eef1f6", 478, 70, 24, 9, 0); el(g, "#c9cdd8", 478, 76, 20, 6, 0); li(g, "#c1272d", 2.6, [478, 20, 478, -14]);
      /* tolima žmonių grandinė per kalvas */ g.strokeStyle = "#fff"; g.lineWidth = 3; const taskai = []; for(let x = 0; x <= 640; x += 8){ const y = 150 + Math.sin(x * 0.013) * 22 + Math.sin(x * 0.031) * 8; taskai.push(x, y); } for(let i = 0; i < taskai.length; i += 2){ const c = [TRISP[0], TRISP[1], TRISP[2], "#fff", "#4fb3d9", "#9a2a3a"][(i / 2) % 6]; rc(g, c, taskai[i] - 2.4, taskai[i + 1] - 12, 4.8, 9, 2); ci(g, "#f2c9a0", taskai[i], taskai[i + 1] - 15, 2.6); }
      kalva(g, "#8fcf80", w, h, [200, 180, 196, 184, 176, 196]); for(let i = 0; i < 7; i++) medis(g, 30 + i * 96, 214, 0.6, i % 2 ? "#4f9f55" : "#63b05f"); } },
  { w: 5.6, h: 2.6, z: Z[2], d(g, w, h){ kalva(g, "#7fc474", w, h, [150, 130, 146, 132, 150]); /* kelias */ g.fillStyle = "#b9b3a8"; g.beginPath(); g.moveTo(0, 180); g.bezierCurveTo(160, 150, 380, 200, 560, 160); g.lineTo(560, 200); g.bezierCurveTo(380, 240, 160, 190, 0, 220); g.fill();
      /* vidurinė grandinė */ const sp = ["#f2c230", "#3f9f6a", "#d7263d", "#5f8fd9", "#ff9ecb", "#fff", "#8f5fd0", "#f28a1f"];
      for(let i = 0; i < 14; i++){ const x = 22 + i * 40, y = 172 + Math.sin(i * 0.9) * 8; if(i < 13) li(g, sp[i % 8], 4.4, [x + 10, y - 30, x + 30, y - 30 + (Math.sin((i + 1) * 0.9) - Math.sin(i * 0.9)) * 8]); zm(g, x, y, 0.85, { c: sp[i % 8], kep: i % 3 === 1 ? "skar" : "plauk", kc: ["#6b4a2e", "#2a1c14", "#e9c46a", "#fff"][i % 4], ilg: i % 3 === 1, rank: "sonai" }); }
      veliava(g, 142, 150, 110, TRISP, { w: 52, h: 32, st: 3 }); veliava(g, 302, 158, 110, ["#9e3039", "#ffffff", "#9e3039"], { w: 52, h: 32, st: 3 }); veliava(g, 462, 148, 110, ["#0072ce", "#111111", "#ffffff"], { w: 52, h: 32, st: 3 }); } },
  { w: 6.4, h: 1.9, z: Z[3], d(g, w, h){ kalva(g, "#6fba66", w, h, [146, 138, 148, 140, 146]);
      /* didieji žmonės, susikibę rankomis */ const zmones = [["#f2c230", "plauk", "#6b4a2e", 0], ["#3f9f6a", "skar", "#fff", 1], ["#d7263d", "plauk", "#2a1c14", 0], ["#fff", "plauk", "#e9c46a", 1], ["#5f8fd9", "kep", "#3a3550", 0], ["#ff9ecb", "plauk", "#8f5f32", 1], ["#f28a1f", "plauk", "#2a1c14", 0], ["#8f5fd0", "skar", "#ffe08a", 1]];
      zmones.forEach((p, i) => { const x = 50 + i * 76, y = 168 + (i % 2) * 6; if(i < 7) li(g, "#f2c9a0", 6, [x + 44, y - 58 - (i % 2) * 0, x + 32, y - 60 + ((i + 1) % 2) * 6]); zm(g, x, y, 1.75, { c: p[0], kep: p[1], kc: p[2], ilg: p[3], rank: "sonai", ilgpl: p[3], k: "#3a4a6a" }); });
      veliava(g, 16, 170, 150, TRISP, { w: 60, h: 38, st: 3.4 }); veliava(g, 622, 172, 150, TRISP, { w: 60, h: 38, st: 3.4, d: -1 }); } },
  { w: 6.6, h: 0.9, z: Z[4], d(g, w, h){ zole(g, "#5fb85a", w, h, 52, 22); zole(g, "#4aa34c", w, h, 74, 26);
      /* žvakutės ir gėlės */ for(const x of [90, 120, 150, 480, 510, 540]){ rc(g, "#fff", x - 4, 48, 8, 24, 2); ugnis(g, x, 48, 0.5); ci(g, "rgba(255,230,150,.3)", x, 40, 14); }
      [[220, "#ffd35c"], [250, "#fff"], [280, "#d7263d"], [330, "#ffd35c"], [360, "#fff"], [390, "#d7263d"], [420, "#ffd35c"]].forEach(f => gele(g, f[0], 74, f[1], 1.2));
      /* juosta su trimis spalvomis */ rc(g, TRISP[0], 16, 80, 628, 5); rc(g, TRISP[1], 16, 85, 628, 5); rc(g, TRISP[2], 16, 90, 628, 5); } }
], jud: [{ w: 0.9, h: 0.5, z: -2.0, y: 3.5, x0: -3.2, x1: 3.2, T: 28, d(g){ debesis(g, 22, 30, 0.62, "#fff"); } }] };

/* 15. Šių dienų pasaulis: modernus miestas, vėjo jėgainės, ES ir NATO vėliavos */
function esZenkl(g, fw, fh){ const cx = fw / 2, cy = fh / 2 + 1; for(let i = 0; i < 12; i++){ const a = i * PI / 6; ci(g, "#ffd617", cx + Math.cos(a) * fh * 0.3, cy + Math.sin(a) * fh * 0.3, fh * 0.055); } }
function natoZenkl(g, fw, fh){ const cx = fw / 2, cy = fh / 2 + 1, r = fh * 0.34; g.strokeStyle = "#fff"; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, r * 0.62, 0, 7); g.stroke(); po(g, "#fff", [cx, cy - r, cx + r * 0.2, cy - r * 0.2, cx + r, cy, cx + r * 0.2, cy + r * 0.2, cx, cy + r, cx - r * 0.2, cy + r * 0.2, cx - r, cy, cx - r * 0.2, cy - r * 0.2]); }
S["siandiena"] = { sl: [
  { w: 6.1, h: 4.5, z: Z[0], d(g, w, h){ dangus(g, w, h, { c: ["#3fa9f5", "#b0e0fa", "#eafbe6"], saule: [480, 110, 42, "#ffe57a"], deb: [[80, 110, 1.1], [290, 70, 0.8], [200, 240, 0.7]], pauk: [[380, 200], [410, 186]],
      pap(g){ /* lėktuvo pėdsakas */ li(g, "rgba(255,255,255,.75)", 5, [40, 330, 250, 190]); po(g, "#e6edf5", [250, 190, 266, 176, 270, 186]); } }); } },
  { w: 6.4, h: 2.6, z: Z[1], d(g, w, h){ kalva(g, "#9bdc8a", w, h, [150, 120, 140, 110, 130, 150]); /* jūra */ rc(g, "#4fb3e6", 0, 190, w, 80); bangeles(g, "rgba(255,255,255,.7)", w, 200, 240, 12, 2);
      /* vėjo jėgainių stiebai (mentės sukasi atskirai) */ for(const k of [[90, 124], [250, 112], [560, 122]]){ po(g, "#f4f6fa", [k[0] - 4, k[1] + 30, k[0] - 2, k[1] - 70, k[0] + 2, k[1] - 70, k[0] + 4, k[1] + 30]); ci(g, "#e2e6ee", k[0], k[1] - 70, 5); }
      /* saulės elementai */ for(let i = 0; i < 5; i++){ po(g, "#2f4f8f", [360 + i * 34, 150, 388 + i * 34, 150, 382 + i * 34, 132, 354 + i * 34, 132]); li(g, "#7fa8e0", 1.2, [357 + i * 34, 141, 385 + i * 34, 141]); li(g, "#7fa8e0", 1.2, [371 + i * 34, 132, 374 + i * 34, 150]); }
      kalva(g, "#8ad07a", w, h, [186, 176, 184, 178, 186]); } },
  { w: 5.4, h: 3.4, z: Z[2], d(g, w, h){ /* stikliniai dangoraižiai */ const dng = (x, y0, ww, c, c2, vir) => { g.fillStyle = gr(g, x, 0, x + ww, 0, [0, c, 1, c2]); g.beginPath(); g.moveTo(x, 340); g.lineTo(x, y0 + (vir === 1 ? 30 : 0)); if(vir === 2){ g.quadraticCurveTo(x + ww / 2, y0 - 40, x + ww, y0); } else g.lineTo(x + ww, y0); g.lineTo(x + ww, 340); g.fill(); g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1.4; for(let yy = y0 + 34; yy < 340; yy += 16){ g.beginPath(); g.moveTo(x, yy); g.lineTo(x + ww, yy); g.stroke(); } for(let xx = x + 14; xx < x + ww; xx += 14){ g.beginPath(); g.moveTo(xx, y0 + 30); g.lineTo(xx, 340); g.stroke(); } };
      dng(30, 150, 80, "#6fc0e6", "#4a9fd0", 0); dng(120, 70, 86, "#8fd6ee", "#5fb3dc", 1); dng(216, 110, 76, "#5f9fd9", "#3f7fc0", 2); dng(300, 40, 70, "#9fe0e6", "#6fc4d0", 0); dng(380, 130, 100, "#7fb8ee", "#5a98d8", 1); dng(470, 190, 60, "#8fd6ee", "#5fb3dc", 0);
      li(g, "#8a8f98", 3, [335, 40, 335, 4]); ci(g, "#ff4f5e", 335, 4, 4);
      /* žali stogai ir tiltas */ rc(g, "#6fc77a", 30, 146, 80, 6, 3); rc(g, "#6fc77a", 470, 186, 60, 6, 3); medis(g, 14, 340, 1.1, "#4f9f55"); medis(g, 528, 342, 1.0, "#63b05f"); } },
  { w: 6.2, h: 1.7, z: Z[3], d(g, w, h){ rc(g, "#b9bec8", 0, 126, w, 50); rc(g, "#d9dde6", 0, 120, w, 8);
      /* vėliavų eilė: Lietuva, ES, NATO */ veliava(g, 210, 126, 126, TRISP, { w: 58, h: 36, st: 3.4 }); veliava(g, 310, 126, 126, ["#003399"], { w: 58, h: 36, st: 3.4, zenkl: esZenkl }); veliava(g, 410, 126, 126, ["#0a3a7a"], { w: 58, h: 36, st: 3.4, zenkl: natoZenkl });
      /* elektrinis autobusas */ rc(g, "#3fc79a", 16, 54, 150, 62, 12); rc(g, "#bfe9f6", 26, 62, 130, 24, 6); g.fillStyle = "#3fc79a"; for(let i = 1; i < 4; i++) g.fillRect(26 + i * 32.500, 62, 3, 24); ci(g, "#2a2a33", 50, 118, 13); ci(g, "#2a2a33", 134, 118, 13); ci(g, "#cfd6e0", 50, 118, 5); ci(g, "#cfd6e0", 134, 118, 5); po(g, "#ffe57a", [86, 92, 96, 92, 90, 100, 98, 100, 84, 114, 88, 103, 82, 103]);
      /* žmonės: su telefonu, dviračiu, paspirtuku */ zm(g, 500, 130, 1.2, { c: "#ff7f6a", kep: "plauk", kc: "#2a1c14", rank: "viena", k: "#3a4a6a" }); rc(g, "#1f2a44", 517, 56, 9, 15, 2);
      zm(g, 560, 124, 1.15, { c: "#5f8fd9", kep: "salm", kc: "#ffc13d", k: "#3a3550" }); g.strokeStyle = "#2a2a33"; g.lineWidth = 3.4; g.beginPath(); g.arc(540, 126, 15, 0, 7); g.stroke(); g.beginPath(); g.arc(590, 126, 15, 0, 7); g.stroke(); li(g, "#d7263d", 3.4, [540, 126, 558, 104, 580, 104, 590, 126]); li(g, "#d7263d", 3.4, [558, 104, 566, 126, 540, 126]); } },
  { w: 6.6, h: 0.95, z: Z[4], d(g, w, h){ zole(g, "#6fc76a", w, h, 54, 22); rc(g, "#e6e0d2", 0, 76, w, 30);
      /* parkas: suoliukas, šiukšliadėžės rūšiavimui, robotas vejapjovė */ rc(g, "#8f5f32", 80, 50, 80, 6, 2); rc(g, "#8f5f32", 80, 36, 80, 5, 2); rc(g, "#3a4a5a", 88, 50, 4, 24); rc(g, "#3a4a5a", 148, 50, 4, 24);
      [["#f2c230", 240], ["#3f8fd0", 268], ["#3f9f6a", 296]].forEach(k => { rc(g, k[0], k[1], 40, 22, 36, 4); rc(g, "rgba(0,0,0,.2)", k[1], 40, 22, 6, 3); ci(g, "#fff", k[1] + 11, 60, 5); });
      /* įkrovimo stotelė */ rc(g, "#f4f6fa", 400, 20, 24, 56, 5); rc(g, "#3fc79a", 404, 26, 16, 14, 3); li(g, "#2a2a33", 3, [424, 50, 446, 60, 446, 74]);
      medis(g, 520, 78, 0.9, "#4f9f55"); medis(g, 610, 80, 1.0, "#63b05f"); krumas(g, 30, 72, 1.2, "#4f9f55"); [[180, "#ff9ecb"], [205, "#fff"], [470, "#ffd35c"]].forEach(f => gele(g, f[0], 74, f[1])); } }
], jud: [
  { w: 1.0, h: 1.0, z: -1.58, y: 1.95, x0: -2.3, x1: -2.3, suk: 1.6, d(g){ mentes(g); } },
  { w: 1.0, h: 1.0, z: -1.58, y: 2.07, x0: -0.7, x1: -0.7, suk: 1.3, d(g){ mentes(g); } },
  { w: 1.0, h: 1.0, z: -1.58, y: 1.97, x0: 2.4, x1: 2.4, suk: 1.9, d(g){ mentes(g); } }] };
function mentes(g){ g.save(); g.translate(50, 50); for(let i = 0; i < 3; i++){ g.rotate(PI * 2 / 3); po(g, "#fafcff", [-3, 0, 0, -46, 4, -40, 3, 0]); } ci(g, "#e2e6ee", 0, 0, 5); g.restore(); }

/* ---------- miniatiūra: sluoksniai sudedami į plokščią paveikslėlį ---------- */
const MINI = {};
function miniatiura(id, W, H){ const key = id + ":" + W + "x" + H; if(MINI[key]) return MINI[key]; const sc = S[id]; if(!sc || typeof document === "undefined") return "";
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), u = W / 6.3, zeme = H - u * 0.2;
  g.fillStyle = "#fff8e8"; g.fillRect(0, 0, W, H);
  const pies = (l, tx) => { const lw = l.w * u, lh = l.h * u, bx = W / 2 + (tx == null ? (l.x || 0) : tx) * u - lw / 2, by = zeme - (Z[4] - l.z) * u * 0.26 - (l.y || 0) * u; g.save(); g.translate(bx, by - lh); g.scale(u / 100, u / 100); l.d(g, l.w * 100, l.h * 100); g.restore(); };
  const visi = sc.sl.map(l => ({ l })).concat((sc.jud || []).map(j => ({ l: { w: j.w, h: j.h, z: j.z, y: j.y - j.h / 2, d: j.d }, tx: (j.x0 + j.x1) / 2 + (j.x0 !== j.x1 ? 0.9 : 0) }))).sort((a, b) => a.l.z - b.l.z);
  visi.forEach(o => pies(o.l, o.tx));
  return MINI[key] = c.toDataURL("image/jpeg", 0.86); }

const SPALVA = { "senove": "#e9b96a", "viduramziai": "#7f8fb8", "ldk-kurimas": "#c95c3f", "atradimai": "#35a6d2", "respublika": "#b5523a", "apsvieta": "#8f7fc0", "pramone": "#c2603f", "carine": "#3f5a9a", "pirmasis-karas": "#8a8f6a", "tarpukaris": "#4fb0ea", "antrasis-karas": "#7a5a62", "sovietmetis": "#3f7a5a", "saltasis-karas": "#4a4f9a", "atgimimas": "#f2b01e", "siandiena": "#3fc79a" };
window.LM_SCENOS = { s: S, Z, miniatiura, spalva: SPALVA };
})();
