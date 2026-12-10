/* Kur nusileidome? – 15 geografinių zonų salos su priedais (pakrantė, upė, ežeras, kalnai, ugnikalnis, oazė, miestas),
   gyvūnai, kapsulė su parašiutu, Kapitono stovykla ir daiktai. Visos geometrijos ir medžiagos bendros; sala statoma vieną kartą ir laikoma talpykloje.
   kurk(THREE) → { sala(kr, zem, lat) → { g, anim(t, dt), dangus, oras }, kapsule(), stovykla(daiktas), daiktas(id), ZONOS } */
export function kurk(THREE){
const PI = Math.PI, S = Math.sin, C = Math.cos;
const rng = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const hash = s => { let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/* ---------- bendros medžiagos ir geometrijos ---------- */
const MT = {};
function mat(c, o){ o = o || {}; const k = c + "|" + (o.flat ? 1 : 0) + (o.r == null ? "" : o.r) + (o.e || "") + (o.op || "") + (o.ds ? "d" : "");
  return MT[k] || (MT[k] = new THREE.MeshStandardMaterial({ color: c, roughness: o.r == null ? 0.85 : o.r, metalness: 0, flatShading: !!o.flat, emissive: o.e || "#000000", emissiveIntensity: o.e ? (o.ei || 0.6) : 0, transparent: !!o.op, opacity: o.op || 1, side: o.ds ? THREE.DoubleSide : THREE.FrontSide })); }
const up = (g, y) => { g.translate(0, y, 0); return g; };
const GEO = {
  sph: new THREE.SphereGeometry(1, 14, 10), ico: new THREE.IcosahedronGeometry(1, 1), ico0: new THREE.IcosahedronGeometry(1, 0), dode: new THREE.DodecahedronGeometry(1, 0),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 10), cylB: up(new THREE.CylinderGeometry(1, 1, 1, 10), 0.5), cylT: up(new THREE.CylinderGeometry(1, 0.8, 1, 8), -0.5), tap: up(new THREE.CylinderGeometry(0.62, 1, 1, 9), 0.5),
  disk: up(new THREE.CylinderGeometry(1, 1, 1, 22), 0.5), cone: up(new THREE.ConeGeometry(1, 1, 7), 0.5), cone5: up(new THREE.ConeGeometry(1, 1, 5), 0.5), cone4: up(new THREE.ConeGeometry(1, 1, 4), 0.5), cone12: up(new THREE.ConeGeometry(1, 1, 14), 0.5),
  box: up(new THREE.BoxGeometry(1, 1, 1), 0.5), boxC: new THREE.BoxGeometry(1, 1, 1), dome: new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2), tor: new THREE.TorusGeometry(1, 0.28, 6, 14), torH: new THREE.TorusGeometry(1, 0.12, 6, 16, PI),
  frust: up(new THREE.CylinderGeometry(0.45, 1, 1, 8), 0.5), plane: new THREE.PlaneGeometry(1, 1)
};
/* M(tėvas, geometrija, spalva | medžiaga, x, y, z, sx, sy, sz, rx, ry, rz, parinktys) */
function M(p, g, c, x, y, z, sx, sy, sz, rx, ry, rz, o){
  const me = new THREE.Mesh(GEO[g] || g, typeof c === "string" ? mat(c, o) : c); me.position.set(x || 0, y || 0, z || 0); if(sx != null) me.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz);
  if(rx || ry || rz) me.rotation.set(rx || 0, ry || 0, rz || 0); me.castShadow = !(o && o.ns); me.receiveShadow = true; if(p) p.add(me); return me; }
const G = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if(p) p.add(g); return g; };
const F = { flat: 1 };
function slab(pts, h){ const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], -p[1]) : s.moveTo(p[0], -p[1])); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-PI / 2); return g; }
const NR = 26, RX = 1.12, RZ = 0.86;
const ring = (rad, wob, seed) => Array.from({ length: NR }, (_, i) => { const a = i / NR * PI * 2, k = 1 + wob * S(a * 3 + seed) + wob * 0.6 * S(a * 5 + seed * 2); return [C(a) * rad * k * RX, S(a) * rad * k * RZ]; });
const viduje = (x, z, k) => (x / (3.5 * RX)) ** 2 + (z / (3.5 * RZ)) ** 2 < (k || 0.86) ** 2;

/* ---------- zonų aprašai: žemės spalvos, dangus, oras ---------- */
const ZONOS = {
  "arktines-dykumos": { zem: ["#f4f9ff", "#cfe6f5", "#a9cfe8", "#86b5d6"], lop: ["#ffffff", "#e3f1fb", "#d5e9f7"], dangus: ["#8fb9dd", "#cfe5f4", "#f3f9ff"], oras: "sniegas", sv: [1.5, 1.7, "#eaf4ff"] },
  "tundra": { zem: ["#a9a86a", "#7c6a4c", "#66553e", "#544532"], lop: ["#b9b56f", "#8f9a5a", "#c9b27a"], dangus: ["#8fbbd9", "#cfe3ee", "#f4f1e4"], oras: "sniegas2", sv: [1.35, 1.8, "#f4f1ea"] },
  "misko-tundra": { zem: ["#9aa860", "#75654a", "#5f503c", "#4e4131"], lop: ["#a9b468", "#86a058", "#c2b47a"], dangus: ["#86bde0", "#cfe6f1", "#f6f3e6"], oras: "sniegas2", sv: [1.3, 1.9, "#f6f2e8"] },
  "taiga": { zem: ["#5f9a52", "#6e553c", "#5a4531", "#493827"], lop: ["#6aa65a", "#4f8a4a", "#7aa85c"], dangus: ["#6fb6e6", "#bfe3f3", "#f2f7e6"], sv: [1.25, 2.0, "#fff3dc"] },
  "misrieji": { zem: ["#7cc15a", "#7a5a3c", "#654931", "#523b27"], lop: ["#8fd066", "#6bb552", "#a5d86e"], dangus: ["#62b8ee", "#b9e4f6", "#fbf6e2"], sv: [1.25, 2.1, "#fff2d6"] },
  "placialapiai": { zem: ["#86c955", "#80603f", "#6a4d33", "#563e29"], lop: ["#9bd864", "#74bb4c", "#b4e070"], dangus: ["#5db4ee", "#b6e2f6", "#fdf5dc"], sv: [1.25, 2.2, "#fff0cf"] },
  "misko-stepe": { zem: ["#a9cc58", "#7d5c3a", "#66492f", "#533b26"], lop: ["#bcd964", "#93bf4e", "#d4d870"], dangus: ["#63b8ee", "#bfe5f4", "#fff3d2"], sv: [1.25, 2.2, "#fff0cc"] },
  "stepe": { zem: ["#d3c95e", "#6b4f34", "#553e29", "#443121"], lop: ["#e0d36a", "#c2c456", "#e9d77c"], dangus: ["#6dbcec", "#c9e6ee", "#fff0c4"], sv: [1.25, 2.3, "#ffeec4"] },
  "vid-dykumos": { zem: ["#d9c69a", "#b89a6c", "#a08258", "#8a6e49"], lop: ["#e3d2a8", "#cdb98a", "#d0c2a0"], dangus: ["#7fbfe6", "#d6e6e6", "#fbe9c4"], oras: "dulkes", sv: [1.3, 2.3, "#fff0d0"] },
  "kietalapiai": { zem: ["#c9c468", "#b98352", "#a06c42", "#875a37"], lop: ["#d8cf78", "#b4bb5c", "#e2c98a"], dangus: ["#4eaef0", "#aee0fa", "#fff1c9"], sv: [1.3, 2.4, "#fff0c2"] },
  "subtrop-misk": { zem: ["#6fc462", "#a8603a", "#8f4e2f", "#783f26"], lop: ["#82d26e", "#58b257", "#9adb74"], dangus: ["#58b6ea", "#b4e6f2", "#f2f7d9"], oras: "lietus2", sv: [1.25, 2.1, "#fff2d2"] },
  "atograzu-dykumos": { zem: ["#f0cf7a", "#d99a4e", "#c2813e", "#a86b32"], lop: ["#f6da8c", "#e8c268", "#f2cc7a"], dangus: ["#5fb6ee", "#f4dfae", "#ffd89a"], oras: "dulkes", sv: [1.3, 2.5, "#ffe9b8"] },
  "savanos": { zem: ["#e9c85c", "#cf7a3e", "#b4602f", "#9a4e26"], lop: ["#f1d36a", "#dcbb50", "#cfc65a"], dangus: ["#6fc4ee", "#ffeec2", "#ffd9a0"], sv: [1.25, 2.3, "#fff0cc"] },
  "dregnieji": { zem: ["#3fae55", "#8a4a2c", "#743c24", "#5f301d"], lop: ["#4fbe5e", "#2f9a4c", "#66c964"], dangus: ["#58b0d6", "#b9e6dc", "#eaf7cf"], oras: "lietus", sv: [1.3, 1.9, "#f4ffe0"] },
  "kalnai": { zem: ["#a9c276", "#8a7a66", "#746654", "#5f5345"], lop: ["#b9cf80", "#93b068", "#c9c890"], dangus: ["#4ea6ea", "#b6defa", "#f4f8ff"], sv: [1.35, 2.3, "#fff6e6"] }
};

