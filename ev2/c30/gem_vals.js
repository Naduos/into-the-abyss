/* ===== Gemeinsame Wert-Liste (11.12.): ALLE Werte einer Karte fuer Opener, Blood Pact, Gamble (und Value/Protection bei Mehrfachwerten) =====
   Arten (Kinds): dmg, block, heal, hot, poison, burn, bleed, buff (Buff-Stapel), debuff (Debuff-Stapel), draw, energy, gold, pct (Prozentwerte der Karte, nie ueber 100 %).
   Nicht enthalten (bleiben fix): Schwellen ("at 10 Poison", "below 50 % HP"), Kosten ("Lose 2 HP", "Spend 5 Gold", "Costs 5 Sanity"), Dauer (Runden), Anzahl Treffer/Ziele, Obergrenzen ("max 3"), Teiler ("per 25 Gold").
   API (auch fuer gem_status.js nutzbar, das die Stapel-Felder GM4_B/GM4_D selbst pflegt; hier werden sie per Union mitgenommen):
     gmvMap(s, kinds, fn)   fn(wert, art) -> neuer Wert auf jedes Feld der Arten, gibt die Arten zurueck, die etwas zu aendern hatten
     gmvKinds(s)            Arten, die die Karte (stats-Objekt) hat
     gmvBoost(s, pct)       alle Werte +pct %, aufgerundet (mind. +1; Prozentwerte max 100 %)
     gmvScale(s, f)         alle Werte * f (Gamble), gerundet, nie unter 1; Prozentwerte max 100 %
     gmvList(s)             alle Statuswerte der Karte als [Art, Feld, Wert] (zum Testen/Anzeigen) */
