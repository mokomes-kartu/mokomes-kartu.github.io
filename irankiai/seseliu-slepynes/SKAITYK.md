# „Šešėlių slėpynių“ kambarių įrankiai (ne žaidimo dalis)

Čia – programos, kuriomis kuriami ir tikrinami kambariai. Žaidimui jų nereikia; laikomos tam, kad būtų galima kurti kitus aukštus.
Visos naudoja tą pačią logiką kaip žaidimas (`/seseliu-dirbtuve/slepynes-logika.js`). Paleidžiama su `node` šiame aplanke.

- `solver.js` – tikrintuvas: ar kambarys įveikiamas (su atsarga), ar neįveikiamas be šešėlių / be veiksmų; mažiausias veiksmų skaičius, planas.
- `gen2.js <šablonas> <bandymų> <sėkla> <kiek rodyti> [dėžių] [min. veiksmų] [maks. veiksmų]` – atsitiktinių kambarių paieška pagal lempų šabloną.
- `hand.js` + `check.js` – ranka sudėlioti kambariai (sūris, virvė, kabelis, katinas) ir jų tikrinimas.
- `pick.js` – surenka pasirinktus kambarius iš `out2/` ir `hand.js`, visus dar kartą patikrina; su `WRITE=1` įrašo `slepynes-kambariai.js`.
- `plans.js` + `bot.js` – sprendimo keliai ir botas, kuris kambarius pereina naršyklėje tikru klaviatūros valdymu (reikia `python3 -m http.server 8201` svetainės šaknyje).

## Kaip tikrinama (nuo 2026-11-27)
- Ar įveikiamas – vertinama atsargiai (šešėlio kraštai laikomi apšviestais, juosta iki ~65 %).
- Ar NEįveikiamas kitaip – vertinama palankiausiai žaidėjui (`opt`): visa juosta, be atsargų. Taip tikrinama: be šešėlių, be katino ir be kiekvieno atskiro daikto (kiekvienos dėžės, sūrio, virvės, kabelio) kambarys turi būti neįveikiamas.
- `gazemap.js <nr.>` – parodo, kur katinas kada nors mato (slėptuvėms dėlioti).

## 3 aukštas (2026-11-27)
- `hand3.js` – ranka sudėlioti 3 aukšto kambariai; tikrinami `node check.js <nr.> 3`. `w.js` – žemėlapis ir pasiekiamumas pasirinktoje kambario būsenoje.
- Tikrintuvas moka: jungiklius (akimirksniu), grindų mygtukus (lempa nedega, kol ant mygtuko dėžė ar pati pelytė), groteles (dėžės neužstumiamos), jungiklį su laikmačiu (`reachT` – „langas“, kol lempa užgesusi).
- Žybsinčios lempos (`blink`) logikoje yra, bet tikrintuvas jas vertina tik apytiksliai (`blinkLIM`) – patikimai tinka tik ilgiems kambariams; 9 × 15 kambaryje dėžė beveik niekada nebūna būtina.
- `sok.js` – mažų dėžių galvosūkių paieška 3 eilučių arenoje (naudota 3-6 kambariui); `alt.js <rinkinys> <nr.> <tipas> <i>` – parodo, kaip kambarį galima įveikti be nurodyto veiksmo (kai tikrintuvas sako „nebūtinas“).
- Dėžė kaip skydas: stumiant dėžę link lempos pelytė lieka jos šešėlyje. 3-8 kambaryje tai sprendimo dalis; kitur, kad nesugadintų sumanymo, dėžės ribojamos grotelėmis ar tuneliais.

## Judančios lempos kartu su veiksmais (2026-11-28)
- `solver.js` → `solveTime(lv, o)`: paieška laike per visas kambario būsenas (stūmimas, jungikliai, graužimas; be laikmačių ir katino). Lempų judėjimas turi būti periodinis, o periodas – sveikas pustakčių skaičius (`speedFor(n)`; pvz., 12,5 s = 340 pustakčių). Parinktys kaip `solveStatic` (`opt`, `skip`, `noAct`, `noShadow`), dar `path` (kelias kas pustaktį + veiksmų laikai), `goal`, `from`, `world`, `s0` (pvz., ar pasiekiama tūbelė).
- `check.js`, `pick.js`, `plans.js`, `bot.js` tokius kambarius atpažįsta patys (`isTimeAct`). Botas eina pagal laiką, o veiksmą spaudžia atėjus jo laikui.
- 3-8 „Slėptuvė iš dviejų dėžių“: durų lempa + iš šono šluojantis prožektorius. Derinant paaiškėjo: jei prožektoriaus mostas daug platesnis už spindulį, užtenka vienos dėžės (prabėgama); jei siauresnis – nebeįveikiama net su slėptuve. Tinka tik siaura juosta (mostas ≈ spindulio pusplotis + 0,15); patikrinta (0,5; 0,65), (0,55; 0,7), (0,6; 0,75).
- Dėl šio kambario pakeista `action` (slepynes-logika.js): jei arčiausia dėžė įremta, o greta yra kita, kurią galima pastumti, – stumiama ši. Visi 34 kambariai po pakeitimo patikrinti iš naujo.

