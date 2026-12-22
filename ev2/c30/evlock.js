/* ===== 13.12. (Nutzer-Bug Oasis "So far: Prayer, Forage, Forage"): pro Klick genau eine Event-Aktion =====
   Regel: Klick -> Aktion abhandeln (Animation, Ergebnisfenster, Kampf) -> Auswahl neu aufgebaut. Dazwischen werden weitere Klicks
   und weitere Event-Aktionen (dispatch t:'ev') verworfen. Die alte Bedienung (nobusy.py) stellte jeden Klick in die Warteschlange.
   Lokal  : Zustand 'click' (Klick auf ein bedienbares Element im Event-Bildschirm, Klick wird weitergegeben) -> 'flight' (dispatch t:'ev'
            gesendet) -> frei, sobald Warteschlange leer, kein Warten auf den Host, Bildschirm neu aufgebaut (showEvent/ev2Show) bzw. 700 ms
            vorbei, Phase/Event gewechselt oder 15 s Notbremse (kein Haenger).
   Host   : hostCommit verwirft 'ev'-Aktionen, die (a) denselben Inhalt wie eine laufende/wartende Aktion haben oder (b) dieselbe
            Schritt-Marke a.n tragen wie die zuletzt angenommene Aktion desselben Platzes im selben Event (Gast-Spam). a.n = Anzahl der
            bereits ausgefuehrten Event-Aktionen dieses Platzes (zaehlt auf allen Rechnern gleich, kein Spielzustand, kein stateHash).
   Die 0,4-s-Klicksperre beim Betreten (evoptfx.js) bleibt. */
