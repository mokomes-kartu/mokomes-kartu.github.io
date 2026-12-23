/* Namas, kuris prisimena – lipdymo įrankiai (perimta iš Knygnešio nakties): bendros funkcijos, geometrijos „kaupas“ (daug detalių – vienas tinklas su viršūnių spalvomis)
   ir dalelės (lapai, kibirkštys, dulkės). */
import * as THREE from "/slibino-sala/three.module.min.js";
export { THREE };
export const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
export const ease = u => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
export const easeOut = u => 1 - Math.pow(1 - u, 3);
export const atg = u => { const c = 1.70158; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };   /* su atšokimu */
export function rnd(seed){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function triuksmas(seed){
  const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 69069); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
}

/* ---------- kaupas ---------- */
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _c = new THREE.Color();
const GEO = new Map(), geo = (k, f) => { let g = GEO.get(k); if(!g){ g = f(); GEO.set(k, g); } return g; };
const PRIZME = () => { const g = new THREE.BufferGeometry();   /* dvišlaitis stogas: kraigas išilgai x, pagrindas y = 0 */
  g.setAttribute("position", new THREE.Float32BufferAttribute([-.5, 0, -.5, -.5, 0, .5, -.5, 1, 0, .5, 0, -.5, .5, 0, .5, .5, 1, 0], 3));
  g.setIndex([0, 1, 2, 4, 3, 5, 1, 4, 5, 1, 5, 2, 3, 0, 2, 3, 2, 5, 0, 3, 4, 0, 4, 1]); return g; };
export class Kaupas {
  constructor(seed){ this.vp = []; this.vc = []; this.vi = []; this.n = 0; this.B = new THREE.Matrix4(); this.r = rnd(seed || 7); this.j = 0.05; }
  at(m){ if(m) this.B.copy(m); else this.B.identity(); return this; }
  spalva(col){ _c.setHex(col); if(this.j) _c.multiplyScalar(1 + (this.r() - 0.5) * 2 * this.j); return _c; }
  add(g, x, y, z, sx, sy, sz, col, rx, ry, rz){
    _m.compose(_v.set(x || 0, y || 0, z || 0), _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0, "YXZ")), _s.set(sx, sy, sz)).premultiply(this.B);
    const P = g.attributes.position, I = g.index, n0 = this.n, c = this.spalva(col);
    for(let a = 0; a < P.count; a++){ _v.fromBufferAttribute(P, a).applyMatrix4(_m); this.vp.push(_v.x, _v.y, _v.z); this.vc.push(c.r, c.g, c.b); }
    if(I) for(let a = 0; a < I.count; a++) this.vi.push(n0 + I.getX(a)); else for(let a = 0; a < P.count; a++) this.vi.push(n0 + a);
    this.n += P.count; return this;
  }
  /* dėžė (centras x, y, z) */
  b(w, h, d, col, x, y, z, ry, rz, rx){ return this.add(geo("b", () => new THREE.BoxGeometry(1, 1, 1)), x, y, z, w, h, d, col, rx, ry, rz); }
  /* cilindras / nupjautas kūgis: pagrindas taške (x, y, z), sukamas apie pagrindą */
  c(rb, rt, h, col, x, y, z, seg, rx, ry, rz){ seg = seg || 8; const k = Math.round(rt / rb * 100) / 100;
    return this.add(geo("c" + k + "_" + seg, () => new THREE.CylinderGeometry(k, 1, 1, seg, 1).translate(0, .5, 0)), x, y, z, rb, h, rb, col, rx, ry, rz); }
  k(r, h, col, x, y, z, seg, rx, ry, rz){ return this.c(r, 0, h, col, x, y, z, seg || 7, rx, ry, rz); }
  /* gumulas (ikosaedras) */
  s(r, col, x, y, z, sx, sy, sz, det){ return this.add(geo("s" + (det || 1), () => new THREE.IcosahedronGeometry(1, det == null ? 1 : det)), x, y, z, r * (sx || 1), r * (sy || sx || 1), r * (sz || sx || 1), col); }
  prism(w, h, d, col, x, y, z, ry, rz, rx){ return this.add(geo("p", PRIZME), x, y, z, w, h, d, col, rx, ry, rz); }
  /* profilio tempimas išilgai žiedų: žiedas { p: centras, o: vienetinis vektorius „į išorę“, h: papildomas aukštis } */
  sweep(zd, prof, col, uzd){
    const n0 = this.n, m = prof.length, c = this.spalva(col);
    for(const r of zd) for(const q of prof){ _v.set(r.p.x + r.o.x * q[0], r.p.y + q[1] + (r.h || 0), r.p.z + r.o.z * q[0]).applyMatrix4(this.B); this.vp.push(_v.x, _v.y, _v.z); this.vc.push(c.r, c.g, c.b); }
    const mm = uzd ? m : m - 1;
    for(let a = 0; a < zd.length - 1; a++) for(let j = 0; j < mm; j++){ const p = n0 + a * m + j, q = n0 + a * m + (j + 1) % m; this.vi.push(p, q, q + m, p, q + m, p + m); }
    this.n += zd.length * m; return this;
  }
  geom(){ const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.vp, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.vc, 3)); g.setIndex(this.vi); g.computeVertexNormals(); return g; }
  mesh(mat, sesel){ const m = new THREE.Mesh(this.geom(), mat); if(sesel !== false){ m.castShadow = true; m.receiveShadow = true; } return m; }
}
export const kaupoMedz = o => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }, o || {}));

