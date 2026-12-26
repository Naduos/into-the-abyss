"""Alle Dauerbewegungen im gemeinsamen Takt: an vielen Stellen laeuft jede uebernommene Bewegung mit richtigem Tempo weiter, keine rechenintensive laeuft frei daneben (reine Grafikkarten-Bewegungen duerfen das seit 26.12. wieder), nichts Sichtbares steht.
  GAME=/tmp/x/g.html python3 tests/takt_alle_t.py [stelle ...]     mit ALT=/pfad/alt.html BILD=/ordner werden Standbilder beider Fassungen zum selben Zeitpunkt abgelegt und verglichen"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME = os.path.abspath(os.environ.get('GAME', '/home/claude/src/game.html')); ALT = os.environ.get('ALT'); BILD = os.environ.get('BILD')
ALLE = ['menu', 'wahl', 'karte', 'kampf_forest', 'kampf_night', 'kampf_mountain', 'kampf_desert', 'kampf_citadel', 'lager_forest', 'lager_night', 'lager_mountain', 'lager_desert', 'lager_citadel', 'laden_forest', 'laden_night', 'laden_mountain', 'laden_desert', 'laden_citadel']
SEED = "(()=>{ let s=7; Math.random=()=>{ s=(s+0x6D2B79F5)>>>0; let t=s; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; })();"
PRUEF = """async()=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)), nm=a=>(a.animationName||a.id||'?')+' '+(a.effect.target.className.baseVal??a.effect.target.className??'').toString().slice(0,24), inf=a=>a.effect&&a.effect.target&&a.effect.getComputedTiming().iterations===Infinity, vis=e=>e.isConnected&&e.checkVisibility({checkVisibilityCSS:true});
 await W(1200); const L=[...TAKT.an].filter(([a,r])=>!r.ende&&!r.weg&&vis(a.effect.target)).map(([a,r])=>[a,a.currentTime]), t0=performance.now(); await W(1500); const dt=performance.now()-t0, bad=[]; for(const [a,c] of L) if(TAKT.an.has(a)&&!TAKT.an.get(a).weg){ const v=(a.currentTime-c)/dt/(a.playbackRate||1); if(v<.88||v>1.12) bad.push(nm(a)+' '+v.toFixed(2)); }
 const GP=/^(transform|translate|rotate|scale|opacity|offset|computedOffset|easing|composite|offsetDistance|offsetPath|offsetRotate|offsetAnchor)$/, frei=document.getAnimations().filter(a=>a.playState==='running'&&inf(a)&&a.effect.target.closest('#stage')&&vis(a.effect.target)&&a.effect.getKeyframes().some(k=>Object.keys(k).some(p=>!GP.test(p)))).map(nm); const steht=document.getAnimations().filter(a=>a.playState==='paused'&&a.animationName&&inf(a)&&vis(a.effect.target)&&!TAKT.an.has(a)&&getComputedStyle(a.effect.target).animationPlayState==='running').map(nm);
 return {n:L.length, bad:[...new Set(bad)], frei:[...new Set(frei)], steht:[...new Set(steht)]}; }"""
STILL = """async()=>{ TAKT.on=false; try{ idleTick=()=>{} }catch(e){} await new Promise(r=>setTimeout(r,60)); for(const a of document.getAnimations()){ try{ if(a.effect.getComputedTiming().iterations===Infinity){ a.pause(); a.currentTime=4000; } }catch(e){} } document.querySelectorAll('svg').forEach(s=>{ try{ if(!s.ownerSVGElement||s.querySelector('animate,animateTransform,animateMotion')){ s.pauseAnimations(); s.setCurrentTime(4); s._tt=4; if(s._op) TAKT.blinke(s); (s._fl||[]).forEach(a=>{ a.pause(); a.currentTime=4000; }); } }catch(e){} }); await new Promise(r=>setTimeout(r,120)); }"""
async def auf(p, G, o):
    art, _, bi = o.partition('_'); b = await p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:160]))
    await pg.add_init_script(SEED + "localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))"); await pg.goto('file://' + G); await pg.wait_for_timeout(3500)
    if art == 'wahl':
        for q in ('#tiPlay', '#tiSolo'): await pg.evaluate("q=>{ const e=document.querySelector(q); e&&e.click(); }", q); await pg.wait_for_timeout(900)
        await pg.locator('.c3slot').first.click(); await pg.wait_for_timeout(1500)   # erst der Speicherplatz, dann die Heldenwahl
    elif art != 'menu':
        await pg.evaluate("dispatch({t:'start', seed:7, roles:Object.fromEntries(['singer','eldritch','knight'].map(i=>[i,'host'])), party:['singer','eldritch','knight'], specs:{singer:'melody',eldritch:'dreamweaver',knight:'templar'}, mode:'solo'})"); await pg.wait_for_timeout(1500)
        if art == 'kampf': await pg.evaluate("bi=>{ (async()=>{ S.biome=bi; S.room=2; await startFight('normal'); })(); }", bi); await pg.wait_for_timeout(6500)
        else:
            await pg.evaluate("""([a,bi])=>{ S.enemies.forEach(e=>e.el&&e.el.remove()); S.enemies=[]; S.busy=false; S.phase='map'; S.biome=bi; if(a==='karte') return showMap(); const r=a==='lager'?'camp':'shop'; S.mapOpts=[r]; heroList().forEach(h=>h.gold=200); dispatch({t:'room', type:r, h:S.party.find(mine)}); }""", [art, bi or 'forest']); await pg.wait_for_timeout(5500)
            assert await pg.evaluate("()=>[...document.querySelectorAll('.show')].some(e=>e.id==='roomScreen'||/map/i.test(e.id))"), ('kein Bildschirm offen', o)
    await pg.evaluate("()=>document.querySelectorAll('button').forEach(x=>{ if(/^got it$/i.test(x.innerText.trim())&&x.offsetParent) x.click(); })"); await pg.wait_for_timeout(1500); return b, pg, err
async def eins(p, o, sem):
    async with sem:
        b, pg, err = await auf(p, GAME, o); r = await pg.evaluate(PRUEF); z = ''
        if BILD:
            from PIL import Image, ImageChops
            os.makedirs(BILD, exist_ok=True); await pg.evaluate(STILL); await pg.screenshot(path=f'{BILD}/{o}_neu.png'); await b.close(); b, pg, _ = await auf(p, ALT, o); await pg.evaluate(STILL); await pg.screenshot(path=f'{BILD}/{o}_alt.png')
            d = ImageChops.difference(Image.open(f'{BILD}/{o}_alt.png').convert('L'), Image.open(f'{BILD}/{o}_neu.png').convert('L')); h = d.histogram(); z = f' Bildpunkte mit Abweichung >24: {100 * sum(h[25:]) / sum(h):.2f} % in {d.point(lambda v: 255 if v > 24 else 0).getbbox()}'
        await b.close(); ok = not r['bad'] and not r['frei'] and not r['steht'] and not err; print('ok  ' if ok else 'FEHL', o, r, err[:2], z, flush=True); return ok
async def main():
    W = sys.argv[1:] or ALLE; sem = asyncio.Semaphore(int(os.environ.get('N', '4')))
    async with async_playwright() as p: R = await asyncio.gather(*[eins(p, o, sem) for o in W])
    print('ERGEBNIS', 'ok' if all(R) else 'FEHLER'); sys.exit(0 if all(R) else 1)
if __name__ == "__main__": asyncio.run(main())
