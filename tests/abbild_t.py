"""Leucht-Kopien der Helden (Lichtsaum, Lichtband) aus dem Nebenprozess (FIGMAL.abbild) gegen den frueheren Klon der Zeichnung: gleiche eingefrorene Szene, beide Fassungen.
GAME=/tmp/x/g.html python3 tests/abbild_t.py knight:templar,mage:celestial,...   [OUT=/tmp/x/] [MAX=5 Vergleiche je Held]"""
import asyncio,sys,os,io,json
_s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'figmal_live_t.py')).read(); OUT=os.environ.get('OUT',''); os.environ['OUT']=''; exec(_s[:_s.index('async def main():')]); OUT0=OUT if False else os.environ.get('OUT0',''); MAX=int(os.environ.get('MAX','5'))
SPIEL="""async ([k,key,t])=>{ const W=m=>new Promise(r=>__st(r,m)), h=S.heroes[k], s=h.el.querySelector('.sprite>svg.hr-fig'); S.active=k; S.party.forEach(x=>{ const q=S.heroes[x]; q.turnDone=false; q.hp=q.maxHp; }); h.energy=10; refreshUI(); for(let i=0;i<60&&!(s._fm&&s._fm.an&&!s._fm.vor&&!s.closest('.hatk')&&!document.querySelector('.ca-l'));i++) await W(100); if(!(s._fm&&s._fm.an)) return 'nicht aktiv';
 const c=newCard(key); h.hand.push(c); renderHand(); const e=S.enemies.find(e=>!e.dead); dispatch({t:'play',h:k,card:c.id,target:CARDS[key].type==='attack'?e.id:k}); const A=()=>[...document.querySelectorAll('.ca-l canvas')].filter(x=>!x.classList.contains('fm-cv')&&(x.closest('.ca-rim')||x.closest('[style*=mask]'))); let L=[]; for(let i=0;i<14&&!(L=A()).length;i++) await W(40); if(!L.length) return 'keine Kopie'; await W(t); L=A(); if(!L.length) return 'schon weg';
 __halt(true); window.__pa=document.getAnimations().filter(a=>a.playState==='running'); __pa.forEach(a=>a.pause()); await W(300); const F=s._fm; if(F.an) FIGMAL.neu(F); await new Promise(r=>__raf(()=>__raf(()=>__st(r,150)))); const r=s.getBoundingClientRect(); window.__L=L.filter(x=>x.isConnected&&x.closest('.ca-rim')?x.closest('.ca-rim')._of===h:1); if(!__L.length) return 'andere Figur'; return {x:Math.max(0,Math.floor(r.left-60)),y:Math.max(0,Math.floor(r.top-60)),width:Math.ceil(r.width+120),height:Math.ceil(r.height+90),n:__L.length,an:F.an}; }"""
KLON="""([k,wie])=>{ const s=S.heroes[k].el.querySelector('.sprite>svg.hr-fig'); for(const x of __L){ const q=x.parentNode||x._q; x._q=q; if(wie==='ohne'){ x.style.visibility='hidden'; continue; } FIGMAL.sync(s); const c=s.cloneNode(true); c.removeAttribute('id'); c.removeAttribute('class'); c.querySelectorAll('.a3-sh,.ca-in').forEach(e=>e.remove()); const W=parseFloat(q.style.width),H=parseFloat(q.style.height); c.setAttribute('width',W); c.setAttribute('height',H); c.style.cssText=`position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:visible;max-width:none;max-height:none;visibility:visible`; c.querySelectorAll('*').forEach(e=>{ if(e.style.visibility==='hidden') e.style.visibility=''; }); x.style.visibility='hidden'; q.appendChild(c); x._c=c; } return new Promise(r=>__raf(()=>__raf(()=>__st(r,120)))); }"""
WEITER="()=>{ for(const x of __L){ x._c&&x._c.remove(); x.style.visibility=''; } (window.__pa||[]).forEach(a=>{ try{ a.play(); }catch(e){} }); __halt(false); return new Promise(r=>__st(r,900)); }"
async def main():
    n=bad=0
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200])); await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}"+RAF)
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500); await pg.evaluate(START,SP); await pg.evaluate("()=>{ S.enemies.forEach(e=>{ e.hp=e.maxHp=9999; }); }")
        shot=lambda r: pg.screenshot(clip=r)
        for k,sp in SP:
            K=await pg.evaluate("sp=>Object.keys(CARDS).filter(k=>CARDS[k].spec===sp&&['block','skill','buff','attack'].includes(CARDS[k].type)&&!CARDS[k].noPool)",sp); m=0; why={}
            nochmal=set(); K=K[:MAX*5]
            for i,key in enumerate(K):     # eine Abweichung wird einmal wiederholt: eingefroren mitten im Bild kann die Leinwand ein Bild zurueckliegen
                if m>=MAX: break
                r=await pg.evaluate(SPIEL,[k,key,[0,60,140,220][i%4]])
                if isinstance(r,str): why[r]=why.get(r,0)+1; await pg.evaluate("()=>{ try{ const q=document.querySelector('#bmSkip,.cancel'); q&&q.click(); }catch(e){} }"); continue
                nn=r.pop('n'); an=r.pop('an'); im=lambda x: Image.open(io.BytesIO(x)).convert('RGB'); A=im(await shot(r)); await pg.evaluate(KLON,[k,'klon']); B=im(await shot(r)); await pg.evaluate("()=>__L.forEach(x=>{ x._c.style.visibility='hidden'; })"); C=im(await shot(r)); await pg.evaluate(WEITER)
                d=ImageChops.difference(A,B).convert('L'); f=sum(ImageChops.difference(B,C).convert('L').histogram()[9:]); h=d.histogram(); g8=sum(h[9:])/max(1,f)*100; g24=sum(h[25:])/max(1,f)*100
                if f<1000: why['kaum sichtbar']=why.get('kaum sichtbar',0)+1; continue
                ok=g24<=1.5 and g8<=12
                if not ok and key not in nochmal: nochmal.add(key); K.insert(i+1,key); continue
                n+=1; m+=1; bad+=not ok; print('ok  ' if ok else 'FAIL',sp,key,'Kopien',nn,'FIGMAL' if an else 'echt','Punkte der Kopie',f,'>8: %.1f%% >24: %.2f%% max %d'%(g8,g24,d.getextrema()[1]),flush=True)
                if OUT0:
                    w=A.width; Y=Image.new('RGB',(w*3,A.height)); Y.paste(B,(0,0)); Y.paste(A,(w,0)); Y.paste(d.point(lambda v:min(255,v*4)).convert('RGB'),(w*2,0)); Y.save(f'{OUT0}{sp}_{key}{"" if ok else "_FAIL"}.png')
            print('   ',sp,m,'verglichen',why,flush=True)
        print('Fehler',er[:4]); print('ERGEBNIS',f'{bad} FAIL' if bad else 'alles ok',n,'verglichen'); await b.close()
asyncio.run(main())
