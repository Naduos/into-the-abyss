/* ===== Musik-Engine v3 – Anbindung ans Spiel (21.12.) =====
   Engine, Instrumente und Lieder: tools/music3/ (Anleitung dort in README.md), eingebunden über ev2/music3.py.
   Hier: Director im AUDIO-Musikbus, Lied je Spielbereich, Laden/Freigeben der Samples, Aufholen nach Schnellvorlauf.
   Rein lokal (Koop: jeder Client wählt aus dem gemeinsamen Spielzustand, nichts wird gesendet).
   Bereiche: Karte/Erkundung/Shop/Event/Belohnung -> explore, Kampf + Elite -> fight, Boss -> boss (ab Phase 3 boss3), Lagerfeuer -> camp.
   Hauptmenü/Klassenwahl: Titel-Lied (AUDIO.music('title')). Wechsel: AUDIO.music(name, {fade, skip}) -> Überblendung auf der nächsten Taktgrenze. */
/* Pegel: Die Lieder sind auf −16 LUFS ausgeglichen (Engine-Grundpegel 0,45), die alte Musik lag bei −6 bis −12 LUFS (Lagerfeuer −14 bis −18).
   Gemessen 21.12. durch den echten Spielgraph (Kompressor/Limiter/Soft-Clip): mit diesen Faktoren −10 bis −12 LUFS (alt im Mittel −9), Spitze ≤ −1,2 dBFS,
   Lagerfeuer wie vorher leise (−15 bis −17). Musikregler und Stummschalten wirken wie bisher über AUDIO.g.music. */
