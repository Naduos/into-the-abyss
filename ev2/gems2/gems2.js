/* === Edelsteine (30.11. abends): wieder die alten Werte pro Treffer; Angriffe mit nur EINEM Treffer (auch Area/Splash) bekommen den doppelten Wert. Schwellen bleiben. === */
const gemF = v => Math.ceil(1.5 * v), gemL = v => Math.max(1, Math.floor(v / 2 + 0.5));
const GEM_PH_PATHS = ['dmg', 'poison', 'burn', 'ice', 'mark', 'dream', 'owed', 'leech', 'bonusRange', 'kx.bleed', 'kx.lo50Dmg', 'ax.gemSniper', 'ax.gemPayback'];
const gemGet = (s, p) => { const [a, b] = p.split('.'); return b ? ((s[a] || {})[b] || 0) : (s[p] || 0); };
const gemPut = (s, p, v) => { const [a, b] = p.split('.'); if(b){ s[a] = {...(s[a] || {}), [b]:v}; } else s[p] = v; };
/* Wert pro Treffer (bisher) je Edelstein-Art und Stufe; Text mit neuem Grundwert */
const GEM_PH = {
  damage:     {u:'Damage', v:t => t,                 fx:(F) => `+${F} Damage`},
  lightning:  {u:'extra damage', v:t => 2 * t - 1,         fx:(F) => `+0–${F} extra damage`},
  poison:     {u:'Poison', v:t => t,                 fx:(F) => `Apply +${F} Poison`},
  burn:       {u:'Burn', v:t => t,                 fx:(F) => `Apply +${F} Burn`},
  ice:        {u:'Ice', v:t => t - 1,             fx:(F) => `Apply +${F} Ice`},
  vampire:    {u:'HP', v:t => t - 1,             fx:(F, t, f) => `Heal ${F} HP on hit (max ${VAMPIRE_CAP * f} per card)`},
  toxingem:   {u:'Poison', v:t => t + 1,             fx:(F) => `Apply +${F} Poison`},
  bleedgem:   {u:'Bleed', v:t => 2 * (t - 1),       fx:(F) => `Apply +${F} Bleed`},
  dreamgem:   {u:'Dream', v:t => t - 1,             fx:(F) => `Apply +${F} Dream`},
  markgem:    {u:'Mark', v:t => 5 * (t - 1),       fx:(F) => `Apply +${F} Mark`},
  debtgem:    {u:'Deserves a Beating', v:t => t - 1,             fx:(F) => `+${F} Deserves a Beating`},
  glorygem:   {u:'Damage', v:t => t - 1,             fx:(F, t, f) => `+${F} Damage and +${(t - 1) * f} Block`},
  shadowgem:  {u:'Damage', v:t => t > 2 ? t - 2 : 0, fx:(F) => F ? `Card gains Assassinate, +${F} Damage` : 'Card gains Assassinate'},
  ragegem:    {u:'Damage', v:t => t === 4 ? 6 : 9,   fx:(F) => `+${F} Damage below 50% HP`},
  snipergem:  {u:'Damage', v:t => t >= 5 ? 6 : 4,    fx:(F) => `+${F} Damage against the rearmost enemy`},
  corruptgem: {u:'Damage', v:t => 2 * (t - 1),       fx:(F, t, f) => `+${(t - 1) * f} Corruption – at 100 Corruption instead +${F} Damage (or +${2 * (t - 1) * f} Block)`},
  paybackgem: {u:'Payback', v:() => 1, fx:(F) => `+${F} Payback`},
  riftgem:    {v:t => t - 1, third:true, fx:(F, t, f) => `+${(t - 1) * f} Damage per Rune in your deck`},
  depthgem:   {v:t => t - 3, third:true, fx:(F, t, f) => `+${(t - 3) * f} Damage per Depth`},
};
const GEM_RULE_TIP = "Gem bonus: applies on every hit. Attacks with only one hit (also Area and Splash) get double. Debuff gems also work on Skills that hit enemies (double on single-target Skills).";
/* ---- Debuff-Edelsteine auf Skills (02.12.) ----
   Flag GEM_TYPES[k].skillDebuff = true: der Edelstein legt einen Status auf den Gegner und darf auch auf Skills, die Gegner treffen (Einzelziel doppelt, Area einfach).
   Dort gilt wie bei Einzeltreffer-Angriffen der doppelte Wert (c3GemDouble). Area-Skills (Debuff auf ALLE Gegner): ebenfalls erlaubt, einfacher Wert pro Ziel (gemAreaSkill, GEM_TO_ALL); Skills ohne Gegnerbezug (Block, Self, Ally): abgelehnt.
   Neuer Debuff-Edelstein (z. B. Virulent): GEM_PH-Eintrag, ggf. Feld in GEM_PH_PATHS, applySpecGem/stats-Wirkung und GEM_TYPES[k].skillDebuff = true; attackOnly:true dazu, damit canSocket0 die Regel durchsetzt. */
