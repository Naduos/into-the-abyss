// Soulforger-Rework: Vorschau-Definitionen (nur Laufzeit, kein Einbau). Wird von render.py per evaluate geladen.
// Variante-Index: 0 normal, 1 Upgrade, 2 Foil, 3 Foil+Upgrade
(() => {
const Q = c => ((c && isFoil(c)) ? 2 : 0) + ((c && c.upgraded) ? 1 : 0);
const N = (c, a) => { const v = a[Q(c)]; return v === a[0] ? `<b>${v}</b>` : `<b class="up">${v}</b>`; };
const T = (c, a) => a[Q(c)];
const U = t => `<b class="up">${t}</b>`;
const TM = (c, on) => on.includes(Q(c)) ? U('Tempered') + ' ' : '';          // "Tempered " in den Varianten aus `on`
const G = t => cnd(false, t);
const FAD = ['<b class="vanishkw">Fading Vanish</b>'];
const BL = t => `<b class="buffline">Until the end of the fight:</b> ${t}`;
const KWF = ['Soulcraft (Soulbinder)', 'Equipment', 'Temper'];
const pl = (n, w) => n === 1 ? w : w + 's';
const plN = (c, a, w) => `${N(c, a)} ${pl(a[Q(c)], w)}`;

// ---------- Tokens (generiert) ----------
const tv = (c, base, temp) => { const t = !!(c && c.tempered); const v = t ? temp : base; return t ? U(v) : `<b>${v}</b>`; };
const EQ = c => (c && c.tempered) ? 'Tempered Equipment.' : 'Equipment.';
const DUR = c => `Durability ${c && c.dur4 ? U(4) : '<b>3</b>'}.`;
const TOK = {
  spirit_ward:   {name:'Spirit Ward',   rarity:'common', token:true, noPool:true, cost:0, type:'block', selfOnly:true, c3kw:['Equipment','Temper','Fading'],
    c3txt:(s, x, b, c) => [EQ(c) + ' ' + `Gain ${tv(c, 5, 8)} Block.`, ...FAD]},
  spirit_armor:  {name:'Spirit Armor',  rarity:'common', token:true, noPool:true, cost:0, type:'block', selfOnly:true, c3kw:['Equipment','Temper','Fading'],
    c3txt:(s, x, b, c) => [EQ(c) + ' ' + `Gain ${tv(c, 4, 6)} Block at the start of each of the next 2 rounds.`, ...FAD]},
  spirit_weapon: {name:'Spirit Weapon', rarity:'common', token:true, noPool:true, cost:0, type:'skill', selfOnly:true, c3kw:['Equipment','Temper','Fading'],
    c3txt:(s, x, b, c) => [EQ(c) + ' ' + `Your next 2 Attacks deal ${tv(c, 3, 5)} additional damage.`, ...FAD]},
  spirit_banner: {name:'Spirit Banner', rarity:'uncommon', token:true, noPool:true, cost:0, type:'block', selfOnly:true, c3kw:['Equipment','Temper','Fading','Taunt'],
    c3txt:(s, x, b, c) => [EQ(c) + ' ' + `Gain ${tv(c, 8, 12)} Block. Taunt.`, ...FAD]},
  spirit_boots:  {name:'Spirit Boots',  rarity:'common', token:true, noPool:true, cost:0, type:'skill', selfOnly:true, c3kw:['Equipment','Fading'],
    c3txt:(s, x, b, c) => [EQ({}) + ' ' + 'Gain <b>1</b> Energy at the start of the next round.', ...FAD]},
  spirit_helmet: {name:'Spirit Helmet', rarity:'common', token:true, noPool:true, cost:0, type:'skill', selfOnly:true, c3kw:['Equipment','Temper','Fading'],
    c3txt:(s, x, b, c) => [EQ(c) + ' ' + `Reduce the next incoming attack's damage by ${tv(c, 4, 6)}.`, ...FAD]},
  eternal_shield:{name:'Eternal Shield', rarity:'legendary', token:true, noPool:true, cost:0, type:'block', selfOnly:true, c3kw:['Equipment','Durability'],
    c3txt:(s, x, b, c) => [EQ({}) + ' ' + 'Gain <b>8</b> Block.', DUR(c)]},
  eternal_armor: {name:'Eternal Armor', rarity:'legendary', token:true, noPool:true, cost:0, type:'block', selfOnly:true, c3kw:['Equipment','Durability','Thorns'],
    c3txt:(s, x, b, c) => [EQ({}) + ' ' + 'Gain <b>4</b> Block. Gain <b>1</b> Thorns this round.', DUR(c)]},
  eternal_blade: {name:'Eternal Blade', rarity:'legendary', token:true, noPool:true, cost:0, type:'skill', selfOnly:true, c3kw:['Equipment','Durability'],
    c3txt:(s, x, b, c) => [EQ({}) + ' ' + 'Your next Attack deals <b>6</b> additional damage.', DUR(c)]},
};

// ---------- Allgemeine Soulbinder-Karten ----------
const GEN = {
  sb_soulstrike: {name:'Soul Strike', rarity:'common', basic:true, cost:1, type:'attack', dmg:6, up:{dmg:3}, upText:'9 damage'},
  sb_spiritguard:{name:'Spirit Guard', rarity:'common', basic:true, cost:1, type:'block', block:6, selfOnly:true, up:{block:3}, upText:'9 Block'},
  sb_soulrend:   {name:'Soul Rend', rarity:'uncommon', cost:2, type:'attack', dmg:12, up:{dmg:4}, upText:'16 damage'},
  sb_kinward:    {name:'Kindred Ward', rarity:'uncommon', cost:2, type:'block', allyTarget:true, c3kw:[],
    c3txt:(s, x, b, c) => [`The target hero gains ${N(c, [10, 13, 15, 20])} Block.`], up:{}, upText:'13 Block'},
};

// ---------- Soulforger-Pool ----------
const SF = {
// ===== COMMON =====
  sf_wardforge:  {name:'Ward Forging', rarity:'common', cost:1, type:'skill', allyTarget:true, b:'G', c3kw:KWF, up:{}, upText:'5 Block',
    c3txt:(s, x, b, c) => ['Forge a Spirit Ward for the target hero.', `Gain ${N(c, [3, 5, 5, 8])} Block.`]},
  sf_holdline:   {name:'Hold the Line', rarity:'common', cost:2, type:'block', selfOnly:true, block:11, taunt:true, b:'G', up:{block:3}, upText:'14 Block'},
  sf_shoulder:   {name:'Shoulder to Shoulder', rarity:'common', cost:1, type:'block', allyTarget:true, sfAlly:true, b:'G', up:{}, upText:'6 Block each',
    c3txt:(s, x, b, c) => [`Gain ${N(c, [4, 6, 6, 9])} Block.`, `The target hero gains ${N(c, [4, 6, 6, 9])} Block.`]},
  sf_anvilbrace: {name:'Anvil Brace', rarity:'common', cost:1, type:'block', selfOnly:true, block:6, b:'G', up:{block:2}, upText:'8 Block',
    c3txt:(s, x, b, c) => [G(`If another hero has Block: gain ${N(c, [3, 3, 5, 5])} more Block.`)]},
  sf_rimstrike:  {name:'Rim Strike', rarity:'common', cost:1, type:'attack', dmg:5, b:'G', up:{dmg:2}, upText:'7 damage',
    c3txt:(s, x, b, c) => [G(`If you have 10 or more Block: deal ${N(c, [5, 6, 8, 9])} more damage.`)]},
  sf_bracefor:   {name:'Brace for Impact', rarity:'common', cost:1, type:'block', allyTarget:true, b:'G', up:{}, upText:'8 Block',
    c3txt:(s, x, b, c) => [`The target hero gains ${N(c, [6, 8, 9, 12])} Block.`, G(`If the target is below 50% HP: ${N(c, [3, 4, 5, 6])} more Block.`)]},
  sf_hotiron:    {name:'Hot Iron', rarity:'common', cost:1, type:'attack', dmg:6, b:'S', c3kw:KWF, up:{dmg:3}, upText:'9 damage',
    c3txt:() => ['The next Equipment you forge this round is Tempered.']},
  sf_honededge:  {name:'Honed Edge', rarity:'common', cost:1, type:'skill', allyTarget:true, b:'S', c3kw:KWF, up:{}, upText:'Tempered Weapon',
    c3txt:(s, x, b, c) => [`Forge a ${TM(c, [1, 3])}Spirit Weapon for the target hero.`, `The target hero draws ${plN(c, [1, 1, 2, 2], 'card')}.`]},
  sf_platefit:   {name:'Plate Fitting', rarity:'common', cost:1, type:'skill', allyTarget:true, b:'S', c3kw:KWF, up:{}, upText:'Draw 1 card',
    c3txt:(s, x, b, c) => [Q(c) >= 2 ? `Forge a Spirit Armor (${U(6)} Block per round) for the target hero.` : 'Forge a Spirit Armor for the target hero.',
      ...(c && c.upgraded ? [`${U('Draw 1 card.')}`] : []), G('If the target has no Block: Temper the Spirit Armor.')]},
  sf_helmsmith:  {name:'Helmsmith', rarity:'common', cost:1, type:'skill', allyTarget:true, b:'S', c3kw:KWF, up:{}, upText:'Tempered Helmet',
    c3txt:(s, x, b, c) => [`Forge a ${TM(c, [1, 3])}Spirit Helmet for the target hero.`, `Draw ${plN(c, [1, 1, 2, 2], 'card')}.`]},
  sf_scraphaul:  {name:'Scrap Haul', rarity:'common', cost:1, type:'skill', allyTarget:true, b:'S', c3kw:['Salvage', 'Equipment'], up:{}, upText:'Draw 3',
    c3txt:(s, x, b, c) => ["Salvage 1 Equipment in the target hero's hand.", `Draw ${N(c, [2, 3, 2, 3])} cards.`, ...(Q(c) >= 2 ? [`The target hero draws ${plN(c, [0, 0, 1, 2], 'card')}.`] : [])]},
// ===== UNCOMMON =====
  raise_banner:  {name:'Raise the Banner', rarity:'uncommon', cost:2, type:'skill', allyTarget:true, b:'G', c3kw:KWF, up:{cost:-1}, upText:'Costs 1',
    c3txt:(s, x, b, c) => [`Forge a ${TM(c, [2, 3])}Spirit Banner for the target hero.`]},
  sf_anviloath:  {name:'Anvil Oath', rarity:'uncommon', cost:2, type:'block', selfOnly:true, block:9, b:'G', up:{block:3}, upText:'12 Block, 4',
    c3txt:(s, x, b, c) => [`ALL other heroes gain ${N(c, [3, 4, 5, 6])} Block.`]},
  sf_bulwarkslam:{name:'Bulwark Slam', rarity:'uncommon', cost:1, type:'attack', b:'G', up:{cost:-1}, upText:'Costs 0',
    c3txt:(s, x, b, c) => [Q(c) >= 2 ? `Deal ${U(4)} damage plus damage equal to your Block.` : 'Deal damage equal to your Block.']},
  sf_challenge:  {name:'Open Challenge', rarity:'uncommon', cost:1, type:'skill', selfOnly:true, b:'G', c3kw:['Taunt', 'Weak'], up:{}, upText:'Weak 2',
    c3txt:(s, x, b, c) => ['Taunt.', `Apply ${N(c, [1, 2, 2, 3])} Weak to ALL enemies.`]},
  sf_shieldecho: {name:'Shield Echo', rarity:'uncommon', cost:1, type:'block', allyTarget:true, sfAlly:true, b:'G', up:{}, upText:'Max 14',
    c3txt:(s, x, b, c) => [`The target hero gains Block equal to your Block, max ${N(c, [10, 14, 15, 21])}.`]},
  sf_swiftboots: {name:'Swift Boots', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, b:'S', c3kw:KWF, up:{}, upText:'Draw 2',
    c3txt:(s, x, b, c) => ['Forge Spirit Boots for the target hero.', `Draw ${plN(c, [1, 2, 1, 2], 'card')}.`, ...(Q(c) >= 2 ? [`${U('The target hero draws 1 card.')}`] : [])]},
  sf_reforge:    {name:'Reforge', rarity:'uncommon', cost:0, type:'skill', allyTarget:true, b:'S', c3kw:['Salvage', ...KWF], up:{}, upText:'Tempered',
    c3txt:(s, x, b, c) => ["Salvage 1 Equipment in the target hero's hand.", `Choose and forge a ${TM(c, [1, 3])}Spirit Ward, Armor, Weapon or Helmet for the target hero.`, ...(Q(c) >= 2 ? [U('Draw 1 card.')] : [])]},
  sf_meltdown:   {name:'Melt Down', rarity:'uncommon', cost:0, type:'skill', allyTarget:true, b:'S', c3kw:['Salvage', 'Equipment'], up:{}, upText:'9 Block',
    c3txt:(s, x, b, c) => ["Salvage 1 Equipment in the target hero's hand.", `The target hero gains ${N(c, [6, 9, 9, 14])} Block.`]},
  sf_hardened:   {name:'Hardened Steel', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, b:'S', c3kw:['Equipment', 'Durability'], up:{cost:-1}, upText:'Costs 0',
    c3txt:(s, x, b, c) => [`The newest Equipment you forged in the target hero's hand gains Durability ${N(c, [2, 2, 3, 3])}.`]},
  sf_qualitycheck:{name:'Quality Check', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, b:'S', c3kw:['Equipment', 'Temper'], up:{cost:-1}, upText:'Costs 0',
    c3txt:(s, x, b, c) => ["Temper up to 2 Equipment in the target hero's hand.", `Draw ${plN(c, [1, 1, 2, 2], 'card')}.`]},
  sf_sparkfall:  {name:'Sparkfall Hammer', rarity:'uncommon', cost:2, type:'attack', dmg:10, b:'S', c3kw:['Equipment'], up:{dmg:3}, upText:'13 damage, 4 Block',
    c3txt:(s, x, b, c) => [`Each hero holding Equipment you forged gains ${N(c, [3, 4, 5, 6])} Block.`]},
// ===== RARE =====
  /* Hinweis: Footer immer "Any hero"; Soul Interception lehnt Selbstziel ab (C3H.sfk.badTarget, Toast) */
  soul_interception:{name:'Soul Interception', rarity:'rare', cost:2, type:'block', allyTarget:true, sfAlly:true, b:'G', up:{}, upText:'13 Block',
    c3txt:(s, x, b, c) => [`Gain ${N(c, [10, 13, 15, 20])} Block.`, 'Redirect the next single-target attack against the target hero to yourself.']},
  emergency_forge:{name:'Emergency Forge', rarity:'rare', cost:1, type:'skill', allyTarget:true, b:'G', c3kw:KWF, up:{cost:-1}, upText:'Costs 0',
    c3txt:(s, x, b, c) => ['Forge a Spirit Ward for the target hero.', ...(Q(c) >= 2 ? [`The Spirit Ward grants ${U(8)} Block.`] : []), G('If the target is below 25% HP: Temper the Spirit Ward.')]},
  sf_soulrampart:{name:'Soul Rampart', rarity:'rare', cost:2, type:'block', selfOnly:true, b:'G', up:{}, upText:'7 Block',
    c3txt:(s, x, b, c) => [`Gain ${N(c, [5, 7, 8, 11])} Block.`, "Gain Block equal to the other heroes' total Block, max <b>20</b>."]},
  sf_soulaegis:  {name:'Soul Aegis', rarity:'rare', cost:1, type:'skill', allyTarget:true, sfAlly:true, b:'G', c3kw:['Damage Reduction'], up:{}, upText:'40%',
    c3txt:(s, x, b, c) => [`The target hero takes ${N(c, [30, 40, 45, 60])}% less damage this round.`, `Gain ${N(c, [5, 5, 8, 8])} Block.`]},
  sf_ironretort: {name:'Iron Retort', rarity:'rare', cost:1, type:'buff', b:'G', up:{}, upText:'6 damage',
    c3txt:(s, x, b, c) => [BL(`Whenever an enemy attack hits you, deal ${N(c, [4, 6, 6, 9])} damage to the attacker.`)]},
  master_smith:  {name:'Master Smith', rarity:'rare', cost:2, type:'skill', allyTarget:true, b:'S', c3kw:KWF, up:{cost:-1}, upText:'Costs 1',
    c3txt:(s, x, b, c) => ['Forge a Tempered Spirit Armor for the target hero.', ...(Q(c) >= 2 ? [`The Spirit Armor grants ${U(6)} Block per round before Temper.`] : [])]},
  personal_commission:{name:'Personal Commission', rarity:'rare', cost:2, type:'skill', allyTarget:true, b:'S', c3kw:KWF, up:{cost:-1}, upText:'Costs 1',
    c3txt:(s, x, b, c) => ["Forge the target hero's Tailored Gift and a Spirit Ward.", ...(Q(c) >= 2 ? [U('Temper the Spirit Ward.')] : [])]},
  sf_reinforced: {name:'Reinforced Armor', rarity:'rare', cost:2, type:'skill', allyTarget:true, b:'S', c3kw:[...KWF, 'Durability'], up:{}, upText:'Tempered',
    c3txt:(s, x, b, c) => [`Forge a ${TM(c, [1, 3])}Spirit Armor with Durability ${N(c, [2, 2, 3, 3])} for the target hero.`]},
  sf_shatteredguard:{name:'Shattered Guard', rarity:'rare', cost:1, type:'buff', b:'S', c3kw:['Equipment', 'Durability'], up:{}, upText:'8 Block',
    c3txt:(s, x, b, c) => [BL(`Whenever Equipment you forged breaks, ALL heroes gain ${N(c, [6, 8, 9, 12])} Block.`)]},
  sf_lastingcraft:{name:'Lasting Craft', rarity:'rare', cost:2, type:'skill', allyTarget:true, b:'S', c3kw:[...KWF, 'Durability'], up:{}, upText:'+8 Block',
    c3txt:(s, x, b, c) => [`Forge a Spirit Ward with Durability ${N(c, [2, 2, 3, 3])} for the target hero.`, `Its first use grants ${N(c, [5, 8, 5, 8])} more Block.`]},
  sf_reclamation:{name:'Reclamation', rarity:'rare', cost:1, type:'skill', allyTarget:true, b:'S', c3kw:['Salvage', ...KWF], up:{cost:-1}, upText:'Costs 0',
    c3txt:(s, x, b, c) => ["Salvage 2 Equipment in your team's hands.", 'Choose and forge a Tempered Equipment for the target hero.', ...(Q(c) >= 2 ? [U('The target hero draws 1 card.')] : [])]},
// ===== EPIC =====
  full_equipment:{name:'Full Equipment', rarity:'epic', cost:3, type:'skill', allyTarget:true, b:'S', c3kw:KWF, up:{cost:-1}, upText:'Costs 2',
    c3txt:(s, x, b, c) => ['Forge a Spirit Armor, Spirit Weapon and Spirit Ward for the target hero.', ...(Q(c) >= 2 ? [U('All three are Tempered.')] : [])]},
  recycling_forge:{name:'Recycling Forge', rarity:'epic', cost:2, type:'buff', b:'S', c3kw:['Salvage', ...KWF], up:{cost:-1}, upText:'Costs 1',
    c3txt:(s, x, b, c) => [BL(`At round end, Salvage up to ${N(c, [1, 1, 2, 2])} unused Equipment. Forge a Spirit Ward per item at the start of the next round.`)]},
  sf_finalstrike:{name:'Final Strike', rarity:'epic', cost:2, type:'buff', b:'S', c3kw:['Equipment', 'Durability'], up:{}, upText:'16 damage',
    c3txt:(s, x, b, c) => [BL(`Whenever Equipment you forged breaks, deal ${N(c, [12, 16, 18, 24])} damage to ALL enemies.`)]},
  sf_phoenixforge:{name:'Phoenix Forge', rarity:'epic', cost:2, type:'skill', b:'S', exhaust:true, c3kw:['Equipment', 'Temper', 'Durability'], up:{}, upText:'Up to 3',
    c3txt:(s, x, b, c) => [`Return up to ${N(c, [2, 3, 2, 3])} Equipment without Durability used this round to their owners' hands.`, ...(Q(c) >= 2 ? [U('They are Tempered.')] : [])]},
  sf_armory:     {name:'Armory', rarity:'epic', cost:3, type:'skill', b:'S', c3kw:KWF, up:{}, upText:'Tempered',
    c3txt:(s, x, b, c) => [`Forge a ${TM(c, [1, 3])}Spirit Ward for each hero.`, ...(Q(c) >= 2 ? [`The Spirit Wards grant ${U(8)} Block.`] : [])]},
  sf_soulbastion:{name:'Soul Bastion', rarity:'epic', cost:3, type:'block', selfOnly:true, block:20, taunt:true, b:'G', up:{block:5}, upText:'25 Block, 10',
    c3txt:(s, x, b, c) => [`At the start of the next round: gain ${N(c, [8, 10, 12, 15])} Block.`]},
  sf_shieldquake:{name:'Shieldquake', rarity:'epic', cost:2, type:'attack', aoe:true, b:'G', up:{}, upText:'75%',
    c3txt:(s, x, b, c) => [`Deal damage equal to ${N(c, [50, 75, 75, 100])}% of your Block to ALL enemies.`]},
  sf_bulwarkpact:{name:'Bulwark Pact', rarity:'epic', cost:2, type:'buff', b:'G', up:{}, upText:'4 Block',
    c3txt:(s, x, b, c) => [BL(`Whenever another hero plays a Block card, gain ${N(c, [3, 4, 5, 6])} Block.`)]},
  sf_sanctuary:  {name:'Sanctuary', rarity:'epic', cost:2, type:'block', b:'G', up:{}, upText:'9 Block',
    c3txt:(s, x, b, c) => [`ALL heroes gain ${N(c, [7, 9, 11, 14])} Block.`, G(`Heroes below 50% HP gain ${N(c, [4, 4, 6, 6])} more.`)]},
  sf_titansvow:  {name:"Titan's Vow", rarity:'epic', cost:2, type:'buff', b:'G', c3kw:['Taunt'], up:{cost:-1}, upText:'Costs 1',
    c3txt:(s, x, b, c) => [BL(`Your Taunt also works outside the front slot. At the start of each round, gain ${N(c, [3, 3, 5, 5])} Block.`)]},
// ===== LEGENDARY =====
  guardian_of_souls:{name:'Guardian of Souls', rarity:'legendary', cost:3, type:'buff', b:'G', up:{}, upText:'10 damage',
    c3txt:(s, x, b, c) => [BL(`The first time another hero would take unblocked attack damage each round, redirect up to ${N(c, [8, 10, 12, 15])} of that damage to yourself.`)]},
  sf_soulsanctum:{name:'Soul Sanctum', rarity:'legendary', cost:3, type:'block', exhaust:true, b:'G', up:{}, upText:'13 Block',
    c3txt:(s, x, b, c) => [`ALL heroes gain ${N(c, [10, 13, 15, 20])} Block.`, 'This round, redirect the first single-target attack against each other hero to yourself.']},
  sf_unbrokenvigil:{name:'Unbroken Vigil', rarity:'legendary', cost:3, type:'block', selfOnly:true, block:15, taunt:true, exhaust:true, b:'G', up:{block:5}, upText:'20 Block',
    c3txt:() => ["Until the next round, you can't drop below 1 HP."]},
  legendary_forge:{name:'Legendary Forge', rarity:'legendary', cost:3, type:'buff', b:'S', c3kw:KWF, up:{cost:-1}, upText:'Costs 2',
    c3txt:(s, x, b, c) => [BL(Q(c) >= 2 ? `The first ${U(2)} Equipment you forge each round are automatically Tempered.` : 'The first Equipment you forge each round is automatically Tempered.')]},
  enduring_forge:{name:'Enduring Forge', rarity:'legendary', cost:3, type:'skill', allyTarget:true, exhaust:true, b:'S', c3kw:[...KWF, 'Durability'], up:{cost:-1}, upText:'Costs 2',
    c3txt:(s, x, b, c) => [Q(c) >= 2 ? `Choose and forge an Eternal Equipment with Durability ${U(4)} for the target hero.` : 'Choose and forge an Eternal Equipment for the target hero.', 'Once per fight.']},
  sf_heartforge: {name:'Heart of the Forge', rarity:'legendary', cost:3, type:'buff', b:'S', c3kw:KWF, up:{cost:-1}, upText:'Costs 2',
    c3txt:(s, x, b, c) => [BL(`Whenever a hero plays Equipment you forged for the first time, the hero draws 1 card${Q(c) >= 2 ? ` and gains ${U(3)} Block` : ''}. Max 1 per hero per round.`)]},
  sf_colossus:   {name:'Colossus of the Forge', rarity:'legendary', cost:3, type:'attack', dmg:16, block:16, exhaust:true, b:'GS', c3kw:KWF, up:{dmg:4, block:4}, upText:'20 damage, 20 Block',
    c3txt:() => ['Forge a Spirit Weapon for each other hero.']},
};
window.SFR = {TOK, GEN, SF};
})();
