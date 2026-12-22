/* ===== Neue Edelsteine 09.12.: Blood Pact (ab Uncommon), Finale und Opener (ab Rare, siehe gem_finale.js / gem_opener.js) =====
   Gemeinsame Helfer (Praefix gm3): Prozentbonus auf Karten-Werte, Held zu einer Karte, Prismatic-Deckeffekt registrieren.
   Blood Pact: Karte kostet 5 HP (s.selfDmg, Text "Lose 5 HP." kommt automatisch), dafuer Schaden/Heilung/Block/HoT/DoT +20 % (Uncommon) bis +40 % (Prismatic), je Stufe +5 %.
   Prismatic-Deckeffekt: jede ausgespielte Karte kostet 1 HP pro Kopie, Karteneffekte (Schaden, Block, Heilung) +10 % pro Kopie (max. 3 Kopien, prismdeck.js).
   Prozent runden je Wert auf ganze Zahlen, mindestens +1; mehrere Quellen addieren ihre Prozente und runden einmal. */
const GM3_BP_HP = 5;   // 11.12. (Nutzer): 5 HP (vorher 3, davor 5)
const gm3BpPct = t => 20 + 5 * (t - 2);                                       // Uncommon 20 ... Prismatic 40 (Nutzer 09.12.: Grundwert +20 %)
/* Celestial-Wrath-Text (celtxt.js) liefert stats() mit +50 % hochgerechnet (s._celRaw = Rohwerte). Edelstein-Prozente muessen VOR der +50 % wirken (wie im echten Treffer): auf die Rohwerte anwenden, dann neu hochrechnen. */
function gm3Raw(s, fn){
  if(s && s._celRaw && typeof celTxtScale === 'function'){ const raw = {...s._celRaw}; fn(raw); return celTxtScale(raw); }
  fn(s); return s; }
const gm3Up = (v, pct) => v + Math.max(1, Math.round(v * pct / 100));
/* Welche Werte der Karte die %-Edelsteine (Blood Pact, Opener, Gamble, Deckeffekte) erhoehen. Generisch ueber Feldlisten statt Karte fuer Karte:
   dmg (nur Opener, Deckeffekte, Gamble), block, heal, hot (Heal over Time, im Wrath = Radiant Burn), poison, burn, bleed (DoT-Stapel, die die Karte verteilt). */
const GM3_F = {
  dmg:{top:['dmg'], ax:GEM_FLEX.dmg.fields.filter(f => f !== 'hymn')},   // hymn zaehlt als HoT-Tick-Bonus (Art hot), nicht doppelt als Schaden
  block:{top:['block', 'blockAll'], ax:GEM_FLEX.blk.fields},
  heal:{top:['heal', 'healAll'], ax:[]},
  hot:{top:[], ax:['hot', 'hotPct', 'gemHot', 'deerRegrow', 'hymn', 'constelV']},   // hymn/constelV: "heilt X mehr" auf HoT-Ticks (Wrath: Radiant-Burn-Tick)
  poison:{top:['poison', 'poisonAll'], ax:['pPoison', 'spRandP', 'neuroP', 'venomOthers', 'spiderP', 'spiderHitP', 'spiderAll']},   // spider*: Zusatz-Poison im Spider Spirit (spiritcards.js)
  burn:{top:['burn', 'burnAll'], ax:['armBurn']},
  bleed:{top:[], ax:[], kx:['bleed', 'lo50Bleed']}};     // lo50Bleed: Bonus-Bleed unter 50 % HP (Bloodletter)
