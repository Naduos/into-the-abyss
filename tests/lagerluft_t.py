#!/usr/bin/env python3
"""Lagerfeuer: Figuren stehen frei, nichts wird abgeschnitten.
Misst im echten Lagerfeuer den Umriss der Helden (samt Waffe, Fluegel, Schweif, Namensschild, in Ruhe und in der Rasthaltung) gegen
1) jede Kulisse, die auf ihrer Tiefe stehen koennte (.lg-pr in ev2/c30/campscene.js) und jede Lagerdeko: mindestens 12 px Luft,
2) dieselbe Figur ohne jede Beschneidung: es darf kein Stueck fehlen (abgeschnittene Barbaren-Axt, 0.9.26).
GAME=... python3 tests/lagerluft_t.py [alle]   Standard: breite Figuren, 1-4 Helden, 16:9, 16:10, 4:3, 21:9; "alle": alle Helden und Formen (nur 4 Helden, 16:9). NUR=1024x768,1920x1080 nur diese Groessen (ganzer Lauf rund 8 min). Bei Fehlern Bild nach /tmp/lagerluft_*.png"""
import asyncio, io, os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R + '/tools'); os.environ.setdefault('GAME', '/home/claude/src/game.html')
import numpy as np
import hero_atk_view as V
from PIL import Image
from playwright.async_api import async_playwright
CLS={'templar':'knight','barbarian':'knight','gladiator':'knight','thief':'assassin','assassin':'assassin','deathbringer':'assassin','deadeye':'ranger','stormweaver':'ranger','rift':'ranger','celestial':'mage','elemental':'mage','druid':'mage','dissrapper':'singer','melody':'singer','popidol':'singer','knockout':'brawler','drunkmaster':'brawler','nightfighter':'brawler','dreamweaver':'eldritch','acolyte':'eldritch','tidecaller':'eldritch','chainweaver':'soulbinder','runebinder':'soulbinder','soulforger':'soulbinder'}
CAMP="""o=>{ S.enemies.forEach(e=>e.el&&e.el.remove()); S.enemies=[]; S.biome=o.biome; S.phase='post'; S.active=null; S.busy=false; S.post={}; S.party.forEach((id,i)=>{ const h=S.heroes[id]; h.hp=Math.round(h.maxHp*(o.hp||.55)); S.post[id]={kind:'camp',picked:true,gemsDone:true,ready:false}; }); hideAllScreens(); roomScreen.innerHTML=''; S.postPick=null; if(o.look){ const m=metaLoad(); m.look={...(m.look||{}),camp:o.look}; cosmLook=((f)=>function(){ return {...f.apply(this,arguments),camp:o.look}; })(cosmLook); }
 document.querySelectorAll('#overlay,#banner,#biomeIntro').forEach(e=>e.classList.remove('show')); if(o.wait){ S.party.forEach(x=>{S.post[x].campDone=S.post[x].ready=true; S.post[x].restDone=true;}); c3CampWait(); } else showCamp(S.heroes[S.party[0]],S.post[S.party[0]]); }"""
async def camp(p,specs,biome='forest',w=1280,h=720,scale=1,js=None,**k):
    o={'party':[CLS[s] for s in specs],'specs':specs,'biome':biome if biome!='xx' else 'forest','foes':['oakshield'],'scale':scale,**k.get('o',{})}
    b,pg=await V.open_game(p,o,w,h)
    if js: await pg.add_script_tag(content=open(js).read())
    await pg.evaluate(CAMP,{'biome':biome,**{x:y for x,y in k.items() if x!='o'}}); await step(pg,400); return b, pg
async def step(pg,ms,d=33.34):
    t=0
    while t<ms-.1: await pg.evaluate('s=>CLK.step(s)',min(d,ms-t)); t+=d
async def shot(pg,clip=None): return Image.open(io.BytesIO(await pg.screenshot(type='png',**({'clip':dict(zip(('x','y','width','height'),clip))} if clip else {})))).convert('RGB')
def edge(m):
    e=m.copy(); e[1:-1,1:-1]&=~(m[:-2,1:-1]&m[2:,1:-1]&m[1:-1,:-2]&m[1:-1,2:]); return np.argwhere(e).astype('float32')
def dist(M,U):
    # Randpunkte von M mit Abstand zum naechsten Punkt von U
    A,B=edge(M),edge(U); o=[]
    for i in range(0,len(A),500): d=A[i:i+500,None]-B[None]; o.append(np.sqrt((d*d).sum(2).min(1)))
    o=np.concatenate(o) if o else np.array([]); 
    if len(o): o[U[A[:,0].astype(int),A[:,1].astype(int)]]=0
    return A,o
