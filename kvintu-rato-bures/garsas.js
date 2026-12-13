/* Kvintų rato burės – garsas: fortepijono sintezė (keli obertonų sluoksniai su skirtingu slopimu, plaktuko ataka, aidas), akordai, efektai, jūros ošimas. */
const MK = window.MK;
let c = null, out = null, dry = null, wet = null, efx = null, nbuf = null, bangos = null, W = null, jura = null;
const nust = () => Object.assign({ sfx: true, music: true }, MK.get("mk-garsas", {}));
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
export function ac(){
  try{
    if(!c){ const A = window.AudioContext || window.webkitAudioContext; if(!A) return null; c = new A();
      out = c.createGain(); out.gain.value = 0.9; const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.knee.value = 18; cp.ratio.value = 4; cp.attack.value = 0.004; cp.release.value = 0.25; out.connect(cp); cp.connect(c.destination);
      dry = c.createGain(); dry.gain.value = 1; dry.connect(out); efx = c.createGain(); efx.gain.value = 1; efx.connect(out);
      /* aidas: dirbtinis impulsas – eksponentiškai gęstantis, švelniai filtruotas triukšmas */
      const len = Math.floor(c.sampleRate * 2.1), ir = c.createBuffer(2, len, c.sampleRate); for(let ch = 0; ch < 2; ch++){ const d = ir.getChannelData(ch); let lp = 0; for(let i = 0; i < len; i++){ const t = i / c.sampleRate, n = Math.random() * 2 - 1; lp += (n - lp) * (0.55 - 0.4 * Math.min(1, t / 1.4)); d[i] = lp * Math.pow(1 - i / len, 2.2) * Math.exp(-t * 2.1) * (t < 0.012 ? t / 0.012 : 1); } }
      const cv = c.createConvolver(); cv.buffer = ir; wet = c.createGain(); wet.gain.value = 0.3; wet.connect(cv); cv.connect(out);
      nbuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const a = nbuf.getChannelData(0); for(let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      const pw = amps => { const re = new Float32Array(amps.length + 1), im = new Float32Array(amps.length + 1); amps.forEach((v, i) => { im[i + 1] = v; }); return c.createPeriodicWave(re, im, { disableNormalization: true }); };
      W = { kun: pw([1, 0.52, 0.3, 0.17, 0.1, 0.06, 0.035, 0.02]), kunZ: pw([1, 0.7, 0.46, 0.3, 0.2, 0.13, 0.09, 0.06, 0.04, 0.03]), svies: pw(Array.from({ length: 18 }, (_, i) => (i ? 1 : 0.25) / Math.pow(i + 1, 0.85))), aukst: pw([1, 0.3, 0.1, 0.04]) };
    }
    if(c.state === "suspended") c.resume();
    return c;
  }catch(e){ return null; }
}
export const laikas = () => c ? c.currentTime : 0;
/* viena fortepijono nata: m – MIDI, t – pradžia, d – trukmė (kiek laikomas klavišas), v – stiprumas 0…1 */
export function nata(m, t, d, v){
  if(!ac()) return; v = v == null ? 0.75 : v; const f = hz(m), kb = Math.max(0, Math.min(1, (m - 33) / 63)), g = c.createGain(), lp = c.createBiquadFilter(), galas = t + d;
  const tau = 2.6 - 1.9 * kb, vol = v * (0.2 - 0.05 * kb);
  lp.type = "lowpass"; lp.Q.value = 0.4; lp.frequency.setValueAtTime(Math.min(11000, f * (5 + 9 * v) + 900), t); lp.frequency.setTargetAtTime(Math.min(8000, f * 3.2 + 500), t + 0.02, 0.35 + 0.5 * (1 - kb));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.004); g.gain.setTargetAtTime(0, galas, 0.09 + 0.1 * (1 - kb));
  lp.connect(g); const pan = c.createStereoPanner ? c.createStereoPanner() : null; if(pan){ pan.pan.value = (kb - 0.5) * 0.6; g.connect(pan); pan.connect(dry); pan.connect(wet); } else { g.connect(dry); g.connect(wet); }
  const sl = (wave, fr, a0, a1, t1, tu) => { const o = c.createOscillator(), e = c.createGain(); o.setPeriodicWave(wave); o.frequency.value = fr; e.gain.setValueAtTime(a0 * vol, t); e.gain.setTargetAtTime(a1 * vol, t + 0.006, t1); if(tu) e.gain.setTargetAtTime(0, t + t1 * 2.5, tu); o.connect(e); e.connect(lp); o.start(t); o.stop(galas + 1.6); };
  const inh = 1 + 0.0004 * (1 + kb * 3), kun = m < 52 ? W.kunZ : m > 79 ? W.aukst : W.kun;
  sl(kun, f, 1.0, 0.42, 0.28 + 0.3 * (1 - kb), tau);                      /* kūnas: greitas pradinis kritimas, paskui lėtas gesimas */
  sl(kun, f * 1.0018 * inh, 0.5, 0.26, 0.3 + 0.3 * (1 - kb), tau * 0.9);   /* antra styga – lengvas plakimas */
  sl(W.svies, f * 1.0006, 0.5 * v + 0.12, 0, 0.07 + 0.11 * (1 - kb), 0);    /* šviesi ataka – aukštieji obertonai greitai užgęsta */
  /* plaktuko dunkstelėjimas */
  const s = c.createBufferSource(), bf = c.createBiquadFilter(), ng = c.createGain(); s.buffer = nbuf; bf.type = "bandpass"; bf.frequency.value = Math.min(5200, 900 + f * 2.2); bf.Q.value = 0.8; ng.gain.setValueAtTime(0.085 * v * (0.5 + kb * 0.6), t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.035); s.connect(bf); bf.connect(ng); ng.connect(g); s.start(t, Math.random()); s.stop(t + 0.06);
}
/* garso užduoties atlikimas; grąžina trukmę sekundėmis */
let grojaIki = 0;
export function grok(g){
  if(!ac()) return 0; const t0 = Math.max(c.currentTime + 0.06, 0); let d = 0;
  if(g.tip === "sek"){ const tr = g.tr || 0.32; g.natos.forEach((m, i) => { const pask = i === g.natos.length - 1; nata(m, t0 + i * tr, pask ? tr * 2.6 : tr * 1.02, pask ? 0.74 : 0.66 + 0.06 * Math.sin(i * 1.3)); }); d = g.natos.length * tr + tr * 2; }
  else { const tr = g.tr || 1; g.ak.forEach((a, i) => { const t = t0 + i * tr, pask = i === g.ak.length - 1;
      if(g.arp){ a.forEach((m, j) => nata(m, t + j * 0.2, 0.42, 0.62)); a.forEach((m, j) => nata(m, t + a.length * 0.2 + 0.22 + j * 0.012, 1.7, j ? 0.6 : 0.68)); d = a.length * 0.2 + 2.3; }
      else { a.forEach((m, j) => nata(m, t + j * 0.014, pask ? tr * 2.2 : tr * 0.98, j === 0 ? 0.72 : j === 3 ? 0.7 : 0.56)); d = g.ak.length * tr + tr * 1.3; } }); }
  grojaIki = t0 + d; return d;
}
const triuksm = (t, d, o) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = nbuf; s.loop = true; f.type = o.tip || "bandpass"; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f, t); if(o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + (o.att || 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(g); g.connect(efx); if(o.aid) g.connect(wet); s.start(t, Math.random()); s.stop(t + d + 0.05); };
const fx = fn => function(){ if(!nust().sfx || !ac()) return; fn.apply(null, [c.currentTime + 0.02].concat([].slice.call(arguments))); };
export const sfx = {
  bakst: fx(t => nata(88, t, 0.05, 0.22)),
  teisingai: fx((t, m) => { const b = 72 + (((m || 0) % 12) + 12) % 12 - (((m || 0) % 12 + 12) % 12 > 6 ? 12 : 0); [0, 4, 7, 12].forEach((x, i) => nata(b + x, t + i * 0.075, 0.5, 0.5 + i * 0.05)); }),
  klaida: fx(t => { [46, 47, 52, 53].forEach((m, i) => nata(m, t + i * 0.004, 0.5, 0.62)); triuksm(t, 0.5, { f: 180, v: 0.1, tip: "lowpass" }); }),
  disonansas: fx(t => { [41, 42, 47, 48, 54, 59, 60].forEach((m, i) => nata(m, t + i * 0.006, 1.4, 0.8)); triuksm(t, 1.6, { f: 240, fTo: 60, v: 0.3, tip: "lowpass", aid: 1 }); }),
  perkunas: fx(t => { triuksm(t, 0.12, { f: 2400, v: 0.25, tip: "highpass" }); triuksm(t + 0.05, 1.9, { f: 320, fTo: 50, v: 0.42, tip: "lowpass", att: 0.05, aid: 1 }); }),
  svyturys: fx((t, m, minor) => { const b = 60 + (((m % 12) + 12) % 12); [0, minor ? 3 : 4, 7, 12, minor ? 15 : 16, 19, 24].forEach((x, i) => nata(b + x, t + i * 0.085, i === 6 ? 2.2 : 0.7, 0.5 + i * 0.045)); nata(b - 12, t, 2.4, 0.6); }),
  plaukiam: fx(t => { triuksm(t, 1.1, { f: 500, fTo: 1500, v: 0.07, att: 0.3 }); }),
  tiks: fx((t, auk) => nata(auk ? 96 : 84, t, 0.05, 0.3)),
  dek: fx((t, i) => nata(79 + (i % 8) * 2, t, 0.12, 0.42)),
  zvaigzde: fx((t, i) => { nata(84 + [0, 4, 7][i % 3], t, 0.7, 0.6); nata(96 + [0, 4, 7][i % 3], t + 0.05, 0.6, 0.3); }),
  pergale: fx((t, m) => { const b = 48 + (((m || 0) % 12) + 12) % 12; [[b + 5, b + 21, b + 24, b + 29], [b + 7, b + 19, b + 23, b + 26], [b, b + 19, b + 24, b + 28]].forEach((a, i) => a.forEach((x, j) => nata(x, t + i * 0.5 + j * 0.012, i === 2 ? 2.4 : 0.48, 0.7))); }),
  ratu: fx((t, tr) => { for(let i = 0; i < 13; i++){ const r = 48 + ((i * 7) % 12), tt = t + i * tr; [r, r + 12 + 4, r + 12 + 7, r + 24].forEach((m, j) => nata(m, tt + j * 0.01, i === 12 ? 2.6 : tr * 0.95, 0.62)); } })
};
/* jūros ošimas – labai tylus, su lėtu bangavimu; valdo MK nustatymas „muzika“ */
export function osimas(on){
  if(!on || !nust().music){ if(jura){ try{ jura.g.gain.setTargetAtTime(0, c.currentTime, 0.4); const j = jura; setTimeout(() => { try{ j.s.stop(); j.l.stop(); }catch(e){} }, 1500); }catch(e){} jura = null; } return; }
  if(jura || !ac()) return; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
  s.buffer = nbuf; s.loop = true; f.type = "lowpass"; f.frequency.value = 620; f.Q.value = 0.3; g.gain.value = 0; g.gain.setTargetAtTime(0.02, c.currentTime, 1.2); l.frequency.value = 0.13; lg.gain.value = 0.012; l.connect(lg); lg.connect(g.gain); s.connect(f); f.connect(g); g.connect(out); s.start(); l.start(); jura = { s, g, l };
}
export function audrosGarsas(k){ if(jura && c) jura.g.gain.setTargetAtTime(0.02 + 0.05 * k, c.currentTime, 0.8); }
export function tildyk(){ if(c && efx){ /* nieko – natos nutyla pačios */ } }
document.addEventListener("visibilitychange", () => { if(!c) return; if(document.hidden) c.suspend(); else c.resume(); });