/* ---------- augalai (pagrindas ties y = 0) ---------- */
const A = {
  egle(p, s, o){ o = o || {}; const g = G(p), c = o.c || ["#2f7d4a", "#27693f"]; M(g, "cylB", "#6b4a2e", 0, 0, 0, 0.07, 0.5, 0.07); for(let i = 0; i < 4; i++){ M(g, "cone", c[i % 2], 0, 0.3 + i * 0.36, 0, 0.56 - i * 0.12, 0.66, 0.56 - i * 0.12, 0, i * 0.5, 0, F); if(o.sn) M(g, "cone", "#ffffff", 0, 0.3 + i * 0.36 + 0.36, 0, (0.56 - i * 0.12) * 0.5, 0.31, (0.56 - i * 0.12) * 0.5, 0, i * 0.5, 0, F); } g.scale.setScalar(s); return g; },
  maumedis(p, s){ const g = G(p); M(g, "cylB", "#7a5a3a", 0, 0, 0, 0.05, 1.3, 0.05); for(let i = 0; i < 3; i++) M(g, "cone5", i % 2 ? "#b8c653" : "#9db84a", 0, 0.35 + i * 0.36, 0, 0.36 - i * 0.09, 0.5, 0.36 - i * 0.09, 0, i, 0, F); g.scale.setScalar(s); return g; },
  pusis(p, s){ const g = G(p); M(g, "cylB", "#b0683c", 0, 0, 0, 0.075, 1.5, 0.075); M(g, "ico", "#3d8a4e", 0, 1.62, 0, 0.56, 0.3, 0.56, 0, 0, 0, F); M(g, "ico", "#337a45", 0.22, 1.36, 0.1, 0.36, 0.2, 0.36, 0, 0, 0, F); M(g, "ico", "#3d8a4e", -0.2, 1.84, 0, 0.36, 0.22, 0.36, 0, 0, 0, F); g.scale.setScalar(s); return g; },
  berzas(p, s, o){ const g = G(p), c = (o && o.c) || ["#a6d85a", "#8fca4c"]; M(g, "cylB", "#f4f1e6", 0, 0, 0, 0.055, 1.25, 0.055); for(let i = 0; i < 3; i++) M(g, "boxC", "#3a3a3a", 0.03, 0.3 + i * 0.33, 0.04, 0.05, 0.03, 0.05); M(g, "ico", c[0], 0, 1.5, 0, 0.44, 0.56, 0.44, 0, 0, 0, F); M(g, "ico", c[1], 0.2, 1.22, 0.06, 0.3, 0.38, 0.3, 0, 1, 0, F); M(g, "ico", c[1], -0.2, 1.3, -0.05, 0.28, 0.36, 0.28, 0, 2, 0, F); g.scale.setScalar(s); return g; },
  azuolas(p, s, o){ const g = G(p), c = (o && o.c) || ["#5fae48", "#4f9c40", "#6fbd52"]; M(g, "tap", "#7a5232", 0, 0, 0, 0.15, 0.95, 0.15); M(g, "cylB", "#7a5232", 0.12, 0.7, 0, 0.05, 0.5, 0.05, 0, 0, -0.7); M(g, "cylB", "#7a5232", -0.1, 0.7, 0, 0.05, 0.5, 0.05, 0, 0, 0.7);
    M(g, "ico", c[0], 0, 1.45, 0, 0.72, 0.62, 0.72, 0, 0, 0, F); M(g, "ico", c[1], 0.5, 1.2, 0.1, 0.48, 0.42, 0.48, 0, 1, 0, F); M(g, "ico", c[2], -0.48, 1.25, -0.08, 0.5, 0.44, 0.5, 0, 2, 0, F); M(g, "ico", c[1], 0.05, 1.3, 0.42, 0.42, 0.38, 0.42, 0, 3, 0, F); g.scale.setScalar(s); return g; },
  krumas(p, s, o){ const g = G(p), c = (o && o.c) || ["#5fa648", "#4f9440"]; M(g, "ico", c[0], 0, 0.2, 0, 0.3, 0.24, 0.3, 0, 0, 0, F); M(g, "ico", c[1], 0.22, 0.14, 0.05, 0.2, 0.17, 0.2, 0, 1, 0, F); M(g, "ico", c[1], -0.2, 0.13, -0.04, 0.19, 0.16, 0.19, 0, 2, 0, F); g.scale.setScalar(s); return g; },
  alyvmedis(p, s){ const g = G(p); M(g, "tap", "#8a7458", 0, 0, 0, 0.13, 0.6, 0.13, 0, 0, 0.12); M(g, "cylB", "#8a7458", 0.06, 0.5, 0, 0.06, 0.4, 0.06, 0, 0, -0.6); M(g, "ico", "#9aae7a", 0, 0.98, 0, 0.6, 0.36, 0.56, 0, 0, 0, F); M(g, "ico", "#8aa06c", 0.36, 0.8, 0.1, 0.36, 0.26, 0.36, 0, 1, 0, F); M(g, "ico", "#a6b888", -0.34, 0.86, -0.06, 0.36, 0.26, 0.36, 0, 2, 0, F); g.scale.setScalar(s); return g; },
  kiparisas(p, s){ const g = G(p); M(g, "cylB", "#6b4a2e", 0, 0, 0, 0.05, 0.3, 0.05); M(g, "cone", "#2f6e46", 0, 0.2, 0, 0.21, 1.9, 0.21, 0, 0, 0, F); M(g, "ico", "#2f6e46", 0, 0.5, 0, 0.21, 0.4, 0.21, 0, 0, 0, F); g.scale.setScalar(s); return g; },
  pinija(p, s){ const g = G(p); M(g, "cylB", "#9a6040", 0, 0, 0, 0.08, 1.35, 0.08, 0, 0, 0.08); M(g, "ico", "#3f8f4f", -0.1, 1.5, 0, 0.8, 0.26, 0.8, 0, 0, 0, F); M(g, "ico", "#357f45", 0.2, 1.38, 0.1, 0.5, 0.18, 0.5, 0, 1, 0, F); g.scale.setScalar(s); return g; },
  palme(p, s, o){ const g = G(p), tr = "#a8855a"; let q = g; for(let i = 0; i < 5; i++){ const n = G(q, 0, i ? 0.36 : 0, 0); n.rotation.z = i ? 0.09 : 0.06; M(n, "tap", tr, 0, 0, 0, 0.085 - i * 0.008, 0.38, 0.085 - i * 0.008); q = n; }
    const kr = G(q, 0, 0.38, 0); for(let i = 0; i < 7; i++){ const l = G(kr); l.rotation.y = i / 7 * PI * 2; const b = M(l, "cone4", i % 2 ? "#3f9a45" : "#4fae4e", 0.05, 0, 0, 0.16, 1.0, 0.045, 0, 0, -1.15 - (i % 3) * 0.12, F); b.castShadow = true; }
    if(!o || !o.be) for(let i = 0; i < 3; i++) M(kr, "sph", "#6b4a2e", C(i * 2.1) * 0.1, -0.08, S(i * 2.1) * 0.1, 0.07); g.userData.kr = kr; g.scale.setScalar(s); return g; },
  dziungle(p, s){ const g = G(p); M(g, "tap", "#7a5a3c", 0, 0, 0, 0.17, 2.3, 0.17); for(let i = 0; i < 4; i++) M(g, "cone4", "#7a5a3c", C(i * 1.57) * 0.16, 0, S(i * 1.57) * 0.16, 0.1, 0.6, 0.1, 0, 0, 0, F);
    M(g, "ico", "#2f9a4c", 0, 2.45, 0, 1.0, 0.42, 1.0, 0, 0, 0, F); M(g, "ico", "#3fae55", 0.5, 2.15, 0.2, 0.62, 0.3, 0.62, 0, 1, 0, F); M(g, "ico", "#258a42", -0.55, 2.2, -0.1, 0.66, 0.3, 0.66, 0, 2, 0, F); M(g, "ico", "#4fbe5e", 0, 2.75, 0, 0.6, 0.28, 0.6, 0, 3, 0, F);
    for(let i = 0; i < 4; i++){ const a = i * 1.7 + 0.4; M(g, "cyl", "#5f8a3a", C(a) * 0.6, 1.72 - (i % 2) * 0.15, S(a) * 0.5, 0.012, 0.9 + (i % 2) * 0.3, 0.012, 0, 0, 0, { ns: 1 }); } g.scale.setScalar(s); return g; },
  bananas(p, s){ const g = G(p); for(let i = 0; i < 6; i++){ const l = G(g); l.rotation.y = i * 1.05; M(l, "sph", i % 2 ? "#4fbe5e" : "#3fae55", 0.26, 0.3, 0, 0.36, 0.035, 0.13, 0, 0, 0.75); } g.scale.setScalar(s); return g; },
  bambukas(p, s){ const g = G(p); for(let i = 0; i < 6; i++){ const x = C(i * 2.3) * 0.16 * (1 + i % 2), z = S(i * 2.3) * 0.16 * (1 + i % 2), h = 1.3 + (i % 3) * 0.3; M(g, "cylB", i % 2 ? "#8fc24e" : "#7ab342", x, 0, z, 0.03, h, 0.03, 0, 0, (i % 3 - 1) * 0.05); M(g, "ico0", "#6fb648", x, h, z, 0.2, 0.12, 0.2, 0, i, 0, F); M(g, "ico0", "#82c654", x + 0.1, h * 0.7, z, 0.13, 0.07, 0.13, 0, i, 0, F); } g.scale.setScalar(s); return g; },
  magnolija(p, s){ const g = G(p); M(g, "tap", "#7a5a3c", 0, 0, 0, 0.1, 0.8, 0.1); M(g, "ico", "#3f9a55", 0, 1.2, 0, 0.62, 0.56, 0.62, 0, 0, 0, F); M(g, "ico", "#4aa860", 0.36, 0.95, 0.1, 0.38, 0.34, 0.38, 0, 1, 0, F); for(let i = 0; i < 8; i++){ const a = i * 0.8, b = 0.3 + (i % 3) * 0.5; M(g, "ico0", i % 2 ? "#ffd1e6" : "#ff9fc6", C(a) * S(b + 0.6) * 0.62, 1.2 + C(b + 0.6) * 0.5, S(a) * S(b + 0.6) * 0.62, 0.08); } g.scale.setScalar(s); return g; },
  eukaliptas(p, s){ const g = G(p); M(g, "tap", "#d9d2c0", 0, 0, 0, 0.09, 1.5, 0.09, 0, 0, 0.05); M(g, "cylB", "#d9d2c0", 0.04, 1.2, 0, 0.04, 0.6, 0.04, 0, 0, -0.7); M(g, "cylB", "#d9d2c0", -0.02, 1.25, 0, 0.04, 0.55, 0.04, 0, 0, 0.75);
    M(g, "ico", "#7fa67a", 0, 1.95, 0, 0.5, 0.3, 0.5, 0, 0, 0, F); M(g, "ico", "#8fb488", 0.52, 1.7, 0, 0.36, 0.24, 0.36, 0, 1, 0, F); M(g, "ico", "#74996f", -0.5, 1.72, 0.05, 0.38, 0.24, 0.38, 0, 2, 0, F); g.scale.setScalar(s); return g; },
  akacija(p, s){ const g = G(p), tr = "#7a5232"; M(g, "tap", tr, 0.06, 0, 0, 0.12, 1.25, 0.12, 0, 0, -0.12); for(const [dx, dz, rz, rx] of [[0.42, 0, -0.75, 0], [-0.3, 0.15, 0.7, 0.2], [0.05, -0.3, 0.1, -0.7]]) M(g, "cylB", tr, 0.12 + dx * 0.2, 1.05, dz * 0.2, 0.05, 0.8, 0.05, rx, 0, rz);
    for(const [cx, cy, cz, rx, rz] of [[0.15, 1.92, 0, 1.25, 1.0], [0.75, 1.78, 0.1, 0.75, 0.62], [-0.55, 1.74, 0.15, 0.7, 0.6], [0.1, 1.8, -0.55, 0.65, 0.5]]){ M(g, "ico", "#8fae45", cx, cy, cz, rx, 0.2, rz, 0, 0, 0, F); M(g, "ico", "#789a38", cx, cy - 0.07, cz, rx * 0.92, 0.12, rz * 0.92, 0, 0, 0, { flat: 1, ns: 1 }); } g.scale.setScalar(s); return g; },
  baobabas(p, s){ const g = G(p), tr = "#a9805c"; M(g, "tap", tr, 0, 0, 0, 0.5, 1.5, 0.5); M(g, "sph", tr, 0, 1.5, 0, 0.34); for(let i = 0; i < 6; i++){ const a = i / 6 * PI * 2 + 0.3; M(g, "cylB", tr, C(a) * 0.2, 1.55, S(a) * 0.2, 0.07, 0.7, 0.07, S(a) * 0.8, 0, -C(a) * 0.8); M(g, "ico", "#6f9a3c", C(a) * 0.66, 2.12, S(a) * 0.66, 0.28, 0.17, 0.28, 0, i, 0, F); } g.scale.setScalar(s); return g; },
  kaktusas(p, s){ const g = G(p), c = "#4f9a52"; M(g, "cylB", c, 0, 0, 0, 0.13, 1.1, 0.13); M(g, "sph", c, 0, 1.1, 0, 0.13); for(const k of [-1, 1]){ M(g, "cyl", c, 0.2 * k, 0.5 + (k > 0 ? 0.12 : 0), 0, 0.075, 0.3, 0.075, 0, 0, PI / 2); M(g, "cylB", c, 0.33 * k, 0.5 + (k > 0 ? 0.12 : 0), 0, 0.08, 0.42, 0.08); M(g, "sph", c, 0.33 * k, 0.92 + (k > 0 ? 0.12 : 0), 0, 0.08); } g.scale.setScalar(s); return g; },
  agava(p, s){ const g = G(p); for(let i = 0; i < 7; i++){ const l = G(g); l.rotation.y = i * 0.9; M(l, "cone4", i % 2 ? "#6fa88a" : "#5f9a7c", 0.02, 0, 0, 0.07, 0.5, 0.03, 0, 0, -0.7 - (i % 2) * 0.3, F); } g.scale.setScalar(s); return g; },
  saksaulas(p, s){ const g = G(p), c = "#9a8a6a"; for(let i = 0; i < 5; i++) M(g, "cylB", c, 0, 0, 0, 0.03, 0.5 + (i % 2) * 0.2, 0.03, S(i * 1.3) * 0.7, 0, C(i * 1.3) * 0.7); M(g, "ico0", "#a9b07a", 0.18, 0.46, 0.05, 0.17, 0.12, 0.17, 0, 0, 0, F); M(g, "ico0", "#9aa56c", -0.2, 0.42, -0.08, 0.16, 0.11, 0.16, 0, 1, 0, F); M(g, "ico0", "#a9b07a", 0, 0.56, 0.14, 0.14, 0.1, 0.14, 0, 2, 0, F); g.scale.setScalar(s); return g; },
  zolynas(p, s, o){ const g = G(p), c = (o && o.c) || ["#d9b040", "#c79a30"]; for(let i = 0; i < 5; i++) M(g, "cone5", c[i % 2], (i - 2) * 0.05, 0, (i % 2) * 0.05, 0.035, 0.3 + (i % 3) * 0.08, 0.035, 0, 0, (i - 2) * -0.16, { ns: 1 }); g.scale.setScalar(s); return g; },
  nendres(p, s){ const g = G(p); for(let i = 0; i < 5; i++){ const x = (i - 2) * 0.08, z = (i % 2) * 0.07; M(g, "cylB", "#7fa84a", x, 0, z, 0.012, 0.55 + (i % 3) * 0.1, 0.012, 0, 0, (i - 2) * -0.05, { ns: 1 }); M(g, "cyl", "#7a5232", x - (i - 2) * 0.03, 0.56 + (i % 3) * 0.1, z, 0.028, 0.15, 0.028, 0, 0, (i - 2) * -0.05); } g.scale.setScalar(s); return g; },
  geles(p, s, o){ const g = G(p), c = (o && o.c) || ["#ff6f91", "#ffd23f", "#ffffff", "#b784f7"]; for(let i = 0; i < 4; i++){ const x = C(i * 1.7) * 0.13, z = S(i * 1.7) * 0.13; M(g, "cylB", "#5fa648", x, 0, z, 0.01, 0.14, 0.01, 0, 0, 0, { ns: 1 }); M(g, "ico0", c[i % c.length], x, 0.16, z, 0.045, 0.045, 0.045, 0, 0, 0, { ns: 1 }); } g.scale.setScalar(s); return g; },
  grybas(p, s){ const g = G(p); M(g, "cylB", "#f6efe0", 0, 0, 0, 0.035, 0.12, 0.035); M(g, "dome", "#e5484d", 0, 0.1, 0, 0.1, 0.08, 0.1); g.scale.setScalar(s); return g; },
  rastas(p, s){ const g = G(p); M(g, "cyl", "#7a5a3c", 0, 0.1, 0, 0.1, 0.9, 0.1, 0, 0, PI / 2); M(g, "cyl", "#d9b98a", 0.451, 0.1, 0, 0.085, 0.01, 0.085, 0, 0, PI / 2); M(g, "ico0", "#6aa65a", -0.1, 0.19, 0, 0.12, 0.04, 0.09, 0, 0, 0, F); g.scale.setScalar(s); return g; },
  akmuo(p, s, o){ const g = G(p); M(g, "dode", (o && o.c) || "#b9a48a", 0, 0.14, 0, 0.36, 0.22, 0.28, 0, 0, 0, F); g.scale.setScalar(s); return g; },
  ledas(p, s){ const g = G(p); M(g, "ico0", "#dff1fb", 0, 0.3, 0, 0.42, 0.6, 0.36, 0.2, 0.4, 0.1, { flat: 1, r: 0.3 }); M(g, "ico0", "#bfe2f6", 0.3, 0.16, 0.1, 0.26, 0.34, 0.24, 0, 1, 0.3, { flat: 1, r: 0.3 }); M(g, "ico0", "#ffffff", -0.28, 0.14, -0.06, 0.24, 0.28, 0.22, 0.3, 2, 0, { flat: 1, r: 0.3 }); g.scale.setScalar(s); return g; },
  termitynas(p, s){ const g = G(p), c = "#b8623a"; M(g, "cone", c, 0, 0, 0, 0.3, 0.95, 0.3, 0, 0, 0, F); M(g, "cone", c, 0.2, 0, 0.08, 0.18, 0.6, 0.18, 0, 0, 0, F); M(g, "cone", c, -0.18, 0, -0.05, 0.15, 0.45, 0.15, 0, 0, 0, F); g.scale.setScalar(s); return g; },
  kopa(p, s, o){ const g = G(p); M(g, "sph", (o && o.c) || "#f3d684", 0, -0.05, 0, 1.1, 0.34, 0.7, 0, 0.4, 0, { r: 1 }); g.scale.setScalar(s); return g; },
  kupstas(p, s, o){ const g = G(p); M(g, "sph", (o && o.c) || "#8f9a5a", 0, 0, 0, 0.3, 0.09, 0.24, 0, 0, 0, { ns: 1, r: 1 }); g.scale.setScalar(s); return g; }
};

