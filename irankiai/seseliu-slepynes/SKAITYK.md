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
