"""26.12.: Endbildschirm als Host und als Gast in mehreren Fenstergroessen: Knopfzeile, XP-Kasten und Talentkasten ueberlappen nie, nichts ragt aus dem Bild.
Aufruf: GAME=/tmp/x/g.html [OUT=ordner/] python3 tests/recap_passt_t.py [n Helden]"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); OUT=os.environ.get('OUT'); fails=[]
START="""async()=>{ const W=m=>new Promise(r=>setTimeout(r,m)), H=['brawler','mage','eldritch','singer']; dispatch({t:'start',seed:5,roles:Object.fromEntries(H.map(h=>[h,'host'])),party:H,specs:{brawler:'streetfighter' in (window.X||{})?'streetfighter':Object.values(CARDS).find(c=>c.char==='brawler'&&c.spec)?.spec||'knockout',mage:'druid',eldritch:'dreamweaver',singer:'dissrapper'},mode:'solo'}); await W(1500); S.biome='forest'; S.room=3; startFight('normal'); await W(2500); }"""
ZEIG="""async rolle=>{ const W=m=>new Promise(r=>setTimeout(r,m)); document.querySelectorAll('#rcp').forEach(e=>e.remove()); const m=S.mode; S.mode=rolle==='gast'?'guest':'solo'; S.phase='over'; const ow=S.heroes; recapShow(true,true); await W(900); S.mode=m; const r=document.getElementById('rcp'), B=[...r.querySelectorAll('.rc-btns .mu-rx,.rc-btns button,.rc-btns .rc-wait')].map(e=>[e.className||e.id||e.textContent,e.getBoundingClientRect()]).filter(x=>x[1].width), o=[]; for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++){ const a=B[i][1], b=B[j][1], x=Math.min(a.right,b.right)-Math.max(a.left,b.left), y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top); if(x>.5&&y>.5) o.push(B[i][0]+' x '+B[j][0]+' '+Math.round(x)); } const raus=[...r.querySelectorAll('*')].filter(e=>{ if(!e.children.length&&!e.textContent.trim()) return 0; const q=e.getBoundingClientRect(); return q.width&&q.height&&!e.closest('svg')&&(q.left<-1||q.right>innerWidth+1||q.top<-1||q.bottom>innerHeight+1)&&+getComputedStyle(e).opacity>.05; }).slice(0,4).map(e=>(e.className||e.tagName)+' '+Math.round(e.getBoundingClientRect().top)); return {n:B.length,o,raus}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500); await pg.evaluate(START)
        for w,h in ((1280,720),(1600,810),(1896,941),(1920,1080),(1366,768),(1280,800),(1024,768),(2560,1080)):
            await pg.set_viewport_size({'width':w,'height':h}); await pg.wait_for_timeout(250)
            for r in ('host','gast'):
                x=await pg.evaluate(ZEIG,r); ok=x['n']>=5 and not x['o'] and not x['raus']; print('ok  ' if ok else 'FAIL',f'{w}x{h}',r,x)
                if not ok: fails.append((w,h,r))
                if OUT and (w,h) in ((1600,810),(1024,768)): await pg.screenshot(path=f'{OUT}{w}_{r}.png')
        print('Fehler',er[:2]); await b.close(); print('ERGEBNIS','alles ok' if not fails and not er else fails); sys.exit(1 if fails else 0)
asyncio.run(main())
