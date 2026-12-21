/* Gelmių dronas – modeliai: dronas, tyrimų laivas su operatore, matavimo grandinė, radinių kapsulė.
   Stilius – kaip Knygnešio nakties: mažai briaunų, plokščias šešėliavimas, spalvos viršūnėse (vienas sujungtas tinklas „Kaupas“).
   1 vienetas = 1 metras. Sąsaja aprašyta vaizdai.js antraštėje. */
import { THREE, Kaupas, kaupoMedz, clamp } from "./lipdymas.js";
import { DUGNAS, VIRSUS } from "./pasaulis.js";

export const MAT = kaupoMedz();
export const mesh = k => { const m = k.mesh(MAT, false); m.userData.savMat = false; return m; };      /* bendra medžiaga – neišmetama */
export const bas = (col, o) => new THREE.MeshBasicMaterial(Object.assign({ color: col }, o || {}));
const _v = new THREE.Vector3(), PI = Math.PI;
const TOR = new THREE.TorusGeometry(1, 0.2, 6, 16), TORP = new THREE.TorusGeometry(1, 0.32, 5, 10);    /* žiedas ir grandinės narelis */

/* juosta tarp dviejų profilio taškų per visus žiedus (atskiros viršūnės – ryški spalvų riba) */
export function juosta(k, ziedai, j0, j1, col){
  const n0 = k.n, c = k.spalva(col), cr = c.r, cg = c.g, cb = c.b;
  for(const r of ziedai) for(const j of [j0, j1]){ const p = r[j]; _v.set(p[0], p[1], p[2]).applyMatrix4(k.B); k.vp.push(_v.x, _v.y, _v.z); k.vc.push(cr, cg, cb); }
  for(let a = 0; a < ziedai.length - 1; a++){ const p = n0 + a * 2; k.vi.push(p, p + 2, p + 3, p, p + 3, p + 1); }
  k.n += ziedai.length * 2;
}
/* vėduoklė: daugiakampis iš taškų (pirmas – centras) */
export function veduokle(k, pts, col){
  const n0 = k.n, c = k.spalva(col), cr = c.r, cg = c.g, cb = c.b;
  for(const p of pts){ _v.set(p[0], p[1], p[2]).applyMatrix4(k.B); k.vp.push(_v.x, _v.y, _v.z); k.vc.push(cr, cg, cb); }
  for(let a = 1; a < pts.length - 1; a++) k.vi.push(n0, n0 + a, n0 + a + 1);
  k.n += pts.length;
}

/* ================= DRONAS =================
   Geltonas tyrimų dronas: didelė kameros „akis“, keturi propeleriai oranžiniuose žieduose, antena su raudona lempute,
   pašliūžos, kablys kapsulei. Po vandeniu propeleriai sukasi lėčiau ir įsijungia prožektorius. */
