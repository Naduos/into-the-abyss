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
  if(NET.dsN > 1) alog(`coop: desync again right after resyncing (${NET.dsN}x)`);
  if(NET.dsN < 3) return;                                               // 05.12.: normal übernimmt der Gast still den Stand des Hosts ("Resynced with host")
  showOverlay(`<h1>Out of sync</h1><p>Your game keeps differing from the host's (action ${q}). Reloading the run from the host… <b class="c3cu"></b></p><div class="spinner"></div>
    <p class="keys">If this keeps happening, save your log and send it together with the host's log.</p><div class="mrow">${C3_LOGBTN}</div>`, null);
}
/* Host bittet nach einem gemeldeten Sync-Fehler alle Gäste, ihren stateHash-Verlauf ins Protokoll zu schreiben */
{ const _jg2 = joinGame; joinGame = async function(){
    const r = await _jg2.apply(this, arguments);
    try { if(NET.g && !NET.isHost && !NET.dslogOn){ NET.dslogOn = true; listen('dslog', msg => { if(msg.peer === NET.hostPeer && msg.data && msg.data.q !== NET.dsLogged){ NET.dsLogged = msg.data.q; c3DsLog('guest, on host request', msg.data.q); } }); } } catch(e){}
    return r; }; }
{ const _ln = leaveNet; leaveNet = async function(){ NET.dslogOn = false; return _ln.apply(this, arguments); }; }
/* ===== Koop mit Schnappschuss (05.12.): Rückkehr und Neu-Synchronisieren =====
   Statt den ganzen Run (2600+ Aktionen) nachzuspielen, schickt der Host einem (zurückkehrenden) Gast seinen aktuellen
   Spielzustand (c3SnapTake, auch mitten im Kampf, sobald gerade keine Aktion läuft). Auch bei einem erkannten Desync
   übernimmt der Gast so den Stand des Hosts ("Resynced with host"). Rückfall: das alte Nachspielen (needfull). */
const C3_SNAP_CHUNK = 48000;
async function c3SnapSend(to, why){
  for(let i = 0; i < 30 && !c3SnapIdle(); i++) await new Promise(r => setTimeout(r, 100));      // kurz Ruhe abwarten (max. 3 s)
  if(!S.runActive) throw new Error('no run');
  let q, sn, rest = [];
  if(c3SnapIdle()){ q = NET.seq; sn = c3SnapTake(); }
  else {                                                                // Host beschäftigt: letzter Raum-Schnappschuss + Aktionen danach
    const R = C3SV.snap; if(!R || !NET.runStart) throw new Error('host busy');
    q = NET.runStart + R.n - 1; sn = R.data;
    for(let k = q + 1; k <= NET.seq; k++){ if(!NET.log[k]) throw new Error('log gap'); rest.push(NET.log[k]); }
  }
  const txt = JSON.stringify({sn, rest}), id = q + ':' + Date.now().toString(36), n = Math.ceil(txt.length / C3_SNAP_CHUNK);
  alog(`coop: sending state to a player (${why || 'join'}), action ${q}${rest.length ? ' + ' + rest.length + ' actions' : ''}, ${Math.round(txt.length / 1024)} KB`);
  for(let i = 0; i < n; i++){
    const part = txt.slice(i * C3_SNAP_CHUNK, (i + 1) * C3_SNAP_CHUNK);
    setTimeout(() => NET.g && NET.g.emit('snapx', {to, id, q, i, n, part, why:why || 'join'}).catch(() => {}), i * 50);
  }
}
{ const _ss = sendSync; sendSync = function(to){
    if(!NET.isHost) return _ss.apply(this, arguments);
    const ds = NET.c3ds && NET.c3ds[to] && Date.now() - NET.c3ds[to] < 8000; if(ds) delete NET.c3ds[to];
    c3SnapSend(to, ds ? 'desync' : 'join').catch(e => { alog('coop: state send failed (' + (e && e.message) + '), sending the action log'); _ss.call(this, to); });
  }; }
