/* 10.12.: (+ Strings des Grand Marionettist) Gegner-Markierungen auf Helden, deren Tooltip "Cleansable" sagt (Bloodroot der Bloodbloom Queen, Quarry der Poacher,
   Prey der Wolfsrudel). Vorher kannten nur sgCleanse (Singer) und krCleanse (nur 1 Stapel weg) diese Schluessel:
   m2Cleanse/m2CleanseAll (Astral Remedy, Cleansing Ray, Verdant Grace ...) und HERO_DEBUFFS-Wege (cleanseN, cleanseSelf,
   rfCleanse1) gingen an ihnen vorbei. Jetzt entfernt jeder Cleanse-Weg die Markierung ganz (nicht nur 1 Zug). */
const FOE_CLEANSE = ['bloodroot', 'quarry', 'prey', 'strings', 'ice', 'mark', 'owed', 'dream', 'hShut'];   // ice..hShut: Echo-Debuffs auf Helden (herodebuffs.js)   // strings: Grand Marionettist (Tooltip: Cleanse cuts all Strings)
// 10.12. (Cleanse-Matrix): normale Helden-Debuffs, die in den Listen HERO_DEBUFFS/M2_DEBUFF_KEYS fehlten (Astral Remedy, Cleansing Ray, Ice Bath,
// Wobbly Fortress, Gaia's Embrace, Rift Sanctuary liessen Bleed, Rust und Spotted stehen; Hauled = reiner Positionsmarker, endet selbst, bewusst nicht cleansebar)
// Spotted (Grimhorn) sagt jetzt "Cleansable" -> auch bei Stapel-Cleanse ganz entfernen (WHOLE); in M2_DEBUFF_KEYS bleibt es draussen (Debuff-Block unveraendert)
const CLEANSE_MORE = ['bleed', 'rust'], WHOLE = FOE_CLEANSE.concat(['spotted']);
const foeMarks = (u, all) => (u && u.status) ? (all ? WHOLE.concat(CLEANSE_MORE) : WHOLE).filter(k => (u.status[k] || 0) > 0) : [];
function foeDrop(u, n){
  let k = 0; if(!u || !u.status) return 0;
  for(const key of foeMarks(u, true)){ if(k >= n) break; delete u.status[key]; k++; }
  if(k && !PREVIEW){ try { updateUnit(u); } catch(e){} }
  return k;
}
// Die Status-Helfer (ST in elites2/eventfoes2) setzen locked:true (gedacht fuer Gegner-Mechaniken). Auf Helden heisst das nur:
// Warding (gmIsDebuff) wehrt sie nicht ab. Cleansable-Markierungen sind normale Debuffs -> locked aus.
for(const k of FOE_CLEANSE) if(STATUS[k]) STATUS[k].locked = false;
// Remove-N / Cleanse-all der m2-Karten (Celestial, Druide, Verdant Grace ...)
for(const k of FOE_CLEANSE) if(!M2_DEBUFF_KEYS.includes(k)) M2_DEBUFF_KEYS.push(k);
// Stapel-Cleanse (krCleanse, Holy Recovery cleanseTgt): Markierung mit Dauer ganz entfernen statt 1 Zug abziehen
const foeSnap = () => heroList().map(u => [u, Object.fromEntries(foeMarks(u).map(k => [k, u.status[k]]))]);
const foeWhole = snap => { for(const [u, m] of snap) for(const k in m){ const v = u.status[k] || 0; if(v > 0 && v < m[k]){ delete u.status[k]; if(!PREVIEW){ try { updateUnit(u); } catch(e){} } } } };
{ const _kc = krCleanse; krCleanse = function(h, n){ const sn = foeSnap(); const r = _kc.apply(this, arguments); try { foeWhole(sn); } catch(e){} return r; }; }
{ const _pp = plPost; plPost = async function(h, c, s, d, K){ const sn = s && s.kx && s.kx.cleanseTgt ? foeSnap() : null; const r = await _pp.apply(this, arguments); try { if(sn) foeWhole(sn); } catch(e){} return r; }; }
// HERO_DEBUFFS-Wege der Basiskarten: cleanseN (Ice Bath ...) und cleanseSelf (Wobbly Fortress ...) laufen vor/in brawlerEffects
{ const _be = brawlerEffects; brawlerEffects = async function(h, c, s, target){
  const cnt = () => HERO_DEBUFFS.filter(([k]) => h && h.status && h.status[k] > 0).length;
  const pre = s && s.cleanseN ? cnt() : 0;
  const r = await _be.apply(this, arguments);
  try { if(h && s && !h.dead){ if(s.cleanseSelf) foeDrop(h, 99); if(s.cleanseN) foeDrop(h, s.cleanseN - Math.max(0, pre - cnt())); } } catch(e){}
  return r; }; }

// Remove-N / Cleanse-all der m2-Karten: danach die fehlenden Debuffs (m2StatusIn/Debuff-Block bleibt unveraendert, deshalb nicht in M2_DEBUFF_KEYS)
{ const _mc = m2Cleanse; m2Cleanse = function(t, n){ let k = _mc.apply(this, arguments);
  try { if(t && t.hero && k < n){ const x = foeDrop(t, n - k); if(x && !k && !PREVIEW) floatText(t, 'Cleansed', 'heal-f'); k += x; } } catch(e){}
  return k; }; }
{ const _ma = m2CleanseAll; m2CleanseAll = function(t){ let k = _ma.apply(this, arguments);
  try { if(t && t.hero){ const x = foeDrop(t, 99); if(x && !k && !PREVIEW) floatText(t, 'Cleansed', 'heal-f'); k += x; } } catch(e){}
  return k; }; }
// (rfCleanse1 selbst steht in rift_cards.js und ruft foeDrop; ein Umhuellen hier waere wirkungslos: die Funktionsdeklaration setzt sich spaeter wieder drueber)
// Tooltips auf Helden: feste Gegner-Debuffs (STATUS.locked) sagen "Unremovable" (statusHTML haengt es nur bei Gegnern an); Spotted sagt "Cleansable"
for(const k of Object.keys(STATUS)){ const d = STATUS[k];
  if(d && d.locked && DEBUFF_SET.has(k) && typeof d.tip === 'function' && !d._ulTip){ const _t = d.tip; d._ulTip = 1;
    d.tip = function(n, u){ const t = _t.apply(this, arguments); return (u && u.hero && !/Unremovable\.$/.test(String(t))) ? t + ' Unremovable.' : t; }; } }
if(STATUS.spotted && typeof STATUS.spotted.tip === 'function'){ const _t = STATUS.spotted.tip; STATUS.spotted.tip = function(){ const t = String(_t.apply(this, arguments)); return /Cleansable\.$/.test(t) ? t : t + ' Cleansable.'; }; }
