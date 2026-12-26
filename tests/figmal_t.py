"""26.12.: FIGMAL (Figuren im Nebenprozess gezeichnet) gegen die echte Zeichnung, Punkt fuer Punkt, im Kampf, in Ruhe und in Angriffshaltungen.
Aufruf: GAME=/tmp/x/g.html [OUT=ordner/] [DPR=1.5] [MOD=ev2/c30/figmal.js] python3 tests/figmal_t.py held:subklasse,held:subklasse,held:subklasse"""
import asyncio, io, os, sys
from PIL import Image, ImageChops
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); OUT=os.environ.get('OUT'); MOD=os.environ.get('MOD'); SP=[x.split(':') for x in (sys.argv[1] if len(sys.argv)>1 else 'knight:templar,mage:elemental,singer:dissrapper').split(',')]
import json
START="""async (P) => { const W=m=>new Promise(r=>setTimeout(r,m)), H=P.map(x=>x[0]); dispatch({t:'start',seed:5,roles:Object.fromEntries(H.map(h=>[h,'host'])),party:H,specs:Object.fromEntries(P),mode:'solo'}); await W(1500); S.biome='forest'; S.affix=null; S.room=3; startFight('normal'); await W(4500); document.querySelectorAll('#biomeIntro').forEach(e=>e.remove());
 const st=document.createElement('style'); st.id='nurF'; st.textContent='body.nurF *{visibility:hidden!important}body.nurF{background:#3f7f56!important}body.nurF .zeigF,body.nurF .zeigF *{visibility:visible!important}body.nurF .zeigF.weg,body.nurF .zeigF.weg *{visibility:hidden!important}body.nurF *{transition:none!important}body.nurF .unit,body.nurF .sprite,body.nurF #playerSide{filter:none!important;opacity:1!important;animation:none!important}'; document.head.append(st); }"""
VOR="""([k,n])=>{ const h=S.heroes[k], s=h.el.querySelector('.sprite>svg.hr-fig'); if(window.FIGBILD){ FIGBILD.on=false; FIGBILD.wach(); } document.querySelectorAll('.zeigF').forEach(e=>e.classList.remove('zeigF','weg')); document.querySelectorAll('.fmT').forEach(e=>e.remove()); const fig=HR6.FIG[s.dataset.hr]; s._hr={mine:1,an:[{playState:'running',currentTime:0,effect:{getTiming:()=>({duration:1e12,fill:'none'})},cancel(){}}],tm:[]};
 if(n){ const C=[]; const q={}; const K=['rx','ry','lx','ly','tw','hx','hy','hd','ra','la']; K.forEach((x,i)=>q[x]=Math.sin(n*7.3+i*2.1)*(/[xy]$/.test(x)?16:22)); const c={t:n,ph:.3}; fig.breath(c,1); for(const x in q) c[x]=(c[x]||0)+q[x]; let T; try{ T=fig.solve(c); }catch(e){ return null; } const tr=HR6.tracks([T]); s.querySelectorAll('[data-hp]').forEach(e=>{ const o=tr[e.dataset.hp]; if(o&&o[0]){ if(o[0].transform) e.style.transform=o[0].transform; if(o[0].opacity!=null) e.style.opacity=(+o[0].opacity>=.5||n%2)?o[0].opacity:'0'; } }); }
 s.classList.add('zeigF'); document.body.classList.add('nurF'); s.style.filter='none'; s.style.opacity='1'; const r=s.getBoundingClientRect(); return {x:Math.max(0,Math.floor(r.left-90)),y:Math.max(0,Math.floor(r.top-70)),width:Math.ceil(r.width+180),height:Math.ceil(r.height+110)}; }"""
MAL="""([k])=>{ const s=S.heroes[k].el.querySelector('.sprite>svg.hr-fig'), t0=performance.now(); let D; try{ D=FIGMAL.lesen(s); }catch(e){ return {nein:e.nein||String(e.stack||e)}; } const t1=performance.now(), d=devicePixelRatio, c=document.createElement('canvas'), m0=s.getScreenCTM(), mo=FIGMAL.ort(s), m={a:mo[0],b:mo[1],c:mo[2],d:mo[3],e:mo[4],f:mo[5]}; c.width=innerWidth*d; c.height=innerHeight*d; c.className='fmT zeigF'; c.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:'+innerWidth+'px;height:'+innerHeight+'px'; const g=c.getContext('2d'); g.setTransform(m.a*d,m.b*d,m.c*d,m.d*d,m.e*d,m.f*d); const M=FIGMAL.lagen(D.S), z=FIGMAL.zeichner({P:D.P,V:D.V,B:D.B}); const t2=performance.now(); z(g,M); const t3=performance.now(); document.body.append(c); s.classList.add('weg'); return {befehle:D.B.length,formen:D.P.length,verlaeufe:D.V.length,teile:D.S.length,lesen:+(t1-t0).toFixed(1),malen:+(t3-t2).toFixed(1),versatz:[mo[4]-m0.e,mo[5]-m0.f,mo[0]/m0.a].map(x=>+x.toFixed(3))}; }"""
async def main():
    bad=0; gut=set()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720},device_scale_factor=float(os.environ.get('DPR','1.5'))); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500)
        if MOD: await pg.add_script_tag(path=MOD)
        await pg.evaluate(START,SP)
        for k,sp in SP:
            for n in [z for z in range(int(os.environ.get('N','4'))) for _ in (0,1,2)]:
                if (sp,n) in gut: continue
                clip=await pg.evaluate(VOR,[k,n])
                if not clip: print(sp,n,'Haltung geht nicht'); continue
                await pg.wait_for_timeout(120); A=Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB'); r=await pg.evaluate(MAL,[k])
                if r.get('nein'): print('NEIN',sp,r['nein']); bad+=1; break
                await pg.wait_for_timeout(60); B=Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB'); await pg.evaluate("document.querySelectorAll('.fmT').forEach(e=>e.remove()),document.querySelectorAll('.weg').forEach(e=>e.classList.remove('weg'))"); await pg.wait_for_timeout(60); A2=Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB'); steht=sum(ImageChops.difference(A,A2).convert('L').histogram()[9:])<40
                if not steht: print('    ',sp,n,'Zeichnung selbst hat sich bewegt, neuer Versuch'); continue
                gut.add((sp,n)); d=ImageChops.difference(A,B).convert('L'); h=d.histogram(); tot=sum(h); fig=sum(1 for x in ImageChops.difference(A,Image.new('RGB',A.size,A.getpixel((1,1)))).convert('L').get_flattened_data() if x); mx=max(i for i,x in enumerate(h) if x)
                g8,g24=sum(h[9:]),sum(h[25:]); ok=g24<=fig*.002 and g8<=fig*.01 and mx<90; bad+=not ok; print('ok  ' if ok else 'FAIL',sp,n,'Figurpunkte',fig,'>8:',g8,'>24:',g24,'max',mx,r if n==0 else '')
                if OUT and (not ok or n==2): w=Image.new('RGB',(A.width*3,A.height)); w.paste(A,(0,0)); w.paste(B,(A.width,0)); w.paste(d.point(lambda x:min(255,x*4)).convert('RGB'),(A.width*2,0)); w.save(f'{OUT}{sp}_{n}.png')
        for k,sp in SP:
            for n in range(int(os.environ.get('N','4'))):
                if (sp,n) not in gut and not bad: print('FEHLT',sp,n); bad+=1
        await b.close(); print('Seitenfehler',er[:2]); print('ERGEBNIS','alles ok' if not bad and not er else f'{bad} Abweichungen')
asyncio.run(main())
