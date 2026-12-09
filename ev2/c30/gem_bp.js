/* ===== Neue Edelsteine 09.12.: Blood Pact (ab Uncommon), Finale und Opener (ab Rare, siehe gem_finale.js / gem_opener.js) =====
   Gemeinsame Helfer (Praefix gm3): Prozentbonus auf Karten-Werte, Held zu einer Karte, Prismatic-Deckeffekt registrieren.
   Blood Pact: Karte kostet 5 HP (s.selfDmg, Text "Lose 5 HP." kommt automatisch), dafuer Heilung/Block +10 % (Uncommon) bis +30 % (Prismatic), je Stufe +5 %. Kein Schaden.
   Prismatic-Deckeffekt: jede ausgespielte Karte kostet 1 HP pro Kopie, Karteneffekte (Schaden, Block, Heilung) +10 % pro Kopie (max. 3 Kopien, prismdeck.js).
   Prozent runden je Wert auf ganze Zahlen, mindestens +1; mehrere Quellen addieren ihre Prozente und runden einmal. */
const GM3_BP_HP = 5;
const gm3BpPct = t => 10 + 5 * (t - 2);                                       // Uncommon 10 ... Prismatic 30
const gm3Up = (v, pct) => v + Math.max(1, Math.round(v * pct / 100));
/* Erhoeht Block-/Heil-Werte (und mit dmg=true Schadenswerte) einer stats()-Karte um pct %. Gibt true zurueck, wenn es etwas zu erhoehen gab. */
function gm3Boost(s, pct, dmg){
  if(!(pct > 0) || !s) return false;
  let any = false;
  const f = k => { if(s[k] > 0){ s[k] = gm3Up(s[k], pct); any = true; } };
  f('block'); f('blockAll'); f('heal'); f('healAll');
  const fields = [...GEM_FLEX.blk.fields, ...(dmg ? GEM_FLEX.dmg.fields : [])];
  for(const o of ['ax', 'kx']){ if(!s[o]) continue; const c = {...s[o]}; let hit = false;
    for(const k of fields) if(typeof c[k] === 'number' && c[k] > 0){ c[k] = gm3Up(c[k], pct); hit = true; }
    if(hit){ s[o] = c; any = true; } }
  if(dmg){
    if(s.dmg > 0){ const b = s.dmg; s.dmg = gm3Up(b, pct); const dd = s.dmg - b; any = true;
      if(s.dmgMax > 0){ s.dmgMin = (s.dmgMin || 0) + dd; s.dmgMax += dd; }
      if(s.backstab) s.backstab = s.backstab.map(v => v + dd); }
    else if(s.dmgMax > 0){ s.dmgMin = gm3Up(s.dmgMin || 0, pct); s.dmgMax = gm3Up(s.dmgMax, pct); any = true; }
  }
  return any;
}
const gm3Names = s => { const L = [];
  if(s.dmg > 0 || s.dmgMax > 0) L.push('damage'); if(s.block > 0 || s.blockAll > 0) L.push('Block'); if(s.heal > 0 || s.healAll > 0) L.push('Heal');
  return L; };
const gm3List = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
const gm3Gems = (c, type) => ((c && c.gems) || []).filter(g => g && !g.rune && g.type === type);
const gm3Hero = c => { try { return c ? heroOfCard(c) : null; } catch(e){ return null; } };
const gm3Deck = (h, type) => (h && h.status && h.status['pd' + type]) || 0;
const gm3InFight = () => { try { return !!inCombat(); } catch(e){ return false; } };
/* Prismatic-Deckeffekt neben die Tabelle in prismdeck.js haengen (gleiche Struktur wie PD-Eintraege vom Typ 'hook': Symbol + Text, Logik hier) */
function gm3Pd(k, nm, t){   // Symbol aus gem_icons_1209.js (GEM_PDICON_1209), sonst das allgemeine Prismatic-Symbol
  PD[k] = {nm, when:'hook', sc:1, t}; if(!pdKinds.includes(k)) pdKinds.push(k);
  STATUS['pd' + k] = {icon:(typeof GEM_PDICON_1209 !== 'undefined' && GEM_PDICON_1209[k]) || 'pdIcon', locked:true, tip:n => `Prismatic ${nm} (in your deck, ${n} cop${n > 1 ? 'ies' : 'y'}): ${PD[k].t(n)}.`};
  STATUS_LABEL['pd' + k] = 'Prismatic ' + nm;
  try { LOCKED_BUFFS.add('pd' + k); } catch(e){}
  try { if(typeof RADIUS_NO_BUFF !== 'undefined') RADIUS_NO_BUFF.add('pd' + k); } catch(e){}
}

GEM_TYPES.bloodpactgem = {name:'Blood Pact', minTier:2, noFleet:true, prism:true, color:(typeof GEM_COL_1209 !== 'undefined' ? GEM_COL_1209.bloodpactgem : '#8c1438'), adj:'Pacted',
  fx:t => `Lose ${GM3_BP_HP} HP when played. Heal and Block of the card +${gm3BpPct(t)}%, not damage (Heal and Block cards only)`};
if(!GEM_ORDER.includes('bloodpactgem')) GEM_ORDER.push('bloodpactgem');

/* nur Karten mit Block- oder Heilwerten (Regel 13: nie ein Edelstein ohne Wirkung), auch wenn erst das Upgrade sie bringt */
function gm3HasBH(c){ try { return [false, true].some(up => { const s0 = stats({...c, gems:[], upgraded:up || !!c.upgraded}); return gm3Boost(s0, 100, false); }); } catch(e){ return false; } }
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'bloodpactgem') return r;
    return gm3HasBH(c) ? '' : 'Heal and Block cards only'; }; }
/* Altbestand/Upgrade-Wechsel: nichts noetig, Sockel wird nur beim Einsetzen geprueft */
try { if(typeof PUNCH_DEAD_GEMS !== 'undefined') PUNCH_DEAD_GEMS.bloodpactgem = 'Never played: no Block or Heal to boost'; } catch(e){}

/* Wirkung in stats(): Selbstschaden + Prozent; Prismatic-Deckeffekt: +10 % pro Kopie auf Schaden, Block, Heilung jeder Karte des Helden */
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && s && !c.rune){
      let pct = 0;
      for(const g of gm3Gems(c, 'bloodpactgem')){ pct += gm3BpPct(g.tier); s.selfDmg = (s.selfDmg || 0) + GM3_BP_HP; }
      if(pct) gm3Boost(s, pct, false);
      if(gm3InFight() && S.heroes && Object.values(S.heroes).some(x => x.status && x.status.pdbloodpactgem)){
        const h = gm3Hero(c), n = gm3Deck(h, 'bloodpactgem'); if(n) gm3Boost(s, 10 * n, true); }
    } } catch(e){ console.error(e); }
    return s; }; }

/* Deckeffekt: jede ausgespielte Karte kostet 1 HP pro Kopie */
gm3Pd('bloodpactgem', 'Blood Pact', n => `Whenever you play a card, lose ${n} HP. Card effects +${10 * n}%`);
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const before = h ? (h.cardsTurn || 0) : 0;
    const r = await _pc.apply(this, arguments);
    try { const n = gm3Deck(h, 'bloodpactgem');
      if(n && h && !h.dead && (h.cardsTurn || 0) > before && (PREVIEW || S.phase === 'hero')){
        loseHP(h, n, 'dmg'); if(!PREVIEW) await sleep(200); checkHeroDeaths(); }
    } catch(e){ console.error(e); }
    return r; }; }