const GEM_SKILL_DEBUFF = ['poison', 'burn', 'ice', 'toxingem', 'bleedgem', 'markgem', 'dreamgem', 'debtgem'];
GEM_SKILL_DEBUFF.forEach(k => { if(GEM_TYPES[k]) GEM_TYPES[k].skillDebuff = true; });
/* Dream und Debt: wie die anderen Debuff-Edelsteine nur auf Attacks und Einzelziel-Skills (nicht auf Block/Skills ohne Ziel). Bereits gesockelte Edelsteine bleiben unveraendert wirksam (die Regel gilt nur beim Einsetzen). */
['dreamgem', 'debtgem'].forEach(k => { if(GEM_TYPES[k]) GEM_TYPES[k].attackOnly = true; });
/* Poison/Burn/Ice-Regel aus gemflex ("No … or enemy target") kennt Area-Skills nicht: dort ebenfalls erlauben */
{ const _csA = canSocket0; canSocket0 = function(c, g){ const r = _csA.apply(this, arguments);
    if(!r || !g || g.rune || !GEM_TYPES[g.type] || !GEM_TYPES[g.type].skillDebuff || !/^No .*enemy target on this card$/.test(r)) return r;
    try { return gemAreaSkill(stats({...c, gems:[]})) ? '' : r; } catch(e){ return r; } }; }