(() => {
  const LK = {st:'idle', t:0, ev:null, rend:0, disp:false};
  const now = () => performance.now();
  const ACC = new WeakMap(), RUN = new Map();           // (ausgefuehrt je Platz steht in ev.lkN, damit Snapshots es mitnehmen)  zuletzt angenommene Marke je Platz / laufende Aktionen (Schluessel -> Anzahl)
  const slotOf = a => { try { return a && a.h && S.roles ? S.roles[a.h] : null; } catch(e){ return null; } };
  const keyOf = a => { try { const o = {...a}; delete o.n; delete o.ts; delete o.rg; return JSON.stringify(o); } catch(e){ return ''; } };
  const SEL = 'button, [role="button"], .ev2-obj, .pickable, .ar-item, .evx-fight, .evx-avote, .evx-opt, .door, .fdg, .gdon, .buddyopt, .buddyhero, .cit-gbtn';
  const inEvent = () => { try { return S.phase === 'event' && !!S.event && typeof roomScreen !== 'undefined' && roomScreen.classList.contains('show') && roomScreen.classList.contains('event'); } catch(e){ return false; } };
  const free = () => { LK.st = 'idle'; LK.ev = null; LK.disp = false; };
  function tryRelease(){
    if(LK.st === 'idle') return;
    const dt = now() - LK.t;
    try {
      if(LK.st === 'click'){ if(LK.disp || dt > LK.win) return free(); return; }                       // 'click': nichts gesendet -> Fenster laeuft ab
      if(dt > 15000 || (dt >= 400 && (S.phase !== 'event' || S.event !== LK.ev))) return free();                        // Event vorbei / anderes Event / Notbremse
      const idle = !qRunning && !Q.length && !S.waiting;
      if(idle && dt >= 400 && (LK.rend >= LK.t || dt > 700)) return free();
    } catch(e){ free(); }
  }
  setInterval(tryRelease, 40);

  /* 1. Klick-Sperre: ab dem ersten Klick auf ein bedienbares Element, bis die Aktion abgehandelt ist */
  const gate = e => {
    try {
      if(!inEvent() || !roomScreen.contains(e.target) || !e.target.closest) return;
      const el = e.target.closest(SEL);
      if(!el || el.disabled || el.classList.contains('off') || el.classList.contains('ev2-hero') || !roomScreen.contains(el)) return;
      tryRelease();
      if(LK.st !== 'idle'){ e.stopImmediatePropagation(); e.stopPropagation(); e.preventDefault(); return; }
      LK.st = 'click'; LK.t = now(); LK.ev = S.event; LK.disp = false; LK.win = el.classList.contains('pickable') ? 1300 : 0;   // Karten blenden erst aus (900 ms), dann dispatch
      if(!LK.win) setTimeout(() => { if(LK.st === 'click' && !LK.disp) free(); }, 0);                  // Knopf ohne Aktion (nur Anzeige): sofort wieder frei
    } catch(x){}
  };
  document.addEventListener('click', gate, true);

  /* 2. dispatch: pro Schritt nur eine 'ev'-Aktion; Schritt-Marke fuer den Host */
  { const _dp = dispatch; dispatch = function(a){
      try {
        if(a && a.t === 'ev' && !FASTFWD && !PREVIEW){
          tryRelease();
          if(LK.st === 'flight') return;                                                               // verworfen: Aktion laeuft noch
          const sl = slotOf(a), ev = S.event;
          if(sl && ev){ a.n = (ev.lkN || {})[sl] || 0; }
          LK.st = 'flight'; LK.t = now(); LK.ev = ev; LK.disp = true;
        }
      } catch(x){}
      return _dp.apply(this, arguments); }; }

  /* 3. Ausfuehrung: zaehlen (auf allen Rechnern gleich) und laufende Aktionen merken */
  { const _ea = eventAction; eventAction = async function(a){
      let k = null;
      try { const ev = S.event, sl = slotOf(a); if(ev && sl && a.t === 'ev'){ const m = ev.lkN || (ev.lkN = {}); m[sl] = (m[sl] || 0) + 1; } k = keyOf(a); RUN.set(k, (RUN.get(k) || 0) + 1); } catch(x){}
      try { return await _ea.apply(this, arguments); }
      finally { if(k != null){ const c = (RUN.get(k) || 1) - 1; if(c > 0) RUN.set(k, c); else RUN.delete(k); } } }; }

  /* 4. Host: Doppelaktionen verwerfen (Gast-Spam, doppelt gesendete Aktion) */
  { const _hc = hostCommit; hostCommit = function(a){
      try {
        if(a && a.t === 'ev' && S.phase === 'event' && S.event){
          const k = keyOf(a), sl = slotOf(a), ev = S.event;
          if(RUN.has(k) || Q.some(q => q && q.t === 'ev' && keyOf(q) === k)){ console.warn('Event: doppelte Aktion verworfen', k); return; }
          if(sl && a.n != null){ let r = ACC.get(ev); if(!r) ACC.set(ev, r = {});
            if(r[sl] === a.n){ console.warn('Event: Aktion mit alter Schritt-Marke verworfen', k); return; }
            r[sl] = a.n; }
        }
      } catch(x){}
      return _hc.apply(this, arguments); }; }

  /* 5. "Bildschirm neu aufgebaut" */
  { const _se = showEvent; showEvent = function(){ const r = _se.apply(this, arguments); LK.rend = now(); return r; }; }
  { const _s2 = ev2Show; ev2Show = function(){ const r = _s2.apply(this, arguments); LK.rend = now(); return r; }; }

  /* 6. Mitspieler geht (assign), waehrend auf ihn gewartet wird: offene Bestaetigungen neu einholen, sonst wartet das Spiel ewig auf den leeren Platz.
     Laeuft auf allen Rechnern und beim Nachspielen eines Spielstands gleich. */
  { const _ex = execute; execute = async function(a){ const r = await _ex.apply(this, arguments);
      if(a && a.t === 'assign') try {
        S.biomeOk = {}; S.deeperVote = {}; S.mapVote = {}; if(S.event) S.event.leaveOk = {}; if(S.fin && S.fin.ready) S.fin.ready = {};
        if(!PREVIEW){ if(!FASTFWD) refreshUI(); if(S.mfx && S.mfx.rf) mfxRfRender(); }   // Reforge-Fenster auch beim Nachspielen, danach zeichnet es niemand mehr neu
      } catch(x){ console.error('assign', x); }
      return r; }; }

  window.EVLK = {LK, free, tryRelease, state:() => LK.st};
})();