## 4 aukštas „Graužimo grandinės“ (2026-11-28)
- `hand4.js` – 4 aukšto kambariai; greita patikra `node t4.js <nr.> [plan]` (įskaitant tūbelių pasiekiamumą), `wmap.js <nr.> '<pasaulis>'` – apšvietimas pasirinktoje būsenoje.
- Nauji laukai (tik tikrintuvui, į žaidimą neįrašomi): `decoys` – daikto graužti nereikia, bet be jo kambarys neįveikiamas (jis – šešėlis); `traps` – veiksmą padarius kambarys tampa neįveikiamas (pvz., 4-5 maišas užtveria taką). `pick.js` juos tikrina, o įprasta „ar būtinas“ patikra jiems netaikoma.
- `solver.js`: `without(lv, tipas, nr.)` – kambarys be daikto; `solveStatic` priima `world0` (pradėti nuo pakeisto pasaulio).
- Lempos sukimosi greitis (`rot`) į kambarių failą rašomas tiksliai, kad periodas liktų sveikas pustakčių skaičius.
- Pastaba dizainui: siauras plyšys sienoje šviesą praleidžia tik siauru vėduoklės ruožu; kad jis ką nors užtvertų, lempa turi būti visai prie plyšio arba šviesa turi kristi tiesiai ant reikalingos vietos (pirmojoje 4-1 versijoje – ant vietos, iš kurios graužiamas kitas sūris).

## 4 aukštas perdarytas (2026-11-28, vakaras)
Vaikams pirmoji versija buvo per lengva („vienas veiksmas ir pereini“). Nauji reikalavimai kiekvienam kambariui: ≥ 6 veiksmai (ar ridenimai), keli susiję daiktai, bent vienas viliojantis klaidingas ėjimas, o po pagrindinio veiksmo viršutinėje dalyje vis dar reikia šešėlių.
- Nauja mechanika – sūrio ratas `W` (slepynes-logika.js): pastumtas rieda, kol atsitrenkia; spaudžia mygtukus kaip dėžė. Tikrintuve – veiksmas `roll` (akimirksniu), `isTimeAct` jį skaičiuoja.
- `arena4.js <šablonas> <bandymų> <sėkla> [minGylis] [minKlaidingų]` – apatinės arenos galvosūkių paieška tikru tikrintuvu (šablonai s3, s3e, s3b, ice, ice2, ropes, cab, cab2); `deep.js` – gylis ir klaidingi ėjimai plano kelyje (`node deep.js 4 <nr.>`); `rank4.js`, `show4.js` – kandidatų peržiūra.
- Viršutinė dalis po arenos: `upsearch.js` (statinė lempa + dėžės, kiekviena dėžė būtina), `upper.js` (ar reikia šešėlių), `uptime.js` ir `upsearchT.js` (su judančia lempa).
- Patirtis: vien šluojantis prožektorius viršuje beveik niekada nepriverčia slėptis (prabėgama tarp mostų) – tinka tik kartu su statine lempa ir dėžių šešėliais (4-2, 4-4).
- Švyturys (sukasi `rot`): šešėlių vietos nuo jo nekinta (lempa vietoje), keičiasi tik šviesos kryptis. Jei šviesa koridoriumi bėga ta pačia kryptimi kaip pelytė – lengva; priešinga kryptimi – reikia sustojimų. Suolai `=` šviesos beveik neužstoja, bet langeliai visai prie jų (toliau nuo lempos) būna šešėlyje.
- Laiko „langais“ pagrįstas daikto būtinumas (palankiausiu vertinimu) sunkiai pasiekiamas – tvirčiau, kai daiktas būtinas dėl statinės lempos (4-5: maišas uždengia graužimo vietą nuo žemos rytų lempos) arba dėl užtvėrimo.
- Žaidime pataisyta: kambarį perkuriant buvo kviečiamas `material.dispose()`, o rato modelis turi kelias medžiagas – 4-2 lūždavo pradedant iš naujo. Dabar išvalomos visos medžiagos.
- Botui tik vienam aukštui: planus galima sugeneruoti tik to aukšto kambariams (kiti – null), indeksai lieka tie patys (4 aukštas – 30–34).

