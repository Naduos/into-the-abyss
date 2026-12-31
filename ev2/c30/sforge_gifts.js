/* === Soulforger Rework V2, Phase 2 (14.12.): 44 Tailored Gifts der 22 freigeschalteten Subklassen (ohne Chainweaver, Runebinder) ===
   Quellen: /tmp/soulforger/gifts1-3.json (Werte/Texte je Variante N/U/F/FU/T), gift_regeln.md, entscheidungen.md.
   Aufbau: GF(key, spec, kind, o) legt einen CARDS-Eintrag ueber sfDefGift (sforge2.js) an. Werte je Variante als Liste [N, U, F, FU, T];
   Abweichungen von N landen in def.sfv (wird in stats() gemischt). Eigene Logik je Gift als C3H-Handler (ax.c3 = Gift-Schluessel),
   moeglichst durch Aufruf vorhandener Helfer (dbApply, m2SpiritFx, acRecite, summonServant, ...). Bilder: sforge_gifts_art.js.
   Gifts tragen keine Edelsteine, Foil/Upgrade gibt es nur ueber die Variante (stats()-Huelle in sforge2.js). */
{
const VN = ['N', 'U', 'F', 'FU', 'T'];
const arr = v => Array.isArray(v) ? v : [v, v, v, v, v];
const GT = K => K && K.c3t && !K.c3t.hero && !K.c3t.dead ? K.c3t : null;                       // gegnerisches Ziel
const live = () => CND_CTX && CND_CTX.live ? CND_CTX.h : null;
const liveT = () => { try { return CND_CTX && CND_CTX.live && CND_CTX.s ? cndTargets() : []; } catch(e){ return []; } };
const V = (x, b, k) => m2v(x[k], b(k));                                                      // Zahl, gruen wenn ueber N
const SFEL = {fire:'Fire', ice:'Ice', light:'Lightning'};                                   // Elementnamen im Text (einheitlich)
const SFG = {};                                                                              // Gift-Schluessel -> Beschreibung (fuer Tests/Doku)
function GF(key, name, spec, kind, o){
  const d = {name, rarity:'uncommon', type:o.type, c3kw:o.kw || [], ...(o.d || {})};
  const sfv = {U:{}, F:{}, FU:{}, T:{}};
  const put = (grp, k, a) => {                                                               // grp: null (Kartenfeld) | 'ax' | 'kx'
    a = arr(a);
    if(grp){ (d[grp] = d[grp] || {})[k] = a[0]; }
    else d[k] = a[0];
    VN.slice(1).forEach((v, i) => {
      if(a[i + 1] === a[0]) return;
      if(grp === 'kx'){ sfv[v].kx = sfv[v].kx || {...(d.kx || {})}; sfv[v].kx[k] = a[i + 1]; }
      else if(grp){ (sfv[v][grp] = sfv[v][grp] || {})[k] = a[i + 1]; }
      else sfv[v][k] = a[i + 1];
    });
  };
  for(const k in (o.f || {})) put(null, k, o.f[k]);
  for(const k in (o.ax || {})) put('ax', k, o.ax[k]);
  for(const k in (o.kx || {})) put('kx', k, o.kx[k]);
  if(o.kx){ for(const v of VN.slice(1)) if(sfv[v].kx) for(const k in d.kx) if(sfv[v].kx[k] === undefined) sfv[v].kx[k] = d.kx[k]; }
  if(o.hook){ C3H[key] = o.hook; d.ax = {...(d.ax || {}), c3:key}; }
  if(o.tgt === 'self') d.selfOnly = true;
  else if(o.tgt === 'enemy' && d.type !== 'attack') d.ax = {...(d.ax || {}), needT:1};
  else if(o.tgt === 'ally') d.allyTarget = true;
  else if(o.tgt === 'choose'){ d.choose = true; d.allyTarget = true; }
  if(o.txt) d.c3txt = o.txt;
  if(o.pre) d.txtPre = o.pre;
  if(o.stxt) d.txt = o.stxt;
  if(o.fix) d.c3fix = o.fix;
  if(['melody', 'dissrapper', 'popidol'].includes(spec)) d.sg = true;
  if(['elemental', 'druid', 'celestial'].includes(spec)) d.m2 = true;
  d.sfv = sfv; d.art = () => SVG['card_' + key] || SVG.sword(.9);
  d.costConverted = true; d.c3 = true; d.noRuneSlot = true; if(['templar', 'barbarian', 'gladiator'].includes(spec)) d.kr = true;
  SFG[key] = {name, spec, kind};
  return sfDefGift(key, d, spec, kind);
}
window.SFG_DEFS = SFG;
/* Gegnerziel (ax.needT) bei Block/Heilkarten: Regel steht jetzt im Grundtext von heroTargetable (ev2/rift.py), Test tests/needt_tgt_t.py */

/* ---------- Brawler: Knockout Champion ---------- */
GF('sf_gift_ko_off', 'Ringside Roar', 'knockout', 'off', {type:'skill', tgt:'self', f:{fury:[3, 4, 5, 6, 5], power:[1, 1, 1, 1, 2]}});
GF('sf_gift_ko_def', 'Taped Up', 'knockout', 'def', {type:'skill', tgt:'self', f:{guard:[1, 2, 2, 3, 2]},
  hook:{post:async (h) => { h.koLockR = S.round; h.guardLock = true; if(!PREVIEW) updateUnit(h); }},          // wie Standing Strong, aber nur bis zum naechsten eigenen Zug
  txt:() => ['You lose no Guard stacks until your next turn.']});

/* ---------- Brawler: Drunk Kung Fu Master ---------- */
GF('sf_gift_dm_off', 'Firewater Flask', 'drunkmaster', 'off', {type:'attack', f:{dmg:[2, 3, 3, 5, 3], hits:3, burn:[1, 1, 1, 1, 2], style:'off'}, d:{dm:true}});
GF('sf_gift_dm_def', 'Morning Draught', 'drunkmaster', 'def', {type:'attack', f:{guard:[1, 1, 1, 1, 2], dmg:[2, 3, 3, 5, 3], hits:2, style:'def'}, d:{dm:true}});

/* ---------- Brawler: Street Fighter at Night ---------- */
GF('sf_gift_sn_off', 'Unpaid Tab', 'nightfighter', 'off', {type:'skill', tgt:'enemy', f:{owed:[4, 5, 6, 8, 6]}, ax:{sfPb:[2, 2, 2, 2, 3]}, kw:['Payback'],
  hook:{post:async (h, c, s) => { const n = s.ax.sfPb; if(n > 0){ h.status.payback = (h.status.payback || 0) + n; if(window.mcPayback) mcPayback(h, n); if(!PREVIEW){ floatText(h, `+${n} Payback`, 'status-f'); updateUnit(h); } } }},
  txt:(s, x, b) => [`Gain ${V(x, b, 'sfPb')} Payback.`]});
GF('sf_gift_sn_def', 'On the House', 'nightfighter', 'def', {type:'block', tgt:'enemy', f:{block:[6, 8, 9, 12, 9]}, ax:{sfBr:1}, kw:['Bribed'],
  hook:{post:async (h, c, s, d, K) => { const t = GT(K); if(t) applyStatus(t, 'sfBribed', s.ax.sfBr); }},
  txt:(s, x, b) => [`Apply ${V(x, b, 'sfBr')} Bribed.`]});

/* ---------- Knight: Thornwarden ---------- */
GF('sf_gift_tw_off', 'Living Iron', 'templar', 'off', {type:'skill', tgt:'self', f:{thorns:[4, 5, 6, 8, 6]}, ax:{sfTw:[2, 2, 2, 2, 3]},
  hook:{post:async (h, c, s) => { if((h.status.taunt || 0) > 0 && s.ax.sfTw) applyStatus(h, 'thorns', s.ax.sfTw); }},
  txt:(s, x, b) => [cnd(!!(live() && (live().status.taunt || 0) > 0), `If you are Taunting: gain ${V(x, b, 'sfTw')} more Thorns.`)]});
GF('sf_gift_tw_def', 'Iron Shelter', 'templar', 'def', {type:'block', tgt:'self', f:{block:[8, 11, 12, 17, 12], thorns:[2, 2, 2, 2, 3]}});

/* ---------- Knight: Barbarian ---------- */
GF('sf_gift_bb_off', 'Bloodforged Fury', 'barbarian', 'off', {type:'skill', tgt:'self', kx:{turnDmg:[3, 4, 5, 6, 5]}, ax:{sfLo:[3, 3, 3, 3, 5]},
  hook:{post:async (h, c, s) => { if(krLo(h, 50) && s.ax.sfLo){ h.kxTurnDmg = (h.kxTurnDmg || 0) + s.ax.sfLo; krSyncNext(h); } }},
  txt:(s, x, b) => [cnd(krCnd(50), `Below 50% HP: +${V(x, b, 'sfLo')} more.`)]});
GF('sf_gift_bb_def', 'Bloodforged Resolve', 'barbarian', 'def', {type:'skill', f:{blockAll:[5, 7, 8, 11, 8]}, kx:{warcry:1}, ax:{sfLo:[3, 4, 4, 5, 4]},   // 17.12.: War Cry (Skill, ALLE Helden), kostet 1
  hook:{post:async (h, c, s) => { if(krLo(h, 50) && s.ax.sfLo) for(const u of living()) gainBlock(u, s.ax.sfLo, true); }},
  txt:(s, x, b) => [cnd(krCnd(50), `Below 50% HP: <b${x.sfLo > b('sfLo') ? ' class="up"' : ''}>${(s.blockAll || 0) + x.sfLo}</b> instead.`)]});
if(CARDS.sf_gift_bb_def) CARDS.sf_gift_bb_def.cost = 1;

/* ---------- Knight: Gladiator ---------- */
GF('sf_gift_gl_off', "Crowd's Verdict", 'gladiator', 'off', {type:'attack', f:{dmg:[8, 11, 12, 17, 12]}, ax:{sfDuel:[1, 1, 1, 1, 2]}, kw:['Duel'],
  hook:{post:async (h, c, s, d, K) => { const t = K.c3t; if(t && !t.hero && !t.dead && t.c3duel && t.c3duel.by === h.id){ t.c3duel.n += s.ax.sfDuel; c3DuelSync(t); if(!PREVIEW) updateUnit(t); } }},
  txt:(s, x, b) => [cnd(liveT().some(e => e.c3duel && live() && e.c3duel.by === live().id), `If the target is your Duel opponent: raise its Duel by ${V(x, b, 'sfDuel')}.`)]});
GF('sf_gift_gl_def', 'Gilded Scutum', 'gladiator', 'def', {type:'block', tgt:'self', f:{block:[7, 10, 11, 15, 11]}, ax:{sfDb:[3, 3, 3, 3, 5]}, kw:['Duel'],
  hook:{post:async (h, c, s) => { if(c3DuelOf(h) && s.ax.sfDb) gainBlock(h, s.ax.sfDb, true); }},
  txt:(s, x, b) => [cnd(!!(live() && c3DuelOf(live())), `If you have a Duel opponent: gain ${V(x, b, 'sfDb')} more Block.`)]});

/* ---------- Helfer: Rundenwechsel, kleine Status ---------- */
const MT = 'Mi' + 'ght';                                                                     // Anzeigename von status.power (Build ersetzt das Wort sonst im Quelltext)
Object.assign(STATUS, {
  sfGild:{icon:'contractIcon', tip:n => `Gilded Edge: your next attack this turn deals +${n} damage per hit.`},
  sfBack:{icon:'windowIcon', tip:(n, u) => `Whetted Shadow: your next Back Attack this turn deals +${n} damage${u && u.sfBackInv ? `, +${u.sfBackInv} more while you are Invisible` : ''}.`},
  sfKeep:{icon:'sgShowIcon', flag:true, tip:() => "Backstage Pass: you don't lose Cheer from hits until your next turn."},
});
Object.assign(STATUS_LABEL, {sfGild:'Gilded Edge', sfBack:'Whetted Shadow', sfKeep:'Backstage Pass'});
{ const _pc = plCounter; plCounter = function(h){                                           // Rundenbeginn: "diese Runde"-Wirkungen der Gifts enden
    const r = _pc.apply(this, arguments);
    try { if(h){ let ch = false;
      if(h.sfRnd != null && h.sfRnd < S.round){ for(const k of ['sfGild', 'sfBack', 'sfKeep']) if(h.status[k]){ delete h.status[k]; ch = true; } delete h.sfBackInv; delete h.sfLockN; delete h.sfTmpN; delete h.sfRnd; }
      if(ch && !PREVIEW) updateUnit(h); } } catch(e){}
    return r; }; }
const sfMark = h => { h.sfRnd = S.round; };

/* ---------- Assassin: Thief, Nightblade ---------- */
GF('sf_gift_th_off', 'Gilded Edge', 'thief', 'off', {type:'skill', tgt:'self', ax:{sfG:[4, 5, 6, 8, 6], sfGg:[2, 2, 2, 2, 3]},
  hook:{post:async (h, c, s) => { const n = s.ax.sfG + ((h.gold || 0) >= 100 ? s.ax.sfGg : 0); h.status.sfGild = (h.status.sfGild || 0) + n; sfMark(h); if(!PREVIEW) updateUnit(h); }},
  txt:(s, x, b) => [`Your next attack this turn deals ${V(x, b, 'sfG')} more damage per hit.`, cnd(!!(live() && (live().gold || 0) >= 100), `If you have 100+ Gold: ${V(x, b, 'sfGg')} more damage per hit.`)]});
GF('sf_gift_th_def', 'Lucky Buckler', 'thief', 'def', {type:'block', tgt:'self', f:{block:[5, 7, 8, 11, 8]}, ax:{thRoll:1, thAddB:1}, kw:['Roll'],
  txt:() => ['Roll: add the roll to the Block.']});
GF('sf_gift_nb_off', 'Whetted Shadow', 'assassin', 'off', {type:'skill', tgt:'self', ax:{sfB:[6, 8, 9, 12, 9], sfBi:[3, 3, 3, 3, 5]}, kw:['Invisible'],
  hook:{post:async (h, c, s) => { h.status.sfBack = (h.status.sfBack || 0) + s.ax.sfB; h.sfBackInv = (h.sfBackInv || 0) + s.ax.sfBi; sfMark(h); if(!PREVIEW) updateUnit(h); }},
  txt:(s, x, b) => [`Your next Back Attack this turn deals ${V(x, b, 'sfB')} more damage.`, cnd(!!(live() && live().status.invis), `If you are Invisible: ${V(x, b, 'sfBi')} more damage.`)]});
GF('sf_gift_nb_def', 'Shroud of Dusk', 'assassin', 'def', {type:'skill', tgt:'self', f:{block:[3, 4, 5, 6, 5], invis:true}, kw:['Invisible']});
{ const _ap = axPre; axPre = function(h, c, s, d){ const AX = _ap.apply(this, arguments);
    try { if(AX && AX.isAtk){ AX.sfG = h.status.sfGild || 0; AX.sfB = h.status.sfBack || 0; } } catch(e){} return AX; }; }
{ const _ah = axHitAdd; axHitAdd = function(h, s, t, AX){ let a = _ah.apply(this, arguments);
    try { if(AX && AX.isAtk){
      if(AX.sfG) a += AX.sfG;
      if(AX.sfB && s.atkType === 'back' && !AX.sfBDone){ AX.sfBDone = true; a += AX.sfB + (AX.invisStart ? (h.sfBackInv || 0) : 0); } } } catch(e){} return a; }; }
{ const _apo = axPost; axPost = async function(h, c, s, d, killed, AX){ const r = await _apo.apply(this, arguments);
    try { if(AX && AX.isAtk){
      if(AX.sfG){ delete h.status.sfGild; }
      if(AX.sfBDone){ delete h.status.sfBack; delete h.sfBackInv; }
      if(!PREVIEW) updateUnit(h); } } catch(e){} return r; }; }

/* ---------- Assassin: Plaguedoctor ---------- */
const sfAttackers = h => alive().filter(e => { try { return sfEnemyActive(e) && e.intent.dmg && atkTargets(e, e.intent).some(x => x[0] === h && x[1] > 0); } catch(x){ return false; } });
window.sfAttackers = sfAttackers;                                                           // fuer Tests
GF('sf_g_feveredtithe', 'Fevered Tithe', 'deathbringer', 'off', {type:'skill', tgt:'enemy', ax:{sfV:[8, 11, 12, 17, 12]}, kw:['Virulence', 'Infection', 'Outbreak'],
  hook:{pre:(h, c, s, d, t, r, K) => { K.sfWas = !!(t && !t.hero && t.status.dbInfect); },
    post:async (h, c, s, d, K) => { const t = GT(K); if(!t) return; dbApply(t, s.ax.sfV, h); if(K.sfWas && !t.dead) await dbSooner(t, 1); }},
  txt:(s, x, b) => [`Apply ${V(x, b, 'sfV')} Virulence.`, cnd(liveT().some(e => e.status.dbInfect), 'If the target was already Infected: its Infection breaks out 1 turn sooner.')]});
GF('sf_g_miasmamantle', 'Miasma Mantle', 'deathbringer', 'def', {type:'block', tgt:'self', f:{block:[8, 11, 12, 17, 12]}, ax:{sfV:[3, 3, 3, 3, 5]}, kw:['Virulence'],
  hook:{post:async (h, c, s) => { for(const e of sfAttackers(h)) if(!e.dead) dbApply(e, s.ax.sfV, h); }},
  txt:(s, x, b) => [`Apply ${V(x, b, 'sfV')} Virulence to every enemy that intends to attack you.`]});

/* ---------- Ranger: Deadeye ---------- */
GF('sf_g_perfectaim', 'Perfect Aim', 'deadeye', 'off', {type:'skill', tgt:'enemy', f:{mark:[10, 13, 15, 20, 15]}, ax:{sfLk:[1, 1, 1, 1, 2]}, kw:['Crit'],
  hook:{post:async (h, c, s) => { h.deLock = true; h.status.deLock = 1; h.sfLockN = s.ax.sfLk; sfMark(h); if(!PREVIEW) updateUnit(h); }},
  txt:(s, x) => [x.sfLk > 1 ? `Your next ${x.sfLk} Crit cards this turn Crit.` : 'Your next Crit card this turn Crits.']});
setTimeout(() => { const _pre = krPre; krPre = function(h, c, s, d, target, recipient){ const K = _pre.apply(this, arguments);   // spaet einhaengen: deadeye (archer.py) wird nach c30 geladen und setzt K.deLock
    try { if(K && K.deLock && h.sfLockN > 0){ h.sfLockN--; if(h.sfLockN > 0){ h.status.deLock = 1; if(!PREVIEW) updateUnit(h); } } } catch(e){} return K; }; }, 0);
GF('sf_g_defprecision', 'Defensive Precision', 'deadeye', 'def', {type:'block', tgt:'self', f:{block:[7, 10, 11, 15, 11]}, ax:{covSelf:[6, 6, 6, 6, 9]}, kw:['Cover'],
  txt:(s, x, b) => [`Gain ${V(x, b, 'covSelf')} Cover.`]});

/* ---------- Ranger: Stormweaver ---------- */
GF('sf_g_overchargedsoul', 'Overcharged Soul', 'stormweaver', 'off', {type:'skill', tgt:'self', ax:{c3:'sw', swSp:[3, 4, 5, 6, 5]}, kw:['Spark Arrow'],
  txt:(s, x, b) => [`Add ${V(x, b, 'swSp')} Spark Arrows to your hand.`]});
GF('sf_g_staticbarrier', 'Static Barrier', 'stormweaver', 'def', {type:'block', tgt:'self', f:{block:[8, 11, 12, 17, 12]}, ax:{c3:'sw', swCl:[2, 2, 2, 2, 3]}, kw:['Thundercloud'],
  txt:(s, x, b) => [`Gain ${V(x, b, 'swCl')} Thundercloud.`]});

/* ---------- Ranger: Rift Architect ---------- */
GF('sf_g_soulscribedrune', 'Soulscribed Rune', 'rift', 'off', {type:'skill', tgt:'self', f:{momentum:[2, 3, 2, 3, 3]}, ax:{c3:'rf', rfChalk:1, rfChoose:[0, 0, 2, 2, 3]}, kw:['Runes (Rift Architect)', 'Momentum (Archer)'],
  txt:(s, x) => [x.rfChoose ? `A card in your hand without a Rune gets 1 of ${x.rfChoose} Runes of your choice this fight.` : 'A card in your hand without a Rune gets a random Rune this fight.']});
GF('sf_g_relaybulwark', 'Relay Bulwark', 'rift', 'def', {type:'block', tgt:'self', f:{block:[7, 10, 11, 15, 11]}, ax:{c3:'rf', rfRelay:1}, kw:['Relay'],
  txt:(s, x, b, c) => CARDS.ra_crystalward.c3txt(s, x, b, c)});

/* ---------- Mage: Elemental Mage ---------- */
GF('sf_g_prismaticcore', 'Prismatic Core', 'elemental', 'off', {type:'attack', f:{dmg:[6, 8, 9, 12, 9]}, d:{elIcon:'fused', sfPick:'elem'}, kw:['Elements (Elemental Mage)'],
  pre:() => [`Choose <span class="kwy">${SFEL.fire}</span>, ${SFEL.ice} or <span class="kwy">${SFEL.light}</span>: this card counts as that element.`]});
GF('sf_g_rimeforgedward', 'Rimeforged Ward', 'elemental', 'def', {type:'block', tgt:'self', f:{block:[8, 11, 12, 17, 12]}, ax:{armIce:[3, 3, 3, 3, 5]}, d:{el:'ice'}, kw:['Elements (Elemental Mage)', 'Ice'],
  txt:(s, x, b) => [`The next enemy that hits you gets ${V(x, b, 'armIce')} Ice.`]});
{ const _m = m2Pre; m2Pre = function(h, c, s, d, target, recipient){                           // Prismatic Core: gewaehltes Element
    if(d && d.sfPick === 'elem'){ const M = h.m2 || {els:{}};
      const el = ({sfFire:'fire', sfIce:'ice', sfLight:'light'})[S.playOpt] || ['fire', 'ice', 'light'].find(e => !(M.els || {})[e]) || 'fire';
      c.sfEl = el; d = {...d, el}; }
    return _m.call(this, h, c, s, d, target, recipient); }; }
{ const _pd = playDispatch; playDispatch = function(a){
    try { const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card), d = c && CARDS[c.key];
      if(d && d.sfPick === 'elem' && !a.opt){
        const box = document.createElement('div'); box.id = 'optPick';
        const O = [['sfFire', 'Fire', 'Counts as a Fire card.'], ['sfIce', 'Ice', 'Counts as an Ice card.'], ['sfLight', 'Lightning', 'Counts as a Lightning card.']];
        box.innerHTML = `<div class="op-inner"><h3>${cardName(c)}: choose an element</h3>${O.map((o, k) => `<button class="op-btn" data-id="${o[0]}"><b>${k + 1}. ${o[1]}</b><span>${o[2]}</span></button>`).join('')}</div>`;
        $('#stage').appendChild(box);
        const done = id => { box.remove(); removeEventListener('keydown', key, true); if(id) dispatch({...a, opt:id}); else deselect(); };
        box.addEventListener('click', ev => { if(ev.target === box){ ev.stopPropagation(); done(null); } });
        const key = ev => { const n = +ev.key; if(n >= 1 && n <= 3){ ev.preventDefault(); ev.stopPropagation(); done(O[n - 1][0]); } if(ev.key === 'Escape'){ ev.stopPropagation(); done(null); } };
        addEventListener('keydown', key, true);
        box.querySelectorAll('.op-btn').forEach(b => b.onclick = ev => { ev.stopPropagation(); done(b.dataset.id); });
        return; } } catch(e){ console.error(e); }
    return _pd.apply(this, arguments); }; }

