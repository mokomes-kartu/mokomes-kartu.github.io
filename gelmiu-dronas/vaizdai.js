/* Gelmių dronas – piešiniai. Viskas nupiešta (Fable): modeliai.js – dronas, laivas su operatore, grandinė, kapsulė; vietos/v0–v5.js – šešios vietos;
   pavojai.js – pavojų juostos; radiniai.js – kolekcijos radiniai, žymės, signalas.
   Scena (scena.js) iš čia ima tik objektus ir jų kadrų funkcijas; vietą, judėjimą ir žaidimo būsenas valdo pati.
   Visos funkcijos grąžina { g: THREE.Object3D, atnaujink?(t, dt, ...) }.

   kurkDrona()          – dronas, centras ties (0,0,0), žiūri į +x; atnaujink(t, dt, b): b = { po: ar po vandeniu, greitis 0–1, kryptis −1…1 }
   kurkLaiva()          – tyrimų laivas su operatoriumi; vandens linija y = 0; aikst: drono aikštelė denyje (vietinės koord.);
                          operatorius(busena): 'ramus' | 'dziaugiasi' | 'galvoja' | 'mojuoja'
   kurkGrandine()       – matavimo grandinė (stiebas virš vandens, plūdė ties 0, grandinė iki dugno su inkaru) ties x = 0, z = 0;
                          padalų brūkšnius ir skaičius piešia scena
   kurkVieta(i)         – 6 vietos (0 uostas, 1 rifas, 2 ledai, 3 vulkanas, 4 gelmių dugnas, 5 nuskendęs laivas):
                          { g, atnaujink(t, dt), laivas: { x, z } | null, tinklas: { x, y, z }, grandine: bool,
                            dangus: [viršus, horizontas], vanduo: [paviršius, gelmė], pavojus(n) → 'vejas' | 'banga' | 'srove' | 'meduzos' | 'karstis' | 'ledas' }
   kurkZyme(k)          – 'fish' | 'gull' | 'anchor' | 'balloon' | 'plude'
   kurkSignala()        – signalas (taikinys), pulsuoja
   kurkPavoju(tipas)    – pavojaus juosta (centras 0; plotis x nuo −2.6 iki 5.6, aukštis ~0.9)
   kurkKapsule()        – radinių kapsulė dugne (lygio tikslas); atnaujink(t, dt, k): k – švytėjimas 0–1
   kurkRadini(i)        – kolekcijos radinys 0–9 (žr. tekstai finds) */
import { kurkUosta } from "./vietos/v0.js";
import { kurkRifa } from "./vietos/v1.js";
import { kurkLedus } from "./vietos/v2.js";
import { kurkVulkana } from "./vietos/v3.js";
import { kurkGelme } from "./vietos/v4.js";
import { kurkLaivoVieta } from "./vietos/v5.js";
export { kurkRadini, kurkZyme, kurkSignala } from "./radiniai.js";
export { kurkPavoju } from "./pavojai.js";
export { kurkDrona, kurkLaiva, kurkGrandine, kurkKapsule } from "./modeliai.js";

const VIETOS = [kurkUosta, kurkRifa, kurkLedus, kurkVulkana, kurkGelme, kurkLaivoVieta];
export function kurkVieta(i){ return VIETOS[i](); }
