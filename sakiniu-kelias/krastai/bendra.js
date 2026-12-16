/* Sakinių kelias – bendras kraštų pagrindas (2–6 kraštams): kelias (parametras s, šoninis atstumas d), poliarinė lentelė,
   zonos, vietos matricos, barstymas, žemės tinklas, vandens medžiaga ir bendrų modelių rinkinys.
   Vietinės ašys: +x – važiavimo kryptis, +y – aukštyn, +z – į žiedo vidų (kameros pusė); d > 0 – į išorę. */
import { THREE, Kaupas, lerp, clamp, smooth, rnd, triuksmas } from "../lipdymas.js";
export const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function pagrindas(o){
  const uzd = o.uzdaras !== false, kreive = new THREE.CatmullRomCurve3(o.taskai, uzd, "catmullrom", .5); kreive.arcLengthDivisions = 3000;
  const NS = o.NS || 1800, SP = kreive.getSpacedPoints(NS), L = kreive.getLength(), R = rnd(o.seed || 5), N = triuksmas((o.seed || 5) + 6);
  const wrap = uzd ? (s => ((s % L) + L) % L) : (s => clamp(s, 0, L - 1e-3));
  function P(s, d, h, out){ out = out || V3(); const u = wrap(s) / L * NS; let i = Math.floor(u); if(i >= NS) i = NS - 1; const f = u - i, a = SP[i], b = SP[i + 1];
    out.set(lerp(a.x, b.x, f), lerp(a.y, b.y, f) + (h || 0), lerp(a.z, b.z, f)); if(d){ const tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1; out.x += tz / l * d; out.z -= tx / l * d; } return out; }
  function T(s, out){ out = out || V3(); const u = wrap(s) / L * NS; let i = Math.floor(u); if(i >= NS) i = NS - 1; const j = uzd ? (i + 3) % NS : Math.min(NS, i + 3), k = uzd ? (i - 2 + NS) % NS : Math.max(0, i - 2); return out.subVectors(SP[j], SP[k]).normalize(); }
  const ST = o.st(L), TL = o.TL, dS = uzd ? ((a, b) => { const x = Math.abs(wrap(a) - wrap(b)); return x > L / 2 ? L - x : x; }) : ((a, b) => Math.abs(a - b));
  const C = o.zonos ? o.zonos(L, ST) : [ST[0] - 17].concat([1, 2, 3, 4, 5, 6, 7].map(j => (ST[j - 1] + ST[j]) / 2), [ST[7] + 23]);
  const laukas = v => { const a = C.map((s, i) => [s, v[i]]); if(uzd){ a.unshift([a[a.length - 1][0] - L, a[a.length - 1][1]]); a.push([a[1][0] + L, a[1][1]]); }
    return s => { s = wrap(s); if(s <= a[0][0]) return a[0][1]; for(let i = 0; i < a.length - 1; i++) if(s >= a[i][0] && s <= a[i + 1][0]) return lerp(a[i][1], a[i + 1][1], smooth(.2, .8, (s - a[i][0]) / (a[i + 1][0] - a[i][0]))); return a[a.length - 1][1]; }; };
  /* poliarinė lentelė (tik žiedui) */
  const pol = { s: 0, d: 0, y: 0 }; let poliar = null;
  if(uzd){ const NB = 1440, sB = new Float32Array(NB + 1), rB = new Float32Array(NB + 1), yB = new Float32Array(NB + 1), A = SP.map((p, i) => i === NS ? PI * 2 : (Math.atan2(p.z, p.x) + PI * 2) % (PI * 2)); let j = 0;
    for(let b = 0; b <= NB; b++){ const th = b / NB * PI * 2; while(j < NS - 1 && A[j + 1] < th) j++; const f = clamp((th - A[j]) / Math.max(1e-6, A[j + 1] - A[j]), 0, 1), p = SP[j], q = SP[j + 1]; sB[b] = (j + f) / NS * L; rB[b] = lerp(Math.hypot(p.x, p.z), Math.hypot(q.x, q.z), f); yB[b] = lerp(p.y, q.y, f); }
    poliar = (x, z) => { let th = Math.atan2(z, x); if(th < 0) th += PI * 2; const u = th / (PI * 2) * NB, b = Math.min(NB - 1, Math.floor(u)), f = u - b; pol.s = lerp(sB[b], sB[b + 1], f); pol.d = Math.hypot(x, z) - lerp(rB[b], rB[b + 1], f); pol.y = lerp(yB[b], yB[b + 1], f); return pol; }; }
  const B = { L, P, T, ST, TL, C, dS, wrap, laukas, pol, poliar, R, N, H: () => 0, PADS: [], UZIMTA: [] };
  B.ring = s => { const t = T(s); return { p: P(s), o: V3(t.z, 0, -t.x).normalize() }; };
  B.ruoz = (a, b, zing) => { const n = Math.max(1, Math.ceil((b - a) / (zing || .6))), r = []; for(let i = 0; i <= n; i++) r.push(B.ring(a + (b - a) * i / n)); return r; };
  B.stac = (d, y, w, h) => [[d - w / 2, y], [d + w / 2, y], [d + w / 2, y + h], [d - w / 2, y + h]];
  B.Mx = (s, d, h) => { const p = P(s, d || 0, h || 0), t = T(s), Z = V3(-t.z, 0, t.x).normalize(), Y = V3().crossVectors(Z, t).normalize(); return new THREE.Matrix4().makeBasis(t, Y, Z).setPosition(p); };
  B.Wx = (s, d, y, kamp) => { const p = P(s, d), t = T(s), X = V3(t.x, 0, t.z).normalize(), Z = V3(-X.z, 0, X.x), m = new THREE.Matrix4().makeBasis(X, V3(0, 1, 0), Z).setPosition(p.x, y, p.z); if(kamp) m.multiply(new THREE.Matrix4().makeRotationY(kamp)); return m; };
  B.Gx = (s, d, kamp, dy) => { const p = P(s, d); return B.Wx(s, d, B.H(p.x, p.z) + (dy || 0), kamp); };
  B.pad = (s, d, r, y, abs) => { const p = P(s, d); B.PADS.push({ x: p.x, z: p.z, r, y: abs ? y : P(s).y + y }); };
  B.padai = (x, z, h) => { for(const p of B.PADS){ const q = Math.hypot(x - p.x, z - p.z); if(q < p.r) h = lerp(p.y, h, smooth(p.r * .55, p.r, q)); } return h; };
  /* zonų ribos ir barstymas */
  const tk = o.tarpas || (i => TL[i] / 2 + 1.2);
  B.ZR = [[ST[0] - 31, ST[0] - tk(0)]]; for(let j = 1; j < 8; j++) B.ZR.push([ST[j - 1] + tk(j - 1), ST[j] - tk(j)]); B.ZR.push([ST[7] + tk(7), uzd ? ST[0] + L - 31 : Math.min(L, ST[7] + 46)]);
  B.laisva = (s, d, r, kel) => { if(Math.abs(d) < (kel == null ? 2.4 : kel) + (r || 0)) return null; for(let i = 0; i < 8; i++) if(dS(s, ST[i]) < tk(i) + .2) return null; const p = P(s, d);
    for(const q of B.PADS) if(Math.hypot(p.x - q.x, p.z - q.z) < q.r * .82 + (r || 0)) return null; for(const q of B.UZIMTA) if(Math.hypot(p.x - q.x, p.z - q.z) < q.r + (r || 0)) return null; p.y = B.H(p.x, p.z); return p; };
  B.barstyk = (zona, n, dA, dB, hmin, r, f, kel, hmax) => { const [a, b] = B.ZR[zona]; for(let q = 0, bd = 0; q < n && bd < n * 14; bd++){ const s = lerp(a, b, R()), d = lerp(dA, dB, R()), p = B.laisva(s, d, r, kel); if(!p || p.y < hmin || (hmax != null && p.y > hmax)) continue; f(p, s, d); q++; } };
  /* žemės tinklas: H(x, z) – aukštis, spalvink(c, x, z, h) – viršūnės spalva */
  B.zeme = (spalvink, dydis, seg, plok) => { const TG = new THREE.PlaneGeometry(dydis, dydis, seg, seg).rotateX(-PI / 2), tp = TG.attributes.position, tc = new Float32Array(tp.count * 3), c = new THREE.Color();
    for(let i = 0; i < tp.count; i++){ const x = tp.getX(i), z = tp.getZ(i), h = B.H(x, z); tp.setY(i, h); spalvink(c, x, z, h); tc[i * 3] = c.r; tc[i * 3 + 1] = c.g; tc[i * 3 + 2] = c.b; }
    TG.setAttribute("color", new THREE.BufferAttribute(tc, 3)); TG.computeVertexNormals(); const m = new THREE.Mesh(TG, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: !plok })); m.receiveShadow = true; return m; };
  return B;
}

