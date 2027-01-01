#!/usr/bin/env python3
"""Folgen der vier Events vom 01.01.2027 (Rechenprobe): Magpie-Gold, Paperwork-Energie, Portrait, Boss-HP, Waage, Nest, Bureau, Grenzfaelle.
usage: GAME=/tmp/x.html python3 tests/ev_0101_t.py [MBPWD]  (Teile laufen gleichzeitig)"""
import asyncio, os, sys
from playwright.async_api import async_playwright
JS = r"""async SEC => {
 try { return await (async () => {
 const R = window.__R = [], ok = (n, c, x) => R.push((c ? 'OK   ' : 'FEHLER ') + n + (c ? '' : ' -> ' + JSON.stringify(x))), W = ms => new Promise(r => setTimeout(r, ms)), idle = async () => { await W(420); for(let i = 0; i < 60; i++){ await W(50); if(!busy() && !Q.length) return; } };
 const P3 = ['knight', 'mage', 'assassin'], start = async (ids) => { resetRunState(); dispatch({t:'start', seed:21, roles:Object.fromEntries(ids.map(i => [i, 'host'])), party:ids, specs:{knight:'templar', mage:'elemental', assassin:'thief'}, mode:'solo'}); await idle(); if(S.phase === 'formation'){ dispatch({t:'formation', h:ids[0], order:ids.slice()}); await idle(); dispatch({t:'fready', h:ids[0]}); await idle(); } for(let i = 0; i < 40 && S.phase !== 'map'; i++){ dispatch({t:'biomego', h:ids[0]}); await W(150); if(S.phase === 'hero') break; } };
 const go = async (b, t, lv) => { S.phase = 'map'; S.biome = b; S.biomeIdx = lv; S.biomesSeen = ['forest', 'night', 'mountain', 'desert'].slice(0, lv + 1); S.room = lv * 10 + 4; S.mapOpts = ['event']; S.mapVote = {}; const all = [...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()]; S.eventsSeen = all.filter(x => x !== t); dispatch({t:'room', type:'event'}); await idle(); };
 const pickO = async (h, v) => { dispatch({t:'ev', op:'pick', h:h.id, v}); await idle(); }, act = async (h, o) => { dispatch({t:'ev', op:'ev01', h:h.id, ...o}); await idle(); };
 const H = () => heroList(), reset = () => H().forEach(h => { h.dead = false; h.hp = h.maxHp; h.gold = 200; h.status = {}; while(h.deck.length < 14) h.deck.push(newCard(h.deck[h.deck.length % 3].key)); });
 const fight = async kind => { S.phase = 'map'; await startFight(kind); await W(300); await idle(); };
 const win = async () => { S.enemies.forEach(e => e.dead = true); await victory(); await W(200); };
 await start(P3); let [a, b, c] = H();
  if(SEC === 'M'){
  reset(); a.gems = [evGem(3)]; await go('forest', 'magpie', 1); ok('Nest 55 je Held', S.event.mq.nest === 165, S.event.mq);
 const d0 = a.deck.length; await pickO(a, 'pick'); const ids = S.event.pend[a.id][0].ids.slice(); ok('3 Karten', ids.length === 3 && new Set(ids).size === 3, ids); dispatch({t:'ev', op:'citBack', h:a.id}); await idle(); ok('Zurueck', !S.event.picks[a.id] && a.deck.length === d0 && a.gold === 200, S.event); await pickO(a, 'pick'); ok('gleiche 3 Karten nach Zurueck', JSON.stringify(S.event.pend[a.id][0].ids) === JSON.stringify(ids), 0);
 const other = a.deck.find(x => !ids.includes(x.id)); await act(a, {card:other.id}); ok('fremde Karte abgelehnt', a.deck.length === d0, 0); await act(a, {card:ids[0]}); ok('Karte weg, +15 Gold', a.deck.length === d0 - 1 && a.gold === 215, [a.deck.length, a.gold]);
 const bh = b.hp; await pickO(b, 'rob'); ok('Rob 10% HP', b.hp === bh - Math.round(b.maxHp * .1), b.hp); await pickO(c, 'rob'); ok('Nest geteilt 82', b.gold === 282 && c.gold === 282, [b.gold, c.gold]); ok('Event vorbei', S.phase === 'map', S.phase);
 // ---- Magpie-Gold ueber 5 Kaempfe
 reset(); a.gems = [evGem(3)]; await go('forest', 'magpie', 1); await pickO(a, 'gem'); await act(a, {gem:a.gems[0].id}); ok('Gem weg', !a.gems.length && a.magpie && a.magpie.gold === 18 && a.magpie.left === 5, a.magpie); await pickO(b, 'leave'); await pickO(c, 'leave');
 const pay = []; for(let i = 0; i < 6; i++){ await fight('normal'); const st = a.status.magpieGift || 0, g0 = a.gold; const b0 = b.gold; if(i === 2){ a.dead = true; a.hp = 0; } await win(); pay.push([st, i === 2 ? (a.gold - g0 >= 18 ? 18 : a.gold - g0) : a.gold - g0 - (b.gold - b0)]); H().forEach(h => h.hp = h.maxHp); }
 ok('Magpie 5x18 Gold, Zaehler 5..1', JSON.stringify(pay) === '[[5,18],[4,18],[3,18],[2,18],[1,18],[0,0]]', pay);
 } if(SEC === 'B'){
  reset(); await go('citadel', 'bureau', 2); await pickO(a, 'file'); await act(a, {card:a.deck[0].id}); const g1 = b.gold; await pickO(b, 'cosign'); ok('Cosign 40', b.gold === g1 + 40, b.gold - g1); const g2 = c.gold, n2 = c.deck.length; await pickO(c, 'refund'); ok('Refund', c.gold === g2 + Math.min(80, 3 * n2), c.gold - g2); ok('Paperwork 2 (3-1)', a.paper && a.paper.left === 2 && a.status.paperwork === 2 && !b.paper, a.paper);
 const en = []; for(let i = 0; i < 3; i++){ await fight('normal'); en.push([b.energy - a.energy - (b.status.x || 0), a.status.paperwork || 0]); await win(); reset(); } ok('Paperwork Energie', en[0][0] - en[2][0] === 1 && en[1][0] - en[2][0] === 1 && en[0][1] === 2 && en[1][1] === 1 && en[2][1] === 0, en);
 } if(SEC === 'P'){
  const bossHp = async pct => { reset(); S.gallery = pct ? {idx:S.biomeIdx, pct} : null; S.bossHp = 0; await fight('boss'); const e = S.enemies.find(x => x.boss) || S.enemies[0], r = [e.maxHp, e.status.royalGallery || 0, e.galNeg]; return r; };
 reset(); await go('night', 'portrait', 1); const m0 = a.maxHp; await pickO(a, 'sit'); const loss = Math.max(3, Math.round(m0 * .1)); ok('Sit -10%', a.maxHp === m0 - loss && a.hp <= a.maxHp && a.portrait.gain === 10, [a.maxHp, a.portrait]); await pickO(b, 'slash'); await pickO(c, 'slash'); ok('Galerie -10', S.gallery && S.gallery.pct === -10 && S.gallery.idx === 1, S.gallery);
 BIOMES.night.boss = BIOMES.night.boss || 'malgrath'; S.room = 19;
 const r1 = await bossHp(-10); ok('Galerie danach weg', !S.gallery, S.gallery); const ma = a.maxHp; await win(); ok('Portrait fertig +' + (loss + 10), a.maxHp === ma + loss + 10 && !a.portrait, [ma, a.maxHp]);
 const set = () => { S.biomeIdx = 1; S.room = 19; S.biome = 'night'; }, alle = []; for(const p of [0, -10, 5]){ set(); alle.push([...await bossHp(p), S.enemies[0].key || S.enemies[0].name]); } const [r0, q1, r2] = alle;
 ok('Boss-HP -10/0/+5', Math.abs(q1[0] / r0[0] - .9) < .01 && Math.abs(r2[0] / r0[0] - 1.05) < .01 && q1[1] === 10 && q1[2] && r2[1] === 5, alle);
 ok('Tooltips', /10% less/.test(STATUS.royalGallery.tip(10, {galNeg:true})) && /\+5%/.test(STATUS.royalGallery.tip(5, {})), 0); S.enemies = [];
 } if(SEC === 'W'){
  const put = async (L, goal) => { reset(); H().forEach(h => h.gems = []); await go('mountain', 'giantscales', 2); ok('Felsen 7', S.event.gs.boulder === 7, S.event.gs); S.event.gs.boulder = goal; for(const [h, v, rar] of L){ await pickO(h, v); if(v === 'card'){ let x = h.deck.find(q => CARDS[q.key].rarity === rar); if(!x){ x = newCard(Object.keys(CARDS).find(k => CARDS[k].rarity === rar && CARDS[k].type !== 'curse' && !CARDS[k].noRemove && !CARDS[k].punchCard)); h.deck.push(x); } await act(h, {card:x.id}); } } await idle(); };
 await put([[a, 'card', 'rare'], [b, 'purse'], [c, 'rest']], 5); ok('Waage genau: alle Rare-Gem', H().every(h => h.gems.length === 1 && h.gems[0].tier >= 3), H().map(h => h.gems.map(g => g.tier))); ok('Beutel 35', b.gold === 165, b.gold);
 await put([[a, 'card', 'rare'], [b, 'purse'], [c, 'rest']], 6); ok('Waage daneben: 10% fuer a und b', a.hp === a.maxHp - Math.round(a.maxHp * .1) && b.hp === b.maxHp - Math.round(b.maxHp * .1) && c.hp === c.maxHp && !a.gems.length, H().map(h => [h.hp, h.maxHp]));
 await put([[a, 'chip'], [b, 'chip'], [c, 'rest']], 2); ok('Nur chip: kein Ausgang', H().every(h => h.gems.length === (h === c ? 0 : 1)) && a.hp === a.maxHp - Math.round(a.maxHp * .15), H().map(h => [h.hp, h.gems.length]));
 } if(SEC === 'D'){
  reset(); a.deck = a.deck.slice(0, MIN_DECK); await go('night', 'portrait', 2); const off = EV2.portrait.opts(S.event)[0].off(a); ok('Deckgrenze sperrt', /more than/.test(off), off); await pickO(a, 'paint'); ok('gesperrt bleibt gesperrt', !S.event.picks[a.id], S.event.picks);
 a.magpie = {left:3, gold:8}; a.paper = {left:2}; S.gallery = {idx:2, pct:5}; await start(['knight']); ok('Neuer Run sauber', !H()[0].magpie && !H()[0].paper && !S.gallery, [H()[0].magpie, S.gallery]);
 await go('mountain', 'giantscales', 0); ok('Solo: Felsen 3, kein Beutel', S.event.gs.boulder === 3 && !EV2.giantscales.opts(S.event).some(o => o.id === 'purse'), 0); await pickO(H()[0], 'rest');
 await go('citadel', 'bureau', 0); ok('Solo: 2 Kaempfe, kein Mitunterschreiben', EV2.bureau.opts(S.event)[0].fx.includes('2 fights') && !EV2.bureau.opts(S.event).some(o => o.id === 'cosign'), 0);
 }
 return R; })(); } catch(x){ return [...window.__R, 'FEHLER Abbruch ' + x.stack.slice(0, 300) + ' Phase ' + S.phase + ' ' + JSON.stringify(S.event || 0).slice(0, 300)]; } }"""
async def m(sec):
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--num-raster-threads=1', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width':1280, 'height':720}); er = []
    pg.on('pageerror', lambda e: er.append(str(e)[:300])); pg.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' and 'ERR_' not in m.text else None)
    await pg.goto('file://' + os.environ['GAME'], timeout=90000); await pg.wait_for_function("typeof dispatch==='function'"); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=25")
    R = await pg.evaluate(JS, sec); print("\n".join(R), "\nFehler im Spiel:", er[:5], flush=True); print(sec, 'ALLES OK' if not er and all(x.startswith('OK') for x in R) else 'NICHT OK'); await b.close()
async def alle():
  await asyncio.gather(*[m(x) for x in (sys.argv[1] if len(sys.argv) > 1 else 'MBPWD')])
asyncio.run(alle())
