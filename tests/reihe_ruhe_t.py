"""Figurenreihe ruhig (01.01. Nutzer: Mirage Djinn verschwand und erschien neu, Gegner wurden staendig groesser und kleiner).
   Schreibt je Bild Groesse, Deckkraft und Lage jeder Figur im echten Kampf mit und prueft:
     Kampfbeginn: Groesse steht ab dem ersten sichtbaren Bild fest, keine sichtbare Figur verschwindet. Danach: nie hin und her (Richtungswechsel der Groesse binnen 2 s), hoechstens 2 Aenderungen je Runde.
   GAME=/pfad/g.html R=3 KILL=1 python3 tests/reihe_ruhe_t.py djinn:4 malgrath:4 necro:4 ...   (Szene:Heldenzahl, Szenen in SZ; KILL=1 toetet vor Runde 2 zwei Gegner; ROOM=27)   Erfolg: ERGEBNIS alles ok"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
# siehe oben
GAME=os.environ['GAME']; R=int(os.environ.get('R','3'))
PARTY={1:(['knight'],{'knight':'templar'}),2:(['knight','mage'],{'knight':'templar','mage':'druid'}),4:(['knight','mage','ranger','assassin'],{'knight':'templar','mage':'druid','ranger':'deadeye','assassin':'assassin'})}
REC='''()=>{ window.__L=[]; const E=document.getElementById('enemySide'),P=document.getElementById('playerSide');
 const st=document.getElementById('stage'); window.__T0=performance.now(); window.__on=1;
 const f=()=>{ if(!window.__on) return; const k=st.getBoundingClientRect().width/1280||1;
  const q=s=>{const c=getComputedStyle(s);return {z:+(parseFloat(c.scale)||1).toFixed(3),u:[...s.children].filter(x=>x.classList.contains('unit')&&x.offsetParent).map(x=>{const r=x.getBoundingClientRect(),sp=x.querySelector('.sprite'); x.__n=x.__n||(window.__c=(window.__c||0)+1); const so=sp?+getComputedStyle(sp).opacity:1; return [x.__n,+(r.width/(x.offsetWidth||1)/k).toFixed(3),+(+getComputedStyle(x).opacity*so).toFixed(2),Math.round(r.left/k),Math.round(r.right/k),x.classList.contains('dead')?1:0, sp?+(parseFloat(getComputedStyle(sp).scale)||1).toFixed(3):1]})}};
  const top=document.querySelector('#banner.show,#gxIntro,#bossIntro'); __L.push({t:Math.round(performance.now()-__T0),e:q(E),p:q(P),r:S.round,ph:S.phase,cv:getComputedStyle(E).visibility==='hidden'?0:1}); requestAnimationFrame(f); }; requestAnimationFrame(f); }'''
START='''async([kind,biome,elk,n,rm])=>{ OPT.tips=0; OPT.speed=+(n||1); for(const h of heroList()){h.maxHp=900;h.hp=900;h.dead=false;} S.biome=biome; setBiomeBg(biome); S.room=rm||(kind==='boss'?8:kind==='elite'?6:3); if(elk) S.eliteBag=[elk]; S.phase='map'; S.over=false; S.enemies.forEach(e=>e.el&&e.el.remove()); S.enemies.length=0; hideAllScreens(); startFight(kind); }'''
SZ={'djinn':('elite','desert','miragedjinn'),'necro':('elite','night','necromancer'),'scarab':('elite','desert','scarabqueen'),'khepri':('boss','desert',None),'malgrath':('boss','citadel',None),'normal':('normal','forest',None),'bloom':('elite','forest','bloodbloom'),'twins':('elite','forest','briarblades')}
def ana(L,side):
    ch=0;rev=0;segs=[];last=None;d=0;act=False;still=0
    # Groessenwechsel = zusammenhaengende Aenderung von z; Umkehr = Richtungswechsel binnen 2 s
    prev=None;dirs=[];cur=None
    for f in L:
        z=f[side]['z']
        if prev is not None and abs(z-prev)>=.004:
            s=1 if z>prev else -1
            if cur and cur[0]==s and f['t']-cur[2]<=450: cur[2]=f['t'];cur[4]=z
            else:
                cur=[s,f['t'],f['t'],prev,z];dirs.append(cur)
        prev=z
    u=sum(1 for a,b in zip(dirs,dirs[1:]) if a[0]!=b[0] and b[1]-a[2]<2000)
    # einzelne .sprite-Skalierung
    sp={};sw=0
    for f in L:
        for x in f[side]['u']:
            if x[0] in sp and abs(sp[x[0]]-x[6])>.004: sw+=1
            sp[x[0]]=x[6]
    # Verschwinden: sichtbare lebende Einheit faellt unter .3
    seen={};bl=[]
    for f in L:
        for x in f[side]['u']:
            if x[5]: seen[x[0]]=0; continue
            if x[2]>.6: seen[x[0]]=1
            elif x[2]<.3 and seen.get(x[0])==1: seen[x[0]]=0; bl.append((f['t'],x[0]))
    l=min([x[3] for f in L for x in f[side]['u'] if x[2]>.3 and not x[5]] or [0]);r=max([x[4] for f in L for x in f[side]['u'] if x[2]>.3 and not x[5]] or [0])
    return dict(groesse=[(round(a[1]/1000,2),round(a[2]/1000,2),a[3],a[4]) for a in dirs],n=len(dirs),umkehr=u,sprite=sw,weg=bl,rand=(l,r))
async def main():
    fails=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--num-raster-threads=1','--host-resolver-rules=MAP * ~NOTFOUND'])
        for sz in (sys.argv[1:] or ['djinn:1', 'djinn:4', 'malgrath:4', 'necro:4']):
            name,_,n=sz.partition(':'); n=int(n or 1); party,specs=PARTY[n]
            pg=await b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
            await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500)
            await pg.add_style_tag(content='#tipLayer,#tutLayer,#tutDlgBg,#biomeIntro{display:none!important}')
            for js in filter(None,os.environ.get('JS','').split(',')): await pg.add_script_tag(content=open(js).read())
            await pg.evaluate("a=>dispatch({t:'start',seed:7,roles:Object.fromEntries(a[0].map(x=>[x,'host'])),party:a[0],mode:'solo',specs:a[1]})",[party,specs]); await pg.wait_for_timeout(1500)
            k=SZ[name]; await pg.evaluate(REC)
            await pg.evaluate(START,[*k,os.environ.get('SPEED','1'),int(os.environ.get('ROOM','0'))])
            async def ruhe(mx=60000):
                for _ in range(mx//200):
                    if await pg.evaluate("S.phase==='hero'&&!busy()&&S.enemies.length>0"): return True
                    await pg.wait_for_timeout(200)
                return False
            ok=await ruhe(); await pg.wait_for_timeout(2500)
            async def teil(lbl):
                L=await pg.evaluate("()=>{const l=__L;__L=[];return l}"); L=[f for f in L if f['cv'] and f['e']['u']]; E_=ana(L,'e'); H_=ana(L,'p'); bad=[w for w,x in (('hin und her',E_['umkehr']+H_['umkehr']),('zu oft',E_['n']>2),('Groesse am Kampfbeginn',lbl=='start' and E_['n']),('verschwunden',lbl=='start' and E_['weg'])) if x]; fails.extend(f'{sz} {lbl}: {w}' for w in bad)
                nf=len(L); dt=(L[-1]['t']-L[0]['t'])/max(1,nf); print(sz,lbl,f'{dt:.0f}ms/Bild','E',json.dumps(ana(L,'e')),'| H',json.dumps({a:c for a,c in ana(L,'p').items() if a in('n','umkehr','weg','rand','groesse')}),flush=True)
            await teil('start'); print('   ',await pg.evaluate("S.phase+' '+S.enemies.map(e=>(e.elk||e.key)+(e.mirage?'~':'')+(e.dead?'+':'')).join()"),ok)
            for r in range(R):
                await pg.evaluate("()=>{for(const h of heroList()){h.hp=h.maxHp;}}")
                if os.environ.get('KILL') and r==1:
                    await pg.evaluate("async()=>{const L=S.enemies.filter(e=>!e.dead&&!e.boss).slice(0,-1).slice(0,2); for(const e of L){e.hp=0;killEnemy(e);await new Promise(r=>setTimeout(r,250));}}")
                    await pg.wait_for_timeout(2500); await teil('tod')
                for h in party: await pg.evaluate("h=>dispatch({t:'end',h})",h)
                await pg.wait_for_timeout(1500); ok=await ruhe(); await pg.wait_for_timeout(1200); await teil(f'runde{r+1}')
                print('   ',await pg.evaluate("S.phase+' '+S.enemies.map(e=>(e.elk||e.key)+(e.mirage?'~':'')+(e.dead?'+':'')).join()"),ok)
            fails.extend(errs[:3]); await pg.close()
        print('ERGEBNIS','FAIL' if fails else 'alles ok',fails); await b.close()
asyncio.run(main())
