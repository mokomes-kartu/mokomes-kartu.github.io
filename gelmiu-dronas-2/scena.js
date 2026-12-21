/* Gelmių dronas – 3D scena (branduolys). Žaidimo logika scenos nemato – tik šią sąsają:
   export function kurk(canvas, etikečiųSluoksnis) → S:
     dydis(W, H, mat)            – drobės dydis (CSS px) ir matomas plotas mat {x,y,w,h}, kurio nedengia HUD ir kortelė
     veikia(b)                   – piešti / sustabdyti (meniu metu)
     vieta(i) → Promise          – įkelia vietą 0–5 (žr. vaizdai.js); dronas – laivo denyje (arba virš dugno, jei laivo nėra)
     kilk() → Promise            – lygio pradžia: dronas pakyla nuo denio
     linija(o) → Promise         – skaičių tiesės režimas: o = { R, drone, target, haz: [n], marks: [{ n, k, hi }] };
                                   dronas nuskrenda į o.drone (jei nurodyta), kamera rodo visą tiesę
     tinklas(o) → Promise        – koordinačių plokštuma ant dugno: o = { drone: [x,y] | null, pts: [{ x, y, l }] }
     paimk(clientX, clientY)     – kas po pirštu: padala n arba taškas [x,y] (undefined – nieko)
     pasirink(v)                 – pažymėta (geltona) padala arba taškas; null – nieko
     skrisk(v) → Promise         – dronas skrenda į padalą n arba tašką [x,y]
     juosta(n, ok) / ziedas(q, ok) – rezultato žymė (žalia / raudona) tiesėje arba plokštumoje
     zymes(list, { krenta })     – žymės tiesėje (žuvis, žuvėdra, inkaras, zondas, plūdės su skaičiais); taskai(pts) – plokštumoje
     signalas(n | null), pavojai([n])
     smugis() / dziaugsmas() / liudesys() → Promise – drono reakcijos; operatorius pamojuoja ar susimąsto
     finalas(radinys) → Promise  – dronas neria į gelmę, paima kapsulę, iškelia ją; radinys 0–9 iškyla virš kapsulės (−1 – be radinio)
     skubink()                   – pagreitina einančias animacijas (paliesta finalo metu)
     foto(i, W, H) → dataURL     – meniu paveikslėliai (vieta i, kamera iš šono)
   Kamera tiesės režime stovi jūros lygio aukštyje (y = 0) – vandens paviršius visada tiesi horizonto linija;
   viskas po vandeniu nuspalvinama per „akvariumo stiklą“ (scena atrodo kaip jūros pjūvis).
   Visi pažadai išsisprendžia ir tada, kai viduryje įkeliama kita vieta. Scena taisyklių nesprendžia – tik rodo. */
import { THREE, lerp, clamp, ease, easeOut, kurkDaleles } from "./lipdymas.js";
import { RMAX, VIRSUS, DUGNAS, DX, DZ, MX, TU, KABO, STIKLAS } from "./pasaulis.js";
import * as V from "./vaizdai.js";

const fmt = n => n < 0 ? "−" + (-n) : "" + n, fpt = q => `(${fmt(q[0])}; ${fmt(q[1])})`;
const isPt = v => Array.isArray(v);

