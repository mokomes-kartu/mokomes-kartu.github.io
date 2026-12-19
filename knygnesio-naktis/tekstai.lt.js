/* Knygnešio naktis – visi mokiniui matomi lietuviški tekstai: meniu, įžanga, eiga, užduočių nurodymai, paaiškinimų šablonai, užuominos.
   Istorijos faktai užduotyse ir žinyne imami iš faktų banko (duom/k1.js … k6.js); čia – tik siužetas ir sąsaja.
   Įžangos ir epilogo faktai sutikrinti su banko įrašais k2-ist ir k6-ep (2026-12-17). */
(function(root){
root.KN_T = {
  title: "Knygnešio naktis",
  h1: "Knygnešio <em>naktis</em>",
  lead: "Caro valdžia uždraudė lietuviškas knygas lotyniškomis raidėmis. Jauna knygnešė Morta naktimis neša knygų ryšulius į slaptąsias mokyklas – pro žandarų žibintus, per pelkes ir stogus. Slinkis tamsoje, atsakyk į istorijos klausimus ir uždek šviesą šešiose mokyklose!",
  note: "Istorija 9 klasei: Naujieji laikai – nuo Apšvietos iki Vasario 16-osios Akto. Telefone laikyk pirštą ant ekrano – Morta eina, atleisk – slepiasi; prie kliūčių spausk veiksmo mygtuką. Kompiuteryje: tarpas, → arba D – eiti, ↑, W arba E – veiksmas, 1–4 – atsakymai, T / N – tiesa ar netiesa, Enter – toliau.",
  zemelapis: "Mokyklų žemėlapis", zemT: "Uždegta langų: {a} iš 6", zemVisi: "Visose mokyklose šviesu!", zemLangas: "{n} nakties mokykla", zemUzd: "šviesa dega", zemNeuzd: "dar tamsu",
  lentyna: "Knygų lentyna", lentT: "Surinkta: {a} iš 6", lentVisos: "Lentyna pilna!", lentUz: "Atsiras, kai įveiksi {n} naktį", lentMetai: "{m} m.",
  statZv: "Žvaigždutės", statUzd: "Teisingų atsakymų", statMat: "Matyta užduočių",
  naktys: "Naktys", uzrakinta: "Atsivers, kai pristatysi ryšulį ankstesnę naktį", naktisN: "{n} naktis",
  istorija: "Istorija", kaipZaisti: "Kaip žaisti?", zinynas: "Žinynas",
  toliau: "Toliau", pradeti: "Pradėti", praleisti: "Praleisti", uzdaryti: "Uždaryti",
  zinTuscias: "Žinynas atsiras, kai bus įkeltas faktų bankas.", zinNaktis: "{n} naktis · {p}",

  /* naktys: vieta, metų laikas, tema (BP) */
  k: [
    { pav: "Pasienio pušynas", laikas: "Ruduo, rūkas", tema: "Apšvieta, JAV ir Prancūzijos revoliucijos, ATR padalijimai, Napoleonas" },
    { pav: "Užšalusios pelkės", laikas: "Žiema, sniegas", tema: "Lietuva Rusijos imperijoje: sukilimai, spaudos draudimas, knygnešiai" },
    { pav: "Kaimas ir dvaras", laikas: "Vasaros naktis", tema: "Industrinė visuomenė: pramonės perversmas, baudžiavos panaikinimas, emigracija" },
    { pav: "Miestelio aikštė", laikas: "Pavasaris", tema: "XIX a. Europa ir tautinis judėjimas: „Aušra“, „Varpas“, Didysis Vilniaus Seimas" },
    { pav: "Geležinkelio stotis", laikas: "Lietinga naktis", tema: "Moderni kultūra: romantizmas, realizmas, modernizmas, Čiurlionis, Maironis" },
    { pav: "Vilniaus stogai", laikas: "1918 m. žiema", tema: "Pirmasis pasaulinis karas, Vasario 16-osios Aktas ir visos temos" }
  ],
  /* įžanga – 3 kadrai (faktai – pagal k2-ist). raktai – pagal juos parenkamas banko faktas kadrui */
  ist: [
    { z: "1864 m.", t: "Caro valdžia uždraudė lietuviškas knygas lotyniškomis raidėmis. Leista spausdinti tik rusiškomis raidėmis (graždanka), o lietuviškas elementorius tapo draudžiamu daiktu.", raktai: "1864 uždraudė draudimas lotyniškais rusiškomis" },
    { z: "Per sieną", t: "Knygos spausdinamos Mažojoje Lietuvoje, Prūsijoje. Naktimis jas per sieną neša knygnešiai, o slaptose kaimo mokyklose daraktoriai moko vaikus skaityti.", raktai: "Prūsijoje Tilžėje spausdinamos knygnešiai daraktoriai mokyklose" },
    { z: "Pirmyn!", t: "Jauna knygnešė Morta užsimeta ryšulį ant pečių. Kiekvieną naktį jos maiše – vis kitos temos knygos. Padėk jai prasmukti pro žandarų žibintus ir uždegti šviesą šešiose mokyklose!", raktai: "1904 panaikintas dienraštis" }
  ],
  istFaktas: "Tikras faktas",
  kaip: [
    "Kiekviena naktis – <b>8 atkarpos</b>. <b>Laikyk</b> pirštą ant ekrano (ar mygtuką „Laikyk – eini“, kompiuteryje – tarpą, → arba D) – Morta eina. <b>Atleisk</b> – ji pritupia ir pasislepia.",
    "Šalia – <b>veiksmo mygtukas</b> (kompiuteryje ↑, W arba E): <b>Šok!</b> per rąstus, properšas ir tarpus tarp stogų, <b>Mesk kaulą!</b> šuniui, <b>Lįsk į vežimą!</b>, <b>Paimk!</b> pabirusį elementorių (+10 taškų). Šuolio metu pasislėpti negalima.",
    "Kiekviena naktis atneša naujų kliūčių: <b>ledas</b> ir slidžios <b>čerpės</b> (sustoti negalima), žandarų <b>rogės</b> ir <b>traukinys</b> (palauk), <b>šuo prie būdos</b>, besisukantis <b>sargo žibintas</b>, <b>patrulis</b> (slėpkis už krūmo), <b>garai</b> ir <b>dūmai</b> (eik, kol jie dengia šviesą).",
    "Žandarų <b>žibintai</b> šluoja taką: pirmiausia šviesa ryškėja (perspėjimas), tada šviečia. Jei judi, kai šviesa ant tavęs, – <b>„Pastebėta!“</b>: prarandi ryšulį, o Morta atsitraukia.",
    "Mėnulio apšviestose <b>aikštelėse</b> sustoti negalima – jei ten stovėsi, kai šviečia žibintas, tave pamatys. Nuo penktos nakties patruliuoja <b>šuo</b> – kai jis loja, žibintas užsidega greičiau.",
    "Apatinė tako juostos linija – <b>aušra</b>. Jei pristatysi ryšulius, kol neprašvito, gausi +40 taškų.",
    "Atkarpos gale – <b>patikra</b>: atsakyk į istorijos klausimą, kol neprisiartino patrulis. Teisingai ir be užuominos per pirmą laiko pusę – premija „Greitai!“.",
    "<b>Knygų ryšuliai</b> – tavo gyvybės (4). Klaida, pasibaigęs laikas ar „Pastebėta!“ atima vieną. Jei įlūžta ledas ar nuslysti, ryšulys lieka, bet tenka grįžti. Kai neliks nė vieno ryšulio, žandarai konfiskuos knygas ir naktį teks kartoti.",
    "<b>Užuomina</b> pašalina vieną klaidingą variantą arba primena žinyno punktą, bet už tokį atsakymą gausi pusę taškų.",
    "Po 8 atkarpų – <b>gaudynės</b>: 5 greiti klausimai per 60 sekundžių, klaida atima 6 sekundes. Pabėgsi – mokyklos lange užsidegs šviesa, o į <b>Knygų lentyną</b> atsiras nakties leidinys.",
    "Šeštoji naktis – <b>Vilniaus stogai</b>: klausimai iš visų temų ir didysis finalas. Suklydęs perskaityk paaiškinimą, o svarbiausius faktus rasi <b>Žinyne</b>."
  ],

  /* užduočių rūšys: pavadinimas kortelėje ir nurodymas */
  u: {
    metai: { pav: "Metai", nur: "Kada tai įvyko?" },
    eile: { pav: "Eilė", nur: "Sudėk nuo seniausio", q: "Bakstelėk įvykius iš eilės – nuo seniausio iki naujausio." },
    asmuo: { pav: "Asmuo", nur: "Kas tai?" },
    savoka: { pav: "Sąvoka", nurZ: "Kaip tai vadinama?", nurA: "Ką reiškia ši sąvoka?" },
    tiesa: { pav: "Tiesa ar netiesa", nur: "Ar teiginys teisingas?" },
    klausimas: { pav: "Klausimas", nur: "Pasirink atsakymą" },
    pasekme: { pav: "Priežastis ir pasekmė", nur: "Kokia buvo pasekmė?" }
  },
  tiesaV: ["Tiesa", "Netiesa"],
  /* patikros vietos (kas klausia) */
  pat: { ukininkas: "Ūkininkas prie vartų klausia slaptažodžio", zandaras: "Žandaras tikrina – atsakyk drąsiai", kryzkele: "Kryžkelė – rinkis teisingą kelią", keltininkas: "Keltininkas klausia prieš perkeldamas", daraktorius: "Daraktorius tikrina, ar gerai žinai", kareivis: "Kareivis tikrina – atsakyk drąsiai" },

  /* paaiškinimų šablonai */
  p: {
    kitaSavA: "Tai apibrėžimas sąvokos „{z}“.",
    kitaPasek: "Šis variantas – kito įvykio pasekmė.", priez: "Priežastis",
    tiesaT: "Teiginys teisingas.", tiesaN: "Teiginys klaidingas.",
    eileTavo: "Tavo eilė: {e}", eileTeis: "Teisinga eilė:"
  },
  /* užuominos */
  h: {
    zin: "Iš žinyno: {p}",
    tiesa: "Klaidingame teiginyje pakeistas vienas faktas – metai, asmuo, vieta ar pasekmė. Pagalvok, ar visi faktai tikri.",
    eile: "Seniausias iš šių įvykių – „{e}“.",
    salinta: "Vienas klaidingas variantas pašalintas."
  },

  /* eiga, HUD, rezultatai */
  z: {
    naktis: "{n} naktis", atk: "Atkarpa {a} iš {b}", rysuliai: "Knygų ryšuliai", tsk: "Taškai",
    uzuomina: "Užuomina", uzuomKaina: "pusė taškų", toliau: "Toliau",
    teisingai: ["Teisingai!", "Puiku!", "Šaunu!", "Tiksliai!", "Taip!"], klaida: "Ne visai…", laikasBaigesi: "Laikas baigėsi!",
    greit: "Greitai!", minus1: "−1 ryšulys", teisAts: "Teisingai", patrulis: "Patrulis artėja!",
    pastebeta: "Pastebėta! −1 ryšulys", nepastebeta: "Nepastebėta! +{t}", lojimas: "Šuo loja!",
    laikyk: "Laikyk – eini", eini: "Eini…", slepiesi: "Pasislėpusi", sustok: "Šviesa ryškėja – sustok!", sviecia: "Šviečia – nejudėk!", aikst: "Mėnulio aikštelė – nesustok!",
    klavisai: "Tarpas, → arba D", veikKlav: "↑, W arba E",
    juostaZ: "Takas: pilka – ramu, oranžinė – ryškėja, geltona – šviečia, mėlyna – mėnulio aikštelė, ruda – kliūtis (šok), žalia – priedanga, raudona – pavojus; apatinė linija – aušra",
    veik: { sok: "Šok!", kaulas: "Mesk kaulą!", vez: "Lįsk į vežimą!", paimk: "Paimk!" }, veikNera: "Veiksmas",
    prie: "Spausk „Šok!“", prieZin: "Kliūtis! Spausk „Šok!“",
    ledas: "Ledas traška – nesustok!", cerpes: "Slidu – nesustok!", kupstas: "Kupstas skęsta – šok!", ledasTraska: "Ledas traška!", cerpesTraska: "Čerpės slysta!",
    patrulisSl: "Patrulis! Pritūpk už krūmo", kareivisSl: "Kareivis! Pritūpk už priedangos", priedanga: "Priedangoje – saugu", sargas: "Sargo šviesa – pritūpk!",
    suoBudi: "Šuo budi – palauk arba mesk kaulą", rogesSl: "Rogės! Palauk", traukinysSl: "Traukinys! Palauk",
    rogesArteja: "Skamba rogių varpeliai!", traukinysArteja: "Signalas raudonas – artėja traukinys!",
    atvira: "Šviesu – lauk garų", atviraD: "Šviesu – lauk dūmų", debesis: "Garai dengia – eik!", debesisD: "Dūmai dengia – eik!", vezime: "Vežime – tavęs nemato",
    kaulas: "Šuo graužia kaulą!", vezimas: "Įlindai į šieną!", paimta: "Elementorius! +{t}",
    priezT: "{k}! −1 ryšulys",
    priez: { zibintas: "Pastebėta", langas: "Pamatė pro langą", aikstele: "Pamatė mėnulio šviesoje", patrulis: "Pamatė patrulis", kareivis: "Pamatė kareivis", sargas: "Pamatė dvaro sargas",
      suo: "Šuo sulojo", roges: "Pamatė iš rogių", garai: "Pamatė stoties sargas", dumai: "Pamatė sargybinis" },
    atgalZ: { ledas: "Ledas įlūžo – teko grįžti!", cerpes: "Nuslydo nuo čerpių – teko grįžti!", kupstas: "Kupstas nugrimzdo – teko grįžti!", traukinys: "Traukinys! Morta atšoko atgal" },
    ausraVel: "Jau aušta – premijos nebus, bet dar spėsi!", ausraOk: "Spėjai iki aušros! +{t}",
    mok: "Laikyk – eini. Atleisk – slepiesi. Kai šviesa ryškėja, sustok!",
    mokSok: "Išvirtęs medis! Prieik ir spausk „Šok!“ (kompiuteryje ↑). Šuolio metu pasislėpti negalima.",
    mokLed: "Ledas traška: ant jo sustoti negalima – pereik neatleisdamas!",
    mokRoges: "Kelią kerta žandarų rogės. Išgirdus varpelius, nelįsk į kelią – palauk, kol pravažiuos.",
    mokKup: "Properšos! Šokinėk kupstais – ant kupsto ilgai stovėti negalima, jis skęsta.",
    mokBuda: "Prie būdos – šuo. Kol miega, praeik. Pabudusiam mesk kaulą (turi tik vieną)!",
    mokSargas: "Dvaro sargas suka žibintą – šviesa slenka taku. Kai artėja, pritūpk.",
    mokVez: "Šieno vežimas! Įlįsk į jį – nematoma pravažiuosi pro sargą.",
    mokPat: "Patrulis vaikšto pirmyn atgal ir šviečia prieš save. Jo kelyje pasislėpti galima tik už krūmo (žalia žymė) – lauk prieš jo kelią arba už krūmo!",
    mokAikst: "Mėlyna mėnulio aikštelė: joje sustoti negalima – pereik ją neatleisdamas!",
    mokGarai: "Stoties lempa šviečia ryškiai – pritūpimas nepadės. Eik tik tada, kai garvežio garai uždengia šviesą!",
    mokTraukinys: "Bėgiai! Kai signalas raudonas, artėja traukinys – palauk, kol pravažiuos.",
    mokSuo: "Patruliuoja šuo: kai jis loja, žibintas užsidega greičiau.",
    mokTarpas: "Stogai! Prie tarpo tarp namų spausk „Šok!“.",
    mokCerpes: "Slidžios čerpės: sustoti negalima, o tarpo krašte šok neužtrukusi!",
    mokDumai: "Kaminų dūmai – tavo priedanga: eik tada, kai jie dengia šviesą.",
    iseiti: "Baigti naktį? Šios nakties pažanga nebus išsaugota.", ne: "Tęsti", taip: "Baigti",
    konf6: "Kareiviai konfiskavo knygas!", konfT6: "Ryšulių nebeliko – vokiečių kareiviai juos konfiskavo. Morta pasislėpė ir sveika grįžo namo. Pabandyk šią naktį dar kartą!",
    konf: "Žandarai konfiskavo knygas!", konfT: "Ryšulių nebeliko – žandarai juos konfiskavo. Morta pasislėpė ir sveika grįžo namo. Pabandyk šią naktį dar kartą – atsargiau prie žibintų!",
    isNaujo: "Bandyti iš naujo", iMeniu: "Į meniu", kita: "Kita naktis", dar: "Žaisti dar kartą", darFin: "Bandyti gaudynes dar kartą",
    eileAts: "Atšaukti", tavo: "Tavo atsakymas"
  },
  fin: {
    pav: "Gaudynės", bos: "Didysis finalas",
    ivT: "Gaudynės!", ivQ: "„Stok! Kas ten su ryšuliu?!“ – sušunka žandaras, o jo šuo jau uosto pėdsakus.",
    ivP: "Mokykla visai netoli! Teisingai atsakyk į {n} klausimų per {s} sekundžių. Klaida atima {m} sekundes.",
    bosT: "Didysis finalas!", bosQ: "„Ta žinia neturi pasiekti miesto!“ – vokiečių kareiviai su šunimis jau lipa ant stogų.",
    bosP: "Vilniaus stogais iki namų, kur pasirašytas Aktas: {n} klausimų iš visų temų per {s} sekundžių. Klaida atima {m} sekundes.",
    begti: "Bėgti!", begtiBos: "Pirmyn stogais!", zing: "Klausimas {a} iš {b}", minus: "−{m} s",
    pralT: "Žandaras pasivijo!", pralT6: "Kareivis pasivijo!", pralP: "Morta spėjo pasislėpti, bet ryšulio į mokyklą nenunešė. Bandyk gaudynes dar kartą – kelio iš naujo eiti nereikės.",
    laimT: "Ryšulys pristatytas!", laimP: "Mokyklos lange užsidegė šviesa! Į Knygų lentyną atkeliavo leidinys: {l}. Taškai: {t}.",
    laim: ["", "Ryšulys pristatytas – kitą kartą pabandyk surinkti daugiau taškų.", "Labai gerai – beveik be klaidų!", "Puikiai – tikra knygnešė!"],
    atr: "Atsivėrė nauja naktis – „{k}“!",
    isgT: "Šviesa grįžo į mokyklas!",
    isgP: "1904 m. spaudos draudimas buvo panaikintas, o 1918 m. vasario 16 d. Vilniuje Lietuvos Taryba pasirašė nepriklausomybės aktą. Morta, jau mokytoja, nunešė šią žinią – ir visose šešiose mokyklose dega šviesa. Ačiū, knygneše!",
    isgTsk: "Taškai: {t}."
  }
};
})(typeof window !== "undefined" ? window : globalThis);
