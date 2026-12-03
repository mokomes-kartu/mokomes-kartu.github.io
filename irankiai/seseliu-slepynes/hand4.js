/* 4 aukštas „Vartai, lempos ir urveliai“ – trečias variantas (2026-12-03): be laiko spaudimo, platūs šešėliai, kiekviename kambaryje – viena nauja mintis.
   Patikra: node tn.js <nr.>. Tik tikrintuvui skirti laukai: traps, early, decoys (žr. tn.js). Ankstesni variantai – git istorijoje (46ecad2, f3a22ed). */
const rad = d => d * Math.PI / 180;
module.exports = [
  /* 4-1 Šešėlis – raktas (nauja: vartai su šviesos jutikliu). Pietuose žema lempa šviečia išilgai 12 eilutės į jutiklį kairėje – vartai uždaryti.
     Dėžę reikia nustumti į tą eilutę (pro vienintelį tarpą tarp dėžių), kad jos šešėlis uždengtų jutiklį. Toliau – antri vartai, jie atviri, nes jų jutiklis
     tamsoje už sienos: tiesiausią kelią užkimšęs sūris, o į jį nutaikyta kabanti lempa. Išgraužus sūrį šviesa pro skylę krenta ant jutiklio ir vartai užsidaro
     (spąstai) – reikia eiti aplink. Suolai vietoj sienų – kad vartai ir jutikliai būtų matomi. */
  { map: [
    ".........",
    ".........",
    "====.====",
    "......T..",
    ".........",
    ".XXXSXXXX",
    ".....XXXX",
    "===.=====",
    "M........",
    "..B......",
    ".........",
    "#g###.###",
    "..T......",
    ".........",
    "........."],
    lamps: [{ x: 4, z: 5, h: 1.8, a: Math.PI, reach: 6, cone: 0.25 }, { x: 0, z: -0.7, h: 1.0, a: -Math.PI / 2, reach: 3.3, cone: 0.3, hang: true }],
    gates: [[0, 12, [[3, 7]]], [4, 3, [[4, 2]]]], decoys: [["cheese", 0]], traps: [["cheese", 0]] },
  /* 4-2 Lempa ant virvės (nauja: nugraužus virvę lempa nusileidžia – šviesa krenta arčiau jos). Jutiklį šviečia dvi lempos: žema šoninė (ją uždengia dėžės šešėlis)
     ir kabanti F pietryčiuose (nuleista ji jutiklio nebepasiekia). Koridorių prie vartų šviečia kabanti S; nuleista ji šviečia tik į koridoriaus galą – ten, kur F virvės kuoliukas.
     Todėl pirma – F virvė, tik paskui S (early: S pirma – nebeįveikiama). */
  { map: [
    "...X.X...",
    "...X.X...",
    "...X.X...",
    "...X.X===",
    ".....=.T.",
    ".=======.",
    ".........",
    ".........",
    ".........",
    ".........",
    "...B.....",
    ".........",
    ".#...O...",
    "........T",
    "M........"],
    lamps: [{ x: 4, z: 6.5, h: 3.4, a: -Math.PI / 2, reach: 3.4, cone: 0.37, hang: true }, { x: 3.42, z: -3, h: 3.4, a: Math.PI, reach: 3.4, cone: 0.47, hang: true }, { x: -4, z: 1, h: 1.6, a: 0, reach: 6, cone: 0.22 }],
    drops: [[6, 4, 0, 1.2], [0, 7, 1, 1.2]], gates: [[8, 8, [[4, 3]]]], early: [["drop", 1]] },
  /* 4-3 Lempa ant ratukų (nauja: prožektorius ant vežimėlio – stumiama dėžė su lempa, šviečia vis į šiaurę). Jutiklį rytuose šviečia žema lempa iš vakarų:
     vežimėlį reikia nustumti į jos spindulį (12 eilutę), kad jo šešėlis uždengtų jutiklį. Bet jei vežimėlis stovi ties viduriu, jo paties šviesa užlieja kelią prie vartų –
     jį reikia nustumti (slepiantis jo šešėlyje) į nišą kairėje, kur prožektorius šviečia į sieną. */
  { map: [
    "#.......O",
    ".........",
    ".........",
    ".........",
    "XXXX.XXXX",
    ".........",
    "O........",
    "....T....",
    "........M",
    "....B....",
    ".........",
    "XXX......",
    ".......T.",
    ".........",
    "........."],
    lamps: [{ x: -4, z: 5, h: 1.6, a: 0, reach: 6, cone: 0.12 }, { x: 0, z: 2, h: 2.0, a: -Math.PI / 2, reach: 12, cone: 0.49, ride: 0 }],
    gates: [[8, 12, [[4, 4]]]] },
  /* 4-4 Urveliai ir sūrio ratas (nauja: urveliai). Apačioje – sienomis padalyta salė be šviesos: sūrio ratą reikia nuridenti ant mygtuko (užgęsta didžioji viršutinės salės lempa).
     Paskutinį kartą ratą stumti galima tik iš nišos už sienos – į ją veda urvelis. Sūris – rato stabdys ir kartu kamštis prie antro urvelio (į viršutinę salę):
     graužti jį galima tik tada, kai ratas jau ant mygtuko (early). Viršuje durų koridorių šviečia žema lempa – ją uždengia nukritęs maišas. */
  { map: [
    "...X.X...",
    "...X.X...",
    "...X.X...",
    ".T.......",
    ".........",
    "......X..",
    ".....X.X.",
    "XXXXXX.XX",
    ".......S.",
    "....X..==",
    "....X...T",
    "....X....",
    "....X.=..",
    ".W..X....",
    "M...X...."],
    lamps: [{ x: 0, z: -4, h: 3.4, a: 0, reach: 0.01, cone: 1.05, hang: true }, { x: 0, z: -2, h: 1.0, a: -Math.PI / 2, reach: 3, cone: 0.3 }], buttons: [[6, 11, [0]]],
    holes: [[0, 10, 6, 6], [8, 8, 8, 4]], ropes: [[0, 5, 4, 4]], early: [["cheese", 0]] },
  /* 4-5 Dvigubas kambarys (nauja: du kambariai, pro duris galima eiti pirmyn ir atgal; lempų numeriai 100 × (kambario nr. + 1) + lempos nr. – kito kambario lempos: 200 – antrojo kambario lempa 0, 101 – pirmojo lempa 1).
     Pirmas: duris šviečia kabanti lempa a0 (jungiklis ją išjungia, bet kartu įjungia antrojo kambario lempą b0); a0 virvės kuoliuką šviečia lempa a1, jos kabelis – antrame kambaryje.
     Antras: vartų jutiklį uždengtų nukritęs maišas, bet jo virvės kuoliuką šviečia b0. Sprendimas: jungiklis → į antrą → kabelis → atgal → a0 virvė (nuleista ji durų nebešviečia) →
     jungiklis (b0 užgęsta) → į antrą → maišo virvė → durys. */
  { map: [
    "...X.X...",
    "...X.X...",
    "........T",
    ".........",
    "O........",
    ".........",
    ".........",
    ".........",
    ".........",
    "........#",
    ".........",
    ".........",
    "#........",
    "#O.......",
    "....M...."],
    lamps: [{ x: 0, z: -0.6, h: 3.4, a: -Math.PI / 2, reach: 3.4, cone: 0.47, hang: true }, { x: 3, z: 3, h: 2.2, a: 0, reach: 0.01, cone: 0.6, hang: true }],
    switches: [[1, 10, [0, 200]]], drops: [[7, 10, 0, 1.2]],
    up: { map: [
      "...X.X...",
      "...X.X...",
      "........T",
      "..O......",
      ".........",
      "......##.",
      ".......#.",
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      ".........",
      "........."],
      lamps: [{ x: -2, z: 4, h: 2.2, a: 0, reach: 0.01, cone: 0.6, hang: true, off: true }, { x: -4, z: 7, h: 1.6, a: -Math.PI / 2, reach: 6, cone: 0.22 }],
      cables: [[7, 9, 101]], ropes: [[2, 11, 0, 10]], gates: [[0, 6, [[4, 1]]]] } },
];
