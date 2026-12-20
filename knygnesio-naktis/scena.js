/* Knygnešio naktis – 3D scena (branduolys). Žaidimo logika scenos nemato – tik šią sąsają:
   export function kurk(canvas) → SC:
     krastas(n) → Promise             – įkelia naktį 1–6 (aplinka, Morta, žandarai), seną išmeta
     dydis(W, H, matoma)               – drobės dydis (CSS px) ir matomas plotas {x,y,w,h}, kurio nedengia HUD, kortelė ar mygtukas
     kadras(dt)                        – vienas kadras (dt sekundėmis)
     atkarpa(i, A) → Promise           – i-toji (0–7) atkarpa: žibintų ruožai A.sviesos [{id,a,b}], mėnulio aikštelės A.atviros [[a,b]],
                                         patikros vieta gale (A.tipas, jei žinomas); Morta atbėga į pradžią
     pozicija(p)                       – Mortos vieta take 0–1 (kiekviename kadre)
     morta(b)                          – 'eina'|'tupi'|'bega'|'laukia'|'dziaugiasi'|'liudi'|'pastebeta'
     sviesa(id, busena, u)             – žibinto būsena 'ramu'|'perspeja'|'sviecia' ir fazės eiga u 0–1 (kiekviename kadre); lojimas(id)
     pastebeta() → Promise             – žandaras švilpia, ryšulys iškrenta
     patikra(tipas) → Promise          – 'ukininkas'|'zandaras'|'kryzkele'|'keltininkas'|'daraktorius'
     artėja(k)                         – patrulis artėja, kol galvojama (0–1);  sekme() → Promise, klaida() → Promise
     gaudynes(g)                       – finalo gaudynių eiga 0–1 (kiekviename kadre); sokti() → Promise – šuolis po teisingo atsakymo
     pristatyta() → Promise            – mokyklos langas užsidega; leidinys(n) → Promise – leidinys išskrenda į lentyną
     foto(tipas, W, H, o) → URL        – meniu ir įžangos paveikslėliai (iš anksto nupiešti failai)
   Naktys – atskiri moduliai (naktys/nN.js): žemė, miškas, patikrų vietos, gaudynių kelias (kartojama plytelė), slapta mokykla.
   Kameros: 'slink' (iš šono, slenka su Morta), 'pat' (stambiau prie patikros), 'gaud' (iš šono ir už nugaros), 'mok' (mokyklos langas).
   Scena taisyklių nesprendžia – tik rodo. Visi pažadai išsisprendžia ir tada, kai viduryje įkeliama kita naktis. */
import { THREE, lerp, clamp, smooth, ease, easeOut, kurkDaleles } from "./lipdymas.js";
import { kurkMorta, kurkZmogu, kurkSuni } from "./veikejai.js";
import { kurkKliutis } from "./kliutys.js";                /* kitos kliūtys (laikinos figūros) */
import { LEN, SEGW, PI, MED, sav, ismesk, dekalas, tekst, Kaupas } from "./naktys/bendra.js";
const NAKTYS = { 1: () => import("./naktys/n1.js"), 2: () => import("./naktys/n2.js"), 3: () => import("./naktys/n3.js"), 4: () => import("./naktys/n4.js"), 5: () => import("./naktys/n5.js"), 6: () => import("./naktys/n6.js") };
const KNSP = [0xb5523a, 0x3f6e9e, 0x5a7a3a, 0x7a4a8a, 0xb07a1a, 0x8a2a3a], ZZ = -1.95;      /* ZZ – žandarų su žibintais eilė už tako */

