/* ===== Koop: Versionsprüfung, stabile Spieler-ID, Wiedererkennen (01.12.) ===== */
NET.owners = NET.owners || {};
const netBuild = () => (window.GAME_VER && +window.GAME_VER.build) || 0;
const netLabel = () => (window.GAME_VER && window.GAME_VER.label) || 'dev';
function netVerText(host, you){ return host && you && host !== you ? `Version mismatch: host ${host}, you ${you} – please restart the game to update.` : 'Version mismatch with the host – please restart the game to update.'; }
/* Host: Hallo eines Gastes prüfen. 'stop' = abgelehnt; sonst {slot} wenn ein bekannter Spieler zurückkehrt */
function netHelloCheck(peer, d){
  const hb = netBuild();
  if(hb && (d.build || 0) !== hb){                                   // andere (oder uralte) Version: klar ablehnen statt Desync-Schleife
    alog(`coop: version mismatch, host ${netLabel()} (build ${hb}), guest ${d.label || '?'} (build ${d.build || 0})`);
    NET.g && NET.g.emit('reject', {me:d.me, reason:'version', host:netLabel(), guest:d.label || '', hb, gb:d.build || 0}).catch(() => {});
    if(!NET.vmToast || Date.now() - NET.vmToast > 8000){ NET.vmToast = Date.now(); toast('A player with a different game version tried to join. They need to restart the game to update.'); }
    return 'stop';
  }
  const old = Object.keys(NET.guests).find(k => k !== peer && NET.guests[k].me === d.me);
  if(old){                                                           // dieselbe Spieler-ID, alte Verbindung hängt noch: Platz übernehmen
    const g = NET.guests[old]; delete NET.guests[old];
    try { NET.g.kick && NET.g.kick(old); } catch(e){}
    alog(`coop: rejoin, same player id, seat ${g.slot} kept (stale connection dropped)`);
    return {slot:g.slot, ready:g.ready, rejoin:true};
  }
  const o = NET.owners[d.me];
  if(o){ alog('coop: returning player recognized'); return {slot:o.slot && !slotConnected(o.slot) ? o.slot : null, known:true}; }
  return null;
}
function netFull(d){
  alog('coop: join refused, game is full');
  NET.g && NET.g.emit('reject', {me:d.me, reason:'full'}).catch(() => {});
}
/* Rückkehrer mit bekannter ID bekommt seine Helden zurück (vor dem Nachspielen, damit sie im Log stehen) */
function netRestoreHeroes(me, slot){
  const o = NET.owners[me]; if(!o || !S.runActive) return false;
  const back = {}; (o.heroes || []).forEach(id => { if(S.party.includes(id) && S.roles[id] === 'host') back[id] = slot; });
  if(!Object.keys(back).length) return false;
  hostCommit({t:'assign', roles:back}); alog(`coop: returning player got ${Object.keys(back).length} hero(es) back`);
  return true;
}
/* Gast: Ablehnung vom Host */
function netRejected(d){
  if(!d || d.me !== NET.me) return;
  const msg = d.reason === 'full' ? 'Game is full.' : netVerText(d.host, netLabel());
  alog('coop: rejected by host (' + (d.reason || '?') + ')');
  const code = NET.code;
  leaveNet().then(() => renderJoin(msg));
}
/* Gast: Version aus der Lobby des Hosts prüfen (Schutz, falls der Host das Hallo nicht prüft) */
function netVerMismatch(l){
  const hb = l && l.build || 0, mb = netBuild();
  if(!hb || !mb || hb === mb) return false;
  alog(`coop: version mismatch (lobby), host ${l.label || '?'}, guest ${netLabel()}`);
  const t = netVerText(l.label, netLabel()); leaveNet().then(() => renderJoin(t)); return true;
}
{ const _ld = lobbyData; lobbyData = function(){ const d = _ld.apply(this, arguments); d.build = netBuild(); d.label = netLabel(); return d; }; }
/* Wer geht, merkt sich seinen Platz samt Helden (für die Rückkehr) */
{ const _pl = partnerLeft; partnerLeft = function(peer){
    try { const g = NET.guests[peer]; if(g){ NET.owners[g.me] = {slot:g.slot, name:g.name, heroes:S.runActive ? (S.party || []).filter(id => S.roles[id] === g.slot) : []}; alog('coop: player left, seat ' + g.slot); } } catch(e){}
    return _pl.apply(this, arguments); }; }
{ const _hl = hostLeft; hostLeft = function(){ alog('coop: host left'); return _hl.apply(this, arguments); }; }
/* Rejoin (03.12.): Wer einem Spiel beitritt, verwirft immer seinen lokalen Run. Sonst blieb ein Gast, der sich mitten im Run
   neu verband, in seinem alten (ggf. schon abweichenden) Stand: die Lobby setzte kein Nachspielen, der Sync des Hosts wurde ignoriert. */
{ const _jg = joinGame; joinGame = async function(){
    try { if(S.runActive && !NET.isHost){ alog('coop: rejoin, local run discarded, catching up from host'); resetRunState(); $('#playerSide').innerHTML = ''; S.runActive = false; S.mode = 'solo'; } } catch(e){}
    return _jg.apply(this, arguments); }; }