/* ---------- Mage: Druid ---------- */
GF('sf_g_wildsoulcalling', 'Wildsoul Calling', 'druid', 'off', {type:'skill', tgt:'self', f:{draw:[0, 1, 0, 1, 0]}, ax:{spirit:'pick', sfSp:[1, 1, 2, 2, 2]},
  hook:{post:async (h, c, s) => { h.m2sfx = s.ax.sfSp; }},
  pre:() => ['Choose a Spirit to transform into.'],
  txt:(s, x) => [x.sfSp > 1 ? `Gain its Spirit Card ${x.sfSp} more times.` : 'Gain its Spirit Card once more.']});
GF('sf_g_heartwoodaegis', 'Heartwood Aegis', 'druid', 'def', {type:'block', tgt:'self', f:{block:[7, 10, 11, 15, 11]},
  hook:{post:async (h) => { const M = h.m2; if(M && M.spirit) await m2SpiritFx(h, M.spirit, 1, false); }},
  txt:() => ["Trigger your current Spirit Card's effect."]});
{ const _op = m2OpenPick; m2OpenPick = function(h){ const n = h && h.m2sfx; if(h) delete h.m2sfx; const r = _op.apply(this, arguments); if(n && h.m2pick) h.m2pick.sfx = {n}; return r; }; }   // post laeuft vor dem Oeffnen der Auswahl
{ const _dp = m2DoPick; m2DoPick = async function(h){ const x = h && h.m2pick && h.m2pick.sfx; const r = await _dp.apply(this, arguments);
    try { if(x && !h.dead && x.n > 0) m2GenSpirit(h, x.n); } catch(e){} return r; }; }