/* vandens medžiaga: m1, m2 – artimos spalvos; j1 ir juraR – tolima („jūros“) spalva nuo spindulio; bang – blizgesių stiprumas */
export function vanduo(o){
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { t: { value: 0 }, m1: { value: new THREE.Color(o.m1) }, m2: { value: new THREE.Color(o.m2) }, j1: { value: new THREE.Color(o.j1 == null ? o.m1 : o.j1) }, fogC: { value: new THREE.Color(o.rukas) }, fN: { value: o.rN }, fF: { value: o.rF },
      jr: { value: new THREE.Vector2(o.juraR ? o.juraR[0] : 9000, o.juraR ? o.juraR[1] : 9001) }, bang: { value: o.bang == null ? .13 : o.bang }, alfa: { value: o.alfa == null ? .8 : o.alfa }, srove: { value: o.srove || 0 } },
    vertexShader: "varying vec3 vW;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform float t, fN, fF, bang, alfa, srove; uniform vec2 jr; uniform vec3 m1, m2, j1, fogC; varying vec3 vW;\nvoid main(){ vec2 p = vW.xz; float r = length(p), a = atan(p.y, p.x);\n p += vec2(-sin(a), cos(a)) * t * srove;\n float w = sin(p.x * .5 + t + sin(p.y * .33 + t * .4) * 1.4) * .5 + sin(p.y * .66 - t * .8 + sin(p.x * .21 - t * .3) * 1.8) * .5;\n float g = smoothstep(.55, .95, w * .5 + .5), jura = smoothstep(jr.x, jr.y, r);\n vec3 c = mix(mix(m1, m2, .5 + .5 * sin(p.x * .045 + p.y * .06 + t * .12)), j1, jura);\n c += g * bang;\n float f = smoothstep(fN, fF, length(vW - cameraPosition));\n gl_FragColor = vec4(mix(c, fogC, f), mix(alfa, 1., f));\n#include <colorspace_fragment>\n}" });
}

