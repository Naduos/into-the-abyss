"""figbild.js: Der handelnde Held wird bei Karte, alle Figuren werden bei Gegnerzug und Ruhe-Moment sofort live, danach wieder aus Bildern; nie unsichtbar, nie doppelt; Lager inklusive.  GAME=x.html python3 tests/figbild_wach_t.py"""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figbild_t as F, takt_alle_t as T
from playwright.async_api import async_playwright
WACHE = """()=>{ window.__W=[]; const f=()=>{ for(const s of document.querySelectorAll('.sprite>svg.hr-fig,.cpx-fig>svg.hr-fig')){ if(!s.checkVisibility()) continue; const p=s.parentNode, an=p.classList.contains('fb-on'), c=p.querySelectorAll(':scope>canvas.fb-cv').length; if(an!==(c===1)||c>1) __W.push('Zustand '+s.dataset.hr); if(an&&(s._hr&&s._hr.an.some(a=>a.playState==='running'))) __W.push('Clip verdeckt '+s.dataset.hr); if(an&&p.closest('.hatk')) __W.push('Angriff verdeckt '+s.dataset.hr); if(an&&p.querySelectorAll(':scope>svg.hr-fig').length>1) __W.push('Klon verdeckt '+s.dataset.hr); } requestAnimationFrame(f); }; f(); }"""
async def kampf(p, D):
    b, pg = await F.seite(p); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:150])); R = []
    await pg.evaluate("D=>dispatch({t:'start',seed:7,roles:Object.fromEntries(Object.keys(D).map(h=>[h,'host'])),party:Object.keys(D),specs:D,mode:'solo'})", D); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{ (async()=>{S.biome='forest';S.room=2;await startFight('normal')})() }"); await pg.evaluate(WACHE)
    async def ruhe(n, s=25):
        for i in range(s * 5):
            await pg.wait_for_timeout(200)
            if await pg.evaluate("FIGBILD.ON.size") >= len(D): break
        k = await pg.evaluate("FIGBILD.ON.size"); R.append((n, k == len(D), f'{k}/{len(D)} nach {i / 5:.1f} s'))
    await ruhe('erste Ruhe')
    for i in range(4):
        r = await pg.evaluate("""i=>{ const h=viewHero(), L=Object.keys(CARDS).filter(k=>CARDS[k].spec===h.spec&&!CARDS[k].noPool&&!CARDS[k].token&&CARDS[k].cost<=3), k=L[i*5%L.length]; S.enemies.forEach(e=>{ if(!e.dead) e.hp=e.maxHp=900; }); h.energy=8; h.hand.length=0; h.hand.push({key:k,id:'w'+i,gems:[]}); renderHand(); const e=S.enemies.find(x=>!x.dead); dispatch({t:'play',h:h.id,c:'w'+i,card:'w'+i,target:e.id,tgt:e.id}); window.__H=h.id; return [k,[...FIGBILD.ON].filter(x=>x===h.el.querySelector('.sprite>svg.hr-fig')).length]; }""", i); R.append((f'Karte {r[0]} schaltet live', r[1] == 0, r[1])); await pg.wait_for_timeout(500); n = await pg.evaluate("[...FIGBILD.ON].filter(x=>x===S.heroes[__H].el.querySelector('.sprite>svg.hr-fig')).length"); R.append(('  in der Animation', n == 0, n)); await pg.wait_for_timeout(1800)
    await ruhe('wieder Ruhe', 20); await pg.evaluate("()=>{ S.party.forEach(p=>dispatch({t:'end',h:p})); }"); await pg.wait_for_timeout(1500); R.append(('Gegnerzug live', await pg.evaluate("S.phase!=='hero'?FIGBILD.ON.size===0:true"), await pg.evaluate("S.phase"))); await pg.wait_for_timeout(6000)
    W = await pg.evaluate("[...new Set(__W)]"); R.append(('keine Ueberdeckung', not W, W[:5])); R.append(('keine Fehler', not err and not await pg.evaluate("FIGBILD.err||''"), err[:3] or await pg.evaluate("FIGBILD.err||''"))); await b.close(); return D, R
async def lager(p, o):
    b, pg, err = await T.auf(p, F.G, o)
    for i in range(100):
        await pg.wait_for_timeout(200)
        if await pg.evaluate("FIGBILD.ON.size") >= 3: break
    n = await pg.evaluate("FIGBILD.ON.size"); B = os.environ.get('BILD')
    if B: await pg.screenshot(path=f'{B}/{o}_bild.png'); await pg.evaluate("FIGBILD.on=false;FIGBILD.wach()"); await pg.wait_for_timeout(120); await pg.screenshot(path=f'{B}/{o}_live.png')
    e = await pg.evaluate("FIGBILD.err||''"); await b.close(); return o, [('Lager aus Bildern', n >= 3, f'{n}/3 nach {i / 5:.1f} s {e}')]
async def main():
    async with async_playwright() as p:
        ok = True
        for r in await asyncio.gather(kampf(p, {'assassin': 'assassin', 'knight': 'barbarian'}), kampf(p, {'mage': 'druid', 'brawler': 'knockout'}), kampf(p, {'knight': 'templar', 'mage': 'celestial'}), lager(p, 'lager_forest')):
            print('##', r[0]); [print('  ', 'ok    ' if x[1] else 'FEHLER', x[0], x[2]) for x in r[1]]; ok &= all(x[1] for x in r[1])
        print('ERGEBNIS', 'ok' if ok else 'FEHLER')
asyncio.run(main())
