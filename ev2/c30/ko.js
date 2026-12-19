/* === KNOCKOUT CHAMPION NEU (30.11., Excel „Into_the_abyss_-_Karten_1.xlsx“, Blatt „Knockout Champion“) === */
for(const k in CARDS) if(CARDS[k].spec === 'knockout' && !CARDS[k].punchCard) delete CARDS[k];   // alte Knockout-Karten raus (allgemeine Brawler-Karten bleiben)
const KO_HP_PCT = 0.10;
const koEhp = (s, t) => s.punchEhp ? Math.max(1, Math.round(t.maxHp * s.punchEhp / 100)) : 0;   // Upgrade: +5 % der Max-HP des Ziels pro Treffer (Basis: 0)
const koGd = (s, g) => s.punchGuard ? s.punchGuard * (g || 0) : 0;   // Defensive (Upgrade): Schaden pro Guard
const koOn = h => h && h.hero && !h.dead && h.spec === 'knockout';
/* ---------- Karten ---------- */
c3Add({
  flexcard:     {name:'Flex', rarity:'common', cost:1, type:'skill', selfOnly:true, guard:1, power:1},
  mouthguard:   {name:'Mouthguard', rarity:'common', cost:2, type:'skill', selfOnly:true, heal:5, guard:2},
  dropguard:    {name:'Drop the Guard', rarity:'common', cost:0, type:'skill', selfOnly:true, taunt:1, selfWeak:2, up:{block:4}, upText:'Gain 4 Block'},
  handwraps:    {name:'Hand Wraps', rarity:'common', cost:1, type:'skill', selfOnly:true, power:1, draw:1, up:{draw:1}, upText:'Draw 2 cards'},
  ko_gloves:    {name:'New Boxing-Gloves', rarity:'common', cost:3, type:'skill', selfOnly:true, fury:4, up:{cost:-1}, upText:'Costs 2'},
  ko_standing:  {name:'Standing Strong', rarity:'uncommon', cost:2, type:'skill', selfOnly:true, guard:1, ax:{c3:'kolock'}, up:{guard:2}, upText:'3 Guard',
    c3txt:() => ['You lose no Guard stacks for 2 turns.']},
  ko_mate:      {name:'Your Mate Too!', rarity:'uncommon', cost:3, type:'buff', power:1, buff:{key:'koSplash', n:1}, buffText:'Your Counter Punch becomes a Splash Attack.', up:{cost:-1}, upText:'Costs 2'},
  ko_strong:    {name:'I Am Strong', rarity:'uncommon', cost:4, type:'skill', selfOnly:true, power:3, up:{cost:-1}, upText:'Costs 3'},
  ko_focus:     {name:'Focus', rarity:'uncommon', cost:2, type:'skill', ax:{needT:1, c3:'kofocus'}, up:{cost:-1, power:1}, upText:'Costs 1, gain 1 Power',
    c3txt:() => ['Mark an enemy. You only hit that enemy until it is dead.']},
  ko_corner:    {name:'Driven into a Corner', rarity:'uncommon', cost:3, type:'skill', selfOnly:true, ax:{c3:'kocorner', c3n:0}, up:{ax:{c3n:10}}, upText:'Heal 10 when it triggers',
    c3txt:(s, x) => [`The first time you drop to 25% HP or below this fight, become Invulnerable for 2 turns${x.c3n ? ` and heal <b class="up">${x.c3n}</b>` : ''}.`]},
  ko_again:     {name:'Again', rarity:'uncommon', cost:3, type:'skill', selfOnly:true, power:2, ax:{c3:'kotimes', c3n:2}, up:{cost:-1}, upText:'Costs 2',
    c3txt:() => ['Next Counter Punch repeats <b>1</b> more time (original damage).']},
  ko_prep:      {name:'Preparation', rarity:'uncommon', cost:3, type:'skill', selfOnly:true, ax:{c3:'koprep', c3n:0, c3g:0}, up:{ax:{c3n:1}}, upText:'+1 Energy next turn',
    c3txt:(s, x) => ["You can't play other cards this turn.", 'Each hit you take until your next turn draws 1 more card next turn.', ...(x.c3g ? [`<b class="up">Gain ${x.c3g} Guard.</b>`] : []), ...(x.c3n ? ['<b class="up">Gain 1 Energy next turn.</b>'] : [])]},
  ko_tactics:   {name:'Battle Tactics', rarity:'rare', cost:2, type:'skill', selfOnly:true, exhaust:true, ax:{c3:'kotactics'}, up:{cost:-1}, upText:'Costs 1',
    c3txt:() => ['All other cards in your hand cost 1 less until the end of the fight.']},
  ko_jab:       {name:'Quick Jab', rarity:'rare', cost:2, type:'skill', selfOnly:true, guard:2, ax:{c3:'kotimes', c3n:2}, up:{power:1}, upText:'Gain 1 Power',
    c3txt:() => ['Next Counter Punch repeats <b>1</b> more time (original damage).']},
  ko_hitme:     {name:'Hit Me Baby', rarity:'rare', cost:3, type:'skill', selfOnly:true, guard:4, up:{power:1}, upText:'Gain 1 Power'},
  ko_hard:      {name:'Hard Choice', rarity:'rare', cost:2, type:'skill', selfOnly:true, heal:5, style:'koHard', ax:{c3:'kohard', c3n:2}, up:{heal:3}, upText:'Heal 8',
    c3txt:(s, x) => [`Choose: gain ${x.c3n} Power or ${x.c3n} Guard.`]},
  ko_feint:     {name:'Feint', rarity:'rare', cost:2, type:'skill', selfOnly:true, power:1, guard:1, ax:{c3:'kofeint'}, up:{power:1, guard:1}, upText:'Gain 2 Power and Guard',
    c3txt:() => ['Next Counter Punch ignores Block and Aegis.']},
  ko_transfer:  {name:'Transfer', rarity:'rare', cost:3, type:'skill', selfOnly:true, style:'koTrans', ax:{c3:'kotransfer', c3f:0}, up:{cost:-1}, upText:'Costs 2',
    c3txt:(s, x) => [`Choose: lose all Guard, gain 1 Power${x.c3f ? ` and <b class="up">${x.c3f}</b> Fury` : ''} per stack.`, 'Or: lose all Power, gain 1 Guard per stack (max 6), then heal 5 per stack.']},
  ko_tricked:   {name:'Tricked You', rarity:'epic', cost:3, type:'buff', buff:{key:'koTricked', n:1}, buffText:'You gain double Fury for every hit you take.', buffTextUp:'You gain double Fury for every hit you take <b class="up">and 1 Power</b>.', up:{buffN:1}, upText:'+1 Power per hit'},
  ko_overcharge:{name:'Overcharge', rarity:'epic', cost:2, type:'skill', selfOnly:true, power:1, ax:{c3:'koover'}, up:{power:1}, upText:'Gain 2 Power',
    c3txt:() => ['The next time your Counter Punch would fire, it is delayed 1 turn instead. Then it uses all Fury: +5% damage per Fury above 10.']},
  ko_fff:       {name:'FURY FURY FURY', rarity:'epic', cost:5, type:'skill', selfOnly:true, exhaust:true, power:2, guard:2, ax:{c3:'kofff'}, up:{cost:-1, delayed:true}, upText:'Costs 4, Delayed',
    c3txt:() => ['This turn: every card a hero plays gives you 1 Fury.']},
  ko_triple:    {name:'Double, No Triple', rarity:'epic', cost:2, type:'skill', selfOnly:true, power:1, guard:1, ax:{c3:'kotriple'}, up:{delayed:true}, upText:'Delayed',
    c3txt:() => ['Next Counter Punch repeats <b>1</b> more time at original damage, <b>2</b> if it already repeats.']},
  ko_down:      {name:'Down With All of You', rarity:'epic', cost:3, type:'buff', buff:{key:'koDown', n:1}, buffText:'Your next Counter Punch hits ALL.', ax:{c3:'kodown', c3n:2}, up:{fury:2, ax:{c3n:2}}, upText:'+2 Fury, +2 Power on trigger',
    c3txt:(s, x, b) => [cnd(cndOn('koSplash'), `Splash Attack active: hits ALL for the fight, gain +${x.c3n > b('c3n') ? `<b class="up">${x.c3n}</b>` : x.c3n} Power.`)]},
  ko_lastresort:{name:'Last Resort', rarity:'legendary', cost:5, type:'skill', selfOnly:true, ax:{c3:'kolast', c3n:6, c3m:5}, up:{delayed:true, ax:{c3n:-6}}, upText:'Delayed, no permanent Max HP loss',
    c3txt:(s, x, b) => [`Gain <b${x.c3m > b('c3m') ? ' class="up"' : ''}>${x.c3m}</b> Power. Counter Punch hits ALL now.`, '+2 damage per Power gained, Guard or HP lost.', `Take damage equal to 25% of your Max HP (never lethal)${x.c3n > 0 ? `. Lose ${x.c3n} Max HP permanently` : ''}.`]},   // 08.12.: kuerzer, Wirkung gleich
  ko_knockyou:  {name:'I Knock You Out', rarity:'legendary', cost:3, type:'skill', selfOnly:true, ax:{c3:'kodouble', c3g:1}, up:{cost:-1, ax:{c3g:-1}}, upText:'Costs 2, only Power',
    c3txt:(s, x) => [x.c3g ? 'Double your Power and Guard.' : 'Double your Power.']},
  ko_round1:    {name:'Round One K.O.', rarity:'legendary', cost:5, type:'skill', exhaust:true, ax:{needT:1, c3:'koround', c3p:3, c3l:2}, up:{initiate:true, cost:-1}, upText:'Costs 4, Initiate',
    c3txt:(s, x) => ['Knock out an enemy. Elites and bosses instead take 33% of their Max HP.', `Gain ${x.c3p} Power and ${x.c3p} Guard.`, ...(x.c3l > 0 ? [`Lose ${x.c3l} Max HP permanently.`] : [])]},
  ko_mighty:    {name:'All Mighty', rarity:'legendary', cost:2, type:'skill', selfOnly:true, ax:{c3:'komighty', c3n:0}, up:{ax:{c3n:1}}, upText:'20 Fury: double damage',
    c3txt:(s, x) => ['Gain 1 Fury for every Power you have.', ...(x.c3n ? ['<b class="up">If you reach 20 Fury: your next Counter Punch deals double damage.</b>'] : [])]},
}, 'brawler', 'knockout');
DRUNK_OPTS.koHard = [{id:'kP', name:'Power', text:'Gain Power'}, {id:'kG', name:'Guard', text:'Gain Guard'}];
DRUNK_OPTS.koTrans = [{id:'kTG', name:'Guard → Power', text:'Lose all Guard: +1 Power and +2 Fury per stack'}, {id:'kTP', name:'Power → Guard', text:'Lose all Power: +1 Guard per stack (max 6), heal 5 per stack gained'}];
/* Counter Punch = die bisherige Schlag-Karte (Schlüssel knockout) */
Object.assign(CARDS.knockout, {name:'Counter Punch', type:'attack', rarity:'legendary', cost:0, dmg:10, draw:0, koPunch:true});
delete CARDS.knockout.draw;
{ const sp = SPECS.brawler.find(x => x.id === 'knockout');
  sp.starter = ['ironjaw', 'grit', 'provoke', 'provoke', 'mouthguard', 'mouthguard', 'ko_gloves', 'ko_standing', 'ko_again', 'handwraps', 'knockout'];
  sp.desc = 'No Attack cards: he soaks up hits, builds Fury, Power and Guard – and at 10 Fury his Counter Punch hits the enemy with the most HP. Fragile at first, he grows with every punch.';
  sp.passiveName = 'Counter Punch';
  sp.passive = 'Every hit he takes gives 1 <span class="sp-mom">Fury</span> (Poison/Burn/Bleed ticks count as one hit each). With 10 Fury at the start or end of his turn, his <span class="sp-mom">Counter Punch</span> fires: 10 damage + 10% of his Max HP (the upgrade depends on his fighting style: offensive 20 instead of 10 damage, defensive +2 damage per Guard), against the enemy with the most HP, and heals him for 10% of the damage dealt to HP. All Fury is used up. At 15 Fury it deals 60% more damage, at 20 Fury 120% more.<br>The Counter Punch card sits in his deck as an extra card: it is never drawn, cannot be removed and does not count for the deck size – socket gems into it! It can only be upgraded once a fighting style is chosen.<br>Block from other heroes: −50%. Starts with 60 Max HP; every punch hit on the main target (extra hits, repeats) gives +1 Max HP permanently, max +3 per fight.'; }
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
  koOver:{icon:'koOverIcon', flag:true, tip:n => n === 2 ? 'Overcharge: your Counter Punch is delayed and fires at the end of next turn. It then uses all your Fury (+5% damage per Fury above 10).' : 'Overcharge: the next time your Counter Punch would fire (10 Fury), it is delayed one turn instead. It then uses all your Fury (+5% damage per Fury above 10).'},
  koTimes:{icon:'koTimesIcon', tip:n => `Your next Counter Punch is repeated ${n === 2 ? '1 more time' : (n - 1) + ' more times'} with its original damage (all buffs included). If the target dies, the repeats hit the next enemy.`},
  koFeint:{icon:'koFeintIcon', flag:true, tip:() => 'Feint: your next Counter Punch ignores Block and Aegis.'},
  koFocused:{icon:'koFocusIcon', flag:true, tip:() => 'Focus: the next Counter Punch hits this enemy.'},
  koMarked:{icon:'koFocusIcon', flag:true, tip:() => 'Stare Down: your Counter Punch only targets this enemy until it is dead.'},
  koCorner:{icon:'koCornerIcon', flag:true, tip:(n, u) => `Driven into a Corner: when you drop to 25% HP or below, become Invulnerable for 2 turns${u && u.koCornerHeal ? ` and heal ${u.koCornerHeal}` : ''}.`},
  koInvul:{icon:'koInvulIcon', tip:n => `Invulnerable: takes no damage (${n} turn${n > 1 ? 's' : ''} left).`},
  koPrep:{icon:'koPrepIcon', tip:(n, u) => `Preparation: +1 card next turn for every hit you take (now +${(u && u.status.sgDrawNext) || 0}).`},
  koFFF:{icon:'koFFFIcon', flag:true, tip:() => 'FURY FURY FURY: this turn every card a hero plays gives 1 Fury.'},
  koLock:{icon:'koLockIcon', tip:n => `Standing Strong: you lose no Guard stacks (${n} turn${n > 1 ? 's' : ''} left).`},
  koAM:{icon:'koAMIcon', flag:true, tip:() => 'All Mighty: your next Counter Punch deals double damage.'},
  koLast:{icon:'koLastIcon', flag:true, tip:(n, u) => `Last Resort: your next Counter Punch deals +${koLastBonus(u)} damage to every enemy.`},
});
Object.assign(STATUS_LABEL, {koSplash:'Your Mate Too!', koDown:'Down With All of You', koAoe:'Down With All of You', koTricked:'Tricked You', koOver:'Overcharge', koTimes:'Counter Punch ×', koFeint:'Feint', koFocused:'Focus', koMarked:'Stare Down', koCorner:'Driven into a Corner', koInvul:'Invulnerable', koPrep:'Preparation', koFFF:'FURY FURY FURY', koLock:'Standing Strong', koAM:'All Mighty', koLast:'Last Resort'});
try { RADIUS_NO_BUFF.add('koSplash'); RADIUS_NO_BUFF.add('koDown'); RADIUS_NO_BUFF.add('koTricked'); } catch(e){}
GLOSS_STATUS.push(['furyIcon', 'Counter Punch (Knockout Champion)', 'Every hit taken gives 1 Fury (DoT ticks count as one hit each). With 10 Fury at the start or end of his turn, the Counter Punch fires: 10 damage + 10% of his Max HP (upgraded, offensive style: 20 instead of 10 damage; defensive style: also 2 damage per Guard), against the enemy with the most HP. It heals him for 10% of the damage dealt to HP. All Fury is used up. At 15 Fury it deals 60% more damage, at 20 Fury 120% more. The Counter Punch card is never drawn – socket gems into it.'],
  ['koInvulIcon', 'Invulnerable', 'Takes no damage while it lasts.']);
