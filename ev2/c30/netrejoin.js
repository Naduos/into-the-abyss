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

/* 11.12.: Tote Gaeste. Meldet die Verbindung das Trennen nie (Absturz, Netz weg), blieb der Sitz ewig belegt; ein Rejoin mit neuer
   Spieler-ID bekam einen neuen Sitz, nach g1..g3 war das Spiel "voll". Jetzt:
   - Gast sendet alle 5 s 'ghb' (Herzschlag, unabhaengig vom Spielzustand, also auch waehrend langer Animationen).
   - Host: kam von einem Gast, der schon einmal 'ghb' geschickt hat, GUEST_TIMEOUT lang nichts, gilt er als getrennt -> bestehender Weg
     partnerLeft (Helden gehen per 'assign'-Aktion an den Host, Toast "… left – you now control their heroes", owners-Eintrag bleibt).
     90 s statt 60 s: Browser drosseln Timer in Hintergrund-Tabs auf 1x pro Minute.
     War der Host selbst eingefroren (Tick > 15 s verspaetet), wird niemand entfernt, die Uhren starten neu.
   - Rejoin: gleiche Spieler-ID -> wie bisher Sitz + Helden zurueck. Neue Spieler-ID (Speicher weg) mit gleichem Namen ->
     uebernimmt den Sitz des per Zeitlimit entfernten Spielers samt Helden (nur solche Eintraege, timedOut).
   - War der Gast nur eingefroren und lebt wieder: er sieht in der Lobby-Meldung keinen Token mehr fuer sich und meldet sich per 'hello' neu an.
   Alle Spielzustands-Aenderungen laufen ueber hostCommit (assign) -> deterministisch fuer alle. */
const GUEST_TIMEOUT = 90000, GUEST_HB = 5000;
{ const _ln4 = leaveNet; leaveNet = async function(){ clearInterval(NET.ghbT); clearInterval(NET.gtoT); NET.ghbT = NET.gtoT = null; return _ln4.apply(this, arguments); }; }
{ const _jg4 = joinGame; joinGame = async function(){
    const r = await _jg4.apply(this, arguments);
    try { if(NET.g && !NET.isHost){ const g = NET.g; let reHello = 0;
      clearInterval(NET.ghbT); NET.ghbT = setInterval(() => { if(NET.g !== g){ clearInterval(NET.ghbT); return; } g.emit('ghb', {me:NET.me}).catch(() => {}); }, GUEST_HB);
      listen('lobby', msg => {
        if(NET.g !== g || !NET.mySlot || !S.runActive || NET.lateJoin || !msg.data || !msg.data.tokens || msg.data.tokens[NET.me] || (NET.hostPeer && msg.peer !== NET.hostPeer)) return;
        const now = performance.now(); if(now - reHello < 3000) return; reHello = now;
        alog('coop: host no longer lists this player, signing in again');
        g.emit('hello', {me:NET.me, name:myName(), build:netBuild(), label:netLabel()}).catch(() => {});
      }); } } catch(e){ console.warn('netrejoin ghb', e); }
    return r; }; }
{ const _hg4 = hostGame; hostGame = async function(){
    const r = await _hg4.apply(this, arguments);
    try { if(NET.g && NET.isHost && NET.gtoG !== NET.g){ const g = NET.g; NET.gtoG = g; let last = performance.now();
      const seen = peer => { const x = NET.guests[peer]; if(x) x.seen = performance.now(); };
      ['ghb', 'req', 'hello', 'claim', 'lready', 'resync', 'needsync'].forEach(t => listen(t, msg => seen(msg.peer)));
      let lob = 0;   // Herzschlag von einem schon entfernten Gast: Lobby schicken (ohne seinen Token) -> er meldet sich per 'hello' neu an
      listen('ghb', msg => { if(NET.g === g && !NET.guests[msg.peer] && S.runActive && performance.now() - lob > 3000){ lob = performance.now(); sendLobby(); } });
      clearInterval(NET.gtoT); NET.gtoT = setInterval(() => {
        if(NET.g !== g){ clearInterval(NET.gtoT); return; }
        const now = performance.now(), late = now - last > 15000; last = now;
        for(const [peer, x] of Object.entries(NET.guests)){
          if(!x.seen) continue;   // Gast ohne Herzschlag (aelterer Stand): nie per Zeitlimit entfernen
          if(late){ x.seen = now; continue; }
          if(now - x.seen < (NET.guestTimeout || GUEST_TIMEOUT)) continue;   // NET.guestTimeout nur fuer Tests
          alog(`coop: no sign of life from seat ${x.slot} for ${Math.round((now - x.seen) / 1000)} s, seat freed`);
          try { g.kick && g.kick(peer); } catch(e){}
          partnerLeft(peer);
          if(NET.owners && NET.owners[x.me]) NET.owners[x.me].timedOut = true;
        }
      }, 2500); } } catch(e){ console.warn('netrejoin gto', e); }
    return r; }; }
{ const _nhc = netHelloCheck; netHelloCheck = function(peer, d){
    const v = _nhc.apply(this, arguments);
    try { if(v === null && d && d.me && !(NET.owners || {})[d.me]){
      const n = cleanName(d.name), k = Object.keys(NET.owners || {}).find(m => { const o = NET.owners[m]; return o && o.timedOut && o.slot && !slotConnected(o.slot) && n && cleanName(o.name) === n; });
      if(k){ const o = NET.owners[k]; delete NET.owners[k]; delete o.timedOut; NET.owners[d.me] = o;
        alog(`coop: returning player with a new id recognized by name, seat ${o.slot}`); return {slot:o.slot, known:true}; } } } catch(e){}
    return v; }; }