/* ---------- Mage: Celestial Mage ---------- */
GF('sf_g_soulforgedhalo', 'Soulforged Halo', 'celestial', 'off', {type:'skill', tgt:'ally', f:{heal:[3, 4, 5, 6, 5], hits:2}, d:{cel:true}});
GF('sf_g_starforgedaegis', 'Starforged Aegis', 'celestial', 'def', {type:'skill', tgt:'ally', f:{block:[6, 8, 9, 12, 9]}, ax:{veil:[20, 20, 20, 20, 30]}, d:{cel:true},
  fix:(s, x, L, d) => { const i = L.findIndex(t => /Block/.test(t)); if(i >= 0) L[i] = L[i].replace(/^Gain /, 'The target gains '); },
  txt:(s, x, b) => [`The target takes ${V(x, b, 'veil')}% less damage until your next turn.`]});

/* ---------- Eldritch: Cthulhu's Acolyte ---------- */
GF('sf_g_choirforge', 'Choir of the Forge', 'acolyte', 'off', {type:'attack', f:{dmg:[6, 8, 9, 12, 9], corrupt:1}, ax:{c3:'acRecite'}, kw:['Whisper', 'Corruption'],
  txt:() => ['<br>All Whisper cards in your hand whisper now.']});   // eigene Zeile nach der Corruption-Marke (sonst haengt der Satz direkt dahinter)