/* bendri modeliai; K – apšviečiamų detalių kaupas, E – švytinčių (langai, žibintai) kaupas arba null */
export function modeliai(K, R, E){
  const MED = 0x8a6642, MED2 = 0xcaa46a, TAMS = 0x3a3f4a, BALT = 0xfdf8ec, AKM = 0x9c9a94, SVIES = 0xffe59a;
  const M = { MED, MED2, TAMS, BALT, AKM, SVIES };
  M.strypas = (B, ax, ay, az, bx, by, bz, st, col) => { const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz); B.b(l, st, st, col, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, Math.atan2(-dz, dx), Math.asin(dy / l)); };
  M.pusis = (x, y, z, h, tip, zl) => { K.at(); const tr = h * .04 + .07, kam = 0xa4623f; zl = zl || [0x3f7f4f, 0x4a8d57, 0x377249][Math.floor(R() * 3)];
    if(tip){ K.c(tr, tr * .6, h * .8, kam, x, y - .2, z, 6, (R() - .5) * .14, 0, (R() - .5) * .14); K.s(1, zl, x, y + h * .8, z, h * .27, h * .1, h * .27); K.s(1, zl, x + h * .1, y + h * .9, z - h * .06, h * .19, h * .085, h * .19); }
    else { K.c(tr, tr * .5, h * .5, kam, x, y - .2, z, 6); for(let j = 0; j < 3; j++) K.k(h * (.27 - j * .06), h * .37, zl, x, y + h * (.26 + j * .21), z, 7); } };
  M.egle = (x, y, z, h, zl) => { K.at(); zl = zl || [0x2f6b4a, 0x35755a, 0x285e43][Math.floor(R() * 3)]; K.c(h * .035 + .05, h * .02, h * .3, 0x7a4f36, x, y - .2, z, 6); for(let j = 0; j < 4; j++) K.k(h * (.2 - j * .04), h * .3, zl, x, y + h * (.14 + j * .2), z, 7); };
  M.lapuotis = (x, y, z, h, sp) => { K.at(); sp = sp || [0x6fae4f, 0x7fba58, 0x5f9f48]; const c = sp[Math.floor(R() * sp.length)], r = h * .3; K.c(h * .05 + .06, h * .035, h * .5, 0x7d5638, x, y - .2, z, 6, (R() - .5) * .1, 0, (R() - .5) * .1);
    K.s(r, c, x, y + h * .66, z, 1.15, .95, 1.15); K.s(r * .7, c, x + r * .7, y + h * .58, z + r * .2, 1, .9, 1); K.s(r * .65, c, x - r * .6, y + h * .6, z - r * .3, 1, .9, 1); K.s(r * .6, c, x + r * .1, y + h * .88, z - r * .1, 1, .85, 1); };
  M.berzas = (x, y, z, h) => { K.at(); K.c(h * .028 + .04, h * .018, h * .72, 0xf3f0e8, x, y - .2, z, 6, (R() - .5) * .1, 0, (R() - .5) * .1); for(let q = 0; q < 3; q++) K.b(h * .05 + .06, .05, h * .05 + .06, 0x3a3a3a, x, y + h * (.15 + q * .17), z, R() * 3);
    const c = [0x9fcf63, 0xa9d66c][Math.floor(R() * 2)]; K.s(h * .2, c, x, y + h * .74, z, 1, 1.3, 1); K.s(h * .15, c, x + h * .1, y + h * .6, z + h * .05, 1, 1.2, 1); K.s(h * .13, c, x - h * .09, y + h * .64, z - h * .04, 1, 1.2, 1); };
  M.krumas = (x, y, z, r, sp) => { K.at(); K.s(r, sp || [0x6fa35a, 0x7fb062, 0x5f9652][Math.floor(R() * 3)], x, y + r * .35, z, 1.2, .75, 1.1); };
  M.akmuo = (x, y, z, r, sp) => { K.at(); K.s(r, sp || AKM, x, y + r * .25, z, 1.2 + R() * .3, .7, 1 + R() * .3, 0); };
  M.kuokstas = (x, y, z, sp) => { K.at(); for(let q = 0; q < 3; q++) K.k(.05, .45 + R() * .4, sp ? sp[q % sp.length] : (q % 2 ? 0xb7c27a : 0x9db565), x + (R() - .5) * .3, y - .05, z + (R() - .5) * .3, 4, (R() - .5) * .5, 0, (R() - .5) * .5); };
  M.statine = (x, y, z, k, B) => { B = B || K; B.c(.27 * k, .31 * k, .31 * k, 0x9a6b3f, x, y, z, 10); B.c(.31 * k, .27 * k, .31 * k, 0x9a6b3f, x, y + .31 * k, z, 10); B.c(.318 * k, .318 * k, .04 * k, 0x4a4a52, x, y + .12 * k, z, 10); B.c(.318 * k, .318 * k, .04 * k, 0x4a4a52, x, y + .46 * k, z, 10); };
  /* žibintas ant stulpo (vietinėse koordinatėse x, y, z – pagrindas); šviesa – į E, jei yra */
  M.zibintas = (x, y, z, h, sp) => { K.c(.06, .05, h, sp || TAMS, x, y, z, 6); if(E) E.B.copy(K.B); (E || K).b(.2, .24, .2, SVIES, x, y + h + .1, z); K.k(.19, .15, sp || TAMS, x, y + h + .22, z, 4, 0, PI / 4); };
  /* namas: priekis (+z) su durimis ir langu; o: w, d, h, stog, akc, svies (langai šviečia), auk (aukštų skaičius) */
  M.namas = (m, sp, o) => { o = o || {}; K.at(m); const w = o.w || 4.2, dd = o.d || 3.1, au = o.auk || 1, h = (o.h || 2.1) * au + (au - 1) * .3, st = o.stog || 0xb8a171, y0 = .3, ME = o.akc || 0x3b6ea5, L = o.svies && E ? E : K, LS = o.svies ? SVIES : 0x86bfe6, j = K.j; K.j = .03; if(L !== K) L.at(m);
    K.b(w + .25, .5, dd + .25, 0x9a958c, 0, .05, 0); K.b(w, h, dd, sp, 0, y0 + h / 2, 0); const sh = o.sth || 1.75; K.prism(w + .06, sh - .2, dd + .02, sp, 0, y0 + h, 0); K.prism(w + .6, sh, dd + .8, st, 0, y0 + h - .06, 0);
    if(o.zirg !== false) for(const x of [-(w / 2 + .32), w / 2 + .32]){ K.b(.07, .75, .1, BALT, x, y0 + h + sh + .15, 0, 0, 0, .55); K.b(.07, .75, .1, BALT, x, y0 + h + sh + .15, 0, 0, 0, -.55); }
    K.b(.42, .95, .42, 0xb4553c, w * .2, y0 + h + sh * .55, -.25); for(const x of [-w / 2, w / 2]) for(const z of [-dd / 2, dd / 2]) K.b(.12, h, .12, o.kamp || BALT, x, y0 + h / 2, z);
    const zf = dd / 2 + .03, xd = -w * .24; K.b(.78, 1.42, .08, BALT, xd, y0 + .71, zf); K.b(.62, 1.3, .1, ME, xd, y0 + .67, zf + .01);
    for(let a = 0; a < au; a++){ const yy = y0 + 1.25 + a * 2.4, xs = a === 0 ? [w * .2] : [-w * .24, w * .2];
      for(const xl of xs){ K.b(.84, .84, .08, BALT, xl, yy, zf); L.b(.62, .62, .1, LS, xl, yy, zf + .012); K.b(.045, .62, .12, BALT, xl, yy, zf + .02); K.b(.62, .045, .12, BALT, xl, yy, zf + .02); if(o.lang !== false) for(const k of [-1, 1]) K.b(.2, .84, .06, ME, xl + k * .53, yy, zf); }
      for(const k of [-1, 1]){ K.b(.08, .72, .72, BALT, k * (w / 2 + .03), yy, 0); L.b(.1, .52, .52, LS, k * (w / 2 + .045), yy, 0); } }
    K.j = j; };
  M.tvora = (Gx, sA, sB, d, col) => { for(let s = sA; s < sB; s += .7){ K.at(Gx(s, d)); K.b(.08, .62, .08, col, 0, .31, 0); K.b(.72, .06, .04, col, .35, .5, 0); K.b(.72, .06, .04, col, .35, .26, 0); } K.at(); };
  M.nendres = (x, y, z, n) => { K.at(); for(let q = 0; q < n; q++){ const hx = x + (R() - .5) * 1.3, hz = z + (R() - .5) * 1.3, hh = 1 + R() * .9, sp = [0xb9b565, 0xa7b65e, 0xc7bd6e][q % 3];
      if(q % 3 === 0){ K.c(.03, .02, hh, sp, hx, y, hz, 4); K.c(.05, .05, .24, 0x6b4a32, hx, y + hh - .05, hz, 5); } else K.k(.04, hh, sp, hx, y, hz, 4, (R() - .5) * .25, 0, (R() - .5) * .25); } };
  M.gandras = (x, y, z, ry) => { K.at(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); for(const zz of [-.05, .05]) K.c(.013, .013, .44, 0xe5532d, 0, 0, zz, 4);
    K.s(1, 0xfdfdfb, 0, .57, 0, .3, .17, .15); K.s(1, 0x23252b, -.15, .57, 0, .2, .12, .16); K.c(.045, .04, .32, 0xfdfdfb, .2, .62, 0, 6, 0, 0, -.35); K.s(.068, 0xfdfdfb, .32, .95, 0); K.c(.022, .004, .27, 0xe5532d, .36, .94, 0, 5, 0, 0, -PI / 2 - .2); K.at(); };
  M.valtis = (m, sp) => { K.at(m); K.b(1.9, .36, .82, sp, 0, .18, 0); K.b(.58, .36, .58, sp, .95, .18, 0, PI / 4); K.b(.5, .36, .5, sp, -.95, .18, 0, PI / 4); K.b(1.75, .06, .66, 0xe9dcb8, 0, .34, 0); K.b(.1, .05, .8, MED, -.3, .37, 0); K.b(.1, .05, .8, MED, .45, .37, 0); for(const z of [-.42, .42]) K.b(2, .07, .05, BALT, 0, .33, z); K.at(); };
  /* paprastas keturkojis (karvė, briedis, stirna): kūnas išilgai x */
  M.gyvunas = (m, sp, o) => { o = o || {}; const k = o.k || 1; K.at(m); K.s(1, sp, 0, .75 * k, 0, .62 * k, .36 * k, .3 * k); for(const x of [-.38, .38]) for(const z of [-.14, .14]) K.c(.06 * k, .05 * k, .55 * k, o.koj || sp, x * k, 0, z * k, 5);
    K.c(.13 * k, .1 * k, .42 * k, sp, .5 * k, .8 * k, 0, 6, 0, 0, -.7); K.s(1, sp, .82 * k, 1.16 * k, 0, .2 * k, .14 * k, .13 * k); K.s(1, o.snuk || 0x3a3028, .98 * k, 1.12 * k, 0, .08 * k, .08 * k, .09 * k);
    for(const z of [-.12, .12]) K.k(.05 * k, .14 * k, sp, .74 * k, 1.26 * k, z * k, 4, z > 0 ? .5 : -.5);
    if(o.ragai) for(const z of [-1, 1]){ M.strypas(K, .76 * k, 1.28 * k, z * .08 * k, .7 * k, 1.75 * k, z * .42 * k, .045 * k, o.ragai); M.strypas(K, .72 * k, 1.55 * k, z * .28 * k, .95 * k, 1.8 * k, z * .36 * k, .04 * k, o.ragai); M.strypas(K, .7 * k, 1.72 * k, z * .4 * k, .5 * k, 1.95 * k, z * .52 * k, .04 * k, o.ragai); }
    if(o.demes) for(const [x, y, z] of [[-.2, .95, .22], [.2, .7, -.25], [-.35, .7, -.2]]) K.s(1, o.demes, x * k, y * k, z * k, .18 * k, .12 * k, .08 * k); K.at(); };
  return M;
}
export { THREE, Kaupas, lerp, clamp, smooth, rnd, triuksmas };
