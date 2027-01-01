"""Wegwahl im Koop: jeder Gast muss sofort abstimmen koennen, egal wer zuerst klickt. Echte Mausklicks, Host + 2 Gaeste.
Aufruf: GAME=/tmp/x/g.html python3 tests/wegwahl_coop_t.py [seed]"""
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
        H=await mk('host'); lg('host da'); ROL={'knight':'host','mage':'host','ranger':'host'}
        await H.evaluate("([r,s])=>dispatch({t:'start',seed:s,roles:r,party:Object.keys(r),mode:'solo',specs:{knight:'templar',mage:'elemental',ranger:'deadeye'}})",[ROL,SEED])
        await H.wait_for_timeout(2500); await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(500); code=await H.evaluate('NET.code'); lg('code',code)
        for nm in ('g1','g2'):
            q=await mk(nm); await q.evaluate(f"joinGame('{code}')"); await q.wait_for_function("S.runActive&&!NET.lateJoin&&!busy()",timeout=30000); lg(nm,'da')
        await H.evaluate("hostCommit({t:'assign',roles:{mage:'g1',ranger:'g2'}})"); await H.evaluate("closeMenu()"); await H.wait_for_timeout(1000)
        P=[('host',H),('g1',pages['g1']),('g2',pages['g2'])]
        print('Plaetze',[await q.evaluate("NET.mySlot||'host'") for _,q in P],flush=True)
        st="({ph:S.phase,busy:busy(),q:qRunning,w:S.waiting,room:S.room,opts:S.mapOpts,rs:document.getElementById('roomScreen').className,ov:document.querySelector('#overlay.show')?document.getElementById('panel').innerText.slice(0,60):'',vote:S.mapVote})"
        # alle auf die Karte bringen
        async def each(js): return [await q.evaluate(js) for _,q in P]
        await each("(()=>{S.runActive=true;S.phase='map';S.post={};S.event=null;S.enemies=[];enterMap();})()"); await H.wait_for_timeout(1500)
        bad=0
        async def vote(q,nm,i,w):
            nonlocal bad
            t=time.time(); ok=False
            sl='g1' if nm=='g1' else 'g2'
            try: bx=await q.evaluate(f"(()=>{{const d=[...document.querySelectorAll('#roomScreen.show .door')][{i}]; if(!d) return null; const r=d.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,e=document.elementFromPoint(x,y); return {{x,y,top:d.contains(e),e:e&&(e.id||e.className)+''}};}})()")
            except Exception as x: bx=None
            if bx: await q.mouse.click(bx['x'],bx['y'])
            while time.time()-t<2.5:
                v=[await o.evaluate(f"(S.mapVote||{{}})['{sl}']||''") for _,o in P]
                if all(v): ok=True; break
                await asyncio.sleep(.05)
            if not ok: bad+=1; await q.screenshot(path=f'{OUT}/fail_{w}_{nm}.png')
            print('OK  ' if ok else 'FAIL',w,nm,'%.2fs'%(time.time()-t),'' if ok else (bx,await each(st)),flush=True)
        async def karte(w='enterMap();'): await each("(()=>{S.phase='map';S.post={};S.event=null;S.enemies=[];S.room=3;"+w+"S.mapOpts=['normal','camp'];postFlow()})()"); await asyncio.sleep(.4)
        def pr(ok,n,*w):
            nonlocal bad; bad+=not ok; print('OK  ' if ok else 'FAIL',n,*w,flush=True)
        V=lambda sl: each(f"(S.mapVote||{{}})['{sl}']||''")
        async def tuer(q,i): bx=await q.evaluate(f"(()=>{{const d=document.querySelectorAll('#roomScreen.show.map .door')[{i}]; if(!d) return null; const r=d.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]}})()"); bx and await q.mouse.click(*bx); return bool(bx)
        G=dict(P)
        async def warte(js,sek,qs=None):
            t=time.time()
            while time.time()-t<sek:
                if all([await o.evaluate(js) for o in (qs or [o for _,o in P])]): return
                await asyncio.sleep(.1)
        # 1. beide Gaeste, beide Reihenfolgen, Host hat nichts gewaehlt
        for o in (('g1','g2'),('g2','g1')):
            await karte()
            for nm in o: await vote(G[nm],nm,0,'-'.join(o))
        # 2. Doppelklick nimmt die Stimme nicht zurueck, bewusster zweiter Klick schon, umstimmen geht
        await karte(); q=G['g1']; await tuer(q,0); await asyncio.sleep(.08); await tuer(q,0); await asyncio.sleep(1.5); pr(await V('g1')==['normal']*3,'Doppelklick: Stimme bleibt',await V('g1'))
        await tuer(q,1); await asyncio.sleep(.8); pr(await V('g1')==['camp']*3,'umstimmen',await V('g1')); await tuer(q,1); await asyncio.sleep(.8); pr(await V('g1')==['']*3,'bewusst zuruecknehmen',await V('g1'))
        # 3. die erste Nachricht geht verloren
        await karte(); q=G['g2']; await q.evaluate("(()=>{const r=NET.g,o=r.emit; window.__weg=0; r.emit=function(t,d){ if(t==='req'&&d.a.t==='mvote'&&!__weg++) return Promise.resolve(); return o.apply(this,arguments)}})()"); await tuer(q,0); await warte("(S.mapVote||{}).g2==='normal'",6); pr(await V('g2')==['normal']*3,'verlorene Stimme kommt nach',await V('g2'),'Anfragen',await q.evaluate('__weg'))
        # 4. Wegwahl wurde uebersprungen (Antwort des Hosts stand aus): erscheint ohne Zutun der anderen
        await each("hideAllScreens()"); await q.evaluate("S.waiting=true"); await karte(); war=await q.evaluate("!!document.querySelector('#roomScreen.show.map')"); await q.evaluate("S.waiting=false"); await warte("!!document.querySelector('#roomScreen.show.map .door')",4,[q]); pr(not war and await q.evaluate("!!document.querySelector('#roomScreen.show.map .door')"),'uebersprungene Wegwahl erscheint von selbst','vorher sichtbar' if war else '',await q.evaluate(st)); await vote(q,'g2',1,'danach')
        h=await each("stateHash()"); pr(len(set(h))==1,'Spielstand bei allen gleich',h)
        print('Seitenfehler',errs[:4]); print('ERGEBNIS', 'alles ok' if not bad else f'{bad} blockiert'); await b.close()
asyncio.run(main())