/* ---------- gyvūnai ---------- */
function keturkojis(o){   /* žiūri +x kryptimi */
  const g = G(), b = G(g), L = o.L || 0.9, H = o.H || 0.4, Wd = o.W || 0.32, leg = o.leg || 0.45, c = o.c, c2 = o.c2 || c, lr = o.legR || 0.05, dk = o.dk || "#3a2a20";
  b.position.y = leg; M(b, "sph", c, 0, H / 2, 0, L / 2, H / 2, Wd / 2); if(o.c3) M(b, "sph", o.c3, 0, H * 0.36, 0, L * 0.42, H * 0.36, Wd * 0.47);
  const legs = []; for(const [fx, fz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]){ const lg = G(b, fx * L * 0.3, H * 0.35, fz * Wd * 0.26); M(lg, "cylT", c2, 0, 0, 0, lr, leg + H * 0.35, lr); M(lg, "cyl", dk, 0, -(leg + H * 0.35) + 0.035, 0, lr * 0.95, 0.07, lr * 0.95); legs.push(lg); }
  const nl = o.neck == null ? 0.3 : o.neck, na = o.neckA == null ? 0.7 : o.neckA, neck = G(b, L * 0.36, H * 0.62, 0); neck.rotation.z = -na; if(nl > 0.02) M(neck, "tap", c, 0, -0.05, 0, o.neckR || 0.09, nl + 0.08, o.neckR || 0.09);
  const head = G(neck, 0, nl, 0), hs = o.head || 0.14; head.rotation.z = na - (o.headA || 0); M(head, "sph", o.hc || c, hs * 0.45, 0, 0, hs, hs * 0.68, hs * 0.66); M(head, "sph", o.sc || c2, hs * 1.25, -hs * 0.12, 0, hs * 0.55, hs * 0.42, hs * 0.44); M(head, "sph", dk, hs * 1.75, -hs * 0.08, 0, hs * 0.14);
  for(const k of [-1, 1]){ M(head, "sph", "#1f1a16", hs * 0.75, hs * 0.22, k * hs * 0.5, hs * 0.13); const e = M(head, "sph", o.ec || c, -hs * 0.1, hs * 0.62, k * hs * 0.5, hs * (o.ear || 0.3), hs * (o.ear || 0.3) * 1.4, hs * 0.12, k * 0.5, 0, 0.3); e.castShadow = false; }
  if(o.ragai === "elnio" || o.ragai === "briedzio") for(const k of [-1, 1]){ const r = G(head, 0, hs * 0.6, k * hs * 0.3); r.rotation.x = k * 0.45; const rc = o.rc || "#d9c8a6"; M(r, "cylB", rc, 0, 0, 0, 0.018, hs * 2.6, 0.018, 0, 0, 0.35); if(o.ragai === "elnio"){ M(r, "cylB", rc, -hs * 0.35, hs * 1.0, 0, 0.014, hs * 1.3, 0.014, 0, 0, -0.5); M(r, "cylB", rc, -hs * 0.7, hs * 2.0, 0, 0.014, hs * 1.0, 0.014, 0, 0, -0.9); M(r, "cylB", rc, -hs * 0.1, hs * 0.3, 0, 0.012, hs * 0.9, 0.012, 0, 0, -1.2); } else M(r, "sph", rc, -hs * 0.9, hs * 2.3, 0, hs * 0.9, hs * 0.5, hs * 0.1, 0, 0, 0.4); }
  if(o.ragai === "ragai") for(const k of [-1, 1]) M(head, "torH", o.rc || "#5a4a3a", -hs * 0.15, hs * 0.75, k * hs * 0.36, hs * (o.rs || 0.9), hs * (o.rs || 0.9), hs * 1.3, 0, 0, 0.6);
  if(o.ragai === "trumpi") for(const k of [-1, 1]) M(head, "cone5", o.rc || "#3a3028", 0, hs * 0.55, k * hs * 0.3, hs * 0.14, hs * 1.3, hs * 0.14, k * 0.25, 0, 0.3);
  if(o.kupros) for(let i = 0; i < o.kupros; i++) M(b, "sph", c, o.kupros === 1 ? 0 : (i - 0.5) * L * 0.44, H * 0.95, 0, L * 0.2, H * 0.48, Wd * 0.36);
  if(o.kupra) M(b, "sph", o.kc || c, L * 0.2, H * 0.85, 0, L * 0.34, H * 0.55, Wd * 0.5);
  if(o.karciai) M(neck, "boxC", o.kc || dk, -(o.neckR || 0.09) * 0.9, nl * 0.5, 0, 0.05, nl * 1.1, 0.05);
  if(o.demes) for(let i = 0; i < 9; i++) for(const k of [-1, 1]) M(b, "sph", o.demes, (i % 5 - 2) * L * 0.17 + (i > 4 ? 0.06 : 0), H * (0.42 + (i > 4 ? 0.26 : -0.02)), k * Wd * 0.46, 0.085, 0.075, 0.03, 0, 0, 0, { ns: 1 });
  if(o.dryziai) for(let i = 0; i < 6; i++) M(b, "tor", o.dryziai, (i - 2.5) * L * 0.14, H * 0.5, 0, H * 0.5 * Math.sqrt(1 - ((i - 2.5) * 0.28) ** 2) * 0.97, H * 0.5 * Math.sqrt(1 - ((i - 2.5) * 0.28) ** 2) * 0.99, 0.09, 0, PI / 2, 0, { ns: 1 });
  if(o.straublys){ const st = G(head, hs * 1.5, -hs * 0.15, 0); st.rotation.z = -1.25; M(st, "tap", c, 0, 0, 0, hs * 0.3, hs * 2.6, hs * 0.3); for(const k of [-1, 1]){ M(head, "cone5", "#fff8e6", hs * 1.3, -hs * 0.45, k * hs * 0.42, hs * 0.1, hs * 1.3, hs * 0.1, 0, 0, -1.9); M(head, "sph", c, -hs * 0.1, hs * 0.1, k * hs * 0.75, hs * 0.2, hs * 0.85, hs * 0.75, 0, k * 0.5, 0); } g.userData.st = st; }
  const tail = G(b, -L * 0.48, H * 0.6, 0); tail.rotation.z = o.uodA == null ? 0.9 : o.uodA; const tl = o.uod == null ? 0.25 : o.uod; if(tl) M(tail, "cylT", o.uc || c, 0, 0, 0, o.uodR || 0.025, tl, o.uodR || 0.025); if(o.uodG) M(tail, "sph", o.uodG, 0, -tl, 0, 0.05, 0.09, 0.05);
  g.userData.rig = { legs, neck, head, tail, na, b }; g.scale.setScalar(o.s || 1); return g; }
const GYV = {
  elnias: () => keturkojis({ c: "#8a7460", c2: "#6a5848", c3: "#e9e2d6", L: 0.85, H: 0.36, leg: 0.48, neck: 0.3, head: 0.13, ragai: "elnio", uod: 0.1, sc: "#3a302a" }),
  briedis: () => keturkojis({ c: "#5a4232", c2: "#b8a48a", L: 1.0, H: 0.46, leg: 0.68, neck: 0.3, head: 0.17, ragai: "briedzio", uod: 0.08, kupra: 1, s: 1.05 }),
  lokys: () => keturkojis({ c: "#7a5234", c2: "#6a4428", L: 0.95, H: 0.52, W: 0.46, leg: 0.3, legR: 0.085, neck: 0.1, neckR: 0.16, neckA: 1.2, head: 0.19, ear: 0.28, uod: 0.05, sc: "#b88a5a" }),
  baltLokys: () => keturkojis({ c: "#fbfbf4", c2: "#f0f0e6", L: 1.05, H: 0.5, W: 0.44, leg: 0.32, legR: 0.085, neck: 0.22, neckR: 0.15, neckA: 1.15, head: 0.17, ear: 0.2, uod: 0.05, dk: "#2a2a2a", sc: "#f0f0e6", s: 1.1 }),
  lape: () => keturkojis({ c: "#e8792e", c2: "#3a2a20", c3: "#fff3e0", L: 0.55, H: 0.2, W: 0.18, leg: 0.2, legR: 0.03, neck: 0.1, head: 0.1, ear: 0.45, uod: 0.32, uodR: 0.06, uodG: "#ffffff", uodA: 1.3, sc: "#fff3e0" }),
  poliarLape: () => keturkojis({ c: "#f6f6f2", c2: "#e2e2dc", L: 0.5, H: 0.2, W: 0.18, leg: 0.18, legR: 0.03, neck: 0.1, head: 0.1, ear: 0.36, uod: 0.3, uodR: 0.065, uodA: 1.3, dk: "#2a2a2a" }),
  stirna: () => keturkojis({ c: "#b8803e", c2: "#9a6a34", c3: "#f4e6cc", L: 0.7, H: 0.3, W: 0.24, leg: 0.42, legR: 0.035, neck: 0.3, neckR: 0.065, head: 0.11, ear: 0.5, ragai: "trumpi", rc: "#d9c8a6", uod: 0.07, uodG: "#ffffff" }),
  sernas: () => keturkojis({ c: "#5a4a40", c2: "#3a302a", L: 0.75, H: 0.4, W: 0.34, leg: 0.22, legR: 0.045, neck: 0.04, neckR: 0.15, neckA: 1.35, head: 0.17, ear: 0.3, uod: 0.12, sc: "#7a6a5a" }),
  arklys: o => keturkojis(Object.assign({ c: "#9a5a30", c2: "#7a4424", L: 0.95, H: 0.4, W: 0.32, leg: 0.5, legR: 0.045, neck: 0.42, neckR: 0.1, head: 0.14, ear: 0.3, karciai: 1, kc: "#3a2418", uod: 0.4, uodR: 0.04, uc: "#3a2418", uodA: 0.5 }, o || {})),
  bizonas: () => keturkojis({ c: "#5a3c26", c2: "#3a2618", L: 1.05, H: 0.5, W: 0.42, leg: 0.34, legR: 0.06, neck: 0.08, neckR: 0.2, neckA: 1.45, head: 0.2, ear: 0.2, kupra: 1, kc: "#3f2a1a", ragai: "trumpi", rc: "#e6dcc6", uod: 0.25, uodG: "#2a1a10", s: 1.1 }),
  kupranugaris: o => keturkojis({ c: "#d9aa6a", c2: "#c2935a", L: 1.0, H: 0.42, W: 0.34, leg: 0.6, legR: 0.045, neck: 0.55, neckR: 0.08, neckA: 0.45, head: 0.13, ear: 0.2, kupros: o || 1, uod: 0.28, uodG: "#a67c48", s: 1.1 }),
  zirafa: () => keturkojis({ c: "#f4c766", c2: "#f4c766", L: 1.0, H: 0.5, W: 0.38, leg: 0.95, legR: 0.055, neck: 1.25, neckR: 0.13, neckA: 0.35, head: 0.15, ear: 0.3, ragai: "trumpi", rc: "#a8662c", demes: "#a8662c", karciai: 1, kc: "#a8662c", uod: 0.5, uodG: "#4a3020", dk: "#4a3020", sc: "#f8e2b0" }),
  zebras: () => keturkojis({ c: "#fbfbf6", c2: "#fbfbf6", L: 0.9, H: 0.4, W: 0.32, leg: 0.46, legR: 0.045, neck: 0.36, neckR: 0.1, head: 0.14, ear: 0.3, dryziai: "#2a2a2a", karciai: 1, kc: "#2a2a2a", uod: 0.34, uodG: "#2a2a2a", sc: "#3a3a3a", dk: "#2a2a2a" }),
  dramblys: () => keturkojis({ c: "#9a9aa2", c2: "#86868e", L: 1.2, H: 0.75, W: 0.6, leg: 0.48, legR: 0.11, neck: 0.1, neckR: 0.24, neckA: 1.4, head: 0.27, ear: 0.01, straublys: 1, uod: 0.4, uodG: "#5a5a60", dk: "#6a6a70", s: 1.15 }),
  lama: () => keturkojis({ c: "#f4ead6", c2: "#e2d4b8", L: 0.8, H: 0.42, W: 0.32, leg: 0.42, legR: 0.045, neck: 0.55, neckR: 0.09, neckA: 0.15, head: 0.12, ear: 0.4, uod: 0.1, uodR: 0.05, sc: "#c9b596" }),
  jakas: () => keturkojis({ c: "#3a2c24", c2: "#2a1e18", c3: "#4a3a30", L: 1.0, H: 0.55, W: 0.44, leg: 0.26, legR: 0.07, neck: 0.06, neckR: 0.2, neckA: 1.45, head: 0.19, ear: 0.2, kupra: 1, ragai: "ragai", rc: "#e6dcc6", rs: 1.0, uod: 0.4, uodR: 0.07, sc: "#6a5a4e", s: 1.05 }),
  ozka: () => keturkojis({ c: "#b89a74", c2: "#8a7252", c3: "#f0e6d2", L: 0.65, H: 0.3, W: 0.24, leg: 0.32, legR: 0.035, neck: 0.2, neckR: 0.07, head: 0.11, ear: 0.36, ragai: "ragai", rc: "#5a4a3a", rs: 1.1, uod: 0.08, uodA: 2.2 }),
  antilope: () => keturkojis({ c: "#d9a86a", c2: "#f4ead6", c3: "#fbf3e2", L: 0.75, H: 0.32, W: 0.25, leg: 0.48, legR: 0.033, neck: 0.32, neckR: 0.065, head: 0.11, ear: 0.4, ragai: "trumpi", rc: "#3a3028", uod: 0.12 })
};
function pingvinas(){ const g = G(), b = G(g); M(b, "sph", "#23262f", 0, 0.3, 0, 0.17, 0.3, 0.16); M(b, "sph", "#ffffff", 0.045, 0.27, 0, 0.14, 0.25, 0.13); M(b, "sph", "#23262f", 0, 0.62, 0, 0.12); M(b, "sph", "#ffd76a", 0.03, 0.56, 0, 0.1, 0.05, 0.1); M(b, "cone5", "#f29a1f", 0.1, 0.62, 0, 0.035, 0.12, 0.035, 0, 0, -PI / 2);
  for(const k of [-1, 1]){ M(b, "sph", "#ffffff", 0.09, 0.66, k * 0.05, 0.022); M(b, "sph", "#111", 0.105, 0.66, k * 0.05, 0.012); M(b, "sph", "#23262f", 0, 0.34, k * 0.17, 0.05, 0.2, 0.03, k * 0.25, 0, 0); M(b, "sph", "#f29a1f", 0.05, 0.02, k * 0.07, 0.08, 0.025, 0.05); } g.userData.b = b; return g; }