const GM3_DH = ['hot', 'poison', 'burn', 'bleed'];                          // DoT/HoT-Arten (Gamble skaliert Schaden/Block/Heilung selbst)
/* wendet fn(wert) auf alle Felder der Arten an, gibt die Arten zurueck, die etwas zu aendern hatten (Schaden: dmgMin/dmgMax/backstab inklusive) */
function gm3Map(s, kinds, fn){
  const hit = [];
  for(const k of kinds){ const F = GM3_F[k]; let any = false;
    for(const f of F.top) if(s[f] > 0){ const b = s[f]; s[f] = fn(b); any = true;
      if(f === 'dmg'){ const dd = s.dmg - b; if(s.dmgMax > 0){ s.dmgMin = (s.dmgMin || 0) + dd; s.dmgMax += dd; } if(s.backstab) s.backstab = s.backstab.map(v => v + dd); } }
    if(k === 'dmg' && !(s.dmg > 0) && s.dmgMax > 0){ s.dmgMin = fn(s.dmgMin || 0); s.dmgMax = fn(s.dmgMax); any = true; }
    for(const [o, L] of [['ax', F.ax], ['kx', F.kx || []]]){ if(!s[o] || !L.length) continue; const c = {...s[o]}; let h2 = false;
      for(const f of L) if(typeof c[f] === 'number' && c[f] > 0){ c[f] = fn(c[f]); h2 = true; }
      if(h2){ s[o] = c; any = true; } }
    if(any) hit.push(k); }
  return hit;
}
const GM3_BH = ['block', 'heal', ...GM3_DH], GM3_ALL = ['dmg', ...GM3_BH];
/* Erhoeht Block, Heilung, HoT und DoT-Stapel (und mit dmg=true Schaden) einer stats()-Karte um pct %. Gibt true zurueck, wenn es etwas zu erhoehen gab. */
function gm3Boost(s, pct, dmg){
  if(!(pct > 0) || !s) return false;
  return gm3Map(s, dmg ? GM3_ALL : GM3_BH, v => gm3Up(v, pct)).length > 0;
}
/* Gamble: DoT-/HoT-Werte mit dem Wurf f (Faktor) skalieren, mindestens 1 */
function gm3Scale(s, f){ gm3Map(s, GM3_DH, v => Math.max(1, Math.round(v * f))); }
/* Arten, die die Karte hat (fuer Kartentext und Sockelregel) */
function gm3Kinds(s, dmg){ return gm3Map({...s}, dmg ? GM3_ALL : GM3_BH, v => v); }
const gm3NameOf = {dmg:'damage', block:'Block', heal:'Heal', hot:'Heal over Time', poison:'Poison', burn:'Burn', bleed:'Bleed'};
const gm3Names = (s, dmg = true) => gm3Kinds(s, dmg).map(k => gm3NameOf[k]);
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
  fx:t => `Lose ${GM3_BP_HP} HP when played. Increases values on the card by ${gm3BpPct(t)}%`};
if(!GEM_ORDER.includes('bloodpactgem')) GEM_ORDER.push('bloodpactgem');

/* nur Karten, die IN IHREM AKTUELLEN Zustand (nicht erst nach dem Upgrade) Block, Heilung, HoT oder DoT-Stapel haben (Regel 13: nie ein Edelstein ohne Wirkung) */
function gm3HasBH(c){ try { return gmvHas(stats({...c, gems:[]})); } catch(e){ return false; } }
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'bloodpactgem') return r;
    return gm3HasBH(c) ? '' : 'No values on this card'; }; }
/* Altbestand/Upgrade-Wechsel: nichts noetig, Sockel wird nur beim Einsetzen geprueft */
try { if(typeof PUNCH_DEAD_GEMS !== 'undefined') PUNCH_DEAD_GEMS.bloodpactgem = 'Never played: nothing to boost'; } catch(e){}

/* Wirkung in stats(): Selbstschaden + Prozent; Prismatic-Deckeffekt: +10 % pro Kopie auf Schaden, Block, Heilung jeder Karte des Helden */
gmvHull((c, s) => {
    { { if(c && s && !c.rune){
      s = gm3Raw(s, s => {
      let pct = 0;
      for(const g of gm3Gems(c, 'bloodpactgem')){ pct += gm3BpPct(g.tier); s.selfDmg = (s.selfDmg || 0) + GM3_BP_HP; }
      if(pct) gmvBoost(s, pct);   // 11.12.: alle Werte (Schaden, Block, Heilung, HoT/DoT, Buff-/Debuff-Stapel, Ziehen, Energie)
      if(gm3InFight() && S.heroes && Object.values(S.heroes).some(x => x.status && x.status.pdbloodpactgem)){
        const h = gm3Hero(c), n = gm3Deck(h, 'bloodpactgem'); if(n) gmvBoost(s, 10 * n); } });
    } } }
    return s; });

/* Deckeffekt: jede ausgespielte Karte kostet 1 HP pro Kopie */
gm3Pd('bloodpactgem', 'Blood Pact', n => `Whenever you play a card, lose ${n} HP. Card effects +${10 * n}%`);
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const before = h ? (h.cardsTurn || 0) : 0;
    const r = await _pc.apply(this, arguments);
    try { const n = gm3Deck(h, 'bloodpactgem');
      if(n && h && !h.dead && (h.cardsTurn || 0) > before && (PREVIEW || S.phase === 'hero')){
        loseHP(h, n, 'dmg'); if(!PREVIEW) await sleep(200); checkHeroDeaths();
        if(!PREVIEW && !S.c3depth && h.dead){   // sonst wartet das Spiel ewig auf den toten Helden
          if(allHeroesDead()){ await sleep(500); await defeat(); } else { h.turnDone = true; await checkTeamDone(); } } }
    } catch(e){ console.error(e); }
    return r; }; }

