/* Namas, kuris prisimena – visi mokiniui rodomi tekstai (lietuvių k.). Verčiant keisti tik šį failą ir daiktai.js.
   Šeima išgalvota; istoriniai faktai patikrinti (šaltiniai – daiktai.js antraštėje ir projekto dokumente „planas-namas-prisimena“). */
(function(){
"use strict";
window.NP_T = {
  title: "Namas, kuris prisimena", heroA: "Namas, kuris", heroB: "prisimena",
  hero: "Prosenelės Aldonos namą Kaune ketinama griauti. Prieškambaryje stovi keistas laikrodis – jis rodo ne valandas, o metus. Pasuk jį, ir kambariai grįš į praeitį. Išspręsk jų mįsles ir surink prosenelės laišką.",
  aria: "Trimatis namo kambarys",
  pradeti: "Eiti į namą", testi: "Tęsti",
  skyriai: ["Įėjimas", "Naujas namas"],
  laisko: "Prosenelės laiškas", laiskoP: (n, v) => n >= v ? "Visi šios dalies gabalėliai surinkti. Kiti kambariai dar kuriami." : `Surinkta gabalėlių: ${n} iš ${v}.`,
  muziejus: "Paklydusių daiktų muziejus", muziejausP: (n, v) => `Grąžinta į savo laiką: ${n} iš ${v}.`,
  uzrakinta: "Dar užrakinta", bus: "Kiti kambariai: 1940, 1943, 1949, 1972, 1989… – netrukus",
  ui: {
    atgal: "Grįžti", namo: "Į namą", uzuomina: "Užuomina", uzrasai: "Užrašai", tikrinti: "Tikrinti", toliau: "Toliau", supratau: "Supratau", uzdaryti: "Užverti", klausyti: "Klausyti", natos: "Rodyti natas", natosSl: "Slėpti natas",
    apziurek: "Paliesk šviečiančią vietą. Vilk pirštu, kad apsidairytum.", rinkis: "Pasuk laikrodį ir pasirink kambarį.",
    uzDaugiau: "Daugiau užuominų nėra.", uzKlaus: "Užuomina sumažins žvaigždučių skaičių. Rodyti?", taip: "Rodyti", ne: "Dar pagalvosiu",
    laiskas: "Rastas laiško gabalėlis", namoSl: "Kambarys įveiktas", kitas: "Kitas kambarys", kartoti: "Dar kartą", visi: "Į namą",
    nera3d: "Šis žaidimas rodo 3D vaizdą, bet šioje naršyklėje 3D grafika (WebGL) neveikia. Pabandyk kitą naršyklę arba įrenginį.", metai: "m.", dabar: "dabar", teisingai: "Teisingai!", neteisingai: "Ne visai."
  },

  k: {
    laikrodis: {
      v: "Prieškambaris", g: "Sustojęs laikrodis", s: 1,
      iz: "Namas tuščias, tik kampe stovi senas laikrodis. Jo durelės užrakintos. Prosenelė sakydavo: „Raktą visada nešiojuosi prie savęs.“",
      t1: "Surask raktą.", t2: "Atrakink laikrodį.", t3: "Nustatyk metus, kuriuos mena nuotrauka.",
      paltas: "Aldonos paltas. Kišenėje kažkas skambteli…", raktas: "Radai raktelį!", skrynute: "Batų dėžė. Viduje – tik dulkės.", lagaminas: "Senas lagaminas. Jį dar prireiks kitą kartą.", uzrakinta: "Durelės užrakintos. Reikia rakto.", nuotrauka: "Nuotrauka: jaunas vyras su kareiviška miline.",
      dok: "Kitoje nuotraukos pusėje",
      uz: ["Jonas – savanoris. Praėjo vieni metai nuo Vasario 16-osios Akto.", "Jonui dvidešimt dveji. Gimė jis 1897-aisiais.", "Pirmoji Jono nuotrauka su uniforma. Radijas Kaune prabils tik po septynerių metų, 1926-aisiais."],
      padeda: ["Raktas ten, ką prosenelė apsirengdavo eidama iš namų.", "Perskaityk užrašą kitoje nuotraukos pusėje – metus reikia apskaičiuoti.", "Metai: 1919."],
      kl: "Laikrodis tyli. Tai ne tie metai.",
      why: { body: "1919 m. vyko Nepriklausomybės karas. Jonas buvo vienas iš tūkstančių savanorių, stojusių ginti ką tik paskelbtos valstybės.", more: "Lietuvos Tarybos paskelbtas Nepriklausomybės Aktas pasirašytas 1918 m. vasario 16 d. Tų pačių metų gruodį į Lietuvą įžengė Raudonoji armija, todėl vyriausybė pakvietė stoti savanoriais į kuriamą kariuomenę." },
      laisk: "Ugne, jei skaitai šitą laišką, vadinasi, laikrodis vėl eina. Nebijok jo. Jis rodo tik tai, ką matė pats."
    },
    svetimi: {
      v: "Seklyčia", g: "Kas ne iš čia?", s: 1,
      iz: "Senasis medinis namas, 1919-ieji. Laikrodis ilgai stovėjo, ir laikas susimaišė: trijų daiktų čia dar negalėjo būti.",
      t: (n, v) => `Rask daiktus ne iš savo laiko: ${n} iš ${v}.`, pag: "Vilk, kad apsidairytum, ir paliesk įtartiną daiktą.",
      kl1: "Ar toks daiktas galėjo būti šiuose namuose 1919 m.?", galejo: "Galėjo", ne: "Dar negalėjo",
      kl2: "Kuriais metais toks daiktas namuose buvo įprastas?",
      savas: "Taip, šis daiktas iš savo laiko.", nesavas: "Pažiūrėk atidžiau: 1919 m. jo dar nebuvo.", betsavas: "Visgi galėjo.", grazinta: m => `Daiktas grįžta į ${m} m.`, neTie: "Ne tie metai. Pagalvok, kada toks daiktas stovėjo beveik kiekvienuose namuose.",
      padeda: ["Pradėk nuo daiktų, kuriems reikia elektros iš lizdo – kaime jos dar nebuvo.", "Pažiūrėk į medžiagas ir užrašus: plastiko, ekranų ir lietuviškų monetų 1919 m. dar nebuvo.", "Vienas iš paklydusių daiktų dabar švyti."],
      why: { body: "Daikto amžių dažnai išduoda medžiaga, energija ir užrašai. Taip istorikai tikrina ir nuotraukas bei dokumentus.", more: "Klaida, kai daiktas ar žodis atsiduria ne savo laike, vadinama <b>anachronizmu</b>. Bet atsargiai: gramofonas, dviratis ar termosas 1919 m. jau buvo – nors atrodo „per nauji“." },
      laisk: "Šis namas neturi atsiminimų knygos. Jis pats yra ta knyga, tik kai kurie puslapiai susimaišę."
    },
    frontai: {
      v: "Kamara", g: "Trys frontai", s: 1,
      iz: "Ant kamaros stalo – žemėlapis ir trys Jono laiškai iš fronto. Motina bando suprasti, iš kur ateina priešai ir kada.",
      t: ["Pastatyk kiekvieną kariuomenę ten, iš kur ji atėjo.", "Prie kiekvienos padėk laiką.", "Pažymėk, prie kurio miesto kovos baigėsi."],
      dok: "Jono laiškai", kryptis: { R: "Iš rytų", S: "Iš šiaurės", PR: "Iš pietryčių" }, siena: "Dabartinių sienų kontūras",
      f: { raud: "Raudonoji armija", berm: "Bermontininkai", lenk: "Želigovskio daliniai" },
      met: { m1: "Nuo 1918 m. gruodžio", m2: "1919 m. ruduo", m3: "1920 m. ruduo" }, mus: { zar: "Zarasai", rad: "Radviliškis", gie: "Giedraičiai" },
      laiskai: {
        raud: ["Raudonoji armija atėjo iš ten, kur teka saulė, dar aštuonioliktųjų gruodį. Sausį ji jau buvo Vilniuje. Tik vasaros gale nustūmėme ją už Zarasų.", "Pirmieji užpuolė bolševikai, pačią pirmą karo žiemą. Jų Raudonoji armija žygiavo iš rytų. Paskutinius mūšius su ja laimėjome rugpjūtį prie Zarasų."],
        berm: ["Bermontininkai užplūdo per Latvijos sieną devynioliktųjų rudenį. Lapkričio 21–22 dienomis juos sumušėme prie geležinkelio mazgo – Radviliškyje.", "Keista kariuomenė: vokiečių ginklai, o vadas – Bermontas. Atėjo nuo Rygos pusės. Rudenį prie Radviliškio atėmėme jų patrankas ir lėktuvus."],
        lenk: ["Dvidešimtųjų spalį generolas Želigovskis atžygiavo iš pietryčių ir užėmė Vilnių. Lapkritį kovėmės prie Širvintų ir Giedraičių, kol paliaubas pasiekė Tautų Sąjunga.", "Rašau jau dvidešimtųjų lapkritį. Vilnius vėl ne mūsų: Želigovskio daliniai atėjo nuo Lydos, iš pietryčių. Paskutinės kautynės vyko prie Giedraičių."]
      },
      kl: n => n === 1 ? "Viena vieta neteisinga – ji pažymėta raudonai." : `Neteisingų vietų: ${n}. Jos pažymėtos raudonai.`, tuscia: "Dar ne visos vietos užpildytos.",
      padeda: ["Laiškuose ieškok užuominų apie pasaulio šalis: kur teka saulė, kur Latvija, kur Lyda.", "Raudonoji armija atėjo pirmoji, bermontininkai – iš šiaurės, Želigovskis – paskutinis.", "Vieną figūrą padedu už tave."],
      why: { body: "Nepriklausomybės karas vyko trimis frontais: su Raudonąja armija (1918–1919 m.), su bermontininkais (1919 m.) ir su Lenkijos kariuomene (1919–1920 m.).", more: "Pirmieji susirėmimai su Lenkijos daliniais įvyko jau 1919 m. pavasarį, o 1920 m. spalio 9 d. L. Želigovskis užėmė Vilnių. Dėl to laikinąja sostine tapo Kaunas. Radviliškio kautynės (1919 m. lapkričio 21–22 d.) paspartino bermontininkų pasitraukimą." },
      laisk: "Mano tėvas Jonas grįžo iš karo su tuščia kuprine ir pilna galva planų. Sakė: dabar reikia ne kariauti, o statyti."
    },
    dauguma: {
      v: "Valgomasis", g: "Dauguma", s: 2,
      iz: "1926-ųjų gegužė. Ką tik išrinktas III Seimas, ir prie stalo ginčijasi visa giminė: kas dabar sudarys vyriausybę?",
      t: ["Sudėk vyriausybės daugumą: bent 43 iš 85 vietų.", "Sudėk įvykius iš eilės – nuo ankstyviausio."],
      p: { kd: "Krikščionių demokratų blokas", ld: "Valstiečiai liaudininkai", sd: "Social- demokratai", tm: "Tautinių mažumų atstovai", tt: "Tautininkai", up: "Ūkininkų partija" },
      kalba: s => `Balsų: ${s} iš 85`, riba: "43 – dauguma",
      dok: "Jono pastabos", dokT: ["Seime 85 vietos. Vyriausybei reikia daugiau kaip pusės – bent 43 balsų.", "Krikščionių demokratų blokas laimėjo daugiausia vietų, bet šįkart lieka opozicijoje.", "Nė vieno nereikalingo partnerio: jei be kurio nors dauguma vis tiek išlieka, jo vyriausybėje nebus."],
      dok2: "Kalendoriaus kraštelyje", dok2T: ["Pirma išrenkamas Seimas, o jis – prezidentą.", "Perversmas įvyko naktį iš gruodžio 16-osios į 17-ąją. Naujas prezidentas – po dviejų dienų.", "Radijas prabilo praėjus penkioms dienoms po Griniaus išrinkimo.", "Litas įvestas du mėnesiai po Konstitucijos priėmimo, dar 1922-aisiais. Steigiamasis Seimas – dar anksčiau."],
      kl: { kd: "Krikščionių demokratų blokas liko opozicijoje – jo vyriausybėje nebus.", maza: s => `Tik ${s}. Iki daugumos trūksta ${43 - s}.`, per: "Daugumą turi, bet vienas partneris nereikalingas: be jo balsų vis tiek užtenka." }, kl2: "Eilė dar netiksli. Pradėk nuo to, kas įvyko anksčiausiai.",
      iv: { steig: "Susirinko Steigiamasis Seimas", konst: "Priimta Konstitucija", litas: "Įvestas litas", rink: "Išrinktas III Seimas", grin: "Prezidentas – Kazys Grinius", radij: "Kaune prabilo radijas", perv: "Karinis perversmas", smet: "Prezidentas – Antanas Smetona" },
      dt: { steig: "1920 05 15", konst: "1922 08 01", litas: "1922 10 02", rink: "1926 05 08–10", grin: "1926 06 07", radij: "1926 06 12", perv: "1926 12 17", smet: "1926 12 19" },
      padeda: ["Didžiausias blokas – opozicijoje. Kokie du didžiausi iš likusių?", "Liaudininkai ir socialdemokratai turi 37 balsus. Kas duotų trūkstamus?", "Tinka liaudininkai, socialdemokratai ir tautinių mažumų atstovai: 22 + 15 + 13 = 50."],
      padeda2: ["Rinkimai buvo prieš prezidento išrinkimą, o perversmas – prieš Smetoną.", "1920–1922 m. įvykiai eina prieš visus 1926-uosius.", "Pirmą įvykį padedu už tave."],
      why: { body: "1926 m. vyriausybę sudarė valstiečiai liaudininkai ir socialdemokratai, o daugumą jiems padėjo pasiekti tautinių mažumų atstovai. Po pusmečio, gruodžio 17 d., valdžią perėmė kariškiai.", more: "Po perversmo prezidentu tapo Antanas Smetona. Seimas netrukus paleistas, ir Lietuvoje įsigalėjo <b>autoritarinis valdymas</b>: valdžia sutelkta vieno žmogaus rankose, partijų veikla ribojama." },
      laisk: "Tėvas kartodavo: valstybė – kaip namas. Viena siena stogo neišlaiko."
    },
    planas: {
      v: "Darbo kambarys", g: "Namo planas", s: 2,
      iz: "1933-ieji. Jonas – jau statybos inžinierius. Ant stalo guli naujo mūrinio namo planas, bet kambariai dar nesudėti.",
      t: ["Sudėk visus kambarius į planą. Paliesk kambarį, kad pasuktum.", "Kurie trys bruožai tinka naujam modernistiniam namui?"],
      kv: { svet: "Svetainė", valg: "Valgomasis", virt: "Virtuvė", mieg: "Miegamasis", darb: "Darbo kamb." },
      kk: { svet: "Svetainė", valg: "Valgomasis", virt: "Virtuvė", mieg: "Miegamasis", darb: "Darbo kambarys" }, kn: { svet: "svetaine", valg: "valgomuoju", virt: "virtuve", mieg: "miegamuoju", darb: "darbo kambariu" }, kg: { svet: "svetainės", valg: "valgomojo", virt: "virtuvės", mieg: "miegamojo", darb: "darbo kambario" },
      sal: { pietus: a => `${a} – pietų pusėje, kad būtų saulės.`, siaure: a => `${a} – šiaurinėje pusėje, kur vėsu.`, rytai: a => `${a} – rytinėje pusėje, kad ryte pažadintų saulė.`, vakarai: a => `${a} – vakarinėje pusėje.`, kampas: a => `${a} – namo kampe.`, salia: (a, b, bg) => `${a} – šalia ${bg}.`, nesalia: (a, b) => `${a} neturi liestis su ${b}.` },
      dok: "Jono pastabos planui", gatve: "Pietūs · gatvė", siaureV: "Šiaurė · kiemas",
      kl: "Visi kambariai telpa, bet ne visos pastabos įvykdytos.", neTelpa: "Dar ne visi kambariai plane.",
      ger: ["Plokščias stogas", "Kampiniai langai", "Užapvalinti balkonai", "Lygus šviesus fasadas", "Langai ilgomis juostomis"], blog: ["Smailios arkos", "Šiaudinis stogas", "Rąstinės sienos", "Angelų skulptūros", "Vitražinė rožė", "Raižytos langinės"],
      kl2: "Bent vienas bruožas – iš kito stiliaus ar kito laiko.",
      padeda: ["Pradėk nuo didžiausio kambario – svetainės. Ji turi siekti apatinę plano eilę.", "Virtuvę ir valgomąjį dėk greta, tada žiūrėk į likusias pastabas.", "Svetainę padedu už tave."],
      padeda2: ["Modernizmas mėgo paprastas formas, šviesą ir jokių puošmenų.", "Arkos, skulptūros ir raižiniai – senesnių stilių ženklai.", "Pažymiu vieną teisingą."],
      why: { body: "Tarpukariu Kaunas, laikinoji sostinė, per porą dešimtmečių išaugo į modernų miestą. Statyti namai su vonia, centriniu šildymu, dideliais langais ir patogiu planu.", more: "2023 m. rugsėjo 18 d. „Modernistinis Kaunas: optimizmo architektūra, 1919–1939“ įrašytas į UNESCO pasaulio paveldo sąrašą. Kauno modernizme susipina funkcionalizmas, art deco ir tautiniai motyvai." },
      laisk: "Šį namą jis nubraižė pats, ant virtuvės stalo. Man buvo penkeri, ir aš laikiau liniuotę."
    },
    radijas: {
      v: "Svetainė", g: "Radijas ir pianinas", s: 2,
      iz: "1936-ųjų šeštadienio vakaras. Mama laukia koncerto iš Kauno, bet skalėje Kauno vardas nusitrynęs. Išgirstą melodiją ji iškart pagroja pianinu.",
      t: ["Surask Kauno stotį. Suk rankenėlę ir stebėk žalią akį.", "Pagrok melodiją, kurią išgirdai per radiją."],
      m: { ryga: "Ryga", varsuva: "Varšuva", berlynas: "Berlynas", stokholmas: "Stokholmas", praha: "Praha" }, mk: { ryga: "Rygos", varsuva: "Varšuvos", berlynas: "Berlyno", stokholmas: "Stokholmo", praha: "Prahos" },
      dok: "Lapelis prie radijo", uz: (a, b, c) => `Kaunas – tarp ${a} ir ${b}` + (c ? `, arčiau ${c}.` : ", pačiame viduryje."), uz2: "Žalia akis užsimerkia, kai stotis pagauta tiksliai.",
      natos: ["C", "D", "E", "F", "G", "A", "H", "C"], kitaSt: "Girdi svetimą kalbą. Tai ne Kaunas.", klausyk: "Paspausk „Klausyti“, o tada kartok klavišais.", dar: n => `Liko natų: ${n}`,
      kl: "Kita nata. Paklausyk dar kartą ir pradėk iš naujo.",
      padeda: ["Perskaityk lapelį prie radijo: jame parašyta, tarp kurių miestų ieškoti.", "Suk lėtai. Kuo arčiau stotis, tuo tylesnis traškesys ir siauresnis žalios akies plyšys.", "Rodyklė pastatoma beveik į vietą."],
      padeda2: ["Pasiklausyk, ar melodija kyla, ar leidžiasi.", "Paspausk „Rodyti natas“ – pamatysi melodiją užrašytą.", "Pirmas klavišas dabar šviečia."],
      why: { body: "Radijas Kaune prabilo 1926 m. birželio 12 d. Tada Lietuvoje buvo vos 323 imtuvai, o ketvirtojo dešimtmečio pabaigoje programa truko jau 7–8 valandas per dieną.", more: "Per radiją skambėjo koncertai, operos, pamaldos, vaidinimai. Žmonės labai mėgo Pupų Dėdę – aktorių Petrą Biržį. Radijas pirmą kartą leido visai šaliai tuo pačiu metu girdėti tą patį." },
      laisk: "Mama skambindavo, o radijas jai atsakydavo. Aš tikėjau, kad ten viduje gyvena maži žmonės."
    },
    ziedai: {
      v: "Vaikų kambarys", g: "„Lituanicos“ žiedai", s: 2,
      iz: "Vytukas turi tėvo meistrautą dėlionę: keturi mediniai žiedai su Atlanto žemėlapiu. Tačiau pasukus vieną žiedą, kartais pajuda ir kitas.",
      t: "Pasuk žiedus, kad „Lituanicos“ kelias susijungtų. Dešinė pusė – pagal laikrodį, kairė – prieš.",
      ejimai: n => `Pasukimų: ${n}`,
      padeda: ["Išsiaiškink ryšius: pasuk kiekvieną žiedą po kartą ir stebėk, kas dar pajuda.", "Pradėk nuo vidinio žiedo ir eik į išorę: išorinis žiedas kitų nejudina.", "Vieną teisingą pasukimą padarau už tave."],
      why: { body: "1933 m. liepos 15 d. Steponas Darius ir Stasys Girėnas išskrido iš Niujorko į Kauną. Per 37 valandas ir 11 minučių „Lituanica“ įveikė 6411 km ir liepos 17-ąją sudužo Soldino miške, tada Vokietijoje.", more: "Iki Kauno buvo likę apie 650 km. Skrydis tapo tautos pasididžiavimu ir gedulu: lakūnų vardais pavadintos gatvės, mokyklos, o jų testamentas skirtas jaunimui." },
      laisk: "Vytukas svajojo skristi per vandenyną. O aš – kad visi, kurie išskrenda, grįžtų."
    },
    kokliai: {
      v: "Virtuvė", g: "Krosnies raštas", s: 2,
      iz: "Ta pati virtuvė du kartus. 1936-aisiais krosnies raštas dar sveikas, bet pusę jo slepia puodo garai. Šiandien kokliai sudėti bet kaip.",
      t: "Atkurk raštą šiandien. Paliesk koklį, kad pasuktum. Raštas – veidrodinis.",
      t36: "Įsižiūrėk ir įsimink. Kokliai čia nesisuka.", metai: ["1936", "Dabar"],
      kl: n => `Dar ne savo vietoje: ${n}.`,
      padeda: ["Grįžk į 1936-uosius ir įsimink po vieną eilutę.", "Dešinė pusė yra kairės atspindys, lyg per vidurį stovėtų veidrodis.", "Viena eilutė sudėta už tave."],
      why: { body: "Istorikai dažnai mato tik dalį vaizdo ir likusią atkuria iš to, kas išliko. Taip restauruojami ir Kauno tarpukario namai: iš nuotraukų, likusių detalių ir palyginimų.", more: "Atkuriant svarbu atskirti, kas tikrai žinoma, o kas – <b>rekonstrukcija</b>, tai yra pagrįstas spėjimas. Restauratoriai tokias vietas dažnai pažymi." },
      laisk: "Už koklių paslėpiau tai, ko 1940-aisiais nebebuvo galima laikyti ant sienos. Pasuk laikrodį toliau, Ugne. Bus sunkiau, bet tu jau moki žiūrėti."
    }
  },
  learn: [
    { name: "Nepriklausomybės karas (1918–1920)", html: "<p>1918 m. vasario 16 d. paskelbta nepriklausoma Lietuva turėjo ją apginti ginklu.</p><ul><li><b>Raudonoji armija</b> – iš rytų, 1918 m. gruodis – 1919 m. rugpjūtis.</li><li><b>Bermontininkai</b> – iš šiaurės, 1919 m. ruduo. Lemiamos Radviliškio kautynės vyko lapkričio 21–22 d.</li><li><b>Lenkijos kariuomenė</b> – susirėmimai nuo 1919 m. pavasario. 1920 m. spalio 9 d. L. Želigovskis užėmė Vilnių, lapkritį kovota prie Širvintų ir Giedraičių.</li></ul><p>Netekus Vilniaus, laikinąja sostine tapo Kaunas.</p>" },
    { name: "Seimas, dauguma ir 1926 m. perversmas", html: "<p><b>Parlamentarizmas</b> – valdymas, kai vyriausybę remia Seimo dauguma. Jei Seime 85 vietos, daugumai reikia bent 43.</p><p>1926 m. gegužę III Seime nė viena partija daugumos neturėjo. Valstiečiai liaudininkai (22) ir socialdemokratai (15) susitarė su tautinių mažumų atstovais (13). Prezidentu išrinktas Kazys Grinius.</p><p>1926 m. gruodžio 17 d. kariškiai įvykdė <b>perversmą</b> – neteisėtai, jėga pakeitė valdžią. Prezidentu tapo Antanas Smetona, prasidėjo <b>autoritarinis valdymas</b>.</p>" },
    { name: "Kaunas – laikinoji sostinė", html: "<p>1919–1939 m. Kaunas sparčiai modernėjo: nutiestas vandentiekis ir kanalizacija, pastatyti nauji gyvenamieji namai, bankai, mokyklos, kino teatrai.</p><p><b>Modernizmo architektūros</b> požymiai: plokšti stogai, lygūs šviesūs fasadai, kampiniai langai, apvalinti balkonai, patogus planas. 2023 m. Kauno modernizmas įrašytas į UNESCO pasaulio paveldo sąrašą.</p>" },
    { name: "Radijas, kinas ir kasdienybė tarpukariu", html: "<p>1926 m. birželio 12 d. pradėjo veikti Kauno radijo stotis. 1922 m. spalio 2 d. įvestas <b>litas</b>, 1925 m. nukaltos pirmosios lietuviškos monetos.</p><p>1933 m. „Lituanicos“ skrydis tapo visos šalies įvykiu. Mieste plito kinas, sportas, kavinės, o kaime dar ilgai degė žibalinės lempos.</p>" },
    { name: "Kaip tirti šaltinį", html: "<p>Žiūrėdamas į daiktą, nuotrauką ar laišką, klausk:</p><ul><li><b>Kas</b> tai sukūrė ir <b>kada</b>?</li><li><b>Kam</b> tai buvo skirta?</li><li>Ar viskas dera su tuo laiku? Jei ne, tai gali būti <b>anachronizmas</b> arba klastotė.</li><li>Ką patvirtina <b>kiti</b> šaltiniai?</li></ul>" }
  ]
};
})();