const GMV_NAMES = {
  dmg:['alphaDmg', 'armShMin', 'armShMax', 'burnBonus', 'spDmg', 'pDmg', 'invisDmg', 'g50Dmg', 'g150Dmg', 'investDmg', 'lnMin', 'lnMax', 'nextDmg', 'turnDmg', 'lo50Dmg', 'lo50Next', 'tgtLo30Add', 'debuffBonus', 'blockBonus', 'blk5Bonus', 'blk8Bonus',
    'hasBlockAdd', 'hadBlockAdd', 'eat5', 'sentDmg', 'sentCrit', 'wolfDmg', 'rf', 'rfBreach', 'rfHeart', 'rfInscribed', 'rfSing', 'swAF', 'swAtk', 'swCT', 'swGF', 'swSB', 'swSBu', 'swSky', 'swFork', 'swSuper', 'whDmg', 'whGrow', 'whPer', 'whSwPer',
    'sgEarworm', 'sgBlind', 'sgGrand', 'sgMicDrop', 'sgPerDebuff', 'sfTakeN', 'perCard', 'perHeal', 'dwPer', 'nbPer', 'thPer', 'goldAmt', 'spendMomentum', 'perFive', 'consumeBleed', 'consumePayback', 'feastPer', 'contract', 'fullPow', 'promise',
    'hotPow', 'rebirth', 'focus', 'resF', 'shiftDmg', 'weakDmg', 'wrathDmg', 'dmDelayDmg', 'dmRehab', 'perDepth', 'perServant', 'd7Dmg', 'rfSing'],
  block:['c3blk', 'blk8Block', 'dbBlock', 'bhBlk', 'swCard', 'swSC', 'swSW', 'rfAnchor', 'rfPhase', 'rfShard', 'sfAll', 'sgHBlockAll', 'whAll', 'whLow', 'sgCrowdSurf', 'piFw', 'nmBlock', 'perServantBlock', 'arenaGuard', 'bearAll', 'bearFront', 'selfBlock'],
  heal:['sgHeal', 'sgHealAll', 'planHeal', 'killHeal', 'vowHeal', 'lo25Heal', 'lo50Heal', 'healSelf', 'healBlk', 'lowBonus', 'lowAll', 'convBonus', 'infuse', 'c3n', 'atone', 'deerAll', 'deerHeal', 'deerLow', 'sgMeet', 'sgReqT', 'reclaim', 'dmzLeechN'],
  hot:['hotPct'],
  poison:['dmzN', 'purge', 'dmParty'],
  burn:[],
  bleed:[],
  buff:['sgCheer', 'sgCheerSpot', 'sgCheerAny', 'piC', 'piN', 'sgHCheer', 'sgDBoo', 'swCl', 'swCA', 'swCB', 'swCH', 'swPD', 'swPDper', 'swRT', 'swLR', 'swEye', 'bastionThorns', 'feed', 'spawnAtk', 'allAtk'],
  res:['sgCheer', 'sgCheerSpot', 'sgCheerAny', 'piC', 'piN', 'sgHCheer', 'sgDBoo', 'thLuck', 'swCl', 'swCA', 'swCB', 'swCH', 'swPD', 'swPDper', 'swRT', 'swLR', 'swEye', 'depthGain', 'sanity', 'fury', 'combo', 'reach', 'momentum', 'bwDepth', 'rfPSgain'],   // Ressourcen, die die Karte gibt (zaehlen wie Buffs)
  self:['selfPoison', 'selfBurn', 'selfBleed', 'selfWeak', 'selfIce', 'corrupt'],   // Debuffs/Lasten, die sich der Held selbst gibt (zaehlen wie Debuffs; Kosten wie selfDmg/sanityCost bleiben fix)
  debuff:['shake', 'icNext'],
  draw:['rhythmD', 'ravenDraw', 'ravenAlly', 'ravenHitDraw', 'dmzDraw', 'healedDraw', 'absDraw', 'nbDrawSk', 'pDraw', 'smD', 'rfDraw', 'rfPSdraw', 'swSiphonD', 'sgDrawNext', 'sgDrawSelf', 'rfAllDraw', 'g150Draw', 'killCard', 'lo50Draw', 'nextKillDraw', 'sfDraw', 'sgCollabDraw'],
  energy:['rhythmE', 'danceE', 'manaIfE', 'g50Energy', 'killMana', 'ravenEn', 'smE', 'sgEnergy', 'sgCollab', 'thEnergyJ', 'lo50Energy', 'lsE', 'lsLowE', 'arenaDom', 'blkE'],
  gold:['gold', 'goldHit', 'killGold', 'thGold', 'nextKillGold', 'c3g', 'c3m'],
  pct:['atkPct', 'lnPct', 'nextPct', 'lo50Pct', 'lostPct', 'blk15Pct', 'thorn10Pct', 'thornsDmgPct', 'blockAddPct', 'window', 'shatter', 'burnPop', 'amp', 'dbPct', 'harvest', 'dmzPct', 'c3sc', 'drAll', 'drTarget', 'veil', 'wings', 'scorch', 'fear', 'piP', 'eclipse',
    'extract', 'extractAll', 'spreadPct', 'provision', 'lo25Ls', 'ls', 'nextLs', 'bened', 'c3p', 'spreadOwed', 'fling', 'massFling', 'devour', 'frenzyAll']};
const GMV_TOP = {dmg:['dmg'], block:['block', 'blockAll'], heal:['heal', 'healAll', 'allyHeal'], hot:[], poison:['poison', 'poisonAll'], burn:['burn', 'burnAll'], bleed:[],
  buff:['guard', 'power', 'thorns', 'thornsAll', 'flameArmor', 'frostArmor', 'staticArmor'], debuff:['weak', 'weakAll', 'vuln', 'vulnAll', 'ice', 'iceAll', 'mark', 'markAll', 'dream', 'dreamAll', 'owed', 'owedAll', 'd7Vuln', 'd7HitVuln', 'delayVuln', 'delayDream'],
  draw:['draw', 'allyDraw', 'drawAll'], energy:['energy'], gold:[], pct:[], res:['momentum', 'fury', 'combo', 'reach', 'depthGain', 'sanity'], self:['selfWeak', 'corrupt']};
const GMV_ORDER = ['dmg', 'block', 'heal', 'hot', 'poison', 'burn', 'bleed', 'buff', 'res', 'debuff', 'self', 'draw', 'energy', 'gold', 'pct'];
const GMV_BUFF_NO = ['acChoir', 'acMouths', 'avatarWild', 'communion', 'dbEndless', 'dmthief', 'dwLDreamer', 'enduring', 'eternalFlame', 'forbidden', 'heartabyss', 'koDown', 'koSplash', 'koTricked', 'moc', 'raBulwark', 'raCorridor', 'raKeystone', 'retInc',
  'sgCurtain', 'sgForte', 'sgGoat', 'sgMagnum', 'sgPlatinum', 'sgPoly', 'swEndless', 'swPerfect', 'unbound'];