export function kurkDrona(){
  const g = new THREE.Group(), m = new THREE.Group(); g.add(m); m.rotation.y = -0.55; m.scale.setScalar(1.85);
  const k = new Kaupas(3); k.j = 0.025;
  k.s(0.3, 0xffc61a, 0, 0, 0, 1.22, 0.8, 1.02, 2);                                   /* korpusas */
  k.s(0.26, 0xffdc5e, 0, 0.09, -0.02, 1.12, 0.62, 0.92, 2);                          /* šviesesnė nugara */
  k.s(0.25, 0x26355a, 0, -0.11, 0, 1.18, 0.6, 0.94, 1);                              /* tamsus pilvas */
  k.b(0.5, 0.05, 0.035, 0xf6f3ea, 0, 0.0, -0.285);                                   /* balta juostelė gale */
  k.c(0.19, 0.19, 0.035, 0xf6f3ea, 0, 0.02, 0.2, 14, PI / 2);                        /* akies apvadas */
  k.c(0.165, 0.15, 0.13, 0x1b2644, 0, 0.02, 0.22, 14, PI / 2);                       /* akies korpusas */
  k.b(0.3, 0.045, 0.13, 0x1b2644, 0, 0.19, 0.27, 0, 0, 0.32);                        /* antakis-stogelis */
  k.b(0.09, 0.05, 0.05, 0xfff3b0, 0, -0.17, 0.27);                                   /* prožektoriaus langelis */
  const R = [[-0.42, -0.34], [0.42, -0.34], [-0.42, 0.34], [0.42, 0.34]];
  for(const [x, z] of R){
    k.b(Math.hypot(x, z) * 0.78, 0.055, 0.075, 0x26355a, x * 0.62, 0.1, z * 0.62, -Math.atan2(z, x));     /* svirtis */
    k.c(0.055, 0.045, 0.13, 0x26355a, x, 0.05, z, 8);                                 /* variklis */
    k.add(TOR, x, 0.17, z, 0.2, 0.2, 0.2, 0xff8a1f, PI / 2);                          /* apsauginis žiedas */
  }
  for(const z of [-0.2, 0.2]){ k.b(0.62, 0.04, 0.045, 0x26355a, 0, -0.33, z); k.b(0.04, 0.16, 0.04, 0x26355a, -0.2, -0.25, z); k.b(0.04, 0.16, 0.04, 0x26355a, 0.2, -0.25, z); }
  k.c(0.012, 0.012, 0.28, 0x26355a, 0, 0.2, -0.2, 5);                                 /* antena */
  k.prism(0.2, 0.16, 0.03, 0xff8a1f, 0, 0.17, -0.27, PI / 2);                         /* uodegos pelekas */
  k.c(0.01, 0.01, 0.2, 0x8a96a6, 0, -0.5, 0, 5); k.add(TOR, 0, -0.53, 0, 0.045, 0.045, 0.045, 0x8a96a6);   /* lynas ir kablys */
  m.add(mesh(k));
  /* akis: lęšis mirksi */
  const akis = new THREE.Group(); akis.position.set(0, 0.02, 0.355); m.add(akis);
  const les = new THREE.Mesh(new THREE.CircleGeometry(0.125, 16), bas(0x3fd0ff)); akis.add(les);
  const vyz = new THREE.Mesh(new THREE.CircleGeometry(0.062, 12), bas(0x0d1730)); vyz.position.z = 0.004; akis.add(vyz);
  const bl = new THREE.Mesh(new THREE.CircleGeometry(0.028, 8), bas(0xffffff)); bl.position.set(0.04, 0.045, 0.008); akis.add(bl);
  /* propeleriai */
  const sr = [];
  for(const [x, z] of R){
    const s = new THREE.Group(); s.position.set(x, 0.185, z); m.add(s);
    const men = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.012, 0.045), bas(0x1b2644)); s.add(men);
    const disk = new THREE.Mesh(new THREE.CircleGeometry(0.18, 14), bas(0xffffff, { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide })); disk.rotation.x = -PI / 2; s.add(disk);
    sr.push({ s, disk });
  }
  const lemp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), bas(0xff3b4e)); lemp.position.set(0, 0.5, -0.2); m.add(lemp);
  /* prožektoriaus spindulys (tik po vandeniu) */
  const spG = new THREE.ConeGeometry(0.55, 2.2, 14, 1, true); spG.translate(0, -1.1, 0); spG.rotateX(-PI / 2 + 0.35);
  const sp = new THREE.Mesh(spG, bas(0xfff3b0, { transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); sp.position.set(0, -0.17, 0.3); m.add(sp);
  let pov = 0, mirks = 2.5;
  return { g, atnaujink(t, dt, b){
    const po = !!(b && b.po); pov += ((po ? 1 : 0) - pov) * Math.min(1, dt * 4);
    const v = 38 - 28 * pov; sr.forEach((o, i) => { o.s.rotation.y += dt * v * (i % 2 ? 1 : -1); o.disk.material.opacity = 0.3 * (1 - pov); });
    sp.material.opacity = (b && b.tinkle ? 0 : 0.2) * pov * (0.85 + Math.sin(t * 9) * 0.05); lemp.visible = (t * 1.6 % 1) < 0.55;
    mirks -= dt; const u = mirks < 0.14 ? Math.abs(mirks - 0.07) / 0.07 : 1; akis.scale.y = 0.12 + 0.88 * u; if(mirks < 0) mirks = 2.2 + Math.random() * 3;
    m.rotation.y = -0.55 + Math.sin(t * 0.7) * 0.08;
  } };
}

/* ================= OPERATORĖ =================
   Nauja veikėja: jūrų tyrėja oranžiniu kombinezonu, tamsiai mėlyna gelbėjimo liemene, balta kepuraite ir kasa; rankose – drono pultas. */
function kurkOperatore(){
  const g = new THREE.Group(), k = new Kaupas(17); k.j = 0.02;
  for(const x of [-0.11, 0.11]){ k.b(0.15, 0.5, 0.17, 0xff7a1a, x, 0.39, 0); k.b(0.17, 0.16, 0.24, 0x22304f, x, 0.08, 0.03); }      /* kojos ir batai */
  k.c(0.2, 0.25, 0.55, 0xff7a1a, 0, 0.62, 0, 10);                                                                                /* liemuo */
  k.c(0.235, 0.27, 0.36, 0x22304f, 0, 0.78, 0, 10); k.b(0.07, 0.3, 0.02, 0xf6f3ea, -0.1, 0.96, 0.25); k.b(0.07, 0.3, 0.02, 0xf6f3ea, 0.1, 0.96, 0.25);   /* liemenė su atšvaitais */
  k.c(0.07, 0.07, 0.08, 0xf2c6a0, 0, 1.16, 0, 8);                                                                                /* kaklas */
  g.add(mesh(k));
  const galva = new THREE.Group(); galva.position.set(0, 1.42, 0); g.add(galva);
  const kg = new Kaupas(19); kg.j = 0.015;
  kg.s(0.2, 0xf2c6a0, 0, 0, 0, 1, 1.02, 0.98, 2);
  kg.s(0.205, 0x5a3520, 0, 0.02, -0.045, 1, 1, 0.9, 2);                                 /* plaukai */
  kg.s(0.075, 0x5a3520, 0, -0.02, -0.25, 1, 1.5, 1, 1); kg.s(0.06, 0x5a3520, 0, -0.17, -0.27, 1, 1.4, 1, 1);    /* kasa */
  kg.s(0.21, 0xf6f3ea, 0, 0.075, -0.01, 1, 0.62, 1, 2); kg.b(0.26, 0.03, 0.16, 0xf6f3ea, 0, 0.1, 0.2, 0, 0, -0.12);   /* kepuraitė su snapeliu */
  kg.b(0.14, 0.04, 0.02, 0xff7a1a, 0, 0.13, 0.19);                                      /* kepuraitės ženkliukas */
  kg.s(0.026, 0x1b2644, -0.075, -0.01, 0.185, 1, 1.25, 0.6, 0); kg.s(0.026, 0x1b2644, 0.075, -0.01, 0.185, 1, 1.25, 0.6, 0);   /* akys */
  kg.b(0.075, 0.018, 0.02, 0xc8553d, 0, -0.095, 0.185);                                 /* šypsena */
  galva.add(mesh(kg));
  const ranka = (x) => { const r = new THREE.Group(); r.position.set(x, 1.1, 0); const q = new Kaupas(23 + (x > 0 ? 1 : 0)); q.j = 0.02;
    q.b(0.11, 0.46, 0.12, 0xff7a1a, 0, -0.21, 0); q.s(0.065, 0xf2c6a0, 0, -0.47, 0, 1, 1, 1, 1); r.add(mesh(q)); g.add(r); return r; };
  const rk = ranka(-0.3), rd = ranka(0.3);
  const pult = new Kaupas(29); pult.b(0.3, 0.05, 0.17, 0x26355a, 0, 0, 0); pult.b(0.1, 0.02, 0.07, 0x7fe0ff, 0, 0.03, 0.01); pult.c(0.008, 0.008, 0.2, 0x26355a, 0.12, 0.02, -0.06, 4); pult.s(0.02, 0x4be07a, -0.1, 0.035, 0.04, 1, 1, 1, 0);
  const pm = mesh(pult); pm.position.set(0.14, -0.5, 0.03); pm.rotation.x = 1.1; rk.add(pm);
  let bus = "ramus", bt = 0;
  g.rotation.y = -0.45; g.scale.setScalar(1.08);
  return { g, busena(b){ bus = b; bt = 0; },
    atnaujink(t, dt){
      bt += dt; let lx = -1.05, lz = 0.28, dx = -1.05, dz = -0.28, y = 0, gz = 0, gy = Math.sin(t * 0.5) * 0.25;
      if(bus === "dziaugiasi"){ lx = dx = -2.85 + Math.sin(bt * 13) * 0.18; lz = 0.45; dz = -0.45; y = Math.abs(Math.sin(bt * 7.5)) * 0.16; gy = 0; if(bt > 1.7) bus = "ramus"; }
      else if(bus === "galvoja"){ dx = -2.25; dz = 0.55; gz = 0.2; gy = 0.3; if(bt > 1.8) bus = "ramus"; }
      else if(bus === "mojuoja"){ dx = -2.9; dz = -0.35 + Math.sin(bt * 9) * 0.4; gy = 0.25; if(bt > 2.6) bus = "ramus"; }
      const kk = Math.min(1, dt * 10);
      rk.rotation.x += (lx - rk.rotation.x) * kk; rk.rotation.z += (lz - rk.rotation.z) * kk; rd.rotation.x += (dx - rd.rotation.x) * kk; rd.rotation.z += (dz - rd.rotation.z) * kk;
      g.position.y = g.userData.y0 + y; galva.rotation.z += (gz - galva.rotation.z) * kk; galva.rotation.y += (gy - galva.rotation.y) * Math.min(1, dt * 3);
    } };
}

/* ================= TYRIMŲ LAIVAS =================
   ~7 m ilgio: mėlynas korpusas su balta vaterlinija ir raudonu dugnu, balta vairinė oranžiniu stogu, radaras, A formos kranas laivagalyje,
   drono aikštelė. Laivagalis atsuktas į matavimo grandinę (−x), priekis – į +x. */
export function kurkLaiva(){
  const g = new THREE.Group(), k = new Kaupas(5); k.j = 0.03;
  const X = [-3.4, -2.95, -2.0, -0.5, 1.0, 2.15, 2.9, 3.35, 3.6], B = [0.92, 1.04, 1.14, 1.17, 1.1, 0.86, 0.52, 0.22, 0.0],
    Dk = [0.95, 0.92, 0.88, 0.86, 0.9, 1.02, 1.17, 1.29, 1.37], Kl = [-0.42, -0.6, -0.74, -0.78, -0.72, -0.56, -0.36, -0.15, 0.06];
  for(const s of [1, -1]){
    const zd = X.map((x, i) => [[x, Kl[i], 0], [x, Kl[i] * 0.6, B[i] * 0.78 * s], [x, -0.06, B[i] * 0.98 * s], [x, 0.17, B[i] * s], [x, Dk[i], B[i] * 1.04 * s], [x, Dk[i] + 0.27, B[i] * 1.04 * s], [x, Dk[i] + 0.27, B[i] * 0.94 * s], [x, Dk[i], B[i] * 0.94 * s]]);
    juosta(k, zd, 0, 1, 0xc93a2e); juosta(k, zd, 1, 2, 0xd9402f); juosta(k, zd, 2, 3, 0xf6f3ea); juosta(k, zd, 3, 4, 0x2a6fb0); juosta(k, zd, 4, 5, 0x2a6fb0);
    juosta(k, zd, 5, 6, 0xf6f3ea); juosta(k, zd, 6, 7, 0x235f98);
    juosta(k, X.map((x, i) => [[x, Dk[i], 0], [x, Dk[i], B[i] * 0.95 * s]]), 0, 1, 0xcfa873);                    /* denis */
    veduokle(k, [[X[0], Dk[0] + 0.27, 0], [X[0], Dk[0] + 0.27, B[0] * 1.04 * s], [X[0], 0.17, B[0] * s]], 0x2a6fb0);   /* laivagalio lenta */
    veduokle(k, [[X[0], Dk[0] + 0.27, 0], [X[0], 0.17, B[0] * s], [X[0], 0.17, 0]], 0x2a6fb0);
    veduokle(k, [[X[0], 0.17, 0], [X[0], 0.17, B[0] * s], [X[0], -0.06, B[0] * 0.98 * s], [X[0], Kl[0] * 0.6, B[0] * 0.78 * s], [X[0], Kl[0], 0]], 0xc93a2e);
  }
  for(let x = -2.6; x <= 0; x += 0.42) k.b(0.035, 0.012, 2.1, 0xb98f5c, x, 0.9, 0);                           /* denio lentų siūlės */
  /* vairinė */
  k.b(1.95, 1.4, 1.5, 0xf6f3ea, 1.05, 1.6, 0); k.b(2.3, 0.1, 1.86, 0xff7a1a, 1.1, 2.35, 0); k.b(2.1, 0.06, 1.66, 0xe0651a, 1.1, 2.43, 0);
  for(const z of [0.76, -0.76]){ k.b(0.5, 0.42, 0.03, 0x26486e, 0.55, 1.84, z); k.b(0.5, 0.42, 0.03, 0x26486e, 1.2, 1.84, z); k.b(0.3, 0.3, 0.03, 0x26486e, 1.75, 1.9, z); }
  k.b(0.03, 0.46, 1.2, 0x26486e, 2.035, 1.86, 0);                                                                 /* priekinis langas */
  k.b(0.03, 1.0, 0.52, 0xff7a1a, 0.065, 1.42, -0.3); k.s(0.035, 0xffd23f, 0.04, 1.42, -0.12, 1, 1, 1, 0);          /* durys */
  k.b(0.03, 0.34, 0.34, 0x26486e, 0.065, 1.86, 0.35);
  k.add(TOR, 0.5, 1.33, 0.78, 0.2, 0.2, 0.2, 0xff5a2a); for(let a = 0; a < 4; a++) k.b(0.09, 0.09, 0.05, 0xf6f3ea, 0.5 + Math.cos(a * PI / 2 + 0.78) * 0.2, 1.33 + Math.sin(a * PI / 2 + 0.78) * 0.2, 0.8);   /* gelbėjimo ratas */
  k.c(0.045, 0.035, 1.5, 0xdfe6ee, 1.5, 2.46, 0, 6); k.b(0.5, 0.03, 0.03, 0xdfe6ee, 1.5, 3.6, 0); k.s(0.05, 0x4be07a, 1.74, 3.6, 0, 1, 1, 1, 0); k.s(0.05, 0xff3b4e, 1.26, 3.6, 0, 1, 1, 1, 0);   /* stiebas su žibintais */
  k.s(0.17, 0xf6f3ea, 0.5, 2.6, 0.45, 1, 1, 1, 1); k.c(0.05, 0.05, 0.14, 0xdfe6ee, 0.5, 2.46, 0.45, 6);            /* ryšio kupolas */
  k.c(0.09, 0.07, 0.22, 0x8a96a6, 1.95, 2.46, -0.5, 8); k.s(0.11, 0xfff3b0, 2.0, 2.74, -0.5, 1, 1, 1, 1);          /* prožektorius */
  /* A formos kranas laivagalyje */
  for(const z of [0.8, -0.8]){ k.b(0.11, 2.7, 0.11, 0xffc61a, -3.28, 2.2, z * 0.86, 0, 0.16, z > 0 ? -0.1 : 0.1); k.b(0.3, 0.12, 0.3, 0x26355a, -3.08, 0.98, z); }
  k.b(0.13, 0.13, 1.42, 0xffc61a, -3.49, 3.52, 0); k.c(0.09, 0.09, 0.12, 0x26355a, -3.49, 3.34, 0, 8); k.c(0.012, 0.012, 0.75, 0x8a96a6, -3.49, 2.62, 0, 4); k.add(TOR, -3.49, 2.56, 0, 0.07, 0.07, 0.07, 0x8a96a6);
  k.c(0.2, 0.2, 0.5, 0x4a5568, -2.92, 1.12, -0.25, 10, PI / 2); k.b(0.1, 0.3, 0.7, 0x26355a, -2.92, 1.02, 0);       /* gervė */
  /* drono aikštelė */
  k.c(0.72, 0.72, 0.06, 0x26355a, -1.75, 0.9, 0.05, 18); k.c(0.6, 0.6, 0.02, 0xf6f3ea, -1.75, 0.955, 0.05, 18); k.c(0.5, 0.5, 0.02, 0x26355a, -1.75, 0.965, 0.05, 18);
  k.b(0.5, 0.02, 0.1, 0xffc61a, -1.75, 0.985, 0.05); k.b(0.1, 0.02, 0.5, 0xffc61a, -1.75, 0.985, 0.05);
  /* priekio denis: inkaro gervė, knechtai, turėklai */
  k.c(0.14, 0.14, 0.3, 0x4a5568, 2.75, 1.12, 0, 8); k.b(0.1, 0.16, 0.1, 0x26355a, 3.15, 1.3, 0.12); k.b(0.1, 0.16, 0.1, 0x26355a, 3.15, 1.3, -0.12);
  for(const z of [1, -1]) for(const x of [2.3, 2.75, 3.15]){ const i = x < 2.5 ? 5 : x < 3 ? 6 : 7, b = (B[i] + (B[i + 1] - B[i]) * (x - X[i]) / (X[i + 1] - X[i])) * 0.99; k.c(0.02, 0.02, 0.5, 0xdfe6ee, x, 1.3 + (x - 2.3) * 0.25, b * z, 4); }
  for(const z of [0.62, 1.0]) k.c(0.11, 0.11, 0.42, 0x26355a, -1.2 + z, 0.18, 1.17 * 1.04 + 0.1, 8);              /* fenderiai kameros pusėje */
  k.c(0.11, 0.11, 0.42, 0x26355a, -2.4, 0.18, 1.2, 8);
  g.add(mesh(k));
  /* radaras ir vėliavėlė – juda */
  const rad = new THREE.Group(); rad.position.set(1.5, 3.0, 0); const kr = new Kaupas(7); kr.b(0.8, 0.09, 0.14, 0xf6f3ea, 0, 0, 0); kr.c(0.05, 0.05, 0.12, 0x26355a, 0, -0.1, 0, 6); rad.add(mesh(kr)); g.add(rad);
  const velG = new THREE.BufferGeometry(); velG.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0.3, 0, -0.55, 0.15, 0], 3));
  const vel = new THREE.Mesh(velG, bas(0xff7a1a, { side: THREE.DoubleSide })); vel.position.set(1.5, 3.72, 0); g.add(vel);
  const op = kurkOperatore(); op.g.position.set(-0.55, 0.9, 0.5); op.g.userData.y0 = 0.9; g.add(op.g);
  return { g, aikst: new THREE.Vector3(-1.75, 1.0, 0.05),
    operatorius(b){ op.busena(b); },
    atnaujink(t, dt){ g.position.y = Math.sin(t * 1.15) * 0.07; g.rotation.z = Math.sin(t * 0.9) * 0.014; g.rotation.x = Math.sin(t * 1.3 + 1) * 0.012;
      rad.rotation.y = t * 1.8; vel.rotation.y = Math.sin(t * 3.1) * 0.35 + 0.2; vel.scale.y = 1 + Math.sin(t * 6) * 0.12; op.atnaujink(t, dt); } };
}

