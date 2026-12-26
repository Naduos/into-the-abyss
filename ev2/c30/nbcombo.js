/* ===== Nightblade: Combo-Ketten (02.12.) – 15 Karten + 4 Follow-up-Tokens, Combo-Anzeige, Edelstein "Twin Blade" =====
   Keyword "Combo (X)": wirkt, wenn die direkt davor gespielte Karte in diesem Zug X war (Back Attack, Skill oder Follow up).
   Ein Follow-up zählt als seine Kartenart UND als Follow up. "Combo:" im Kartennamen = die Karte legt ein Follow up auf die Hand (vorhandene followUp-Logik).
   Zustand (alles deterministisch, Teil von stateStr): h.nbLast = {b, s, f} der zuletzt gespielten Karte (0/1), h.nbFuN = Follow-ups diesen Zug,
   h.nbLastFu = {key, up, foil} des letzten Follow-ups, h.nbPerfectR (Flawless einmal pro Zug), h.nbPrismR (Prismatic einmal pro Zug).
   Zurück auf null: Zugbeginn, Zugende, Kampfende. h.nbPrev = Vorkarte der gerade gespielten Karte (während des Spielens).
   ax: nbDrawSk (Skill-Combo: ziehen), nbFuStab (Back-Combo: Follow up Stab), nbInvis (Back-Combo: Invisible), nbAgain (Follow-up-Combo: Schaden nochmal),
       nbFuFade (Skill-Combo: Follow up Slip into Shadow), nbVuln (Token Grip), nbDraw (Token Slip), nbCopy (Same Cut), nbPer (Final Cut),
       nbFoilFu (Hidden Blades: Foil = 3 Stabs), gemFu/gemFu2 (Edelstein Twin Blade: Stufe). */
