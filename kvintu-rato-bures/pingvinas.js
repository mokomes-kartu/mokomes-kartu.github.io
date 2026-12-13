/* Kvintų rato burės – kapitonas pingvinas (naujas veikėjas). Aukštis ~0,8, kojos ant y = 0, žiūri +z.
   pingvinas(THREE) → Group; g.userData.anim(rezimas, t): idle | vairas | cheer | liudi */
export function pingvinas(THREE){
  const PI = Math.PI, M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75, metalness: 0 }, o || {}));
  const juoda = M("#26304a"), balta = M("#fbfbfd", { roughness: 0.6 }), oranz = M("#ff9a2a", { roughness: 0.6 }), akis = M("#14161f", { roughness: 0.3 }), blizg = M("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.6 });
  const kep = M("#ffffff", { roughness: 0.5 }), kepJ = M("#16304a"), aukso = M("#ffd23f", { metalness: 0.35, roughness: 0.35 }), sal = M("#e5484d"), skr = M("#ff9fb5", { roughness: 0.9 });
  const G = p => { const g = new THREE.Group(); if(p) p.add(g); return g; };
  const S = (r, m, p, x, y, z, sx, sy, sz) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), m); o.position.set(x || 0, y || 0, z || 0); o.scale.set(sx || 1, sy || 1, sz || 1); o.castShadow = true; p.add(o); return o; };
  const root = G(), kunas = G(root);
  /* kūnas ir pilvukas */
  S(0.27, juoda, kunas, 0, 0.3, 0, 1, 1.18, 0.95); S(0.225, balta, kunas, 0, 0.27, 0.1, 0.92, 1.08, 0.75);
  /* galva */
  const galva = G(kunas); galva.position.y = 0.6; S(0.2, juoda, galva, 0, 0, 0, 1, 0.95, 0.95); S(0.155, balta, galva, 0, -0.02, 0.07, 1, 0.9, 0.75);
  for(const s of [-1, 1]){ S(0.04, akis, galva, s * 0.068, 0.025, 0.165, 0.9, 1.1, 0.6); S(0.013, blizg, galva, s * 0.068 + 0.012, 0.045, 0.19); S(0.03, skr, galva, s * 0.11, -0.05, 0.14, 1, 0.6, 0.4); }
  const snap = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 12), oranz); snap.rotation.x = PI / 2; snap.position.set(0, -0.035, 0.22); snap.scale.y = 1; snap.scale.x = 1.25; galva.add(snap);
  /* kapitono kepurė */
  const kp = G(galva); kp.position.set(0, 0.15, -0.01); kp.rotation.x = -0.12;
  { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.08, 24), kep); v.position.y = 0.06; v.castShadow = true; kp.add(v); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.05, 24), kepJ); b.position.y = 0.005; kp.add(b);
    const sn = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.016, 20, 1, false, -PI / 2, PI), kepJ); sn.position.set(0, -0.015, 0.1); sn.rotation.x = 0.12; kp.add(sn);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), aukso); e.position.set(0, 0.03, 0.17); kp.add(e); }
  /* šalikas */
  { const t = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 24), sal); t.rotation.x = PI / 2; t.position.y = 0.47; t.scale.set(1, 0.95, 1); kunas.add(t); const g = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.15, 0.03), sal); g.position.set(0.08, 0.39, 0.16); g.rotation.z = 0.25; kunas.add(g); }
  /* sparneliai */
  const sparnai = [-1, 1].map(s => { const piv = G(kunas); piv.position.set(s * 0.24, 0.44, 0); const w = S(0.07, juoda, piv, s * 0.02, -0.15, 0, 0.55, 2.4, 1.1); w.rotation.z = s * 0.12; return { piv, s }; });
  /* kojytės */
  const kojos = [-1, 1].map(s => S(0.06, oranz, root, s * 0.1, 0.02, 0.06, 1.1, 0.4, 1.7));
  root.userData.rig = { kunas, galva, sparnai, kojos };
  root.userData.anim = (rez, t) => {
    let y = 0, gz = 0, gx = 0, gy = Math.sin(t * 0.7) * 0.15, kz = Math.sin(t * 1.6) * 0.04;
    const sp = sparnai;
    if(rez === "cheer"){ const h = Math.abs(Math.sin(t * 7)); y = h * 0.14; kz = 0; sp.forEach(w => { w.piv.rotation.z = w.s * (2.2 + Math.sin(t * 14) * 0.35); w.piv.rotation.x = 0; }); gx = -0.15; }
    else if(rez === "vairas"){ sp.forEach(w => { w.piv.rotation.z = w.s * 0.35; w.piv.rotation.x = -1.2 + Math.sin(t * 2.2 + w.s) * 0.12; }); gy = Math.sin(t * 0.9) * 0.2; }
    else if(rez === "liudi" || rez === "gnaw"){ sp.forEach(w => { w.piv.rotation.z = w.s * 0.05; w.piv.rotation.x = 0.1; }); gx = 0.35; gy = Math.sin(t * 7) * 0.25; kz = 0; }
    else { sp.forEach(w => { w.piv.rotation.z = w.s * (0.18 + Math.sin(t * 2 + w.s) * 0.06); w.piv.rotation.x = 0; }); }
    kunas.position.y = y; kunas.rotation.z = kz; galva.rotation.set(gx, gy, gz);
  };
  return root;
}
