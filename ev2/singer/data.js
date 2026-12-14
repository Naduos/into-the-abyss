/* === SINGER (30.11.2026): Klasse Singer mit Melody, Diss Rapper, Pop Idol – Daten. Präfix sg. === */
HEROES.singer = {id:'singer', name:'Singer', key:'singer', maxHp:60, starter:[]};
CLASS_INFO.singer = 'Performers who fight with their voice: they lift the team with Cheer, taunt the enemies – or put themselves in the spotlight.';
SPECS.singer = [
  {id:'melody', name:'Melody', color:'#9ae87a', icon:'sgNoteIcon', tag:'Cheer & Melodies',
    desc:'A tiny mythical fairy who sings for her team. She has no Energy: her cards cost Cheer, which she gets whenever an ally plays a card. Her Melodies change what she does best – and every change gives the team Energy.',
    passiveName:'Melody', passive:'<span class="krp">Her cards cost <span class="sgk">Cheer</span> instead of Energy.</span><span class="krp"><span class="sgk">+1 Cheer</span> whenever an ally plays a card. Unused Cheer is lost at the end of the round.</span><span class="krp">Fewer than 3 allies: <span class="sgk">+3 Cheer</span> per missing ally each round.</span><span class="krp">Once per round: <span class="sgk">Change Melody</span> – pick a new Melody and give an ally 1 Energy.</span>',
    starter:['sghum','sghum','sghum','sgsoftchord','sgsoftchord','sgsoftchord','sgprelude','sgcleansing','sgpeptalk','sgwarmsound']},
  {id:'dissrapper', name:'Diss Rapper', color:'#ff7a3a', icon:'sgMicIcon', tag:'Cheer & Boo',
    desc:'Drops one diss track after the other: hypes his own team and riles up the enemies. Buffs build Cheer, debuffs build Boo – and when the crowd is loud enough, something happens on its own.',
    passiveName:'Hype & Diss', passive:'<span class="krp">Buff a hero: <span class="sgk">+1 Cheer</span>. Debuff an enemy: <span class="sgk">+1 Boo</span>.</span><span class="krp"><span class="sgk">10 Cheer → <span style="color:#ffd84a">Ovation</span></span>: all heroes gain Block (30% of their missing HP), +50% damage this round and 1 Energy.</span><span class="krp"><span class="sgk">10 Boo → <span style="color:#ff6a5a">Shutdown</span></span>: all enemies get 3 Weak, lose their buffs until their next turn ends and are shuffled.</span><span class="krp"><span class="sgk">5 Cheer + 5 Boo → <span style="color:#9ae87a">Tumult</span></span>: both are used up – each point lets a random ally hit a random enemy for 4.</span>',
    starter:['sgmiccheck','sgmiccheck','sgmiccheck','sgduck','sgduck','sgduck','sghook','sghook','sgpunchline','sgopeningbars']},
  {id:'popidol', name:'Pop Idol', color:'#ff9ae0', icon:'sgStarIcon', tag:'Star Power',
    desc:'The star of the show: her Cheer grows over the fight and makes her hit harder. Hoard it – or spend it to play her songs again (Encore). She can also put an ally in the Spotlight.',
    passiveName:'Star Power', passive:'<span class="krp"><span class="sgk">+1 Cheer</span> per card she plays (max 3 per turn, 20 in total).</span><span class="krp">Every <span class="sgk">4 Cheer</span>: her attacks deal +1 damage per hit, and so do the attacks of every hero in the Spotlight.</span><span class="krp">Every unblocked hit she takes: <span class="sgk">−4 Cheer</span>.</span><span class="krp">The <span class="sgk">Spotlight</span> starts on the ally with the most HP. Whenever an enemy hits the Spotlight hero: <span class="sgk">+1 Cheer</span>.</span>',
    starter:['sghighnote','sghighnote','sghighnote','sgpose','sgpose','sgpose','sgwarmup','sgcatchyhook','sgglitter','sgdancestep']},
];
CLASS_ORDER.push('singer');
Object.assign(SPEC_ROLES, {melody:['heal', 'support'], dissrapper:['support', 'dps'], popidol:['dps', 'support']});
Object.assign(SPEC_PASSIVE_ICON, {melody:'sgNoteIcon', dissrapper:'sgMicIcon', popidol:'sgStarIcon'});
function sgAdd(cards, spec){
  for(const k in cards){ if(CARDS[k]) console.warn('duplicate card key', k);
    const d = cards[k]; d.char = 'singer'; d.sg = true; d.costConverted = true; if(spec && !d.spec) d.spec = spec;
    if(!d.art) d.art = () => SVG['card_' + k] || SVG.sgNoteIcon; CARDS[k] = d; }
}
const SGV = (v, b) => m2v(v, b);
const SGC = (on, t) => cnd(on, t);
const sgLive = () => CND_CTX && CND_CTX.live && CND_CTX.h;
const sgMelOnCtx = m => !!(sgLive() && typeof sgMelLv === 'function' && sgMelLv(CND_CTX.h, m));
/* ---------------- Melody (Kosten in Cheer) ---------------- */
sgAdd({
  sghum:        {name:'Hum', rarity:'common', basic:true, cost:1, type:'skill', allyTarget:true, ax:{sgHeal:4, sgCat:'heal'}, up:{ax:{sgHeal:2}}, upText:'Heal 6', txt:(s, x, b) => [`Heal ${SGV(x.sgHeal, b('sgHeal'))} HP.`]},
  sgsoftchord:  {name:'Soft Chord', rarity:'common', basic:true, cost:1, type:'block', allyTarget:true, block:5, up:{block:2}, upText:'7 Block'},
  sgprelude:    {name:'Prelude', rarity:'common', basic:true, cost:1, type:'block', allyTarget:true, block:3, draw:1, up:{block:2}, upText:'5 Block'},
  sgcleansing:  {name:'Cleansing Sound', rarity:'common', cost:2, type:'skill', allyTarget:true, draw:1, ax:{sgCleanse:1, sgCat:'cleanse'}, up:{ax:{sgCleanseSelf:1}}, upText:'Also cleanse yourself',
    txtPre:(s, x) => [`Remove 1 debuff from the hero.${x.sgCleanseSelf ? ' <b class="up">Also remove 1 debuff from yourself.</b>' : ''}`]},
  sgloudnoise:  {name:'Loud Noise', rarity:'common', cost:4, type:'skill', ax:{sgWeakAll:1, sgCat:'cleanse'}, up:{ax:{sgWeakAll:1}}, upText:'2 Weak', txt:(s, x, b) => [`Apply ${SGV(x.sgWeakAll, b('sgWeakAll'))} Weak to ALL enemies.`]},
  sgwarmsound:  {name:'Warm Sound', rarity:'common', cost:4, type:'block', blockAll:6, up:{blockAll:2}, upText:'8 Block'},
  sgpeptalk:    {name:'Pep Talk', rarity:'common', cost:2, type:'skill', allyTarget:true, ax:{sgPower:1, sgCat:'buff'}, up:{ax:{sgPower:1}}, upText:'2 Power', txt:(s, x, b) => [`The hero gains ${SGV(x.sgPower, b('sgPower'))} Power.`]},
  sggracenote:  {name:'Grace Note', rarity:'common', cost:1, type:'skill', allyTarget:true, ax:{sgHeal:3, sgFirstDraw:1, sgCat:'heal'}, up:{ax:{sgHeal:2}}, upText:'Heal 5',
    txt:(s, x, b) => [`Heal ${SGV(x.sgHeal, b('sgHeal'))} HP.`, SGC(sgLive() && !(CND_CTX.h.sgCardsTurn > 0), 'If this is your first card this turn: draw 1.')]},
  sgtempo:      {name:'Tempo', rarity:'common', cost:2, type:'skill', allyTarget:true, ax:{sgDrawNext:1, sgCat:'buff'}, up:{ax:{sgDrawNext:1}}, upText:'2 cards', txt:(s, x, b) => [`The hero draws ${SGV(x.sgDrawNext, b('sgDrawNext'))} extra card${x.sgDrawNext > 1 ? 's' : ''} next turn.`]},
  sglullaby:    {name:'Lullaby', rarity:'common', cost:2, type:'block', allyTarget:true, block:5, ax:{sgMelCleanse:1}, up:{block:3}, upText:'8 Block', txt:() => [SGC(sgMelOnCtx('melancholy'), 'In Melancholy: also remove 1 debuff from the hero.')]},
  sgsmallnote:  {name:'Small Note', rarity:'uncommon', cost:2, type:'skill', allyTarget:true, ax:{sgHeal:8, sgCat:'heal'}, up:{ax:{sgHeal:2}}, upText:'Heal 10', txt:(s, x, b) => [`Heal ${SGV(x.sgHeal, b('sgHeal'))} HP.`]},
  sglisten:     {name:'Listen', rarity:'uncommon', cost:4, type:'skill', exhaust:true, ax:{needT:1, sgStun:1, sgCat:'cleanse'}, up:{cost:-1}, upText:'Costs 3', txt:() => ['<b>Stun</b> the enemy.']},
  sgbacking:    {name:'Backing Vocals', rarity:'uncommon', cost:4, type:'skill', ax:{sgHealAll:4, sgCat:'heal'}, up:{ax:{sgHealAll:2}}, upText:'Heal 6', txt:(s, x, b) => [`Heal ALL heroes ${SGV(x.sgHealAll, b('sgHealAll'))} HP.`]},
  sgcounterpoint:{name:'Counterpoint', rarity:'uncommon', cost:2, type:'skill', ax:{needT:1, sgVuln:2, sgMelWeak:1, sgCat:'cleanse'}, up:{ax:{sgVuln:1}}, upText:'3 Vulnerable',
    txt:(s, x, b) => [`Apply ${SGV(x.sgVuln, b('sgVuln'))} Vulnerable.`, SGC(sgMelOnCtx('melancholy'), 'In Melancholy: also apply 1 Weak.')]},
  sgmetronome:  {name:'Metronome', rarity:'uncommon', cost:2, type:'buff', buff:{key:'sgMetro', n:1}, buffText:'Gain 1 Cheer at the start of each round.', buffTextUp:'Gain <b class="up">2</b> Cheer at the start of each round.', up:{buffN:1}, upText:'2 Cheer', ax:{sgCat:'buff'}},
  sgrefrain:    {name:'Refrain', rarity:'uncommon', cost:2, type:'skill', draw:1, ax:{sgRefrain:1}, up:{ax:{sgRefrainFree:1}}, upText:'No extra cost',
    txt:(s, x) => [`Return the last non-Buff card you played this turn to your hand.${x.sgRefrainFree ? '' : ' It costs 1 more.'}`]},
  sgoctave:     {name:'Octave', rarity:'rare', cost:4, type:'skill', ax:{needT:1, sgOctave:1, sgCat:'cleanse'}, up:{cost:-1}, upText:'Costs 3', txt:() => ['Move 1 debuff from each ally to the enemy. If it is the only enemy, it gets half the stacks.']},
  sgreverb:     {name:'Reverberation', rarity:'rare', cost:5, type:'skill', exhaust:true, ax:{sgReverb:20, sgCat:'heal'}, up:{ax:{sgReverbDraw:1}}, upText:'Allies also draw 1',
    txt:(s, x) => [`ALL heroes heal ${x.sgReverb}% of their max HP.${x.sgReverbDraw ? ' <b class="up">Allies draw 1.</b>' : ''}`]},
  sgduett:      {name:'Duett', rarity:'rare', cost:1, type:'skill', allyTarget:true, ax:{sgDuett:1, sgCat:'buff'}, up:{draw:1}, upText:'Draw 1',
    txt:() => ['This round, cards the hero plays give you <b>double</b> Cheer – you get no Cheer from other heroes.']},
  sgheadphones: {name:'Headphones', rarity:'rare', cost:3, type:'buff', banish:true, noUpgrade:true, ax:{sgHeadphones:1}, txt:() => ['Your Melodies are gone for the whole run. Your heal cards can be played on enemies and deal their healing as damage. Next campfire: upgrade 1 more card.']},
  sguptempo:    {name:'Up-Tempo', rarity:'rare', cost:3, type:'skill', allyTarget:true, ax:{sgEnergy:1, sgDrawNext:1, sgCat:'buff'}, up:{ax:{sgDrawNext:1}}, upText:'2 cards',
    txt:(s, x, b) => [`The hero gains ${SGV(x.sgEnergy, b('sgEnergy'))} Energy and draws ${SGV(x.sgDrawNext, b('sgDrawNext'))} extra card${x.sgDrawNext > 1 ? 's' : ''} next turn.`]},
  sganthem:     {name:'Anthem', rarity:'rare', cost:4, type:'buff', buff:{key:'might', n:1}, buffAll:true, buffText:'ALL heroes gain 1 Might.', up:{cost:-1}, upText:'−1 cost', ax:{sgCat:'buff'}},
  sgsustain:    {name:'Sustain', rarity:'rare', cost:3, type:'buff', buff:{key:'sgSustain', n:6}, buffText:'Your overhealing becomes Block (max 6 per heal).', up:{buffN:4}, upText:'Max 10', ax:{sgCat:'buff'}},
  sgsonata:     {name:'Sonata', rarity:'epic', cost:5, type:'skill', allyTarget:true, ax:{sgSonata:1, sgCat:'heal'}, up:{ax:{sgSonataLast:1}}, upText:'Last hero also heals 10',
    txt:(s, x) => [`Choose the front or back hero: heal 30, the next hero in line 20, the next 10${x.sgSonataLast ? ', <b class="up">the last 10</b>' : ''}. Once per fight.`]},
  sgfavourite:  {name:'Favourite Song', rarity:'epic', cost:3, type:'buff', banish:true, noUpgrade:true, ax:{sgFavourite:1}, txt:() => ["You can't change your Melody anymore (whole run), but its bonus is doubled (not its cost reduction). Next campfire: upgrade 1 more card."]},
  sgcrescendo:  {name:'Crescendo', rarity:'epic', cost:3, type:'skill', allyTarget:true, ax:{sgCresc:3, sgCat:'buff'}, up:{ax:{sgCresc:2}}, upText:'Max 5', txt:(s, x, b) => [`The hero gains 1 Power per card you played this turn (max ${SGV(x.sgCresc, b('sgCresc'))}).`]},
  sgrequiem:    {name:'Requiem', rarity:'epic', cost:5, type:'skill', exhaust:true, ax:{sgRequiem:15}, up:{ax:{sgRequiem:10}}, upText:'Heals 25', txt:(s, x, b) => [`The next hero who would die this round survives with 1 HP and heals ${SGV(x.sgRequiem, b('sgRequiem'))}.`]},
  sgpolyphony:  {name:'Polyphony', rarity:'epic', cost:4, type:'buff', buff:{key:'sgPoly', n:1}, buffText:'You can have 2 Melodies active at once.', up:{cost:-1}, upText:'Costs 3'},
  sgrising:     {name:'Rising Orchestra', rarity:'legendary', cost:2, type:'skill', allyTarget:true, exhaust:true, ax:{sgRising:1, sgDrawSelf:2, sgCat:'buff'}, up:{ax:{sgDrawSelf:2}}, upText:'Draw 4',
    txt:(s, x, b) => ['This round, cards the hero plays give you +1 Cheer.', `Draw ${SGV(x.sgDrawSelf, b('sgDrawSelf'))}.`]},
  sgsingsong:   {name:'Sing my Song', rarity:'legendary', cost:2, type:'skill', exhaust:true, ax:{sgSingSong:1}, up:{ax:{sgSingDraw:1}}, upText:'Every hero who gets Energy draws 1',
    txt:(s, x) => [`Spend all Cheer: give 1 Energy per Cheer to other heroes, one at a time – always to the hero with the least Energy.${x.sgSingDraw ? ' <b class="up">Every hero who got Energy draws 1.</b>' : ''}`]},
  sgmagnum:     {name:'Magnum Opus', rarity:'legendary', cost:6, type:'buff', buff:{key:'sgMagnum', n:1}, buffText:'Up to 5 unspent Cheer carry over to the next round.', buffTextUp:'<b class="up">All</b> unspent Cheer carries over to the next round.', up:{buffN:1}, upText:'All Cheer carries over'},
  /* Tokens */
  sgchangemel:  {name:'Change Melody', rarity:'common', custom:true, basic:true, token:true, noPool:true, noUpgrade:true, cost:0, type:'skill', style:'melody', allyTarget:true, ax:{sgChange:1}, txt:() => ['Choose a new Melody. The targeted ally gains 1 Energy.', 'Once per round.']},
  sgmel_melancholy:{name:'Melancholy', rarity:'common', custom:true, basic:true, token:true, noPool:true, noUpgrade:true, cost:0, type:'buff', txt:() => ['Whenever an ally plays a card, a random debuff on an ally loses 1 stack.', 'Your Cleanse and Debuff cards cost 1 less (min 1).']},
  sgmel_drive:  {name:'Drive', rarity:'common', custom:true, basic:true, token:true, noPool:true, noUpgrade:true, cost:0, type:'buff', txt:() => ['Your Buff cards cost 1 less (min 1).', 'Buffs you give to heroes have +1 stack.']},
  sgmel_lament: {name:'Lament', rarity:'common', custom:true, basic:true, token:true, noPool:true, noUpgrade:true, cost:0, type:'buff', txt:() => ['Your heal cards cost 1 less (min 1).', 'Your healing is +2 on a single target, +1 per target on several heroes.']},
}, 'melody');
/* ---------------- Diss Rapper ---------------- */
const sgChooseTxt = (h, d) => [`<span class="sg-hype"><b class="sgh">Hype:</b> ${h}</span>`, `<span class="sg-diss"><b class="sgd">Diss:</b> ${d}</span>`];
sgAdd({
  sgmiccheck:   {name:'Mic Check', rarity:'common', basic:true, cost:1, type:'attack', dmg:5, up:{dmg:3}, upText:'8 damage'},
  sghook:       {name:'Hook', rarity:'common', basic:true, cost:1, type:'skill', choose:true, allyTarget:true, ax:{sgChoose:1, sgHPower:1, sgDWeak:1}, up:{ax:{sgHPower:1, sgDWeak:1}}, upText:'2 Power / 2 Weak',
    txt:(s, x, b) => sgChooseTxt(`the hero gains ${SGV(x.sgHPower, b('sgHPower'))} Power.`, `apply ${SGV(x.sgDWeak, b('sgDWeak'))} Weak.`)},
  sgduck:       {name:'Duck', rarity:'common', basic:true, cost:1, type:'block', selfOnly:true, block:5, up:{block:3}, upText:'8 Block'},
  sgopeningbars:{name:'Opening Bars', rarity:'common', cost:1, type:'skill', choose:true, allyTarget:true, ax:{sgChoose:1, sgHGuard:2, sgDVuln:2}, up:{ax:{sgHGuard:1, sgDVuln:1}}, upText:'3 Guard / 3 Vulnerable',
    txt:(s, x, b) => sgChooseTxt(`the hero gains ${SGV(x.sgHGuard, b('sgHGuard'))} Guard.`, `apply ${SGV(x.sgDVuln, b('sgDVuln'))} Vulnerable.`)},
  sgpunchline:  {name:'Punchline', rarity:'common', cost:1, type:'attack', dmg:4, ax:{sgPerDebuff:2}, up:{dmg:2, ax:{sgPerDebuff:1}}, upText:'6 damage, +3', txt:(s, x, b) => [`+${SGV(x.sgPerDebuff, b('sgPerDebuff'))} damage for each different debuff on the target.`]},
  sgnamedrop:   {name:'Name Drop', rarity:'common', cost:1, type:'skill', draw:1, ax:{needT:1, sgMark:8}, up:{ax:{sgMark:4}}, upText:'12 Mark', txtPre:(s, x, b) => [`Apply ${SGV(x.sgMark, b('sgMark'))} Mark.`]},
  sgshoutout:   {name:'Shout-Out', rarity:'common', cost:1, type:'skill', allyTarget:true, ax:{sgPowerOther:2}, up:{ax:{sgPowerOther:1}}, upText:'3 Power', txt:(s, x, b) => [`Another hero gains ${SGV(x.sgPowerOther, b('sgPowerOther'))} Power.`]},
  sgcrowdwork:  {name:'Crowd Work', rarity:'common', cost:0, type:'skill', choose:true, allyTarget:true, draw:1, ax:{sgChoose:1, sgHCheer:1, sgDBoo:1}, up:{ax:{sgHCheer:1, sgDBoo:1}}, upText:'2 Cheer / 2 Boo',
    txtPre:(s, x, b) => sgChooseTxt(`gain ${SGV(x.sgHCheer, b('sgHCheer'))} Cheer.`, `gain ${SGV(x.sgDBoo, b('sgDBoo'))} Boo.`)},
  sgheckle:     {name:'Heckle', rarity:'common', cost:2, type:'skill', ax:{sgWeakAll:1}, up:{cost:-1}, upText:'Costs 1', txt:(s, x, b) => [`Apply ${SGV(x.sgWeakAll, b('sgWeakAll'))} Weak to ALL enemies.`]},
  sgbounce:     {name:'Bounce', rarity:'common', cost:1, type:'block', selfOnly:true, block:3, ax:{sgBlockPerCheer:1}, up:{block:2}, upText:'5 Block', txt:() => ['+1 Block for every 2 Cheer.']},
  sgdoubletime: {name:'Double Time', rarity:'uncommon', cost:1, type:'skill', ax:{sgDoubleTime:1}, up:{cost:-1}, upText:'Costs 0', txt:() => ['Your next Choose card this turn does both sides.']},
  sgadlib:      {name:'Ad-Lib', rarity:'uncommon', cost:1, type:'attack', dmg:3, hits:2, ax:{sgAdLib:1}, up:{dmg:1}, upText:'4 damage twice', txt:() => ['Gain 1 Boo for each hit on a debuffed enemy.']},
  sgcallresp:   {name:'Call and Response', rarity:'uncommon', cost:2, type:'skill', ax:{sgPowerAll:1, sgMarkAll:5}, up:{ax:{sgPowerAll:1, sgMarkAll:3}}, upText:'2 Power, 8 Mark',
    txt:(s, x, b) => [`ALL heroes gain ${SGV(x.sgPowerAll, b('sgPowerAll'))} Power.`, `Apply ${SGV(x.sgMarkAll, b('sgMarkAll'))} Mark to ALL enemies.`]},
  sgroast:      {name:'Roast', rarity:'uncommon', cost:2, type:'skill', choose:true, allyTarget:true, ax:{sgChoose:1, sgHGuardAll:1, sgHBlockAll:3, sgDWeak:2, sgDVuln:2}, up:{ax:{sgHBlockAll:2, sgDWeak:1, sgDVuln:1}}, upText:'5 Block / 3 Weak, 3 Vulnerable',
    txt:(s, x, b) => sgChooseTxt(`ALL heroes gain ${SGV(x.sgHGuardAll, b('sgHGuardAll'))} Guard and ${SGV(x.sgHBlockAll, b('sgHBlockAll'))} Block.`, `apply ${SGV(x.sgDWeak, b('sgDWeak'))} Weak and ${SGV(x.sgDVuln, b('sgDVuln'))} Vulnerable.`)},
  sgbeef:       {name:'Beef', rarity:'uncommon', cost:1, type:'skill', ax:{needT:1, sgBeef:1}, up:{ax:{sgBeef:1}}, upText:'2 Vulnerable', txt:(s, x, b) => [`Apply ${SGV(x.sgBeef, b('sgBeef'))} Vulnerable. Until its next turn, its single-target attacks hit your front hero.`]},
  sgfreestyle:  {name:'Freestyle', rarity:'uncommon', cost:1, type:'skill', draw:2, ax:{sgFreestyle:1}, up:{draw:1}, upText:'Draw 3', txt:() => [SGC(sgLive() && CND_CTX.h.sg && CND_CTX.h.sg.cheer === CND_CTX.h.sg.boo, 'If your Cheer and Boo are equal: gain 1 Energy.')]},
  sgdisstrack:  {name:'Diss Track', rarity:'rare', cost:2, type:'skill', ax:{needT:1, sgDissTrack:1}, up:{ax:{sgDissTrack:1}}, upText:'Also double its Mark', txt:(s, x) => [`Double the Weak and Vulnerable${x.sgDissTrack > 1 ? ' <b class="up">and Mark</b>' : ''} on the enemy.`]},
  sghypetrain:  {name:'Hype Train', rarity:'rare', cost:2, type:'buff', buff:{key:'sgHypeTrain', n:2}, buffText:'Whenever you gain Cheer, a random hero gains 2 Block.', up:{buffN:1}, upText:'3 Block'},
  sghaters:     {name:'Haters Gonna Hate', rarity:'rare', cost:2, type:'buff', buff:{key:'sgHaters', n:2}, buffText:'Whenever you gain Boo, a random enemy takes 2 damage.', up:{buffN:1}, upText:'3 damage'},
  sgcallout:    {name:'Call Out', rarity:'rare', cost:1, type:'skill', ax:{needT:1, sgCallOut:2}, up:{ax:{sgCallOut:1}}, upText:'3 Vulnerable', txt:(s, x, b) => [`<b>Reposition:</b> pull the enemy to the front. Apply ${SGV(x.sgCallOut, b('sgCallOut'))} Vulnerable.`]},
  sgmicdrop:    {name:'Mic Drop', rarity:'rare', cost:2, type:'attack', dmg:0, ax:{needT:1, sgMicDrop:3}, up:{ax:{sgMicDrop:1}}, upText:'4 per Boo', txt:(s, x, b) => [`Spend all Boo: deal ${SGV(x.sgMicDrop, b('sgMicDrop'))} damage per Boo.`]},
  sgcrowdsurf:  {name:'Crowd Surf', rarity:'rare', cost:2, type:'block', ax:{sgCrowdSurf:2}, up:{ax:{sgCrowdSurf:1}}, upText:'3 Block per Cheer', txt:(s, x, b) => [`Spend all Cheer: ALL heroes gain ${SGV(x.sgCrowdSurf, b('sgCrowdSurf'))} Block per Cheer.`]},
  sgremix:      {name:'Remix', rarity:'rare', cost:1, type:'skill', choose:true, allyTarget:true, draw:1, ax:{sgChoose:1, sgHRemix:4, sgDRemix:4}, up:{ax:{sgHRemix:2, sgDRemix:2}}, upText:'Up to 6',
    txtPre:(s, x, b) => sgChooseTxt(`turn up to ${SGV(x.sgHRemix, b('sgHRemix'))} Boo into Cheer.`, `turn up to ${SGV(x.sgDRemix, b('sgDRemix'))} Cheer into Boo.`)},
  sgplatinum:   {name:'Platinum Record', rarity:'epic', cost:3, type:'buff', buff:{key:'sgPlatinum', n:1}, buffText:'Ovation and Shutdown need 3 fewer stacks.', up:{cost:-1}, upText:'Costs 2'},
  sgriot:       {name:'Riot Starter', rarity:'epic', cost:3, type:'buff', buff:{key:'sgRiot', n:2}, buffText:'Tumult hits deal +2 damage, and Tumult only uses up half of your stacks.', up:{buffN:1}, upText:'+3 damage'},
  sgfeature:    {name:'Feature', rarity:'epic', cost:2, type:'skill', allyTarget:true, exhaust:true, ax:{sgFeature:1}, up:{exhaust:false}, upText:'No Vanish', txt:() => ["Double the hero's Might and Power."]},
  sgcareerender:{name:'Career Ender', rarity:'epic', cost:3, type:'attack', dmg:14, ax:{sgCrit3:1, sgKillCheer:5}, up:{dmg:4}, upText:'18 damage',
    txt:() => [SGC(false, 'Crit if the target has 3 or more different debuffs.'), SGC(false, 'On kill: gain 5 Cheer.')]},
  sgcancel:     {name:'Cancel Culture', rarity:'epic', cost:3, type:'skill', ax:{needT:1, sgCancel:1}, up:{cost:-1}, upText:'Costs 2', txt:() => ['Copy all debuffs of the enemy to ALL other enemies.']},
  sgdencore:    {name:'Encore!', rarity:'legendary', basic:true, token:true, noPool:true, cost:2, type:'skill', ax:{sgEncoreLast:1}, up:{cost:-1}, upText:'Costs 1', txt:() => ['Trigger the last Ovation, Shutdown or Tumult of this fight again.']},
  sgcurtain:    {name:'Curtain Call', rarity:'legendary', cost:2, type:'buff', buff:{key:'sgCurtain', n:1}, buffText:'After each Ovation, Shutdown or Tumult, add an Encore! with Vanish to your hand next turn.', up:{}, upText:'The Encore is upgraded and has no Vanish'},
  sggoat:       {name:'G.O.A.T.', rarity:'legendary', cost:4, type:'buff', buff:{key:'sgGoat', n:1}, buffText:'Your Choose cards always do both sides.', up:{cost:-1}, upText:'Costs 3'},
  sgworldtour:  {name:'World Tour', rarity:'legendary', cost:3, type:'buff', buff:{key:'sgWorldTour', n:2}, buffText:'Gain 2 Cheer and 2 Boo at the start of each of your turns.', up:{buffN:1}, upText:'3 Cheer and 3 Boo'},
}, 'dissrapper');
/* ---------------- Pop Idol ---------------- */
const sgEncTxt = (s, x) => x && x.sgEncore ? [`<b>Encore ${x.sgEncore}</b>.`] : [];
sgAdd({
  sghighnote:   {name:'High Note', rarity:'common', basic:true, cost:1, type:'attack', dmg:6, up:{dmg:3}, upText:'9 damage'},
  sgpose:       {name:'Pose', rarity:'common', basic:true, cost:1, type:'block', block:5, up:{block:3}, upText:'8 Block'},
  sgwarmup:     {name:'Warm-Up', rarity:'common', basic:true, cost:1, type:'skill', selfOnly:true, draw:1, ax:{sgCheer:2}, up:{ax:{sgCheer:1}}, upText:'3 Cheer', txtPre:(s, x, b) => [`Gain ${SGV(x.sgCheer, b('sgCheer'))} Cheer.`]},
  sgglitter:    {name:'Glitter Burst', rarity:'common', cost:1, type:'attack', dmg:3, aoe:true, up:{dmg:2}, upText:'5 damage'},
  sgcatchyhook: {name:'Catchy Hook', rarity:'common', cost:1, type:'attack', dmg:4, ax:{sgEncore:2}, up:{dmg:2}, upText:'6 damage', txt:sgEncTxt},
  sgdancestep:  {name:'Dance Step', rarity:'common', cost:1, type:'block', selfOnly:true, block:4, ax:{sgCheer:1}, up:{block:2}, upText:'6 Block', txt:(s, x) => [`Gain ${x.sgCheer} Cheer.`]},
  sgblowkiss:   {name:'Blow a Kiss', rarity:'common', cost:0, type:'skill', weak:1, up:{weak:1}, upText:'2 Weak'},
  sgstepinto:   {name:'Step Into the Light', rarity:'common', cost:1, type:'skill', ax:{sgCheerSpot:2}, up:{draw:1}, upText:'Draw 1 card', txt:(s, x, b) => [`Gain ${SGV(x.sgCheerSpot, b('sgCheerSpot'))} Cheer for each hero in the <b>Spotlight</b>.`]},
  sgpopbeat:    {name:'Pop Beat', rarity:'common', cost:1, type:'attack', dmg:3, hits:2, up:{dmg:1}, upText:'4 damage twice'},
  sgfanservice: {name:'Fan Service', rarity:'common', cost:1, type:'block', selfOnly:true, block:3, ax:{sgBlockPerCheer:1}, up:{block:2}, upText:'5 Block', txt:() => ['+1 Block for every 2 Cheer.']},
  sgchorus:     {name:'Chorus', rarity:'uncommon', cost:2, type:'attack', dmg:9, ax:{sgEncore:2}, up:{dmg:3}, upText:'12 damage', txt:sgEncTxt},
  sglightshow:  {name:'Light Show', rarity:'uncommon', cost:2, type:'attack', dmg:4, aoe:true, weak:1, up:{dmg:2}, upText:'6 damage'},
  sgcostume:    {name:'Costume Change', rarity:'uncommon', cost:1, type:'block', selfOnly:true, block:6, ax:{sgCleanseSelf:1}, up:{block:3}, upText:'9 Block', txtPre:() => ['Remove 1 debuff from yourself.']},
  sgviral:      {name:'Viral Hit', rarity:'uncommon', cost:1, type:'skill', ax:{sgViral:1}, up:{cost:-1}, upText:'Costs 0', txt:() => ['Your next Encore this turn is free.']},
  sgbackup:     {name:'Backup Dancers', rarity:'uncommon', cost:2, type:'block', blockAll:4, ax:{sgBackup:4, piSpot:1}, up:{blockAll:2, ax:{sgBackup:2}}, upText:'6 Block / 6 more', txt:(s, x, b) => [`The <b>Spotlight</b> hero gains ${SGV(x.sgBackup, b('sgBackup'))} more.`, ...sgPiLines(s, {noFallback:true, other:true})]},
  sgdivamoment: {name:'Diva Moment', rarity:'uncommon', cost:1, type:'skill', selfOnly:true, ax:{sgDiva:1, sgGuardSelf:2}, up:{ax:{sgGuardSelf:1}}, upText:'3 Guard', txt:(s, x, b) => [`Gain ${SGV(x.sgGuardSelf, b('sgGuardSelf'))} Guard.`, 'Until your next turn, gain <b>1 Cheer</b> instead of losing Cheer when hit.']},
  sgshowgoeson: {name:'The Show Must Go On', rarity:'rare', cost:2, type:'buff', buff:{key:'sgShowGo', n:1}, buffText:'You no longer lose Cheer when hit. Gain 1 Cheer whenever an enemy hits you.', up:{cost:-1}, upText:'Costs 1'},
  sgstagepres:  {name:'Stage Presence', rarity:'rare', cost:2, type:'buff', buff:{key:'sgStagePres', n:1}, buffText:'Star Power gives +1 damage per 3 Cheer instead of 4.', up:{cost:-1}, upText:'Costs 1'},
  sgcollab:     {name:'Collab', rarity:'rare', cost:2, type:'skill', ax:{sgCollab:2, piSpot:1}, up:{ax:{sgCollab:1}}, upText:'3 Energy', txt:(s, x, b) => [`The <b>Spotlight</b> hero gains ${SGV(x.sgCollab, b('sgCollab'))} Energy and draws 2 extra cards next turn.`, ...sgPiLines(s, {noFallback:true, other:true})]},
  sgearworm:    {name:'Earworm', rarity:'rare', cost:2, type:'attack', dmg:8, ax:{sgEncore:3, sgEarworm:4}, up:{ax:{sgEarworm:2}}, upText:'+6 damage', txt:(s, x, b) => [`<b>Encore ${x.sgEncore}</b>.`, `Each time this card is played this fight: +${SGV(x.sgEarworm, b('sgEarworm'))} damage.`]},
  sglaser:      {name:'Laser Finale', rarity:'rare', cost:3, type:'attack', dmg:5, aoe:true, ax:{sgLaser:1}, up:{dmg:2}, upText:'7 damage', txt:() => ['Hits once for every 5 Cheer (min 1).']},
  sgsro:        {name:'Standing Room Only', rarity:'rare', cost:2, type:'block', selfOnly:true, block:8, ax:{sgSRO:1}, up:{block:3}, upText:'11 Block', txt:() => ['Gain 1 Cheer for each enemy that intends to attack.']},
  sgmeetgreet:  {name:'Meet & Greet', rarity:'rare', cost:1, type:'skill', ax:{sgMeet:6}, up:{ax:{sgMeet:3}}, upText:'Heal 9', txt:(s, x, b) => [`Spend 5 Cheer: heal ALL heroes ${SGV(x.sgMeet, b('sgMeet'))} HP.`]},
  sgcharttopper:{name:'Chart Topper', rarity:'epic', cost:3, type:'buff', buff:{key:'sgChart', n:1}, buffText:'Your max Cheer is 30. Gain 1 Cheer at the start of each of your turns.', buffTextUp:'Your max Cheer is 30. Gain <b class="up">2</b> Cheer at the start of each of your turns.', up:{buffN:1}, upText:'2 Cheer'},
  sggrandfinale:{name:'Grand Finale', rarity:'epic', cost:3, type:'attack', dmg:0, ax:{needT:1, sgGrand:3}, up:{ax:{sgGrand:1}}, upText:'4 per Cheer', txt:(s, x, b) => [`Spend all Cheer: deal ${SGV(x.sgGrand, b('sgGrand'))} damage per Cheer.`]},
  sgencenc:     {name:'Encore, Encore!', rarity:'epic', cost:2, type:'skill', exhaust:true, ax:{sgEncAll:1}, up:{cost:-1}, upText:'Costs 1', txt:() => ['Return all Encore cards from your discard pile to your hand. They cost 0 this turn.']},
  sgprismatic:  {name:'Prismatic Stage', rarity:'epic', cost:3, type:'buff', buff:{key:'sgPrism', n:1}, buffText:'The Spotlight can be on 1 more hero. A random ally joins it.', up:{cost:-1}, upText:'Costs 2'},
  sgblinding:   {name:'Blinding Lights', rarity:'epic', cost:2, type:'skill', ax:{sgWeakAll:2, sgBlind:6}, up:{ax:{sgBlind:3}}, upText:'9 damage', txt:(s, x, b) => [`Apply ${SGV(x.sgWeakAll, b('sgWeakAll'))} Weak to ALL enemies.`, `Enemies that hit the Spotlight hero this round take ${SGV(x.sgBlind, b('sgBlind'))} damage.`]},
  sgsuperstar:  {name:'Superstar', rarity:'legendary', cost:4, type:'buff', buff:{key:'sgSuperstar', n:1}, buffText:'Encore costs 1 less Cheer. Whenever you Encore, draw 1.', up:{cost:-1}, upText:'Costs 3'},
  sgonemore:    {name:'One More Time', rarity:'legendary', cost:2, type:'skill', exhaust:true, ax:{sgOMT:1}, up:{cost:-1}, upText:'Costs 1', txt:() => ['Play every card you played this turn again for free. All targets are random.']},
  sglegends:    {name:'Legends Never Die', rarity:'legendary', cost:3, type:'buff', buff:{key:'sgLegends', n:1}, buffText:'Once per fight: instead of dying, survive with 1 HP, fill your Cheer to max and take the Spotlight.', buffTextUp:'Once per fight: instead of dying, survive with 1 HP, fill your Cheer to max, take the Spotlight <b class="up">and gain 15 Block</b>.', up:{buffN:1}, upText:'Also 15 Block'},
}, 'popidol');
/* Soulforger: Tailored Gifts */
Object.assign(SOUL_CARDS, {
  giftsong:  {name:'Gift of Song',  rarity:'uncommon', custom:true, crafted:true, cost:0, type:'skill', allyTarget:true, ax:{sgHeal:5, sgCheerAny:2}, txt:(s, x, b) => [`Heal ${SGV(x.sgHeal, b('sgHeal'))} HP.`, `A Singer on your team gains ${SGV(x.sgCheerAny, b('sgCheerAny'))} Cheer.`]},
  gifthype:  {name:'Gift of Hype',  rarity:'uncommon', custom:true, crafted:true, cost:0, type:'skill', ax:{sgGiftHype:1}, txt:() => ['Gain 1 Cheer and 1 Boo.'], draw:1},
  giftfame:  {name:'Gift of Fame',  rarity:'uncommon', custom:true, crafted:true, cost:0, type:'attack', dmg:6, ax:{sgCheer:3}, txt:(s, x) => [`Gain ${x.sgCheer} Cheer.`]},
});
for(const k of ['giftsong', 'gifthype', 'giftfame']){ CARDS[k] = SOUL_CARDS[k]; CARDS[k].art = () => SVG['card_' + k] || SVG.soulgift; }
Object.assign(GIFT_BY_SPEC, {melody:'giftsong', dissrapper:'gifthype', popidol:'giftfame'});
/* Build your Buddy */
Object.assign(BUDDY_CLASS, {
  melody:    [{add:{heal:4}, label:'Soothing Voice: heal 4'}, {add:{blockAll:3}, label:'Harmony: ALL heroes gain 3 Block'}],
  dissrapper:[{add:{weak:1, dmg:3}, label:'Diss: +3 Damage, 1 Weak'}, {add:{mark:6, draw:1}, label:'Name it: 6 Mark, draw 1'}],
  popidol:   [{add:{dmg:4}, label:'Star Turn: +4 Damage'}, {add:{block:4, draw:1}, label:'Dance Break: +4 Block, draw 1'}],
});
/* Melodie-Auswahl (wie Elemental Cataclysm) */
DRUNK_OPTS.melody = [{id:'melancholy', name:'Melancholy', text:'Cleanse & debuffs'}, {id:'drive', name:'Drive', text:'Buffs'}, {id:'lament', name:'Lament', text:'Healing'}];
/* ---------------- Edelsteine ---------------- */
GEM_TYPES.harmonygem = {name:'Harmony', spec:'melody', minTier:3, color:'#9ae87a', adj:'Harmonic', fx:t => `The hero (or you) also gains ${2 * (t - 1)} Block`};
GEM_TYPES.hypegem    = {name:'Hype',    spec:'dissrapper', minTier:3, color:'#ff7a3a', adj:'Hyped', fx:t => `Gain ${t >= 5 ? 2 : 1} Cheer (on a hero) or Boo (on an enemy)`};
const sgGemEnc = t => ({4:4, 5:3, 6:2})[t] || 4;   // Encore-Zahl = Cheer-Kosten der Wiederholung: Epic 4, Legendary 3, Prismatic 2 (kleiner = besser)
GEM_TYPES.encoregem  = {name:'Encore',  spec:'popidol', minTier:4, noFleet:true, prism:true, color:'#ff9ae0', adj:'Encore', fx:t => `The card gains Encore ${sgGemEnc(t)}`};
Object.assign(SPEC_GEMS, {melody:['harmonygem'], dissrapper:['hypegem'], popidol:['encoregem']}); Object.assign(SPEC_GEM, {melody:'harmonygem', dissrapper:'hypegem', popidol:'encoregem'});
/* ---------------- Status ---------------- */
Object.assign(STATUS, {
  sgMelancholy:{icon:'sgMelancholyIcon', flag:true, locked:true, tip:() => 'Melancholy: Every card an ally plays removes 1 debuff stack from an ally. Cleanse and debuff cards cost 1 less.'},
  sgDrive:     {icon:'sgDriveIcon', flag:true, locked:true, tip:() => 'Drive: Buff cards cost 1 less. Her buffs give +1 stack.'},
  sgLament:    {icon:'sgLamentIcon', flag:true, locked:true, tip:() => 'Lament: Heal cards cost 1 less. Her heals give +2 on a single target, +1 per target on several heroes.'},
  sgMetro:     {icon:'sgMetroIcon', tip:n => `Metronome: gain ${n} Cheer at the start of each round.`},
  sgSustain:   {icon:'sgSustainIcon', tip:n => `Sustain: overhealing from your cards becomes Block (max ${n} per heal).`},
  sgPoly:      {icon:'sgPolyIcon', flag:true, tip:() => 'Polyphony: 2 Melodies can be active at once.'},
  sgMagnum:    {icon:'sgMagnumIcon', flag:true, tip:n => `Magnum Opus: ${n >= 2 ? 'all' : 'up to 5'} unspent Cheer carry over to the next round.`},
  sgDrawNext:  {icon:'sgTempoIcon', tip:n => `Draws ${n} extra card${n > 1 ? 's' : ''} next turn.`},
  sgOvation:   {icon:'sgOvationIcon', flag:true, tip:() => 'Ovation: +50% damage this round.'},
  sgHypeTrain: {icon:'sgHypeIcon', tip:n => `Hype Train: whenever you gain Cheer, a random hero gains ${n} Block.`},
  sgHaters:    {icon:'sgHatersIcon', tip:n => `Haters Gonna Hate: whenever you gain Boo, a random enemy takes ${n} damage.`},
  sgPlatinum:  {icon:'sgPlatinumIcon', flag:true, tip:() => 'Platinum Record: Ovation and Shutdown need 7 stacks.'},
  sgRiot:      {icon:'sgRiotIcon', tip:n => `Riot Starter: Tumult hits deal +${n} damage and use up only half of your stacks.`},
  sgGoat:      {icon:'sgGoatIcon', flag:true, tip:() => 'G.O.A.T.: your Choose cards always do both sides.'},
  sgCurtain:   {icon:'sgCurtainIcon', tip:n => `Curtain Call: after each Ovation, Shutdown or Tumult, ${n > 1 ? n + ' Encore! cards are' : 'an Encore! card is'} added to your hand next turn.`},
  sgWorldTour: {icon:'sgTourIcon', tip:n => `World Tour: gain ${n} Cheer and ${n} Boo at the start of each of your turns.`},
  sgShowGo:    {icon:'sgShowIcon', flag:true, tip:(n, u) => 'The Show Must Go On: no Cheer lost when hit; +' + (c3fx(u, 'sgShowGo') ? 2 : 1) + ' Cheer whenever an enemy hits you.'},
  sgDiva:      {icon:'sgDivaIcon', flag:true, tip:() => 'Diva Moment: until your next turn, you gain 1 Cheer instead of losing Cheer each time you are hit.'},
  sgStagePres: {icon:'sgStageIcon', flag:true, tip:() => 'Stage Presence: Star Power gives +1 damage per 3 Cheer.'},
  sgChart:     {icon:'sgChartIcon', tip:n => `Chart Topper: max Cheer 30, +${n} Cheer at the start of each of your turns.`},
  sgPrism:     {icon:'sgPrismIcon', show:(n, u) => { try { return c3Cps(u, 'sgPrism'); } catch(e){ return n; } }, tip:(n, u) => { let m = 2; try { m = 1 + c3Cps(u, 'sgPrism'); } catch(e){} return 'Prismatic Stage ' + (m - 1) + ': the Spotlight can be on ' + (m + 1) + ' heroes, counting the Pop Idol.'; }},
  sgSuperstar: {icon:'sgSuperIcon', flag:true, tip:(n, u) => 'Superstar: Encore costs 1 less Cheer; every Encore draws ' + (c3fx(u, 'sgSuperstar') ? 2 : 1) + '.'},
  sgLegends:   {icon:'sgLegendIcon', tip:(n, u) => `Legends Never Die: once this fight, survive a deadly hit with ${c3fx(u, 'sgLegends') ? 10 : 1} HP, full Cheer and the Spotlight${n >= 2 ? ' (+15 Block)' : ''}.`},
  sgShut:      {icon:'sgShutIcon', flag:true, locked:true, tip:() => 'Shutdown: its buffs are silenced until the end of its next turn.'},
  sgSpotIdol:  {icon:'sgSpotIcon', flag:true, locked:true, tip:() => 'Spotlight: the Pop Idol is always in the Spotlight, in addition to the frontmost ally. Cards and effects that count Spotlight heroes include her. She still loses Cheer when she is hit, unless Diva Moment is active. Unremovable.'},
  sgSpotlight: {icon:'sgSpotIcon', flag:true, locked:true, tip:(n, u) => { let b = 0; try { b = sgStarBonus(u) || 0; } catch(e){} return 'Spotlight: Attacks deal +1 damage per hit for every ' + (function(){ try { return sgStarPer(living().find(x => x.spec === 'popidol') || {}); } catch(e){ return 4; } })() + ' Cheer of the Pop Idol (now +' + b + '). Hits on this hero give her 1 Cheer.'; }},
});
Object.assign(STATUS_LABEL, {sgMelancholy:'Melancholy', sgDrive:'Drive', sgLament:'Lament', sgMetro:'Metronome', sgSustain:'Sustain', sgPoly:'Polyphony', sgMagnum:'Magnum Opus', sgDrawNext:'Extra draw', sgOvation:'Ovation',
  sgHypeTrain:'Hype Train', sgHaters:'Haters Gonna Hate', sgPlatinum:'Platinum Record', sgRiot:'Riot Starter', sgGoat:'G.O.A.T.', sgWorldTour:'World Tour', sgCurtain:'Curtain Call', sgShowGo:'The Show Must Go On', sgDiva:'Diva Moment', sgStagePres:'Stage Presence',
  sgChart:'Chart Topper', sgPrism:'Prismatic Stage', sgSuperstar:'Superstar', sgLegends:'Legends Never Die', sgShut:'Shutdown', sgSpotlight:'Spotlight', sgSpotIdol:'Spotlight'});