/* ---------- Mechanik ---------- */
function koLastBonus(h){ if(!h || !h.koLast) return 0; const B = h.koLRBase || {p:0, g:0, hp:0};   // 10.12. (Nutzer, Version B): nur was seit dem Ausspielen von Last Resort dazukam
  return 2 * (Math.max(0, (h.koPowGain || 0) - B.p) + Math.max(0, (h.koGuardLost || 0) - B.g) + Math.max(0, (h.koHpLost || 0) - B.hp)); }
function koFightReset(h){ if(!h || !h.hero) return; h.koDmgBy = {}; h.koFocus = null; h.koMark = null; h.koDelayArm = false; h.koDelayAt = null; h.koTimes = 0; h.koPowGain = 0; h.koGuardLost = 0; h.koHpLost = 0; h.koLast = false; h.koFeint = false; h.koOver = false; h.koOverD = false; h.koDelayR = null; h.koAM = false; h.koFFF = null; h.koPrep = false; h.koPrepE = 0; h.koLockR = null; h.koCornerHeal = 0; h.koPrepR = null; h.koPrepTurn = false; h.koFightK = S.fight; }
gainFury = function(h, n, src){
  if(!h || h.dead || h.spec !== 'knockout') return;
  if(src === 'hit'){ if(h.status.koTricked){ n *= 2; if(h.status.koTricked >= 2) applyStatus(h, 'power', 1); } if(h.koPrep) applyStatus(h, 'sgDrawNext', 1); }
  const cur = h.status.fury || 0, cap = 999;                          // 01.12.: Fury stapelt über 10, Reste bleiben
  h.status.fury = Math.min(cap, cur + n); updateUnit(h);
};
const koSync = h => { if(!h || !h.hero || h.spec !== 'knockout') return; const st = h.status, set = (k, v) => { if(v) st[k] = v; else delete st[k]; };
  if(h.koFightK !== S.fight) koFightReset(h);
  set('koTimes', h.koTimes >= 2 ? h.koTimes : 0); set('koFeint', h.koFeint ? 1 : 0); set('koOver', h.koOver ? (h.koOverD ? 2 : 1) : 0); set('koAM', h.koAM ? 1 : 0); set('koLast', h.koLast ? 1 : 0);
  set('koFFF', h.koFFF && h.koFFF.r === S.round ? 1 : 0); set('koPrep', h.koPrep ? 1 : 0); set('koLock', h.koLockR != null && S.round <= h.koLockR ? h.koLockR - S.round + 1 : 0);
  if(inCombat() && !st.fury) st.fury = 0; };
{ const _uu5 = updateUnit; updateUnit = function(u){ try { if(!PREVIEW && u && u.hero && u.spec === 'knockout') koSync(u); } catch(e){} return _uu5.apply(this, arguments); }; }
/* Ziel: Focus > Gegner mit Taunt > meiste HP */
function koTarget(h){
  const A = alive().filter(e => !e.status.intangible), L = A.length ? A : alive(); if(!L.length) return null;
  if(h.koFocus){ const f = L.find(e => e.id === h.koFocus); if(f) return f; }
  if(h.koMark){ const f = L.find(e => e.id === h.koMark); if(f) return f; h.koMark = null; }   // Stare Down: nur dieser Gegner, bis er tot ist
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
  koSplSet(h, main, half);                                             // 09.12.: nur Animation – Splash-Nachbarn bekommen keinen eigenen Schlag, sondern die Druckwelle
  if(!aoe && (s.punchExtra || h.status.reach)){ const more = A.filter(e => !list.includes(e)).sort((a, b) => Math.abs(A.indexOf(a) - i) - Math.abs(A.indexOf(b) - i)).slice(0, (s.punchExtra || 0) + (h.status.reach || 0)); list.push(...more); }   // Radius-Edelstein / Reach: weitere Ziele
  const hits = (s.punchHits || 1) + (h.status.combo || 0), reps = Math.max(1, s.punchRepeats || 1), times = Math.max(1, h.koTimes || 1), bonusF = koBonusFrac(h.koOverFury), log = [];
  const over = h.koOver ? Math.max(0, (h.koOverFury || 0) - FURY_NEED) * 0.05 : 0, mult = (1 + over) * (h.koAM ? 2 : 1), lastB = koLastBonus(h), feint = h.koFeint;
  delete h.status.reach; delete h.status.combo;
  retrigger(h.el, 'lunge'); await sleep(250);                         // keine Texte/Banner: der Flammenschlag zeigt es
  const gxP = h._gxCard, gxT = h._gxAtkType; h._gxCard = CARDS[c.key]; h._gxAtkType = null; h._atkN = 0; h._gxHitsTotal = hits * times;   // Flammenschlag-Animation des Knockout Champions
  let total = 0, toHp = 0, leeched = 0, pw = h.status.power || 0;
  let pause = 240, owe = false;                                       // owe: Splash-Nachbarn eines Schlags ohne Pause dazwischen (gleiche Reihenfolge, nur gemeinsame Druckwelle)
  const hitOnce = async (t, amount, m) => {
    if(owe && !half.has(t)){ owe = false; await sleep(pause); }
    log.push({t, amount, m});
    const hp0 = Math.max(0, t.hp); let dealt; if(feint){ const b = t.block, ag = t.status.aegis; t.block = 0; delete t.status.aegis; dealt = dealDamage(t, amount); if(!t.dead && t.hp > 0){ t.block = b; if(ag) t.status.aegis = ag; } } else dealt = dealDamage(t, amount);
    total += dealt; toHp += Math.max(0, Math.min(dealt, hp0));                                                              // Champion's Blood: nur Schaden aufs Leben (ohne Overkill/Block)
    if(s.punchLeech && amount > 0 && !t.status.intangible && leeched < s.punchLeechCap){ const x = Math.min(s.punchLeech, s.punchLeechCap - leeched); leeched += x; heal(h, x); }   // Vampir-Edelstein
    if(s.punchLs && dealt > 0) heal(h, Math.max(1, Math.round(dealt * s.punchLs / 100)));                                   // Blood-Edelstein (Lifesteal %)
    if(!h.dead && m) nHits++;                                                                                                       // 07.12. (Nutzer): Max HP nur noch +1 pro Counter Punch (nicht pro Treffer/Kill)
    if(t.hp <= 0) killEnemy(t);
    else for(const st of ['poison', 'burn', 'weak', 'vuln']){ const v = s.punchFx[st]; if(v) applyStatus(t, st === 'vuln' ? 'vulnerable' : st, v); }
    if(!t.dead && s.punchFx.ice) applyStatus(t, 'ice', s.punchFx.ice);
    if(half.has(t)) owe = true; else await sleep(pause);
  };
  let nHits = 0;
  for(let r = 0; r < reps && !h.dead; r++){                            // Thousand Cuts: ganzer Schlag mehrmals
    const first = [];                                                   // der eigentliche Schlag (mit allen Buffs) – Wiederholungen nutzen genau diese Werte
    for(const t0 of list){
      for(let k = 0; k < hits; k++){
        let t = t0; const flx = k >= hits - (s.punchFl || 0);            // 13.12.: Flurry-Zusatztreffer: bei Tod des Ziels weiter auf den naechsten Gegner (nicht bei ALL)
        if(h.dead) break; if(t.dead){ if(!flx || aoe) break; t = c3NextTgt(t, alive().filter(e => !e.objOnly)); if(!t) break; }
        let amount = s.punchDmg + (h.status.training || 0) + (h.status.strength || 0) + Math.round(h.maxHp * KO_HP_PCT) + koEhp(s, t) + lastB + koGd(s, h.status.guard);
        if(s.punchRange) amount += h.status.maxRange ? s.punchRange : rand(0, s.punchRange);
        if(pw){ amount += pw * POWER_DMG; pw = 0; delete h.status.power; }
        amount += cashOwed(h, t);
        if(t.status.mark) amount = Math.round(amount * (1 + Math.min(MARK_CAP, t.status.mark) / 100));
        amount = Math.round(amount * mult);
        if(bonusF) amount = Math.round(amount * (1 + bonusF));   /* 19.12.: ab 15/20 Fury mehr Schaden pro Treffer statt Bonus-Schlag */
        if(half.has(t)) amount = Math.max(1, Math.round(amount * .5));
        if(h.status.weak) amount = Math.round(amount * WEAK_MULT);
        const mm = flx || t === list[0];                                 // 13.12. (Nutzer): Flurry-Zusatztreffer zaehlen auch fuer Max HP (Deckel 3 pro Kampf bleibt); 09.12.: Schlag = Treffer aufs Hauptziel (Splash/Reach/ALL-Nachbarn zaehlen nicht extra)
        first.push({t, amount, m:mm});
        await hitOnce(t, amount, mm);
      }
    }
    for(let x = 1; x < times && !h.dead; x++){                         // Again / Quick Jab / Double, No Triple: wiederholt mit dem ursprünglichen Schaden
      for(const f of first){
        if(h.dead || !alive().length) break;
        let t = f.t; if(t.dead || t.hp <= 0) t = c3NextTgt(t); if(!t) break;   // Ziel tot → nächster Gegner
        await hitOnce(t, f.amount, f.m);
      }
    }
  }
  if(owe){ owe = false; await sleep(pause); }
  if(false && bonusF && !h.dead && alive().length){                              // 19.12.: kein Bonus-Schlag mehr; Overcharged: zusätzlicher Schlag, gleiche Ziele/Treffer, Schaden × 60 % bzw. 120 %
    const src = log.slice(), pct = Math.round(bonusF * 100), bh = histBegin(h, `Counter Punch (bonus ${pct}%)`, true);
    try { retrigger(h.el, 'lunge'); await sleep(120); pause = 130; h._atkN = 0; h._gxHitsTotal = src.length;
      for(const f of src){ if(h.dead || !alive().length) break; let t = f.t; if(t.dead || t.hp <= 0) t = c3NextTgt(t); if(!t) break; await hitOnce(t, koBonusAmt(f.amount, bonusF), f.m); } }
    finally { histEnd(bh); } }
  if(owe){ owe = false; await sleep(pause); }
  h._gxCard = gxP; h._gxAtkType = gxT;
  if(toHp > 0 && !h.dead) heal(h, Math.floor(toHp * PUNCH_HEAL));          // Champion's Blood: heilt 10 % des Schadens aufs Leben (fehlte seit dem Umbau 30.11.)
  if(nHits && !h.dead){ if(!h.koHpG || h.koHpG.f !== S.fight) h.koHpG = {f:S.fight, n:0};   // 08.12. (Nutzer): hoechstens +3 Max HP pro Kampf
    const gain = Math.min(nHits, KO_HP_CAP - h.koHpG.n);   // 09.12. (Nutzer): +1 Max HP pro Schlag (jeder Treffer aufs Hauptziel: Hits, Repeats, Thousand Cuts, Bonus-Schlag), zusammen hoechstens 3 pro Kampf
    if(gain > 0){ h.koHpG.n += gain; h.maxHp += gain; h.hp += gain; if(!PREVIEW) floatText(h, `+${gain} Max HP`, 'heal-f'); } }
  if(h.status.koDown) delete h.status.koDown;
  h.koFocus = null; h.koTimes = 0; h.koFeint = false; h.koLast = false; h.koAM = false; h.koOver = false; h.koOverD = false; h.koOverFury = 0;
  (S.enemies || []).forEach(e => { if(e.status.koFocused){ delete e.status.koFocused; updateUnit(e); } });
  S.actor = prevActor; updateUnit(h);
  for(const e of S.enemies) if(e.boss && !e.dead) await checkBossPhase(e);
};
/* 01.12.: gemeinsame Vorschau des Counter Punch – rechnet exakt wie knockoutPunch (Ziele, Buffs, Block, Overkill zählt nicht).
   Genutzt vom Fury-Tooltip (Schaden + Heilung); der Gegner-Chip (kopv.js) spielt den echten Schlag in PREVIEW ab – beide müssen gleich sein. */
