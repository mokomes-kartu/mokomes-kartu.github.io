/* Sakinių kelias – visi mokiniui matomi lietuviški tekstai: meniu, istorija, eiga, užduočių nurodymai, paaiškinimų šablonai, užuominos, žinynas.
   Taisyklės perrašytos savais žodžiais pagal A. Drukteinio „Lietuvių kalbos skyrybą“ (2020; 2019 m. VLKK nutarimas). Pavyzdžiai – iš žaidimo sakinių banko. */
(function(root){
root.MK_T = {
  title: "Sakinių kelias",
  h1: "Sakinių <em>kelias</em>",
  lead: "Gudri Lapė Painiava išvogė iš Sakinių krašto skyrybos ženklus – tiltai griūva, šliuzai užsikirto, keltuvai sustojo. Keliauk su ūdryte Ūla per šešis kraštus, taisyk sakinius ir susigrąžink ženklus!",
  note: "Lietuvių kalba 9–10 klasei: sudėtiniai ir mišrieji sakiniai, bejungtukių sakinių skyryba, tiesioginė kalba. Kompiuteryje: 1–5 – atsakymai, rodyklės ir tarpas – tarpai tarp žodžių, Enter – tikrinti ir toliau.",
  dezute: "Skyrybos dėžutė", dezuteT: "Atgauta: {a} iš 6", dezuteVisos: "Visi ženklai grįžo!",
  statZv: "Žvaigždutės", statUzd: "Sutvarkyta sakinių", statMat: "Matyta sakinių",
  krastai: "Kraštai", uzrakinta: "Atsivers, kai pagausi Lapę ankstesniame krašte", krastasN: "{n} kraštas",
  istorija: "Istorija", kaipZaisti: "Kaip žaisti?", zinynas: "Žinynas",
  toliau: "Toliau", pradeti: "Pradėti", praleisti: "Praleisti", uzdaryti: "Uždaryti",

  /* ženklai: id, pavadinimas, kaip parodyti */
  zen: [
    { id: "kablelis", pav: "kablelis", gal: "kablelį", z: "," },
    { id: "pora", pav: "kablelių pora", gal: "kablelių porą", z: ", ," },
    { id: "kabliataskis", pav: "kabliataškis", gal: "kabliataškį", z: ";" },
    { id: "dvitaskis", pav: "dvitaškis", gal: "dvitaškį", z: ":" },
    { id: "kabutes", pav: "kabutės", gal: "kabutes", z: "„ “" },
    { id: "bruksnys", pav: "brūkšnys", gal: "brūkšnį", z: "–" }
  ],
  /* kraštai: pavadinimas, tema, transportas ir kliūtis */
  k: [
    { pav: "Pamario kopos", tema: "Sujungiamieji sakiniai: o, bet, tačiau, todėl, kartojami jungtukai", tr: "Drezina per tiltus" },
    { pav: "Nemuno kilpos", tema: "Prijungiamieji sakiniai: pagrindinis ir šalutinis dėmuo", tr: "Plaustas pro šliuzus" },
    { pav: "Miško tarpeklis", tema: "Bejungtukiai sakiniai: kablelis, kabliataškis, dvitaškis, brūkšnys", tr: "Lynų keltuvas" },
    { pav: "Aukštapelkė", tema: "Sakinių rūšys ir mišrieji sakiniai", tr: "Vagonėlis per iešmus" },
    { pav: "Senamiesčio stotis", tema: "Tiesioginė kalba: kabutės, brūkšniai, autoriaus žodžiai", tr: "Tramvajus pro peronus" },
    { pav: "Lapės kalva", tema: "Visos temos ir Lapės bokštas", tr: "Funikulierius į bokštą" }
  ],
  ist: [
    { z: "CHI CHI!", t: "Sakinių krašte viskas laikėsi ant skyrybos ženklų: kableliai rišo tiltų lentas, kabliataškiai laikė keltuvų lynus, brūkšniai rodė kelią. Bet vieną naktį gudri Lapė Painiava juos visus sugrūdo į maišą ir pabėgo!" },
    { z: "TRAKŠT!", t: "Be ženklų tiltai ėmė griūti, šliuzai užsikirto, keltuvai sustojo, tramvajai pasiklydo. Sakiniai susipynė – niekas nebesuprato, kur baigiasi viena mintis ir prasideda kita." },
    { z: "PIRMYN!", t: "Ūdrytė Ūla, jauna kelių meistrė, užsidėjo šalmą su žibintėliu ir pasiėmė raktą. Ji keliaus per šešis kraštus, taisys kelią ir pagaus Lapę. Padėk jai – kiekvienas teisingai sutvarkytas sakinys sutvirtina kelią!" }
  ],
  kaip: [
    "Kiekvienas kraštas – <b>8 sustojimai</b>. Prie kiekvienos kliūties – sakinys: parink jungtį ar ženklą, bakstelėk tarpus, kur reikia kablelių, arba pasirink teisingą variantą.",
    "Kliūtis artėja – stebėk <b>laiko juostą</b>. Teisingai ir be užuominos atsakęs per pirmą laiko pusę gausi premiją „Greitai!“.",
    "<b>Kelio tvirtumas</b> – 4 lentelės. Klaida ar pasibaigęs laikas atima vieną. Kai neliks nė vienos, Lapė pabėgs ir kraštą teks pradėti iš naujo.",
    "<b>Užuomina</b> primena taisyklę, bet už tokį atsakymą gausi tik pusę taškų.",
    "Po 8 sustojimų – finalas <b>„Lapės pėdsakais“</b>: 5 sakiniai per 60 sekundžių, klaida atima 6 sekundes. Pagausi Lapę – ji numes ženklą, šis grįš į Skyrybos dėžutę ir atsivers kitas kraštas.",
    "Šeštajame krašte laukia <b>Lapės kalva</b> ir bokštas: sakiniai iš visų temų. Suklydęs perskaityk paaiškinimą, o visas taisykles rasi <b>Žinyne</b>."
  ],

  /* užduočių rūšys: pavadinimas kortelėje ir nurodymas */
  u: {
    jungtis: { pav: "Jungtis", q: "Kuri jungtis tinka į tarpą?" },
    kableliai: { pav: "Kableliai", q: "Bakstelėk tarpus, kur reikia kablelių.", q4: "Bakstelėk tarpus, kur reikia kablelių. Gali būti, kad nereikia nė vieno." },
    variantas: { pav: "Variantas", q: "Kuris sakinys parašytas be klaidų?" },
    zenklas: { pav: "Ženklas", q: "Kuris ženklas tinka tarp dėmenų?" },
    salutinis: { pav: "Šalutinis dėmuo", q: "Bakstelėk šalutinį dėmenį." },
    rusis: { pav: "Iešmas", q: "Kokios rūšies šis sakinys?" },
    autorius: { pav: "Autoriaus žodžiai", q: "Kur šiame sakinyje autoriaus žodžiai?" },
    kabutes: { pav: "Sudėk ženklus", q: "Kurie ženklai turi būti tarpe?" }
  },
  rusys: ["vientisinis", "sujungiamasis", "prijungiamasis", "bejungtukis", "mišrusis"],
  rusysM: ["vienas gramatinis centras", "lygiaverčiai dėmenys", "pagrindinis + šalutinis", "dėmenys be jungtuko", "trys dėmenys, keli ryšiai"],
  autV: ["prieš tiesioginę kalbą", "po tiesioginės kalbos", "tiesioginės kalbos viduryje"],
  zv: { ",": "kablelis", ";": "kabliataškis", ":": "dvitaškis", "–": "brūkšnys" },

  /* ---------- paaiškinimų šablonai ---------- */
  p: {
    rys: { priesp: " – antrasis priešinamas pirmajam", pasek: " – antrasis nusako pasekmę ar išvadą", skir: " – vienas dėmuo atmeta ar keičia kitą", sudet: " – dėmenys tiesiog sudedami vienas prie kito" },
    r1: "Prieš jungtuką „{j}“ rašomas kablelis: jis jungia du lygiaverčius dėmenis{rys}.",
    r1k: "Jungtukas „{j}“ čia kartojamas, todėl kablelis rašomas prieš antrąjį „{j}“, o prieš pirmąjį – ne.",
    r1t: "Sujungiamojo sakinio dėmenys lygiaverčiai. Prieš jungtukus o, bet, tačiau, todėl, dėl to, tad, vis dėlto, užtat visada rašomas kablelis.",
    r1kt: "Kai jungtukas kartojamas (ir… ir, nei… nei, ar… ar, arba… arba, tai… tai), kablelis rašomas prieš antrąjį ir kiekvieną kitą jungtuką.",
    netinka: "Jungtukas „{n}“ čia netinka pagal prasmę.",
    beKab: "Prieš jungtuką „{j}“ trūksta kablelio.",
    poJ: "Po jungtuko „{j}“ kablelis nerašomas – jis rašomas prieš jungtuką.",
    r2pr: "Šalutinis dėmuo „{sal}“ eina sakinio pradžioje, todėl po jo rašomas kablelis.",
    r2ga: "Šalutinis dėmuo „{sal}“ eina po pagrindinio, todėl prieš jį rašomas kablelis.",
    r2vi: "Šalutinis dėmuo „{sal}“ įsiterpęs į pagrindinį, todėl išskiriamas kableliais iš abiejų pusių.",
    r2pz: " Tai pažyminis šalutinis dėmuo – jis aiškina daiktavardį „{d}“.",
    r2prl: " Kablelis rašomas prieš prielinksnį „{p}“, nes nuo jo prasideda šalutinis dėmuo.",
    r2t: "Šalutinis dėmuo visada atskiriamas nuo pagrindinio kableliu: kai jis pradžioje – po jo, kai gale – prieš jį, kai viduryje – iš abiejų pusių.",
    r2be: "Prieš šalutinį dėmenį trūksta kablelio.",
    r2po: "Po {jt} „{w}“ kablelis nerašomas – šalutinis dėmuo atskiriamas kableliu prieš jį.",
    jtK: { j: "jungtuko", z: "jungiamojo žodžio" }, jtI: { j: "jungtuku", z: "jungiamuoju žodžiu", p: "žodžiais" },
    sal: "Šalutinis dėmuo – „{sal}“: jis prasideda {jti} „{w}“ ir priklauso nuo pagrindinio dėmens „{pag}“.",
    salNe: "Tai pagrindinis dėmuo. Šalutinis prasideda jungtuku ar jungiamuoju žodžiu ir priklauso nuo pagrindinio.",
    salT: "Prijungiamajame sakinyje šalutinis dėmuo priklauso nuo pagrindinio: jį pradeda jungtukas (kad, nes, kai, jei, nors, kol…) arba jungiamasis žodis (kuris, kas, kur, kada, kaip…).",
    r3: {
      "–pasek": "Antrasis dėmuo nusako pasekmę ar išvadą (galima įterpti „todėl“) – tarp dėmenų rašomas brūkšnys.",
      "–salyga": "Pirmasis dėmuo nusako sąlygą (galima įterpti „jei“) – tarp dėmenų rašomas brūkšnys.",
      "–laikas": "Pirmasis dėmuo nusako laiką (galima įterpti „kai“) – tarp dėmenų rašomas brūkšnys.",
      "–": "Pirmasis dėmuo nusako sąlygą ar laiką, o antrasis – pasekmę, todėl rašomas brūkšnys.",
      ":aiskin": "Antrasis dėmuo paaiškina, ką būtent norima pasakyti pirmajame (galima įterpti „būtent“) – rašomas dvitaškis.",
      ":pagrind": "Antrasis dėmuo pagrindžia pirmąjį – nurodo priežastį (galima įterpti „nes“) – rašomas dvitaškis.",
      ":": "Antrasis dėmuo paaiškina ar pagrindžia pirmąjį, todėl rašomas dvitaškis.",
      ",vienalaik": "Dėmenys nusako tuo pačiu metu vykstančius dalykus – juos skiria kablelis.",
      ",nuosek": "Dėmenys nusako vienas po kito vykstančius veiksmus – juos skiria kablelis.",
      ",gretin": "Dėmenys gretinami ir yra neilgi – juos skiria kablelis.",
      ",": "Dėmenys neilgi ir lygiaverčiai – juos skiria kablelis.",
      ";gretin": "Dėmenys ilgi, savarankiški ir gretinami vienas su kitu – juos skiria kabliataškis.",
      ";": "Dėmenys ilgi ir savarankiški – juos skiria kabliataškis."
    },
    r3alt: " Šiame sakinyje tiktų ir {a}.",
    r3ne: "{Z} čia netinka.",
    r3be: "Be ženklo dėmenys susilieja – bejungtukio sakinio dėmenis būtina atskirti.",
    r3t: "Bejungtukio sakinio ženklą lemia prasmė: kablelis – vienalaikiai ar nuoseklūs veiksmai, gretinimas; kabliataškis – ilgi savarankiški dėmenys; dvitaškis – paaiškinimas ar priežastis; brūkšnys – pasekmė, sąlyga ar laikas.",
    kp: { suj: "prieš jungtuką „{w}“", sujK: "prieš kartojamą jungtuką „{w}“", prij: "prieš šalutinį dėmenį, kuris prasideda žodžiu „{w}“", prijPo: "po šalutinio dėmens „{d}“", bej: "tarp dėmenų be jungtuko" },
    r4m: "Mišriajame sakinyje kiekviena dėmenų riba pažymima ženklu. Kablelis čia rašomas {list}.", r4m2: "Mišriajame sakinyje kiekviena dėmenų riba pažymima ženklu. Kableliai čia rašomi {list}.",
    r4v: "Sakinys vientisinis: vienarūšes dalis jungia vienas „ir“, todėl kablelio nereikia.",
    r4t: "Mišriajame sakinyje kiekviena dėmenų riba žymima pagal savo taisyklę: šalutinis dėmuo atskiriamas kableliais, prieš sujungiamąjį jungtuką rašomas kablelis, o bejungtukius dėmenis skiria kablelis ar kitas ženklas.",
    r4vt: "Vientisiniame sakinyje vienas gramatinis centras. Vienarūšes dalis jungiantis vienas „ir“ kableliu neskiriamas.",
    vTr: "Trūksta kablelio {kur}.", vNe: "Kablelis ne vietoje: jis turi būti {kur}.", vPo: "Po {jt} „{w}“ kablelis nerašomas.",
    vIr: "Prieš vienarūšes dalis jungiantį „ir“ kablelio nereikia.", vPert: "Šiame vientisiniame sakinyje kablelio nereikia.",
    rs1: "Du dėmenys su savo veiksniais ir tariniais sujungti jungtuku „{j}“ – jie lygiaverčiai, todėl sakinys sujungiamasis.",
    rsOpt: " Prieš vieną nekartojamą „{j}“ kablelis nebūtinas.",
    rs2: "Dėmuo „{sal}“ prijungtas {jti} „{w}“ ir priklauso nuo pagrindinio, todėl sakinys prijungiamasis.",
    rs3: "Du dėmenys sujungti be jungtuko – juos skiria tik {zv}, todėl sakinys bejungtukis.",
    rs4v: "Sakinyje tik vienas gramatinis centras, todėl jis vientisinis.",
    rs4vIr: " Vienarūšes dalis jungiantis „ir“ naujo dėmens nesudaro.",
    rs4m: "Sakinyje trys dėmenys: {dem}. Juos sieja {rys}, todėl sakinys mišrusis.",
    rsR: { prij: "prijungimas (žodis „{w}“)", suj: "sujungimas (jungtukas „{w}“)", bej: "bejungtukis ryšys" },
    rsT: "Vientisinis sakinys turi vieną gramatinį centrą. Sudėtiniai: sujungiamasis (lygiaverčiai dėmenys; o, bet, ir…), prijungiamasis (šalutinis dėmuo; kad, kai, kuris…), bejungtukis (be jungtukų), mišrusis (trys ar daugiau dėmenų su skirtingais ryšiais).",
    au: "Autoriaus žodžiai „{a}“ {v}.",
    auV: ["eina prieš tiesioginę kalbą", "eina po tiesioginės kalbos", "įsiterpę į tiesioginės kalbos vidurį"],
    r5: {
      "kab-pries": "Kai autoriaus žodžiai eina prieš tiesioginę kalbą, po jų rašomas dvitaškis, o tiesioginė kalba pradedama kabutėmis ir didžiąja raide. Sakinio galo ženklas rašomas prieš uždaromąsias kabutes.",
      "kab-po": "Kai po kabutėmis išskirtos tiesioginės kalbos eina autoriaus žodžiai, po kabučių rašomas kablelis ir brūkšnys, o autoriaus žodžiai pradedami mažąja raide.",
      "kab-po?": "Klaustukas ar šauktukas rašomas prieš uždaromąsias kabutes, o po kabučių – tik brūkšnys, kablelio nebereikia. Autoriaus žodžiai pradedami mažąja raide.",
      "kab-vid,": "Autoriaus žodžiai įsiterpė į vieną tiesioginės kalbos sakinį: kabutės rašomos tik pradžioje ir pabaigoje, o autoriaus žodžiai išskiriami kableliais ir brūkšniais. Po jų sakinys tęsiasi mažąja raide.",
      "kab-vid.": "Tiesioginę kalbą sudaro du sakiniai: po autoriaus žodžių rašomas taškas ir brūkšnys, o antrasis sakinys pradedamas didžiąja raide. Kabutės – tik visos tiesioginės kalbos pradžioje ir pabaigoje.",
      "bru-pries": "Dialogo eilutė: po autoriaus žodžių rašomas dvitaškis, o tiesioginė kalba – naujoje eilutėje, pradedama brūkšniu ir didžiąja raide.",
      "bru-po": "Dialogo eilutė pradedama brūkšniu. Po tiesioginės kalbos rašomas kablelis ir brūkšnys, o autoriaus žodžiai pradedami mažąja raide.",
      "bru-po?": "Dialogo eilutė pradedama brūkšniu. Po klaustuko ar šauktuko kablelio nereikia – tik brūkšnys, o autoriaus žodžiai pradedami mažąja raide.",
      "bru-vid,": "Autoriaus žodžiai įsiterpė į dialogo eilutę: jie išskiriami kableliais ir brūkšniais, o tiesioginės kalbos sakinys po jų tęsiasi mažąja raide.",
      "bru-vid.": "Po autoriaus žodžių prasideda naujas tiesioginės kalbos sakinys, todėl rašomas taškas, brūkšnys ir didžioji raidė."
    },
    r5vq: "Pirmoji tiesioginės kalbos dalis baigiasi klaustuku ar šauktuku – po jo rašomas tik brūkšnys, o autoriaus žodžiai pradedami mažąja raide. ",
    r5t: "Kabutėmis išskirtoje tiesioginėje kalboje sakinio galo ženklas rašomas prieš uždaromąsias kabutes, kablelis – po jų, o prieš autoriaus žodžius – brūkšnys. Dialoge kiekviena kalbančiojo eilutė pradedama brūkšniu.",
    r5k: {
      noColon: "Po autoriaus žodžių trūksta dvitaškio.", commaColon: "Po autoriaus žodžių rašomas dvitaškis, ne kablelis.", semiColon: "Po autoriaus žodžių rašomas dvitaškis, ne kabliataškis.",
      lcStart: "Tiesioginė kalba turi prasidėti didžiąja raide.", endOutside: "Sakinio galo ženklas rašomas prieš uždaromąsias kabutes.", endNo: "Trūksta sakinio galo ženklo.",
      commaInside: "Kablelis rašomas po kabučių, ne prieš jas.", noComma: "Prieš brūkšnį trūksta kablelio.", noDash: "Prieš autoriaus žodžius trūksta brūkšnio.",
      periodInside: "Kai po tiesioginės kalbos eina autoriaus žodžiai, taškas nerašomas – rašomas kablelis.", ucAuthor: "Autoriaus žodžiai po tiesioginės kalbos pradedami mažąja raide.",
      extraComma: "Po klaustuko ar šauktuko kablelio nebereikia.", markOutside: "Klaustukas ar šauktukas rašomas prieš uždaromąsias kabutes.", markNo: "Trūksta klaustuko ar šauktuko.",
      ucCont: "Tiesioginės kalbos sakinys tęsiasi, todėl po autoriaus žodžių – mažoji raidė.", noComma1: "Prieš autoriaus žodžius trūksta kablelio.", noComma2: "Po autoriaus žodžių trūksta kablelio.",
      lcNew: "Po taško prasideda naujas sakinys – reikia didžiosios raidės.", noDash2: "Prieš antrąją tiesioginės kalbos dalį trūksta brūkšnio.", noDash1: "Dialogo eilutė pradedama brūkšniu.",
      period: "Prieš autoriaus žodžius rašomas kablelis, ne taškas.", quoteSplit: "Kabutės čia neuždaromos – autoriaus žodžiai įsiterpę į tiesioginės kalbos vidurį.",
      sepPeriod: "Sakinys tęsiasi, todėl po autoriaus žodžių rašomas kablelis, ne taškas.", sepComma: "Po autoriaus žodžių prasideda naujas sakinys – reikia taško.", sepNone: "Po autoriaus žodžių trūksta skyrybos ženklo."
    }
  },
  /* ---------- užuominos (taisyklės priminimas) ---------- */
  h: {
    r1: "Sujungiamieji jungtukai (o, bet, tačiau, todėl, tad, užtat…) jungia du lygiaverčius dėmenis – prieš juos rašomas kablelis. Kartojamas jungtukas (ir… ir) skiriamas prieš antrąjį kartą. Pagalvok ir apie prasmę.",
    r2: "Rask šalutinį dėmenį – jis prasideda jungtuku ar jungiamuoju žodžiu (kad, kai, nes, jei, kuris, kur…). Pradžioje – kablelis po jo, gale – prieš jį, viduryje – iš abiejų pusių.",
    r3: "Pabandyk įterpti žodį: tinka „todėl“, „jei“ ar „kai“ – brūkšnys; tinka „būtent“ ar „nes“ – dvitaškis; tinka „ir“ – kablelis; ilgiems savarankiškiems dėmenims – kabliataškis.",
    r4: "Suskaičiuok dėmenis (veiksnio ir tarinio poras). Kablelis – tarp dėmenų: prieš o, bet, tačiau ir prieš bei po šalutinio dėmens. Prieš vieną „ir“, jungiantį vienarūšes dalis, kablelio nėra.",
    rusis: "Suskaičiuok gramatinius centrus (veiksnys + tarinys). Vienas – vientisinis. Du: su o, bet, ir… – sujungiamasis; su kad, kai, kuris… – prijungiamasis; be jungtuko – bejungtukis. Trys su keliais ryšiais – mišrusis.",
    sal: "Šalutinis dėmuo prasideda jungtuku ar jungiamuoju žodžiu (kad, kai, nes, jei, nors, kuris, kur, kas…) ir priklauso nuo pagrindinio dėmens.",
    autorius: "Rask autoriaus žodžius – tuos, kurie pasako, kas ir kaip kalbėjo. Ar jie eina prieš tiesioginę kalbą, po jos, ar įsiterpę į vidurį?",
    r5: "Kabutėse: sakinio galo ženklas – prieš uždaromąsias kabutes, kablelis – po jų, prieš autoriaus žodžius – brūkšnys. Po autoriaus žodžių prieš tiesioginę kalbą – dvitaškis. Dialoge eilutė pradedama brūkšniu."
  },

  /* ---------- eiga, HUD, rezultatai ---------- */
  z: {
    sust: "Sustojimas {a} iš {b}", tvirt: "Kelio tvirtumas", tsk: "Taškai", laikas: "Laikas",
    uzuomina: "Užuomina", uzuomKaina: "pusė taškų", tikrinti: "Tikrinti", toliau: "Toliau",
    teisingai: ["Teisingai!", "Puiku!", "Šaunu!", "Tiksliai!", "Taip!"], klaida: "Ne visai…", laikasBaigesi: "Laikas baigėsi!",
    greit: "Greitai!", lentele: "−1 lentelė", teisAts: "Teisingai", tavo: "Tavo atsakymas", taisykle: "Taisyklė",
    leg: "Žalia – teisingai, raudona – nereikėjo, oranžinė – trūko.", kliutis: "Kliūtis artėja!", lapeJuok: "Lapė kikena!",
    iseiti: "Baigti kelionę? Šio krašto pažanga nebus išsaugota.", ne: "Tęsti", taip: "Baigti",
    pabego: "Lapė pabėgo!", pabegoT: "Kelias įtrūko per daug kartų, ir Lapė paspruko. Ūla susitvarkys įrankius – pabandyk šį kraštą dar kartą.",
    isNaujo: "Bandyti iš naujo", iMeniu: "Į meniu", kitas: "Kitas kraštas", dar: "Žaisti dar kartą", darFin: "Bandyti finalą dar kartą",
    ne6: "Ne visai – pataisyk!", sek: "{s} s"
  },
  fin: {
    pav: "Lapės pėdsakais", bos: "Lapės bokštas",
    ivT: "Lapės pėdsakais!", ivQ: "„Nepagausi! Mano kojos greitesnės už tavo kablelius!“ – juokiasi Lapė Painiava.",
    ivP: "Lapė bėga su ženklų maišu. Teisingai sutvarkyk {n} sakinius per {s} sekundžių. Klaida atima {m} sekundes.",
    bosT: "Lapės bokštas!", bosQ: "„Į mano bokštą neužlipsi! Čia visi ženklai susipainioję!“ – šaukia Lapė nuo viršūnės.",
    bosP: "Paskutinis išbandymas: {n} sakiniai iš visų temų per {s} sekundžių. Klaida atima {m} sekundes.",
    vytis: "Vytis!", lipti: "Lipti į bokštą!", zing: "Sakinys {a} iš {b}", minus: "−{m} s",
    pralT: "Lapė paspruko!", pralP: "Laikas baigėsi, bet pėdsakai dar švieži. Pabandyk finalą dar kartą – kelio iš naujo eiti nereikės.",
    laimT: "Ženklas atgautas!", laimP: "Lapė numetė {z}! Ženklas grįžo į Skyrybos dėžutę. Taškai: {t}.",
    laim: ["", "Lapė pagauta – kitą kartą pabandyk surinkti daugiau taškų.", "Labai gerai – beveik be klaidų!", "Puikiai – tikra kelių meistrė!"],
    atr: "Atsivėrė naujas kraštas – „{k}“!",
    isgT: "Sakinių kraštas išgelbėtas!", isgP: "Visi šeši skyrybos ženklai grįžo į savo vietas: tiltai vėl laiko, šliuzai atsidaro, keltuvai juda, tramvajai važiuoja. Ačiū, kelių meistre!", isgTsk: "Taškai: {t}."
  },

  /* ---------- žinynas (savais žodžiais, pavyzdžiai iš banko) ---------- */
  zin: [
    ["Sujungiamieji sakiniai", [
      "Sujungiamąjį sakinį sudaro lygiaverčiai dėmenys – nė vienas nepriklauso nuo kito. Juos jungia jungtukai o, bet, tačiau, todėl, dėl to, tad, vis dėlto, užtat, bet užtat.",
      "Prieš šiuos jungtukus visada rašomas kablelis: <span class=\"pv\">Rokas mėgsta futbolą, o Ūla renkasi plaukimą.</span><span class=\"pv\">Naktį smarkiai pašalo, todėl ryte ant langų išaugo ledo gėlės.</span>",
      "Kartojami jungtukai (ir… ir, nei… nei, ar… ar, arba… arba, tai… tai): kablelis rašomas prieš antrąjį ir kiekvieną kitą jungtuką, o prieš pirmąjį – ne: <span class=\"pv\">Nei lietus nelijo, nei vėjas nepūtė.</span>",
      "Kai dėmenis jungia vienas nekartojamas „ir“, „arba“, „ar“ ar „nei“, kablelis nebūtinas – jį galima parašyti tik norint pabrėžti dėmenų savarankiškumą. Tokių sakinių kablelių žaidimas neklausia: <span class=\"pv\">Saulė nusileido ir miestas pasinėrė į sutemas.</span>"
    ]],
    ["Prijungiamieji sakiniai", [
      "Prijungiamąjį sakinį sudaro pagrindinis ir šalutinis dėmuo. Šalutinis priklauso nuo pagrindinio ir prasideda jungtuku (kad, nes, kai, jei, jeigu, nors, kol, kadangi, lyg, tarsi) arba jungiamuoju žodžiu (kuris, koks, kas, kur, kada, kiek, kodėl, kaip).",
      "Šalutinis dėmuo visada atskiriamas kableliu. Kai jis sakinio pradžioje – kablelis po jo: <span class=\"pv\">Kai nuskambėjo skambutis, visi susėdo į suolus.</span> Kai gale – prieš jį: <span class=\"pv\">Vaikai liko namie, nes lauke siautė pūga.</span> Kai viduryje – iš abiejų pusių: <span class=\"pv\">Seneliai, kai buvo jauni, gyveno prie Nemuno.</span>",
      "Pažyminis šalutinis dėmuo aiškina daiktavardį ir dažniausiai prasideda žodžiu „kuris“: <span class=\"pv\">Upė, kuri teka pro mūsų miestą, vadinasi Nemunas.</span>",
      "Jei prieš jungiamąjį žodį yra prielinksnis, kablelis rašomas prieš prielinksnį: <span class=\"pv\">Draugė, su kuria važiuoju į stovyklą, mėgsta jodinėti.</span>"
    ]],
    ["Bejungtukiai sakiniai", [
      "Bejungtukio sakinio dėmenys sujungti be jungtukų – ryšį parodo skyrybos ženklas. Kurį ženklą rašyti, lemia prasmė.",
      "<b>Kablelis</b> – kai veiksmai vyksta tuo pačiu metu ar vienas po kito, kai neilgi dėmenys gretinami: <span class=\"pv\">Saulė švietė, paukščiai čiulbėjo.</span>",
      "<b>Kabliataškis</b> – kai dėmenys ilgi, savarankiški ir gretinami: <span class=\"pv\">Pirmoji grupė keliavo į Trakų pilį; antroji tyrinėjo Kauno senamiestį.</span>",
      "<b>Dvitaškis</b> – kai antrasis dėmuo paaiškina, atskleidžia ar pagrindžia pirmąjį (galima įterpti „būtent“ ar „nes“): <span class=\"pv\">Telefonas neįsijungė: išseko baterija.</span>",
      "<b>Brūkšnys</b> – kai antrasis dėmuo nusako pasekmę ar išvadą, o pirmasis – sąlygą ar laiką (galima įterpti „todėl“, „jei“, „kai“): <span class=\"pv\">Ateis pavasaris – sužaliuos laukai.</span>",
      "Kartais tinka ne vienas ženklas – tada žaidimas klaidingu jo nelaiko, o paaiškinime tai pasako."
    ]],
    ["Sakinių rūšys ir mišrieji sakiniai", [
      "<b>Vientisinis</b> sakinys turi vieną gramatinį centrą (veiksnį ir tarinį). Vienarūšes dalis jungiantis vienas „ir“ kableliu neskiriamas: <span class=\"pv\">Ūla pasiėmė kuprinę ir išėjo į mokyklą.</span>",
      "<b>Sudėtinis</b> sakinys turi du ar daugiau dėmenų. Sujungiamasis – dėmenys lygiaverčiai (o, bet, ir…); prijungiamasis – vienas dėmuo priklauso nuo kito (kad, kai, kuris…); bejungtukis – dėmenys be jungtuko.",
      "<b>Mišrusis</b> sakinys turi bent tris dėmenis ir kelių rūšių ryšius. Kiekviena dėmenų riba skiriama pagal savo taisyklę: <span class=\"pv\">Kai nustojo lyti, mes išėjome į kiemą, o močiutė liko namie.</span>",
      "Kai greta eina du jungtukai (pvz., „o kai“), kablelis tarp jų gali būti, gali ir nebūti – tokių sakinių kablelių žaidimas neklausia."
    ]],
    ["Tiesioginė kalba", [
      "Tiesioginė kalba – tikslūs kieno nors žodžiai. Autoriaus žodžiai nurodo, kas ir kaip kalbėjo; jie gali eiti prieš tiesioginę kalbą, po jos arba įsiterpti į vidurį.",
      "<b>Kabutės, autoriaus žodžiai prieš:</b> dvitaškis, kabutės, didžioji raidė; sakinio galo ženklas – prieš uždaromąsias kabutes: <span class=\"pv\">Ūla paklausė: „Kiek laiko truks kelionė?“</span>",
      "<b>Kabutės, autoriaus žodžiai po:</b> po kabučių – kablelis ir brūkšnys, autoriaus žodžiai – mažąja raide: <span class=\"pv\">„Šis takas veda į pušyną“, – parodė Domas.</span> Klaustukas ar šauktukas rašomas prieš kabutes, o kablelio nebereikia: <span class=\"pv\">„Kur mano kuprinė?“ – paklausė Ieva.</span>",
      "<b>Kabutės, autoriaus žodžiai viduryje:</b> kabutės tik pradžioje ir pabaigoje, autoriaus žodžiai išskiriami kableliais ir brūkšniais: <span class=\"pv\">„Vakare, – tarė močiutė, – kepsime pyragą.“</span> Jei po autoriaus žodžių prasideda naujas sakinys – taškas, brūkšnys ir didžioji raidė: <span class=\"pv\">„Pažiūrėk, – parodė sesė. – Ten gandras!“</span>",
      "<b>Brūkšniai (dialogas):</b> kiekviena kalbančiojo eilutė rašoma iš naujos eilutės ir pradedama brūkšniu. Autoriaus žodžiai prieš: <span class=\"pv\">Treneris sušuko:<br>– Visi į aikštę!</span> Po: <span class=\"pv\">– Aš jau pavalgiau, – atsakė Matas.</span> Viduryje: <span class=\"pv\">– Jei suspėsime, – pasakė Rokas, – nueisime į muziejų.</span>"
    ]],
    ["Iš kur šios taisyklės?", [
      "Taisyklės perpasakotos pagal A. Drukteinio knygą „Lietuvių kalbos skyryba“ (2020), kuri remiasi 2019 m. Valstybinės lietuvių kalbos komisijos nutarimu. Visi sakiniai sukurti šiam žaidimui."
    ]]
  ]
};
})(typeof window !== "undefined" ? window : globalThis);
