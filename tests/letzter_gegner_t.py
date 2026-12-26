"""26.12. (Nutzer: Gegner overkilled, Kampf lief bis zum Zugende weiter): jede Karte gegen den letzten Gegner, der daran stirbt. Danach darf der Kampf nicht mehr laufen.
art hp1 = 1 HP, art nm = stirbt nur durch Nightmare (9 Dream, wenig HP).   Aufruf: GAME=/tmp/x/g.html python3 tests/letzter_gegner_t.py <held> <teil i/n> [karten,...]"""
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); HERO=sys.argv[1]; I,N=map(int,(sys.argv[2] if len(sys.argv)>2 else '0/1').split('/')); NUR=sys.argv[3].split(',') if len(sys.argv)>3 else None
SPEC={'eldritch':'dreamweaver','singer':'dissrapper','knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye','brawler':'knockout','soulbinder':'chainweaver'}
START="""async ([H,sp]) => { const W=m=>new Promise(r=>setTimeout(r,m)), O=H==='knight'?'mage':'knight'; dispatch({t:'start',seed:5,roles:{[H]:'host',[O]:'host'},party:[H,O],specs:{[H]:sp,[O]:O==='mage'?'elemental':'templar'},mode:'solo'}); await W(1200); S.biome='forest'; S.affix=null; S.room=3; startFight('normal'); await W(3500); OPT.speed=8; window.__v=0; victory=async()=>{ window.__v++; }; }"""
JS="""async ([H,k,art]) => { const W=m=>new Promise(r=>setTimeout(r,m)), h=S.heroes[H]; if(!CARDS[k]) return 'weg'; S.phase='hero'; __v=0; S.enemies.forEach((e,i)=>{ if(i){ e.dead=true; e.status={}; } }); const e=S.enemies[0]; e.dead=false; e.boss=false; e.regrowIn=0; e.passive={}; e.frozen=false; e.maxHp=art==='nm'?5000:60; e.hp=art==='nm'?700:1; e.block=0; e.nmBoost=0; e.status=art==='nm'?{dream:9}:{}; e._dq=[]; e.el.classList.remove('dead'); S.party.forEach(x=>{ const q=S.heroes[x]; q.dead=false; q.hp=q.maxHp=200; q.block=0; q.status={}; q.turnDone=false; q.energy=9; }); S.active=H; h.spec=CARDS[k].spec||h.spec; const c=newCard(k); h.hand=[c]; dispatch({t:'play',h:H,card:c.id,target:e.id});
 for(let i=0;i<80;i++){ await W(25); const o=document.querySelector('.choice-ov,#pickOv,.pick-ov'); if(o) break; if(!qRunning&&!Q.length&&i>2) break; } await W(30); if(S.phase==='won'||__v) return (art==='nm'?'ok-tot':'ok'); if(qRunning){ S.runId++; Q.length=0; qRunning=false; return 'haengt/Wahl'; } if(e.hp<=0||e.dead) return 'OFFEN hp='+e.hp+' dead='+!!e.dead+' phase='+S.phase; return 'lebt'; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:160]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500); await pg.evaluate(START,[HERO,SPEC[HERO]])
        K=await pg.evaluate("H=>{ const sp=new Set(Object.values(CARDS).filter(c=>c.char===H).map(c=>c.spec).filter(Boolean)); (typeof SPECS!=='undefined'&&SPECS[H]?Object.keys(SPECS[H].specs||SPECS[H]):[]).forEach(x=>sp.add(x)); return Object.keys(CARDS).filter(k=>{ const c=CARDS[k]; return (c.char===H||sp.has(c.spec))&&(c.type==='attack'||c.type==='skill'||c.type==='block'||c.type==='buff'); }); }",HERO)
        K=NUR or K[I::N]; Z={}; bad=[]
        for k in K:
            for a in ('hp1','nm'):
                try: r=await asyncio.wait_for(pg.evaluate(JS,[HERO,k,a]),6)
                except Exception as x: r='FEHLER '+str(x)[:80]
                Z[r.split(' ')[0]]=Z.get(r.split(' ')[0],0)+1
                if r.startswith(('OFFEN','FEHLER')): bad.append((k,a,r)); print('FAIL',k,a,r,flush=True)
        await b.close(); print(HERO,len(K),'Karten',Z,'Seitenfehler',list(dict.fromkeys(er))[:2]); print('ERGEBNIS','alles ok' if not bad else f'{len(bad)} offen')
asyncio.run(main())
