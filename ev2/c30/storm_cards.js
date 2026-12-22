/* ===== Stormweaver-Umbau (03.12.): 56 Karten, Foil-Sonderfaelle, Startdeck (tools/stormweaver_rework.md, Abschnitt 0 hat Vorrang) ===== */
{
FOIL_FIELDS.ax.push('swAtk', 'swCard', 'swCT', 'swSB', 'swSBu', 'swSC', 'swSW', 'swCA', 'swGF', 'swCl', 'swSuper', 'swRod', 'swBr', 'swEye', 'swAF', 'swPD', 'swPDper', 'swCF');
FOIL_FIELDS.ax = FOIL_FIELDS.ax.filter(k => k !== 'swCF');                  // Cloud Fortress: Foil gibt 3x (Sonderfall unten), nicht ×1,5
const swNow = n => n > 0 ? ` <b class="up">Now: +${n}</b>` : '';
const swPl = (n, w) => n === 1 ? w : w + 's';
/* Textbausteine je ax-Feld (Reihenfolge je Karte in T(...)); bedingte Zeilen als cnd(...) ganz unten */
const SWL = {
  swSp:(s, x, b, V) => `Add ${V('swSp')} Spark ${swPl(x.swSp, 'Arrow')} to your hand.`,
  swCl:(s, x, b, V) => `${s.block || s.blockAll || s.dmg ? 'You gain' : 'Gain'} ${V('swCl')} Thundercloud.`,
  swCH:(s, x, b, V) => `Gain ${V('swCH')} Thundercloud per hit.`,
  swCB:(s, x, b, V) => `Gain ${V('swCB')} Thundercloud per enemy hit.`,
  swCA:(s, x, b, V, h) => `You gain ${V('swCA')} Thundercloud for every Spark Arrow you played this turn.${swNow(h ? x.swCA * swT(h).sparks : 0)}`,
  swPD:(s, x, b, V, h) => `Gain ${V('swPD')} Thundercloud. +${V('swPDper')} Thundercloud for every Skill or Block you played this turn.${swNow(h ? x.swPDper * swT(h).sb : 0)}`,
  swCS:(s, x) => x.swCSadd ? `Gain <b class="up">${x.swCSadd}</b> Thundercloud, then double your Thundercloud.` : 'Double your Thundercloud.',
  swSuper:(s, x, b, V) => `This turn, your Spark Arrows deal +${V('swSuper')} damage.`,
  swLinger:() => 'Your Thundercloud does not disperse at the end of this turn.',
  swEye:(s, x, b, V) => `Until your next turn, whenever an enemy attacks you, gain ${V('swEye')} Thundercloud.`,
  swRod:(s, x, b, V) => `Apply ${V('swRod')} Lightning Rod.`,
  swBr:(s, x, b, V) => `Apply ${V('swBr')} Branded.`,
  swAF:(s, x, b, V) => `Play all Spark Arrows in your hand. They deal +${V('swAF')} damage.`,
  swCall:(s, x, b, V) => `Your Thundercloud strikes now (max ${V('swCall')} bolts). It does not disperse.${x.swCallB ? ` Bolts deal <b class="up">${2 + x.swCallB}</b> damage.` : ''}`,
  swSF:() => 'Your Thundercloud strikes twice now. Then it disperses.',
  swSky:(s, x, b, V, h) => `Spend all Thundercloud: +${V('swSky')} damage per Thundercloud spent.${swNow(h ? x.swSky * swCloud(h) : 0)}`,
  swFork:(s, x, b, V, h) => `+${V('swFork')} damage for every Thundercloud you have (max +${V('swForkMax')}).${swNow(h ? Math.min(x.swForkMax, x.swFork * swCloud(h)) : 0)}`,
  swAtk:(s, x, b, V, h) => `+${V('swAtk')} damage for every other Attack you played this turn.${swNow(h ? x.swAtk * swT(h).atk : 0)}`,
  swCard:(s, x, b, V, h) => `+${V('swCard')} Block for every card you played this turn.${swNow(h ? x.swCard * swT(h).cards : 0)}`,
  swSC:(s, x, b, V, h) => `+${V('swSC')} Block for every Spark Arrow in your hand.${swNow(h ? x.swSC * swSparksIn(h) : 0)}`,
  swSBu:(s, x, b, V, h) => `+${V('swSBu')} damage for every Spark Arrow you played this turn.${swNow(h ? x.swSBu * swT(h).sparks : 0)}`,
  swEcho:(s, x, b, V, h) => `Repeat once for every Spark Arrow you played this turn (max ${V('swEcho')}).${swNow(h ? Math.min(x.swEcho, swT(h).sparks) : 0).replace('+', '')}`,
  swGA:(s, x, b, V, h) => `Repeat once for every card you played this turn (max ${V('swGA')}).${swNow(h ? Math.min(x.swGA, swT(h).cards) : 0).replace('+', '')}`,
  swChain3:() => 'Counts as 3 cards for Chain Lightning.',
  swHQext:() => 'They stay in your hand.',
  /* bedingt (grau/gruen) */
  swCV:() => cnd(cndOn('swSpark', 1), 'If you played a Spark Arrow this turn: hit 1 more time.'),
  swCT:(s, x, b, V) => cnd(cndOn('swCloud', 5), `If you have 5+ Thundercloud: +${V('swCT')} damage.`),
  swSB:(s, x, b, V) => cnd(cndOn('swSpark', 2), `If you played 2+ Spark Arrows this turn: +${V('swSB')} damage per hit.`),
  swGS:() => cnd(cndOn('swMom', 2), 'Spend 2 Momentum: add 1 Spark Arrow to your hand.'),
  swGF:(s, x, b, V) => cnd(cndOn('swMom', 2), `Spend 2 Momentum: +${V('swGF')} damage.`),
  swHV:() => cnd(cndOn('swMom', 3), 'Spend 3 Momentum: add 3 Spark Arrows to your hand.'),
  swRT:(s, x, b, V) => cnd(cndOn('swMom', 1), `Spend all Momentum: gain ${V('swRT')} Thundercloud per Momentum.`),
  swLR:(s, x, b, V) => cnd(cndOn('swMom', 1), `Spend all Momentum. For each Momentum spent: add 1 Spark Arrow and gain ${V('swLR')} Thundercloud.`),
  swLC:(s, x) => cnd(cndOn('swSpark', 2), `If you played 2+ Spark Arrows this turn: gain ${x.swLC} Energy.`),
  swSiphon:(s, x, b, V) => cnd(cndOn('swCloud', x.swSiphon), `Spend ${V('swSiphon')} Thundercloud: gain 1 Energy and draw ${V('swSiphonD')} ${swPl(x.swSiphonD, 'card')}.`),
};
const T = (...keys) => (s, x, b, c) => { const V = k => C3V(x, b, k), h = c3Live() && swIs(c3Live()) ? c3Live() : null, L = [];
  for(const k of keys) if(x[k] || k === 'swHQext' || k === 'swSF' || k === 'swLinger' || k === 'swChain3'){ const t = SWL[k](s, x, b, V, h); if(t) L.push(t); }
  return L; };
const swRepl = (L, re, t) => { const i = L.findIndex(l => re.test(l)); if(i >= 0) L[i] = t; };
const SW = (extra) => ({ax:{c3:'sw', ...extra}});
const kwS = 'Spark Arrow', kwC = 'Thundercloud', kwM = 'Momentum (Archer)';
const D = {
  /* ===== Common (12) ===== */
  sw_crackleshot:{name:'Crackle Shot', rarity:'common', cost:1, type:'attack', dmg:3, ...SW({swSp:1}), up:{dmg:2}, upText:'5 damage', c3kw:[kwS], c3txt:T('swSp')},
  sw_chainvolley:{name:'Chain Volley', rarity:'common', cost:1, type:'attack', dmg:2, hits:3, ...SW({swCV:1}), up:{dmg:1}, upText:'3 damage per hit', c3kw:[kwS], c3txt:T('swCV')},
  sw_rapidfire:{name:'Rapid Fire', rarity:'common', cost:1, type:'attack', dmg:3, ...SW({swAtk:2}), up:{ax:{swAtk:1}}, upText:'+3 damage per Attack', c3txt:T('swAtk')},
  sw_sparkscreen:{name:'Spark Screen', rarity:'common', cost:1, type:'block', block:5, ...SW({swSp:1}), up:{block:2}, upText:'7 Block', c3kw:[kwS], c3txt:T('swSp')},
  sw_nocksparks:{name:'Nock Sparks', rarity:'common', cost:1, type:'skill', selfOnly:true, ...SW({swSp:2}), up:{momentum:1}, upText:'Also: gain 1 Momentum', c3kw:[kwS, kwM], c3txt:T('swSp'),
    swKeep:['momentum'], swFoil:s => { s.ax = {...s.ax, swSp:3}; }},
  sw_gatheringclouds:{name:'Gathering Clouds', rarity:'common', cost:1, type:'skill', selfOnly:true, momentum:1, ...SW({swCl:3}), up:{ax:{swCl:1}}, upText:'4 Thundercloud', c3kw:[kwC, kwM], c3txt:T('swCl'), swKeep:['momentum']},
  sw_rainshield:{name:'Rain Shield', rarity:'common', cost:1, type:'block', block:5, ...SW({swCl:2}), up:{block:2}, upText:'7 Block', c3kw:[kwC], c3txt:T('swCl')},
  sw_downdraft:{name:'Downdraft', rarity:'common', cost:1, type:'attack', dmg:2, hits:2, ...SW({swCH:1}), up:{dmg:1}, upText:'3 damage per hit', c3kw:[kwC], c3txt:T('swCH')},
  sw_gust:{name:'Gust', rarity:'common', cost:0, type:'skill', selfOnly:true, draw:1, ...SW({}), up:{momentum:1}, upText:'Also: gain 1 Momentum', c3kw:[kwM], swKeep:['momentum']},
  sw_crackthunder:{name:'Crack of Thunder', rarity:'common', cost:1, type:'attack', aoe:true, dmg:3, ...SW({swCT:2}), up:{dmg:1}, upText:'4 damage', c3kw:[kwC], c3txt:T('swCT')},
  sw_weatheredstance:{name:'Weathered Stance', rarity:'common', cost:1, type:'block', block:4, ...SW({swCard:2}), up:{block:2}, upText:'6 Block base', c3txt:T('swCard')},
  sw_galeshot:{name:'Gale Shot', rarity:'common', cost:1, type:'attack', dmg:5, ...SW({swGS:1}), up:{dmg:2}, upText:'7 damage', c3kw:[kwM, kwS], c3txt:T('swGS')},
  /* ===== Uncommon (12) ===== */
  sw_staticbarrage:{name:'Static Barrage', rarity:'uncommon', cost:2, type:'attack', random:true, dmg:2, hits:5, ...SW({swSB:1}), up:{hits:1}, upText:'6 times', c3kw:[kwS], c3txt:T('swSB')},
  sw_supercharge:{name:'Supercharge', rarity:'uncommon', cost:1, type:'skill', selfOnly:true, ...SW({swSuper:3, swSp:1}), up:{ax:{swSuper:1}}, upText:'+4 damage', c3kw:[kwS], c3txt:T('swSuper', 'swSp')},
  sw_groundingspike:{name:'Grounding Spike', rarity:'uncommon', cost:1, type:'skill', draw:1, ...SW({needT:1, swRod:2}), up:{ax:{swRod:1}}, upText:'3 Lightning Rod', c3kw:['Lightning Rod'], c3txt:T('swRod'), swKeep:['draw']},
  sw_stormwall:{name:'Stormwall', rarity:'uncommon', cost:2, type:'block', blockAll:5, ...SW({swCl:2}), up:{blockAll:2}, upText:'7 Block each', c3kw:[kwC], c3txt:T('swCl')},
  sw_forkedlightning:{name:'Forked Lightning', rarity:'uncommon', cost:1, type:'attack', dmg:4, ...SW({swFork:1, swForkMax:20}), up:{dmg:2}, upText:'6 damage', c3kw:[kwC], c3txt:T('swFork')},
  sw_siphonstorm:{name:'Siphon Storm', rarity:'uncommon', cost:0, type:'skill', selfOnly:true, ...SW({swSiphon:4, swSiphonD:1}), up:{ax:{swSiphon:-1}}, upText:'Spend 3', c3kw:[kwC], c3txt:T('swSiphon'),
    swFoil:s => { s.ax = {...s.ax, swSiphonD:2}; }},
  sw_quickening:{name:'Quickening', rarity:'uncommon', cost:1, type:'skill', selfOnly:true, draw:2, ...SW({swSp:1}), up:{draw:1}, upText:'Draw 3 cards', c3kw:[kwS], c3txt:T('swSp'),
    swFoil:(s, o) => { s.draw = o.up ? 4 : 3; }},
  sw_chargedair:{name:'Charged Air', rarity:'uncommon', cost:1, type:'block', block:6, ...SW({swCA:1}), up:{block:2}, upText:'8 Block', c3kw:[kwC, kwS], c3txt:T('swCA')},
  sw_echobolt:{name:'Echo Bolt', rarity:'uncommon', cost:1, type:'attack', dmg:3, ...SW({swEcho:5}), up:{ax:{swEcho:2}}, upText:'Max 7', c3kw:[kwS], c3txt:T('swEcho')},
  sw_galeforce:{name:'Gale Force', rarity:'uncommon', cost:2, type:'attack', aoe:true, dmg:4, ...SW({swGF:3}), up:{dmg:2}, upText:'6 damage', c3kw:[kwM], c3txt:T('swGF')},
  sw_splittingarrow:{name:'Splitting Arrow', rarity:'uncommon', cost:2, type:'attack', dmg:4, hits:2, ...SW({swSp:1}), up:{dmg:1}, upText:'5 damage per hit', c3kw:[kwS], c3txt:T('swSp')},
  sw_cracklingaura:{name:'Crackling Aura', rarity:'uncommon', cost:1, type:'buff', buff:{key:'swAura', n:2}, buffText:'Whenever you play a Spark Arrow, gain 2 Block.', up:{buffN:1}, upText:'3 Block', c3kw:[kwS]},
  /* ===== Rare (12) ===== */
  sw_calllightning:{name:'Call Lightning', rarity:'rare', cost:2, type:'skill', selfOnly:true, ...SW({swCall:20}), up:{ax:{swCall:10}}, upText:'Max 30 bolts', c3kw:[kwC], c3txt:T('swCall'),
    swFoil:s => { s.ax = {...s.ax, swCallB:1}; }},
  sw_brewingtempest:{name:'Brewing Tempest', rarity:'rare', cost:2, type:'buff', buff:{key:'swBrew', n:1}, buffText:'Whenever you play a Skill or Block, gain 1 Thundercloud.', up:{cost:-1}, upText:'Costs 1', c3kw:[kwC]},
  sw_cloudburst:{name:'Cloudburst', rarity:'rare', cost:2, type:'attack', aoe:true, dmg:4, ...SW({swCB:2}), up:{dmg:2}, upText:'6 damage', c3kw:[kwC], c3txt:T('swCB')},
  sw_iontips:{name:'Ion Tips', rarity:'rare', cost:2, type:'buff', buff:{key:'swIon', n:2}, buffText:'Your Spark Arrows deal +2 damage.', up:{cost:-1}, upText:'Costs 1', c3kw:[kwS]},
  sw_staticburst:{name:'Static Burst', rarity:'rare', cost:2, type:'attack', aoe:true, dmg:2, ...SW({swSBu:2}), up:{ax:{swSBu:1}}, upText:'+3 damage per Spark Arrow', c3kw:[kwS], c3txt:T('swSBu')},
  sw_pressuredrop:{name:'Pressure Drop', rarity:'rare', cost:1, type:'skill', selfOnly:true, ...SW({swPD:2, swPDper:1}), up:{ax:{swPD:2}}, upText:'4 Thundercloud base', c3kw:[kwC], c3txt:T('swPD')},
  sw_stormcoat:{name:'Stormcoat', rarity:'rare', cost:2, type:'block', block:9, ...SW({swSC:2}), up:{block:3}, upText:'12 Block', c3kw:[kwS], c3txt:T('swSC')},
  sw_lingeringclouds:{name:'Lingering Clouds', rarity:'rare', cost:2, type:'block', selfOnly:true, block:9, ...SW({swCl:2, swLinger:1}), up:{block:3}, upText:'12 Block', c3kw:[kwC], c3txt:T('swCl', 'swLinger')},
  sw_rollingthunder:{name:'Rolling Thunder', rarity:'rare', cost:2, type:'attack', dmg:6, ...SW({swRT:2}), up:{ax:{swRT:1}}, upText:'3 Thundercloud per Momentum', c3kw:[kwC, kwM], c3txt:T('swRT')},
  sw_livecurrent:{name:'Live Current', rarity:'rare', cost:0, type:'skill', selfOnly:true, draw:1, ...SW({swLC:1}), up:{draw:1}, upText:'Draw 2 cards', c3kw:[kwS], c3txt:T('swLC')},
  sw_hummingquiver:{name:'Humming Quiver', rarity:'rare', cost:1, type:'attack', random:true, dmg:4, ...SW({swHQ:1}), up:{dmg:1}, upText:'5 damage per hit', c3kw:[kwS], c3txt:T('swHQext'),
    c3fix:(s, x, L) => swRepl(L, /^Deal /, `Deal ${L.find(l => /^Deal /.test(l)).match(/<b[^>]*>\d+<\/b>/)[0]} damage to a random enemy for every Spark Arrow in your hand (at least once).`)},
  sw_stormrhythm:{name:'Storm Rhythm', rarity:'rare', cost:2, type:'buff', buff:{key:'swRhythm', n:1}, buffText:'Whenever you gain Momentum, gain 1 Thundercloud.', up:{cost:-1}, upText:'Costs 1', c3kw:[kwC, kwM]},
  /* ===== Epic (11) ===== */
  sw_arcflood:{name:'Arc Flood', rarity:'epic', cost:1, type:'skill', selfOnly:true, ...SW({swAF:3}), up:{ax:{swAF:2}}, upText:'+5 damage', c3kw:[kwS], c3txt:T('swAF')},
  sw_skybreaker:{name:'Skybreaker', rarity:'epic', cost:3, type:'attack', dmg:6, ...SW({swSky:4}), up:{ax:{swSky:1}}, upText:'+5 damage per Thundercloud', c3kw:[kwC], c3txt:T('swSky')},
  sw_highvoltage:{name:'High Voltage', rarity:'epic', cost:2, type:'buff', buff:{key:'swVolt', n:1}, buffText:'Your Thundercloud bolts deal +1 damage.', up:{buffN:1}, upText:'+2 damage', c3kw:[kwC]},
  sw_galvanicflurry:{name:'Galvanic Flurry', rarity:'epic', cost:2, type:'attack', dmg:3, hits:3, ...SW({swChain3:1}), up:{dmg:1}, upText:'4 damage per hit', c3txt:T('swChain3'), c3kw:['Chain Lightning']},
  sw_cloudsurge:{name:'Cloud Surge', rarity:'epic', cost:1, type:'skill', selfOnly:true, ...SW({swCS:1}), up:{cost:-1}, upText:'Costs 0', c3kw:[kwC], c3txt:T('swCS'),
    swFoil:s => { s.ax = {...s.ax, swCSadd:2}; }},
  sw_staticward:{name:'Static Ward', rarity:'epic', cost:2, type:'block', blockAll:6, ...SW({swSW:3}), up:{ax:{swSW:1}}, upText:'4 Block per Spark Arrow', c3kw:[kwS], swKeep:['blockAll'],
    c3fix:(s, x, L) => { const h = c3Live(), V = C3V(x, k => (D.sw_staticward.ax || {})[k] || 0, 'swSW'), now = h && swIs(h) ? ` <b class="up">Now: ${Math.max(s.blockAll, x.swSW * swT(h).sparks)}</b>` : '';
      swRepl(L, /^ALL heroes gain/, `ALL heroes gain ${V} Block for every Spark Arrow you played this turn (at least <b>${s.blockAll}</b>).${now}`); }},
  sw_cloudfortress:{name:'Cloud Fortress', rarity:'epic', cost:2, type:'block', block:8, ...SW({swCF:2, swCFmin:8, swCFmax:40}), up:{block:4, ax:{swCFmin:4}}, upText:'At least 12', c3kw:[kwC], swKeep:['block'],
    c3fix:(s, x, L) => swRepl(L, /^Gain <b[^>]*>\d+<\/b> Block/, `Gain Block equal to ${x.swCF === 2 ? 'twice' : `<b class="up">${x.swCF}x</b>`} your Thundercloud (at least <b${x.swCFmin > 8 ? ' class="up"' : ''}>${x.swCFmin}</b>, max ${x.swCFmax}).${s.block > x.swCFmin ? ` Plus <b class="up">${s.block - x.swCFmin}</b>.` : ''}${(() => { const h = c3Live(); return h && swIs(h) ? ` <b class="up">Now: ${Math.min(x.swCFmax, Math.max(x.swCFmin, x.swCF * swCloud(h)))}</b>` : ''; })()}`),
    swFoil:s => { s.ax = {...s.ax, swCF:3}; }},
  sw_lightningspeed:{name:'Lightning Speed', rarity:'epic', cost:0, type:'skill', selfOnly:true, energy:2, exhaust:true, ...SW({swSp:1}), up:{draw:1}, upText:'Also: draw 1 card', c3kw:[kwS], c3txt:T('swSp'), swKeep:['energy', 'draw'],
    swFoil:s => { s.ax = {...s.ax, swSp:2}; }},
  sw_hurricanevolley:{name:'Hurricane Volley', rarity:'epic', cost:3, type:'attack', aoe:true, dmg:3, hits:3, ...SW({swHV:1}), up:{dmg:1}, upText:'4 damage per hit', c3kw:[kwM, kwS], c3txt:T('swHV')},
  sw_lightningspear:{name:'Lightning Spear', rarity:'epic', cost:2, type:'attack', dmg:12, ...SW({needT:1, swRod:3}), up:{dmg:4}, upText:'16 damage', c3kw:['Lightning Rod'], c3txt:T('swRod')},
  sw_capacitor:{name:'Capacitor', rarity:'epic', cost:2, type:'buff', buff:{key:'swCap', n:1}, buffText:'When you play your 2nd Spark Arrow each turn, gain 1 Energy.', up:{cost:-1}, upText:'Costs 1', c3kw:[kwS]},
  /* ===== Legendary (9) ===== */
  sw_endlessstorm:{name:'Endless Storm', rarity:'legendary', cost:3, type:'buff', buff:{key:'swEndless', n:1}, buffText:'Chain Lightning triggers on every 2nd card.', up:{cost:-1}, upText:'Costs 2', c3kw:['Chain Lightning'],
    swFoil:s => { s.buff = {...s.buff, fx:1}; }},
  sw_perfectstorm:{name:'Perfect Storm', rarity:'legendary', cost:3, type:'buff', buff:{key:'swPerfect', n:1}, buffText:'Your Thundercloud no longer disperses. At the end of your turn it strikes, then keeps half.', up:{cost:-1}, upText:'Costs 2', c3kw:[kwC],
    swFoil:s => { s.buff = {...s.buff, fx:1}; }},
  sw_livinglightning:{name:'Living Lightning', rarity:'legendary', cost:3, type:'buff', buff:{key:'swLiving', n:1}, buffText:'Whenever you play 2 Spark Arrows, draw 1 card. Spark Arrows no longer fade.', up:{cost:-1}, upText:'Costs 2', c3kw:[kwS, 'Fading'],
    swFoil:s => { s.buff = {...s.buff, fx:1}; }},
  sw_skyfall:{name:'Skyfall', rarity:'legendary', cost:2, type:'attack', aoe:true, dmg:6, exhaust:true, ...SW({swSF:1}), up:{dmg:3}, upText:'9 damage', c3kw:[kwC], c3txt:T('swSF')},
  sw_lightningrider:{name:'Lightning Rider', rarity:'legendary', cost:1, type:'skill', selfOnly:true, exhaust:true, ...SW({swLR:1}), up:{cost:-1}, upText:'Costs 0', c3kw:[kwM, kwS, kwC], c3txt:T('swLR'),
    swFoil:s => { s.ax = {...s.ax, swLR:2}; }},
  sw_sharedsky:{name:'Shared Sky', rarity:'legendary', cost:3, type:'buff', buff:{key:'swShared', n:1}, buffText:'At the start of your turn, every hero adds 1 Spark Arrow to their hand.', up:{cost:-1}, upText:'Costs 2', c3kw:[kwS],
    swFoil:s => { s.buff = {...s.buff, fx:1}; }},
  sw_stormbrand:{name:"Stormcaller's Brand", rarity:'legendary', cost:1, type:'skill', exhaust:true, ...SW({needT:1, swBr:2}), up:{ax:{swBr:1}}, upText:'3 Branded', c3kw:['Branded'], c3txt:T('swBr')},
  sw_eyehurricane:{name:'Eye of the Hurricane', rarity:'legendary', cost:2, type:'block', selfOnly:true, block:14, ...SW({swEye:2}), up:{block:4}, upText:'18 Block', c3kw:[kwC], c3txt:T('swEye')},
  sw_grandarc:{name:'Grand Arc', rarity:'legendary', cost:2, type:'attack', dmg:2, ...SW({swGA:12}), up:{dmg:1}, upText:'3 damage', c3txt:T('swGA')},
};
/* Foil-Textersatz der Powers (Wirkung liest c3fx) */
Object.assign(C3_FOILFX, {
  swEndless:[['every 2nd card.', 'every 2nd card. <b class="up">Your Spark Arrows deal +1 damage.</b>']],
  swPerfect:[['keeps half.', 'keeps <b class="up">75%</b>.']],
  swLiving:[['no longer fade.', 'no longer fade. <b class="up">Each Spark Arrow you play also gives 1 Thundercloud.</b>']],
  swShared:[['to their hand.', 'to their hand. <b class="up">You get 1 more Spark Arrow.</b>']],
});
c3Add(D, 'ranger', 'stormweaver');
/* Foil-Sonderfaelle: Standard-Foil laufen lassen, dann Kosten/Zugriffe zuruecknehmen und die Tabelle (md) anwenden */
{ const _af = applyFoil; applyFoil = function(s, d){
    const dd = d || {}; if(!dd.swFoil && !dd.swKeep) return _af.apply(this, arguments);
    const o = {cost:s.cost, draw:s.draw, up:!!s.upgraded, momentum:s.momentum, energy:s.energy, block:s.block, blockAll:s.blockAll, buff:s.buff};
    _af.apply(this, arguments);
    s.cost = o.cost; delete s.foilCost; if(s.foilDraw){ s.draw = o.draw; delete s.foilDraw; }
    for(const k of dd.swKeep || []){ if(k === 'buff') s.buff = o.buff; else s[k] = o[k]; }
    if(dd.swFoil) dd.swFoil(s, o); }; }
/* Karte mit Wolken-/Funken-Zaehler: Edelstein Nimbus nur auf Karten mit dem Stormweaver-Handler */
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'nimbusgem') return r;
    const d = CARDS[c.key], a = d && d.ax && d.ax.c3; return a && a !== 'sw' ? 'No Nimbus on this card' : ''; }; }
/* ---------- Startdeck ---------- */
{ const sp = SPECS.ranger.find(x => x.id === 'stormweaver'), L = ['sw_crackleshot', 'sw_crackleshot', 'sw_chainvolley', 'sw_galeshot', 'sw_gust', 'sw_gatheringclouds', 'sw_sparkscreen', 'sw_rainshield', 'ar_crouch', 'ar_crouch'], miss = L.filter(k => !CARDS[k]);
  if(!sp || miss.length) console.warn('storm: Startdeck', miss.join(',')); else sp.starter = L; }
}
