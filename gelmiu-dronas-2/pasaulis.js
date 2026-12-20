/* Gelmių dronas – pasaulio matmenys, bendri scenai (scena.js) ir piešiniams (vaizdai.js).
   Skaičių tiesė vertikali: 1 padala = 1 vienetas, jūros lygis y = 0, grandinė stovi ties x = 0, z = 0.
   Kamera tiesės režime visada jūros lygio aukštyje (y = 0), todėl vandens paviršius ekrane – tiesi horizonto linija. */
export const RMAX = 12;            /* didžiausia padala, kurią gali rodyti skalė (užduotyse – 10 arba 12) */
export const VIRSUS = 13.6;        /* matomo dangaus viršus */
export const DUGNAS = -13.4;       /* jūros dugnas (žemiau padalos −12) */
export const DX = 1.35, DZ = 0.45; /* drono vieta prie grandinės (dešinėje, truputį arčiau kameros) */
export const MX = 3.1;             /* žymių (žuvis, žuvėdra, plūdės su skaičiais) stulpelis */
export const TU = 1;               /* koordinačių plokštumos langelio dydis */
export const KABO = 1.15;          /* kiek virš dugno dronas kybo plokštumos režime */
export const STIKLAS = 7;          /* „akvariumo stiklo“ plokštuma: viskas, kas po vandeniu ir už jos, nuspalvinama vandens atspalviu */
