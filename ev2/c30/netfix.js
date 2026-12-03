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
