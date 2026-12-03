/* Fotosafaris – gyvūnų modelių įrankiai.
   Susitarimai: modelis – funkcija, grąžinanti THREE.Group; gyvūnas žiūri į +x, stovi ant y = 0, kairė pusė z > 0.
   Judančios dalys – grupės su vardais: "kunas" (visas gyvūnas be laktos), "galva", "uodega", "sparnasK" (z > 0), "sparnasD" (z < 0). */
import * as THREE from "/slibino-sala/three.module.min.js";
export { THREE };

const MC = {};
export const M = c => MC[c] || (MC[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, metalness: 0 }));
const MB = {};
export const MBas = c => MB[c] || (MB[c] = new THREE.MeshBasicMaterial({ color: c }));
const SG = new THREE.SphereGeometry(1, 22, 14);
const UP = new THREE.Vector3(0, 1, 0);

let sd = 12345;
export const seed = n => { sd = n >>> 0; };
export const rnd = () => { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296; };

/* Grupė. name – judančios dalies vardas (nebūtinas). */
export const grp = (p, x, y, z, name) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if(name) g.name = name; if(p) p.add(g); return g; };
export function mesh(geo, material, p, x, y, z){ const m = new THREE.Mesh(geo, material); m.position.set(x || 0, y || 0, z || 0); if(p) p.add(m); return m; }
const rot = (m, rx, ry, rz) => { if(rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); return m; };

/* S – elipsoidas: centras (x, y, z), pusašės (sx, sy, sz), posūkis (rx, ry, rz). */
export const S = (p, c, x, y, z, sx, sy, sz, rx, ry, rz) => { const m = mesh(SG, M(c), p, x, y, z); m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); return rot(m, rx, ry, rz); };
/* C – kapsulė nuo taško a iki b, spindulys r. Jei nurodytas r2 – nupjautas kūgis (r ties a, r2 ties b) be apvalių galų. */
export function C(p, c, a, b, r, r2){ const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const g = r2 == null ? new THREE.CapsuleGeometry(r, len, 5, 12) : new THREE.CylinderGeometry(r2, r, len, 14);
  const m = mesh(g, M(c), p, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; }
/* K – kūgis: pagrindo centras a, viršūnė b, pagrindo spindulys r. */
export function K(p, c, a, b, r){ const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const m = mesh(new THREE.ConeGeometry(r, len, 14), M(c), p, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m; }
/* V – lanksti smailėjanti „žarna“ per taškus pts = [[x,y,z],…]: spindulys r0 pradžioje, r1 gale (gyvatėms, uodegoms, kaklams, ragams, šakoms). */
export function V(p, c, pts, r0, r1, seg){ r1 = r1 == null ? r0 : r1;
  const cur = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), n = seg || Math.max(10, pts.length * 7), rs = 10;
  const g = new THREE.TubeGeometry(cur, n, 1, rs, false), pos = g.attributes.position, v = new THREE.Vector3();
  for(let i = 0; i <= n; i++){ const P = cur.getPointAt(i / n), r = r0 + (r1 - r0) * i / n;
    for(let j = 0; j <= rs; j++){ const k = i * (rs + 1) + j; v.fromBufferAttribute(pos, k).sub(P).multiplyScalar(r).add(P); pos.setXYZ(k, v.x, v.y, v.z); } }
  const m = mesh(g, M(c), p); S(p, c, ...pts[0], r0); S(p, c, ...pts[pts.length - 1], r1); return m; }
/* P – plokščia plona plokštelė (sparnui, pelekui, ausiai, lapui): kontūras XY plokštumoje out = [[x,y],…] (glotni uždara kreivė), storis t (pagal z).
   Padėtis (x, y, z) ir posūkis (rx, ry, rz). */
export function P(p, c, out, t, x, y, z, rx, ry, rz){ const sh = new THREE.Shape(); sh.moveTo(out[0][0], out[0][1]); sh.splineThru(out.slice(1).concat([out[0]]).map(q => new THREE.Vector2(q[0], q[1])));
  const b = Math.min(t * 0.45, 0.01), g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(t - 2 * b, 0.001), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 10 });
  g.translate(0, 0, -Math.max(t - 2 * b, 0.001) / 2); return rot(mesh(g, M(c), p, x, y, z), rx, ry, rz); }
/* T – toras (žiedas ar jo lankas): centras, žiedo spindulys R, storio spindulys r, lankas arc (radianais, 2π – visas). Guli XY plokštumoje. */
export function T(p, c, x, y, z, R, r, arc, rx, ry, rz){ return rot(mesh(new THREE.TorusGeometry(R, r, 8, 24, arc == null ? Math.PI * 2 : arc), M(c), p, x, y, z), rx, ry, rz); }
/* B – dėžutė (laktoms, tvoroms): centras, matmenys. */
export function B(p, c, x, y, z, w, h, d, rx, ry, rz){ return rot(mesh(new THREE.BoxGeometry(w, h, d), M(c), p, x, y, z), rx, ry, rz); }

