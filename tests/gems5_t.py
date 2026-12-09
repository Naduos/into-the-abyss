"""Tests 09.12.: Edelsteine Overture, Echo, Bulwark, Warding, Second Wind, Stoneskin (ev2/c30/gem_*.js).
Nutzung: GAME_URL=file:///tmp/x/game.html python3 tests/gems5_t.py  (Ergebnis /tmp/gems5/result.json)"""
import asyncio, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
J = {}
JS_PICK = """() => { const o = {}; for(const k of Object.keys(CARDS)){ const d = CARDS[k]; if(!d.rarity || d.custom || d.token || d.spec && d.spec !== 'templar' && d.spec !== 'celestial') continue;
  if(d.char !== 'knight' || (d.spec && d.spec !== 'templar')) continue; if(d.cost > 2 || d.unplayable) continue; (o[d.type] = o[d.type] || []).push(k); }
  return Object.fromEntries(Object.entries(o).map(([t, l]) => [t, l.slice(0, 40)])); }"""
JS_SOCK = """() => { const T = ['overturegem','echogem','bulwarkgem','wardinggem','secondwindgem','stoneskingem'], out = {}; const h = S.heroes.knight;
  const by = {}; for(const k of Object.keys(CARDS)){ const d = CARDS[k]; if(d.char === 'knight' && d.rarity && !d.token && !d.curse && (!d.spec || d.spec === 'templar')) (by[d.type] = by[d.type] || []).push(k); }
  for(const ty of Object.keys(by)){ const k = by[ty][0]; const c = {...newCard(k), gems:[]}; h.deck.push(c); for(const t of T){ out[ty + ':' + t] = canSocket(c, {type:t, tier:GEM_TYPES[t].minTier}) || 'ok'; } h.deck.pop(); }
  return out; }"""
