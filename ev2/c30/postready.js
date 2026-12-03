/* ===== Koop: Nach-Kampf-Bildschirme mit mehreren eigenen Helden (03.12., "Ribi is not done yet") =====
   Ursache: postFlow blieb nach dem Fertigwerden eines Helden auf diesem Helden stehen, bis der Host das 'ready'
   zurückgeschickt hatte (readySent galt einmalig, ohne Wiederholung). Ging die Anfrage verloren (Verbindung hakt,
   alte Verbindung, Host kannte den Gast kurz nicht, Spielstand lud gerade), sah der Spieler für seinen zweiten
   Helden nie die Auswahl und alle anderen hingen ewig im Waiting-Overlay.
   1) Ein eigener Held, dessen 'ready' schon unterwegs ist, blockiert nicht mehr: die Auswahl des nächsten offenen
      eigenen Helden kommt sofort.
   2) Sicherheitsnetz: unbestätigtes 'ready' wird alle 2,5 s erneut geschickt, bis der Host es bestätigt hat.
      Der Host trägt es in sein Protokoll ein (wie jede Aktion) – alle Spieler bekommen dieselbe Entscheidung.
      Doppelte/verspätete Meldungen tragen den Nach-Kampf-Schlüssel (Raum + Art) und werden sonst ignoriert. */
const postKey = id => { const p = S.post && S.post[id]; return p ? (S.room || 0) + ':' + p.kind + ':' + (p.caravan ? 1 : 0) : ''; };
{ const _ex = execute; execute = async function(a){
    if(a && a.t === 'ready' && a.pk && a.pk !== postKey(a.h)) return;          // verspätete Meldung aus einem früheren Nach-Kampf
    return _ex.apply(this, arguments); }; }
{ const _dp = dispatch; dispatch = function(a){
    if(a && a.t === 'ready' && a.h && !a.pk && S.phase === 'post'){ a.pk = postKey(a.h); const p = S.post[a.h]; if(p){ p.readySent = true; p._rsAt = Date.now(); } }
    return _dp.apply(this, arguments); }; }
const postOpen = x => { const p = S.post && S.post[x]; return !!(p && !p.ready && !p.readySent); };
{ const _pf = postFlow; postFlow = function(){
    try {
      if(!PREVIEW && S.phase === 'post' && S.post && !document.querySelector('body > .gxl.gxup')){
        const me = (S.party || []).filter(x => mine(x) && S.post[x] && !S.post[x].ready);
        const cur = S.postPick && me.includes(S.postPick) ? S.postPick : me[0];
        if(cur && !postOpen(cur)){
          const next = me.find(postOpen);
          if(next) S.postPick = next;                                          // nächster eigener Held wählt sofort
          else if(!busy() && !menuOpen()){                                     // alle eigenen fertig: warten (Meldung läuft)
            S.uiHero = null; hideAllScreens(); roomScreen.classList.remove('show');
            const open = (S.party || []).filter(x => S.post[x] && !S.post[x].ready && !mine(x));
            return showOverlay(`<h1>Waiting…</h1><p>${open.length ? `${waitNames(open)} ${waitVerb()} not done yet.` : 'Syncing with your teammates…'}</p><div class="spinner"></div>`, null);
          }
        }
      }
    } catch(e){ console.error(e); }
    return _pf.apply(this, arguments);
}; }
setInterval(() => { try {
  if(PREVIEW || FASTFWD || (typeof C3SV !== 'undefined' && C3SV.resuming) || S.phase !== 'post' || !S.post) return;
  if(S.mode === 'guest' && NET.lateJoin) return;
  for(const x of S.party || []){ const p = S.post[x];
    if(!mine(x) || !p || p.ready || !p.readySent) continue;
    if(!p._rsAt){ p._rsAt = Date.now(); continue; }
    if(Date.now() - p._rsAt < 2500) continue;
    p._rsAt = Date.now(); alog('coop: ready for ' + x + ' not confirmed, sending again');
    dispatch({t:'ready', h:x});
  }
} catch(e){} }, 1000);
