"""Soulforger Spec-Gems: Wirkung im Kampf (Pakete, Temper-Doppelung, Gifts, Deckeffekte). GAME_URL=... python3 tests/sforge_gems_play.py > /tmp/soulforger/gems_play.txt"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
JS = """async () => {
  const sf = S.heroes.soulbinder, T = S.heroes.knight, out = [], ok = (n, c, x) => out.push([c ? 'ok  ' : 'FAIL', n, x === undefined ? '' : JSON.stringify(x)]);
  const G = (type, tier, fl) => ({id:'x' + Math.random(), type, tier, fleeting:!!fl});
  const V = {N:{}, U:{upgraded:true}, F:{foil:true}, FU:{upgraded:true, foil:true}};
  const reset = () => { for(const e of S.enemies){ e.maxHp = 99999; e.hp = 99999; e.dead = false; } S.phase = 'hero'; for(const h of heroList()){ h.sfPrep = []; h.sfGiftQ = []; h.block = 0; h.hand = []; h.energy = 10; h.sfUndG = null; for(const k of ['empower','thorns','gmWard','sfUndying']) delete h.status[k]; delete h.status.sfPrep; } };
  const play = async (key, gems, v) => { reset(); const c = {...newCard(key), ...(V[v || 'N']), gems}; sf.hand.push(c); S.active = sf.id;
    await dispatch({t:'play', h:sf.id, card:c.id, target:CARDS[key].allyTarget ? T.id : undefined, opt:'def'});
    for(let i = 0; i < 40 && busy(); i++) await sleep(50);
    const ent = []; for(const h of heroList()) for(const e of (h.sfPrep || [])) ent.push({h:h.id, due:e.due, t:!!(e.tempered || e.pkg.tempered), pkg:e.pkg}); return {ent, c}; };
  const topBlock = p => (p.block || 0);
  // ---- A: Quenching je Karte, Stufe, Variante: Block-Zuwachs und Temper-Flag
  const sockOk = (k, type) => { const c = {...newCard(k), gems:[]}; sf.deck.push(c); try { return canSocket(c, G(type, 6)) === ''; } finally { sf.deck.pop(); } };
  const Q = Object.keys(CARDS).filter(k => CARDS[k].sf).filter(k => sockOk(k, 'quenchgem'));
  let nA = 0, bad = [];
  for(const k of Q) for(const v of ['N', 'FU']){ const base = await play(k, [], v);
    for(const tier of [3, 4, 5, 6]){ const r = await play(k, [G('quenchgem', tier)], v); nA++;
      const want = 2 * (tier - 3);
      if(r.ent.length !== base.ent.length){ bad.push([k, v, tier, 'entries', r.ent.length, base.ent.length]); continue; }
      r.ent.forEach((e, i) => { const b = base.ent[i]; if(!e.t) bad.push([k, v, tier, 'notTempered']); if(topBlock(e.pkg) - topBlock(b.pkg) !== want) bad.push([k, v, tier, 'block', topBlock(e.pkg), topBlock(b.pkg), want]); }); } }
  ok('A Quenching ' + Q.length + ' Karten x N/FU x 4 Stufen (' + nA + ' Laeufe)', bad.length === 0, bad.slice(0, 6));
  // fleeting
  { const r = []; for(const tier of [3, 4, 5]){ const e = (await play('sf_ironinstinct', [G('quenchgem', tier, true)], 'N')).ent[0]; r.push(topBlock(e.pkg) - 6); } ok('A2 Quenching fleeting 2/4/8', JSON.stringify(r) === '[2,4,8]', r); }
  // ---- B: Temper nur einmal je Held und Runde (Quench + Gem-Karte)
  { reset(); await play('sf_quench', [], 'N'); const pq = T.sfPrep.slice(); const p1 = await play('sf_quench', [], 'N'); // 2. Quench-Karte auf Held? reset loescht -> nachbauen
    reset(); sf.hand.length = 0;
    const c1 = {...newCard('sf_quench'), gems:[]}, c2 = {...newCard('sf_anvilguard'), gems:[G('quenchgem', 4)]}; sf.hand.push(c1, c2); S.active = sf.id;
    for(const c of [c1, c2]){ await dispatch({t:'play', h:sf.id, card:c.id, target:T.id}); for(let i = 0; i < 40 && busy(); i++) await sleep(50); }
    S.sfSnap = {round:S.round, h:{}}; for(const h of heroList()) S.sfSnap.h[h.id] = {dmg:0, hits:0, attacks:0, maxHit:0, deb:false, hp:h.hp, maxHp:h.maxHp, pct:0, inDanger:false};
    T.sfPrep.forEach(e => e.due = S.round); const flat = T.sfPrep.map(e => topBlock(e.pkg)).reduce((a, b) => a + b, 0);
    const acc = sfResolveHero(T); ok('B Temper einmal: Summe ' + flat + ' -> ' + (acc && acc.block), acc && acc.block === Math.ceil(flat * 1.5), {flat, got:acc && acc.block, entries:T.sfPrep.length}); }
  // ---- C: Gilding, Gifts, Block bei Ankunft, Fassung
  const deliver = async (h) => { const q = (h.sfGiftQ || []).slice(); h.sfGiftQ = []; const res = []; for(const g of q){ const b0 = h.block; const c = sfDeliverGift(h.id, g.kind, g.v, g); res.push({kind:g.kind, v:g.v, base:g.base, blk:g.blk, got:h.block - b0, c}); } return res; };
  const due = () => { S.sfSnap = {round:S.round, h:{}}; for(const h of heroList()) S.sfSnap.h[h.id] = {dmg:0, hits:0, attacks:0, maxHit:0, deb:false, hp:h.hp, maxHp:h.maxHp, pct:0, inDanger:false}; for(const h of heroList()) (h.sfPrep || []).forEach(e => e.due = S.round); };
  const GK = Object.keys(CARDS).filter(k => CARDS[k].sf).filter(k => sockOk(k, 'gildgem') && k !== 'sf_undyingforge');
  let nC = 0, badC = [];
  for(const k of GK) for(const v of ['N', 'U', 'F', 'FU']) for(const tier of [4, 5, 6]){
    const r = await play(k, [G('gildgem', tier)], v); nC++; due();
    const want = 2 * (tier - 3); let any = 0;
    for(const h of heroList()){ if(h.dead) continue; sfResolveHero(h); }
    for(const h of heroList()){ const d = await deliver(h); for(const x of d){ any++; if(x.v !== 'T') badC.push([k, v, tier, 'notT', x.v]); if(x.got < want) badC.push([k, v, tier, 'block', x.got, want]);
      const s = stats(x.c), sT = stats({...x.c, sfBase:null}), sB = x.base ? stats({...x.c, sfv:x.base, sfBase:null, tempered:false}) : null;
      const cmp = (a, b, p) => { for(const q in b){ if(q === 'cost') continue; if(typeof a[q] === 'number' && typeof b[q] === 'number' && a[q] < b[q]) badC.push([k, v, tier, 'weaker ' + p + q, a[q], b[q]]); else if(a[q] && b[q] && typeof a[q] === 'object' && typeof b[q] === 'object' && !Array.isArray(a[q])) cmp(a[q], b[q], p + q + '.'); } };
      cmp(s, sT, 'T:'); if(sB) cmp(s, sB, 'base:'); } }
    if(!any) badC.push([k, v, tier, 'noGift']); }
  ok('C Gilding ' + GK.length + ' Karten x 4 Varianten x 3 Stufen (' + nC + ' Laeufe): Gift T, Block, nie schwaecher', badC.length === 0, badC.slice(0, 8));
  // FU-Beispiel: Gift of Power FU gilded gegen FU und T (Hauptwerte)
  { const r = await play('sf_giftofpower', [G('gildgem', 4)], 'FU'); due(); sfResolveHero(T); const d = await deliver(T); const c = d[0].c;
    const kx = o => JSON.stringify(stats(o).kx || stats(o).ax || {}); const sFU = stats({...c, sfv:'FU', sfBase:null}), sT = stats({...c, sfBase:null}), sG = stats(c);
    const flat = o => { const f = {}; const w = (x, p) => { for(const q in x){ if(typeof x[q] === 'number') f[p + q] = x[q]; else if(x[q] && typeof x[q] === 'object' && !Array.isArray(x[q])) w(x[q], p + q + '.'); } }; w(o, ''); return f; };
    ok('C2 Gift of Power FU gilded, Werte FU / T / gilded', true, {FU:flat(sFU), T:flat(sT), G:flat(sG), text:cardDesc(c).replace(/<[^>]+>/g, ' ')}); }
  // ---- D: Master of the Forge im Viererteam
  { const r = await play('sf_masteroftheforge', [G('gildgem', 6)], 'N'); due(); let n = 0, blk = 0, vs = {};
    for(const h of heroList()) sfResolveHero(h);
    for(const h of heroList()){ const d = await deliver(h); n += d.length; for(const x of d){ blk += x.got; vs[x.v] = (vs[x.v] || 0) + 1; } }
    ok('D Master of the Forge x4 Helden: ' + n + ' Gifts, Block ' + blk, n === 8 && vs.T === 8 && blk >= 48, {n, blk, vs}); }
  // ---- E: Undying Forge gilded
  { reset(); const c = {...newCard('sf_undyingforge'), gems:[G('gildgem', 6)]}; sf.hand.push(c); S.active = sf.id; await dispatch({t:'play', h:sf.id, card:c.id}); for(let i = 0; i < 40 && busy(); i++) await sleep(50);
    ok('E Undying gilded Flag', !!(sf.sfUndG && sf.sfUndG.blk === 6), sf.sfUndG);
    const res = []; for(let r = 0; r < 3; r++){ S.round++; T.sfPrep = []; sfPassivePost(sf, T, {inDanger:r === 1}); const e = T.sfPrep[0]; res.push(e && [e.pkg.gift, e.pkg.giftVar, e.pkg.giftBlk]); }
    ok('E2 Undying pro Runde T-Gift + Block', res.every(x => x && x[1] === 'T' && x[2] === 6), res); }
  // ---- F: Deckeffekte
  const deckGem = (type, n, tier) => { sf.deck = sf.deck.filter(c => !(c.gems || []).some(g => g.type === 'quenchgem' || g.type === 'gildgem')); for(let i = 0; i < n; i++) sf.deck.push({...newCard('sf_ironinstinct'), gems:[G(type, tier || 6)]}); };
  for(const n of [1, 2, 3, 4]){ deckGem('gildgem', n); reset(); S.round = 1; S.sfSnap = {round:1, h:{}}; heroList().forEach((h, i) => S.sfSnap.h[h.id] = {dmg:[10, 30, 5, 20][i % 4], hits:1, attacks:1, maxHit:10, deb:false, hp:h.hp, maxHp:h.maxHp, pct:0, inDanger:false});
    const g = []; { const _s = sfSnapTake, snap = S.sfSnap; sfSnapTake = () => (S.sfSnap = snap); try { await m2TeamTurnStart(); } finally { sfSnapTake = _s; } }
    for(const h of heroList()) for(const e of (h.sfPrep || [])) if(e.pkg.gift) g.push([h.id, e.pkg.gift, e.pkg.giftVar, e.due]);
    ok('F Gilding Deck ' + n + ' Kopien -> ' + g.length + ' Gifts (max 3), Bedrohung ' + heroList().map(h => h.id + ':' + (S.sfSnap && S.sfSnap.h[h.id] ? S.sfSnap.h[h.id].dmg : '-')).join(' '), g.length === Math.min(3, n) && g.every(x => x[1] === 'def' && x[2] === 'T' && x[3] === 2), g); }
  for(const n of [0, 1, 2, 3, 4]){ deckGem('quenchgem', n); reset(); S.round = 1; S.sfSnap = {round:1, h:{}}; heroList().forEach(h => S.sfSnap.h[h.id] = {dmg:0, hits:0, attacks:0, maxHit:0, deb:false, hp:h.hp, maxHp:h.maxHp, pct:0, inDanger:false});
    const b0 = {}; heroList().forEach(h => b0[h.id] = h.block); const t = sfPassiveTarget(); const _r = Math.random; sfPassive(); const got = t.block - b0[t.id];
    ok('F Quenching Deck ' + n + ' Kopien: Passiv-Block ' + got, true, {got, extra:sfPassiveExtra(sf)}); }
  deckGem('quenchgem', 0);
  ok('F3 Status-Symbole', !!(STATUS.pdquenchgem && STATUS.pdgildgem && SVG[STATUS.pdquenchgem.icon] && SVG[STATUS.pdgildgem.icon]), [STATUS.pdquenchgem.icon, STATUS.pdgildgem.icon]);
  return out; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, ['knight','mage','soulbinder','ranger'], 21, {'soulbinder':'soulforger'})
        R = await pg.evaluate(JS)
        for r in R: print(r[0], r[1], r[2][:600])
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