/* Akis: juodas blizgus rutuliukas su baltu blyksniu; iris – spalvota rainelė (nebūtina). Skirta akims galvos šonuose (z ≠ 0), gyvūnui žiūrint į +x. */
export function eye(p, x, y, z, r, iris){ if(iris) S(p, iris, x, y, z, r * 1.25, r * 1.25, r * 0.9);
  const e = S(p, "#15100c", x + (iris ? 0.012 : 0), y, z + (iris ? Math.sign(z) * r * 0.35 : 0), r);
  const h = mesh(SG, MBas("#ffffff"), p, x + r * 0.55, y + r * 0.45, z + Math.sign(z || 1) * r * 0.55); h.scale.setScalar(r * 0.32); return e; }
/* Akis, žiūrinti tiesiai į priekį (+x) – pelėdoms, katėms ir pan. */
export function eyeF(p, x, y, z, r, iris){ if(iris) S(p, iris, x, y, z, r * 0.9, r * 1.25, r * 1.25);
  const e = S(p, "#15100c", x + (iris ? r * 0.35 : 0), y, z, r);
  const h = mesh(SG, MBas("#ffffff"), p, x + r * 0.75 + (iris ? r * 0.35 : 0), y + r * 0.4, z + r * 0.35); h.scale.setScalar(r * 0.32); return e; }
export const both = f => { f(1); f(-1); };

/* ---------- kepimas: visas modelis sulydomas į kelis tinklus su viršūnių spalvomis (greitam piešimui) ---------- */
const DALYS = { kunas: 1, galva: 1, uodega: 1, sparnasK: 1, sparnasD: 1 };
const MATV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
const MATB = new THREE.MeshBasicMaterial({ vertexColors: true });
function sulydyti(list, inv){
  let nv = 0, ni = 0; for(const m of list){ nv += m.geometry.attributes.position.count; ni += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0; const v = new THREE.Vector3(), mm = new THREE.Matrix4(), nm = new THREE.Matrix3();
  for(const m of list){ const g = m.geometry, P0 = g.attributes.position, N0 = g.attributes.normal, c = m.material.color; mm.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(mm); const flip = mm.determinant() < 0;
    for(let i = 0; i < P0.count; i++){ v.fromBufferAttribute(P0, i).applyMatrix4(mm); pos[(vo + i) * 3] = v.x; pos[(vo + i) * 3 + 1] = v.y; pos[(vo + i) * 3 + 2] = v.z;
      v.fromBufferAttribute(N0, i).applyMatrix3(nm).normalize(); nor[(vo + i) * 3] = v.x; nor[(vo + i) * 3 + 1] = v.y; nor[(vo + i) * 3 + 2] = v.z;
      col[(vo + i) * 3] = c.r; col[(vo + i) * 3 + 1] = c.g; col[(vo + i) * 3 + 2] = c.b; }
    const n = g.index ? g.index.count : P0.count;
    for(let i = 0; i < n; i += 3){ const a = g.index ? g.index.getX(i) : i, b = g.index ? g.index.getX(i + 1) : i + 1, d = g.index ? g.index.getX(i + 2) : i + 2; idx[io++] = vo + a; idx[io++] = vo + (flip ? d : b); idx[io++] = vo + (flip ? b : d); }
    vo += P0.count; }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(pos, 3)); out.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); out.setAttribute("color", new THREE.BufferAttribute(col, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
}
/* kepti(modelis) → { geo: [{dalis, tevas, pos, quat, scale, std, bas}], … } – aprašas, iš kurio pigiai daromos kopijos (žr. kopija). */
export function kepti(root){
  root.updateMatrixWorld(true);
  const parts = [];
  (function eik(node, tevas){
    const me = parts.length, inv = new THREE.Matrix4().copy(node.matrixWorld).invert(), std = [], bas = [];
    parts.push({ dalis: node === root ? "" : node.name, tevas, node, std, bas, inv });
    (function rink(n){ for(const ch of n.children){ if(ch.isMesh){ (ch.material.isMeshBasicMaterial ? bas : std).push(ch); rink(ch); } else if(DALYS[ch.name]) eik(ch, me); else rink(ch); } })(node);
  })(root, -1);
  return parts.map(p => { const rel = new THREE.Matrix4(); if(p.tevas >= 0) rel.multiplyMatrices(parts[p.tevas].inv, p.node.matrixWorld);
    const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scale = new THREE.Vector3(1, 1, 1); if(p.tevas >= 0) rel.decompose(pos, quat, scale);
    return { dalis: p.dalis, tevas: p.tevas, pos, quat, scale, std: p.std.length ? sulydyti(p.std, p.inv) : null, bas: p.bas.length ? sulydyti(p.bas, p.inv) : null }; });
}
/* kopija(aprašas) → THREE.Group su userData.dalys = { galva, uodega, … } */
export function kopija(kep, o){
  o = o || {}; const nodes = [], dalys = {};
  kep.forEach((p, i) => { const g = new THREE.Group(); if(p.tevas >= 0){ g.position.copy(p.pos); g.quaternion.copy(p.quat); g.scale.copy(p.scale); nodes[p.tevas].add(g); }
    if(p.std){ const m = new THREE.Mesh(p.std, o.mat || MATV); m.castShadow = o.shadow !== false; m.receiveShadow = false; g.add(m); }
    if(p.bas){ g.add(new THREE.Mesh(p.bas, MATB)); }
    if(p.dalis){ dalys[p.dalis] = g; g.userData.q0 = g.quaternion.clone(); g.userData.p0 = g.position.clone(); } nodes[i] = g; });
  nodes[0].userData.dalys = dalys; return nodes[0];
}