Object.assign(SVG, NBC_ICONS);
for(const k in NBC_ARTS){ CARD_ART[k] = NBC_ARTS[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${NBC_ARTS[k]}</svg>`; }
SVG.nbPrismIcon = (typeof prismGemShape === 'function') ? prismGemShape(18) : SVG.nbSeamIcon;
const NBC = 'Combo (Nightblade)';
GLOSS_STATUS.push(
  ['nbSeamIcon', NBC, 'A card with "Combo:" in its name adds a Follow up card to your hand. Combo (X) on a card works if the card you played right before it this turn was X: Back Attack, Skill or Follow up. A Follow up counts as its own type too (Back Attack or Skill). Any other card breaks the chain.'],
  ['nbCadenceIcon', 'Steel Cadence (Buff)', 'Until the end of the fight: whenever you play a Follow up card, the last enemy takes damage. Playing it again adds to it.'],
  ['nbEdgeIcon', 'Endless Edge (Buff)', 'Until the end of the fight: your Follow up cards always count as Combo and deal extra damage. Playing it again adds to it.'],
  ['nbPerfectIcon', 'Flawless Sequence (Buff)', 'Until the end of the fight: the first time each turn a Combo effect works, gain 1 Energy and draw cards. Playing it again draws more.']);
Object.assign(KW_TERMS, {[NBC]:['Combo']});
try { KW_SCAN = null; } catch(e){}
Object.assign(STATUS, {
  nbCadence:{icon:'nbCadenceIcon', tip:n => `Steel Cadence (buff): whenever you play a Follow up card, the last enemy takes ${n} damage.`},
  nbEdge:{icon:'nbEdgeIcon', tip:n => `Endless Edge (buff): your Follow up cards always count as Combo and deal ${n} more damage.`},
  nbPerfect:{icon:'nbPerfectIcon', tip:n => `Flawless Sequence (buff): the first time each turn a Combo effect works, gain 1 Energy and draw ${n} ${n === 1 ? 'card' : 'cards'}.`},
  nbPrism:{icon:'nbPrismIcon', flag:true, locked:true, tip:() => 'Prismatic Twin Blade (in your deck): the first Follow up card you play each turn gains 4 Block.'},
});
Object.assign(STATUS_LABEL, {nbCadence:'Steel Cadence', nbEdge:'Endless Edge', nbPerfect:'Flawless Sequence', nbPrism:'Prismatic Twin Blade'});
try { LOCKED_BUFFS.add('nbPrism'); } catch(e){}
FOIL_FIELDS.ax.push('nbDrawSk', 'nbVuln', 'nbDraw', 'nbPer');
CULL_T[4] = {dmg:[10, 13, 15, 20], n:[20, 25, 25, 30], m:[12, 15, 18, 22]};   // Killing Thrust: Schwelle % und Boss-Wert je Variante

/* ---------- Zustand ---------- */
const nbKindOf = (c, s, d) => ({b:s.atkType === 'back' ? 1 : 0, s:d.type === 'skill' ? 1 : 0, f:c.follow ? 1 : 0});
const nbMatch = (L, k) => !!L && (k === 'back' ? L.b : k === 'skill' ? L.s : L.f);
const nbEdgeOn = (h, c) => !!(c && c.follow && h && h.status && h.status.nbEdge);
const nbNow = (h, c, k) => !!h && (nbEdgeOn(h, c) || nbMatch(h.nbLast, k));       // Vorschau auf der Hand
function nbClear(h){ if(h){ h.nbLast = null; h.nbPrev = null; h.nbFuN = 0; h.nbLastFu = null; h.nbPerfectR = 0; h.nbPrismR = 0; } }
{ const _ts = krTurnStart; krTurnStart = function(h){ const r = _ts.apply(this, arguments); nbClear(h); return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); nbClear(h); return r; }; }
{ const _fe = krFightEnd; krFightEnd = function(h){ const r = _fe.apply(this, arguments); nbClear(h); if(!PREVIEW && h && h.status) delete h.status.nbPrism; return r; }; }
{ const _te = plTeamTurnEnd; plTeamTurnEnd = function(){ const r = _te.apply(this, arguments);
    try { for(const h of heroList()){ nbClear(h); if(!PREVIEW) updateUnit(h); } } catch(e){}
    return r; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const h of heroList()){ const L = h.nbLast; t += `|nb${h.id}:${L ? L.b + '' + L.s + L.f : '-'}:${h.nbFuN || 0}:${h.nbPerfectR || 0}`; } } catch(e){}
    return t; }; }
{ const _co = cndOn; cndOn = function(key, n){
    if(key === 'nbc'){ const x = CND_CTX; return !!(x && x.live && x.h && nbNow(x.h, x.c, n)); }
    if(key === 'nbFu'){ const x = CND_CTX; return !!(x && x.live && x.h && x.h.nbLastFu); }
    return _co.apply(this, arguments); }; }

/* ---------- Prismatic Twin Blade: im Deck ---------- */
const nbPrismOn = h => !!(h && (h.deck || []).some(c => (c.gems || []).some(g => !g.rune && g.type === 'twinblade' && g.tier >= 6)));
{ const _fg = fuGems; fuGems = function(){ const r = _fg.apply(this, arguments);       // Follow-up-Karten erben den Twin-Blade-Edelstein nie (sonst Endlosketten)
    try { if(r && r.gems) r.gems = r.gems.filter(g => g.type !== 'twinblade'); } catch(e){}
    return r; }; }

/* ---------- Werte ---------- */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { const x = s.ax;
      if(inCombat() && s.dmg > 0){
        const o = c3Owner(c);
        if(o && c.follow && o.status && o.status.nbEdge) s.dmg += o.status.nbEdge;                      // Endless Edge
        if(o && x && x.nbPer) s.dmg += x.nbPer * (o.nbFuN || 0);                                          // The Final Cut
      }
    } catch(e){}
    return s; }; }
{ const _af = applyFoil; applyFoil = function(s, d){
    if(s.ax && s.ax.nbFoilFu){ const c0 = s.cost, r = _af.apply(this, arguments); s.cost = c0; delete s.foilCost; if(s.followUp) s.followUp = {...s.followUp, n:3}; return r; }   // Hidden Blades: Foil = 3 Stabs
    return _af.apply(this, arguments); }; }
const NB_GEMFU = {3:'sq_t_stab', 4:'sq_t_grip', 5:'sq_t_thrust', 6:'sq_t_thrust'};

{ const _gd = c3GemDouble; c3GemDouble = function(s, d, c){     // Einzeltreffer-Doppelwert nur ohne Combo-Zusatztreffer (Anzeige wie beim Spielen)
    try { if(s && s.ax && s.ax.nbAgain && c && inCombat()){ const h = c3Owner(c); if(h && nbNow(h, c, 'follow')) return; } } catch(e){}
    return _gd.apply(this, arguments); }; }
/* ---------- Spielen: Vorkarte merken, Combo-Entscheidungen, danach Wirkungen ---------- */
{ const _pre = krPre; krPre = function(h, c, s, d, target, recipient){
    const prev = h.nbLast || null; h.nbPrev = prev;
    const edge = nbEdgeOn(h, c), ok = k => edge || nbMatch(prev, k);
    const x = s.ax || {}, N = {hit:false};
    const use = (cond, fn) => { if(cond && ok(cond)){ N.hit = true; fn && fn(); return true; } return false; };
    if(x.nbDrawSk) use('skill', () => { s.draw = (s.draw || 0) + x.nbDrawSk; });
    if(x.nbInvis) use('back', () => { s.invis = true; });
    if(x.nbAgain) use('follow', () => { s.hits = (s.hits || 1) + 1; c3GemUndo(s, c); });
    if(x.nbDraw) use('back', () => { s.draw = (s.draw || 0) + x.nbDraw; });
    if(x.nbFuStab) N.fuStab = use('back');
    if(x.nbFuFade) N.fuFade = use('skill');
    if(x.nbVuln) N.vuln = use('back');
    const K = _pre.apply(this, arguments);
    K.nb = N;
    h.nbLast = nbKindOf(c, s, d);                                                                       // ab jetzt ist DIESE Karte die letzte
    if(c.follow){ h.nbFuN = (h.nbFuN || 0) + 1; h.nbLastFu = {key:c.key, up:!!c.upgraded, foil:!!c.foil}; }
    if(!PREVIEW) try { updateUnit(h); } catch(e){}
    return K; }; }
{ const _po = krPost; krPost = async function(h, c, s, d, K){
    const r = await _po.apply(this, arguments);
    try {
      if(h.dead || !s) return r;
      const x = s.ax || {}, N = (K && K.nb) || {};
      const tok = (key, up, foil) => { if(CARDS[key]) addTempCard(h, key, 1, true, null, up, foil, c); };
      if(N.fuStab) tok('sq_t_stab', !!c.upgraded, !!c.foil);
      if(N.fuFade) tok('sq_t_fade', !!c.upgraded, !!c.foil);
      if(N.vuln && x.nbVuln){ for(const t of (K.c3hits || [])) if(!t.dead && t.hp > 0) applyStatus(t, 'vulnerable', x.nbVuln); }
      if(x.nbCopy && h.nbLastFu && CARDS[h.nbLastFu.key]){ const f = h.nbLastFu; addTempCard(h, f.key, 1, true, null, f.up, f.foil, null); }
      if(c.follow && h.status.nbCadence){ const t = rearmost(); if(t && !t.dead) c3OwnerHit(h, t, h.status.nbCadence); }               // Steel Cadence
      if(c.follow && nbPrismOn(h) && h.nbPrismR !== 1){ h.nbPrismR = 1; gainBlock(h, 4, true); }                                        // Prismatic Twin Blade
      if(N.hit && h.status.nbPerfect && h.nbPerfectR !== 1){ h.nbPerfectR = 1; c3Energy(h, 1); drawCards(h, h.status.nbPerfect); }       // Flawless Sequence
      if((x.gemFu || x.gemFu2) && d.type === 'attack' && (c.gems || []).some(g => g.type === 'twinblade')){                              // Edelstein Twin Blade
        for(const t of [x.gemFu, x.gemFu2]) if(t && NB_GEMFU[t]) tok(NB_GEMFU[t], t >= 6 || !!c.upgraded, t >= 6 || !!c.foil); }
      if(!PREVIEW) updateUnit(h);
    } catch(e){ console.error(e); }
    return r; }; }

/* ---------- Texte, Keywords ---------- */
const NBN = n => n === 1 ? 'card' : 'cards';
const NBC_L = (k, label, body) => cnd(cndOn('nbc', k), `<b>Combo</b> (${label}): ${body}`);
{ const _kw = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw.apply(this, arguments);
    try { if(s && s.ax && s.ax.gemFu) { add('Follow up'); } if(d && /^Combo:/.test(d.name || '')) add(NBC); } catch(e){}
    return r; }; }
{ const _cd = cardDesc; cardDesc = function(c){ let out = _cd.apply(this, arguments);
    try { if(c && c.key === 'sq_hidden') out = out.replace(/(\d(?:<\/[^>]+>)? Off-hand Stab)(?!s)/, '$1s');
      if(c && c.key === 'sq_perfect') out = out.replace(/(draw <b class="up">\d+<\/b> card)(?!s)/, '$1s'); } catch(e){}
    return out; }; }
{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const x = s && s.ax; if(!x || !(x.gemFu || x.gemFu2) || !(c.gems || []).some(g => g.type === 'twinblade')) return;
    const nm = t => ({3:'Off-hand Stab', 4:'Reverse Grip', 5:'Killing Thrust', 6:'Killing Thrust+'}[t]);
    L.push(`<span class="thgemln">Twin Blade: Follow up: ${[x.gemFu, x.gemFu2].filter(Boolean).map(nm).join(' and ')}.</span>`);
  }; }

const NB_TOK = key => ({token:true, basic:true, spec:'assassin'});
c3Add({
  sq_t_stab:{name:'Off-hand Stab', rarity:'common', token:true, basic:true, cost:0, type:'attack', atk:'back', dmg:4, up:{dmg:2}, upText:'6 damage'},
  sq_t_grip:{name:'Reverse Grip', rarity:'uncommon', token:true, basic:true, cost:0, type:'attack', atk:'back', dmg:5, ax:{nbVuln:2}, up:{dmg:2}, upText:'7 damage', c3kw:[NBC, 'Vulnerable'],
    c3txt:(s, x, b) => [NBC_L('back', 'Back Attack', `apply ${C3V(x, b, 'nbVuln')} Vulnerable.`)]},
  sq_t_fade:{name:'Slip into Shadow', rarity:'rare', token:true, basic:true, cost:0, type:'skill', invis:true, selfOnly:true, ax:{nbDraw:1}, up:{ax:{nbDraw:1}}, upText:'Draw 2', c3kw:[NBC],
    c3txt:(s, x, b) => [NBC_L('back', 'Back Attack', `draw ${C3V(x, b, 'nbDraw')} ${NBN(x.nbDraw)}.`)]},
  sq_t_thrust:{name:'Killing Thrust', rarity:'legendary', token:true, basic:true, cost:0, type:'attack', atk:'back', dmg:10, crit:true, ax:{c3:'cull', c3k:4, c3n:20, c3m:12}, up:{dmg:3, ax:{c3n:5, c3m:3}}, upText:'13 damage, below 25%, bosses 15', c3kw:['Execute'], c3txt:CULLTXT(1)},
  sq_feint:{name:'Combo: Feint and Stab', rarity:'common', cost:1, type:'block', block:5, selfOnly:true, followUp:'sq_t_stab', up:{block:2}, upText:'7 Block, Off-hand Stab upgraded'},
  sq_main:{name:'Main-hand Cut', rarity:'common', cost:1, type:'attack', atk:'back', dmg:6, ax:{nbDrawSk:1}, up:{dmg:2}, upText:'8 damage', c3kw:[NBC],
    c3txt:(s, x, b) => [NBC_L('skill', 'Skill', `draw ${C3V(x, b, 'nbDrawSk')} ${NBN(x.nbDrawSk)}.`)]},
  sq_cross:{name:'Cross Guard', rarity:'common', cost:1, type:'block', block:6, selfOnly:true, ax:{nbFuStab:1}, up:{block:2}, upText:'8 Block', c3kw:[NBC, 'Follow up'],
    c3txt:() => [NBC_L('back', 'Back Attack', 'Follow up: Off-hand Stab.')]},
  sq_scissor:{name:'Combo: Scissor Strike', rarity:'uncommon', cost:2, type:'attack', atk:'back', dmg:5, hits:2, followUp:'sq_t_grip', up:{dmg:2}, upText:'7 damage per hit, Reverse Grip upgraded'},
  sq_false:{name:'Bait the Guard', rarity:'uncommon', cost:0, type:'skill', draw:1, selfOnly:true, ax:{nbInvis:1}, up:{draw:1}, upText:'Draw 2', c3kw:[NBC, 'Invisible'],
    c3txt:() => [NBC_L('back', 'Back Attack', 'become <b>Invisible</b>.')]},
  sq_cadence:{name:'Steel Cadence', rarity:'uncommon', cost:1, type:'buff', buff:{key:'nbCadence', n:3}, buffText:'Whenever you play a Follow up card, the last enemy takes 3 damage.', up:{cost:-1}, upText:'Costs 0', c3kw:['Follow up']},
  sq_hidden:{name:'Combo: Hidden Blades', rarity:'rare', cost:1, type:'skill', invis:true, selfOnly:true, followUp:{key:'sq_t_stab', n:2}, ax:{nbFoilFu:1}, up:{}, upText:'Off-hand Stabs upgraded'},
  sq_second:{name:'Second Blade', rarity:'rare', cost:1, type:'attack', atk:'back', dmg:7, ax:{nbAgain:1}, up:{dmg:2}, upText:'9 damage', c3kw:[NBC],
    c3txt:() => [NBC_L('follow', 'Follow up', 'deal the damage again.')]},
  sq_strikefade:{name:'Combo: Strike and Fade', rarity:'rare', cost:1, type:'attack', atk:'back', dmg:6, followUp:'sq_t_fade', up:{dmg:2}, upText:'8 damage, Slip into Shadow upgraded'},
  sq_blur:{name:'Combo: Blur of Steel', rarity:'epic', cost:2, type:'attack', atk:'back', dmg:4, hits:3, followUp:'sq_t_grip', ax:{nbFuFade:1}, up:{dmg:1}, upText:'5 damage per hit, Reverse Grip upgraded', c3kw:[NBC, 'Follow up'],
    c3txt:() => [NBC_L('skill', 'Skill', 'Follow up: Slip into Shadow too.')]},
  sq_endless:{name:'Endless Edge', rarity:'epic', cost:2, type:'buff', buff:{key:'nbEdge', n:3}, buffText:'Your Follow up cards always count as Combo and deal 3 more damage.', up:{cost:-1}, upText:'Costs 1', c3kw:[NBC, 'Follow up']},
  sq_again:{name:'Same Cut, Faster', rarity:'epic', cost:1, type:'skill', draw:1, selfOnly:true, ax:{nbCopy:1}, up:{cost:-1}, upText:'Costs 0', c3kw:['Follow up'],
    txtPre:() => ['Follow up: a copy of the last Follow up card you played this turn.']},
  sq_crosscut:{name:'Combo: Two-Blade Verdict', rarity:'legendary', cost:3, type:'attack', atk:'back', dmg:8, hits:2, crit:true, followUp:'sq_t_thrust', up:{dmg:2}, upText:'10 damage per hit, Killing Thrust upgraded'},
  sq_perfect:{name:'Flawless Sequence', rarity:'legendary', cost:3, type:'buff', buff:{key:'nbPerfect', n:1}, buffText:'The first time each turn a Combo effect works, draw 1 card and gain 1 Energy.', up:{cost:-1}, upText:'Costs 2', c3kw:[NBC]},
  sq_final:{name:'The Final Cut', rarity:'legendary', cost:3, type:'attack', atk:'back', dmg:12, crit:true, ax:{nbPer:6}, up:{dmg:3, ax:{nbPer:1}}, upText:'15 damage, +7', c3kw:['Follow up'],
    c3txt:(s, x, b) => [`+${C3V(x, b, 'nbPer')} damage per Follow up card you played this turn.`]},
}, 'assassin', 'assassin');
try { ['sq_feint', 'sq_cross', 'sq_false', 'sq_cadence', 'sq_hidden', 'sq_endless', 'sq_again', 'sq_perfect', 'sq_t_fade'].forEach(k => C3_RADIUS_NONE.add(k)); } catch(e){}

/* ---------- Spec-Edelstein "Twin Blade" (Nightblade): nur Angriffe, ab Rare (blau) bis Prismatic ---------- */
const NB_PRISM_TXT = ' Prismatic: while in your deck, the first Follow up card you play each turn gains 4 Block.';
GEM_TYPES.twinblade = {name:'Twin Blade', spec:'assassin', minTier:3, attackOnly:true, noFleet:true, prism:true, color:'#7a8cff', adj:'Twinned',
  fx:t => t >= 6 ? 'Follow up: Killing Thrust (Foil+Upgrade)' : t === 5 ? 'Follow up: Killing Thrust' : t === 4 ? 'Follow up: Reverse Grip' : 'Follow up: Off-hand Stab'};
{ const L = SPEC_GEMS.assassin = SPEC_GEMS.assassin || []; if(!L.includes('twinblade')){ L.push('twinblade'); L.sort((a, b) => GEM_TYPES[a].minTier - GEM_TYPES[b].minTier); } }
{ const _asg = applySpecGem; applySpecGem = function(s, type, t, f){
    if(type === 'twinblade'){ const a = s.ax || {}; s.ax = {...a, ...(a.gemFu ? {gemFu2:t} : {gemFu:t})}; return; }
    return _asg.apply(this, arguments); }; }
/* Gem-Symbol: Edelstein mit zwei gekreuzten Klingen */
const NB_GEMX = `<g transform="translate(20 17)" stroke="#10142a" stroke-width="1" stroke-linejoin="round"><path d="M-7 5 L5 -7 L7 -5 L-5 7Z" fill="#eef2ff"/><path d="M7 5 L-5 -7 L-7 -5 L5 7Z" fill="#c8d2ff"/><path d="M-8 6 L-6 8 M8 6 L6 8" stroke-width="2" stroke-linecap="round"/></g>`;
{ const _gs = gemSVG; gemSVG = function(g, size = 16){ const r = _gs.apply(this, arguments);
    return g && !g.rune && g.type === 'twinblade' && typeof r === 'string' && size >= 20 ? r.replace(/<\/svg>\s*$/, NB_GEMX + '</svg>') : r; }; }

/* ---------- Combo-Anzeige über dem Nightblade (im Held-Stapel über der HP-Leiste) ---------- */
{ const st = document.createElement('style');
  st.textContent = `.nbcombo{position:relative;width:40px;height:32px;border-radius:7px;background:rgba(14,16,34,.82);border:1.5px solid #3a4468;overflow:hidden;display:flex;align-items:center;justify-content:center;flex:none}
.nbcombo svg{width:28px;height:28px;display:block}.nbcombo .nbc-fu{position:absolute;right:1px;bottom:1px;width:12px;height:12px;border-radius:4px;background:#10142a;box-shadow:0 0 0 1px #5ac8e8}.nbcombo .nbc-fu svg{width:12px;height:12px}.nbcombo.nbc-2>svg{width:23px;height:23px;margin:0 12px 0 0}
.nbcombo.k-back{border-color:#c0485a}.nbcombo.k-skill{border-color:#9a6ae0}.nbcombo.k-follow{border-color:#5ac8e8}
.nbcombo.k-none i{position:absolute;bottom:-6px;width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#c4cadf,#6a7090 70%);opacity:0;animation:nbSmoke 3.4s ease-in-out infinite}
.nbcombo.k-none i:nth-child(1){left:3px}.nbcombo.k-none i:nth-child(2){left:12px;animation-delay:1.1s}.nbcombo.k-none i:nth-child(3){left:21px;animation-delay:2.2s}
@keyframes nbSmoke{0%{transform:translate(0,0) scale(.6);opacity:0}25%{opacity:.85}100%{transform:translate(4px,-26px) scale(1.5);opacity:0}}
.nbcombo.pop{animation:nbPop .35s ease-out}@keyframes nbPop{0%{transform:scale(.7)}60%{transform:scale(1.12)}100%{transform:scale(1)}}`;
  document.head.appendChild(st); }
function nbComboState(h){ const L = h.nbLast; return !L ? 'none' : L.b ? 'back' : L.s ? 'skill' : L.f ? 'follow' : 'none'; }   // 26.12. (Nutzer): die Kartenart zaehlt, ein Follow up steht zusaetzlich klein in der Ecke
const nbComboFu = h => !!(h.nbLast && h.nbLast.f && (h.nbLast.b || h.nbLast.s));
function nbComboTip(h){
  const L = h.nbLast, k = nbComboState(h);
  if(k === 'none') return 'Combo: no Combo card is ready. The last card was not a Back Attack, Skill or Follow up' + (L ? '.' : ' (or none was played yet this turn).');
  const kinds = [L.f ? 'Follow up' : '', L.b ? 'Back Attack' : '', L.s ? 'Skill' : ''].filter(Boolean);
  return `Combo: last card was ${kinds.length > 1 ? 'a ' + kinds.join(' and a ') : 'a ' + kinds[0]}. Combo (${kinds.join(') and Combo (')}) effects work now.`;
}
const NB_ICON_OF = {back:'nbLastBackIcon', skill:'nbLastSkillIcon', follow:'nbLastFollowIcon'};
{ const _uu = updateUnit; updateUnit = function(u){
    try { if(!PREVIEW && u && u.hero && u.el){
      const stk = u.el.querySelector('.hudstack'); let el = u.el.querySelector('.nbcombo');
      if(u.spec === 'assassin' && stk && !u.dead){
        if(!el){ el = document.createElement('div'); el.className = 'nbcombo k-none'; el.dataset.state = ''; stk.appendChild(el); }
        else if(el.parentNode !== stk || stk.lastElementChild !== el) stk.appendChild(el);
        const k = nbComboState(u), fu = nbComboFu(u), kz = k + (fu ? '+fu' : '');
        if(el.dataset.state !== kz){
          const had = el.dataset.state; el.dataset.state = kz; el.className = 'nbcombo k-' + k + (fu && k !== 'none' ? ' nbc-2' : '');
          el.innerHTML = k === 'none' ? '<i></i><i></i><i></i>' : SVG[NB_ICON_OF[k]] + (fu ? `<b class="nbc-fu">${SVG[NB_ICON_OF.follow]}</b>` : '');
          if(had && k !== 'none'){ void el.offsetWidth; el.classList.add('pop'); }
        }
        el.dataset.tip = nbComboTip(u);
        const pr = nbPrismOn(u); if(pr) u.status.nbPrism = 1; else delete u.status.nbPrism;
      } else if(el) el.remove();
    } } catch(e){}
    return _uu.apply(this, arguments); }; }
