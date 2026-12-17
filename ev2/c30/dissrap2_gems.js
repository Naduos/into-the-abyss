/* ===== Diss Rapper: Edelstein-Regeln der 8 neuen Karten (17.12.), geladen NACH gem_lines.js =====
   Werte-Listen (gem_vals.js): Pro-Stapel-Werte (Rap Sheet, Exposed, Clean Version) wachsen mit Blood Pact/Opener/Gamble, nie mit Value; Limits (max 10 / 300 / 400) bleiben fest.
   Ziel-/Stapelzahlen von Shots Fired bleiben fest (GMV_BUFF_NO). Nie ein Edelstein ohne Wirkung: Erlaubt-Liste je Karte + Pruefung "aendert stats()/Text". */
try {
  GMV_NAMES.dmg.push('drRapPer', 'drExpPer');
  GMV_NAMES.heal.push('drCleanVer');
  GMV_NAMES.buff.push('drCrewWard', 'drHypeCh');
  ['drRapPer', 'drExpPer', 'drCleanVer'].forEach(k => GMV_PER.add(k));
  GMV_BUFF_NO.push('drShots');
  try { GM4_BUFF_NO.add ? GM4_BUFF_NO.add('drShots') : GM4_BUFF_NO.push('drShots'); } catch(e){}
  GMV_C = null; try { gmvShareGm4(GM4_B, GM4_D); } catch(e){}
} catch(e){ console.error('dissrap2 gems', e); }
const DR_GEM_ANY = ['protection', 'knowledge', 'cuts', 'infinite', 'energy', 'haste', 'retaingem', 'foilgem', 'hypegem', 'finalegem', 'wardinggem', 'secondwindgem', 'stoneskingem'];
const DR_PCT = ['bloodpactgem', 'openergem', 'gamblegem'];
const DR_GEM_OK = {
  drcleanver: [...DR_PCT, 'echogem'],
  drtriple:   ['poison', 'burn', 'ice', 'malicegem', 'resonancegem', 'radius', 'echogem', ...DR_PCT],
  drshots:    ['overturegem'],
  drroyal:    ['overturegem', 'bolstergem', 'resonancegem', ...DR_PCT],
  drrapsheet: ['damage', 'lightning', 'vampire', 'poison', 'burn', 'ice', 'radius', 'flurrygem', ...DR_PCT],
  drcrewlove: ['bolstergem', 'resonancegem', 'echogem', ...DR_PCT],
  drexposed:  ['damage', 'lightning', 'vampire', 'poison', 'burn', 'ice', 'radius', ...DR_PCT],
  drhypeman:  ['overturegem', 'bolstergem', 'resonancegem', ...DR_PCT],
};
const DR_MUST_CHANGE = new Set(['damage', 'protection', 'knowledge', 'energy', 'radius', 'poison', 'burn', 'ice', 'lightning', 'vampire', 'cuts', 'bloodpactgem', 'openergem', 'gamblegem', 'bolstergem', 'malicegem', 'resonancegem', 'flurrygem', 'hypegem']);
{ let busy = false; const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    try {
      const d = c && CARDS[c.key]; if(!d || !d.dr || !g || g.rune || busy) return r;
      if(r) return r;
      if(GEM_TYPES[g.type] && GEM_TYPES[g.type].spec) return r;
      if(!DR_GEM_ANY.includes(g.type) && !DR_GEM_OK[c.key].includes(g.type)) return 'No effect on this card';
      if(c.key === 'drexposed' && g.type === 'cuts') return 'No effect on this card';   // 2. Durchgang findet nichts mehr zu entfernen
      if(g.type === 'hypegem' || !DR_MUST_CHANGE.has(g.type)) return r;
      busy = true;
      const rep = (k, v) => k[0] === '_' || k === 'gemX2' ? undefined : v;
      const a = {...c, gems:[...(c.gems || [])]}, b = {...c, gems:[...(c.gems || []), {id:-1, type:g.type, tier:g.tier, fleeting:g.fleeting}]};
      if(JSON.stringify(stats(a), rep) === JSON.stringify(stats(b), rep) && cardDesc(a) === cardDesc(b)) return 'No effect on this card';
    } catch(e){ console.error(e); } finally { busy = false; }
    return r; }; }
/* Rap Sheet / Exposed: Blood Pact, Opener und Gamble heben nur die Stapel-Werte, nicht das Grund-dmg 1 (sonst +1 Schaden ohne Wert) */
{ let busy = false; const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    if(busy || !c || (c.key !== 'drrapsheet' && c.key !== 'drexposed') || !(c.gems || []).some(g => g && DR_PCT.includes(g.type))) return s;
    busy = true;
    try { const s0 = _st.call(this, {...c, gems:c.gems.filter(g => !(g && DR_PCT.includes(g.type)))}); s.dmg = s0.dmg; } catch(e){ console.error(e); } finally { busy = false; }
    return s; }; }