const GMV_NAME = {dmg:'damage', block:'Block', heal:'Heal', hot:'Heal over Time', poison:'Poison', burn:'Burn', bleed:'Bleed', buff:'buffs', res:'resources', debuff:'debuffs', self:'self-inflicted debuffs', draw:'card draw', energy:'Energy', gold:'Gold', pct:'percent values'};
const GMV_PER = new Set(['dwPer', 'nbPer', 'perCard', 'perHeal', 'rfSing', 'swAtk', 'swSky', 'swFork', 'swSBu', 'whPer', 'whSwPer', 'thPer', 'goldAmt', 'spendMomentum', 'perFive', 'consumeBleed', 'consumePayback', 'perDepth', 'perServant', 'sgPerDebuff', 'sgGrand', 'sgMicDrop',
  'rfHeart', 'rfInscribed', 'swSB', 'dmRehab', 'feastPer', 'bhBlk', 'swCard', 'swSC', 'swSW', 'sgCrowdSurf', 'nmBlock', 'perServantBlock']);   // Pro-Stapel/Pro-Karte-Werte
let GMV_C = null;
function gmvCat(){
  if(GMV_C) return GMV_C;
  const C = {};
  for(const k of GMV_ORDER) C[k] = {top:new Set(GMV_TOP[k]), names:new Set(GMV_NAMES[k])};
  const add = (k, o, L) => { for(const f of (L || [])) if(f) C[k][o].add(f); };
  try { add('dmg', 'names', GEM_FLEX.dmg.fields.filter(f => f !== 'hymn')); add('block', 'names', GEM_FLEX.blk.fields); add('block', 'top', GEM_FLEX.blk.top); } catch(e){}
  try { for(const [k, F] of [['hot', GM3_F.hot], ['poison', GM3_F.poison], ['burn', GM3_F.burn], ['bleed', GM3_F.bleed]]){ add(k, 'top', F.top); add(k, 'names', [...(F.ax || []), ...(F.kx || [])]); } } catch(e){}
  try { for(const [k, F] of [['buff', GM4_B], ['debuff', GM4_D]]){ add(k, 'top', F.top); add(k, 'names', [...F.ax, ...(F.kx || [])]); } } catch(e){}   // gem_status.js (anderer Agent) pflegt seine Liste selbst
  for(const f of ['hymn', 'constelV']) C.hot.names.add(f);
  for(const k of ['bleed', 'lo50Bleed']) C.bleed.names.add(k);
  C.poison.names.delete('dmzSBn'); C.debuff.names.delete('sgBackup'); C.debuff.names.delete('spread');   // spread = Anteil (0,75), kein Stapel
  // eine Zahl gehoert nur zu EINER Art (gleicher Feldname in zwei Listen: die erste Art in GMV_ORDER gewinnt)
  const seen = {top:new Set(), names:new Set()};
  for(const k of GMV_ORDER) for(const o of ['top', 'names']){ for(const f of [...C[k][o]]){ if(seen[o].has(f)) C[k][o].delete(f); else seen[o].add(f); } }
  return GMV_C = C;
}
const gmvBuffNo = () => { try { return new Set([...GMV_BUFF_NO, ...(typeof GM4_BUFF_NO !== 'undefined' ? [...GM4_BUFF_NO] : [])]); } catch(e){ return new Set(GMV_BUFF_NO); } };
/* Rundung/Kappung je Art. pct: Werte ueber 100 % (Multiplikatoren wie 150 %) bleiben unveraendert, sonst max 100 */
const gmvCap = (k, o, n) => k === 'pct' ? (o > 100 ? o : Math.min(100, n)) : n;
const gmvUp = (v, pct) => v + Math.max(1, Math.ceil(v * pct / 100 - 1e-9));
/* 13.12.: Prozent-Boni ohne natuerliche Obergrenze ("deals X% more damage", Diener-Schaden): Gems (Blood Pact, Opener, Gamble) heben sie auch ueber 100 %. Foil bleibt bei max. 100 % (fpc). Anteile (Lifesteal, Schadensreduktion ...) bleiben bei 100 % gedeckelt. */
const GMV_PCT_FREE = new Set(['frenzyAll', 'devour', 'nextPct', 'atkPct', 'lnPct', 'lo50Pct', 'lostPct', 'amp', 'dbPct']);
/* 13.12.: bedingte "+X % Schaden"-Boni (lo50Pct Barbar/Gladiator, lostPct, amp Toxic Amplifier, dbPct Fever Break) wachsen auch mit Value-Gems: +5 %-Punkte je Stufe (Fleeting x2, Einzeltreffer-Angriffe x2 wie beim Schaden). */
const GMV_VAL_PCT = ['lo50Pct', 'lostPct', 'amp', 'dbPct'];
function gmvMap(s, kinds, fn){
  const C = gmvCat(), hit = [];
  for(const k of kinds){ const E = C[k]; if(!E) continue; let any = false;
    const f2 = v => gmvCap(k, v, fn(v, k));
    const f2f = (f, v) => GMV_PCT_FREE.has(f) ? fn(v, k) : f2(v);
    for(const f of E.top) if(typeof s[f] === 'number' && s[f] > 0){ const b = s[f]; s[f] = f2(b); any = true;
      if(f === 'dmg'){ const dd = s.dmg - b; if(s.dmgMax > 0){ s.dmgMin = (s.dmgMin || 0) + dd; s.dmgMax += dd; } if(s.backstab) s.backstab = s.backstab.map(v => v + dd); } }
    if(k === 'dmg' && !(s.dmg > 0) && s.dmgMax > 0){ s.dmgMin = f2(s.dmgMin || 0); s.dmgMax = f2(s.dmgMax); any = true; }
    if(k === 'dmg' && s.backstab && !(s.dmg > 0)){ s.backstab = s.backstab.map(v => f2(v)); any = true; }
    for(const f of E.names) if(Number.isInteger(s[f]) && s[f] > 0 && !E.top.has(f)){ s[f] = f2f(f, s[f]); any = true; }   // Namen, die direkt auf stats() liegen (depthGain, sanity, feed, perServant ...)
    for(const o of ['ax', 'kx']){ if(!s[o]) continue; let c = null;
      for(const f of E.names) if(Number.isInteger(s[o][f]) && s[o][f] > 0){ c = c || {...s[o]}; c[f] = f2f(f, c[f]); }
      if(k === 'debuff' && o === 'ax' && s.wrathConv && typeof s.ax.hot === 'number' && s.ax.hot > 0 && false){ /* Wrath: Radiant Burn gehoert zur Art hot (siehe unten) */ }
      if(c){ s[o] = c; any = true; } }
    if(k === 'hot' && s.wrathConv){ /* Wrath: HoT wird Radiant Burn, bleibt Art hot (gleiches Feld ax.hot) */ }
    if(k === 'pct' && s.sacAll && s.sacAll.dmgPct > 0){ s.sacAll = {...s.sacAll, dmgPct:fn(s.sacAll.dmgPct, k)}; any = true; }   // Abyssacrifice: % der Diener-Angriffe als Schaden
    if(k === 'buff' && s.buff && s.buff.n > 0 && !gmvBuffNo().has(s.buff.key)){ s.buff = {...s.buff, n:f2(s.buff.n)}; any = true; }
    if(any) hit.push(k); }
  return hit;
}
const gmvKinds = s => gmvMap({...s, ax:s.ax && {...s.ax}, kx:s.kx && {...s.kx}, backstab:s.backstab && s.backstab.slice()}, GMV_ORDER, v => v);
const gmvHas = s => { try { return gmvKinds(s).length > 0; } catch(e){ return false; } };
function gmvBoost(s, pct){ if(!(pct > 0) || !s) return false; return gmvMap(s, GMV_ORDER, v => gmvUp(v, pct)).length > 0; }
function gmvScale(s, f){ gmvMap(s, GMV_ORDER, v => Math.max(1, Math.round(v * f))); }
function gmvList(s){
  const C = gmvCat(), out = [];
  for(const k of GMV_ORDER){ const E = C[k];
    for(const f of E.top) if(Number.isInteger(s[f]) && s[f] > 0) out.push([k, f, s[f]]);
    for(const f of E.names) if(Number.isInteger(s[f]) && s[f] > 0 && !E.top.has(f)) out.push([k, f, s[f]]);
    for(const o of ['ax', 'kx']) if(s[o]) for(const f of E.names) if(Number.isInteger(s[o][f]) && s[o][f] > 0) out.push([k, o + '.' + f, s[o][f]]);
    if(k === 'buff' && s.buff && s.buff.n > 0 && !gmvBuffNo().has(s.buff.key)) out.push([k, 'buff.n', s.buff.n]); }
  return out;
}
const gmvNames = s => GMV_ORDER.filter(k => gmvKinds(s).includes(k)).map(k => GMV_NAME[k]);

