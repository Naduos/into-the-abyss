/* ===== Status-Edelsteine 11.12.: Bolster (Buffs, ab Common), Malice (Debuffs, ab Common), Equilibrium (beides, intern resonancegem, ab Uncommon) =====
   Erhoehen die Stapel der Statuseffekte, die die Karte verteilt (nie Schaden/Block/Heilung, nie Schwellen, keine Ressourcen ohne Statussymbol).
   26.12.: Bolster/Equilibrium auch Boni fuer kommende Karten und Lifesteal (Liste GM4_NEXT in gem_status_fx.js).
   Bolster/Malice: Common 15 %, Uncommon 25 %, Rare 40 %, Epic 55 %, Legendary 75 %, Prismatic 100 %. Equilibrium: Uncommon 15, Rare 25, Epic 40, Legendary 60, Prismatic 90 %.
   Rundung je Statuseintrag der Karte AUFWAERTS (mindestens +1): 1 Weak +15 % -> 2, 6 Poison +15 % -> 7. Mehrere Gems addieren ihre Prozente (Bolster + Equilibrium auf Buffs, Malice + Equilibrium auf Debuffs), gerundet wird einmal.
   Fleeting: doppelte Prozente, hoechstens +100 %. Mehrfachtreffer: der Wert gilt pro Treffer, also wird je Treffer gerundet (der Kartenwert ist der Pro-Treffer-Wert).
   Reihenfolge (Ladereihenfolge der stats()-Huellen): Basis + Upgrade/Foil -> Edelsteine der Basis -> Blood Pact/Opener/Gamble (Prozente auf Block/Heilung/DoT) -> diese Gems (Aufrunden auf dem Ergebnis) -> Prismatic-Deckeffekt (feste +Stapel).
   Celestial Wrath: Heilung ueber Zeit wird zu Radiant Burn (Debuff), dann zaehlt ax.hot als Debuff (s.wrathConv); Prozente laufen ueber gm3Raw (vor dem Wrath-Aufschlag).
   Prismatic-Deckeffekt (je Kopie max 3, gesperrtes Statussymbol): die erste Karte je Zug, die Buffs (Bolster) / Debuffs (Malice) / beides (Equilibrium, je eine) gibt, bekommt +1 Stapel pro Kopie auf jeden Status. */
GEM_TYPES.bolstergem = {name:'Bolster', minTier:1, prism:true, color:gmCol('bolstergem', '#c8e030'), adj:'Bolstering',
  fx:t => `Buff stacks, next-card bonuses and Lifesteal on the card +${GM4_TIERS.bolstergem[t]}% (rounded up)`};
GEM_TYPES.malicegem = {name:'Malice', minTier:1, prism:true, color:gmCol('malicegem', '#7e1c9c'), adj:'Malicious',
  fx:t => `Debuff and DoT stacks the card applies +${GM4_TIERS.malicegem[t]}% (rounded up)`};
GEM_TYPES.resonancegem = {name:'Equilibrium', minTier:2, prism:true, color:gmCol('resonancegem', '#3adcb0'), adj:'Balanced',
  fx:t => `Buff, debuff and DoT stacks, next-card bonuses and Lifesteal on the card +${GM4_TIERS.resonancegem[t]}% (rounded up)`};
for(const k in GM4_TIERS){ if(!GEM_ORDER.includes(k)) GEM_ORDER.push(k);
  try { FLEET_FX[k] = t => GEM_TYPES[k].fx(t).replace(/\+\d+%/, m => '+' + Math.min(100, 2 * parseInt(m.slice(1))) + '%'); } catch(e){}
  try { PUNCH_DEAD_GEMS[k] = 'Never played: ' + GM4_NAMES[k] + ' does nothing'; } catch(e){} }
const gm4Gc = (c, k) => ((c && c.gems) || []).filter(g => g && !g.rune && g.type === k);

{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || !GM4_NAMES[g.type]) return r;
    const h = gm4HasC(c);
    if(g.type === 'bolstergem') return h.b || gm4HasNext(c) ? '' : 'Cards with buffs, next-card bonuses or Lifesteal only';
    if(g.type === 'malicegem') return h.d ? '' : 'Cards that apply debuffs only';
    return h.b || h.d || gm4HasNext(c) ? '' : 'Cards with next-card bonuses, Lifesteal, buffs or debuffs only'; }; }

/* Deckeffekte */
gm3Pd('bolstergem', 'Bolster', n => `The first card you play each turn that gives buffs: each buff on it gets +${n} stack${n > 1 ? 's' : ''}`);
gm3Pd('malicegem', 'Malice', n => `The first card you play each turn that applies debuffs: each debuff on it gets +${n} stack${n > 1 ? 's' : ''}`);
gm3Pd('resonancegem', 'Equilibrium', n => `The first buff card and the first debuff card you play each turn: each status on them gets +${n} stack${n > 1 ? 's' : ''}`);
for(const k of Object.keys(GEM_PDICON_1211)) if(STATUS['pd' + k] && k !== 'flurrygem') STATUS['pd' + k].icon = GEM_PDICON_1211[k];
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null; let fb = false, fd = false;
    try { if(c && !PREVIEW && gm3InFight() && (gm3Deck(h, 'bolstergem') || gm3Deck(h, 'malicegem') || gm3Deck(h, 'resonancegem'))){
      const q = gm4HasC(c);
      if(q.b && gm4First(c, h, 'b')){ fb = true; h._gm4b = c.id; }
      if(q.d && gm4First(c, h, 'd')){ fd = true; h._gm4d = c.id; } } } catch(e){}
    try { return await _pc.apply(this, arguments); }
    finally { if(fb){ delete h._gm4b; h.gm4Ub = gm4Now(); } if(fd){ delete h._gm4d; h.gm4Ud = gm4Now(); } } }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments); try { for(const h of heroList()) t += `|g4${h.gm4Ub || 0}:${h.gm4Ud || 0}:${h.gm4Uf || 0}`; } catch(e){} return t; }; }

GLOSS_STATUS.push(['pdBolsterIcon', 'Bolster', 'Gem effect. Raises the stacks of every buff the card gives (Cover, Safeguard, Might, Guard, Thorns, Momentum, Power buffs and more) also bonuses for coming cards and attacks (flat or percent) and Lifesteal (max 100%), by a percentage, always rounded up (at least +1). Never changes the card\'s own Damage, Block or Heal, its costs, hit or card counts, chances or thresholds.']);
GLOSS_STATUS.push(['pdMaliceIcon', 'Malice', 'Gem effect. Raises the stacks of every debuff and DoT the card applies (Weak, Vulnerable, Mark, Ice, Poison, Burn, Bleed, Virulence and more) by a percentage, always rounded up (at least +1). Never changes Damage or thresholds.']);
GLOSS_STATUS.push(['pdResonanceIcon', 'Equilibrium', 'Gem effect. Raises the stacks of buffs and of debuffs and DoTs on the card, also bonuses for coming cards and attacks and Lifesteal (max 100%), by a percentage, always rounded up (at least +1).']);
try { KW_SCAN = null; } catch(e){}