/* ---------- glotnus kaupas: išlaiko geometrijos normales – apvalios formos be briaunų (žmonės, indai, apvalinti baldai) ---------- */
const _n3 = new THREE.Matrix3();
/* dėžė apvalintomis briaunomis: tikslūs matmenys w × h × d, spindulys r, n – lanko dalys */
export function apvDeze(w, h, d, r, n){
  n = n || 1; r = Math.max(0.001, Math.min(r, w / 2, h / 2, d / 2) * 0.999); const D = [w / 2, h / 2, d / 2], pos = [], nor = [], idx = []; let nv = 0;
  const A = D.map(L => { const a = [], v = L - r; for(let k = n; k >= 0; k--) a.push(-(v + r * Math.tan(k / n * Math.PI / 4))); for(let k = 0; k <= n; k++) a.push(v + r * Math.tan(k / n * Math.PI / 4)); return a; });
  for(let f = 0; f < 6; f++){ const aw = f >> 1, s = f & 1 ? 1 : -1, au = (aw + 1) % 3, av = (aw + 2) % 3, U = A[au], V = A[av], m = U.length, baze = nv;
    for(let j = 0; j < V.length; j++) for(let i = 0; i < m; i++){ const p = [0, 0, 0]; p[au] = U[i]; p[av] = V[j]; p[aw] = s * D[aw]; const c = p.map((q, a) => Math.max(-(D[a] - r), Math.min(D[a] - r, q))); let dx = p[0] - c[0], dy = p[1] - c[1], dz = p[2] - c[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; pos.push(c[0] + dx * r, c[1] + dy * r, c[2] + dz * r); nor.push(dx, dy, dz); nv++; }
    for(let j = 0; j < V.length - 1; j++) for(let i = 0; i < m - 1; i++){ const a = baze + j * m + i, b = a + 1, c = a + m, e = c + 1; if(s > 0) idx.push(a, b, e, a, e, c); else idx.push(a, e, b, a, c, e); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
export class Glotnus extends Kaupas {
  constructor(seed){ super(seed); this.vn = []; this.j = 0.02; }
  add(g, x, y, z, sx, sy, sz, col, rx, ry, rz){
    _m.compose(_v.set(x || 0, y || 0, z || 0), _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0, "YXZ")), _s.set(sx, sy, sz)).premultiply(this.B); _n3.getNormalMatrix(_m);
    const P = g.attributes.position, N = g.attributes.normal, I = g.index, n0 = this.n, c = this.spalva(col);
    for(let a = 0; a < P.count; a++){ _v.fromBufferAttribute(P, a).applyMatrix4(_m); this.vp.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, a).applyMatrix3(_n3).normalize(); this.vn.push(_v.x, _v.y, _v.z); this.vc.push(c.r, c.g, c.b); }
    if(I) for(let a = 0; a < I.count; a++) this.vi.push(n0 + I.getX(a)); else for(let a = 0; a < P.count; a++) this.vi.push(n0 + a);
    this.n += P.count; return this;
  }
  prism(w, h, d, col, x, y, z, ry, rz, rx){ return this.add(geo("pG", () => { const g = PRIZME().toNonIndexed(); g.computeVertexNormals(); return g; }), x, y, z, w, h, d, col, rx, ry, rz); }
  sweep(){ throw new Error("Glotnus: sweep nepalaikomas"); }
  /* rutulys (didelėms formoms) ir mažas rutuliukas (akims, sagoms, uogoms) */
  sf(r, col, x, y, z, sx, sy, sz, rx, ry, rz){ return this.add(geo("sf", () => new THREE.SphereGeometry(1, 18, 12)), x, y, z, r * (sx || 1), r * (sy || sx || 1), r * (sz || sx || 1), col, rx, ry, rz); }
  sm(r, col, x, y, z, sx, sy, sz, rx, ry, rz){ return this.add(geo("sm", () => new THREE.SphereGeometry(1, 10, 7)), x, y, z, r * (sx || 1), r * (sy || sx || 1), r * (sz || sx || 1), col, rx, ry, rz); }
  /* elipsinis nupjautas kūgis: apačios spinduliai ax, az; viršus – kk kartų platesnis ar siauresnis */
  ce(ax, az, kk, h, col, x, y, z, seg, rx, ry, rz){ seg = seg || 12; kk = Math.round(kk * 100) / 100; return this.add(geo("c" + kk + "_" + seg, () => new THREE.CylinderGeometry(kk, 1, 1, seg, 1).translate(0, .5, 0)), x, y, z, ax, h, az, col, rx, ry, rz); }
  /* dėžė apvalintomis briaunomis (centras x, y, z) */
  rb(w, h, d, r, col, x, y, z, ry, rz, rx, n){ return this.add(geo("rb" + [w, h, d, r, n || 1].map(q => Math.round(q * 1000)).join("_"), () => apvDeze(w, h, d, r, n)), x, y, z, 1, 1, 1, col, rx, ry, rz); }
  /* žiedas (toras) XY plokštumoje: R – spindulys, r – storis, lankas – kampas radianais */
  tor(R, r, col, x, y, z, rx, ry, rz, lankas, sx, sy){ const kk = Math.round(r / R * 200) / 200, a = lankas || Math.PI * 2; return this.add(geo("t" + kk + "_" + a.toFixed(2), () => new THREE.TorusGeometry(1, kk, 7, a > 4 ? 22 : 12, a)), x, y, z, R * (sx || 1), R * (sy || 1), R, col, rx, ry, rz); }
  /* sukinys: profilis [[r, y], …] iš apačios į viršų; o: { nuo, lankas, sx, sy, sz, rx, ry, rz } */
  suk(prof, col, x, y, z, seg, o){ o = o || {}; return this.add(geo("l" + prof.join() + "_" + (seg || 16) + "_" + (o.nuo || 0) + "_" + (o.lankas || 0), () => new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), seg || 16, o.nuo || 0, o.lankas || Math.PI * 2)), x, y, z, o.sx || 1, o.sy || 1, o.sz || 1, col, o.rx, o.ry, o.rz); }
  geom(){ const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.vp, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.vn, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.vc, 3)); g.setIndex(this.vi); return g; }
}
export const glotniMedz = o => new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide }, o || {}));

