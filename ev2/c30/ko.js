/* === KNOCKOUT CHAMPION NEU (30.11., Excel „Into_the_abyss_-_Karten_1.xlsx“, Blatt „Knockout Champion“) === */
for(const k in CARDS) if(CARDS[k].spec === 'knockout' && !CARDS[k].punchCard) delete CARDS[k];   // alte Knockout-Karten raus (allgemeine Brawler-Karten bleiben)
const KO_HP_PCT = 0.10;
const koEhp = (s, t) => s.punchEhp ? Math.max(1, Math.round(t.maxHp * s.punchEhp / 100)) : 0;   // Upgrade: +5 % der Max-HP des Ziels pro Treffer (Basis: 0)
const koOn = h => h && h.hero && !h.dead && h.spec === 'knockout';
/* ---------- Karten ---------- */
c3Add({
  flexcard:     {name:'Flex', rarity:'common', cost:1, type:'skill', selfOnly:true, guard:1, power:1},
  mouthguard:   {name:'Mouthguard', rarity:'common', cost:2, type:'skill', selfOnly:true, heal:5, guard:2},
  dropguard:    {name:'Drop the Guard', rarity:'common', cost:0, type:'skill', selfOnly:true, taunt:1, selfWeak:2},
  handwraps:    {name:'Hand Wraps', rarity:'common', cost:1, type:'skill', selfOnly:true, power:1, draw:1},
  ko_gloves:    {name:'New Boxing-Gloves', rarity:'common', cost:3, type:'skill', selfOnly:true, fury:4, up:{cost:-1}, upText:'Costs 2'},
  ko_standing:  {name:'Standing Strong', rarity:'uncommon', cost:2, type:'skill', selfOnly:true, guard:1, ax:{c3:'kolock'}, up:{guard:2}, upText:'3 Guard',
    c3txt:() => ['You lose no Guard stacks for 2 turns.']},
  ko_mate:      {name:'Your Mate Too!', rarity:'uncommon', cost:3, type:'buff', fury:2, buff:{key:'koSplash', n:1}, buffText:'Your Counter Punch becomes a Splash Attack.', up:{cost:-1}, upText:'Costs 2'},
  ko_strong:    {name:'I Am Strong', rarity:'uncommon', cost:4, type:'skill', selfOnly:true, power:5, fury:2, up:{cost:-1}, upText:'Costs 3'},
  ko_focus:     {name:'Focus', rarity:'uncommon', cost:2, type:'skill', fury:2, power:1, ax:{needT:1, c3:'kofocus'}, up:{energy:1}, upText:'Gain 1 Energy',
    c3txt:() => ['Your next Counter Punch hits this enemy (ignores your passive and enemy Taunt).']},
  ko_corner:    {name:'Driven into a Corner', rarity:'uncommon', cost:3, type:'skill', selfOnly:true, ax:{c3:'kocorner', c3n:0}, up:{ax:{c3n:10}}, upText:'Heal 10 when it triggers',
    c3txt:(s, x) => [`The first time you drop to 25% HP or below this fight, become Invulnerable for 2 turns${x.c3n ? ` and heal <b class="up">${x.c3n}</b>` : ''}.`]},
  ko_again:     {name:'Again', rarity:'uncommon', cost:3, type:'skill', selfOnly:true, fury:4, power:2, ax:{c3:'kotimes', c3n:2}, up:{cost:-1}, upText:'Costs 2',
    c3txt:() => ['Your next Counter Punch is repeated <b>1</b> more time with its original damage.']},
  ko_prep:      {name:'Preparation', rarity:'uncommon', cost:3, type:'skill', selfOnly:true, ax:{c3:'koprep', c3n:0}, up:{ax:{c3n:1}}, upText:'+1 Energy next turn',
    c3txt:(s, x) => ["You can't play other cards this turn.", 'Until your next turn: draw 1 more card next turn for every hit you take.', ...(x.c3n ? ['<b class="up">Gain 1 Energy next turn.</b>'] : [])]},
  ko_tactics:   {name:'Battle Tactics', rarity:'rare', cost:2, type:'skill', selfOnly:true, ax:{c3:'kotactics'}, up:{cost:-1}, upText:'Costs 1',
    c3txt:() => ['All other cards in your hand cost 1 less until the end of the fight.']},
  ko_jab:       {name:'Quick Jab', rarity:'rare', cost:2, type:'skill', selfOnly:true, fury:3, power:1, ax:{c3:'kotimes', c3n:2}, up:{power:2}, upText:'+2 Power',
    c3txt:() => ['Your next Counter Punch is repeated <b>1</b> more time with its original damage.']},
  ko_hitme:     {name:'Hit Me Baby', rarity:'rare', cost:3, type:'skill', selfOnly:true, guard:4, up:{fury:2}, upText:'Gain 2 Fury'},
  ko_hard:      {name:'Hard Choice', rarity:'rare', cost:2, type:'skill', selfOnly:true, fury:2, style:'koHard', ax:{c3:'kohard', c3n:2}, up:{ax:{c3n:1}}, upText:'3 Power or 3 Guard',
    c3txt:(s, x) => [`Choose: gain ${x.c3n} Power or ${x.c3n} Guard.`]},
  ko_feint:     {name:'Feint', rarity:'rare', cost:2, type:'skill', selfOnly:true, fury:2, ax:{c3:'kofeint'}, up:{power:1}, upText:'Gain 1 Power',
    c3txt:() => ['Your next Counter Punch ignores Block and Aegis.']},
  ko_transfer:  {name:'Transfer', rarity:'rare', cost:3, type:'skill', selfOnly:true, style:'koTrans', ax:{c3:'kotransfer'}, up:{cost:-1}, upText:'Costs 2',
    c3txt:() => ['Choose: lose all Guard – gain 1 Power and 2 Fury per stack.', 'Or: lose all Power – gain 1 Guard per stack (up to 6 Guard), heal 5 per stack above that.']},
  ko_tricked:   {name:'Tricked You', rarity:'epic', cost:3, type:'buff', buff:{key:'koTricked', n:1}, buffText:'You gain double Fury for every hit you take.', buffTextUp:'You gain double Fury for every hit you take <b class="up">and 1 Power</b>.', up:{buffN:1}, upText:'+1 Power per hit'},
  ko_overcharge:{name:'Overcharge', rarity:'epic', cost:2, type:'skill', selfOnly:true, power:2, ax:{c3:'koover'}, up:{fury:2}, upText:'Gain 2 Fury',
    c3txt:() => ['Your next Counter Punch is delayed by one turn. It then uses all your Fury: +10% damage per Fury above 10.']},
  ko_fff:       {name:'FURY FURY FURY', rarity:'epic', cost:5, type:'skill', selfOnly:true, exhaust:true, ax:{c3:'kofff'}, up:{cost:-1, delayed:true}, upText:'Costs 4, Delayed',
    c3txt:() => ['This turn: every card a hero plays gives you 1 Fury.']},
  ko_triple:    {name:'Double, No Triple', rarity:'epic', cost:2, type:'skill', selfOnly:true, fury:2, ax:{c3:'kotriple'}, up:{delayed:true}, upText:'Delayed',
    c3txt:() => ['Your next Counter Punch is repeated <b>1</b> more time with its original damage – if it already would be, <b>2</b> more times.']},
  ko_down:      {name:'Down With All of You', rarity:'epic', cost:3, type:'buff', buff:{key:'koDown', n:1}, buffText:'Your next Counter Punch hits ALL enemies.', ax:{c3:'kodown', c3n:2}, up:{fury:2, ax:{c3n:2}}, upText:'+2 Fury, +2 Power on trigger',
    c3txt:(s, x, b) => [cnd(cndOn('koSplash'), `If your Counter Punch is already a Splash Attack: it hits ALL enemies for the rest of the fight and you gain ${x.c3n > b('c3n') ? `<b class="up">${x.c3n}</b>` : x.c3n} Power.`)]},
  ko_lastresort:{name:'Last Resort', rarity:'legendary', cost:5, type:'skill', selfOnly:true, ax:{c3:'kolast', c3n:8}, up:{delayed:true, ax:{c3n:-8}}, upText:'Delayed, no permanent Max HP loss',
    c3txt:(s, x) => ['Gain Fury up to 10. Your Counter Punch fires right away and hits ALL enemies.', 'It deals +2 damage for every Power gained, Guard stack lost and HP lost this fight.', `Take damage equal to 25% of your Max HP${x.c3n > 0 ? ` and lose ${x.c3n} Max HP permanently` : ''}.`]},
  ko_knockyou:  {name:'I Knock You Out', rarity:'legendary', cost:3, type:'skill', selfOnly:true, ax:{c3:'kodouble'}, up:{delayed:true}, upText:'Delayed',
    c3txt:() => ['Double your Power.']},
  ko_round1:    {name:'Round One K.O.', rarity:'legendary', cost:5, type:'skill', exhaust:true, ax:{needT:1, c3:'koround'}, up:{initiate:true}, upText:'Initiate',
    c3txt:() => ['Knock out an enemy. Elites and bosses instead take 33% of their Max HP.', 'Heal 10% of the damage dealt. Lose 2 Max HP permanently.']},
  ko_mighty:    {name:'All Mighty', rarity:'legendary', cost:2, type:'skill', selfOnly:true, ax:{c3:'komighty', c3n:0}, up:{ax:{c3n:1}}, upText:'20 Fury: double damage',
    c3txt:(s, x) => ['Gain 1 Fury for every Power you have.', ...(x.c3n ? ['<b class="up">If you reach 20 Fury: your next Counter Punch deals double damage.</b>'] : [])]},
}, 'brawler', 'knockout');
DRUNK_OPTS.koHard = [{id:'kP', name:'Power', text:'Gain Power'}, {id:'kG', name:'Guard', text:'Gain Guard'}];
DRUNK_OPTS.koTrans = [{id:'kTG', name:'Guard → Power', text:'Lose all Guard: +1 Power and +2 Fury per stack'}, {id:'kTP', name:'Power → Guard', text:'Lose all Power: +1 Guard per stack (max 6), heal 5 per extra stack'}];
/* Counter Punch = die bisherige Schlag-Karte (Schlüssel knockout) */
Object.assign(CARDS.knockout, {name:'Counter Punch', type:'attack', rarity:'legendary', cost:0, dmg:10, draw:0, koPunch:true});
delete CARDS.knockout.draw;
{ const sp = SPECS.brawler.find(x => x.id === 'knockout');
  sp.starter = ['ironjaw', 'grit', 'provoke', 'provoke', 'mouthguard', 'mouthguard', 'ko_gloves', 'ko_standing', 'ko_again', 'handwraps', 'knockout'];
  sp.desc = 'No Attack cards: he soaks up hits, builds Fury, Power and Guard – and at 10 Fury his Counter Punch hits the enemy with the most HP. Fragile at first, he grows with every punch.';
  sp.passiveName = 'Counter Punch';
  sp.passive = 'Every hit he takes gives 1 <span class="sp-mom">Fury</span> (Poison/Burn/Bleed ticks count as one hit each). With 10 Fury at the start or end of his turn, his <span class="sp-mom">Counter Punch</span> fires: 10 damage + 10% of his Max HP (upgraded: +5% of the target\'s Max HP), against the enemy with the most HP, and heals him for 10% of the damage dealt to HP. All Fury is used up. At 15 Fury: an extra punch for 60% damage, at 20 Fury: 120%.<br>The Counter Punch card sits in his deck as an extra card: it is never drawn, cannot be removed and does not count for the deck size – socket gems into it!<br>Block from other heroes: −50%. Starts with 60 Max HP; every Counter Punch hit and every kill gives +1 Max HP permanently.'; }