/* Huellen-Register: Edelstein-Prozente (Blood Pact, Opener, Gamble, Value-Zusatzwerte) laufen normal als stats()-Huelle. Knockout-Karten mit KOV-Tabelle (ko_new.js, laedt NACH allen Edelsteinen)
   setzen ihre Werte am Ende aus der Tabelle neu: fuer diese Karten ueberspringen die Huellen und ko_new.js ruft gmvLate(c, s) nach dem Tabellenschritt auf (gleiche Reihenfolge). */
const GMV_LATE = [];
const gmvKo = c => { try { return !!(c && typeof KOV !== 'undefined' && KOV[c.key] && CARDS[c.key] && CARDS[c.key].spec === 'knockout'); } catch(e){ return false; } };
function gmvHull(fn){ GMV_LATE.push(fn); const _st = stats; stats = function(c){ let s = _st.apply(this, arguments);
    try { if(c && s && !c.rune && !gmvKo(c)){ const r = fn(c, s); if(r) s = r; } } catch(e){ console.error(e); }
    return s; }; }
function gmvLate(c, s){ for(const fn of GMV_LATE){ try { const r = fn(c, s); if(r) s = r; } catch(e){ console.error(e); } } return s; }

/* ===== Value (Typ 'damage') und Protection bei Mehrfachwerten (11.12.) =====
   Hat die Karte neben dem Hauptwert weitere Schadens-/Block-/Heilwerte (z. B. "Deal 5 damage. If X: 3 more damage"), steigen ALLE um den Gem-Wert.
   Diese Huelle steht VOR Blood Pact/Opener/Gamble (Ladereihenfolge), die Basis ist die Fassung ohne Edelsteine aus derselben Stufe. Schaden: Einzeltreffer-Angriffe doppelt (Regel 13). */
