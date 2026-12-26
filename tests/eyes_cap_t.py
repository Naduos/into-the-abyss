"""26.12.: A Thousand Sleeping Eyes: je Effekt (+1 Dream, Karte je Nightmare) hoechstens 3-mal pro Runde, neue Runde zaehlt neu, Vorschau verbraucht nichts.
Aufruf: GAME=/tmp/x/g.html python3 tests/eyes_cap_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); fails=[]
def ck(n,ok,x=''):
    print('ok  ' if ok else 'FAIL',n,x)
    if not ok: fails.append(n)
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kwspalten_t.py')).read(); START=src.split('START="',1)[1].split('"\n',1)[0].replace("singer:'host',knight:'host',mage:'host'","eldritch:'host',knight:'host',mage:'host'").replace("['singer',","['eldritch',")
JS="""async () => { const h=S.heroes.eldritch, out={}; h.spec='dreamweaver'; h.status.sleepingeyes=1; const es=alive(); es.forEach(e=>{ e.maxHp=e.hp=900; e.block=0; e.passive={}; e.status={}; });
 const hit=async()=>{ const e=alive()[0]; e.status={dream:1}; e.hp=900; h.energy=6; h.turnDone=false; const c=newCard('dw2_afterimage'); c.key='dw2_afterimage'; h.hand=[c]; await playCard(h,0,e); await new Promise(r=>setTimeout(r,500)); return (e.status.dream||0)-1; };
 out.runde=[]; for(let i=0;i<5;i++) out.runde.push(await hit()); out.z=h.eyesN&&{...h.eyesN};
 S.round++; out.neu=await hit();
 S.round++; h.hand=[]; h.deck=h.drawPile||h.deck; out.karten=[]; for(let i=0;i<5;i++){ const e=alive()[0]; e.hp=900; e.status={}; h.hand=[]; const n0=h.hand.length; addDream(e,10); out.karten.push(h.hand.length-n0); }
 h.status={sleepingeyes:1}; out.txt=(()=>{ const c=newCard('sleepingeyes'), d=document.createElement('div'); d.append(makeCard(c,h)); return d.textContent; })(); return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(2000); await pg.evaluate(START); r=await pg.evaluate(JS); print(r)
        ck('Angriffe: 3-mal +2, dann nur +1',r['runde']==[2,2,2,1,1]); ck('neue Runde zaehlt neu',r['neu']==2); ck('Nightmare: 3 Karten, dann keine',r['karten']==[1,1,1,0,0]); ck('Text','max 3 times per round' in r['txt'])
        ck('keine Fehler',not er,er[:2]); await b.close(); print('ERGEBNIS','alles ok' if not fails else fails); sys.exit(1 if fails else 0)
asyncio.run(main())