/* ---------- Kartenbilder (alte Knockout-Bilder wiederverwendet, 2 neu) ---------- */
{ const A = (to, from) => { if(CARD_ART[from]) { CARD_ART[to] = CARD_ART[from]; SVG['card_' + to] = `<svg width="54" height="54" viewBox="0 0 54 54">${CARD_ART[from]}</svg>`; if(CARDS[to]) CARDS[to].art = () => SVG['card_' + to]; } };
  A('ko_gloves', 'heavyhands'); A('ko_standing', 'brickwall'); A('ko_mate', 'onetwo'); A('ko_strong', 'montage'); A('ko_focus', 'southpaw'); A('ko_corner', 'ropebounce');
  A('ko_again', 'windup'); A('ko_prep', 'peptalk'); A('ko_tactics', 'shadowbox'); A('ko_jab', 'counterstance'); A('ko_hitme', 'ironchin'); A('ko_hard', 'widestance');
  A('ko_feint', 'beatcount'); A('ko_transfer', 'boilingpoint'); A('ko_tricked', 'mainevent'); A('ko_overcharge', 'rageengine'); A('ko_fff', 'pumpup'); A('ko_triple', 'comboking');
  A('ko_down', 'undisputed'); A('ko_lastresort', 'laststraw'); A('ko_knockyou', 'titlebelt');
  for(const k of ['flexcard', 'mouthguard', 'dropguard', 'handwraps']) if(CARD_ART[k]) CARDS[k].art = () => SVG['card_' + k];
  const N = {
    ko_round1:'<rect x="4" y="4" width="46" height="46" rx="6" fill="#2a1408"/><path d="M27 6 l5 12 13 -2 -9 9 9 10 -13 -1 -5 13 -5 -13 -13 1 9 -10 -9 -9 13 2Z" fill="#ffcf4a" stroke="#6a3a08" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 40 q13 -10 26 0 v4 h-26Z" fill="#c8a040" stroke="#4a2a08" stroke-width="1.6"/><circle cx="27" cy="38" r="3" fill="#4a2a08"/><text x="27" y="31" text-anchor="middle" font-size="11" font-weight="900" fill="#c0281a" font-family="Impact,sans-serif">K.O.</text>',
    ko_mighty:'<circle cx="27" cy="29" r="20" fill="#3a1a0a" opacity=".55"/><path d="M12 44 q-2 -14 8 -20 q4 -10 12 -8 q8 2 6 10 q-4 2 -8 0 q-2 6 2 10 q6 2 10 -2 l4 10Z" fill="#e8b48c" stroke="#6a3a1a" stroke-width="2" stroke-linejoin="round"/><path d="M20 30 q6 -4 10 0" stroke="#b8805a" stroke-width="1.6" fill="none"/><path d="M15 12 l4 6 4 -7 4 7 4 -6 2 9 h-20Z" fill="#ffd24a" stroke="#6a4a08" stroke-width="1.6" stroke-linejoin="round"/>'};
  for(const k in N){ CARD_ART[k] = N[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${N[k]}</svg>`; CARDS[k].art = () => SVG['card_' + k]; } }
/* ---------- Statussymbole ---------- */
Object.assign(SVG, {
  koSplashIcon: KRI('<circle cx="20" cy="20" r="7" fill="#ffb03a" stroke="#4a2a08" stroke-width="2"/><circle cx="7" cy="22" r="4" fill="#ffd27a" stroke="#4a2a08" stroke-width="1.6"/><circle cx="33" cy="22" r="4" fill="#ffd27a" stroke="#4a2a08" stroke-width="1.6"/>'),
  koDownIcon: KRI('<circle cx="8" cy="22" r="5" fill="#ff7a3a" stroke="#4a1a08" stroke-width="1.6"/><circle cx="20" cy="18" r="5" fill="#ff7a3a" stroke="#4a1a08" stroke-width="1.6"/><circle cx="32" cy="22" r="5" fill="#ff7a3a" stroke="#4a1a08" stroke-width="1.6"/><path d="M4 32 H36" stroke="#ffd24a" stroke-width="3" stroke-linecap="round"/>'),
  koTrickIcon: KRI('<path d="M8 30 Q20 4 32 30" fill="none" stroke="#ff4a4a" stroke-width="3.4" stroke-linecap="round"/><text x="20" y="30" text-anchor="middle" font-size="15" font-weight="900" fill="#ffd24a" stroke="#4a1a08" stroke-width=".8">×2</text>'),
  koOverIcon: KRI('<path d="M22 3 L9 22 H19 L15 37 L31 15 H21Z" fill="#ff5a3a" stroke="#4a0a08" stroke-width="2" stroke-linejoin="round"/>'),
  koTimesIcon: KRI('<circle cx="14" cy="20" r="9" fill="#e83a2a" stroke="#4a0a08" stroke-width="2"/><circle cx="26" cy="20" r="9" fill="#ff7a3a" stroke="#4a0a08" stroke-width="2"/>'),
  koFeintIcon: KRI('<path d="M6 20 H30 M24 13 L32 20 L24 27" stroke="#c8f0ff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 8 V32" stroke="#6a8aa8" stroke-width="3" stroke-dasharray="3 3"/>'),
  koFocusIcon: KRI('<circle cx="20" cy="20" r="13" fill="none" stroke="#ffb03a" stroke-width="2.6"/><circle cx="20" cy="20" r="5" fill="#ff4a2a"/><path d="M20 2 V9 M20 31 V38 M2 20 H9 M31 20 H38" stroke="#ffb03a" stroke-width="2.6"/>'),
  koCornerIcon: KRI('<path d="M6 34 V6 H34" fill="none" stroke="#c8d0da" stroke-width="4" stroke-linecap="round"/><path d="M14 30 L20 14 L26 30Z" fill="#ffd24a" stroke="#6a4a08" stroke-width="1.6"/>'),
  koInvulIcon: KRI('<path d="M20 3 L34 9 V20 Q34 32 20 37 Q6 32 6 20 V9Z" fill="#fff4c8" stroke="#c8a040" stroke-width="2.6"/><path d="M13 20 L18 25 L27 14" stroke="#c8a040" stroke-width="3" fill="none" stroke-linecap="round"/>'),
  koPrepIcon: KRI('<rect x="9" y="8" width="20" height="26" rx="3" fill="#e8e0c8" stroke="#4a3a1a" stroke-width="2"/><path d="M13 15 H25 M13 20 H25 M13 25 H21" stroke="#6a5a3a" stroke-width="2"/><circle cx="30" cy="30" r="7" fill="#4ac8ff" stroke="#0a2a4a" stroke-width="1.6"/><path d="M30 26 V34 M26 30 H34" stroke="#fff" stroke-width="2"/>'),
  koFFFIcon: KRI('<path d="M8 32 Q4 18 12 12 Q12 20 16 20 Q14 8 22 4 Q22 14 28 16 Q30 10 32 10 Q38 22 30 32Z" fill="#ff5a2a" stroke="#4a0a08" stroke-width="2" stroke-linejoin="round"/>'),
  koLockIcon: KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#7ab8ff" stroke="#0a2a4a" stroke-width="2"/><rect x="14" y="18" width="12" height="10" rx="2" fill="#ffd24a" stroke="#4a3a08" stroke-width="1.6"/><path d="M16 18 V15 Q20 10 24 15 V18" fill="none" stroke="#4a3a08" stroke-width="2"/>'),
  koAMIcon: KRI('<text x="20" y="27" text-anchor="middle" font-size="16" font-weight="900" fill="#ffd24a" stroke="#4a1a08" stroke-width="1">×2</text><path d="M8 34 H32" stroke="#ff4a2a" stroke-width="3"/>'),
  koLastIcon: KRI('<path d="M20 4 Q30 14 26 22 Q32 22 30 14 Q38 24 32 32 Q26 38 18 36 Q8 34 8 24 Q8 16 14 12 Q14 20 18 20 Q14 12 20 4Z" fill="#8a1a1a" stroke="#ff7a3a" stroke-width="2"/>'),
});
Object.assign(STATUS, {
  koSplash:{icon:'koSplashIcon', flag:true, tip:() => 'Your Mate Too!: your Counter Punch is a Splash Attack (neighbors take 50%).'},
  koDown:{icon:'koDownIcon', flag:true, tip:() => 'Down With All of You: your next Counter Punch hits ALL enemies.'},
  koAoe:{icon:'koDownIcon', flag:true, tip:() => 'Your Counter Punch hits ALL enemies for the rest of the fight.'},
  koTricked:{icon:'koTrickIcon', tip:n => `Tricked You: double Fury for every hit you take${n >= 2 ? ', and +1 Power' : ''}.`},
  koOver:{icon:'koOverIcon', flag:true, tip:() => 'Overcharge: Counter Punch delayed one turn; it then uses all your Fury (+10% damage per Fury above 10).'},
  koTimes:{icon:'koTimesIcon', tip:n => `Your next Counter Punch is repeated ${n === 2 ? '1 more time' : (n - 1) + ' more times'} with its original damage (all buffs included). If the target dies, the repeats hit the next enemy.`},
  koFeint:{icon:'koFeintIcon', flag:true, tip:() => 'Feint: your next Counter Punch ignores Block and Aegis.'},
  koFocused:{icon:'koFocusIcon', flag:true, tip:() => 'Focus: the next Counter Punch hits this enemy.'},
  koCorner:{icon:'koCornerIcon', flag:true, tip:(n, u) => `Driven into a Corner: when you drop to 25% HP or below, become Invulnerable for 2 turns${u && u.koCornerHeal ? ` and heal ${u.koCornerHeal}` : ''}.`},
  koInvul:{icon:'koInvulIcon', tip:n => `Invulnerable: takes no damage (${n} turn${n > 1 ? 's' : ''} left).`},
  koPrep:{icon:'koPrepIcon', tip:(n, u) => `Preparation: +1 card next turn for every hit you take (now +${(u && u.status.sgDrawNext) || 0}).`},
  koFFF:{icon:'koFFFIcon', flag:true, tip:() => 'FURY FURY FURY: this turn every card a hero plays gives 1 Fury.'},
  koLock:{icon:'koLockIcon', tip:n => `Standing Strong: you lose no Guard stacks (${n} turn${n > 1 ? 's' : ''} left).`},
  koAM:{icon:'koAMIcon', flag:true, tip:() => 'All Mighty: your next Counter Punch deals double damage.'},
  koLast:{icon:'koLastIcon', flag:true, tip:(n, u) => `Last Resort: your next Counter Punch deals +${koLastBonus(u)} damage to every enemy.`},
});
Object.assign(STATUS_LABEL, {koSplash:'Your Mate Too!', koDown:'Down With All of You', koAoe:'Down With All of You', koTricked:'Tricked You', koOver:'Overcharge', koTimes:'Counter Punch ×', koFeint:'Feint', koFocused:'Focus', koCorner:'Driven into a Corner', koInvul:'Invulnerable', koPrep:'Preparation', koFFF:'FURY FURY FURY', koLock:'Standing Strong', koAM:'All Mighty', koLast:'Last Resort'});
try { RADIUS_NO_BUFF.add('koSplash'); RADIUS_NO_BUFF.add('koDown'); RADIUS_NO_BUFF.add('koTricked'); } catch(e){}
GLOSS_STATUS.push(['furyIcon', 'Counter Punch (Knockout Champion)', 'Every hit taken gives 1 Fury (DoT ticks count as one hit each). With 10 Fury at the start or end of his turn, the Counter Punch fires: 10 damage + 10% of his Max HP (upgraded: also 5% of the target\'s Max HP), against the enemy with the most HP. It heals him for 10% of the damage dealt to HP. All Fury is used up. At 15 Fury: an extra punch for 60% damage, at 20 Fury: 120%. The Counter Punch card is never drawn – socket gems into it.'],
  ['koInvulIcon', 'Invulnerable', 'Takes no damage while it lasts.']);
/* ---------- Mechanik ---------- */
function koLastBonus(h){ return h && h.koLast ? 2 * ((h.koPowGain || 0) + (h.koGuardLost || 0) + (h.koHpLost || 0)) : 0; }
function koFightReset(h){ if(!h || !h.hero) return; h.koDmgBy = {}; h.koFocus = null; h.koTimes = 0; h.koPowGain = 0; h.koGuardLost = 0; h.koHpLost = 0; h.koLast = false; h.koFeint = false; h.koOver = false; h.koDelayR = null; h.koAM = false; h.koFFF = null; h.koPrep = false; h.koPrepE = 0; h.koLockR = null; h.koCornerHeal = 0; h.koPrepR = null; h.koPrepTurn = false; h.koFightK = S.fight; }
gainFury = function(h, n, src){
  if(!h || h.dead || h.spec !== 'knockout') return;
  if(src === 'hit'){ if(h.status.koTricked){ n *= 2; if(h.status.koTricked >= 2) applyStatus(h, 'power', 1); } if(h.koPrep) applyStatus(h, 'sgDrawNext', 1); }
  const cur = h.status.fury || 0, cap = 999;                          // 01.12.: Fury stapelt über 10, Reste bleiben
  h.status.fury = Math.min(cap, cur + n); updateUnit(h);
};
const koSync = h => { if(!h || !h.hero || h.spec !== 'knockout') return; const st = h.status, set = (k, v) => { if(v) st[k] = v; else delete st[k]; };
  if(h.koFightK !== S.fight) koFightReset(h);
  set('koTimes', h.koTimes >= 2 ? h.koTimes : 0); set('koFeint', h.koFeint ? 1 : 0); set('koOver', h.koOver ? 1 : 0); set('koAM', h.koAM ? 1 : 0); set('koLast', h.koLast ? 1 : 0);
  set('koFFF', h.koFFF && h.koFFF.r === S.round ? 1 : 0); set('koPrep', h.koPrep ? 1 : 0); set('koLock', h.koLockR != null && S.round <= h.koLockR ? h.koLockR - S.round + 1 : 0);
  if(inCombat() && !st.fury) st.fury = 0; };
{ const _uu5 = updateUnit; updateUnit = function(u){ try { if(!PREVIEW && u && u.hero && u.spec === 'knockout') koSync(u); } catch(e){} return _uu5.apply(this, arguments); }; }
/* Ziel: Focus > Gegner mit Taunt > meiste HP */
function koTarget(h){
  const A = alive().filter(e => !e.status.intangible), L = A.length ? A : alive(); if(!L.length) return null;
  if(h.koFocus){ const f = L.find(e => e.id === h.koFocus); if(f) return f; }
  const tt = L.find(e => e.status.etaunt); if(tt) return tt;
  return L.slice().sort((a, b) => b.hp - a.hp)[0];
}
/* 01.12.: Overcharged – bei >=15 Fury im Moment des Schlags feuert ein zusätzlicher Schlag (15-19: 60 %, ab 20: 120 % des Schadens) */
const KO_BONUS_AT = 15, KO_BONUS_AT2 = 20;
const koBonusFrac = f => (f || 0) >= KO_BONUS_AT2 ? 1.2 : (f || 0) >= KO_BONUS_AT ? .6 : 0;
const koBonusAmt = (a, fr) => Math.max(1, Math.round(a * fr));
knockoutPunch = async function(h){                                      // Counter Punch
  const c = punchCardOf(h); if(!c || h.dead) return;
  const s = stats(c); const main = koTarget(h); if(!main) return;
  const prevActor = S.actor; S.actor = h;
  const A = alive(), i = A.indexOf(main);
  const aoe = !!(h.status.koDown || h.status.koAoe || h.koLast);
  const splash = !aoe && !!h.status.koSplash;
  let list = aoe ? A.slice() : [main]; const half = new Set();
  if(splash) [A[i - 1], A[i + 1]].filter(Boolean).forEach(e => { list.push(e); half.add(e); });
  if(!aoe && (s.punchExtra || h.status.reach)){ const more = A.filter(e => !list.includes(e)).sort((a, b) => Math.abs(A.indexOf(a) - i) - Math.abs(A.indexOf(b) - i)).slice(0, (s.punchExtra || 0) + (h.status.reach || 0)); list.push(...more); }   // Radius-Edelstein / Reach: weitere Ziele
  const hits = (s.punchHits || 1) + (h.status.combo || 0), reps = Math.max(1, s.punchRepeats || 1), times = Math.max(1, h.koTimes || 1), bonusF = koBonusFrac(h.koOverFury), log = [];
  const over = h.koOver ? Math.max(0, (h.koOverFury || 0) - FURY_NEED) * 0.10 : 0, mult = (1 + over) * (h.koAM ? 2 : 1), lastB = koLastBonus(h), feint = h.koFeint;
  delete h.status.reach; delete h.status.combo;
  retrigger(h.el, 'lunge'); await sleep(250);                         // keine Texte/Banner: der Flammenschlag zeigt es
  const gxP = h._gxCard, gxT = h._gxAtkType; h._gxCard = CARDS[c.key]; h._gxAtkType = null; h._atkN = 0; h._gxHitsTotal = hits * times;   // Flammenschlag-Animation des Knockout Champions
  let total = 0, toHp = 0, leeched = 0, pw = h.status.power || 0;
  let pause = 240;
  const hitOnce = async (t, amount) => {
    log.push({t, amount});
    const hp0 = Math.max(0, t.hp); let dealt; if(feint){ const b = t.block, ag = t.status.aegis; t.block = 0; delete t.status.aegis; dealt = dealDamage(t, amount); if(!t.dead && t.hp > 0){ t.block = b; if(ag) t.status.aegis = ag; } } else dealt = dealDamage(t, amount);
    total += dealt; toHp += Math.max(0, Math.min(dealt, hp0));                                                              // Champion's Blood: nur Schaden aufs Leben (ohne Overkill/Block)
    if(s.punchLeech && dealt > 0 && leeched < s.punchLeechCap){ const x = Math.min(s.punchLeech, s.punchLeechCap - leeched); leeched += x; heal(h, x); }   // Vampir-Edelstein
    if(s.punchLs && dealt > 0) heal(h, Math.max(1, Math.round(dealt * s.punchLs / 100)));                                   // Blood-Edelstein (Lifesteal %)
    if(!h.dead){ h.maxHp += 1; h.hp += 1; nHits++; }                                                                         // jeder Treffer: +1 Max HP dauerhaft
    if(t.hp <= 0) killEnemy(t);
    else for(const st of ['poison', 'burn', 'weak', 'vuln']){ const v = s.punchFx[st]; if(v) applyStatus(t, st === 'vuln' ? 'vulnerable' : st, v); }
    if(!t.dead && s.punchFx.ice) applyStatus(t, 'ice', s.punchFx.ice);
    await sleep(pause);
  };
  let nHits = 0;
  for(let r = 0; r < reps && !h.dead; r++){                            // Thousand Cuts: ganzer Schlag mehrmals
    const first = [];                                                   // der eigentliche Schlag (mit allen Buffs) – Wiederholungen nutzen genau diese Werte
    for(const t of list){
      for(let k = 0; k < hits; k++){
        if(t.dead || h.dead) break;
        let amount = s.punchDmg + (h.status.training || 0) + (h.status.strength || 0) + Math.round(h.maxHp * KO_HP_PCT) + koEhp(s, t) + lastB;
        if(s.punchRange) amount += h.status.maxRange ? s.punchRange : rand(0, s.punchRange);
        if(pw){ amount += pw * POWER_DMG; pw = 0; delete h.status.power; }
        amount += cashOwed(h, t);
        if(t.status.mark) amount = Math.round(amount * (1 + Math.min(MARK_CAP, t.status.mark) / 100));
        amount = Math.round(amount * mult);
        if(half.has(t)) amount = Math.max(1, Math.round(amount * .5));
        if(h.status.weak) amount = Math.round(amount * WEAK_MULT);
        first.push({t, amount});
        await hitOnce(t, amount);
      }
    }
    for(let x = 1; x < times && !h.dead; x++){                         // Again / Quick Jab / Double, No Triple: wiederholt mit dem ursprünglichen Schaden
      for(const f of first){
        if(h.dead || !alive().length) break;
        let t = f.t; if(t.dead || t.hp <= 0) t = c3NextTgt(t); if(!t) break;   // Ziel tot → nächster Gegner
        await hitOnce(t, f.amount);
      }
    }
  }
  if(bonusF && !h.dead && alive().length){                              // Overcharged: zusätzlicher Schlag, gleiche Ziele/Treffer, Schaden × 60 % bzw. 120 %
    const src = log.slice(), pct = Math.round(bonusF * 100), bh = histBegin(h, `Counter Punch (bonus ${pct}%)`, true);
    try { retrigger(h.el, 'lunge'); await sleep(120); pause = 130; h._atkN = 0; h._gxHitsTotal = src.length;
      for(const f of src){ if(h.dead || !alive().length) break; let t = f.t; if(t.dead || t.hp <= 0) t = c3NextTgt(t); if(!t) break; await hitOnce(t, koBonusAmt(f.amount, bonusF)); } }
    finally { histEnd(bh); } }
  h._gxCard = gxP; h._gxAtkType = gxT;
  if(toHp > 0 && !h.dead) heal(h, Math.floor(toHp * PUNCH_HEAL));          // Champion's Blood: heilt 10 % des Schadens aufs Leben (fehlte seit dem Umbau 30.11.)
  if(nHits) floatText(h, `+${nHits} Max HP`, 'heal-f');
  if(h.status.koDown) delete h.status.koDown;
  h.koFocus = null; h.koTimes = 0; h.koFeint = false; h.koLast = false; h.koAM = false; h.koOver = false; h.koOverFury = 0;
  (S.enemies || []).forEach(e => { if(e.status.koFocused){ delete e.status.koFocused; updateUnit(e); } });
  S.actor = prevActor; updateUnit(h);
  for(const e of S.enemies) if(e.boss && !e.dead) await checkBossPhase(e);
};
/* 01.12.: gemeinsame Vorschau des Counter Punch – rechnet exakt wie knockoutPunch (Ziele, Buffs, Block, Overkill zählt nicht).
   Genutzt vom Fury-Tooltip (Schaden + Heilung); der Gegner-Chip (kopv.js) spielt den echten Schlag in PREVIEW ab – beide müssen gleich sein. */
function koPunchPlan(h, hiRoll){
  const P = {heal:0, toHp:0, leech:0, byT:new Map(), list:[], hits:0, reps:1, times:1, bonus:0};
  const c = punchCardOf(h); if(!c || h.dead) return P;
  const s = stats(c), st = h.status, main = koTarget(h); if(!main) return P;
  const A = alive(), i = A.indexOf(main), aoe = !!(st.koDown || st.koAoe || h.koLast), splash = !aoe && !!st.koSplash;
  let list = aoe ? A.slice() : [main]; const half = new Set();
  if(splash) [A[i - 1], A[i + 1]].filter(Boolean).forEach(e => { list.push(e); half.add(e); });
  if(!aoe && (s.punchExtra || st.reach)) list.push(...A.filter(e => !list.includes(e)).sort((a, b) => Math.abs(A.indexOf(a) - i) - Math.abs(A.indexOf(b) - i)).slice(0, (s.punchExtra || 0) + (st.reach || 0)));
  const hits = (s.punchHits || 1) + (st.combo || 0), reps = Math.max(1, s.punchRepeats || 1), times = Math.max(1, h.koTimes || 1);
  Object.assign(P, {list, hits, reps, times});
  const over = h.koOver ? Math.max(0, (st.fury || 0) - FURY_NEED) * 0.10 : 0, mult = (1 + over) * (h.koAM ? 2 : 1), lastB = koLastBonus(h);
  const V = new Map(S.enemies.map(e => [e, {hp:Math.max(0, e.hp), block:e.block || 0, aegis:e.status.aegis || 0}])), owed = new Set();
  let maxHp = h.maxHp, pw = st.power || 0;
  const log = []; let bon = false;
  const hit = (t, a) => { const v = V.get(t); if(!v || v.hp <= 0) return; if(!bon) log.push({t, a});
    if(t.status.bulwark) a = Math.round(a * (1 - t.status.bulwark / 100));
    if(t.status.vulnerable) a = Math.round(a * VULN_MULT);
    if((t.status.dream || 0) >= 7) a = Math.floor(a * 1.25);
    if(t.passive && t.passive.armor) a = Math.max(0, a - t.passive.armor);
    if(t.status.intangible) a = Math.min(a, 1);
    const R = P.byT.get(t) || {hp:0, hits:[]}; P.byT.set(t, R); R.hits.push(a);
    if(!h.koFeint){ const ab = Math.min(v.aegis, a); v.aegis -= ab; a -= ab; const b = Math.min(v.block, a); v.block -= b; a -= b; }
    if(s.punchLeech && a > 0 && P.leech < s.punchLeechCap) P.leech += Math.min(s.punchLeech, s.punchLeechCap - P.leech);   // Vampir-Edelstein
    if(s.punchLs && a > 0) P.leech += Math.max(1, Math.round(a * s.punchLs / 100));                                    // Blood-Edelstein (Lifesteal %)
    const d = Math.min(a, v.hp); R.hp += d; P.toHp += d; v.hp -= d; maxHp += v.hp <= 0 ? 2 : 1; };   // +1 Max HP pro Treffer, +1 pro Kill
  const nextT = d => { const j = S.enemies.indexOf(d); for(const e of S.enemies.slice(j + 1).concat(S.enemies.slice(0, j).reverse())) if(!e.dead && V.get(e).hp > 0) return e; return null; };
  for(let r = 0; r < reps; r++){
    const first = [];
    for(const t of list) for(let k = 0; k < hits; k++){
      if(V.get(t).hp <= 0) break;
      let a = s.punchDmg + (st.training || 0) + (st.strength || 0) + Math.round(maxHp * KO_HP_PCT) + koEhp(s, t) + lastB;
      if(s.punchRange) a += (st.maxRange || hiRoll) ? s.punchRange : 0;
      if(pw){ a += pw * POWER_DMG; pw = 0; }
      if(!owed.has(t)){ owed.add(t); a += t.status.owed || 0; }
      if(t.status.mark) a = Math.round(a * (1 + Math.min(MARK_CAP, t.status.mark) / 100));
      a = Math.round(a * mult);
      if(half.has(t)) a = Math.max(1, Math.round(a * .5));
      if(st.weak) a = Math.round(a * WEAK_MULT);
      first.push({t, a}); hit(t, a);
    }
    for(let x = 1; x < times; x++) for(const f of first){ let t = f.t; if(V.get(t).hp <= 0) t = nextT(t); if(!t) break; hit(t, f.a); }
  }
  P.bonus = koBonusFrac(st.fury);
  P.mainBy = new Map([...P.byT].map(([t, r]) => [t, r.hp]));
  if(P.bonus){ bon = true; for(const f of log.slice()){ let t = f.t; if(V.get(t).hp <= 0) t = nextT(t); if(!t) break; hit(t, koBonusAmt(f.a, P.bonus)); } }
  P.heal = Math.floor(P.toHp * PUNCH_HEAL) + P.leech;
  return P;
}
const koPunchHealPv = (h, hiRoll) => koPunchPlan(h, hiRoll).heal;
/* Fury-Tooltip neu: alle Zahlen aus koPunchPlan (vorher alte Formel: Strength fehlte im Schlag, Ziel-Max-HP fehlte im Tooltip) */
furyTipHTML = function(h){
  const c = punchCardOf(h); if(!c) return '';
  const s = stats(c), st = h.status, fury = st.fury || 0, L = [];
  const lo = koPunchPlan(h, false), hi = koPunchPlan(h, true), rng = (a, b) => a === b ? `${a}` : `${a}–${b}`;
  const main = lo.list[0], hits = lo.hits || ((s.punchHits || 1) + (st.combo || 0));
  L.push(`Card: <b>${rng(s.punchDmg, s.punchDmg + (s.punchRange || 0))}</b> damage${s.punchHits > 1 ? ` × ${s.punchHits}` : ''}${c.upgraded || isFoil(c) || c.gems.length ? ' <i>(upgrades & gems included)</i>' : ''}`);
  L.push(`10% of your Max HP (${h.maxHp}): <b>+${Math.round(h.maxHp * KO_HP_PCT)}</b> per hit`);
  if(main && s.punchEhp) L.push(`${s.punchEhp}% of the target's Max HP (${main.maxHp}): <b>+${koEhp(s, main)}</b> per hit`);
  if(st.training) L.push(`Training: <b>+${st.training}</b> per hit`);
  if(st.strength) L.push(`Strength: <b>+${st.strength}</b> per hit`);
  if(st.power) L.push(`Wind-Up: <b>+${st.power * POWER_DMG}</b> on the first hit (used up)`);
  if(h.koLast) L.push(`Last Resort: <b>+${koLastBonus(h)}</b> per hit, hits every enemy`);
  if(h.koAM) L.push('All Mighty: <b>double</b> damage');
  if(lo.bonus) L.push(`<b>Overcharged:</b> +1 punch at <b>${Math.round(lo.bonus * 100)}%</b>${lo.bonus < 1 ? ' <i>(20 Fury: 120%)</i>' : ''}`);
  if(h.koOver) L.push(`Overcharge: <b>+${Math.max(0, fury - FURY_NEED) * 10}%</b> damage`);
  if(st.combo) L.push(`Combo: <b>+${st.combo}</b> hit${st.combo > 1 ? 's' : ''}`);
  if(st.reach) L.push(`Reach: <b>+${st.reach}</b> enem${st.reach > 1 ? 'ies' : 'y'}`);
  if(s.punchExtra) L.push(`Gems: <b>+${s.punchExtra}</b> enem${s.punchExtra > 1 ? 'ies' : 'y'}`);
  if((h.koTimes || 1) > 1) L.push(`Repeats: the punch lands <b>${h.koTimes}×</b>`);
  if(lo.reps > 1) L.push(`Thousand Cuts: the whole punch fires <b>${lo.reps}×</b>`);
  if(h.koFeint) L.push('Feint: ignores Block');
  if(s.punchLeech) L.push(`Vampire: heal <b>${s.punchLeech}</b> per hit (max ${s.punchLeechCap})`);
  if(s.punchRange) L.push(st.maxRange ? `Overload: lightning always at its maximum (+${s.punchRange})` : `Lightning: <b>+0–${s.punchRange}</b> per hit`);
  for(const [k, n] of [['poison', s.punchFx.poison], ['burn', s.punchFx.burn], ['weak', s.punchFx.weak], ['vulnerable', s.punchFx.vuln], ['ice', s.punchFx.ice]]) if(n) L.push(`Applies <b>${n}</b> ${STATUS_LABEL[k]} per hit`);
  if(main){ const ms = main.status;
    if(ms.mark) L.push(`Mark on ${main.name}: <b>+${Math.min(MARK_CAP, ms.mark)}%</b> damage`);
    if(ms.vulnerable) L.push(`Vulnerable on ${main.name}: <b>+${Math.round((VULN_MULT - 1) * 100)}%</b> damage`);
    if(ms.owed) L.push(`Payback owed by ${main.name}: <b>+${ms.owed}</b> on the first hit`); }
  if(s.punchLs) L.push(`Blood gem: heal <b>${s.punchLs}%</b> of each hit`);
  if(st.weak) L.push(`<span class="ftneg">Weak: damage reduced</span>`);
  const T = [...lo.byT.keys()];
  const next = T.length ? T.map(t => { const a = lo.byT.get(t), b = hi.byT.get(t) || a, mh = lo.mainBy && lo.mainBy.get(t) || 0, ph = lo.bonus ? ` <span>(punch ${mh} + bonus ${a.hp - mh})</span>` : a.hits.length > 1 ? ` <span>(${a.hits.length} hits)</span>` : '';
      return `<b>${rng(a.hp, b.hp)}</b> damage to ${t.name}${ph}`; }).join(', ') : 'no target';
  return `<div class="ftip"><div class="ftcard">${makeCard(c).outerHTML}</div><div class="fttxt">
    <b>Fury ${fury}/${FURY_NEED}</b><span>Every hit taken gives 1 Fury. At ${FURY_NEED} Fury the Counter Punch fires at the start or end of your turn (15 Fury: an extra punch for 60% damage, 20 Fury: 120%)${fury >= KO_BONUS_AT ? ` <b>${fury} Fury: all of it is used up.</b>` : ' All Fury is used up.'}</span>
    <div class="ftnext">Next Counter Punch: ${next}</div>
    <ul>${L.map(x => `<li>${x}</li>`).join('')}</ul>
    <div class="ftheal">Heals <b>${rng(lo.heal, hi.heal)} HP</b> <span>(10% of the damage dealt to HP${s.punchLeech ? ' + Vampire' : ''}, +1 Max HP per hit)</span></div>
    <span class="ftsm">${alive().some(e => e.status.mark) ? 'Marks on the target add +1% each. ' : ''}Block on the target absorbs damage and does not heal.</span></div></div>`;
};
/* 01.12.: Name „Counter Punch“ auch in Verlauf, Status-Tooltips und Bell-Edelstein */
checkPunch = async function(h){ const hi = histBegin(h, 'Counter Punch', true); try { return await checkPunchInner(h); } finally { histEnd(hi); } };
STATUS.combo.tip = n => `Combo: the next Counter Punch hits ${n} more time${n > 1 ? 's' : ''}.`;
STATUS.reach.tip = n => `Reach: the next Counter Punch hits ${n} more enem${n > 1 ? 'ies' : 'y'}.`;
STATUS.training.tip = n => `Training (buff): your Counter Punch deals +${n} damage per hit.`;
GEM_TYPES.bellgem.fx = () => 'Counter Punch only: +1 hit';
async function koFireOnce(h){ const hi = histBegin(h, 'Counter Punch', true); try { await koFireOnce0(h); } finally { histEnd(hi); } }
async function koFireOnce0(h){                                           // genau ein Counter Punch sofort (Last Resort), ignoriert Verzögerung
  if(h.dead || h.spec !== 'knockout' || (h.status.fury || 0) < FURY_NEED || !alive().length) return;
  h.koOverFury = h.status.fury; h.status.fury = 0;                  // 02.12.: gesamte Fury wird verbraucht updateUnit(h);
  await knockoutPunch(h);
}
checkPunchInner = async function(h){
  while(!h.dead && h.spec === 'knockout' && (h.status.fury || 0) >= FURY_NEED && alive().length){
    if(h.koDelayR != null){ const ok = S._koEnd ? S.round >= h.koDelayR + 1 : S.round >= h.koDelayR + 2; if(!ok) break; h.koDelayR = null; }
    h.koOverFury = h.status.fury; h.status.fury = 0;                  // 02.12.: gesamte Fury wird verbraucht updateUnit(h);
    await knockoutPunch(h);
  }
};
{ const _et = enemyTurn; enemyTurn = async function(){                 // Ende des Heldenzugs: Counter Punch kann auch jetzt feuern
    try { if(!PREVIEW){ S._koEnd = true; for(const h of living()) if(h.spec === 'knockout') await checkPunch(h); } } catch(e){ console.error(e); } finally { S._koEnd = false; }
    if(!alive().length){ S.phase = 'won'; await sleep(500); return victory(); }   // Counter Punch hat den letzten Gegner erledigt → Sieg (vorher: einfach return → Kampf hing)
    return _et.apply(this, arguments); }; }
/* Wer hat ihm wie viel Schaden gemacht; DoT-Ticks geben Fury; Invulnerable; Driven into a Corner; Last-Resort-Zähler */
{ const hurt = (t, hp0, b0) => { const lost = Math.max(0, hp0 - Math.max(0, t.hp)); if(lost) t.koHpLost = (t.koHpLost || 0) + lost;
    if(t.status.koCorner && t.hp <= t.maxHp * .25){ delete t.status.koCorner; t.hp = Math.max(1, t.hp); t.status.koInvul = 2; if(t.koCornerHeal) heal(t, t.koCornerHeal); if(!PREVIEW) floatText(t, 'Invulnerable!', 'crit-f'); updateUnit(t); } };
  const _dd = dealDamage; dealDamage = function(t, amount){
    if(t && t.hero && t.status && t.status.koInvul){ if(!PREVIEW) floatText(t, 'Invulnerable', 'blk'); return 0; }
    const ko = t && t.hero && t.spec === 'knockout', hp0 = t ? t.hp : 0, b0 = t ? t.block : 0;
    const r = _dd.apply(this, arguments);
    try { if(ko){ if(S.actor && !S.actor.hero){ const by = t.koDmgBy = t.koDmgBy || {}; by[S.actor.id] = (by[S.actor.id] || 0) + Math.max(0, hp0 - t.hp) + Math.max(0, b0 - t.block); } hurt(t, hp0, b0); } } catch(e){}
    return r; };
  const _lh = loseHP; loseHP = function(t, amount, cls){
    if(t && t.hero && t.status && t.status.koInvul){ if(!PREVIEW) floatText(t, 'Invulnerable', 'blk'); return; }
    const ko = t && t.hero && t.spec === 'knockout', hp0 = t ? t.hp : 0;
    const r = _lh.apply(this, arguments);
    try { if(ko){ hurt(t, hp0, 0); if(amount > 0 && /poison|burn|bleed/.test(cls || '')) gainFury(t, 1, 'dot'); } } catch(e){}
    return r; };
  const _as = applyStatus; applyStatus = function(u, k, n){ const r = _as.apply(this, arguments); try { if(u && u.hero && u.spec === 'knockout' && k === 'power' && n > 0) u.koPowGain = (u.koPowGain || 0) + n; } catch(e){} return r; };
  const _ke2 = killEnemy; killEnemy = function(e){ const a = S.actor; const r = _ke2.apply(this, arguments); try { if(a && a.hero && a.spec === 'knockout' && !a.dead && !PREVIEW){ a.maxHp += 1; a.hp += 1; floatText(a, '+1 Max HP', 'heal-f'); updateUnit(a); } } catch(x){} return r; };
  const _ks2 = krTurnStart; krTurnStart = function(h){ const r = _ks2.apply(this, arguments);
    try { if(h && h.spec === 'knockout'){ if(h.status.koInvul){ h.status.koInvul--; if(!h.status.koInvul) delete h.status.koInvul; } h.koPrepTurn = false; if(h.koPrep){ h.koPrep = false; if(h.koPrepE){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + h.koPrepE); h.koPrepE = 0; } } updateUnit(h); } } catch(e){}
    return r; }; }
/* Counter Punch: Upgrade = +5 % der Max-HP des Ziels (s.punchEhp, Foil ändert nur den Grundschaden) */
{ const _st0 = stats; stats = function(c){ const s = _st0.apply(this, arguments); try { if(c && CARDS[c.key] && CARDS[c.key].punchCard) s.punchEhp = c.upgraded ? 5 : 0; } catch(e){} return s; }; }
/* Battle Tactics: −1 Kosten bis Kampfende */
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments); try { if(c && c.koCheapF != null && c.koCheapF === S.fight && inCombat() && s.cost > 0) s.cost = Math.max(0, s.cost - 1); } catch(e){} return s; }; }
/* Preparation: keine anderen Karten in diesem Zug */
{ const _br3 = c30BlockReason; c30BlockReason = function(h, s){ const r = _br3.apply(this, arguments); if(r) return r; try { if(h && h.koPrepR === S.round && h.koPrepTurn && !(s && s.ax && s.ax.c3 === 'koprep')) return "Preparation: no other cards this turn"; } catch(e){} return r; }; }
/* FURY FURY FURY: jede Karte eines Helden in dieser Runde */
{ const _po2 = krPost; krPost = async function(h, c, s, d, K){ const r = await _po2.apply(this, arguments);
    try { for(const k of living()) if(k.spec === 'knockout' && k.koFFF && k.koFFF.r === S.round && k.koFFF.cid !== c.id){ gainFury(k, 1, 'card'); } } catch(e){}
    return r; }; }
