"""26.12.: Der Lichtschein der Khepri-Sonne folgt ihr nach einem Platzwechsel (Umstellen, Beschwoerung, Tod daneben).
Aufruf: GAME=/tmp/x/g.html OUT=ordner/ python3 tests/khepri_licht_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); OUT=os.environ.get('OUT'); fails=[]
def ck(n,ok,x=''):
    print('ok  ' if ok else 'FAIL',n,x)
    if not ok: fails.append(n)
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kwspalten_t.py')).read(); START=src.split('START="',1)[1].split('"\n',1)[0].replace("S.biome='forest'","OPT.light=2; S.biome='desert'; BIOMES.desert.boss='khepri'").replace("startFight('normal')","startFight('boss')")
DIFF="""() => { const el=document.querySelector('#enemySide .unit:not(.dead) .sprite > svg [data-lt="ksun"]'), m=el&&el.getScreenCTM(), r=document.getElementById('stage').getBoundingClientRect(), k=r.width/1280, s=LTFX.scene&&LTFX.scene.main; return !el||!s?{nix:[!!el,s&&s.t]}:{t:s.t,d:Math.round(Math.hypot((m.e-r.left)/k-s.x,(m.f-r.top)/k-s.y)),x:Math.round((m.e-r.left)/k),licht:Math.round(s.x)}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(2000); await pg.evaluate("()=>{ const n=()=>[...document.querySelectorAll('button')].filter(b=>/^Got it$/i.test(b.textContent.trim())).forEach(b=>b.click()); n(); setInterval(n,150); }"); await pg.evaluate(START); await pg.wait_for_timeout(5000)
        d=await pg.evaluate(DIFF); ck('Start',d.get('d',99)<14,d)
        if OUT: await pg.screenshot(path=OUT+'sonne_vor.png')
        await pg.evaluate("()=>{ const side=document.getElementById('enemySide'), b=S.enemies.find(e=>e.boss).el; const d=document.createElement('div'); d.className='tn'; d.style.cssText='width:150px;height:150px;flex:none'; krFlip(()=>side.append(d)); }"); await pg.wait_for_timeout(3200)
        d2=await pg.evaluate(DIFF); ck('nach Umstellen',d2.get('d',99)<14 and abs(d2['x']-d['x'])>30,d2)
        if OUT: await pg.screenshot(path=OUT+'sonne_nach.png')
        await pg.evaluate("()=>{ krFlip(()=>document.querySelector('#enemySide .tn').remove()); }"); await pg.wait_for_timeout(3200); d3=await pg.evaluate(DIFF); ck('nach Wegfall daneben',d3.get('d',99)<14,d3)
        ck('keine Fehler',not er,er[:2]); await b.close(); print('ERGEBNIS','alles ok' if not fails else fails); sys.exit(1 if fails else 0)
asyncio.run(main())