function ruonis(){ const g = G(); M(g, "sph", "#8a94a2", 0, 0.14, 0, 0.42, 0.15, 0.18); const h = G(g, 0.34, 0.2, 0); M(h, "sph", "#8a94a2", 0.05, 0.05, 0, 0.14, 0.12, 0.12); M(h, "sph", "#a8b0bc", 0.16, 0.02, 0, 0.07, 0.06, 0.07); M(h, "sph", "#222", 0.22, 0.03, 0, 0.02); for(const k of [-1, 1]){ M(h, "sph", "#111", 0.13, 0.1, k * 0.07, 0.018); M(g, "sph", "#7a8492", 0.12, 0.05, k * 0.2, 0.12, 0.03, 0.07, 0, k * 0.5, 0); M(g, "sph", "#7a8492", -0.44, 0.08, k * 0.07, 0.1, 0.03, 0.06, 0, -k * 0.4, 0); } g.userData.h = h; return g; }
function kengura(){ const g = G(), b = G(g, 0, 0.42, 0), c = "#c98f5a", c2 = "#e6c79c"; b.rotation.z = 0.55; M(b, "sph", c, 0, 0, 0, 0.36, 0.22, 0.2); M(b, "sph", c2, 0.03, -0.06, 0, 0.3, 0.16, 0.16);
  const h = G(b, 0.4, 0.1, 0); h.rotation.z = -0.55; M(h, "sph", c, 0.03, 0.06, 0, 0.12, 0.09, 0.085); M(h, "sph", c2, 0.13, 0.03, 0, 0.06, 0.045, 0.05); M(h, "sph", "#222", 0.185, 0.035, 0, 0.016);
  for(const k of [-1, 1]){ M(h, "sph", "#111", 0.09, 0.1, k * 0.06, 0.015); M(h, "sph", c, -0.03, 0.2, k * 0.05, 0.035, 0.1, 0.02); M(b, "cylT", c, 0.26, -0.02, k * 0.13, 0.025, 0.2, 0.025, 0, 0, -1.0); M(g, "sph", c, -0.05, 0.3, k * 0.15, 0.2, 0.11, 0.07, 0, 0, -0.5); M(g, "sph", c, 0.08, 0.04, k * 0.15, 0.2, 0.04, 0.06); }
  const t = G(g, -0.26, 0.34, 0); t.rotation.z = 1.9; M(t, "cylT", c, 0, 0, 0, 0.07, 0.62, 0.07); g.userData.b = b; return g; }
function bezdzione(){ const g = G(), c = "#7a5232", c2 = "#e6c79c"; M(g, "sph", c, 0, 0.2, 0, 0.14, 0.18, 0.13); const h = G(g, 0.02, 0.44, 0); M(h, "sph", c, 0, 0, 0, 0.12); M(h, "sph", c2, 0.06, -0.01, 0, 0.085, 0.085, 0.09);
  for(const k of [-1, 1]){ M(h, "sph", "#111", 0.13, 0.02, k * 0.04, 0.015); M(h, "sph", c2, 0, 0.02, k * 0.12, 0.02, 0.045, 0.04); M(g, "cylT", c, 0.05, 0.3, k * 0.13, 0.03, 0.26, 0.03, 0, 0, -0.5 * k); M(g, "sph", c, 0.1, 0.05, k * 0.1, 0.1, 0.04, 0.05); }
  const t = M(g, "torH", c, -0.2, 0.2, 0, 0.14, 0.14, 0.14, 0, 0, 2.2); g.userData.h = h; return g; }
function papuga(c1, c2){ const g = G(); M(g, "sph", c1, 0, 0.12, 0, 0.07, 0.11, 0.065); M(g, "sph", c1, 0.02, 0.25, 0, 0.06); M(g, "cone5", "#ffd23f", 0.07, 0.24, 0, 0.025, 0.06, 0.025, 0, 0, -2.0); M(g, "sph", c2, -0.03, 0.12, 0.06, 0.035, 0.09, 0.02); M(g, "sph", c2, -0.03, 0.12, -0.06, 0.035, 0.09, 0.02); M(g, "boxC", c2, -0.07, -0.02, 0, 0.03, 0.2, 0.05, 0, 0, -0.3); for(const k of [-1, 1]){ M(g, "sph", "#fff", 0.055, 0.27, k * 0.035, 0.016); M(g, "sph", "#111", 0.065, 0.27, k * 0.038, 0.009); } return g; }
function paukstis(c){ const g = G(), w = []; M(g, "sph", c, 0, 0, 0, 0.11, 0.045, 0.05, 0, 0, 0, { ns: 1 }); for(const k of [-1, 1]){ const s = G(g, 0, 0.01, k * 0.03); M(s, "boxC", c, 0, 0, k * 0.13, 0.09, 0.012, 0.26, 0, 0, 0, { ns: 1 }); w.push(s); } g.userData.w = w; return g; }

/* ---------- pastatai ir kiti daiktai ---------- */
function namas(p, x, z, w, h, d, c, st, o){ const g = G(p, x, 0, z); M(g, "box", c, 0, 0, 0, w, h, d); if(st === "plokscias") M(g, "box", (o && o.sc) || "#e9e2d2", 0, h, 0, w * 1.06, 0.05, d * 1.06); else if(st === "kupolas") M(g, "dome", (o && o.sc) || "#ffffff", 0, h, 0, w * 0.5, w * 0.42, d * 0.5); else { const r = M(g, "cone4", (o && o.sc) || "#c8553a", 0, h, 0, w * 0.82, h * 0.5 + 0.12, d * 0.82, 0, PI / 4, 0, F); }
  const lc = (o && o.lc) || "#7fd0f0"; const n = Math.max(1, Math.round(h / 0.3)); for(let i = 0; i < n; i++) for(const k of [-1, 1]) M(g, "boxC", lc, k * w * 0.22, 0.2 + i * 0.3, d / 2 + 0.005, w * 0.2, 0.13, 0.012, 0, 0, 0, { r: 0.3, ns: 1 }); return g; }

/* ---------- salos statyba ---------- */
const SIENA = { x0: -1.55 };
const krantas = z => SIENA.x0 + 0.28 * S(1.4 * z + 0.5);
const UPE = [[-0.9, -3.1], [-1.5, -1.9], [-1.75, -0.9], [-1.5, 0.1], [-2.1, 1.2], [-2.45, 2.15], [-2.7, 2.9]];
function atstIkiLauztes(x, z, P){ let m = 1e9; for(let i = 0; i < P.length - 1; i++){ const ax = P[i][0], az = P[i][1], bx = P[i + 1][0] - ax, bz = P[i + 1][1] - az, u = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz))); m = Math.min(m, Math.hypot(x - ax - bx * u, z - az - bz * u)); } return m; }
function juosta(P, w){ const L = [], R = []; for(let i = 0; i < P.length; i++){ const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz), ww = w * (1 + 0.18 * S(i * 1.9)); L.push([P[i][0] - dz / n * ww / 2, P[i][1] + dx / n * ww / 2]); R.push([P[i][0] + dz / n * ww / 2, P[i][1] - dx / n * ww / 2]); } return L.concat(R.reverse()); }
function tankink(P, k){ const o = []; for(let i = 0; i < P.length - 1; i++) for(let j = 0; j < k; j++){ const u = j / k, p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)]; o.push([0, 1].map(d => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u * u + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * u * u * u))); } o.push(P[P.length - 1]); return o; }
const AIKSTE = { x: 0.65, z: 1.05, rx: 1.8, rz: 1.2 };   /* kapsulės, piloto ir stovyklos vieta – visada laisva */
const VIETA = { kapsule: [1.55, 0.95], pilotas: [0.6, 1.5], stovykla: [-0.45, 0.8] };
const ATK = [[0.25, -0.8, 2.7, -0.8], [-2.9, 0.95, -1.35, 1.35], [-1.0, -1.75, 1.0, -1.75], [-2.8, -0.75, -0.7, -0.5], [2.45, -0.2, 3.3, 0.9]];

