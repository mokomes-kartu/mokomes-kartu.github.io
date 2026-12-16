/* Sakinių kelias – 3D scena (branduolys). Žaidimo logika scenos nemato – tik šią sąsają:
   export function kurk(canvas) → SC:
     krastas(n) → Promise            – įkelia kraštą 1–6 (aplinka, transportas, Ūla, Lapė); seną išmeta
     dydis(W, H, matoma)              – drobės dydis (CSS px) ir matomas plotas {x,y,w,h}, kurio nedengia HUD ir kortelė
     kadras(dt)                       – vienas kadras (dt sekundėmis)
     stotele(i, tipas) → Promise      – nuvažiuoja iki i-tosios (0–7) kliūties
     artėja(k)                        – kliūties artėjimas 0–1 (laikas bėga)
     sekme() → Promise, klaida() → Promise – kliūties animacijos
     ula(busena)                      – 'vairuoja'|'dziaugiasi'|'liudi'|'laukia'
     lape(busena)                     – 'slepiasi'|'juokiasi'|'bega'|'pagauta'
     gaudynes(k)                      – finalo gaudynių eiga 0–1 (kviečiama kiekviename kadre)
     zenklas(tipas) → Promise         – atgautas ženklas išskrenda iš Lapės maišo
     foto(tipas, W, H, o) → URL       – meniu ir įžangos paveikslėliai
   Kraštai – atskiri moduliai (krastai/kN.js): kelias (parametras s, šoninis atstumas d), kliūtys, transportas, aplinka.
   Kameros režimai: 'prad' (apžvalga), 'kel0–2' (kelionė: iš už nugaros / iš priekio nuo marių / iš viršaus nuo kopų),
   'tilt' (užduotis prie kliūties), 'sek' (stambus Ūlos kadras), 'kl' (Lapė juokiasi), 'gaud' (gaudynės), 'pag' (pagauta). */
import { THREE, lerp, clamp, smooth, ease, easeOut, kurkDaleles } from "./lipdymas.js";
import { kurkUla, kurkLape } from "./veikejai.js";
import { kurkZenkla } from "./zenklai.js";
const KRASTAI = { 1: () => import("./krastai/k1.js"), 2: () => import("./krastai/k2.js"), 3: () => import("./krastai/k3.js"), 4: () => import("./krastai/k4.js"), 5: () => import("./krastai/k5.js"), 6: () => import("./krastai/k6.js") };
const LAPE0 = { d: 0, h: -.1, salia: 1.25, pagD: -1.25, pagH: -.3, t0: 2.6, t1: 8 }, PEDS0 = { sp: [0xf3e6c0, 0xe2d2a6], d: .5, h: -.12 };
const PI = Math.PI;

