/* Plytelių arena – visi mokiniui matomi lietuviški tekstai. Angliški žodžiai ir sakiniai – duom/ rinkmenose. */
window.MK_T = {
  title: "Plytelių arena",
  lead: "Aštuoni peliukai, trylika plytelių danguje ir viena taisyklė. Stok ant tinkamo angliško žodžio – klaidingos plytelės nukrenta!",
  note: "Bakstelėk plytelę – tavo peliukas pats nubėgs. Kompiuteryje: pelė, rodyklės + Enter arba klavišai ant plytelių.",
  arenos: "Arenos", kolekcija: "Kepurių kolekcija", taisykles: "Taisyklės", zaisti: "Žaisti", uzrakinta: "Atrakins ankstesnės arenos žvaigždutė",
  a: {
    7: ["7 klasė", "Pradžios arena: pagrindiniai žodžiai ir laikai"],
    8: ["8 klasė", "Debesų arena: Present Perfect, modaliniai, frazės"],
    9: ["9 klasė", "Vėjų arena: sąlygos sakiniai, žodžių daryba"],
    10: ["10 klasė", "Čempionų arena: viskas iš karto ir greičiau"]
  },
  rekordas: "Rekordas", laimeta: "Laimėta raundų", zvaigzdutes: "Žvaigždutės",
  /* žaidimo ekranas */
  raundas: "Raundas", is: "iš", tu: "TU", liko: "Liko", laikas: "LAIKAS!", pasiruosk: "Pasiruošk!", pirmyn: "Pirmyn!",
  patarimas: "Bakstelėk plytelę – peliukas nubėgs",
  patarimasK: "Spausk plytelę arba jos klavišą",
  iseiti: "Baigti žaidimą", iseitiKl: "Ar tikrai baigti? Šių rungtynių rezultatas nebus išsaugotas.", taip: "Baigti", ne: "Žaisti toliau",
  teisingai: ["Teisingai!", "Puiku!", "Šaunu!", "Taip!", "Tiksliai!", "Valio!"], serija: "iš eilės",
  nukrito: "Plytelė nukrito!", stovejai: "Tu stovėjai ant:", teisingos: "Teisingos plytelės:", teisinga: "Teisinga plytelė:", taisykle: "Taisyklė", sakinys: "Teisingas sakinys", toliau: "Toliau",
  gyvybes: ["Liko 2 gyvybės.", "Liko 1 gyvybė – atsargiai!", "Gyvybių nebeliko."],
  varzovai: { 0: "Visi varžovai iškrito!", 1: "Liko 1 varžovas", n: "Liko varžovų: {n}" },
  iskrito: "iškrito", paskutinis: "Tu – paskutinis arenoje!",
  /* pabaiga */
  pergale: "Pergalė!", baigta: "Rungtynės baigtos", pralaimeta: "Šįkart nukritai…",
  rezT: "Teisingi raundai: <b>{g} iš {n}</b> · Taškai: <b>{t}</b>", rezPask: "Likai paskutinis arenoje – varžovai iškrito!", rezNauja: "Nauja kepurė: <b>{k}</b>!", rezRek: "Naujas rekordas!",
  rezPral: "Nieko tokio – peržiūrėk „Taisykles“ ir bandyk dar kartą.",
  kita: "Kita arena →", visos: "Visos arenos",
  /* kolekcija */
  kolT: "Kepurių kolekcija", kolN: "Kepurės atsirakina laimint raundus. Pasirink, kurią dėvės tavo peliukas.", kolReikia: "Reikia {n} laimėtų raundų", kolReikiaZ: "Reikia {n} žvaigždučių", kolDevi: "Dėvi", kolImti: "Užsidėti", kolTuri: "Surinkta {a} iš {b}", kolIki: "Iki kitos kepurės: {n}",
  kep: { berete: "Beretė", snapelis: "Kepurė su snapeliu", megzta: "Megzta kepurė", sventine: "Šventinė kepurėlė", ausines: "Ausinės", cilindras: "Cilindras", burtininko: "Burtininko kepurė", sraigtas: "Kepurė su sraigtu", magistro: "Magistro kepurė", karuna: "Karūna" },
  /* taisyklės */
  teoT: "Taisyklės", teoN: "Trumpai apie viską, ko gali paklausti arenos kortelė. Angliški pavyzdžiai – žaliuose langeliuose.", teoPvz: "Pavyzdžiai",
  grupes: { gram: "Gramatika", zod: "Žodžiai ir kalbos dalys", dkt: "Daiktavardžiai", bdv: "Būdvardžiai", vks: "Veiksmažodžiai", frz: "Frazės ir žodžių daryba" },
  klavisai: "Klavišai: rodyklės ir Enter arba ženklas ant plytelės",

  /* ---------- raundų šablonai (naudoja raundai.js) ---------- */
  r: {
    klv: { n: "daiktavardis", v: "veiksmažodis", adj: "būdvardis", adv: "prieveiksmis", prep: "prielinksnis", pron: "įvardis", conj: "jungtukas", det: "žymimasis žodis", num: "skaitvardis", qw: "klausiamasis žodis" },
    klk: { n: "daiktavardžio", v: "veiksmažodžio", adj: "būdvardžio", adv: "prieveiksmio" },
    zw: "{w} – {kl} ({lt})", zw0: "{w} – {kl}", zwNe: "{w} – {kl} ({lt}), ne {ne}", zlt: "{w} – {lt}",
    kl: {
      n: ["Stok ant daiktavardžio – [[NOUN]]", "Daiktavardis pavadina daiktą, žmogų, gyvūną ar reiškinį (kas?)."],
      v: ["Stok ant veiksmažodžio – [[VERB]]", "Veiksmažodis reiškia veiksmą arba būseną (ką veikti?)."],
      adj: ["Stok ant būdvardžio – [[ADJECTIVE]]", "Būdvardis nusako, koks yra daiktas ar žmogus (koks? kokia?)."],
      adv: ["Stok ant prieveiksmio – [[ADVERB]]", "Prieveiksmis nusako, kaip, kada, kur ar kaip dažnai vyksta veiksmas."],
      prep: ["Stok ant prielinksnio – [[PREPOSITION]]", "Prielinksnis rodo vietą, laiką ar kryptį ir eina prieš daiktavardį: in the box, under the table."],
      pron: ["Stok ant įvardžio – [[PRONOUN]]", "Įvardis pavaduoja daiktavardį: he, them, myself, everyone."],
      qw: ["Stok ant klausiamojo žodžio – [[QUESTION WORD]]", "Klausiamuoju žodžiu pradedame klausimą: Where…? How often…?"]
    },
    dgs: { q: "Stok ant daugiskaitos formos – [[PLURAL]]", pap: "Daugiskaita reiškia daugiau nei vieną: cats, boxes, cities, children.",
      ok: "{pl} – daiktavardžio {w} daugiskaita", okNet: "{pl} – netaisyklinga daiktavardžio {w} daugiskaita", no: "{w} – vienaskaita (daugiskaita – {pl})" },
    dgs1: { q: "Kuri žodžio [[{w}]] daugiskaita taisyklinga?",
      tokia: "{pl} – šio žodžio daugiskaita tokia pati kaip vienaskaita: one {w}, two {pl}.", vy: "{pl} – balsis + y: pridedame tik -s.", os: "{pl} – šis žodis po -o gauna tik -s.", fs: "{pl} – išimtis: po -f pridedame tik -s.",
      oes: "{pl} – šis žodis po -o gauna -es.", es: "{pl} – po -s, -x, -ch, -sh pridedame -es.", ies: "{pl} – priebalsis + y: y virsta i ir pridedame -es.", ves: "{pl} – -f arba -fe virsta -ves.",
      net: "{pl} – netaisyklinga daiktavardžio {w} daugiskaita, ją reikia įsiminti.", abi: "Galima ir {pl2}.", kita: "{pl2} – taip pat taisyklinga žodžio {w} daugiskaita (kaip ir {pl}).",
      no: "{x} – tokios formos nėra; taisyklingai – {pl}.", sav: "{x} – savybinė forma (kieno?), o ne daugiskaita; taisyklingai – {pl}.", vns: "{w} – vienaskaita; daugiskaita – {pl}." },
    sk: { u: ["Stok ant nesuskaičiuojamo daiktavardžio – [[UNCOUNTABLE]]", "Nesuskaičiuojami daiktavardžiai neturi daugiskaitos ir prieš juos nerašome a / an: milk, money, homework."],
      c: ["Stok ant suskaičiuojamo daiktavardžio – [[COUNTABLE]]", "Suskaičiuojami daiktavardžiai turi daugiskaitą ir gali turėti a / an: a book – two books."],
      txU: "{w} ({lt}) – nesuskaičiuojamas: daugiskaitos neturi.", txC: "{w} ({lt}) – suskaičiuojamas: {art} {w}, two {pl}." },
    art: { q: { an: "Stok ant daiktavardžio, prieš kurį rašome [[AN]]", a: "Stok ant daiktavardžio, prieš kurį rašome [[A]]" },
      pap: { an: "an rašome, kai žodis prasideda balsio garsu: an apple, an hour.", a: "a rašome, kai žodis prasideda priebalsio garsu: a dog, a university." },
      an: "an {w} – žodis prasideda balsio garsu.", anH: "an {w} – pirmoji raidė netariama, žodis prasideda balsio garsu.", aU: "a {w} – žodis prasideda priebalsio garsu, nors pirmoji raidė – balsė.", a: "a {w} – žodis prasideda priebalsio garsu." },
    lp: { q: { cmp: "Stok ant aukštesniojo laipsnio – [[COMPARATIVE]]", sup: "Stok ant aukščiausiojo laipsnio – [[SUPERLATIVE]]" },
      pap: { cmp: "Aukštesnysis laipsnis lygina du dalykus: bigger, happier, more interesting, better.", sup: "Aukščiausiasis laipsnis išskiria vieną iš visų: the biggest, the happiest, the most interesting, the best." },
      cmp: "{x} – būdvardžio {w} aukštesnysis laipsnis.", sup: "{x} – būdvardžio {w} aukščiausiasis laipsnis.",
      cmpNe: "{x} – aukštesnysis laipsnis (comparative); aukščiausiasis – {t}.", supNe: "{x} – aukščiausiasis laipsnis (superlative); aukštesnysis – {t}.", pagr: "{w} – pagrindinė forma, nelaipsniuota; ieškoma forma – {t}." },
    cmp1: { q: "Kuris žodžio [[{w}]] aukštesnysis laipsnis taisyklingas?",
      more: "{x} – ilgi būdvardžiai laipsniuojami su more.", dvig: "{x} – trumpas balsis + priebalsis: priebalsis dvigubinamas ir pridedame -er.", ier: "{x} – priebalsis + y: y virsta i ir pridedame -er.", e: "{x} – po -e pridedame tik -r.", er: "{x} – trumpas būdvardis + -er.",
      net: "{x} – netaisyklingas laipsniavimas: {w} – {x} – {sup}.", abi: "Galima ir {x}.", kita: "{x} – taip pat taisyklinga (kaip ir {y}).",
      dvigubas: "{x} – dvigubas laipsniavimas (more ir -er kartu) – klaida; taisyklingai – {t}.", no: "{x} – taip nesakoma; taisyklingai – {t}.", sup: "{x} – aukščiausiasis laipsnis (superlative), o aukštesnysis – {t}." },
    opp: { q: "Stok ant priešingos reikšmės žodžio: [[{w}]] ↔ ?", pap: "{w} – {lt}. Ieškok antonimo (opposite).", ok: "{x} ({xlt}) – priešinga žodžiui {w} ({lt}).", no: "{x} reiškia „{xlt}“ – tai ne žodžio {w} ({lt}) priešingybė." },
    syn: { q: "Stok ant žodžio, kuris reiškia tą patį kaip [[{w}]]", pap: "{w} – {lt}. Ieškok sinonimo (synonym).", ok: "{x} ir {w} reiškia tą patį – {lt}.", no: "{x} reiškia „{xlt}“, o {w} – „{lt}“." },
    vf: { q: { past: "Stok ant antrosios formos – [[PAST SIMPLE]]", pp: "Stok ant trečiosios formos – [[PAST PARTICIPLE]]", b: "Stok ant pagrindinės formos – [[BASE FORM]]" },
      pap: { past: "Past Simple – antroji forma: go – went – gone, play – played – played.", pp: "Past Participle – trečioji forma: go – went – gone, see – saw – seen.", b: "Pagrindinė (pirmoji) forma – ta, kurią randi žodyne: go, eat, write." },
      b: "{x} – pagrindinė forma ({lt}): {trys}.", past: "{x} – Past Simple, antroji forma: {trys}.", pp: "{x} – Past Participle, trečioji forma: {trys}.",
      bNe: "{x} – pagrindinė (pirmoji) forma: {trys}.", pastNe: "{x} – Past Simple, antroji forma: {trys}.", ppNe: "{x} – Past Participle, trečioji forma: {trys}.", ingNe: "{x} – veiksmažodžio {b} -ing forma.", sNe: "{x} – Present Simple forma su he / she / it." },
    tn: { q: { irr: "Stok ant netaisyklingojo veiksmažodžio – [[IRREGULAR]]", reg: "Stok ant taisyklingojo veiksmažodžio – [[REGULAR]]" },
      pap: { irr: "Netaisyklingieji veiksmažodžiai praeities formų nesudaro su -ed: go – went – gone.", reg: "Taisyklingieji veiksmažodžiai praeities formas sudaro su -ed: play – played – played." },
      net: "{b} – netaisyklingasis: {trys}.", tais: "{b} – taisyklingasis: {trys}." },
    ras: { q: { ing: "Stok ant taisyklingai parašytos [[-ING]] formos", s: "Stok ant taisyklingos formos su [[HE / SHE / IT]]", past: "Stok ant taisyklingai parašytos [[-ED]] formos" },
      pap: { ing: "-ing rašyba: make → making, run → running, study → studying, lie → lying.", s: "Present Simple su he / she / it: play → plays, watch → watches, study → studies.", past: "-ed rašyba: dance → danced, stop → stopped, study → studied, play → played." },
      ing: { ie: "{b} → {x}: -ie virsta -y.", e: "{b} → {x}: nebyli -e nukrenta.", dvig: "{b} → {x}: trumpas kirčiuotas balsis + priebalsis – priebalsis dvigubinamas.", ck: "{b} → {x}: po -c įterpiame k.", y: "{b} → {x}: po -y nieko nekeičiame.", ee: "{b} → {x}: -ee lieka.", nedv: "{b} → {x}: priebalsis čia nedvigubinamas." },
      s: { es: "{b} → {x}: po -s, -x, -ch, -sh, -o pridedame -es.", ies: "{b} → {x}: priebalsis + y virsta -ies.", vy: "{b} → {x}: balsis + y – pridedame tik -s.", s: "{b} → {x}: pridedame tik -s.", have: "{b} → {x}: netaisyklinga forma." },
      past: { e: "{b} → {x}: po -e pridedame tik -d.", dvig: "{b} → {x}: trumpas kirčiuotas balsis + priebalsis – priebalsis dvigubinamas.", ck: "{b} → {x}: po -c įterpiame k.", ied: "{b} → {x}: priebalsis + y virsta -ied.", vy: "{b} → {x}: balsis + y – pridedame tik -ed.", nedv: "{b} → {x}: priebalsis čia nedvigubinamas." },
      no: "{x} – rašybos klaida. {tais}" },
    past2: { q: "Stok ant tikros [[PAST SIMPLE]] formos", pap: "Netaisyklingųjų veiksmažodžių formas reikia mokėti atmintinai: go → went (ne „goed“).", ok: "{x} – tikra forma: {trys}.", no: "{x} – tokios formos nėra; {b} – netaisyklingasis: {trys}." },
    prl: { q: { laikas: "Stok ant laiko žodžių, prieš kuriuos rašome [[{P}]]", vieta: "Stok ant vietos žodžių, prieš kuriuos rašome [[{P}]]" },
      pap: { laikas: { in: "in – mėnesiai, metai, metų laikai, paros dalys: in July, in 2010, in the morning.", on: "on – dienos ir datos: on Monday, on 5 May, on my birthday.", at: "at – tikslus laikas ir šventės: at 7 o'clock, at night, at the weekend." },
        vieta: { in: "in – kai esame viduje arba šalyje, mieste: in the kitchen, in Lithuania, in a car.", on: "on – ant paviršiaus, aukšte, viešajame transporte: on the wall, on the second floor, on the bus.", at: "at – tam tikras taškas arba vieta, kur kažkas vyksta: at the bus stop, at school, at a party." } },
      ok: "Sakome {p} {x}.", no: "Sakome {p2} {x}, ne „{p} {x}“." },
    kol: { q: "Stok ant žodžių, kurie dera su [[{V}]]", pap: "Kai kurie žodžiai „draugauja“ tik su vienu veiksmažodžiu: make a mistake, do homework, have breakfast, take a photo, go swimming, get ready.", ok: "Sakome {v} {x}.", no: "Sakome {v2} {x}, ne „{v} {x}“." },
    fz: { q1: "Kokio žodelio trūksta? [[{v} ___]]", pap1: "= {m} · {lt}", q2: "Kuris frazinis veiksmažodis reiškia „[[{lt}]]“?", pap2: "= {m}",
      ok: "{fv} – {lt} ({m}).", no1: "„{x}“ šios reikšmės neturi; „{lt}“ – tai {fv}.", no2: "{x} – {xlt}." },
    hm: { q: "Stok ant žodžio, kuris tariamas taip pat kaip [[{w}]]", pap: "Homofonai tariami vienodai, bet rašomi skirtingai ir reiškia skirtingus dalykus.", ok: "{x} ir {w} tariami vienodai.", no: "{x} tariamas kitaip nei {w}." },
    neg: { q: "Koks žodžio [[{w}]] neiginys? Pasirink teisingą priešdėlį", pap: "Neigiamieji priešdėliai: un-, in-, im-, il-, ir-, dis-.", ok: "{x} = {pr}- + {w}.", no: "{x} – tokio žodžio nėra; taisyklingai – {t}.",
      pr: { im: "im- rašome prieš p ir m.", il: "il- rašome prieš l.", ir: "ir- rašome prieš r." } },
    dar: { q: { "v>n": "Kuris daiktavardis sudarytas iš veiksmažodžio [[{w}]]?", "adj>n": "Kuris daiktavardis sudarytas iš būdvardžio [[{w}]]?", "n>adj": "Kuris būdvardis sudarytas iš daiktavardžio [[{w}]]?", "v>adj": "Kuris būdvardis sudarytas iš veiksmažodžio [[{w}]]?", "adj>adv": "Kuris prieveiksmis sudarytas iš būdvardžio [[{w}]]?" },
      pap: { "v>n": "Daiktavardžių priesagos: -ion, -ment, -ance, -al, -er, -or.", "adj>n": "Daiktavardžių priesagos: -ness, -ity, -ance / -ence, -dom, -th.", "n>adj": "Būdvardžių priesagos: -y, -ful, -ous, -al, -ish, -less.", "v>adj": "Būdvardžių priesagos: -ive, -able, -ful, -ent / -ant.", "adj>adv": "Prieveiksmiai dažniausiai sudaromi su -ly: quick → quickly, happy → happily." },
      ok: "{w} → {x}.", no: "{x} – tokio žodžio nėra; {w} → {t}." },
    ord: { q: "Stok ant kelintinio skaitvardžio – [[ORDINAL NUMBER]]", pap: "Kelintiniai skaitvardžiai atsako į klausimą „kelintas?“: first, second, third, fourth.", ok: "{w} – kelintinis ({lt}).", no: "{w} – kiekinis skaitvardis ({lt}), atsako į klausimą „kiek?“." },
    mod: { q: "Stok ant modalinio veiksmažodžio – [[MODAL VERB]]", pap: "Modaliniai veiksmažodžiai reiškia galimybę, leidimą ar pareigą; po jų eina veiksmažodis be to: can swim, must go.", ok: "{w} – modalinis veiksmažodis.", no: "{w} – paprastas veiksmažodis ({lt}), ne modalinis.", ne: "modalinis veiksmažodis" },
    cj: { q: "Stok ant jungtuko – [[CONJUNCTION]]", pap: "Jungtukai jungia žodžius ir sakinius: and, but, because, although." },
    temos: { food: "maistas", drinks: "gėrimai", clothes: "drabužiai", body: "kūnas", family: "šeima ir žmonės", house: "namai", furniture: "baldai", school: "mokykla", jobs: "profesijos", animals: "gyvūnai", weather: "orai", nature: "gamta", transport: "transportas", sport: "sportas", hobbies: "pomėgiai", music: "muzika", city: "miestas", shopping: "apsipirkimas", health: "sveikata", feelings: "jausmai", character: "būdo savybės", appearance: "išvaizda", time: "laikas", travel: "kelionės", technology: "technologijos", colours: "spalvos", materials: "medžiagos", media: "žiniasklaida", environment: "aplinkosauga", money: "pinigai" },
    tm: { q: "Stok ant žodžių iš temos [[{T}]]", pap: "{T} – {tema}.", ok: "{w} – {lt} (tema: {tema}).", no: "{w} reiškia „{lt}“ – tai kita tema ({tema})." },
    vr: { q: "Stok ant žodžio, kuris reiškia „[[{lt}]]“", pap: "Ieškok angliško {kl}.", ok: "{w} – {lt}", no: "{w} reiškia „{lt}“." },
    gr: { q: "Kuris variantas tinka? [[{s}]]", no: "„{x}“ čia netinka. {lt}" }
  }
};

