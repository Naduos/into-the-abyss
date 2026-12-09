"""Test 10.12.: (1) Draw/Discard-Stapel zeigen auch ausserhalb der Heldenphase die Zahl des eigenen Helden + Kartenruecken,
(2) Bloodroot wird von allen Cleanse-Wegen ganz entfernt. Bilder nach $OUT (Standard /tmp/cbfix/<tag>_*.png).
Aufruf: GAME_URL=file://... TAG=after python3 tests/pile_root_t.py"""
import asyncio, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
URL = os.environ.get('GAME_URL', 'file:///home/claude/src/game.html'); TAG = os.environ.get('TAG', 'x')
OUT = os.environ.get('OUT', '/tmp/cbfix'); os.makedirs(OUT, exist_ok=True)
PILES = "() => ({phase:S.phase, draw:$('#drawCount').textContent, disc:$('#discardCount').textContent, back:!!document.querySelector('#drawPile .cbpile .cback'), dback:!!document.querySelector('#discardPile .cbpile .cback'), van:$('#vanishCount').textContent, vback:!!document.querySelector('#vanishPile:not(.none) .cbpile .cback'), me:(viewHero()||{}).id, real:Object.fromEntries(heroList().map(h => [h.id, [h.draw.length, h.discard.length, (h.vanished||[]).length]]))})"
async def boot(p, party, roles, specs):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280,'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=3")
    await pg.evaluate("a => dispatch({t:'start', seed:7, roles:a[1], party:a[0], specs:a[2], mode:'solo'})", [party, roles, specs])
    for k in range(200):
        if await pg.evaluate("S.phase==='hero' && !busy() && S.round===1"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    return b, pg, errs
async def piles(p, party, roles, specs, name):
    b, pg, errs = await boot(p, party, roles, specs); out = []
    await pg.evaluate("(() => { const h = activeHero(); const c = h.draw.pop(); (h.vanished = h.vanished || []).push(c); const d = h.draw.pop(); h.vanished.push(d); renderHand(); })()")
    await pg.wait_for_timeout(500); out.append(await pg.evaluate(PILES))
    for i in range(6):
        if await pg.evaluate("S.phase!=='hero'"): break
        await pg.evaluate("dispatch({t:'end', h:S.active})"); await pg.wait_for_timeout(250)
    # waehrend Zugwechsel/Gegnerphase mehrfach messen
    seen = []
    for i in range(60):
        r = await pg.evaluate(PILES)
        if r['phase'] != 'hero' and len(seen) == 2: await pg.screenshot(path=f'{OUT}/{TAG}_{name}_enemyphase.png'); 
        if r['phase'] != 'hero': seen.append(r)
        if r['phase'] == 'hero' and seen: break
        await pg.wait_for_timeout(100)
    out.append(seen[:1] + seen[-1:]); out.append(await pg.evaluate(PILES)); out.append(errs[:3]); await b.close(); return out
MARKS = ['bloodroot', 'quarry', 'prey']
CARDS_T = ['astralremedy', 'mysticprot', 'cleansingray', 'astralpurif', 'c3_spd_grace', 'reforgedhalo', 'indomitable', 'holyrecovery', 'icebath', 'wobblyfort', 'sgcleansing', 'ra_sanctuary']
CARD = """async (arg) => { const [key, mk] = arg; if(!CARDS[key]) return null; const h = heroList().find(x => x.id === 'mage'); 
  for(const k of ['bloodroot','quarry','prey','poison','weak','burn','vulnerable']) delete h.status[k];
  h.status[mk] = mk === 'bloodroot' ? 4 : mk === 'quarry' ? 2 : 1; h.energy = 10; if(h.m2){ h.m2.wrath = 0; h.m2.heals = 0; } h.hand = h.hand.filter(x => !x.tmpT); const c = newCard(key); c.tmpT = 1; h.hand.push(c); S.active = h.id; renderHand();
  const a = {t:'play', h:h.id, card:c.id}; const cd = CARDS[key]; if(cd.allyTarget || cd.selfOnly || cd.anyTarget) a.target = h.id; else { const e = alive()[0]; if(e) a.target = e.id; }
  dispatch(a); for(let i = 0; i < 60; i++){ await sleep(80); if(!busy()) break; } const left = h.status[mk] || 0; return left; }"""
WARD = """(mk) => { const h = heroList().find(x => x.id === 'mage'); delete h.status[mk]; h.status.gmWard = 1; const pa = S.actor; S.actor = null; applyStatus(h, mk, 2); S.actor = pa; const r = [h.status[mk] || 0, h.status.gmWard || 0]; delete h.status[mk]; delete h.status.gmWard; return r; }"""
async def main():
    res = {}
    async with async_playwright() as p:
        if not os.environ.get('SHOTONLY'): res['solo1'] = await piles(p, ['knight'], {'knight':'host'}, {'knight':'templar'}, 'solo1')
        if not os.environ.get('SHOTONLY'): res['solo2'] = await piles(p, ['knight','mage'], {'knight':'host','mage':'host'}, {'knight':'templar','mage':'celestial'}, 'solo2')
        b, pg, errs = await boot(p, ['knight','mage'], {'knight':'host','mage':'host'}, {'knight':'templar','mage':'celestial'})
        tab = {}
        for mk in ([] if os.environ.get('SHOTONLY') else MARKS):
            for key in CARDS_T:
                tab[f'{mk}/{key}'] = await pg.evaluate(CARD, [key, mk])
            tab[f'{mk}/warding'] = await pg.evaluate(WARD, mk)
            tab[f'{mk}/astralremedy_inWrath'] = await pg.evaluate(CARD.replace("if(h.m2){ h.m2.wrath = 0; h.m2.heals = 0; }", "if(h.m2){ h.m2.wrath = 1; }"), ['astralremedy', mk])
        res['root'] = tab
        # Bilder: Bloodroot und Quarry vor/nach Astral Remedy (echter Statusbalken)
        for mk, n in (('bloodroot', 4), ('quarry', 2)):
            await pg.evaluate("a => { const h = heroList().find(x => x.id === 'mage'); for(const k of ['bloodroot','quarry','prey']) delete h.status[k]; h.block = 0; S.actor = null; applyStatus(h, a[0], a[1]); updateUnit(h); }", [mk, n]); await pg.wait_for_timeout(1200)
            el = await pg.evaluate("(() => { const r = heroList().find(x => x.id === 'mage').el.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()")
            clip = {'x':max(0, el[0]-50), 'y':max(0, el[1]-50), 'width':el[2]+100, 'height':el[3]+110}
            await pg.screenshot(path=f'{OUT}/{TAG}_{mk}_1before.png', clip=clip)
            await pg.evaluate("async () => { const h = heroList().find(x => x.id === 'mage'); h.energy = 10; if(h.m2){ h.m2.wrath = 0; h.m2.heals = 0; } const c = newCard('astralremedy'); h.hand.push(c); S.active = h.id; dispatch({t:'play', h:h.id, card:c.id, target:h.id}); for(let i = 0; i < 60; i++){ await sleep(80); if(!busy()) break; } }")
            await pg.wait_for_timeout(1200)
            await pg.screenshot(path=f'{OUT}/{TAG}_{mk}_2after_astralremedy.png', clip=clip)
        res['errs'] = errs[:5]; await b.close()
    json.dump(res, open(f'{OUT}/{TAG}_res' + ('_shot' if os.environ.get('SHOTONLY') else '') + '.json', 'w'), indent=1)
    for k, v in res.items(): print(k, json.dumps(v)[:600])
asyncio.run(main())