/* ===== Koop: Nachspielen beim (Wieder-)Beitritt und nach einem Desync (05.12.) =====
   Ursache "Gäste landen in Akt 1": replaySync wartete höchstens 2000 × 25 ms (~50 s). Lange Runs (2600+ Aktionen) brauchten beim Gast
   länger (jede Aktion zeichnete die ganze Oberfläche neu, kein Durchatmen für den Browser) – nach 50 s wurde FASTFWD abgeschaltet und
   der Rest des Runs lief in normaler Geschwindigkeit mit allen Animationen weiter: der Gast sah sich wieder in Akt 1 kämpfen,
   konnte nichts klicken (auch "Save log" nicht) und lief nie mehr synchron. Jetzt: wie "Continue" (C3SV.resuming: keine
   Oberfläche, Browser darf alle ~24 ms atmen, Fortschritt in %), kein Zeitlimit solange es vorangeht, Protokollzeile mit Dauer. */
replaySync = async function(){
  const sy = NET.sync; NET.sync = null; if(!sy) return;
  const t0 = performance.now(), stg = document.getElementById('stage');
  alog(`coop: catching up, ${sy.total} actions`);
  FASTFWD = true; S.mode = 'guest'; NET.buf = {}; NET.expect = sy.from;
  C3SV.resuming = true; C3SV.chk = null; C3SV.done = 0; C3SV.total = sy.total; C3SV.lastYield = performance.now();
  if(stg) stg.style.display = 'none';
  let stalled = false;
  try {
    for(let q = sy.from; q < sy.from + sy.total; q++) guestReceive(q, sy.got[q]);
    let last = -1, since = performance.now();
    while(qRunning || Q.length){
      await new Promise(r => setTimeout(r, 40));
      if(C3SV.done !== last){ last = C3SV.done; since = performance.now(); }
      else if(performance.now() - since > 60000){ stalled = true; break; }      // eine Aktion hängt: nicht ewig warten
      const p = document.querySelector('#overlay.show #panel .c3cu'); if(p) p.textContent = Math.min(100, Math.round(C3SV.done / Math.max(1, sy.total) * 100)) + '%';
    }
  } finally { FASTFWD = false; C3SV.resuming = false; if(stg) stg.style.display = ''; }
  NET.lateJoin = false;
  alog(`coop: caught up in ${((performance.now() - t0) / 1000).toFixed(1)} s, room ${S.room || 0}${stalled ? ', STALLED at action ' + (sy.from + C3SV.done) : ''}`);
  console.warn('Koop: Nachspielen fertig', S.phase, S.round, NET.expect, Q.length, qRunning);
  const pend = NET.pend; NET.pend = {};
  Object.keys(pend).map(Number).sort((x, y) => x - y).forEach(q => guestReceive(q, pend[q]));
  NET.caughtAt = Date.now();
  try { if(document.querySelector('#overlay.show #panel .c3cu')) $('#overlay').classList.remove('show'); } catch(e){}
  refreshUI(); postFlow();
  toast(S.party.some(mine) ? 'You joined the run.' : 'You joined the run – the host can give you heroes.');
};
/* Fortschritt im "Joining…"-Fenster + Log-Knopf (der Gast kann dort sonst nichts tun) */
const C3_LOGBTN = `<button class="mbtn b-sec" id="c3SyncLog" onclick="alogExport()">Save log</button>`;
{ const _so = showOverlay; showOverlay = function(html){
    if(typeof html === 'string' && /<h1>Joining…<\/h1>/.test(html) && !/c3cu/.test(html))
      arguments[0] = html.replace('</p>', ' <b class="c3cu"></b></p>').replace('<div class="spinner"></div>', '<div class="spinner"></div><div class="mrow">' + C3_LOGBTN + '</div>');
    return _so.apply(this, arguments); }; }
/* Sync-Fehler beim Gast: klares Fenster mit Fortschritt und Log-Knopf; wiederholt sich der Desync gleich nach dem Neuladen,
   wird das protokolliert (Hinweis auf eine nicht deterministische Aktion beim Host) statt still im Kreis zu laufen. */
function c3SyncDlg(q){
  NET.dsN = (NET.caughtAt && Date.now() - NET.caughtAt < 30000) ? (NET.dsN || 0) + 1 : 1;
  if(NET.dsN > 1) alog(`coop: desync again right after reloading (${NET.dsN}x) – the host's run differs from its own action log`);
  showOverlay(`<h1>Out of sync</h1><p>Your game differed from the host's (action ${q}). Reloading the run from the host… <b class="c3cu"></b></p><div class="spinner"></div>
    <p class="keys">If this keeps happening, save your log and send it together with the host's log.</p><div class="mrow">${C3_LOGBTN}</div>`, null);
}
/* Host bittet nach einem gemeldeten Sync-Fehler alle Gäste, ihren stateHash-Verlauf ins Protokoll zu schreiben */
{ const _jg2 = joinGame; joinGame = async function(){
    const r = await _jg2.apply(this, arguments);
    try { if(NET.g && !NET.isHost && !NET.dslogOn){ NET.dslogOn = true; listen('dslog', msg => { if(msg.peer === NET.hostPeer && msg.data && msg.data.q !== NET.dsLogged){ NET.dsLogged = msg.data.q; c3DsLog('guest, on host request', msg.data.q); } }); } } catch(e){}
    return r; }; }
{ const _ln = leaveNet; leaveNet = async function(){ NET.dslogOn = false; return _ln.apply(this, arguments); }; }