GF('sf_g_lucidbulwark', 'Lucid Bulwark', 'acolyte', 'def', {type:'block', tgt:'self', f:{block:[7, 10, 11, 15, 11], sanity:[4, 4, 4, 4, 6]}});

/* ---------- Eldritch: Cthulhu's Dreamweaver ---------- */
GF('sf_gift_dw_off', 'Nightmare Lance', 'dreamweaver', 'off', {type:'attack', f:{dream:[3, 4, 5, 6, 5], dmg:[5, 5, 5, 5, 8], dreamFirst:true, nmBonus:{draw:1, energy:0}},
  fix:(s, x, L) => { for(let i = L.length - 1; i >= 0; i--) if(/Nightmare/.test(L[i])) L.splice(i, 1); L.push(cnd(false, 'If this causes a Nightmare: draw 1 card.')); }});
GF('sf_gift_dw_def', 'Dreamquilt', 'dreamweaver', 'def', {type:'block', tgt:'self', f:{block:[5, 7, 8, 11, 8]}, ax:{dwRev:1}, kw:['Reverie'],
  txt:(s, x, b, c) => CARDS.dw2_afterimage.c3txt(s, x, b, c)});

/* ---------- Eldritch: Cthulhu's Tidecaller ---------- */
GF('sf_gift_tc_off', 'Tidal Hatchling', 'tidecaller', 'off', {type:'skill', tgt:'self', ax:{sfAt:[0, 2, 4, 7, 4], sfFd:[5, 7, 8, 11, 8]}, kw:['Servants', 'Depth (Tidecaller)'],
  hook:{post:async (h, c, s) => { const L = servantsOf(h);
      if(L.length >= SERVANT_MAX){ const sv = L.filter(svAttacker).sort((a, b) => b.atk - a.atk)[0]; if(sv){ sv.atk += s.ax.sfFd; if(!PREVIEW){ floatText(h, `${SERVANTS[sv.key].name} +${s.ax.sfFd} attack`, 'status-f'); updateUnit(h); } } }
      else summonServant(h, 'spawn', {bonus:s.ax.sfAt}); }},
  txt:(s, x, b) => [`Summon a Drowned Spawn without spending Depth.${x.sfAt ? ` It gains +${V(x, b, 'sfAt')} attack.` : ''}`, `If you already have ${SERVANT_MAX} Servants: your strongest Servant gains +${V(x, b, 'sfFd')} attack instead.`]});