/* Host: zusätzliche Kanäle (vollständiges Nachspielen als Rückfall, Desync-Anlass) */
{ const _hg = hostGame; hostGame = async function(){
    const r = await _hg.apply(this, arguments);
    try { if(NET.g && NET.isHost && !NET.c3hostOn){ NET.c3hostOn = true;
      listen('needfull', msg => { if(NET.guests[msg.peer] && S.runActive && msg.data && msg.data.me){ alog('coop: player asked for the full action log'); _c3SendFull(msg.data.me); } });
      listen('dsfix', msg => { if(NET.guests[msg.peer] && msg.data) alog(`coop: player resynced at action ${msg.data.q} (host hash ${msg.data.hh}, theirs ${msg.data.mine}), ${msg.data.ok ? 'ok' : 'FAILED'}`); });
    } } catch(e){}
    return r; }; }
function _c3SendFull(to){                                                // altes Verfahren: alle Aktionen seit dem Start
  const from = NET.runStart || 1, acts = []; for(let q = from; q <= NET.seq; q++) acts.push(NET.log[q]);
  if(acts.some(a => !a)){ alog('coop: full action log not available (continued from a room snapshot)'); return; }
  for(let i = 0, k = 0; i < acts.length; i += 60, k++) setTimeout(() => NET.g && NET.g.emit('sync', {to, from, total:acts.length, at:i, acts:acts.slice(i, i + 60)}).catch(() => {}), k * 120);
}
{ const _ln2 = leaveNet; leaveNet = async function(){ NET.c3hostOn = false; NET.c3guestOn = false; return _ln2.apply(this, arguments); }; }
/* Gast: Schnappschuss empfangen und übernehmen */
function c3SnapGuestApply(d, txt){
  const t0 = performance.now(), prevHash = STATE_HASH[NET.done] || 0;
  let ok = false, err = '';
  let rest = [];
  try { const P = JSON.parse(txt), sn = P.sn || P; rest = P.rest || []; S.mode = 'guest'; FASTFWD = false;
    ok = c3SnapApply(sn);
    NET.expect = d.q + 1; NET.buf = {}; STATE_HASH[d.q] = stateHash(); NET.done = d.q;
    if(!ok) err = 'hash differs after restoring';
  } catch(e){ err = String(e && e.message || e).slice(0, 120); console.error(e); }
  if(ok && rest.length){ c3SnapRest(d, rest); return; }
  if(err && !ok){
    alog(`coop: taking over the host's state failed (${err}), asking for the full action log`);
    NET.lateJoin = true; NET.sync = null; NET.pend = {};
    NET.g && NET.g.emit('needfull', {me:NET.me}).catch(() => {});
    return;
  }
  c3SnapDone(d, t0, prevHash);
}
async function c3SnapRest(d, rest){                                     // Aktionen nach dem Raum-Schnappschuss schnell nachspielen
  const t0 = performance.now(), stg = document.getElementById('stage');
  FASTFWD = true; C3SV.resuming = true; C3SV.chk = null; C3SV.done = 0; C3SV.total = rest.length; C3SV.lastYield = performance.now();
  try { rest.forEach((a, i) => guestReceive(d.q + 1 + i, a));
    for(let n = 0; (qRunning || Q.length) && n < 4800; n++) await new Promise(r => setTimeout(r, 25)); }
  finally { FASTFWD = false; C3SV.resuming = false; if(stg) stg.style.display = ''; }
  try { c3SnapScreen(); } catch(e){}
  c3SnapDone({...d, q:d.q + rest.length}, t0, 0);
}
function c3SnapDone(d, t0, prevHash){
  NET.lateJoin = false; NET.caughtAt = Date.now();
  const pend = NET.pend; NET.pend = {};
  Object.keys(pend).map(Number).filter(q => q > d.q).sort((x, y) => x - y).forEach(q => guestReceive(q, pend[q]));
  try { if(document.querySelector('#overlay.show #panel .c3cu')) $('#overlay').classList.remove('show'); } catch(e){}
  try { if(S.phase === 'hero') pickLocalHero(); } catch(e){}          // 08.12.: Einstieg mitten im Kampf – eigenen Helden wählen (Hand sichtbar)
  refreshUI(); try { renderHand(); } catch(e){} try { postFlow(); } catch(e){}
  alog(`coop: took over the host's state (${d.why}), action ${d.q}, room ${S.room || 0}, ${Math.round(performance.now() - t0)} ms`);
  if(d.why === 'desync'){ toast('Resynced with host'); try { NET.g && NET.g.emit('dsfix', {q:d.q, hh:STATE_HASH[d.q], mine:prevHash, ok:true}).catch(() => {}); } catch(e){} }
  else toast(S.party.some(mine) ? 'You joined the run.' : 'You joined the run – the host can give you heroes.');
}
{ const _jg3 = joinGame; joinGame = async function(){
    const r = await _jg3.apply(this, arguments);
    try { if(NET.g && !NET.isHost && !NET.c3guestOn){ NET.c3guestOn = true;
      listen('snapx', msg => {
        const d = msg.data; if(!d || d.to !== NET.me || (NET.hostPeer && msg.peer !== NET.hostPeer)) return;
        if(!NET.snapIn || NET.snapIn.id !== d.id){ NET.snapIn = {id:d.id, n:d.n, parts:[], got:0}; NET.lateJoin = true; }
        const B = NET.snapIn; if(B.parts[d.i] == null){ B.parts[d.i] = d.part; B.got++; }
        const p = document.querySelector('#overlay.show #panel .c3cu'); if(p) p.textContent = Math.round(B.got / B.n * 100) + '%';
        if(B.got >= B.n){ NET.snapIn = null; c3SnapGuestApply(d, B.parts.join('')); }
      });
    } } catch(e){}
    return r; }; }
