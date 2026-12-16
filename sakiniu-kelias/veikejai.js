/* Sakinių kelias – veikėjai: ūdrytė Ūla (kelių meistrė su šalmu ir liemene) ir Lapė Painiava (su kauke ir ženklų maišu).
   Abu „žiūri“ +x kryptimi, stovi ant y = 0. Animacija: obj.userData.anim(busena, t, o). */
import { THREE, lerp, clamp } from "./lipdymas.js";
const MAT = new Map(), M = c => { let m = MAT.get(c); if(!m){ m = new THREE.MeshLambertMaterial({ color: c }); MAT.set(c, m); } return m; };
const SF = new THREE.SphereGeometry(1, 20, 14), CL = (rb, rt, h, seg) => new THREE.CylinderGeometry(rt, rb, h, seg || 12).translate(0, h / 2, 0);
function d(geo, col, tev, x, y, z, sx, sy, sz){ const m = new THREE.Mesh(geo, typeof col === "number" ? M(col) : col); m.position.set(x || 0, y || 0, z || 0); if(sx != null) m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); m.castShadow = true; tev.add(m); return m; }
const gr = (tev, x, y, z) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); tev.add(g); return g; };
const PI = Math.PI, JUO = 0x1c1a1a;

/* ====================================================  Ūla  ==================================================== */
export function kurkUla(){
  const G = new THREE.Group(), R = gr(G), RUD = 0x9a6440, TAM = 0x5f3b26, KREM = 0xf7e6c9, OR = 0xff7a1a, GEL = 0xffd132;
  const kun = gr(R, 0, .2, 0);
  d(SF, RUD, kun, 0, .2, 0, .17, .24, .18); d(SF, KREM, kun, .075, .18, 0, .115, .17, .13);
  const lm = new THREE.MeshLambertMaterial({ color: OR, side: THREE.DoubleSide }), jm = new THREE.MeshLambertMaterial({ color: 0xfff6b8, side: THREE.DoubleSide, emissive: 0x6a6020 });
  d(new THREE.CylinderGeometry(.163, .193, .21, 18, 1, true, PI / 2 + .6, PI * 2 - 1.2), lm, kun, 0, .215, 0, 1, 1, 1.06);
  d(new THREE.CylinderGeometry(.187, .196, .04, 18, 1, true, PI / 2 + .6, PI * 2 - 1.2), jm, kun, 0, .165, 0, 1, 1, 1.06);
  /* galva */
  const gal = gr(kun, .02, .455, 0);
  d(SF, RUD, gal, 0, .15, 0, .185, .17, .19); d(SF, KREM, gal, .125, .105, 0, .1, .075, .115); d(SF, TAM, gal, .212, .14, 0, .034, .027, .045);
  const akys = [], blizg = [];
  for(const s of [-1, 1]){ akys.push(d(SF, JUO, gal, .157, .168, s * .086, .026, .038, .034)); blizg.push(d(SF, 0xffffff, gal, .181, .182, s * .078, .0105)); blizg[blizg.length - 1].castShadow = false;
    d(SF, RUD, gal, -.01, .2, s * .186, .05, .05, .03); d(SF, 0xe9a48a, gal, .004, .2, s * .199, .028, .03, .02);
    for(const k of [-1, 1]){ const u = d(CL(.005, .003, .13, 4), 0xfffaf0, gal, .15, .1 + k * .012, s * .09); u.rotation.x = s * (PI / 2 + k * .22); u.rotation.z = -.25; u.castShadow = false; }
    d(SF, 0xf3b9a0, gal, .12, .118, s * .112, .03, .022, .02).castShadow = false; }
  const burna = d(new THREE.TorusGeometry(.034, .0075, 6, 10, PI), TAM, gal, .219, .092, 0); burna.rotation.set(0, PI / 2, PI); burna.castShadow = false;
  const burnaA = d(SF, 0x7a2a2a, gal, .2, .07, 0, .032, .036, .04); burnaA.visible = false;
  const salm = gr(gal, 0, .232, 0);
  d(new THREE.SphereGeometry(.2, 20, 10, 0, PI * 2, 0, PI / 2), GEL, salm, 0, 0, 0, 1, .86, 1.02); d(CL(.216, .216, .022, 20), GEL, salm, 0, -.008, 0); d(CL(.15, .15, .02, 16), GEL, salm, .11, -.012, 0, 1, 1, .92);
  d(new THREE.BoxGeometry(.3, .03, .05), 0xf0a81e, salm, -.02, .162, 0).rotation.z = 0; d(CL(.035, .035, .03, 10), 0x55585f, salm, .2, .06, 0).rotation.z = -PI / 2;
  d(SF, new THREE.MeshBasicMaterial({ color: 0xfffbe0 }), salm, .232, .06, 0, .026).castShadow = false;
  /* rankos, kojos, uodega */
  const rank = [], koj = [];
  for(const s of [-1, 1]){ const r = gr(kun, .02, .36, s * .168); d(new THREE.CapsuleGeometry(.042, .14, 4, 10), RUD, r, 0, -.105, 0); d(SF, TAM, r, 0, -.215, 0, .05); rank.push(r);
    const k = gr(kun, 0, .03, s * .088); d(new THREE.CapsuleGeometry(.056, .06, 4, 10), RUD, k, 0, -.075, 0); d(SF, TAM, k, .04, -.168, 0, .09, .04, .062); koj.push(k); }
  const uod = gr(kun, -.12, .07, 0), TZ = PI / 2 + .5; uod.rotation.z = TZ; d(CL(.085, .06, .23, 10), RUD, uod, 0, 0, 0);
  const uod2 = gr(uod, 0, .22, 0); d(CL(.06, .012, .27, 10), RUD, uod2, 0, 0, 0); d(SF, RUD, uod2, 0, 0, 0, .06);
  const K = 1.0; G.scale.setScalar(K); G.userData.K = K;
  let mirk = 0;
  G.userData.anim = (b, t, o) => {
    o = o || {}; R.position.set(0, 0, 0); R.rotation.set(0, 0, 0); gal.rotation.set(0, 0, 0); salm.rotation.set(0, 0, 0); kun.rotation.set(0, 0, 0);
    for(const r of rank){ r.rotation.set(0, 0, 0); r.scale.y = 1; } for(const k of koj) k.rotation.set(0, 0, 0);
    uod.rotation.set(0, Math.sin(t * 1.7) * .22, TZ + Math.sin(t * 2.1) * .06); uod2.rotation.z = -.25 + Math.sin(t * 2.1 + 1) * .1;
    burna.rotation.z = PI; burna.visible = true; burnaA.visible = false;
    mirk = (t * .31) % 1 > .965 ? .12 : 1; let aky = mirk, akd = 1;
    const prie = (hx, hy) => { const dx = hx - .02, dy = hy - (.56 + R.position.y), l = Math.hypot(dx, dy), a = Math.atan2(dx, -dy); for(const r of rank){ r.rotation.z = a; r.scale.y = clamp(l / .225, .7, 1.5); } };
    if(b === "vairuoja" || b === "laukia"){
      const hy = o.hy == null ? .46 : o.hy, hx = o.hx == null ? .26 : o.hx, hy0 = o.hy0 == null ? .46 : o.hy0;
      R.position.y = (hy - hy0) * .3; R.rotation.z = (hy - hy0) * .45; gal.rotation.z = -R.rotation.z * .7; prie(hx, hy);
      if(b === "laukia"){ const k = o.k || 0; gal.rotation.y = Math.sin(t * .8) * .45 * (1 - k) - .25; gal.rotation.z += Math.sin(t * 1.3) * .05;
        if(k > .7){ R.position.x = Math.sin(t * 47) * .006; akd = 1.18; burna.rotation.z = 0; uod.rotation.y = Math.sin(t * 9) * .3; } }
      else { uod.rotation.y = Math.sin(t * 5) * .15; }
    } else if(b === "dziaugiasi"){
      const s = Math.abs(Math.sin(t * 7.5)); R.position.y = s * .2; R.rotation.y = Math.sin(t * 3.7) * .5 - .5; gal.rotation.z = .22; burna.visible = false; burnaA.visible = true; aky = .45;
      rank[0].rotation.x = 2.5 + Math.sin(t * 15) * .3; rank[1].rotation.x = -2.5 - Math.sin(t * 15 + 1) * .3; uod.rotation.y = Math.sin(t * 15) * .5;
      koj[0].rotation.z = s * .5; koj[1].rotation.z = -s * .3;
    } else if(b === "liudi"){
      R.rotation.z = -.1; R.rotation.x = Math.sin(t * 1.4) * .03; gal.rotation.z = -.42; gal.rotation.y = -.35; salm.rotation.z = -.2; salm.position.x = .02; burna.rotation.z = 0; aky = .55;
      rank[0].rotation.z = .25; rank[1].rotation.z = .25; uod.rotation.z = TZ + .3; uod.rotation.y = 0;
    }
    if(b !== "liudi") salm.position.x = 0;
    for(const a of akys){ a.scale.y = .038 * aky * akd; a.scale.x = .026 * akd; } for(const q of blizg) q.visible = aky > .5;
  };
  return G;
}