## 4 aukštas – trečias variantas (2026-12-03): „Vartai, lempos ir urveliai“
Antrasis variantas atmestas: „viskas padaryta tik ant greičio, praeiti sudėtinga, o mąstymo beveik neliko“. Nauji principai: jokio laiko spaudimo (be judančių lempų), platūs šešėliai (kambarys įveikiamas beveik visai neįžengiant į šviesą), kiekviename kambaryje – viena nauja mintis.
- Nauji daiktai (`slepynes-logika.js`):
  - `gates: [[jutiklio c, r, [[vartų c, r], ...]]]` – vartai uždaryti, kol jutiklio taškas apšviestas (tikrinama taip pat kaip pelytės apšvietimas); virbai šviesos neužstoja. Pelytės nuspaustas mygtukas vartams įtakos neturi. Ant jutiklio ir vartų langelių dėžės neužstumiamos.
  - `drops: [[kuoliuko c, r, lempos nr., naujas aukštis]]` – lempa ant virvės: nugraužus nusileidžia; kryptis ta pati, todėl `reach` sumažėja proporcingai aukščiui (šviesos dėmė – arčiau lempos). Naudingos formulės (h – aukštis virš akių, t. y. lempos h − 0,3; θ = atan(reach / lempos h); α = 0,94 · cone): dėmė ant grindų nuo h·tan(θ − α) iki h·tan(θ + α) nuo lempos. Kad dėmė aiškiai „persikeltų“, θ + α turi būti ≤ ~70°.
  - lempos laukas `ride: dėžės nr.` – prožektorius ant vežimėlio (lempos vieta = dėžės vieta); `hang: true` – kabanti lempa (be stovo, pelytei nekliudo). `L.lampsOf(P, w)` grąžina lempas konkrečioje būsenoje – tikrintuvas ir žaidimas naudoja jas, ne `P.lamps`.
  - `holes: [[c1, r1, c2, r2]]` – urvelis; veiksmas `hole` (pasaulio nekeičia, perkelia pelytę). Tikrintuve – papildomos briaunos pasiekiamume (`F.hop`), į veiksmų paiešką neįeina. Dėmesio: stovint ant urvelio galo arčiausias veiksmas yra „lįsti“, todėl nuo ten nieko nepastumsi – stūmimo vieta turi būti ≥ 0,6 nuo angos (4-4 niša todėl dviejų langelių).
  - Dvigubas kambarys: aprašo laukas `up` (antras kambarys); lempų numeriai nuo 100 jungikliuose ir kabeliuose – kito kambario lempos (`L.farOf`, `L.applyFar`). Perėjimai: `atDoor` pirmame → `ENTRY` antrame, `atBack` antrame → `BACK` pirmame. Tikrintuvas – `solveDouble([lv, lv.up])`.
- `tn.js <nr.>` – naujų kambarių patikra: su atsarga, „patogiai“ (juosta ≤ 40 %), be šešėlių (ir su veiksmais), kiekvienas daiktas būtinas (taip pat urveliai), `traps` (veiksmo nereikia, padarius – neįveikiama), `early` (veiksmas būtinas, bet padarius pirmą – neįveikiama), `decoys`, tūbelės, užspaudimas vartuose. `pick.js`: 4 aukštui papildomai reikalauja „patogiai“; `QUICK=1` – tik perrašyti failą, `ONLY=4` – tikrinti vieną aukštą. `plans.js`: `ONLY=4`; 4 aukšto planai – beveik be šviesos (`LIM: 6`).
- Vaizdo pamokos: aukšta siena (X) paslepia visą eilutę už savęs (į šiaurę) – jutiklius, mygtukus, urvelius ten dėti negalima; kur nereikia užstoti šviesos, vietoj sienos – suolai (=). Kabanti lempa (h 3,4) ekrane uždengia grindis ~1,7 langelio į šiaurę nuo savęs – todėl kabančios lempos šviečia į šoną (rytus ar vakarus), o kuoliukai po jomis lieka matomi. Viršutinę eilutę dengia užrašai, apatinį dešinį kampą – „Veiksmas“ mygtukas.
- Daikto būtinumas grindžiamas ne laiku, o būsena: šviesos užtvara turi būti ≥ 3–4 langelių (palankiausiu vertinimu 2,5 langelio perbėgama), graužimo vieta – visa apšviesta (graužti šviesoje negalima).