const M3_VOL = 0.45, M3_ROLE_K = {title: 2.1, explore: 2.1, fight: 2.1, boss: 2.1, boss3: 2.1, camp: 1.15};
for(const [n, sg] of Object.entries(window.M3.SONGS)) sg.gain = (sg.gain != null ? sg.gain : 1) * (M3_ROLE_K[n === 'title' ? n : n.split('_').pop()] || 1);
const M3_ROLES = ['explore', 'fight', 'camp', 'boss', 'boss3'];       // Ladereihenfolge je Biom (explore zuerst)
const MX = window.M3, m3 = {dir: null, biome: null};
const m3Insts = names => [...new Set(names.flatMap(n => MX.songInsts(n)))];
/* Sample-Berechnung in zwei Web Workern (kein Hänger im Hauptthread); ohne Worker rechnet MX.prepare in 6-ms-Häppchen. Leerlauf: Worker beenden. */
let m3W = null, m3Id = 0, m3Idle = 0; const m3Pend = {};
function m3Spawn(){
  const src = '(' + M3_CORE.toString() + ')();\nself.onmessage = e => { const d = e.data; try { const s = self.M3.genItem(d.name, d.root, d.l, d.q); postMessage({id: d.id, s}, s.ch.map(c => c.buffer)); } catch(err){ postMessage({id: d.id, err: String(err && err.stack || err)}); } };';
  const url = URL.createObjectURL(new Blob([src], {type: 'text/javascript'}));
  m3W = [0, 1].map(() => { const w = new Worker(url); w.onmessage = e => { const p = m3Pend[e.data.id]; if(!p) return; delete m3Pend[e.data.id]; if(e.data.err) p.rej(new Error(e.data.err)); else p.res(e.data.s); };
    w.onerror = e => { Object.values(m3Pend).forEach(p => p.rej(new Error('worker'))); m3Kill(); }; return w; });
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function m3Kill(){ if(m3W) m3W.forEach(w => { try { w.terminate(); } catch(e){} }); m3W = null; }
function m3Remote(name, root, l, q){
  if(!m3W) m3Spawn(); m3Idle = Date.now();
  return new Promise((res, rej) => { const id = ++m3Id; m3Pend[id] = {res, rej}; m3W[id % 2].postMessage({id, name, root, l, q}); });
}
if(typeof Worker === 'function' && typeof Blob === 'function'){ try { MX.remote = m3Remote; } catch(e){} }
setInterval(() => { if(m3W && !Object.keys(m3Pend).length && Date.now() - m3Idle > 20000) m3Kill(); }, 5000);
function m3Prep(names){ return MX.prepare(m3Insts(names)).catch(e => console.warn('music3', e)); }
function m3Dir(){
  const A = AUDIO.state; if(!A || !A.ctx || !A.g || !A.g.music) return null;
  if(!m3.dir || m3.dir.ctx !== A.ctx) m3.dir = new MX.Director(A.ctx, A.g.music, {realtime: false, master: 'light', volume: M3_VOL});
  return m3.dir;
}
/* Wunsch an die Regie; fehlt ein Instrument, rechnet die Regie es in kleinen Häppchen nach (das laufende Lied bleibt so lange) */
{ const A = AUDIO.state;
  A.onInit = () => { m3Dir(); };
  A.onMusic = (name, opt) => { try { const d = m3Dir(); if(d){ m3.asked = Date.now(); d.music(name, opt || {}).catch(e => console.warn('music3', e)); } } catch(e){ console.warn('music3', e); } }; }
/* Nach Schnellvorlauf/langem Hänger: verpasste Takte überspringen statt alle auf einmal einzuplanen */
function m3Catch(I, now){
  let n = 0;
  while(I.t < now - 0.3 && n++ < 4000){
    const sec = I.C.form[I.fi]; I.t += sec.meter * 60 / sec.bpm; I.bar++; I.volPend = true;
    if(I.bar >= sec.bars){ I.bar = 0; I.fi++; if(I.fi >= I.C.form.length) I.fi = I.C.loop; } }
}
setInterval(() => {
  try {
    if(typeof FASTFWD !== 'undefined' && FASTFWD) return;               // im Schnellvorlauf keine Musik-Planung
    const d = m3.dir; if(!d || d.ctx.state === 'closed') return; const now = d.ctx.currentTime;
    if(d.cur) m3Catch(d.cur, now); d.old.forEach(o => m3Catch(o, now));
    if(d.want && d.cur && d.cur.name !== d.want && MX.SONGS[d.want] && Date.now() - (m3.asked || 0) > 8000){ m3.asked = Date.now(); d.music(d.want, d.wantOpt || {}).catch(e => console.warn('music3', e)); }   // Sicherheitsnetz: Wechsel blieb aus
    d.tick(now, document.hidden ? 6 : 1.6);                              // Hintergrund-Tab: Timer laufen langsamer, also weiter vorplanen
  } catch(e){}
}, 120);
/* Samples: Titel immer, dazu das aktuelle Biom; alles andere wird freigegeben (Speicher) */
setTimeout(() => m3Prep(['title']), 1500);                               // nach dem Titelbild, in kleinen Häppchen
function m3Biome(b){
  if(m3.biome === b) return; m3.biome = b; if(!b) return;
  (async () => { for(const r of M3_ROLES){ if(m3.biome !== b) return; if(MX.SONGS[b + '_' + r]) await m3Prep([b + '_' + r]); } })();
}
setInterval(() => {                                                      // Aufräumen: was weder Titel noch aktuelles Biom noch das laufende Lied braucht
  try {
    const d = m3.dir, keep = new Set(m3Insts(['title']));
    if(m3.biome) m3Insts(M3_ROLES.map(r => m3.biome + '_' + r).filter(n => MX.SONGS[n])).forEach(n => keep.add(n));
    if(d){ [d.cur, ...d.old].forEach(I => I && m3Insts([I.name]).forEach(n => keep.add(n))); if(d.want && MX.SONGS[d.want]) m3Insts([d.want]).forEach(n => keep.add(n)); }
    const drop = Object.keys(MX.bankInfo()).filter(n => !keep.has(n)); if(drop.length) MX.unload(drop);
  } catch(e){}
}, 4000);
/* ---- Bereichswahl ---- */
const MUS2_ROLE = {};
for(const b of ['night', 'forest', 'mountain', 'desert', 'citadel']) MUS2_ROLE[b] = Object.fromEntries(['explore', 'fight', 'boss', 'boss3', 'camp'].map(r => [r, b + '_' + r]));
const MUS2_FADE = {explore: 2.6, fight: 1.6, boss: 2, boss3: 1.2, camp: 3};
const mus2Opt = a => ({fade: MUS2_FADE[a], skip: a === 'fight'});   // Kampf: ohne leises Intro einsetzen
function mus2Area(){
  if(typeof S === 'undefined' || !S.runActive || !S.biome) return null;
  const ph = S.phase;
  if(['hero', 'enemy', 'fight', 'won'].includes(ph) && S.enemies && S.enemies.length){
    if(S.fightKind === 'boss') return S.enemies.some(e => (e.phase || 1) >= 3) ? 'boss3' : 'boss';   // nach dem Sieg bleibt Phase 3
    return 'fight';
  }
  if(ph === 'lost') return null;                                     // Niederlage: Musik bleibt, wie sie ist
  if(ph === 'post' && S.post && Object.values(S.post).some(p => p && p.kind === 'camp')) return 'camp';
  return 'explore';
}
function mus2Song(area){ const r = MUS2_ROLE[S.biome]; const n = r && r[area]; return n && MX.SONGS[n] ? n : null; }
{ const _am = AUDIO.music;                                         // bisherige Aufrufe AUDIO.music(S.biome) -> Lied des aktuellen Bereichs
  AUDIO.music = function(name, opt){
    if(name && MUS2_ROLE[name] && typeof S !== 'undefined' && S.runActive){ m3Biome(name); const a = mus2Area() || 'explore', n = mus2Song(a); if(n) return _am(n, opt || mus2Opt(a)); }
    return _am(name, opt);
  };
  let pend = null, since = 0;
  setInterval(() => {
    try {
      if(typeof FASTFWD !== 'undefined' && FASTFWD) return;
      const A = AUDIO.state, a = mus2Area(); if(!A || !a) { pend = null; return; }
      m3Biome(S.biome);
      const n = mus2Song(a); if(!n || A.want === n){ pend = null; return; }
      if(A.want === 'title' || !A.want) { _am(n, {fade: 2.4}); pend = null; return; }
      if(pend !== n){ pend = n; since = Date.now(); return; }
      if(Date.now() - since < 350) return;                           // kurz stabil (keine Hin-und-her-Wechsel)
      pend = null; _am(n, mus2Opt(a));
    } catch(e){}
  }, 150);
}