GF('sf_gift_tc_def', 'Kelp Bulwark', 'tidecaller', 'def', {type:'block', tgt:'self', f:{block:[5, 7, 8, 11, 8], perServantBlock:[2, 2, 2, 2, 3], depthGain:[1, 1, 1, 1, 2]}});

/* ---------- Singer: Melody ---------- */
GF('sf_gift_mel_off', 'Rousing Verse', 'melody', 'off', {type:'skill', tgt:'ally', ax:{sgPower:[2, 3, 3, 5, 3], sgCheer:[1, 1, 1, 1, 2]}, kw:['Cheer'],
  txt:(s, x, b) => [`The hero gains ${V(x, b, 'sgPower')} ${MT}.`, `Gain ${V(x, b, 'sgCheer')} Cheer.`]});
GF('sf_gift_mel_def', 'Soothing Coda', 'melody', 'def', {type:'block', tgt:'ally', f:{block:[5, 7, 8, 11, 8], heal:[3, 3, 3, 3, 5]}, ax:{sgMelCleanse:[1, 1, 1, 1, 2]}, kw:['Melancholy'],
  fix:(s, x, L) => { const i = L.findIndex(t => /Block/.test(t)), j = L.findIndex(t => /Heal/.test(t)); if(i < 0 || j < 0) return; const d = CARDS['sf_gift_mel_def'], u = (a, k) => `<b${a > d[k] ? ' class="up"' : ''}>${a}</b>`; L[i] = `The hero gains ${u(s.block, 'block')} Block and heals ${u(s.heal, 'heal')} HP.`; L.splice(j, 1); },
  txt:(s, x, b) => [cnd(!!(live() && sgMelLv(live(), 'melancholy') > 0), `In Melancholy: also remove ${V(x, b, 'sgMelCleanse')} debuff${x.sgMelCleanse > 1 ? 's' : ''} from the hero.`)]});