const gemFurTxt = type => GEM_TYPES[type] && GEM_TYPES[type].skillDebuff ? ', ×2 on single-hit Attacks and single-target Skills' : ', ×2 on single-hit Attacks';
function gemPhText(type, t, f){
  const P = GEM_PH[type], v = P.v(t) * f;
  if(P.third) return P.fx(0, t, f) + ', ×2 on single-hit Attacks';
  if(!v) return P.fx(0, t, f);
  return P.fx(v, t, f) + gemFurTxt(type);   // 01.12.: kurz statt Zahl
}
for(const k in GEM_PH) if(GEM_TYPES[k]) GEM_TYPES[k].fx = t => gemPhText(k, t, 1);
/* Fleeting: Schwellen nicht mitverdoppeln (nur die Wirkung) */
Object.assign(FLEET_FX, {
  mfdgem:    t => `+${2 * (t >= 5 ? 75 : 50)}% damage against enemies below 30% HP`,
  spreadgem: t => `${Math.min(100, 2 * [0, 0, 0, 30, 50, 70][t])}% of the target's Poison spreads to its neighbors`,
  lullgem:   t => `Enemies hit with 7+ Dream lose ${2 * (t - 2)} Strength`,
  dawngem:   t => `Heal over Time: ${2 * (t - 1)} HP at the start of the next 2 turns – in Wrath: Radiant Burn instead`,
});
const _gemFx0 = gemFx;
gemFx = function(g){
  if(g && !g.rune && GEM_PH[g.type] && g.fleeting) return gemPhText(g.type, g.tier, FLEET_MULT) + ', card becomes Once per fight';
  return _gemFx0(g);
};
const _gemTile0 = gemTileHTML;
gemTileHTML = function(g, extra = ''){
  let h = _gemTile0(g, extra);
  if(g && !g.rune && GEM_PH[g.type]) h = h.replace(/<div class="gt-fx">([\s\S]*?)<\/div>/, (m, fx) => {
    const [main, ...rest] = fx.split(/, (?=×2 |card (?:gains|becomes) )/);
    const fur = rest.find(x => x.includes('single-hit')), other = rest.filter(x => x !== fur);
    const mainH = main.replace(/[+−]?\d+(–\d+)?%?/, n => `<b class="gt-n">${n}</b>`);
    return `<div class="gt-fx">${mainH}${fur ? `<span class="gt-fur" data-tip="${GEM_RULE_TIP}">${fur.replace(/(\+0–\d+|\+\d+|×2)/, '<b>$1</b>')}</span>` : ''}${other.length ? `<span class="gt-fl">${other.join(', ')}</span>` : ''}</div>`; });
  return h;
};
/* Kartenwerte: Edelstein-Anteil umrechnen */
function gemSnap(s){ const o = {}; GEM_PH_PATHS.forEach(p => o[p] = gemGet(s, p)); o.dmgMax = s.dmgMax || 0; o.backstab = s.backstab ? s.backstab.slice() : null; o.perDepth = s.perDepth || 0; o.runeScale = s.runeScale || 0; o.flex = {...(s._flex || {})}; return o; }
/* Area-Skills (Debuff auf ALLE Gegner, kein Schaden): Debuff-Edelsteine duerfen drauf; der Wert gilt einfach pro Ziel und landet im passenden "…All"-Feld (kein Einzelziel noetig). */
const GEM_ALL_KEYS = ['weakAll', 'vulnAll', 'markAll', 'poisonAll', 'burnAll', 'iceAll', 'dreamAll', 'owedAll'];
const GEM_TO_ALL = {poison:'poisonAll', burn:'burnAll', ice:'iceAll', mark:'markAll', dream:'dreamAll', owed:'owedAll'};
const gemAreaSkill = s => !!s && !(s.dmg > 0) && !s.dmgMax && !s.hitsMax && (s.aoe || GEM_ALL_KEYS.some(k => s[k] > 0));
const gemEnemySkill = s => needsTarget(s) || !!s.aoe || !!s.random || gemAreaSkill(s);
function gemPerHit(s, g, b){                                         // nur merken, was der Edelstein gibt; verdoppelt wird am Ende von stats (c3GemDouble)
  if(!g || g.rune || !GEM_PH[g.type]) return;
  if(GEM_TYPES[g.type] && GEM_TYPES[g.type].skillDebuff && gemAreaSkill(s)){                // Area-Skill: Wert in das …All-Feld, nicht doppelt
    for(const p in GEM_TO_ALL){ const dl = (s[p] || 0) - (b[p] || 0); if(dl > 0 && !(b[p] > 0)){ s[p] -= dl; s[GEM_TO_ALL[p]] = (s[GEM_TO_ALL[p]] || 0) + dl; } } }
  const D = s._gemD = s._gemD || {}, DD = GEM_TYPES[g.type] && GEM_TYPES[g.type].skillDebuff ? (s._gemDD = s._gemDD || {}) : null;   // DD: nur Debuff-Anteile (fuer Einzelziel-Skills)
  for(const p of GEM_PH_PATHS){ const dl = gemGet(s, p) - b[p]; if(dl > 0){ D[p] = (D[p] || 0) + dl; if(DD) DD[p] = (DD[p] || 0) + dl; } }
  const dD = (s.perDepth || 0) - b.perDepth, dR = (s.runeScale || 0) - b.runeScale;
  if(dD > 0) D.perDepth = (D.perDepth || 0) + dD; if(dR > 0) D.runeScale = (D.runeScale || 0) + dR;
}
function c3GemDouble(s, d, c){
  if(d && d.type !== 'attack' && d.type !== 'buff' && s._gemDD && !s.aoe && !s.random && !s.hitsMax && (s.hits || 1) === 1 && needsTarget(s)){   // Skill mit Einzelziel: Debuff-Anteile doppelt
    for(const p of GEM_PH_PATHS){ const v = s._gemDD[p]; if(v) gemPut(s, p, gemGet(s, p) + v); }
    s.gemX2 = true; return; }
  const D = s._gemD; if(!D || !d || d.type !== 'attack' || !(s.dmg > 0) || (s.hits || 1) !== 1 || s.hitsMax > 1) return;
  for(const p of GEM_PH_PATHS){ const v = D[p]; if(!v) continue; gemPut(s, p, gemGet(s, p) + v);
    if(p === 'dmg'){ if(s.dmgMax){ s.dmgMin = (s.dmgMin || 0) + v; s.dmgMax += v; } if(s.backstab) s.backstab = s.backstab.map(x => x + v); } }
  if(D.perDepth){ s.perDepth = (s.perDepth || 0) + D.perDepth;                                        // Pressure: der Basis-stats hat den Depth-Schaden schon eingerechnet, den Gem-Anteil (x2) nachtragen
    const eh = inCombat() && c ? clsHero('eldritch', c) : null; if(eh) s.dmg += D.perDepth * (eh.status.depth || 0); }
  if(D.runeScale) s.runeScale = (s.runeScale || 0) + D.runeScale;
  s.gemX2 = true;
}
function c3GemUndo(s, c){                                                  // Karte trifft doch mehrfach (Bedingung erfuellt): Einzeltreffer-Doppelwert zuruecknehmen, normaler Edelstein-Wert pro Treffer
  const D = s && s.gemX2 ? s._gemD : null; if(!D || (s.hits || 1) < 2) return;
  for(const p of GEM_PH_PATHS){ const v = D[p]; if(!v) continue; gemPut(s, p, gemGet(s, p) - v);
    if(p === 'dmg'){ if(s.dmgMax){ s.dmgMin = Math.max(0, (s.dmgMin || 0) - v); s.dmgMax -= v; } if(s.backstab) s.backstab = s.backstab.map(x => x - v); } }
  if(D.perDepth){ s.perDepth = Math.max(0, (s.perDepth || 0) - D.perDepth);
    const eh = inCombat() && c ? clsHero('eldritch', c) : null; if(eh) s.dmg = Math.max(1, s.dmg - D.perDepth * (eh.status.depth || 0)); }
  if(D.runeScale) s.runeScale = Math.max(0, (s.runeScale || 0) - D.runeScale);
  s.gemX2 = false;
}
function gemAddDepth(s, depth){ if(!s.gemPerDepth) return; const v = s.gemPerDepth * depth; if(v <= 0) return; const L = gemL(v); s.dmg += L; s.gh = s.gh || {}; s.gh.dmg = (s.gh.dmg || 0) + gemF(v) - L; }
/* Erster Treffer: Zusatz an/aus */
function gemFirstApply(s, sg){
  if(!s.gh) return;
  for(const p in s.gh){ const v = s.gh[p] * sg; if(!v) continue; gemPut(s, p, gemGet(s, p) + v);
    if(p === 'dmg'){ if(s.dmgMax){ s.dmgMin += v; s.dmgMax += v; } if(s.backstab) s.backstab = s.backstab.map(x => x + v); } }
}
const gemRuneDmg = (s, runes, first) => { const v = (s.gemRuneScale || 0) * runes; return v <= 0 ? 0 : first ? gemF(v) : gemL(v); };
/* Kartentext: Mehrfachtreffer zeigen den Wert pro Treffer + „First hit +X“ */
const gemMulti = s => s.dmg ? (s.hits > 1 || s.hitsMax > 0 || s.repeats > 1) : s.repeats > 1;
const GEM_FH_LBL = {poison:'Poison', burn:'Burn', ice:'Ice', mark:'Mark', dream:'Dream', owed:'Deserves a Beating', 'kx.bleed':'Bleed', 'ax.gemPayback':'Payback'};
function gemFirstLine(s){
  const G = s.gh || {}, P = [];
  if(G.dmg) P.push(`<b class="up">+${G.dmg}</b>`);
  if(G['kx.lo50Dmg']) P.push(`<b class="up">+${G['kx.lo50Dmg']}</b> below 50% HP`);
  if(G['ax.gemSniper']) P.push(`<b class="up">+${G['ax.gemSniper']}</b> vs. rearmost`);
  if(G.bonusRange) P.push(`<b class="up">+0–${G.bonusRange}</b>`);
  for(const p in GEM_FH_LBL) if(G[p]) P.push(`<b class="up">+${G[p]}</b> ${GEM_FH_LBL[p]}`);
  if(G.leech) P.push(`heal <b class="up">+${G.leech}</b>`);
  if(s.gemRuneScale || s.gemPerDepth) P.push('gem bonus full');
  return P.length ? `First hit ${P.join(', ')}.` : '';
}

/* Skills mit Gegner-Ziel und Bleed-Edelstein: Bleed wird nach der Karte auf das Ziel gelegt (bei Angriffen macht das krOnHit) */
{ const _kpS = krPost; krPost = async function(h, c, s, d, K){
    const r = await _kpS.apply(this, arguments);
    try { const t = K && K.c3t, bl = s.kx && s.kx.bleed;
      if(bl && !s.dmg && d.type !== 'attack' && t && !t.hero && !t.dead && t.hp > 0 && !(K.bled && K.bled.has(t)) && !h.dead){
        const b0 = (stats({...c, gems:[]}).kx || {}).bleed || 0, n = bl - b0;
        if(n > 0) applyStatus(t, 'bleed', n); }
      else if(bl && !s.dmg && d.type !== 'attack' && !t && gemAreaSkill(s) && !h.dead){                     // Area-Skill: Bleed auf alle Gegner
        const b0 = (stats({...c, gems:[]}).kx || {}).bleed || 0, n = bl - b0;
        if(n > 0) alive().forEach(e => { if(!e.hero && !e.dead && e.hp > 0) applyStatus(e, 'bleed', n); }); } } catch(e){ console.error(e); }
    return r; }; }