function sala(kr, zem, lat){
  const [zona, mod] = kr.split(":"), Z = ZONOS[zona] || ZONOS.misrieji, rnd = rng(hash(kr + "|" + zem) || 7), R = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
  const g = G(), top = G(g, 0, 0.34, 0), anim = [], sway = [], uzimta = [];
  /* pagrindas */
  const r1 = ring(3.55, 0.06, 1); M(g, slab(r1, 0.34), mat(Z.zem[0], { r: 0.95 }), 0, 0, 0); M(g, slab(ring(3.44, 0.06, 1), 0.72), mat(Z.zem[1], { r: 1, flat: 1 }), 0, -0.7, 0); M(g, slab(ring(3.0, 0.08, 2), 0.8), mat(Z.zem[2], { r: 1, flat: 1 }), 0, -1.45, 0); M(g, slab(ring(2.2, 0.12, 3), 0.8), mat(Z.zem[3], { r: 1, flat: 1 }), 0.1, -2.2, 0);
  for(let i = 0; i < 7; i++){ const a = i * 0.9 + 0.3, d = 0.4 + (i % 3) * 0.55; M(g, "cone", i % 2 ? Z.zem[3] : Z.zem[2], C(a) * d * 1.4, -1.5 - (i % 2) * 0.35, S(a) * d, 0.42 - (i % 3) * 0.08, -(1.2 + (i % 2) * 0.7), 0.42 - (i % 3) * 0.08, 0, 0, 0, { flat: 1, ds: 1 }); }
  if(zona === "arktines-dykumos") for(let i = 0; i < 9; i++){ const a = i * 0.7; M(g, "cone5", "#d9eefb", C(a) * 3.2 * RX * (0.8 + (i % 3) * 0.06), -0.66, S(a) * 3.2 * RZ * (0.8 + (i % 3) * 0.06), 0.09, -(0.5 + (i % 3) * 0.3), 0.09, 0, 0, 0, { flat: 1, ds: 1, r: 0.2 }); }
  /* priedų užimtos sritys */
  const jura = mod === "pakrante", upe = mod === "upe", ezeras = mod === "ezeras" || mod === "oaze", EZ = { x: -2.0, z: 0.3, rx: mod === "oaze" ? 0.8 : 1.05, rz: mod === "oaze" ? 0.6 : 0.78 }, UP = upe ? tankink(UPE, 4) : null;
  const vanduo = (x, z, pl) => (jura && x < krantas(z) + (pl || 0)) || (upe && atstIkiLauztes(x, z, UP) < 0.42 + (pl || 0)) || (ezeras && ((x - EZ.x) / (EZ.rx + (pl || 0))) ** 2 + ((z - EZ.z) / (EZ.rz + (pl || 0))) ** 2 < 1);
  const aikste = (x, z) => ((x - AIKSTE.x) / AIKSTE.rx) ** 2 + ((z - AIKSTE.z) / AIKSTE.rz) ** 2 < 1;
  const kalnuJuosta = mod === "kalnai" || mod === "ugnikalnis" || zona === "kalnai", miestas = mod === "miestas";
  const laisva = (x, z, r) => viduje(x, z, 0.9 - (r || 0) * 0.12) && !aikste(x, z) && !vanduo(x, z, 0.12 + (r || 0) * 0.5) && !(kalnuJuosta && z < (zona === "kalnai" ? -0.45 : -1.15)) && !(miestas && x > 0.2 && z < -0.95) && uzimta.every(u => Math.hypot(x - u[0], z - u[1]) > u[2] + (r || 0));
  /* gyvūnų takai: laisvos atkarpos */
  const takai = ATK.filter(a => [0, 0.25, 0.5, 0.75, 1].every(u => laisva(a[0] + (a[2] - a[0]) * u, a[1] + (a[3] - a[1]) * u, 0.1)));
  const takoSritis = []; let takoNr = 0;
  function takas(){ const a = takai[takoNr++]; if(!a) return null; for(let u = 0; u <= 1.001; u += 0.2) uzimta.push([a[0] + (a[2] - a[0]) * u, a[1] + (a[3] - a[1]) * u, 0.3]); return a; }
  /* gyvūnas vaikšto atkarpa pirmyn–atgal, galuose stabteli ir pasiganio */
  function vaiksto(gy, a, o){ o = o || {}; if(!a) return false; top.add(gy); const rig = gy.userData.rig, len = Math.hypot(a[2] - a[0], a[3] - a[1]), v = o.v || 0.35, tw = len / v, tp = o.p == null ? 2.6 : o.p, per = 2 * (tw + tp), f0 = rnd() * per, kr0 = Math.atan2(-(a[3] - a[1]), a[2] - a[0]);
    anim.push(t => { const f = (t + f0) % per, pus = f >= per / 2, ff = pus ? f - per / 2 : f, eina = ff < tw, u = eina ? ff / tw : 1, uu = pus ? 1 - u : u; gy.position.set(a[0] + (a[2] - a[0]) * uu, o.suolis && eina ? Math.abs(S(t * 7)) * 0.22 : 0, a[1] + (a[3] - a[1]) * uu);
      const suk = eina ? 0 : Math.min(1, Math.max(0, (ff - tw - tp + 0.6) / 0.6)); gy.rotation.y = kr0 + (pus ? PI : 0) + suk * PI;
      if(rig){ rig.legs.forEach((l, i) => l.rotation.z = eina ? S(t * 7 + (i % 3 ? PI : 0)) * 0.5 : 0); rig.neck.rotation.z = -rig.na - (eina || o.neganyk ? S(t * 2) * 0.04 : Math.min(1, (ff - tw) / 0.5, (tw + tp - 0.6 - ff) / 0.5 > 0 ? 1 : 0) * (o.gan == null ? 0.9 : o.gan) * (0.85 + S(t * 5) * 0.08)); rig.tail.rotation.x = S(t * 3) * 0.3; }
      else if(gy.userData.b){ gy.userData.b.rotation.x = eina ? S(t * 9) * 0.16 : 0; } }); return true; }
  function stovi(gy, x, z, ry, o){ top.add(gy); gy.position.set(x, 0, z); gy.rotation.y = ry || 0; uzimta.push([x, z, 0.45]); const rig = gy.userData.rig, f0 = rnd() * 9; if(rig) anim.push(t => { rig.neck.rotation.z = -rig.na - (o && o.gan ? (S(t * 0.6 + f0) > 0 ? 0.85 + S(t * 5) * 0.06 : 0) : S(t * 1.3 + f0) * 0.08); rig.head.rotation.y = S(t * 0.8 + f0) * 0.25; rig.tail.rotation.x = S(t * 3 + f0) * 0.35; }); return gy; }
  function rask(r, sal){ for(let i = 0; i < 60; i++){ const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * 3.3, x = C(a) * d * RX, z = S(a) * d * RZ; if(laisva(x, z, r) && (!sal || sal(x, z))) return [x, z]; } return null; }
  /* barstyk(n, kūrėjas, { r: spindulys, s: [nuo, iki], sal: sąlyga, sv: siūbavimas, o: parinktys }) */
  function barstyk(n, f, o){ o = o || {}; let k = 0; for(let i = 0; i < n; i++){ const p = rask(o.r == null ? 0.3 : o.r, o.sal); if(!p) continue; const s = o.s ? R(o.s[0], o.s[1]) : 1, m = (typeof f === "string" ? A[f] : f)(top, s, o.o); m.position.set(p[0], o.y || 0, p[1]); m.rotation.y = rnd() * 6.3; if((o.r == null ? 0.3 : o.r) > 0.05) uzimta.push([p[0], p[1], (o.r == null ? 0.3 : o.r) * 0.9]); if(o.sv) sway.push([m, rnd() * 6, o.sv]); k++; } return k; }
  const gale = (x, z) => z < 0.1 || Math.abs(x) > 2.5, priekyje = (x, z) => z > -0.6;
  const lopas = (x, z, rx, rz, c, y) => M(top, "disk", mat(c, { r: 1 }), x, y || 0.004, z, rx, 0.012, rz, 0, 0, 0, { ns: 1 });
  /* žemės dėmės */
  for(let i = 0; i < 7; i++){ const a = rnd() * 6.3, d = Math.sqrt(rnd()) * 2.6, x = C(a) * d * RX, z = S(a) * d * RZ; lopas(x, z, R(0.7, 1.5), R(0.4, 0.9), Z.lop[i % 3], 0.003 + i * 0.0012).rotation.y = rnd() * 3; }
  lopas(AIKSTE.x, AIKSTE.z + 0.1, 1.5, 0.8, Z.lop[0], 0.014);

  /* ----- priedai ----- */
  const vandC = zona === "arktines-dykumos" || zona === "tundra" ? "#5fa8d8" : zona === "dregnieji" || zona === "savanos" ? "#58b8c8" : "#4fb3e8", vandM = mat(vandC, { r: 0.12, op: 0.92 }), smelis = zona === "arktines-dykumos" ? "#e6f2fb" : zona === "tundra" || zona === "misko-tundra" || zona === "taiga" ? "#c9c2a8" : "#f2dfa6";
  if(jura){
    const zs = []; for(let z = -3.3; z <= 3.31; z += 0.3) zs.push(z);
    const pol = pl => { const ou = ring(3.62, 0.06, 1).filter(p => p[0] < krantas(p[1]) + pl); ou.sort((a, b) => Math.atan2(a[1], -a[0]) - Math.atan2(b[1], -b[0])); const zmin = ou[0][1], zmax = ou[ou.length - 1][1]; const sh = zs.filter(z => z > zmin && z < zmax).reverse().map(z => [krantas(z) + pl, z]); return ou.concat(sh); };
    M(top, slab(pol(0.5), 0.03), mat(smelis, { r: 1 }), 0, 0.001, 0); M(top, slab(pol(0), 0.07), vandM, 0, 0.002, 0).castShadow = false;
    for(let i = 0; i < 4; i++){ const zz = -1.9 + i * 1.25, w = M(top, "sph", new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.8 }), 0, 0.085, zz, 0.05, 0.008, 0.5, 0, 0, 0, { ns: 1 }); anim.push(t => { const f = (t * 0.22 + i * 0.37) % 1; w.position.x = krantas(zz) - 0.85 + f * 0.85; w.material.opacity = S(f * PI) * 0.85; w.scale.z = 0.4 + f * 0.25; }); }
    if(zona === "arktines-dykumos" || zona === "tundra"){ for(let i = 0; i < 4; i++){ const zz = -2.0 + i * 1.3 + R(-0.2, 0.2), xx = krantas(zz) - R(0.5, 1.0); if(!viduje(xx, zz, 0.95)) continue; const f = M(top, "dode", "#ffffff", xx, 0.07, zz, R(0.2, 0.36), 0.07, R(0.16, 0.28), 0, rnd() * 3, 0, { flat: 1, r: 0.3 }); anim.push(t => { f.position.y = 0.07 + S(t * 1.2 + i * 2) * 0.012; f.rotation.z = S(t * 0.9 + i) * 0.04; }); } }
    else { const b = G(top, -2.75, 0.07, 0.6); M(b, "sph", "#c8553a", 0, 0.04, 0, 0.3, 0.08, 0.12); M(b, "cylB", "#7a5232", 0, 0.05, 0, 0.012, 0.5, 0.012); M(b, "cone4", "#ffffff", 0.0, 0.14, 0, 0.2, 0.4, 0.012, 0, 0, 0, F); b.rotation.y = 0.5; anim.push(t => { b.position.y = 0.07 + S(t * 1.4) * 0.015; b.rotation.z = S(t * 1.1) * 0.06; b.position.z = 0.6 + S(t * 0.15) * 0.5; }); }
  }
  if(upe){
    M(top, slab(juosta(UP, 1.05), 0.02), mat(smelis === "#f2dfa6" ? Z.lop[1] : smelis, { r: 1 }), 0, 0.012, 0, 1, 1, 1, 0, 0, 0, { ns: 1 }); M(top, slab(juosta(UP, 0.62), 0.045), vandM, 0, 0.002, 0).castShadow = false;
    const e = UPE[UPE.length - 1], e0 = UPE[UPE.length - 2], kr = Math.atan2(e[0] - e0[0], e[1] - e0[1]); const kr3 = G(top, e[0] * 0.985, 0, e[1] * 0.985); kr3.rotation.y = kr; M(kr3, "boxC", mat("#bfe6fb", { r: 0.2, op: 0.85 }), 0, -1.5, 0.12, 0.62, 3.1, 0.07).castShadow = false;
    for(let i = 0; i < 5; i++){ const p = M(kr3, "boxC", "#ffffff", (i - 2) * 0.11, 0, 0.165, 0.07, 0.3, 0.02, 0, 0, 0, { ns: 1 }); anim.push(t => { const f = (t * 0.7 + i * 0.23) % 1; p.position.y = -f * 3; }); }
    for(let i = 0; i < 5; i++){ const p = M(top, "sph", "#ffffff", 0, 0.052, 0, 0.1, 0.006, 0.035, 0, 0, 0, { ns: 1, op: 0.75 }); anim.push(t => { const f = ((t * 0.07 + i * 0.2) % 1) * (UP.length - 1), k = Math.floor(f), u = f - k, a = UP[k], b = UP[Math.min(UP.length - 1, k + 1)]; p.position.set(a[0] + (b[0] - a[0]) * u + (i % 2 ? 0.1 : -0.1), 0.052, a[1] + (b[1] - a[1]) * u); p.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); }); }
  }
  if(ezeras){ M(top, "disk", mat(mod === "oaze" ? "#9ac96a" : smelis === "#f2dfa6" ? Z.lop[1] : smelis, { r: 1 }), EZ.x, 0.006, EZ.z, EZ.rx + 0.22, 0.02, EZ.rz + 0.2, 0, 0, 0, { ns: 1 }); M(top, "disk", vandM, EZ.x, 0.01, EZ.z, EZ.rx, 0.03, EZ.rz).castShadow = false;
    for(let i = 0; i < 2; i++){ const w = M(top, "tor", new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.6 }), EZ.x + (i ? 0.3 : -0.25), 0.043, EZ.z + (i ? -0.15 : 0.2), 0.1, 0.1, 0.1, PI / 2, 0, 0, { ns: 1 }); anim.push(t => { const f = (t * 0.3 + i * 0.5) % 1; w.scale.set(0.05 + f * 0.3, 0.05 + f * 0.22, 0.03); w.material.opacity = (1 - f) * 0.7; }); }
    if(zona !== "arktines-dykumos" && mod !== "oaze") for(let i = 0; i < 6; i++){ const a = i * 1.1 + 0.4; A.nendres(top, R(0.8, 1.1)).position.set(EZ.x + C(a) * (EZ.rx + 0.05), 0, EZ.z + S(a) * (EZ.rz + 0.05)); }
    if(mod === "oaze") for(let i = 0; i < 5; i++){ const a = i * 1.26 + 0.2, p = A.palme(top, R(0.8, 1.05)); p.position.set(EZ.x + C(a) * (EZ.rx + 0.3), 0, EZ.z + S(a) * (EZ.rz + 0.28)); p.rotation.y = a; sway.push([p, i, 0.04]); uzimta.push([p.position.x, p.position.z, 0.3]); }
  }
  /* kalnų viršūnė: uola + sniego kepurė (+ žalias papėdės diržas) */
  function virsune(x, z, r, h, o){ o = o || {}; const k = G(top, x, 0, z); k.rotation.y = o.ry || 0; const sn = o.sn === 0 ? 0 : (o.sn || 0.34);
    const sl = (y0, y1, c, ex, mo) => { if(y1 - y0 < 0.01) return; M(k, new THREE.CylinderGeometry(Math.max(0.001, r * (1 - y1) * ex), r * (1 - y0) * ex, h * (y1 - y0), 7), c, 0, h * (y0 + y1) / 2, 0, 1, 1, 0.9, 0, 0, 0, mo || F); };
    let y = 0; if(o.zalia){ sl(0, 0.28, o.zalia, 1.03); y = 0.28; } if(o.pieva){ sl(y, y + 0.2, o.pieva, 1.015); y += 0.2; } sl(y, 1 - sn, o.c || "#8f8a86", 1); if(sn) sl(1 - sn, 1, "#ffffff", 1.05, { flat: 1, r: 0.5 }); return k; }
  if(mod === "kalnai"){ const sn = zona === "atograzu-dykumos" ? 0 : zona === "dregnieji" || zona === "savanos" ? 0.16 : 0.36, uc = zona === "atograzu-dykumos" ? "#b8794a" : zona === "stepe" ? "#9a8f80" : "#8f8a86", zal = zona === "taiga" ? "#3f8a4e" : zona === "dregnieji" ? "#2f9a4c" : zona === "stepe" ? "#b9b85a" : null;
    virsune(-2.1, -1.75, 1.15, 2.3, { c: uc, sn, zalia: zal, ry: 0.3 }); virsune(-0.4, -2.05, 1.35, 3.1, { c: uc, sn, zalia: zal, ry: 1 }); virsune(1.4, -1.9, 1.2, 2.5, { c: uc, sn, zalia: zal, ry: 2 }); virsune(2.75, -1.35, 0.8, 1.5, { c: uc, sn: sn && sn * 0.8, zalia: zal, ry: 0.7 }); }
  if(mod === "ugnikalnis"){ const k = G(top, -0.6, 0, -1.8); M(k, "frust", "#6a5a52", 0, 0, 0, 1.7, 2.4, 1.5, 0, 0, 0, F); M(k, "disk", mat("#ff7a2a", { e: "#ff5a1a", ei: 1.2 }), 0, 2.36, 0, 0.7, 0.06, 0.62, 0, 0, 0, { ns: 1 }); M(k, "cone5", mat("#ff7a2a", { e: "#ff5a1a", ei: 1 }), 0.5, 1.0, 1.0, 0.1, 1.3, 0.06, 0.55, 0, 0.2, { ns: 1 });
    for(let i = 0; i < 5; i++){ const d = M(k, "ico0", new THREE.MeshBasicMaterial({ color: "#b9b2ae", transparent: true, opacity: 0.7 }), 0, 2.5, 0, 0.3, 0.3, 0.3, 0, 0, 0, { ns: 1 }); anim.push(t => { const f = (t * 0.18 + i * 0.2) % 1; d.position.set(S(i * 2 + t * 0.4) * 0.2 + f * 0.6, 2.5 + f * 1.9, 0); d.scale.setScalar(0.22 + f * 0.5); d.material.opacity = (1 - f) * 0.75; }); }
    virsune(1.6, -1.9, 1.0, 1.7, { c: "#7a6a62", sn: 0, ry: 1 }); virsune(-2.5, -1.5, 0.8, 1.3, { c: "#7a6a62", sn: 0, ry: 2 }); }
  if(miestas){ const st = { "atograzu-dykumos": ["plokscias", ["#f2e2c2", "#e9d2a8", "#fff3dc"], "#e2caa0"], "kietalapiai": ["stogas", ["#fff6e6", "#ffe9c9", "#fbe0b8"], "#d9703f"], "kalnai": ["stogas", ["#f2d9b8", "#e9c9a0", "#fff0d9"], "#b8553a"], "dregnieji": ["plokscias", ["#ffffff", "#dfeefb", "#ffe9c9"], "#cfdbe6"], "savanos": ["plokscias", ["#fff0d2", "#f6d9a8", "#ffffff"], "#d9c2a0"] }[zona] || ["stogas", ["#fff3dc", "#ffd9a8", "#dfeefb", "#ffe2e2"], "#c8553a"];
    const sp = [[0.75, -1.55, 0.5, 0.75, 0.42], [1.45, -1.95, 0.55, 1.45, 0.45], [2.15, -1.45, 0.5, 0.62, 0.42], [2.8, -1.05, 0.42, 0.5, 0.4], [1.5, -1.25, 0.46, 0.55, 0.36], [2.15, -2.05, 0.46, 1.0, 0.4], [0.45, -2.25, 0.45, 0.6, 0.4]];
    sp.forEach((s, i) => { if(!viduje(s[0], s[1], 0.93)) return; const aukstas = s[3] > 0.9; namas(top, s[0], s[1], s[2], s[3], s[4], aukstas ? (zona === "dregnieji" || zona === "subtrop-misk" ? "#bfe0f2" : st[1][0]) : st[1][i % st[1].length], aukstas ? "plokscias" : st[0], { sc: aukstas ? "#e9eef2" : st[2] }); });
    lopas(1.55, -1.0, 1.5, 0.16, "#d9d2c2", 0.016); }

  /* ----- zonos augalija ir gyvūnija ----- */
  const siaure = lat >= 0, snieg = (n, o) => { for(let i = 0; i < n; i++){ const p = rask(0.05, o && o.sal); if(p) lopas(p[0], p[1], R(0.3, 0.7), R(0.2, 0.45), "#ffffff", 0.018).rotation.y = rnd() * 3; } };
  const pauksciai = (n, c, r, h, v) => { const pg = G(top, 0, h, 0); for(let i = 0; i < n; i++){ const b = paukstis(c); b.position.set(C(i * 2.4) * r * (1 + i * 0.12), i * 0.25, S(i * 2.4) * r * 0.7); b.rotation.y = -(i * 2.4) - PI / 2 + PI; pg.add(b); anim.push(t => b.userData.w.forEach((w, k) => w.rotation.x = (k ? 1 : -1) * S(t * 9 + i) * 0.6)); } anim.push(t => pg.rotation.y = t * (v || 0.35)); };
  const zole = (n, c, h) => { const im = new THREE.InstancedMesh(GEO.cone5, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 }), n * 3), d = new THREE.Object3D(), col = new THREE.Color(); let k = 0;
    for(let i = 0; i < n; i++){ let p = null; for(let j = 0; j < 12 && !p; j++){ const a = rnd() * 6.3, dd = Math.sqrt(rnd()) * 3.25, x = C(a) * dd * RX, z = S(a) * dd * RZ; if(viduje(x, z, 0.91) && !vanduo(x, z, 0.1) && !(miestas && x > 0.3 && z < -1.0) && !(zona === "kalnai" && z < -0.6)) p = [x, z]; } if(!p) continue;
      const ak = aikste(p[0], p[1]) ? 0.45 : 1; for(let b = 0; b < 3; b++){ d.position.set(p[0] + (b - 1) * 0.06, 0, p[1] + (b % 2) * 0.05); d.rotation.set(0, rnd() * 3, (b - 1) * 0.22); d.scale.set(0.035, (h || 0.3) * R(0.6, 1.2) * ak, 0.035); d.updateMatrix(); im.setMatrixAt(k, d.matrix); col.set(c[(i + b) % c.length]); im.setColorAt(k, col); k++; } }
    im.count = k; im.receiveShadow = true; top.add(im); };
  const akmenys = (n, c) => barstyk(n, "akmuo", { r: 0.22, s: [0.5, 1.1], o: { c } });
  const ZF = {
    "arktines-dykumos"(){
      barstyk(jura ? 5 : 7, "ledas", { r: 0.4, s: [0.7, 1.5], sal: gale }); for(let i = 0; i < 6; i++){ const p = rask(0.1); if(p) M(top, "sph", "#ffffff", p[0], 0, p[1], R(0.4, 0.8), 0.1, R(0.3, 0.5), 0, rnd() * 3, 0, { r: 1 }); }
      if(siaure){ vaiksto(GYV.baltLokys(), takas(), { v: 0.3, gan: 0.5 }); if(jura){ const r = ruonis(); top.add(r); r.position.set(krantas(1.6) + 0.45, 0.02, 1.75); r.rotation.y = 2.4; anim.push(t => r.userData.h.rotation.z = S(t * 1.5) * 0.2 + 0.1); } }
      else if(jura){ const tk = takas(); for(let i = 0; i < 2; i++){ const p = pingvinas(); p.scale.setScalar(1.15 - i * 0.2); if(tk) vaiksto(p, [tk[0] + i * 0.4, tk[1] + i * 0.3, tk[2] - 0.3 + i * 0.3, tk[3] + i * 0.3], { v: 0.22, p: 1.5 }); }
        [[-0.9, -0.2, 0.3], [-0.6, -0.35, -0.6], [-1.1, -0.5, 1.2], [2.6, 0.9, 2.6]].forEach((q, i) => { const p = pingvinas(); top.add(p); p.position.set(q[0], 0, q[1]); p.rotation.y = q[2]; p.scale.setScalar(i === 2 ? 0.7 : 1.05); anim.push(t => p.userData.b.rotation.x = S(t * 2.2 + i * 1.7) * 0.09); });
        const r = ruonis(); top.add(r); r.position.set(krantas(1.9) + 0.5, 0.02, 2.0); r.rotation.y = 2.5; anim.push(t => r.userData.h.rotation.z = S(t * 1.5) * 0.2 + 0.1); }
      else { /* žemyno gilumoje – tik ledas, vėjo nupūsti sniego gūbriai ir tyrimų stoties namelis */ const n = G(top, -1.55, 0, -0.9); M(n, "box", "#e5484d", 0, 0.14, 0, 0.9, 0.42, 0.5); M(n, "box", "#ffffff", 0, 0.56, 0, 0.94, 0.05, 0.54); for(const k of [-1, 1]) for(const q of [-1, 1]) M(n, "cylB", "#5a6470", k * 0.36, 0, q * 0.18, 0.025, 0.16, 0.025); for(let i = 0; i < 3; i++) M(n, "boxC", "#7fd0f0", -0.26 + i * 0.26, 0.38, 0.255, 0.14, 0.12, 0.01, 0, 0, 0, { r: 0.3 }); M(n, "cylB", "#5a6470", 0.6, 0, -0.1, 0.012, 1.0, 0.012); M(n, "dome", "#ffffff", -0.75, 0, 0, 0.26, 0.26, 0.26); uzimta.push([-1.55, -0.9, 0.9]);
        for(let i = 0; i < 9; i++){ const p = rask(0.1); if(p) M(top, "cone4", "#eaf5fd", p[0], 0, p[1], 0.5, 0.1, 0.1, 0, 0.5, 0, { flat: 1, r: 0.4 }); } }
    },
    "tundra"(){
      snieg(6); barstyk(10, "kupstas", { r: 0.1, s: [0.8, 1.6], o: { c: "#7f9a52" } }); barstyk(8, "kupstas", { r: 0.1, s: [0.7, 1.3], o: { c: "#c9b85a" } }); barstyk(7, "krumas", { r: 0.2, s: [0.45, 0.7], o: { c: ["#7a8f4a", "#8f6a4a"] } }); akmenys(7, "#a9a49a"); barstyk(5, "geles", { r: 0.1, o: { c: ["#fff", "#f6d74a", "#e59ad0"] } }); zole(40, ["#9aa55a", "#b9a85a", "#7f9a52"], 0.17);
      if(!ezeras && !jura){ const p = rask(0.5, priekyje); if(p){ lopas(p[0], p[1], 0.5, 0.32, "#8a8a6a", 0.016); M(top, "disk", vandM, p[0], 0.012, p[1], 0.4, 0.02, 0.24).castShadow = false; } }
      vaiksto(GYV.elnias(), takas()); const t2 = takas(); if(t2) vaiksto(zem === "europa" && !siaure ? GYV.lape() : GYV.poliarLape(), t2, { v: 0.5, gan: 0.3 }); const p = rask(0.4, gale); if(p) stovi(GYV.elnias(), p[0], p[1], R(0, 6), { gan: 1 }).scale.setScalar(0.85); pauksciai(3, "#f6f6f2", 2.2, 2.6);
    },
    "misko-tundra"(){
      snieg(4); barstyk(6, "maumedis", { r: 0.32, s: [0.8, 1.25], sal: gale, sv: 0.03 }); barstyk(5, "egle", { r: 0.36, s: [0.6, 0.95], sal: gale, sv: 0.02, o: { c: ["#3f7d54", "#346b47"], sn: 1 } }); barstyk(4, "berzas", { r: 0.3, s: [0.45, 0.65], sv: 0.04, o: { c: ["#b9cf5a", "#a6c04c"] } });
      barstyk(8, "kupstas", { r: 0.1, s: [0.8, 1.5], o: { c: "#8a9f55" } }); barstyk(6, "krumas", { r: 0.2, s: [0.5, 0.75], o: { c: ["#7a8f4a", "#9a7a4a"] } }); akmenys(5, "#a9a49a"); zole(45, ["#9aa55a", "#a9b468", "#86a058"], 0.2);
      vaiksto(GYV.elnias(), takas()); const t2 = takas(); if(t2) vaiksto(GYV.poliarLape(), t2, { v: 0.5, gan: 0.3 }); pauksciai(2, "#e9e6dc", 2.3, 2.8);
    },
    "taiga"(){
      barstyk(15, "egle", { r: 0.36, s: [0.95, 1.6], sal: gale, sv: 0.02 }); barstyk(3, "pusis", { r: 0.32, s: [0.9, 1.2], sal: gale, sv: 0.025 }); barstyk(4, "egle", { r: 0.3, s: [0.45, 0.7], sv: 0.02 }); barstyk(2, "rastas", { r: 0.4 }); barstyk(5, "grybas", { r: 0.1, s: [0.8, 1.4] }); barstyk(6, "krumas", { r: 0.2, s: [0.5, 0.8], o: { c: ["#3f8a4e", "#4f9a55"] } }); akmenys(4, "#9a9a92"); zole(50, ["#4f8a4a", "#6aa65a", "#5f9a52"], 0.22);
      vaiksto(GYV.lokys(), takas(), { v: 0.28, gan: 0.6 }); const t2 = takas(); if(t2) vaiksto(GYV.briedis(), t2, { v: 0.3 }); pauksciai(2, "#3a3a3a", 2.4, 3.2);
    },
    "misrieji"(){
      barstyk(6, "egle", { r: 0.36, s: [0.9, 1.4], sal: gale, sv: 0.02 }); barstyk(5, "berzas", { r: 0.32, s: [0.85, 1.2], sal: gale, sv: 0.04 }); barstyk(3, "azuolas", { r: 0.5, s: [0.8, 1.05], sal: gale, sv: 0.02 }); barstyk(2, "pusis", { r: 0.3, s: [0.85, 1.1], sal: gale, sv: 0.025 }); barstyk(6, "krumas", { r: 0.22, s: [0.6, 1] }); barstyk(8, "geles", { r: 0.1 }); barstyk(3, "grybas", { r: 0.1 }); akmenys(3, "#a9a49a"); zole(55, ["#6bb552", "#8fd066", "#5fa648"], 0.22);
      vaiksto(GYV.stirna(), takas()); const t2 = takas(); if(t2) vaiksto(GYV.lape(), t2, { v: 0.5, gan: 0.3 }); pauksciai(2, "#5a4a3a", 2.3, 3.0);
    },
    "placialapiai"(){
      barstyk(7, "azuolas", { r: 0.5, s: [0.85, 1.25], sal: gale, sv: 0.02 }); barstyk(3, "azuolas", { r: 0.5, s: [0.8, 1.1], sal: gale, sv: 0.02, o: { c: ["#8fc94a", "#a6d455", "#7fbb44"] } }); barstyk(1, "azuolas", { r: 0.5, s: [0.9, 1.0], sal: gale, sv: 0.02, o: { c: ["#e9a23a", "#d98a2e", "#f2b84a"] } }); barstyk(7, "krumas", { r: 0.22, s: [0.7, 1.1], o: { c: ["#6fbd52", "#5fae48"] } }); barstyk(8, "geles", { r: 0.1 }); barstyk(2, "rastas", { r: 0.4, s: [0.7, 0.9] }); zole(55, ["#74bb4c", "#9bd864", "#66ad44"], 0.22);
      const euraz = zem === "europa" || zem === "azija"; vaiksto(GYV.stirna(), takas()); const t2 = takas(); if(t2) vaiksto(euraz ? GYV.sernas() : GYV.lape(), t2, { v: 0.32, gan: 0.5 }); pauksciai(2, "#4a4a5a", 2.3, 3.0);
    },
    "misko-stepe"(){
      barstyk(3, "azuolas", { r: 0.5, s: [0.8, 1.05], sal: (x, z) => x < -0.8 && z < 0.2, sv: 0.02 }); barstyk(3, "berzas", { r: 0.32, s: [0.8, 1.1], sal: (x, z) => x < -0.2 && z < 0.4, sv: 0.04 }); barstyk(2, "azuolas", { r: 0.5, s: [0.7, 0.9], sal: (x, z) => x > 1.9 && z < 0.2, sv: 0.02 }); barstyk(6, "krumas", { r: 0.22, s: [0.6, 0.9] }); barstyk(12, "geles", { r: 0.08, o: { c: ["#ffd23f", "#ff6f91", "#fff", "#b784f7", "#f29a1f"] } }); barstyk(14, "zolynas", { r: 0.1, s: [0.9, 1.5], o: { c: ["#c2c456", "#a9b84a"] } }); zole(70, ["#93bf4e", "#bcd964", "#d4d870"], 0.3);
      vaiksto(zem === "s-amerika" ? GYV.bizonas() : GYV.arklys(), takas(), { v: 0.35 }); const t2 = takas(); if(t2) vaiksto(GYV.lape(), t2, { v: 0.5, gan: 0.3 }); pauksciai(2, "#6a4a2a", 2.4, 3.0);
    },
    "stepe"(){
      barstyk(30, "zolynas", { r: 0.08, s: [1.0, 1.9], o: { c: ["#e0c860", "#c9b54e"] } }); barstyk(8, "geles", { r: 0.08, o: { c: ["#ff6f91", "#fff", "#b784f7"] } }); akmenys(4, "#b9aa8a"); barstyk(3, "krumas", { r: 0.2, s: [0.5, 0.7], o: { c: ["#a9b05a", "#9aa04e"] } }); zole(110, ["#c2c456", "#e0d36a", "#d9c05a", "#b9bb50"], 0.36);
      for(let i = 0; i < 2; i++){ const p = rask(0.3, priekyje); if(p){ M(top, "sph", "#c9a86a", p[0], 0, p[1], 0.24, 0.08, 0.2, 0, 0, 0, { r: 1 }); M(top, "sph", "#4a3a2a", p[0] + 0.05, 0.05, p[1] + 0.05, 0.06, 0.03, 0.05); } }
      if(zem === "s-amerika"){ vaiksto(GYV.bizonas(), takas(), { v: 0.28 }); const p = rask(0.5, gale); if(p) stovi(GYV.bizonas(), p[0], p[1], R(0, 6), { gan: 1 }).scale.setScalar(0.9); } else { vaiksto(GYV.arklys(), takas(), { v: 0.4 }); const t2 = takas(); if(t2) vaiksto(GYV.arklys({ c: "#d9b07a", c2: "#c29a64", kc: "#6a4a2a", uc: "#6a4a2a" }), t2, { v: 0.36 }); }
      pauksciai(2, "#6a4a2a", 2.5, 3.1, 0.3);
    },
    "vid-dykumos"(){
      barstyk(10, "saksaulas", { r: 0.3, s: [0.8, 1.4] }); barstyk(12, "zolynas", { r: 0.1, s: [0.7, 1.1], o: { c: ["#b9aa6a", "#a69a5a"] } }); akmenys(9, "#b8a888"); barstyk(3, "kopa", { r: 0.7, s: [0.5, 0.8], sal: gale, o: { c: "#e2d0a2" } }); for(let i = 0; i < 5; i++){ const p = rask(0.05); if(p) lopas(p[0], p[1], R(0.3, 0.6), R(0.2, 0.4), "#efe6cf", 0.017).rotation.y = rnd() * 3; } zole(30, ["#b9aa6a", "#c9b98a"], 0.18);
      if(zem === "azija" || zem === "europa"){ vaiksto(GYV.kupranugaris(2), takas(), { v: 0.3, gan: 0.4 }); const p = rask(0.5, gale); if(p) stovi(GYV.kupranugaris(2), p[0], p[1], R(0, 6)).scale.setScalar(0.85); } else if(zem === "p-amerika") vaiksto(GYV.lama(), takas(), { v: 0.32 }); else vaiksto(GYV.antilope(), takas(), { v: 0.42 });
      pauksciai(1, "#6a5a4a", 2.4, 3.0, 0.25);
    },
    "kietalapiai"(){
      const austr = zem === "australija"; barstyk(5, austr ? "eukaliptas" : "alyvmedis", { r: 0.42, s: [0.85, 1.2], sal: gale, sv: 0.025 }); if(!austr){ barstyk(4, "kiparisas", { r: 0.25, s: [0.8, 1.15], sal: gale, sv: 0.02 }); barstyk(2, "pinija", { r: 0.4, s: [0.9, 1.1], sal: gale, sv: 0.02 }); }
      barstyk(9, "krumas", { r: 0.22, s: [0.6, 0.95], o: { c: ["#8aa06c", "#7a9a5a"] } }); barstyk(8, "geles", { r: 0.1, s: [1, 1.4], o: { c: ["#b784f7", "#9a6ae0", "#c9a0ff"] } }); akmenys(6, "#d9cdb8"); barstyk(8, "zolynas", { r: 0.1, s: [0.7, 1.1], o: { c: ["#d0c060", "#b9b050"] } }); zole(35, ["#b4bb5c", "#d8cf78", "#a6ad52"], 0.2);
      if(austr){ vaiksto(kengura(), takas(), { v: 0.6, suolis: 1, p: 2 }); } else { vaiksto(GYV.ozka(), takas(), { v: 0.34 }); const p = rask(0.4, gale); if(p) stovi(GYV.ozka(), p[0], p[1], R(0, 6), { gan: 1 }).scale.setScalar(0.85); } pauksciai(2, "#ffffff", 2.4, 3.0);
    },
    "subtrop-misk"(){
      const az = zem === "azija", austr = zem === "australija";
      if(az){ barstyk(4, "bambukas", { r: 0.4, s: [0.9, 1.3], sal: gale, sv: 0.04 }); barstyk(3, "magnolija", { r: 0.45, s: [0.9, 1.15], sal: gale, sv: 0.02 }); barstyk(3, "pusis", { r: 0.32, s: [0.8, 1.0], sal: gale, sv: 0.02 }); }
      else if(austr){ barstyk(6, "eukaliptas", { r: 0.42, s: [0.9, 1.3], sal: gale, sv: 0.025 }); barstyk(3, "bananas", { r: 0.35, s: [0.9, 1.3] }); }
      else { barstyk(4, "magnolija", { r: 0.45, s: [0.9, 1.2], sal: gale, sv: 0.02 }); barstyk(3, "palme", { r: 0.35, s: [0.75, 1.0], sal: gale, sv: 0.04, o: { be: 1 } }); barstyk(3, "azuolas", { r: 0.5, s: [0.8, 1.0], sal: gale, sv: 0.02, o: { c: ["#3f9a55", "#358a4a", "#4aa860"] } }); }
      barstyk(8, "krumas", { r: 0.22, s: [0.7, 1.1], o: { c: ["#4aa860", "#3f9a55"] } }); barstyk(4, "bananas", { r: 0.3, s: [0.7, 1.0] }); barstyk(8, "geles", { r: 0.1, o: { c: ["#ff9fc6", "#fff", "#ffd23f", "#ff6f91"] } }); zole(50, ["#58b257", "#82d26e", "#4aa24c"], 0.22);
      if(austr) vaiksto(kengura(), takas(), { v: 0.6, suolis: 1, p: 2 }); else vaiksto(GYV.stirna(), takas()); pauksciai(2, "#ffffff", 2.3, 3.1);
    },
    "atograzu-dykumos"(){
      const amer = zem === "s-amerika" || zem === "p-amerika", austr = zem === "australija", kc = austr ? "#e59a5a" : "#f3d684";
      barstyk(5, "kopa", { r: 0.75, s: [0.7, 1.3], sal: (x, z) => z < 0 || Math.abs(x) > 2.3, o: { c: kc } }); akmenys(6, austr ? "#b8603a" : "#c9a070");
      if(amer){ barstyk(6, "kaktusas", { r: 0.3, s: [0.7, 1.2], sal: gale }); barstyk(4, "agava", { r: 0.25, s: [0.7, 1.1] }); barstyk(6, "zolynas", { r: 0.1, s: [0.6, 0.9], o: { c: ["#c9b060", "#b9a050"] } }); }
      else { barstyk(austr ? 12 : 5, "zolynas", { r: 0.1, s: [0.7, 1.2], o: { c: austr ? ["#d9c070", "#b9b060"] : ["#c9b060", "#b9a050"] } }); barstyk(3, "saksaulas", { r: 0.3, s: [0.7, 1.0] }); if(upe || ezeras || miestas) barstyk(4, "palme", { r: 0.35, s: [0.8, 1.05], sal: (x, z) => vanduo(x, z, 0.9) || miestas, sv: 0.04 }); }
      if(austr) vaiksto(kengura(), takas(), { v: 0.6, suolis: 1, p: 2 }); else if(!amer){ if(zem === "afrika" && lat < -10) vaiksto(GYV.antilope(), takas(), { v: 0.4 }); else { vaiksto(GYV.kupranugaris(1), takas(), { v: 0.3, gan: 0.3 }); const p = rask(0.5, gale); if(p) stovi(GYV.kupranugaris(1), p[0], p[1], R(0, 6)).scale.setScalar(0.85); } }
      pauksciai(1, "#5a4a3a", 2.5, 3.2, 0.22);
    },
    "savanos"(){
      const afr = zem === "afrika", az = zem === "azija", austr = zem === "australija";
      if(austr){ barstyk(5, "eukaliptas", { r: 0.42, s: [0.9, 1.25], sal: gale, sv: 0.025 }); } else { barstyk(afr ? 4 : 5, "akacija", { r: 0.5, s: [0.8, 1.3], sal: gale, sv: 0.015 }); if(afr) barstyk(1, "baobabas", { r: 0.55, s: [0.8, 0.9], sal: gale }); if(az || zem === "p-amerika") barstyk(2, "palme", { r: 0.35, s: [0.8, 1.0], sal: gale, sv: 0.04, o: { be: 1 } }); }
      barstyk(3, "termitynas", { r: 0.35, s: [0.5, 0.85] }); akmenys(5, "#b9a48a"); barstyk(22, "zolynas", { r: 0.08, s: [0.9, 1.6] }); zole(80, ["#d9b040", "#e9c85c", "#c79a30", "#dcbb50"], 0.34);
      if(afr){ const tk = takas(); if(tk){ const z1 = GYV.zirafa(); vaiksto(z1, tk, { v: 0.3, neganyk: 1 }); } const t2 = takas(); if(t2) vaiksto(GYV.zebras(), t2, { v: 0.36 }); const p = rask(0.7, gale); if(p) stovi(GYV.dramblys(), p[0], p[1], R(-0.5, 0.5)).scale.setScalar(0.9); }
      else if(az){ vaiksto(GYV.dramblys(), takas(), { v: 0.25, neganyk: 1 }); const t2 = takas(); if(t2) vaiksto(GYV.stirna(), t2); }
      else if(austr){ vaiksto(kengura(), takas(), { v: 0.6, suolis: 1, p: 2 }); const t2 = takas(); if(t2) vaiksto(kengura(), t2, { v: 0.55, suolis: 1, p: 3 }); }
      else { vaiksto(GYV.stirna(), takas()); const p = rask(0.3, gale); if(p){ const pp = papuga("#2f6fd0", "#ffd23f"); top.add(pp); pp.position.set(p[0], 0, p[1]); pp.scale.setScalar(1.3); } }
      pauksciai(2, "#4a3a2a", 2.5, 3.3, 0.28);
    },
    "dregnieji"(){
      barstyk(7, "dziungle", { r: 0.5, s: [0.85, 1.3], sal: gale, sv: 0.012 }); barstyk(5, "palme", { r: 0.35, s: [0.75, 1.15], sal: (x, z) => z < 0.5 || Math.abs(x) > 2.4, sv: 0.04 }); barstyk(10, "bananas", { r: 0.3, s: [0.8, 1.4] }); barstyk(8, "krumas", { r: 0.22, s: [0.8, 1.3], o: { c: ["#2f9a4c", "#3fae55"] } }); barstyk(8, "geles", { r: 0.1, s: [1.1, 1.6], o: { c: ["#ff4f7a", "#ffd23f", "#ff8a1f", "#fff"] } }); zole(60, ["#2f9a4c", "#4fbe5e", "#3aa650"], 0.26);
      const tk = takas(); if(zem !== "australija" && tk){ [0.2, 0.75].forEach((u, i) => { const b = bezdzione(); top.add(b); b.position.set(tk[0] + (tk[2] - tk[0]) * u, 0, tk[1] + (tk[3] - tk[1]) * u); b.rotation.y = i ? -2.2 : -0.8; b.scale.setScalar(i ? 0.9 : 1.15); anim.push(t => { b.position.y = Math.max(0, S(t * 3 + i * 2)) * 0.12; b.userData.h.rotation.y = S(t * 1.2 + i) * 0.5; }); }); }
      [["#e5484d", "#2f6fd0"], ["#2f9ad0", "#ffd23f"], ["#3fae55", "#e5484d"]].forEach((c, i) => { const p = rask(0.3, priekyje); if(!p) return; const st = G(top, p[0], 0, p[1]); M(st, "cylB", "#7a5a3c", 0, 0, 0, 0.03, 0.5, 0.03); M(st, "cyl", "#7a5a3c", 0, 0.5, 0, 0.02, 0.3, 0.02, 0, 0, PI / 2); const pp = papuga(c[0], c[1]); pp.position.y = 0.52; pp.rotation.y = R(-1, 1); pp.scale.setScalar(1.25); st.add(pp); anim.push(t => pp.rotation.z = S(t * 2 + i * 2) * 0.12); });
      pauksciai(3, "#e5484d", 2.2, 3.5, 0.4);
    },
    "kalnai"(){
      /* aukštuminės juostos: miškas papėdėje, pievos, uolos, sniegas ir ledynai viršūnėse */
      virsune(-1.9, -1.6, 1.5, 3.0, { zalia: "#3f8a4e", pieva: "#9ac466", sn: 0.36, ry: 0.4 }); virsune(0.2, -1.9, 1.75, 4.0, { zalia: "#3a8048", pieva: "#a6cc6e", sn: 0.4, ry: 1.2 }); virsune(2.0, -1.5, 1.35, 2.7, { zalia: "#3f8a4e", pieva: "#9ac466", sn: 0.34, ry: 2.2 }); virsune(-3.0, -0.8, 0.8, 1.5, { zalia: "#3f8a4e", pieva: "#9ac466", sn: 0.3, ry: 0.9 }); virsune(3.05, -0.7, 0.75, 1.35, { zalia: "#3f8a4e", pieva: "#9ac466", sn: 0.3, ry: 3 });
      const pap = (x, z) => z > -0.55 && z < 0.25; const med = zem === "p-amerika" || zem === "afrika" ? "krumas" : "egle"; barstyk(9, med, { r: 0.25, s: med === "egle" ? [0.5, 0.8] : [0.8, 1.3], sal: pap, sv: 0.02 }); for(let i = 0; i < 9; i++){ const a = i * 0.7 - 0.4, x = -2.6 + i * 0.62, z = -0.75 + S(i * 1.7) * 0.2; if(viduje(x, z, 0.9) && med === "egle") A.egle(top, R(0.4, 0.6)).position.set(x, 0.25 + R(0, 0.25), z - 0.25); }
      akmenys(8, "#9a958e"); barstyk(8, "geles", { r: 0.1, o: { c: ["#fff", "#b784f7", "#ffd23f", "#6fa8ff"] } }); barstyk(8, "zolynas", { r: 0.1, s: [0.6, 1.0], o: { c: ["#b9c860", "#a6b852"] } }); zole(40, ["#93b068", "#b9cf80", "#a6c070"], 0.2);
      if(zem === "s-amerika") barstyk(4, "agava", { r: 0.25, s: [0.8, 1.2] });
      const gy = zem === "p-amerika" ? GYV.lama : zem === "azija" ? GYV.jakas : GYV.ozka; vaiksto(gy(), takas(), { v: 0.3 }); if(zem !== "s-amerika"){ const p = rask(0.45, priekyje); if(p) stovi(gy(), p[0], p[1], R(0, 6), { gan: 1 }).scale.setScalar(0.85); } pauksciai(2, "#4a3a2a", 2.0, 4.2, 0.3);
    }
  };
  /* jūros pakrantėje – žuvėdros; prie didelio miesto gyvūnų mažiau */
  takai.length && 0; if(miestas) takai.splice(1);
  (ZF[zona] || ZF.misrieji)();
  if(jura && zona !== "arktines-dykumos") pauksciai(2, "#ffffff", 1.2, 2.2, -0.5);
  if(sway.length) anim.push(t => sway.forEach(s => { s[0].rotation.z = S(t * 1.3 + s[1]) * s[2]; s[0].rotation.x = S(t * 0.9 + s[1] * 2) * s[2] * 0.6; }));
  g.traverse(o => { if(o.isMesh && o.material.transparent) o.castShadow = false; });
  return { g, top, kr, zona, mod, dangus: Z.dangus, oras: Z.oras || null, sv: Z.sv, anim(t){ for(let i = 0; i < anim.length; i++) anim[i](t); } };
}
const TALPA = {};
function gauk(kr, zem, lat){ const [zona, mod] = kr.split(":"), k = kr + "|" + (zona === "arktines-dykumos" ? (lat >= 0 ? "s" : "p") : ["tundra", "taiga", "misrieji", "misko-tundra"].indexOf(zona) >= 0 ? "" : zem === "europa" && zona !== "vid-dykumos" ? "azija" : zem) + (zona === "atograzu-dykumos" && zem === "afrika" && lat < -10 ? "p" : ""); return TALPA[k] || (TALPA[k] = sala(kr, zem, lat)); }

