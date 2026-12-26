"""Kampfhintergrund aus dem Worker (wandbild.js) gegen die echte Zeichnung: alle Varianten im selben eingefrorenen Moment, Punkt fuer Punkt.
GAME=/tmp/x/g.html [TEIL=0/3] [NUR=clock,lake] [AUS=ordner] [G=1896x941@1] python3 tests/wandbild_t.py     Kanten duerfen anders geglaettet sein (Vergleich leicht weichgezeichnet), sonst nichts"""
import asyncio, io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import takt_alle_t as T
from playwright.async_api import async_playwright
from PIL import Image, ImageChops, ImageFilter, ImageStat
G = os.environ['GAME']; i, n = map(int, os.environ.get('TEIL', '0/1').split('/')); NUR = [x for x in os.environ.get('NUR', '').split(',') if x]; AUS = os.environ.get('AUS'); W, H, D = (lambda a: (int(a[0].split('x')[0]), int(a[0].split('x')[1]), float(a[1])))(os.environ.get('G', '1896x941@1').split('@'))
BAU = """async id=>{ const [k]=Object.entries(BIOME_VARS).find(([k,v])=>v.some(x=>x.id===id)); WANDBILD.on=false; delete WANDBILD.fix; window.__bgForce=id; S.biome=k; S.room=2; startFight('normal'); await new Promise(r=>setTimeout(r,2600)); OPT.tips=0; const s=document.querySelector('#wall svg'); TAKT.on=false; const A=s._fl.map(a=>[a,a.currentTime]); A.forEach(([a,t])=>{ a.pause(); a.currentTime=t; }); s.setCurrentTime(s._tt); window.__A=A; window.__s=s; await new Promise(r=>setTimeout(r,250)); return document.querySelector('#wall').dataset.bgvar; }"""
AN = """async()=>{ const s=window.__s; TAKT.on=true; window.__A.forEach(([a,t])=>{ a.play(); a.currentTime=t; }); await Promise.all(window.__A.map(([a])=>a.ready)); const n=document.timeline.currentTime; window.__A.forEach(([a,t])=>{ a.currentTime=t; }); const tt=s._tt, p=performance.now(); WANDBILD.fix=n; Object.defineProperty(s,'_tt',{configurable:true,get:()=>tt+(performance.now()-n)/1000,set(){}}); WANDBILD.on=true; for(let i=0;i<60&&!WANDBILD.an;i++) await new Promise(r=>setTimeout(r,200)); await new Promise(r=>setTimeout(r,300)); return {an:WANDBILD.an,warum:WANDBILD.warum,err:WANDBILD.err,ms:Math.round(WANDBILD.ms),plan:Math.round(WANDBILD.plan),teile:WANDBILD.teile,streifen:WANDBILD.streifen,mp:WANDBILD.mp,laengster:WANDBILD.laengster,grund:WANDBILD.grund}; }"""
async def main():
    schlecht = 0
    async with async_playwright() as p:
        if os.environ.get('GPU'): sys.path.insert(0, '/tmp/bt'); import gpuh; gpuh.patch(p)
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND', '--enable-unsafe-swiftshader']); pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=D); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:200]))
        await pg.add_init_script(T.SEED + "localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}));" + ("" if os.environ.get('GPU') else "{const g=OffscreenCanvas.prototype.getContext;}")); await pg.goto('file://' + os.path.abspath(G)); await pg.wait_for_timeout(3000)
        await pg.evaluate("dispatch({t:'start',seed:7,roles:{knight:'host'},party:['knight'],specs:{knight:'templar'},mode:'solo'})"); await pg.wait_for_timeout(1200)
        ids = await pg.evaluate("Object.values(BIOME_VARS).flat().map(v=>v.id)"); ids = [x for x in ids if not NUR or x in NUR][i::n]
        css = await pg.add_style_tag(content='body *{visibility:hidden}#wall,#wall *{visibility:visible}#ltFx,#floor{display:none!important}#arena,#hud,#hand{opacity:0!important}')
        for v in ids:
            g = await pg.evaluate(BAU, v); r = await pg.evaluate("()=>{const r=document.querySelector('#wall').getBoundingClientRect();return {x:Math.max(0,r.x),y:Math.max(0,r.y),width:Math.min(innerWidth,r.right)-Math.max(0,r.x),height:Math.min(innerHeight,r.bottom)-Math.max(0,r.y)}}")
            a = Image.open(io.BytesIO(await pg.screenshot(clip=r))).convert('RGB'); q = await pg.evaluate(AN); c = Image.open(io.BytesIO(await pg.screenshot(clip=r))).convert('RGB'); d = ImageChops.difference(a, c); f = lambda x: x.filter(ImageFilter.GaussianBlur(1.6)); e = ImageChops.difference(f(a), f(c)); m = sum(ImageStat.Stat(d).mean) / 3; h = e.convert('L').histogram(); z = sum(h[16:]); ok = q['an'] and m < 1 and z < 40; schlecht += not ok
            print('ok  ' if ok else 'ABW ', g, f'Mittel {m:.3f}  groesste {max(k for k, x in enumerate(h) if x)}  davon mehr als Kantenglaettung: {z}', q, flush=True)
            if AUS: a.save(f'{AUS}/{g}_alt.png'); c.save(f'{AUS}/{g}_neu.png'); d.point(lambda x: min(255, x * 4)).save(f'{AUS}/{g}_diff.png')
        print('Seitenfehler', err[:4], '  Abweichend:', schlecht); await b.close()
asyncio.run(main())
