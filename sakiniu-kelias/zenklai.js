/* Sakinių kelias – atgauti skyrybos ženklai: dideli auksiniai 3D simboliai su tamsiu kontūru. Aukštis apie 2 vienetus, centras (0, 0, 0). */
import { THREE } from "./lipdymas.js";
const PI = Math.PI;
export function kurkZenkla(tipas){
  const g = new THREE.Group(), auks = new THREE.MeshLambertMaterial({ color: 0xffc928, emissive: 0xa35a00, emissiveIntensity: .6 }), kont = new THREE.MeshBasicMaterial({ color: 0x35245f, side: THREE.BackSide });
  const sf = new THREE.SphereGeometry(1, 20, 14), kg = new THREE.CylinderGeometry(.03, .27, .62, 14), br = new THREE.CapsuleGeometry(.2, 1.25, 6, 14);
  const det = (geo, x, y, sx, sy, sz, rz) => { for(const [m, k] of [[auks, 1], [kont, 1]]){ const o = new THREE.Mesh(geo, m); o.position.set(x, y, 0); o.scale.set(sx, sy, sz); o.rotation.z = rz || 0; if(m === kont){ o.scale.multiplyScalar(1.13); o.scale.x += .05; o.scale.z += .05; } g.add(o); } };
  const taskas = (x, y, s) => det(sf, x, y, .34 * s, .34 * s, .3 * s);
  /* kablelis: taškas ir uodegėlė žemyn į kairę; apv – apverstas („ ir “ pora) */
  const kabl = (x, y, s, apv) => { const k = apv ? -1 : 1; taskas(x, y, s); det(kg, x - .19 * s * k, y - .31 * s * k, s, s, .9 * s, apv ? -.55 : PI - .55); };
  if(tipas === "kablelis") kabl(.08, .3, 1.25);
  else if(tipas === "pora"){ kabl(-.6, .25, 1); kabl(.7, .25, 1); }
  else if(tipas === "kabliataskis"){ taskas(.05, .78, 1); kabl(.05, -.25, 1); }
  else if(tipas === "dvitaskis"){ taskas(0, .62, 1.1); taskas(0, -.55, 1.1); }
  else if(tipas === "kabutes"){ kabl(-1.0, -.35, .72); kabl(-.48, -.35, .72); kabl(.5, .55, .72, true); kabl(1.02, .55, .72, true); }
  else det(br, 0, 0, 1, 1, .9, PI / 2);
  return g;
}