/* ================= MATAVIMO GRANDINĖ =================
   Virš vandens – stiebas raudonomis ir baltomis juostomis (kiekviena juosta – vienas metras, jos vidurys ties padala), viršuje – švyturėlis ir vėjo matuoklis;
   ties jūros lygiu – oranžinė plūdė; po vandeniu – grandinė (kas metrą keičiasi plieno atspalvis) iki betoninio svorio dugne. */
export function kurkGrandine(){
  const g = new THREE.Group(), k = new Kaupas(11); k.j = 0.02;
  k.c(0.085, 0.085, 0.2, 0xdfe6ee, 0, 0.3, 0, 8);
  for(let n = 1; n <= 12; n++) k.c(0.085, 0.085, n === 12 ? 0.9 : 1, n % 2 ? 0xf6f3ea : 0xd9402f, 0, n - 0.5, 0, 8);
  k.c(0.2, 0.2, 0.06, 0x26355a, 0, 12.4, 0, 10); k.c(0.13, 0.13, 0.26, 0x26355a, 0, 12.46, 0, 8); k.k(0.17, 0.2, 0xd9402f, 0, 12.98, 0, 8);     /* švyturėlio lizdas ir stogelis */
  k.b(0.5, 0.03, 0.3, 0x26486e, 0.3, 12.15, 0, 0, 0.5);                                                                                      /* saulės baterija */
  /* plūdė ties 0 */
  k.c(0.5, 0.62, 0.34, 0xff7a1a, 0, -0.36, 0, 14); k.c(0.62, 0.62, 0.2, 0xff8a1f, 0, -0.02, 0, 14); k.c(0.63, 0.63, 0.08, 0xf6f3ea, 0, 0.03, 0, 14); k.c(0.62, 0.3, 0.2, 0xff7a1a, 0, 0.18, 0, 14);
  /* grandinė */
  for(let y = -0.55, i = 0; y > DUGNAS + 0.75; y -= 0.21, i++){ const mtr = Math.round(-y); k.add(TORP, 0, y, 0, 0.085, 0.12, 0.085, mtr % 2 ? 0xc9d3de : 0x93a3b5, 0, i % 2 ? PI / 2 : 0); }
  /* svoris dugne */
  k.b(1.15, 0.6, 0.95, 0x8d8f8a, 0, DUGNAS + 0.26, 0, 0.2); k.b(1.2, 0.1, 1.0, 0x74766f, 0, DUGNAS + 0.02, 0, 0.2); k.add(TOR, 0, DUGNAS + 0.66, 0, 0.12, 0.12, 0.12, 0x5a6472);
  g.add(mesh(k));
  const lemp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), bas(0xffe27a)); lemp.position.set(0, 12.85, 0); g.add(lemp);
  const svyt = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), bas(0xffe27a, { transparent: true, opacity: 0.25, depthWrite: false })); svyt.position.copy(lemp.position); g.add(svyt);
  const vm = new THREE.Group(); vm.position.set(0, 13.22, 0); const kv = new Kaupas(13); for(let a = 0; a < 3; a++){ kv.b(0.3, 0.02, 0.02, 0x26355a, Math.cos(a * 2.094) * 0.15, 0, Math.sin(a * 2.094) * 0.15, -a * 2.094); kv.s(0.05, 0xf6f3ea, Math.cos(a * 2.094) * 0.3, 0, Math.sin(a * 2.094) * 0.3, 1, 1, 1, 0); }
  vm.add(mesh(kv)); g.add(vm);
  return { g, atnaujink(t){ vm.rotation.y = t * 5; const u = (Math.sin(t * 2.4) + 1) / 2; svyt.material.opacity = 0.12 + 0.3 * u; svyt.scale.setScalar(0.9 + u * 0.5); } };
}