function koPunchPlan(h, hiRoll){
  const P = {heal:0, toHp:0, leech:0, byT:new Map(), list:[], hits:0, reps:1, times:1, bonus:0, strikes:0};
  const c = punchCardOf(h); if(!c || h.dead) return P;
  const s = stats(c), st = h.status, main = koTarget(h); if(!main) return P;
  const A = alive(), i = A.indexOf(main), aoe = !!(st.koDown || st.koAoe || h.koLast), splash = !aoe && !!st.koSplash;
  let list = aoe ? A.slice() : [main]; const half = new Set();
  if(splash) [A[i - 1], A[i + 1]].filter(Boolean).forEach(e => { list.push(e); half.add(e); });
  if(!aoe && (s.punchExtra || st.reach)) list.push(...A.filter(e => !list.includes(e)).sort((a, b) => Math.abs(A.indexOf(a) - i) - Math.abs(A.indexOf(b) - i)).slice(0, (s.punchExtra || 0) + (st.reach || 0)));
  const hits = (s.punchHits || 1) + (st.combo || 0), reps = Math.max(1, s.punchRepeats || 1), times = Math.max(1, h.koTimes || 1);
  Object.assign(P, {list, hits, reps, times});
  const over = h.koOver ? Math.max(0, (st.fury || 0) - FURY_NEED) * 0.05 : 0, mult = (1 + over) * (h.koAM ? 2 : 1), lastB = koLastBonus(h);
  const V = new Map(S.enemies.map(e => [e, {hp:Math.max(0, e.hp), block:e.block || 0, aegis:e.status.aegis || 0}])), owed = new Set();
  let maxHp = h.maxHp, pw = st.power || 0;
  const log = []; let bon = false;
  const hit = (t, a, m) => { const v = V.get(t); if(!v || v.hp <= 0) return; if(m) P.strikes++; if(!bon) log.push({t, a, m});
    if(st.overgrown) a = Math.round(a * (1 + AFX().overgrown / 100));   // 08.12.: Biom-Affix Overgrowth – wie affixDmg im echten Schlag: erst NACH Marke/Weak, der Bonus-Schlag rechnet vom Wert davor
    if(t.status.bulwark) a = Math.round(a * (1 - t.status.bulwark / 100));
    if(t.status.vulnerable) a = Math.round(a * VULN_MULT);
    if((t.status.dream || 0) >= 7) a = Math.floor(a * 1.25);
    if(t.passive && t.passive.armor) a = Math.max(0, a - t.passive.armor);
    if(t.status.intangible) a = Math.min(a, 1);
    const R = P.byT.get(t) || {hp:0, blk:0, hits:[]}; P.byT.set(t, R); R.hits.push(a);
    const aRaw = a; if(!h.koFeint){ const ab = Math.min(v.aegis, a); v.aegis -= ab; a -= ab; const b = Math.min(v.block, a); v.block -= b; a -= b; R.blk += ab + b; }   // 08.12.: von Block/Aegis geschluckter Teil wird mitgezaehlt (Anzeige: Gesamtschaden)
    if(s.punchLeech && aRaw > 0 && P.leech < s.punchLeechCap) P.leech += Math.min(s.punchLeech, s.punchLeechCap - P.leech);   // Vampir-Edelstein
    if(s.punchLs && a > 0) P.leech += Math.max(1, Math.round(a * s.punchLs / 100));                                    // Blood-Edelstein (Lifesteal %)
    const d = Math.min(a, v.hp); R.hp += d; P.toHp += d; v.hp -= d; };   // 07.12.: Max HP waechst erst nach dem Schlag (+1 pro Counter Punch)
  const nextT = d => { const j = S.enemies.indexOf(d); for(const e of S.enemies.slice(j + 1).concat(S.enemies.slice(0, j).reverse())) if(!e.dead && !e.objOnly && V.get(e).hp > 0) return e; return null; };
  for(let r = 0; r < reps; r++){
    const first = [];
    for(const t0 of list) for(let k = 0; k < hits; k++){
      let t = t0; const flx = k >= hits - (s.punchFl || 0);
      if(V.get(t).hp <= 0){ if(!flx || aoe) break; t = nextT(t); if(!t) break; }
      let a = s.punchDmg + (st.training || 0) + (st.strength || 0) + Math.round(maxHp * KO_HP_PCT) + koEhp(s, t) + lastB + koGd(s, st.guard);
      if(s.punchRange) a += (st.maxRange || hiRoll) ? s.punchRange : 0;
      if(pw){ a += pw * POWER_DMG; pw = 0; }
      if(!owed.has(t)){ owed.add(t); a += t.status.owed || 0; }
      if(t.status.mark) a = Math.round(a * (1 + Math.min(MARK_CAP, t.status.mark) / 100));
      a = Math.round(a * mult);
      if(koBonusFrac(st.fury)) a = Math.round(a * (1 + koBonusFrac(st.fury)));
      if(half.has(t)) a = Math.max(1, Math.round(a * .5));
      if(st.weak) a = Math.round(a * WEAK_MULT);
      const mm = flx || t === list[0]; first.push({t, a, m:mm}); hit(t, a, mm);
    }
    for(let x = 1; x < times; x++) for(const f of first){ let t = f.t; if(V.get(t).hp <= 0) t = nextT(t); if(!t) break; hit(t, f.a, f.m); }
  }
  P.bonus = koBonusFrac(st.fury);
  P.mainBy = new Map([...P.byT].map(([t, r]) => [t, r.hp + r.blk]));
  if(false && P.bonus){ bon = true; for(const f of log.slice()){ let t = f.t; if(V.get(t).hp <= 0) t = nextT(t); if(!t) break; hit(t, koBonusAmt(f.a, P.bonus), f.m); } }
  P.heal = Math.floor(P.toHp * PUNCH_HEAL) + P.leech;
  return P;
}
const koPunchHealPv = (h, hiRoll) => koPunchPlan(h, hiRoll).heal;
/* Fury-Tooltip neu: alle Zahlen aus koPunchPlan (vorher alte Formel: Strength fehlte im Schlag, Ziel-Max-HP fehlte im Tooltip) */
furyTipHTML = function(h){                                               // 07.12.: neu gestaltet – Kopfzeile mit Kartenbild statt Mini-Karte, Zeilen Label/Wert, Abschnitte
  const c = punchCardOf(h); if(!c) return '';
  const d = cardD(c), s = stats(c), st = h.status, fury = st.fury || 0;
  const lo = koPunchPlan(h, false), hi = koPunchPlan(h, true), rng = (a, b) => a === b ? `${a}` : `${a}–${b}`;
  const main = lo.list[0], hits = lo.hits || ((s.punchHits || 1) + (st.combo || 0));
  const row = (l, v, cls = '') => `<div class="ft2r${cls ? ' ' + cls : ''}"><span class="ft2l">${l}</span><span class="ft2v">${v}</span></div>`;
  const sec = (t, rows) => rows.length ? `<div class="ft2s"><div class="ft2h">${t}</div>${rows.join('')}</div>` : '';
  const D = [], Hh = [], E = [], Hl = [];
  D.push(row(`Card${c.upgraded || isFoil(c) || c.gems.length ? ' <i>(upgrades and gems included)</i>' : ''}`, rng(s.punchDmg, s.punchDmg + (s.punchRange || 0))));
  D.push(row(`10% of Max HP <i>(${h.maxHp})</i>`, `+${Math.round(h.maxHp * KO_HP_PCT)}`));
  if(main && s.punchEhp) D.push(row(`${s.punchEhp}% of the target's Max HP <i>(${main.maxHp})</i>`, `+${koEhp(s, main)}`));
  if(s.punchGuard) D.push(row(`${s.punchGuard} per Guard <i>(${st.guard || 0})</i>`, `+${koGd(s, st.guard)}`));
  if(st.training) D.push(row('Training', `+${st.training}`));
  if(st.strength) D.push(row('Strength', `+${st.strength}`));
  if(st.power) D.push(row('Wind-Up <i>(first hit, used up)</i>', `+${st.power * POWER_DMG}`));
  if(h.koLast) D.push(row('Last Resort <i>(hits every enemy)</i>', `+${koLastBonus(h)}`));
  if(s.punchRange) D.push(row(st.maxRange ? 'Overload <i>(lightning always maximum)</i>' : 'Lightning', st.maxRange ? `+${s.punchRange}` : `+0–${s.punchRange}`));
  if(main){ const ms = main.status;
    if(ms.owed) D.push(row(`Payback owed by ${main.name} <i>(first hit)</i>`, `+${ms.owed}`));
    if(ms.mark) D.push(row(`Mark on ${main.name}`, `+${Math.min(MARK_CAP, ms.mark)}%`));
    if(ms.vulnerable) D.push(row(`Vulnerable on ${main.name}`, `+${Math.round((VULN_MULT - 1) * 100)}%`)); }
  if(h.koAM) D.push(row('All Mighty', '×2'));
  if(h.koOver) D.push(row('Overcharge', `+${Math.max(0, fury - FURY_NEED) * 5}%`));
  if(st.weak) D.push(row('Weak', `−${Math.round((1 - WEAK_MULT) * 100)}%`, 'neg'));
  if(st.overgrown) D.push(row('Overgrowth <i>(biome affix)</i>', `+${AFX().overgrown}%`));
  Hh.push(row(`Hits per enemy${st.combo ? ` <i>(Combo +${st.combo})</i>` : ''}`, `${hits}`));
  const enem = Math.max(1, Math.min(1 + (st.reach || 0) + (s.punchExtra || 0), lo.list.length || 1));
  if(enem > 1) Hh.push(row(`Enemies hit${st.reach && s.punchExtra ? ' <i>(Reach and gems)</i>' : st.reach ? ' <i>(Reach)</i>' : ' <i>(gems)</i>'}`, `${enem}`));
  if((h.koTimes || 1) > 1) Hh.push(row('Repeats', `${h.koTimes}×`));
  if(lo.reps > 1) Hh.push(row('Thousand Cuts <i>(whole punch)</i>', `${lo.reps}×`));
  if(lo.bonus) Hh.push(row('Fury bonus (per hit)', `+${Math.round(lo.bonus * 100)}%`, 'hot'));
  if(h.koFeint) Hh.push(row('Feint', 'ignores Block'));
  for(const [k, n] of [['poison', s.punchFx.poison], ['burn', s.punchFx.burn], ['weak', s.punchFx.weak], ['vulnerable', s.punchFx.vuln], ['ice', s.punchFx.ice]]) if(n) E.push(row(`${STATUS_LABEL[k]} <i>(per hit)</i>`, `${n}`));
  Hl.push(row('10% of the damage that gets through Block', `${rng(Math.floor(lo.toHp * PUNCH_HEAL), Math.floor(hi.toHp * PUNCH_HEAL))}`));
  if(s.punchLeech) Hl.push(row(`Vampire <i>(per hit, max ${s.punchLeechCap})</i>`, `${s.punchLeech}`));
  if(s.punchLs) Hl.push(row('Blood gem <i>(of each hit)</i>', `${s.punchLs}%`));
  const koGot = h.koHpG && h.koHpG.f === S.fight ? h.koHpG.n : 0, koNext = Math.max(0, Math.min(lo.strikes || 0, KO_HP_CAP - koGot));   // 09.12. (Nutzer): x / 3 Max HP in diesem Kampf
  const Mh = [row(`Next Counter Punch <i>(+1 per punch hit on the main target)</i>`, koNext ? `+${koNext}` : '+0', koGot >= KO_HP_CAP ? 'neg' : '')];
  const T = [...lo.byT.keys()];
  const next = T.length ? T.map(t => { const a = lo.byT.get(t), b = hi.byT.get(t) || a, mh = lo.mainBy && lo.mainBy.get(t) || 0;
      const ta = a.hp + a.blk, tb = b.hp + b.blk, sub = [a.hits.length > 1 ? `${a.hits.length} hits` : '', a.blk ? `${a.blk} absorbed by Block` : ''].filter(Boolean).join(', ');
      return `<div class="ft2t"><span class="ft2n">${rng(ta, tb)}</span><span class="ft2tn">to ${t.name}${sub ? ` <i>(${sub})</i>` : ''}</span></div>`; }).join('') : '<div class="ft2t"><span class="ft2tn">no target</span></div>';
  const pct = Math.min(1, fury / KO_BONUS_AT2) * 100, tick = n => `<i class="ft2k${fury >= n ? ' on' : ''}" style="left:${n / KO_BONUS_AT2 * 100}%"><em>${n}</em></i>`;
  const ready = fury >= FURY_NEED, nRows = D.length + Hh.length + E.length + Hl.length + Mh.length + T.length + 1;
  const est = 290 + nRows * 20, z = Math.max(.7, Math.min(1.45, Math.max(1, stageScale()) * .8, (innerHeight - 16) / est));   // 07.12.: insgesamt ca. 20 % kleiner (Nutzer)   // mit der Bühne mitwachsen (große Auflösungen), nie höher als der Bildschirm
  return `<div class="ftip2${ready ? ' rdy' : ''}" style="zoom:${z.toFixed(3)}"><div class="ft2top"><div class="ft2art r-${d.rarity}">${d.art()}</div><div class="ft2hd"><div class="ft2nm${c.upgraded ? ' upg' : ''}${isFoil(c) ? ' foil' : ''}">${cardName(c)}</div><div class="ft2fu"><span>Fury</span> <span class="ft2fv">${fury}</span><span class="ft2fm">/${FURY_NEED}</span>${ready ? '<span class="ft2go">Ready</span>' : ''}</div></div></div>`
    + `<div class="ft2bar"><div class="ft2fill" style="width:${pct}%"></div>${tick(FURY_NEED)}${tick(KO_BONUS_AT)}${tick(KO_BONUS_AT2)}</div>`
    + `<div class="ft2d">Every hit taken gives 1 Fury. At ${FURY_NEED} Fury the Counter Punch fires at the start or end of your turn and uses up all Fury. At ${KO_BONUS_AT} Fury it deals 60% more damage, at ${KO_BONUS_AT2} Fury 120% more.</div>`
    + `<div class="ft2nx"><div class="ft2h">Next Counter Punch</div>${next}</div>`
    + sec('Damage per hit', D) + sec('Hits', Hh) + sec('On hit', E)
    + `<div class="ft2s ft2heal"><div class="ft2h">Healing <span class="ft2hv">${rng(lo.heal, hi.heal)} HP</span></div>${Hl.join('')}</div>`
    + `<div class="ft2s ft2heal ft2mhp"><div class="ft2h">Max HP this fight <span class="ft2hv${koGot >= KO_HP_CAP ? ' full' : ''}">${koGot} / ${KO_HP_CAP}</span></div>${Mh.join('')}</div>`
    + `<div class="ft2sm">${alive().some(e => e.status.mark) ? 'Marks on the target add +1% each. ' : ''}Block on the target absorbs damage and does not heal.</div></div>`;
};
{ const st = document.createElement('style'); st.textContent = `#tip:has(.ftip2){max-width:none;padding:10px 12px;background:#120d19}
.ftip2{width:380px;max-width:calc(100vw - 40px);white-space:normal;text-align:left;font-size:13px;line-height:1.35;color:#e6def0}
.ftip2 i{font-style:normal;color:#9a90a8;font-size:11.5px}
.ft2top{display:flex;align-items:center;gap:10px}
.ft2art{flex:none;width:52px;height:52px;border-radius:9px;border:2px solid #e0503a;background:radial-gradient(circle at 50% 40%,#5a2a2a,#22141a);box-shadow:0 0 0 1px #000,inset 0 0 8px #0009;display:flex;align-items:center;justify-content:center;overflow:hidden}
.ft2art svg{width:46px;height:46px}
.ft2hd{flex:1;min-width:0}
.ft2nm{font-family:Cinzel,serif;font-weight:800;font-size:15px;color:#ffcf6a;line-height:1.15}
.ft2nm.foil{background:linear-gradient(90deg,#ffcf6a,#ff9ae0,#8ad8ff,#ffcf6a);-webkit-background-clip:text;background-clip:text;color:transparent}
.ft2fu{margin-top:3px;font-size:12px;color:#cfc6dc;display:flex;align-items:baseline;gap:3px}
.ft2fv{font-size:18px;font-weight:800;color:#ffb03a;margin-left:2px}.ft2fm{color:#9a90a8;margin-left:-2px}
.ft2go{margin-left:8px;padding:1px 7px;border-radius:9px;background:#ff8a2a;color:#2a1400;font-weight:800;font-size:11px;letter-spacing:.5px;text-transform:uppercase}
.ft2bar{position:relative;height:7px;margin:8px 0 16px;border-radius:4px;background:#ffffff14;box-shadow:inset 0 0 0 1px #0008}
.ft2fill{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:linear-gradient(90deg,#ff8a2a,#ffcf6a)}
.ft2k{position:absolute;top:-2px;width:2px;height:11px;margin-left:-1px;background:#ffffff44}.ft2k:last-child{margin-left:-2px}
.ft2k.on{background:#fff}
.ft2k em{position:absolute;top:12px;left:50%;transform:translateX(-50%);font-style:normal;font-size:10px;color:#9a90a8}.ft2k:last-child em{left:auto;right:0;transform:none}
.ft2k.on em{color:#ffcf6a}
.ft2d{font-size:12.5px;color:#cfc6dc}
.ft2nx{margin-top:8px;padding:6px 9px;border-radius:8px;background:rgba(255,176,58,.10);border:1px solid rgba(255,176,58,.35)}
.ft2t{display:flex;align-items:baseline;gap:7px;margin-top:2px}
.ft2n{font-size:19px;font-weight:800;color:#ffb03a;min-width:30px}
.ft2tn{flex:1;min-width:0;overflow-wrap:anywhere}
.ft2s{margin-top:8px;padding-top:6px;border-top:1px solid #ffffff1c}
.ft2h{font-size:10.5px;letter-spacing:1.2px;text-transform:uppercase;color:#a89cb8;font-weight:700;display:flex;justify-content:space-between;align-items:baseline}
.ft2nx .ft2h{color:#ffcf6a}
.ft2r{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:1px 0}
.ft2l{flex:1;min-width:0;overflow-wrap:anywhere}
.ft2v{flex:none;font-weight:800;color:#ffe08a;font-variant-numeric:tabular-nums;text-align:right}
.ft2r.neg .ft2l,.ft2r.neg .ft2v{color:#ff8a8a}
.ft2r.hot .ft2v{color:#ffb03a}
.ft2heal .ft2h{color:#7fe08a}.ft2hv{font-size:14px;letter-spacing:0;text-transform:none;color:#7fe08a;font-weight:800}
.ft2heal .ft2v{color:#a6f0ae}
.ft2mhp .ft2hv.full{color:#ffb03a}
.ft2sm{margin-top:8px;font-size:11px;color:#9a90a8}`; document.head.appendChild(st); }
/* 01.12.: Name „Counter Punch“ auch in Verlauf, Status-Tooltips und Bell-Edelstein */
checkPunch = async function(h){ const hi = histBegin(h, 'Counter Punch', true); try { return await checkPunchInner(h); } finally { histEnd(hi); } };
STATUS.combo.tip = n => `Combo: the next Counter Punch hits ${n} more time${n > 1 ? 's' : ''}.`;
STATUS.reach.tip = n => `Reach: the next Counter Punch hits ${n} more enem${n > 1 ? 'ies' : 'y'}.`;
STATUS.training.tip = n => `Training (buff): your Counter Punch deals +${n} damage per hit.`;
GEM_TYPES.bellgem.fx = () => 'Counter Punch only: +1 hit';
async function koFireOnce(h){ const hi = histBegin(h, 'Counter Punch', true); try { await koFireOnce0(h); } finally { histEnd(hi); } }
const KO_HP_CAP = 3;
async function koFireOnce0(h){                                           // genau ein Counter Punch sofort (Last Resort), ignoriert Verzögerung
  if(h.dead || h.spec !== 'knockout' || (h.status.fury || 0) < FURY_NEED || !alive().length) return;
  h.koOverFury = h.status.fury; h.status.fury = 0;                  // 02.12.: gesamte Fury wird verbraucht updateUnit(h);
  await knockoutPunch(h);
}
function koDelayAtOk(h){ const a = h && h.koDelayAt; return !a || S.round > a.r || (S.round === a.r && (!!S._koEnd || !a.e)); }
window.koDelayAtOk = koDelayAtOk;
checkPunchInner = async function(h){
  while(!h.dead && h.spec === 'knockout' && (h.status.fury || 0) >= FURY_NEED && alive().length){
    if(h.koDelayArm){ h.koDelayArm = false; h.koDelayAt = {r:S.round + 1, e:!!S._koEnd}; updateUnit(h); }   /* 19.12.: Megaton+ verschiebt den Schlag genau um eine Runde (gleicher Zeitpunkt naechste Runde) */
    if(h.koDelayAt){ if(!koDelayAtOk(h)) break; h.koDelayAt = null; }   // Megaton (Upgrade): naechster Schlag eine Runde spaeter
    if(h.koOver && !h.koOverD){ h.koOverD = true; h.koDelayR = S.round; updateUnit(h); }   // Overcharge: Schlag ab 10 Fury um eine Runde verzoegert, Buff bleibt bis zum Schlag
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
  const _ke2 = killEnemy; killEnemy = function(e){ const a = S.actor; const r = _ke2.apply(this, arguments); return r; };   // 07.12. (Nutzer): kein +1 Max HP mehr pro Kill
  const _ks2 = krTurnStart; krTurnStart = function(h){ const r = _ks2.apply(this, arguments);
    try { if(h && h.spec === 'knockout'){ if(h.status.koInvul){ h.status.koInvul--; if(!h.status.koInvul) delete h.status.koInvul; } h.koPrepTurn = false; if(h.koPrep){ h.koPrep = false; if(h.koPrepE){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + h.koPrepE); h.koPrepE = 0; } } updateUnit(h); } } catch(e){}
    return r; }; }
