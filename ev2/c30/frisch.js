/* 31.12.: Frischer Speicher durch Neuladen der Seite (Nutzer: es darf kein Speicherwachstum mehr geben).
   Der Browser raeumt weggeworfene Seitenteile zwar auf, verschiebt aber nie etwas: Ein einzelner Rest haelt eine ganze Speicherseite fest. Nach einer Stunde waren 970 MB reserviert fuer 120 MB Inhalt, und selbst bei
   geleerter Seite gab er davon nichts zurueck. Nur ein Neuladen tut das (gemessen: 1.647 auf 818 MB, Seitenspeicher 702 auf 176 MB). Darum laedt sich die Seite neu, wo ohnehin ein Bildwechsel ist:
   (1) nach einem Run beim Weg ins Hauptmenue oder zur neuen Heldenwahl, wenn die Seite aelter als 10 Minuten ist
   (2) im Solo-Run auf der ersten Wegwahl nach einem Biomwechsel (Raum 10, 20, 30), wenn sie aelter als 15 Minuten ist: speichern, neu laden, ueber den normalen Spielstand weiter. Vorher wird geprueft, dass der
       Spielstand genau diesen Moment enthaelt, sonst geht es ohne Neuladen weiter
   Alles hinter einer dunklen Decke. Nie im Koop (Verbindung), nie im Kampf, nur im Programm (gc vorhanden). Schalter fuer Tests: FRISCH.an, FRISCH.ab, FRISCH.abRun. Test: tests/frisch_t.py */
{ const K = 'abyssFrisch', W = ms => new Promise(r => setTimeout(r, ms)), FR = window.FRISCH = {an:typeof gc === 'function' && !window.__SIM, ab:6e5, abRun:9e5, lief:false, laeuft:false, netz:0, log:[], fertig:null, immer:false, ...(window.FR_TEST || {})};
  const merk = t => { FR.log.push(t); try { alog('fresh page: ' + t); } catch(e){} };
  if(FR.an && window.fetch){ const f0 = window.fetch, z = () => { FR.netz--; }; window.fetch = function(){ const p = f0.apply(this, arguments); FR.netz++; p.then(z, z); return p; }; }   /* laufende Meldungen (Bestenliste) erst ankommen lassen */
  const decke = (ms = 220) => { let d = document.getElementById('frDecke'); if(!d){ d = document.createElement('div'); d.id = 'frDecke'; d.style.cssText = `position:fixed;inset:0;z-index:2147483647;background:#07060a;opacity:0;transition:opacity ${ms}ms linear`; document.documentElement.appendChild(d); } if(ms) d.offsetWidth; else d.style.transition = 'none'; d.style.opacity = '1'; return d; };
  const auf = () => { const d = document.getElementById('frDecke'); if(!d) return; d.offsetWidth; d.style.transition = 'opacity .45s ease-out'; d.style.opacity = '0'; d.style.pointerEvents = 'none'; setTimeout(() => d.remove(), 500); };
  const ton = () => { const A = AUDIO.state; return A && A.ctx && A.g && A.g.master ? [A.g.master.gain, A.ctx.currentTime] : null; };
  let stumm = 0; const leise = (an, s) => { clearInterval(stumm); try { const q = ton(); if(an){ if(q){ q[0].cancelScheduledValues(q[1]); q[0].setValueAtTime(q[0].value, q[1]); q[0].linearRampToValueAtTime(0, q[1] + s); } if(!s) stumm = setInterval(() => { const z = ton(); if(z){ z[0].cancelScheduledValues(z[1]); z[0].setValueAtTime(0, z[1]); } }, 30); }   /* nach dem Neuladen entsteht der Ton erst spaeter: so lange still halten */
    else if(q){ q[0].cancelScheduledValues(q[1]); q[0].setValueAtTime(0, q[1]); AUDIO.volumes(); } } catch(e){} };
  const solo = () => S.mode === 'solo' && !NET.g && !Object.keys(NET.guests || {}).length;
  const los = async o => { try { sessionStorage.setItem(K, JSON.stringify({...o, t:Date.now()})); } catch(e){ return false; } merk('reload, ' + o.ziel + ', page age ' + Math.round(performance.now() / 6e4) + ' min'); for(const f of [() => achFlush(), () => metaFlush(), () => alogSave(), () => crMarkClean()]) try { f(); } catch(e){} location.reload(); return true; };
  const faellig = ab => FR.an && !FR.laeuft && !PREVIEW && !FASTFWD && !C3SV.resuming && performance.now() > ab && solo();
  /* (1) nach dem Run */
  setInterval(() => { try { if(S.runActive) FR.lief = true; } catch(e){} }, 1000);
  const nachRun = (o, sonst) => { FR.laeuft = true; decke(); leise(1, .2); (async () => { await W(240); for(let i = 0; i < 50 && FR.netz > 0; i++) await W(50); if(!(await los(o))){ FR.laeuft = false; leise(0, .3); sonst(); auf(); } })(); };
  { const _st = showTitle; showTitle = function(msg){ const a = arguments, t = this; if(FR.lief && !S.runActive && faellig(FR.ab)) return void nachRun({ziel:'titel', msg:msg || ''}, () => _st.apply(t, a)); return _st.apply(t, a); }; }
  { const _ss = showSoloSelect; showSoloSelect = function(){ const a = arguments, t = this; if(FR.lief && !S.runActive && faellig(FR.ab)) return void nachRun({ziel:'wahl', hs:{team:HSEL.team, order:HSEL.order, slots:HSEL.slots}}, () => _ss.apply(t, a)); return _ss.apply(t, a); }; }
  /* Was der Schnappschuss auslaesst (Funktionen, Klassen): _svPrev (svfx.js) merkt nur gezeichnete Diener und entsteht neu; alles andere heisst: nicht neu laden */
  const missOk = () => { const src = {}; for(const k of Object.keys(S)) if(!C3_SNAP_SKIP.has(k)) src[k] = S[k]; FR.miss = c3SnapEnc(src).miss.filter(m => !/\._svPrev$/.test(m)); return !FR.miss.length; };
  /* (2) im Solo-Run nach dem Biomwechsel */
  const imRun = async () => { FR.laeuft = true; const raum = S.room; decke(160); let ok = false, warum = 'timeout'; const T = performance.now();
    while(performance.now() - T < 3000){ await W(40); if(!S.runActive || S.room !== raum || S.phase !== 'map'){ warum = 'moved on'; break; } if(!c3SnapIdle() || C3SV.snapRoom !== raum || !C3SV.snap) continue;
      c3SaveNow(); const sv = c3SaveRead(); warum = !sv ? 'no save' : sv.v !== 2 || !sv.snap ? 'save without snapshot' : sv.snap.room !== raum || sv.snap.phase !== 'map' ? 'snapshot of ' + sv.snap.room + ' ' + sv.snap.phase : sv.snap.miss && !missOk() ? 'snapshot incomplete' : sv.acts.length ? sv.acts.length + ' actions after the snapshot: ' + sv.acts.map(a => a.t).join(',') : sv.hash !== stateHash() ? 'state differs' : !c3SaveCompat(sv) ? 'save not compatible' : ''; if(warum) continue; ok = true; break; }
    if(ok){ leise(1, .15); await W(180); if(c3SnapIdle() && S.phase === 'map' && S.room === raum && await los({ziel:'weiter', slot:C3SV.slot, raum})) return; warum = 'changed'; leise(0, .3); }
    merk('skipped in room ' + raum + ': ' + warum); FR.laeuft = false; auf(); };
  { const _em = enterMap; enterMap = function(){ const r = _em.apply(this, arguments); try { if(S.phase === 'map' && S.room > 0 && (FR.immer || S.room % BIOME_ROOMS === 0) && FR.raum !== S.room && S.runActive && faellig(FR.abRun) && !(window.TUTG && TUTG.on)){ FR.raum = S.room; imRun(); } } catch(e){ console.error('frisch', e); } return r; }; }
  /* nach dem Neuladen */
  let o = null; try { o = JSON.parse(sessionStorage.getItem(K) || 'null'); sessionStorage.removeItem(K); } catch(e){}
  if(o && FR.an && Date.now() - o.t < 6e4){ FR.laeuft = true; FR.raum = o.raum; decke(0); const still = o.ziel === 'weiter'; if(still) leise(1, 0);
    FR.fertig = (async () => { const t0 = performance.now(); try { if(document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, {once:true})); await W(60);
        if(o.ziel === 'titel'){ if(o.msg) showTitle(o.msg); } else if(o.ziel === 'wahl'){ Object.assign(HSEL, o.hs || {}); showSoloSelect(); } else if(o.ziel === 'weiter'){ c3SlotUse(o.slot); C3SV.still = 1; await c3ResumeRun(); if(S.runActive && S.phase === 'map' && S.room === o.raum) merk('run goes on, room ' + S.room); else merk('run did NOT go on, phase ' + S.phase); }
      } catch(e){ console.error('frisch', e); merk('error ' + e); } C3SV.still = 0; try { await gc({type:'major', execution:'async'}); } catch(e){} await W(60); if(still) leise(0, .5); document.documentElement.classList.remove('frisch'); auf(); FR.laeuft = false; FR.ms = Math.round(performance.now()); merk('ready after ' + FR.ms + ' ms'); })(); }
  else document.documentElement.classList.remove('frisch'); }
