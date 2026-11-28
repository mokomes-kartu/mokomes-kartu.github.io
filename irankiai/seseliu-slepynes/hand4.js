/* 4 aukštas „Graužimo grandinės“ – ranka sudėlioti kambariai (tikrinami check.js su parametru 4).
   decoys: [[tipas, nr.]] – „spąstai“: šio daikto graužti nereikia, bet jis būtinas kaip šešėlis (be jo kambarys neįveikiamas).
   traps: [[tipas, nr.]] – „spąstai“: šio veiksmo daryti nereikia, o jį padarius kambarys tampa neįveikiamas (pvz., maišas užtveria kelią). */
const rad = d => d * Math.PI / 180;
const SIDE = (z, cone, extra) => Object.assign({ x: -4, z, h: 2.8, a: 0, reach: 6, cone }, extra || {}), SIDE_R = (z, cone, extra) => Object.assign({ x: 4, z, h: 2.8, a: Math.PI, reach: 6, cone }, extra || {});
const OVER = (x, z, cone, h, extra) => Object.assign({ x, z, h: h || 3.2, a: 0, reach: 0.01, cone }, extra || {});
const SPD = s => 2 * Math.PI / (Math.round(s / (0.25 / 3.4 / 2)) * (0.25 / 3.4 / 2));   /* sukimosi greitis, kad periodas būtų sveikas pustakčių skaičius */
const AIM = (x, z, h, tx, tz, cone, extra) => Object.assign({ x, z, h, a: Math.atan2(tz - z, tx - x), reach: Math.hypot(tx - x, tz - z), cone }, extra || {});
module.exports = [
  /* 4-1 Kurį sūrį graužti? Du sūrio kamščiai: vidurinis sienoje (už jo – nišoje matoma žema lempa) ir šoninis rytinėje sienelėje.
     Išgraužus vidurinį, lempos šviesa per plyšį krinta tiesiai ant vietos, iš kurios graužiamas šoninis – jo nebeišgrauši. Graužti reikia šoninį, o vidurinis lieka skydu. */
  { map: [
    ".........",
    "........T",
    ".........",
    "......#..",
    "...XXX...",
    "...X.X...",
    "...X.X...",
    "XXXXSXXX.",
    ".....X...",
    ".....X...",
    ".....X...",
    ".....X...",
    ".....S...",
    "T....X...",
    "M....X..."],
    lamps: [AIM(0, -2, 1.3, 0, 0.5, 1.25), OVER(1, -4, 0.8, 3.2)], decoys: [["cheese", 0]] },
  /* 4-2 Maišas ir kabelis: žema lempa vidury kambario šviečia per visą plotį; kabelis (išjungia ją) – šviesoje.
     Nugraužus virvę, maišas nukrenta tarp lempos ir kabelio – jo šešėlis tampa takeliu iki kabelio. */
  { map: [
    ".........",
    "..#T.....",
    ".........",
    "..#......",
    ".........",
    ".........",
    ".........",
    ".........",
    ".........",
    ".........",
    ".........",
    ".........",
    "........T",
    ".........",
    "....M...."],
    lamps: [OVER(0, -1, 1.2, 2.4), SIDE(-5, 0.55)], ropes: [[1, 12, 4, 8]], cables: [[4, 9, 0]] },
  /* 4-3 Graužk, kol nemato: koridorius tarp sienos ir stalo (veidrodinis 3-8), bet dėžė tik viena. Prožektorius nuo stalo šluoja koridorių;
     kabelis, išjungiantis prožektorių, – koridoriuje. Graužti (1 s) reikia tada, kai spindulys nusisuka (laukiama už dėžės); paskui dėže prisidengti nuo durų lempos. */
  { map: [
    ".........",
    ".........",
    ".........",
    "T.X..====",
    "..X..====",
    "..X..====",
    "..X..====",
    "..X..====",
    "..X..====",
    "..X..====",
    "..X..====",
    "XXXXBXXXX",
    "....g....",
    "........T",
    "........M"],
    lamps: [SIDE_R(-1, 0.55, { h: 4.5, sw: [-0.7, 2 * Math.PI / 12.5] }), { x: 0, z: -6, h: 2.0, a: rad(90), reach: 7, cone: 0.6 }], cables: [[3, 8, 0]] },
  /* 4-4 Trijų grandžių grandinė: sūris užkimšęs tunelį su dėže → dėžė ant mygtuko (užgęsta didžioji lempa) → virvė → maišas nukrenta prieš žemą lempą
     viršutiniame koridoriuje, ir jo šešėlis nusidriekia iki durų. */
  { map: [
    ".........",
    ".........",
    ".XXXXXXXX",
    ".........",
    "T........",
    ".........",
    ".........",
    ".........",
    ".........",
    ".........",
    "XXXXXXX..",
    "..B..S...",
    "XXXXXX...",
    "T........",
    "........M"],
    lamps: [OVER(0, -1, 1.05, 3.4), SIDE_R(-6, 0.6, { h: 1.2, reach: 4 })], buttons: [[0, 11, [0]]], ropes: [[7, 4, 7, 1]] },
  /* 4-5 Švyturys ir du maišai: vidury kambario sukasi švyturys; kelias – aplink jį (pietinis koridorius ir rytinis takas).
     Maišas, nukritęs prie pat švyturio, meta šešėlį į koridorių – ten galima palaukti, kol spindulys praeis. Kitas maišas nukrenta ant rytinio tako ir jį užtveria. */
  { map: [
    ".........",
    "T........",
    ".........",
    ".........",
    "XXXXXXXX.",
    "========.",
    "========.",
    "====.===.",
    ".........",
    ".........",
    ".XXXXXXXX",
    ".........",
    "........T",
    ".........",
    "M........"],
    lamps: [{ x: 0, z: 0, h: 3.4, a: 0, reach: 3.6, cone: 1.0, rot: SPD(8) }], ropes: [[4, 11, 4, 8], [6, 11, 8, 6]], traps: [["rope", 1]] },
];
