"""26.12.: Bestenliste: nie zwei Hinweiskaesten aufeinander (Profilkarte und Klassen-Symbol), Back-Knopf liegt frei, auch nach schnellem Zeigerwechsel.
GAME=/tmp/x/g.html [OUT=ordner/] python3 tests/lb_hinweis_t.py"""
import asyncio, os
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); OUT=os.environ.get('OUT'); bad=0
def ok(c,t):
    global bad; bad+=not c; print('ok  ' if c else 'FAIL',t)
KAST="""()=>[...document.body.children].filter(e=>{ const c=getComputedStyle(e),r=e.getBoundingClientRect(); return e.id!=='lbWin'&&c.position==='fixed'&&r.width>20&&r.width<500&&r.height>12&&r.height<300&&+c.opacity>.05&&c.visibility!=='hidden'&&c.display!=='none'&&+c.zIndex>50&&(e.innerText||'').trim(); }).map(e=>{ const r=e.getBoundingClientRect(); return [e.id||e.className,(e.innerText||'').replace(/\\n/g,' / ').slice(0,50),r.left,r.top,r.right,r.bottom]; })"""
def ueber(K): return [(a[:2],b[:2]) for i,a in enumerate(K) for b in K[i+1:] if a[2]<b[4] and b[2]<a[4] and a[3]<b[5] and b[3]<a[5]]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); er=[]
        for w,h in ((1896,941),(1280,720)):
            pg=await b.new_page(viewport={'width':w,'height':h}); pg.on('pageerror',lambda e: er.append(str(e)[:200]))
            await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
            await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{ lbSet(LB_KEY.name,'Test'); lbTestMock(true,1); lbOpen(); }"); await pg.wait_for_timeout(1500)
            n=await pg.locator('.lb-row').count(); ok(n>3,f'{w}: {n} Zeilen')
            for i in range(min(4,n)):
                Z=pg.locator('.lb-row').nth(i); alle=[]
                for sel in ('.ck-av','.lb-ci','.lb-nm','.lb-ci','.ck-av'):
                    L=Z.locator(sel).first
                    if not await L.count(): continue
                    await L.hover(); 
                    for ms in (30,250,900):
                        await pg.wait_for_timeout(ms); K=await pg.evaluate(KAST); u=ueber(K); alle.append(len(K))
                        if u: ok(False,f'{w} Rang {i+1} {sel} nach {ms} ms: {u}')
                    if OUT and w==1896 and i==0: await pg.screenshot(path=f'{OUT}rang{i+1}_{sel[1:]}.png',clip={'x':300,'y':0,'width':900,'height':520})
                ok(max(alle or [0])<=1,f'{w} Rang {i+1}: hoechstens ein Kasten ({alle})')
            await pg.mouse.move(5,5); await pg.locator('.lb-row').first.click(); await pg.wait_for_timeout(1200)
            r=await pg.evaluate("()=>{ const a=document.getElementById('lbBack').getBoundingClientRect(),q=document.querySelector('.lb-prof'),t=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2); const c=q.getBoundingClientRect(); return [t&&t.id, c.width>0&&c.left<a.right&&a.left<c.right&&c.top<a.bottom&&a.top<c.bottom]; }"); ok(r==['lbBack',False],f'{w} Back-Knopf frei {r}')
            if OUT and w==1896: await pg.screenshot(path=OUT+'details.png')
            await pg.locator('#lbBack').click(); await pg.wait_for_timeout(400); ok(await pg.locator('.lb-prof').is_visible(),f'{w} Namensschild in der Liste wieder da'); await pg.close()
        ok(not er,f'keine Fehler {er[:2]}'); await b.close()
    print('ERGEBNIS','alles ok' if not bad else f'{bad} FAIL')
asyncio.run(main())
