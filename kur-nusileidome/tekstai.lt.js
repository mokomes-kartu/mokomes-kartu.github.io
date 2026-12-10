/* Kur nusileidome? – visi mokiniui matomi lietuviški tekstai. Vietų pavadinimai, užuominos ir faktai – duom/ rinkmenose. */
window.MK_T = {
  title: "Kur nusileidome?",
  h1: "Kur <em>nusileidome?</em>",
  lead: "Dingo garsusis keliautojas Kapitonas Kompasas! Jo radijo švyturys siunčia silpnus signalus iš įvairių Žemės vietų. Leiskis kapsule, apsidairyk, rink užuominas ir pažymėk žemėlapyje, kur esi.",
  note: "Telefone: bakstelėk žemėlapį – padėsi smeigtuką; dviem pirštais arba mygtukais + ir − priartink. Kompiuteryje: pelės ratukas artina, rodyklės stumdo smeigtuką, Enter – spėti.",
  ekspedicijos: "Ekspedicijos", uzrakinta: "Atsivers, kai pagausi ankstesnės ekspedicijos Paskutinį signalą",
  istorija: "Istorija", kaipZaisti: "Kaip žaisti?",
  statZv: "Žvaigždutės", statViet: "Aplankyta vietų", statRek: "Geriausia kelionė",
  vietu: "Vietų: {n}", nusileidimu: "8 signalai + Paskutinis signalas",
  /* ---------- tikslas ---------- */
  mis: {
    tikslas: "Rasta Kapitono daiktų: {a} iš {b}", dingo: "Kapitonas Kompasas vis dar dingęs!", rastas: "Kapitonas Kompasas išgelbėtas!",
    arti: "Liko paskutinė ekspedicija – Kapitonas jau visai arti!",
    marsrutas: "Kapitono maršrutas", cia: "Tu čia",
    toliau: "Toliau", pradeti: "Pradėti", praleisti: "Praleisti",
    ist: [
      { z: "PIRMYN!", t: "Garsusis keliautojas Kapitonas Kompasas iškeliavo aplink pasaulį: per ledynus, miškus, stepes, dykumas ir džiungles." },
      { z: "KŠŠŠ… KŠŠ…", t: "Bet vieną dieną ryšys nutrūko. Kapitonas dingo! Iš įvairių Žemės vietų atsklinda tik silpni jo radijo švyturio signalai." },
      { z: "GELBĖK!", t: "Tu – gelbėjimo kapsulės pilotas. Leiskis ten, iš kur sklinda signalas, ir nustatyk, kur esi. Surask Kapitono daiktus – jie nuves pas jį patį!" }
    ],
    daiktai: {
      salmas: ["Kapitono šalmas", "Tropinis šalmas, saugojęs Kapitoną nuo saulės."],
      dienorastis: ["Kelionių dienoraštis", "Jame – visų aplankytų kraštų užrašai ir piešiniai."],
      kompasas: ["Kompasas", "Be jo Kapitonas niekur neidavo – juk toks jo vardas!"],
      zemelapis: ["Žemėlapis", "Jame pažymėtas visas kelionės aplink pasaulį maršrutas."],
      ziuronai: ["Žiūronai", "Pro juos Kapitonas stebėdavo tolimus kalnus ir gyvūnus."],
      kapitonas: ["Kapitonas Kompasas", "Sveikas ir gyvas!"]
    }
  },
  e: {
    europa: ["Europa", "Nuo Islandijos tundros iki Viduržemio jūros pakrančių"],
    siaure: ["Šiaurės kraštai", "Ledynai, tundra, taiga, mišrieji miškai ir stepės"],
    karstis: ["Karštieji kraštai", "Dykumos, savanos ir drėgnieji atogrąžų miškai"],
    pietus: ["Pietų pusrutulis", "Kur vasara – gruodį, o Saulė vidurdienį šviečia šiaurėje"],
    kalnai: ["Kalnai ir pakrantės", "Aukštikalnės, vandenynų pakrantės ir musonų kraštai"],
    pasaulis: ["Visas pasaulis", "Sunkiausia: jokių nemokamų užuominų. Čia laukia Kapitonas!"]
  },
  /* ---------- geografinės zonos, klimato juostos, žemynai ---------- */
  zona: {
    "arktines-dykumos": "Arktinės dykumos ir ledynai", "arktines-dykumos-p": "Antarktinės dykumos ir ledynai",
    "tundra": "Tundra", "misko-tundra": "Miškatundrė", "taiga": "Taiga (spygliuočių miškai)", "misrieji": "Mišrieji miškai",
    "placialapiai": "Plačialapiai miškai", "misko-stepe": "Miškastepė", "stepe": "Stepė",
    "vid-dykumos": "Vidutinių platumų pusdykumės ir dykumos", "kietalapiai": "Kietalapiai miškai ir krūmynai",
    "subtrop-misk": "Subtropiniai drėgnieji miškai", "atograzu-dykumos": "Atogrąžų dykumos ir pusdykumės",
    "savanos": "Savanos ir retmiškiai", "dregnieji": "Drėgnieji pusiaujo ir atogrąžų miškai", "kalnai": "Aukštuminis zoniškumas (kalnai)"
  },
  juosta: {
    pusiaujo: "Pusiaujo klimato juosta", subekvatorinis: "Subekvatorinė klimato juosta", atograzu: "Atogrąžų klimato juosta",
    subtropinis: "Subtropinė klimato juosta", vidutinis: "Vidutinių platumų klimato juosta", subarktinis: "Subarktinė klimato juosta",
    arktinis: "Arktinė klimato juosta", antarktinis: "Antarktinė klimato juosta"
  },
  tipas: {
    jurinis: "jūrinis klimatas", zemyninis: "žemyninis klimatas", musoninis: "musoninis klimatas",
    "vidutiniskai-zemyninis": "vidutiniškai žemyninis klimatas", vidurzemio: "Viduržemio jūros tipo klimatas"
  },
  zem: { europa: "Europa", azija: "Azija", afrika: "Afrika", "s-amerika": "Šiaurės Amerika", "p-amerika": "Pietų Amerika", australija: "Australija ir Okeanija", antarktida: "Antarktida" },
  pusr: { s: "Šiaurės pusrutulis", p: "Pietų pusrutulis" },
  men: ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"],
  menV: ["sausis", "vasaris", "kovas", "balandis", "gegužė", "birželis", "liepa", "rugpjūtis", "rugsėjis", "spalis", "lapkritis", "gruodis"],
  /* ---------- užuominos ---------- */
  uz: {
    klim: "Klimatograma", saule: "Saulė vidurdienį", zona: "Geografinė zona", juosta: "Klimato juosta",
    uz0: "Gamta", uz1: "Gamta", uz2: "Gamta", rel: "Reljefas ir vandenys", zem: "Žemynas",
    klimMet: "Vid. metų temperatūra {t} °C · per metus {p} mm kritulių",
    klimT: "temperatūra, °C", klimP: "krituliai, mm",
    saulePie: "Per lygiadienį Saulė vidurdienį pakyla {a}° virš horizonto ir šviečia pietų pusėje.",
    sauleSia: "Per lygiadienį Saulė vidurdienį pakyla {a}° virš horizonto ir šviečia šiaurės pusėje.",
    sauleZen: "Per lygiadienį Saulė vidurdienį pakyla {a}° – ji beveik virš galvos.",
    sauleHor: "Per lygiadienį Saulė vidurdienį vos matoma ties horizontu ({a}°).",
    poliar: "Čia būna poliarinė diena ir poliarinė naktis.",
    relT: "Reljefas: {r}.", vanT: "Vandenys: {v}.", vanNera: "Didelių vandens telkinių arti nėra.",
    altT: "Aukštis virš jūros lygio – apie {a} m.",
    kaina: "−{n} %", nemokama: "nemokama", atverti: "Atverti", atverta: "atverta",
    uzrakinta: "užrakinta", kiek: "Užuominos", kiekP: "kuo mažiau atversi – tuo daugiau taškų",
    pasirink: "Pasirink VIENĄ užuominą"
  },
  /* ---------- žaidimas ---------- */
  z: {
    signalas: "Signalas", sigNr: "{n} signalas iš {m}", tsk: "tšk.",
    kur: "Kur nusileidome?", kurH: "Apsidairyk, rink užuominas ir padėk smeigtuką žemėlapyje.",
    leidziames: "Leidžiamės…", leidH: "Kapsulė gaudo Kapitono švyturio signalą.",
    kKlim: "Kuri klimatograma tinka šiai vietai?", kKlimH: "Nusileidome čia: {z}. {p}.",
    kZona: "Kurioje geografinėje zonoje nusileidome?", kZonaH: "Apžiūrėk kraštovaizdį ir klimatogramą.",
    kJuosta: "Kurioje klimato juostoje nusileidome?", kJuostaH: "Apžiūrėk kraštovaizdį ir klimatogramą.",
    tabU: "Užuominos", tabZ: "Žemėlapis", speti: "SPĖTI!", iZem: "Į žemėlapį →",
    padek: "<b>Paliesk žemėlapį</b> – padėk smeigtuką ten, kur, tavo manymu, esame.", padeta: "Smeigtukas padėtas. Gali jį perkelti arba <b>spėti</b>.",
    pusiaujas: "pusiaujas", atogr: "atogrąžos", polR: "poliaratis", asigalis: "Pietų ašigalis",
    priart: "Priartinti", nutol: "Nutolinti",
    r3: "Signalas pagautas!", r2: "Visai arti!", r1: "Tolokai…", r0: "Per toli – signalas nepagautas",
    rKm: "Tavo smeigtukas – už <b>{km} km</b>", rCia: "Nusileidome čia:", rFaktas: "Kodėl čia taip?", rTsk: "+{n} tšk.",
    rEn: "Signalas: {n}", rAltOk: "Teisingai!", rAltNe: "Ne visai…", rAltAts: "Teisingas atsakymas: <b>{a}</b>.",
    toliau: "Toliau →", kitas: "Kitas signalas →", iFinala: "Paskutinis signalas →",
    iseiti: "Ar tikrai baigti kelionę? Jos taškai nebus įskaityti.", taip: "Baigti", ne: "Žaisti toliau",
    enMaza: "Signalas silpsta!", prarasta: "Signalas prarastas…", prarastaT: "Švyturio signalas visai nusilpo – per daug užuominų ir per tolimi smeigtukai. Kelionė baigėsi anksčiau: surinkta {t} tšk.",
    naujaKel: "Nauja kelionė", meniu: "Į meniu",
    km: "{n} km"
  },
  fin: {
    pavad: "Paskutinis signalas", atejo: "PASKUTINIS SIGNALAS!",
    kss: "„…kššš… čia… kšš… Kapitonas… kššš… raskite mane!..“",
    taisykle: "Signalas stiprus, bet trumpas: turi tik <b>klimatogramą</b> ir <b>vieną</b> pasirinktą užuominą. Per <b>{s} s</b> padėk smeigtuką ne toliau kaip už <b>{km} km</b>!",
    pirmyn: "Gaudyti signalą!", laikas: "{s} s", liko: "Liko", ribos: "tikslumas – {km} km",
    pagauta: "Signalas pagautas!", radai: "Radai: {d}!", radaiT: "Kapsulė nusileido prie Kapitono stovyklos. {v} – {k} km nuo tavo smeigtuko.",
    zv: "Kelionės taškai: {t} iš {m} ({p} %)", atrak: "Atrakinta ekspedicija „{e}“!",
    kita: "Kita ekspedicija →", darKarta: "Keliauti dar kartą",
    nepavyko: "Signalas nutrūko…", nepT: "Smeigtukas – už {km} km, o reikėjo ne toliau kaip {r} km. Signalas sklido iš čia: {v}.", nepLaikas: "Laikas baigėsi, o smeigtuko nepadėjai. Signalas sklido iš čia: {v}.",
    dar: "Bandyti dar kartą", darT: "Švyturys dar kartą sužibo – kita vieta, paskutinis bandymas!",
    isgelb: "KAPITONAS IŠGELBĖTAS!", isgelbT: "„Žinojau, kad mane rasi! Tu – tikras pasaulio žinovas“, – šypsosi Kapitonas Kompasas. Visi jo daiktai surinkti, o kelionė aplink pasaulį baigėsi laimingai.",
    isgelbB: "Valio!"
  },
  kaip: [
    "Kiekviena kelionė – 8 signalai. Kapsulė nusileidžia vietoje, iš kurios sklinda signalas, o tu matai tos <b>geografinės zonos</b> kraštovaizdį.",
    "Atversk užuominas: <b>klimatogramą</b>, Saulės aukštį vidurdienį, geografinę zoną, klimato juostą ir kitas. Kiekviena atverta užuomina mažina taškus ir eikvoja signalo energiją.",
    "Padėk smeigtuką pasaulio žemėlapyje. Kuo arčiau tikrosios vietos – tuo daugiau taškų ir energijos.",
    "Po 8 signalų ateina <b>Paskutinis signalas</b>: tik klimatograma, viena užuomina ir 45 sekundės. Pataikyk – ir rasi Kapitono daiktą!",
    "Saulės aukštis vidurdienį per lygiadienį = 90° − geografinė platuma. Jei Saulė šviečia pietų pusėje – esi Šiaurės pusrutulyje, jei šiaurės pusėje – Pietų."
  ],
  /* ---------- žinynas (trumpa teorija) ---------- */
  zinynas: "Žinynas",
  zin: [
    ["Klimato juostos", [
      "<b>Pagrindinės</b> juostos – pusiaujo, atogrąžų, vidutinių platumų, arktinė ir antarktinė. Jose ištisus metus vyrauja tos pačios oro masės.",
      "<b>Pereinamosios</b> juostos turi priešdėlį „sub-“: subekvatorinė, subtropinė, subarktinė, subantarktinė. Jose oro masės keičiasi: vasarą ateina iš pusiaujo pusės, žiemą – iš ašigalio pusės.",
      "Toje pačioje juostoje klimatas gali skirtis: <b>jūrinis</b> – maža metinė temperatūrų amplitudė, krituliai tolygūs; <b>žemyninis</b> – didelė amplitudė, kritulių mažai; <b>musoninis</b> – vasarą liūtys, žiema sausa; <b>Viduržemio jūros</b> – karšta sausa vasara, lietinga žiema."
    ]],
    ["Geografinės zonos", [
      "Zona priklauso nuo to, kiek gaunama <b>šilumos ir drėgmės</b>. Keliaujant nuo ašigalio pusiaujo link zonos keičia viena kitą.",
      "<b>Arktinės dykumos</b> – ledas, sniegas, tik samanos ir kerpės; net vasarą vos apie 0 °C.",
      "<b>Tundra</b> – vasara trumpa ir vėsi (šilčiausio mėnesio vidurkis ne didesnis kaip apie +10 °C), amžinasis įšalas; samanos, kerpės, žemaūgiai beržai ir karklai. <b>Miškatundrėje</b> tarp tundros jau auga reti medžiai.",
      "<b>Taiga</b> – ilga šalta žiema; spygliuočių miškai (eglės, pušys, maumedžiai). <b>Mišrieji miškai</b> – spygliuočiai kartu su lapuočiais (čia yra ir Lietuva). <b>Plačialapiai miškai</b> – ąžuolai, bukai, klevai, liepos; žiemos švelnesnės.",
      "<b>Miškastepė</b> – miško guotai kaitaliojasi su pievomis. <b>Stepė</b> – bemedės žolių lygumos, sausoka karšta vasara, derlingi juodžemiai.",
      "<b>Vidutinių platumų pusdykumės ir dykumos</b> – karšta vasara, šalta žiema, kritulių labai mažai.",
      "<b>Kietalapiai miškai ir krūmynai</b> – Viduržemio jūros tipo klimatas; alyvmedžiai, akmeniniai ir kamštiniai ąžuolai. <b>Subtropiniai drėgnieji miškai</b> – karšta drėgna vasara, švelni žiema, visžaliai medžiai.",
      "<b>Atogrąžų dykumos</b> – karšta ir sausa visus metus (Sachara, Namibas, Atakama). <b>Savanos</b> – karšta visus metus, aiškiai skiriasi lietingasis ir sausasis sezonai; žolės su pavieniais medžiais (akacijos, baobabai).",
      "<b>Drėgnieji pusiaujo miškai</b> – karšta ir drėgna visus metus, lyja beveik kasdien; daugiaaukščiai visžaliai miškai.",
      "<b>Aukštuminis zoniškumas</b> – kylant į kalnus temperatūra krinta maždaug 0,6 °C kas 100 m, todėl zonos keičiasi panašiai kaip keliaujant ašigalio link."
    ]],
    ["Kaip skaityti klimatogramą", [
      "Raudona linija – kiekvieno mėnesio vidutinė temperatūra (°C, kairėje), mėlyni stulpeliai – kritulių kiekis (mm, dešinėje). I–XII – metų mėnesiai.",
      "Jei šilčiausi mėnesiai VI–VIII – vieta Šiaurės pusrutulyje, jei XII–II – Pietų pusrutulyje.",
      "Temperatūra visus metus beveik vienoda ir aukšta – arti pusiaujo. Didelis vasaros ir žiemos skirtumas – žemyno gilumoje, toli nuo vandenyno."
    ]],
    ["Saulės aukštis vidurdienį", [
      "Per pavasario ir rudens lygiadienį Saulės aukštis vidurdienį = <b>90° − geografinė platuma</b>. Pvz., Vilniuje (apie 55° š. pl.) – apie 35°, ant pusiaujo – 90° (Saulė zenite).",
      "Šiaurės pusrutulyje vidurdienį Saulė šviečia pietuose, Pietų pusrutulyje – šiaurėje."
    ]]
  ]
};