/* Counter Punch: kein %-Max-HP-Schaden mehr (13.12., Nutzer; Upgrade-Werte je Kampfstil in ko_new.js) */
{ const _st0 = stats; stats = function(c){ const s = _st0.apply(this, arguments); try { if(c && CARDS[c.key] && CARDS[c.key].punchCard) s.punchEhp = 0; } catch(e){} return s; }; }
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
  kofocus:{post:async (h, c, s, d, K) => { const t = K.c3t; if(!t || t.hero || t.dead) return; (S.enemies || []).forEach(e => delete e.status.koMarked); h.koMark = t.id; t.status.koMarked = 1; updateUnit(t); }},   // Stare Down: Markierung bleibt, bis der Gegner tot ist
  kocorner:{post:async (h, c, s) => { h.status.koCorner = 1; h.koCornerHeal = Math.max(h.koCornerHeal || 0, s.ax.c3n || 0); updateUnit(h); }},
  kotimes:{post:async (h, c, s) => { h.koTimes = Math.max(h.koTimes || 1, s.ax.c3n || 2); updateUnit(h); }},
  kotriple:{post:async (h) => { h.koTimes = (h.koTimes || 1) >= 2 ? 3 : 2; updateUnit(h); }},
  koprep:{post:async (h, c, s) => { if(s.ax.c3g) applyStatus(h, 'guard', s.ax.c3g); h.koPrepR = S.round; h.koPrepTurn = true; h.koPrep = true; h.koPrepE = s.ax.c3n || 0; updateUnit(h); }},
  kotactics:{post:async (h, c) => { for(const x of h.hand) if(x !== c) x.koCheapF = S.fight; if(!PREVIEW && h === viewHero()) renderHand(); }},
  kohard:{post:async (h, c, s, d, K) => { const o = K.opt || S.playOpt || 'kP'; if(o === 'kG') applyStatus(h, 'guard', s.ax.c3n); else applyStatus(h, 'power', s.ax.c3n); }},
  kofeint:{post:async (h) => { h.koFeint = true; updateUnit(h); }},
  kotransfer:{post:async (h, c, s, d, K) => { const o = K.opt || S.playOpt || 'kTG';
    if(o === 'kTG'){ const g = h.status.guard || 0; if(!g) return; delete h.status.guard; h.koGuardLost = (h.koGuardLost || 0) + g; applyStatus(h, 'power', g); if(s.ax.c3f > 0) gainFury(h, s.ax.c3f * g, 'card'); }
    else { const p = h.status.power || 0; if(!p) return; delete h.status.power; const room = Math.max(0, 6 - (h.status.guard || 0)), g = Math.min(room, p); if(g) applyStatus(h, 'guard', g); if(g > 0) heal(h, 5 * g); }   // 10.12.: Text "heal 5 per stack": 5 je gewonnenem Guard-Stapel (max 6)
    updateUnit(h); }},
  koover:{post:async (h) => { h.koOver = true; updateUnit(h); }},   // scharf: verzoegert den naechsten Schlag erst, wenn er bei 10 Fury ausloesen wuerde
  kofff:{post:async (h, c) => { h.koFFF = {r:S.round, cid:c.id}; updateUnit(h); }},
  kolast:{post:async (h, c, s) => { h.koLast = true; if(s.ax.c3m > 0) applyStatus(h, 'power', s.ax.c3m);   // 10.12. (NADU-Seite): Might statt Fury; der Schlag feuert trotzdem sofort (unter 10 Fury wie bei 10)
    const loss = Math.min(Math.round(h.maxHp * .25), Math.max(0, (h.hp || 0) - 1)); if(loss > 0){   /* 07.12.: kann dich nicht toeten (hoechstens bis 1 HP) */ const pa = S.actor; S.actor = null; loseHP(h, loss, 'dmg'); S.actor = pa; }
    if(s.ax.c3n > 0){ h.maxHp = Math.max(1, h.maxHp - s.ax.c3n); h.hp = Math.min(h.hp, h.maxHp); }
    updateUnit(h); checkHeroDeaths();
    if(!h.dead && alive().length){ h.koDelayR = null; h.koDelayArm = false; h.koDelayAt = null; if((h.status.fury || 0) < FURY_NEED) h.status.fury = FURY_NEED; const hp0 = new Map(S.enemies.map(e => [e.id, e.hp])); await koFireOnce(h);   // sofort, auch wenn Overcharge den Schlag verzögert
      if(PREVIEW && typeof C3_PV_PUNCHED !== 'undefined'){ C3_PV_PUNCHED = C3_PV_PUNCHED || new Set(); for(const e of S.enemies) if(e.hp < hp0.get(e.id)) C3_PV_PUNCHED.add(e.id); } } }},
  kodown:{post:async (h, c, s) => { if(h.status.koSplash){ h.status.koAoe = 1; applyStatus(h, 'power', s.ax.c3n || 0); updateUnit(h); } }},
  kodouble:{post:async (h, c, s) => { const p = h.status.power || 0, g = s.ax.c3g ? (h.status.guard || 0) : 0; if(p) applyStatus(h, 'power', p); if(g) applyStatus(h, 'guard', g); }},
  koround:{post:async (h, c, s, d, K) => { const t = K.c3t; if(!t || t.hero || t.dead) return;
    const big = t.boss || t.elite, amount = big ? Math.round(t.maxHp * .33) : t.hp + (t.block || 0) + 999;
    const pa = S.actor; S.actor = h; const b = t.block; if(!big){ t.block = 0; } const dealt = dealDamage(t, amount); if(!big && !t.dead && t.hp > 0) t.block = b; S.actor = pa;
    if(!PREVIEW){ floatText(t, 'K.O.!', 'crit-f'); }
    if(t.hp <= 0 && !t.dead){ const pa2 = S.actor; S.actor = h; killEnemy(t); S.actor = pa2; }
    if(s.ax.c3p > 0){ applyStatus(h, 'power', s.ax.c3p); applyStatus(h, 'guard', s.ax.c3p); }
    if(s.ax.c3l > 0){ h.maxHp = Math.max(1, h.maxHp - s.ax.c3l); h.hp = Math.min(h.hp, h.maxHp); } updateUnit(h); }},
  komighty:{post:async (h, c, s) => { const p = h.status.power || 0; if(p) gainFury(h, p, 'card'); if(s.ax.c3n && (h.status.fury || 0) >= 20) h.koAM = true; updateUnit(h); }},
});
STATUS.fury.tip = n => `Fury ${n}/${FURY_NEED}: every hit taken gives 1 Fury (DoT ticks count as one hit). With ${FURY_NEED} Fury at the start or end of your turn, the Counter Punch fires and uses up all Fury. At 15 Fury it deals 60% more damage, at 20 Fury 120% more.`;
function c3DeckLen(h){ return (h && h.deck || []).filter(c => !(CARDS[c.key] && CARDS[c.key].punchCard)).length; }
/* Fury-Tooltip: Text bricht um statt über den Rand zu laufen (lange Gegnernamen, mehrere Ziele) */
{ const st = document.createElement('style'); st.textContent = '.ftip{max-width:calc(100vw - 24px)}.ftip .fttxt{flex:1 1 0;min-width:0;overflow-wrap:anywhere}.ftip .fttxt span,.ftip li,.ftip .ftnext{overflow-wrap:anywhere}#tip .ftip .ftheal b,#tip .ftip .ftheal span{display:inline!important;margin:0!important}'; document.head.appendChild(st); }
/* 08.12. (Nutzer): Last Resort braucht kein Ziel – Zeile 'Self only' ausblenden */
{ const _cd = cardDesc; cardDesc = function(c){ let out = _cd.apply(this, arguments); try { if(c && c.key === 'ko_lastresort') out = out.replace('<span class="tgt">Self only</span>', ''); } catch(e){} return out; }; }

