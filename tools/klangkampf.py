"""Was hoert man, wenn wirklich zugeschlagen wird? Spielt je Klasse Angriffskarten und einen Gegnerzug in Echtzeit und misst die Lautheit rund um jeden Treffer (nur Effekte, Musik aus).
  GAME=x.html python3 tools/klangkampf.py held:spec ...      ohne Angabe: alle Klassen"""
import asyncio, base64, collections, json, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); W = sys.argv[1:]; sys.argv = sys.argv[:1]
import klangmess as K
from playwright.async_api import async_playwright
LOG = """()=>{ window.__EV=[]; const t=()=>(performance.now()-__REAL)/1000; const s=AUDIO.sfx; AUDIO.sfx=function(n,o){ __EV.push([t(),'s',n+(o&&o.k?':'+o.k:'')+(o&&o.hero?':hero':'')]); return s.apply(this,arguments); };
 const f=floatText; floatText=function(u,x,c){ if(!PREVIEW&&(c==='dmg'||c==='blk')) __EV.push([t(),u.hero?'H':'E',String(x)]); return f.apply(this,arguments); }; }"""
async def eins(p, hs, sem):
    async with sem:
        h, sp = hs.split(':'); b, pg = await K.seite(p, 60); r = {}
        try:
            await pg.evaluate("()=>{ window.__REAL=performance.now(); AUDIO.resume(); OPT.vol=80; OPT.sfx=80; OPT.music=0; AUDIO.volumes(); }")
            await pg.evaluate("([h,s])=>dispatch({t:'start',seed:7,roles:{[h]:'host'},party:[h],specs:{[h]:s},mode:'solo'})", [h, sp]); await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>{ (async()=>{ S.biome='forest'; S.room=2; await startFight('normal'); })(); }"); await pg.wait_for_timeout(4500); await pg.evaluate(LOG)
            for i in range(6):
                n = await pg.evaluate("""([i])=>{ const h=viewHero(); if(!h||S.phase!=='hero'||!S.enemies.some(e=>!e.dead)) return ''; S.enemies.forEach(e=>{ if(!e.dead){ e.hp=e.maxHp=900; e.block=0; } }); const L=Object.keys(CARDS).filter(k=>CARDS[k].spec===h.spec&&CARDS[k].type==='attack'&&!CARDS[k].noPool&&!CARDS[k].token&&CARDS[k].cost<=3); if(!L.length) return ''; const k=L[(i*3)%L.length]; h.energy=8; h.hand.length=0; h.hand.push({key:k,id:'kt'+i,gems:[]}); renderHand(); const e=S.enemies.filter(x=>!x.dead)[0]; dispatch({t:'play',h:h.id,c:'kt'+i,card:'kt'+i,target:e.id,tgt:e.id}); return k; }""", [i]); await pg.wait_for_timeout(2600)
            await pg.evaluate("()=>{ const h=viewHero(); if(!h||S.phase!=='hero') return; h.hp=h.maxHp=400; h.block=0; dispatch({t:'end',h:h.id}); }"); await pg.wait_for_timeout(9000)
            ev = await pg.evaluate("__EV"); x = np.frombuffer(base64.b64decode(await pg.evaluate(K.RENDER)), np.int16) / 32768; k = K.kurve(x)
            lv = lambda t: float(max(k[max(0, int((t - .12) / .01)):int((t + .22) / .01)], default=-120))
            for art in 'EH':
                T = [e[0] for e in ev if e[1] == art and e[0] < 57]; T = [t for i, t in enumerate(T) if not i or t - T[i - 1] > .15]; V = [round(lv(t)) for t in T]; hit = sum(any(s[1] == 's' and s[2].startswith('hit') and abs(s[0] - t) < .16 for s in ev) for t in T); r[art] = (V, hit)
            r['ohne'] = [e for e in ev if e[1]=='H'][:6]; r['s'] = collections.Counter(e[2] for e in ev if e[1] == 's').most_common(12)
        except Exception as e: r = {'fehler': str(e)[:150]}
        await b.close(); return hs, r
async def main():
    async with async_playwright() as p:
        L = W
        if not L: b, pg = await K.seite(p, 5); L = await pg.evaluate("()=>Object.keys(SPECS).flatMap(h=>(Array.isArray(SPECS[h])?SPECS[h].map(x=>x.id||x.key||x):Object.keys(SPECS[h])).map(s=>h+':'+s))"); await b.close()
        sem = asyncio.Semaphore(5)
        for f in asyncio.as_completed([eins(p, x, sem) for x in L]):
            hs, r = await f
            if 'fehler' in r: print(hs, r, flush=True); continue
            for a, n in (('E', 'auf Gegner'), ('H', 'von Gegnern')): V, h = r[a]; print(f'{hs:24s} {n:12s} Treffer {len(V):2d} mit hit-Klang {h:2d} | Mittel {np.mean(V) if V else 0:5.0f} dB | {V}', flush=True)
            print('     ', r['ohne'], r['s'], flush=True)
asyncio.run(main())