/* ====================================================  Lapė Painiava  ==================================================== */
export function kurkLape(){
  const G = new THREE.Group(), R = gr(G), OR = 0xee7a26, BAL = 0xfff3e2, TAM = 0x47291e, VIOL = 0x4c3582, MAIS = 0xcdb98c;
  const kun = gr(R, 0, .24, 0);
  d(SF, OR, kun, 0, .2, 0, .16, .23, .165); d(SF, BAL, kun, .075, .2, 0, .105, .16, .12);
  const gal = gr(kun, .03, .44, 0);
  d(SF, OR, gal, 0, .14, 0, .18, .165, .185);
  const sn = d(CL(.098, .03, .21, 12), OR, gal, .1, .118, 0, 1, 1, 1); sn.rotation.z = -PI / 2;
  const sn2 = d(CL(.092, .028, .2, 12), BAL, gal, .1, .092, 0, 1, 1, .96); sn2.rotation.z = -PI / 2;
  d(SF, JUO, gal, .31, .112, 0, .033, .03, .036);
  const ausys = [], akys = [], vyzd = [], vokai = [];
  for(const s of [-1, 1]){
    const sk = d(CL(.075, 0, .15, 8), BAL, gal, .0, .075, s * .13); sk.rotation.x = s * 1.95; sk.scale.set(1, 1, .6);
    const a = gr(gal, -.03, .255, s * .105); a.rotation.x = s * .22; d(CL(.078, 0, .2, 8), OR, a, 0, 0, 0); d(CL(.045, 0, .115, 8), TAM, a, 0, .087, 0, 1.02); d(CL(.045, 0, .13, 8), 0xf7c9b0, a, .03, .0, 0, 1, 1, .8); ausys.push(a);
    akys.push(d(SF, 0xfff6c8, gal, .153, .172, s * .08, .028, .04, .036)); vyzd.push(d(SF, JUO, gal, .177, .168, s * .076, .012, .03, .014));
    const v = d(new THREE.BoxGeometry(.03, .016, .085), TAM, gal, .176, .218, s * .078); v.rotation.x = -s * .42; v.rotation.z = -.15; vokai.push(v);
  }
  d(new THREE.CylinderGeometry(.183, .189, .085, 20, 1, true), new THREE.MeshLambertMaterial({ color: VIOL, side: THREE.DoubleSide }), gal, 0, .165, 0, 1, 1, 1.03);
  const kn = d(SF, VIOL, gal, -.185, .165, 0, .035); for(const s of [-1, 1]){ const j = d(new THREE.BoxGeometry(.13, .012, .04), VIOL, gal, -.24, .15, s * .03); j.rotation.z = .5 * s + .3; j.rotation.y = s * .3; }
  const burnaA = d(SF, 0x7a2222, gal, .19, .072, 0, .07, .03, .05); burnaA.visible = false; const liez = d(SF, 0xf08a9a, gal, .2, .058, 0, .05, .014, .03); liez.visible = false;
  const rank = [], koj = [];
  for(const s of [-1, 1]){ const r = gr(kun, .02, .35, s * .16); d(new THREE.CapsuleGeometry(.04, .12, 4, 10), OR, r, 0, -.09, 0); d(SF, TAM, r, 0, -.2, 0, .05); rank.push(r);
    const k = gr(kun, 0, .03, s * .08); d(new THREE.CapsuleGeometry(.05, .08, 4, 10), OR, k, 0, -.08, 0); d(new THREE.CapsuleGeometry(.047, .05, 4, 10), TAM, k, 0, -.155, 0); d(SF, TAM, k, .04, -.205, 0, .09, .04, .06); koj.push(k); }
  const uod = gr(kun, -.12, .1, 0), TZ = PI / 2 - .35; uod.rotation.z = TZ; d(CL(.05, .1, .2, 10), OR, uod, 0, 0, 0);
  const uod2 = gr(uod, 0, .19, 0); d(SF, OR, uod2, 0, .1, 0, .12, .16, .12); d(CL(.105, 0, .2, 10), BAL, uod2, 0, .17, 0);
  /* maišas su pavogtais ženklais */
  const mais = gr(kun, -.2, .27, 0); d(SF, MAIS, mais, 0, 0, 0, .15, .17, .15); d(CL(.06, .045, .07, 8), MAIS, mais, 0, .15, 0); d(CL(.07, .03, .05, 8), 0xb19a6c, mais, 0, .21, 0); d(new THREE.BoxGeometry(.08, .08, .01), 0x8a9a6a, mais, -.05, -.02, .145).rotation.y = -.3;
  const dirz = d(new THREE.BoxGeometry(.3, .025, .03), 0x7a5a3a, mais, .12, .12, .1); dirz.rotation.z = .5; dirz.rotation.y = -.4;
  const auks = new THREE.MeshLambertMaterial({ color: 0xffc928, emissive: 0x9a5a00 }); const kab = gr(mais, .03, .27, .02); d(SF, auks, kab, 0, 0, 0, .042); const kk = d(CL(.036, .004, .09, 8), auks, kab, -.012, -.025, 0); kk.rotation.z = PI - .5; kab.rotation.z = -.2;
  const zv = []; const zm = new THREE.MeshBasicMaterial({ color: 0xffd23f }); for(let i = 0; i < 3; i++){ const z = d(new THREE.OctahedronGeometry(.04), zm, gal, 0, .42, 0); z.castShadow = false; z.visible = false; zv.push(z); }
  const K = 1.08; G.scale.setScalar(K); G.userData.K = K;
  G.userData.maisas = out => mais.getWorldPosition(out);
  G.userData.anim = (b, t, o) => {
    o = o || {}; R.position.set(0, 0, 0); R.rotation.set(0, 0, 0); gal.rotation.set(0, 0, 0); mais.position.set(-.2, .27, 0); mais.rotation.set(0, 0, 0);
    for(const r of rank) r.rotation.set(0, 0, 0); for(const k of koj) k.rotation.set(0, 0, 0);
    ausys[0].rotation.x = -.22; ausys[1].rotation.x = .22; uod.rotation.set(0, Math.sin(t * 2.3) * .3, TZ + Math.sin(t * 1.9) * .08); uod2.rotation.z = .3;
    burnaA.visible = liez.visible = false; for(const z of zv) z.visible = false; let aky = (t * .27 + .4) % 1 > .96 ? .15 : 1, vx = 0, vz = Math.sin(t * 1.9) * .01;
    if(b === "slepiasi"){
      R.rotation.z = -.28; gal.rotation.z = .2; rank[0].rotation.z = 1.25; rank[1].rotation.z = 1.25; gal.rotation.y = Math.sin(t * 1.3) * .25; ausys[0].rotation.z = Math.max(0, Math.sin(t * 7)) * .12; uod.rotation.y = Math.sin(t * 4) * .5;
    } else if(b === "juokiasi"){
      const s = Math.abs(Math.sin(t * 11)); R.position.y = s * .05; R.rotation.z = .2; gal.rotation.z = .28 + Math.sin(t * 22) * .05; gal.rotation.y = o.atgal ? 2.3 : -.3; burnaA.visible = liez.visible = true; aky = .22;
      rank[0].rotation.z = 1.55 + Math.sin(t * 11) * .12; rank[1].rotation.z = .8; rank[1].rotation.x = -.5; uod.rotation.y = Math.sin(t * 10) * .6; mais.position.y = .27 + s * .02;
    } else if(b === "bega"){
      const p = t * 17, s = Math.abs(Math.sin(p)); R.position.y = s * .06; R.rotation.z = -.36; gal.rotation.z = .3;
      koj[0].rotation.z = Math.sin(p) * 1.05; koj[1].rotation.z = -Math.sin(p) * 1.05; rank[0].rotation.z = -Math.sin(p) * .9; rank[1].rotation.z = Math.sin(p) * .9;
      uod.rotation.z = TZ + .75 + Math.sin(p) * .08; uod.rotation.y = Math.sin(p * .5) * .2; uod2.rotation.z = .1; mais.position.y = .27 + s * .035; mais.rotation.z = Math.sin(p) * .12;
      const atg = o.atgal ? 1 : clamp(Math.sin(t * .9) * 4 - 2.6, 0, 1); gal.rotation.y = atg * 2.2; if(o.atgal){ burnaA.visible = true; aky = .3; }
    } else if(b === "pagauta"){
      R.position.y = -.14; R.rotation.z = .16; koj[0].rotation.z = 1.35; koj[1].rotation.z = 1.5; koj[0].rotation.x = -.25; koj[1].rotation.x = .25; rank[0].rotation.x = .5; rank[1].rotation.x = -.5; rank[0].rotation.z = .3; rank[1].rotation.z = .3;
      gal.rotation.x = Math.sin(t * 3) * .22; gal.rotation.y = Math.cos(t * 3) * .22 - .5; ausys[0].rotation.x = -1.0; ausys[1].rotation.x = 1.0; uod.rotation.z = TZ + .95; uod.rotation.y = .5; burnaA.visible = true;
      vx = Math.cos(t * 7) * .01; vz = Math.sin(t * 7) * .012; mais.position.set(-.3, .1, .22); mais.rotation.z = 1.1;
      zv.forEach((z, i) => { const a = t * 4 + i * 2.094; z.visible = true; z.position.set(Math.cos(a) * .2, .42 + Math.sin(a * 1.7) * .015, Math.sin(a) * .2); z.rotation.y = t * 5; });
    }
    akys.forEach((a, i) => { a.scale.y = .04 * aky; }); vyzd.forEach((v, i) => { const s = i ? 1 : -1; v.visible = aky > .4; v.position.set(.177, .168 + vx, s * .076 + vz); });
    vokai.forEach((v, i) => { v.position.y = b === "pagauta" ? .232 : .218; });
  };
  return G;
}