CSS="#roomScreen *{animation-play-state:running}.lz *{}body.lz #roomScreen .shx-ui,body.lz .cpx-fire,body.lz .cpx-fig::after,body.lz .cpx-fig::before,body.lz .czd,body.lz #topbar{visibility:hidden!important}body.lz .cpx-fig,body.lz .cpx-hero,body.lz .cpx-fig svg{filter:none!important}body.lz.lf .shx-bg{visibility:hidden!important}body.lz,body.lz #roomScreen{background:#ff00ff!important}body.lz.ls .cpx-scene{visibility:hidden!important}body.lz.ls .cpx-scene *{visibility:hidden!important}body.lz.ls .shx-bg svg *{visibility:hidden}body.lz.ls .shx-bg svg .lg-pr,body.lz.ls .shx-bg svg .lg-pr *{visibility:visible!important}body.lz.ls .shx-bg,body.lz.ls .shx-bg svg{background:#ff00ff!important}body.lz.ls [fill^='url(#'][fill*='li)'],body.lz.ls [fill^='url(#'][fill*='lp)']{display:none}body.lz.ld .shx-bg svg .lg-pr,body.lz.ld .shx-bg svg .lg-pr *{visibility:hidden!important}body.lz.ld .shx-bg svg .czd-layer,body.lz.ld .shx-bg svg .czd-layer *{visibility:visible!important}body.lo #roomScreen,body.lo .cpx-scene,body.lo .cpx-side,body.lo .cpx-hero,body.lo .cpx-fig,body.lo .cpx-fig>svg{overflow:visible!important;clip-path:none!important;contain:none!important;mask:none!important}"
SWAP="""k=>{ document.querySelectorAll('.cpx-scene .cpx-fig').forEach(f=>{ const s=f.querySelector('svg'); const d=document.createElement('div'); d.innerHTML=svgUid(HR_ART[k]); const n=d.querySelector('svg'); n.setAttribute('width',s.getAttribute('width')); n.setAttribute('height',s.getAttribute('height')); if(s.getAttribute('style')) n.setAttribute('style',s.getAttribute('style')); s.replaceWith(n); }); }"""
def mask(im):
    a=np.asarray(im).astype(int); m=(abs(a[...,0]-255)+a[...,1]+abs(a[...,2]-255))>120; m[:int(len(m)*.1)]=False; return m
ALL = 'alle' in sys.argv; NUR = os.environ.get('NUR', '').split(',') if os.environ.get('NUR') else None; WIDE = ['stormweaver', 'druid_b_spider', 'celestial_wrath', 'elemental', 'barbarian', 'rift', 'melody']; MIN = 12
async def cam(pg, bi):
    await pg.evaluate("()=>document.body.classList.remove('lz','lf','ls','ld')"); await pg.evaluate(CAMP, {'biome': bi}); await step(pg, 200)
async def main():
    bad = 0
    async with async_playwright() as p:
        b, pg = await camp(p, ['barbarian', 'rift', 'celestial', 'melody'], 'forest'); await pg.add_style_tag(content=CSS); await pg.evaluate("()=>{window._P=S.party.slice(); window._cl=cosmLook; window._dk=null; cosmLook=function(){ return {..._cl.apply(this,arguments), camp:_dk}; }}")
        keys = await pg.evaluate("()=>Object.keys(HR6.FIG).filter(k=>HR_ART[k]&&!/^(spirit_|druid$)/.test(k))") if ALL else WIDE; decos = await pg.evaluate("()=>Object.keys(CAMP_DECO)")
        for (w, h), n in [((1280, 720), 4)] if ALL else [((1280, 720), 1), ((1280, 720), 2), ((1280, 720), 3), ((1280, 720), 4), ((1280, 800), 4), ((1024, 768), 4), ((1920, 1080), 4), ((2560, 1080), 4)]:
            if NUR and f'{w}x{h}' not in NUR: continue
            await pg.set_viewport_size({'width': w, 'height': h}); await step(pg, 100); await pg.evaluate("n=>{S.party=_P.slice(0,n); _dk=null}", n); await cam(pg, 'forest'); await pg.evaluate("()=>document.body.classList.add('lz','lf')"); U = None
            for k in keys:
                await pg.evaluate(SWAP, k); await step(pg, 100); await pg.evaluate("()=>document.querySelectorAll('.cpx-fig svg').forEach(s=>HR6.play(s,'castCamp'))"); m = None
                for t in (60, 500, 700): await step(pg, t, 60); a = mask(await shot(pg)); m = a if m is None else m | a
                await pg.evaluate("()=>document.body.classList.add('lo')"); cut = int((mask(await shot(pg)) & ~a).sum()); await pg.evaluate("()=>document.body.classList.remove('lo')")
                if cut > 40: bad += 1; print('FAIL abgeschnitten', w, h, n, k, cut, 'Pixel', flush=True)
                U = m if U is None else U | m
            for what in ['forest', 'night', 'mountain', 'desert', 'citadel'] + ([] if n != 4 or ALL else ['deko:' + d for d in decos]):
                d = what[5:] if what.startswith('deko:') else None; await pg.evaluate("d=>{_dk=d}", d); await cam(pg, 'forest' if d else what); await step(pg, 600, 60); await pg.evaluate("d=>document.body.classList.add('lz','ls',...(d?['ld']:[]))", d); M = None
                for t in range(3): await step(pg, 900, 300); a = mask(await shot(pg)); M = a if M is None else M | a
                A, q = dist(M, U); x = float(q.min()) if len(q) else 999; ok = x >= MIN; print('OK  ' if ok else 'FAIL', w, h, n, 'Helden', what, 'Abstand', round(x, 1), flush=True)
                if not ok: bad += 1; o = np.zeros((h, w, 3), 'uint8'); o[M] = (90, 200, 90); o[U] = (200, 120, 60); o[M & U] = (255, 0, 0); Image.fromarray(o).save(f"/tmp/lagerluft_{what.replace(':', '_')}_{w}x{h}_{n}.png")
        await b.close()
    print('LAGERLUFT', 'FEHLER ' + str(bad) if bad else 'ok'); sys.exit(1 if bad else 0)
asyncio.run(main())
