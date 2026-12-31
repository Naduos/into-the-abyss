/* 31.12.: Speicher bleibt klein (Nutzer: 3,6 GB nach 45 Minuten, Bildrate fiel mit).
   Im Kampf entstehen rund 70 MB Abfall je Sekunde (Stile, Verschiebungen, weggeworfene Karten und Figuren). Chrome/WebView2 raeumt den erst weg, wenn der Speicher um ein Vielfaches gewachsen ist.
   Im Programm setzt ui/web.gd deshalb --incremental-marking-hard-trigger: Der Browser raeumt alle paar Sekunden nebenher auf, 5 bis 8 ms statt 200 bis 300 ms Stillstand, und bleibt unter 1 GB.
   Das ebenfalls gesetzte gc() ist hier nur das Erkennungszeichen dafuer. Ohne die Schalter (Spiel im normalen Browser) bleibt der Ersatzweg: ein Speicherwunsch von 8 GB, der nie beschrieben und
   sofort zurueckgegeben wird, loest eine volle Muellabfuhr aus. Die haelt das Bild kurz an, darum nur beim Raumwechsel und wenn wirklich nichts passiert. Messung: tools/leck/win.py */
{ const LANG = 45e3, RUHE = 2500, RAUM = 2e4, log = [], selbst = typeof gc === 'function'; let raum = null, wartet = false, zuletzt = performance.now(), regung = 0;
  const putz = () => { const t = zuletzt = performance.now(); wartet = false; try { const b = new ArrayBuffer(2 ** 33); if(b.transfer) b.transfer(0); } catch(e){} log.push(Math.round(performance.now() - t)); if(log.length > 40) log.shift(); };
  const ruhig = () => { try { return !busy() && !qRunning && !Q.length && !DRAG.active; } catch(e){ return true; } };
  if(!window.__SIM){ if(!selbst) for(const e of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { regung = performance.now(); }, {passive:true, capture:true});
    setInterval(() => { if(typeof S === 'undefined' || !S) return; if(S.room !== raum){ raum = S.room; wartet = true; try { shRein(); } catch(e){} } if(selbst) return; const n = performance.now(), t = n - zuletzt;
      if(wartet && t > RAUM && ruhig() || t > LANG && (document.hidden || ruhig() && n - regung > RUHE) || t > 12e4) putz(); }, 500); }
  window.AUFR = {putz, log, selbst}; }
