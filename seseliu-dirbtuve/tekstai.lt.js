/* Šešėlių dirbtuvė – visi mokiniui rodomi tekstai (lietuvių k.). Verčiant užtenka išversti šį failą.
   Tema – šviesa ir šešėlis. Dailės bendrojoje programoje „Šviesa ir šešėliai“, „Apimtinių trimačių formų vaizdavimas plokštumoje“, „toninė įvairovė“ – 7–8 kl. turinys;
   pelytės žaidimas („Šešėlių slėpynės“) tinka ir jaunesniems, todėl žaidimas rodomas 4–8 kl.
   „Savasis šešėlis“ ir „krintantis šešėlis“ – įprasti piešimo mokymo terminai (programoje jie atskirai neįvardyti). */
window.MK_T = {
  title: "Šešėlių dirbtuvė",
  h1: "Šešėlių dirbtuvė",
  lead: "Nuvesk peliuką ar pelytę per naktinę dirbtuvę slėpdamasis šešėliuose ir atpažink daiktus iš jų šešėlių – taip mokaisi suprasti, kaip krinta šviesa ir kur atsiranda šešėlis.",
  note: n => `Dirbtuvės lentynose – daiktų: ${n}. Kiekvieną kartą ant stalo atsiduria vis kiti.`,
  seen: (a, n) => `Tavo jau matyti daiktai: ${a} iš ${n}`,
  levelsT: "Žaidimai",
  modes: {
    slepynes: { name: "Šešėlių slėpynės", sub: "Naktis dirbtuvėje: vesk peliuką ar pelytę iki durų – slėpkis šešėliuose, stumdyk dėžes, graužk sūrį ir virves" },
    teatras: { name: "Kieno šešėlis?", sub: "Šešėlių teatras: kuo greičiau atpažink, kurio daikto šešėlis ant širmos" },
    ivadas: { name: "Lempos pamoka", sub: "Trumpas įvadas: šešėlio kryptis, ilgis, šviesiausia ir tamsiausia vieta" }
  },
  sl: { az: "◄ sukti lempą ►", el: "aukštis" },
  grade: "4–8 kl.",
  levels: {
    l1: { name: "Šešėlio kryptis", sub: "Suk lempą aplink daiktą, kad šešėlis kristų į pažymėtą vietą" },
    l2: { name: "Šešėlio ilgis", sub: "Kelk ir leisk lempą: žemai – šešėlis ilgas, aukštai – trumpas" },
    l3: { name: "Kur lempa?", sub: "Pagal šešėlį nuspręsk, iš kur šviečia šviesa" },
    l4: { name: "Šviesiausia ir tamsiausia", sub: "Parodyk šviesiausią ir tamsiausią daikto vietą" },
    l5: { name: "Tonai", sub: "Gipsiniai modeliai: rikiuok vietas nuo šviesiausios iki tamsiausios" },
    l6: { name: "Natiurmortas", sub: "Keli daiktai kartu ir visų rūšių užduotys" }
  },
  ins: {
    dir: "Suk lempą, kad šešėlis uždengtų punktyru pažymėtą plotą.",
    len: "Suk, kelk ir leisk lempą, kad šešėlis uždengtų punktyru pažymėtą plotą.",
    lamp: "Lempa paslėpta. Pagal šešėlį nuspręsk, kurioje vietoje ji šviečia.",
    spot1: "Paliesk šviesiausią daikto vietą.",
    spot2: "Dabar paliesk tamsiausią daikto vietą.",
    spot1m: "Paliesk šviesiausią vietą ant daiktų.",
    spot2m: "Dabar paliesk tamsiausią vietą ant daiktų.",
    tone: "Paliesk pažymėtas vietas iš eilės – nuo šviesiausios iki tamsiausios."
  },
  hint: {
    dirT: "Stumdyk geltoną rutuliuką – lempa suksis aplink daiktą.", lenT: "Apatinis slankiklis lempą suka, dešinysis – kelia ir leidžia.",
    dirK: "Stumdyk slankiklį arba spausk rodykles ← →. Enter – tikrinti.", lenK: "Slankikliai arba rodyklės: ← → suka, ↑ ↓ kelia ir leidžia. Enter – tikrinti.",
    lamp: "Paliesk vieną iš sunumeruotų lempų.", spot: "Paliesk daiktą toje vietoje.", tone: "Paliesk raide pažymėtą vietą."
  },
  btn: { check: "Tikrinti", next: "Toliau", finish: "Baigti", exit: "Baigti" },
  hud: { task: (i, n) => `${i} / ${n}`, order: "Eilė:" },
  fb: {
    okDir: "Sutampa! Šešėlis visada krinta į priešingą pusę nei šviesa.",
    okLen: "Sutampa! Kuo žemiau lempa, tuo ilgesnis šešėlis.",
    missSide: "Šešėlis krinta ne į tą pusę. Suk lempą aplink daiktą.",
    missShort: "Šešėlis per trumpas – nuleisk lempą žemiau.",
    missLong: "Šešėlis per ilgas – pakelk lempą aukščiau.",
    missNear: "Beveik! Dar truputį pataisyk lempos vietą.",
    okLamp: "Teisingai! Lempa visada yra priešingoje pusėje nei šešėlis.",
    lampOpp: "Ne. Šešėlis krinta tolyn nuo lempos, todėl lempa – kitoje daikto pusėje.",
    lampHigh: "Ne. Taip aukštai pakelta lempa mestų trumpesnį šešėlį.",
    lampLow: "Ne. Taip žemai nuleista lempa mestų ilgesnį šešėlį.",
    lampSide: "Ne. Iš čia šviečiant šešėlis kristų į kitą pusę.",
    okSpot1: "Taip! Šviesiausia ten, kur paviršius atsuktas tiesiai į lempą.",
    noSpot1: "Čia ne šviesiausia vieta. Ieškok paviršiaus, atsukto į lempą.",
    okSpot2: "Taip! Tamsiausia ten, kur šviesa nepasiekia, – tai savasis daikto šešėlis.",
    noSpot2: "Čia ne tamsiausia vieta. Ieškok pusės, nusuktos nuo lempos.",
    spotMiss: "Paliesk patį daiktą.",
    toneOk: "Taip!",
    toneNo: "Ne – tarp likusių yra šviesesnė vieta. Pažiūrėk atidžiau.",
    toneDone: "Puiku! Nuo šviesos iki šešėlio – taip dailininkai mato tonus.",
    reveal: "Teisingas atsakymas parodytas. Įsižiūrėk ir eik toliau."
  },
  rep: {
    title: "Darbas baigtas!", points: (a, b) => `Taškai: ${a} iš ${b}`, fresh: n => `Nauji daiktai tavo kolekcijoje: ${n}`,
    line: ["Šešėliai dar slepia paslapčių – pabandyk dar kartą.", "Geras darbas!", "Meistriškai – šviesą ir šešėlius matai kaip dailininkas!"],
    again: "Dar kartą", next: "Kita užduotis", menu: "Į užduočių sąrašą"
  },
  learnT: "Dailininko užrašai",
  learn: [
    { name: "Šviesa ir šešėlis", html: "<p>Kai į daiktą šviečia lempa, viena jo pusė būna <b>apšviesta</b>, o kita lieka <b>šešėlyje</b>. Kur šviesa nepasiekia paties daikto paviršiaus, matome <b>savąjį šešėlį</b>. Šešėlis, kurį daiktas meta ant stalo ar ant kitų daiktų, vadinamas <b>krintančiu šešėliu</b>.</p><p>Būtent šviesa ir šešėliai leidžia suprasti, kad daiktas yra trimatis, o ne plokščias.</p>" },
    { name: "Šešėlio kryptis ir ilgis", html: "<p>Šešėlis visada krinta į <b>priešingą pusę</b> nei šviesa: lempa kairėje – šešėlis dešinėje.</p><p>Kuo <b>žemiau</b> šviesos šaltinis, tuo šešėlis <b>ilgesnis</b>; kuo <b>aukščiau</b> – tuo <b>trumpesnis</b>. Taip būna ir lauke: vidurdienį šešėliai trumpi, o vakare ilgi.</p>" },
    { name: "Tonai ir apimtis", html: "<p>Piešdami apimtį dailininkai naudoja <b>tonus</b> – nuo šviesiausio iki tamsiausio. Šviesiausia ten, kur paviršius atsuktas tiesiai į šviesą. Kuo labiau paviršius nuo šviesos nusisuka, tuo tonas tamsesnis.</p><p>Laipsniški tonų perėjimai padeda plokščiame lape pavaizduoti apimtinę, trimatę formą. Todėl mokantis piešti dažnai piešiami balti gipsiniai modeliai – ant jų tonai matyti geriausiai.</p>" },
    { name: "Kaip žaisti", html: "<p><b>Šešėlių slėpynės.</b> Vesk savo herojų pirštu (vairalazdė atsiranda ten, kur palieti ekraną) arba rodyklėmis. Šviesoje pildosi pastebėjimo juosta – spėk pasislėpti šešėlyje, kol ji neprisipildė. Priėjęs prie mėlynos dėžės, sūrio, virvės kuoliuko, kabelio ar jungiklio, spausk veiksmo mygtuką (kompiuteryje – tarpo klavišą): herojus stums, grauš arba perjungs. Oranžinis mygtukas grindyse veikia, kol ant jo stovi herojus arba dėžė; ant grotelių dėžės užstumti negalima. Jei lempa pastebi, kambarys prasideda iš naujo.</p><p><b>Kieno šešėlis?</b> Ant širmos – paslėpto daikto šešėlis. Kuo greičiau paliesk daiktą, kuriam jis priklauso. Teisingi atsakymai iš eilės didina taškų daugiklį, klaida atima laiko.</p>" }
  ],
  teatras: { time: "Laikas", score: n => `${n} tšk.`, go: "Kieno šešėlis?", stage: ["Daiktas vartosi", "Šešėlis suspaustas", "Matyti tik dalis šešėlio", "Viskas kartu"], stageUp: "Sunkiau!", ok: ["Taip!", "Tiksliai!", "Greita akis!"], no: n => `Ne – tai ${n}.`,
    title: "Laikas baigėsi!", res: (ok, n) => `Atpažinti šešėliai: ${ok} iš ${n}`, best: n => `Ilgiausia serija: ${n}`, lines: ["Šešėliai apgaulingi – pabandyk dar kartą.", "Gera akis!", "Šešėlių teatro žvaigždė!"] },
  slepynes: {
    floor: { "1": { name: "1 aukštas", sub: "Šešėliai ir lempos" }, "2": { name: "2 aukštas", sub: "Stumdomos dėžės" }, "3": { name: "3 aukštas", sub: "Jungikliai ir mygtukai" }, "4": { name: "4 aukštas", sub: "Vartai, lempos ir urveliai" }, b: { name: "Bandomieji kambariai", sub: "Sūris, virvė, kabelis ir katinas" } },
    pickT: "Pasirink kambarį", pickS: (d, n) => `Įveikta kambarių: ${d} iš ${n}`, soon: "Kiti aukštai – netrukus.",
    room: n => `${n} kambarys`, tubes: (a, n) => `Tūbelės ${a}/${n}`, act: { push: "Stumti", gnaw: "Graužti", sw: "Jungti", hole: "Lįsti", none: "Veiksmas" }, timer: s => `Laikmatis: ${s} s`, keyHint: "tarpas", restart: "Pradėti kambarį iš naujo",
    tips: { "1-1": w => `Vesk ${w.acc} pirštu arba rodyklėmis. Šviesoje pildosi pastebėjimo juosta – slėpkis šešėliuose ir pasiek duris.`, "2-1": "Mėlyną dėžę galima pastumti: prieik prie jos ir spausk „Stumti“.", "3-1": "Jungiklį galima perjungti: prieik prie jo ir spausk „Jungti“.", "3-2": "Oranžinis mygtukas grindyse veikia tik tol, kol ant jo kas nors stovi.", "3-4": "Jungiklis su laikrodžiu lempą užgesina tik kelioms sekundėms.",
      "4-1": "Vartai su šviesos jutikliu: kol jutiklis apšviestas (dega raudonai) – vartai uždaryti. Kai ant jutiklio krenta šešėlis – atsidaro.", "4-2": "Lempa kabo ant virvės: nugraužus virvę prie kuoliuko, lempa nusileidžia. Tada jos šviesa krenta arčiau, o šešėliai pailgėja.", "4-3": "Prožektorius stovi ant vežimėlio – jį galima stumdyti kaip dėžę. Šviečia jis vis į tą pačią pusę.", "4-4": "Urvelis: įlindus pro vieną angą, išlendama pro kitą tos pačios spalvos. Pralenda tik pelytė.", "4-5": "Čia du kambariai: už durų – antras, o pro tas pačias duris galima grįžti. Laidai, einantys pro duris, valdo kito kambario lempas.", "4-5b": "Antras kambarys. Jei ko nors trūksta – grįžk pro duris apačioje.",
      "4-6": "Šio jutiklio vartai – kitame kambaryje: jo laidas eina pro duris.", "4-7": "Urvelis gali vesti ir į kitą kambarį. Vielos tvorelė pelytės nepraleidžia, o šviesą – praleidžia.",
      "4-8": "Šios virvės eina į kitą kambarį: nugrauši čia – maišas nukris ten. Kuoliukas ir jo maišas – tos pačios spalvos.", "4-8b": "Prožektorius šluoja pirmyn ir atgal.",
      "4-9": "Dėžę galima prastumti pro duris. Kitame kambaryje ji važiuoja tiesiai, kol į ką nors atsiremia.", "4-10": "Trys kambariai. Prieš ką nors darydamas apsidairyk, kur veda laidai.", "b-1": "Sūrį galima pragraužti: prieik prie jo ir spausk „Graužti“.", "b-2": "Virvė laiko pakabintą maišą. Ją galima nugraužti prie kuoliuko.", "b-3": "Kabelį galima nugraužti ten, kur raudonas kištukas.", "b-4": "Katinas mato, kas priešais jį (žalsvas žvilgsnis). Prisilietus – pagauna." },
    seen: "Lempa pastebėjo! Kambarys prasideda iš naujo.", cat: "Katinas pagavo! Kambarys prasideda iš naujo.", catSaw: "Katinas pamatė! Kambarys prasideda iš naujo.", stuck: "Į tą pusę dėžė nepasistumia.", farSack: "Kitame kambaryje nukrito maišas.", tube: "Dažų tūbelė!", door: "Pavyko!", next: "Kitas kambarys", rooms: "Kambarių sąrašas",
    /* pinigėliai, namelis, parduotuvė */
    nm: { play: "Žaisti", goIn: "Į vidų", goOut: "Į lauką", shop: "Parduotuvė", wear: "Rūbai", home: "← Namelis", close: "Uždaryti", coins: "Pinigėliai", have: "✓ Turiu", on: "✓ Dėviu", put: "Apsirengti",
      shopT: { l: "Parduotuvė: kiemui", v: "Parduotuvė: kambariui" }, wearT: "Rūbai", look: "Paliesk daiktą – pamatysi, kaip jis atrodys. Patiko? Pirk.", lookW: "Paliesk rūbą – herojus jį pasimatuos.",
      buy: n => `Pirkti už ${n}`, poor: n => `Trūksta ${n}` },
    /* herojus: peliukas arba pelytė */
    hero: { title: "Pasirink herojų", sub: "Vėliau herojų galėsi pakeisti parduotuvėje, skiltyje „Rūbai“.", b: "Peliukas", g: "Pelytė", change: "Keisti herojų" },
    who: { b: { acc: "peliuką" }, g: { acc: "pelytę" } },
    slots: { top: { b: "Marškinėliai", g: "Suknelės" }, shoes: "Batai", scarf: "Šalikai", hat: "Kepurės" },
    wear: { m0: "Žalsvi su geltona juosta", m1: "Oranžiniai", m2: "Violetiniai", m3: "Raudoni", m4: "Geltoni", m5: "Juodi su geltona juosta",
      s0: "Rožinė suknelė", s1: "Violetinė suknelė", s2: "Žalsva suknelė", s3: "Geltona suknelė", s4: "Mėlyna suknelė", s5: "Raudona suknelė",
      b0: "Raudoni sportbačiai", b1: "Mėlyni sportbačiai", b2: "Geltoni sportbačiai", b3: "Žali sportbačiai", b4: "Violetiniai sportbačiai", b5: "Balti sportbačiai",
      k0: "Be šaliko", k1: "Raudonas šalikas", k2: "Geltonas šalikas", k3: "Mėlynas šalikas", k4: "Žalias šalikas",
      h0: "Raudona beretė", h1: "Mėlyna beretė", h2: "Mėlyna kepurė su snapeliu", h3: "Geltona kepurė su snapeliu", h4: "Žalia megzta kepurė", h5: "Rožinė megzta kepurė" },
    items: { takelis: "Sagų takelis", lysve: "Gėlių lysvė", medis: "Medelis vazone", supynes: "Sūpynės iš pieštukų", baseinas: "Baseinas iš skardinės", augalas: "Kambarinė gėlė", uzuolaidos: "Užuolaidos", laikrodis: "Sieninis laikrodis", komoda: "Komoda", akvariumas: "Akvariumas", televizorius: "Televizorius", saldytuvas: "Šaldytuvas",
      kilimelis: "Kilimėlis prie durų", vazonas: "Gėlės antpirštyje", pastas: "Pašto dėžutė", suoliukas: "Suoliukas", zibintas: "Žibintas", tvorele: "Degtukų tvorelė", girlianda: "Lempučių girlianda", masina: "Peliamobilis",
      lova: "Lova iš degtukų dėžutės", kilimas: "Apvalus kilimas", stalas: "Stalas iš siūlų ritės", lentyna: "Knygų lentyna", paveikslas: "Paveikslas", lempa: "Toršeras", fotelis: "Fotelis", molbertas: "Molbertas" },
    tubeCoin: v => `Dažų tūbelė! +${v}`, tubeEmpty: "Tuščia tūbelė – dažų joje vėl bus po valandos.",
    earn: (e, cn) => `Uždirbta: <b>+${e.total}</b> ${cn}` + ((e.bonus || e.tubes) ? ` <small>(${[e.room ? "kambarys " + e.room : "", e.bonus ? "aukšto premija " + e.bonus : "", e.tubes ? "tūbelės " + e.tubes : ""].filter(Boolean).join(", ")})</small>` : ""),
    won: "Kambarys įveiktas!", wonL: ["Pavyko! Kitą kartą pabandyk nepakliūti lempoms.", "Gerai slapstaisi!", "Tobula – nė karto nepastebėta ir visos tūbelės surinktos!"], res: (t, n, f) => `Dažų tūbelės: ${t} iš ${n} · pastebėta kartų: ${f}`, hint3: "Trims žvaigždutėms: nė karto nepakliūk ir surink visas tūbeles." },
  daiktai: {
    kubas: "Kubas", gretasienis: "Stačiakampis gretasienis", rutulys: "Rutulys", ritinys: "Ritinys", kugis: "Kūgis", piramide: "Piramidė", prizme3: "Trikampė prizmė", prizme6: "Šešiakampė prizmė", pusrutulis: "Pusrutulis", toras: "Žiedas",
    oktaedras: "Oktaedras", nupjautinis: "Nupjautinis kūgis", tetraedras: "Trikampė piramidė", vamzdis: "Vamzdis", laiptuota: "Laiptuota piramidė", obeliskas: "Obeliskas", zvaigzde: "Žvaigždė", sirdis: "Širdis", menulis: "Mėnulio pjautuvas", krumpliaratis: "Krumpliaratis",
    puodelis: "Puodelis", arbatinukas: "Arbatinukas", asotis: "Ąsotis", vaza: "Vaza", butelis: "Butelis", stikline: "Stiklinė", taure: "Taurė", dubuo: "Dubuo", lekste: "Lėkštė", puodas: "Puodas", keptuve: "Keptuvė", druskine: "Druskinė", kocelas: "Kočėlas",
    piltuvelis: "Piltuvėlis", termosas: "Termosas", zvakide: "Žvakidė", zvake: "Žvakė", kavinukas: "Kavinukas", kibiras: "Kibiras", laistytuvas: "Laistytuvas", statine: "Statinė", grustuve: "Grūstuvė", puodyne: "Puodynė", gele: "Gėlė vazone", "siulu-rite": "Siūlų ritė", akvariumas: "Akvariumas",
    obuolys: "Obuolys", kriause: "Kriaušė", apelsinas: "Apelsinas", citrina: "Citrina", slyva: "Slyva", vysnios: "Vyšnios", arbuzas: "Arbūzas", moliugas: "Moliūgas", morka: "Morka", baklazanas: "Baklažanas", pomidoras: "Pomidoras", baravykas: "Baravykas", musmire: "Musmirė",
    bananas: "Bananas", braske: "Braškė", ananasas: "Ananasas", svogunas: "Svogūnas", cesnakas: "Česnakas", kiausinis: "Kiaušinis", gile: "Gilė", paprika: "Paprika", ridikelis: "Ridikėlis", kukuruzas: "Kukurūzo burbuolė", eglute: "Eglutė", medis: "Medis", akmuo: "Akmuo", kristalas: "Kristalas",
    suris: "Sūris", tortas: "Tortas", keksiukas: "Keksiukas", ledai: "Ledai", spurga: "Spurga", duona: "Duonos kepalas", saldainis: "Saldainis", mesainis: "Mėsainis",
    kamuolys: "Kamuolys", vilkelis: "Vilkelis", "ziedu-piramide": "Žiedų piramidė", kubeliai: "Kubelių bokštas", "sniego-senis": "Sniego senis", raketa: "Raketa", keglis: "Kėglis", pestininkas: "Šachmatų pėstininkas", "bokstas-s": "Šachmatų bokštas", rikis: "Šachmatų rikis",
    matrioska: "Matrioška", robotas: "Robotas", masinele: "Mašinėlė", traukinukas: "Garvežys", laivelis: "Laivelis", namelis: "Namelis", pilis: "Pilies bokštas", svyturys: "Švyturys", malunas: "Vėjo malūnas", bugnas: "Būgnas", varpelis: "Varpelis", skrybele: "Skrybėlė", kepure: "Kepurė",
    karuna: "Karūna", dovana: "Dovanų dėžutė", knyga: "Knyga", "knygu-kruva": "Knygų krūva", piestukas: "Pieštukas", piestukine: "Pieštukinė", zadintuvas: "Žadintuvas", "smelio-laikrodis": "Smėlio laikrodis", zibintas: "Žibintas", "staline-lempa": "Stalinė lempa", gaublys: "Gaublys",
    planeta: "Planetos modelis", trofejus: "Nugalėtojo taurė", taburete: "Taburetė", staliukas: "Staliukas", kede: "Kėdė", laiptai: "Laiptai", arka: "Arka", kolona: "Kolona", svarmuo: "Svarmuo", lamzdelis: "Lamzdelis", birbyne: "Birbynė", kankles: "Kanklės", lagaminas: "Lagaminas",
    batas: "Aulinis batas", varztas: "Varžtas", fotoaparatas: "Fotoaparatas", inkilas: "Inkilas", palapine: "Palapinė", sulinys: "Šulinys", "kelio-kugis": "Kelio kūgis", antis: "Guminė antis", pingvinas: "Pingvinas", meskiukas: "Pliušinis meškiukas", sraige: "Sraigė", boruze: "Boružė",
    vezlys: "Vėžlys", paukstelis: "Paukštelis", ufo: "Skraidanti lėkštė"
  }
};