const GMV_C3N_HEAL = ['c3_mendbulwark', 'c3_patientlight', 'c3_slowsunrise', 'de_bellwire', 'de_springsnare', 'de_beartrap'];   // c3n = Heilung bzw. Fallenschaden
const gmvC3nOk = key => GMV_C3N_HEAL.includes(key) || !!(typeof C3_FLEX_CARD !== 'undefined' && C3_FLEX_CARD[key] && C3_FLEX_CARD[key].includes('c3n'));
window.gmvC3nOk = gmvC3nOk;
function gmvValueFn(c, s, base){
    try {
      if(!c || !s || c.rune || !c.gems || !c.gems.length) return s;
      let v = 0, p = 0;
      for(const g of c.gems){ if(!g || g.rune) continue; const f = g.fleeting ? 2 : 1; if(g.type === 'damage') v += g.tier * f; else if(g.type === 'protection') p += 2 * g.tier * f; }
      if(!v && !p) return s;
      const b = base();
      const add = (names, n) => { names = names.filter(f => f !== 'c3n' || gmvC3nOk(c.key));   // c3n = Mehrzweckfeld (Runden, Duell, Might ...): nur wo es Schaden/Heilung ist
        for(const f of names) if(Number.isInteger(b[f]) && b[f] > 0 && s[f] === b[f]) s[f] = b[f] + n;           // direkt auf stats() (planHeal ...)
        for(const o of ['ax', 'kx']){ if(!s[o] || !b[o]) continue; let k = null;
          for(const f of names) if(Number.isInteger(b[o][f]) && b[o][f] > 0 && s[o][f] === b[o][f]){ k = k || {...s[o]}; k[f] = b[o][f] + n; }
          if(k) s[o] = k; } };
      const C = gmvCat(), flat = (k, extra) => [...new Set([...C[k].names, ...extra])].filter(f => !GMV_PER.has(f));   // Pro-Stapel-Werte ("+2 per Whisper") bleiben den %-Gems
      if(v){ const one = s.dmg > 0 && !gemMulti(s); add(flat('dmg', GEM_FLEX.dmg.fields.filter(f => f !== 'hymn')), v * (one ? 2 : 1)); }
      if(v) add(GMV_VAL_PCT, 5 * v * (s.dmg > 0 && !gemMulti(s) ? 2 : 1));   // Prozent-Boni: +5 %-Punkte je Stufe
      if(v || p){ const bn = flat('block', GEM_FLEX.blk.fields.filter(f => f !== 'pbBlk'));   // 21.12.: Protection erhoeht nur Block, nicht die Zahl verhinderter Debuffs (dbBlock, Aegis of the Seraphim)
        add(bn.filter(f => f !== 'dbBlock'), v + p); if(v && bn.includes('dbBlock')) add(['dbBlock'], v); }
      if(v) add(flat('heal', C3_VAL_HEAL_AX), v);
    } catch(e){ console.error(e); }
    return s; }