/* ---------- „Taisyklės“: trumpa teorija kiekvienam raundo tipui (tip – raundų tipų id iš raundai.js) ---------- */
window.MK_T.teorija = [
  { g: "zod", temos: [
    { tip: ["kl-n", "kl-v", "kl-adj", "kl-adv"], v: "Kalbos dalys: noun, verb, adjective, adverb", t: "NOUN (daiktavardis) – kas? VERB (veiksmažodis) – ką veikti? ADJECTIVE (būdvardis) – koks? ADVERB (prieveiksmis) – kaip, kada, kur, kaip dažnai? Daug prieveiksmių baigiasi -ly, bet friendly, lonely ir silly yra būdvardžiai.", pvz: ["a happy child – adjective + noun", "She sings beautifully. – verb + adverb", "quick (adjective) → quickly (adverb)"] },
    { tip: ["kl-prep", "kl-pron", "kl-qw", "conj"], v: "Mažieji žodžiai: prielinksniai, įvardžiai, jungtukai, klausiamieji žodžiai", t: "PREPOSITION (prielinksnis) eina prieš daiktavardį ir rodo vietą, laiką ar kryptį. PRONOUN (įvardis) pavaduoja daiktavardį. CONJUNCTION (jungtukas) jungia žodžius ir sakinius. QUESTION WORD pradeda klausimą.", pvz: ["under the table, between us – prepositions", "she, them, myself, everyone – pronouns", "because, although, unless – conjunctions", "Where…? How often…? Whose…? – question words"] },
    { tip: ["ord"], v: "Kiekiniai ir kelintiniai skaitvardžiai", t: "Kiekiniai (cardinal) atsako į klausimą „kiek?“, kelintiniai (ordinal) – „kelintas?“. Kelintiniai dažniausiai gauna -th, bet kai kurių rašybą reikia įsiminti.", pvz: ["one → first, two → second, three → third", "five → fifth, nine → ninth, twelve → twelfth", "twenty → twentieth"] },
    { tip: ["tema", "vert"], v: "Žodžių temos ir vertimas", t: "Žodžius lengviau įsiminti grupėmis pagal temą. Kortelėje pamatysi temos pavadinimą angliškai arba lietuvišką žodį – stok ant tinkamų angliškų žodžių.", pvz: ["FOOD: bread, cheese, soup", "WEATHER: cloud, storm, sunny", "kitchen – virtuvė, brave – drąsus"] }
  ] },
  { g: "dkt", temos: [
    { tip: ["dgs", "dgs1"], v: "Daugiskaita (plural)", t: "Dažniausiai pridedame -s. Po -s, -x, -ch, -sh rašome -es. Priebalsis + y virsta -ies, o balsis + y gauna tik -s. Kai kurių žodžių -f / -fe virsta -ves. Netaisyklingas formas reikia įsiminti.", pvz: ["cat → cats, box → boxes, city → cities, day → days", "knife → knives, leaf → leaves, potato → potatoes", "child → children, man → men, tooth → teeth, mouse → mice, sheep → sheep"] },
    { tip: ["u", "c"], v: "Suskaičiuojami ir nesuskaičiuojami daiktavardžiai", t: "COUNTABLE daiktavardžiai turi daugiskaitą, prieš juos galima rašyti a / an arba skaičių. UNCOUNTABLE daiktavardžiai (skysčiai, medžiagos, abstraktūs dalykai) daugiskaitos neturi; jų kiekį nusakome žodžiais some, much, a little.", pvz: ["a book, two books, many books", "some water, much money, a little time", "homework, furniture, bread – nesuskaičiuojami"] },
    { tip: ["a", "an"], v: "a ar an?", t: "Svarbu ne raidė, o garsas, kuriuo žodis prasideda: prieš priebalsio garsą – a, prieš balsio garsą – an.", pvz: ["a dog, a car, a house", "an apple, an egg, an umbrella", "an hour (h netariama), a university (tariame „ju…“)"] }
  ] },
  { g: "bdv", temos: [
    { tip: ["cmp", "sup", "cmp1"], v: "Būdvardžių laipsniai", t: "COMPARATIVE (aukštesnysis laipsnis) lygina du dalykus, SUPERLATIVE (aukščiausiasis) išskiria vieną iš visų. Trumpi būdvardžiai gauna -er / -est, ilgi – more / most. Negalima vartoti abiejų būdų iš karto („more bigger“ – klaida).", pvz: ["tall – taller – the tallest", "big – bigger – the biggest; happy – happier – the happiest", "interesting – more interesting – the most interesting", "good – better – the best; bad – worse – the worst"] },
    { tip: ["opp", "syn"], v: "Antonimai ir sinonimai", t: "OPPOSITE (antonimas) – priešingos reikšmės žodis, SYNONYM (sinonimas) – tos pačios ar labai artimos reikšmės žodis.", pvz: ["hot ↔ cold, cheap ↔ expensive, polite ↔ rude", "big = large, often = frequently, almost = nearly"] }
  ] },
  { g: "vks", temos: [
    { tip: ["past", "pp", "base", "irr", "reg", "past2"], v: "Trys veiksmažodžio formos", t: "Pirmoji forma – BASE FORM (bendratis), antroji – PAST SIMPLE, trečioji – PAST PARTICIPLE. Taisyklingieji (REGULAR) veiksmažodžiai antrąją ir trečiąją formas sudaro su -ed, netaisyklingųjų (IRREGULAR) formas reikia mokėti atmintinai.", pvz: ["play – played – played (regular)", "go – went – gone, see – saw – seen (irregular)", "put – put – put, come – came – come"] },
    { tip: ["ing", "s3", "ed"], v: "Veiksmažodžių rašyba: -ing, -s, -ed", t: "Nebyli -e prieš -ing nukrenta, o prieš -ed pridedame tik -d. Trumpas kirčiuotas balsis + priebalsis – priebalsis dvigubinamas. Priebalsis + y virsta -ies ir -ied, bet prieš -ing y lieka. Po -s, -x, -ch, -sh, -o trečiajame asmenyje rašome -es.", pvz: ["make → making, run → running, lie → lying, study → studying", "watch → watches, study → studies, play → plays", "dance → danced, stop → stopped, study → studied, play → played"] },
    { tip: ["modal"], v: "Kurie veiksmažodžiai yra modaliniai?", t: "Modaliniai veiksmažodžiai neturi -s trečiajame asmenyje, po jų eina bendratis be to, o klausimą ir neiginį jie sudaro patys.", pvz: ["can, could, may, might, must", "shall, should, will, would, ought to", "She can swim. – Can she swim? – She can't swim."] }
  ] },
  { g: "frz", temos: [
    { tip: ["laikas"], v: "in, on, at – laikas", t: "in – ilgesni laiko tarpai: mėnesiai, metai, metų laikai, paros dalys. on – dienos ir datos. at – tikslus laikas, šventės ir keli įsimintini posakiai.", pvz: ["in July, in 2010, in winter, in the morning", "on Monday, on 5 May, on my birthday", "at 7 o'clock, at night, at the weekend, at Easter"] },
    { tip: ["vieta"], v: "in, on, at – vieta", t: "in – viduje, taip pat šalyse ir miestuose. on – ant paviršiaus, aukšte, viešajame transporte. at – tam tikrame taške arba vietoje, kur kas nors vyksta.", pvz: ["in the kitchen, in Lithuania, in a car", "on the wall, on the second floor, on the bus", "at the bus stop, at school, at home, at a party"] },
    { tip: ["kolok"], v: "make, do, have, take, go, get", t: "Šie veiksmažodžiai sudaro pastovius junginius su tam tikrais žodžiais – juos reikia įsiminti kartu.", pvz: ["make a mistake, make a noise", "do homework, do the shopping", "have breakfast, take a photo, go swimming, get ready"] },
    { tip: ["fraz1", "fraz2"], v: "Fraziniai veiksmažodžiai (phrasal verbs)", t: "Veiksmažodis su mažu žodeliu (up, off, after, out…) įgyja naują reikšmę, kurios dažnai neatspėsi iš atskirų žodžių.", pvz: ["give up – mesti, atsisakyti", "look after – prižiūrėti", "turn on / turn off – įjungti / išjungti"] },
    { tip: ["homof"], v: "Homofonai", t: "Homofonai tariami vienodai, bet rašomi skirtingai ir reiškia skirtingus dalykus. Rašant juos lengva supainioti.", pvz: ["there – their – they're", "sea – see, right – write", "hear – here, know – no"] },
    { tip: ["neg"], v: "Neigiamieji priešdėliai", t: "Priešingą reikšmę dažnai sukuria priešdėlis. Dažniausias – un-. im- rašomas prieš p ir m, il- prieš l, ir- prieš r; in- ir dis- reikia įsiminti.", pvz: ["happy → unhappy, kind → unkind", "possible → impossible, polite → impolite", "legal → illegal, regular → irregular, honest → dishonest"] },
    { tip: ["dar-vn", "dar-adjn"], v: "Daiktavardžių daryba", t: "Iš veiksmažodžių ir būdvardžių daiktavardžius sudarome priesagomis -ion, -ment, -ance / -ence, -al, -ness, -ity, o veikėjų pavadinimus – su -er, -or.", pvz: ["decide → decision, invite → invitation", "enjoy → enjoyment, arrive → arrival, teach → teacher", "happy → happiness, possible → possibility, strong → strength"] },
    { tip: ["dar-nadj", "dar-vadj"], v: "Būdvardžių daryba", t: "Būdvardžių priesagos: -y, -ful, -ous, -al, -ish, -less, -ive, -able.", pvz: ["sun → sunny, danger → dangerous", "help → helpful, music → musical, child → childish", "create → creative, enjoy → enjoyable"] },
    { tip: ["dar-adv"], v: "Prieveiksmių daryba", t: "Dažniausiai prie būdvardžio pridedame -ly. Priebalsis + y virsta -ily, -le virsta -ly, o po -ic rašome -ally. Kelis prieveiksmius reikia įsiminti.", pvz: ["quick → quickly, careful → carefully", "happy → happily, easy → easily", "terrible → terribly, true → truly, good → well"] }
  ] },
  { g: "gram", temos: [
    { tip: ["g-present-simple-cont"], v: "Present Simple ir Present Continuous", t: "Present Simple – įpročiai, pasikartojantys veiksmai ir faktai (always, usually, every day). Present Continuous (am / is / are + -ing) – tai, kas vyksta dabar (now, at the moment, Look!).", pvz: ["She plays tennis every Saturday.", "Look! It is raining.", "Water boils at 100 degrees."] },
    { tip: ["g-past-simple-cont"], v: "Past Simple ir Past Continuous", t: "Past Simple – užbaigtas praeities veiksmas (yesterday, last week, in 2020). Past Continuous (was / were + -ing) – veiksmas, kuris tęsėsi tam tikru praeities momentu; dažnai jį pertraukia trumpas Past Simple veiksmas (when, while).", pvz: ["We visited Vilnius last summer.", "I was watching TV when the phone rang.", "While she was cooking, he was reading."] },
    { tip: ["g-present-perfect"], v: "Present Perfect ir Past Simple", t: "Present Perfect (have / has + trečioji forma) – patirtis, dabar matomas rezultatas, veiksmas be tikslaus laiko (ever, never, already, just, yet). Kai laikas nurodytas (yesterday, in 2019, two days ago), vartojame Past Simple.", pvz: ["I have never been to Paris.", "She has just finished her homework.", "We went to Riga last year."] },
    { tip: ["g-for-since"], v: "for ir since", t: "for – kiek laiko trunka veiksmas; since – nuo kada jis trunka.", pvz: ["I have lived here for ten years.", "She has known him since 2019.", "We have been friends since we were children."] },
    { tip: ["g-past-perfect"], v: "Past Perfect", t: "Past Perfect (had + trečioji forma) – veiksmas, įvykęs anksčiau už kitą praeities veiksmą (before, after, by the time, already).", pvz: ["When we arrived, the film had already started.", "She had never seen snow before that winter."] },
    { tip: ["g-future-forms"], v: "Ateities formos", t: "will – sprendimas kalbėjimo momentu, spėjimas, pažadas. be going to – planas arba tai, kas aiškiai tuoj įvyks. Present Continuous – sutartas artimos ateities planas.", pvz: ["I think it will rain tomorrow.", "We are going to visit our grandparents.", "I'm meeting Tom at five."] },
    { tip: ["g-comparatives"], v: "Palyginimo laipsniai sakinyje", t: "Lyginame su than; vienodumą reiškia as … as; prieš aukščiausiąjį laipsnį rašome the. Trumpi būdvardžiai gauna -er / -est, ilgi – more / most.", pvz: ["Vilnius is bigger than Kaunas.", "This is the most interesting book I have read.", "He is as tall as his father."] },
    { tip: ["g-quantifiers"], v: "much, many, a lot of, a few, a little", t: "many ir a few – su suskaičiuojamais daugiskaitos daiktavardžiais; much ir a little – su nesuskaičiuojamais; a lot of – su abiem.", pvz: ["How many apples do we need?", "There isn't much milk.", "I have a few friends and a little free time."] },
    { tip: ["g-some-any"], v: "some, any, no ir jų dariniai", t: "some – teigiamuose sakiniuose ir pasiūlymuose; any – klausimuose ir neiginiuose; no = not any. Taip pat sudaromi someone, anything, nobody, everywhere.", pvz: ["There are some eggs in the fridge.", "Is there any juice?", "Nobody knows the answer."] },
    { tip: ["g-articles"], v: "Artikeliai a, an, the", t: "a / an – vienas iš daugelio, minimas pirmą kartą. the – žinomas, vienintelis arba jau minėtas. Be artikelio – kai kalbame apskritai, taip pat prieš daugumos šalių ir miestų pavadinimus, valgius, sporto šakas.", pvz: ["I saw a dog. The dog was black.", "The sun is hot.", "She plays tennis after lunch."] },
    { tip: ["g-modals"], v: "Modaliniai veiksmažodžiai sakinyje", t: "can / could – gebėjimas, galimybė; must / have to – pareiga; mustn't – draudimas; don't have to – nebūtina; should – patarimas; may / might – tikimybė.", pvz: ["You must wear a seat belt.", "You don't have to come early.", "You should see a doctor."] },
    { tip: ["g-first-conditional"], v: "Pirmasis sąlygos sakinys", t: "Reali ateities sąlyga: If + Present Simple, … will + bendratis. Po if nevartojame will. unless = if not.", pvz: ["If it rains, we will stay at home.", "I'll call you if I have time.", "Unless you hurry, you'll miss the bus."] },
    { tip: ["g-second-conditional"], v: "Antrasis sąlygos sakinys", t: "Nereali arba mažai tikėtina sąlyga: If + Past Simple, … would + bendratis. Su visais asmenimis galima vartoti were.", pvz: ["If I had a million euros, I would travel the world.", "If I were you, I would study more."] },
    { tip: ["g-passive"], v: "Neveikiamoji rūšis (Passive)", t: "be + trečioji forma. Vartojame, kai svarbiau pats veiksmas, o ne veikėjas; veikėją pridedame su by. Laiką rodo be forma: is made, was built, will be done.", pvz: ["English is spoken all over the world.", "This castle was built in 1409.", "The letter was written by my sister."] },
    { tip: ["g-relative"], v: "who, which, that, where, whose", t: "who – žmonėms, which – daiktams ir gyvūnams, that – ir žmonėms, ir daiktams, where – vietai, whose – priklausymui (kieno?).", pvz: ["The girl who lives next door is my friend.", "This is the house where I was born.", "The boy whose bike was stolen is sad."] },
    { tip: ["g-question-tags"], v: "Papildomi klausimai (question tags)", t: "Po teigiamo sakinio – neigiamas klausimėlis, po neigiamo – teigiamas. Kartojame pagalbinį veiksmažodį ir įvardį.", pvz: ["You like pizza, don't you?", "She isn't at home, is she?", "They have finished, haven't they?"] },
    { tip: ["g-gerund-infinitive"], v: "Gerundijus ir bendratis", t: "Po enjoy, finish, mind, avoid, keep, suggest eina -ing forma; po want, decide, hope, plan, promise, learn – to + bendratis. Po prielinksnių – visada -ing.", pvz: ["I enjoy reading.", "She decided to stay.", "He is good at drawing."] },
    { tip: ["g-used-to"], v: "used to ir would", t: "used to + bendratis – praeities įpročiai ir būsenos, kurių nebėra. would + bendratis – tik pasikartojantys praeities veiksmai (ne būsenos). Klausimas ir neiginys: did … use to.", pvz: ["I used to play with dolls.", "There used to be a cinema here.", "Did you use to live in Kaunas?"] },
    { tip: ["g-reported-speech"], v: "Netiesioginė kalba (Reported speech)", t: "Perteikiant kito žmogaus žodžius laikas „pasislenka“ atgal: am → was, like → liked, will → would, can → could. Keičiasi ir įvardžiai. Sakome say something, bet tell somebody.", pvz: ["“I am tired.” → She said (that) she was tired.", "“I will help you.” → He told me he would help me."] },
    { tip: ["g-too-enough"], v: "too ir enough", t: "too + būdvardis – per daug; būdvardis + enough – pakankamai; enough + daiktavardis. too much – su nesuskaičiuojamais, too many – su suskaičiuojamais daiktavardžiais.", pvz: ["This soup is too hot to eat.", "He isn't old enough to drive.", "We have enough time."] },
    { tip: ["g-ed-ing"], v: "Būdvardžiai -ed ir -ing", t: "Būdvardžiai su -ed nusako, kaip žmogus jaučiasi; su -ing – koks yra daiktas ar įvykis, kuris tą jausmą sukelia.", pvz: ["I am bored. – The film is boring.", "She was surprised. – The news was surprising."] },
    { tip: ["g-pronouns"], v: "Įvardžiai: me, mine, myself", t: "Objekto įvardžiai eina po veiksmažodžio ar prielinksnio (me, him, her, us, them). Savybiniai: my book = mine, her bag = hers. Sangrąžiniai: myself, yourself, themselves.", pvz: ["Give it to me.", "This pen is mine.", "He hurt himself."] },
    { tip: ["g-prepositions"], v: "Prielinksniai po veiksmažodžių ir būdvardžių", t: "Kai kurie veiksmažodžiai ir būdvardžiai reikalauja tam tikro prielinksnio – jį reikia įsiminti kartu su žodžiu.", pvz: ["listen to music, wait for the bus", "good at maths, interested in history", "afraid of spiders, depend on the weather"] }
  ] }
];
