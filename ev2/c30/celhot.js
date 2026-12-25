/* ===== Celestial Mage: Heal over Time zählt nur einmal pro Held und Zug für Wrath (01.12.) =====
   Alle Ticks (Heal over Time, Astral Benediction) auf demselben Helden beim Teamzug-Start = EIN Heilereignis fürs Wrath/Starfall-Zählwerk (h.m2.heals).
   Ticks auf verschiedenen Helden zählen getrennt. Direkte Heilungen unverändert.
   Starfall Judgment: +50 % Schaden pro Heilung (3 -> 5, Upgrade 4 -> 6), dafür zählt Heal over Time nach obiger Regel.
   Dawn-Edelstein: nicht in Power-Karten (Typ 'buff'). */
const CEL_HOT = {on:false, seen:null, last:null};
const CEL_HOT_RULE = 'Heal over time counts once per hero each turn.';
{ const _ts = m2TeamTurnStart; m2TeamTurnStart = function(){
    CEL_HOT.on = true; CEL_HOT.seen = new Set(); CEL_HOT.last = null;
    try { return _ts.apply(this, arguments); } finally { CEL_HOT.on = false; CEL_HOT.seen = null; CEL_HOT.last = null; } }; }
{ const _mh = m2Heal; m2Heal = function(h, t){ if(CEL_HOT.on) CEL_HOT.last = t; return _mh.apply(this, arguments); }; }
{ const _hc = m2HealCount; m2HealCount = function(h, n){
    if(CEL_HOT.on && CEL_HOT.seen && CEL_HOT.last){
      const key = (h ? h.id : '') + '>' + CEL_HOT.last.id;
      if(CEL_HOT.seen.has(key)) return;
      CEL_HOT.seen.add(key);
    }
    return _hc.apply(this, arguments); }; }
/* Starfall Judgment: 3 -> 5 pro Heilung (+50 %, aufgerundet), Upgrade 4 -> 6 */
if(CARDS.starfall){ CARDS.starfall.ax.perHeal = 5; CARDS.starfall.up.ax.perHeal = 1; CARDS.starfall.upText = '40, +6 per heal';
  CARDS.starfall.txt = (s, x, b) => [`${m2v(x.perHeal, b('perHeal'))} more damage for each healing effect you triggered this turn. Heal over time counts once per hero each turn.`]; }
/* Texte: Passiv, Glossar, Halo-Tooltip */
try { const sp = specOf('mage', 'celestial'); if(sp && sp.passive && !sp.passive.includes(CEL_HOT_RULE)) sp.passive += ' ' + CEL_HOT_RULE; } catch(e){}
/* 25.12.: Die Figur ist weiblich (Nutzer) */
try { const sp = specOf('mage', 'celestial'); sp.desc = 'A being that carries too much light. She heals – until the fractured halo breaks and her healing turns into burning judgment.'; } catch(e){}
{ const g = GLOSS_STATUS.find(x => x[0] === 'm2wrathIcon'); if(g && !g[2].includes(CEL_HOT_RULE)) g[2] += ' ' + CEL_HOT_RULE; }
{ const _hud = m2Hud; m2Hud = function(u){ const r = _hud.apply(this, arguments);
    try { if(!PREVIEW && u && u.el && u.spec === 'celestial'){ const box = u.el.querySelector('.m2hud');
      if(box && box.dataset.tip && !box.dataset.tip.includes(CEL_HOT_RULE)) box.dataset.tip += ' ' + CEL_HOT_RULE; } } catch(e){}
    return r; }; }
/* Dawn nicht in Power-Karten */
const dawnPower = c => !!(c && CARDS[c.key] && CARDS[c.key].type === 'buff');
{ const _cs = canSocket; canSocket = function(c, g){
    if(c && g && !g.rune && g.type === 'dawngem' && dawnPower(c)) return 'Not in Po' + 'wer cards';
    return _cs.apply(this, arguments); }; }
{ const _gf = gemFx; gemFx = function(g){ const r = _gf.apply(this, arguments); return typeof r === 'string' ? r.replace('(heal cards only)', '(heal cards only, no Po' + 'wer cards)') : r; }; }
function dawnPowerSweep(){
  try { for(const id of Object.keys(S.heroes || {})){ const h = S.heroes[id]; if(!h || !h.deck) continue;
    for(const c of h.deck){ if(!dawnPower(c) || !c.gems || !c.gems.some(g => g.type === 'dawngem')) continue;
      h.gems = h.gems || []; c.gems = c.gems.filter(g => { if(g.type !== 'dawngem') return true; h.gems.push(g); return false; }); } } } catch(e){}
}
{ const _sf = startFight; startFight = async function(){ dawnPowerSweep(); return _sf.apply(this, arguments); }; }
