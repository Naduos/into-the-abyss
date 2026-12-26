/* ===== 15.12. Nightmare: Oberflaeche und Netz (gesperrt, siehe NM_LOCKED in nightmare.js): Symbole (Platzhalter), 3 Modifikatoren,
   Freischaltung (erster Hard-Sieg ueber Ommathra, rueckwirkend ueber Achievement diff_hard), Lobby-Sperre ('nmu' / nmOk), Meldung ===== */
DIFF_ICON.nightmare = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" width=\"100%\" height=\"100%\"><defs><linearGradient id=\"n1H\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6e5a82\"/><stop offset=\"1\" stop-color=\"#1e1030\"/></linearGradient><linearGradient id=\"n1S\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#c8a8f0\"/><stop offset=\".55\" stop-color=\"#6a3a9a\"/><stop offset=\"1\" stop-color=\"#2a0e44\"/></linearGradient><radialGradient id=\"n1E\"><stop offset=\"0\" stop-color=\"#ffd0f4\"/><stop offset=\".6\" stop-color=\"#ff2a9a\"/><stop offset=\"1\" stop-color=\"#ff2a9a\" stop-opacity=\"0\"/></radialGradient></defs><path d=\"M7.2 8.6C4.3 9 1.7 7.4 1.3 4.4C1.1 2.6 2.2 1.2 3.9 1.3C3.1 2.6 3.4 4.4 4.9 5.2C6.1 5.8 7.4 5.6 8.6 5.1Z\" fill=\"url(#n1H)\" stroke=\"#0a0614\" stroke-linejoin=\"round\" stroke-width=\"1.1\"/><path d=\"M7.2 8.6C4.3 9 1.7 7.4 1.3 4.4C1.1 2.6 2.2 1.2 3.9 1.3C3.1 2.6 3.4 4.4 4.9 5.2C6.1 5.8 7.4 5.6 8.6 5.1Z\" transform=\"matrix(-1 0 0 1 24 0)\" fill=\"url(#n1H)\" stroke=\"#0a0614\" stroke-linejoin=\"round\" stroke-width=\"1.1\"/>\n   <path d=\"M2.4 3.6L3.6 4.1M2.6 5.6L4 5.8M3.8 7.2L5.1 6.8\" stroke=\"#0a0614\" stroke-width=\".55\" stroke-linecap=\"round\"/>\n   <path d=\"M21.6 3.6L20.4 4.1M21.4 5.6L20 5.8M20.2 7.2L18.9 6.8\" stroke=\"#0a0614\" stroke-width=\".55\" stroke-linecap=\"round\"/>\n   <path d=\"M12 5.4C7.8 5.4 5.3 8.3 5.3 12C5.3 14.1 6.2 15.4 7.5 16.2L7.7 18.3C7.7 19.1 8.3 19.7 9.1 19.7L14.9 19.7C15.7 19.7 16.3 19.1 16.3 18.3L16.5 16.2C17.8 15.4 18.7 14.1 18.7 12C18.7 8.3 16.2 5.4 12 5.4Z\" fill=\"url(#n1S)\" stroke=\"#0a0614\" stroke-linejoin=\"round\" stroke-width=\"1.2\"/>\n   <path d=\"M12 5.5L11.2 7.4L12.6 8.6L11.6 10.2\" fill=\"none\" stroke=\"#0a0614\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n   <path d=\"M12 5.8L11.4 7.4L12.6 8.6\" fill=\"none\" stroke=\"#ff5ad8\" stroke-width=\".45\" stroke-linecap=\"round\"/>\n   <path d=\"M6.8 11L11 12.4L10.6 14.4C8.9 14.9 7.2 13.8 6.8 11Z\" fill=\"#0a0614\"/><path d=\"M17.2 11L13 12.4L13.4 14.4C15.1 14.9 16.8 13.8 17.2 11Z\" fill=\"#0a0614\"/>\n   <circle cx=\"9.4\" cy=\"13\" r=\"1.5\" fill=\"url(#n1E)\"/><circle cx=\"14.6\" cy=\"13\" r=\"1.5\" fill=\"url(#n1E)\"/>\n   <path d=\"M12 14.8L11 16.4H13Z\" fill=\"#0a0614\"/>\n   <path d=\"M9.6 17.4V19.6M11.2 17.4V19.6M12.8 17.4V19.6M14.4 17.4V19.6\" stroke=\"#0a0614\" stroke-width=\".9\" stroke-linecap=\"round\"/>\n   <path d=\"M7.8 9.2C8.5 8 9.5 7.2 10.6 6.9\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".3\" stroke-width=\".8\" stroke-linecap=\"round\"/></svg>";
/* Modifikatoren (nur Nightmare, nm:true). Symbole: Platzhalter, die Grafik liefert spaeter */
const NM_MODS = [
  ['endlessNightmare', 'Endless Nightmare', 1.10, 'Every enemy starts the fight with an Affix.'],
  ['twinTerrors', 'Twin Terrors', 1.10, 'Elites and Bosses have 2 Affixes.'],
  ['lingeringDread', 'Lingering Dread', 1.05, 'When an enemy with an Affix dies, its Affix passes to a random enemy without one.'],
];
const NM_MOD_COL = {endlessNightmare:['#c88aff', '#6a2aa8'], twinTerrors:['#ff8aa8', '#a82a5a'], lingeringDread:['#8ad8ff', '#2a5aa8']};
NM_MODS.forEach(([id, name, f, desc]) => {
  DIFF_MOD_NAME[id] = name; DIFF_MODS[id] = {name, f, desc, icon:id, nm:true};
  const c = NM_MOD_COL[id];
  DIFF_MOD_ICON[id] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="100%" height="100%"><defs><linearGradient id="nm${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><path d="M24 4L40 14V32L24 44L8 32V14Z" fill="url(#nm${id})" stroke="#0a0614" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 14L32 24L24 34L16 24Z" fill="#0a0614" opacity=".75"/><circle cx="24" cy="24" r="3" fill="#ffd0f4"/></svg>`;
});
if(window.nmVisible() && !DIFF_ORDER.includes('nightmare')) DIFF_ORDER.push('nightmare');

/* ---------- Freischaltung ---------- */
const NM_LS_UNL = 'abyssNmUnlock', NM_LS_PEND = 'abyssNmUnlockPending';
function nmUnlockNow(){ try { if(localStorage.getItem(NM_LS_UNL) !== '1'){ localStorage.setItem(NM_LS_UNL, '1'); localStorage.setItem(NM_LS_PEND, '1'); return true; } } catch(e){} return false; }
function nmRetro(){ try { if(localStorage.getItem(NM_LS_UNL) !== '1' && typeof achGot === 'function' && achGot('diff_hard')) nmUnlockNow(); } catch(e){} }
addEventListener('load', () => setTimeout(nmRetro, 400));
{ const _rw = runWon; runWon = function(){ const r = _rw.apply(this, arguments);
    try { if(!PREVIEW && !FASTFWD && typeof FIN_ON !== 'undefined' && FIN_ON && S.fin && S.fin.st === 'won' && (S.difficulty === 'hard' || S.difficulty === 'nightmare')) nmUnlockNow(); } catch(e){}
    return r; }; }
function nmShowUnlock(){
  try {
    if(!window.nmVisible() || localStorage.getItem(NM_LS_PEND) !== '1' || document.getElementById('nmUnl')) return;
    localStorage.removeItem(NM_LS_PEND);
    if(typeof window.nmUnlockShow === 'function'){ window.nmUnlockShow(); return; }   // freigegebene Animation (nm_unlock.js)
    const o = document.createElement('div'); o.id = 'nmUnl';
    o.style.cssText = 'position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(10,4,20,.82)';
    o.innerHTML = '<div style="max-width:440px;padding:26px 30px;text-align:center;border:2px solid #7a2a9a;border-radius:10px;background:#160a26;color:#e8d8f4;font:15px Inter,sans-serif"><div style="font:700 26px Cinzel,serif;color:#e89aff;margin-bottom:10px">Nightmare Unlocked</div><p>Ommathra has fallen, but the Abyss still dreams of you.</p><p>A new difficulty awaits in hero selection: Nightmare.</p><button class="mbtn b-pri" id="nmUnlOk">Enter the Nightmare</button></div>';
    document.body.appendChild(o); o.querySelector('#nmUnlOk').onclick = () => o.remove();
  } catch(e){}
}
window.nmShowUnlock = nmShowUnlock;
{ const _d = drawHeroSelect; drawHeroSelect = function(){ const r = _d.apply(this, arguments); try { nmShowUnlock(); } catch(e){} return r; }; }

/* ---------- Lobby: alle Spieler muessen freigeschaltet haben ---------- */
NET.nmIn = NET.nmIn || {};
/* 26.12. (Nutzer: Nachricht nannte den falschen Spieler): der Stand haengt am Spieler (me), nicht am Sitzplatz, und "noch keine Antwort" (wait) ist nicht "nicht freigeschaltet":
   ein Gast meldet sich erst auf die erste Lobby-Nachricht hin. Bleibt er 6 s stumm, gilt er als nicht freigeschaltet */
const nmKey = g => g.me || g.slot, NM_WAIT = 6000;
function nmPlayers(){ const L = [{slot:'host', name:(typeof myName === 'function' ? myName() : 'Host'), ok:window.nmAllowed()}], now = performance.now();
  try { Object.values(NET.guests || {}).forEach(g => { if(!g.slot) return; const v = NET.nmIn[nmKey(g)]; if(v === undefined && !g.nmT){ g.nmT = now; setTimeout(() => { try { if(NET.nmIn[nmKey(g)] === undefined && Object.values(NET.guests || {}).includes(g)){ sendLobby(); drawDiff(); } } catch(e){} }, NM_WAIT + 50); }
    L.push({slot:g.slot, name:g.name || g.slot, ok:v === true, wait:v === undefined && now - g.nmT < NM_WAIT}); }); } catch(e){} return L; }
/* Grund, warum Nightmare nicht waehlbar ist ('' = frei). Sperrt auch die Anzeige-Stufe zurueck auf Hard (diffCur) */
window.nmBlock = function(ctx){
  if(!window.nmVisible()) return 'Not available.';
  if(!window.nmAllowed()) return 'Win a run on Hard to unlock.';
  if(ctx && ctx.mode === 'solo') return '';
  const miss = nmPlayers().filter(p => !p.ok);
  if(miss.length && miss.every(p => p.wait)) return 'Checking with ' + miss.map(p => p.name).join(', ') + '…';
  return miss.length ? 'Every player must unlock Nightmare first.<br>Missing: ' + miss.filter(p => !p.wait).map(p => p.name).join(', ') : '';
};
{ const _ld = lobbyData; lobbyData = function(){
    try {                                                                          // jemand ohne Freischaltung in der Lobby: Host stellt auf Hard (Wahl in localStorage bleibt), nicht automatisch zurueck
      if(HSEL.diff === 'nightmare' && window.nmVisible() && window.nmAllowed()){ const miss = nmPlayers().filter(p => !p.ok && !p.wait), N = miss.map(p => p.name);
        if(miss.length){ HSEL.diff = 'hard'; try { toast(`${N.length > 1 ? N.slice(0, -1).join(', ') + ' and ' + N[N.length - 1] + ' have' : N[0] + ' has'} not unlocked Nightmare yet. Difficulty set to Hard.`); } catch(e){} setTimeout(() => { try { drawDiff(); } catch(e){} }, 0); } }
    } catch(e){}
    const d = _ld.apply(this, arguments);
    try { const nm = {host:window.nmAllowed()}, da = new Set(); Object.values(NET.guests || {}).forEach(g => { if(!g.slot) return; const k = nmKey(g); da.add(k); if(NET.nmIn[k] !== undefined) nm[g.slot] = NET.nmIn[k]; }); d.nmOk = nm;   // unbekannt fehlt: der Gast meldet sich dann
      for(const k of Object.keys(NET.nmIn)) if(!da.has(k)) delete NET.nmIn[k]; } catch(e){}
    return d; }; }
let nmNetG = null, nmSentAt = 0;
{ const _li = listen; listen = function(topic, fn){ const r = _li.apply(this, arguments);
  try { if(NET.g && NET.g !== nmNetG){ nmNetG = NET.g; nmSentAt = 0;
    NET.g.on('nmu', msg => { if(msg.sameTab || !msg.data) return;                                                    // Host: Meldung eines Gastes
      const g = Object.values(NET.guests || {}).find(x => x.me && x.me === msg.data.me); if(!g || !g.slot) return;
      const v = msg.data.nm === true; if(NET.nmIn[nmKey(g)] !== v){ NET.nmIn[nmKey(g)] = v; try { sendLobby(); drawDiff(); } catch(e){} } });
    NET.g.on('lobby', msg => { if(msg.sameTab || !msg.data) return;                                                  // Gast: eigenen Status melden
      const sl = msg.data.tokens && msg.data.tokens[NET.me], now = performance.now(), mine = window.nmAllowed();
      if(sl && (!msg.data.nmOk || msg.data.nmOk[sl] !== mine) && now - nmSentAt > 2000){ nmSentAt = now; NET.g.emit('nmu', {me:NET.me, nm:mine}).catch(() => {}); } });
  } } catch(e){ console.warn('nm net', e); }
  return r; }; }
