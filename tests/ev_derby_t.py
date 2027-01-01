#!/usr/bin/env python3
"""Rechenprobe The Scarab Derby: Wetten, Gem-Wette, Fuettern, Sperren, Zurueck, Absage, Chancen, solo 3 Kaefer.
usage: GAME=/tmp/x.html python3 tests/ev_derby_t.py"""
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
  const act2 = async (h, o) => { dispatch({t:'ev', op:'dby', h:h.id, ...o}); await idle(); }, back = async h => { dispatch({t:'ev', op:'citBack', h:h.id}); await idle(); }, O = (h, id) => { const o = EV2.derby.opts(S.event).find(x => x.id === id); return o.off ? o.off(h) : ''; };
 window.evHit = 0;
 if(SEC === 'W'){
  reset(); a.gems = [evGem(3)]; b.gems = [evGem(3)]; await go('desert', 'derby', 2); ok('Event da, 4 Kaefer', S.event && S.event.type === 'derby' && S.event.db.lanes.length === 4, S.event);
  await pickO(a, 'gold'); ok('noch nicht bezahlt', a.gold === 200, a.gold); await back(a); ok('Zurueck kostenlos', !S.event.picks[a.id] && a.gold === 200, 0); await pickO(a, 'gold'); await act2(a, {k:'quatsch'}); ok('falscher Kaefer abgelehnt', a.gold === 200, a.gold); await act2(a, {k:'ruby'}); ok('Wette 40 Gold', a.gold === 160 && S.event.db.bets[0].k === 'ruby', a.gold);
  const n = c.deck.length, hp0 = c.hp; await pickO(c, 'feed'); await act2(c, {k:'amber'}); ok('ohne Karte kein Fuettern', !S.event.db.full.length, S.event.db); await act2(c, {card:c.deck[0].id}); ok('Karte noch im Deck', c.deck.length === n, 0); await back(c); ok('Zurueck zur Kartenwahl', S.event.pend[c.id][0].dby === 'feed' && !S.event.pend[c.id][0].card, S.event.pend); await act2(c, {card:c.deck[0].id}); await act2(c, {k:'ruby'}); ok('Kaefer mit Wette nicht fuettern', !S.event.db.full.length && c.deck.length === n, 0); await act2(c, {k:'amber'}); ok('Amber satt, Karte weg, 10 % Schaden', S.event.db.full[0] === 'amber' && c.deck.length === n - 1 && c.hp === hp0 - Math.round(c.maxHp * .1), [c.hp, hp0]);
  await pickO(b, 'gem'); const g = b.gems[0]; await act2(b, {gem:g.id}); ok('Gem noch im Beutel', b.gems.length === 1, 0); await act2(b, {k:'amber'}); ok('satter Kaefer keine Wette', b.gems.length === 1, 0);
  const ga = a.gold; await act2(b, {k:'jade'}); const d = S.event && S.event.db; await idle(); ok('Event vorbei', S.phase === 'map', S.phase); const wa = a.gold - ga, wb = b.gems.length; ok('Auszahlung stimmig', (wa === 200 && wb === 0) || (wa === 0 && wb === 4 && b.gems.every(x => x.tier >= 3) && b.gems.some(x => x.id === g.id)) || (wa === 0 && wb === 0), [wa, wb]);
 } if(SEC === 'K'){
  // alle satt -> Absage; Sperren; Chancen ueber viele Rennen
  reset(); await go('desert', 'derby', 0); ok('L1: 30 setzen, 150 gewinnen', EV2.derby.opts(S.event)[0].fx.includes('Bet 30 gold') && EV2.derby.opts(S.event)[0].fx.includes('150 gold'), EV2.derby.opts(S.event)[0].fx); S.event.db.full = ['ruby', 'jade', 'lapis']; await pickO(a, 'feed'); await act2(a, {card:a.deck[0].id}); await act2(a, {k:'amber'}); ok('alle satt: Wetten und Fuettern gesperrt', O(b, 'gold') && O(b, 'gem') && O(b, 'feed'), [O(b, 'gold'), O(b, 'feed')]); await pickO(b, 'polish'); ok('Polish 20', b.gold === 220, b.gold); await pickO(c, 'polish'); await idle(); ok('Absage, weiter zur Karte', S.phase === 'map' && a.gold === 200, [S.phase, a.gold]);
  reset(); await go('desert', 'derby', 0); a.gold = 29; ok('zu wenig Gold', O(a, 'gold') === 'Not enough gold', O(a, 'gold')); a.gems = []; ok('kein Gem', O(a, 'gem') === 'No gem to bet', O(a, 'gem')); a.hp = Math.round(a.maxHp * .1); ok('zu wenig HP', O(a, 'feed') === 'Not enough HP', O(a, 'feed')); a.hp = a.maxHp; S.event.db.bets = ['ruby', 'jade', 'lapis', 'amber'].map(k => ({h:b.id, k, gold:30})); ok('auf allen liegt eine Wette', O(a, 'feed') === 'Every runner has a bet on it', O(a, 'feed')); S.event.db.bets = [];
  const cnt = {}; for(let i = 0; i < 4000; i++){ const k = (i % 2) + EVDERBY.roll({lanes:['ruby', 'jade', 'lapis', 'amber'], full:i % 2 ? ['jade'] : []}); cnt[k] = (cnt[k] || 0) + 1; } ok('Chancen 25 % und 33 %', !cnt['1jade'] && ['ruby', 'jade', 'lapis', 'amber'].every(k => Math.abs(cnt['0' + k] / 2000 - .25) < .04 && (k === 'jade' || Math.abs(cnt['1' + k] / 2000 - .333) < .045)), cnt);
 } if(SEC === 'S'){
  await start(['knight']); [a] = H(); reset(); await go('desert', 'derby', 3); ok('solo 3 Kaefer', S.event.db.lanes.length === 3, S.event.db); await pickO(a, 'gold'); await act2(a, {k:'amber'}); ok('Amber gibt es solo nicht', a.gold === 200, a.gold); S.event.db.full = ['jade', 'lapis']; await act2(a, {k:'ruby'}); await idle(); ok('sicherer Sieg: -45 +225', a.gold === 380 && S.phase === 'map', [a.gold, S.phase]);
  reset(); await go('desert', 'derby', 3); a.dead = false; S.event.db.full = ['jade', 'lapis']; a.gems = [evGem(5)]; await pickO(a, 'gem'); await act2(a, {gem:a.gems[0].id}); await act2(a, {k:'ruby'}); await idle(); ok('Legendary zurueck plus 3', a.gems.length === 4 && a.gems.every(x => x.tier === 5), a.gems.map(x => x.tier));
 }
 return R; })(); } catch(x){ return [...window.__R, 'FEHLER Abbruch ' + x.stack.slice(0, 300) + ' Phase ' + S.phase + ' ' + JSON.stringify(S.event || 0).slice(0, 300)]; } }"""
async def m(sec):
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--num-raster-threads=1', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width':1280, 'height':720}); er = []
    pg.on('pageerror', lambda e: er.append(str(e)[:300])); pg.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' and 'ERR_' not in m.text else None)
    await pg.goto('file://' + os.environ['GAME'], timeout=90000); await pg.wait_for_function("typeof dispatch==='function'"); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=25")
    R = await pg.evaluate(JS, sec); print("\n".join(R), "\nFehler im Spiel:", er[:5], flush=True); print(sec, 'ALLES OK' if not er and all(x.startswith('OK') for x in R) else 'NICHT OK'); await b.close()
async def alle():
  await asyncio.gather(*[m(x) for x in (sys.argv[1] if len(sys.argv) > 1 else 'WKS')])
asyncio.run(alle())
