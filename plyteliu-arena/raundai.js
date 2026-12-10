/* Plytelių arena – raundų generatorius (veikia ir naršyklėje, ir node).
   Raundas: { tip, g, key, tg, vienas, q, pap, pa, tiles: [{ t, ok, why }] × 13 }.
   q – nurodymas lietuviškai; [[…]] žymi paryškinamą anglišką dalį. vienas = true – vieno atsakymo raundas
   (ta pati teisinga forma užrašyta ant 3–4 plytelių, klaidingi variantai taip pat kartojasi – kad pasikartojimas neišduotų atsakymo).
   Duomenys skaitomi iš window.PA_ZODZIAI, PA_VEIKSMAZ, PA_FRAZES, PA_SAKINIAI, PA_TEMOS; tekstų šablonai – iš window.MK_T.r. */
(function(){
const W = typeof window !== "undefined" ? window : globalThis;
const Z = W.PA_ZODZIAI || [], V = W.PA_VEIKSMAZ || [], F = W.PA_FRAZES || {}, SK = W.PA_SAKINIAI || [], TM = W.PA_TEMOS || {}, T = W.MK_T.r;
const N = 13, ILG = 26;   /* plytelių skaičius ir ilgiausias užrašas, telpantis ant plytelės dviem eilutėmis */

/* ---------- pagalbinės ---------- */
const fmt = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => o[k] == null ? m : o[k]);
const maisyk = (a, rnd) => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
const imk = (a, rnd) => a[Math.floor(rnd() * a.length)];
const last = s => s[s.length - 1], be = (s, n) => s.slice(0, s.length - (n || 1));
const BALS = /[aeiou]/, arBals = c => BALS.test(c);
function skiem(w){ w = w.toLowerCase().replace(/[^a-z]/g, ""); let n = (w.match(/[aeiouy]+/g) || []).length; if(/[^aeiouy]e$/.test(w) && !/[^aeiouy]le$/.test(w) && n > 1) n--; if(/[^aeiouy]ed$/.test(w) && !/[td]ed$/.test(w) && n > 1) n--; return Math.max(1, n); }

/* ---------- žodynai ---------- */
const POS = {}; Z.forEach(z => { (POS[z.w] = POS[z.w] || []).push(z); });
const dkt = Z.filter(z => z.pos === "n"), bdv = Z.filter(z => z.pos === "adj");
const vForm = { b: {}, past: {}, pp: {}, ing: {}, s: {} };
const skaldyk = s => String(s).split(" / ");
V.forEach(v => { for(const f in vForm) skaldyk(v[f]).forEach(x => { (vForm[f][x] = vForm[f][x] || []).push(v); }); });
const VB = {}; V.forEach(v => { (VB[v.b] = VB[v.b] || []).push(v); });
/* visi tikri žodžiai iš duomenų + rankinis sąrašas tikrų žodžių, kurių generatorius negali rodyti kaip „klaidingų“ */
const TIKRI = ("dyeing singeing hoping staring planing taping siting wining dining baring pining scaring moping riding hating biting filing robing caning coping griping sloping striping tiling rating mating " +
  "hanged shined costed lighted speeded weaved bidded fitted wetted quitted knitted spitted betted waked dived proved showed sewed mowed sowed swelled dwelled kneeled leaped leaned burned dreamed learned smelled spelled spilled spoiled lied laid putted " +
  "unlike disable unable uncover discover recover uninterested disinterested unsatisfied disused misused unused misplace displace replace mislead distrust mistrust unorganised disorganised unqualified disqualified inhuman invalid informal " +
  "discomfort inability disability dissimilar disregard disrespect misuse disuse misspell mistaken misfortune misprint discount miscount discharge disclose discourage disease dismiss display misplay distract impress import improve disprove inform income inside input into unto insure unsure intend invent inhabit infamous indifferent invaluable inflammable insane inland indoor inborn immediate immigrate imprison implant impure unmoral amoral nonsense unequal unreal uneasy uneven disorder disadvantage discover undress dislike displease impose dispose unable inactive unactive " +
  "governance advisement acceptation dependance pleasance sailer agreeance adviser advisor existent actor action active actable actual factual creator creature creation productive product producer performer informant informer inventor invention collector collection protector director painting building meeting teaching writing reading drawing feeling meaning beginning ending saving serving servant service server payer payee mover moving movable mover growing grower chooser choosy loser losing thinker thinking believer seller solver explorer " +
  "weakly sickly kindly goodly hardly lately nearly highly deadly lowly lovely lively lonely likely friendly timely costly orderly elderly " +
  "happiness freeness wideness highness deepness longness trueness ableness strongness youngness poorness activeness secureness certainness cruelness equalness pureness fitness stupidness curiousness generousness honestness braveness creativeness " +
  "sunless rainless cloudless windless luckless healthful painless peaceless powerless harmless homely homey hopeful fearful childlike childless foolhardy musically woody wooded goldish helpless beauteous colourless successive painfully fameless nervy nerveless hungered angered sleepless tasteful tasteless dustless furred hairless sandless stoneless rockless smelling saltless muddied mysterial cultured industrious regionary personable original originative magic traditionary nationalist adventuresome poisoned courageful wondrous " +
  "wiseness persons peoples clothes pronouncement department preferment visitant imaginal enteral serval safeness realness differentness securement fitment nerval attractant acceptant relive relic goody unpolite inpatient discomfortable inwrap unsecure uncapable unproper unpure irreal bended digged flied hided leaded leaved payed singed teared dos haves runes singes sites nodes rubes banes robes drys denys fling traveling canceling dialing labeling signaling marring tiding planed robed cred coped fred marred tided traveled canceled dialed labeled signaled " +
  "creatable attractable impressible imaginable producible protectable forgettable enjoyable pleasing differing decided arguable competing predictive believing accepting suited reliant talky active actual busses buss").split(" ");
const BANK = new Set(TIKRI);
const dek = x => { if(x) skaldyk(x).forEach(y => BANK.add(String(y).toLowerCase())); };
Z.forEach(z => { dek(z.w); dek(z.pl); dek(z.pl2); dek(z.cmp); dek(z.sup); dek(z.cmp2); dek(z.sup2); });
V.forEach(v => { dek(v.b); dek(v.s); dek(v.ing); dek(v.past); dek(v.pp); });
(F.daryba || []).forEach(d => { dek(d.is); dek(d.i); }); (F.homofonai || []).forEach(h => h.forEach(dek)); (F.modaliniai || []).forEach(dek); (F.jungtukai || []).forEach(dek); (F.klausiamieji || []).forEach(dek);
const tikras = x => BANK.has(String(x).toLowerCase());
const BLOGI = /shit|fuck|cunt|piss|arse|cock|dick|anal|sex|nazi|homo|rape|(.)\1\1/;
const svarus = (a, okT) => { const m = {}, out = []; a.forEach(x => { if(x && !m[x] && okT.indexOf(x) < 0 && !tikras(x) && !BLOGI.test(x)){ m[x] = 1; out.push(x); } }); return out; };

/* ---------- raundo surinkimas ---------- */
/* Kelių atsakymų raundas: ok ir no – [{ t, why }]; grąžina 13 plytelių arba null. */
function rinkinys(ok, no, C, o){
  o = o || {}; const rnd = C.rnd, m = {}; ok = maisyk(ok, rnd).filter(x => x.t.length <= ILG && !m[x.t] && (m[x.t] = 1)); const okT = m;
  const laisvi = ok.filter(x => !C.used[x.t]); if(laisvi.length < 3) return null;
  const m2 = {}; no = maisyk(no, rnd).filter(x => x.t.length <= ILG && !okT[x.t] && !m2[x.t] && (m2[x.t] = 1));
  let n = o.n || imk([3, 3, 4, 4, 4, 4, 5, 5, 5, 6], rnd); n = Math.max(3, Math.min(n, laisvi.length, 6)); if(no.length < N - n) n = Math.max(n, N - no.length); if(n > 6 || n > laisvi.length) return null;
  const tiles = laisvi.slice(0, n).map(x => ({ t: x.t, ok: true, why: x.why })).concat(no.slice(0, N - n).map(x => ({ t: x.t, ok: false, why: x.why })));
  return maisyk(tiles, rnd);
}
/* Vieno atsakymo raundas: ok – 1–2 teisingi variantai, no – 3–4 klaidingi; variantai kartojasi ant plytelių. */
function vienas(ok, no, C){
  const rnd = C.rnd; ok = maisyk(ok, rnd).slice(0, 2); if(ok.some(x => C.used[x.t])) return null;
  const okT = ok.map(x => x.t), m = {}; no = maisyk(no, rnd).filter(x => okT.indexOf(x.t) < 0 && !m[x.t] && (m[x.t] = 1)); if(no.length < 2) return null; no = no.slice(0, 4);
  let kOk, kNo;
  if(ok.length === 1 && no.length === 2){ const p = maisyk([5, 4, 4], rnd); kOk = [p[0]]; kNo = p.slice(1); }
  else if(ok.length === 2 && no.length === 2){ kOk = [2, 2]; kNo = maisyk([5, 4], rnd); }
  else if(ok.length === 1){ if(no.length === 3){ const p = maisyk([4, 3, 3, 3], rnd); kOk = [p[0]]; kNo = p.slice(1); } else { kOk = [3]; kNo = maisyk([3, 3, 2, 2], rnd); } }
  else { kOk = [2, 2]; kNo = no.length === 3 ? [3, 3, 3] : maisyk([3, 2, 2, 2], rnd); }
  const tiles = []; ok.forEach((x, i) => { for(let k = 0; k < kOk[i]; k++) tiles.push({ t: x.t, ok: true, why: x.why }); }); no.forEach((x, i) => { for(let k = 0; k < kNo[i]; k++) tiles.push({ t: x.t, ok: false, why: x.why }); });
  return maisyk(tiles, rnd);
}

/* ---------- tipai ---------- */
const TIP = {}, tipas = (id, o) => { TIP[id] = Object.assign({ id }, o); };
const KL = T.klv, lyg = (x, C) => (x.k || 7) <= C.arena;
const zw = z => fmt(T.zw, { w: z.w, kl: KL[z.pos], lt: z.lt });

/* kalbos dalys */
const SAUGUS = { /* kokie žodžiai gali būti klaidingos plytelės kiekvienos kalbos dalies raunde */
  n: z => (z.pos === "adj" && z.t !== "colours" && z.t !== "materials" && !/^(cold|sweet|dark|wild|rich|poor|young|old|good|bad|whole|main|national|international|medical|daily|patient|normal|natural|common|annual|special|dead|sharp|wet|brave|creative|rough|electric|digital|golden|wooden|ordinary|modern|typical|exotic|rare|foreign|alive|mild|fresh)$/.test(z.w)) ||
    (z.pos === "adv" && !/^(yesterday|now|today|tomorrow|tonight|twice|abroad|together|ever|ago)$/.test(z.w)) || /^(prep|pron|conj|qw)$/.test(z.pos),
  v: z => !VB[z.w] && !vForm.past[z.w] && !vForm.pp[z.w] && (z.pos === "adv" || (z.pos === "prep" && z.w !== "except") || /^(pron|conj|qw)$/.test(z.pos) ||
    (z.pos === "adj" && /(ful|ous|ive|able|ible|al|ic|less|ent|ant|y)$/.test(z.w) && !/^(dirty|tidy|empty|busy|dry|steady|ready|muddy|bloody|present|equal|total|signal|final|level|rent|icy|slim|pale)$/.test(z.w)) ||
    (z.pos === "n" && (/(tion|sion|ment|ness|ity|ship|hood|ist|ism)$/.test(z.w) || (z.t === "jobs" && /(er|or|ian|ist|ect)$/.test(z.w) && !/^(butcher|doctor|engineer|soldier|pilot|officer|police officer|waiter|manager)$/.test(z.w))))),
  adj: z => (z.pos === "n" && z.t !== "colours" && z.t !== "materials" && !/^(relative|twin|adult|key|half|quarter|giant|public|human|secret|comic|classic|average|male|female|junior|senior|native|plastic|safe|flat|fat|home|model|pet|level|calm|blind|top|bottom|middle|front|back|past|present|future|light|kind|fun|mobile|square|chicken|orange|elderly|daily|centre|teenager|champion|winner|cartoon|comedy|party|holiday|weekend|summer|winter|autumn|morning|evening|night|sale|discount|cash|digital|medical)$/.test(z.w)) ||
    z.pos === "adv" || /^(prep|pron|conj|qw)$/.test(z.pos),
  adv: z => (z.pos === "n" && z.t !== "time" && !/^(home|weekend|holiday)$/.test(z.w)) || /^(pron|conj)$/.test(z.pos) ||
    (z.pos === "adj" && (/(ful|ous|ive|able|ible|al|ic|ish|less|ent|ant|ed|ing)$/.test(z.w) || /^(happy|sad|angry|hungry|thirsty|lazy|funny|clever|brave|polite|rude|honest|proud|glad|afraid|big|small|large|tiny|young|new|tall|ugly|handsome|rich|poor|strong|weak|busy|heavy|hot|sweet|sour|salty|tasty|thick|thin|slim|bald|sunny|cloudy|windy|rainy|snowy|foggy|friendly|lonely|silly|curly|chilly|messy|noisy|sleepy|healthy|wealthy)$/.test(z.w)) && !/^(daily|annual|whole|real|dead)$/.test(z.w)),
  prep: z => z.pos === "n" || (z.pos === "adj" && !/^(near|opposite|next|past|like|worth|due)$/.test(z.w)) || (z.pos === "adv" && z.w !== "ago") || /^(pron|qw|det|num)$/.test(z.pos) || (z.pos === "conj" && /^(and|or|because|although|unless|if|nor|whereas|whether)$/.test(z.w)),
  pron: z => z.pos === "n" || z.pos === "adj" || (z.pos === "adv" && !/where$/.test(z.w)) || z.pos === "prep" || z.pos === "conj",
  qw: z => /^(pron|prep|det|n|adj|num)$/.test(z.pos) || (z.pos === "conj" && !/^(whether|if)$/.test(z.w)) || (z.pos === "adv" && z.w !== "however")
};
const klTinka = z => !z.xpos && POS[z.w].length === 1;
function klase(kl, k){
  tipas("kl-" + kl, { g: "zod", k: k, tg: () => [{ id: "" }], kurk(tg, C){
    let ok;
    if(kl === "v") ok = V.filter(v => lyg(v, C) && !POS[v.b] && VB[v.b].length === 1).map(v => ({ t: v.b, why: fmt(T.zw, { w: v.b, kl: KL.v, lt: v.lt }) }));
    else { ok = Z.filter(z => z.pos === kl && klTinka(z) && lyg(z, C) && !VB[z.w]).map(z => ({ t: z.w, why: zw(z) }));
      if(kl === "qw") (F.klausiamieji || []).forEach(w => { if(!POS[w]) ok.push({ t: w, why: fmt(T.zw0, { w, kl: KL.qw }) }); }); }
    const no = Z.filter(z => z.pos !== kl && klTinka(z) && lyg(z, C) && SAUGUS[kl](z) && !(kl === "qw" && (F.klausiamieji || []).indexOf(z.w) >= 0)).map(z => ({ t: z.w, why: fmt(T.zwNe, { w: z.w, kl: KL[z.pos], lt: z.lt, ne: KL[kl] }) }));
    /* klaidingos plytelės – iš kuo įvairesnių kalbos dalių */
    const tiles = rinkinys(ok, no, C); return tiles && { tiles, q: T.kl[kl][0], pap: T.kl[kl][1], pa: T.kl[kl][1] };
  } });
}
klase("n", 7); klase("v", 7); klase("adj", 7); klase("adv", 7); klase("prep", 7); klase("pron", 7); klase("qw", 7);

/* daiktavardžiai */
const dktOk = z => z.pos === "n" && !/ /.test(z.w);
const visosDgs = {}; dkt.forEach(z => { if(z.pl) visosDgs[z.pl] = z; if(z.pl2) visosDgs[z.pl2] = z; });
const visosVns = {}; dkt.forEach(z => { visosVns[z.w] = z; });
function dgsRusis(z){ const w = z.w, p = z.pl;
  if(p === w) return "tokia"; if(p === w + "s") return /[aeiou]y$/.test(w) ? "vy" : /o$/.test(w) ? "os" : /fe?$/.test(w) ? "fs" : "s";
  if(p === w + "es") return /o$/.test(w) ? "oes" : "es"; if(/y$/.test(w) && p === be(w) + "ies") return "ies"; if(/fe?$/.test(w) && p === w.replace(/fe?$/, "ves")) return "ves"; return "net"; }
tipas("dgs", { g: "dkt", k: 7, tg: () => [{ id: "" }], kurk(tg, C){
  const tinka = dkt.filter(z => dktOk(z) && z.c === "c" && z.pl && z.pl !== z.w && lyg(z, C) && !visosVns[z.pl] && !visosDgs[z.w] && !/ /.test(z.pl));
  const idom = maisyk(tinka.filter(z => dgsRusis(z) !== "s"), C.rnd), papr = maisyk(tinka.filter(z => dgsRusis(z) === "s"), C.rnd);
  const a = maisyk(idom.slice(0, 14).concat(papr.slice(0, 10)), C.rnd), pus = Math.ceil(a.length / 2);
  const ok = a.slice(0, pus).map(z => ({ t: z.pl, why: fmt(dgsRusis(z) === "net" ? T.dgs.okNet : T.dgs.ok, { w: z.w, pl: z.pl }) }));
  const no = a.slice(pus).map(z => ({ t: z.w, why: fmt(T.dgs.no, { w: z.w, pl: z.pl }) }));
  const tiles = rinkinys(ok, no, C); return tiles && { tiles, q: T.dgs.q, pap: T.dgs.pap, pa: T.dgs.pap };
} });
function dgsKl(z){ const w = z.w, r = dgsRusis(z), k = [w + "s", w + "es"];
  if(/y$/.test(w)) k.push(be(w) + "ies", be(w) + "ys"); if(/fe?$/.test(w)) k.push(w.replace(/fe?$/, "ves"), w.replace(/fe?$/, "fes"));
  if(r === "net" && !/s$/.test(z.pl)) k.push(z.pl + "s"); if(r === "net") k.push(w + "en");
  return svarus(k, [z.pl, z.pl2 || ""]); }
tipas("dgs1", { g: "dkt", k: 7, vienas: 1, tg: C => dkt.filter(z => dktOk(z) && z.c !== "u" && z.pl && lyg(z, C) && dgsRusis(z) !== "s" && dgsKl(z).length >= 2).map(z => ({ id: z.w, z, k: z.k })), kurk(tg, C){
  const z = tg.z, r = dgsRusis(z), ok = [{ t: z.pl, why: fmt(T.dgs1[r], { w: z.w, pl: z.pl }) + (z.pl2 ? " " + fmt(T.dgs1.abi, { pl2: z.pl2 }) : "") }];
  if(z.pl2) ok.push({ t: z.pl2, why: fmt(T.dgs1.kita, { w: z.w, pl: z.pl, pl2: z.pl2 }) });
  const no = dgsKl(z).slice(0, 3).map(x => ({ t: x, why: fmt(T.dgs1.no, { x, pl: z.pl }) }));
  no.push({ t: z.w + "'s", why: fmt(T.dgs1.sav, { x: z.w + "'s", pl: z.pl }) }); if(z.pl !== z.w && no.length < 4) no.push({ t: z.w, why: fmt(T.dgs1.vns, { w: z.w, pl: z.pl }) });
  const tiles = vienas(ok, no, C); return tiles && { tiles, q: fmt(T.dgs1.q, { w: z.w }), pap: fmt(T.zlt, { w: z.w, lt: z.lt }), pa: ok[0].why };
} });
function skaic(id, c){ tipas(id, { g: "dkt", k: 7, tg: () => [{ id: "" }], kurk(tg, C){
  const a = dkt.filter(z => dktOk(z) && lyg(z, C) && (z.c === "c" || z.c === "u") && POS[z.w].length === 1);
  const tx = z => z.c === "u" ? fmt(T.sk.txU, { w: z.w, lt: z.lt }) : fmt(T.sk.txC, { w: z.w, lt: z.lt, art: z.art, pl: z.pl });
  const tiles = rinkinys(a.filter(z => z.c === c).map(z => ({ t: z.w, why: tx(z) })), a.filter(z => z.c !== c && (z.c === "u" || z.pl)).map(z => ({ t: z.w, why: tx(z) })), C);
  return tiles && { tiles, q: T.sk[id][0], pap: T.sk[id][1], pa: T.sk[id][1] };
} }); }
skaic("u", "u"); skaic("c", "c");
function artik(id){ tipas(id, { g: "dkt", k: 7, tg: () => [{ id: "" }], kurk(tg, C){
  const a = dkt.filter(z => lyg(z, C) && z.art && z.c !== "u" && POS[z.w].length === 1);
  const tx = z => fmt(z.art === "an" ? (arBals(z.w[0]) ? T.art.an : T.art.anH) : (arBals(z.w[0]) ? T.art.aU : T.art.a), { w: z.w });
  const kiti = a.filter(z => z.art !== id), gud = kiti.filter(z => id === "an" ? /^[aeiouh]/.test(z.w) : true);
  const no = (id === "an" ? maisyk(gud, C.rnd).slice(0, 5).concat(maisyk(kiti, C.rnd).slice(0, 12)) : kiti).map(z => ({ t: z.w, why: tx(z) }));
  let ok = a.filter(z => z.art === id); if(id === "a"){ const g2 = ok.filter(z => /^[aeiou]/.test(z.w)); ok = maisyk(g2, C.rnd).slice(0, 2).concat(maisyk(ok, C.rnd).slice(0, 8)); }
  const tiles = rinkinys(ok.map(z => ({ t: z.w, why: tx(z) })), no, C);
  return tiles && { tiles, q: T.art.q[id], pap: T.art.pap[id], pa: T.art.pap[id] };
} }); }
artik("an"); artik("a");

/* būdvardžiai */
const laips = bdv.filter(z => z.cmp && z.sup);
const visiCmp = {}, visiSup = {}; laips.forEach(z => { visiCmp[z.cmp] = z; if(z.cmp2) visiCmp[z.cmp2] = z; visiSup[z.sup] = z; if(z.sup2) visiSup[z.sup2] = z; });
function laipsn(id, f){ tipas(id, { g: "bdv", k: 7, tg: () => [{ id: "" }], kurk(tg, C){
  const a = maisyk(laips.filter(z => lyg(z, C) && !visiCmp[z.w] && !visiSup[z.w]), C.rnd), ok = [], no = [], kita = f === "cmp" ? "sup" : "cmp";
  a.forEach((z, i) => { const r = i % 3;
    if(r === 0) ok.push({ t: z[f], why: fmt(T.lp[f], { w: z.w, x: z[f] }) });
    else if(r === 1) no.push({ t: z[kita], why: fmt(T.lp[kita + "Ne"], { w: z.w, x: z[kita], t: z[f] }) });
    else no.push({ t: z.w, why: fmt(T.lp.pagr, { w: z.w, t: z[f] }) }); });
  const tiles = rinkinys(ok, no, C); return tiles && { tiles, q: T.lp.q[f], pap: T.lp.pap[f], pa: T.lp.pap[f] };
} }); }
laipsn("cmp", "cmp"); laipsn("sup", "sup");
function cmpRusis(z){ const w = z.w, c = z.cmp; return /^more /.test(c) ? "more" : c === w + last(w) + "er" ? "dvig" : c === be(w) + "ier" ? "ier" : c === w + "r" ? "e" : c === w + "er" ? "er" : "net"; }
function cmpKl(z){ const w = z.w, c = z.cmp, r = cmpRusis(z), k = [];
  if(/^(little|much|many|far|old|ill|well|tired|stupid|cruel|pleasant|fun)$/.test(w)) return [];
  if(r === "more"){ if(skiem(w) >= 3 || /(ful|ous|ing|ed|less|ive|ic|al|ant|ent|ish)$/.test(w)) { const er = /e$/.test(w) ? w + "r" : /[^aeiou]y$/.test(w) ? be(w) + "ier" : w + "er"; k.push(er, "more " + er); } }
  else { if(r !== "er") k.push(w + "er"); if(r === "net") k.push("more " + w); k.push("more " + c); }
  return svarus(k, [z.cmp, z.cmp2 || ""]); }
tipas("cmp1", { g: "bdv", k: 7, vienas: 1, tg: C => laips.filter(z => lyg(z, C) && cmpKl(z).length >= 2 && POS[z.w].length === 1).map(z => ({ id: z.w, z, k: z.k })), kurk(tg, C){
  const z = tg.z, r = cmpRusis(z), ok = [{ t: z.cmp, why: fmt(T.cmp1[r], { w: z.w, x: z.cmp, sup: z.sup }) + (z.cmp2 ? " " + fmt(T.cmp1.abi, { x: z.cmp2 }) : "") }];
  if(z.cmp2) ok.push({ t: z.cmp2, why: fmt(T.cmp1.kita, { w: z.w, x: z.cmp2, y: z.cmp }) });
  const no = cmpKl(z).slice(0, 3).map(x => ({ t: x, why: fmt(/^more .*(er|r)$/.test(x) && x !== "more " + z.w ? T.cmp1.dvigubas : T.cmp1.no, { x, t: z.cmp }) }));
  no.push({ t: z.sup, why: fmt(T.cmp1.sup, { x: z.sup, t: z.cmp }) });
  const tiles = vienas(ok, no, C); return tiles && { tiles, q: fmt(T.cmp1.q, { w: z.w }), pap: fmt(T.zlt, { w: z.w, lt: z.lt }), pa: ok[0].why };
} });
const ltDalys = s => String(s).toLowerCase().split(/[,;()/]+/).map(x => x.trim()).filter(Boolean);
const ltSkiriasi = (a, b) => { const A = ltDalys(a), B = ltDalys(b); return !A.some(x => B.indexOf(x) >= 0); };
const zod = w => (POS[w] || [])[0];
function poros(id, f){ tipas(id, { g: "bdv", k: f === "syn" ? 8 : 7, vienas: 1, tg: C => Z.filter(z => z[f] && zod(z[f]) && lyg(z, C) && lyg(zod(z[f]), C) && POS[z.w].length === 1).map(z => ({ id: z.w, z, k: z.k })), kurk(tg, C){
  const z = tg.z, y = zod(z[f]), ok = [{ t: y.w, why: fmt(T[id].ok, { w: z.w, lt: z.lt, x: y.w, xlt: y.lt }) }];
  const draud = [z.w, y.w, z.opp, z.syn, y.opp, y.syn].filter(Boolean);
  const no = Z.filter(x => (x.opp || x.syn) && x.pos === y.pos && draud.indexOf(x.w) < 0 && draud.indexOf(x.opp || "-") < 0 && draud.indexOf(x.syn || "-") < 0 && ltSkiriasi(x.lt, z.lt) && ltSkiriasi(x.lt, y.lt) && x.k <= Math.max(C.arena, 8) && !/ /.test(x.w))
    .map(x => ({ t: x.w, why: fmt(T[id].no, { w: z.w, lt: z.lt, x: x.w, xlt: x.lt }) }));
  const tiles = vienas(ok, no, C); return tiles && { tiles, q: fmt(T[id].q, { w: z.w }), pap: fmt(T[id].pap, { w: z.w, lt: z.lt }), pa: ok[0].why };
} }); }
poros("opp", "opp"); poros("syn", "syn");

/* veiksmažodžiai */
const trys = v => v.b + " – " + v.past + " – " + v.pp;
const formTx = { b: "b", past: "past", pp: "pp", ing: "ing", s: "s" };
function formos(id, f, k){ tipas(id, { g: "vks", k: k, tg: () => [{ id: "" }], kurk(tg, C){
  const vs = maisyk(V.filter(v => lyg(v, C) && VB[v.b].length === 1), C.rnd), net = vs.filter(v => v.irr), tais = vs.filter(v => !v.irr), ok = [], no = [];
  const okV = f === "b" ? vs.slice(0, 12) : net.filter(v => f !== "pp" || v.pp !== v.past || C.rnd() < 0.35).slice(0, 10).concat(tais.slice(0, 2));
  okV.forEach(v => skaldyk(v[f]).forEach(x => ok.push({ t: x, why: fmt(T.vf[f], { x, b: v.b, lt: v.lt, trys: trys(v) }) })));
  const imti = {}; okV.forEach(v => { imti[v.b] = 1; });
  const kl = (v, g) => skaldyk(v[g]).forEach(x => { if(!vForm[f][x] && !/ /.test(x)) no.push({ t: x, why: fmt(T.vf[g + "Ne"], { x, b: v.b, t: v[f], trys: trys(v) }) }); });
  let i = 0; vs.forEach(v => { if(imti[v.b]) return; const r = i++ % 5;
    if(f === "past") kl(v, v.irr ? (r < 2 ? "pp" : r < 4 ? "b" : "ing") : (r < 3 ? "b" : r < 4 ? "ing" : "s"));
    else if(f === "pp") kl(v, v.irr ? (r < 3 ? "past" : r < 4 ? "b" : "ing") : (r < 3 ? "b" : r < 4 ? "ing" : "s"));
    else kl(v, v.irr ? (r < 2 ? "past" : r < 4 ? "pp" : "ing") : (r < 2 ? "past" : r < 4 ? "ing" : "s")); });
  const tiles = rinkinys(ok, no, C); return tiles && { tiles, q: T.vf.q[f], pap: T.vf.pap[f], pa: T.vf.pap[f] };
} }); }
formos("past", "past", 7); formos("pp", "pp", 8); formos("base", "b", 7);
const NEAISKUS = /^(lie|hang|shine|cost|wake|show|burn|dream|learn|smell|spell|spill|spoil|prove|dive|light|speed|fit|bet|wet|quit|knit|sew|mow|sow|swell|kneel|leap|lean|broadcast|wind|weave|bid|spit)$/;
function taisykl(id, irr){ tipas(id, { g: "vks", k: 8, tg: () => [{ id: "" }], kurk(tg, C){
  const a = V.filter(v => lyg(v, C) && !v.sp && VB[v.b].length === 1 && !NEAISKUS.test(v.b) && v.b !== "be"), tx = v => ({ t: v.b, why: fmt(v.irr ? T.tn.net : T.tn.tais, { b: v.b, trys: trys(v) }) });
  const tiles = rinkinys(a.filter(v => !!v.irr === irr).map(tx), a.filter(v => !!v.irr !== irr).map(tx), C);
  return tiles && { tiles, q: T.tn.q[id], pap: T.tn.pap[id], pa: T.tn.pap[id] };
} }); }
taisykl("irr", true); taisykl("reg", false);
/* rašyba: kiekvienam veiksmažodžiui – taisyklės rūšis ir natūraliausia klaida */
const PRB = /[bdglmnprt]$/, CVC = w => /[^aeiou][aeiou][bdglmnprt]$/.test(w) || /^[aeiou][bdglmnprt]$/.test(w);
function ras(v, f){ const b = v.b, x = v[f]; let r = "", kl = [];
  if(f === "ing"){
    if(/ie$/.test(b) && x === be(b, 2) + "ying"){ r = "ie"; kl = [b + "ing", be(b) + "ing"]; }
    else if(x === be(b) + "ing" && /e$/.test(b)){ r = "e"; kl = [b + "ing"]; }
    else if(x === b + last(b) + "ing"){ r = "dvig"; kl = [b + "ing"]; }
    else if(x === b + "king"){ r = "ck"; kl = [b + "ing"]; }
    else if(x === b + "ing"){ if(/[^aeiou]y$/.test(b)){ r = "y"; kl = [be(b) + "ing"]; } else if(/y$/.test(b)) return null; else if(/ee$/.test(b)){ r = "ee"; kl = [be(b) + "ing"]; } else if(CVC(b)){ r = "nedv"; kl = [b + last(b) + "ing"]; } else return null; }
    else return null; }
  else if(f === "s"){
    if(x === b + "es"){ r = "es"; kl = [b + "s"]; }
    else if(/[^aeiou]y$/.test(b) && x === be(b) + "ies"){ r = "ies"; kl = [b + "s", b + "es"]; }
    else if(x === b + "s"){ if(/[aeiou]y$/.test(b)){ r = "vy"; kl = [be(b) + "ies", b + "es"]; } else if(!/e$/.test(b) && /[^aeiou]$/.test(b)){ r = "s"; kl = [b + "es"]; } else return null; }
    else if(b === "have"){ r = "have"; kl = ["haves"]; } else return null; }
  else { if(v.irr) return null;
    if(x === b + "d" && /e$/.test(b)){ r = "e"; kl = [b + "ed"]; }
    else if(x === b + last(b) + "ed"){ r = "dvig"; kl = [b + "ed"]; }
    else if(x === b + "ked"){ r = "ck"; kl = [b + "ed"]; }
    else if(/[^aeiou]y$/.test(b) && x === be(b) + "ied"){ r = "ied"; kl = [b + "ed"]; }
    else if(x === b + "ed"){ if(/[aeiou]y$/.test(b)){ r = "vy"; kl = [be(b) + "ied"]; } else if(CVC(b)){ r = "nedv"; kl = [b + last(b) + "ed"]; } else return null; }
    else return null; }
  kl = svarus(kl, [x]); return kl.length ? { r, kl } : null; }
function rasyba(id, f){ tipas(id, { g: "vks", k: 7, tg: () => [{ id: "" }], kurk(tg, C){
  const a = maisyk(V.filter(v => lyg(v, C) && !v.sp && VB[v.b].length === 1 && ras(v, f)), C.rnd), ok = [], no = [], kiek = {};
  /* iš kiekvienos rašybos taisyklės – ne daugiau kaip po 3 teisingas ir 3 klaidingas formas */
  a.forEach(v => { const R = ras(v, f), n = kiek[R.r] = (kiek[R.r] || 0) + 1; if(n > 6) return; const tais = fmt(T.ras[f][R.r], { b: v.b, x: v[f] });
    if(n % 2) ok.push({ t: v[f], why: tais }); else { const x = imk(R.kl, C.rnd); no.push({ t: x, why: fmt(T.ras.no, { x, tais }) }); } });
  const tiles = rinkinys(ok, no, C); return tiles && { tiles, q: T.ras.q[f], pap: T.ras.pap[f], pa: T.ras.pap[f] };
} }); }
rasyba("ing", "ing"); rasyba("s3", "s"); rasyba("ed", "past");
function netikra(v){ const b = v.b; if(!v.irr || v.past === b || / /.test(v.past) || NEAISKUS.test(b) || v.sp) return null;
  const x = /e$/.test(b) ? b + "d" : /[^aeiou]y$/.test(b) ? be(b) + "ied" : /^[^aeiou]*[aeiou][bdgmnprt]$/.test(b) ? b + last(b) + "ed" : b + "ed"; return tikras(x) ? null : x; }
tipas("past2", { g: "vks", k: 7, tg: () => [{ id: "" }], kurk(tg, C){
  const a = maisyk(V.filter(v => lyg(v, C) && VB[v.b].length === 1 && netikra(v)), C.rnd), pus = Math.ceil(a.length / 2);
  const ok = a.slice(0, pus).map(v => ({ t: v.past, why: fmt(T.past2.ok, { x: v.past, b: v.b, trys: trys(v) }) })), no = a.slice(pus).map(v => ({ t: netikra(v), why: fmt(T.past2.no, { x: netikra(v), b: v.b, trys: trys(v) }) }));
  const tiles = rinkinys(ok, no, C); return tiles && { tiles, q: T.past2.q, pap: T.past2.pap, pa: T.past2.pap };
} });

/* frazės */
const keli = (o, x) => Object.keys(o).filter(k => o[k].indexOf(x) >= 0).length > 1;
const LAIK_NE = { in: /^(the moment|the same time|first|last|present|once|this time of year|night)$/, on: /^(the weekend|Christmas|Easter|New Year|the moment|first|last|present|once|the morning|the afternoon|the evening|this time of year)$/, at: /^(first|last|present|once|New Year's Eve|Christmas Eve|the future)$/ };
const VIET_TAIP = { /* tik aiškiai netinkamos kitų prielinksnių frazės */
  in: /^(the second floor|the first floor|the ground floor|the left|the right|the island|a bike|a horse|the shelf|the screen|the radio|the internet|the map|the page|the coast|the bus stop|home|the traffic lights|the top of the page|the bottom of the page|the end of the street|the crossroads)$/,
  on: /^(the kitchen|Lithuania|a car|the bedroom|the bathroom|the living room|the classroom|the room|the garden|Vilnius|Europe|England|a taxi|the sky|the world|a book|the mirror|the countryside|a bag|school|home|work|the doctor's|the dentist's|the hairdresser's|the baker's|the butcher's|my grandmother's|my friend's house|a party|a wedding|a concert|a football match|the seaside)$/,
  at: /^(Lithuania|a car|Vilnius|Europe|England|a taxi|a lift|the sky|the world|the water|a book|the mirror|the countryside|a bag|the wall|the second floor|the first floor|the ground floor|the floor|the ceiling|the left|the right|the island|a bike|a horse|the roof|the menu|the shelf|the screen|the radio|the internet|the map|the page|the coast)$/ };
function prl(id, sar, k){ tipas(id, { g: "frz", k: k, tg: () => Object.keys(F[sar] || {}).map(p => ({ id: p })), kurk(tg, C){
  const L = F[sar], p = tg.id, ok = L[p].filter(x => !keli(L, x)).map(x => ({ t: x, why: fmt(T.prl.ok, { p, x }) })), no = [];
  Object.keys(L).forEach(p2 => { if(p2 !== p) L[p2].forEach(x => { if(keli(L, x)) return; if(sar === "laikas" ? LAIK_NE[p] && LAIK_NE[p].test(x) : !(VIET_TAIP[p] && VIET_TAIP[p].test(x))) return; no.push({ t: x, why: fmt(T.prl.no, { p, p2, x }) }); }); });
  const tiles = rinkinys(ok, no, C); return tiles && { tiles, q: fmt(T.prl.q[sar], { P: p.toUpperCase() }), pap: T.prl.pap[sar][p] || "", pa: T.prl.pap[sar][p] || T.prl.q[sar] };
} }); }
prl("laikas", "laikas", 7); prl("vieta", "vieta", 7);
const DALYV = /(ed|lost|upset|hurt)$/, SU_PRL = /^(for|on|by|to) |^abroad$/;
const KOL_NE = { /* iš kurių kitų sąrašų frazes galima rodyti kaip aiškiai netinkamas */
  make: (v, x) => v === "go" || v === "get" || (v === "do" && /^(homework|housework|the washing-up|the shopping|the ironing|research|yoga|sums|your best|a favour|harm)$/.test(x)),
  do: (v, x) => v === "get" || (v === "make" && /^(a mistake|a noise|a wish|a suggestion|an effort|progress|a promise|a difference|the bed|a mess|a profit|an offer|a fuss|peace|an exception|a sound|a living)$/.test(x)) || (v === "go" && /^(abroad|on foot|by bus)$/.test(x)),
  have: (v, x) => (v === "go" && /^(abroad|on foot|by bus|shopping|fishing|skiing|camping|cycling|sailing|jogging|hiking|climbing|skating|bowling|surfing)$/.test(x)) || (v === "get" && !DALYV.test(x)),
  take: (v, x) => v === "get" || (v === "go" && /ing$/.test(x)) || (v === "make" && /^(a mistake|a noise|a mess|progress|a difference|a fuss|a living)$/.test(x)) || (v === "do" && /^(housework|the washing-up|your best|a favour|sums|research|the ironing)$/.test(x)),
  go: (v, x) => v !== "get" && !/^(nothing|notes|care|turns|risks|research|damage|harm|progress|peace|fun|medicine)$/.test(x),
  get: (v, x) => v === "go" && /^(for a walk|for a run|for a swim|for a drive|on foot|on holiday|on a trip|by bus)$/.test(x) };
tipas("kolok", { g: "frz", k: 8, tg: () => Object.keys(F.kolokacijos || {}).filter(v => KOL_NE[v]).map(v => ({ id: v })), kurk(tg, C){
  const L = F.kolokacijos, v = tg.id, ok = L[v].filter(x => !keli(L, x)).map(x => ({ t: x, why: fmt(T.kol.ok, { v, x }) })), no = [];
  Object.keys(L).forEach(v2 => { if(v2 !== v) L[v2].forEach(x => { if(!keli(L, x) && KOL_NE[v](v2, x)) no.push({ t: x, why: fmt(T.kol.no, { v, v2, x }) }); }); });
  const tiles = rinkinys(ok, no, C, v === "get" ? { n: 6 } : null); return tiles && { tiles, q: fmt(T.kol.q, { V: v.toUpperCase() }), pap: T.kol.pap, pa: T.kol.pap };
} });
const FZ = F.frazveiksm || [], fzVard = f => f.v + " " + f.p;
const DALEL = (() => { const m = {}; FZ.forEach(f => { m[f.p] = 1; }); return Object.keys(m); })();
tipas("fraz1", { g: "frz", k: 7, vienas: 1, tg: C => FZ.filter(f => lyg(f, C) && !/ /.test(f.p) && FZ.filter(g => g.v === f.v && g.p === f.p).length === 1).map(f => ({ id: fzVard(f), f, k: f.k })), kurk(tg, C){
  const f = tg.f, savi = FZ.filter(g => g.v === f.v).map(g => g.p), ok = [{ t: f.p, why: fmt(T.fz.ok, { fv: fzVard(f), lt: f.lt, m: f.m }) }];
  const no = DALEL.filter(p => savi.indexOf(p) < 0 && !/ /.test(p)).map(p => ({ t: p, why: fmt(T.fz.no1, { fv: fzVard(f), x: f.v + " " + p, lt: f.lt }) }));
  const tiles = vienas(ok, no, C); return tiles && { tiles, q: fmt(T.fz.q1, { v: f.v }), pap: fmt(T.fz.pap1, { m: f.m, lt: f.lt }), pa: ok[0].why };
} });
tipas("fraz2", { g: "frz", k: 7, vienas: 1, tg: C => FZ.filter(f => lyg(f, C) && FZ.filter(g => g.lt === f.lt).length === 1).map(f => ({ id: fzVard(f), f, k: f.k })), kurk(tg, C){
  const f = tg.f, ok = [{ t: fzVard(f), why: fmt(T.fz.ok, { fv: fzVard(f), lt: f.lt, m: f.m }) }];
  const no = FZ.filter(g => g !== f && ltSkiriasi(g.lt, f.lt) && g.m !== f.m && g.k <= Math.max(C.arena, 8) && fzVard(g) !== fzVard(f)).map(g => ({ t: fzVard(g), why: fmt(T.fz.no2, { x: fzVard(g), xlt: g.lt }) }));
  /* pirmenybė tiems, kurių tas pats veiksmažodis ar ta pati dalelytė */
  const art = maisyk(no.filter(x => x.t.split(" ")[0] === f.v || x.t.slice(f.v.length + 1) === f.p), C.rnd).slice(0, 2), kiti = no.filter(x => art.indexOf(x) < 0);
  const tiles = vienas(ok, art.concat(maisyk(kiti, C.rnd).slice(0, 4 - art.length)), C); return tiles && { tiles, q: fmt(T.fz.q2, { lt: f.lt }), pap: fmt(T.fz.pap2, { m: f.m }), pa: ok[0].why };
} });
const HM = F.homofonai || [], hmKiek = {}; HM.forEach(h => h.forEach(x => { hmKiek[x.toLowerCase()] = (hmKiek[x.toLowerCase()] || 0) + 1; }));
tipas("homof", { g: "frz", k: 8, vienas: 1, tg: () => { const a = []; HM.forEach((h, i) => { if(h.some(x => hmKiek[x.toLowerCase()] > 1)) return; h.forEach(x => a.push({ id: x, h, i })); }); return a; }, kurk(tg, C){
  const x0 = tg.id, ok = tg.h.filter(x => x !== x0).map(x => ({ t: x, why: fmt(T.hm.ok, { x, w: x0 }) })), visi = [];
  HM.forEach(h => { if(h !== tg.h && !h.some(x => hmKiek[x.toLowerCase()] > 1)) h.forEach(x => visi.push(x)); });
  const pan = maisyk(visi.filter(x => x[0].toLowerCase() === x0[0].toLowerCase() || x.slice(-2) === x0.slice(-2)), C.rnd).slice(0, 3), kiti = maisyk(visi.filter(x => pan.indexOf(x) < 0), C.rnd).slice(0, 2);
  const tiles = vienas(ok, pan.concat(kiti).map(x => ({ t: x, why: fmt(T.hm.no, { x, w: x0 }) })), C); return tiles && { tiles, q: fmt(T.hm.q, { w: x0 }), pap: T.hm.pap, pa: ok[0].why };
} });
const DR = F.daryba || [];
const PRD = ["un", "in", "im", "dis"];
function negKl(d){ const m = /^(un|in|im|dis|ir|il|mis|non)/.exec(d.i), sav = m && d.i === m[1] + d.is ? m[1] : ""; if(!sav) return [];
  const k = PRD.filter(p => p !== sav).map(p => p + d.is);
  return svarus(k, DR.filter(e => e.is === d.is).map(e => e.i)); }
tipas("neg", { g: "frz", k: 8, vienas: 1, tg: () => DR.filter(d => d.tipas === "neg" && negKl(d).length >= 3 && DR.filter(e => e.tipas === "neg" && e.is === d.is).length === 1).map(d => ({ id: d.is, d })), kurk(tg, C){
  const d = tg.d, pr = d.i.slice(0, d.i.length - d.is.length), ok = [{ t: d.i, why: fmt(T.neg.ok, { x: d.i, w: d.is, pr }) + (T.neg.pr[pr] ? " " + T.neg.pr[pr] : "") }];
  const tiles = vienas(ok, negKl(d).map(x => ({ t: x, why: fmt(T.neg.no, { x, t: d.i }) })), C); return tiles && { tiles, q: fmt(T.neg.q, { w: d.is }), pap: T.neg.pap, pa: ok[0].why };
} });
const jung = (b, s) => { if(/^[aeiouy]/.test(s) && /e$/.test(b) && !/ee$/.test(b)) b = be(b); else if(/[^aeiou]y$/.test(b) && !/^i/.test(s)) b = be(b) + "i"; else if(/[^aeiou]y$/.test(b)) b = be(b); return b + s; };
const PRS = { "v>n": ["ation", "ion", "ment", "ance", "al", "ure"], "adj>n": ["ness", "ity", "ment", "dom", "th", "ance"], "n>adj": ["ful", "ous", "al", "ic", "ive", "ly"], "v>adj": ["ive", "ful", "ous", "al", "ic", "ant"] };
function darKl(d){ const b = d.is, x = d.i, k = [];
  if(d.tipas === "adj>adv"){
    if(/[^aeiou]y$/.test(b)) k.push(b + "ly", be(b) + "ly", be(b) + "illy");
    else if(/ic$/.test(b)) k.push(b + "ly", b + "aly", b + "ely");
    else if(/ll$/.test(b)) k.push(b + "ly", be(b) + "y", b + "ely");
    else if(/[^aeiou]le$/.test(b)) k.push(b + "ly", b + "y", be(b) + "ely");
    else if(/l$/.test(b)) k.push(b + "y", b + "ely", be(b) + "ly");
    else if(/e$/.test(b)) k.push(be(b) + "ly", b + "ly", b + "lly", be(b) + "ily");
    else k.push(b + "ely", b + "ily", b + "lly"); }
  else {
    if(/ance$/.test(x)) k.push(be(x, 4) + "ence"); if(/ence$/.test(x)) k.push(be(x, 4) + "ance");
    if(/(er|or)$/.test(x) && d.tipas === "v>n" && x.indexOf(be(b)) === 0){ k.push(/er$/.test(x) ? be(x, 2) + "or" : be(x, 2) + "er", jung(b, "ist"), jung(b, "ian"), jung(b, "ant")); }
    else PRS[d.tipas].forEach(s => { if(s === "ly" && /l$/.test(b)) return; if(s === "th" && (b.length > 5 || /[tdhl]$/.test(b))) return; if(s === "dom" && b.length > 6) return; k.push(jung(b, s)); });
  }
  return svarus(k, DR.filter(e => e.is === b).map(e => e.i)); }
function daryba(id, tp, k){ tipas(id, { g: "frz", k: k, vienas: 1, tg: () => { const m = {}; DR.forEach(d => { if(d.tipas === tp) (m[d.is] = m[d.is] || []).push(d); }); return Object.keys(m).filter(b => m[b].length === 1 && m[b][0].i !== b && darKl(m[b][0]).length >= (tp === "adj>adv" ? 2 : 3)).map(b => ({ id: b, d: m[b][0] })); }, kurk(tg, C){
  const d = tg.d, ok = [{ t: d.i, why: fmt(T.dar.ok, { x: d.i, w: d.is }) }];
  const tiles = vienas(ok, maisyk(darKl(d), C.rnd).slice(0, 4).map(x => ({ t: x, why: fmt(T.dar.no, { x, w: d.is, t: d.i }) })), C); return tiles && { tiles, q: fmt(T.dar.q[tp], { w: d.is }), pap: T.dar.pap[tp], pa: ok[0].why + " " + T.dar.pap[tp] };
} }); }
daryba("dar-vn", "v>n", 9); daryba("dar-adjn", "adj>n", 9); daryba("dar-nadj", "n>adj", 8); daryba("dar-vadj", "v>adj", 9); daryba("dar-adv", "adj>adv", 8);
tipas("ord", { g: "zod", k: 7, tg: () => [{ id: "" }], kurk(tg, C){
  const a = Z.filter(z => z.pos === "num" && POS[z.w].length === 1), tiles = rinkinys(a.filter(z => z.ord).map(z => ({ t: z.w, why: fmt(T.ord.ok, { w: z.w, lt: z.lt }) })), a.filter(z => !z.ord).map(z => ({ t: z.w, why: fmt(T.ord.no, { w: z.w, lt: z.lt }) })), C);
  return tiles && { tiles, q: T.ord.q, pap: T.ord.pap, pa: T.ord.pap };
} });
tipas("modal", { g: "vks", k: 8, tg: () => [{ id: "" }], kurk(tg, C){
  const md = F.modaliniai || [], ok = md.map(w => ({ t: w, why: fmt(T.mod.ok, { w }) }));
  const no = V.filter(v => lyg(v, C) && md.indexOf(v.b) < 0 && !/^(need|dare|have|be|do|let|use|want|wish|hope|like|love|hate|prefer|manage|mean|try|promise|plan|decide|forget|remember|help)$/.test(v.b) && !/ /.test(v.b)).map(v => ({ t: v.b, why: fmt(T.mod.no, { w: v.b, lt: v.lt }) }));
  Z.forEach(z => { if(/^(maybe|perhaps|probably|certainly|definitely|possible|impossible|able)$/.test(z.w)) no.push({ t: z.w, why: fmt(T.zwNe, { w: z.w, kl: KL[z.pos], lt: z.lt, ne: T.mod.ne }) }); });
  const tiles = rinkinys(ok, no, C); return tiles && { tiles, q: T.mod.q, pap: T.mod.pap, pa: T.mod.pap };
} });
tipas("conj", { g: "zod", k: 8, tg: () => [{ id: "" }], kurk(tg, C){
  const ok = Z.filter(z => z.pos === "conj" && POS[z.w].length === 1).map(z => ({ t: z.w, why: zw(z) })); (F.jungtukai || []).forEach(w => { if(!POS[w]) ok.push({ t: w, why: fmt(T.zw0, { w, kl: KL.conj }) }); });
  const jt = {}; ok.forEach(x => { jt[x.t] = 1; });
  const no = Z.filter(z => !jt[z.w] && POS[z.w].length === 1 && lyg(z, C) && (z.pos === "n" || z.pos === "adj" || z.pos === "pron" || (z.pos === "adv" && /ly$|^(always|never|often|sometimes|usually|seldom|very|quite|really|almost|nearly|again|twice|abroad|together)$/.test(z.w)) ||
    (z.pos === "prep" && /^(in|on|at|to|of|with|from|by|into|onto|under|between|behind|beside|among|across|along|against|during|through|towards|beyond|despite|throughout|beneath)$/.test(z.w))))
    .map(z => ({ t: z.w, why: fmt(T.zwNe, { w: z.w, kl: KL[z.pos], lt: z.lt, ne: KL.conj }) }));
  /* daugiau prielinksnių ir prieveiksmių nei daiktavardžių – jie panašesni į jungtukus */
  const art = maisyk(no.filter(x => !/daiktavardis|būdvardis/.test(x.why)), C.rnd).slice(0, 7), kiti = maisyk(no.filter(x => art.indexOf(x) < 0), C.rnd).slice(0, 5);
  const tiles = rinkinys(ok, art.concat(kiti), C); return tiles && { tiles, q: T.cj.q, pap: T.cj.pap, pa: T.cj.pap };
} });

/* žodynas */
const TEMA_NE = { /* temos, iš kurių galima imti aiškiai netinkamus žodžius */
  food: "clothes body family furniture school transport weather time technology music sport", drinks: "clothes body family furniture school transport weather time technology music sport",
  clothes: "food drinks family furniture school transport animals nature time technology music", body: "food drinks furniture school transport weather time technology music money house",
  family: "food drinks clothes furniture weather nature transport time technology materials money", house: "food drinks clothes body family weather animals transport sport music feelings time",
  furniture: "food drinks clothes body family weather animals nature transport sport feelings time", school: "food drinks clothes body family weather animals nature transport feelings money health",
  jobs: "food drinks clothes body furniture weather animals nature time materials", animals: "drinks clothes furniture school transport weather time technology music money city house",
  weather: "food drinks body family furniture school jobs animals transport music money technology city", nature: "clothes body family furniture school jobs transport music money technology drinks",
  transport: "food drinks clothes body family furniture school animals weather nature music feelings health", sport: "food drinks family furniture weather animals nature money technology city time",
  hobbies: "food drinks clothes body family furniture weather transport money health city", music: "food drinks clothes body family furniture weather animals nature transport sport money health city",
  city: "food drinks clothes body family furniture weather animals music time", shopping: "body family weather animals nature transport sport music school time",
  health: "clothes family furniture school weather animals nature transport music money technology city time", feelings: "food clothes body furniture school transport animals time technology money materials",
  character: "food drinks clothes furniture school transport weather animals nature time technology materials money", appearance: "food drinks furniture school transport weather nature time technology money music city",
  time: "food drinks clothes body family furniture animals transport music materials city technology", travel: "food drinks body family furniture school animals music health materials",
  technology: "food drinks clothes body family weather animals nature sport health", colours: "body family furniture school jobs animals weather transport time music technology money city",
  materials: "body family school jobs animals weather sport music time", media: "food drinks clothes body family furniture weather animals nature transport sport health materials",
  environment: "clothes body family furniture school music time money sport", money: "food drinks clothes body family furniture weather animals nature transport sport music health" };
tipas("tema", { g: "zod", k: 7, tg: C => Object.keys(TEMA_NE).filter(t => T.temos[t] && Z.filter(z => z.t === t && lyg(z, C)).length >= 4).map(t => ({ id: t })), kurk(tg, C){
  const t = tg.id, gal = TEMA_NE[t].split(" "), tn = T.temos, tx = z => ({ t: z.w, why: fmt(T.tm.ok, { w: z.w, lt: z.lt, tema: tn[z.t] || z.t }) });
  const ok = Z.filter(z => z.t === t && lyg(z, C) && POS[z.w].length === 1).map(tx);
  const no = Z.filter(z => gal.indexOf(z.t) >= 0 && z.k <= Math.max(C.arena, 8) && POS[z.w].length === 1 && !(t === "colours" && z.pos === "adj") && !(z.t === "jobs")).map(z => ({ t: z.w, why: fmt(T.tm.no, { w: z.w, lt: z.lt, tema: tn[z.t] || z.t }) }));
  const tiles = rinkinys(ok, no, C); return tiles && { tiles, q: fmt(T.tm.q, { T: t.toUpperCase() }), pap: fmt(T.tm.pap, { T: t.toUpperCase(), tema: tn[t] }), pa: fmt(T.tm.pap, { T: t.toUpperCase(), tema: tn[t] }) };
} });
const ltKiek = {}; Z.forEach(z => { ltKiek[z.lt] = (ltKiek[z.lt] || 0) + 1; });
tipas("vert", { g: "zod", k: 7, vienas: 1, tg: C => Z.filter(z => /^(n|adj|adv)$/.test(z.pos) && lyg(z, C) && POS[z.w].length === 1 && ltKiek[z.lt] <= 2).map(z => ({ id: "z:" + z.w, z, k: z.k })).concat(V.filter(v => lyg(v, C) && VB[v.b].length === 1 && !POS[v.b]).map(v => ({ id: "v:" + v.b, v, k: v.k }))), kurk(tg, C){
  let ok, no, lt, kl;
  if(tg.v){ const v = tg.v; lt = v.lt; kl = "v"; ok = V.filter(x => x.lt === lt).map(x => ({ t: x.b, why: fmt(T.vr.ok, { w: x.b, lt: x.lt }) }));
    no = V.filter(x => ltSkiriasi(x.lt, lt) && x.k <= Math.max(C.arena, 8) && !POS[x.b]).map(x => ({ t: x.b, why: fmt(T.vr.no, { w: x.b, lt: x.lt }) })); no = maisyk(no, C.rnd).slice(0, 4); }
  else { const z = tg.z; lt = z.lt; kl = z.pos; ok = Z.filter(x => x.lt === lt && x.pos === z.pos).map(x => ({ t: x.w, why: fmt(T.vr.ok, { w: x.w, lt: x.lt }) }));
    const tink = Z.filter(x => x.pos === z.pos && ltSkiriasi(x.lt, lt) && x.w !== z.syn && x.syn !== z.w && x.k <= Math.max(C.arena, 8) && POS[x.w].length === 1).map(x => ({ t: x.w, why: fmt(T.vr.no, { w: x.w, lt: x.lt }), tm: x.t }));
    no = maisyk(tink.filter(x => x.tm === z.t), C.rnd).slice(0, 2); no = no.concat(maisyk(tink.filter(x => no.indexOf(x) < 0), C.rnd).slice(0, 4 - no.length)); }
  const tiles = vienas(ok, no, C); return tiles && { tiles, q: fmt(T.vr.q, { lt }), pap: fmt(T.vr.pap, { kl: T.klk[kl] }), pa: ok.map(x => x.why).join("; ") };
} });

/* gramatika: po vieną tipą kiekvienai temai */
Object.keys(TM).forEach(g => { tipas("g-" + g, { g: "gram", k: TM[g].k || 7, vienas: 1, ilgas: 1, tema: g, tg: C => SK.filter(s => s.g === g && lyg(s, C) && s.q.split("___").length === 2 && s.no.length >= 3 && s.no.indexOf(s.ok) < 0).map(s => ({ id: s.q, s, k: s.k })), kurk(tg, C){
  const s = tg.s, ok = [{ t: s.ok, why: s.lt }], no = s.no.map(x => ({ t: x, why: fmt(T.gr.no, { x, lt: s.lt }) }));
  const tiles = vienas(ok, no, C); return tiles && { tiles, q: fmt(T.gr.q, { s: s.q }), pap: TM[g].lt, pa: s.lt, pilnas: s.q.replace("___", s.ok) };
} }); });

/* ---------- rungtynių sudarymas ---------- */
const tgCache = {};
function taikiniai(id, arena){ const key = id + "@" + arena; if(!tgCache[key]) tgCache[key] = TIP[id].k <= arena ? TIP[id].tg({ arena }) : []; return tgCache[key]; }
const SUD = ["gram", "zod", "vks", "frz", "gram", "dkt", "bdv", "gram", "vks", "frz", "zod", "gram"];
function kurk(id, tg, C){
  const tp = TIP[id], r = tp.kurk(tg, C); if(!r) return null;
  const okN = r.tiles.filter(x => x.ok).length; if(r.tiles.length !== N || okN < 3 || okN > 6 || r.tiles.some(x => x.t.length > ILG)) return null;
  return Object.assign(r, { tip: id, g: tp.g, tg: tg.id, key: id + ":" + tg.id, vienas: !!tp.vienas, ilgas: !!tp.ilgas, tema: tp.tema || "" });
}
/* sudaryti(arena, n, seen, rnd): seen – { key: kiek kartų matyta }; grąžina n raundų be pasikartojimų */
function sudaryti(arena, n, seen, rnd){
  rnd = rnd || Math.random; seen = seen || {}; n = n || 12; arena = Math.max(7, Math.min(10, arena || 7));
  const C = { arena, rnd, used: {} }, out = [], buvoTip = {}, buvoKey = {};
  const pirm = maisyk(SUD, rnd); let eil = []; while(eil.length < n) eil = eil.concat(pirm); eil = eil.slice(0, n);
  /* du gramatikos raundai iš eilės – kuo rečiau */
  for(let i = 1; i < eil.length; i++) if(eil[i] === eil[i - 1]) for(let j = i + 1; j < eil.length; j++) if(eil[j] !== eil[i] && (j + 1 >= eil.length || eil[j + 1] !== eil[i])){ const x = eil[i]; eil[i] = eil[j]; eil[j] = x; break; }
  const ids = Object.keys(TIP);
  for(let s = 0; s < n; s++){
    let r = null;
    for(let band = 0; band < 3 && !r; band++){
      const gr = band === 0 ? eil[s] : null;
      let kand = ids.filter(id => (!gr || TIP[id].g === gr) && taikiniai(id, arena).length && (band === 2 ? TIP[id].vienas : !buvoTip[id]));
      /* tipai su daugiau taikinių (žodžių, sakinių) parenkami dažniau – taip rungtynės mažiau kartojasi */
      kand = kand.map(id => [Math.pow(rnd(), 1 / (1 + Math.log2(taikiniai(id, arena).length))), id]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
      for(let i = 0; i < kand.length && !r; i++){
        const id = kand[i]; let tg = maisyk(taikiniai(id, arena), rnd).filter(t => !buvoKey[id + ":" + t.id]);
        const sv = t => (seen[id + ":" + t.id] || 0) * 10 - ((t.k || 0) === arena ? 0.6 : 0) + rnd();
        tg = tg.map(t => [sv(t), t]).sort((a, b) => a[0] - b[0]).slice(0, 8);
        for(let j = 0; j < tg.length && !r; j++) r = kurk(id, tg[j][1], C);
      }
    }
    if(!r) break;
    out.push(r); buvoTip[r.tip] = 1; buvoKey[r.key] = 1; r.tiles.forEach(x => { if(x.ok) C.used[x.t] = 1; });
  }
  return out;
}
/* kiek skirtingų raundų (tipas + taikinys) galima kiekvienoje arenoje */
function visi(arena){ const o = {}; Object.keys(TIP).forEach(id => { const n = taikiniai(id, arena).length; if(n) o[id] = n; }); return o; }
/* vienas konkretus raundas (testams ir teorijos „išbandyk“) */
function vienasRaundas(id, tgId, arena, rnd){ const tg = taikiniai(id, arena || 10).find(t => t.id === tgId) || taikiniai(id, arena || 10)[0]; return tg ? kurk(id, tg, { arena: arena || 10, rnd: rnd || Math.random, used: {} }) : null; }
/* ---------- FINALAS: sunkesni raundai ir mažėjanti arena ---------- */
/* Plytelių vietos (eilės 3-2-3-2-3): 0–2 viršutinė eilė, 3–4, 5–7 (6 – vidurys), 8–9, 10–12 apatinė eilė.
   Arena mažėja 13 → 10 (nukrenta apatinė eilė) → 7 (nukrenta viršutinė – lieka „gėlė“) → 5 (nukrenta šoninės 5 ir 7). */
const AKT = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [3, 4, 5, 6, 7, 8, 9], [3, 4, 6, 8, 9]];
const aktyvios = i => AKT[Math.min(i, AKT.length - 1)].slice();
/* finalo raundų grupės: lygos gramatika; vertimas, fraziniai veiksmažodžiai ir kiti „žodžių“ iššūkiai; žodžių daryba ir sunkios formos */
const FIN_GR = {
  gram: id => /^g-/.test(id),
  zod: id => /^(vert|fraz1|fraz2|homof|syn|opp|kolok)$/.test(id),
  form: id => /^(dar-vn|dar-adjn|dar-nadj|dar-vadj|dar-adv|neg|past2|dgs1|cmp1|ing|s3|ed)$/.test(id)
};
const tgLyg = (id, t) => t.k || TIP[id].k || 7;   /* taikinio „klasė“ – kuo aukštesnė, tuo sunkiau */
/* tipo lygis arenoje: aukščiausia jo taikinių klasė */
const tipLyg = (id, arena) => FIN_GR.gram(id) ? TIP[id].k : taikiniai(id, arena).reduce((a, t) => Math.max(a, tgLyg(id, t)), 0);   /* gramatikos tema – pagal temos klasę */
/* siaurink(r, akt, rnd): perdėlioja 13 plytelių taip, kad aktyviose vietose būtų ≥ 1 teisinga ir ≥ 2 klaidingos (vieno atsakymo raunde –
   ≥ 2 skirtingi klaidingi variantai, o teisingas variantas neišsiskiria pasikartojimų skaičiumi). Visos 13 plytelių lieka galiojančios. */
function siaurink(r, akt, rnd){
  const m = akt.length; if(m >= N) return Object.assign(r, { akt });
  let pick = null;
  if(r.vienas){
    const gr = {}; r.tiles.forEach(x => { (gr[x.t] = gr[x.t] || []).push(x); });
    const okG = Object.keys(gr).filter(k => gr[k][0].ok), noG0 = Object.keys(gr).filter(k => !gr[k][0].ok);
    for(let band = 0; band < 200 && !pick; band++){
      const noG = maisyk(noG0, rnd), okVis = okG.reduce((x, k) => x + gr[k].length, 0), a = band > 60 ? 1 + Math.floor(rnd() * Math.min(okVis, m - 2, 4)) : m >= 10 ? 2 + Math.floor(rnd() * 2) : 1 + Math.floor(rnd() * 2);
      /* teisingų kopijų paskirstymas tarp 1–2 teisingų variantų */
      const okC = okG.map(() => 0); for(let i = 0; i < a; i++) okC[i % okG.length]++;
      if(okC.some((c, i) => c > gr[okG[i]].length)) continue;
      /* klaidingos: m − a plytelių tarp k variantų (k ≥ 2), kiekvienam ≥ 1 */
      const kMax = Math.min(4, noG.length), k = 2 + Math.floor(rnd() * (kMax - 1)), nn = m - a; if(k > nn) continue;
      const noC = noG.slice(0, k).map(() => 1); let liko = nn - k, saug = 0;
      while(liko > 0 && saug++ < 50){ const i = Math.floor(rnd() * k); if(noC[i] < gr[noG[i]].length){ noC[i]++; liko--; } }
      if(liko > 0) continue;
      /* teisingas variantas neturi išsiskirti: kiekvienam teisingam kiekiui turi būti klaidingas variantas su tokiu pat kiekiu */
      if(!okC.filter(c => c).every(c => noC.indexOf(c) >= 0)) continue;
      pick = []; okC.forEach((c, i) => { pick = pick.concat(gr[okG[i]].slice(0, c)); }); noC.forEach((c, i) => { pick = pick.concat(gr[noG[i]].slice(0, c)); });
    }
  }
  if(!pick){ const ok = maisyk(r.tiles.filter(x => x.ok), rnd), no = maisyk(r.tiles.filter(x => !x.ok), rnd);
    const a = Math.max(1, Math.min(ok.length, m - 2, m >= 10 ? 2 + Math.floor(rnd() * 3) : m >= 7 ? 2 + Math.floor(rnd() * 2) : 1 + Math.floor(rnd() * 2)));
    pick = ok.slice(0, a).concat(no.slice(0, m - a)); }
  const ims = new Set(pick), act = maisyk(pick, rnd), rest = maisyk(r.tiles.filter(x => !ims.has(x)), rnd), tiles = new Array(N);
  akt.forEach((p, i) => { tiles[p] = act[i]; }); let j = 0; for(let p = 0; p < N; p++) if(!tiles[p]) tiles[p] = rest[j++];
  return Object.assign(r, { tiles, akt });
}
/* finalas(arena, n, seen, rnd, used, nuo): n sunkesnių finalo raundų. used – jau sužaisti (ar suplanuoti) šių rungtynių raundai:
   nė vienas raundas (tipas + taikinys) ir nė vienas teisingas žodis nepasikartoja. nuo – kelintas finalo raundas pirmas (arenos dydžiui). */
function finalas(arena, n, seen, rnd, used, nuo){
  rnd = rnd || Math.random; seen = seen || {}; n = n || 5; nuo = nuo || 0; arena = Math.max(7, Math.min(10, arena || 7));
  const C = { arena, rnd, used: {} }, buvoKey = {}, finTip = {}, out = [];
  (used || []).forEach(r => { buvoKey[r.key] = 1; r.tiles.forEach(x => { if(x.ok) C.used[x.t] = 1; }); });
  const ids = Object.keys(TIP).filter(id => taikiniai(id, arena).length);
  /* lygos gramatika – aukščiausios šiai lygai prieinamos klasės temos */
  const gTop = ids.filter(FIN_GR.gram).reduce((a, id) => Math.max(a, tipLyg(id, arena)), 0);
  const tvarka = maisyk(["gram", "zod", "form"], rnd).concat(maisyk(["gram", rnd() < 0.5 ? "zod" : "form"], rnd));
  while(tvarka.length < n) tvarka.push(imk(["gram", "zod", "form"], rnd));
  for(let s = 0; s < n; s++){
    let r = null;
    for(let band = 0; band < 4 && !r; band++){
      const gr = band === 0 ? tvarka[s] : band === 1 ? imk(["gram", "zod", "form"], rnd) : null;
      let kand = ids.filter(id => (gr ? FIN_GR[gr](id) : (FIN_GR.gram(id) || FIN_GR.zod(id) || FIN_GR.form(id))) && (band === 3 || !finTip[id]));
      if(gr === "gram" && band === 0){ const top = kand.filter(id => tipLyg(id, arena) >= gTop); if(top.length) kand = top; }
      /* sunkesni tipai (aukštesnė klasė) – pirmiau */
      kand = kand.map(id => [rnd() + (tipLyg(id, arena) >= Math.min(arena, 9) ? 0.6 : 0), id]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
      for(let i = 0; i < kand.length && !r; i++){
        const id = kand[i], lm = tipLyg(id, arena);
        let tg = taikiniai(id, arena).filter(t => !buvoKey[id + ":" + t.id]);
        tg = tg.map(t => [(lm - tgLyg(id, t)) * 2 + (seen[id + ":" + t.id] || 0) * 3 + rnd(), t]).sort((a, b) => a[0] - b[0]).slice(0, 10);
        for(let j = 0; j < tg.length && !r; j++) r = kurk(id, tg[j][1], C);
      }
    }
    if(!r) break;
    siaurink(r, aktyvios(nuo + s), rnd); r.fin = 1; r.fk = nuo + s;
    out.push(r); finTip[r.tip] = 1; buvoKey[r.key] = 1; r.tiles.forEach(x => { if(x.ok) C.used[x.t] = 1; });
  }
  return out;
}
W.PA_RAUNDAI = { tipai: TIP, sudaryti, finalas, siaurink, aktyvios, AKT, FIN_GR, visi, taikiniai, vienasRaundas, klaidingos: { dgsKl, cmpKl, negKl, darKl, ras, netikra }, tikras, N };
})();