export function kurk(cv){
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  const tel = matchMedia("(pointer:coarse)").matches || Math.min(innerWidth, innerHeight) < 700;
  /* našumas: jei silpnas įrenginys nespėja (vid. kadras > 45 ms), pirmiausia mažinama raiška, paskui išjungiami šešėliai (automatiniuose testuose – ne) */
  const Q = { pr: tel ? 1.75 : 2, n: 0, sum: 0, pask: 0, lygis: 0 }, PR = () => Math.min(window.devicePixelRatio || 1, Q.pr);
  function kokybe(){ const now = performance.now(), d = Q.pask ? now - Q.pask : 0; Q.pask = now; if(navigator.webdriver || Q.lygis >= 2 || !d || d > 400 || document.hidden) return;
    Q.n++; Q.sum += d; if(Q.n < 90) return; const vid = Q.sum / Q.n; Q.n = 0; Q.sum = 0; if(vid < 45) return;
    Q.lygis++; if(Q.lygis === 1 && PR() > 1){ Q.pr = 1; r.setPixelRatio(1); r.setSize(S.W, S.H, false); proj(-1); } else { Q.lygis = 2; sv.castShadow = false; r.shadowMap.enabled = false; sc.traverse(o => { if(o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); }); } }
  r.setPixelRatio(PR()); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(44, 1, .25, 900);
  const pus = new THREE.HemisphereLight(0xffffff, 0x999999, 1), sv = new THREE.DirectionalLight(0xffffff, 1.6); sc.add(pus, sv, sv.target);
  sv.castShadow = true; sv.shadow.mapSize.set(tel ? 1536 : 2048, tel ? 1536 : 2048); { const c = sv.shadow.camera; c.left = c.bottom = -30; c.right = c.top = 30; c.near = 1; c.far = 170; } sv.shadow.bias = -.0005; sv.shadow.normalBias = .06;
  sc.fog = new THREE.Fog(0xffffff, 70, 330);
  const dang = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 14), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: { v: { value: new THREE.Color() }, h: { value: new THREE.Color() }, m: { value: new THREE.Color() }, a: { value: new THREE.Color() }, sd: { value: new THREE.Vector3(0, 1, 0) }, ss: { value: new THREE.Color() } },
    vertexShader: "varying vec3 d;\nvoid main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "uniform vec3 v, h, m, a, sd, ss; varying vec3 d;\nvoid main(){ vec3 n = normalize(d); float y = n.y; vec3 c = y > 0. ? mix(mix(h, m, smoothstep(0., .22, y)), v, smoothstep(.12, .85, y)) : mix(h, a, smoothstep(0., -.06, y)); float s = max(0., dot(n, sd)); c += ss * (pow(s, 300.) * 1.4 + pow(s, 14.) * .25);\n gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}" }));
  dang.renderOrder = -10; dang.frustumCulled = false; sc.add(dang);
  const dal = kurkDaleles(320); sc.add(dal.obj);
  const ula = kurkUla(), lape = kurkLape(); sc.add(lape); lape.visible = false;

  const S = { W: 300, H: 300, vis: { x: 0, y: 0, w: 300, h: 300 }, n: 0, t: 0, s: 0, sPask: 0, v: 0, i: -1, k: 0, kS: 0, bazeS: 0, fz: "", ula: "laukia", lape: "slepiasi", lapeU: 0, lapeN: -.4, lapeS: 0, lapeD: 0, lapeH: 0,
    gaud: null, gS: 0, gv: 0, gNow: false, pag: false, kam: "prad", kamL: 3, kamT: 0, cut: true, krat: 0, fov: 44, off: 0, dulk: 0 };
  let KR = null, karta = 0; const TW = [];
  const tw = (d, f, e, del) => new Promise(res => TW.push({ t: -(del || 0), d, f, e: e === false ? (u => u) : (e || ease), res }));
  const ctx = { dal, tw, S, cam, sviesos: { pus, sv, dang }, krest: k => { S.krat = Math.max(S.krat, k); } }; let LP = LAPE0, PD = PEDS0;
  const _v = new THREE.Vector3(), _d = new THREE.Vector3(), _t = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), kP = new THREE.Vector3(), kT = new THREE.Vector3();
  const lp = { s: 0, d: 0, h: 0, atg: true, b: "slepiasi" };

  function dangus(d){
    const u = dang.material.uniforms; u.v.value.setHex(d.virs); u.h.value.setHex(d.hor); u.m.value.setHex(d.vid); u.a.value.setHex(d.rukas); u.sd.value.copy(d.saule); u.ss.value.setHex(d.saulSp);
    sc.fog.color.setHex(d.rukas); sc.fog.near = d.rN; sc.fog.far = d.rF; r.setClearColor(d.rukas); pus.color.setHex(d.pusD); pus.groundColor.setHex(d.pusZ); pus.intensity = d.pusI; sv.color.setHex(d.svSp); sv.intensity = d.svI;
  }
  function atstatyk(){
    Object.assign(S, { s: KR.pradzia, sPask: KR.pradzia, v: 0, i: -1, k: 0, kS: 0, bazeS: KR.pradzia, fz: "", lape: "slepiasi", ula: "vairuoja", lapeU: 0, lapeN: -.4, gaud: null, gS: 0, gv: 0, gNow: false, pag: false, kam: "prad", kamT: 0, cut: true, krat: 0 });
    KR.kliutis.atstatyk(); dal.valyk(); lape.visible = true;
  }
  async function krastas(n){
    const kart = ++karta; for(const q of TW.splice(0)) q.res();
    if(KR && S.n === n){ atstatyk(); return; }
    const mod = await (KRASTAI[n] || KRASTAI[1])().catch(() => KRASTAI[1]()); if(kart !== karta) return;
    if(KR){ ula.removeFromParent(); sc.remove(KR.g); KR.dispose(); KR = null; }
    KR = mod.kurk(ctx); S.n = n; sc.add(KR.g); LP = Object.assign({}, LAPE0, KR.lape); PD = KR.pedsakas === undefined ? PEDS0 : KR.pedsakas; KR.transportas.ulaT.add(ula); dangus(KR.dangus); atstatyk(); kadras(0); r.compile(sc, cam);
  }

  /* ---------- kamera ---------- */
  function kamera(dt){
    const s = S.s, g = KR.st[Math.max(0, S.i)], k = S.kS, asp = S.vis.w / Math.max(1, S.vis.h); let a, b, dol = 0;
    const kf = KR.kam && KR.kam[S.kam === "kelx" ? "" : S.kam];
    if(kf){ const q = kf({ s, g, k, asp, S }); a = q.a; b = q.b; dol = q.dol || 0; } else switch(S.kam){
      case "kel0": a = [s - 6.6, -2.8, 3.2]; b = [s + 5, .5, .9]; break;
      case "kel1": a = [s + 9, -5.4, 2.4]; b = [s - .3, .4, .9]; break;
      case "kel2": a = [s - 7, 4.2, 5.6]; b = [s + 2, -3.2, .3]; break;
      case "kel3": a = [s + 1.5, -15, 2.6]; b = [s + 1.5, 2, 6.2]; break;
      case "kelx": a = [s + S.kamX.a[0], S.kamX.a[1], S.kamX.a[2]]; b = [s + S.kamX.b[0], S.kamX.b[1], S.kamX.b[2]]; break;
      case "tilt": a = [g + lerp(5.6, 4.8, k), lerp(-6.4, -5.7, k), lerp(4.5, 3.9, k)]; b = [g + lerp(-1.0, -.6, k), .7, clamp(1 + (1 / asp - .75) * 2.4, 1, 2.8)]; dol = 1; break;
      case "sek": a = [s + 3.8, -3.6, 1.75]; b = [s - .2, 0, 1.1]; break;
      case "kl": { const u = Math.min(1, S.kamT * .25); a = [g + 4.7 - u * .5, -2.9, 3.1]; b = [g - .1, .7, 1.05]; dol = 1; } break;
      case "dbg": a = S.dA; b = S.dB; break;
      case "gaud": a = [s - 5.6, -1.7, 3.3]; b = [s + 5.5, .1, 1]; break;
      case "pag": a = [S.lapeS + 3.7, -3.5, 1.65]; b = [(S.lapeS + s) / 2 + .6, -.5, .95]; dol = 1; break;
      default: a = [s - 13, -15, 9.5]; b = [s + 9, 1, 1];
    }
    KR.P(a[0], a[1], a[2], vA); KR.P(b[0], b[1], b[2], vB);
    if(dol && asp < 1) vA.sub(vB).multiplyScalar(Math.min(1.32, 1 / asp)).add(vB);
    if(KR.zeme) vA.y = Math.max(vA.y, Math.max(KR.zeme(vA.x, vA.z), 0) + .7);
    kP.lerp(vA, S.cut ? 1 : 1 - Math.exp(-dt * S.kamL)); kT.lerp(vB, S.cut ? 1 : 1 - Math.exp(-dt * (S.kamL + 1.5))); S.cut = false;
    cam.position.copy(kP); if(S.krat > 0){ cam.position.x += Math.sin(S.t * 71) * S.krat * .09; cam.position.y += Math.cos(S.t * 83) * S.krat * .07; } cam.lookAt(kT);
  }
  function proj(dt){
    const v = S.vis, tg = Math.max(Math.tan(22 * PI / 180), Math.min(.68, Math.tan(17 * PI / 180) * v.h / Math.max(60, v.w))), fovT = clamp(2 * Math.atan(tg * S.H / Math.max(60, v.h)) * 180 / PI, 25, 120), offT = S.H / 2 - (v.y + v.h / 2), q = dt < 0 ? 1 : Math.min(1, dt * 5);
    S.fov += (fovT - S.fov) * q; S.off += (offT - S.off) * q; cam.fov = S.fov; cam.setViewOffset(S.W, S.H, S.W / 2 - (v.x + v.w / 2), S.off, S.W, S.H); cam.updateProjectionMatrix();
    dal.mat.uniforms.k.value = r.domElement.height / (2 * Math.tan(cam.fov * PI / 360));
  }
  function dydis(W, H, vis){ const pirm = S.W !== W || S.H !== H; S.W = W; S.H = H; S.vis = vis || { x: 0, y: 0, w: W, h: H }; r.setPixelRatio(PR()); r.setSize(W, H, false); cam.aspect = W / H; if(pirm) proj(-1); }

  /* ---------- Lapė ---------- */
  function lapeKadras(dt){
    const t = S.t, b = S.lape, o = {};
    if(S.pag){ S.lapeD += (LP.pagD - S.lapeD) * Math.min(1, dt * 5); S.lapeH += (LP.pagH - S.lapeH) * Math.min(1, dt * 5); if(KR.gaud) S.lapeS += (KR.gaud.sB + 1.6 - S.lapeS) * Math.min(1, dt * 5); lp.b = "pagauta"; lp.atg = !!KR.gaud; }
    else if(S.gaud != null && KR.gaud){ S.lapeS = Math.min(KR.gaud.sB + 1.6, S.lapeS + 12 * dt); S.lapeD += (LP.d - S.lapeD) * Math.min(1, dt * 6); S.lapeH += (LP.h - S.lapeH) * Math.min(1, dt * 6); lp.b = Math.abs(KR.gaud.sB + 1.6 - S.lapeS) > .6 ? "bega" : "juokiasi"; lp.atg = lp.b !== "bega"; }
    else if(S.gaud != null){
      S.lapeS += (S.s + LP.t0 + (1 - S.gS) * LP.t1 - S.lapeS) * Math.min(1, dt * 4); S.lapeD += (LP.d - S.lapeD) * Math.min(1, dt * 6); S.lapeH += (LP.h - S.lapeH) * Math.min(1, dt * 6);
      if(S.gv < 1.2){ lp.b = "juokiasi"; lp.atg = true; } else { lp.b = "bega"; lp.atg = false; o.atgal = b === "juokiasi"; }
    } else if(b === "bega"){
      const salia = S.lapeS < S.s + 1.9 && S.lapeS > S.s - 3, toli = KR.gaud ? KR.gaud.sB + 1.6 : S.s + 15; S.lapeD += ((salia ? LP.salia : LP.d) - S.lapeD) * Math.min(1, dt * 6); S.lapeH += (LP.h - S.lapeH) * Math.min(1, dt * 7);
      if(S.lapeS < toli){ S.lapeS = Math.min(toli, S.lapeS + 9 * dt); lp.b = "bega"; lp.atg = false; } else { lp.b = "juokiasi"; lp.atg = true; }
    } else {
      const i = Math.max(0, S.i), sl = KR.slepykla(i), bus = KR.kliutis.busena(i), dingo = b === "slepiasi" && bus && bus !== "tuscia";
      S.lapeU += ((b === "juokiasi" ? 1 : 0) - S.lapeU) * Math.min(1, dt * 7); const u = S.lapeU, cyc = (t * (.17 + S.k * .22) + .3) % 1, kys = smooth(0, .07, cyc) * (1 - smooth(.3, .38, cyc));
      S.lapeN += ((dingo ? -1.05 : lerp(-.4, -.1, kys)) - S.lapeN) * Math.min(1, dt * 6);
      S.lapeS = lerp(sl.s, sl.statS, u); S.lapeD = lerp(sl.d, sl.statD, u); S.lapeH = lerp(sl.h + S.lapeN, sl.statH, u) + Math.sin(u * PI) * .45; lp.b = u > .5 ? "juokiasi" : "slepiasi"; lp.atg = true;
    }
    lp.s = S.lapeS; lp.d = S.lapeD; lp.h = S.lapeH; KR.P(lp.s, lp.d, lp.h, lape.position); KR.T(lp.s, _d); lape.rotation.y = Math.atan2(-_d.z, _d.x) + (lp.atg ? PI : 0);
    lape.userData.anim(lp.b, t, o);
    if(PD && lp.b === "bega" && Math.random() < dt * 14) dal.spjauk(lape.position, { n: 1, sp: PD.sp, v: .5, auk: .6, g: 2, dyd: .16, gyv: .5, alf: .7 });
  }

  /* ---------- kadras ---------- */
  function kadras(dt){
    S.t += dt; S.kamT += dt; S.krat = Math.max(0, S.krat - dt * 2.2);
    for(let j = TW.length - 1; j >= 0; j--){ const q = TW[j]; q.t += dt; if(q.t < 0) continue; const u = Math.min(1, q.t / q.d); q.f(q.e(u)); if(u >= 1){ TW.splice(TW.indexOf(q), 1); q.res(); } }
    if(KR){
      if(S.fz === "lauk"){ S.kS += (S.k - S.kS) * Math.min(1, dt * 6); S.s = S.bazeS + KR.stok.eiga * S.kS; KR.kliutis.arteja(S.i, S.k, S.t); }
      if(S.gaud != null){ S.gS += (S.gaud - S.gS) * Math.min(1, dt * 2.2);
        if(KR.gaud){ S.s += (lerp(S.gA, KR.gaud.sB, S.gS) - S.s) * Math.min(1, dt * 1.8); S.gv = 9; }
        else { const tv = S.gNow && !S.pag ? 9.5 : 0; S.gv += (tv - S.gv) * Math.min(1, dt * (tv ? 1.6 : 3.5)); S.s += S.gv * dt; } S.gNow = false; }
      const v = dt > 0 ? (S.s - S.sPask) / dt : 0; S.sPask = S.s; S.v += (v - S.v) * Math.min(1, dt * 10);
      KR.transportas.vieta(S.s, 0); const h = KR.transportas.kadras(dt, S.v, S.t, ula.userData.K);
      ula.userData.anim(S.ula === "vairuoja" && Math.abs(S.v) < .35 ? "laukia" : S.ula, S.t, { hx: h.hx, hy: h.hy, hy0: h.hy0, k: S.fz === "lauk" ? S.k : 0 });
      lapeKadras(dt); KR.kadras(dt, S.t); kamera(dt);
      if(PD && Math.abs(S.v) > 5 && Math.random() < dt * 16){ KR.P(S.s - 1, Math.random() < .5 ? PD.d : -PD.d, PD.h, _v); dal.spjauk(_v, { n: 1, sp: PD.sp, v: .5, auk: .5, g: 1.5, dyd: PD.dyd || .2, gyv: .6, alf: .55, aug: .8 }); }
      KR.P(S.s, 0, 0, _v); sv.target.position.copy(_v); sv.position.copy(_v).addScaledVector(KR.dangus.saule, 80);
    }
    dal.kadras(dt); dang.position.copy(cam.position); proj(dt); r.render(sc, cam); kokybe();
  }

  /* ---------- eiga ---------- */
  function stotele(i){
    if(!KR || KR.st[i] == null) return Promise.resolve();
    const prev = S.i, my = karta, g = KR.st[i], sT = g - KR.stok.pries; let pr = Promise.resolve(); if(S.lape === "juokiasi") S.lape = "slepiasi";
    if(prev >= 0 && prev !== i){ const bs = KR.kliutis.busena(prev); if(bs === "klaida") pr = KR.kliutis.lopyk(prev); else if(bs === "tuscia") pr = KR.kliutis.lopyk(prev, true); }
    S.fz = "kel";
    return pr.then(() => { if(my !== karta) return; S.i = i; S.k = S.kS = 0; S.lapeU = 0; S.lapeN = -.4; S.lape = "slepiasi";
      const s0 = S.s, D = sT - s0, d = clamp(D / 7.5, 1.8, 4.5); const kk = KR.kelKam[i % KR.kelKam.length]; if(typeof kk === "object"){ S.kamX = kk; S.kam = "kelx"; } else S.kam = "kel" + kk; S.kamL = 2.6; S.kamT = 0; let arti = false;
      return tw(d, u => { S.s = s0 + D * u; if(!arti && u > .74){ arti = true; S.kam = "tilt"; S.kamL = 2.3; S.kamT = 0; } }).then(() => { if(my !== karta) return; S.s = S.bazeS = sT; S.fz = "lauk"; }); });
  }
  function arteja(k){ S.k = clamp(k, 0, 1); }
  function sekme(){
    if(!KR || S.i < 0) return Promise.resolve(); const i = S.i, g = KR.st[i], my = karta; S.fz = "anim";
    return KR.kliutis.sekme(i).then(() => { if(my !== karta) return; const s0 = S.s, s1 = g + KR.stok.po(i); S.kam = "sek"; S.cut = true; S.kamL = 6; S.kamT = 0;
      return tw(1.3, u => { S.s = lerp(s0, s1, u); }).then(() => { S.fz = "po"; }); });
  }
  function klaida(){
    if(!KR || S.i < 0) return Promise.resolve(); const i = S.i, g = KR.st[i], my = karta, s0 = S.s, s1 = g + (KR.stok.klaidaS != null ? KR.stok.klaidaS : -KR.stok.pries + KR.stok.eiga + .1); S.fz = "anim";
    const a = tw(.4, u => { S.s = lerp(s0, s1, u); }, easeOut).then(() => { if(my !== karta) return; S.krat = .5; if(KR.kibirkstys !== false) for(const d of [-.42, .42]){ KR.P(S.s + .7, d, .02, _v); dal.spjauk(_v, { n: 8, sp: [0xffd23f, 0xff8a1f, 0xffffff], v: 2, auk: 1.2, g: 8, dyd: .09, gyv: .4 }); } });
    const c = tw(.75, () => {}, false).then(() => { if(my === karta){ S.kam = "kl"; S.cut = true; S.kamL = 2; S.kamT = 0; } });
    return Promise.all([a, KR.kliutis.klaida(i), c, tw(1.6, () => {}, false)]).then(() => { S.fz = "po"; });
  }
  function gaudynes(g){
    if(!KR) return;
    if(S.gaud == null){ KR.kliutis.visos(); S.gS = 0; S.gv = 0; S.gA = S.s; S.kam = "gaud"; S.kamL = 2.5; S.kamT = 0; S.fz = "gaud"; S.pag = false; if(S.lape !== "bega" || S.lapeS < S.s + 3){ S.lapeS = Math.max(S.lapeS, S.s + 3); } }
    if(S.pag && g < .5){ S.pag = false; S.kam = "gaud"; S.kamL = 2.5; }
    S.gaud = clamp(g, 0, 1); S.gNow = true;
  }
  function setLape(b){
    if(KR && b === "pagauta" && !S.pag){ S.pag = true; S.kam = "pag"; S.kamL = 3; S.kamT = 0; S.krat = .4; dal.spjauk(lape.position, { n: 14, sp: [0xf3e6c0, 0xffffff, 0xffd23f], v: 1.8, auk: 1.4, g: 4, dyd: .2, gyv: .7, skl: .5 }); }
    S.lape = b;
  }
  function zenklas(tipas){
    if(!KR) return Promise.resolve(); const z = kurkZenkla(tipas), p0 = lape.userData.maisas(new THREE.Vector3()); z.scale.setScalar(.1); z.position.copy(p0); sc.add(z);
    return tw(2.7, u => { cam.getWorldDirection(_d); _t.copy(cam.position).addScaledVector(_d, 5.2); _t.y += .95; const a = easeOut(Math.min(1, u / .45)), isk = smooth(.86, 1, u);
      z.position.lerpVectors(p0, _t, a); z.position.y += Math.sin(a * PI) * 1.1 + isk * 2.4; const sk = lerp(.1, .5, a) * (1 - isk * .8); z.scale.setScalar(sk);
      z.quaternion.copy(cam.quaternion); z.rotateY(Math.sin(u * 9) * .4 + (1 - a) * 7); z.rotateZ(Math.sin(u * 7) * .1);
      if(Math.random() < .55) dal.spjauk(z.position, { n: 1, sp: [0xfff3a0, 0xffd23f, 0xffffff], v: 1.2, g: 1.5, dyd: .13, gyv: .7, skl: sk * 2.2 }); }, false)
      .then(() => { sc.remove(z); z.traverse(o => { if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); }); });
  }
  /* meniu ir įžangos paveikslėliai – iš anksto nupiešti failai (vaizdai/); _foto – įrankis jiems nupiešti */
  function foto(tipas, W, H, o){ o = o || {}; return tipas === "krastas" ? "vaizdai/k" + (o.n || 1) + (W < 300 ? "m" : "") + ".jpg" : "vaizdai/i" + (o.k || 1) + ".jpg"; }
  function _foto(W, H){ const pr = r.getPixelRatio(), W0 = S.W, H0 = S.H, vv = S.vis; r.setPixelRatio(1); r.setSize(W, H, false); cam.aspect = W / H; cam.clearViewOffset(); cam.fov = 44; cam.updateProjectionMatrix();
    S.vis = { x: 0, y: 0, w: W, h: H }; S.cut = true; if(KR) kamera(0); dang.position.copy(cam.position); r.render(sc, cam); const url = r.domElement.toDataURL("image/jpeg", .88);
    S.vis = vv; r.setPixelRatio(pr); r.setSize(W0, H0, false); cam.aspect = W0 / H0; S.cut = true; proj(-1); return url; }
  return { krastas, dydis, kadras, stotele, "artėja": arteja, arteja, sekme, klaida, gaudynes, zenklas, foto, ula(b){ S.ula = b; }, lape: setLape,
    _S: S, _foto, _d: { cam, sc, r, Q, get KR(){ return KR; }, lp } };
}
