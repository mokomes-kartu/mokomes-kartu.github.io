/* Namas, kuris prisimena – daiktų bankas („Kas ne iš čia?“ ir „Paklydusių daiktų muziejus“).
   nuo  – metai, nuo kurių daiktas galėjo būti namuose (išradimo, pardavimo ar įvedimo Lietuvoje metai);
   iprasta – [nuo, iki] metai, kai toks daiktas namuose buvo įprastas (pagal tai parenkami trys metai, iš kurių tinka tik vieni);
   vt – kur kambaryje gali būti: "g" grindys, "s" stalas ar lentyna, "k" kaba ant sienos;
   h: 1 – aukštas daiktas: nestatomas priekyje (g3), kad neuždengtų stalo.
   Metų šaltiniai: VLE (radijas Lietuvoje, televizorių gamyba), Finansų ministerija (litas, monetos, euras), LRT (radijo šimtmetis),
   Stacker „Inventions the year you were born“ (šratinukas, mikrobangų krosnelė, kasetė, „Walkman“, „iPhone“), TheCollector (Rubiko kubas).
   Pažymėta „b“ – bendros žinios, atskiru šaltiniu dar nesutikrinta. */
(function(root){
"use strict";
const D = {
  metai: [1919, 1926, 1936, 1949, 1972, 1990, 2004, 2026],
  /* paklydę daiktai: 1919 m. jų dar negalėjo būti */
  svetimi: [
    { id: "radijas", v: "Lempinis radijo imtuvas", nuo: 1926, iprasta: [1930, 1960], vt: "s", t: "Lietuvos radijas Kaune prabilo tik 1926 m. birželio 12 d. Tada visoje šalyje buvo 323 imtuvai." },
    { id: "litas", v: "Lito moneta", nuo: 1925, iprasta: [1925, 1940], vt: "s", t: "Litas įvestas 1922 m. spalio 2 d., o pirmosios lietuviškos monetos nukaltos 1925 m. Anglijoje." },
    { id: "lituanica", v: "„Lituanicos“ modelis", nuo: 1933, iprasta: [1933, 1940], vt: "s", t: "Steponas Darius ir Stasys Girėnas per Atlantą išskrido 1933 m. liepos 15 d. 1919 m. tokio lėktuvo dar nebuvo." },
    { id: "sratinukas", v: "Šratinukas", nuo: 1938, iprasta: [1960, 2026], vt: "s", t: "Šratinukai parduotuvėse pasirodė tik 1938 m. 1919 m. rašyta plunksna ir rašalu arba pieštuku." },
    { id: "tauras", v: "Televizorius „Tauras“", nuo: 1968, iprasta: [1968, 1995], vt: "g", h: 1, t: "Šiaulių televizorių gamykla „Tauro“ televizorius pradėjo gaminti 1968 m. Lietuvos televizija pradėjo transliuoti 1957 m." },
    { id: "kasete", v: "Garso kasetė", nuo: 1963, iprasta: [1970, 1998], vt: "s", t: "Kompaktinės garso kasetės atsirado septintajame dešimtmetyje. 1919 m. muzikos klausytasi iš gramofono." },
    { id: "kubas", v: "Rubiko kubas", nuo: 1974, iprasta: [1980, 1999], vt: "s", t: "Kubą 1974 m. sugalvojo vengrų architektas Ernas Rubikas. Pasaulyje jis paplito nuo 1980 m." },
    { id: "ausinukas", v: "Grotuvas su ausinėmis", nuo: 1979, iprasta: [1985, 2000], vt: "s", t: "Pirmasis nešiojamasis kasetinis grotuvas „Walkman“ parduotuvėse pasirodė 1979 m." },
    { id: "diskas", v: "Kompaktinis diskas", nuo: 1982, iprasta: [1995, 2010], vt: "s", b: 1, t: "Kompaktiniai diskai pradėti pardavinėti 1982 m. 1919 m. garsas buvo įrašomas gramofono plokštelėse." },
    { id: "mikrobange", v: "Mikrobangų krosnelė", nuo: 1955, iprasta: [1996, 2026], vt: "s", t: "Pirmoji buitinė mikrobangų krosnelė sukurta 1955 m., Lietuvos virtuvėse jos paplito tik po 1990 m." },
    { id: "mobilus", v: "Mygtukinis mobilusis telefonas", nuo: 1973, iprasta: [1996, 2010], vt: "s", t: "Pirmasis pokalbis mobiliuoju telefonu įvyko 1973 m., o Lietuvoje tokie telefonai paplito dešimtojo dešimtmečio pabaigoje." },
    { id: "kompiuteris", v: "Nešiojamasis kompiuteris", nuo: 1985, iprasta: [2000, 2026], vt: "s", b: 1, t: "Nešiojamieji kompiuteriai atsirado XX a. pabaigoje. 1919 m. dokumentai spausdinti rašomąja mašinėle." },
    { id: "ismanusis", v: "Išmanusis telefonas", nuo: 2007, iprasta: [2010, 2026], vt: "s", t: "Pirmasis „iPhone“ pasirodė 2007 m. 1919 m. skubi žinia keliavo telegrama." },
    { id: "euras", v: "Euro moneta", nuo: 2015, iprasta: [2015, 2026], vt: "s", t: "Lietuva eurą įsivedė 2015 m. sausio 1 d. 1919 m. čia dar mokėta auksinais ir rubliais." },
    { id: "paspirtukas", v: "Elektrinis paspirtukas", nuo: 2015, iprasta: [2017, 2026], vt: "g", h: 1, b: 1, t: "Sulankstomi elektriniai paspirtukai paplito tik praėjusio dešimtmečio pabaigoje." },
    { id: "dronas", v: "Dronas su kamera", nuo: 2010, iprasta: [2015, 2026], vt: "s", b: 1, t: "Mėgėjiški dronai su kameromis atsirado apie 2010 m." },
    { id: "ledlempa", v: "LED lemputė", nuo: 2005, iprasta: [2012, 2026], vt: "s", b: 1, t: "Šviesos diodų lemputės namuose paplito tik XXI amžiuje. 1919 m. kaime degė žibalinė lempa." },
    { id: "plakatas", v: "Sąjūdžio plakatas", nuo: 1988, iprasta: [1988, 1995], vt: "k", b: 1, t: "Lietuvos persitvarkymo sąjūdis įkurtas 1988 m. birželio 3 d. – iki jo dar beveik septyni dešimtmečiai." }
  ],
  /* tikri 1919 m. namų daiktai; „g: 1“ – gudrūs: daug kas mano, kad jų dar nebuvo */
  savi: [
    { id: "zibaline", v: "Žibalinė lempa", nuo: 1853, vt: "s", t: "Žibalinės lempos degė nuo XIX a. vidurio. Kaime elektros 1919 m. dar nebuvo." },
    { id: "ratelis", v: "Verpimo ratelis", nuo: 1700, vt: "g", t: "Rateliu moterys verpė vilnas ir linus – jis stovėjo beveik kiekvienoje sodyboje." },
    { id: "skrynia", v: "Kraičio skrynia", nuo: 1700, vt: "g", t: "Skrynioje laikytas nuotakos kraitis: audiniai, juostos, drabužiai." },
    { id: "lygintuvas", v: "Lygintuvas su žarijomis", nuo: 1800, vt: "s", t: "Į tokį lygintuvą dėdavo karštų anglių. Elektros lizdų dar nebuvo." },
    { id: "asotis", v: "Molinis ąsotis", nuo: 1500, vt: "s", t: "Moliniai ąsočiai pienui ir girai – seni kaip pats kaimas." },
    { id: "laikrastis", v: "Laikraštis „Lietuva“", nuo: 1919, vt: "s", b: 1, t: "Vyriausybės dienraštis „Lietuva“ ėjo nuo 1919 m. pradžios." },
    { id: "gramofonas", v: "Gramofonas", nuo: 1887, vt: "s", g: 1, b: 1, t: "Gramofonas išrastas 1887 m., tad 1919 m. jau galėjo groti. Kaime tai buvo prabanga." },
    { id: "fotoaparatas", v: "Dėžinis fotoaparatas", nuo: 1900, vt: "s", g: 1, b: 1, t: "Paprastas dėžinis fotoaparatas „Brownie“ parduotas nuo 1900 m." },
    { id: "siuvamoji", v: "Kojinė siuvamoji mašina", nuo: 1860, vt: "g", g: 1, b: 1, t: "Kojinės siuvamosios mašinos paplito jau XIX a. antroje pusėje." },
    { id: "termosas", v: "Termosas", nuo: 1904, vt: "s", g: 1, b: 1, t: "Termosai pradėti pardavinėti 1904 m. – kareiviui žiemą labai pravertė." },
    { id: "dviratis", v: "Dviratis", nuo: 1885, vt: "g", g: 1, b: 1, t: "Dviratis su dviem vienodais ratais ir grandine atsirado apie 1885 m." },
    { id: "zemelapis", v: "Mokyklinis žemėlapis", nuo: 1800, vt: "k", t: "Sieninių žemėlapių mokyklose būta jau XIX amžiuje." },
    { id: "paveikslas", v: "Šventas paveikslas", nuo: 1700, vt: "k", t: "Šventų paveikslų garbingiausioje seklyčios vietoje kabėjo daugelyje namų." },
    { id: "kepure", v: "Savanorio kepurė", nuo: 1919, vt: "k", t: "Kvietimą stoti savanoriais į Lietuvos kariuomenę vyriausybė paskelbė 1918 m. gruodžio 29 d." }
  ]
};
root.NP_D = D;
if(typeof module !== "undefined" && module.exports) module.exports = D;
})(typeof window !== "undefined" ? window : globalThis);
