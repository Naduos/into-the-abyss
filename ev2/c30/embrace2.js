/* ===== Crimson Embrace (Nutzer 05.12.): jeder Held waehlt fuer sich (A Taste / The Embrace / Refuse), alle duerfen.
   Gabe als dauerhaftes Statussymbol unter dem Helden (Vampir), Wert aus h.embrace / h.taste abgeleitet, Sync an festen Stellen (Koop). */
(() => {
SVG.vampEmbraceIcon = `<svg width="16" height="18" viewBox="0 0 40 46"><path d="M20 30 Q12 22 3 24 Q7 18 4 12 Q12 14 15 9 Q18 14 20 12 Q22 14 25 9 Q28 14 36 12 Q33 18 37 24 Q28 22 20 30Z" fill="#3a1630" stroke="#14040e" stroke-width="2.4" stroke-linejoin="round"/><circle cx="20" cy="26" r="9" fill="#c01a2a" stroke="#3a0408" stroke-width="2.4"/><path d="M15 25 L17 32 L19 25 M21 25 L23 32 L25 25" fill="#fff" stroke="#3a0408" stroke-width="1.2" stroke-linejoin="round"/><path d="M15 21 Q18 19 21 20" stroke="#ff8a9a" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
SVG.vampTasteIcon = `<svg width="16" height="18" viewBox="0 0 40 46"><path d="M10 6 H30 Q30 22 20 26 Q10 22 10 6Z" fill="#e8b84a" stroke="#3a2008" stroke-width="2.6"/><path d="M12.5 10 H27.5 Q27 20 20 23 Q13 20 12.5 10Z" fill="#c01a2a"/><path d="M20 26 V36 M13 38 H27" stroke="#3a2008" stroke-width="3" stroke-linecap="round"/><path d="M20 26 V36 M14 38 H26" stroke="#e8b84a" stroke-width="1.4" stroke-linecap="round"/><path d="M15 12 Q17 11 19 12" stroke="#ff9aa8" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
STATUS.vampEmbrace = {icon:'vampEmbraceIcon', flag:true, tip:() => 'The Crimson Embrace: +1 damage and heal 1 HP per hit. Permanent.'};
STATUS.vampTaste = {icon:'vampTasteIcon', flag:true, tip:() => 'A Taste of Blood: heal 15% of the damage you deal until the biome boss is defeated.'};
Object.assign(STATUS_LABEL, {vampEmbrace:'Crimson Embrace', vampTaste:'A Taste of Blood'});
LOCKED_BUFFS.add('vampEmbrace'); LOCKED_BUFFS.add('vampTaste');
const vSync = h => { if(!h || !h.hero || !h.status) return;
  if(h.embrace) h.status.vampEmbrace = 1; else delete h.status.vampEmbrace;
  if(h.taste !== undefined && h.taste === S.biomeIdx) h.status.vampTaste = 1; else delete h.status.vampTaste; };
const vSyncAll = () => { try { heroList().forEach(vSync); } catch(x){} };
{ const _sr = startRound; startRound = async function(){ vSyncAll(); const r = await _sr.apply(this, arguments); vSyncAll(); return r; }; }
{ const _sf = startFight; startFight = async function(){ vSyncAll(); return _sf.apply(this, arguments); }; }

try { const D = (typeof EV2 !== 'undefined' && EV2.embrace) || null; const T = D || (typeof EV_DEFS !== 'undefined' && EV_DEFS.embrace);
  for(const o of [EV2 && EV2.embrace, typeof EV3 !== 'undefined' && EV3.embrace].filter(Boolean)){ if(o.story) o.story = [o.story[0], '"Drink," she smiles, "each of you who dares. A taste – or the full embrace."']; if('rules' in o) o.rules = 'Every hero chooses for themselves. Any number of heroes may drink.'; } } catch(x){}
EV3_ACT.embrace = async (ev, a, h) => {
  if(a.op !== 'drink') return 'next';
  if(!h || h.dead) return;
  ev.picked = ev.picked || {};
  if(ev.picked[h.id]) return;
  if(a.v === 'embrace' && h.embrace) return;
  ev.picked[h.id] = a.v; const sn = GXS();
  if(a.v === 'taste'){ const d = Math.round(h.maxHp * .1); h.taste = S.biomeIdx; h.tasteHp = (h.tasteHp || 0) + d; evLoseMax(h, d); GXE(sn, {title:'A taste of blood', theme:'crimson', notes:[`${h.name}: heal 15% of the damage dealt until the biome boss`]}) || toast(`${h.name} took a taste`); }
  if(a.v === 'embrace'){ const d = Math.round(h.maxHp * .2); evLoseMax(h, d); h.embrace = true; S.embraced = S.embraced || h.id; GXE(sn, {title:'The Crimson Embrace', theme:'crimson', notes:[`${h.name}: forever +1 damage and heal 1 HP per hit`, 'Campfires heal only 15%, Sun-Sick in the desert']}) || toast(`${h.name} accepted the Embrace`); }
  vSync(h); updateUnit(h);
  if(heroList().filter(x => !x.dead).every(x => ev.picked[x.id])) return ev2Finish();
  return;
};
EV3_PANEL.embrace = ev => {
  const P = ev.picked || {}, W = evMyHeroes().filter(h => !h.dead && !P[h.id]);
  if(!W.find(h => h.id === ev2Sel.id)) ev2Sel.id = W.length ? W[0].id : null;
  const cur = ev2Sel.id && S.heroes[ev2Sel.id];
  const NAME = {taste:'A Taste', embrace:'The Embrace', refuse:'Refused'};
  const strip = heroList().filter(h => !h.dead).map(h => { const p = P[h.id];
    return `<button class="ev2-hero${cur === h ? ' cur' : ''}${p ? ' done' : ''}" data-h="${h.id}" ${mine(h.id) && !p ? '' : 'disabled'}>${heroPortrait(h.id, 30, true)}<span><b>${h.name}</b><small>${h.hp}/${h.maxHp} HP</small><i>${p ? '✓ ' + NAME[p] : cur === h ? 'chooses now' : mine(h.id) ? 'click to choose' : pName(S.roles[h.id])}</i></span></button>`; }).join('');
  const objs = [
    {id:'taste', icon:'taste', name:'A Taste', lines:['Until the biome boss: heal 15% of the damage you deal.', 'Price: lose 10% of your max HP until then.'], off:!cur ? 'Choose a hero' : ''},
    {id:'embrace', icon:'embrace', name:'The Embrace', lines:['Forever: +1 damage and heal 1 HP per hit.', 'Price: lose 20% of your max HP permanently. Campfires heal only 15%. Sun-Sick: the desert always burns you twice.'], off:!cur ? 'Choose a hero' : cur.embrace ? 'Already embraced' : ''},
    {id:'refuse', icon:'leave', name:'Refuse', lines:['Do not drink.'], off:!cur ? 'Choose a hero' : ''}].map(o => ev2Obj(o, 'drink')).join('');
  return `<div class="ev2-heroes">${strip}</div><div class="ev2-objs n3 wide">${objs}</div><p class="evx-note">${cur ? `What does <b>${cur.name}</b> do?` : 'Waiting for the other heroes.'}</p>`;
};
})();
