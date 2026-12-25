"""Wie viele Bilder je Sekunde kommen wirklich auf den Schirm? (gezaehlt im Browser-Ausgang, nicht im Spiel)  fluessig_t.py a=x.html b=y.html     Stellen: Ruhe im Wuesten-/Waldkampf, Karten fliegen auf die Hand"""
import asyncio, base64, json, sys
from playwright.async_api import async_playwright
async def spur(c, pg, ms, js=None):
    E = []; fertig = asyncio.Event(); f = lambda m: E.extend(m['value']); g = lambda m: fertig.set(); c.on('Tracing.dataCollected', f); c.on('Tracing.tracingComplete', g)
    await c.send('Tracing.start', {'categories': 'viz,benchmark', 'transferMode': 'ReportEvents'})
    if js: await pg.evaluate(js)
    await pg.wait_for_timeout(ms); await c.send('Tracing.end'); await fertig.wait(); c.remove_listener('Tracing.dataCollected', f); c.remove_listener('Tracing.tracingComplete', g)
    t = sorted({e['ts'] for e in E if e['name'] == 'Display::DrawAndSwap' and e['ph'] in 'XB'}); d = [(b - a) / 1000 for a, b in zip(t, t[1:])]; return round(len(t) / (ms / 1000)), round(max(d or [0])), sum(x > 40 for x in d)
async def eins(p, n, G):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))"); await pg.goto('file://' + G); await pg.wait_for_timeout(2500); c = await pg.context.new_cdp_session(pg)
    await pg.evaluate("dispatch({t:'start',seed:7,roles:{knight:'host',mage:'host'},party:['knight','mage'],specs:{knight:'templar',mage:'elemental'},mode:'solo'})"); await pg.wait_for_timeout(1500)
    for bi in ('desert', 'forest'):
        await pg.evaluate("bi=>{(async()=>{S.biome=bi;S.room=2;await startFight('normal');})()}", bi); await pg.wait_for_timeout(6000); await pg.evaluate("()=>{ if(window.TAKT&&'spar' in TAKT) Object.defineProperty(TAKT,'spar',{get:()=>0,set(){}}); }"); await pg.wait_for_timeout(1000); r = await spur(c, pg, 3000); print(f'{n:6s} {bi:7s} Ruhe   Bilder/s {r[0]:3d}  laengste Luecke {r[1]} ms  Luecken>40ms {r[2]}', flush=True)
        r = await spur(c, pg, 1100, "()=>{ const h=viewHero(); const c=h.hand.splice(0,h.hand.length); h.draw.push(...c); renderHand(); drawCards(h,5); }"); print(f'{n:6s} {bi:7s} Ziehen Bilder/s {r[0]:3d}  laengste Luecke {r[1]} ms  Luecken>40ms {r[2]}', flush=True)
    await b.close()
async def main():
    async with async_playwright() as p:
        for a in sys.argv[1:]: await eins(p, *a.split('=', 1))
if __name__ == "__main__": asyncio.run(main())
