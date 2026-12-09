/* 09.12.: Koop-Rejoin nach Seiten-Reload. Der Host schickt den Run nur an NEUE Peers (hello-Handler: bekannter Peer -> return).
   Kommt der Gast mit gleicher Peer-Kennung zurueck und ging sein 'bye' beim Entladen verloren, wartete er ewig in NET.lateJoin.
   Bisher half nur der Waechter in netfix.js (c3JoinWatch) nach 20 s ohne Daten – der Gast sah so lange "Joining…".
   Abhilfe (nur Gast): steckt er im Nachzuegler-Warten ohne Run und ohne eintreffende Sync-Pakete, fordert er den Run per 'needsync' an
   (Host-Handler existiert schon). Erst nach 2 s ohne ein einziges Sync-Paket, damit ein normaler Nachzuegler (Host sendet sofort) keinen doppelten Sync bekommt. */
{ const _jg = joinGame; joinGame = async function(){
    const r = await _jg.apply(this, arguments);
    try { if(NET.g && !NET.isHost){ const g = NET.g; let since = 0, asked = 0, got = false;
      ['sync', 'snapx'].forEach(t => listen(t, msg => { if(msg.data && (msg.data.to == null || msg.data.to === NET.me)) got = true; }));   // schon Pakete unterwegs: nie zusaetzlich anfordern (kein Doppel-Nachspielen)
      listen('lobby', msg => {
        if(NET.g !== g || !NET.lateJoin || S.runActive || NET.sync || NET.snapIn || got || !NET.mySlot || (NET.hostPeer && msg.peer !== NET.hostPeer)) { since = 0; return; }
        const now = performance.now(); if(!since){ since = now; return; }
        if(now - since >= 2000 && now - asked >= 6000){ asked = now;
          console.warn('Koop: kein Sync erhalten – Run beim Host anfordern'); g.emit('needsync', {me:NET.me}).catch(() => {}); }
      }); } } catch(e){ console.warn('netrejoin', e); }
    return r; }; }
