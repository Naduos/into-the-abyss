/* ===== Soulforger-Edelsteine entfernt (09.12.): Kinship (giftgem) und Masterwork (mastergem) =====
   Die Definitionen sind aus GEM_TYPES/Wirkung/Text/Bild gestrichen (specgems.py, gemart.js, gemtext.js). Spielstaende und Schnappschuesse (Raum-Schnappschuss,
   Gast-Rueckkehr, Neu-Synchronisieren) koennen solche Edelsteine noch enthalten: beim Wiederherstellen (c3SnapDec) wird jeder davon durch einen
   Potent Value (damage) GLEICHER Stufe ersetzt (gleiche id, gleicher fleeting-Wert, Sockel und Inventar bleiben). Gilt auf allen Clients gleich (koop-deterministisch). */
const SF_DEAD_GEMS = ['giftgem', 'mastergem'], SF_GEM_REPL = 'damage';
function sfSweep(root){
  let n = 0; const seen = new Set(), skip = new Set();
  try { for(const k of C3_SNAP_TABLES){ const v = (0, eval)(k); if(v && typeof v === 'object') skip.add(v); } } catch(e){}
  const walk = (v, d) => {
    if(!v || typeof v !== 'object' || d > 12 || seen.has(v) || skip.has(v) || (typeof Node !== 'undefined' && v instanceof Node)) return;
    seen.add(v);
    if(v instanceof Map){ for(const x of v.values()) walk(x, d + 1); return; }
    if(v instanceof Set){ for(const x of v) walk(x, d + 1); return; }
    if(!Array.isArray(v) && SF_DEAD_GEMS.includes(v.type) && typeof v.tier === 'number' && !v.rune){ v.type = SF_GEM_REPL; n++; }
    for(const k of Object.keys(v)) walk(v[k], d + 1);
  };
  walk(root, 0); return n;
}
{ const _d = c3SnapDec; c3SnapDec = function(x){
    const r = _d.apply(this, arguments);
    try { const n = sfSweep(r); if(n) alog(`save: ${n} removed Soulforger gem(s) replaced by Potent Value`); } catch(e){ console.error(e); }
    return r; }; }
