/* ---------- Prismatic: Deck-Effekt jedes prismatischen Edelsteins (05.12.) ----------
   Jeder Edelstein der Stufe 6 (Prismatic) hat zusaetzlich zur normalen Wirkung einen Effekt, solange eine Karte mit ihm im Deck des Helden ist.
   Mehrere Karten mit demselben Edelstein: je Kopie, hoechstens 3 Kopien. Nicht fluechtig.
   Anzeige: eigene Zeile "In your deck: ..." unter dem normalen Effekt (gemFx liefert Zeilenumbruch, CSS white-space:pre-line),
   im Kampf ein gesperrtes Statussymbol "Prismatic <Name>" mit Anzahl der Kopien (Status pd<typ>).
   Die fuenf aelteren Deck-Effekte (Twin Blade, Nimbus, Mercy Gate, Gateway, Lucky) haben ihre eigene Logik, hier nur Text + Symbol. */
const PD_MAX = 3;   // Hinweis: im Text steht Wind-Up, c30.py benennt es im Build in Might um (Status 'power')
const PD_ICON_SVG = `<svg width="22" height="22" viewBox="0 0 40 40"><defs><linearGradient id="pdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b7a"/><stop offset=".25" stop-color="#ffe96a"/><stop offset=".5" stop-color="#7dffa0"/><stop offset=".75" stop-color="#5ad8ff"/><stop offset="1" stop-color="#e57bff"/></linearGradient></defs><path d="M20 4 L36 32 H4Z" fill="url(#pdg)" stroke="#2a1a44" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 10 L30 28 H10Z" fill="#fff" opacity=".28"/><path d="M14 22 L20 12" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/></svg>`;
try { SVG.pdIcon = PD_ICON_SVG; } catch(e){}
const pdOk = g => g && !g.rune && g.tier >= 6 && !g.fleeting;
const pdCopies = (h, type) => h ? Math.min(PD_MAX, (h.deck || []).filter(c => (c.gems || []).some(g => pdOk(g) && g.type === type)).length) : 0;
const pdN = (u, type) => (u && u.status && u.status['pd' + type]) || 0;
const pdEnemies = () => (typeof alive === 'function' ? alive() : S.enemies.filter(e => !e.dead));
const pdGold = (h, n) => { if(!(n > 0) || !h) return; h.gold += n; if(!PREVIEW){ try { floatText(h, `+${n} Gold`, 'gold-f'); updateCounters(); } catch(e){} } };
const pdAll = f => { for(const e of pdEnemies()) f(e); };
// Fassungen: when = 'fight' (erste Runde), 'turn' (jeder Zug), 'win' (Kampfende), 'hook' (eigene Haken unten), 'own' (aeltere eigene Logik, nur Text)
const PD = {
  damage:     {nm:'Value',       when:'fight', sc:1, t:n => `Gain +${n} Strength at the start of each fight`, run:(h, n) => applyStatus(h, 'strength', n)},
  protection: {nm:'Protection',  when:'turn',  sc:1, t:n => `Gain +${2 * n} Block at the start of each of your turns`, run:(h, n) => gainBlock(h, 2 * n)},
  poison:     {nm:'Poison',      when:'hook',  sc:1, t:n => `Whenever you apply Poison to an enemy, apply +${n} more`, ap:['poison', 1]},
  burn:       {nm:'Burn',        when:'hook',  sc:1, t:n => `Whenever you apply Burn to an enemy, apply +${n} more`, ap:['burn', 1]},
  ice:        {nm:'Ice',         when:'hook',  sc:1, t:n => `Whenever you apply Ice to an enemy, apply +${n} more`, ap:['ice', 1]},
  bleedgem:   {nm:'Bleed',       when:'hook',  sc:1, t:n => `Whenever you apply Bleed to an enemy, apply +${2 * n} more`, ap:['bleed', 2]},
  dreamgem:   {nm:'Dream',       when:'hook',  sc:1, t:n => `Whenever you apply Dream to an enemy, apply +${n} more`, ap:['dream', 1]},
  virulgem:   {nm:'Virulent',    when:'hook',  sc:1, t:n => `Whenever you add Virulence to an enemy, add +${n} more`, ap:['dbVir', 1]},
  lightning:  {nm:'Lightning',   when:'fight', sc:0, t:() => `Your lightning damage ranges always roll their maximum`, run:h => { h.status.maxRange = 1; }},
  cuts:       {nm:'Thousand Cuts', when:'fight', sc:1, t:n => `Draw +${n} card${n > 1 ? 's' : ''} at the start of each fight`, run:(h, n) => drawCards(h, n)},
  holygem:    {nm:'Holy',        when:'turn',  sc:1, t:n => `Gain +${3 * n} Thorns at the start of each of your turns`, run:(h, n) => applyStatus(h, 'thorns', 3 * n)},
  aegisgem:   {nm:'Aegis',       when:'turn',  sc:1, t:n => `At the start of each of your turns, the hero with the lowest HP gains ${3 * n} Block`, run:(h, n) => { const w = living().slice().sort((a, b) => a.hp - b.hp)[0]; if(w) gainBlock(w, 3 * n); }},
  glorygem:   {nm:'Glory',       when:'turn',  sc:1, t:n => `Gain ${n} ${STATUS_LABEL.power} at the start of each of your turns`, run:(h, n) => applyStatus(h, 'power', n)},
  countergem: {nm:'Counter',     when:'turn',  sc:1, t:n => `Gain ${2 * n} Guard at the start of each of your turns`, run:(h, n) => applyStatus(h, 'guard', 2 * n)},
  goldgem:    {nm:'Greed',       when:'win',   sc:1, t:n => `After each fight, gain ${10 * n} Gold`, run:(h, n) => pdGold(h, 10 * n)},
  fencegem:   {nm:'Fence',       when:'hook',  sc:1, t:n => `Your first Kill each fight gives +${15 * n} Gold`},
  shadowgem:  {nm:'Shadow',      when:'hook',  sc:1, t:n => n > 1 ? `The first ${n} Attacks you play while Invisible each fight do not use it up` : `The first Attack you play while Invisible each fight does not use it up`},
  toxingem:   {nm:'Toxin',       when:'fight', sc:1, t:n => `Apply ${2 * n} Poison to ALL enemies at the start of each fight`, run:(h, n) => pdAll(e => applyStatus(e, 'poison', 2 * n))},
  pyregem:    {nm:'Pyre',        when:'fight', sc:1, t:n => `Apply ${2 * n} Burn to ALL enemies at the start of each fight`, run:(h, n) => pdAll(e => applyStatus(e, 'burn', 2 * n))},
  glaciergem: {nm:'Glacier',     when:'fight', sc:1, t:n => `Apply ${n} Ice to ALL enemies at the start of each fight`, run:(h, n) => pdAll(e => applyStatus(e, 'ice', n))},
  flowgem:    {nm:'Flow',        when:'turn',  sc:1, t:n => `Gain +${n} Momentum at the start of each of your turns`, run:(h, n) => gainMomentum(h, n)},
  riftgem:    {nm:'Rift Shard',  when:'turn',  sc:0, t:() => `At the start of each of your turns, gain 1 Block per Rune in your deck (max 8)`, run:h => { const r = Math.min(8, (h.deck || []).filter(c => c.rune && !c.rune.temp).length); if(r) gainBlock(h, r); }},
  debtgem:    {nm:'Debt',        when:'fight', sc:1, t:n => `Apply ${4 * n} Deserves a Beating to ALL enemies at the start of each fight`, run:(h, n) => pdAll(e => applyStatus(e, 'owed', 4 * n))},
  collectgem: {nm:'Collector',   when:'hook',  sc:1, t:n => `Cashing in Deserves a Beating gives +${n} Gold per stack`},
  linkgem:    {nm:'Resonance',   when:'turn',  sc:1, t:n => `At the start of each of your turns, ALL heroes gain ${n} Block`, run:(h, n) => living().forEach(x => gainBlock(x, n))},
  etchgem:    {nm:'Etching',     when:'turn',  sc:1, t:n => `Gain ${2 * n} Flame Armor at the start of each of your turns`, run:(h, n) => applyStatus(h, 'flameArmor', 2 * n)},
  wardgem:    {nm:'Ward',        when:'turn',  sc:1, t:n => `Gain ${2 * n} Ice Armor at the start of each of your turns`, run:(h, n) => applyStatus(h, 'frostArmor', 2 * n)},
  corruptgem: {nm:'Corruption',  when:'fight', sc:1, t:n => `Gain ${2 * n} ${STATUS_LABEL.power} at the start of each fight`, run:(h, n) => applyStatus(h, 'power', 2 * n)},
  claritygem: {nm:'Clarity',     when:'turn',  sc:1, t:n => `Heal ${2 * n} HP at the start of each of your turns`, run:(h, n) => heal(h, 2 * n)},
  puritygem:  {nm:'Purity',      when:'win',   sc:1, t:n => `After each fight, heal ${6 * n} HP`, run:(h, n) => heal(h, 6 * n)},
  lullgem:    {nm:'Lull',        when:'fight', sc:1, t:n => `Apply ${n} Weak to ALL enemies at the start of each fight`, run:(h, n) => pdAll(e => applyStatus(e, 'weak', n))},
  reveriegem: {nm:'Reverie',     when:'fight', sc:1, t:n => `Gain +${n} Energy at the start of each fight`, run:(h, n) => { h.energy += n; if(!PREVIEW) try { floatText(h, `+${n} Energy`, 'blk'); updateUnit(h); } catch(e){} }},
  depthgem:   {nm:'Pressure',    when:'fight', sc:1, t:n => `Gain +${2 * n} Depth at the start of each fight`, run:(h, n) => applyStatus(h, 'depth', Math.min(2 * n, Math.max(0, 10 - ((h.status && h.status.depth) || 0))))},
  naturegem:  {nm:'Grove',       when:'turn',  sc:1, t:n => `At the start of each of your turns, heal ALL heroes ${n} HP`, run:(h, n) => living().forEach(x => heal(x, n))},
  dawngem:    {nm:'Dawn',        when:'win',   sc:1, t:n => `After each fight, heal ALL heroes ${4 * n} HP`, run:(h, n) => living().forEach(x => heal(x, 4 * n))},
  gamblegem:  {nm:'Gamble',      when:'hook',  sc:1, t:n => `Gamble ranges roll lucky, ${10 * n}% higher on average`},
  harmonygem: {nm:'Harmony',     when:'fight', sc:1, t:n => `ALL heroes gain ${6 * n} Block at the start of each fight`, run:(h, n) => living().forEach(x => gainBlock(x, 6 * n))},
  // aeltere Deck-Effekte (eigene Logik in nbcombo.js, storm.js, rift.js, lucky.js)
  twinblade:  {nm:'Twin Blade',  when:'own',   sc:0, t:() => `The first Follow up card you play each turn gains 4 Block`},
  nimbusgem:  {nm:'Nimbus',      when:'own',   sc:1, t:n => `Gain ${3 * n} Thundercloud at the start of each fight`},
  relaygem:   {nm:'Mercy Gate',  when:'own',   sc:1, t:n => `At the end of each fight, every hero with Portal heals ${3 * n} HP`},
  gategem:    {nm:'Gateway',     when:'own',   sc:1, t:n => `At the start of each fight, the hero with the fewest Portal gains ${n} Portal`},
  luckgem:    {nm:'Lucky',       when:'own',   sc:0, t:() => `Your maximum Luck is 6`},
};
const pdKinds = Object.keys(PD);
const pdLine = (type, n = 1) => { const d = PD[type]; return d ? d.t(n) + (n === 1 && d.sc ? ' (per copy, max ' + PD_MAX + ')' : '') : ''; };

