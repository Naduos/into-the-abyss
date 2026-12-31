/* 31.12.: Browser regelmaessig gruendlich aufraeumen lassen (Nutzer: 3,6 GB nach 45 Minuten).
   Weggeworfene Seitenelemente (Karten, Figuren, Effekte) gibt Chrome/WebView2 erst bei einer vollen Muellabfuhr frei. Im echten Spiel kam sie nur alle paar Minuten oder blieb halb wirksam:
   Der belegte Speicher wuchs auf mehrere GB, und die Bildrate fiel mit der Zahl der liegengebliebenen Elemente. Ein Speicherwunsch von 8 GB, der nie beschrieben und sofort zurueckgegeben wird,
   loest sie aus (kleinere bis 4 GB wirken nicht oder nur halb). Lehnt Windows ihn ab, raeumt der Browser davor ebenfalls auf. Das kostet ein laengeres Bild, darum nur beim Raumwechsel und wenn
   wirklich nichts passiert. Messung: tools/leck/win.py */
{ const LANG = 45e3, RUHE = 2500, RAUM = 2e4, TIEF = 24e4, log = []; let raum = null, wartet = false, zuletzt = performance.now(), regung = 0, tief = 0;
  /* Mit freigeschaltetem gc() (Programm: ui/web.gd setzt --expose-gc) die gruendlichste Stufe: gibt den Platz auch an Windows zurueck, haelt aber 0,2-0,4 s an.
     Darum nur beim Raumwechsel und hoechstens alle TIEF ms, sonst die leichte Stufe (60-90 ms). Ohne gc() der Ersatzweg ueber den Speicherwunsch. */
  const putz = async () => { const t = zuletzt = performance.now(), ganz = wartet && t - tief > TIEF; wartet = false; if(ganz) tief = t;
    try { if(typeof gc === 'function'){ await gc({type:'major', execution:'async', ...(ganz ? {flavor:'last-resort'} : {})}); } else { const b = new ArrayBuffer(2 ** 33); if(b.transfer) b.transfer(0); } } catch(e){}
    log.push((ganz ? 'tief ' : '') + Math.round(performance.now() - t)); if(log.length > 40) log.shift(); };
  const ruhig = () => { try { return !busy() && !qRunning && !Q.length && !DRAG.active; } catch(e){ return true; } };
  if(!window.__SIM){ for(const e of ['pointermove', 'pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { regung = performance.now(); }, {passive:true, capture:true});
    setInterval(() => { if(typeof S === 'undefined' || !S) return; const n = performance.now(), t = n - zuletzt; if(S.room !== raum){ raum = S.room; wartet = true; }
      if(wartet && t > RAUM && ruhig() || t > LANG && (document.hidden || ruhig() && n - regung > RUHE) || t > 12e4) putz(); }, 500); }
  window.AUFR = {putz, log}; }
