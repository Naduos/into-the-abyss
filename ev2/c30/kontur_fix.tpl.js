/* 22.12.: Umrisslinien, die von einer Schattenflaeche halb uebermalt waren, werden danach noch einmal gezogen. Erzeugt von tools/kontur_fix.py, nicht von Hand aendern (Vorlage: kontur_fix.tpl.js).
   Eintrag: Bild -> [Abstand Form/Schatten in der Reihenfolge, Pruefsumme beider Pfade]; aendert sich das Paar, passiert nichts. */
const KONTUR_TAB = /*TAB*/{};
const konturH = (a, b) => { let h = 7; for(const c of a + '|' + b) h = (h * 31 + c.charCodeAt(0)) % 65521; return h; };
const konturFix = (k, s) => { const T = KONTUR_TAB[k]; if(!T || typeof s !== 'string') return s; const E = [], re = /<(?:path|polygon|rect|ellipse|circle)\b[^>]*>(?:\s*<\/(?:path|polygon|rect|ellipse|circle)>)?/g; let m; while((m = re.exec(s))) E.push([m[0], m.index + m[0].length]);
  const g = t => (/ (?:d|points)="([^"]*)"/.exec(t) || [])[1] || ''; let o = '', at = 0;
  const D = {}; for(const [d, h] of T) (D[d] = D[d] || new Set()).add(h); const G = E.map(e => g(e[0]));
  for(let j = 1; j < E.length; j++){ let A = null; for(const d in D) if(j - d >= 0 && !A && G[j] + G[j - d] && D[d].has(konturH(G[j - d], G[j]))) A = E[j - d]; const B = E[j]; if(!A || B[1] < at || (E[j + 1] && G[j + 1] === g(A[0]) && /fill="none"/.test(E[j + 1][0])) || /[^/]>$/.test(B[0]) && !/<\//.test(B[0])) continue;
    o += s.slice(at, B[1]) + A[0].replace(/ (?:fill|id|clip-path|filter|opacity|fill-opacity)="[^"]*"/g, '').replace(/^<(\w+)/, '<$1 fill="none"').replace(/([^/])>(?:\s*<\/\w+>)?$/, '$1/>'); at = B[1]; }
  return o + s.slice(at); };
{ const wrapT = (T, pre) => { for(const k0 in T){ const k = pre + k0; if(!KONTUR_TAB[k]) continue; const f = T[k0]; let a = null, b = null; const fix = s => s === a ? b : (a = s, b = konturFix(k, s)); if(typeof f === 'function') T[k0] = function(){ return fix(f.apply(this, arguments)); }; else if(typeof f === 'string') T[k0] = fix(f); } };
  wrapT(EVI, 'EVI_'); if(typeof EVBG !== 'undefined') wrapT(EVBG, 'EVBG_'); if(typeof ARMORY_ART !== 'undefined') wrapT(ARMORY_ART, 'ARMORY_ART_'); if(typeof BVIC !== 'undefined') wrapT(BVIC, 'BVIC_'); }
if(typeof BIOME_VARS !== 'undefined') for(const b in BIOME_VARS) for(const v of BIOME_VARS[b]){ const f = v.bg; v.bg = () => konturFix(v.id, f()); }
for(const k of ['citram', 'deep']) if(typeof BIOME_BG !== 'undefined' && BIOME_BG[k]){ const f = BIOME_BG[k]; BIOME_BG[k] = () => konturFix(k, f()); }
/* Karten: Bild steht in CARD_ART, SVG.card_<key> und CARDS[key].art; die Bildmodule setzen es beim Laden mehrfach (load, 0 ms, 60 ms), deshalb hier jeweils danach */
const konturCards = () => { for(const k in KONTUR_TAB){ const d = CARDS[k]; if(!d) continue; if(typeof CARD_ART[k] === 'string') CARD_ART[k] = konturFix(k, CARD_ART[k]); if(typeof SVG['card_' + k] === 'string') SVG['card_' + k] = konturFix(k, SVG['card_' + k]);
  const f = d.art; if(typeof f === 'function' && !f._kf){ d.art = function(){ return konturFix(k, f.apply(this, arguments)); }; d.art._kf = 1; } } };
konturCards();
if(typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => { konturCards(); setTimeout(konturCards, 5); setTimeout(konturCards, 90); });