JS_PL = """async () => {
  const h = S.heroes.knight, e = S.enemies[0], R = {};
  const mk = (key, gems, o = {}) => ({...newCard(key), gems:gems.map(([t, tier]) => ({type:t, tier})), ...o});
  const play = async (c, tgt) => { h.hand.push(c); const i = h.hand.indexOf(c); await playCard(h, i, tgt); };
  const keyOf = ty => Object.keys(CARDS).find(k => { const d = CARDS[k]; return d.char === 'knight' && d.rarity && !d.token && !d.curse && (!d.spec || d.spec === 'templar') && d.type === ty && d.cost <= 2 && !d.unplayable && !d.exhaust; }) || Object.keys(CARDS).find(k => { const d = CARDS[k]; return d.char === 'knight' && d.type === ty && !d.token && !d.unplayable; });
  const K = {attack:keyOf('attack'), skill:keyOf('skill'), block:keyOf('block'), buff:keyOf('buff')}; R.keys = K;
  const reset = () => { h.energy = 10; h.hp = h.maxHp; h.block = 0; h.status = {}; h.cardsTurn = 0; h.gmSk = 0; h.gmSwTurn = 0; h.gmEcho = {}; h.hand = h.hand.filter(x => false); e.hp = e.maxHp = 5000; e.status = {}; e.block = 0; S.gmWdUsed = 0; h.gmLow = false; };
  e.maxHp = 5000; for(const x of S.enemies.slice(1)){ x.hp = x.maxHp = 5000; }
  // Warding
  R.ward = [];
  for(const tier of [2, 3, 4, 5, 6]){ reset(); const c = mk(K.attack, [['wardinggem', tier]]); const b0 = stats({...c, gems:[]}).block || 0, sb = stats(c).block; const tx = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ');
    await play(c, e); R.ward.push({tier, ward:h.status.gmWard || 0, blockGem:sb - b0, block:h.block, tx}); }
  reset(); h.status.gmWard = 2; S.actor = e; const dummy = []; for(const k of ['poison', 'weak', 'vulnerable']) applyStatus(h, k, 2); S.actor = null;
  R.wardMulti = {left:h.status.gmWard || 0, poison:h.status.poison || 0, weak:h.status.weak || 0, vuln:h.status.vulnerable || 0};
  reset(); h.status.gmWard = 1; S.actor = h; applyStatus(h, 'weak', 1); S.actor = null; R.wardSelf = {ward:h.status.gmWard, weak:h.status.weak || 0};
  // Echo
  R.echo = [];
  for(const tier of [4, 5, 6]){ reset(); const c = mk(K.skill, [['echogem', tier], ['protection', 2]]); const base = stats({...c, gems:[]}).cost; await play(c, e);
    const k = h.hand.find(x => x.echoCopy); const sk = k ? stats(k) : null; const n1 = h.hand.filter(x => x.echoCopy).length;
    let second = null; if(k){ const i = h.hand.indexOf(k); const cd = cardDesc(k).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' '); await playCard(h, i, e); second = {copies:h.hand.filter(x => x.echoCopy).length, vanished:(h.vanished || []).includes(k), cd}; }
    const c2 = mk(K.skill, [['echogem', tier]], {id:c.id}); await play(c, e); const again = h.hand.filter(x => x.echoCopy).length;
    R.echo.push({tier, base, copy:!!k, copyCost:sk && sk.cost, copyGems:k ? k.gems.length : -1, exhaust:sk && sk.exhaust, n1, second, again}); }
  // Fading am Zugende
  reset(); { const c = mk(K.skill, [['echogem', 6]]); await play(c, e); const before = h.hand.filter(x => x.echoCopy).length; await finishHeroTurn(h); R.echoFade = {before, after:h.hand.filter(x => x.echoCopy).length}; }
  // Bulwark
  R.bulw = [];
  for(const tier of [3, 4, 5, 6]){ reset(); const c = mk(K.block, [['bulwarkgem', tier]]); await play(c); const st = h.status.gmBwk; h.block = 30; const b = h.block;
    plCounter(h); h.block = 0; S.round = 2; krTurnStart(h); S.round = 1; R.bulw.push({tier, st, kept:h.block, exp:Math.floor(b * st / 100), gone:h.status.gmBwk || 0}); }
  reset(); { const a = mk(K.block, [['bulwarkgem', 3]]), b2 = mk(K.block, [['bulwarkgem', 5]]); await play(a); await play(b2); h.block = 50; plCounter(h); h.block = 0; S.round = 2; krTurnStart(h); S.round = 1; R.bulwMulti = {kept:h.block, st:null}; }
  reset(); { h.status.pdbulwarkgem = 2; h.block = 40; plCounter(h); h.block = 0; S.round = 2; krTurnStart(h); S.round = 1; R.bulwDeck = {kept:h.block}; }
  // Second Wind
  R.sw = [];
  for(const [tier, hp, wr] of [[2, 49, 0], [3, 50, 0], [3, 40, 0], [4, 10, 0], [5, 10, 0], [6, 10, 0], [6, 51, 0]]){ reset(); h.maxHp = 100; h.hp = hp; const c = mk(K.attack, [['secondwindgem', tier]]); const c2 = mk(K.attack, [['secondwindgem', tier]]);
    await play(c, e); const a = h.hp; await play(c2, e); R.sw.push({tier, hp0:hp, healed:a - hp, second:h.hp - a}); }
  // Stoneskin
  R.skin = [];
  for(const tier of [4, 5, 6]){ reset(); const c = mk(K.attack, [['stoneskingem', tier]]); await play(c, e); const st = h.status.gmSkin; const hp0 = h.hp; const d = dealDamage(h, 20); R.skin.push({tier, st, dmg:d, exp:Math.round(20 * (1 - st / 100)), tx:cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ')}); }
  reset(); for(let i = 0; i < 4; i++) await play(mk(K.attack, [['stoneskingem', 6]]), e); R.skinCap = h.status.gmSkin;
  { const hp0 = h.hp; h.block = 0; const d = dealDamage(h, 100); R.skinCapDmg = d; }
  reset(); h.status.pdstoneskingem = 3; R.skinDeck = dealDamage(h, 100); h.hp = h.maxHp; S.round = 2; krTurnStart(h); S.round = 1; R.skinGone = h.status.gmSkin || 0;
  reset(); h.status.gmSkin = 50; h.status.pdstoneskingem = 3; R.skinBoth = dealDamage(h, 100);
  // Overture Kosten
  reset(); S.round = 1; { const c = mk(K.buff, [['overturegem', 5]]); h.hand.push(c); const base = stats({...c, gems:[]}).cost, now = stats(c).cost; S.round = 2; const later = stats(c).cost; S.round = 1;
    const c6 = mk(K.buff, [['overturegem', 6]]); h.hand.push(c6); R.ovCost = {base, t5:now, round2:later, t6:stats(c6).cost, tx:cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ')}; h.hand = []; }
  return R;
}"""
JS_DK = """async () => {
  const h = S.heroes.knight, m = S.heroes.mage, e = S.enemies[0], R = {};
  const mk = (key, gems, o = {}) => ({...newCard(key), gems:gems.map(([t, tier]) => ({type:t, tier})), ...o});
  const K = {attack:'heavystrike', skill:'battlerhythm', block:'braceyourself', buff:'retribaura'};
  const reset = () => { h.energy = 10; h.maxHp = 100; h.hp = 100; h.block = 0; h.status = {}; h.cardsTurn = 0; h.gmSk = 0; h.gmSwTurn = 0; h.gmEcho = {}; h.hand = []; e.hp = e.maxHp = 5000; e.status = {}; e.block = 0; S.gmWdUsed = 0; h.gmLow = false; };
  const base = h.deck.slice();
  const withDeck = async (gems, n, f) => { h.deck = base.slice(); for(let i = 0; i < n; i++){ const c = mk(gems[2], [[gems[0], 6]]); h.deck.push(c); } S.round = 1; krTurnStart(h); const r = await f(); h.deck = base.slice(); return r; };
  // Ward Deckeffekt 1/2/3 Kopien: die ersten n Debuffs abgewehrt
  R.wardDeck = [];
  for(const n of [1, 2, 3]){ reset(); R.wardDeck.push(await withDeck(['wardinggem', 6, K.attack], n, async () => { S.gmWdUsed = 0; S.actor = e; for(const k of ['poison', 'weak', 'vulnerable', 'burn']) applyStatus(h, k, 1); S.actor = null; return {n, pd:h.status.pdwardinggem, got:['poison', 'weak', 'vulnerable', 'burn'].filter(k => h.status[k]).length}; })); }
  // Echo Deckeffekt: erster Skill kostet n weniger
  R.echoDeck = [];
  for(const n of [0, 1, 2, 3]){ reset(); R.echoDeck.push(await withDeck(['echogem', 6, K.skill], n, async () => { const a = mk(K.skill, []), b = mk(K.skill, []); h.hand.push(a, b); const c1 = stats(a).cost, c2 = stats(b).cost, bs = stats(mk(K.skill, [])).cost; await playCard(h, h.hand.indexOf(a), e); return {n, base:bs, first:c1, second:stats(b).cost, afterFirst:stats(b).cost}; })); }
  // Overture Deckeffekt: Extrakarten
  R.ovDeck = [];
  for(const n of [0, 1, 2, 3]){ reset(); h.sgDrawBonus = 0; R.ovDeck.push(await withDeck(['overturegem', 6, K.buff], n, async () => ({n, bonus:h.sgDrawBonus || 0, pd:h.status.pdoverturegem || 0}))); }
  // Second Wind Deckeffekt
  R.swDeck = [];
  for(const n of [1, 2]){ reset(); R.swDeck.push(await withDeck(['secondwindgem', 6, K.attack], n, async () => { h.hp = 40; h.block = 0; dealDamage(h, 5); const a = h.block; dealDamage(h, 20); const b = h.block; h.block = 0; dealDamage(h, 5); return {n, atLow:a, afterFirst:b, third:h.block, hp:h.hp}; })); }
  // Second Wind Wrath (Celestial)
  { reset(); m.hp = m.maxHp; m.m2.wrath = 1; const c = mk('heavystrike', [['secondwindgem', 4]]); m.hand.push(c); m.energy = 10; e.maxHp = 100; e.hp = 90; const tx0 = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ');
    const hp0 = e.hp; await playCard(m, m.hand.indexOf(c), e); const d1 = hp0 - e.hp; const c1 = mk('heavystrike', [['secondwindgem', 4]]); m.hand.push(c1); e.hp = 40; const h1 = e.hp; await playCard(m, m.hand.indexOf(c1), e);
    R.swWrath = {tx0, dmgAt90:d1, dmgAt40:h1 - e.hp, mageHp:m.hp, base:stats({...c1, gems:[]}).dmg, wr:celWrathMul(m, 5)}; m.m2.wrath = 0; e.hp = e.maxHp = 5000; }
  // Vorschau Second Wind
  { reset(); h.hp = 20; const c = mk(K.attack, [['secondwindgem', 5]]); h.hand.push(c); let pv = null; try { pv = await simulatePlay('knight', c.id, e.id, 5); } catch(x){ pv = String(x); }
    R.swPrev = pv && pv[h.id] ? {hp:pv[h.id].hp, keys:Object.keys(pv[h.id])} : String(JSON.stringify(pv)).slice(0, 200); h.hand = []; }
  // Ward + Stoneskin im Vorschau-Lauf: Karte spielen darf Status nicht veraendern
  { reset(); const c = mk(K.attack, [['wardinggem', 5], ['stoneskingem', 5]]); h.hand.push(c); try { await simulatePlay('knight', c.id, e.id, 5); } catch(x){} R.prevLeak = {ward:h.status.gmWard || 0, skin:h.status.gmSkin || 0, uid:uid}; h.hand = []; }
  // Echo: Vorschau erzeugt keine Kopie / uid unveraendert
  { reset(); const c = mk(K.skill, [['echogem', 5]]); h.hand.push(c); const u0 = uid; try { await simulatePlay('knight', c.id, e.id, 5); } catch(x){} R.prevEcho = {copies:h.hand.filter(x => x.echoCopy).length, du:uid - u0}; h.hand = []; }
  // Kartentexte (Echo, Bulwark, Second Wind, Overture)
  R.txt = {}; for(const [k, key, g] of [['echo', K.skill, ['echogem', 5]], ['bulw', K.block, ['bulwarkgem', 4]], ['sw', K.attack, ['secondwindgem', 3]], ['ov', K.buff, ['overturegem', 6]]]){ const c = mk(key, [g]); h.hand.push(c); R.txt[k] = cardDesc(c).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' '); h.hand = []; }
  R.names = [['echogem', K.skill], ['wardinggem', K.attack], ['stoneskingem', K.attack], ['overturegem', K.buff], ['bulwarkgem', K.block], ['secondwindgem', K.attack]].map(([g, k]) => baseCardName(mk(k, [[g, GEM_TYPES[g].minTier]])));
  R.names2 = [baseCardName(mk(K.attack, [['wardinggem', 3], ['stoneskingem', 4]])), baseCardName(mk(K.attack, [['secondwindgem', 3], ['bloodpactgem', 3]]))];
  R.gloss = ['Overture', 'Echo', 'Bulwark (gem)', 'Ward', 'Second Wind', 'Stoneskin'].map(n => [n, GLOSS_STATUS.filter(g => g[1] === n).length]);
  R.glossIcons = GLOSS_STATUS.filter(g => ['Overture', 'Echo', 'Bulwark (gem)', 'Ward', 'Second Wind', 'Stoneskin'].includes(g[1])).map(g => [g[1], !!SVG[g[0]]]);
  R.pdIcons = ['overturegem', 'echogem', 'bulwarkgem', 'wardinggem', 'secondwindgem', 'stoneskingem'].map(k => [k, STATUS['pd' + k].icon, !!SVG[STATUS['pd' + k].icon], GEM_TYPES[k].color]);
  R.stIcons = ['gmWard', 'gmBwk', 'gmSkin'].map(k => [k, STATUS[k].icon, !!SVG[STATUS[k].icon]]);
  return R;
}"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['knight','mage'], seed=21, specs={'knight':'templar','mage':'celestial'})
        await pg.wait_for_timeout(500)
        J['sock'] = await pg.evaluate(JS_SOCK)
        J['errs0'] = list(errs)
        J['pl'] = await pg.evaluate(JS_PL)
        J['errs1'] = list(errs)
        J['dk'] = await pg.evaluate(JS_DK)
        J['errs2'] = list(errs)
        open('/tmp/gems5/result.json','w').write(json.dumps(J, indent=1))
        await b.close()
asyncio.run(main())