/* Text unter dem normalen Effekt: gemFx haengt "\nIn your deck: ..." an (nur Stufe 6, nicht fluechtig) */
{ const _gf = gemFx; gemFx = function(g){ const r = _gf.apply(this, arguments);
    if(typeof r !== 'string' || !g || g.rune || g.tier < 6 || g.fleeting || !PD[g.type]) return r;
    return r + '\nIn your deck: ' + pdLine(g.type); }; }
// pdLine fuer Karten ohne Gem-Objekt (Tests, Glossar)
try { globalThis.pdLine = pdLine; } catch(e){}

/* Statussymbole: gesperrt, Zahl = Kopien im Deck (die aelteren fuenf haben ihre eigenen Symbole) */
for(const k of pdKinds){ const d = PD[k]; if(d.when === 'own') continue;
  STATUS['pd' + k] = {icon:'pdIcon', locked:true, tip:n => `Prismatic ${d.nm} (in your deck, ${n} cop${n > 1 ? 'ies' : 'y'}): ${d.t(n)}.`};
  STATUS_LABEL['pd' + k] = 'Prismatic ' + d.nm;
  try { LOCKED_BUFFS.add('pd' + k); } catch(e){}
  try { if(typeof RADIUS_NO_BUFF !== 'undefined') RADIUS_NO_BUFF.add('pd' + k); } catch(e){} }

