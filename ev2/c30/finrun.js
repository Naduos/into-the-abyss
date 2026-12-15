/* ===== 10.12. Endboss Paket 11: Run-Ende gegen Ommathra (Entwurf: tools/endboss_entwurf.md, Abschnitt 6 Achievements, 7 Leaderboard, 8.2 Recap, "Entschieden" 3, 5, 6, 20) =====
   Nach ommathra.js geladen. Alles hier haengt an FIN_ON (finvote.js); ohne FIN_ON aendert sich nichts (nur die Menue-Narbe, falls schon einmal verdient).
   1) Zaehler fuer Leaderboard und Recap, deterministisch aus Aktionen (wie runstats.js, alles in S.rs, bei allen Mitspielern gleich):
        S.rs.ol += 41            Sanctum of the Last Hope (finDescend)
        S.rs.fl += [42,'f',Zuege] Sieg ueber Ommathra (finEndRun); bei Niederlage kein Eintrag (fl = gewonnene Kaempfe)
        S.rs.fin = {sanct, parts, res:'won'|'lost'|'left', ph (Phase bei Niederlage), t (Zuege des Endkampfs)}
      rmEnsure() (recap.js) legt waehrend des Endspiels keinen Raum-Eintrag an: Raum 40 (Gearheart) wird nicht ueberschrieben.
   2) Achievements (nur FIN_ON): achRunEnd (achievements.js) meldet {won, fin}: mit FIN_ON zaehlt "won" nur nach dem Sieg ueber Ommathra,
      Leave/End vorher ist won:false, fin:false (die 18 "Run gewinnen"-Achievements pruefen unveraendert d.won). Vier neue, geheim bis zur ersten Begegnung:
      fin_normal Eye to Eye, fin_hard Unblinking, fin_abyssal The Abyss Remembers You (Faktor >= x2.5), fin_never Never Twice.
      Never Twice, Haken fuer Paket 5 (Memory): Ommathra fuehrt e.mem = {L:[{..., ph}, ...]} (Lernliste); der Sieg zaehlt, wenn e.mem.L existiert und
      kein Eintrag ph === 4 hat. Fehlt e.mem, zaehlt das nur als "nie gelernt", wenn Paket 5 (OMMEM) geladen ist; ohne Paket 5 wird fin_never nie vergeben.
   3) Menue-Auge mit Narbe nach dem ersten Sieg (localStorage 'abyssOmmaScar'), Ommathra-Begegnung ('abyssFinMet') schaltet Namen/Achievements frei. */