/* ---------- oras: sniegas, lietus, dulkės ---------- */
function oras(){
  const N = 220, pos = new Float32Array(N * 3), sp = new Float32Array(N); for(let i = 0; i < N; i++){ pos[i * 3] = (Math.random() * 2 - 1) * 5; pos[i * 3 + 1] = Math.random() * 7 - 1; pos[i * 3 + 2] = (Math.random() * 2 - 1) * 3.6; sp[i] = 0.6 + Math.random() * 0.8; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const m = new THREE.PointsMaterial({ color: "#ffffff", size: 0.09, transparent: true, opacity: 0.9, depthWrite: false }), p = new THREE.Points(geo, m); p.frustumCulled = false; p.visible = false;
  const LN = 110, lp = new Float32Array(LN * 6), lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(lp, 3)); const lm = new THREE.LineBasicMaterial({ color: "#d6f0ff", transparent: true, opacity: 0.6 }), l = new THREE.LineSegments(lg, lm); l.frustumCulled = false; l.visible = false;
  const lx = new Float32Array(LN), ly = new Float32Array(LN), lz = new Float32Array(LN); for(let i = 0; i < LN; i++){ lx[i] = (Math.random() * 2 - 1) * 4.6; ly[i] = Math.random() * 7 - 1; lz[i] = (Math.random() * 2 - 1) * 3.4; }
  let tip = null;
  return { g: [p, l], nustatyk(t){ tip = t; p.visible = t === "sniegas" || t === "sniegas2" || t === "dulkes"; l.visible = t === "lietus" || t === "lietus2"; if(p.visible){ m.color.set(t === "dulkes" ? "#f6dfa6" : "#ffffff"); m.size = t === "dulkes" ? 0.05 : t === "sniegas2" ? 0.06 : 0.09; m.opacity = t === "dulkes" ? 0.7 : 0.92; geo.setDrawRange(0, t === "sniegas" ? N : t === "sniegas2" ? 70 : 90); } if(l.visible){ lg.setDrawRange(0, (t === "lietus" ? LN : 40) * 2); lm.opacity = t === "lietus" ? 0.6 : 0.4; } },
    anim(t, dt){ if(p.visible){ const dul = tip === "dulkes"; for(let i = 0; i < N; i++){ if(dul){ pos[i * 3] += dt * (0.9 + sp[i]); pos[i * 3 + 1] += S(t * 2 + i) * dt * 0.2; if(pos[i * 3] > 5){ pos[i * 3] = -5; pos[i * 3 + 1] = Math.random() * 3; } } else { pos[i * 3 + 1] -= dt * sp[i] * 0.9; pos[i * 3] += S(t * 1.2 + i) * dt * 0.25; if(pos[i * 3 + 1] < -1.2) pos[i * 3 + 1] = 6; } } geo.attributes.position.needsUpdate = true; }
      if(l.visible){ for(let i = 0; i < LN; i++){ ly[i] -= dt * 9; if(ly[i] < -1){ ly[i] = 6; lx[i] = (Math.random() * 2 - 1) * 4.6; } lp[i * 6] = lx[i]; lp[i * 6 + 1] = ly[i]; lp[i * 6 + 2] = lz[i]; lp[i * 6 + 3] = lx[i] - 0.05; lp[i * 6 + 4] = ly[i] + 0.34; lp[i * 6 + 5] = lz[i]; } lg.attributes.position.needsUpdate = true; } } };
}