Object.assign(C3H, {
  kolock:{post:async (h) => { h.koLockR = S.round + 1; h.guardLock = true; updateUnit(h); }},
  kofocus:{post:async (h, c, s, d, K) => { const t = K.c3t; if(!t || t.hero || t.dead) return; (S.enemies || []).forEach(e => delete e.status.koFocused); h.koFocus = t.id; t.status.koFocused = 1; updateUnit(t); }},
  kocorner:{post:async (h, c, s) => { h.status.koCorner = 1; h.koCornerHeal = Math.max(h.koCornerHeal || 0, s.ax.c3n || 0); updateUnit(h); }},
  kotimes:{post:async (h, c, s) => { h.koTimes = Math.max(h.koTimes || 1, s.ax.c3n || 2); updateUnit(h); }},
  kotriple:{post:async (h) => { h.koTimes = (h.koTimes || 1) >= 2 ? 3 : 2; updateUnit(h); }},
  koprep:{post:async (h, c, s) => { h.koPrepR = S.round; h.koPrepTurn = true; h.koPrep = true; h.koPrepE = s.ax.c3n || 0; updateUnit(h); }},
  kotactics:{post:async (h, c) => { for(const x of h.hand) if(x !== c) x.koCheapF = S.fight; if(!PREVIEW && h === viewHero()) renderHand(); }},
  kohard:{post:async (h, c, s, d, K) => { const o = K.opt || S.playOpt || 'kP'; if(o === 'kG') applyStatus(h, 'guard', s.ax.c3n); else applyStatus(h, 'power', s.ax.c3n); }},
  kofeint:{post:async (h) => { h.koFeint = true; updateUnit(h); }},
  kotransfer:{post:async (h, c, s, d, K) => { const o = K.opt || S.playOpt || 'kTG';
    if(o === 'kTG'){ const g = h.status.guard || 0; if(!g) return; delete h.status.guard; h.koGuardLost = (h.koGuardLost || 0) + g; applyStatus(h, 'power', g); gainFury(h, 2 * g, 'card'); }
    else { const p = h.status.power || 0; if(!p) return; delete h.status.power; const room = Math.max(0, 6 - (h.status.guard || 0)), g = Math.min(room, p); if(g) applyStatus(h, 'guard', g); if(p > g) heal(h, 5 * (p - g)); }
    updateUnit(h); }},
  koover:{post:async (h) => { h.koOver = true; h.koDelayR = S.round; updateUnit(h); }},
  kofff:{post:async (h, c) => { h.koFFF = {r:S.round, cid:c.id}; updateUnit(h); }},
  kolast:{post:async (h, c, s) => { h.koLast = true; const f = h.status.fury || 0; if(f < FURY_NEED) gainFury(h, FURY_NEED - f, 'card');
    const loss = Math.round(h.maxHp * .25); if(loss > 0){ const pa = S.actor; S.actor = null; loseHP(h, loss, 'dmg'); S.actor = pa; }
    if(s.ax.c3n > 0){ h.maxHp = Math.max(1, h.maxHp - s.ax.c3n); h.hp = Math.min(h.hp, h.maxHp); }
    updateUnit(h); checkHeroDeaths();
    if(!h.dead && alive().length){ h.koDelayR = null; const hp0 = new Map(S.enemies.map(e => [e.id, e.hp])); await koFireOnce(h);   // sofort, auch wenn Overcharge den Schlag verzögert
      if(PREVIEW && typeof C3_PV_PUNCHED !== 'undefined'){ C3_PV_PUNCHED = C3_PV_PUNCHED || new Set(); for(const e of S.enemies) if(e.hp < hp0.get(e.id)) C3_PV_PUNCHED.add(e.id); } } }},
  kodown:{post:async (h, c, s) => { if(h.status.koSplash){ h.status.koAoe = 1; applyStatus(h, 'power', s.ax.c3n || 0); updateUnit(h); } }},
  kodouble:{post:async (h) => { const p = h.status.power || 0; if(p) applyStatus(h, 'power', p); }},
  koround:{post:async (h, c, s, d, K) => { const t = K.c3t; if(!t || t.hero || t.dead) return;
    const big = t.boss || t.elite, amount = big ? Math.round(t.maxHp * .33) : t.hp + (t.block || 0) + 999;
    const pa = S.actor; S.actor = h; const b = t.block; if(!big){ t.block = 0; } const dealt = dealDamage(t, amount); if(!big && !t.dead && t.hp > 0) t.block = b; S.actor = pa;
    if(!PREVIEW){ floatText(t, 'K.O.!', 'crit-f'); }
    if(t.hp <= 0 && !t.dead){ const pa2 = S.actor; S.actor = h; killEnemy(t); S.actor = pa2; }
    const hl = Math.round((dealt || 0) * .1); if(hl > 0) heal(h, hl);
    h.maxHp = Math.max(1, h.maxHp - 2); h.hp = Math.min(h.hp, h.maxHp); updateUnit(h); }},
  komighty:{post:async (h, c, s) => { const p = h.status.power || 0; if(p) gainFury(h, p, 'card'); if(s.ax.c3n && (h.status.fury || 0) >= 20) h.koAM = true; updateUnit(h); }},
});
STATUS.fury.tip = n => `Fury ${n}/${FURY_NEED}: every hit taken gives 1 Fury (DoT ticks count as one hit). With ${FURY_NEED} Fury at the start or end of your turn, the Counter Punch fires and uses up all Fury. At 15 Fury it gets an extra punch for 60% damage, at 20 Fury for 120%.`;
function c3DeckLen(h){ return (h && h.deck || []).filter(c => !(CARDS[c.key] && CARDS[c.key].punchCard)).length; }
/* Fury-Tooltip: Text bricht um statt über den Rand zu laufen (lange Gegnernamen, mehrere Ziele) */
{ const st = document.createElement('style'); st.textContent = '.ftip{max-width:calc(100vw - 24px)}.ftip .fttxt{flex:1 1 0;min-width:0;overflow-wrap:anywhere}.ftip .fttxt span,.ftip li,.ftip .ftnext{overflow-wrap:anywhere}#tip .ftip .ftheal b,#tip .ftip .ftheal span{display:inline!important;margin:0!important}'; document.head.appendChild(st); }