/* Shadow (Nutzer 22.12.): die ersten n Angriffe je Kampf verbrauchen Invisible nicht (Aufruf im Verbrauch, Quell-Patch in c30.py) */
const pdShadeKeep = h => { if(!h || (h.pdShade || 0) >= pdN(h, 'shadowgem')) return false; h.pdShade = (h.pdShade || 0) + 1; return true; };
{ const T = STATUS.pdshadowgem, _tip = T.tip; T.tip = (n, u) => _tip(n, u) + (u ? ` ${Math.max(0, n - (u.pdShade || 0))} left this fight.` : ''); }

/* Haken: Kampfbeginn, Zugbeginn */
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && h.hero !== false && !h.dead && !PREVIEW){
      const first = S.round === 1;
      for(const k of pdKinds){ const d = PD[k]; if(d.when === 'own') continue;
        if(first){ const n = pdCopies(h, k); if(n) h.status['pd' + k] = n; else delete h.status['pd' + k]; if(k === 'fencegem') h.pdFence = 0; if(k === 'shadowgem') h.pdShade = 0; }
        const n = pdN(h, k); if(!n) continue;
        if(k === 'holygem') continue;   // Thorns: erst nach plTurnStart (loescht die alten Thorns)
        if(d.when === 'turn' || (d.when === 'fight' && first)){ d.run(h, n); }
      }
      updateUnit(h);
    } } catch(e){ console.error(e); }
    return r; }; }
{ const _pt = plTurnStart; plTurnStart = function(h){ const r = _pt.apply(this, arguments);
    try { if(h && h.hero !== false && !h.dead && !PREVIEW){ const n = pdN(h, 'holygem'); if(n) PD.holygem.run(h, n); } } catch(e){ console.error(e); }
    return r; }; }
