/* ===== Rift Architect: 54 Karten + Rune Forge, Handler, Auswahlfenster, Startdeck (tools/rift_rework.md Abschnitt 5/7) ===== */
{
FOIL_FIELDS.ax.push('rfWeak', 'rfMark');
const pl = (n, w) => n === 1 ? w : w + 's';
const RFL = {
  rfPortal:(s, x, b, V) => `The hero gains ${V('rfPortal')} Portal.`,
  rfPortalAll:(s, x, b, V) => s.blockAll && s.rfRune !== 'rn_wide' ? null : `ALL heroes gain ${V('rfPortalAll')} Portal.`,
  rfFewest:(s, x, b, V) => `The hero with the fewest Portal gains ${V('rfFewest')} Portal.`,
  rfRelay:() => 'Relay.',
  rfBp:(s, x) => `The next card with a Rune you play this turn costs ${x.rfBp} less.`,
  rfBeacon:() => 'This turn, your cards have Relay.',
  rfMirror:(s) => s.rfMend ? (s.rfMendB ? `If the hero is an ally, you heal ${s.rfMendB} HP too.` : null) : (s.block > 0 ? `If the hero is an ally, you gain ${s.block} Block too.` : null),
  rfAnchor:(s, x, b, V) => s.rfMend ? `Every hero with Portal heals ${V('rfAnchor')} HP.` : `Every hero with Portal gains ${V('rfAnchor')} Block.`,
  rfPhase:(s, x, b, V) => s.rfMend ? `At the start of your next turn, the hero heals ${V('rfPhase')} HP.` : `At the start of your next turn, the hero gains ${V('rfPhase')} Block.`,
  rfBreach:(s, x, b, V) => s.rfShelter ? `Every hero with Portal gives the hero ${V('rfBreach')} Block and loses 1 Portal.` : `Every hero with Portal deals ${V('rfBreach')} damage to the target and loses 1 Portal.`,
  rfHorizon:() => 'Until your next turn, heroes with Portal ignore the first attack.',
  rfCleanse:() => 'Cleanse 1 debuff from ALL heroes.',
  rfAllDraw:(s, x, b, V) => `ALL heroes gain ${x.rfAllEnergy} Energy and draw ${V('rfAllDraw')} cards.`,
  rfInscribed:(s, x, b, V) => s.rfShelter ? `+${V('rfInscribed')} Block${s.rfShN > 1 || s.rfRnd > 1 ? ' per instance' : ''} for every other card with a Rune in your hand.` : `+${V('rfInscribed')} damage for every other card with a Rune in your hand.`,
  rfHeart:(s, x, b, V) => s.rfShelter ? `+${V('rfHeart')} Block${s.rfShN > 1 || s.rfRnd > 1 ? ' per instance' : ''} for every different Rune socketed in your deck.` : `+${V('rfHeart')} damage per hit for every different Rune socketed in your deck.`,
  rfMomEn:(s) => s.rfShelter ? 'Gain 1 Momentum for every hero that gains Block.' : 'Gain 1 Momentum for every enemy hit.',
  rfVector:() => 'Gain 1 Momentum for every card type you played this turn.',
  rfPush:() => 'Push.',
  rfWorm:() => 'Give a card in your hand to another hero. It costs 0 and has Vanish.',
  rfChalk:(s, x) => x.rfChoose ? 'A card in your hand without a Rune gets 1 of 2 Runes of your choice this fight.' : 'A card in your hand without a Rune gets a random Rune this fight.',
  rfForge:(s, x, b, V) => x.rfForgeN > 1 ? `Forge a Rune ${x.rfForgeN} times: choose 1 of ${V('rfForge')} each time.` : `Forge a Rune: choose 1 of ${V('rfForge')}.`,
  rfWeak:(s, x, b, V) => `Apply ${V('rfWeak')} Weak.`,
  rfMark:(s, x, b, V) => `Apply ${V('rfMark')} Mark.`,
  /* bedingt */
  rfDraw:(s, x, b, V) => cnd(cndOn('rfRune'), `If this card has a Rune: draw ${V('rfDraw')} ${pl(x.rfDraw, 'card')}.`),
  rfRuneHit:(s, x) => cnd(cndOn('rfRune'), `If this card has a Rune: hits ${(s.hits || 1) + (CND_CTX && CND_CTX.c && CND_CTX.c.rune ? 0 : x.rfRuneHit)} times.`),
  rfPSdraw:(s, x, b, V) => cnd(cndOn('rfMom', 3), `If you have 3 or more Momentum: draw ${V('rfPSdraw')} ${pl(x.rfPSdraw, 'card')}.`),
  rfShard:(s, x, b, V) => cnd(cndOn('rfMom', 3), s.rfMend ? `Spend 3 Momentum: heal ALL heroes ${V('rfShard')} HP.` : `Spend 3 Momentum: ALL heroes gain ${V('rfShard')} Block.`),
  rfSing:(s, x, b, V) => cnd(cndOn('rfMom', 1), s.rfShelter ? (s.rfTgt === 'all' ? `Spend all Momentum: ALL heroes gain ${V('rfSing')} Block per Momentum.` : `Spend all Momentum: +${V('rfSing')} Block per Momentum.`) : `Spend all Momentum: +${V('rfSing')} damage per Momentum.`),
  rfKT:(s, x, b, V) => cnd(cndOn('rfMom', x.rfKTneed), `Spend ${V('rfKTneed')} Momentum: the hero gains ${x.rfKT} Energy.`),
  rfHarm:(s, x) => cnd(cndOn('rfMom', 4), `Spend all Momentum: ALL heroes gain ${x.rfHarm} Strength per 4 Momentum.`),
};
const RFORDER = ['rfWorm', 'rfChalk', 'rfForge', 'rfWeak', 'rfMark', 'rfPortal', 'rfPortalAll', 'rfFewest', 'rfPush', 'rfBp', 'rfBeacon', 'rfMirror', 'rfAnchor', 'rfPhase', 'rfBreach', 'rfHorizon', 'rfCleanse', 'rfAllDraw', 'rfInscribed', 'rfHeart', 'rfMomEn', 'rfVector', 'rfRelay',
  'rfDraw', 'rfRuneHit', 'rfPSdraw', 'rfShard', 'rfSing', 'rfKT', 'rfHarm'];
const RF_SHK = ['rfInscribed', 'rfHeart', 'rfSing', 'rfBreach'], RF_MDK = ['rfAnchor', 'rfPhase', 'rfShard'];   // Werte, die Shelter (Schaden -> Block) bzw. Mending (Block -> Heilung) mit dem Stufenfaktor umrechnen
const T = (s, x, b, c) => { const V = k => s.rfCF && s.rfCF !== 1 && (s.rfShelter ? RF_SHK : s.rfMend ? RF_MDK : []).includes(k) ? m2v(rfSc(x[k], s.rfCF), rfSc(b(k), s.rfCF)) : C3V(x, b, k), L = []; for(const k of RFORDER) if(x[k]){ const t = RFL[k](s, x, b, V); if(t) L.push(t); } return L; };
const RF = e => ({ax:{c3:'rf', ...e}});
const kwP = 'Portal', kwR = 'Relay', kwM = 'Momentum (Archer)';
const D = {
  /* Common */
  ra_riftshot:{name:'Rift Shot', rarity:'common', cost:1, type:'attack', dmg:5, momentum:2, ...RF({}), up:{dmg:2}, upText:'7 damage', c3kw:[kwM]},
  ra_shardvolley:{name:'Shard Volley', rarity:'common', cost:1, type:'attack', aoe:true, dmg:3, momentum:1, ...RF({}), up:{dmg:1}, upText:'4 damage', c3kw:[kwM]},
  ra_glintarrow:{name:'Glint Arrow', rarity:'common', cost:1, type:'attack', dmg:5, mark:10, ...RF({rfDraw:1}), up:{dmg:2}, upText:'7 damage', c3txt:T},
  ra_shardfall:{name:'Shardfall', rarity:'common', cost:1, type:'attack', dmg:5, ...RF({rfShard:4}), up:{dmg:2, ax:{rfShard:1}}, upText:'7 damage, 5 Block', c3kw:[kwM], c3txt:T},
  ra_crystalward:{name:'Crystal Ward', rarity:'common', cost:1, type:'block', selfOnly:true, block:6, ...RF({rfRelay:1}), up:{block:2}, upText:'8 Block', c3kw:[kwR], c3txt:T},
  ra_waystone:{name:'Waystone', rarity:'common', cost:1, type:'block', block:6, ...RF({rfPortal:2}), up:{block:2}, upText:'8 Block', c3kw:[kwP], c3txt:T},
  ra_scaffold:{name:'Scaffold', rarity:'common', cost:2, type:'block', block:11, ...RF({}), up:{block:3}, upText:'14 Block'},
  ra_prismscreen:{name:'Prism Screen', rarity:'common', cost:1, type:'block', selfOnly:true, block:5, ...RF({rfPSdraw:1}), up:{block:2}, upText:'7 Block', c3kw:[kwM], c3txt:T},
  ra_openportal:{name:'Open Portal', rarity:'common', cost:1, type:'skill', allyTarget:true, draw:1, ...RF({rfPortal:2}), up:{ax:{rfPortal:1}}, upText:'3 Portal', c3kw:[kwP], c3txt:T},
  ra_measure:{name:'Measure Twice', rarity:'common', cost:0, type:'skill', selfOnly:true, draw:1, ...RF({rfRelay:1}), up:{momentum:1}, upText:'Also: gain 1 Momentum', c3kw:[kwR, kwM], c3txt:T},
  ra_tracelines:{name:'Trace the Lines', rarity:'common', cost:1, type:'skill', weak:1, mark:10, momentum:2, ...RF({needT:1}), up:{weak:1}, upText:'2 Weak', c3kw:[kwM]},
  ra_blueprint:{name:'Blueprint', rarity:'common', cost:1, type:'skill', selfOnly:true, draw:1, ...RF({rfBp:1}), up:{draw:1}, upText:'Draw 2 cards', c3kw:['Runes (Rift Architect)'], c3txt:T},
  /* Uncommon */
  ra_gatewayarrow:{name:'Gateway Arrow', rarity:'uncommon', cost:2, type:'attack', dmg:9, ...RF({rfFewest:2}), up:{dmg:3}, upText:'12 damage', c3kw:[kwP], c3txt:T},
  ra_rifthook:{name:'Rift Hook', rarity:'uncommon', cost:1, type:'attack', pull:true, dmg:7, ...RF({}), up:{dmg:3}, upText:'10 damage'},
  ra_glyphbarrage:{name:'Glyph Barrage', rarity:'uncommon', cost:2, type:'attack', dmg:4, hits:2, ...RF({rfRuneHit:1}), up:{dmg:1}, upText:'5 damage per hit', c3kw:['Runes (Rift Architect)'], c3txt:T},
  ra_shatterline:{name:'Shatter Line', rarity:'uncommon', cost:2, type:'attack', aoe:true, dmg:5, ...RF({rfMomEn:1, rfHitFx:1}), up:{dmg:2}, upText:'7 damage', c3kw:[kwM], c3txt:T},
  ra_vectorshift:{name:'Vector Shift', rarity:'uncommon', cost:1, type:'block', selfOnly:true, block:6, ...RF({rfVector:1}), up:{block:2}, upText:'8 Block', c3kw:[kwM], c3txt:T},
  ra_anchorpoint:{name:'Anchor Point', rarity:'uncommon', cost:2, type:'block', selfOnly:true, block:8, ...RF({rfAnchor:4}), up:{block:2, ax:{rfAnchor:2}}, upText:'10 Block, 6 for Portal heroes', c3kw:[kwP], c3txt:T},
  ra_conduit:{name:'Conduit', rarity:'uncommon', cost:1, type:'skill', selfOnly:true, energy:1, ...RF({rfRelay:1}), up:{draw:1}, upText:'Also: draw 1 card', c3kw:[kwR], c3txt:T,
    rfKeep:['draw', 'energy'], rfFoil:(s, o) => { s.cost = Math.max(0, o.cost - 1); }},
  ra_crystalmend:{name:'Crystal Mend', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, heal:4, ...RF({rfRelay:1}), up:{heal:2}, upText:'6 HP', c3kw:[kwR], c3txt:T},
  ra_chalkrune:{name:'Chalk Rune', rarity:'uncommon', cost:1, type:'skill', selfOnly:true, ...RF({rfChalk:1}), up:{cost:-1}, upText:'Costs 0', c3kw:['Runes (Rift Architect)'], c3txt:T,
    rfKeep:['cost'], rfFoil:s => { s.ax = {...s.ax, rfChoose:2}; }},
  ra_kinetictransfer:{name:'Kinetic Transfer', rarity:'uncommon', cost:0, type:'skill', allyTarget:true, draw:1, ...RF({rfKT:2, rfKTneed:4}), up:{ax:{rfKTneed:-1}}, upText:'Spend 3 Momentum', c3kw:[kwM], c3txt:T},
  ra_riftwalk:{name:'Riftwalk', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, allyDraw:2, ...RF({}), up:{allyDraw:1}, upText:'3 cards',
    rfKeep:['cost', 'allyDraw'], rfFoil:(s, o) => { s.allyDraw = o.up ? 4 : 3; }},
  ra_runicresonance:{name:'Runic Resonance', rarity:'uncommon', cost:2, type:'buff', buff:{key:'raResonance', n:1}, buffText:'Whenever you play a card with a Rune, gain 1 Momentum.', up:{cost:-1}, upText:'Costs 1', c3kw:['Runes (Rift Architect)', kwM]},
  /* Rare */
  ra_inscribedbolt:{name:'Inscribed Bolt', rarity:'rare', cost:2, type:'attack', dmg:8, ...RF({rfInscribed:3}), up:{dmg:3, ax:{rfInscribed:1}}, upText:'11 damage, +4', c3kw:['Runes (Rift Architect)'], c3txt:T},
  ra_riftlance:{name:'Rift Lance', rarity:'rare', cost:2, type:'attack', atkType:'pierce', dmg:10, ...RF({}), up:{dmg:3}, upText:'13 damage'},
  ra_refraction:{name:'Refraction Volley', rarity:'rare', cost:2, type:'attack', aoe:true, dmg:4, weakAll:1, ...RF({}), up:{dmg:2}, upText:'6 damage'},
  ra_mirrorshard:{name:'Mirror Shard', rarity:'rare', cost:2, type:'block', block:8, ...RF({rfMirror:1}), up:{block:3}, upText:'11 Block', c3txt:T},
  ra_phasebarrier:{name:'Phase Barrier', rarity:'rare', cost:2, type:'block', block:7, ...RF({rfPhase:7}), up:{block:2, ax:{rfPhase:2}}, upText:'9 Block, 9 later', c3txt:T},
  ra_portalnetwork:{name:'Portal Network', rarity:'rare', cost:2, type:'skill', selfOnly:true, ...RF({rfPortalAll:2}), up:{ax:{rfPortalAll:1}}, upText:'3 Portal', c3kw:[kwP], c3txt:T},
  ra_secondforge:{name:'Second Forge', rarity:'rare', cost:1, type:'skill', selfOnly:true, exhaust:true, ...RF({rfForge:2, rfForgeN:1}), up:{cost:-1}, upText:'Costs 0', c3kw:['Runes (Rift Architect)'], c3txt:T,
    rfKeep:['cost'], rfFoil:s => { s.ax = {...s.ax, rfForge:3}; }},
  ra_sanctuary:{name:'Rift Sanctuary', rarity:'rare', cost:2, type:'skill', selfOnly:true, healAll:4, ...RF({rfCleanse:1}), up:{healAll:2}, upText:'6 HP', c3txt:T},
  ra_displace:{name:'Displace', rarity:'rare', cost:1, type:'skill', vuln:2, ...RF({needT:1, rfPush:1}), up:{vuln:1}, upText:'3 Vulnerable', c3txt:T},
  ra_perpetual:{name:'Perpetual Engine', rarity:'rare', cost:2, type:'buff', buff:{key:'raEngine', n:2}, buffText:'At the start of your turn, gain 2 Momentum.', up:{cost:-1}, upText:'Costs 1', c3kw:[kwM]},
  ra_kineticinsight:{name:'Kinetic Insight', rarity:'rare', cost:2, type:'buff', buff:{key:'raInsight', n:1}, buffText:'Whenever you spend Momentum, draw 1 card.', up:{cost:-1}, upText:'Costs 1', c3kw:[kwM]},
  /* Epic */
  ra_crystalstorm:{name:'Crystal Storm', rarity:'epic', cost:3, type:'attack', random:true, dmg:4, hits:4, mark:5, ...RF({}), up:{dmg:1}, upText:'5 damage per hit'},
  ra_boundarrow:{name:'Bound Arrow', rarity:'epic', cost:2, type:'attack', dmg:10, power:2, ...RF({rfRelay:1}), up:{dmg:3}, upText:'13 damage', c3kw:[kwR], c3txt:T},
  ra_breach:{name:'Through the Breach', rarity:'epic', cost:2, type:'attack', dmg:8, ...RF({rfBreach:4, rfHitFx:1}), up:{dmg:3, ax:{rfBreach:1}}, upText:'11 damage, 5', c3kw:[kwP], c3txt:T},
  ra_eventhorizon:{name:'Event Horizon', rarity:'epic', cost:3, type:'block', selfOnly:true, block:8, ...RF({rfHorizon:1}), up:{block:4}, upText:'12 Block', c3kw:[kwP], c3txt:T},
  ra_crystalbastion:{name:'Crystal Bastion', rarity:'epic', cost:3, type:'block', selfOnly:true, blockAll:8, momentum:3, ...RF({}), up:{blockAll:3}, upText:'11 Block', c3kw:[kwM]},
  ra_harmonic:{name:'Harmonic Lattice', rarity:'epic', cost:2, type:'skill', selfOnly:true, exhaust:true, ...RF({rfHarm:1, rfNoTwin:1}), up:{cost:-1}, upText:'Costs 1', c3kw:[kwM], c3txt:T},
  ra_gravitylock:{name:'Gravity Lock', rarity:'epic', cost:2, type:'skill', selfOnly:true, vulnAll:2, momentum:2, ...RF({}), up:{vulnAll:1}, upText:'3 Vulnerable', c3kw:[kwM]},
  ra_relaybeacon:{name:'Relay Beacon', rarity:'epic', cost:2, type:'skill', selfOnly:true, ...RF({rfBeacon:1, rfNoTwin:1}), up:{cost:-1}, upText:'Costs 1', c3kw:[kwR], c3txt:T},
  ra_wormhole:{name:'Wormhole', rarity:'epic', cost:2, type:'skill', allyTarget:true, ...RF({rfWorm:1, rfNoTwin:1}), up:{cost:-1}, upText:'Costs 1', c3txt:T},
  ra_livingrunes:{name:'Living Runes', rarity:'epic', cost:3, type:'buff', buff:{key:'raLiving', n:2}, buffText:'Whenever you play a card with a Rune, draw 1 card (max 2 per turn).', buffTextUp:'Whenever you play a card with a Rune, draw 1 card (max <b class="up">3</b> per turn).', up:{cost:-1, buffN:1}, upText:'Costs 2, max 3 per turn', c3kw:['Runes (Rift Architect)']},
  ra_openrift:{name:'Open Rift', rarity:'epic', cost:2, type:'buff', buff:{key:'raOpenRift', n:1}, buffText:'At the start of your turn, the hero with the fewest Portal gains 1 Portal.', up:{cost:-1}, upText:'Costs 1', c3kw:[kwP]},
  /* Legendary */
  ra_granddesign:{name:'Grand Design', rarity:'legendary', cost:2, type:'skill', selfOnly:true, banish:true, ...RF({rfForge:3, rfForgeN:3}), up:{cost:-1}, upText:'Costs 1', c3kw:['Runes (Rift Architect)'], c3txt:T,
    rfKeep:['cost'], rfFoil:s => { s.ax = {...s.ax, rfForge:4}; }},
  ra_runeheart:{name:'Runeheart Bow', rarity:'legendary', cost:3, type:'attack', dmg:3, hits:2, ...RF({rfHeart:4}), up:{dmg:1, ax:{rfHeart:1}}, upText:'4 damage per hit, +5', c3kw:['Runes (Rift Architect)'], c3txt:T},
  ra_singularity:{name:'Singularity', rarity:'legendary', cost:3, type:'attack', aoe:true, dmg:4, ...RF({rfSing:3, rfHitFx:1}), up:{ax:{rfSing:1}}, upText:'+4 per Momentum', c3kw:[kwM], c3txt:T},
  ra_prismcitadel:{name:'Prism Citadel', rarity:'legendary', cost:3, type:'block', selfOnly:true, blockAll:10, ...RF({rfPortalAll:2}), up:{blockAll:3}, upText:'13 Block', c3kw:[kwP],
    c3txt:(s, x, b, c) => x.rfPortalAll ? [`ALL heroes gain <b>${x.rfPortalAll}</b> Portal.`] : x.rfPortal ? [`The hero gains <b>${x.rfPortal}</b> Portal.`] : []},
  ra_grandnexus:{name:'Grand Nexus', rarity:'legendary', cost:2, type:'skill', selfOnly:true, exhaust:true, ...RF({rfAllEnergy:1, rfAllDraw:2}), up:{cost:-1}, upText:'Costs 1', c3txt:T},
  ra_infinitecorridor:{name:'Infinite Corridor', rarity:'legendary', cost:3, type:'buff', buff:{key:'raCorridor', n:1}, buffText:'Relay no longer uses up Portal.', up:{cost:-1}, upText:'Costs 2', c3kw:[kwR, kwP]},
  ra_keystone:{name:'Keystone', rarity:'legendary', cost:3, type:'buff', buff:{key:'raKeystone', n:1}, buffText:'Your cards with a Rune have Relay.', up:{cost:-1}, upText:'Costs 2', c3kw:[kwR, 'Runes (Rift Architect)']},
  ra_kineticbulwark:{name:'Kinetic Bulwark', rarity:'legendary', cost:3, type:'buff', buff:{key:'raBulwark', n:1}, buffText:'At the end of your turn, ALL heroes gain Block equal to your Momentum.', up:{cost:-1}, upText:'Costs 2', c3kw:[kwM]},
  /* Startdeck: Rune Forge */
  ra_runeforge:{name:'Rune Forge', rarity:'common', basic:true, initiate:true, noRemove:true, noRuneSlot:true, cost:0, type:'skill', selfOnly:true, exhaust:true, ...RF({rfForge:3, rfForgeN:1}), up:{draw:1}, upText:'Also: draw 1 card', c3kw:['Runes (Rift Architect)', 'Initiate'], c3txt:T,
    rfKeep:['cost', 'draw'], rfFoil:s => { s.ax = {...s.ax, rfForge:4}; }},
};
/* Balance 06.12.: alle Schadenswerte der Rift-Karten +25 % (aufgerundet, mind. +1). Block/Heilung unveraendert. Upgrade-Zuwachs = neuer Upgrade-Wert minus neuer Basiswert. */
{ const f = v => Math.ceil(v * 5 / 4), DK = ['rfInscribed', 'rfHeart', 'rfSing', 'rfBreach'];
  const UP = {ra_riftshot:'9 damage', ra_shardvolley:'5 damage', ra_glintarrow:'9 damage', ra_shardfall:'9 damage, 5 Block', ra_gatewayarrow:'15 damage', ra_rifthook:'13 damage', ra_glyphbarrage:'7 damage per hit', ra_shatterline:'9 damage',
    ra_inscribedbolt:'14 damage, +5', ra_riftlance:'17 damage', ra_refraction:'8 damage', ra_crystalstorm:'7 damage per hit', ra_boundarrow:'17 damage', ra_breach:'14 damage, 7', ra_runeheart:'5 damage per hit, +7', ra_singularity:'+5 per Momentum'};
  const bump = (o, u, k) => { if(o[k] == null) return; const b = o[k], i = u && u[k] || 0; o[k] = f(b); if(u && u[k] != null) u[k] = f(b + i) - f(b); };
  for(const k in D){ const d = D[k]; bump(d, d.up, 'dmg'); if(d.ax) for(const a of DK) bump(d.ax, d.up && d.up.ax, a); if(UP[k]) d.upText = UP[k]; }
  const lost = Object.keys(UP).filter(k => !D[k]); if(lost.length) console.warn('rift +25%: Karte fehlt', lost.join(',')); }
/* Rune Forge: Zielzeile "Self only" entfaellt (kein Ziel; mit Draw-Zeile sonst abgeschnitten) */
{ const _cd = cardDesc; cardDesc = function(c){ let out = _cd.apply(this, arguments); try { if(c && c.key === 'ra_runeforge') out = out.replace('<span class="tgt">Self only</span>', ''); } catch(e){} return out; }; }
/* Kartenzeilen Prism Citadel: stock-Zeile "ALL heroes gain X Block." um Portal ergaenzen */
D.ra_prismcitadel.c3fix = (s, x, L) => { const i = L.findIndex(l => /^ALL heroes gain <b[^>]*>\d+<\/b> Portal/.test(l)); const j = L.findIndex(l => /Block\.?$/.test(l) && /^ALL heroes/.test(l)); if(i >= 0 && j >= 0){ L[j] = L[j].replace(/\.$/, '') + ' and ' + L[i].replace(/^ALL heroes gain /, '').replace(/\.$/, '') + '.'; L.splice(i, 1); } };
D.ra_openportal.c3fix = (s, x, L) => { const i = L.findIndex(l => /Portal\.$/.test(l)); if(i > 0) L.unshift(L.splice(i, 1)[0]); };
D.ra_wormhole.c3fix = D.ra_openportal.c3fix = D.ra_openportal.c3fix;
Object.assign(C3_FOILCOST, {});
try { C3_FOILCOST.add('raLiving'); } catch(e){}
c3Add(D, 'ranger', 'rift');
for(const k in D) if(D[k].rfFoil) { /* Foil-Hilfsfelder stehen am Kartenobjekt */ }

/* ---------- Handler ---------- */
const rfMakesBase = c => { try { const x = stats({...c, gems:[]}).ax || {}; return !!(x.rfForge || x.rfChalk || x.rfWorm); } catch(e){ return true; } };   // Karte erzeugt selbst Runen (ohne Rune-Gem)
const rfMakes = c => { try { return rfDesc(c).makesRune || !!(CARDS[c.key].ax && CARDS[c.key].ax.rfWorm); } catch(e){ return true; } };
const rfCanGive = (c, w) => c !== w && !c.wormFrom && CARDS[c.key] && !CARDS[c.key].unplayable && !rfMakes(c);
const rfChalkEl = (h, w) => h.hand.filter(y => y !== w && !y.rune && rfHasSlot(y) && !y.wormFrom && RUNE_ORDER.some(k => !rfFits(y, k) && (rfEpicOk() || RUNE_TYPES[k].rarity !== 'epic')));
const rfChalkOpts = (h, y, n) => { const R = rfRand(((h.rfSeed || 1) ^ Math.imul(y.id + 7, 0x9E3779B1) ^ (S.round * 977)) >>> 0), L = RUNE_ORDER.filter(k => !rfFits(y, k) && (rfEpicOk() || RUNE_TYPES[k].rarity !== 'epic'));
  for(let i = L.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L.slice(0, n); };
function rfCleanse1(u){ for(const k of HERO_DEBUFFS.map(([k]) => k).concat(typeof FOE_CLEANSE !== 'undefined' ? FOE_CLEANSE : [])){ if(u.status[k]){ delete u.status[k]; return void(PREVIEW || updateUnit(u)); } } if(typeof foeDrop === 'function') foeDrop(u, 1); if(!PREVIEW) updateUnit(u); }   // 10.12.: danach Bleed/Rust/Spotted (foecleanse.js)   // 10.12.: auch Gegner-Markierungen (FOE_CLEANSE)
const rfHealU = (u, n, from) => { if(!u || u.dead || !(n > 0)) return; const pa = S.actor; S.actor = from || null; heal(u, n); S.actor = pa; };
C3H.raphase = {delayed(h, f){ if(h && !h.dead){ if(f.heal) rfHealU(h, f.n, h); else gainBlock(h, f.n, true); } }};
const RFH = {
  pre0(h, c, s, d, target, recipient){
    const x = s.ax;
    if(x.rfInscribed) rfAddDmg(s, x.rfInscribed, h.hand.filter(y => y !== c && y.rune).length);
    if(x.rfHeart) rfAddDmg(s, x.rfHeart, rfDiffRunes(h));
  },
  need(h, s){
    const x = s.ax || {};
    if(x.rfWorm){ if(!living().some(u => u !== h)) return 'No other hero'; if(!h.hand.some(y => rfCanGive(y, null) && y.key !== 'ra_wormhole')) return 'No card to give'; }
    if(x.rfChalk && !rfChalkEl(h, null).length) return 'No card without a Rune';
    return '';
  },
  async post(h, c, s, d, K){
    const x = s.ax, rec = K.c3r || h, T = rfT(h);
    if(x.rfForge && c.rfForgedF !== S.fight){ c.rfForgedF = S.fight; rfForge(h, Array.isArray(S.playPick) ? S.playPick : [], x.rfForge, x.rfForgeN || 1); }
    if(x.rfChalk){
      const id = Array.isArray(S.playPick) ? S.playPick[0] : null, y = h.hand.find(z => z.id === id) || rfChalkEl(h, c)[0];
      if(y && !y.rune){ const o = rfChalkOpts(h, y, x.rfChoose || 1); const t = o.includes(S.playOpt) ? S.playOpt : o[0]; if(t){ y.rune = rfNewRune(t, true); if(!PREVIEW){ rwShowGem && 0; renderHand(); floatText(h, RUNE_TYPES[t].name, 'status-f'); } } }
    }
    if(x.rfWorm){
      const id = Array.isArray(S.playPick) ? S.playPick[0] : null, g = h.hand.find(z => z.id === id);
      if(g && rec !== h && !rec.dead && rec.hand.length < MAX_HAND && rfCanGive(g, c)){
        h.hand = h.hand.filter(z => z !== g); (h.vanished = h.vanished || []).push(g); g.wormFrom = h.id; rec.hand.push(g); rfFx(rec, 10);
        if(!PREVIEW){ renderHand(); updateUnit(rec); }
      } else if(!PREVIEW) floatText(h, 'No effect', 'status-f');
    }
    if(x.rfBp) applyStatus(h, 'raBlueprint', x.rfBp);
    if(x.rfBeacon) applyStatus(h, 'raBeacon', 1);
    const reps = Math.max(1, s.repeats || 1);                                   // Twinning: Nach-Effekte laufen je Wiederholung (Text steht unter "Twice:")
    for(let q = 0; q < reps; q++){
      if(x.rfWeak && K.c3t && !K.c3t.hero && !K.c3t.dead) applyStatus(K.c3t, 'weak', x.rfWeak);
      if(x.rfMark && K.c3t && !K.c3t.hero && !K.c3t.dead) applyStatus(K.c3t, 'mark', x.rfMark);
      if(x.rfPush && K.c3t && !K.c3t.hero && !K.c3t.dead) c3Push(K.c3t);
      if(x.rfPortal) rfPortalAdd(rec, x.rfPortal);
      if(x.rfPortalAll) living().forEach(u => rfPortalAdd(u, x.rfPortalAll));
      if(x.rfFewest) rfPortalAdd(rfFewest(), x.rfFewest);
      if(x.rfAnchor) living().forEach(u => { if(portalOf(u) > 0){ if(s.rfMend) rfHealU(u, rfSc(x.rfAnchor, s.rfCF), h); else gainBlock(u, x.rfAnchor, true); } });
      if(x.rfMirror && rec !== h){ if(s.rfMend){ if(s.rfMendB) rfHealU(h, s.rfMendB, h); } else if(s.block) gainBlock(h, s.block, true); }
      if(x.rfPhase && s.block + (s.heal || 0) >= 0){ (S.pendingFx = S.pendingFx || []).push({kind:'c3raphase', round:S.round + 1, h:rec.id, n:s.rfMend ? rfSc(x.rfPhase, s.rfCF) : x.rfPhase, ...(s.rfMend ? {heal:1} : {})}); }
      if(x.rfBreach && s.rfShelter){ for(const u of living()){ if(u === h || portalOf(u) <= 0 || rec.dead) continue; gainBlock(rec, rfSc(x.rfBreach, s.rfCF || 1), true); rfLose(u); rfFx(u, 4); } }   // Shelter: jeder Portal-Held gibt dem Ziel Block statt Schaden
      else if(x.rfBreach){ const t = K.c3t && !K.c3t.hero && !K.c3t.dead ? K.c3t : null;
        for(const u of living()){ if(u === h || portalOf(u) <= 0 || !t || t.dead) continue; { const pa = S.actor; S.actor = u; try { dealDamage(t, x.rfBreach); } finally { S.actor = pa; } } rfLose(u); rfFx(u, 4); if(t.hp <= 0) killEnemy(t); else if(!PREVIEW) updateUnit(t); } }
      if(x.rfHorizon) living().forEach(u => { if(portalOf(u) > 0) applyStatus(u, 'raHorizon', 1); });
      if(x.rfCleanse) living().forEach(rfCleanse1);
      if(x.rfAllEnergy) living().forEach(u => c3Energy(u, x.rfAllEnergy));
      if(x.rfAllDraw) living().forEach(u => drawCards(u, x.rfAllDraw));
      if(x.rfDraw && c.rune) drawCards(h, x.rfDraw);
      if(x.rfPSdraw && K.rfM0 >= 3) drawCards(h, x.rfPSdraw);
      if(x.rfMomEn) gainMomentum(h, x.rfMomEn * (s.rfShelter ? living().length : (K.c3hits || []).length));      // Shelter: je Held, der Block erhaelt
      if(x.rfVector) gainMomentum(h, new Set([...T.types, d.type]).size);
    }
    if(!PREVIEW) updateUnit(h);
  },
};
C3H.rf = RFH;
/* Phase-Barrier-Marker: applyStatus mit 0 ist kein Effekt, der Block kommt ueber pendingFx */

/* Ziel-Override durch Runen (Breadth/Focus/Shelter/Mending) */
{ const _s = needsTarget; }

/* ---------- Auswahlfenster (Forge, Chalk Rune, Wormhole) ---------- */
{ const st = document.createElement('style'); st.textContent = `#rfPick{position:fixed;inset:0;z-index:70;background:rgba(10,6,20,.8);display:grid;place-items:center}#rfPick .rp-inner{background:#150f26;border:2px solid #7a4ae0;border-radius:14px;padding:16px 20px;max-width:92vw;text-align:center;box-shadow:0 0 30px #7a4ae066}#rfPick h3{margin:0 0 10px;color:#d8c0ff;font-family:Cinzel,serif}#rfPick .rp-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#rfPick .rp-row .card{cursor:pointer}#rfPick .rp-row .card.off{opacity:.35;cursor:not-allowed}#rfPick .rp-rune{width:150px;padding:10px;background:#201638;border:2px solid #7a4ae0;border-radius:10px;cursor:pointer;color:#eee}#rfPick .rp-rune:hover{background:#2c1e4a}#rfPick .rp-rune b{display:block;color:#c9a0ff;margin:4px 0}#rfPick .rp-rune span{font-size:12px;opacity:.9}.rnv{color:#c9a0ff}`; document.head.appendChild(st); }
function rfPickBox(title){ const box = document.createElement('div'); box.id = 'rfPick'; box.innerHTML = `<div class="rp-inner"><h3>${title}</h3><div class="rp-row"></div></div>`; $('#stage').appendChild(box); dismissable(box, deselect); return [box, box.querySelector('.rp-row')]; }
function rfRuneChoice(h, opts, title, done){
  if(typeof rfRuneChoice2 === 'function') return rfRuneChoice2(h, opts, title, done);   // Runenstein-Fenster (rune_stones.js)
  const [box, row] = rfPickBox(title);
  opts.forEach(k => { const t = RUNE_TYPES[k], b = document.createElement('div'); b.className = 'rp-rune'; b.innerHTML = `${runeSVG({type:k}, 34)}<b>${t.name}</b><span>${t.fx}</span>`; b.onclick = ev => { ev.stopPropagation(); box.remove(); done(k); }; row.appendChild(b); });
}
{ const _pd = playDispatch; playDispatch = function(a){
    const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card); let st = null; try { st = c && stats(c); } catch(e){}
    const x = st && st.ax; if(!x || x.c3 !== 'rf' || a.pick || a.rfDone) return _pd.apply(this, arguments);
    const go = o => _pd.call(this, {...a, rfDone:1, ...o});
    if(x.rfForge){ const n = x.rfForgeN || 1, picks = []; const step = i => { const opts = rfForgeOpts(h, (h.rfForgeN || 0) + i, x.rfForge);
        rfRuneChoice(h, opts, `${cardName(c)} – choose a Rune${n > 1 ? ` (${i + 1}/${n})` : ''}`, k => { picks.push(k); if(picks.length >= n) go({pick:picks}); else step(i + 1); }); }; return step(0); }
    if(x.rfChalk){ const el = rfChalkEl(h, c), [box, row] = rfPickBox(`${cardName(c)} – choose a card`);
      h.hand.filter(y => y !== c).forEach(y => { const e = makeCard(y); e.classList.add('mini'); if(!el.includes(y)) e.classList.add('off'); else e.onclick = ev => { ev.stopPropagation(); box.remove();
        if(x.rfChoose) rfRuneChoice(h, rfChalkOpts(h, y, x.rfChoose), 'Choose a Rune', k => go({pick:[y.id], opt:k})); else go({pick:[y.id]}); }; row.appendChild(e); }); return; }
    if(x.rfWorm){ const el = h.hand.filter(y => y !== c && rfCanGive(y, c)), [box, row] = rfPickBox(`${cardName(c)} – choose a card to give`);
      const others = living().filter(u => u !== h && u.hand.length < MAX_HAND);
      h.hand.filter(y => y !== c).forEach(y => { const e = makeCard(y); e.classList.add('mini'); if(!el.includes(y)) e.classList.add('off'); else e.onclick = ev => { ev.stopPropagation(); box.remove();
        const tg = a.target != null && others.some(u => u.id === a.target) ? a.target : (others.length === 1 ? others[0].id : null);
        if(tg != null) return go({pick:[y.id], target:tg});
        const [b2, r2] = rfPickBox('Give it to which hero?'); others.forEach(u => { const bt = document.createElement('button'); bt.className = 'op-btn'; bt.textContent = u.name; bt.onclick = e2 => { e2.stopPropagation(); b2.remove(); go({pick:[y.id], target:u.id}); }; r2.appendChild(bt); }); }; row.appendChild(e); }); return; }
    return _pd.apply(this, arguments); }; }

/* ---------- Passiv, Startdeck, Buddy, Gift ---------- */
{ const sp = SPECS.ranger.find(x => x.id === 'rift'), mom = sp.passive.slice(sp.passive.indexOf('<br>'));
  sp.desc = 'Reshapes his cards with Runes and opens Portals that relay Block, Healing, cards and Energy to his allies. Support or damage: the Runes decide.';
  sp.passiveName = 'Runecraft';
  sp.passive = 'Every card in the Rift Architect\'s deck has a Rune slot. Rune Forge starts every fight in his hand and forges a Rune: choose 1 of 3. Runes change what a card does.' + mom;
  const L = ['ar_loosearrow', 'ra_riftshot', 'ra_riftshot', 'ra_shardvolley', 'ra_shardfall', 'ar_crouch', 'ra_crystalward', 'ra_waystone', 'ra_measure', 'ra_runeforge'], miss = L.filter(k => !CARDS[k]);
  if(miss.length) console.warn('rift: Startdeck', miss.join(',')); else sp.starter = L; }
BUDDY_CLASS.rift = [{add:{blockAll:3}, label:'Crystal Lattice: ALL heroes gain 3 Block'}, {add:{allyDraw:1, block:3}, label:'Riftwalk: an ally draws 1, +3 Block'}];
Object.assign(CARDS.giftrift, {dmg:5, momentum:1, ...RF({rfFewest:1}), c3txt:T, c3kw:[kwP, kwM]}); delete CARDS.giftrift.runeScale;
CARDS.giftrift.c3 = true; CARDS.giftrift.char = 'ranger';
{ const _cd = cardDesc; cardDesc = function(c){ const o = _cd.apply(this, arguments); try { if(c && c.key === 'ra_wormhole') return o.replace('>Any hero<', '>Other hero<'); } catch(e){} return o; }; }   // Wormhole gibt nur an andere Helden
Object.assign(globalThis, {rfMakesBase, rfMakes, rfCanGive, rfChalkEl, rfChalkOpts, rfHealU});
}