/* 16.12.: Felder, die Value (Typ 'damage') und Protection erhoehen = Schaden-/Block-/Heilwerte in ax/kx. Resonating (chain_core.js sbScale) skaliert genau dieselben Felder (ohne Pro-X-Werte aus GMV_PER und ohne Prozent-Boni). */
let GMV_VN = null, GMV_VN_C = null;
window.gmvValueNames = function(){
  const C = gmvCat(); if(GMV_VN && GMV_VN_C === C) return GMV_VN;
  const flat = (k, extra) => [...new Set([...C[k].names, ...extra])].filter(f => !GMV_PER.has(f));
  GMV_VN_C = C;
  return GMV_VN = new Set([...flat('dmg', GEM_FLEX.dmg.fields.filter(f => f !== 'hymn')), ...flat('block', GEM_FLEX.blk.fields.filter(f => f !== 'pbBlk')), ...flat('heal', C3_VAL_HEAL_AX)]);
};
{ const _st0 = stats; stats = function(c){ const s = _st0.apply(this, arguments); return gmvKo(c) ? s : gmvValueFn(c, s, () => _st0.call(this, {...c, gems:[]})); }; }
GMV_LATE.push((c, s) => gmvValueFn(c, s, () => stats({...c, gems:[]})));

/* Einheitlicher Katalog fuer die Status-Gems (gem_status_fx.js ruft das nach der Definition von GM4_B/GM4_D auf):
   Buffs + Ressourcen -> GM4_B, Debuffs + Selbst-Debuffs -> GM4_D. Namen stehen in top, ax und kx (gm4Map prueft nur vorhandene Zahlen). */
function gmvShareGm4(B, D){
  const C = gmvCat();
  for(const [F, kinds] of [[B, ['buff', 'res']], [D, ['debuff', 'self']]]) for(const k of kinds){
    for(const f of C[k].top) if(!F.top.includes(f)) F.top.push(f);
    for(const f of C[k].names) for(const L of [F.top, F.ax, F.kx]) if(!L.includes(f)) L.push(f); }
  GMV_C = null;   // Cache verwerfen: beim Laden fehlten GM3_F/GM4_* noch
}

/* Fest eingeschriebene Zahlen als Datenwerte (11.12.): Killing Rhythm (gain 2 Energy / Else draw 2), Dance of Death (1 Energy je N Karten). Text und Wirkung lesen ax.rhythmE/rhythmD/danceE (c30.py, R-Patches). */
try { if(CARDS.killingrhythm) CARDS.killingrhythm.ax = {...CARDS.killingrhythm.ax, rhythmE:2, rhythmD:2};
  if(CARDS.danceofdeath) CARDS.danceofdeath.ax = {...CARDS.danceofdeath.ax, danceE:1}; } catch(e){}
