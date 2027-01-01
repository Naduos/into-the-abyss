"""01.01.: Settle Out of Court und Breach of Contract im Koop, der Gast spielt sie. Host + 2 Gaeste muessen gleich bleiben.
Aufruf: GAME=/tmp/x/g.html python3 tests/sf_bribe2_coop_t.py"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
SRC=open('/home/claude/dev/tests/coop_desync.py').read(); INIT=SRC.split('INIT = """')[1].split('"""')[0]
GAME=os.environ.get('GAME'); SEED=int(sys.argv[1]) if len(sys.argv)>1 else 7; N=int(sys.argv[2]) if len(sys.argv)>2 else 5; OUT=os.environ.get('OUT','/tmp/wv')
KINDS=(os.environ.get('KINDS') or 'normal,camp,shop,event,elite').split(',')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
        pages={}; errs=[]
        async def mk(name):
            ctx=await b.new_context(viewport={'width':1280,'height':720}); pg=await ctx.new_page()
            pg.on('pageerror',lambda e: errs.append(name+': '+str(e)[:200]))
            async def relay(m):
                for n,o in list(pages.items()):
                    if n!=name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)",json.loads(m)))
            await pg.expose_function('relay',relay); await pg.add_init_script(INIT+f"window.__me='{name}';try{{localStorage.setItem('dc-tips',JSON.stringify({{v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}}))}}catch(e){{}}")
            await pg.goto('file://'+GAME); await pg.wait_for_function("typeof dispatch==='function'&&typeof NET!=='undefined'&&!!NET.room",timeout=20000); pages[name]=pg; await pg.evaluate(f"OPT.name='{name}'"); return pg
        T0=time.time(); lg=lambda *a: print('%5.1fs'%(time.time()-T0),*a,flush=True)
        H=await mk('host'); lg('host da'); ROL={'knight':'host','brawler':'host','ranger':'host'}
        await H.evaluate("([r,s])=>dispatch({t:'start',seed:s,roles:r,party:Object.keys(r),mode:'solo',specs:{knight:'templar',brawler:'nightfighter',ranger:'deadeye'}})",[ROL,SEED])
        await H.wait_for_timeout(2500); await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(500); code=await H.evaluate('NET.code'); lg('code',code)
        for nm in ('g1','g2'):
            q=await mk(nm); await q.evaluate(f"joinGame('{code}')"); await q.wait_for_function("S.runActive&&!NET.lateJoin&&!busy()",timeout=30000); lg(nm,'da')
        await H.evaluate("hostCommit({t:'assign',roles:{brawler:'g1',ranger:'g2'}})"); await H.evaluate("closeMenu()"); await H.wait_for_timeout(1000)
        P=[('host',H),('g1',pages['g1']),('g2',pages['g2'])]
        print('Plaetze',[await q.evaluate("NET.mySlot||'host'") for _,q in P],flush=True)
        async def each(js): return [await q.evaluate(js) for _,q in P]
        bad=0; G=pages['g1']; RU="(async()=>{for(let i=0;i<150&&(busy()||S.phase!=='hero');i++)await new Promise(r=>setTimeout(r,80)); return S.phase})()"
        await asyncio.gather(*[q.evaluate("(async()=>{S.biome='forest';setBiomeBg('forest');S.biomeOk={};document.getElementById('biomeIntro')?.classList.remove('show');S.room=6;S.phase='map';S.enemies=[];await startFight('normal')})()") for _,q in P]); await each(RU)
        IDS=await each("S.enemies.map(e=>e.id).join()+'|'+stateHash()"); lg('Kampf',IDS)
        await each("(()=>{const h=S.heroes.brawler,e=alive()[0];h.gold=50;h.energy=5;e.maxHp=e.hp=400;e.status={owed:7};h.hand=['sfg_settle','sfg_breach'].map((k,i)=>({id:90001+i,key:k,gems:[]}));renderHand();updateUnit(e)})()")
        for c in (90001,90002): await G.evaluate(f"dispatch({{t:'play',h:'brawler',card:{c},target:alive()[0].id}})"); await asyncio.sleep(1); await each(RU)
        Z="(()=>{const e=S.enemies[0];return [e.status.sfBribed||0,e.status.owed||0,e.status.sfFine||0,S.heroes.brawler.gold,stateHash()]})()"
        z=await each(Z); ok=z[0]==z[1]==z[2] and z[0][:4]==[5,1,5,40]; bad+=not ok; print('OK  ' if ok else 'FAIL','Gast spielt beide Karten',z,flush=True)
        await each("(()=>{for(const x of alive()){x.intent={dmg:3,name:'Attack'};x.intentDone=false}})()"); rd=await H.evaluate("S.round")
        for nm,h in (('host','knight'),('g1','brawler'),('g2','ranger')): await dict(P)[nm].evaluate(f"dispatch({{t:'end',h:'{h}'}})")
        for _,q in P: await q.wait_for_function(f"S.round>{rd}&&S.phase==='hero'&&!busy()",timeout=40000)
        z=await each(Z); ok=z[0]==z[1]==z[2] and z[0][:3]==[4,6,5]; bad+=not ok; print('OK  ' if ok else 'FAIL','nach dem Gegnerzug',z,flush=True)
        print('Seitenfehler',errs[:4]); print('ERGEBNIS', 'alles ok' if not bad else f'{bad} blockiert'); await b.close()
asyncio.run(main())