// Kampfende: Heilung/Gold
{ const _v = victory; victory = async function(){
    try { for(const h of heroList()){ if(h.dead) continue;
      for(const k of pdKinds){ const d = PD[k]; if(d.when !== 'win') continue; const n = pdN(h, k); if(n) d.run(h, n); } } } catch(e){ console.error(e); }
    return _v.apply(this, arguments); }; }
// Debuff-Verstaerker: pro Anwendung +n auf Gegner
const PD_AP = {}; for(const k of pdKinds){ const a = PD[k].ap; if(a) (PD_AP[a[0]] = PD_AP[a[0]] || []).push([k, a[1]]); }
{ const _as = applyStatus; applyStatus = function(u, key, n){
    try { const L = PD_AP[key]; const a = S.actor;
      if(L && n > 0 && u && !u.hero && a && a.hero && !S.dotTick && !PREVIEW){ for(const [k, m] of L){ const c = pdN(a, k); if(c) n += c * m; } }
    } catch(e){}
    return _as.call(this, u, key, n); }; }
{ const _db = typeof dbBump === 'function' ? dbBump : null; if(_db) dbBump = function(e, n){
    try { const a = S.actor; if(a && a.hero && n > 0 && pdN(a, 'virulgem')) n += pdN(a, 'virulgem'); } catch(x){}
    return _db.call(this, e, n); }; }
// Fence: erster Kill je Kampf
{ const _kp = krPost; krPost = async function(h, c, s, d, K){ const r = await _kp.apply(this, arguments);
    try { if(K && K.killed && !PREVIEW && pdN(h, 'fencegem') && !h.pdFence){ h.pdFence = 1; pdGold(h, 15 * pdN(h, 'fencegem')); } } catch(e){}
    return r; }; }
// Collector: Einloesen von Deserves a Beating
{ const _co = cashOwed; cashOwed = function(h, t){ const n = _co.apply(this, arguments);
    try { if(n > 0 && h && !PREVIEW){ const c = pdN(h, 'collectgem'); if(c) pdGold(h, n * c); } } catch(e){}
    return n; }; }