/* 09.12. (Nutzer): Counter Punch mit Splash (Your Mate Too!) – nur Animation. Die Nachbarn bekommen keinen eigenen Schlag mehr:
   ein wuchtiger Schlag aufs Hauptziel, dessen Druckwelle durch das Ziel hindurch zu den Nachbarn laeuft (Trefferblitz/Zucken/Zahl beim Eintreffen).
   Echte Extra-Treffer (Again, Megaton, Combo …) bleiben eigene Schlaege. Schaden, Reihenfolge und Koop-Sync unveraendert (nichts in PREVIEW/FASTFWD). */
const KO_SPL = new WeakMap();                                            // Held -> {main, side:Set, mid}
function koSplSet(h, main, side){ try { if(PREVIEW || !h) return; if(side && side.size) KO_SPL.set(h, {main, side, mid:null}); else KO_SPL.delete(h); } catch(e){} }
{ const st = document.createElement('style'); st.id = 'koSplCss'; st.textContent = `
.ax-kobeam{position:absolute;display:block;pointer-events:none;transform-origin:0 50%;border-radius:50%;
  background:linear-gradient(180deg,rgba(255,80,20,0) 0%,rgba(255,90,20,.55) 26%,#ffb040 40%,#fff3c8 50%,#ffb040 60%,rgba(255,90,20,.55) 74%,rgba(255,80,20,0) 100%);
  -webkit-mask-image:linear-gradient(90deg,transparent 0,#000 12%,#000 82%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 12%,#000 82%,transparent 100%);filter:drop-shadow(0 0 8px #ff6a1a)}
.ax-kofront{position:absolute;display:block;pointer-events:none;border-radius:50%;border:3px solid #ffc860;
  box-shadow:0 0 10px #ff7a1a,inset 0 0 10px rgba(255,150,40,.8);background:radial-gradient(ellipse at 30% 50%,rgba(255,240,200,.35),rgba(255,120,30,0) 70%)}
`; document.head.appendChild(st); }
function koShockSfx(n){                                                  // tiefes "Wumm" der Druckwelle + gedaempfter Aufprall je Nachbar (keine hohen Toene)
  try { const A = AUDIO.state; if(!A || !A.ctx || !A.g || !A.g.sfx) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
    const env = (t0, a, pk, dec) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(pk, t0 + a); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); g.connect(out); return g; };
    const sine = (t0, f0, f1, d, pk) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + d * .7); o.connect(env(t0, .006, pk, d)); o.start(t0); o.stop(t0 + d + .1); };
    const nz = (t0, d, f0, f1, pk) => { const len = Math.max(1, Math.floor(c.sampleRate * (d + .05))), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0); for(let i = 0; i < len; i++) x[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + d);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600; s.connect(f); f.connect(lp); lp.connect(env(t0, d * .3, pk, d * .7)); s.start(t0); s.stop(t0 + d + .06); };
    sine(t, 86, 34, .42, .26); nz(t, .26, 260, 900, .1);                // Druckwelle laeuft los
    sine(t + .14, 130, 52, .18, .16 + .02 * Math.min(2, n - 1)); nz(t + .14, .12, 700, 300, .07);   // Eintreffen bei den Nachbarn
  } catch(e){} }
