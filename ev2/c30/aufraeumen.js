/* 31.12.: Speicher bleibt klein (Nutzer: 3,6 GB nach 45 Minuten, Bildrate fiel mit).
   Im Kampf entstehen rund 70 MB Abfall je Sekunde (Stile, Verschiebungen, weggeworfene Karten und Figuren). Chrome/WebView2 raeumt den erst weg, wenn der Speicher um ein Vielfaches gewachsen ist.
   (1) Im Programm setzt ui/web.gd deshalb --incremental-marking-hard-trigger: Der Browser raeumt alle paar Sekunden nebenher auf, 5 bis 8 ms.
   (2) Dabei bleibt aber Leerraum zurueck: Jeder Durchgang laesst verstreute Reste liegen, der reservierte Platz waechst um 1 bis 5 MB (nach 40 Raeumen 870 MB fuer 100 MB Inhalt). Den gibt nur ein Durchgang
   im Stillstand zurueck (gc(), 0,1 bis 0,25 s). Der laeuft einmal je Raum genau beim Bildwechsel zur Wegwahl (enterMap), bevor sich dort etwas bewegt.
   Ersatz, falls das ausfiel: auf der Wegwahl oder nach 150 s auf Belohnung und Laden, wenn die Maus ruht. Nie im Kampf.
   Ohne die Schalter (Spiel im normalen Browser) bleibt der Ersatzweg: ein Speicherwunsch von 8 GB, der nie beschrieben und sofort zurueckgegeben wird, loest eine volle Muellabfuhr aus. Messung: tools/leck/win.py */
{ const LANG = 45e3, RUHE = 2500, RAUM = 2e4, log = [], selbst = typeof gc === 'function'; let raum = null, phase = null, seit = 0, wartet = false, zuletzt = performance.now(), regung = 0;
  const putz = async () => { const t = zuletzt = performance.now(); wartet = false; try { if(selbst) await gc({type:'major', execution:'async'}); else { const b = new ArrayBuffer(2 ** 33); if(b.transfer) b.transfer(0); } } catch(e){} log.push((phase || '') + ' ' + Math.round(performance.now() - t)); if(log.length > 40) log.shift(); };
  const ruhig = () => { try { return !busy() && !qRunning && !Q.length && !DRAG.active; } catch(e){ return true; } };
  if(!window.__SIM){ for(const e of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { regung = performance.now(); }, {passive:true, capture:true});
    if(selbst && typeof enterMap === 'function'){ const _em = enterMap; enterMap = function(){ const r = _em.apply(this, arguments); if(performance.now() - zuletzt > LANG){ phase = S.phase; putz(); } return r; }; }
    setInterval(() => { if(typeof S === 'undefined' || !S) return; const n = performance.now(), t = n - zuletzt; if(S.phase !== phase){ phase = S.phase; seit = n; } if(S.room !== raum){ raum = S.room; wartet = true; try { shRein(); } catch(e){} }
      if(selbst){ const da = n - seit; if(t > LANG && (document.hidden || n - regung > 300 && ruhig() && (phase === 'map' && da > 500 || phase === 'post' && da > 1500 && t > 15e4))) putz(); return; }
      if(wartet && t > RAUM && ruhig() || t > LANG && (document.hidden || ruhig() && n - regung > RUHE) || t > 12e4) putz(); }, 250); }
  window.AUFR = {putz, log, selbst}; }
/* 31.12.: Die Zeitleiste des Browsers haelt jede Skript-Animation fest, auch laengst fertige, und damit ihr Element samt Karte oder Figur: nach 45 s lagen 14.000 abgehaengte Elemente herum,
   die das laufende Aufraeumen nicht freigab (nur ein Aufraeumen im Stillstand). Darum hier alle 2 s fertige Animationen von ihrem Element loesen (effect = null):
   - fertig und ohne bleibende Wirkung (fill none/backwards): sofort, sie zeigen nichts mehr
   - Element seit 8 s nicht mehr im Bild und die Animation fertig, endlos oder angehalten: ebenso. Die Wirkung bleibt am Element vermerkt (WeakMap: lebt nur mit ihm) und kommt zurueck, wenn es wieder eingehaengt wird
   Laufende mit Ende bleiben unberuehrt, ihr onfinish/finished kommt wie immer. Kosten: unter 1 ms je Durchgang. */
if(!window.__SIM){ const a0 = Element.prototype.animate, W = new WeakMap(), Z = AUFR.zahl = {gesamt:0, fertig:0, ab:0, wieder:0, offen:0, weg:0}; let L = [], R = [];
  Element.prototype.animate = function(k, o){ const a = a0.apply(this, arguments), g = o && typeof o === 'object'; if(a) L.push({a, e:this, bleibt:g && (o.fill === 'both' || o.fill === 'forwards'), endlos:g && o.iterations === Infinity, z:0}); Z.gesamt++; return a; };
  const zurueck = e => { const w = W.get(e); if(!w) return; W.delete(e); for(const q of w) if(!q.a.effect){ q.a.effect = q.f; if(q.a._tkp){ q.a._tkp = 0; q.a.play(); } q.z = 0; q.f = null; q.e = e; L.push(q); Z.wieder++; } };
  AUFR.heil = r => { zurueck(r); for(const e of r.getElementsByTagName('*')) zurueck(e); };
  setInterval(() => { const N = []; for(const q of L){ const a = q.a; if(!a.effect) continue; const p = a.playState, aus = p === 'finished' || p === 'idle', los = !q.e.isConnected;
      if(!(aus && !q.bleibt || los && (aus || q.endlos || p === 'paused'))) q.z = 0; else if(++q.z > (los ? 4 : 1)){ if(los){ if(q.bleibt) a._bl = 1; const e = q.e, w = W.get(e); q.f = a.effect; q.e = null; if(w) w.push(q); else { W.set(e, [q]); R.push(new WeakRef(e)); } Z.ab++; } else Z.fertig++; a.effect = null; continue; }
      N.push(q); } L = N; Z.offen = L.length;
    R = R.filter(r => { const e = r.deref(); if(!e || !W.has(e)) return false; if(!e.isConnected) return true; zurueck(e); return false; }); Z.weg = R.length; }, 2000); }