/* ---------- kapsulė su parašiutu ---------- */
function kapsule(){
  const g = G(), k = G(g); M(k, new THREE.SphereGeometry(0.46, 24, 16, 0, 7, 0, PI * 0.62), mat("#ffffff", { r: 0.4 }), 0, 0.42, 0, 1); M(k, "cyl", mat("#f0761a", { r: 0.5 }), 0, 0.2, 0, 0.44, 0.22, 0.44); M(k, "cyl", "#3a4352", 0, 0.06, 0, 0.36, 0.1, 0.36);
  M(k, "cyl", mat("#7fd8f5", { r: 0.1, e: "#3aa8d0", ei: 0.4 }), 0, 0.5, 0.4, 0.15, 0.06, 0.15, PI / 2); M(k, "tor", "#f0761a", 0, 0.5, 0.43, 0.155, 0.155, 0.1); M(k, "cylB", "#3a4352", 0.1, 0.8, 0, 0.012, 0.5, 0.012); const lempa = M(k, "sph", mat("#e5484d", { e: "#e5484d", ei: 1 }), 0.1, 1.32, 0, 0.05); for(let i = 0; i < 3; i++) M(k, "cylT", "#3a4352", C(i * 2.1) * 0.3, 0.04, S(i * 2.1) * 0.3, 0.025, 0.1, 0.025, S(i * 2.1) * 0.5, 0, -C(i * 2.1) * 0.5);
  const par = G(g, 0, 0.9, 0), kup = G(par, 0, 1.75, 0); for(let i = 0; i < 8; i++) M(kup, new THREE.SphereGeometry(1, 6, 8, i * PI / 4, PI / 4, 0, PI / 2), mat(i % 2 ? "#ffffff" : "#f0761a", { r: 0.8, ds: 1 }), 0, 0, 0, 1); kup.scale.set(1.25, 0.8, 1.25);
  const lyn = []; for(let i = 0; i < 8; i++){ const a = i * PI / 4 + PI / 8, l = M(par, "cylB", mat("#ffffff", { r: 1 }), 0, 0, 0, 0.008, 2.13, 0.008, S(a) * 0.62, 0, -C(a) * 0.62, { ns: 1 }); lyn.push(l); }
  return { g, k, par, kup, lempa }; }

