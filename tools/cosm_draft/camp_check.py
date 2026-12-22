#!/usr/bin/env python3
"""Lagerfeuer-Deko: alle 5 Dekos x 1-4 Helden x Wald/Citadel x 1280/1920 pruefen (keine Deko-Form auf Held, Namensschild, Kopfleiste, Auswahlfenster).
Bilder: OUT/<biom>_<n>_<deko>.png. Aufruf: GAME=/tmp/cosm/g.html python3 tools/cosm_draft/camp_check.py"""
import asyncio, os, json
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/cosm/g.html'); OUT = os.environ.get('OUT', '/tmp/cosm/chk'); os.makedirs(OUT, exist_ok=True)
BOT = open('/home/claude/dev/tools/sim_bot.js').read()
PARTIES = [['knight'], ['knight','mage'], ['knight','mage','brawler'], ['knight','mage','brawler','assassin']]
DECOS = [x for x in os.environ.get('DECOS', '').split(',') if x]   # leer = alle Eintraege aus CAMP_DECO
EQUIP = """(id) => { const d = metaLoad(); d.lvl = Math.max(d.lvl | 0, 60); d.look = d.look || {}; d.look.camp = id; try { metaSave(); } catch(e){}
  const svg = roomScreen.querySelector('.shx-bg[data-k="camp"] svg'); if(typeof cosmCamp === 'function') cosmCamp(); else cosmCampDeco(svg, id); }"""
CHECK = """(id) => { const svg = roomScreen.querySelector('.shx-bg[data-k="camp"] svg');
  const L = svg.querySelector('g.czd-layer.czd-' + id); if(!L) return ['missing']; const bad = [];
  const obs = [...roomScreen.querySelectorAll('.cpx-fig svg, .cpx-tag')].map(e => ['hero', e.getBoundingClientRect()])
    .concat([...document.querySelectorAll('.shx-head, .cpx-opts, #topBar, .topbar')].map(e => ['ui', e.getBoundingClientRect()]));
  const ui = roomScreen.querySelector('.shx-ui'); if(ui) [...ui.children].forEach(c => obs.push(['ui', c.getBoundingClientRect()]));
  L.querySelectorAll('path,circle,ellipse,rect').forEach(el => { const f = el.getAttribute('fill') || '', op = +(el.getAttribute('opacity') || 1);
    if(/url\\(#[^)]*(lg|eg|g\\d)\\)/.test(f) || op < .3 || (el.getAttribute('fill') === '#000')) return;   // Schein/Schatten zaehlen nicht
    const r = el.getBoundingClientRect(); if(r.width < 1) return;
    for(const [k, o] of obs){ if(!o.width) continue; const ix = Math.min(r.right, o.right) - Math.max(r.left, o.left), iy = Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top);
      if(ix > 3 && iy > 3){ bad.push(k + ':' + el.tagName + ':' + Math.round(ix) + 'x' + Math.round(iy)); break; } } });
  return bad; }"""
async def run(p, biome, party, W, H, shots):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':W,'height':H})
    await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}))}catch(e){}")
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
    roles = '{' + ','.join(f"{x}:'host'" for x in party) + '}'
    await pg.evaluate(f"hideTitle(); OPT.speed=20; dispatch({{t:'start',seed:5,roles:{roles},party:{party},mode:'solo',specs:{{knight:'templar',mage:'elemental',brawler:'knockout',assassin:'thief'}}}})")
    await pg.add_script_tag(content=BOT)
    for _ in range(300):
        if await pg.evaluate("S.phase==='hero'||S.phase==='map'"): break
        if not await pg.evaluate('busy()'):
            a = await pg.evaluate('JSON.stringify(botStep(0))')
            if a != 'null': await pg.evaluate(f'botApply({a})')
        await pg.wait_for_timeout(40)
    await pg.evaluate(f"(() => {{ S.biome='{biome}'; S.phase='map'; S.mapOpts=['camp']; hideAllScreens(); dispatch({{t:'room', type:'camp'}}); }})()")
    await pg.wait_for_timeout(2200)
    await pg.evaluate("document.querySelectorAll('button').forEach(b=>{ if(/Got it/.test(b.textContent)) b.click(); })")
    res = {}
    for d in (DECOS or await pg.evaluate('Object.keys(CAMP_DECO)')):
        await pg.evaluate(EQUIP, d); await pg.wait_for_timeout(700)
        res[d] = await pg.evaluate(CHECK, d)
        if shots: await pg.screenshot(path=f'{OUT}/{biome}_{len(party)}_{d}.png')
    await b.close(); return res
async def main():
    fails = 0
    async with async_playwright() as p:
        for W, H in [(1280, 720), (1920, 1080)]:
            for biome in ['forest', 'citadel']:
                for party in PARTIES:
                    r = await run(p, biome, party, W, H, W == 1280)
                    for d, bad in r.items():
                        if bad: fails += 1; print('FAIL', W, biome, len(party), d, bad[:4])
    print('camp_check ok' if not fails else f'camp_check FAIL {fails}')
asyncio.run(main())
