/* 4 aukštas „Graužimo grandinės“ – kambariai (greita patikra: node t4.js <nr.>; visų – node pick.js).
   decoys: [[tipas, nr.]] – „spąstai“: šio daikto graužti nereikia, bet jis būtinas kaip šešėlis (be jo kambarys neįveikiamas).
   traps: [[tipas, nr.]] – „spąstai“: šio veiksmo daryti nereikia, o jį padarius kambarys tampa neįveikiamas (pvz., maišas užtveria kelią).
   2026-11-28 perdaryta: kiekviename kambaryje ≥ 6 veiksmai ar ridenimai, keli susiję daiktai, klaidingi ėjimai, o antroje pusėje vis dar reikia šešėlių. */
const rad = d => d * Math.PI / 180;
const SIDE = (z, cone, extra) => Object.assign({ x: -4, z, h: 2.8, a: 0, reach: 6, cone }, extra || {}), SIDE_R = (z, cone, extra) => Object.assign({ x: 4, z, h: 2.8, a: Math.PI, reach: 6, cone }, extra || {});
const OVER = (x, z, cone, h, extra) => Object.assign({ x, z, h: h || 3.2, a: 0, reach: 0.01, cone }, extra || {});
const SPD = s => 2 * Math.PI / (Math.round(s / (0.25 / 3.4 / 2)) * (0.25 / 3.4 / 2));   /* sukimosi greitis, kad periodas būtų sveikas pustakčių skaičius */
const AIM = (x, z, h, tx, tz, cone, extra) => Object.assign({ x, z, h, a: Math.atan2(tz - z, tx - x), reach: Math.hypot(tx - x, tz - z), cone }, extra || {});
module.exports = [
  /* 4-1 Trys sūriai – viena tvarka (rasta paieška arena4.js): apačioje ankšta arena. Žema lempa rytuose uždengta sūriu – jį graužti reikia,
     nes tik pro ten išeinama, bet tik paskutinį, kai dėžė jau beveik ant mygtuko (anksčiau – šviesa užlieja areną). Kiti du sūriai užtveria dėžės kelią.
     Dėžė ant mygtuko užgesina didžiąją lempą; viršuje – įstriža lempa iš kampo ir dėžių šešėliai. 7 veiksmai, 10 klaidingų ėjimų. */
  { map: [
    ".........",
    "...T.....",
    ".........",
    "....#....",
    ".........",
    ".........",
    "........T",
    "#........",
    "......#..",
    ".........",
    ".........",
    "XXXXXXXgg",
    "....S..S.",
    "..XSB.M..",
    "....X...."],
    lamps: [OVER(0, -1, 1.05, 3.4), { x: 4, z: 5, h: 0.9, a: Math.PI, reach: 6, cone: 0.35 }, { x: -4, z: -7, h: 2.2, a: 1.1071, reach: 6.7082, cone: 0.6 }], buttons: [[7, 14, [0]]] },
  /* 4-2 Riedantis sūrio ratas (rasta paieška arena4.js): ratas rieda, kol atsitrenkia. Jį reikia sustabdyti ant mygtuko (užgęsta didžioji lempa):
     6 ridenimai, kiekvienas kitas ridenimas – vienintelis teisingas. Viršuje – žemyn šviečianti durų lempa, dėžių šešėliai ir šluojantis prožektorius (reikia palaukti). */
  { map: [
    ".........",
    "T........",
    ".........",
    ".........",
    ".........",
    ".........",
    "....#.#..",
    ".........",
    ".........",
    "XXXXggXXX",
    ".X.X.....",
    "......X.X",
    ".X.......",
    "..W.X..X.",
    "........M"],
    lamps: [OVER(0, -3, 1.05, 3.4), { x: 4, z: 6, h: 0.9, a: Math.PI, reach: 6, cone: 0.5 }, { x: 0, z: -6, h: 2, a: rad(90), reach: 4, cone: 0.65 }, SIDE(-3, 0.5, { sw: [0.6, SPD(8)] })], buttons: [[4, 12, [0]]] },
  /* 4-3 Maišas – tiltas ar užtvara (rasta paieška arena4.js): apačioje arena, žema lempa vakaruose šviečia išilgai apatinės eilės.
     Vienas maišas nukrenta prieš pat lempą ir ją uždengia (bet tik tada, kai dėžė jau pastumta į reikiamą vietą), kitas nukrenta ant dėžės kelio ir jį užtveria.
     Dėžė ant mygtuko užgesina didžiąją lempą; viršuje – įstriža lempa iš kampo ir dėžių šešėliai. */
  { map: [
    ".........",
    ".........",
    "T.....#..",
    ".........",
    ".........",
    ".........",
    "..#......",
    ".....#...",
    ".........",
    ".........",
    "XXXXXXXgg",
    "..M..B...",
    "........T",
    ".....X...",
    "..X...X.."],
    lamps: [OVER(0, -2, 1.05, 3.4), { x: -4, z: 7, h: 1.2, a: 0, reach: 6, cone: 0.35 }, { x: -4, z: -7, h: 2.6, a: rad(45), reach: 8.4853, cone: 0.6 }], buttons: [[1, 13, [0]]], ropes: [[8, 12, 1, 14], [2, 12, 4, 13]], traps: [["rope", 1]] },
  /* 4-4 Kabelis ar mygtukas? (rasta paieška arena4.js): apačioje arena. Du kabeliai: vienas – didžiosios lempos, kitas – žemos arenos lempos;
     durų lempą užgesina tik dėžė ant mygtuko. Dėžės kelią užtveria sūris ir sienos, todėl tvarka svarbi: 12 veiksmų, 9 klaidingi ėjimai.
     Viršuje – įstriža lempa iš kampo, dėžių šešėliai ir šluojantis prožektorius. */
  { map: [
    ".........",
    ".........",
    ".........",
    "........T",
    ".........",
    ".........",
    ".........",
    ".....#...",
    "..#......",
    ".........",
    "ggXXXXXXX",
    "..X......",
    "......B..",
    ".X.M.S...",
    "......X.."],
    lamps: [OVER(0, -2, 1.05, 3.4), { x: 4, z: 5, h: 1.2, a: Math.PI, reach: 6, cone: 0.35 }, OVER(0, -6, 1.0, 3.2), AIM(4, -7, 2.2, -1, -3, 0.7), SIDE(-1, 0.5, { sw: [0.6, SPD(8)] })], buttons: [[0, 11, [2]]], cables: [[3, 14, 0], [3, 12, 1]] },
  /* 4-5 Švyturio sala (finalas): virš suolų salos sukasi švyturys (6 s ratas, prieš pelytės ėjimo kryptį). Koridoriaus įėjimą užstoja dėžė –
     ją reikia stumti koridoriumi aukštyn ir slėptis už jos, kai artėja šviesa. Durys užkimštos sūriu, o graužimo vietą nuolat šviečia žema rytų lempa:
     ją uždengia tik teisingas maišas. Kitas maišas nukrenta į siauriausią koridoriaus vietą ir jį užtveria (spąstai). */
  { map: [
    "T..=.=..T",
    "...=S=...",
    ".........",
    ".........",
    "..=======",
    ".========",
    "..=======",
    "..=======",
    "..=======",
    "..=======",
    "..=======",
    "..=======",
    ".........",
    "=B=======",
    "M........"],
    lamps: [{ x: 0, z: 0, h: 3.0, a: 0, reach: 3, cone: 1.0, rot: -SPD(6) }, { x: 4, z: -5, h: 1.0, a: Math.PI, reach: 6, cone: 0.25 }], ropes: [[5, 14, 6, 2], [2, 14, 0, 5]], traps: [["rope", 1]] },
];