/* ---------- Singer: Diss Rapper ---------- */
GF('sf_gift_dr_off', 'Sixteen Bars', 'dissrapper', 'off', {type:'skill', tgt:'choose', ax:{sgChoose:1, sgHPower:[2, 3, 3, 5, 3], sgDVuln:[2, 3, 3, 5, 3], sgGiftHype:[1, 1, 1, 1, 2]}, kw:['Cheer', 'Boo'],
  stxt:(s, x, b) => sgChooseTxt(`the hero gains ${V(x, b, 'sgHPower')} ${MT}.`, `apply ${V(x, b, 'sgDVuln')} Vulnerable.`),
  txt:(s, x) => [x.sgGiftHype > 1 ? `Gain ${x.sgGiftHype} Cheer and ${x.sgGiftHype} Boo.` : 'Gain 1 Cheer and 1 Boo.']});
GF('sf_gift_dr_def', 'Crowd Cover', 'dissrapper', 'def', {type:'skill', tgt:'choose', ax:{sgChoose:1, sfHBlock:[7, 10, 11, 15, 11], sgHGuard:[1, 1, 1, 1, 2], sgDWeak:[2, 3, 3, 5, 3]},
  stxt:(s, x, b) => sgChooseTxt(`the hero gains ${V(x, b, 'sfHBlock')} Block and ${V(x, b, 'sgHGuard')} Guard.`, `apply ${V(x, b, 'sgDWeak')} Weak.`)});
{ const _se = sgSideEffects; sgSideEffects = async function(h, x, side, t, s){
    if(side === 'hype' && x && x.sfHBlock){ const r = t && t.hero && !t.dead ? t : h; gainBlock(r, x.sfHBlock, true); }
    return _se.apply(this, arguments); }; }