/* ---------- Kapitono daiktai ir stovykla ---------- */
function daiktas(id){
  const g = G();
  if(id === "salmas"){ M(g, "dome", "#f2e6c8", 0, 0.06, 0, 0.3, 0.26, 0.34); M(g, "disk", "#f2e6c8", 0, 0.02, 0.02, 0.42, 0.04, 0.48); M(g, "cyl", "#a8662c", 0, 0.1, 0, 0.305, 0.06, 0.345); M(g, "sph", "#f2e6c8", 0, 0.32, 0, 0.05); }
  else if(id === "dienorastis"){ M(g, "box", "#a8452a", 0, 0, 0, 0.5, 0.1, 0.62); M(g, "box", "#fff6e0", 0.02, 0.015, 0, 0.48, 0.07, 0.58); M(g, "box", "#a8452a", 0, 0.085, 0, 0.5, 0.02, 0.62); M(g, "box", "#ffd23f", 0, 0.1, 0.08, 0.3, 0.012, 0.16); M(g, "box", "#ffd23f", -0.12, 0, 0, 0.05, 0.108, 0.63); g.rotation.z = 0.25; }
  else if(id === "kompasas"){ M(g, "disk", "#d9a23a", 0, 0, 0, 0.36, 0.09, 0.36); M(g, "disk", "#fffaf0", 0, 0.085, 0, 0.3, 0.012, 0.3); M(g, "cone4", "#e5484d", 0, 0.1, 0, 0.05, 0.24, 0.02, PI / 2, 0, 0); M(g, "cone4", "#3a4352", 0, 0.1, 0, 0.05, 0.24, 0.02, -PI / 2, 0, 0); M(g, "sph", "#d9a23a", 0, 0.1, 0, 0.04); M(g, "tor", "#d9a23a", 0, 0.04, -0.42, 0.09, 0.09, 0.1, PI / 2); g.rotation.x = 0.5; }
  else if(id === "zemelapis"){ M(g, "box", "#f6e6bc", 0, 0, 0, 0.8, 0.02, 0.56); M(g, "cyl", "#e2cc98", -0.4, 0.035, 0, 0.045, 0.6, 0.045, PI / 2); M(g, "cyl", "#e2cc98", 0.4, 0.035, 0, 0.045, 0.6, 0.045, PI / 2); M(g, "box", "#7cc15a", -0.1, 0.02, -0.05, 0.25, 0.006, 0.18); M(g, "box", "#7cc15a", 0.15, 0.02, 0.1, 0.16, 0.006, 0.14); M(g, "boxC", "#e5484d", 0.1, 0.03, -0.1, 0.07, 0.012, 0.07, 0, 0.8, 0); g.rotation.x = 0.5; }
  else if(id === "ziuronai"){ for(const k of [-1, 1]){ M(g, "cyl", "#3a4352", k * 0.13, 0.12, 0, 0.11, 0.44, 0.11, PI / 2); M(g, "cyl", "#23262f", k * 0.13, 0.12, 0.23, 0.125, 0.06, 0.125, PI / 2); M(g, "cyl", mat("#7fd8f5", { r: 0.1, e: "#3aa8d0", ei: 0.5 }), k * 0.13, 0.12, 0.262, 0.1, 0.01, 0.1, PI / 2); M(g, "cyl", "#23262f", k * 0.13, 0.12, -0.25, 0.085, 0.08, 0.085, PI / 2); } M(g, "box", "#a8662c", 0, 0.08, -0.02, 0.1, 0.08, 0.16); g.rotation.x = -0.3; }
  return g; }
function stovykla(){
  const g = G(), anim = []; const p = G(g, -0.15, 0, -0.25); M(p, "cone4", "#f0761a", 0, 0, 0, 0.62, 0.72, 0.62, 0, PI / 4, 0, F); M(p, "cone4", "#3a2a20", 0, 0, 0.2, 0.26, 0.5, 0.3, 0, PI / 4, 0, F); M(p, "cylB", "#7a5232", 0, 0.7, 0, 0.012, 0.16, 0.012); M(p, "box", "#ffd23f", 0.06, 0.78, 0, 0.12, 0.07, 0.01);
  const l = G(g, 0.62, 0, 0.3); for(let i = 0; i < 3; i++) M(l, "cyl", "#7a5232", 0, 0.035, 0, 0.03, 0.36, 0.03, 0, i * 1.05, PI / 2); for(let i = 0; i < 6; i++) M(l, "dode", "#9a958e", C(i) * 0.2, 0.03, S(i) * 0.2, 0.05, 0.04, 0.05, 0, 0, 0, F);
  const lies = [0, 1, 2].map(i => M(l, "cone5", mat(i ? "#ffd23f" : "#ff7a2a", { e: i ? "#ffb01a" : "#ff5a1a", ei: 1.2 }), (i - 1) * 0.05, 0.05, 0, 0.08 - i * 0.015, 0.3 - i * 0.05, 0.08 - i * 0.015, 0, 0, 0, { ns: 1 })); anim.push(t => lies.forEach((f, i) => { f.scale.y = (0.3 - i * 0.05) * (0.8 + S(t * 9 + i * 2) * 0.25); f.rotation.z = S(t * 7 + i) * 0.12; }));
  const sv = G(g, -0.75, 0, 0.3); M(sv, "box", "#8a6a44", 0, 0, 0, 0.3, 0.22, 0.24); M(sv, "cylB", "#5a6470", 0, 0.22, 0, 0.014, 0.75, 0.014); const lem = M(sv, "sph", mat("#e5484d", { e: "#ff2a2a", ei: 1.5 }), 0, 1.0, 0, 0.05); anim.push(t => lem.scale.setScalar(0.05 * (1 + (S(t * 6) > 0.3 ? 0.7 : 0))));
  return { g, anim(t){ anim.forEach(f => f(t)); } }; }

return { sala: gauk, statyk: sala, kapsule, daiktas, stovykla, oras, ZONOS, VIETA, GYV, A, M, G, mat, GEO };
}
