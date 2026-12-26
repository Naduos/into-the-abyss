"""26.12.: stirbt der letzte Gegner am Zugende eines einzelnen Helden oder ganz ohne Aktion, ist der Kampf sofort gewonnen (Solo und Koop, Hash gleich).
Aufruf: GAME=/tmp/x/g.html python3 tests/siegnetz_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); fails=[]
def ck(n,ok,x=''):
    print('ok  ' if ok else 'FAIL',n,x)
    if not ok: fails.append(n)
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kwspalten_t.py')).read(); START=src.split('START="',1)[1].split('"\n',1)[0]
JS="""async art=>{ const W=m=>new Promise(r=>setTimeout(r,m)); S.phase='hero'; window.__v=0; if(!window.__ov){ window.__ov=victory; victory=async()=>{ __v++; S.phase='post'; }; } S.enemies.forEach((e,i)=>{ e.dead=!!i; e.regrowIn=0; e.passive={}; e.status={}; e.hp=50; e.maxHp=50; }); S.party.forEach(k=>{ S.heroes[k].turnDone=false; S.heroes[k].hp=60; }); S.active='singer'; const e=S.enemies[0];
 if(art==='ende'){ const o=endHeroTurn; endHeroTurn=async function(){ endHeroTurn=o; const r=await o.apply(this,arguments); loseHP(e,999,'dmg'); return r; }; dispatch({t:'end',h:'singer'}); } else if(art==='tot'){ const o=endHeroTurn; endHeroTurn=async function(){ endHeroTurn=o; const r=await o.apply(this,arguments); loseHP(e,999,'dmg'); killEnemy(e); return r; }; dispatch({t:'end',h:'singer'}); } else if(art==='idle') loseHP(e,999,'dmg'); else { await W(1800); return {v:__v,ph:S.phase,hp:e.hp}; } await W(3000); return {v:__v,ph:S.phase,hp:e.hp,dead:!!e.dead}; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500); await pg.evaluate(START)
        for a,n in (('ende','stirbt am Zugende eines Helden'),('tot','schon tot, Kampf offen'),('idle','stirbt ohne Aktion')): r=await pg.evaluate(JS,a); ck(n,r['v']==1 and r['dead'],r)
        r=await pg.evaluate(JS,'lebt'); ck('lebender Gegner: kein Sieg',r['v']==0 and r['ph']=='hero',r); ck('keine Fehler',not er,er[:2]); await b.close(); print('ERGEBNIS','alles ok' if not fails else fails); sys.exit(1 if fails else 0)
asyncio.run(main())
