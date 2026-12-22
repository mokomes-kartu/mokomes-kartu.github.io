/* Namas, kuris prisimena – 3D scena (branduolys). Žaidimo taisyklių nesprendžia – tik rodo ir praneša, ką palietė.
   export function kurk(canvas, sluoksnis) → S:
     dydis(W, H, mat, ramiai)  – drobės dydis (CSS px) ir matomas plotas {x,y,w,h}, kurio nedengia HUD ir kortelė
     veikia(b)                 – piešti / sustabdyti
     namas(metai) → Promise    – namo pjūvis tais metais (kambariai – tie patys moduliai); etiketės kambarys → S.kai.kamb(id)
     kambarys(id, metai, trukmė, d) → Promise – įkelia vieną kambarį (senąjį išmeta), kamera – bendras vaizdas; K – kambario objektas (S.K)
     artink(kur, dur) → Promise – kamera: "kamb" (bendras vaizdas), "pultas" (galvosūkis), arba taško id
     P – galvosūkio pultas (žr. žemiau); pultas(plotis, aukštis, "pultas" | "pultas2") – sukuria tuščią pultą kambario vietoje
     taskai([{ id, x, y, z, v }]) – šviečiantys mygtukai kambaryje (HTML); S.kai.taskas(id)
     apziura(objektas | null)  – daiktas stambiai prieš kamerą, sukasi
     kibirkstys(obj, spalvos)  – džiaugsmo dalelės
   Įvykiai (S.kai): kamb(id), taskas(id), daiktas(id), bakst(dalisId, x, y), vilk(dalisId, x, y, "imk" | "nesk" | "dek").
   Pultas P (matmenys – pulto vienetais, vidurys (0, 0), y aukštyn, z į žiūrovą):
     prideti(id, obj, { x, y, z, rz, velk, bakst }) · nuimti(id) · perkelk(id, { x, y, z, rz, s }, trukmė) → Promise · dalis(id) · purtyk(id)
   Pažadai visada išsisprendžia, net jei viduryje įkeliamas kitas kambarys. */
import { THREE, clamp, ease, easeOut, lerp, kurkDaleles } from "./lipdymas.js";
import * as V from "./vaizdai.js";

export const KW = 4.4, KD = 3.4, KH = 2.7;                 /* kambario plotis, gylis, aukštis (m); priekis z = +KD / 2 atviras */