export function kurk(cv, zl){
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  const tel = matchMedia("(pointer:coarse)").matches || Math.min(innerWidth, innerHeight) < 700;
  /* našumas: jei kadras vidutiniškai ilgesnis nei 45 ms – mažinama raiška (automatiniuose testuose – ne) */
  const Q = { pr: tel ? 1.75 : 2, n: 0, sum: 0, pask: 0, lygis: 0 }, PR = () => Math.min(window.devicePixelRatio || 1, Q.pr);
  r.setPixelRatio(PR());
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(34, 1, 0.5, 700);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x6a7f99, 1.15), sv = new THREE.DirectionalLight(0xffffff, 1.5); sv.position.set(-10, 24, 16); sc.add(hemi, sv);
  const S = { W: 2, H: 2, mat: { x: 0, y: 0, w: 2, h: 2 }, rez: "linija", R: 10, lv: -1, kb: 0, kbT: 0, gyvas: false };
  const kp = new THREE.Vector3(0, 0, 60), kt = new THREE.Vector3(), KP = kp.clone(), KT = kt.clone(); let snap = true;

  /* ---------- fonas (dangus ir vanduo), „stiklas“, paviršiaus linija ---------- */
  const fonG = new THREE.PlaneGeometry(900, 360, 1, 72), fon = new THREE.Mesh(fonG, new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false, fog: false }));
  fon.position.z = -150; fon.renderOrder = -5; sc.add(fon);
  const stG = new THREE.PlaneGeometry(900, 60, 1, 30); stG.translate(0, -30, 0);
  const stik = new THREE.Mesh(stG, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest: false, fog: false }));
  stik.position.z = STIKLAS; stik.renderOrder = 20; sc.add(stik);
  /* paviršius: dvi banguotos juostos (artima – ryški, tolimesnė – blyškesnė), kiekviename kadre perskaičiuojamos */
  const BN = 150, BX = 80;
  const bangG = () => { const ge = new THREE.BufferGeometry(), P = new Float32Array((BN + 1) * 6), I = []; ge.setAttribute("position", new THREE.BufferAttribute(P, 3));
    for(let i = 0; i < BN; i++){ const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } ge.setIndex(I); return ge; };
  const pav = new THREE.Mesh(bangG(), new THREE.MeshBasicMaterial({ color: 0xf2fcff, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  pav.position.z = STIKLAS + 0.02; pav.renderOrder = 21; pav.frustumCulled = false; sc.add(pav);
  const pav2 = new THREE.Mesh(bangG(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  pav2.position.z = -3.2; pav2.renderOrder = 1; pav2.frustumCulled = false; sc.add(pav2);
  function banguok(m, t, f, st, cx){ const P = m.geometry.attributes.position.array;
    for(let i = 0; i <= BN; i++){ const x = cx - BX + 2 * BX * i / BN, y = Math.sin(x * 1.25 + t * 1.5 + f) * 0.055 + Math.sin(x * 2.7 - t * 2.1 + f * 2) * 0.03 + Math.sin(x * 0.45 + t * 0.7) * 0.03;
      P[i * 6] = x; P[i * 6 + 1] = y + st * 0.5; P[i * 6 + 2] = 0; P[i * 6 + 3] = x; P[i * 6 + 4] = y - st * 0.5 - Math.max(0, Math.sin(x * 1.25 + t * 1.5 + f)) * st * 0.6; P[i * 6 + 5] = 0; }
    m.geometry.attributes.position.needsUpdate = true; }
  const c1 = new THREE.Color(), c2 = new THREE.Color();
  function spalvink(vt){
    const P = fonG.attributes.position, col = new Float32Array(P.count * 3);
    for(let i = 0; i < P.count; i++){ const y = P.getY(i);
      if(y >= 0){ c1.setHex(vt.dangus[1]); c2.setHex(vt.dangus[0]); c1.lerp(c2, clamp(y / 55, 0, 1)); }
      else { c1.setHex(vt.vanduo[0]); c2.setHex(vt.vanduo[1]); c1.lerp(c2, clamp(-y / 48, 0, 1)); }
      col[i * 3] = c1.r; col[i * 3 + 1] = c1.g; col[i * 3 + 2] = c1.b; }
    fonG.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const Ps = stG.attributes.position, cs = new Float32Array(Ps.count * 4);
    for(let i = 0; i < Ps.count; i++){ const y = Ps.getY(i), u = clamp(-y / 16, 0, 1); c1.setHex(vt.vanduo[0]); c2.setHex(vt.vanduo[1]); c1.lerp(c2, u);
      cs[i * 4] = c1.r; cs[i * 4 + 1] = c1.g; cs[i * 4 + 2] = c1.b; cs[i * 4 + 3] = 0.13 + 0.34 * u; }
    stG.setAttribute("color", new THREE.BufferAttribute(cs, 4));
    sc.fog = new THREE.FogExp2(vt.vanduo[1], 0); sc.background = new THREE.Color(vt.vanduo[1]);
  }

  /* ---------- nuolatiniai objektai ---------- */
  const dal = kurkDaleles(520); sc.add(dal.obj);
  const grand = V.kurkGrandine(); sc.add(grand.g);
  const pad = new THREE.Group(); sc.add(pad);                         /* padalų brūkšniai */
  const padM = [];
  for(let n = -RMAX; n <= RMAX; n++){ const w = n === 0 ? 1.25 : n % 5 === 0 ? 0.95 : 0.6, m = new THREE.Mesh(new THREE.BoxGeometry(w, n % 5 === 0 ? 0.085 : 0.06, 0.08), new THREE.MeshBasicMaterial({ color: n === 0 ? 0xffffff : 0xfff6c8 }));
    m.position.set(-w / 2 + 0.16, n, 0.1); pad.add(m); padM.push(m); }
  const laiv = V.kurkLaiva(); sc.add(laiv.g);
  const dr = V.kurkDrona(), D = { p: new THREE.Vector3(), v: 0, po: false, sk: 0, g: dr.g, pp: new THREE.Vector3(), burb: 0, rx: 0, rz: 0, pt: 0 }; sc.add(dr.g);
  const sig = V.kurkSignala(); sig.g.visible = false; sc.add(sig.g);
  const kap = V.kurkKapsule(); sc.add(kap.g);
  let vt = null, rad = null;                                          /* vieta; iškeltas radinys */
  const juostos = new THREE.Group(), zymG = new THREE.Group(), pavG = new THREE.Group(); sc.add(juostos, zymG, pavG);
  const bandG = new THREE.PlaneGeometry(4.6, 0.82);
  const band = (col, op) => { const m = new THREE.Mesh(bandG, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); m.renderOrder = 2; return m; };
  const sel = band(0xffd23f, 0.55); sel.visible = false; sc.add(sel);
  /* koordinačių plokštuma (sonaro tinklelis) */
  const tink = new THREE.Group(); tink.visible = false; sc.add(tink);
  { const lm = new THREE.MeshBasicMaterial({ color: 0x9fecff, transparent: true, opacity: 0.75, depthWrite: false }), am = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for(let i = -5; i <= 5; i++){ if(!i) continue; const a = new THREE.Mesh(new THREE.BoxGeometry(10.6 * TU, 0.02, 0.06), lm); a.position.set(0, 0.03, -i * TU); tink.add(a);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 10.6 * TU), lm); b.position.set(i * TU, 0.03, 0); tink.add(b); }
    const ax = new THREE.Mesh(new THREE.BoxGeometry(11.4 * TU, 0.05, 0.09), am); ax.position.set(0.2, 0.05, 0); tink.add(ax);
    const ay = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 11.4 * TU), am); ay.position.set(0, 0.05, -0.2); tink.add(ay);
    const ka = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 10), am); ka.rotation.z = -Math.PI / 2; ka.position.set(5.95 * TU, 0.05, 0); tink.add(ka);
    const kb = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 10), am); kb.rotation.x = -Math.PI / 2; kb.position.set(0, 0.05, -5.95 * TU); tink.add(kb);
    for(let i = -5; i <= 5; i++) for(let j = -5; j <= 5; j++){ const d = new THREE.Mesh(new THREE.CircleGeometry(0.05, 8), lm); d.rotation.x = -Math.PI / 2; d.position.set(i * TU, 0.04, -j * TU); tink.add(d); } }
  const ziedG = new THREE.TorusGeometry(0.3, 0.06, 6, 24); ziedG.rotateX(Math.PI / 2); const tskG = new THREE.CircleGeometry(0.14, 12); tskG.rotateX(-Math.PI / 2);
  const zied = (col) => new THREE.Mesh(ziedG, new THREE.MeshBasicMaterial({ color: col }));
  const tSel = zied(0xffd23f); tSel.visible = false; tink.add(tSel);
  const gidM = new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.8, depthWrite: false });
  const gidX = new THREE.Mesh(new THREE.BoxGeometry(1, 0.03, 0.05), gidM), gidY = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 1), gidM); gidX.visible = gidY.visible = false; tink.add(gidX, gidY);
  const tZ = new THREE.Group(); tink.add(tZ);                        /* taškai ir rezultato žiedai */
  const spind = new THREE.Mesh(new THREE.BoxGeometry(DX - 0.62 - 0.2, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: 0x7fe9ff, transparent: true, opacity: 0.7, depthWrite: false })); spind.visible = false; sc.add(spind);
  const sonar = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1, 18, 1, true), new THREE.MeshBasicMaterial({ color: 0x8fe6ff, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
  sonar.visible = false; sc.add(sonar);
  const zem = new THREE.Group(); { const a = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.3, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false })); a.rotation.x = -Math.PI / 2; const b = new THREE.Mesh(new THREE.CircleGeometry(0.09, 12), new THREE.MeshBasicMaterial({ color: 0x7fe9ff, side: THREE.DoubleSide, fog: false })); b.rotation.x = -Math.PI / 2; zem.add(a, b); }
  zem.visible = false; sc.add(zem);                                   /* taškas ant dugno tiksliai po dronu */

  /* ---------- etiketės (HTML virš drobės) ---------- */
  const etk = (cls, txt) => { const e = document.createElement("div"); e.className = "zl " + cls; const s = document.createElement("span"); s.textContent = txt; e.appendChild(s); zl.appendChild(e); e._p = new THREE.Vector3(); e._on = false; e.style.display = "none"; return e; };
  const padL = []; for(let n = -RMAX; n <= RMAX; n++) padL.push(etk("zt" + (n === 0 ? " z0" : ""), fmt(n)));
  const selL = etk("zs", ""), drL = etk("zd", "");
  const gxL = [], gyL = []; for(let i = -5; i <= 5; i++){ gxL.push(etk("gx", i ? fmt(i) : "0")); gyL.push(etk("gy", fmt(i))); }
  const axL = [etk("ga", "x"), etk("ga", "y")];
  let dinL = [];                                                     /* žymių ir taškų etiketės */
  const dinEtk = (cls, txt, p) => { const e = etk(cls, txt); e._p.copy(p); e._on = true; dinL.push(e); return e; };
  const valykDin = () => { dinL.forEach(e => e.remove()); dinL = []; };
  const _v = new THREE.Vector3();
  function ekrane(p){ _v.copy(p).project(cam); return { x: (_v.x + 1) / 2 * S.W, y: (1 - _v.y) / 2 * S.H, z: _v.z }; }
  function deti(e, p){ if(!e._on){ if(e.style.display !== "none") e.style.display = "none"; return; }
    const q = ekrane(p || e._p), m = S.mat, in_ = q.z < 1 && q.x > m.x - 30 && q.x < m.x + m.w + 30 && q.y > m.y - 4 && q.y < m.y + m.h + 4;
    if(!in_){ if(e.style.display !== "none") e.style.display = "none"; return; }
    if(e.style.display === "none") e.style.display = ""; e.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; }
  let tankis = 30;
  function etiketes(){
    const lin = S.rez === "linija" && S.kb < 0.5;
    tankis = Math.abs(ekrane(_p0.set(0, 1, 0)).y - ekrane(_p1.set(0, 0, 0)).y);
    const kas2 = tankis < 21;
    padL.forEach((e, i) => { const n = i - RMAX; e._on = lin && Math.abs(n) <= S.R && (!kas2 || n % 2 === 0); e._p.set(-0.62, n, 0.1); deti(e); });
    zl.style.setProperty("--zt", clamp(tankis * (kas2 ? 1.1 : 0.78), 13, 18).toFixed(1) + "px");
    deti(selL); deti(drL);
    const gr = S.rez === "tinklas" && S.kb > 0.5, G = S.G;
    gxL.forEach((e, k) => { const i = k - 5; e._on = gr && i !== 0; e._p.set(G.x + i * TU, G.y + 0.05, G.z + 0.22 * TU); deti(e); });
    gyL.forEach((e, k) => { const i = k - 5; e._on = gr; e._p.set(G.x - 0.3 * TU, G.y + 0.05, G.z - i * TU + (i ? 0 : -0.26 * TU)); deti(e); });
    axL[0]._on = axL[1]._on = gr; axL[0]._p.set(G.x + 6.35 * TU, G.y + 0.05, G.z); axL[1]._p.set(G.x, G.y + 0.05, G.z - 6.4 * TU); deti(axL[0]); deti(axL[1]);
    dinL.forEach(e => { if(e._sek) e._p.copy(e._sek.position).add(e._d); deti(e); });
  }
  const _p0 = new THREE.Vector3(), _p1 = new THREE.Vector3();

  /* ---------- animacijos (pažadai visada išsisprendžia) ---------- */
  let anims = [], greitis = 1;
  const anim = (dur, fn) => new Promise(res => { anims.push({ t: 0, dur: Math.max(0.001, dur), fn, res }); });
  const laukti = s => anim(s, () => {});
  function animuok(dt){ if(!anims.length) return; const da = anims.slice(); anims = [];
    for(const a of da){ a.t += dt * greitis; const u = Math.min(1, a.t / a.dur); a.fn(u); if(u >= 1) a.res(); else anims.push(a); } }
  function baikVisas(){ const da = anims; anims = []; for(const a of da){ try{ a.fn(1); }catch(e){} a.res(); } }

  /* ---------- drono vietos ---------- */
  const KAB = 1.72, ANT = 0.68;                                    /* kapsulė kabo tiek žemiau drono centro; drono centras tiek virš aikštelės */
  const laivoAikst = () => { const p = laiv.aikst.clone(); laiv.g.localToWorld(p); p.y += ANT; return p; };
  const vietaTiesėje = n => new THREE.Vector3(DX, n, DZ);
  const vietaTinkle = q => new THREE.Vector3(S.G.x + q[0] * TU, S.G.y + KABO, S.G.z - q[1] * TU);
  const vieta = v => isPt(v) ? vietaTinkle(v) : vietaTiesėje(v);
  function skrisk(v, o){
    o = o || {}; const nuo = D.p.clone(), iki = o.p || vieta(v), d = nuo.distanceTo(iki);
    const dur = o.dur || clamp(0.38 + d * 0.06, 0.38, 1.5); D.tag = null; drL._on = false;
    return anim(dur, u => { const e = ease(u); D.p.lerpVectors(nuo, iki, e); if(o.lankas) D.p.y += Math.sin(u * Math.PI) * o.lankas; })
      .then(() => { if(v != null) D.v = v; if(o.zyme !== false && v != null){ D.tag = v; drL.firstChild.textContent = isPt(v) ? fpt(v) : fmt(v); drL._on = true; } });
  }

  /* ---------- kamera ---------- */
  const tH = () => Math.tan(cam.fov * Math.PI / 360);
  function kamLinija(){
    const m = S.mat, H = S.H, h = 2 * 13.95, plot = 8.6, D0 = Math.max(h * H / (m.h * 0.97 * 2 * tH()), plot * H / (m.w * 0.95 * 2 * tH())), upp = 2 * D0 * tH() / H;
    const fx = m.w / m.h < 0.9 ? 0.4 : 0.42, pus = 0.47 * m.w * upp;
    let cx = (0.5 - fx) * m.w * upp; cx = Math.max(cx, 4.9 - pus); cx = Math.min(cx, -3.7 + pus);
    KP.set(cx, 0, D0); KT.set(cx, 0, 0);
  }
  const _pp = new THREE.Vector3();
  function kamTinklas(){
    const G = S.G, pit = 58 * Math.PI / 180, dir = new THREE.Vector3(0, -Math.sin(pit), -Math.cos(pit)), T0 = new THREE.Vector3(G.x, G.y, G.z - 0.25 * TU);
    const pts = []; for(const sx of [-1, 1]) for(const sz of [-1, 1]) pts.push(new THREE.Vector3(G.x + sx * 6.3 * TU, G.y, G.z + sz * 6.1 * TU));
    pts.push(new THREE.Vector3(G.x + 5 * TU, G.y + KABO + 0.5, G.z - 5 * TU), new THREE.Vector3(G.x - 5 * TU, G.y + KABO + 0.5, G.z - 5 * TU));
    const sp = cam.position.clone(), sq = cam.quaternion.clone(), m = S.mat;
    let lo = 4, hi = 140;
    for(let it = 0; it < 26; it++){ const d = (lo + hi) / 2; cam.position.copy(T0).addScaledVector(dir, -d); cam.lookAt(T0); cam.updateMatrixWorld();
      const tilp = pts.every(p => { const q = ekrane(p); return q.x > m.x + m.w * 0.03 && q.x < m.x + m.w * 0.97 && q.y > m.y + m.h * 0.03 && q.y < m.y + m.h * 0.97; });
      if(tilp) hi = d; else lo = d; }
    KP.copy(T0).addScaledVector(dir, -hi); KT.copy(T0); cam.position.copy(sp); cam.quaternion.copy(sq); cam.updateMatrixWorld();
  }
  function kamTikslas(){ if(S.rez === "tinklas") kamTinklas(); else kamLinija(); }
  function proj(){
    cam.aspect = S.W / S.H; const m = S.mat;
    cam.setViewOffset(S.W, S.H, S.W / 2 - (m.x + m.w / 2), S.H / 2 - (m.y + m.h / 2), S.W, S.H); cam.updateProjectionMatrix();
  }

  /* ---------- kadras ---------- */
  let pask = 0, laikas = 0, raf = 0;
  function kadras(now){
    raf = S.gyvas ? requestAnimationFrame(kadras) : 0;
    const dt = Math.min(0.05, pask ? (now - pask) / 1000 : 0.016); pask = now; laikas += dt; const t = laikas;
    kokybe(now);
    animuok(dt);
    /* kamera */
    const k = snap ? 1 : 1 - Math.exp(-dt * 3.2); snap = false;
    kp.lerp(KP, k); kt.lerp(KT, k); cam.position.copy(kp); cam.lookAt(kt);
    S.kb += (S.kbT - S.kb) * (1 - Math.exp(-dt * 3.5)); if(Math.abs(S.kbT - S.kb) < 0.002) S.kb = S.kbT;
    stik.material.opacity = 1 - S.kb; pav.material.opacity = 0.95 * (1 - S.kb); pav2.material.opacity = 0.4 * (1 - S.kb); stik.visible = pav.visible = pav2.visible = S.kb < 0.99;
    if(pav.visible){ banguok(pav, t, 0, 0.09, kp.x); banguok(pav2, t * 0.8, 2.1, 0.07, kp.x); }
    if(sc.fog) sc.fog.density = S.kb * 0.62 / Math.max(12, kp.distanceTo(kt)); fon.visible = S.kb < 0.99;
    /* dronas */
    const vel = _p0.copy(D.p).sub(D.pp).divideScalar(Math.max(dt, 1e-3)); D.pp.copy(D.p);
    const kryp = clamp(vel.x * 0.12, -0.5, 0.5), kil = clamp(vel.y * 0.035, -0.35, 0.35);
    D.rz += ((-kryp) - D.rz) * Math.min(1, dt * 8); D.rx += (kil - D.rx) * Math.min(1, dt * 8);
    const kyb = Math.sin(t * 2.2) * 0.06 * (anims.length ? 0.3 : 1);
    dr.g.position.set(D.p.x, D.p.y + kyb, D.p.z); dr.g.rotation.set(D.ap || 0, 0, D.rz + (D.ak || 0));
    const po = D.p.y < -0.15;
    if((D.pp2 > 0) !== (D.p.y > 0) && D.pp2 != null) dal.spjauk(_p1.set(D.p.x, 0.05, D.p.z), { n: 22, sp: [0xffffff, 0xcff4ff], v: 2.6, auk: 3, g: 9, dyd: 0.16, gyv: 0.7 });
    D.pp2 = D.p.y;
    if(po && S.rez !== "tinklas"){ D.burb -= dt * (1 + vel.length() * 0.5); if(D.burb < 0){ D.burb = 0.22; dal.spjauk(_p1.set(D.p.x - 0.2, D.p.y + 0.2, D.p.z), { n: 1, sp: [0xe8fbff], v: 0.25, auk: 1.4, g: -0.6, dyd: 0.09, gyv: 1.6, aug: 0.5 }); } }
    dr.atnaujink(t, dt, { po, greitis: Math.min(1, vel.length() / 10), tinkle: S.rez === "tinklas" }); dr.g.scale.setScalar(1 - 0.42 * S.kb);
    if(S.rez === "tinklas" && S.kb > 0.3){ sonar.visible = zem.visible = true; const hgt = Math.max(0.2, D.p.y - S.G.y - 0.2); sonar.scale.set(1, hgt, 1); sonar.position.set(D.p.x, S.G.y + hgt / 2, D.p.z); sonar.material.opacity = 0.26 + Math.sin(t * 4) * 0.06;
      zem.position.set(D.p.x, S.G.y + 0.06, D.p.z); zem.scale.setScalar(1 + Math.sin(t * 4) * 0.08); } else sonar.visible = zem.visible = false;
    if(selL._on && S.rez === "linija") selL._p.set(DX + 1.45, S.sel, DZ);
    if(drL._on) drL._p.set(D.p.x + 1.3, D.p.y + kyb + 0.05, D.p.z);
    spind.visible = S.rez === "linija" && S.kb < 0.5 && Math.abs(D.p.x - DX) < 0.02 && !!vt && vt.grandine; if(spind.visible){ spind.position.set((0.2 + DX - 0.62) / 2, D.p.y, DZ * 0.5); spind.material.opacity = 0.55 + Math.sin(t * 5) * 0.2; }
    /* kiti objektai */
    laiv.atnaujink(t, dt); if(grand.atnaujink) grand.atnaujink(t, dt); sig.atnaujink(t, dt); kap.atnaujink(t, dt, S.kapK); if(vt) vt.atnaujink(t, dt);
    zymG.children.forEach(z => z.userData.at && z.userData.at(t, dt)); pavG.children.forEach(z => z.userData.at && z.userData.at(t, dt));
    if(rad) rad.atnaujink(t, dt);
    dal.kadras(dt);
    r.render(sc, cam);
    etiketes();
  }
  function kokybe(now){ const d = Q.pask ? now - Q.pask : 0; Q.pask = now; if(navigator.webdriver || Q.lygis >= 1 || !d || d > 400 || document.hidden) return;
    Q.n++; Q.sum += d; if(Q.n < 90) return; const vid = Q.sum / Q.n; Q.n = 0; Q.sum = 0; if(vid < 45 || PR() <= 1) return; Q.lygis = 1; Q.pr = 1; r.setPixelRatio(1); r.setSize(S.W, S.H, false); }

  /* ---------- objektų tvarkymas ---------- */
  function ismesk(o){ o.traverse(m => { if(m.geometry && !m.geometry.userData.bendra) m.geometry.dispose(); if(m.material && m.userData.savMat !== false){ (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { if(x.map) x.map.dispose(); x.dispose(); }); } }); }
  bandG.userData.bendra = ziedG.userData.bendra = tskG.userData.bendra = true;
  function valykUzduoti(){
    juostos.children.slice().forEach(m => { juostos.remove(m); m.material.dispose(); });
    zymG.children.slice().forEach(z => { zymG.remove(z); ismesk(z); });
    pavG.children.slice().forEach(z => { pavG.remove(z); ismesk(z); });
    tZ.children.slice().forEach(z => { tZ.remove(z); z.material.dispose(); });
    valykDin(); sel.visible = false; selL._on = false; S.sel = null; tSel.visible = gidX.visible = gidY.visible = false; sig.g.visible = false;
  }

  /* ================= viešoji sąsaja ================= */
  Object.assign(S, {
    dydis(W, H, mat){ S.W = Math.max(2, W); S.H = Math.max(2, H); S.mat = mat; r.setSize(S.W, S.H, false); proj(); kamTikslas(); },
    veikia(b){ b = !!b; if(b === S.gyvas) return; S.gyvas = b; if(b){ pask = 0; raf = requestAnimationFrame(kadras); } else { cancelAnimationFrame(raf); raf = 0; zl.querySelectorAll(".zl").forEach(e => e.style.display = "none"); } },
    async vieta(i){
      baikVisas(); valykUzduoti();
      if(vt){ sc.remove(vt.g); ismesk(vt.g); vt = null; }
      if(rad){ sc.remove(rad.g); ismesk(rad.g); rad = null; }
      vt = V.kurkVieta(i); S.lv = i; sc.add(vt.g); spalvink(vt);
      { const sw = vt.sviesa || {}, hm = sw.hemi || [0xffffff, 0x6a7f99, 1.15], dv = sw.sv || [0xffffff, 1.5, [-10, 24, 16]];
        hemi.color.setHex(hm[0]); hemi.groundColor.setHex(hm[1]); hemi.intensity = hm[2]; sv.color.setHex(dv[0]); sv.intensity = dv[1]; sv.position.set(dv[2][0], dv[2][1], dv[2][2]); }
      S.G = vt.tinklas; tink.position.set(S.G.x, S.G.y + 0.02, S.G.z);
      grand.g.visible = pad.visible = vt.grandine;
      laiv.g.visible = !!vt.laivas; if(vt.laivas){ laiv.g.position.set(vt.laivas.x, 0, vt.laivas.z); laiv.g.updateMatrixWorld(true); }
      /* kapsulė: tiesės režime – dugne po grandine, plokštumoje – šalia tinklelio */
      kap.g.visible = true; S.kapK = 1; kap.g.rotation.set(0, 0, 0);
      if(vt.grandine) kap.g.position.set(DX + 0.1, DUGNAS + 0.02, DZ - 0.3); else kap.g.position.set(S.G.x + 6.1 * TU, S.G.y + 0.02, S.G.z + 5.6 * TU);
      S.rez = vt.grandine ? "linija" : "tinklas"; S.kb = S.kbT = vt.grandine ? 0 : 1; tink.visible = !vt.grandine;
      if(vt.laivas) D.p.copy(laivoAikst()); else D.p.copy(vietaTinkle([0, 0])).add(_p0.set(0, 8, 0));
      D.pp.copy(D.p); D.pp2 = D.p.y; D.v = null; D.tag = null; drL._on = false;
      kamTikslas(); snap = true;
    },
    async kilk(){
      laiv.operatorius("mojuoja");
      if(vt && vt.laivas){ const a = D.p.clone(); await skrisk(null, { p: a.add(_p0.set(0, 1.6, 0)), dur: 0.7, zyme: false }); }
      else await skrisk(null, { p: vietaTinkle([0, 0]), dur: 1.2, zyme: false });
    },
    async linija(o){
      o = o || {}; valykUzduoti();
      const buvo = S.rez; S.rez = "linija"; S.R = o.R || 10; S.kbT = 0; tink.visible = false;
      padM.forEach((m, i) => { m.visible = Math.abs(i - RMAX) <= S.R; });
      kamTikslas();
      if(o.target != null){ sig.g.visible = true; sig.g.position.set(DX, o.target, DZ - 0.05); }
      (o.haz || []).forEach(n => { const p = V.kurkPavoju(vt ? vt.pavojus(n) : "srove"); p.g.position.set(0, n, 0.2); p.g.userData.at = p.atnaujink; pavG.add(p.g); });
      if(o.marks && o.marks.length) S.zymes(o.marks);
      const tikslas = o.drone != null ? o.drone : (typeof D.v === "number" && Math.abs(D.v) <= S.R ? D.v : 0);
      if(buvo === "tinklas" && D.p.y < -0.2){ await skrisk(null, { p: _p0.set(D.p.x, DUGNAS + 2.5, D.p.z).clone(), dur: 0.5, zyme: false }); await skrisk(null, { p: vietaTiesėje(DUGNAS + 2.5), dur: 1.1, zyme: false }); }
      if(D.v !== tikslas || !D.tag) await skrisk(tikslas);
    },
    async tinklas(o){
      o = o || {}; valykUzduoti();
      const buvo = S.rez; S.rez = "tinklas"; S.kbT = 1; tink.visible = true; kamTikslas();
      (o.pts || []).forEach(q => S.taskas(q));
      const tikslas = o.drone || [0, 0];
      if(buvo === "linija"){ await skrisk(null, { p: vietaTiesėje(DUGNAS + 2.5), dur: 0.9, zyme: false }); await skrisk(null, { p: vietaTinkle(tikslas).add(_p0.set(0, 1.2, 0)), dur: 1.2, zyme: false }); }
      if(!isPt(D.v) || D.v[0] !== tikslas[0] || D.v[1] !== tikslas[1] || !D.tag) await skrisk(tikslas, { zyme: !!o.drone });
      if(!o.drone){ drL._on = false; }
    },
    paimk(cx, cy){
      const b = cv.getBoundingClientRect(), x = cx - b.left, y = cy - b.top, m = S.mat;
      if(x < m.x || x > m.x + m.w || y < m.y || y > m.y + m.h) return undefined;
      if(S.rez === "linija"){
        let best, bd = 1e9; for(let n = -S.R; n <= S.R; n++){ const q = ekrane(_p0.set(0, n, 0)), d = Math.abs(q.y - y); if(d < bd){ bd = d; best = n; } }
        return bd <= Math.max(tankis, 14) * 1.2 ? best : undefined;
      }
      const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(x / S.W * 2 - 1, -(y / S.H) * 2 + 1), cam);
      const hit = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -(S.G.y + 0.02)), new THREE.Vector3()); if(!hit) return undefined;
      const gx = (hit.x - S.G.x) / TU, gy = -(hit.z - S.G.z) / TU; if(Math.abs(gx) > 5.5 || Math.abs(gy) > 5.5) return undefined;
      return [clamp(Math.round(gx), -5, 5), clamp(Math.round(gy), -5, 5)];
    },
    pasirink(v){
      S.sel = v;
      if(v == null){ sel.visible = false; selL._on = false; tSel.visible = gidX.visible = gidY.visible = false; return; }
      if(isPt(v)){ tSel.visible = true; tSel.position.set(v[0] * TU, 0.06, -v[1] * TU);
        gidX.visible = v[1] !== 0 && v[0] !== 0; gidY.visible = v[0] !== 0 && v[1] !== 0;
        gidX.scale.x = Math.abs(v[0]) * TU; gidX.position.set(v[0] * TU / 2, 0.06, -v[1] * TU); gidY.scale.z = Math.abs(v[1]) * TU; gidY.position.set(v[0] * TU, 0.06, -v[1] * TU / 2);
        selL.firstChild.textContent = fpt(v); selL._p.set(S.G.x + v[0] * TU, S.G.y + 0.1, S.G.z - v[1] * TU - 0.45); selL._on = true; }
      else { sel.visible = true; sel.position.set(0.85, v, DZ - 0.12); selL.firstChild.textContent = fmt(v); selL._on = true; }
    },
    skrisk(v){ return skrisk(v); },
    juosta(n, ok){ const m = band(ok ? 0x2fb36b : 0xff6b4a, 0.5); m.position.set(0.85, n, DZ - 0.13); juostos.add(m); },
    ziedas(q, ok){ const z = zied(ok ? 0x2fb36b : 0xff6b4a); z.position.set(q[0] * TU, 0.07, -q[1] * TU); z.scale.setScalar(1.15); tZ.add(z); },
    taskas(q){ const z = zied(q.c ? 0xffc61a : 0xff3d9a); z.position.set(q.x * TU, 0.06, -q.y * TU); z.scale.setScalar(0.8); tZ.add(z);
      const d = new THREE.Mesh(tskG, new THREE.MeshBasicMaterial({ color: q.c ? 0xffc61a : 0xff3d9a })); d.position.set(q.x * TU, 0.065, -q.y * TU); tZ.add(d);
      if(q.l) dinEtk("gp", q.l, _p0.set(S.G.x + q.x * TU, S.G.y + 0.1, S.G.z - q.y * TU)); },
    zymes(list, o){
      o = o || {};
      list.forEach((z, i) => {
        const k = z.k === "num" ? "plude" : z.k, mdl = V.kurkZyme(k); mdl.g.userData.at = mdl.atnaujink;
        const y0 = o.krenta ? 0 : z.n; mdl.g.position.set(MX, y0, 0.2); zymG.add(mdl.g);
        let e = null; if(z.k === "num"){ e = dinEtk("zm" + (z.hi ? " hi" : ""), fmt(z.n), mdl.g.position); e._sek = mdl.g; e._d = new THREE.Vector3(0.42, 0, 0); }
        if(o.krenta){ const d = 0.25 * i; anim(d + 0.9, u => { const w = clamp((u * (d + 0.9) - d) / 0.9, 0, 1); mdl.g.position.y = lerp(0, z.n, easeOut(w)); }); }
      });
    },
    signalas(n){ if(n == null){ sig.g.visible = false; return; } sig.g.visible = true; sig.g.position.set(DX, n, DZ - 0.05); },
    pavojai(list){ pavG.children.slice().forEach(z => { pavG.remove(z); ismesk(z); }); list.forEach(n => { const p = V.kurkPavoju(vt ? vt.pavojus(n) : "srove"); p.g.position.set(0, n, 0.2); p.g.userData.at = p.atnaujink; pavG.add(p.g); }); },
    smugis(){ laiv.operatorius("galvoja"); dal.spjauk(D.p, { n: 18, sp: [0xff6b4a, 0xffd23f], v: 2.2, g: 1, dyd: 0.14, gyv: 0.6 });
      return anim(0.7, u => { D.ak = Math.sin(u * 40) * 0.35 * (1 - u); }).then(() => { D.ak = 0; }); },
    dziaugsmas(){ laiv.operatorius("dziaugiasi"); dal.spjauk(_p1.copy(D.p).add(_p0.set(0, 0.4, 0)), { n: 16, sp: [0xffd23f, 0xffffff, 0x7fe0ff], v: 2, auk: 1.5, g: 2, dyd: 0.12, gyv: 0.8 });
      return anim(0.75, u => { D.ap = ease(u) * Math.PI * 2; }).then(() => { D.ap = 0; }); },
    liudesys(){ laiv.operatorius("galvoja"); return anim(0.6, u => { D.ak = Math.sin(u * 18) * 0.25 * (1 - u); }).then(() => { D.ak = 0; }); },
    async finalas(ri){
      valykUzduoti(); drL._on = false; greitis = 1;
      const kp0 = kap.g.position.clone(), virs = kp0.clone().add(_p0.set(0, KAB, 0));
      await skrisk(null, { p: virs.clone().add(_p0.set(0, 1.2, 0)), dur: S.rez === "linija" ? 1.6 : 1.2, zyme: false });
      await skrisk(null, { p: virs, dur: 0.6, zyme: false });
      dal.spjauk(kp0, { n: 24, sp: [0xffe27a, 0xffffff], v: 1.5, auk: 1.5, g: -0.3, dyd: 0.12, gyv: 1.2 });
      const sek = () => { kap.g.position.copy(D.p).add(_p0.set(0, -KAB, 0)); };
      const tiksl = vt && vt.laivas && S.rez === "linija" ? laivoAikst().add(_p0.set(0, KAB - ANT + 0.08, 0)) : virs.clone().add(_p0.set(0, 6, 0));
      const pakil = new THREE.Vector3(DX, 1.8, DZ);
      if(S.rez === "linija" && vt.laivas){ await anim(1.6, u => { D.p.lerpVectors(virs, pakil, ease(u)); sek(); }); const p2 = D.p.clone(); await anim(1.2, u => { D.p.lerpVectors(p2, tiksl, ease(u)); D.p.y += Math.sin(u * Math.PI) * 1.2; sek(); }); }
      else { const p0 = D.p.clone(); await anim(1.8, u => { D.p.lerpVectors(p0, tiksl, ease(u)); sek(); }); }
      laiv.operatorius("dziaugiasi"); S.kapK = 1;
      if(ri != null && ri >= 0){
        rad = V.kurkRadini(ri); sc.add(rad.g); const r0 = kap.g.position.clone().add(_p0.set(0, 0.4, 0.9));          /* radinys iškyla priešais droną ir sustoja virš jo */
        await anim(1.1, u => { rad.g.position.copy(r0).add(_p0.set(0, easeOut(u) * (KAB + 1.15), -0.5 * u)); rad.g.scale.setScalar(0.2 + easeOut(u) * 1.25); });
        dal.spjauk(rad.g.position, { n: 30, sp: [0xffd23f, 0xffffff, 0xff8ac4], v: 2.4, auk: 1, g: 1.5, dyd: 0.13, gyv: 1 });
      }
      await laukti(0.9);
    },
    skubink(){ greitis = 4; },
    foto(i, W, H, o){
      o = o || {}; const was = S.gyvas; S.veikia(false);
      const sw = S.W, sh = S.H, sm = S.mat, rez = S.rez, kb = S.kb, kbt = S.kbT, slv = S.lv;
      S.vieta(i);
      S.W = W; S.H = H; S.mat = { x: 0, y: (o.py || 0) * H * 2, w: W, h: H }; r.setPixelRatio(1); r.setSize(W, H, false); proj(); kamTikslas();
      if(o.kam){ KP.set(o.kam[0], o.kam[1], o.kam[2]); KT.set(o.kam[3], o.kam[4], o.kam[5]); } if(o.dronas) D.p.set(o.dronas[0], o.dronas[1], o.dronas[2]); const ft = o.t || 1;
      if(o.tinklas){ S.rez = "tinklas"; S.kb = 1; tink.visible = true; kamTikslas(); if(o.dronas) D.p.copy(vietaTinkle(o.dronas)); }
      cam.position.copy(KP); cam.lookAt(KT); stik.material.opacity = 1 - S.kb; pav.material.opacity = 0.95 * (1 - S.kb); pav2.material.opacity = 0.4 * (1 - S.kb); stik.visible = pav.visible = pav2.visible = S.kb < 0.99; banguok(pav, 1, 0, 0.09, KP.x); banguok(pav2, 0.8, 2.1, 0.07, KP.x);
      if(sc.fog) sc.fog.density = S.kb * 0.62 / Math.max(12, KP.distanceTo(KT)); fon.visible = S.kb < 0.99; grand.atnaujink && grand.atnaujink(1, 0.016);
      dr.g.position.copy(D.p); dr.g.scale.setScalar(1 - 0.42 * S.kb); for(let a = 0; a < 40; a++) dr.atnaujink(ft, 0.05, { po: D.p.y < -0.15, greitis: 0, tinkle: S.rez === "tinklas" }); laiv.atnaujink(ft, 0.016); kap.atnaujink(ft, 0.016, 1);
      if(vt){ for(let a = 0; a < (o.zingsniai || 1); a++) vt.atnaujink(ft - ((o.zingsniai || 1) - 1 - a) * 0.1, 0.1); }
      sonar.visible = zem.visible = S.rez === "tinklas"; if(sonar.visible){ const hgt = D.p.y - S.G.y - 0.2; sonar.scale.set(1, hgt, 1); sonar.position.set(D.p.x, S.G.y + hgt / 2, D.p.z); zem.position.set(D.p.x, S.G.y + 0.06, D.p.z); }
      spind.visible = false; cam.position.copy(KP); cam.lookAt(KT);
      r.render(sc, cam); const url = cv.toDataURL("image/jpeg", o.kok || 0.86); tink.visible = false; sonar.visible = zem.visible = false;
      r.setPixelRatio(PR()); S.dydis(sw, sh, sm); S.rez = rez; S.kb = kb; S.kbT = kbt;
      if(was) S.veikia(true);
      return { url, lv: slv };
    },
    /* kolekcijos radinio ženkliukas (meniu paveikslėliams iškepti) */
    fotoRad(i, Dd, fonas){
      const was = S.gyvas; S.veikia(false); const m = V.kurkRadini(i), sc2 = new THREE.Scene(); sc2.background = new THREE.Color(fonas == null ? 0xe6f5fc : fonas);
      sc2.add(new THREE.HemisphereLight(0xffffff, 0x8fa3b8, 1.3)); const dl = new THREE.DirectionalLight(0xffffff, 1.5); dl.position.set(-3, 6, 5); sc2.add(dl); sc2.add(m.g); m.atnaujink(0.42); m.g.traverse(q => { if(q.material && q.material.blending === THREE.AdditiveBlending) q.visible = false; });
      const c2 = new THREE.PerspectiveCamera(30, 1, 0.1, 50); c2.position.set(0, 0.25, 3.5); c2.lookAt(0, 0, 0);
      r.setPixelRatio(1); r.setSize(Dd, Dd, false); r.render(sc2, c2); const url = cv.toDataURL("image/jpeg", 0.9); ismesk(m.g);
      r.setPixelRatio(PR()); r.setSize(S.W, S.H, false); if(was) S.veikia(true); return url;
    },
    /* testams */
    _busena(){ return { rez: S.rez, R: S.R, dronas: D.v, dp: D.p.toArray().map(x => +x.toFixed(2)), kb: S.kb, anims: anims.length, kam: kp.toArray().map(x => +x.toFixed(2)), tankis: +tankis.toFixed(1), geom: r.info.memory.geometries, tex: r.info.memory.textures }; },
    _ekrane(v){ const p = isPt(v) ? new THREE.Vector3(S.G.x + v[0] * TU, S.G.y, S.G.z - v[1] * TU) : new THREE.Vector3(0, v, 0); const q = ekrane(p); const b = cv.getBoundingClientRect(); return { x: q.x + b.left, y: q.y + b.top }; }
  });
  return S;
}