function koShock(h, sp, ts){                                             // Druckwelle vom Hauptziel durch zu den Nachbarn
  const M = sp.main && sp.main.el && sp.main.el.isConnected ? AX.mid(sp.main) : sp.mid; if(!M) return false;
  const T = 150;                                                         // Laufzeit bis zum Nachbarn
  const sc = AX.sc(ts[0]), L = AX.layer(T + 700);
  ts.forEach(t => {
    const B = AX.mid(t), dx = B.x - M.x, dy = B.y - M.y, len = Math.hypot(dx, dy) || 1, dir = dx >= 0 ? 1 : -1, ang = Math.atan2(dy, dx), hh = 30 * sc;
    const bm = document.createElement('i'); bm.className = 'ax-kobeam';
    bm.style.cssText = `left:${M.x}px;top:${M.y - hh / 2}px;width:${len}px;height:${hh}px;transform:rotate(${ang}rad)`; L.appendChild(bm);
    bm.animate([{clipPath:'inset(0 100% 0 0)', opacity:1, transform:`rotate(${ang}rad) scaleY(.55)`}, {clipPath:'inset(0 0 0 0)', opacity:1, transform:`rotate(${ang}rad) scaleY(1)`, offset:.4},
                {clipPath:'inset(0 0 0 70%)', opacity:.55, transform:`rotate(${ang}rad) scaleY(.7)`, offset:.75}, {clipPath:'inset(0 0 0 100%)', opacity:0, transform:`rotate(${ang}rad) scaleY(.3)`}],
               {duration:T / .4, easing:'cubic-bezier(.25,.6,.35,1)', fill:'both'});
    const fr = document.createElement('i'); fr.className = 'ax-kofront'; const fw = 20 * sc, fh = 92 * sc;
    fr.style.cssText = `left:${M.x - fw / 2}px;top:${M.y - fh / 2}px;width:${fw}px;height:${fh}px`; L.appendChild(fr);
    fr.animate([{transform:`translate(${dx * .08}px,${dy * .08}px) scale(.5,.45)`, opacity:0}, {transform:`translate(${dx * .3}px,${dy * .3}px) scale(.8,.8)`, opacity:1, offset:.18},
                {transform:`translate(${dx}px,${dy}px) scale(1,1.05)`, opacity:.95, offset:.6}, {transform:`translate(${dx + dir * 34 * sc}px,${dy}px) scale(1.25,1.35)`, opacity:0}],
               {duration:T / .6, easing:'cubic-bezier(.3,.5,.4,1)', fill:'both'});
    // Eintreffen: Trefferblitz, Zucken weg vom Hauptziel, kurzer Stern auf der zugewandten Seite, Funken fliegen weiter
    AX.flash(t, '#ff8a2a', {delay:T, b:1.9, r:14, dur:340});
    AX.knock(t, dir * 16 * sc, {y:-2, rot:dir * 4, delay:T, dur:300});
    AX.burst(t, '#ff6a1a', 86, {n:9, r0:22, core:'#fff3c0', delay:T, dur:320, dx:-dir * 16});
    AX.ring(t, '#ffb040', 64, {delay:T, dur:380, s:2.1});
    AX.sparks(t, ['#ffd24a', '#ff8a2a', '#fff3c0'], 9, {dir:dir > 0 ? 0 : Math.PI, spread:1.2, dist:74, sz:4, grav:22, delay:T, dur:460});
  });
  AX.ring(sp.main && sp.main.el && sp.main.el.isConnected ? sp.main : ts[0], '#ff9a3a', 120, {at:'feet', flat:true, s:3.2, dur:460});   // Bodenwelle unter dem Hauptziel
  koShockSfx(ts.length);
  return true;
}
{ const F = typeof ATK_FX !== 'undefined' && ATK_FX.knockout; if(F){
  const H0 = F.hit, A0 = F.area;
  const sideOf = (h, ts) => { const sp = KO_SPL.get(h); return sp && ts.length && ts.every(t => sp.side.has(t)) ? sp : null; };
  F.hit = function(h, t, n, last){ const sp = sideOf(h, [t]);
    if(sp){ h._atkN = Math.max(0, (h._atkN || 1) - 1); if(koShock(h, sp, [t])) return; }
    const sm = KO_SPL.get(h); if(sm && sm.main === t){ try { sm.mid = AX.mid(t); } catch(e){} if(!((h._gxHitsTotal || 0) > 1)) last = true; }   // Splash-Schlag: ein dicker Schlag (etwas groesser)
    return H0.call(this, h, t, n, last); };
  F.area = function(h, ts, n, last){ const sp = sideOf(h, ts);
    if(sp){ h._atkN = Math.max(0, (h._atkN || 1) - 1); if(koShock(h, sp, ts)) return; }
    return A0.apply(this, arguments); };
} }