/* Desync: der Gast meldet ihn (dsrep) kurz vor 'needsync' – der Host schickt dann seinen Stand mit Anlass 'desync' */
{ const _dg = c3DsGot; c3DsGot = function(d){ try { if(d && d.me) (NET.c3ds = NET.c3ds || {})[d.me] = Date.now(); } catch(e){} return _dg.apply(this, arguments); }; }
/* 06.12.: Pause nur im Solo-Spiel. Wurde das Menü solo geöffnet (S.paused = true) und dann über Players -> Invite friends
   ein Koop-Raum geöffnet, blieb die Pause stehen: Gast-Aktionen zogen beim Host die Energie ab, ihre Wirkung (sleep wartet
   auf !S.paused) kam erst nach closeMenu -> Host und Gast verschieden. Jetzt wirkt S.paused nur, solange S.mode 'solo' ist,
   egal an welcher Stelle der Modus wechselt. */
{ let _c3p = !!S.paused;
  Object.defineProperty(S, 'paused', {configurable:true, enumerable:true,
    get(){ return _c3p && S.mode === 'solo'; },
    set(v){ _c3p = !!v; } }); }
/* 06.12.: "Joining…" hängt nicht mehr ohne Ende.
   Host: hat er (nach Continue aus einem Raum-Schnappschuss) kein volles Aktions-Protokoll, schickt er auf 'needfull' einen
   frischen Schnappschuss (bis zu 3x je Spieler), danach 'syncfail' mit klarer Meldung beim Gast.
   Gast: kommt in 'Joining…' 20 s lang nichts an, fragt er erneut (needsync, bis zu 3x), danach Meldung mit Retry/Save log. */
{ const _sf = _c3SendFull; _c3SendFull = function(to){
    const from = NET.runStart || 1; let gap = false; for(let q = from; q <= NET.seq; q++) if(!NET.log[q]){ gap = true; break; }
    if(!gap) return _sf.apply(this, arguments);
    const R = NET.c3fullTry = NET.c3fullTry || {}, T = NET.c3fullAt = NET.c3fullAt || {};
    if(Date.now() - (T[to] || 0) > 60000) R[to] = 0;                      // neuer Versuch später: Zähler zurück
    R[to] = (R[to] || 0) + 1; T[to] = Date.now();
    if(R[to] > 3){ alog('coop: full action log not available and state send failed 3x, telling the player');
      NET.g && NET.g.emit('syncfail', {to}).catch(() => {}); return; }
    alog(`coop: full action log not available (continued from a room snapshot), sending the current state again (try ${R[to]})`);
    setTimeout(() => c3SnapSend(to, 'retry').catch(e => { alog('coop: state send failed (' + (e && e.message) + ')'); NET.g && NET.g.emit('syncfail', {to}).catch(() => {}); }), 400 * R[to]);
  }; }
