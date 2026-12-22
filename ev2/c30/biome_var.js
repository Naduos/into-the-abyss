/* ===== BIOME VAR (22.12.): mehrere Kampfhintergruende je Biom =====
   BIOME_VARS[biom] = [{id, name, bg: () => svgInhalt (viewBox 0 0 1280 470), floor: 'bf-...', boss: true|false}, ...]
   Je Kampf wird eine Variante aus Run-Seed, Biom und Kampfnummer (S.fight) berechnet: im Koop bei allen gleich, nach dem Neuladen gleich,
   verbraucht keine Spiel-Zufallszahlen und steht nicht im stateHash. Zwei Kaempfe hintereinander im selben Biom zeigen nie dieselbe Variante.
   boss:false = in Bosskaempfen nicht waehlen (z. B. wenn der Boss Teile des Standardbilds umfaerbt). Ohne Eintrag gilt BIOME_BG wie bisher.
   Die Umhuellungen fuer Tram (citram) und Endboss (deep) greifen weiter innen und gewinnen immer.
   Test: window.__bgForce = 'id'; setBiomeBg(S.biome);  (null = wieder normal) */
const BIOME_VARS = {};
const bgvHash = t => { let x = 2166136261; for(let i = 0; i < t.length; i++){ x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d); x ^= x >>> 12; x = Math.imul(x, 0x297a2d39); return (x ^ (x >>> 15)) >>> 0; };
/* Kette ueber alle Kampfnummern: jeder Schritt waehlt nur unter den anderen Varianten */
function bgvPick(biome, seed, fight, boss){
  const L = BIOME_VARS[biome]; if(!L || !L.length) return null;
  const n = L.length, r = f => bgvHash(`${seed}|${biome}|${f}`), F = Math.max(1, fight | 0);
  let cur = r(0) % n, prev = -1;
  for(let f = 1; f <= F && n > 1; f++){ prev = cur; cur = (prev + 1 + r(f) % (n - 1)) % n; }
  if(boss && L[cur].boss === false){ const ok = L.map((v, i) => i).filter(i => L[i].boss !== false), o2 = ok.filter(i => i !== prev), p = o2.length ? o2 : ok; if(!p.length) return null; cur = p[r('boss' + F) % p.length]; }
  return L[cur];
}
function bgvFor(biome){
  const L = BIOME_VARS[biome]; if(!L) return null;
  const f = window.__bgForce && L.find(v => v.id === window.__bgForce); if(f) return f;
  if(!S.runActive) return null;
  /* Biom-Intro bestaetigt, Kampf noch nicht gestartet: schon die Variante des naechsten Kampfs zeigen (kein Umspringen) */
  const next = S.phase === 'biome' ? 1 : 0;
  return bgvPick(biome, S.bgSeed || 1, (S.fight || 0) + next, !next && S.fightKind === 'boss');
}
{ const _sr = startRun; startRun = function(a){ S.bgSeed = ((a && a.seed) >>> 0) || 1; return _sr.apply(this, arguments); }; }
{ const _sb = setBiomeBg;
  setBiomeBg = function(key){
    let v = null; try { v = bgvFor(key); } catch(x){}
    const w = document.getElementById('wall'), f = document.getElementById('floor');
    if(!w) return _sb.apply(this, arguments);
    const id = v ? v.id : '';
    if((w.dataset.bgvar || '') !== id && w.dataset.biome === key) w.dataset.biome = '';   // gleiche Biom-Kennung, andere Variante: neu zeichnen
    if(f) for(const L of Object.values(BIOME_VARS)) for(const o of L) if(o.floor) f.classList.remove(o.floor);
    const b0 = BIOME_BG[key], f0 = BIOME_FLOOR[key]; let r;
    try { if(v){ BIOME_BG[key] = v.bg; BIOME_FLOOR[key] = v.floor || f0; } r = _sb.apply(this, arguments); }
    finally { if(v){ BIOME_BG[key] = b0; BIOME_FLOOR[key] = f0; } }
    const own = w.dataset.biome === key;   // false bei Tram/Endboss
    w.dataset.bgvar = own ? id : '';
    const fl = own && ((v && v.floor) || f0); if(f && fl) f.classList.add(fl);
    return r;
  };
}
