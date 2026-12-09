"""Tests 09.12. Teil 2 (Edelsteine Overture/Echo/Bulwark/Warding/Second Wind/Stoneskin): Starthand mit Overture, Koop-Hash (2 identische Laeufe),
Speichern/Laden (echter Fortsetzen-Weg, Replay), Bilder nach /tmp/gems5/*.png. GAME_URL wie bei gems5_t.py."""
import asyncio, sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from startrun import start_run
from playwright.async_api import async_playwright
URL = os.environ.get('GAME_URL', 'file:///home/claude/src/game.html')
PATCH = """(() => { SPECS.knight.find(x => x.id === 'templar').starter = ['retribaura','braceyourself','battlerhythm','heavystrike','heavystrike','braceyourself','battlerhythm','heavystrike','heavystrike','braceyourself'];
  if(!window.__gp){ window.__gp = 1; const n0 = newCard, cnt = {}; newCard = function(k){ const c = n0(k); const i = cnt[k] = (cnt[k] || 0) + 1; const G = {retribaura:[['overturegem',6]], braceyourself:i === 1 ? [['bulwarkgem',4]] : [], battlerhythm:i === 1 ? [['echogem',5]] : [],
    heavystrike:i === 1 ? [['wardinggem',5],['stoneskingem',4]] : i === 2 ? [['secondwindgem',3]] : []}; if(G[k]) c.gems = G[k].map(([type, tier]) => ({type, tier})); return c; }; } })()"""
PLAY = """(key) => { for(const id of S.party){ const h = S.heroes[id]; if(h.dead || h.turnDone) continue; const c = h.hand.find(x => x.key === key && (x.gems || []).length >= (window.__want || 0)); if(!c) continue; const s = stats(c);
  if(s.cost > h.energy) continue; const e = alive()[0]; const a = {t:'play', h:id, card:c.id}; if(e && (s.dmg || needsTarget(s))) a.target = e.id; dispatch(a); return id; } return null; }"""
async def boot(p, dsf=1):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width':1280,'height':720}, device_scale_factor=dsf); pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200])); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto(URL); await pg.wait_for_timeout(1500); await pg.evaluate("OPT.speed=3")
    return b, pg, errs
async def waitb(pg):
    for i in range(80):
        if not await pg.evaluate("busy()"): break
        await pg.wait_for_timeout(80)
async def run(pg, shots=False):
    await pg.evaluate(PATCH); await pg.evaluate("(()=>{ window.__acts = []; const d0 = dispatch; dispatch = function(a){ __acts.push(JSON.stringify(a)); return d0.apply(this, arguments); }; })()"); await start_run(pg, 33, {'knight':'templar'}, ['knight'])
    for k in range(300):
        if await pg.evaluate("S.phase==='hero' && !busy() && S.round===1"): break
        await pg.wait_for_timeout(100)
    for k in range(150):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(120)
    info = {}
    info['start'] = await pg.evaluate("({round:S.round, hand:S.heroes.knight.hand.map(c => c.key + ':' + stats(c).cost + ':' + (c.gems||[]).map(g=>g.type[0]).join('')), n:S.heroes.knight.hand.length, draw:S.heroes.knight.draw.length, deck:S.heroes.knight.deck.length})")
    if shots: await pg.screenshot(path='/tmp/gems5/overture_starthand.png')
    log = []
    async def play(key, want=0):
        await pg.evaluate(f"window.__want = {want}"); r = await pg.evaluate(PLAY, key); await pg.wait_for_timeout(250); await waitb(pg); log.append((key, r))
    await play('retribaura'); await play('braceyourself', 1); await play('battlerhythm', 1)
    info['afterEcho'] = await pg.evaluate("S.heroes.knight.hand.map(c => c.key + (c.echoCopy ? '*' : '') + ':' + stats(c).cost).join(',')")
    if shots: await pg.screenshot(path='/tmp/gems5/echo_copy_hand.png')
    await play('heavystrike', 2)
    info['status'] = await pg.evaluate("JSON.stringify(S.heroes.knight.status)")
    if shots: await pg.screenshot(path='/tmp/gems5/status_ward_bulwark_skin.png')
    info['log'] = log
    info['acts'] = await pg.evaluate('__acts')
    return info
SAVEJS = "({s:stateStr(), h:stateHash(), ph:S.phase, rd:S.round, st:JSON.stringify(S.heroes.knight.status), blk:S.heroes.knight.block, hand:S.heroes.knight.hand.map(c=>c.key+(c.echoCopy?'*':'')).join(',')})"
async def main():
    out = {}
    async with async_playwright() as p:
        H = []
        for i in range(2):
            b, pg, errs = await boot(p); info = await run(pg, shots=(i == 9))
            H.append(await pg.evaluate("({h:stateHash(), st:JSON.stringify(S.heroes.knight.status), hp:heroList().map(h=>h.hp), e:S.enemies.map(e=>e.hp).join('|'), n:NET.seq, hand:S.heroes.knight.hand.map(c=>c.key+(c.echoCopy?'*':'')).join(',')})"))
            out['info%d' % i] = info; out['errs'] = errs[:3]
            await b.close()
        out['coopSame'] = H[0] == H[1]; out['H'] = H[0]; out['H1'] = H[1]
        b, pg, errs = await boot(p); await run(pg, shots=True)
        await pg.evaluate("for(const id of S.party) dispatch({t:'end', h:id})")
        for i in range(120):
            await pg.wait_for_timeout(150)
            if await pg.evaluate("S.phase==='hero' && !busy() && S.round>=2"): break
        await pg.wait_for_timeout(400)
        await pg.evaluate("c3SaveNow()"); await pg.wait_for_timeout(500)
        before = await pg.evaluate(SAVEJS)
        await pg.reload(); await pg.wait_for_timeout(1800); await pg.evaluate(PATCH)
        await pg.click('#tiCont'); await pg.wait_for_timeout(400); await pg.click('.c3slot:not(.empty)')
        for i in range(400):
            if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(800)
        after = await pg.evaluate(SAVEJS)
        out['save'] = {'same':before['s'] == after['s'], 'before':{k:v for k,v in before.items() if k != 's'}, 'after':{k:v for k,v in after.items() if k != 's'}, 'errs':errs[:3]}
        await b.close()
    open('/tmp/gems5/result2.json','w').write(json.dumps(out, indent=1))
asyncio.run(main())
