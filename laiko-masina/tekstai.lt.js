/* Laiko mašina – visi mokiniui matomi lietuviški tekstai. Įvykiai, prašymai ir faktai – duom/ rinkmenose. */
window.MK_T = {
  title: "Laiko mašina",
  h1: "Laiko <em>mašina</em>",
  lead: "Laiko vagis išplėšė Didžiosios istorijos knygos puslapius! Vežk keleivius į teisingus metus, susigrąžink puslapius ir nuramink Laiko audrą.",
  note: "Telefone: bakstelėk ▲ ▼ arba brauk per skaitmenis. Kompiuteryje: rinkis skaitmenis klaviatūra, rodyklėmis keisk, Enter – šuolis.",
  marsrutai: "Knygos skyriai", kolekcija: "Laiko knyga", teorija: "Laiko juosta", uzrakinta: "Atsivers, kai atkursi ankstesnį skyrių",
  /* ---------- misija: Laiko vagis ir knygos skyriai ---------- */
  mis: {
    tikslas: "Atkurta skyrių: {a} iš {b}", vagisLaisvas: "Laiko vagis dar laisvėje!", vagisSugautas: "Laiko vagis sugautas – knyga vėl sveika!",
    skyrius: "{n} skyrius", isplesta: "Išplėšta puslapių: {n}", atkurtas: "✓ Atkurtas",
    kolSk: "Atkurta knygos skyrių: <b>{a}</b> iš <b>{b}</b>. Skyrius atkuriamas, kai kelionės gale nuramini Laiko audrą.", kolNe: "išplėštas",
    istorija: "Istorija", toliau: "Toliau", pradeti: "Pradėti", praleisti: "Praleisti",
    ist: [
      { z: "DRYKST!", t: "Naktį į Didžiąją istorijos knygą įsmuko Laiko vagis. Drykst, drykst – ir iš visų šešių skyrių išplėšė puslapius!" },
      { z: "CHA CHA CHA!", t: "„Be puslapių niekas nebežinos, kas kada įvyko!“ – nusikvatojo vagis, sukėlė Laiko audrą ir nuskrido." },
      { z: "PIRMYN!", t: "Tu – laiko pilotas. Vežk keleivius į teisingus metus, susigrąžink puslapius ir nuramink audrą. Atkurk visus 6 skyrius!" }
    ]
  },
  statIvykiai: "Įvykiai knygoje", statZv: "Žvaigždutės", statRangas: "Rangas",
  kelione: "{n} keleiviai", ivykiu: "Įvykių: {n}",
  m: {
    senove: ["Senovė ir viduramžiai", "Nuo olimpinių žaidynių iki Vytauto Lietuvos"],
    naujieji: ["Naujieji laikai", "Atradimai, Abiejų Tautų Respublika, Apšvieta"],
    xix: ["XIX amžius", "Pramonė, sukilimai, knygnešiai, Pirmasis pasaulinis karas"],
    xx1: ["XX a. pirmoji pusė", "Tarpukaris ir Antrasis pasaulinis karas"],
    xx2: ["XX a. antroji pusė ir šiandiena", "Sovietmetis, Šaltasis karas, Atgimimas, dabartis"],
    visa: ["Visa istorija", "Visi laikai iš eilės – tikram laiko pilotui"]
  },
  ep: {
    "senove": "Senovė", "viduramziai": "Viduramžiai", "ldk-kurimas": "Lietuvos valstybės kūrimasis", "atradimai": "Atradimai ir Renesansas",
    "respublika": "LDK ir Abiejų Tautų Respublika", "apsvieta": "Apšvieta ir revoliucijos", "pramone": "Pramonės amžius", "carine": "Lietuva Rusijos imperijoje",
    "pirmasis-karas": "Pirmasis pasaulinis karas", "tarpukaris": "Tarpukaris", "antrasis-karas": "Antrasis pasaulinis karas", "sovietmetis": "Sovietmetis Lietuvoje",
    "saltasis-karas": "Šaltasis karas", "atgimimas": "Atgimimas", "siandiena": "Šių dienų pasaulis"
  },
  epLaikas: {
    "senove": "iki 476 m.", "viduramziai": "476–1492 m.", "ldk-kurimas": "1009–1492 m.", "atradimai": "1492–1648 m.", "respublika": "1492–1795 m.", "apsvieta": "1648–1815 m.",
    "pramone": "1815–1914 m.", "carine": "1795–1914 m.", "pirmasis-karas": "1914–1918 m.", "tarpukaris": "1918–1939 m.", "antrasis-karas": "1939–1945 m.", "sovietmetis": "1944–1987 m.",
    "saltasis-karas": "1945–1991 m.", "atgimimas": "1988–1993 m.", "siandiena": "nuo 1993 m."
  },
  /* trumpos epochų apžvalgos „Laiko juostai“ */
  epApie: {
    "senove": "Prie didžiųjų upių susikūrė pirmosios valstybės, o Graikijos miestuose gimė demokratija, teatras ir filosofija. Roma iš miesto prie Tibro tapo imperija, valdžiusia visą Viduržemio jūros pakrantę. Jos vakarinės dalies žlugimas laikomas senovės pabaiga.",
    "viduramziai": "Europoje įsitvirtino krikščionybė ir feodalinė santvarka: karaliai, riteriai, vienuolynai ir valstiečiai. Augo miestai, kilo gotikinės katedros, kūrėsi pirmieji universitetai. Kryžiaus žygiai, maras ir ilgi karai keitė žemyno žemėlapį.",
    "ldk-kurimas": "Lietuvių žemes suvienijo Mindaugas – pirmasis ir vienintelis karūnuotas Lietuvos karalius. Gediminaičiai gynė kraštą nuo kryžiuočių ir plėtė valstybę į rytus. Po krikšto ir Žalgirio pergalės Vytauto valdoma Lietuva tapo viena didžiausių Europos valstybių.",
    "atradimai": "Jūrininkai pasiekė Ameriką, apiplaukė Afriką ir visą Žemę. Renesanso menininkai ir mokslininkai iš naujo atrado antiką, o spausdintos knygos sparčiai skleidė žinias. Reformacija suskaldė Vakarų krikščionybę ir sukėlė religinius karus.",
    "respublika": "Lietuvos Didžioji Kunigaikštystė gyveno pagal Lietuvos Statutus, pasirodė pirmoji lietuviška knyga, įkurtas Vilniaus universitetas. Liublino unija ją sujungė su Lenkija į Abiejų Tautų Respubliką. Nusilpusią valstybę XVIII a. pabaigoje pasidalijo kaimynės.",
    "apsvieta": "Apšvietos mąstytojai skelbė, kad žmogų turi vesti protas, o valdžia privalo būti ribojama įstatymų. Šios idėjos įkvėpė Jungtinių Amerikos Valstijų nepriklausomybę ir Prancūzijos revoliuciją. Napoleono karai jas išnešiojo po visą Europą.",
    "pramone": "Garo mašina, fabrikai ir geležinkeliai pakeitė darbą ir kasdienį gyvenimą, miestai sparčiai augo. Tautos kūrė savo valstybes – susivienijo Italija ir Vokietija. Europos imperijos dalijosi pasaulį, o mokslas ir technika žengė milžiniškais žingsniais.",
    "carine": "Po padalijimų didžioji Lietuvos dalis atiteko Rusijos imperijai. Du sukilimai buvo numalšinti, o lietuviška spauda lotyniškais rašmenimis uždrausta keturiasdešimčiai metų. Knygnešiai, slaptosios mokyklos, „Aušra“ ir „Varpas“ subrandino tautinį atgimimą.",
    "pirmasis-karas": "Šūviai Sarajeve įtraukė Europą į karą, kuris iš greito žygio virto apkasų ir naujų ginklų skerdynėmis. Karas sugriovė keturias imperijas. Vokiečių okupuotoje Lietuvoje Lietuvos Taryba paskelbė atkurianti nepriklausomą valstybę.",
    "tarpukaris": "Lietuva apgynė nepriklausomybę, išsirinko Steigiamąjį Seimą, įsivedė litą, o laikinąja sostine tapęs Kaunas išgražėjo. Pasaulį sukrėtė didžioji ekonomikos krizė. Europoje įsigalėjo diktatūros – artėjo naujas karas.",
    "antrasis-karas": "Hitlerio ir Stalino susitarimas pasidalijo Rytų Europą. Lietuvą okupavo Sovietų Sąjunga, vėliau – nacistinė Vokietija, o tada vėl sovietai. Holokaustas sunaikino beveik visus Lietuvos žydus. Kruviniausias istorijos karas baigėsi nacizmo sutriuškinimu.",
    "sovietmetis": "Sovietų valdžia trėmė žmones į Sibirą, varė į kolūkius ir persekiojo tikinčiuosius. Miškuose beveik dešimtmetį kovojo Lietuvos partizanai. Vėliau pasipriešinimas tapo neginkluotas: pogrindžio spauda, disidentai, tautinės ir religinės laisvės gynėjai.",
    "saltasis-karas": "Pasaulis pasidalijo į dvi stovyklas, kurioms vadovavo JAV ir Sovietų Sąjunga. Jos varžėsi ginklais, kosmose ir trečiosiose šalyse, tačiau tiesiogiai nekariavo. Griuvo kolonijinės imperijos, o Berlyno sienos griūtis ir SSRS iširimas užbaigė epochą.",
    "atgimimas": "Sąjūdis subūrė šimtus tūkstančių žmonių, o Baltijos kelias sujungė tris tautas gyva grandine. Kovo 11-ąją Lietuva atkūrė nepriklausomybę ir Sausio 13-ąją ją apgynė beginklė. Netrukus valstybę pripažino pasaulis, o sovietų kariuomenė buvo išvesta.",
    "siandiena": "Lietuva tapo NATO ir Europos Sąjungos nare, prisijungė prie Šengeno erdvės ir įsivedė eurą. Pasaulį keičia internetas, globalizacija ir klimato kaita. Karai ir krizės primena, kad laisvę ir taiką reikia saugoti."
  },

  /* ---------- žaidimo ekranas ---------- */
  z: {
    keleivis: "Keleivis {k} iš {n}", suolis: "ŠUOLIS!", suolisS: "per laiką", poKr: "po Kr.", prKr: "pr. Kr.", metu: "metų", kuras: "Kuras",
    iseitiKl: "Ar tikrai baigti kelionę? Šios kelionės taškai nebus išsaugoti.", taip: "Baigti", ne: "Keliauti toliau",
    teisingai: ["Tiksliai!", "Pataikei!", "Puikus šuolis!", "Teisingai!", "Šaunu!"],
    neTen: "Ne ten!", nukeliavai: "Nukeliavai į {y} – {k}.", perVelai: "per vėlai", perAnksti: "per anksti",
    apytiksliai: ["Prašovei visai nedaug – mažiau nei 10 metų.", "Prašovei mažiau nei 50 metų.", "Prašovei daugiau nei 50 metų.", "Prašovei daugiau nei 100 metų.", "Prašovei daugiau nei 500 metų."],
    tiksliai: "Nukeliavai į {y} – {n} {m} {k}.",
    uzuomina: "Užuomina", taisMetais: "Tais metais: {pav}.", netoli: "Netoli tų metų: {y} – {pav}.", tameAmz: "Tame amžiuje: {y} – {pav}.", netoliAmz: "Arčiausiai to amžiaus: {y} ({a}) – {pav}.",
    valde: "{y} Lietuvą valdė {v}.", vadovavo: "{y} Lietuvai vadovavo {v}.",
    dar: "Bandyti dar kartą", liko: "Liko šuolių: {n}",
    nepavyko: "Kuras baigėsi…", teisAts: "Teisingas atsakymas: {a}.", autopilotas: "Į vietą nuvežė autopilotas.",
    faktas: "Ar žinai?", toliau: "Toliau", pabaiga: "Toliau", puslapiai: "Puslapiai: {a} / {b}",
    skirtMaz: "Per mažai – praėjo daugiau metų.", skirtDaug: "Per daug – praėjo mažiau metų.", skirtUz: "Užuomina: {a}.",
    varNe: "Ne: {t} – {at}", varNe0: "Ne. Pabandyk dar kartą.", eileNe: "Savo vietose: {n} iš {k}. Pataisyk kitus.", eileRink: "Pasirinkta: {n} iš {k}",
    nulis: "Nulinių metų nėra – nustatyk bent 1.",
    capNe: "Čia ne tas įvykis…", capAmz: "Čia ne tas amžius…",
    rezTit: ["", "Skyrius atkurtas!", "Puiki kelionė!", "Tobula kelionė!"],
    rezT: "Grąžinta puslapių: <b>{p} iš {m}</b> · Taškai: <b>{t} iš {n}</b> · Nauji įvykiai knygoje: <b>{k}</b>", rezRang: "Naujas rangas: <b>{r}</b>!",
    rezZv: ["", "Dviem žvaigždutėms reikia bent {n} taškų.", "Trims žvaigždutėms reikia bent {n} taškų."],
    rezKnyga: "Laiko vagis sugautas, visi šeši skyriai vėl savo vietose. Tu – tikras laiko pilotas!",
    kitas: "Kitas skyrius →", visi: "Visi skyriai",
    /* Laiko audra */
    aud: {
      vardas: "Laiko vagis", pav: "Laiko audra!",
      erzina: ["Cha cha! Šitų puslapių neatgausi!", "Sukis, audra, sukis! Nespėsi!", "Kas buvo pirmiau? Nežinai, nežinai!", "Mano audra viską sumaišė. Pabandyk išpainioti!"],
      nur: "Bakstelėk įvykius nuo seniausio. Klaida: −{n} s.",
      bauda: "−{n} s", sek: "{n} s",
      juokiasi: ["Cha cha! Ne tas!", "Pro šalį!", "Oi, kaip nepataikei!"],
      laim: ["Ajajai, mano audra! Dar susitiksim, pilote!", "Nesąžininga – tu per daug žinai! Sprunku!", "Brr, vėl tie teisingi metai… Dingstu!", "Šį kartą tau pasisekė. Bet liko dar skyrių!"],
      sugautas: "Ne, tik ne narvas! Gerai jau, gerai – daugiau nebeplėšysiu…",
      pral: ["Cha cha cha! Puslapiai vėl mano!", "Per lėtai, pilote! Iki kito karto!", "Audra stipresnė už tave. Ate!"],
      atkT: "Skyrius atkurtas!", atkP: "Audra nurimo – visi skyriaus „{s}“ puslapiai grįžo į knygą.",
      knygaT: "Knyga atkurta!", knygaP: "Paskutinė audra nurimo. Visi šeši skyriai vėl sveiki, o Laiko vagis tupi narve!", knygaS: "Didžioji istorijos knyga",
      pralT: "Audra nusinešė puslapius!", pralP: "Laikas baigėsi. Teisinga eilė:", pralP2: "Skyrius liko neatkurtas – leiskis į naują kelionę ir pabandyk dar kartą.",
      darAudra: "Bandyti audrą dar kartą", nauja: "Nauja kelionė"
    },
    klav: "Klavišai: skaitmenys, rodyklės, Enter"
  },
  /* ---------- Laiko knyga ---------- */
  kolT: "Laiko knyga", kolN: "Teisingai atsakyk – ir įvykis atsiras tavo knygoje. Surinkta <b>{a}</b> iš <b>{b}</b>. Rangas: <b>{r}</b>.", kolNera: "Dar neaplankyta: {n}", kolNeraP: "Įvykio puslapis atsiveria, kai teisingai apie jį atsakai.",
  rangai: ["Laiko naujokas", "Laiko turistas", "Metraštininko mokinys", "Kronikininkas", "Laiko žinovas", "Istorijos profesorius", "Laiko valdovas"],
  /* ---------- Laiko juosta (teorija) ---------- */
  teoT: "Laiko juosta", teoN: "Penkiolika epochų nuo senovės iki šių dienų: trumpa apžvalga ir datos, kurias verta mokėti mintinai.", teoDatos: "Svarbiausios datos",
  teoAmzT: "Kaip skaičiuojami amžiai ir metai",
  teoAmz: "<p><b>Amžius</b> – šimtas metų. I amžius truko nuo 1 iki 100 metų, todėl 1401–1500 m. yra XV a., o 1901–2000 m. – XX a.</p><p><b>Taisyklė:</b> prie šimtų skaičiaus pridėk vienetą: 1410 m. → 14 + 1 = XV a. Jei metai baigiasi dviem nuliais, amžius lygus šimtų skaičiui: 1900 m. – dar XIX a., o 1901 m. – jau XX a.</p><p><b>Metai prieš Kristų</b> skaičiuojami atgal: kuo didesnis skaičius, tuo senesnis įvykis (776 m. pr. Kr. buvo anksčiau nei 490 m. pr. Kr.). Nulinių metų nėra: po 1 m. pr. Kr. iškart eina 1 m. po Kr.</p><p><b>Romėniški skaitmenys:</b> I = 1, V = 5, X = 10. Mažesnis skaitmuo prieš didesnį atimamas (IV = 4, IX = 9, XIV = 14, XIX = 19), po didesnio – pridedamas (VI = 6, XVI = 16, XXI = 21).</p>",

  /* ---------- užduočių šablonai (naudoja uzduotys.js) ---------- */
  u: {
    tip: { metai: "Tikslūs metai", amzius: "Amžius", desimt: "Dešimtmetis", pirmiau: "Kas pirmiau?", eile: "Laiko eilė", skirt: "Metų skirtumas", tarp: "Tarp dviejų įvykių", valdovas: "Kas valdė?", valdymas: "Valdymo pradžia", kartu: "Lietuva ir pasaulis" },
    nur: {
      metai: "Nustatyk metus ir šok per laiką.",
      amzius: "Šįkart užtenka amžiaus. Nustatyk jį romėniškais skaitmenimis.",
      desimt: "Laikrodžio paskutinis ratukas stringa. Pasirink dešimtmetį.",
      pirmiau: "Bakstelėk įvykį, kuris įvyko anksčiau.",
      eile: "Bakstelėk įvykius iš eilės: nuo seniausio iki naujausio.",
      skirt: "Nustatyk, kiek metų skiria šiuos įvykius.",
      tarp: "Pasirink įvykį, kuris įvyko tarp šių dviejų.",
      valdovas: "Pasirink, kas tuo metu valdė Lietuvą.",
      valdovasN: "Pasirink, kas tuo metu vadovavo Lietuvai.",
      valdymas: "Nustatyk metus ir šok per laiką.",
      kartu: "Pasirink, kas maždaug tuo pat metu (ne daugiau kaip {n} m. skirtumas) vyko pasaulyje."
    },
    q: {
      pirmiau: "Noriu aplankyti abu įvykius paeiliui. Kuris buvo pirmiau?",
      eile: "Aplankysime visus šiuos įvykius! Kokia tvarka skristi?",
      skirt: "Kiek metų skiria šiuos du įvykius?",
      tarp: "Pakeliui noriu sustoti dar kartą. Kuris įvykis buvo tarp šių dviejų?",
      valdymasK: "Nuvežk mane į metus, kai Lietuvos karaliumi tapo {v}!",
      valdymasD: "Nuvežk mane į metus, kai Lietuvą pradėjo valdyti {v}!",
      valdymasP: "Nuvežk mane į metus, kai pareigas pradėjo eiti {v}!",
      kartu: "Lietuvoje – {pav}. O kas tuo metu vyko pasaulyje?"
    },
    metai: "{y} m.", metaiPr: "{y} m. pr. Kr.", amz: "{a} a.", amzPr: "{a} a. pr. Kr.", desimt: "{a}–{b} m.",
    ivykis: "{y} – {pav}",
    pa: {
      metai: "{pav} – {y}",
      amzius: "{pav} – {y}, tai {a}",
      desimt: "{pav} – {y}",
      pirmiau: "Pirmiau: {a}. Vėliau: {b}.",
      eile: "Teisinga eilė: {s}.",
      skirt: "{a}; {b}. Skirtumas – {n} {m}.",
      tarp: "{a} → {c} → {b}.",
      valdovas: "{pav} – {y}. Tada Lietuvą valdė {v} – {tit}, {laik}.",
      valdovasN: "{pav} – {y}. Tada Lietuvai vadovavo {v} – {tit}, {laik}.",
      valdymas: "{v} – {tit}, {laik}.",
      kartu: "Lietuvoje: {a}. Pasaulyje: {b}.",
      laikNuo: "nuo {nuo} m.", laikVien: "{nuo} m.", laik: "{nuo}–{iki} m."
    },
    met: ["metai", "metais", "metų"],   /* 21 metai · 2 metais (per vėlai) · 10 metų */
    rom: "romėniškai"
  }
};