export function kurk(cv){
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  const tel = matchMedia("(pointer:coarse)").matches || Math.min(innerWidth, innerHeight) < 700;
  /* našumas: jei silpnas įrenginys nespėja (vid. kadras > 45 ms), pirmiausia mažinama raiška, paskui išjungiami šešėliai (automatiniuose testuose – ne) */
  const Q = { pr: tel ? 1.75 : 2, n: 0, sum: 0, pask: 0, lygis: 0 }, PR = () => Math.min(window.devicePixelRatio || 1, Q.pr);
  function kokybe(){ const now = performance.now(), d = Q.pask ? now - Q.pask : 0; Q.pask = now; if(navigator.webdriver || Q.lygis >= 2 || !d || d > 400 || document.hidden) return;
    Q.n++; Q.sum += d; if(Q.n < 90) return; const vid = Q.sum / Q.n; Q.n = 0; Q.sum = 0; if(vid < 45) return;
    Q.lygis++; if(Q.lygis === 1 && PR() > 1){ Q.pr = 1; r.setPixelRatio(1); r.setSize(S.W, S.H, false); proj(-1); } else { Q.lygis = 2; sv.castShadow = false; r.shadowMap.enabled = false; sc.traverse(o => { if(o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); }); } }
  r.setPixelRatio(PR()); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .3, 900);
  const pus = new THREE.HemisphereLight(0xffffff, 0x999999, 1), sv = new THREE.DirectionalLight(0xffffff, 1.5); sc.add(pus, sv, sv.target);
  const rim = new THREE.DirectionalLight(0x9fb8ff, .45); rim.position.set(.5, .5, -.8); sc.add(rim);                     /* kontūrinė šviesa iš už nugaros – ryškesni siluetai */
  sv.castShadow = true; sv.shadow.mapSize.set(tel ? 1536 : 2048, tel ? 1536 : 2048); { const c = sv.shadow.camera; c.left = c.bottom = -24; c.right = c.top = 24; c.near = 1; c.far = 150; } sv.shadow.bias = -.0005; sv.shadow.normalBias = .06;
  const L1 = new THREE.PointLight(0xffc070, 0, 10, 1.7), L2 = new THREE.PointLight(0xffb860, 0, 10, 1.7); sc.add(L1, L2);      /* L1 – artimiausias žibintas, L2 – langas arba persekiotojo žibintas */
  sc.fog = new THREE.Fog(0xffffff, 20, 90);
  /* dangus: gradientas su mėnulio švytėjimu, žvaigždės, mėnulio diskas (visada kadro viršuje, dešinėje) */
  const DG = new THREE.Group(), ZV = []; sc.add(DG);
  const dang = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { v: { value: new THREE.Color() }, h: { value: new THREE.Color() }, m: { value: new THREE.Color() }, a: { value: new THREE.Color() }, sd: { value: new THREE.Vector3(0, 1, 0) }, ss: { value: new THREE.Color(0x9fb4ff) } },
    vertexShader: "varying vec3 d;\nvoid main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "uniform vec3 v, h, m, a, sd, ss; varying vec3 d;\nvoid main(){ vec3 n = normalize(d); float y = n.y; vec3 c = y > 0. ? mix(mix(h, m, smoothstep(0., .2, y)), v, smoothstep(.1, .8, y)) : mix(h, a, smoothstep(0., -.06, y)); float s = max(0., dot(n, sd)); c += ss * (pow(s, 500.) * .45 + pow(s, 50.) * .3 + pow(s, 7.) * .12);\n gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}" }));
  dang.renderOrder = -10; dang.frustumCulled = false; DG.add(dang);
  { const P = []; let a = 7; const R = () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; for(let q = 0; q < 460; q++){ const y = .1 + R() * .9, th = R() * PI * 2, rr = Math.sqrt(1 - y * y); P.push(Math.cos(th) * rr * 560, y * 560, Math.sin(th) * rr * 560); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); const z = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.9, sizeAttenuation: false, color: 0xdfe8ff, fog: false, depthTest: false })); z.renderOrder = -9; z.frustumCulled = false; DG.add(z); ZV.push(z);
    const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.Float32BufferAttribute(P.slice(0, 150), 3)); const z2 = new THREE.Points(g2, new THREE.PointsMaterial({ size: 3.1, sizeAttenuation: false, color: 0xfff6dc, fog: false, depthTest: false })); z2.renderOrder = -9; z2.frustumCulled = false; DG.add(z2); ZV.push(z2); }
  const men = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0xfff7e0, fog: false, depthTest: false })); men.renderOrder = -8; men.frustumCulled = false; men.scale.setScalar(21); DG.add(men);
  { const m = new THREE.MeshBasicMaterial({ color: 0xeadfc2, fog: false, depthTest: false }); for(const [x, y, k] of [[-.3, .25, .24], [.28, -.2, .3], [.2, .45, .13], [-.35, -.4, .16]]){ const c = new THREE.Mesh(men.geometry, m); c.position.set(x, y, .01); c.scale.setScalar(k); c.renderOrder = -7; men.add(c); } }
  const dal = kurkDaleles(420); sc.add(dal.obj);
  const tx = tekst(), ziedas = k => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx.apsk, color: 0xffc866, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(k); s.userData.savMat = 1; return s; };
  const DEB = []; for(let q = 0; q < 4; q++){ const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx.apsk, color: 0x93a6da, transparent: true, opacity: .3, depthWrite: false, fog: false })); s.scale.set(150 + q * 45, 24 + q * 8, 1); s.renderOrder = -6; DG.add(s); DEB.push(s); }
  /* veikėjai: Morta, persekiotojas (patrulis) su žibintu, šuo, šauktukas „pastebėta“ */
  const morta = kurkMorta(), suo = kurkSuni(), PATR = {}; let patr = null; sc.add(morta, suo); morta.visible = suo.visible = false;
  /* persekiotojas: 1–5 naktį žandaras, 6 naktį (1918 m.) – vokiečių kareivis */
  function patrNakt(n){ const t = n === 6 ? "kareivis" : "zandaras"; if(!PATR[t]){ PATR[t] = kurkZmogu(t); PATR[t].userData.zib.add(ziedas(.7)); sc.add(PATR[t]); } for(const q in PATR) PATR[q].visible = false; patr = PATR[t]; }
  patrNakt(1);
  const patrGl = dekalas(tx.apsk, 3.4, 2.6, 0xffb04a, .55); patrGl.visible = false; sc.add(patrGl);
  const sauk = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: 0xff5a3a, fog: false, depthTest: false }), a = new THREE.Mesh(new THREE.BoxGeometry(.1, .32, .1), m), b = new THREE.Mesh(new THREE.BoxGeometry(.11, .11, .11), m); a.position.y = .25; a.renderOrder = b.renderOrder = 9; sauk.add(a, b); } sauk.visible = false; sc.add(sauk);

  const S = { W: 300, H: 300, vis: { x: 0, y: 0, w: 300, h: 300 }, n: 0, t: 0, i: -1, x0: 0, p: 0, mx: 0, my: 0, morta: "laukia", mortaV: null, fz: "", kam: "slink", cut: true, kamL: 3, krat: 0, k: 0, kS: 0, pb: "", patrX: 0, patrB: null,
    g: null, gd: 3, gv: 0, sok: 0, sokV: 1, liudT: 0, gPag: false, saukT: 0, fov: 40, kur: .7, kurT: .7, tanH: .3, mokB: "", mokU: 0, rk: null };
  let KR = null, karta = 0, AG = null, AGs = null, ZS = [], VT = null, RK = [], SP = []; const TW = [], FOTO = [1, 2, 3, 4, 5, 6];      /* FOTO – naktys, kurių paveikslėliai jau nupiešti */
  const tw = (d, f, e, del) => new Promise(res => TW.push({ t: -(del || 0), d, f, e: e === false ? (u => u) : (e || ease), res }));
  const baik = () => { for(const q of TW.splice(0)) q.res(); };
  const _v = new THREE.Vector3(), _d = new THREE.Vector3(), _t = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), kP = new THREE.Vector3(), kT = new THREE.Vector3(), menD = new THREE.Vector3(-.45, .78, .5).normalize();
  const kibirkstys = (x, y, z, n) => dal.spjauk(_v.set(x, y, z), { n: n || 12, sp: [0xfff3a0, 0xffd23f, 0xffffff], v: 1.6, auk: 1, g: 2.5, dyd: .1, gyv: .7, skl: .4 });

  function dangus(d){
    const u = dang.material.uniforms; u.v.value.setHex(d.virs); u.h.value.setHex(d.hor); u.m.value.setHex(d.vid); u.a.value.setHex(d.rukas);
    sc.fog.color.setHex(d.rukas); sc.fog.near = d.rN; sc.fog.far = d.rF; r.setClearColor(d.rukas); pus.color.setHex(d.pusD); pus.groundColor.setHex(d.pusZ); pus.intensity = d.pusI; sv.color.setHex(d.svSp); sv.intensity = d.svI; menD.fromArray(d.menD).normalize();
    /* mėnulis, žvaigždės ir debesys (lietingą naktį mėnulis blausus, žvaigždžių nėra) */
    men.material.color.setHex(d.menSp || 0xfff7e0); men.children.forEach(q => { q.visible = !d.menSp; }); u.ss.value.setHex(d.menSv == null ? 0x9fb4ff : d.menSv); ZV.forEach(q => { q.visible = d.zv !== 0; }); DEB.forEach(q => { q.material.opacity = d.deb == null ? .3 : d.deb; q.material.color.setHex(d.debSp || 0x93a6da); });
  }
  function valykAtk(visi){ ismesk(AGs); AGs = null; if(visi){ ismesk(AG); AG = null; ZS = []; VT = null; } }
  function atstatyk(){
    Object.assign(S, { i: -1, x0: 0, p: 0, mx: 0, my: 0, morta: "laukia", mortaV: null, fz: "slink", kam: "slink", cut: true, kamL: 3, krat: 0, k: 0, kS: 0, pb: "", patrB: null, g: null, gv: 0, sok: 0, sokV: 1, liudT: 0, gPag: false, saukT: 0, mokB: "", mokU: 0 });
    if(S.rk){ S.rk.removeFromParent(); S.rk = null; } morta.visible = true; morta.userData.rys.visible = true; patr.visible = suo.visible = patrGl.visible = sauk.visible = false; L1.intensity = L2.intensity = 0; KR.mok.langas(0); dal.valyk();
  }
  async function krastas(n){
    const kart = ++karta; baik();
    if(!(KR && S.n === n)){
      const mod = await (NAKTYS[n] || NAKTYS[1])().catch(() => NAKTYS[1]()); if(kart !== karta) return;
      valykAtk(true); if(KR){ sc.remove(KR.g); KR.dispose(); KR = null; } for(const q of RK.concat(SP)) ismesk(q); RK = []; SP = [];
      KR = mod.kurk(); S.n = n; sc.add(KR.g); dangus(KR.dangus);
      for(let q = 0; q < (KR.rukai || 0); q++){ const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx.apsk, color: KR.rukSp || 0x8fa6d8, transparent: true, opacity: .12, depthWrite: false })); s.scale.set(11 + q % 3 * 4, 2.4 + q % 2, 1); s.userData.savMat = 1; RK.push(s); sc.add(s); }
      for(let q = 0; q < (KR.spind || 0); q++){ const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx.apsk, color: 0xb8ccff, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, rotation: -.42 })); s.scale.set(2.3 + q % 3 * .9, 18, 1); s.userData.savMat = 1; SP.push(s); sc.add(s); }
    } else valykAtk(true);
    S.n = n; patrNakt(n); atstatyk(); kadras(0); r.compile(sc, cam);
  }

  /* ---------- atkarpa: žandarai su žibintais (šviesos kūgis ir dėmė ant tako), mėnulio aikštelės, patikros vieta ---------- */
  function statykAtk(i, A){
    ismesk(AGs); AGs = AG; AG = new THREE.Group(); sc.add(AG); ZS = []; VT = null; const x0 = i * SEGW, D = new Kaupas(400 + i); D.j = .05;
    for(const z of A.sviesos || []){
      const xa = x0 + z.a * LEN, xb = x0 + z.b * LEN, xm = (xa + xb) / 2, w = xb - xa, o = { id: z.id, xa, xb, xm, pas: 0, sv: 0, bus: "ramu", u: 0, svilp: 0, loja: 0, suo: null };
      o.zm = kurkZmogu(S.n === 6 ? "kareivis" : "zandaras"); o.zm.position.set(xm, 0, ZZ); o.zm.rotation.y = PI / 2; o.zied = ziedas(.62); o.zm.userData.zib.add(o.zied); AG.add(o.zm);
      const N = 24, P = [0, 0, 0], C = [.95, .7, .36], I = []; for(let q = 0; q <= N; q++){ const a = q / N * PI * 2; P.push(Math.cos(a) * w / 2, -.9, 1.4 + Math.sin(a) * 1.02); C.push(.26, .16, .05); if(q < N) I.push(0, q + 1, q + 2); }
      const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); ge.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); ge.setIndex(I);
      o.kug = new THREE.Mesh(ge, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); o.kug.userData.savas = o.kug.userData.savMat = 1; o.kug.renderOrder = 3; o.kug.position.set(0, .94, .55);
      o.piv = new THREE.Group(); o.piv.position.set(xm, 0, ZZ); o.piv.add(o.kug); AG.add(o.piv);
      o.dem = dekalas(tx.ruoz, w * 1.28, 3.25, 0xffb040, .1); o.dem.position.set(xm, .04, 0); AG.add(o.dem);
      o.gl = dekalas(tx.apsk, 2.8, 2.3, 0xffb04a, .4); o.gl.position.set(xm, .05, ZZ - 1.25); AG.add(o.gl);
      for(const xe of [xa, xb]) for(const zz of [-1.04, 1.04]) D.s(.12, 0xecebe4, xe, .05, zz, 1.2, .75, 1, 0);
      if(A.suo){ o.suo = kurkSuni(); o.suo.position.set(xm + .8, 0, ZZ + .5); o.suo.rotation.y = -PI / 2 + .5; AG.add(o.suo); }
      ZS.push(o);
    }
    for(const q of A.atviros || []){ const xa = x0 + q[0] * LEN, xb = x0 + q[1] * LEN, w = xb - xa, d = dekalas(tx.ruoz, w * 1.28, 3.5, 0xc4d6ff, .55); d.position.set((xa + xb) / 2, .045, 0); AG.add(d);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(w * .42, w * .5, 9, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xbfd2ff, transparent: true, opacity: .035, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); st.position.set((xa + xb) / 2, 4.5, 0); st.userData.savas = st.userData.savMat = 1; AG.add(st); }
    if(D.n) AG.add(sav(D.mesh(MED)));
    AG.userData.kl = kurkKliutis(A, x0, S.n); AG.add(AG.userData.kl.g);
    if(A.tipas) vieta(A.tipas, i);
  }
  function vieta(tipas, i){ if(VT) ismesk(VT.g); VT = KR.vieta(tipas, i, S.n); VT.g.position.set(i * SEGW + LEN + 1.6, 0, 0); (AG || sc).add(VT.g); }
  function atkarpa(i, A){
    if(!KR) return Promise.resolve(); const my = karta, x0 = i * SEGW, tes = S.i === i - 1 && S.fz === "pat"; baik(); statykAtk(i, A || {});
    Object.assign(S, { i, x0, k: 0, kS: 0, pb: "", g: null, kam: "slink", kamL: 3, mortaV: null, patrB: null, B: null }); morta.userData.rys.visible = true;
    if(!tes){ ismesk(AGs); AGs = null; S.mx = x0; S.fz = "slink"; S.cut = true; patr.visible = patrGl.visible = suo.visible = false; return tw(.35, () => {}); }
    const xa = S.mx, T = clamp((x0 - xa) / 5.6, .8, 1.6); S.fz = "perej";
    return tw(T, u => { S.mx = lerp(xa, x0, u); }).then(() => { if(my !== karta) return; S.mx = x0; S.fz = "slink"; patr.visible = patrGl.visible = false; ismesk(AGs); AGs = null; });
  }
  function zonos(dt){
    let ger = null, gs = 0;
    for(const z of ZS){
      const tp = z.bus === "sviecia" ? 1 : z.bus === "perspeja" ? smooth(0, .6, z.u) * .8 : 0; z.pas += (tp - z.pas) * Math.min(1, dt * 7);
      const mirk = z.bus === "perspeja" ? (Math.sin(S.t * (9 + 20 * z.u)) > 0 ? 1 : .3) : 1, ts = z.bus === "sviecia" ? 1 : z.bus === "perspeja" ? (.3 + .5 * z.u) * mirk : 0;
      z.sv += (ts - z.sv) * Math.min(1, dt * (z.bus === "perspeja" ? 30 : 9));
      z.zm.rotation.y = PI / 2 - PI * z.pas + (z.bus === "sviecia" ? Math.sin(S.t * 2.6) * .12 : 0); z.piv.rotation.y = (1 - z.pas) * 1.3;
      z.kug.material.opacity = (.02 + .3 * z.sv) * smooth(.15, .7, z.pas); z.dem.material.opacity = .1 + .5 * z.sv; z.gl.material.opacity = .42 * (1 - z.pas); z.zied.material.opacity = .45 + .5 * z.sv;
      z.zm.userData.stiklas.color.setHex(0xffd98a).multiplyScalar(.72 + .28 * z.sv); z.zm.userData.anim(S.t < z.svilp ? "svilpia" : z.bus, S.t, { u: z.u });
      if(z.suo) z.suo.userData.anim(S.t < z.loja ? "loja" : "sedi", S.t);
      const arti = z.sv + .2 - Math.abs(z.xm - S.mx) * .012; if(arti > gs){ gs = arti; ger = z; }
    }
    if(ger && (S.fz === "slink" || S.fz === "perej")){ L1.position.set(ger.xm, 1.25, lerp(ZZ - .6, ZZ + .8, ger.pas)); L1.intensity = (3 + 7 * ger.sv) * (1 + Math.sin(S.t * 23) * .05 + Math.sin(S.t * 37) * .04); } else L1.intensity = 0;
  }

  /* ---------- kamera: taikinys t, posūkis, polinkis, matomas plotis Wd (pasaulio vienetais), kur – taikinio vieta matomame plote (0 viršus – 1 apačia) ---------- */
  function kamera(dt){
    const v = S.vis, a = v.w / Math.max(1, v.h), st = a < .95, x0 = S.x0; let t, yaw, pitch, Wd, kur;
    if(S.kam === "pat"){ t = [x0 + LEN + 1.7 - .8 * S.kS, .95, -.3]; yaw = VT && VT.tipas === "zandaras" ? -.42 : -.1; pitch = .24; Wd = st ? 7.7 : clamp(6.8 * a, 8.5, 12); kur = .72; }
    else if(S.kam === "gaud"){ t = [S.mx - .5, .95, 0]; yaw = .5; pitch = .3; Wd = st ? 8.6 : 11.5; kur = .7; }
    else if(S.kam === "mok"){ t = [KR.mok.x + 1.75, 1.25, -1.1]; yaw = -.16; pitch = .16; Wd = st ? 6.6 : 9.6; kur = .68; }
    else { Wd = st ? 10 : Math.min(LEN + 5.5, 11 * Math.max(1, a * 1.12)); const tx0 = Wd >= LEN + 4 ? x0 + LEN / 2 + 1.2 : clamp(S.mx + Wd * .22, x0 + Wd / 2 - 1.6, x0 + LEN + 3.6 - Wd / 2); t = [tx0, .9, 0]; yaw = .16; pitch = .36; kur = st ? .78 : .75; }
    if(S.kamX){ t = S.kamX.t; yaw = S.kamX.yaw; pitch = S.kamX.pitch; Wd = S.kamX.Wd; kur = S.kamX.kur; }
    S.tanH = clamp(.364 * a, .3, .6); const d = Wd / (2 * S.tanH), cp = Math.cos(pitch);
    vA.set(t[0] - Math.sin(yaw) * cp * d, t[1] + Math.sin(pitch) * d, t[2] + Math.cos(yaw) * cp * d); vB.set(t[0], t[1], t[2]);
    const q = S.cut ? 1 : 1 - Math.exp(-dt * S.kamL); kP.lerp(vA, q); kT.lerp(vB, q); S.kurT = kur; if(S.cut) S.kur = kur; S.cut = false;
    cam.position.copy(kP); if(S.krat > 0){ cam.position.x += Math.sin(S.t * 71) * S.krat * .1; cam.position.y += Math.cos(S.t * 83) * S.krat * .08; } cam.lookAt(kT);
  }
  function proj(dt){
    const v = S.vis, q = dt < 0 ? 1 : Math.min(1, dt * 5), fovT = clamp(2 * Math.atan(S.tanH * S.H / Math.max(60, v.w)) * 180 / PI, 12, 125);
    S.kur += (S.kurT - S.kur) * q; S.fov += (fovT - S.fov) * q; cam.fov = S.fov; cam.setViewOffset(S.W, S.H, S.W / 2 - (v.x + v.w / 2), S.H / 2 - (v.y + v.h * S.kur), S.W, S.H); cam.updateProjectionMatrix();
    dal.mat.uniforms.k.value = r.domElement.height / (2 * Math.tan(cam.fov * PI / 360));
  }
  function dydis(W, H, vis){ const pirm = S.W !== W || S.H !== H; S.W = W; S.H = H; S.vis = vis || { x: 0, y: 0, w: W, h: H }; r.setPixelRatio(PR()); r.setSize(W, H, false); cam.aspect = W / H; if(pirm){ S.cut = true; if(KR) kamera(0); proj(-1); } }

  /* ---------- gaudynės: kelias – kartojama plytelė; kliūtis visi peršoka patys, teisingas atsakymas – didelis šuolis į priekį ---------- */
  const hop = x => { const G = KR.gaud, lx = ((x - G.x0) % G.T + G.T) % G.T; let h = 0; for(const k of G.kl){ let d = Math.abs(lx - k); d = Math.min(d, G.T - d); if(d < .85) h = Math.max(h, Math.cos(d / .85 * PI / 2) * .5); } return h; };
  function gaudKadras(dt){
    const G = KR.gaud, liud = S.morta === "liudi"; S.liudT = liud ? S.liudT + dt : 0; if(S.liudT > 1.3) S.gPag = true;
    const vT = liud ? (S.liudT > .75 ? 0 : 2.4) : 5.4; S.gv += (vT - S.gv) * Math.min(1, dt * 3.2); S.mx += S.gv * S.sokV * dt;
    if(S.mx > G.x0 + 2 * G.T){ S.mx -= G.T; kP.x -= G.T; kT.x -= G.T; }
    const dT = S.gPag ? .95 : lerp(2.2, 7, S.g || 0) * (liud ? .7 : 1); S.gd += (dT - S.gd) * Math.min(1, dt * 1.8); S.my = Math.max(hop(S.mx), S.sok);
    const px = S.mx - S.gd, bega = S.gv > .8 || S.gPag && S.gd > 1.25; patr.position.set(px, hop(px) * .8, .12); patr.rotation.y = -.18; patr.userData.anim(bega ? "bega" : S.gPag ? "ima" : "svilpia", S.t);
    suo.position.set(px + 1.05, hop(px + 1.05) * .9, .7); suo.rotation.y = -.1; suo.userData.anim(S.gv > .8 ? "bega" : "loja", S.t);
    patrGl.position.set(px + .5, .05, .3); patrGl.material.opacity = .32; L2.position.set(px + .5, 1.2, .7); L2.intensity = 5;
    if(S.gv > 3 && Math.random() < dt * 14) dal.spjauk(_v.set(S.mx - .25, .06, (Math.random() - .5) * .3), { n: 1, sp: [0xd0bb90, 0xb9a57a], v: .4, auk: .5, g: 1.5, dyd: .17, gyv: .5, alf: .5, aug: .8 });
  }
  function gaudynes(g){
    if(!KR) return;
    if(S.fz !== "gaud" || S.gPag || (S.g != null && g < S.g - .3)){ baik(); const G = KR.gaud; Object.assign(S, { fz: "gaud", kam: "gaud", kamL: 6, cut: true, mx: G.x0 + G.T + 3, my: 0, gd: 2.4, gv: 3, sok: 0, sokV: 1, liudT: 0, gPag: false, mortaV: null });
      patr.visible = suo.visible = patrGl.visible = true; morta.userData.rys.visible = true; if(S.rk){ S.rk.removeFromParent(); S.rk = null; } }
    S.g = clamp(g, 0, 1);
  }
  function sokti(){ if(!KR || S.fz !== "gaud") return Promise.resolve(); kibirkstys(S.mx, .3, 0, 8); return tw(.56, u => { S.sok = Math.sin(u * PI) * 1.25; S.sokV = 1.7; }, false).then(() => { S.sok = 0; S.sokV = 1; }); }
  function rysKlonas(){ const k = morta.userData.rys.clone(); morta.userData.rys.getWorldPosition(k.position); k.rotation.set(0, 0, 0); sc.add(k); return k; }
  function pristatyta(){
    if(!KR) return Promise.resolve(); const my = karta, MK = KR.mok, x = MK.x; baik(); Object.assign(S, { fz: "mok", kam: "mok", cut: true, kamL: 3, my: 0, sok: 0, mortaV: "bega", mokB: "", mokU: 0, mx: x - 4.4 }); patr.visible = suo.visible = patrGl.visible = false; MK.langas(0);
    return tw(.85, u => { S.mx = lerp(x - 4.4, x + .42, u); }, easeOut).then(() => { if(my !== karta) return; S.mortaV = "duoda"; const k = rysKlonas(), p0 = k.position.clone(); morta.userData.rys.visible = false; S.rk = k; _t.set(x + 1.2, 1, -.95);
      return tw(.55, u => { k.position.lerpVectors(p0, _t.set(x + 1.25, 1, -.95), u); k.position.y += Math.sin(u * PI) * .25; }); })
      .then(() => { if(my !== karta) return; S.mortaV = null; S.mokB = "linkteli"; kibirkstys(x + 1.2, 1.2, -.9, 16); return tw(1.25, u => { S.mokU = u; MK.langas(u); }); });
  }
  function leidinys(n){
    if(!KR) return Promise.resolve(); const kn = new THREE.Group(), bx = new THREE.BoxGeometry(1, 1, 1), ms = [KNSP[((n || 1) - 1) % 6], 0xf3ead2, 0xe8c24a, 0x4a4238].map(c => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .35 }));
    /* knyga (1, 2, 5 naktys) arba laikraštis (3 – „Lietuviškasis balsas“, 4 – „Aušra“, 6 – „Lietuvos aidas“) */
    const laikr = n === 3 || n === 4 || n === 6, eil = []; if(laikr) for(const x of [-.145, .145]) for(let q = 0; q < 6; q++) eil.push([.25, .024, .04, x, .12 - q * .075, .004, 3]);
    (laikr ? [[.64, .86, .03, 0, 0, 0, 1], [.56, .1, .04, 0, .34, .004, 0], [.56, .018, .04, 0, .265, .004, 3], [.56, .018, .04, 0, .2, .004, 3], [.012, .5, .04, 0, -.07, .004, 3]].concat(eil)
      : [[.56, .76, .09, 0, 0, 0, 0], [.52, .7, .065, .03, 0, 0, 1], [.34, .11, .1, 0, .15, .004, 2], [.34, .035, .1, 0, -.22, .004, 2], [.05, .76, .1, -.255, 0, .002, 2]]).forEach(([w, h, d, x, y, z, m]) => { const o = new THREE.Mesh(bx, ms[m]); o.scale.set(w, h, d); o.position.set(x, y, z); kn.add(o); });
    const MK = KR.mok, p0 = new THREE.Vector3(MK.x + MK.langasP[0], MK.langasP[1], MK.langasP[2] + .3); kn.position.copy(p0); kn.scale.setScalar(.2); sc.add(kn);
    return tw(2.5, u => { cam.getWorldDirection(_d); _t.copy(cam.position).addScaledVector(_d, 4.4); _t.y += .55; const a = easeOut(Math.min(1, u / .45)), isk = smooth(.86, 1, u);
      kn.position.lerpVectors(p0, _t, a); kn.position.y += Math.sin(a * PI) * .8 + isk * 2.4; kn.scale.setScalar(lerp(.2, 1, a) * (1 - isk * .8)); kn.quaternion.copy(cam.quaternion); kn.rotateY(Math.sin(u * 8) * .35 + (1 - a) * 7); kn.rotateZ(Math.sin(u * 6) * .08);
      if(Math.random() < .5) dal.spjauk(kn.position, { n: 1, sp: [0xfff3a0, 0xffd23f, 0xffffff], v: 1.1, g: 1.5, dyd: .12, gyv: .7, skl: .7 }); }, false)
      .then(() => { kn.removeFromParent(); bx.dispose(); ms.forEach(m => m.dispose()); });
  }

  /* ---------- patikra ---------- */
  function patikra(tipas){
    if(!KR) return Promise.resolve(); if(!VT || VT.tipas !== tipas) vieta(tipas, Math.max(0, S.i));
    Object.assign(S, { fz: "pat", kam: "pat", kamL: 2.6, pb: "lauk", k: 0, kS: 0, patrB: null, mx: S.x0 + LEN, patrX: S.x0 + LEN - 5.2 }); patr.visible = patrGl.visible = true;
    return tw(.75, () => {}, false);
  }
  function arteja(k){ S.k = clamp(k, 0, 1); }
  function sekme(){ if(!KR || S.fz !== "pat") return Promise.resolve(); S.pb = "sekme"; S.k = 0; kibirkstys(S.mx, 1.2, 0, 14); return tw(1.15, () => {}, false); }
  function klaida(){
    if(!KR || S.fz !== "pat") return Promise.resolve(); const my = karta; S.pb = "klaida"; S.krat = .5; S.k = 1.07;
    return tw(.6, () => {}, false).then(() => { if(my !== karta) return; S.patrB = "ima"; const k = rysKlonas(), p0 = k.position.clone();
      return tw(.5, u => { k.position.lerpVectors(p0, _t.set(S.patrX + .5, 1, .3), u); k.position.y += Math.sin(u * PI) * .3; if(u > .85) k.scale.setScalar(Math.max(.01, 1 - (u - .85) * 6)); }).then(() => { k.removeFromParent(); }); })
      .then(() => { if(my !== karta) return; S.patrB = "purto"; return tw(.6, () => {}, false); });
  }
  function patKadras(dt){
    S.kS += (S.k - S.kS) * Math.min(1, dt * (S.pb === "sekme" ? 1.5 : 5)); const xc = S.x0 + LEN, xT = lerp(xc - 5.2, xc - 1.75, Math.min(1.07, S.kS)), v = dt > 0 ? (xT - S.patrX) / dt : 0; S.patrX = xT;
    const atg = v < -.15; patr.position.set(xT, 0, .32); patr.rotation.y = atg ? PI + .3 : -.3; patr.userData.anim(S.patrB || (Math.abs(v) > 3 ? "bega" : Math.abs(v) > .12 ? "eina" : "sviecia"), S.t);
    patrGl.position.set(xT + (atg ? -.6 : .6), .05, .5); patrGl.material.opacity = .5;
    if(VT && VT.sviesa){ L2.position.set(VT.g.position.x + VT.sviesa[0], VT.sviesa[1], VT.sviesa[2]); L2.intensity = 9; } else { L2.position.set(xT + .5, 1.2, .7); L2.intensity = 8; }
  }
  function pastebeta(){
    if(!KR) return Promise.resolve(); S.krat = .7; S.saukT = 1.05; let zb = null, dm = 1e9; for(const z of ZS){ const dd = Math.abs(z.xm - S.mx) - (z.bus === "sviecia" ? 60 : 0); if(dd < dm){ dm = dd; zb = z; } } if(zb){ zb.svilp = S.t + 1.15; dal.spjauk(_v.set(zb.xm, 1.8, ZZ + .35), { n: 8, sp: [0xffffff, 0xdfe8ff], v: .9, auk: .6, g: .4, dyd: .1, gyv: .65, alf: .9 }); }
    const k = rysKlonas(), p0 = k.position.clone(); dal.spjauk(_v.set(S.mx, .1, 0), { n: 8, sp: [0xd0bb90, 0xe8dcc0], v: 1.2, auk: .8, g: 3, dyd: .16, gyv: .5, alf: .6, plok: true });
    return tw(1.05, u => { const a = Math.min(1, u / .42); k.position.set(p0.x - a * .75, Math.max(.16, p0.y * (1 - a * a) + Math.sin(a * PI) * .32), p0.z + a * .55); k.rotation.z = a * 2.3; if(u > .8) k.scale.setScalar(Math.max(.01, 1 - (u - .8) * 5)); }, false).then(() => { k.removeFromParent(); });
  }

  /* ---------- kadras ---------- */
  function kadras(dt){
    S.t += dt; S.krat = Math.max(0, S.krat - dt * 2.2); const t = S.t;
    for(let j = TW.length - 1; j >= 0; j--){ const q = TW[j]; if(!q) continue; q.t += dt; if(q.t < 0) continue; const u = Math.min(1, q.t / q.d); q.f(q.e(u)); if(u >= 1){ const k = TW.indexOf(q); if(k >= 0) TW.splice(k, 1); q.res(); } }
    if(KR){
      if(S.fz === "slink") S.mx = S.x0 + S.p * LEN;
      if(S.fz === "gaud") gaudKadras(dt); else if(S.fz === "pat") patKadras(dt);
      else if(S.fz === "mok"){ const MK = KR.mok; MK.zm.userData.anim(S.mokB || "laukia", t); L2.position.set(MK.x + MK.sviesa[0], MK.sviesa[1], MK.sviesa[2]); L2.intensity = 18 * S.mokU; }
      else { L2.intensity = 0; if(patr.visible) patr.userData.anim("ramu", t); }
      const KLo = AG && AG.userData.kl; if(KLo && S.B) KLo.kadras(S.B, t, dt);
      if(S.fz === "slink" && KLo){ S.my = KLo.mortaY(S.B); morta.visible = KLo.mortaMatoma(S.B); } else { if(S.fz !== "gaud") S.my = 0; morta.visible = true; }
      const mb = S.mortaV || (S.fz === "perej" ? "bega" : S.morta);
      morta.position.set(S.mx, S.my, 0); morta.rotation.y = S.fz === "gaud" ? -.2 : -.6; morta.userData.anim(mb === "soka" ? "bega" : mb === "paima" ? "tupi" : mb, t, { sok: S.sok > .12 || (S.fz === "slink" && !!(S.B && S.B.sok)) });
      zonos(dt); if(VT) VT.kadras(t, S.fz === "pat" ? S.pb : "", dt);
      if(S.saukT > 0){ S.saukT -= dt; sauk.visible = true; sauk.position.set(S.mx, 1.85 + Math.abs(Math.sin(t * 12)) * .1, 0); sauk.quaternion.copy(cam.quaternion); } else sauk.visible = false;
      kamera(dt);
      /* atmosfera: rūko gijos ir krintantys lapai aplink kadrą */
      RK.forEach((s, q) => { const L = 40, x = (((q * 9.7 + t * (.25 + q % 3 * .12) - kT.x) % L) + L) % L - L / 2; s.position.set(kT.x + x, .65 + (q % 3) * .5, q % 5 === 4 ? 2.6 : -2.8 - (q % 4) * 3.3); s.material.opacity = .16 * smooth(L / 2, L / 2 - 7, Math.abs(x)); });
      SP.forEach((s, q) => { const L = 40, x = (((q * 8.3 + 3 - kT.x) % L) + L) % L - L / 2; s.position.set(kT.x + x, 6.4, -5 - (q % 3) * 4.6); s.material.opacity = .1 * smooth(L / 2, L / 2 - 6, Math.abs(x)) * (.8 + .2 * Math.sin(t * .7 + q * 2)); });
      { const dm = S.fz === "mok" ? KR.mok : VT; if(dm && dm.dumai && Math.random() < dt * 6) dal.spjauk(_v.set((dm === VT ? VT.g.position.x : KR.mok.x) + dm.dumai[0], dm.dumai[1], dm.dumai[2]), { n: 1, sp: [0x9aa6c8, 0x7f8db3], v: .12, auk: .55, g: -.12, dyd: .42, gyv: 3.4, alf: .3, aug: 1.5 }); }
      /* krintantys lapai, sniegas, lietus, jonvabaliai – pagal naktį */
      if(KR.lapai){ const lp = KR.lapai; for(let k = dt * lp.daz; k > 0; k -= 1) if(Math.random() < k) dal.spjauk(_v.set(kT.x + (Math.random() - .4) * 24, (lp.y == null ? 4.5 : lp.y) + Math.random() * (lp.yp == null ? 3 : lp.yp), -6 + Math.random() * 10), { n: 1, sp: lp.sp, v: lp.v == null ? .35 : lp.v, g: lp.g == null ? .26 : lp.g, dyd: lp.dyd || .12, gyv: lp.gyv || 7, alf: lp.alf || .95, auk: lp.auk || 0 }); }
      KR.kadras(dt, t); sv.target.position.copy(kT); sv.position.copy(kT).addScaledVector(menD, 70);
    }
    dal.kadras(dt); proj(dt);
    /* mėnulis – visada kadro viršuje dešinėje (šešėlių kryptis nuo jo nepriklauso) */
    { const v = S.vis, tf = Math.tan(cam.fov * PI / 360), hx = kP.x - kT.x, hy = kP.y - kT.y, hz = kP.z - kT.z, pitch = Math.atan2(hy, Math.hypot(hx, hz)), yaw = Math.atan2(-hx, hz);
      const el = clamp(Math.atan(v.h * S.kur / (S.H / 2) * tf) - pitch - .12, .07, .33), az = yaw + Math.atan(S.tanH) * .52; _d.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
      men.position.copy(_d).multiplyScalar(520); men.quaternion.copy(cam.quaternion);
      DEB.forEach((s, q) => { const a2 = az + (q - 1.5) * .17 + Math.sin(S.t * .013 + q * 2) * .12, e2 = el + [-.05, .045, -.012, .09][q]; s.position.set(Math.sin(a2) * Math.cos(e2), Math.sin(e2), -Math.cos(a2) * Math.cos(e2)).multiplyScalar(500); }); dang.material.uniforms.sd.value.copy(_d); DG.position.copy(cam.position); }
    r.render(sc, cam); kokybe();
  }
  /* meniu ir įžangos paveikslėliai – bus iš anksto nupiešti failai (vaizdai/); _foto – įrankis jiems nupiešti */
  function foto(tipas, W, H, o){ o = o || {}; return tipas === "krastas" ? (FOTO.includes(o.n) ? "vaizdai/k" + o.n + (W < 300 ? "m" : "") + ".jpg" : "") : "vaizdai/i" + (o.k || 1) + ".jpg"; }
  function _foto(W, H){ const pr = r.getPixelRatio(), W0 = S.W, H0 = S.H, vv = S.vis; r.setPixelRatio(1); r.setSize(W, H, false); cam.aspect = W / H; S.W = W; S.H = H; S.vis = { x: 0, y: 0, w: W, h: H }; S.cut = true; if(KR) kamera(0); proj(-1); S.cut = true; kadras(0);
    const url = r.domElement.toDataURL("image/jpeg", .88); S.vis = vv; S.W = W0; S.H = H0; r.setPixelRatio(pr); r.setSize(W0, H0, false); cam.aspect = W0 / H0; S.cut = true; proj(-1); return url; }
  /* nuslydo, įlūžo ledas, nugrimzdo kupstas, atšoko nuo traukinio */
  function atgal(rusis){
    if(!KR) return Promise.resolve(); S.krat = .45; const sp = rusis === "cerpes" ? [0xc0664c, 0x8a4a3a] : rusis === "traukinys" ? [0xe9eef6, 0xc8d0dc] : [0xdff0ff, 0x9fc8ea, 0xffffff];
    dal.spjauk(_v.set(S.mx, .2, 0), { n: 18, sp, v: 1.8, auk: 1.4, g: 5, dyd: .14, gyv: .7, skl: .5 }); return tw(.75, () => {}, false);
  }
  /* veiksmo efektas: kaulas skrenda šuniui, kibirkštys */
  function veiksmas(k, id){
    if(!KR) return Promise.resolve(); const A = S.B && S.B.A, q = A && A.kl[id];
    if(k === "kaulas" && q){ const kb = new THREE.Mesh(new THREE.CapsuleGeometry(.04, .2, 3, 6), new THREE.MeshLambertMaterial({ color: 0xf3ead8 })), p0 = new THREE.Vector3(S.mx, 1, .1), p1 = new THREE.Vector3(S.x0 + q.x * LEN + .3, .15, -.9); sc.add(kb);
      return tw(.5, u => { kb.position.lerpVectors(p0, p1, u); kb.position.y += Math.sin(u * PI) * .9; kb.rotation.z = u * 9; }, false).then(() => { kb.removeFromParent(); kb.geometry.dispose(); kb.material.dispose(); }); }
    kibirkstys(S.mx, .8, .1, 10); return tw(.3, () => {}, false);
  }
  return { krastas, dydis, kadras, atkarpa, pozicija(p){ S.p = clamp(p, 0, 1); }, morta(b){ S.morta = b; }, kliutys(b){ S.B = b; }, atgal, veiksmas,
    sviesa(id, b, u){ const z = ZS[id] && ZS[id].id === id ? ZS[id] : ZS.find(q => q.id === id); if(z){ z.bus = b; z.u = u || 0; } },
    lojimas(id){ const z = ZS.find(q => q.id === id); if(z) z.loja = S.t + .8; },
    pastebeta, patikra, "artėja": arteja, arteja, sekme, klaida, gaudynes, sokti, pristatyta, leidinys, foto,
    _S: S, _foto, _d: { cam, sc, r, Q, morta, patr, suo, get KR(){ return KR; }, get ZS(){ return ZS; }, get VT(){ return VT; } } };
}
