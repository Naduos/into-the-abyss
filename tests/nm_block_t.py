"""26.12.: Nightmare (volle Dream-Stapel) trifft erst Block, dann HP (Gegner und Helden); Vulnerable, Boss, Dream Eater.
Aufruf: GAME=/tmp/x/g.html OUT=ordner/ python3 tests/nm_block_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); OUT=os.environ.get('OUT'); fails=[]
def ck(n,ok,x=''):
    print('ok  ' if ok else 'FAIL',n,x)
    if not ok: fails.append(n)
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kwspalten_t.py')).read(); START=src.split('START="',1)[1].split('"\n',1)[0].replace("singer:'host',knight:'host',mage:'host'","eldritch:'host',knight:'host',mage:'host'").replace("['singer',","['eldritch',").replace("singer:'dissrapper'","eldritch:'dreamweaver'")
JS="""async () => { const e=S.enemies[0], h=S.heroes.knight, out={}; const f=(u,bl,st,n,o)=>{ u.dead=false; u.maxHp=200; u.hp=200; u.block=bl; u.status={...(st||{})}; u.passive={}; Object.assign(u,o||{}); if(u.hero) applyStatus(u,'dream',n); else addDream(u,n); const r=[u.block,200-u.hp,u.status.dream||0]; u.boss=false; return r; };
 out.ohne=f(e,0,null,10); out.teil=f(e,15,null,10); out.voll=f(e,100,null,10); out.vuln=f(e,15,{vulnerable:2},10); out.vuln0=f(e,0,{vulnerable:2},10); out.boss=f(e,5,null,10,{boss:true}); const m=HDB.dreamMax, v=Math.round(200*HDB.nmPct); out.held=[v,f(h,0,null,m),f(h,10,null,m),f(h,500,null,m)]; h.hp=h.maxHp; h.block=0; return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(2000); await pg.evaluate(START); r=await pg.evaluate(JS); print(r)
        ck('ohne Block 16 %',r['ohne']==[0,32,0]); ck('Block faengt einen Teil',r['teil']==[0,17,0]); ck('Block faengt alles',r['voll']==[68,0,0]); ck('Vulnerable',r['vuln'][0]==0 and abs(r['vuln'][1]-(r['vuln0'][1]-15))<=1); ck('Boss 8 %',r['boss']==[0,11,0]); v=r['held'][0]; ck('Helden',r['held'][1][1]==v and r['held'][2][:2]==[0,v-10] and r['held'][3][:2]==[500-v,0])
        ck('keine Fehler',not er,er[:2]); await b.close(); print('ERGEBNIS','alles ok' if not fails else fails); sys.exit(1 if fails else 0)
asyncio.run(main())
