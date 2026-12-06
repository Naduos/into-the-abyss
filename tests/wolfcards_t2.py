#!/usr/bin/env python3
"""Druid Wolf-Karten Teil 2: Splash/AoE mit 3 Gegnern, Formwechsel mitten im Zug (Hand-DOM), Belohnungs-Pool, Glossar, Bilder.
Aufruf: GAME_URL=file:///tmp/wolft/game.html python3 tests/wolfcards_t2.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
K = ['c3_snapjaws','c3_wildleap','c3_howlrush','c3_bloodfangs']
JS1 = r"""async () => {
  const h = S.heroes.mage; const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await sleep(30); }; const out = {};
  const reset = (sp) => { h.m2.spirit = sp; h.energy = 10; h.hand.length = 0; while(S.enemies.length < 3) S.enemies.push({...S.enemies[0], status:{}});
    S.enemies.forEach(e => { e.dead = false; e.hp = e.maxHp = 900; e.block = 0; e.status = {}; }); };
  for(const sp of ['bear','wolf']) for(const k of ['c3_wildleap','c3_howlrush']){
    reset(sp); const c = newCard(k); h.hand.push(c); const st = stats(c), hp0 = S.enemies.map(e => e.hp);
    await playCard(h, 0, S.enemies[1]); await wait(); out[sp + ' ' + k] = {dmg:st.dmg, hits:st.hits, lost:S.enemies.map((e, i) => hp0[i] - e.hp), dead:S.enemies.map(e => !!e.dead)}; }
  return out; }"""
JS2 = r"""async () => {
  const h = S.heroes.mage; const wait = async () => { for(let i = 0; i < 400 && busy(); i++) await sleep(30); };
  h.energy = 10; h.hand.length = 0; S.enemies.forEach(e => { e.hp = e.maxHp = 900; e.status = {}; }); h.m2.spirit = 'bear';
  const c = newCard('c3_snapjaws'); c.gems = [{id:1, type:'damage', tier:2}]; const sp = newCard('callwolf'); h.hand.push(c, sp);
  if(typeof renderHand === 'function') renderHand(); await sleep(100);
  const dom = () => [...document.querySelectorAll('.card')].filter(e => /Snapping Jaws/.test(e.textContent)).map(e => e.textContent.replace(/\s+/g,' ').slice(0, 160));
  const before = dom(); const st0 = [stats(c).dmg, stats(c).hits];
  const hi = h.hand.findIndex(x => x.key === 'callwolf'); await playCard(h, hi, S.enemies[0]); await wait(); await sleep(300);
  const after = dom(); const st1 = [stats(c).dmg, stats(c).hits];
  return {handKeys:h.hand.map(x => x.key), spirit:h.m2.spirit, before, after, st0, st1}; }"""
JS3 = r"""() => { const o = {}; for(const sp of SPECS.mage.map(x => x.id)){ if(sp !== 'druid') continue; const pool = cardPool('mage', sp); o.inPool = K.map(k => pool.includes(k)); }
  const h = S.heroes.mage; const seen = {}; for(let i = 0; i < 4000; i++){ for(const kind of ['card','eliteCard','bossCard','arena']){ try { rewardChoices('mage', 3, null, kind).forEach(x => { const k = x.key || x; if(K.includes(k)) seen['reward ' + k] = (seen['reward ' + k] || 0) + 1; }); } catch(e){} } }
  for(let i = 0; i < 1500; i++){ try { makeShop(h).cards.forEach(c => { if(K.includes(c.key)) seen['shop ' + c.key] = (seen['shop ' + c.key] || 0) + 1; }); } catch(e){} }
  o.seen = seen; o.rar = K.map(k => [CARDS[k].rarity, CARDS[k].spec, CARDS[k].char, !!CARDS[k].starter]); o.start = K.map(k => (h.deck || []).some(c => c.key === k)); o.err = []; return o; }""".replace('K.', 'KK.').replace("const o = {};", "const KK = " + json.dumps(K) + "; const o = {};")
SHOW = """async () => { const h = S.heroes.mage; const mk = (k, v, sp) => { h.m2.spirit = sp; const c = {...newCard(k), ...v}; c.gems = []; return makeCard(c).outerHTML; };
  const VV = [['', {}], [' +', {upgraded:true}], [' Foil', {foil:true}], [' Foil+', {foil:true, upgraded:true}]];
  const mkRows = sp => { const items = []; for(const k of %s) for(const [l, v] of VV) items.push({lab:CARDS[k].name + l + (sp === 'wolf' ? ' (Wolf Spirit)' : ''), html:mk(k, v, sp)}); return items; };
  window.__rows = {normal:mkRows('bear'), wolf:mkRows('wolf')}; h.m2.spirit = 'bear'; return 1; }""" % json.dumps(K)
PLACE = """([items, id]) => { const o = document.createElement('div'); o.id = id; o.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:14px;display:grid;grid-template-columns:repeat(4,max-content);gap:12px 14px;width:max-content';
  for(const it of items){ const w = document.createElement('div'); w.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px'; const l = document.createElement('div'); l.textContent = it.lab; l.style.cssText = 'color:#e8e0f0;font:bold 13px sans-serif';
    const hd = document.createElement('div'); hd.innerHTML = it.html; const c = hd.firstElementChild; c.style.position = 'relative'; c.style.margin = '0'; c.style.transform = 'none'; c.style.left = c.style.top = 'auto'; w.append(l, c); o.append(w); }
  document.body.append(o); }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['mage'], seed=9, specs={'mage':'druid'})
        await pg.set_viewport_size({'width':1280, 'height':1400})
        print('JS3', json.dumps(await pg.evaluate(JS3)))
        print('JS1', json.dumps(await pg.evaluate(JS1)))
        print('JS2', json.dumps(await pg.evaluate(JS2)))
        await pg.evaluate(SHOW)
        for nm in ['normal', 'wolf']:
            await pg.evaluate(PLACE, [await pg.evaluate("n => window.__rows[n]", nm), 'q_' + nm]); await pg.wait_for_timeout(500)
            await (await pg.query_selector('#q_' + nm)).screenshot(path=f'/tmp/wolfcards/final_{nm}.png'); await pg.evaluate(f"document.getElementById('q_{nm}').remove()")
        await pg.evaluate("S.phase='hero'; ['c3_snapjaws','c3_wildleap','c3_howlrush','c3_bloodfangs'].forEach(k => SEEN.add(k)); GSEARCH='wolf'; showGlossary('cards','mage:druid')"); await pg.wait_for_timeout(600)
        print('gloss', await pg.evaluate("[...document.querySelectorAll('#vGrid .card')].map(e => e.textContent.slice(0,22)).filter(t => /Snapping|Wild Leap|Howling|Bloodmoon/.test(t))"))
        await pg.evaluate("GSEARCH=''"); await pg.screenshot(path='/tmp/wolfcards/glossar.png', clip={'x':0,'y':330,'width':1280,'height':700})
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
