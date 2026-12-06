/* ===== Musik pro Spielbereich (06.12.) – Auswahl =====
   Rein lokal (Koop: jeder Client wählt aus dem gemeinsamen Spielzustand, nichts wird gesendet).
   Bereiche: Karte/Erkundung/Shop/Event/Belohnung -> explore, Kampf + Elite -> fight, Boss -> boss (ab Phase 3 boss3), Lagerfeuer -> camp.
   Hauptmenü/Klassenwahl bleiben beim Titel-Lied (AUDIO.music('title') läuft unverändert durch).
   Wechsel: AUDIO.music(name, {fade}) -> Überblendung auf der nächsten Taktgrenze (Sequenzer in AUDIO, ev2/music2.py). */
try { mus2Register(AUDIO, SONGS); } catch(e){ console.warn('music2', e); }
const MUS2_ROLE = {};
for(const b of ['night', 'forest', 'mountain', 'desert']) MUS2_ROLE[b] = {explore: b + '_explore', fight: b, boss: b + '_boss', boss3: b + '_boss3', camp: b + '_amb'};
MUS2_ROLE.citadel = {explore: 'citadel', fight: 'citadel_fight', boss: 'citadel_boss', boss3: 'citadel_boss3', camp: 'citadel_amb'};   // Biom kommt später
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
function mus2Song(area){ const r = MUS2_ROLE[S.biome]; const n = r && r[area]; return n && SONGS[n] ? n : (SONGS[S.biome] ? S.biome : null); }
{ const _am = AUDIO.music;                                         // bisherige Aufrufe AUDIO.music(S.biome) -> Lied des aktuellen Bereichs
  AUDIO.music = function(name, opt){
    if(name && MUS2_ROLE[name] && typeof S !== 'undefined' && S.runActive){ const a = mus2Area() || 'explore', n = mus2Song(a); if(n) return _am(n, opt || mus2Opt(a)); }
    return _am(name, opt);
  };
  let pend = null, since = 0;
  setInterval(() => {
    try {
      if(typeof FASTFWD !== 'undefined' && FASTFWD) return;
      const A = AUDIO.state, a = mus2Area(); if(!A || !a) { pend = null; return; }
      const n = mus2Song(a); if(!n || A.want === n){ pend = null; return; }
      if(A.want === 'title' || !A.want) { _am(n, {fade: 2.4}); pend = null; return; }
      if(pend !== n){ pend = n; since = Date.now(); return; }
      if(Date.now() - since < 350) return;                           // kurz stabil (keine Hin-und-her-Wechsel)
      pend = null; _am(n, mus2Opt(a));
    } catch(e){}
  }, 150);
}