(() => {
const LSK = {scar:'abyssOmmaScar', met:'abyssFinMet'};
const lsGet = k => { try { return localStorage.getItem(k) === '1'; } catch(e){ return false; } };
const lsSet = k => { try { localStorage.setItem(k, '1'); } catch(e){} };
const finMet = () => lsGet(LSK.met);
const bossOm = () => (S.enemies || []).find(e => e && !e.hero && e.key === 'b_ommathra');

/* ---------------------------------------------------------------- 1) Zaehler */
const goldOutSum = () => { let t = 0; try { for(const id in S.rs.h) t += S.rs.h[id].goldOut || 0; } catch(e){} return t; };
const rsFin = () => (S.rs && !PREVIEW) ? (S.rs.fin = S.rs.fin || {}) : null;
{ const _fd = finDescend; finDescend = function(){
    const r = _fd.apply(this, arguments);
    try { const f = r && rsFin(); if(f && !f.sanct){ f.sanct = 1; f.g0 = goldOutSum(); const ol = S.rs.ol = S.rs.ol || []; if(!ol.includes(41)) ol.push(41); } } catch(e){}
    return r; }; }
{ const _sb = finStartBoss; finStartBoss = function(){
    try { const f = rsFin(); if(f){   // Sanctum abgeschlossen: was wurde genutzt (nur genutzte Teile im Recap-Tooltip)
        const hs = (S.fin && S.fin.hero) || {}, p = [], v = Object.values(hs);
        if(v.some(x => x.up)) p.push('upgraded'); if(v.some(x => x.rm)) p.push('removed'); if(goldOutSum() > (f.g0 || 0)) p.push('shopped'); f.parts = p; } } catch(e){}
    if(!PREVIEW) lsSet(LSK.met);
    return _sb.apply(this, arguments); }; }
{ const _fe = finEndRun; finEndRun = function(){
    try { const f = (typeof FIN_ON !== 'undefined' && FIN_ON && S.fin && S.fin.st === 'boss') ? rsFin() : null; if(f && !f.res){ f.res = 'won';   // 11.12.: nur nach echtem Ommathra-Kampf (ohne FIN_ON endet Raum 40 wie bisher, ohne Ommathra-Score/Narbe)
 f.t = Math.max(1, S.round || 1); const fl = S.rs.fl = S.rs.fl || []; if(!fl.some(x => x[0] === 42)) fl.push([42, 'f', f.t]);
        if(!PREVIEW){ lsSet(LSK.scar); try { ommaMenuScar(true); } catch(e){} } } } catch(e){}
    return _fe.apply(this, arguments); }; }
{ const _fl = finLeave; finLeave = function(){ const r = _fl.apply(this, arguments); try { const f = rsFin(); if(f && !f.res && S.fin && S.fin.st === 'left') f.res = 'left'; } catch(e){} return r; }; }
{ const _df = defeat; defeat = function(){
    try { if(S.fin && S.fin.st === 'boss'){ const f = rsFin(); if(f && !f.res){ const b = bossOm(); f.res = 'lost'; f.ph = Math.min(4, Math.max(1, (b && b.phase) || 1)); f.t = Math.max(1, S.round || 1); } } } catch(e){}
    return _df.apply(this, arguments); }; }
{ const _re = rmEnsure; rmEnsure = function(){ try { if(S.fin && ['sanctum', 'boss', 'won', 'lost'].includes(S.fin.st)) return null; } catch(e){} return _re.apply(this, arguments); }; }

/* ---------------------------------------------------------------- 2) Achievements (nur FIN_ON) */
const neverLearned = () => { const b = bossOm(); if(!b) return false; const m = b.mem; if(m && Array.isArray(m.L)) return !m.L.some(x => x && x.ph === 4);
  return typeof OMMEM !== 'undefined' && !m; };   // Paket 5 (OMMEM) legt e.mem erst beim ersten Lernen an: dann ohne e.mem = nie gelernt
if(FIN_ON && typeof achAdd === 'function'){
  const secret = id => { const d = ACH_DEFS.find(x => x.id === id); if(d) Object.defineProperty(d, 'hidden', {get: () => !finMet(), configurable:true, enumerable:true}); };
  achAdd('bosses', 'fin_normal', 'Eye to Eye', 'Defeat Ommathra on Normal or higher.', {reward:'The scar', on:['runEnd'], check:(e, d) => !!d.fin && (S.difficulty === 'normal' || S.difficulty === 'hard' || S.difficulty === 'nightmare')});
  achAdd('difficulty', 'fin_hard', 'Unblinking', 'Defeat Ommathra on Hard.', {on:['runEnd'], check:(e, d) => !!d.fin && achHard()});
  achAdd('abyssal', 'fin_abyssal', 'The Abyss Remembers You', 'Defeat Ommathra at ×2.5 or higher.', {on:['runEnd'], check:(e, d, c) => !!d.fin && !!c.abyssal});
  achAdd('bosses', 'fin_never', 'Never Twice', 'Defeat Ommathra without it learning anything from Fixation.', {on:['runEnd'], check:(e, d) => !!d.fin && neverLearned()});
  ['fin_normal', 'fin_hard', 'fin_abyssal', 'fin_never'].forEach(secret);
  /* Galerie-Fusszeile: der Name erst nach der ersten Begegnung */
  { const _ar = achRender; achRender = function(){ const r = _ar.apply(this, arguments);
      try { const w = document.getElementById('achWin'), body = w && w.querySelector('.ach-body'); if(body && body.querySelector('.ach-grid') && !body.querySelector('.ach-fin-note')){
          const n = document.createElement('div'); n.className = 'ach-fin-note'; n.textContent = finMet() ? 'Winning a run means defeating Ommathra.' : 'Winning a run means defeating the final foe.'; body.appendChild(n); } } catch(e){}
      return r; }; }
  const st = document.createElement('style'); st.textContent = '.ach-fin-note{margin:14px 4px 4px;text-align:center;font:italic 12px Inter,sans-serif;color:#9a8cb4;letter-spacing:.3px}'; document.head.appendChild(st);
}

/* ---------------------------------------------------------------- 3) Menue-Auge mit Narbe */
const scarSync = () => { try { if(lsGet(LSK.scar) && typeof ommaMenuScar === 'function') ommaMenuScar(true); } catch(e){} };
scarSync(); setTimeout(scarSync, 400); setTimeout(scarSync, 2000);
globalThis.finMenuScar = (on = true) => { if(on) lsSet(LSK.scar); else try { localStorage.removeItem(LSK.scar); } catch(e){} try { ommaMenuScar(!!on); } catch(e){} };   // fuer Tests
})();