/* Vorschau beim Ziehen der Karte: HP-Verlust am eigenen Helden (-5 plus Deckeffekt) steht schon vorher da, auch bei Karten mit Ziel.
   Die Vorschau selbst (selfhurt.py: simulatePlay zeichnet r._hurt) rechnet den echten Verlust; bei Karten mit Ziel blendet c3HurtSync ihn sonst erst
   ueber einem getroffenen Gegner ein. Hier: der sichere Anteil (Minimum ueber alle Ziele) steht sofort da. */
{ const _dps = dmgPreviewStart; dmgPreviewStart = async function(h, c){
    const r = await _dps.apply(this, arguments);
    try { if(DRAG.active && !PREVIEW && c){
      document.querySelectorAll('.dmgprev.selfhurt[data-by]').forEach(el => { const v = Object.values(JSON.parse(el.dataset.by || '{}')); el.dataset.fix = v.length ? Math.min(...v) : 0; });
      c3HurtSync(); } } catch(e){}
    return r; }; }
/* 09.12. Heldenziel-Karten (Heilung "Any hero"): Eigenverlust steht beim Ueberfahren eines ANDEREN Helden am Wirker (die Heil-Vorschau zeigt nur den Netto-Wert fuer sich selbst). */
{ const _dps2 = dmgPreviewStart; dmgPreviewStart = async function(h, c){
    const r = await _dps2.apply(this, arguments);
    try { if(DRAG.active && !PREVIEW && c && h && h.el && gm3Gems(c, 'bloodpactgem').length){
      const s = stats(c);
      if(!needsTarget(s) && heroTargetable(cardD(c), c) && living().length > 1){
        const tok = pvToken, by = {};
        for(const u of living()){ if(u.id === h.id) continue; const x = await simulatePlay(h.id, c.id, u.id, null); by[u.id] = (x && x._hurt && x._hurt[h.id]) || 0; }
        if(tok !== pvToken || !DRAG.active) return r;
        h.el.querySelectorAll('.dmgprev.selfhurt[data-byhero]').forEach(e => e.remove());
        const el = document.createElement('div'); el.className = 'incoming dmgprev selfhurt'; el.dataset.byhero = JSON.stringify(by); el.style.display = 'none';
        const st = h.el.querySelector('.hudstack'); if(st) st.prepend(el); else h.el.appendChild(el);
        c3HurtSync(); } } } catch(e){}
    return r; }; }
{ const _hs = c3HurtSync; c3HurtSync = function(){ _hs.apply(this, arguments);
    try { document.querySelectorAll('.dmgprev.selfhurt[data-byhero]').forEach(el => { const by = JSON.parse(el.dataset.byhero || '{}'), o = DRAG.over, v = o && o.hero ? (by[o.id] || 0) : 0;
      const u = el.closest('.unit'), hp = u ? u.querySelectorAll('.dmgprev.healprev:not(.hotprev)') : [];
      el.style.display = v > 0 ? '' : 'none'; if(v > 0){ el.innerHTML = `<b>−${v}</b>`; el.dataset.tip = `You lose ${v} HP (card cost)`; }
      hp.forEach(x => { x.style.display = v > 0 ? 'none' : ''; }); }); } catch(e){} }; }
{ const _hs = c3HurtSync; c3HurtSync = function(){ _hs.apply(this, arguments);
    try { document.querySelectorAll('.dmgprev.selfhurt[data-fix]').forEach(el => { const fix = +el.dataset.fix || 0, shown = el.style.display !== 'none';
      if(!shown && fix > 0){ el.style.display = ''; el.innerHTML = `<b>−${fix}</b>`; el.dataset.tip = `You lose ${fix} HP`; }
      else if(shown && fix > 0) el.dataset.tip = `You lose ${el.textContent.replace(/\D/g, '')} HP (card cost, Thorns)`; }); } catch(e){} }; }

/* Hover-Begriff + Glossar (Regel 7), wie Gamble */
GLOSS_STATUS.push(['pdBloodPactIcon', 'Blood Pact', 'Gem effect. Playing the card costs you 5 HP, in return all values on the card (damage, Block, Heal, Heal over Time, DoT, buff and debuff stacks, card draw, Energy) are increased: Uncommon +20%, Rare +25%, Epic +30%, Legendary +35%, Prismatic +40%.']);
try { KW_TERMS['Blood Pact'] = ['Blood Pact']; KW_SCAN = null; } catch(e){}
{ const _ck = cardKeywords; cardKeywords = function(c, txt){ const r = _ck.apply(this, arguments);
    try { if(c && gm3Gems(c, 'bloodpactgem').length){ const g = GLOSS_STATUS.find(x => x[1] === 'Blood Pact'); if(g && !r.some(x => x && x[1] === 'Blood Pact')) r.unshift(g); } } catch(e){}
    return r; }; }
