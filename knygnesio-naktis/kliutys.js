/* Knygnešio naktis – kliūčių vaizdai atkarpoje (LAIKINI: paprastos figūros, kad būtų galima išbandyti žaidimą; vėliau nupieš Fable).
   kurkKliutis(A, x0, n) → { g, kadras(b, t, dt), mortaY(b), mortaMatoma(b) }; b – slinkimo būsena (slinkimas.js). Takas – išilgai x, z = 0; kamera – iš +z.
   Atkarpa i prasideda ties x0, p 0–1 → x0 + p · LEN. Taisyklių čia nėra – tik rodoma būsena. */
import { THREE, Kaupas, MED, sav, dekalas, tekst, modeliai, rnd, LEN, PI, smooth, lerp, clamp } from "./naktys/bendra.js";
import { kurkZmogu, kurkSuni } from "./veikejai.js";
const SOK_T = 0.55, KUP = 0.024;

export function kurkKliutis(A, x0, n){
  const g = new THREE.Group(), K = new Kaupas(700 + n * 31 + (A.i || 0)), R = rnd(900 + n * 13 + (A.i || 0)), M = modeliai(K, R, null), tx = tekst(), X = p => x0 + p * LEN, OB = [];
  K.j = .04;
  const mat = (c, em, o) => { const m = new THREE.MeshLambertMaterial(Object.assign({ color: c, emissive: em || 0 }, o || {})); return m; };
  const mesh = (geo, m, x, y, z, tev) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.userData.savas = q.userData.savMat = 1; q.castShadow = q.receiveShadow = true; (tev || g).add(q); return q; };
  const grp = (x, y, z) => { const q = new THREE.Group(); q.position.set(x, y || 0, z || 0); g.add(q); return q; };
  const debesis = (sp, op) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx.apsk, color: sp, transparent: true, opacity: op, depthWrite: false })); s.userData.savMat = 1; g.add(s); return s; };
  const svytis = (sp, k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx.apsk, color: sp, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(k); s.userData.savMat = 1; return s; };
  const zmogus = t => { const z = kurkZmogu(t); g.add(z); return z; };
  const tekstas = (txt, sp) => { const c = document.createElement("canvas"); c.width = 128; c.height = 64; const q = c.getContext("2d"); q.font = "900 40px system-ui,sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.lineWidth = 6; q.strokeStyle = "rgba(0,0,0,.5)"; q.strokeText(txt, 64, 32); q.fillStyle = sp; q.fillText(txt, 64, 32);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(.9, .45, 1); s.userData.savMat = 1; s.userData.tex = t; g.add(s); return s; };

  for(const k of A.kl || []){
    const xa = X(k.a), xb = X(k.b), xm = (xa + xb) / 2, w = xb - xa, o = { k };
    if(k.t === "sok"){
      if(k.v === "rastas"){ M.rastas(xm, 0, -.1, 3, .24, PI / 2 - .75); M.kelmas(xm + .9, 0, -1.45, .26); }
      else if(k.v === "tvora") M.tvora(xm - .55, -1.3, xm + .55, 1.3, 0, 0x8a6a48);
      else if(k.v === "statines"){ for(const z of [-.45, .45]){ K.at(); K.c(.3, .33, .36, 0x8a5a32, xm, 0, z, 10); K.c(.33, .3, .36, 0x8a5a32, xm, .36, z, 10); K.c(.335, .335, .04, 0x3a3a40, xm, .2, z, 10); K.c(.335, .335, .04, 0x3a3a40, xm, .52, z, 10); } }
      else if(k.v === "dezes"){ K.at(); K.b(.7, .62, .7, 0x9a7444, xm, .31, -.42); K.b(.62, .5, .62, 0xa8824e, xm, .25, .42, .3); K.b(.5, .4, .5, 0x9a7444, xm, .82, -.42, .5); }
      else if(k.v === "properša"){ const v = mesh(new THREE.CircleGeometry(1, 22).rotateX(-PI / 2), mat(0x1f3a6e, 0x0c1a36), xm, .015, 0); v.scale.set(w * .62, 1, 1.25); v.receiveShadow = false;
        for(let q = 0; q < 10; q++){ const a = q / 10 * PI * 2; K.at(); K.s(.11, 0xeef4fb, xm + Math.cos(a) * w * .62, .02, Math.sin(a) * 1.25, 1.3, .35, 1, 0); }
        if(k.skesta){ o.kup = mesh(new THREE.SphereGeometry(1, 12, 8), mat(0x5f7f48), X(k.b + KUP / 2), -.12, 0); o.kup.scale.set(KUP * LEN * .62, .32, .62); } }
      else if(k.v === "tarpas"){ const v = mesh(new THREE.BoxGeometry(w, .5, 3.6), mat(0x0b0b14), xm, -.2, 0); v.castShadow = false; for(const x of [xa, xb]){ K.at(); K.b(.12, .16, 3.6, 0x6a3a2c, x, .02, 0); } }
      else { M.rastas(xm, 0, -.1, 3, .24, PI / 2 - .75); }
    } else if(k.t === "led"){
      if(k.v === "cerpes"){ K.at(); const nn = Math.max(2, Math.round(w / .3)); for(let q = 0; q < nn; q++) K.b(w / nn * .96, .05, 2.6, q % 2 ? 0xa5543f : 0xc0664c, xa + (q + .5) * w / nn, .025, 0); }
      else { const v = mesh(new THREE.BoxGeometry(w, .03, 2.5), mat(0xcfe6ff, 0x34506e), xm, .02, 0); v.castShadow = false; }
      o.ply = mesh(new THREE.BoxGeometry(w * .8, .012, .05), new THREE.MeshBasicMaterial({ color: 0x1a2a40, transparent: true, opacity: .2 }), xm, .045, .1); o.ply.rotation.y = .4; o.ply.castShadow = false;
      o.ply2 = mesh(new THREE.BoxGeometry(w * .5, .012, .05), o.ply.material, xm + w * .1, .045, -.4); o.ply2.rotation.y = -.7; o.ply2.castShadow = false;
    } else if(k.t === "per"){
      if(k.v === "traukinys"){ K.at(); for(const x of [xm - .45, xm + .45]) K.b(.09, .1, 30, 0x55585f, x, .05, -6); for(let q = 0; q < 26; q++) K.b(1.3, .06, .22, 0x5a4434, xm, .02, 7 - q * 1.15);
        K.c(.05, .05, 2.2, 0x2a2a30, xa - .5, 0, -1.4, 6); o.sig = mesh(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3fe07a }), xa - .5, 2.25, -1.32); o.sigS = svytis(0x3fe07a, .8); o.sig.add(o.sigS);
        o.tr = grp(xm, 0, -60); for(let q = 0; q < 4; q++){ const bx = mesh(new THREE.BoxGeometry(1.25, q ? 1.4 : 1.6, 3), mat(q ? 0x6a3a2a : 0x23252b), 0, q ? .9 : 1, -q * 3.3, o.tr); bx.castShadow = false; }
        o.tr.add(svytis(0xfff1c0, 1.6)); o.tr.children[o.tr.children.length - 1].position.set(0, 1.1, 1.6); }
      else { K.at(); K.b(Math.max(1.6, w * 1.2), .015, 30, 0xe4ebf3, xm, .012, -6);
        o.tr = grp(xm, 0, -60); const r = new Kaupas(5); r.j = 0; r.b(1.1, .5, 1.9, 0x6a4a2c, 0, .55, 0); r.b(1.15, .08, 2.3, 0x3a2a1a, 0, .25, 0); r.b(.08, .5, .08, 0x3a2a1a, .5, .5, .9); r.b(.08, .5, .08, 0x3a2a1a, -.5, .5, .9);
        r.s(.32, 0x6a4a34, 0, .9, 1.9, 1, .9, 1.6); r.b(.3, .7, .3, 0x6a4a34, 0, .6, 2.4); o.tr.add(sav(r.mesh(MED))); const z = kurkZmogu("zandaras"); z.position.set(0, .55, -.3); z.rotation.y = PI / 2; o.tr.add(z); o.zm = z;
        o.var = svytis(0xffd040, .5); o.var.position.set(0, 1.3, 1.6); o.tr.add(o.var); }
    } else if(k.t === "uzd"){
      K.at(); K.c(.06, .05, 2.8, 0x2a2a30, xm, 0, -1.7, 6); const l = mesh(new THREE.BoxGeometry(.3, .34, .3), new THREE.MeshBasicMaterial({ color: 0xfff0b8 }), xm, 2.95, -1.7); l.castShadow = false; l.add(svytis(0xffd27a, 1.6));
      o.dem = dekalas(tx.ruoz, w * 1.5, 3.3, 0xffc65a, .6); o.dem.position.set(xm, .05, 0); g.add(o.dem);
      if(k.v === "dumai"){ K.at(); K.b(.7, 1.8, .7, 0xa8563c, xm - .4, .9, -2.6); K.b(.8, .12, .8, 0x8a4630, xm - .4, 1.82, -2.6); }
      else { K.at(); K.b(1.4, 1.5, 3.4, 0x23252b, xm - 2.2, .9, -4.2); K.c(.25, .3, .9, 0x23252b, xm - 2.2, 1.6, -3.1, 8); }
      o.deb = []; for(let q = 0; q < 6; q++){ const s = debesis(k.v === "dumai" ? 0x8f96a8 : 0xe9eef6, 0); s.scale.set(2.4 + q % 3 * .7, 1.6 + q % 2 * .5, 1); o.deb.push(s); }
    } else if(k.t === "pat"){
      o.zm = zmogus(k.v === "kareivis" ? "kareivis" : "zandaras"); o.zm.userData.zib.add(svytis(0xffc866, .6));
      o.dem = dekalas(tx.ruoz, 1, 3.2, 0xffbe4a, .75); o.dem.position.y = .05; g.add(o.dem);
      for(const q of k.prieg){ const c = X((q[0] + q[1]) / 2); if(n === 6){ K.at(); K.b(.75, 1.25, .6, 0xa8563c, c, .62, -.95); K.b(.85, .12, .7, 0x8a4630, c, 1.28, -.95); } else M.krumas(c, 0, -.95, .55, 0x3f7a45);
        const z = dekalas(tx.apsk, (q[1] - q[0]) * LEN * 1.25, 1.6, 0x6fe07a, .22); z.position.set(c, .04, -.1); g.add(z); }
    } else if(k.t === "suk"){
      const xt = X((k.a + k.b) / 2); K.at(); for(const sx of [-.55, .55]) for(const sz of [-.55, .55]) K.c(.07, .07, 3, 0x6f4a2e, xt + sx, 0, -4.4 + sz, 5); K.b(1.6, .14, 1.6, 0x7a5232, xt, 3.02, -4.4); K.prism(1.8, .7, 1.8, 0x5a3a22, xt, 4.3, -4.4);
      for(const sx of [-.75, .75]) K.b(.08, .8, 1.6, 0x7a5232, xt + sx, 3.4, -4.4); o.zm = zmogus("ukininkas"); o.zm.position.set(xt, 3.09, -4.1); o.lmp = svytis(0xffd27a, 1.1); o.lmp.position.set(xt + .2, 3.9, -3.9); g.add(o.lmp);
      o.dem = dekalas(tx.ruoz, k.w * LEN * 1.25, 3.2, 0xffbe4a, .75); o.dem.position.y = .05; g.add(o.dem);
      o.spind = mesh(new THREE.CylinderGeometry(.12, 1, 1, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0); o.spind.castShadow = false; o.xt = xt;
    } else if(k.t === "suo"){
      const xd = X(k.x); K.at(); K.b(1, .75, .85, 0x8a5a32, xd, .38, -1.75); K.prism(1.15, .45, 1.05, 0x5a3a22, xd, .76, -1.75); K.b(.36, .42, .05, 0x1a1210, xd, .3, -1.31);
      o.suo = kurkSuni(); o.suo.position.set(xd, 0, -1.0); o.suo.rotation.y = -PI / 2; g.add(o.suo);
      o.zona = dekalas(tx.ruoz, w * 1.2, 3, 0xff7a4a, 0); o.zona.position.set(xm, .04, 0); g.add(o.zona);
      o.zzz = tekstas("Zzz", "#dfe8ff"); o.zzz.position.set(xd + .3, 1.2, -1); o.kaulas = mesh(new THREE.CapsuleGeometry(.04, .22, 3, 6), mat(0xf3ead8), xd + .35, .12, -.9); o.kaulas.rotation.z = PI / 2; o.kaulas.visible = false;
    } else if(k.t === "vez"){
      o.vg = grp(X(k.a), 0, -.95); const r = new Kaupas(9); r.j = .05; r.b(2.2, .45, 1.1, 0x7a5232, 0, .7, 0); r.b(2.3, .06, 1.2, 0x5a3a22, 0, .47, 0);
      for(const sx of [-.75, .75]) for(const sz of [-.6, .6]) r.c(.36, .36, .1, 0x4a3424, sx, .36, sz, 12, PI / 2);
      for(let q = 0; q < 7; q++) r.s(.42, [0xdcc068, 0xd0b45a, 0xe6cc78][q % 3], -.8 + q * .27, 1.05 + (q % 2) * .12, (q % 3 - 1) * .2, 1.2, .8, 1.1); r.b(.08, .08, 1.6, 0x5a3a22, 1.3, .55, 0, 0, -.3);
      o.vg.add(sav(r.mesh(MED)));
    } else if(k.t === "elem"){
      o.kn = mesh(new THREE.BoxGeometry(.34, .1, .26), mat(0xc23b34, 0x5a1010), X(k.a), .08, .35); o.kn.add(svytis(0xffd24a, .9)); o.kn.children[0].position.y = .25;
    }
    OB.push(o);
  }
  if(K.n) g.add(sav(K.mesh(MED)));

  const sukC = (k, t) => { const L = k.b - k.a - k.w, u = 0.5 - 0.5 * Math.cos(2 * PI * (t / k.T + k.f)); return k.a + k.w / 2 + L * u; };
  return { g,
    /* Mortos aukštis (šuolis, skęstantis kupstas) */
    mortaY(b){ if(!b) return 0; if(b.sok){ const u = clamp(b.sok.t / SOK_T, 0, 1); return Math.sin(u * PI) * .9; } if(b.ant){ return -Math.min(.14, b.ant.t * .1); } return 0; },
    mortaMatoma: b => !(b && b.vez),
    kadras(b, t, dt){
      for(const o of OB){ const k = o.k, s = b && b.kl[k.id];
        if(!s) continue;
        if(k.t === "sok" && o.kup){ const sk = b.ant && b.ant.id === k.id ? Math.min(1, b.ant.t / 1.3) : 0; o.kup.position.y = -.12 - sk * .2; o.kup.rotation.z = Math.sin(t * 9) * .05 * sk; }
        else if(k.t === "led"){ const on = b.traska === k.id || (b.stov > 0 && b.p >= k.a && b.p <= k.b); o.ply.material.opacity = on ? .45 + .45 * Math.abs(Math.sin(t * 14)) : .2; }
        else if(k.t === "per"){ const u = clamp(s.t / Math.max(.001, s.d), 0, 1);
          let z = -60; if(s.faze === "arteja") z = lerp(k.v === "traukinys" ? -45 : -16, k.v === "traukinys" ? -16 : -6, u); else if(s.faze === "vaziuoja") z = lerp(k.v === "traukinys" ? -16 : -6, k.v === "traukinys" ? 26 : 9, u);
          o.tr.position.z = z; o.tr.visible = s.faze !== "ramu";
          if(o.sig){ const red = s.faze !== "ramu"; o.sig.material.color.setHex(red ? 0xff3a2a : 0x3fe07a); o.sigS.material.color.setHex(red ? 0xff5a3a : 0x3fe07a); o.sigS.material.opacity = red ? .6 + .4 * Math.abs(Math.sin(t * 8)) : .7; }
          if(o.zm) o.zm.userData.anim("ramu", t); if(o.var) o.var.material.opacity = .5 + .5 * Math.abs(Math.sin(t * 16)); }
        else if(k.t === "uzd"){ const cov = s.faze === "debesis" ? 1 : s.faze === "reteja" ? 1 - clamp(s.t / s.d, 0, 1) : 0; o.c = (o.c == null ? cov : o.c + (cov - o.c) * Math.min(1, dt * 5));
          o.dem.material.opacity = .15 + .55 * (1 - o.c); const xm = X((k.a + k.b) / 2);
          o.deb.forEach((d, q) => { d.position.set(xm + Math.sin(t * .6 + q * 1.7) * .9 + (q - 2.5) * .35, .55 + (q % 3) * .45 + Math.sin(t * .8 + q) * .1, .3 - (q % 2) * .7); d.material.opacity = .85 * o.c; }); }
        else if(k.t === "pat"){ const d = s.pauze > 0 ? [s.x - k.w, s.x + k.w] : s.dir > 0 ? [s.x, s.x + k.w] : [s.x - k.w, s.x];
          o.zm.position.set(X(s.x), 0, -1.55); o.zm.rotation.y = s.pauze > 0 ? Math.sin(t * 2.2) * 1.4 - (s.dir > 0 ? 0 : PI) : s.dir > 0 ? -.2 : PI + .2; o.zm.userData.anim(s.pauze > 0 ? "sviecia" : "eina", t);
          o.dem.position.x = X((d[0] + d[1]) / 2); o.dem.scale.x = (d[1] - d[0]) * LEN * 1.2; }
        else if(k.t === "suk"){ const c = X(sukC(k, b.t)); o.dem.position.x = c; o.zm.rotation.y = c < o.xt ? PI + .6 : -.6; o.zm.userData.anim("sviecia", t);
          const ax = o.xt + .2, ay = 3.9, az = -3.9, dx = c - ax, dz = 0 - az, dy = -ay, L = Math.hypot(dx, dy, dz); o.spind.position.set((ax + c) / 2, ay / 2, az / 2); o.spind.scale.set(1, L, 1); o.spind.lookAt(c, 0, 0); o.spind.rotateX(-PI / 2); }
        else if(k.t === "suo"){ const f = s.faze, arti = b.p >= k.a - .03 && b.p <= k.b + .03;
          o.suo.userData.anim(f === "budi" && arti ? "loja" : f === "miega" ? "sedi" : "sedi", t); o.suo.scale.y = f === "miega" ? .72 : 1; o.suo.position.y = f === "miega" ? -.05 : 0;
          o.zzz.visible = f === "miega"; o.zzz.position.y = 1.15 + Math.sin(t * 2) * .08; o.zzz.material.opacity = .6 + .4 * Math.sin(t * 3);
          o.zona.material.opacity = f === "budi" ? .32 : f === "bunda" ? .18 + .14 * Math.abs(Math.sin(t * 10)) : .06; o.kaulas.visible = f === "grauzia"; o.kaulas.rotation.y = t * 3; }
        else if(k.t === "vez"){ if(b.vez && b.vez.id === k.id) o.vg.position.x = X(b.p) - .2; else if(s.naud) o.vg.position.x = X(k.b) - .2; o.vg.position.y = b.vez && b.vez.id === k.id ? Math.abs(Math.sin(t * 9)) * .03 : 0; }
        else if(k.t === "elem"){ o.kn.visible = !s.paimta && !(b.paima && b.paima.id === k.id && b.paima.t > .3); o.kn.rotation.y = t * 1.5; o.kn.position.y = .1 + Math.sin(t * 3) * .03; }
      } }
  };
}