## 4 aukštas, kambariai 6–10 (2026-12-03): keli kambariai iš eilės
Narimantui dvigubas kambarys patiko; nurodymai: visi tolesni kambariai – bent dvigubi, judančių lempų visai neatsisakyti („šiek tiek azarto“). Kambariai – `hand4b.js` (patikra: `ROOMS=./hand4b.js node tn.js <nr.>`, 1 = 4-6).
- Kambarių grandinė: aprašo laukas `up` gali turėti savo `up` (trys kambariai). `L.parseAll(lv)` grąžina visų kambarių aprašus su ryšiais, `L.worlds0(Ps)` – pradines būsenas,
  `L.act(Ps, ws, kambarys, veiksmas)` – veiksmą su poveikiu kitiems kambariams, `L.sync` – išvestinius ryšius (vartai su jutikliu kitur, nukritę maišai, ar laisva vieta dėžei už durų).
- Lempų numeriai jungikliuose ir kabeliuose: `100 × (kambario nr. + 1) + lempos nr.` (kambariai nuo 0): 100 – pirmojo kambario lempa 0, 201 – antrojo lempa 1, 300 – trečiojo lempa 0.
- `gates: [[jutiklio c, r, [[vartų c, r]], kambarys]]` – vartai kitame kambaryje; `ropes: [[kuoliuko c, r, maišo c, r, kambarys]]` – maišas nukrenta kitame kambaryje (žaidime kuoliukas ir maišas – tos pačios spalvos);
  `holes: [[c, r, c kitur, r kitur, kambarys]]` – urvelis į kitą kambarį (aprašomas viename kambaryje, kitame atsiranda pats); `thru: true` – dėžę nuo langelio (4,1) galima prastumti pro duris:
  kitame kambaryje ji slysta vidurine eile į šiaurę, kol į ką nors atsiremia (jei (4,12) užimta – prastumti negalima). Dėžė su prožektoriumi pro duris nelenda.
- Naujas žemėlapio ženklas `+` – vielos tvorelė: pelytė ir dėžės nepraeina, šviesa eina kiaurai (suolai `=` už savęs meta šešėlį, todėl takui atitverti netinka).
- Po aukštai kabančia lempa (`hang`, h ≥ 2) dėžę ir ratą užstumti galima.
- Tikrintuvas: `solveChain(lv, o)` (vietoj `solveDouble`) – paieška per visų kambarių būsenas; `chain.js` – visa patikra (naudoja `pick.js` ir `tn.js`), `dbg.js <nr.> <veiksmai...>` – žingsnis po žingsnio
  (pvz. `push0,0,-1 go roll0,-1,0`; `LIM=16` – „patogumo“ riba, `OPT=1` – palankus vertinimas). Trigubo kambario pilna patikra trunka kelias minutes (4-9 – apie 3 min.).
- Kambarys su judančia lempa grandinėje: veiksmų jame būti negali (tik kitų kambarių poveikis), perėjimas tikrinamas `solveDyn` nuo įėjimo; įėjimo vietos turi būti visada tamsios (`entryDark`),
  kad būtų galima palaukti tinkamo momento. Rezultatai įsimenami pagal kambario būseną (`dynMemo`) – be to patikra trukdavo dešimtis minučių.
- Šluojantis prožektorius, kuris priverčia slėptis (4-8): platus kūgis ir mažas mostas – vidurinė juosta šviečiama VISĄ laiką (pusplotis ≈ kūgis − mostas), pakraščiai – pakaitomis.
  Žema lempa (h 1,5), kad maišo (1,4) ar kolonos šešėlis siektų per visą kambarį; maišas arti lempos uždengia platų sektorių – toli nuo lempos einančiam takui to pakanka, kad be jo būtų > 2,5 langelio šviesos.
  Paieška parametrams – trumpas scenarijus per `solveDyn` (su kolonomis / be kolonų; su kiekvienu maišų rinkiniu).
- Botas (`bot.js`): plano žingsniai `{ part, path, act | go, hole, dyn }`; kambaryje su judančia lempa botas įėjimo vietoje palaukia, kol lempos fazė sutaps su plano pradžia (`PT` – periodas pustakčiais).
- Vaizdo pamokos: daiktas už aukštos dėžės (#) nematomas – ratui sustabdyti prie mygtuko naudotas suolas; pradžios vieta ne po „Veiksmo“ mygtuku.