['sgMelancholy', 'sgDrive', 'sgLament', 'sgShut', 'sgSpotlight', 'sgSpotIdol'].forEach(k => LOCKED_BUFFS.add(k));
try { ['sgMelancholy','sgDrive','sgLament','sgMetro','sgSustain','sgPoly','sgMagnum','sgHypeTrain','sgHaters','sgPlatinum','sgRiot','sgGoat','sgWorldTour','sgCurtain','sgShowGo','sgStagePres','sgChart','sgPrism','sgSuperstar','sgLegends','sgSpotlight','sgSpotIdol','sgOvation'].forEach(k => RADIUS_NO_BUFF.add(k)); } catch(e){}
DEBUFF_SET.add('sgShut');
/* ---------------- Glossar ---------------- */
GLOSS_STATUS.push(
  ['sgNoteIcon', 'Cheer', 'Every Singer uses Cheer differently.<span class="sgcr"><span class="sgcn" style="color:#9ae87a">Melody:</span> Her cards cost Cheer instead of Energy. +1 whenever an ally plays a card that costs Energy; lost at the end of the round.</span><span class="sgcr"><span class="sgcn" style="color:#ff7a3a">Diss Rapper:</span> +1 for every hero he buffs. At 10 Cheer: Ovation.</span><span class="sgcr"><span class="sgcn" style="color:#ff9ae0">Pop Idol:</span> +1 per card she plays (max 3 per turn). Every 3 Cheer give her attacks +1 damage per hit. Spent on Encore.</span>'],
  ['sgBooMini', 'Boo', 'Diss Rapper only: +1 for every enemy he debuffs. Lasts the whole fight. At 10 Boo: Shutdown. With 5 Cheer and 5 Boo: Tumult.'],
  ['sgStarIcon', 'Star Power', 'Pop Idol passive: her Attacks deal +1 damage per hit for every 4 Cheer. Every hero in the Spotlight gets the same bonus.'],
  ['sgMelodyKwIcon', 'Melody', "Melody's aura: Melancholy, Drive or Lament. One is active (two with Polyphony) until it is changed with Change Melody."],
  ['sgMelancholyIcon', 'Melancholy', 'Whenever an ally plays a card, a random debuff on an ally loses 1 stack. Melody\'s Cleanse and debuff cards cost 1 less (min 1).'],
  ['sgDriveIcon', 'Drive', 'Melody\'s Buff cards cost 1 less (min 1). Buffs she gives to heroes have +1 stack.'],
  ['sgLamentIcon', 'Lament', 'Melody\'s heal cards cost 1 less (min 1). Her healing is +2 on a single target, +1 per target on several heroes.'],
  ['sgChangeIcon', 'Change Melody', 'Melody gets exactly one each round (0 Cheer, never in the deck). Choose a new Melody – the targeted ally gains 1 Energy. Once per round.'],
  ['sgChooseIcon', 'Choose', 'The card has a Hype side (heroes) and a Diss side (enemies). Drag it onto a hero for Hype, onto an enemy for Diss.'],
  ['sgRepoIcon', 'Reposition', 'Moves enemies: the enemy is pulled to the front – or, after Shutdown, all enemies are lined up as badly as possible (healers in front, tanks at the back).'],
  ['sgOvationIcon', 'Ovation', '10 Cheer (Diss Rapper): every ally gains 30% of missing HP as Block, deals 50% more damage this round and gains 1 Energy.'],
  ['sgShutIcon', 'Shutdown', '10 Boo (Diss Rapper): ALL enemies get 3 Weak, their buffs are silenced until the end of their next turn (not Unremovable ones), and they are Repositioned.'],
  ['sgRiotIcon', 'Tumult', '5 Cheer and 5 Boo (Diss Rapper): all Cheer and Boo are used up. Each one lets a random other ally hit a random enemy for 4 damage (with that ally\'s buffs).'],
  ['sgCurtainIcon', 'Curtain Call', 'Diss Rapper card: after each Ovation, Shutdown or Tumult, an Encore! card is added to your hand at the start of your next turn (once per Curtain Call played). Whatever triggers by playing Encore! itself does not count.'],
  ['sgEncoreIcon', 'Encore', 'Encore X (Pop Idol): after playing the card you may pay X Cheer to play it again right away for free. As often as your Cheer allows. Encore always costs at least 1 Cheer and cannot be reduced below that (only Viral Hit makes it free).'],
  ['sgSpotIcon', 'Spotlight', 'Lies on one ally of the Pop Idol – at the start of the fight on the ally with the most HP. Every Spotlight hero gets her Star Power damage bonus; whenever an enemy hits one, she gains 1 Cheer. A timed Spotlight shows the rounds left (they add up) and ends at the start of a round; it also counts, and never takes the place of the main Spotlight. The Pop Idol cannot have a timed Spotlight.'],
  ['sgStunIcon', 'Stun', 'The enemy loses its next turn (like Corrupted Mind; CC immunity applies).'],
);
Object.assign(KW_TERMS, {'Cheer':['Cheer'], 'Boo':['Boo'], 'Melody':[], 'Choose':['Hype', 'Diss'], 'Reposition':['Reposition'], 'Encore':['Encore'], 'Spotlight':['Spotlight'], 'Stun':['Stun'],
  'Melancholy':['Melancholy'], 'Drive':['Drive'], 'Lament':['Lament'], 'Ovation':['Ovation'], 'Shutdown':['Shutdown'], 'Tumult':['Tumult'], 'Star Power':['Star Power']});