export function kurk(cv, zl){
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
  const tel = matchMedia("(pointer:coarse)").matches || Math.min(innerWidth, innerHeight) < 700, Q = { pr: tel ? 1.75 : 2, n: 0, sum: 0, pask: 0, lygis: 0 }, PR = () => Math.min(window.devicePixelRatio || 1, Q.pr);
  r.setPixelRatio(PR()); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, 0.05, 300); sc.add(cam);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1), sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(tel ? 1024 : 2048, tel ? 1024 : 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sc.add(hemi, sun, sun.target);
  const lemp = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xffc890, 0, 8, 1.6); sc.add(l); return l; });
  const S = { W: 2, H: 2, mat: { x: 0, y: 0, w: 2, h: 2 }, rez: "", K: null, P: null, kai: {}, gyvas: false, pan: 0, panT: 0 };
  const KP = { p: new THREE.Vector3(0, 1.5, 9), t: new THREE.Vector3(0, 1.2, 0) }, kp = new THREE.Vector3(0, 1.5, 9), kt = new THREE.Vector3(0, 1.2, 0); let kEiga = null;
  const dal = kurkDaleles(260); sc.add(dal.obj);
  const _v = new THREE.Vector3(), _w = new THREE.Vector3(), ray = new THREE.Raycaster(), _n = new THREE.Vector2();

  /* ---------- animacijos ---------- */
  let anims = [];
  const anim = (dur, fn) => new Promise(res => { anims.push({ t: 0, dur: Math.max(0.001, dur), fn, res }); });
  function animuok(dt){ if(!anims.length) return; const da = anims; anims = []; for(const a of da){ a.t += dt; const u = Math.min(1, a.t / a.dur); a.fn(u); if(u >= 1) a.res(); else anims.push(a); } }
  function baikVisas(){ const da = anims; anims = []; for(const a of da){ try{ a.fn(1); }catch(e){} a.res(); } }

  /* ---------- kamera ---------- */
  const tH = () => Math.tan(cam.fov * Math.PI / 360);
  /* atstumas, kad w × h matmenų stačiakampis tilptų matomame plote */
  const atst = (w, h) => { const m = S.mat; return Math.max(h * S.H / (m.h * 2 * tH()), w * S.H / (m.w * 2 * tH())); };
  function proj(){ cam.aspect = S.W / S.H; const m = S.mat; cam.setViewOffset(S.W, S.H, S.W / 2 - (m.x + m.w / 2), S.H / 2 - (m.y + m.h / 2), S.W, S.H); cam.updateProjectionMatrix(); }
  const kv = { vis: 1.2, kur: "kamb" };
  function tikslas(kur){
    const m = S.mat, as = m.w / m.h;
    if(S.rez === "namas" && S.N){ const N = S.N, D = atst(N.w * 1.04, N.h * 1.08) + N.d / 2; const kr = N.kryptis || [0.16, 0.2]; KP.t.set(N.cx, N.cy, 0); KP.p.set(N.cx + D * kr[0], N.cy + D * kr[1], D * 0.97); return; }
    if(kur === "pultas" && S.P){ const P = S.P; P.g.updateWorldMatrix(true, false); _v.set(P.cx, P.cy, 0).applyMatrix4(P.g.matrixWorld); _w.set(0, 0, 1).transformDirection(P.g.matrixWorld); const D = atst(P.w * P.s * 1.05, P.h * P.s * 1.04); KP.t.copy(_v); KP.p.copy(_v).addScaledVector(_w, D); return; }
    if(kur !== "kamb" && S.K){ const q = S.K.taskai && S.K.taskai[kur]; if(q){ const D = atst(q.pl || 1.1, q.au || 1.2); KP.t.set(q.x, q.y, q.z); KP.p.set(q.x + (q.kx || 0) * D, q.y + (q.ky == null ? 0.18 : q.ky) * D, q.z + D); return; } }
    /* bendras kambario vaizdas: aukštis telpa visas, plotis – kiek telpa; likusį apžiūri vilkdamas */
    const h = 2.72, D = Math.min(atst(0.1, h), atst(KW + 0.7, 0.1) + 1.2) , w = 2 * D * tH() / S.H * m.w; kv.vis = Math.max(0, (KW + 0.3 - w) / 2);
    const x = clamp(S.pan, -1, 1) * kv.vis; KP.t.set(x, 1.3, -0.4); KP.p.set(x * 0.82 + (S.pan * 0.25), 2.08, -0.4 + D + 0.9);
  }
  function artink(kur, dur){ kv.kur = kur; tikslas(kur); const a = kp.clone(), b = kt.clone(); kEiga = { u: 0 }; const mano = kEiga; return anim(dur == null ? 0.9 : dur, u => { if(kEiga !== mano) return; tikslas(kur); const e = ease(u); kp.lerpVectors(a, KP.p, e); kt.lerpVectors(b, KP.t, e); if(u >= 1) kEiga = null; }); }

  /* ---------- HTML etiketės ir taškai ---------- */
  let etik = [];
  const valykEtik = () => { etik.forEach(e => e.el.remove()); etik = []; };
  function etikete(cls, html, p, kai, aria){ const el = document.createElement(kai ? "button" : "div"); el.className = "zl " + cls; if(kai){ el.type = "button"; el.onclick = ev => { ev.stopPropagation(); kai(); }; if(aria) el.setAttribute("aria-label", aria); } el.innerHTML = html; zl.appendChild(el); const e = { el, p: p.clone(), on: true }; etik.push(e); return e; }
  const ekrane = p => { _v.copy(p).project(cam); return { x: (_v.x + 1) / 2 * S.W, y: (1 - _v.y) / 2 * S.H, z: _v.z }; };
  function etiketes(){ for(const e of etik){ const q = ekrane(e.p), m = S.mat, rodo = e.on && q.z < 1 && q.x > m.x - 20 && q.x < m.x + m.w + 20 && q.y > m.y - 6 && q.y < m.y + m.h + 6; e.el.style.display = rodo ? "" : "none"; if(rodo) e.el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; } }

  /* ---------- valymas ---------- */
  const BENDRA = V.BENDRA || new Set();
  function ismesk(o){ o.traverse(m => { if(m.geometry && !BENDRA.has(m.geometry)) m.geometry.dispose(); if(m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => { if(BENDRA.has(x)) return; if(x.map) x.map.dispose(); x.dispose(); }); }); }
  function valyk(){ baikVisas(); valykEtik(); apziura(null); if(S.P){ S.P.g.parent && S.P.g.parent.remove(S.P.g); ismesk(S.P.g); S.P = null; } if(S.K){ sc.remove(S.K.g); ismesk(S.K.g); S.K = null; } if(S.N){ sc.remove(S.N.g); ismesk(S.N.g); S.N = null; } lemp.forEach(l => { l.intensity = 0; }); }
  function sviesk(s, sar){ s = s || {}; const h = s.hemi || [0xffe9cf, 0x8a6a58, 1.0], d = s.sv || [0xffc890, 2.2, [-3, 6, 7]]; hemi.color.setHex(h[0]); hemi.groundColor.setHex(h[1]); hemi.intensity = h[2]; sun.color.setHex(d[0]); sun.intensity = d[1]; sun.position.set(d[2][0], d[2][1], d[2][2]);
    const R = s.ribos || 4; const c = sun.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 0.5; c.far = 40; c.updateProjectionMatrix(); sun.target.position.set(0, s.cy || 1.2, 0);
    lemp.forEach((l, i) => { const q = (sar || [])[i]; if(q){ l.position.set(q[0], q[1], q[2]); l.color.setHex(q[3]); l.intensity = q[4]; l.distance = q[5] || 6; } else l.intensity = 0; }); sc.background = V.fonas(s.fonas || ["#5f7fb8", "#e8a878", "#ffdca0"]); }

  /* ---------- apžiūra stambiai ---------- */
  const ap = new THREE.Group(); cam.add(ap); ap.visible = false; const uzd = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: 0x1a120c, transparent: true, opacity: 0.62, depthWrite: false })); uzd.position.z = -1.9; ap.add(uzd); const apS = new THREE.PointLight(0xfff2dc, 0, 5, 1.2); apS.position.set(0.5, 0.7, -0.4); ap.add(apS); let apO = null;
  function apziura(o){ if(apO){ ap.remove(apO); ismesk(apO); apO = null; } ap.visible = !!o; apS.intensity = o ? 5 : 0; if(!o) return; const w = new THREE.Group(), b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), d = b.getSize(new THREE.Vector3()); o.position.sub(c); w.add(o); const dd = Math.max(d.x, d.y, d.z, 0.01), pus = 2 * 1.4 * tH() * Math.min(S.mat.w, S.mat.h) / S.H; w.scale.setScalar(pus * 0.62 / dd); w.position.z = -1.4; w.rotation.x = 0.22; ap.add(w); apO = w; w.userData.t = 0; }

  /* ================= pultas ================= */
  function kurkPulta(w, h, vieta){
    const g = new THREE.Group(), D = new Map(), P = { g, w, h, cx: 0, cy: 0, s: vieta.s || 0.15, D };
    g.position.set(vieta.x, vieta.y, vieta.z); g.rotation.set(vieta.rx || 0, vieta.ry || 0, 0, "YXZ"); g.scale.setScalar(P.s);
    P.prideti = (id, obj, o) => { o = o || {}; const e = new THREE.Group(); e.add(obj); e.position.set(o.x || 0, o.y || 0, o.z || 0); e.rotation.z = o.rz || 0; if(o.s) e.scale.setScalar(o.s); e.userData.dalis = id; g.add(e); D.set(id, { id, e, obj, velk: !!o.velk, bakst: o.bakst !== false }); return e; };
    P.fonas = (obj, o) => { o = o || {}; obj.position.set(o.x || 0, o.y || 0, o.z || 0); g.add(obj); return obj; };
    P.dalis = id => D.get(id); P.nuimti = id => { const q = D.get(id); if(q){ g.remove(q.e); ismesk(q.e); D.delete(id); } };
    P.perkelk = (id, k, dur) => { const q = D.get(id); if(!q) return Promise.resolve(); const e = q.e, a = { x: e.position.x, y: e.position.y, z: e.position.z, rz: e.rotation.z, s: e.scale.x }, T = q.tk = {}; const f = (n, d) => k[n] == null ? d : k[n];
      return anim(dur == null ? 0.28 : dur, u => { if(q.tk !== T) return; const v = easeOut(u); e.position.set(lerp(a.x, f("x", a.x), v), lerp(a.y, f("y", a.y), v), lerp(a.z, f("z", a.z), v)); e.rotation.z = lerp(a.rz, f("rz", a.rz), v); e.scale.setScalar(lerp(a.s, f("s", a.s), v)); }); };
    P.purtyk = id => { const q = D.get(id); if(!q) return Promise.resolve(); const x = q.e.position.x; return anim(0.4, u => { q.e.position.x = x + Math.sin(u * 28) * 0.14 * (1 - u); }); };
    P.vieta = (cx, cy) => { const b = cv.getBoundingClientRect(); _n.set((cx - b.left) / S.W * 2 - 1, -((cy - b.top) / S.H) * 2 + 1); ray.setFromCamera(_n, cam); g.updateWorldMatrix(true, false); const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(_w.set(0, 0, 1).transformDirection(g.matrixWorld).clone(), new THREE.Vector3(0, 0, 0.3).applyMatrix4(g.matrixWorld)), t = ray.ray.intersectPlane(pl, new THREE.Vector3()); if(!t) return null; g.worldToLocal(t); return { x: t.x, y: t.y }; };
    P.kur = id => { const q = D.get(id); q.e.updateWorldMatrix(true, false); const p = ekrane(new THREE.Vector3().setFromMatrixPosition(q.e.matrixWorld)), b = cv.getBoundingClientRect(); return { x: p.x + b.left, y: p.y + b.top }; };
    P.taskas = (x, y) => { g.updateWorldMatrix(true, false); const p = ekrane(new THREE.Vector3(x, y, 0.3).applyMatrix4(g.matrixWorld)), b = cv.getBoundingClientRect(); return { x: p.x + b.left, y: p.y + b.top }; };
    return P;
  }
  const spind = (cx, cy) => { const b = cv.getBoundingClientRect(); _n.set((cx - b.left) / S.W * 2 - 1, -((cy - b.top) / S.H) * 2 + 1); ray.setFromCamera(_n, cam); };
  function dalisPo(cx, cy){ if(!S.P) return null; spind(cx, cy); const h = ray.intersectObjects([...S.P.D.values()].filter(q => q.e.visible).map(q => q.e), true); for(const q of h){ let o = q.object; while(o && o.userData.dalis == null) o = o.parent; if(o) return { id: o.userData.dalis, p: S.P.g.worldToLocal(q.point.clone()) }; } return null; }
  function daiktasPo(cx, cy){ if(!S.K || !S.K.daiktai) return null; spind(cx, cy); const h = ray.intersectObjects(S.K.daiktai.map(q => q.g), true); for(const q of h){ let o = q.object; while(o && o.userData.daiktas == null) o = o.parent; if(o) return o.userData.daiktas; } return null; }

  /* ---------- pirštas ir pelė ---------- */
  let pt = null;
  cv.addEventListener("pointerdown", e => { if(pt) return; try{ cv.setPointerCapture(e.pointerId); }catch(er){} pt = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, pan0: S.panT, jud: false, dal: null };
    if(kv.kur === "pultas" && S.P){ const q = dalisPo(e.clientX, e.clientY); if(q){ pt.dal = q.id; const D = S.P.dalis(q.id); pt.velk = D.velk; if(D.velk){ const v = S.P.vieta(e.clientX, e.clientY); pt.dx = v ? D.e.position.x - v.x : 0; pt.dy = v ? D.e.position.y - v.y : 0; pt.ln = q.p; } else pt.ln = q.p; } } });
  cv.addEventListener("pointermove", e => { if(!pt || e.pointerId !== pt.id) return; const dx = e.clientX - pt.x0, dy = e.clientY - pt.y0; if(!pt.jud && Math.hypot(dx, dy) > 9){ pt.jud = true; if(pt.velk && S.kai.vilk){ S.P.dalis(pt.dal) && S.kai.vilk(pt.dal, 0, 0, "imk"); } }
    if(!pt.jud) return; if(pt.velk && S.P){ const v = S.P.vieta(e.clientX, e.clientY); if(v) S.kai.vilk(pt.dal, v.x + pt.dx, v.y + pt.dy, "nesk", v); } else if(S.rez === "kamb" && kv.kur === "kamb"){ S.panT = clamp(pt.pan0 - dx / Math.max(120, S.mat.w * 0.45), -1, 1); } });
  const pab = e => { if(!pt || e.pointerId !== pt.id) return; const q = pt; pt = null; if(q.jud){ if(q.velk && S.P && S.P.dalis(q.dal)){ const v = S.P.vieta(e.clientX, e.clientY) || { x: 0, y: 0 }; S.kai.vilk(q.dal, v.x + q.dx, v.y + q.dy, "dek", v); } return; } if(e.type === "pointercancel") return;
    if(q.dal != null){ S.P && S.P.dalis(q.dal) && S.kai.bakst && S.kai.bakst(q.dal, q.ln.x, q.ln.y); return; } if(S.rez === "kamb" && kv.kur === "kamb"){ const d = daiktasPo(e.clientX, e.clientY); if(d != null && S.kai.daiktas) S.kai.daiktas(d); } };
  cv.addEventListener("pointerup", pab); cv.addEventListener("pointercancel", pab);

  /* ---------- kadras ---------- */
  let pask = 0, laikas = 0, raf = 0;
  function kadras(now){ raf = S.gyvas ? requestAnimationFrame(kadras) : 0; const dt = Math.min(0.05, pask ? (now - pask) / 1000 : 0.016); pask = now; laikas += dt; kokybe(now); animuok(dt);
    if(S.matT){ const a = S.mat, z = S.matT; if(Math.abs(a.x - z.x) + Math.abs(a.y - z.y) + Math.abs(a.w - z.w) + Math.abs(a.h - z.h) > .5){ const q = 1 - Math.exp(-dt * 9); for(const n of ["x", "y", "w", "h"]) a[n] += (z[n] - a[n]) * q; proj(); } }
    S.pan += (S.panT - S.pan) * Math.min(1, dt * 9); if(!kEiga){ tikslas(kv.kur); const k = 1 - Math.exp(-dt * 8); kp.lerp(KP.p, k); kt.lerp(KP.t, k); }
    cam.position.copy(kp); cam.lookAt(kt); if(S.K && S.K.atnaujink) S.K.atnaujink(laikas, dt); if(S.N && S.N.atnaujink) S.N.atnaujink(laikas, dt); if(S.kasKadra) S.kasKadra(laikas, dt); if(apO) apO.rotation.y += dt * 0.7; dal.kadras(dt); r.render(sc, cam); etiketes(); }
  function kokybe(now){ const d = Q.pask ? now - Q.pask : 0; Q.pask = now; if(navigator.webdriver || Q.lygis >= 2 || !d || d > 400 || document.hidden) return; Q.n++; Q.sum += d; if(Q.n < 90) return; const vid = Q.sum / Q.n; Q.n = 0; Q.sum = 0; if(vid < 45) return; Q.lygis++; if(Q.lygis === 1 && PR() > 1){ Q.pr = 1; r.setPixelRatio(1); r.setSize(S.W, S.H, false); } else { Q.lygis = 2; sun.castShadow = false; } }

  /* ================= viešoji sąsaja ================= */
  Object.assign(S, {
    dydis(W, H, mat, ram){ W = Math.max(2, W); H = Math.max(2, H); const kit = W !== S.W || H !== S.H; S.W = W; S.H = H; S.matT = mat; if(!ram || kit) S.mat = Object.assign({}, mat); if(kit) r.setSize(W, H, false); proj(); },
    veikia(b){ b = !!b; if(b === S.gyvas) return; S.gyvas = b; if(b){ pask = 0; raf = requestAnimationFrame(kadras); } else { cancelAnimationFrame(raf); raf = 0; valykEtik(); } },
    async namas(metai, info){ const buvo = S.rez; valyk(); S.rez = "namas"; S.N = V.kurkNama(metai); sc.add(S.N.g); sviesk(S.N.sviesa, S.N.lempos); kv.kur = "namas"; tikslas(); if(buvo !== "namas"){ kp.copy(KP.p).multiplyScalar(1.25); kt.copy(KP.t); }
      for(const q of S.N.kamb){ const i = info(q.id); etikete("zk " + i.cls, i.html, new THREE.Vector3(q.x, q.y, q.z), i.gal ? () => S.kai.kamb(q.id) : null, i.aria); } await artink("namas", 0.7); },
    async kambarys(id, metai, dur, d){ const buvo = S.rez; valyk(); S.rez = "kamb"; S.pan = S.panT = 0; S.K = V.kurkKambari(id, metai, d); sc.add(S.K.g); sviesk(S.K.sviesa, S.K.lempos); kv.kur = "kamb"; tikslas("kamb"); if(buvo !== "kamb" || dur === 0){ kp.copy(KP.p); kp.z += 2.2; kp.y += 0.6; kt.copy(KP.t); } await artink("kamb", dur == null ? 0.9 : dur); },
    keiskKambari(id, metai){ /* tas pats pultas, kiti metai: tik aplinka */ const P = S.P; if(P) S.K.g.remove(P.g); sc.remove(S.K.g); ismesk(S.K.g); S.K = V.kurkKambari(id, metai); if(P) S.K.g.add(P.g); sc.add(S.K.g); sviesk(S.K.sviesa, S.K.lempos); },
    pultas(w, h, vt){ if(S.P){ S.P.g.parent.remove(S.P.g); ismesk(S.P.g); } S.P = kurkPulta(w, h, S.K[vt || "pultas"]); S.K.g.add(S.P.g); return S.P; },
    artink(kur, dur){ return artink(kur, dur); }, kur: () => kv.kur,
    taskai(sar){ valykEtik(); for(const q of sar) etikete("zt", "<i></i>", new THREE.Vector3(q.x, q.y, q.z), () => S.kai.taskas(q.id), q.v); },
    beTasku(){ valykEtik(); },
    apziura, anim, laukti: s => anim(s, () => {}),
    kibirkstys(p, sp){ dal.spjauk(p, { n: 26, sp: sp || [0xffd23f, 0xffffff, 0xff9a5a], v: 1.1, auk: 1.2, g: 1.4, dyd: 0.05, gyv: 1.1 }); },
    panT_(x){ S.panT = clamp(x, -1, 1); },
    /* testams ir paveikslėliams */
    _b(){ return { rez: S.rez, kur: kv.kur, anims: anims.length, geom: r.info.memory.geometries, tex: r.info.memory.textures, tri: r.info.render.triangles, kv: r.info.render.calls, pan: S.pan, vis: kv.vis }; },
    _daiktas(id){ const q = S.K.daiktai.find(x => x.id === id); q.g.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(q.g), p = ekrane(b.getCenter(new THREE.Vector3())), c = cv.getBoundingClientRect(); return { x: p.x + c.left, y: p.y + c.top, wx: b.getCenter(new THREE.Vector3()).x }; },
    _po(x, y){ return daiktasPo(x, y); }, _dalisPo(x, y){ const q = dalisPo(x, y); return q && q.id; }
  });
  return S;
}