function c3JoinFail(why){
  alog('coop: joining failed (' + why + ')');
  showOverlay(`<h1>Could not join</h1><p>The host's game could not be loaded (${why}). Try again, or ask the host to save, continue and invite you once more.</p>
    <div class="mrow"><button class="mbtn" id="c3JoinRetry">Try again</button>${C3_LOGBTN}</div>`, null);
  const b = document.getElementById('c3JoinRetry');
  if(b) b.onclick = () => { NET.c3jf = false; NET.c3lj = {at:Date.now(), n:0}; NET.lateJoin = true; NET.sync = null; NET.pend = {};
    showOverlay(`<h1>Joining…</h1><p>Loading the run from the host.</p><div class="spinner"></div>`, null);
    NET.g && NET.g.emit('needsync', {me:NET.me}).catch(() => {}); };
}
const C3_JOIN_WAIT = 20000;
function c3JoinWatch(){                                                   // Gast: Zeitlimit + Wiederholung, solange 'Joining…'
  if(NET.isHost || !NET.g || !NET.lateJoin || C3SV.resuming || NET.c3jf){ if(!NET.lateJoin) NET.c3lj = null; return; }
  const now = Date.now(), L = NET.c3lj = NET.c3lj || {at:now, n:0};
  if(NET.snapIn || NET.sync) L.at = Math.max(L.at, NET.c3rx || 0);     // es kommen gerade Teile an
  if(now - Math.max(L.at, NET.c3rx || 0) < C3_JOIN_WAIT) return;
  if(L.n >= 3){ NET.c3jf = true; c3JoinFail('no answer from the host'); return; }
  L.n++; L.at = now; alog(`coop: no data from the host for ${C3_JOIN_WAIT / 1000} s, asking again (${L.n}/3)`);
  NET.snapIn = null; NET.sync = null;
  NET.g.emit('needsync', {me:NET.me}).catch(() => {});
}
{ const _jg4 = joinGame; joinGame = async function(){
    const r = await _jg4.apply(this, arguments);
    try { if(NET.g && !NET.isHost && !NET.c3jwOn){ NET.c3jwOn = true; NET.c3jf = false; NET.c3lj = null;
      ['snapx', 'sync'].forEach(t => listen(t, () => { NET.c3rx = Date.now(); }));
      listen('syncfail', msg => { const d = msg.data; if(!d || d.to !== NET.me || (NET.hostPeer && msg.peer !== NET.hostPeer)) return;
        NET.c3jf = true; c3JoinFail('the host has no complete copy of the run'); });
      clearInterval(NET.c3jw); NET.c3jw = setInterval(() => { try { c3JoinWatch(); } catch(e){} }, 2000);
    } } catch(e){}
    return r; }; }
{ const _ln3 = leaveNet; leaveNet = async function(){ NET.c3jwOn = false; clearInterval(NET.c3jw); NET.c3jw = null; NET.c3fullTry = {}; return _ln3.apply(this, arguments); }; }
{ const _sd = c3SnapDone; c3SnapDone = function(){ NET.c3jf = false; NET.c3lj = null; return _sd.apply(this, arguments); }; }
/* 08.12.: nach einer Helden-Zuteilung mitten im Kampf (Gast steigt ein / Host übernimmt) den eigenen Helden wählen,
   sonst zeigt die Hand weiter den Helden eines anderen Spielers. Nur lokale Anzeige (S.active ist nicht im Zustand). */
{ const _exA = execute; execute = async function(a){
    const r = await _exA.apply(this, arguments);
    try { if(a && a.t === 'assign' && !PREVIEW && !FASTFWD && S.phase === 'hero'){ const cur = S.heroes[S.active];
      if(!cur || !mine(cur.id) || cur.dead){ pickLocalHero(true); renderHand(); refreshUI(); } } } catch(e){}
    return r; }; }