/* ---------- Singer: Pop Idol ---------- */
GF('sf_gift_pi_off', 'Encore Burst', 'popidol', 'off', {type:'attack', f:{dmg:[4, 5, 6, 8, 6], hits:2}, ax:{sgEncore:3}, stxt:(s, x) => sgEncTxt(s, x)});
GF('sf_gift_pi_def', 'Backstage Pass', 'popidol', 'def', {type:'block', tgt:'self', ax:{sfSp:[4, 5, 6, 8, 6]}, kw:['Spotlight', 'Cheer'],
  hook:{post:async (h, c, s) => { for(const u of living()) if(sgInSpot(u)) gainBlock(u, s.ax.sfSp, true); h.status.sfKeep = 1; sfMark(h); if(!PREVIEW) updateUnit(h); }},
  txt:(s, x, b) => [`Each Spotlight hero gains ${V(x, b, 'sfSp')} Block.`, "You don't lose Cheer from hits until your next turn."]});
{ const _ic = sgIdolCheer; sgIdolCheer = function(h, n){
    if(n < 0 && h && h.status && h.status.sfKeep && S.actor && !S.actor.hero) return;
    return _ic.apply(this, arguments); }; }

/* ---------- Soulbinder: Soulforger ---------- */
STATUS.sfTmp = {icon:'sfTemperIcon', tip:n => `Tempering Blow: your next ${n > 1 ? n + ' Prepare effects are' : 'Prepare effect is'} Tempered this round (+50%, not Tailored Gifts).`};
STATUS_LABEL.sfTmp = 'Tempering Blow';
GF('sf_gift_sf_off', 'Tempering Blow', 'soulforger', 'off', {type:'attack', f:{dmg:[6, 8, 9, 12, 9]}, ax:{sfTn:[1, 1, 1, 1, 2]}, kw:['Temper', 'Prepare'],
  hook:{post:async (h, c, s) => { h.sfTmpN = (h.sfTmpN || 0) + s.ax.sfTn; h.status.sfTmp = h.sfTmpN; sfMark(h); if(!PREVIEW) updateUnit(h); }},
  txt:(s, x, b) => [x.sfTn > 1 ? `Temper your next ${x.sfTn} Prepare effects this round (not Tailored Gifts).` : 'Temper your next Prepare this round (not Tailored Gifts).']});
