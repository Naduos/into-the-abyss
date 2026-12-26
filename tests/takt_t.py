"""Test Hintergrundtakt: Tempo bleibt gleich, Anhalten von aussen (Frost, tote Einheit, Ziehen) wirkt und laeuft danach weiter, wartende Helden bewegen sich. GAME=x.html"""
import asyncio, sys, os, json
sys.argv = [sys.argv[0]]; sys.path.insert(0, '/home/claude/uebergabe/leistung')
import importlib.util
src = open('/home/claude/uebergabe/leistung/mess.py').read().replace('asyncio.run(main())', ''); sys.argv += ['karten']; M = {'__name__': 'm', '__file__': '/home/claude/uebergabe/leistung/mess.py'}; exec(compile(src, 'mess', 'exec'), M); p4 = M['p4']
async def main():
    f = []
    async with M['async_playwright']() as p:
        b, pg, errs = await p4.boot(p, 'citadel_boss'); await pg.wait_for_timeout(2000)
        r = await pg.evaluate("""async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)), L=[...TAKT.svgs].filter(s=>s.isConnected), o={svgs:L.length, an:TAKT.an.size};
          const s=L[0], a=s.getCurrentTime(), t=performance.now(); await w(4000); o.tempo=(s.getCurrentTime()-a)*1000/(performance.now()-t);
          const x=[...TAKT.an.keys()][0]; if(x){ const c=x.currentTime, q=performance.now(); await w(3000); o.css=(x.currentTime-c)/(performance.now()-q); }
          s.pauseAnimations(); const c=s.getCurrentTime(); o.zu=s.animationsPaused(); await w(1500); o.steht=s.getCurrentTime()===c; s.unpauseAnimations(); o.auf=s.animationsPaused(); await w(2500); o.weiter=s.getCurrentTime()-c; o.wieder=TAKT.svgs.has(s);
          if(window.FIGMAL) FIGMAL.on=false; if(window.FIGBILD){ FIGBILD.on=false; FIGBILD.wach(); } const pos=h=>[...h.el.querySelectorAll('.sprite [data-hp]')].map(e=>e.style.transform).join(); const H=heroList().filter(h=>h.el.classList.contains('idle')), A=H.map(pos); await w(1500); o.idle=H.length; o.idleBewegt=H.filter((h,i)=>pos(h)!==A[i]).length; return o; }""")
        print(json.dumps(r), errs[:3]); await b.close()
    for k, ok in {'svgs': r['svgs'] > 0, 'tempo': .9 < r['tempo'] < 1.1, 'css': 'css' not in r or .9 < r['css'] < 1.1, 'zu': r['zu'], 'steht': r['steht'], 'auf': not r['auf'], 'weiter': r['weiter'] > 1, 'wieder': r['wieder'], 'idle': r['idle'] == r['idleBewegt'], 'fehler': not errs}.items():
        if not ok: f.append(k)
    print('FEHLER ' + ','.join(f) if f else 'ok'); sys.exit(1 if f else 0)
asyncio.run(main())
