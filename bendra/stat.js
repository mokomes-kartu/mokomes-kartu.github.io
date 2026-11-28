/* MokomėsKartu.lt – lankomumo statistika (Umami Cloud, be slapukų ir be asmens duomenų).
   Skaičiuojama: puslapių peržiūros (kokie žaidimai atidaromi), žaidimo laikas ir rezultatai (žvaigždutės).
   Statistiką mato tik svetainės administratorius Umami paskyroje. Vietinėse kopijose (ne mokomeskartu.lt) niekas nesiunčiama. */
(function(){
  "use strict";
  var ID = "ff1b1e3e-3297-4c96-80f8-63eae1b867ce", HOSTS = ["mokomeskartu.lt", "www.mokomeskartu.lt"];
  var on = HOSTS.indexOf(location.hostname) >= 0, q = [];
  /* įvykio siuntimas: kol skaitiklis neįsikėlęs – laukia eilėje; jei jį užblokavo naršyklės plėtinys – tyliai praleidžiama */
  function send(name, data){ if(!on) return; if(window.umami && window.umami.track){ try { window.umami.track(name, data); } catch(e){} } else if(q.length < 20) q.push([name, data]); }
  window.MKSTAT = { ev: send };
  if(!on) return;
  var s = document.createElement("script"); s.defer = true; s.src = "https://cloud.umami.is/script.js"; s.setAttribute("data-website-id", ID); s.setAttribute("data-domains", HOSTS.join(","));
  s.onload = function(){ var k = q; q = []; k.forEach(function(e){ send(e[0], e[1]); }); };
  (document.head || document.documentElement).appendChild(s);
  /* žaidimo laikas: skaičiuojamas tik kol puslapis matomas; išsiunčiamas, kai puslapis paslepiamas ar uždaromas (ne dažniau, nei reikia) */
  var game = location.pathname.split("/")[1] || ""; if(!game) return;
  var t0 = document.visibilityState === "visible" ? Date.now() : 0, acc = 0, sent = 0;
  function flush(){ if(t0){ acc += Date.now() - t0; t0 = 0; } var sec = Math.round((acc - sent) / 1000); if(sec >= 5){ sent = acc; send("zaidimo-laikas", { zaidimas: game, sekundes: sec, minutes: Math.round(sec / 6) / 10 }); } }
  document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "hidden") flush(); else if(!t0) t0 = Date.now(); });
  window.addEventListener("pagehide", flush);
})();