GF('sf_gift_sf_def', 'Self-Forged Plate', 'soulforger', 'def', {type:'block', tgt:'self', f:{block:[4, 5, 6, 8, 6]}, ax:{sfPb:[5, 6, 7, 9, 7], sfPx:[5, 5, 5, 5, 7]}, kw:['Prepare', 'Incoming Damage'],
  hook:{post:async (h, c, s) => { sfPrepare(h.id, {block:s.ax.sfPb, tiers:[{cond:'dmg>=15', pkg:{block:s.ax.sfPx}}]}, {by:h.id}); }},
  txt:(s, x, b) => [`Prepare ${V(x, b, 'sfPb')} Block.`, `If Incoming Damage is 15+: prepare ${V(x, b, 'sfPx')} additional Block.`]});
{ const _sp = sfPrepare; sfPrepare = function(heroId, pkg, opts){                          // Tempering Blow: naechster Prepare des Soulforgers wird +50 % (ohne Gifts)
    try { const by = opts && opts.by ? S.heroes[opts.by] : null;
      if(!PREVIEW && by && by.sfTmpN > 0 && pkg && !pkg.tempered){
        const q = sfClone(pkg); let any = false;
        const up = o => { for(const k of SF_TEMPER_KEYS) if(o[k] > 0){ o[k] = sfUp(o[k]); any = true; } (o.tiers || []).forEach(t => t.pkg && up(t.pkg)); };
        up(q);
        if(any){ pkg = q; by.sfTmpN--; if(by.sfTmpN > 0) by.status.sfTmp = by.sfTmpN; else delete by.status.sfTmp; updateUnit(by); } } } catch(e){ console.error(e); }
    return _sp.call(this, heroId, pkg, opts); }; }
}