/* ================= RADINIŲ KAPSULĖ =================
   Lygio tikslas dugne: oranžinė mėginių kapsulė su stikliniu langeliu (viduje švyti radinys), rankena kabliui ir mirksinčiu švyturėliu. */
export function kurkKapsule(){
  const g = new THREE.Group(), k = new Kaupas(41); k.j = 0.02;
  k.c(0.3, 0.3, 0.7, 0xf6f3ea, -0.35, 0.34, 0, 12, 0, 0, -PI / 2);                                    /* cilindras guli išilgai x */
  k.c(0.32, 0.32, 0.2, 0xff7a1a, -0.5, 0.34, 0, 12, 0, 0, -PI / 2); k.c(0.32, 0.32, 0.2, 0xff7a1a, 0.3, 0.34, 0, 12, 0, 0, -PI / 2);
  k.s(0.3, 0xff7a1a, -0.5, 0.34, 0, 0.5, 1, 1, 1); k.s(0.3, 0xff7a1a, 0.5, 0.34, 0, 0.5, 1, 1, 1);
  k.b(0.1, 0.1, 0.72, 0x26355a, -0.32, 0.04, 0); k.b(0.1, 0.1, 0.72, 0x26355a, 0.32, 0.04, 0);         /* kojelės */
  k.add(TOR, 0, 0.7, 0, 0.13, 0.13, 0.13, 0x26355a);                                                   /* rankena */
  k.c(0.02, 0.02, 0.2, 0x26355a, 0.42, 0.62, 0, 5);
  g.add(mesh(k));
  const lgG = new THREE.CylinderGeometry(0.305, 0.305, 0.34, 12, 1, true, -1.0, 2.0); lgG.rotateZ(PI / 2);                /* langelis – į kameros pusę */
  const lang = new THREE.Mesh(lgG, bas(0xfff3b0, { transparent: true, opacity: 0.9, side: THREE.DoubleSide })); lang.position.set(0, 0.34, 0); g.add(lang);
  const sv = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 8), bas(0xffe27a, { transparent: true, opacity: 0.2, depthWrite: false })); sv.position.y = 0.36; g.add(sv);
  const lemp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), bas(0xff3b4e)); lemp.position.set(0.42, 0.85, 0); g.add(lemp);
  return { g, atnaujink(t, dt, kk){ const u = (Math.sin(t * 2.6) + 1) / 2; sv.scale.setScalar(0.9 + u * 0.35); sv.material.opacity = (0.1 + 0.2 * u) * (kk == null ? 1 : kk); lemp.visible = (t * 1.2 % 1) < 0.35; } };
}
