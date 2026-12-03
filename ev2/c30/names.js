/* === 01.12.: Keine zwei Karten mit gleichem Namen – die neuere/andere wird umbenannt === */
Object.entries({c3_feint:'False Opening', gquickjab:'Trident Jab', gshieldbash:'Shield Slam', ko_focus:'Stare Down', sgtempo:'Upbeat',
  eoverclock:'Mana Surge', sggrandfinale:'Final Bow', sglullaby:'Cradle Song'}).forEach(([k, n]) => { if(CARDS[k]) CARDS[k].name = n; });
/* Prüfung beim Laden: doppelte Kartennamen (Auswahl-Karten derselben Karte, z. B. Elemental Cataclysm, ausgenommen) */
{ const m = {}; for(const k in CARDS){ const d = CARDS[k]; if(/^ecata_|^sgmel_/.test(k)) continue; (m[d.name] = m[d.name] || []).push(k); }
  const dup = Object.entries(m).filter(([n, a]) => a.length > 1); if(dup.length) console.warn('DOPPELTE KARTENNAMEN', JSON.stringify(dup)); window.C3_DUP_NAMES = dup; }
/* === 03.12.: Überklasse „Knight“ heißt im Spiel „Warrior“ (nur Anzeige; Key/ID `knight` bleibt) === */
if(typeof HEROES !== 'undefined' && HEROES.knight) HEROES.knight.name = 'Warrior';
