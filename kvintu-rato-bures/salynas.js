/* Kvintų rato burės – 12 skirtingų salų: kiekviena tonacija turi savo kraštovaizdį ir savo švyturį.
   Diezų pusė (G…Fis) – šiltos, saulėtos salos; bemolių pusė (Des…F) – vėsesnės, šiauresnės; C – namų uostas. */
export function salynas(X){
  const { THREE, sc, mat, mesh, grp, slab, ring, rbox, POS, HUE, haloT, spindT } = X, PI = Math.PI, D2R = PI / 180;
  const R = 1.72;                                                   /* salos spindulys */
  const navy = mat("#33415c"), dark = mat("#2b3446"), gold = mat("#ffd23f", { metalness: 0.3, roughness: 0.4 }), rock = mat("#a9a7b5", { roughness: 1, flatShading: true }), rockD = mat("#7d7b8c", { roughness: 1, flatShading: true });
  const wood = mat("#a9744a"), woodD = mat("#7a5232"), white = mat("#ffffff", { roughness: 0.7 }), leaf = mat("#3fa85a", { roughness: 0.9 }), leafD = mat("#2f8a4a", { roughness: 0.9 }), pine = mat("#2f7d55", { roughness: 0.9, flatShading: true });
  const ANIM = [];                                                  /* (t, A) => void */
  const top = 0.32;

  /* ---------- statybiniai blokai ---------- */
  function namas(p, x, z, s, sienos, stogas, ry){ const h = grp(p, x, top, z); h.scale.setScalar(s); h.rotation.y = ry || 0; mesh(rbox(0.46, 0.36, 0.4, 0.03), mat(sienos), h, 0, 0.18, 0);
    const rf = mesh(new THREE.ConeGeometry(0.4, 0.3, 4), mat(stogas, { flatShading: true }), h, 0, 0.51, 0); rf.rotation.y = PI / 4; rf.scale.set(1, 1, 0.82);
    mesh(new THREE.BoxGeometry(0.1, 0.18, 0.02), woodD, h, 0.07, 0.09, 0.205, false); mesh(new THREE.BoxGeometry(0.1, 0.09, 0.02), mat("#8fd6ff"), h, -0.12, 0.22, 0.205, false); return h; }
  function egle(p, x, z, s, m){ const g = grp(p, x, top, z); g.scale.setScalar(s); mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.22, 6), woodD, g, 0, 0.11, 0); [[0.32, 0.42, 0.34], [0.25, 0.36, 0.58], [0.17, 0.3, 0.8]].forEach(([r, h, y]) => mesh(new THREE.ConeGeometry(r, h, 7), m || pine, g, 0, y, 0)); return g; }
  function palme(p, x, z, s, lean){ const g = grp(p, x, top, z); g.scale.setScalar(s); const t = mesh(new THREE.CylinderGeometry(0.045, 0.075, 1.0, 7), wood, g, lean * 0.15, 0.5, 0); t.rotation.z = -lean * 0.3; const v = grp(g, lean * 0.3, 1.0, 0);
    for(let i = 0; i < 7; i++){ const a = i / 7 * PI * 2 + 0.3, l = mesh(new THREE.SphereGeometry(0.3, 8, 6), i % 2 ? leaf : leafD, v, Math.cos(a) * 0.26, 0, Math.sin(a) * 0.26); l.scale.set(1, 0.2, 0.42); l.rotation.y = -a; l.rotation.z = -0.5; }
    mesh(new THREE.SphereGeometry(0.07, 6, 5), mat("#7a4a22"), g, lean * 0.3, 0.95, 0.05); ANIM.push((t, A) => { v.rotation.z = Math.sin(t * 1.4 + x * 3) * (0.05 + 0.12 * A); }); return g; }
  function akmuo(p, x, z, s, m){ const k = mesh(new THREE.DodecahedronGeometry(s, 0), m || rock, p, x, top - 0.05, z); k.rotation.set(x * 3, z * 5, 0); return k; }
  function krumas(p, x, z, s, m){ mesh(new THREE.SphereGeometry(s, 8, 6), m || leafD, p, x, top + s * 0.4, z).scale.y = 0.75; }
  function geles(p, n, sd, spal){ for(let i = 0; i < n; i++){ const a = sd + i * 2.39, r = 0.35 + (i * 0.37 % 0.8); mesh(new THREE.SphereGeometry(0.045, 6, 4), mat(spal[i % spal.length], { emissive: spal[i % spal.length], emissiveIntensity: 0.15 }), p, Math.cos(a) * r, top + 0.04, Math.sin(a) * r, false); } }
  function valtele(p, x, z, ry, spal){ const g = grp(p, x, 0.04, z); g.rotation.y = ry; mesh(slab([[-0.14, -0.36], [0.14, -0.36], [0.17, 0.05], [0, 0.4], [-0.17, 0.05]], 0.12, 0.03, 2), mat(spal), g, 0, 0, 0); mesh(new THREE.BoxGeometry(0.26, 0.02, 0.07), mat("#fff3d6"), g, 0, 0.12, -0.05); return g; }
  function pirsas(p, x, z, ilg, ry){ const g = grp(p, x, 0, z); g.rotation.y = ry; mesh(new THREE.BoxGeometry(0.34, 0.05, ilg), wood, g, 0, 0.2, ilg / 2); for(let k = 0; k <= 2; k++) for(const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 6), woodD, g, s * 0.15, 0.05, k * ilg / 2); return g; }

  /* ---------- švyturys: forma, aukštis, juostos ir stogas kiekvienai salai savi ---------- */
  function svyturys(p, x, z, v, acc){
    const L = grp(p, x, top, z), r = v.r, h = v.h, seg = v.forma === "kv" ? 4 : v.forma === "okt" ? 8 : 22, fs = seg < 10;
    const body = mat(v.c1, { roughness: 0.65, flatShading: fs }), cm = mat(acc, { roughness: 0.55, flatShading: fs }), lm = mat("#727888", { emissive: "#000000", emissiveIntensity: 1.2, roughness: 0.4 });
    mesh(new THREE.CylinderGeometry(r * 1.55, r * 1.75, 0.18, 14), v.pamat === "med" ? wood : rock, L, 0, 0.09, 0);
    const tw = mesh(new THREE.CylinderGeometry(r, r * v.sm, h, seg), body, L, 0, 0.18 + h / 2, 0); if(seg === 4) tw.rotation.y = PI / 4;
    const rAt = y => r * v.sm + (r - r * v.sm) * (y / h);           /* bokšto spindulys aukštyje y */
    if(v.raste === "juostos") for(let k = 0; k < v.n; k++){ const y0 = h * (k * 2 + 1) / (v.n * 2 + 1), hh = h / (v.n * 2 + 1), rr = rAt(y0 + hh / 2) + 0.012; const b = mesh(new THREE.CylinderGeometry(rr - (r * v.sm - r) / (v.n * 2 + 1) * 0.5, rr + (r * v.sm - r) / (v.n * 2 + 1) * 0.5, hh, seg), cm, L, 0, 0.18 + y0 + hh / 2, 0); if(seg === 4) b.rotation.y = PI / 4; }
    if(v.raste === "virsus"){ const hh = h * 0.32, rr = rAt(h - hh / 2) + 0.012; const b = mesh(new THREE.CylinderGeometry(r + 0.012, rAt(h - hh) + 0.012, hh, seg), cm, L, 0, 0.18 + h - hh / 2, 0); if(seg === 4) b.rotation.y = PI / 4; void rr; }
    if(v.raste === "spirale") for(let k = 0; k < 14; k++){ const y = h * (k + 0.5) / 14, a = k * 0.9, rr = rAt(y) + 0.01; const b = mesh(new THREE.BoxGeometry(0.2, h / 14 * 1.05, 0.05), cm, L, Math.cos(a) * rr, 0.18 + y, Math.sin(a) * rr, false); b.rotation.y = -a + PI / 2; }
    if(v.raste === "langai") for(let k = 0; k < 3; k++) mesh(new THREE.BoxGeometry(0.1, 0.14, 0.04), cm, L, 0, 0.18 + h * (0.3 + k * 0.22), rAt(h * (0.3 + k * 0.22)) * (seg === 4 ? 0.72 : 0.97), false);
    mesh(new THREE.BoxGeometry(0.13, 0.24, 0.05), navy, L, 0, 0.3, rAt(0.12) * (seg === 4 ? 0.72 : 0.97), false);
    const gy = 0.18 + h; mesh(new THREE.CylinderGeometry(r * 1.45, r * 1.25, 0.08, 18), dark, L, 0, gy + 0.04, 0);
    for(let k = 0; k < 10; k++){ const a = k / 10 * PI * 2; mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.17, 5), dark, L, Math.cos(a) * r * 1.38, gy + 0.16, Math.sin(a) * r * 1.38, false); } mesh(new THREE.TorusGeometry(r * 1.38, 0.013, 5, 24), dark, L, 0, gy + 0.24, 0, false).rotation.x = PI / 2;
    mesh(new THREE.CylinderGeometry(r * 0.78, r * 0.78, 0.34, 14), lm, L, 0, gy + 0.25, 0, false);
    const st = mesh(new THREE.ConeGeometry(r * 1.08, v.stogH || 0.38, v.forma === "kv" ? 4 : 16), v.stogas ? mat(v.stogas, { flatShading: v.forma === "kv" }) : cm, L, 0, gy + 0.42 + (v.stogH || 0.38) / 2, 0); if(v.forma === "kv") st.rotation.y = PI / 4;
    mesh(new THREE.SphereGeometry(0.055, 8, 6), gold, L, 0, gy + 0.45 + (v.stogH || 0.38), 0);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })); halo.position.set(0, gy + 0.25, 0); halo.scale.setScalar(1.9); L.add(halo);
    const sp = grp(L, 0, gy + 0.25, 0); for(const k of [1, -1]) for(const vert of [0, 1]){ const b = new THREE.Mesh(new THREE.PlaneGeometry(vert ? 1.0 : 1.7, 3.8), new THREE.MeshBasicMaterial({ map: spindT, transparent: true, opacity: 0, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, fog: false })); b.rotation.order = "YXZ"; b.rotation.x = k * PI / 2; if(vert) b.rotation.z = PI / 2; b.position.z = -k * 1.9; sp.add(b); }
    return { L, cm, lm, halo, sp, aukstis: gy + 0.5 + (v.stogH || 0.38) };
  }

  /* ---------- salų temos ---------- */
  const TEMOS = [
    { /* 0 C – namų uostas */ pav: "uostas", virsus: "#86d06a", lh: { forma: "apv", r: 0.27, sm: 1.25, h: 2.55, c1: "#ffffff", raste: "juostos", n: 3, stogas: "#33415c" },
      kurk(g, sd){ namas(g, -0.8, 0.35, 1.0, "#ffe2a8", "#e5484d", 0.4); namas(g, -0.35, 0.85, 0.9, "#bfe3ff", "#3f86e0", 0.2); namas(g, 0.45, 0.85, 0.95, "#ffd0dc", "#8f55c8", -0.25); pirsas(g, 0.2, R - 0.25, 0.9, 0); valtele(g, 0.75, R + 0.45, 0.4, "#ffd23f"); krumas(g, 0.85, 0.1, 0.16); akmuo(g, -1.2, -0.6, 0.18); } },
    { /* 1 G – vėjo malūnas ir pieva */ pav: "malunas", virsus: "#9ad96a", lh: { forma: "apv", r: 0.25, sm: 1.3, h: 2.35, c1: "#fffaf0", raste: "virsus", stogas: "#2f7d55" },
      kurk(g, sd){ const m = grp(g, -0.7, top, 0.45); mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.95, 8), mat("#f2e2c0", { flatShading: true }), m, 0, 0.47, 0); mesh(new THREE.ConeGeometry(0.27, 0.3, 8), mat("#a8452a", { flatShading: true }), m, 0, 1.1, 0);
        const sp = grp(m, 0, 0.92, 0.24); for(let k = 0; k < 4; k++){ const a = grp(sp); a.rotation.z = k * PI / 2; mesh(new THREE.BoxGeometry(0.05, 0.62, 0.02), woodD, a, 0, 0.31, 0); mesh(new THREE.BoxGeometry(0.16, 0.44, 0.012), mat("#fff3d6"), a, 0.09, 0.38, 0); }
        mesh(new THREE.SphereGeometry(0.05, 8, 6), woodD, sp, 0, 0, 0.02); ANIM.push(t => { sp.rotation.z = -t * 1.2; }); geles(g, 16, sd, ["#ffd23f", "#ff7a9a", "#ffffff", "#ff9a3a"]); krumas(g, 0.75, 0.55, 0.18); krumas(g, 0.95, 0.25, 0.13); } },
    { /* 2 D – pilies bokštas */ pav: "pilis", virsus: "#7fc862", lh: { forma: "kv", r: 0.27, sm: 1.2, h: 2.4, c1: "#d9d4cc", raste: "langai", stogas: "#a8452a", stogH: 0.5 },
      kurk(g, sd){ const p = grp(g, -0.75, top, 0.45), st = mat("#cfc9bd", { flatShading: true }); mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.9, 10), st, p, 0, 0.45, 0); for(let k = 0; k < 8; k++){ const a = k / 8 * PI * 2; mesh(new THREE.BoxGeometry(0.1, 0.12, 0.1), st, p, Math.cos(a) * 0.25, 0.96, Math.sin(a) * 0.25); }
        mesh(new THREE.BoxGeometry(0.62, 0.5, 0.2), st, p, 0.5, 0.25, 0.1); for(let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(0.1, 0.1, 0.2), st, p, 0.25 + k * 0.17, 0.55, 0.1); mesh(new THREE.BoxGeometry(0.14, 0.24, 0.03), woodD, p, 0.5, 0.12, 0.21);
        mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 5), woodD, p, 0, 1.2, 0); const v = mesh(new THREE.BoxGeometry(0.28, 0.16, 0.01), mat("#e5484d"), p, 0.14, 1.36, 0); ANIM.push(t => { v.rotation.y = Math.sin(t * 4) * 0.3; }); krumas(g, 0.9, 0.4, 0.16); akmuo(g, 1.1, -0.2, 0.16); } },
    { /* 3 A – palmių paplūdimys */ pav: "papludimys", virsus: "#a8dd72", smelis: "#fbe6a8", lh: { forma: "apv", r: 0.25, sm: 1.25, h: 2.3, c1: "#fff3d6", raste: "juostos", n: 2, stogas: "#e5484d" },
      kurk(g, sd){ palme(g, -0.6, 0.55, 1.0, 1); palme(g, 0.75, 0.3, 0.85, -1); palme(g, -1.05, -0.15, 0.75, 1); const u = grp(g, 0.2, top, 0.95); mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 5), white, u, 0, 0.27, 0);
        for(let k = 0; k < 8; k++){ const s = mesh(new THREE.ConeGeometry(0.34, 0.16, 8, 1, true, k * PI / 4, PI / 4), mat(k % 2 ? "#ffffff" : "#ff7a3a", { side: 2 }), u, 0, 0.6, 0); void s; } mesh(new THREE.BoxGeometry(0.34, 0.03, 0.16), mat("#3fb6e8"), g, 0.45, top + 0.02, 1.15, false); } },
    { /* 4 E – ugnikalnis */ pav: "ugnikalnis", virsus: "#6e6258", smelis: "#cbbfa6", lh: { forma: "okt", r: 0.26, sm: 1.25, h: 2.3, c1: "#2f3340", raste: "juostos", n: 2, stogas: "#2f3340" },
      kurk(g, sd){ const v = grp(g, -0.55, top, 0.5); mesh(new THREE.CylinderGeometry(0.22, 0.72, 0.85, 12), mat("#5b4d47", { flatShading: true }), v, 0, 0.42, 0); mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 12), mat("#ff7a1a", { emissive: "#ff5a00", emissiveIntensity: 1 }), v, 0, 0.85, 0, false);
        for(let k = 0; k < 3; k++){ const l = mesh(new THREE.BoxGeometry(0.06, 0.5, 0.02), mat("#ff7a1a", { emissive: "#ff5a00", emissiveIntensity: 0.9 }), v, -0.12 + k * 0.14, 0.55, 0.42 - k * 0.04, false); l.rotation.x = -0.75; l.rotation.z = (k - 1) * 0.35; }
        const dum = [0, 1, 2, 3].map(k => { const m = mesh(new THREE.SphereGeometry(0.14, 8, 6), mat("#d9d6de", { transparent: true, opacity: 0.8, roughness: 1 }), v, 0, 1, 0, false); return m; });
        ANIM.push(t => dum.forEach((m, k) => { const f = (t * 0.35 + k / 4) % 1; m.position.set(Math.sin(f * 4) * 0.08, 0.95 + f * 1.1, -f * 0.15); m.scale.setScalar(0.6 + f * 1.4); m.material.opacity = 0.75 * (1 - f); }));
        akmuo(g, 0.85, 0.5, 0.2, rockD); akmuo(g, 1.05, 0.05, 0.14, rockD); akmuo(g, 0.4, 1.05, 0.12, rockD); } },
    { /* 5 H – koralų lagūna */ pav: "koralai", virsus: "#9fdc7a", smelis: "#ffe8c8", lh: { forma: "apv", r: 0.24, sm: 1.3, h: 2.45, c1: "#ffffff", raste: "juostos", n: 4, stogas: "#d23f8f" },
      kurk(g, sd){ const lg = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 20), mat("#5fd6e8", { emissive: "#2fb6d8", emissiveIntensity: 0.25, roughness: 0.3 }), g, -0.45, top, 0.55, false); lg.scale.z = 0.75;
        const kor = (x, z, c) => { const k = grp(g, x, top, z); for(let j = 0; j < 4; j++){ const b = mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.3 + j * 0.05, 6), mat(c), k, 0, 0.15, 0); b.rotation.z = (j - 1.5) * 0.4; b.rotation.x = (j % 2 - 0.5) * 0.4; mesh(new THREE.SphereGeometry(0.05, 6, 5), mat(c), b, 0, 0.17 + j * 0.025, 0); } };
        kor(0.65, 0.65, "#ff7a9a"); kor(0.95, 0.15, "#ff9a3a"); kor(-1.0, 0.0, "#c75ad6"); kor(0.25, 1.1, "#ff6a6a"); palme(g, 0.75, -0.55, 0.7, -1); } },
    { /* 6 Fis/Ges – kristalų sala (enharmonija – du vienodi kristalų spiečiai) */ pav: "kristalai", virsus: "#b5b0d8", smelis: "#e9e2f5", lh: { forma: "okt", r: 0.22, sm: 1.35, h: 2.75, c1: "#f4f0ff", raste: "juostos", n: 3, stogas: "#6a4fc0" },
      kurk(g, sd){ const kr = (x, z, s) => { const k = grp(g, x, top, z); [[0, 0, 0.5, 0], [0.13, 0.05, 0.34, 0.35], [-0.12, 0.06, 0.3, -0.4], [0.03, -0.12, 0.28, 0.2]].forEach(([a, b, h, rz]) => { const m = mesh(new THREE.OctahedronGeometry(0.12, 0), mat("#a98bff", { emissive: "#6a4fd8", emissiveIntensity: 0.45, roughness: 0.2, metalness: 0.1, flatShading: true }), k, a, h * 0.7, b); m.scale.set(0.8, h * 4.2, 0.8); m.rotation.z = rz; }); k.scale.setScalar(s); return k; };
        const k1 = kr(-0.75, 0.5, 1.9), k2 = kr(0.75, 0.5, 1.9), k3 = kr(0, 1.05, 1.1); k3.rotation.y = 0.7; krumas(g, -1.05, -0.35, 0.15, mat("#8f7ad0")); krumas(g, 1.05, -0.3, 0.13, mat("#8f7ad0")); geles(g, 10, 1, ["#ffffff", "#d9c8ff", "#ff9fd8"]); ANIM.push(t => { k1.children.forEach((m, j) => m.material.emissiveIntensity = 0.35 + 0.25 * Math.sin(t * 2 + j)); k2.children.forEach((m, j) => m.material.emissiveIntensity = 0.35 + 0.25 * Math.sin(t * 2 + j)); }); akmuo(g, 0, 1.05, 0.14); akmuo(g, -1.1, -0.4, 0.15); } },
    { /* 7 Des – uola su kriokliu */ pav: "krioklys", virsus: "#79c46a", lh: { forma: "kv", r: 0.26, sm: 1.2, h: 2.2, c1: "#e8e2d6", raste: "juostos", n: 2, stogas: "#33415c" },
      kurk(g, sd){ const u = mesh(slab(ring(0.95, 0.08, sd + 3, 14), 0.75, 0.06, 2), mat("#9a958a", { flatShading: true, roughness: 1 }), g, -0.35, top - 0.02, -0.15); u.userData = 0; mesh(slab(ring(0.8, 0.08, sd + 4, 14), 0.08, 0.03, 2), mat("#6fbf5a"), g, -0.35, top + 0.72, -0.15);
        const kt = X.ctex(32, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#e8fbff"); q.addColorStop(1, "#9fe6f5"); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,.85)"; for(let i = 0; i < 12; i++) c.fillRect((i * 7) % w, (i * 23) % h, 2, 18); }); kt.wrapT = THREE.RepeatWrapping;
        const kr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.78), new THREE.MeshBasicMaterial({ map: kt, transparent: true, opacity: 0.95 })); kr.position.set(-0.2, top + 0.38, 0.62); g.add(kr); ANIM.push(t => { kt.offset.y = -t * 1.4; });
        mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 14), mat("#7fe0f0", { emissive: "#3fc6e0", emissiveIntensity: 0.3 }), g, -0.2, top, 0.85, false); egle(g, 0.85, 0.45, 0.75); egle(g, 1.0, -0.15, 0.6); }, lhY: 0.8, lhPos: [-0.35, -0.3] },
    { /* 8 As – pušynas ir trobelė */ pav: "pusynas", virsus: "#6fbb62", lh: { forma: "apv", r: 0.26, sm: 1.22, h: 2.45, c1: "#ffffff", raste: "virsus", stogas: "#2f7d55" },
      kurk(g, sd){ egle(g, -0.6, 0.6, 1.0); egle(g, -1.0, 0.1, 0.85); egle(g, 0.85, 0.55, 0.9); egle(g, 0.55, 1.05, 0.7); egle(g, -0.25, 1.1, 0.65); namas(g, 0.15, 0.55, 0.85, "#b07a4a", "#7a3a2a", -0.3); krumas(g, 1.1, -0.2, 0.13); } },
    { /* 9 Es – žvejų kaimelis */ pav: "zvejai", virsus: "#8bcf6a", lh: { forma: "apv", r: 0.27, sm: 1.25, h: 2.3, c1: "#e5484d", raste: "juostos", n: 2, stogas: "#33415c", pamat: "akm" },
      kurk(g, sd){ const n = (x, z, c) => { const h = grp(g, x, 0, z); for(const a of [-1, 1]) for(const b of [-1, 1]) mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 5), woodD, h, a * 0.16, 0.2, b * 0.14); const hh = namas(h, 0, 0, 0.8, c, "#5a6a80", 0); hh.position.y = 0.36; return h; };
        n(-0.55, R - 0.15, "#bfe3ff"); n(0.35, R - 0.05, "#ffe2a8"); pirsas(g, -0.05, R - 0.4, 0.8, 0); valtele(g, -0.95, R + 0.4, 0.8, "#3f86e0"); valtele(g, 0.95, R + 0.3, -0.5, "#e5484d");
        const tinklas = mesh(new THREE.TorusGeometry(0.2, 0.012, 4, 16), mat("#d9c08a"), g, -0.85, top + 0.25, 0.3, false); tinklas.rotation.y = 0.6; mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), woodD, g, -0.85, top + 0.25, 0.1); egle(g, 0.9, -0.2, 0.6); } },
    { /* 10 B – ledo sala */ pav: "ledas", virsus: "#f2f7ff", smelis: "#d9e6f2", lh: { forma: "apv", r: 0.25, sm: 1.25, h: 2.4, c1: "#ffffff", raste: "juostos", n: 3, stogas: "#3f86e0" },
      kurk(g, sd){ const ledas = mat("#e6f4ff", { emissive: "#bfe0ff", emissiveIntensity: 0.25, roughness: 0.3, flatShading: true }); [[1.0, 2.25, 0.32], [-1.3, 2.05, 0.26], [0.2, 2.45, 0.22]].forEach(([x, z, s]) => { const k = mesh(new THREE.DodecahedronGeometry(s, 0), ledas, g, x, s * 0.5, z); k.scale.y = 1.5; });
        const ig = grp(g, -0.6, top, 0.55); mesh(new THREE.SphereGeometry(0.34, 14, 8, 0, PI * 2, 0, PI / 2), mat("#ffffff", { roughness: 0.5 }), ig); const d = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 10, 1, false, 0, PI), mat("#ffffff"), ig, 0, 0.1, 0.3); d.rotation.x = PI / 2; d.rotation.z = PI / 2;
        mesh(new THREE.CircleGeometry(0.09, 10, 0, PI), dark, ig, 0, 0.01, 0.41, false); egle(g, 0.8, 0.45, 0.8, mat("#4f8a7a", { flatShading: true })); egle(g, 0.55, 0.95, 0.6, mat("#4f8a7a", { flatShading: true })); akmuo(g, 1.1, -0.25, 0.14, mat("#cfe2f0", { flatShading: true })); } },
    { /* 11 F – akmenų arka ir ruoniai */ pav: "arka", virsus: "#86cc6a", lh: { forma: "okt", r: 0.26, sm: 1.25, h: 2.35, c1: "#ffd23f", raste: "juostos", n: 2, stogas: "#2b3446" },
      kurk(g, sd){ const a = mesh(new THREE.TorusGeometry(0.5, 0.17, 6, 12, PI), mat("#b8a99a", { flatShading: true, roughness: 1 }), g, 0.15, 0.05, R + 0.2); a.rotation.y = 0.2;
        const ruo = (x, z, ry) => { const s = grp(g, x, top, z); s.rotation.y = ry; mesh(new THREE.SphereGeometry(0.13, 10, 8), mat("#8a93a8"), s, 0, 0.1, 0).scale.set(1, 0.8, 2.1); mesh(new THREE.SphereGeometry(0.09, 10, 8), mat("#8a93a8"), s, 0, 0.17, 0.25); for(const k of [-1, 1]) mesh(new THREE.SphereGeometry(0.016, 6, 4), dark, s, k * 0.04, 0.2, 0.33, false); return s; };
        const r1 = ruo(-0.6, 0.8, 0.5), r2 = ruo(0.65, 0.75, -0.7); ANIM.push(t => { r1.rotation.z = Math.sin(t * 1.3) * 0.08; r2.rotation.z = Math.sin(t * 1.1 + 1) * 0.08; }); akmuo(g, -1.1, 0.2, 0.2); akmuo(g, 1.1, -0.1, 0.17); krumas(g, -0.9, -0.5, 0.15); } }
  ];

  const ISL = [];
  POS.forEach((p, i) => {
    const T = TEMOS[i], g = grp(sc, p[0], 0, p[1]), sd = i * 1.7 + 0.4; g.rotation.y = -i * 30 * D2R;              /* salos „priekis“ (+z) žiūri į rato centrą */
    mesh(slab(ring(R, 0.07, sd), 0.22, 0.07, 3), mat(T.smelis || "#f6dc9a", { roughness: 1 }), g, 0, -0.02, 0);
    mesh(slab(ring(R * 0.76, 0.09, sd + 1), 0.16, 0.06, 3), mat(T.virsus, { roughness: 1 }), g, 0.04, 0.16, -0.05);
    const acc = HUE[i], lp = T.lhPos || [0, -0.62], S = svyturys(g, lp[0], lp[1], T.lh, acc); if(T.lhY) S.L.position.y += T.lhY;
    T.kurk(g, sd);
    if(!T.betuscio){ const fm = T.pav === "ledas" ? mat("#dfe9f2", { flatShading: true }) : T.pav === "ugnikalnis" ? rockD : T.pav === "kristalai" ? mat("#8f7ad0") : leafD; [[-0.75, -0.75, 0.15], [0.75, -0.8, 0.13], [-1.15, 0.6, 0.11], [1.2, 0.15, 0.12]].forEach(([x, z, r]) => T.pav === "ugnikalnis" || T.pav === "ledas" ? akmuo(g, x, z, r, fm) : krumas(g, x, z, r, fm)); if(!["ugnikalnis", "ledas", "kristalai"].includes(T.pav)) geles(g, 8, sd + 2, ["#ffd23f", "#ffffff", "#ff7a9a"]); }
    for(let k = 0; k < 3; k++){ const a = sd + k * 2.2; akmuo(g, Math.cos(a) * (R - 0.05), Math.sin(a) * (R - 0.05), 0.12 + (k % 2) * 0.07); g.children[g.children.length - 1].position.y = 0.08; }
    /* vėliavėlė prie prieplaukos (žymi, ar sala aplankyta) */
    const fg = grp(g, 0.95, top, R * 0.55), fm = mat("#b9bfcc", { emissive: "#000000", emissiveIntensity: 0.3 }); mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 6), woodD, fg, 0, 0.475, 0); const fl = mesh(new THREE.BoxGeometry(0.46, 0.28, 0.03), fm, fg, 0.25, 0.78, 0); mesh(new THREE.SphereGeometry(0.045, 8, 6), gold, fg, 0, 0.97, 0);
    const c0 = new THREE.Color(acc).lerp(new THREE.Color("#9aa0ae"), 0.6);
    ISL.push({ g, cm: S.cm, lm: S.lm, halo: S.halo, sp: S.sp, fm, fl, lit: false, k: 0, spal: new THREE.Color(acc), c0, tema: T.pav, aukstis: S.aukstis + (T.lhY || 0) });
  });
  return { ISL, R, anim: (t, A) => ANIM.forEach(f => f(t, A)) };
}
