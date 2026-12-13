/* Kvintų rato burės – 3D scena: gyva jūra, 12 salų su švyturiais, burlaivis su kapitonu peliuku, audros debesis Disonansas, dinamiška kamera. */
import * as THREE from "/slibino-sala/three.module.min.js";
const PI = Math.PI, D2R = PI / 180, RS = 7.2, RD = 4.25;            /* salų rato ir laivo prieplaukų spinduliai */
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.78, metalness: 0 }, o || {}));
const basic = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
function rbox(w, h, d, r, seg){ r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3); const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, PI / 2); s.absarc(-x, y, r, PI / 2, PI); s.absarc(-x, -y, r, PI, PI * 1.5); s.absarc(x, -y, r, PI * 1.5, PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: seg || 3, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * r) / 2); return g; }
function slab(pts, h, b, seg){ const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], -p[1]) : s.moveTo(p[0], -p[1])); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * (b || 0), bevelEnabled: !!b, bevelThickness: b || 0, bevelSize: b || 0, bevelOffset: -(b || 0), bevelSegments: seg || 2 }); g.rotateX(-PI / 2); g.translate(0, b || 0, 0); return g; }
function mesh(geo, material, p, x, y, z, cast){ const m = new THREE.Mesh(geo, material); m.position.set(x || 0, y || 0, z || 0); m.castShadow = cast !== false; m.receiveShadow = true; if(p) p.add(m); return m; }
const grp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if(p) p.add(g); return g; };
function ctex(w, h, draw){ const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
let seedV = 12345; const rnd = () => { seedV = (seedV * 1664525 + 1013904223) % 4294967296; return seedV / 4294967296; };
/* šiltos spalvos diezams, vėsios bemoliams (0 – C, 1…6 – diezai, 7…11 – bemoliai) */
const HUE = ["#f2b01e", "#ff9a3a", "#f97a3a", "#ee5a44", "#e2466a", "#d23f8f", "#b04fc0", "#8f55c8", "#7a5fd8", "#5a6fe0", "#3f86e0", "#3fa9e8"];
export const SPALVOS = HUE;

export function kurk(cv, PELE){
  const maza = Math.min(innerWidth, innerHeight) < 700;
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: false });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(); sc.fog = new THREE.Fog(0xc4ecf7, 75, 190);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9fe0ee, 1.35), sun = new THREE.DirectionalLight(0xfff4dc, 2.2);
  sun.position.set(-9, 16, 8); sun.castShadow = true; sun.shadow.mapSize.set(maza ? 1024 : 2048, maza ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -11.5, right: 11.5, top: 11.5, bottom: -11.5, near: 0.5, far: 60 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  sc.add(hemi, sun, sun.target);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.5, 220);
  const POS = Array.from({ length: 12 }, (_, i) => [Math.sin(i * 30 * D2R) * RS, -Math.cos(i * 30 * D2R) * RS]);
  const dok = i => i < 0 ? [0, 0.4] : [Math.sin(i * 30 * D2R) * RD, -Math.cos(i * 30 * D2R) * RD];      /* −1 – rato vidurys */
  const TW = []; const ease = { o: u => 1 - (1 - u) ** 3, io: u => u * u * (3 - 2 * u), l: u => u, b: u => { const c = 1.70158; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; } };
  const tw = (dur, fn, e) => new Promise(res => TW.push({ t: 0, dur, fn, e: ease[e || "o"], res }));
  const S = { t: 0, audra: 0, audraR: 0, audraKamp: 0.6, bosas: false, finK: null, draug: 0, pele: "idle", greitis: 0, W: 1, H: 1, vis: { x: 0, y: 0, w: 1, h: 1 }, tems: 0 };

  /* ---------------- jūra: banguojantis paviršius, judančios bangelės, seklumos ir putos aplink salas ---------------- */
  const UN = { uT: { value: 0 }, uAmp: { value: 0.07 }, uIsl: { value: POS.map(p => new THREE.Vector2(p[0], p[1])) }, uStorm: { value: new THREE.Vector4(0, -40, 8, 0) }, uDark: { value: 0 } };
  const WAVE = `float kvW(vec2 p, float t){ return sin(p.x * 0.55 + t * 1.15) * 0.5 + sin(p.y * 0.8 - t * 0.9 + p.x * 0.35) * 0.34 + sin((p.x - p.y) * 1.7 + t * 1.9) * 0.16; }`;
  const seaM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.04 });
  seaM.onBeforeCompile = sh => { Object.assign(sh.uniforms, UN);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT; uniform float uAmp; varying vec2 vP; varying float vH;\n" + WAVE)
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position); vP = vec2(position.x, -position.y); float kvF = 1.0 - smoothstep(20.0, 27.0, length(vP)); vH = kvW(vP, uT) * kvF; transformed.z += vH * uAmp;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uT; uniform vec2 uIsl[12]; uniform vec4 uStorm; uniform float uDark; varying vec2 vP; varying float vH;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec2 p = vP; float d = length(p);
        vec3 c = mix(vec3(0.33, 0.85, 0.90), vec3(0.10, 0.60, 0.83), smoothstep(3.0, 30.0, d));
        c = mix(c, vec3(0.42, 0.90, 0.92), smoothstep(5.5, 0.0, d) * 0.5);
        c += vH * 0.045;
        float w1 = sin(p.x * 1.9 + sin(p.y * 0.8 + uT * 0.5) * 1.6 + uT * 0.8), w2 = sin(p.y * 2.7 + sin(p.x * 1.2 - uT * 0.45) * 1.3 - uT * 0.6), w3 = sin((p.x + p.y) * 0.9 - uT * 0.35);
        float cr = smoothstep(0.86, 0.985, w1 * 0.5 + 0.5) * smoothstep(0.35, 0.9, w2 * 0.5 + 0.5) * (0.55 + 0.45 * w3);
        c = mix(c, vec3(1.0), clamp(cr, 0.0, 1.0) * 0.62 * (1.0 - smoothstep(26.0, 60.0, d)));
        float sh2 = 0.0, fm = 0.0;
        for(int i = 0; i < 12; i++){ vec2 q = p - uIsl[i]; float di = length(q), an = atan(q.y, q.x); float rr = 1.62 + 0.07 * sin(an * 5.0 + float(i) * 1.7) + 0.06 * sin(uT * 1.4 + float(i));
          sh2 = max(sh2, 1.0 - smoothstep(1.2, 2.7, di)); fm = max(fm, (1.0 - smoothstep(0.0, 0.085, abs(di - rr))) * step(0.15, 0.5 + 0.5 * sin(an * 7.0 + uT * 0.7 + float(i)))); fm = max(fm, (1.0 - smoothstep(0.0, 0.05, abs(di - rr - 0.42 - 0.1 * sin(uT * 1.1 + float(i) * 2.0)))) * 0.45 * step(0.45, 0.5 + 0.5 * sin(an * 4.0 - uT * 0.5))); }
        c = mix(c, vec3(0.62, 0.96, 0.91), sh2 * 0.8); c = mix(c, vec3(1.0), fm * 0.85);
        float sd = (1.0 - smoothstep(uStorm.z * 0.25, uStorm.z, length(p - uStorm.xy))) * uStorm.w; c = mix(c, vec3(0.17, 0.2, 0.42), sd); c *= 1.0 - uDark * 0.4;
        diffuseColor.rgb = c;`); };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(56, 56, maza ? 84 : 112, maza ? 84 : 112), seaM); sea.rotation.x = -PI / 2; sea.receiveShadow = true; sc.add(sea);
  const sea2 = new THREE.Mesh(new THREE.RingGeometry(27.9, 220, 48, 1), seaM); sea2.rotation.x = -PI / 2; sc.add(sea2);
  const bangaY = (x, z, t) => (Math.sin(x * 0.55 + t * 1.15) * 0.5 + Math.sin(z * 0.8 - t * 0.9 + x * 0.35) * 0.34 + Math.sin((x - z) * 1.7 + t * 1.9) * 0.16) * UN.uAmp.value;

  /* ---------------- salos ---------------- */
  const sand = mat("#f6dc9a", { roughness: 1 }), grass = mat("#7fcf62", { roughness: 1 }), grassD = mat("#5cb552", { roughness: 1 }), rock = mat("#a9a7b5", { roughness: 1, flatShading: true }), white = mat("#ffffff", { roughness: 0.7 }), trunk = mat("#a9744a"), leaf = mat("#3fa85a", { roughness: 0.9 }), navy = mat("#3a4a66"), gold = mat("#ffd23f");
  const ring = (rad, wob, seed, n) => Array.from({ length: n || 18 }, (_, i) => { const a = i / (n || 18) * PI * 2, k = 1 + wob * Math.sin(a * 3 + seed) + wob * 0.6 * Math.sin(a * 5 + seed * 2.3); return [Math.cos(a) * rad * k, Math.sin(a) * rad * k]; });
  function palm(p, x, z, s, lean){ const g = grp(p, x, 0.3, z); g.scale.setScalar(s); const t = mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.0, 7), trunk, g, lean * 0.15, 0.5, 0); t.rotation.z = -lean * 0.3; const top = grp(g, lean * 0.3, 1.0, 0);
    for(let i = 0; i < 6; i++){ const a = i / 6 * PI * 2 + 0.3, l = mesh(new THREE.SphereGeometry(0.3, 8, 6), i % 2 ? leaf : grassD, top, Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26); l.scale.set(1, 0.22, 0.45); l.rotation.y = -a; l.rotation.z = -0.5; } mesh(new THREE.SphereGeometry(0.07, 6, 5), mat("#7a4a22"), g, lean * 0.3, 0.95, 0.05); return top; }
  const haloT = ctex(128, 128, g => { const q = g.createRadialGradient(64, 64, 2, 64, 64, 62); q.addColorStop(0, "rgba(255,250,200,1)"); q.addColorStop(0.3, "rgba(255,225,110,.55)"); q.addColorStop(1, "rgba(255,210,80,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const spindT = ctex(64, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "rgba(255,244,170,.95)"); q.addColorStop(1, "rgba(255,244,170,0)"); g.fillStyle = q; g.beginPath(); g.moveTo(w * 0.42, 0); g.lineTo(w * 0.58, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); });
  const ISL = [], palmes = [];
  POS.forEach((p, i) => {
    const g = grp(sc, p[0], 0, p[1]), sd = i * 1.7 + 0.4; g.rotation.y = -i * 30 * D2R;                       /* salos „priekis“ (+z) žiūri į rato centrą */
    mesh(slab(ring(1.24, 0.07, sd), 0.2, 0.07, 3), sand, g, 0, -0.02, 0); mesh(slab(ring(0.88, 0.09, sd + 1), 0.16, 0.06, 3), i % 3 ? grass : grassD, g, 0.05, 0.14, -0.05);
    /* švyturys */
    const L = grp(g, 0, 0.3, -0.12); L.scale.setScalar(1.08); const cm = mat("#aab0bf", { roughness: 0.6 }), lm = mat("#727888", { emissive: "#000000", emissiveIntensity: 1.2, roughness: 0.4 });
    mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.16, 16), rock, L, 0, 0.08, 0); mesh(new THREE.CylinderGeometry(0.22, 0.33, 1.5, 18), white, L, 0, 0.9, 0);
    mesh(new THREE.CylinderGeometry(0.262, 0.292, 0.3, 18), cm, L, 0, 0.55, 0); mesh(new THREE.CylinderGeometry(0.228, 0.25, 0.26, 18), cm, L, 0, 1.2, 0);
    mesh(new THREE.BoxGeometry(0.12, 0.22, 0.05), navy, L, 0, 0.3, 0.325); mesh(new THREE.BoxGeometry(0.08, 0.12, 0.05), navy, L, 0, 0.9, 0.262);
    mesh(new THREE.CylinderGeometry(0.33, 0.3, 0.07, 18), navy, L, 0, 1.68, 0); for(let k = 0; k < 8; k++){ const a = k / 8 * PI * 2; mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 5), navy, L, Math.cos(a) * 0.3, 1.79, Math.sin(a) * 0.3, false); } mesh(new THREE.TorusGeometry(0.3, 0.012, 5, 20), navy, L, 0, 1.87, 0, false).rotation.x = PI / 2;
    mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 12), lm, L, 0, 1.86, 0, false); mesh(new THREE.ConeGeometry(0.27, 0.3, 14), cm, L, 0, 2.16, 0); mesh(new THREE.SphereGeometry(0.05, 8, 6), gold, L, 0, 2.33, 0);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })); halo.position.set(0, 1.86, 0); halo.scale.setScalar(1.7); L.add(halo);
    const sp = grp(L, 0, 1.86, 0); for(const k of [1, -1]) for(const vert of [0, 1]){ const b = new THREE.Mesh(new THREE.PlaneGeometry(vert ? 0.9 : 1.5, 3.4), new THREE.MeshBasicMaterial({ map: spindT, transparent: true, opacity: 0, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, fog: false })); b.rotation.order = "YXZ"; b.rotation.x = k * PI / 2; b.rotation.y = 0; if(vert) b.rotation.z = PI / 2; b.position.z = -k * 1.7; sp.add(b); }
    palmes.push(palm(g, 0.62, 0.3, 0.85 + (i % 3) * 0.1, 1)); if(i % 2 === 0) palmes.push(palm(g, -0.62, -0.35, 0.7, -1));
    if(i % 3 === 1){ const h = grp(g, -0.55, 0.3, 0.42); h.scale.setScalar(1.1); h.rotation.y = 0.5; mesh(rbox(0.42, 0.32, 0.36, 0.03), white, h, 0, 0.16, 0); const rf = mesh(new THREE.ConeGeometry(0.36, 0.26, 4), cm, h, 0, 0.45, 0); rf.rotation.y = PI / 4; mesh(new THREE.BoxGeometry(0.1, 0.17, 0.02), mat("#7a4a22"), h, 0, 0.1, 0.19, false); }
    if(i % 4 === 2){ mesh(new THREE.SphereGeometry(0.22, 8, 6), grassD, g, -0.5, 0.42, 0.5); mesh(new THREE.SphereGeometry(0.16, 8, 6), leaf, g, -0.25, 0.4, 0.62); }
    for(let k = 0; k < 3; k++){ const a = sd + k * 2.2, rk = mesh(new THREE.DodecahedronGeometry(0.14 + (k % 2) * 0.08, 0), rock, g, Math.cos(a) * 1.18, 0.08, Math.sin(a) * 1.18); rk.rotation.set(a, a * 2, 0); }
    /* vėliavėlė */
    const fg = grp(g, 0.28, 0.3, 0.6), fm = mat("#b9bfcc", { emissive: "#000000", emissiveIntensity: 0.3 }); mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 6), mat("#8a5a2e"), fg, 0, 0.475, 0); const fl = mesh(new THREE.BoxGeometry(0.46, 0.28, 0.03), fm, fg, 0.25, 0.78, 0); mesh(new THREE.SphereGeometry(0.045, 8, 6), gold, fg, 0, 0.97, 0);
    ISL.push({ g, cm, lm, halo, sp, fm, fl, lit: false, k: 0, spal: new THREE.Color(HUE[i]) });
  });
  const PILKA = new THREE.Color("#aab0bf"), GELT = new THREE.Color("#fff3a0"), TAMSI = new THREE.Color("#727888");
  function svytRodyk(I){ const k = I.k; I.cm.color.copy(PILKA).lerp(I.spal, k); I.lm.color.copy(TAMSI).lerp(GELT, k); I.lm.emissive.setRGB(1 * k, 0.82 * k, 0.25 * k); I.halo.material.opacity = 0.95 * k; I.sp.children.forEach(b => b.material.opacity = 0.34 * k); }
  function svyturys(i, on, anim){ const I = ISL[i]; I.lit = !!on; if(!anim){ I.k = on ? 1 : 0; svytRodyk(I); return Promise.resolve(); } const k0 = I.k; return tw(0.9, u => { I.k = lerp(k0, on ? 1 : 0, u); svytRodyk(I); I.halo.scale.setScalar(1.7 + Math.sin(u * PI) * 2.2); }, "o"); }
  function veliava(i, sp){ const I = ISL[i]; I.fm.color.set(sp || "#b9bfcc"); I.fm.emissive.set(sp || "#000000"); }

  /* pasirinktos salos žiedai ir kurso taškeliai */
  const ziedai = [[1.62, 1], [2.0, 0.5]].map(([rad, op]) => { const m = new THREE.Mesh(new THREE.RingGeometry(rad, rad + 0.17, 48), basic("#ff8a2a", { transparent: true, opacity: op, depthWrite: false, fog: false })); m.rotation.x = -PI / 2; m.position.y = 0.12; m.visible = false; m.userData.op = op; sc.add(m); return m; });
  const kursas = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.11, 12), basic("#ff8a2a", { transparent: true, opacity: 0.95, depthWrite: false })); m.rotation.x = -PI / 2; m.visible = false; sc.add(m); return m; });
  let zym = { i: -1, sp: "#ff8a2a" };
  function zymek(i, sp){ zym = { i: i == null ? -1 : i, sp: sp || "#ff8a2a" }; ziedai.forEach(m => { m.visible = zym.i >= 0; m.material.color.set(zym.sp); if(zym.i >= 0) m.position.set(POS[zym.i][0], 0.12, POS[zym.i][1]); });
    const rod = zym.i >= 0 && zym.i !== LV.i && !LV.plaukia; kursas.forEach((m, k) => { m.visible = rod; if(rod){ const q = kelias(LV.i, zym.i, (k + 1) / 15); m.position.set(q[0], 0.1, q[1]); m.material.color.set(zym.sp); } }); }

  /* ---------------- burlaivis „Harmonija“ ---------------- */
  const ship = grp(sc, 0, 0, 0), SK = 1.45; ship.scale.setScalar(SK); const korp = grp(ship);
  const hullPts = (k, b) => [[-0.42 * k, -1.02 * b], [0.42 * k, -1.02 * b], [0.52 * k, -0.3 * b], [0.46 * k, 0.45 * b], [0.22 * k, 0.95 * b], [0, 1.22 * b], [-0.22 * k, 0.95 * b], [-0.46 * k, 0.45 * b], [-0.52 * k, -0.3 * b]], flip = pts => pts.map(p => [p[0], -p[1]]);
  mesh(slab(flip(hullPts(0.86, 0.96)), 0.3, 0.05, 2), mat("#b9433a", { roughness: 0.6 }), korp, 0, -0.08, 0); mesh(slab(flip(hullPts(1, 1)), 0.26, 0.05, 2), mat("#e5584d", { roughness: 0.6 }), korp, 0, 0.16, 0);
  mesh(slab(flip(hullPts(1.05, 1.02)), 0.08, 0.03, 2), mat("#fff3d6", { roughness: 0.7 }), korp, 0, 0.4, 0); mesh(slab(flip(hullPts(0.9, 0.95)), 0.03, 0, 1), mat("#e2b477", { roughness: 0.9 }), korp, 0, 0.47, 0, false);
  for(const s of [-1, 1]) for(const z of [-0.5, 0, 0.45]){ const ph = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), mat("#ffd23f", { metalness: 0.3, roughness: 0.4 }), korp, s * (z > 0.3 ? 0.485 : 0.535), 0.28, z, false); ph.rotation.z = PI / 2; }
  const MZ = 0.42; mesh(new THREE.CylinderGeometry(0.035, 0.05, 2.25, 8), mat("#8a5a2e"), korp, 0, 0.48 + 1.12, MZ);
  const bures = [];
  function sail(pts, draw){ const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0, Q = 240;
    const t = ctex(Math.round(w * Q), Math.round(h * Q), (g, cw, ch) => { const X = x => (x - x0) / w * cw, Y = y => (1 - (y - y0) / h) * ch; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.fillStyle = "#fffaf0"; g.fill(); g.save(); g.clip(); draw && draw(g, cw, ch); g.restore(); g.strokeStyle = "#e8d5a8"; g.lineWidth = 7; g.stroke(); });
    const geo = new THREE.PlaneGeometry(w, h, 8, 8), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: 2, roughness: 1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22 })); m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 }); m.castShadow = true; m.rotation.y = -PI / 2; m.position.set(0, (y0 + y1) / 2, (x0 + x1) / 2); korp.add(m);
    bures.push({ m, p0: geo.attributes.position.array.slice(), w, h, k: x1 > MZ + 0.2 ? 1 : -1 }); return m; }
  sail([[MZ - 0.06, 2.62], [MZ - 0.06, 1.0], [-0.4, 1.08]], (g, w, h) => { g.fillStyle = "#ffb03a"; g.fillRect(0, h * 0.62, w, h * 0.1); g.fillStyle = "#3f86e0"; g.fillRect(0, h * 0.76, w, h * 0.07);
    g.fillStyle = "#e0641a"; const k = w / 150; g.save(); g.translate(w * 0.7, h * 0.42); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, 21 * k, 15 * k, 0, 0, 7); g.fill(); g.restore(); g.fillRect(w * 0.7 + 14 * k, h * 0.42 - 84 * k, 7 * k, 82 * k); g.beginPath(); g.moveTo(w * 0.7 + 21 * k, h * 0.42 - 84 * k); g.quadraticCurveTo(w * 0.7 + 53 * k, h * 0.42 - 68 * k, w * 0.7 + 42 * k, h * 0.42 - 32 * k); g.quadraticCurveTo(w * 0.7 + 40 * k, h * 0.42 - 56 * k, w * 0.7 + 21 * k, h * 0.42 - 63 * k); g.fill(); });
  sail([[MZ + 0.06, 2.55], [MZ + 0.1, 0.95], [1.42, 0.72]], (g, w, h) => { g.fillStyle = "#e5584d"; for(let i = 0; i < 5; i++) g.fillRect(0, h * (0.3 + i * 0.16), w, h * 0.06); });
  { const bm = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), mat("#8a5a2e"), korp, 0, 1.03, MZ - 0.45); bm.rotation.x = PI / 2 - 0.09; const bs = mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.6, 6), mat("#8a5a2e"), korp, 0, 0.6, 1.2); bs.rotation.x = PI / 2 - 0.25; }
  const vimp = mesh(new THREE.BoxGeometry(0.02, 0.2, 0.42), mat("#e5484d", { emissive: "#e5484d", emissiveIntensity: 0.3 }), korp, 0, 2.72, MZ - 0.24); mesh(new THREE.SphereGeometry(0.05, 8, 6), gold, korp, 0, 2.86, MZ);
  mesh(new THREE.BoxGeometry(0.1, 0.42, 0.08), mat("#8a5a2e"), korp, 0, 0.7, -0.5); const vairas = grp(korp, 0, 0.92, -0.45); mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 20), mat("#c98a1e", { metalness: 0.3, roughness: 0.4 }), vairas); for(let i = 0; i < 4; i++){ const s = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 5), mat("#8a5a2e"), vairas); s.rotation.z = i * PI / 4; }
  mesh(rbox(0.26, 0.22, 0.26, 0.03), mat("#dba765"), korp, -0.2, 0.6, 0.72); mesh(new THREE.TorusGeometry(0.1, 0.035, 6, 14), mat("#e8d5a8"), korp, 0.22, 0.52, 0.62).rotation.x = PI / 2;
  mesh(new THREE.SphereGeometry(0.06, 10, 8), mat("#fff3a0", { emissive: "#ffd84a", emissiveIntensity: 1 }), korp, 0, 0.78, 1.42, false);
  /* kapitonas peliukas */
  const pm = PELE.make(THREE, { shirt: "#27408b", stripe: "#ffd23f", shorts: "#fff3d6", shoe: "#e5484d", hat: "cap", hatC: "#ffffff", scarf: "#e5484d" }); pm.traverse(x => { if(x.isMesh) x.castShadow = true; });
  pm.position.set(0.05, 0.49, -0.84); pm.scale.setScalar(1.3); korp.add(pm);
  { const hd = pm.userData.rig.head; const band = new THREE.Mesh(new THREE.CylinderGeometry(0.213, 0.213, 0.05, 24), mat("#16304a")); band.position.y = 0.125; band.scale.set(1.06, 1, 1.02); hd.add(band); const em = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat("#ffd23f", { metalness: 0.3 })); em.position.set(0, 0.16, 0.2); hd.add(em);
    const vz = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.022, 20), mat("#16304a")); vz.position.set(0, 0.116, 0.19); vz.scale.z = 0.9; vz.rotation.x = 0.1; hd.add(vz); }
  /* putos prie laivo */
  const foamT = ctex(128, 128, g => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.6, "rgba(255,255,255,.7)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const putos = []; const foam = (x, z, rx, rz, op, jud) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, rz * 2), new THREE.MeshBasicMaterial({ map: foamT, transparent: true, opacity: op, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, 0.03, z); ship.add(m); putos.push({ m, op, jud }); };
  foam(0, 0, 0.85, 1.5, 0.45, 0); for(let i = 0; i < 6; i++) foam((i % 2 ? 0.22 : -0.22) * (1 + i * 0.3), -1.15 - i * 0.3, 0.26 + i * 0.03, 0.26, 0.9 - i * 0.11, 1); foam(0.3, 1.15, 0.3, 0.2, 0.9, 1); foam(-0.3, 1.15, 0.3, 0.2, 0.9, 1);
  /* pėdsakas vandenyje */
  const pedsakas = Array.from({ length: 26 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: foamT, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -PI / 2; m.visible = false; sc.add(m); return { m, a: 9 }; }); let pedI = 0, pedT = 0;

  const LV = { i: 0, x: 0, z: 0, ry: 0, plaukia: false, kamp: 0 };
  /* kelias tarp dviejų salų prieplaukų – lankas per rato vidų */
  function kelias(a, b, u){ const A = dok(a), B = dok(b); let d = Math.abs(a - b); d = Math.min(d, 12 - d); const k = a < 0 || b < 0 ? 1 : d <= 1 ? 0.92 : d <= 3 ? 0.62 : 0.3, cx = (A[0] + B[0]) / 2 * k, cz = (A[1] + B[1]) / 2 * k, v = 1 - u; return [v * v * A[0] + 2 * v * u * cx + u * u * B[0], v * v * A[1] + 2 * v * u * cz + u * u * B[1]]; }
  const tang = i => i < 0 ? PI / 2 : -i * 30 * D2R + PI / 2;                     /* laivo kryptis prie salos: pagal laikrodžio rodyklę (liestinė) */
  function statyk(i){ LV.i = i; const p = dok(i); LV.x = p[0]; LV.z = p[1]; LV.ry = tang(i); LV.plaukia = false; S.greitis = 0; zymek(zym.i, zym.sp); }
  const kampSk = (a, b) => { let d = (b - a) % (2 * PI); if(d > PI) d -= 2 * PI; if(d < -PI) d += 2 * PI; return d; };
  async function plauk(i, dur){
    if(i === LV.i){ return; } const a = LV.i; let d = Math.abs(a - i); d = Math.min(d, 12 - d); if(a < 0 || i < 0) d = 2; dur = dur || (1.15 + d * 0.22); LV.plaukia = true; kursas.forEach(m => m.visible = false);
    const ry0 = LV.ry; let pr = [LV.x, LV.z];
    await tw(dur, u => { const q = kelias(a, i, u), q2 = kelias(a, i, Math.min(1, u + 0.02)); let ty = Math.atan2(q2[0] - q[0], q2[1] - q[1]); if(u > 0.86) ty = ty + kampSk(ty, tang(i)) * ((u - 0.86) / 0.14); const k = Math.min(1, u * 5); LV.ry = ry0 + kampSk(ry0, ty) * k; if(u >= 0.2) LV.ry = ty; LV.x = q[0]; LV.z = q[1]; S.greitis = Math.sin(Math.min(1, u * 1.15) * PI) * 1; pr = q; }, "io");
    statyk(i);
  }

  /* ---------------- debesys, Disonansas, žuvėdros, plūdurai, delfinai ---------------- */
  function cloud(x, y, z, s, col, em){ const g = grp(sc, x, y, z), m = mat(col, { roughness: 1, emissive: em || col, emissiveIntensity: em ? 0.5 : 0.35 }); [[0, 0, 0, 1], [0.95, 0.12, 0.1, 0.8], [-0.95, 0.05, 0, 0.75], [0.35, 0.45, -0.1, 0.72], [-0.4, 0.3, 0.25, 0.6], [1.6, -0.08, 0, 0.5], [-1.55, -0.1, 0.1, 0.45]].forEach(c => { const b = mesh(new THREE.SphereGeometry(c[3], 16, 12), m, g, c[0], c[1], c[2]); b.scale.y = 0.72; }); g.scale.setScalar(s); g.userData.m = m; return g; }
  const debesys = [cloud(-14, 6.4, 15, 1.0, "#ffffff"), cloud(12, 7, 18, 0.8, "#ffffff"), cloud(-9, 7.2, -17, 0.9, "#ffffff"), cloud(8, 7.6, -20, 1.1, "#ffffff")];
  /* Disonansas */
  const DIS = grp(sc, 0, 6, -24), disM = mat("#6a61a8", { roughness: 1, emissive: "#3a3270", emissiveIntensity: 0.55 }), disM2 = mat("#8078bf", { roughness: 1, emissive: "#463d86", emissiveIntensity: 0.5 });
  [[0, 0, 0, 1.25], [1.25, 0.1, 0.1, 1.0], [-1.25, 0.05, 0, 0.95], [0.5, 0.62, -0.1, 0.92], [-0.55, 0.5, -0.15, 0.85], [2.1, -0.12, 0, 0.66], [-2.05, -0.15, 0.1, 0.6], [0.1, -0.05, 0.75, 0.82], [1.1, 0.2, -0.7, 0.8], [-1.0, 0.25, -0.75, 0.8]].forEach((c, i) => { const b = mesh(new THREE.SphereGeometry(c[3], 18, 14), i % 3 === 2 ? disM2 : disM, DIS, c[0], c[1], c[2]); b.scale.y = 0.74; });
  const veid = grp(DIS, 0, -0.05, 1.3), akM = basic("#ffffff"), vyzM = basic("#1c1840"), antM = basic("#2b2560");
  const akys = [-1, 1].map(s => { const a = grp(veid, s * 0.42, 0.12, 0); const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), akM); b.scale.set(1, 1.1, 0.5); a.add(b); const v = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), vyzM); v.position.set(-s * 0.04, -0.03, 0.11); a.add(v); const an = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.08), antM); an.position.set(0, 0.3, 0.1); an.rotation.z = -s * 0.5; a.add(an); return { a, v, an, s }; });
  const burna = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 8, 20, PI), antM); burna.position.set(0, -0.42, 0.05); veid.add(burna);
  const skruost = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), basic("#ff9fb5", { transparent: true, opacity: 0 })); m.position.set(s * 0.78, -0.2, 0.02); veid.add(m); return m; });
  const zaib = (() => { const b = new THREE.Shape(); [[0, 0], [0.5, 0], [0.22, -0.8], [0.6, -0.8], [-0.2, -2.1], [0.05, -1.1], [-0.3, -1.1]].forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); const m = new THREE.Mesh(new THREE.ShapeGeometry(b), basic("#ffe45a", { side: 2, fog: false })); m.position.set(0.2, -0.7, 0.4); m.scale.setScalar(1.5); m.visible = false; DIS.add(m); return m; })();
  const lietus = Array.from({ length: 34 }, () => { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.5), basic("#dfe6ff", { transparent: true, opacity: 0.75, side: 2 })); d.userData = { x: (rnd() - 0.5) * 4.6, z: (rnd() - 0.5) * 2.6, f: rnd() }; d.rotation.z = -0.2; DIS.add(d); return d; });
  const vaiv = grp(DIS, 0, 0.2, -0.6); ["#e5484d", "#ff9a3a", "#ffd23f", "#4fbf6b", "#3f86e0", "#8f55c8"].forEach((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(2.9 - i * 0.17, 0.085, 8, 40, PI), basic(c, { transparent: true, opacity: 0.92, fog: false })); vaiv.add(m); }); vaiv.visible = false;
  const DISsp = [new THREE.Color("#6a61a8"), new THREE.Color("#3a3270"), new THREE.Color("#8078bf"), new THREE.Color("#463d86")], BALTA = new THREE.Color("#ffffff"), BALTE = new THREE.Color("#b8c6dc");
  function gull(x, y, z, s){ const g = grp(sc, x, y, z); g.scale.setScalar(s || 1); const wm = mat("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.3 }); mesh(new THREE.SphereGeometry(0.12, 10, 8), wm, g, 0, 0, 0).scale.set(0.8, 0.7, 1.9); const sp = [-1, 1].map(k => { const piv = grp(g, k * 0.04, 0.03, 0), w = mesh(new THREE.BoxGeometry(0.52, 0.03, 0.2), wm, piv, k * 0.26, 0, 0), tip = mesh(new THREE.BoxGeometry(0.3, 0.03, 0.15), navy, piv, k * 0.6, 0, -0.03); return { piv, k }; }); mesh(new THREE.ConeGeometry(0.035, 0.12, 6), mat("#f2a01e"), g, 0, 0, 0.26).rotation.x = PI / 2; return { g, sp, c: [x, z], y, r: 1.6 + rnd() * 1.6, f: rnd() * 6, v: 0.35 + rnd() * 0.25 }; }
  const zuv = [gull(10.5, 4.6, -7, 0.85), gull(-10.5, 5, 3, 0.8), gull(-8, 4.4, -9, 0.8), gull(9, 5.2, 8, 0.75), gull(0, 6.2, -13, 0.8)];
  const pluds = [[2.6, -0.4], [1.2, 2.6], [-2.4, 1.2], [0.2, -2.6], [-2.3, -1.6], [10.5, 3.5], [-10.2, -4.2]].map(([x, z], i) => { const g = grp(sc, x, 0, z); mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.16, 12), mat("#e5484d"), g, 0, 0.08, 0); mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.14, 12), white, g, 0, 0.23, 0); mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 6), navy, g, 0, 0.45, 0); mesh(new THREE.SphereGeometry(0.06, 8, 6), mat("#ffd23f", { emissive: "#ffd23f", emissiveIntensity: 0.6 }), g, 0, 0.64, 0); return { g, x, z, f: i * 1.3 }; });
  const delf = [[0.9, 0.6, 0], [1.5, -0.2, 1.4], [-10.5, 5.5, 3]].map(([x, z, f]) => { const g = grp(sc, x, 0, z), k = grp(g); const b = mesh(new THREE.SphereGeometry(0.2, 14, 10), mat("#6f8fc8", { roughness: 0.4 }), k); b.scale.set(0.7, 0.75, 2.5); mesh(new THREE.SphereGeometry(0.13, 10, 8), mat("#dfe9f7", { roughness: 0.5 }), k, 0, -0.06, 0.1).scale.set(0.7, 0.6, 2.2); const f1 = mesh(new THREE.ConeGeometry(0.09, 0.24, 6), mat("#5f7fb8"), k, 0, 0.19, -0.05); f1.rotation.x = -0.5; const uo = mesh(new THREE.BoxGeometry(0.34, 0.03, 0.16), mat("#5f7fb8"), k, 0, 0, -0.52); mesh(new THREE.ConeGeometry(0.06, 0.2, 6), mat("#6f8fc8"), k, 0, -0.01, 0.55).rotation.x = PI / 2; const zd = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 24), basic("#ffffff", { transparent: true, opacity: 0, depthWrite: false })); zd.rotation.x = -PI / 2; zd.position.y = 0.06; g.add(zd); return { g, k, zd, f, x, z }; });
  { const g = grp(sc, 9.6, 0, 6.3); g.rotation.y = 0.8; mesh(slab([[-0.2, -0.45], [0.2, -0.45], [0.24, 0.1], [0, 0.55], [-0.24, 0.1]], 0.16, 0.04, 2), mat("#3f86e0"), g, 0, 0.0, 0); mesh(new THREE.BoxGeometry(0.34, 0.03, 0.1), mat("#fff3d6"), g, 0, 0.17, -0.1); pluds.push({ g, x: 9.6, z: 6.3, f: 2.2, valt: 1 }); }
  /* fejerverkai */
  const FN = 420, fGeo = new THREE.BufferGeometry(), fPos = new Float32Array(FN * 3), fCol = new Float32Array(FN * 3), fV = new Float32Array(FN * 3), fA = new Float32Array(FN).fill(9); fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3)); fGeo.setAttribute("color", new THREE.BufferAttribute(fCol, 3));
  const fej = new THREE.Points(fGeo, new THREE.PointsMaterial({ size: 0.17, vertexColors: true, transparent: true, depthWrite: false, map: foamT, fog: false, blending: THREE.AdditiveBlending })); fej.frustumCulled = false; fej.visible = false; sc.add(fej); let fI = 0;
  function fejerverkas(x, y, z, sp){ fej.visible = true; const c = new THREE.Color(sp || HUE[Math.floor(Math.random() * 12)]); for(let k = 0; k < 60; k++){ const j = fI = (fI + 1) % FN, a = Math.random() * PI * 2, b = Math.acos(2 * Math.random() - 1), v = 2.2 + Math.random() * 1.6; fPos[j * 3] = x; fPos[j * 3 + 1] = y; fPos[j * 3 + 2] = z; fV[j * 3] = Math.sin(b) * Math.cos(a) * v; fV[j * 3 + 1] = Math.cos(b) * v + 1; fV[j * 3 + 2] = Math.sin(b) * Math.sin(a) * v; fA[j] = 0; fCol[j * 3] = c.r * 0.8; fCol[j * 3 + 1] = c.g * 0.8; fCol[j * 3 + 2] = c.b * 0.8; } }

  /* ---------------- kamera ---------------- */
  const K = { tx: 0, ty: 0, tz: 0, d: 40, el: 52 * D2R, az: 0, g: null, rh: 9.4, rv: 8, fov: 32 };
  const fit = g => { const tg = Math.tan((g.fov || 32) / 2 * D2R); return Math.max(g.rh / (tg * S.vis.w / S.H), g.rv / (tg * S.vis.h / S.H)); };
  function kamTikslas(mode, o){ o = o || {}; let g;
    if(mode === "apzv") g = { tx: 0, ty: 0.3, tz: 0.35, el: 54 * D2R, az: 0, rh: 9.35, rv: 9.1 * Math.sin(54 * D2R) + 1.0 };
    else if(mode === "apzvF") g = { tx: 0, ty: 0.3, tz: -2.4, el: 54 * D2R, az: 0, rh: 9.45, rv: 11.4 };
    else if(mode === "ratas") g = { tx: 0, ty: 0.6, tz: 0, el: 34 * D2R, az: o.az == null ? K.az + 0.6 : o.az, rh: 9.6, rv: 7.2 };
    else { const i = o.i == null ? LV.i : o.i, th = Math.max(0, i) * 30 * D2R, kr = o.kr || (Math.abs(kampSk(K.az, -th - 0.62)) < Math.abs(kampSk(K.az, -th + 0.62)) ? -1 : 1), az = -th + kr * 0.62, rad = i < 0 ? 0 : mode === "svyt" ? RS - 0.2 : mode === "laivas" ? RD + 0.1 : (RS + RD) / 2 + 0.15;
      g = { tx: Math.sin(th) * rad, ty: mode === "svyt" ? 1.5 : 1.25, tz: -Math.cos(th) * rad, el: (mode === "svyt" ? 20 : 25) * D2R, az, fov: 48, rh: mode === "arti" ? 2.95 : mode === "svyt" ? 2.5 : 2.3, rv: mode === "arti" ? 3.15 : mode === "svyt" ? 2.6 : 2.5 }; }
    g.fov = g.fov || 32; g.az = K.az + kampSk(K.az, g.az); K.g = Object.assign(g, o.g || {}); if(o.staigiai){ Object.assign(K, { tx: g.tx, ty: g.ty, tz: g.tz, el: g.el, az: g.az, fov: g.fov, rh: g.rh, rv: g.rv, d: fit(g) }); } K.mode = mode; }
  function kamStatyk(){ const ce = Math.cos(K.el); cam.aspect = S.W / S.H; cam.fov = K.fov; cam.position.set(K.tx + Math.sin(K.az) * ce * K.d, K.ty + Math.sin(K.el) * K.d, K.tz + Math.cos(K.az) * ce * K.d); cam.lookAt(K.tx, K.ty, K.tz);
    const dx = S.vis.x + S.vis.w / 2 - S.W / 2, dy = S.vis.y + S.vis.h / 2 - S.H / 2; if(Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) cam.setViewOffset(S.W, S.H, -dx, -dy, S.W, S.H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
  function dydis(W, H, vis){ S.W = W; S.H = H; S.vis = vis || { x: 0, y: 0, w: W, h: H }; r.setSize(W, H, false); if(!K.g) kamTikslas("apzv", { staigiai: 1 }); }
  const v3 = new THREE.Vector3();
  function proj(x, y, z){ v3.set(x, y, z).project(cam); return { x: (v3.x + 1) / 2 * S.W, y: (1 - v3.y) / 2 * S.H, ok: v3.z < 1 }; }
  /* salos žymos vieta ekrane: po sala (ekrano apačios kryptimi) */
  function zyma(i){ const a = K.az, p = POS[i], q = proj(p[0] + Math.sin(a) * 1.5, 0.05, p[1] + Math.cos(a) * 1.5), c = proj(p[0], 0.9, p[1]); return { x: q.x, y: q.y, cx: c.x, cy: c.y }; }

  /* ---------------- kadras ---------------- */
  const disP = { kamp: 0, rad: 24, y: 6.5 };
  function kadras(rdt){
    const dt = Math.min(0.05, rdt); S.t += dt; const t = S.t;
    for(let i = TW.length - 1; i >= 0; i--){ const a = TW[i]; a.t += rdt; const u = Math.min(1, a.t / a.dur); a.fn(a.e(u)); if(u >= 1){ TW.splice(i, 1); a.res(); } }
    S.audraR = lerp(S.audraR, S.audra, 1 - Math.exp(-dt * 1.6)); const A = S.audraR;
    UN.uT.value = t; UN.uAmp.value = 0.065 + 0.2 * A * (1 - S.draug);
    /* laivas */
    const by = bangaY(LV.x, LV.z, t), amp = 1 + A * 2.2; ship.position.set(LV.x, by * 0.8 + 0.02, LV.z); ship.rotation.y = LV.ry; korp.rotation.z = Math.sin(t * 1.3) * 0.035 * amp + (LV.plaukia ? Math.sin(t * 2.1) * 0.02 : 0); korp.rotation.x = Math.sin(t * 1.05 + 1) * 0.03 * amp - S.greitis * 0.05;
    bures.forEach(b => { const a = b.m.geometry.attributes.position, p0 = b.p0; for(let i = 0; i < a.count; i++){ const x = p0[i * 3], y = p0[i * 3 + 1], k = Math.sin((x / b.w + 0.5) * PI) * Math.sin((y / b.h + 0.5) * PI); a.array[i * 3 + 2] = k * (0.1 + 0.07 * S.greitis + 0.03 * Math.sin(t * 3 + y * 3) + 0.05 * A) * b.k; } a.needsUpdate = true; });
    vimp.rotation.y = Math.sin(t * 5) * 0.35; vairas.rotation.z = LV.plaukia ? Math.sin(t * 2.2) * 0.7 : Math.sin(t * 0.8) * 0.08;
    putos.forEach((f, i) => { f.m.material.opacity = f.op * (f.jud ? clamp(S.greitis * 1.1, 0, 1) : 0.45 + 0.25 * S.greitis) * (0.8 + 0.2 * Math.sin(t * 6 + i)); });
    pedT += dt; if(LV.plaukia && pedT > 0.07){ pedT = 0; const q = pedsakas[pedI = (pedI + 1) % pedsakas.length]; q.a = 0; q.m.visible = true; q.m.position.set(LV.x - Math.sin(LV.ry) * 1.5 + (Math.random() - 0.5) * 0.3, 0.06, LV.z - Math.cos(LV.ry) * 1.5 + (Math.random() - 0.5) * 0.3); }
    pedsakas.forEach(q => { if(q.a < 2.2){ q.a += dt; const k = q.a / 2.2; q.m.scale.setScalar(0.5 + k * 1.3); q.m.material.opacity = 0.75 * (1 - k); if(k >= 1) q.m.visible = false; } });
    /* peliukas */
    const rig = pm.userData.rig; PELE.animate(pm, S.pele === "vairas" ? "idle" : S.pele === "liudi" ? "idle" : S.pele, t);
    if(S.pele === "vairas"){ const [La, Ra] = rig.arms; La.sh.rotation.set(-1.15, 0, -0.25 + Math.sin(t * 2.2) * 0.12); La.el.rotation.set(-0.35, 0, 0); Ra.sh.rotation.set(-1.15, 0, 0.25 + Math.sin(t * 2.2) * 0.12); Ra.el.rotation.set(-0.35, 0, 0); rig.head.rotation.set(-0.08, Math.sin(t * 0.9) * 0.2, 0); }
    if(S.pele === "liudi"){ rig.head.rotation.set(0.32, Math.sin(t * 7) * 0.22, 0); rig.torso.rotation.x = 0.12; }
    { const tiks = S.pele === "vairas" ? 0 : Math.atan2(cam.position.x - ship.position.x, cam.position.z - ship.position.z) - LV.ry; pm.rotation.y += kampSk(pm.rotation.y, tiks) * (1 - Math.exp(-dt * 6)); }
    /* švyturiai */
    ISL.forEach((I, i) => { if(I.k > 0.01){ I.sp.rotation.y = t * 1.3 + i; I.halo.material.opacity = I.k * (0.8 + 0.15 * Math.sin(t * 3 + i)); } I.fl.rotation.y = 0.25 + Math.sin(t * 4 + i) * 0.25; });
    palmes.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.4 + i) * (0.05 + 0.12 * A); p.rotation.x = Math.cos(t * 1.1 + i * 2) * 0.04; });
    if(zym.i >= 0) ziedai.forEach((m, k) => { const s = 1 + Math.sin(t * 4 - k * 0.9) * 0.06; m.scale.set(s, s, 1); m.material.opacity = m.userData.op * (0.75 + 0.25 * Math.sin(t * 4 - k)); });
    /* Disonansas artėja iš už salų rato, laivo kryptimi */
    const lk = Math.atan2(LV.x, -LV.z); if(S.finK == null) disP.kamp += kampSk(disP.kamp, lk + S.audraKamp) * (1 - Math.exp(-dt * 0.9));
    const fk = S.finK, radT = fk != null ? lerp(11.3, 10.1, fk) + (S.bosas ? 0.6 : 0) : S.draug ? 12.5 : lerp(23, 6.2, A) - (A > 0.98 ? 2.2 : 0), yT = fk != null ? 2.7 + (S.bosas ? 0.4 : 0) : S.draug ? 6.2 : lerp(7.2, 4.3, A) + (S.bosas ? 0.9 : 0); if(fk != null && !S.finBuvo){ disP.rad = radT + 2.5; disP.y = yT + 0.6; disP.kamp = 0; } S.finBuvo = fk != null; disP.rad = lerp(disP.rad, radT, 1 - Math.exp(-rdt * 1.4)); disP.y = lerp(disP.y, yT, 1 - Math.exp(-rdt * 1.4));
    if(fk != null) disP.kamp += kampSk(disP.kamp, 0.12 * Math.sin(t * 0.35)) * (1 - Math.exp(-dt * 2.5));
    DIS.position.set(Math.sin(disP.kamp) * disP.rad, disP.y + Math.sin(t * 0.9) * 0.18, -Math.cos(disP.kamp) * disP.rad); DIS.rotation.y = Math.atan2(cam.position.x - DIS.position.x, cam.position.z - DIS.position.z);
    const ds = S.finK != null ? (S.bosas ? 1.4 : 1.0) * (1 + 0.22 * S.finK) : (S.bosas ? 1.65 : 1.05) * (0.8 + 0.3 * A) * (S.draug ? 0.85 : 1); DIS.scale.setScalar(lerp(DIS.scale.x, ds, 1 - Math.exp(-dt * 2)) * 1); DIS.scale.y = DIS.scale.x * (1 + Math.sin(t * 2.3) * 0.03);
    const pykt = (1 - S.draug); akys.forEach(e => { e.an.rotation.z = -e.s * (0.5 * pykt - 0.25 * S.draug) ; e.an.position.y = 0.3 + 0.06 * S.draug; e.an.visible = S.draug < 0.5; e.v.position.x = -e.s * 0.04 + Math.sin(t * 0.8) * 0.03; e.a.scale.y = Math.sin(t * 0.37) > 0.985 ? 0.15 : 1; });
    burna.rotation.z = S.draug > 0.5 ? PI : 0; burna.position.y = S.draug > 0.5 ? -0.22 : -0.42; skruost.forEach(m => m.material.opacity = S.draug * 0.8);
    disM.color.copy(DISsp[0]).lerp(BALTA, S.draug); disM.emissive.copy(DISsp[1]).lerp(BALTE, S.draug); disM2.color.copy(DISsp[2]).lerp(BALTA, S.draug); disM2.emissive.copy(DISsp[3]).lerp(BALTE, S.draug);
    const lyja = !S.draug && A > 0.3; lietus.forEach(d => { d.visible = lyja; if(lyja){ const f = (d.userData.f + t * 1.5) % 1; d.position.set(d.userData.x, -0.8 - f * 3.2, d.userData.z); d.material.opacity = 0.75 * Math.min(1, (A - 0.3) * 3) * (1 - f * 0.6); } });
    vaiv.visible = S.draug > 0.3; if(vaiv.visible) vaiv.children.forEach(m => m.material.opacity = 0.92 * clamp((S.draug - 0.3) / 0.7, 0, 1));
    UN.uStorm.value.set(DIS.position.x, DIS.position.z, 7 + 6 * A + (S.bosas ? 3 : 0), S.draug ? 0 : 0.3 + 0.5 * A); UN.uDark.value = lerp(UN.uDark.value, S.tems, 1 - Math.exp(-dt * 2));
    hemi.intensity = 1.35 * (1 - 0.3 * UN.uDark.value); sun.intensity = 2.2 * (1 - 0.45 * UN.uDark.value);
    /* žuvėdros, plūdurai, delfinai, debesys */
    zuv.forEach(z => { const a = t * z.v + z.f; z.g.position.set(z.c[0] + Math.cos(a) * z.r, z.y + Math.sin(a * 2.3) * 0.25, z.c[1] + Math.sin(a) * z.r); z.g.rotation.y = -a; z.g.rotation.z = 0.25; z.sp.forEach(w => w.piv.rotation.z = w.k * (0.25 + Math.sin(t * 7 + z.f) * 0.5)); });
    pluds.forEach(b => { b.g.position.y = bangaY(b.x, b.z, t) * 0.9; b.g.rotation.z = Math.sin(t * 1.5 + b.f) * 0.14; b.g.rotation.x = Math.cos(t * 1.2 + b.f) * 0.1; });
    delf.forEach(d => { const c = ((t + d.f * 2.1) % 7) / 1.5; if(c < 1){ d.k.visible = true; d.k.position.set(0, Math.sin(c * PI) * 0.85 - 0.25, (c - 0.5) * 1.9); d.k.rotation.x = (c - 0.5) * 2.3; d.zd.material.opacity = (1 - c) * 0.6; d.zd.scale.setScalar(0.6 + c * 1.6); d.zd.position.z = -0.9; } else { d.k.visible = false; const c2 = c - 1; d.zd.material.opacity = c2 < 0.5 ? (0.5 - c2) : 0; d.zd.position.z = 0.9; d.zd.scale.setScalar(0.6 + c2 * 2.4); } d.g.rotation.y = d.f; });
    debesys.forEach((c, i) => { c.position.x += dt * (0.12 + i * 0.03); if(c.position.x > 26) c.position.x = -26; });
    if(fej.visible){ let gyv = false; for(let j = 0; j < FN; j++){ if(fA[j] < 1.5){ gyv = true; fA[j] += dt; fV[j * 3 + 1] -= dt * 2.6; fPos[j * 3] += fV[j * 3] * dt; fPos[j * 3 + 1] += fV[j * 3 + 1] * dt; fPos[j * 3 + 2] += fV[j * 3 + 2] * dt; if(fA[j] >= 1.5) fPos[j * 3 + 1] = -50; } } fGeo.attributes.position.needsUpdate = true; fGeo.attributes.color.needsUpdate = true; fej.visible = gyv; }
    /* kamera */
    if(K.g){ const g = K.g, k = 1 - Math.exp(-rdt * (K.greit || 2.6)), dT = fit(g); K.tx = lerp(K.tx, g.tx, k); K.ty = lerp(K.ty, g.ty, k); K.tz = lerp(K.tz, g.tz, k); K.el = lerp(K.el, g.el, k); K.az = lerp(K.az, g.az, k); K.fov = lerp(K.fov, g.fov, k); K.d = fit(Object.assign({}, g, { fov: K.fov, rh: K.rh = lerp(K.rh, g.rh, k), rv: K.rv = lerp(K.rv, g.rv, k) })); }
    kamStatyk(); sun.target.position.set(0, 0, 0);
    r.render(sc, cam);
  }
  function zaibas(){ zaib.visible = true; zaib.rotation.z = (Math.random() - 0.5) * 0.5; setTimeout(() => { zaib.visible = false; }, 110); setTimeout(() => { zaib.visible = true; }, 190); setTimeout(() => { zaib.visible = false; }, 330); }
  /* istorijos kadrai ir meniu paveikslėliai: scena perpiešiama į paveikslėlį */
  function foto(tip, W, H){
    const st = { W: S.W, H: S.H, vis: S.vis, K: Object.assign({}, K), audra: S.audra, audraR: S.audraR, pele: S.pele, lit: ISL.map(I => I.k), lv: LV.i, dis: Object.assign({}, disP), tems: S.tems, dark: UN.uDark.value, bos: S.bosas };
    r.setPixelRatio(1); S.W = W; S.H = H; S.vis = { x: 0, y: 0, w: W, h: H }; r.setSize(W, H, false); S.bosas = false;
    const visi = on => ISL.forEach(I => { I.k = on ? 1 : 0; svytRodyk(I); });
    if(tip === 1){ visi(true); S.audra = S.audraR = 0; disP.rad = 60; statyk(4); S.pele = "vairas"; kamTikslas("ratas", { az: 0.35, staigiai: 1, g: { el: 30 * D2R, rh: 8.6, rv: 5.2 } }); S.tems = 0; UN.uDark.value = 0; }
    if(tip === 2){ visi(false); S.audra = S.audraR = 1; S.bosas = true; statyk(1); disP.kamp = 0.15; disP.rad = 1.5; disP.y = 5.2; S.pele = "liudi"; kamTikslas("ratas", { az: 0.25, staigiai: 1, g: { el: 24 * D2R, rh: 8.4, rv: 5.4, ty: 1.6 } }); S.tems = 1; UN.uDark.value = 1; }
    if(tip === 3){ visi(false); S.audra = S.audraR = 0.25; statyk(0); disP.kamp = 0.9; disP.rad = 19; S.pele = "cheer"; kamTikslas("laivas", { i: 0, kr: 1, staigiai: 1, g: { rh: 2.5, rv: 2.3 } }); S.tems = 0.15; UN.uDark.value = 0.15; }
    S.t += tip * 1.37; DIS.scale.setScalar((S.bosas ? 1.65 : 1.05) * (0.8 + 0.3 * S.audra)); kadras(0.001); kadras(0.001);
    const url = cv.toDataURL("image/jpeg", 0.86);
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); S.W = st.W; S.H = st.H; S.vis = st.vis; r.setSize(st.W, st.H, false); Object.assign(K, st.K); S.audra = st.audra; S.audraR = st.audraR; S.pele = st.pele; S.tems = st.tems; UN.uDark.value = st.dark; S.bosas = st.bos; Object.assign(disP, st.dis); ISL.forEach((I, i) => { I.k = st.lit[i]; svytRodyk(I); }); statyk(st.lv);
    return url;
  }
  ISL.forEach(svytRodyk); statyk(0);
  return { THREE, r, sc, cam, S, K, LV, POS, ISL, TW, tw, dydis, kadras, kamera: kamTikslas, statyk, plauk, svyturys, veliava, zymek, zaibas, fejerverkas, proj, zyma, foto, dok, DIS };
}