/* ---------- dalelės ---------- */
export function kurkDaleles(max){
  const n = max || 280, pos = new Float32Array(n * 3), sp = new Float32Array(n * 3), dyd = new Float32Array(n), alf = new Float32Array(n), D = [];
  for(let i = 0; i < n; i++) D.push({ g: 0, m: 1, vx: 0, vy: 0, vz: 0, s: 0, d: 1, a: 1 });
  const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.BufferAttribute(pos, 3)); ge.setAttribute("sp", new THREE.BufferAttribute(sp, 3)); ge.setAttribute("dyd", new THREE.BufferAttribute(dyd, 1)); ge.setAttribute("alf", new THREE.BufferAttribute(alf, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 600 } },
    vertexShader: "attribute float dyd; attribute float alf; attribute vec3 sp; varying vec3 c; varying float a; uniform float k;\nvoid main(){ c = sp; a = alf; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = dyd * k / max(.1, -mv.z); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "varying vec3 c; varying float a;\nvoid main(){ float d = length(gl_PointCoord - .5); if(d > .5) discard; gl_FragColor = vec4(c, a * smoothstep(.5, .25, d));\n#include <colorspace_fragment>\n}" });
  const tsk = new THREE.Points(ge, mat); tsk.frustumCulled = false; tsk.renderOrder = 5; let kitas = 0; const col = new THREE.Color();
  return { obj: tsk, mat,
    /* o: n – kiek, sp – spalvos, v – greitis, auk – papildomas greitis aukštyn, g – sunkis, dyd – dydis, gyv – trukmė, skl – sklaida, plok – tik horizontaliai */
    spjauk(p, o){ for(let q = 0; q < (o.n || 8); q++){ const i = kitas; kitas = (kitas + 1) % n; const e = D[i], th = Math.random() * 6.283, ph = o.plok ? 0 : (Math.random() - .5) * 3.14, v = (o.v || 1) * (.4 + Math.random() * .8), skl = o.skl || 0;
        e.vx = Math.cos(th) * Math.cos(ph) * v; e.vz = Math.sin(th) * Math.cos(ph) * v; e.vy = Math.sin(ph) * v + (o.auk || 0) * (.6 + Math.random() * .7); e.s = o.g == null ? 6 : o.g;
        e.m = e.g = (o.gyv || .8) * (.6 + Math.random() * .7); e.d = (o.dyd || .12) * (.6 + Math.random() * .8); e.a = o.alf || 1; e.aug = o.aug || 0;
        pos[i * 3] = p.x + (Math.random() - .5) * skl; pos[i * 3 + 1] = p.y + (Math.random() - .5) * skl * (o.plok ? .1 : 1); pos[i * 3 + 2] = p.z + (Math.random() - .5) * skl;
        const cs = o.sp || [0xffffff]; col.setHex(cs[Math.floor(Math.random() * cs.length)]); sp[i * 3] = col.r; sp[i * 3 + 1] = col.g; sp[i * 3 + 2] = col.b; } },
    kadras(dt){ for(let i = 0; i < n; i++){ const e = D[i]; if(e.g <= 0){ if(alf[i] !== 0){ alf[i] = 0; dyd[i] = 0; } continue; } e.g -= dt; e.vy -= e.s * dt;
        pos[i * 3] += e.vx * dt; pos[i * 3 + 1] += e.vy * dt; pos[i * 3 + 2] += e.vz * dt; const u = Math.max(0, e.g / e.m); alf[i] = e.a * Math.min(1, u * 2.2); dyd[i] = e.d * (1 + e.aug * (1 - u)); }
      ge.attributes.position.needsUpdate = ge.attributes.alf.needsUpdate = ge.attributes.dyd.needsUpdate = ge.attributes.sp.needsUpdate = true; },
    valyk(){ for(const e of D) e.g = 0; } };
}
