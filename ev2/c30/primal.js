/* === Primal Calling + 5 Primal Cards (06.12., Druid): Auswahl-Dialog, Spirit-gebundene Legendaries, Fading am Zugende ===
   Primal Calling (0 Energie, Legendary): Dialog wie Elemental Cataclysm, Wahl als `opt` der Spielaktion (Koop deterministisch).
   Die gewaehlte Primal Card (c.primal) landet in der Hand (tmp+follow: behaelt Kosten, Vanish), nur spielbar im passenden Spirit, Fading am Zugende. */
{
const PRM = {wolf:'c3_spw_frenzy', deer:'c3_spd_grace', bear:'c3_spb_bulwark', raven:'c3_spr_council', spider:'c3_sps_venom'};
const PRM_KEYS = Object.keys(PRM), PRM_CARDS = Object.values(PRM);
const isPrm = k => PRM_CARDS.includes(k) || k === 'c3_primalcall';
const REQ = sp => cnd(cndOn('spirit', sp), `Requires ${M2_SPIRITS[sp].name}.`);
const KWP = ['Primal Card', 'Fading'];
FOIL_FIELDS.ax.push('venomOthers');
c3Add({
  c3_primalcall:  {name:'Primal Calling', rarity:'legendary', cost:0, type:'skill', ax:{c3:'primalcall'}, up:{}, upText:'Upgraded Primal Card', c3kw:['Primal Card'],
    c3txt:(s, x, b, c) => { const u = !!(s && s.upgraded), f = !!(c && isFoil(c));
      return [`Choose ${u ? 'an <b class="up">upgraded</b>' : 'a'}${f ? ' <b class="up">Foil</b>' : ''} Primal Card and add it to your hand.`]; }},
  c3_spw_frenzy:  {name:'Pack Frenzy', rarity:'legendary', token:true, noPool:true, cost:3, type:'attack', dmg:7, hits:4, weak:1, ax:{c3:'primreq', spReq:'wolf'}, up:{hits:1}, upText:'7 damage 5 times', c3kw:KWP,
    c3txt:() => [REQ('wolf')]},
  c3_spd_grace:   {name:'Verdant Grace', rarity:'legendary', token:true, noPool:true, cost:3, type:'skill', healAll:20, ax:{c3:'primreq', spReq:'deer', cleanseAll:1}, up:{healAll:5}, upText:'Heal ALL 25', c3kw:[...KWP, 'Cleanse'],
    c3txt:() => ['Remove ALL debuffs from ALL heroes.', REQ('deer')]},
  c3_spb_bulwark: {name:'Ursine Bulwark', rarity:'legendary', token:true, noPool:true, cost:3, type:'block', blockAll:25, ax:{c3:'primreq', spReq:'bear', drAll:25, drT:2}, up:{blockAll:10, ax:{drAll:10}}, upText:'35 Block, 35%', c3kw:[...KWP, 'Damage Reduction'],
    c3txt:(s, x, b) => [`ALL heroes take ${C3V(x, b, 'drAll')}% less damage for <b>${x.drT}</b> turns.`, REQ('bear')]},
  c3_spr_council: {name:"Raven's Council", rarity:'legendary', token:true, noPool:true, cost:3, type:'skill', drawAll:3, ax:{c3:'primreq', spReq:'raven', ravAllE:1}, up:{drawAll:1}, upText:'Draw 4', c3kw:KWP,
    c3txt:(s, x) => [`ALL heroes gain <b>${x.ravAllE}</b> Energy.`, REQ('raven')]},
  c3_sps_venom:   {name:'Queen of Venom', rarity:'legendary', token:true, noPool:true, cost:3, type:'skill', poison:15, ax:{c3:'primreq', spReq:'spider', needT:1, venomOthers:9}, up:{poison:5, ax:{venomOthers:3}}, upText:'Poison 20, 12 to the others', c3kw:KWP,
    c3txt:(s, x, b) => [`Apply ${C3V(x, b, 'venomOthers')} Poison to ALL other enemies.`, REQ('spider')]},
}, 'mage', 'druid');
for(const k in PRM_ARTS){ CARD_ART[k] = PRM_ARTS[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${PRM_ARTS[k]}</svg>`; CARDS[k].art = () => SVG['card_' + k]; try { delete ART_V2[k]; } catch(e){} }
// Gaia's Embrace / Primordial Guardian: nicht mehr im Druidenpool (Ersatz: Primal Cards); alte Decks behalten sie
CARDS.gaiaembrace.noPool = true; CARDS.primordial.noPool = true;
// Hover-Begriff
GLOSS_STATUS.push(['m2spiritIcon', 'Primal Card', 'A Legendary card bound to one Spirit. It can only be played while you are in that Spirit. Primal Cards fade at the end of your turn and vanish after use. They cannot hold gems.']);
KW_TERMS['Primal Card'] = ['Primal Cards', 'Primal Card']; try { KW_SCAN = null; } catch(e){}
// Textzeile "Fading" direkt vor Vanish (Vanish bleibt ganz unten)
{ const _cd = cardDesc; cardDesc = function(c){ let o = _cd.apply(this, arguments);
    try { if(c && PRM_CARDS.includes(c.key)) o = o.replace(/<b class="vanishkw">(?:(?!<\/b>)[\s\S])*Vanish(?:(?!<\/b>)[\s\S])*<\/b>/, m => '<b class="vanishkw"><span class="kwy">Fading</span></b> ' + m); } catch(e){} return o; }; }
// Spielbarkeit: nur im passenden Spirit (wird bei jeder Darstellung neu geprueft; kein Feld `spirit:` = keine Spirit Card)
C3H.primreq = {need:(h, s) => h.m2 && h.m2.spirit === s.ax.spReq ? '' : `Requires ${M2_SPIRITS[s.ax.spReq].name}`,
  post:async (h, c, s, d, K) => { if(s.ax.ravAllE) living().forEach(u => c3Energy(u, s.ax.ravAllE));
    if(s.ax.venomOthers){ const t = K.c3t, pa = S.actor; S.actor = h;
      for(const e of alive()) if(e !== t){ applyStatus(e, 'poison', s.ax.venomOthers); if(!PREVIEW) try { gxDebuff(e, 'poison'); } catch(er){} } S.actor = pa; } }};
// Primal Calling: gewaehlte Primal Card in die Hand
const prmDefault = h => (h.m2 && PRM[h.m2.spirit]) ? h.m2.spirit : 'wolf';
C3H.primalcall = {post:async (h, c, s, d, K) => {
  const sp = PRM[K.opt] ? K.opt : prmDefault(h), key = PRM[sp];
  if(h.dead) return;
  if(h.hand.length >= MAX_HAND){ if(!PREVIEW) floatText(h, 'Hand full', 'status-f'); return; }
  addTempCard(h, key, 1, true, null, !!c.upgraded, isFoil(c));
  const nc = h.hand[h.hand.length - 1]; if(nc && nc.key === key){ nc.primal = true; nc.gems = []; } }};
// Foil der Grundkarte: nur die erzeugte Karte ist Foil (kein "draw 1")
{ const _af = applyFoil; applyFoil = function(s, d){ if(s.ax && s.ax.c3 === 'primalcall') return; return _af.apply(this, arguments); }; }
// Kennzeichen fuer den Dialog
{ const _sh = m2StatsHook; m2StatsHook = function(c, s, d){ const r = _sh.apply(this, arguments); try { if(s.ax && s.ax.c3 === 'primalcall') s.primalPick = true; } catch(e){} return r; }; }
// Keine Edelsteine: keine Sockel, Einsetzen abgelehnt
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments); try { if(isPrm(c.key)){ const so = el.querySelector('.sockets'); if(so) so.innerHTML = ''; } } catch(e){} return el; }; }
{ const _cs = canSocket; canSocket = function(c, g){ if(c && isPrm(c.key)) return 'Gems have no effect on this card'; return _cs.apply(this, arguments); }; }
// Auswahl-Dialog (Layout wie Elemental Cataclysm), Wahl laeuft als `opt` der Spielaktion
function prmPick(a, h, c){
  const box = document.createElement('div'); box.id = 'optPick'; box.className = 'cataPick';
  box.innerHTML = `<div class="op-inner cata-inner"><h3>Primal Calling – choose a Primal Card</h3><div class="cata-row"></div></div>`;
  const row = box.querySelector('.cata-row');
  const opts = PRM_KEYS.map((sp, k) => ({id:'prm' + k, key:PRM[sp], upgraded:!!c.upgraded, foil:!!c.foil, gems:[], tmp:true, follow:true, primal:true}));
  h.hand.push(...opts);                                              // kurz in der Hand: dann zeigt die Bedingung des aktiven Spirits gruen
  try { opts.forEach((o, k) => { const w = document.createElement('div'); w.className = 'cata-opt'; w.dataset.id = PRM_KEYS[k];
      w.appendChild(makeCard(o)); w.insertAdjacentHTML('beforeend', `<span class="cata-key">${k + 1}</span>`); row.appendChild(w); }); }
  finally { h.hand = h.hand.filter(x => !opts.includes(x)); }
  $('#stage').appendChild(box); row.querySelectorAll('.card').forEach(el => { try { fitCardDesc(el); } catch(e){} });
  const done = id => { box.remove(); removeEventListener('keydown', key, true); if(id) dispatch({...a, opt:id}); else deselect(); };
  box.addEventListener('click', ev => { if(ev.target === box){ ev.stopPropagation(); done(null); } });
  const key = ev => { const n = +ev.key; if(n >= 1 && n <= PRM_KEYS.length){ ev.preventDefault(); ev.stopPropagation(); done(PRM_KEYS[n - 1]); } if(ev.key === 'Escape'){ ev.stopPropagation(); done(null); } };
  addEventListener('keydown', key, true);
  row.querySelectorAll('.cata-opt').forEach(w => { w.onmouseenter = () => { try { AUDIO.sfx('swirl'); } catch(e){} }; w.onclick = ev => { ev.stopPropagation(); done(w.dataset.id); }; });
}
{ const _pd = playDispatch; playDispatch = function(a){
    const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card), st = c && !PREVIEW && stats(c);
    if(st && st.primalPick && !a.opt) return prmPick(a, h, c);
    return _pd.apply(this, arguments); }; }
// Fading: ungespielte Primal Cards verschwinden am Zugende (nicht in Ablage/Zugstapel)
function prmFade(h){ if(h && h.hand && h.hand.some(c => c.primal)){ h.hand = h.hand.filter(c => !c.primal); if(!PREVIEW) try { renderHand(); } catch(e){} } }
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){ try { prmFade(h); } catch(e){} return _f.apply(this, arguments); }; }
{ const _e = enemyTurn; enemyTurn = async function(){ try { if(!PREVIEW) for(const h of heroList()) prmFade(h); } catch(e){} return _e.apply(this, arguments); }; }
}
