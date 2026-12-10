#!/usr/bin/env python3
"""Djinn-Event mit Wunsch Power: botEvent (sim_bot.js) muss die Upgrade-Vorschau bestaetigen und das Event beenden."""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.environ['GAME']   # private Kopie der gebauten HTML
BOT = os.environ.get('BOTJS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'sim_bot.js')); BOT = os.environ.get('BOTJS', '/home/claude/dev/tools/sim_bot.js')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page()
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500); await pg.add_script_tag(content=open(BOT).read())
        idle = "(async()=>{ for(let i=0;i<600 && busy();i++) await new Promise(r=>setTimeout(r,20)); })()"
        await pg.evaluate("OPT.speed=20; BOTSTATE.stuck={}; dispatch({t:'start', seed:7, roles:{knight:'host',mage:'host'}, party:['knight','mage'], mode:'solo', difficulty:'hard', specs:{knight:'templar',mage:'celestial'}})")
        await pg.wait_for_timeout(1500); await pg.evaluate(idle)
        await pg.evaluate("""(()=>{ S.biome='desert'; S.biomeIdx=1; S.room=2; heroList().forEach(h=>{h.dead=false; h.hp=h.maxHp;});
          S.eventsSeen=[...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='djinn'); S.phase='map'; S.mapOpts=['event']; S.post={}; (S.enemies||[]).forEach(e=>e.dead=true); hideAllScreens(); })()""")
        await pg.evaluate("dispatch({t:'room', type:'event'})"); await pg.wait_for_timeout(1500); await pg.evaluate(idle)
        await pg.evaluate("S.event.offer=['power','power','power','power','power']")
        n = 0
        for n in range(200):
            if await pg.evaluate("S.phase") != 'event': break
            await pg.evaluate("(()=>{ const a = botEvent(); if(a) botApply(a); })()"); await pg.wait_for_timeout(120); await pg.evaluate(idle)
        st = await pg.evaluate("({ph:S.phase, ups:heroList().map(h=>h.deck.filter(c=>c.upgraded).length)})")
        await b.close()
    ok = st['ph'] != 'event' and sum(st['ups']) >= 2
    print('Schritte', n, st, 'OK' if ok else 'FEHLER'); return 0 if ok else 1
sys.exit(asyncio.run(main()))
