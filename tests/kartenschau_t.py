"""Kartenschau (tools/anim_viewer.py) pruefen: jede Karte jeder Subklasse einmal anklicken. Bild da, Effekt sichtbar, keine Fehler, kein neuer Kampf, Leben unveraendert, getesteter Held bleibt ausgewaehlt.
usage: python3 tests/kartenschau_t.py <ordner der schau> [subklasse,...] [--speed 2] [--par 4]   NUR=karte,... nur diese Karten. Alle Klassen: rund 6 min bei 4 Browsern. Rueckgabe 1 bei Fehlern"""
import asyncio,sys,time,http.server,threading,functools,json
from playwright.async_api import async_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
import argparse,os; P=argparse.ArgumentParser(); P.add_argument('ordner'); P.add_argument('specs',nargs='?'); P.add_argument('--speed',type=float,default=2); P.add_argument('--par',type=int,default=4); A=P.parse_args(); NUR=os.environ.get('NUR','').split(',') if os.environ.get('NUR') else []; SPD=A.speed; PAR=A.par; ONLY=A.specs.split(',') if A.specs else None; ERG=[]; OHNE=[]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=A.ordner)); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/index.html'
async def eins(b,q):
    pg=await b.new_page(viewport={'width':1100,'height':900}); er=[]; pg.on('console',lambda x:x.type in('error','warning') and 'without own art' not in x.text and 'Failed to load' not in x.text and er.append(x.text[:200])); pg.on('pageerror',lambda e:er.append('PE '+str(e)[:200]))
    await pg.goto(U); await pg.wait_for_function("document.getElementById('wait').hidden",timeout=90000); f=[x for x in pg.frames if 'game.html' in x.url][0]
    await f.evaluate("v=>{ OPT.speed=v; window.KVF=0; { const _s=startFight; startFight=function(){ KVF++; return _s.apply(this,arguments); }; } window.KVSEEN=0; window.KVLAST=0; window.KVT0=0; new MutationObserver(m=>{ for(const r of m) for(const n of r.addedNodes) if(n.nodeType===1&&(n.matches('.ca-l,.ca-in,.gxl>*')||n.querySelector&&n.querySelector('.ca-l'))){ if(!KVSEEN) KVLAST=performance.now(); KVSEEN++; } }).observe(document.body,{subtree:true,childList:true}); addEventListener('message',e=>{ if(e.data&&e.data.kvc==='play'){ KVSEEN=0; window.KVT0=performance.now(); } },true); }",SPD)
    while not q.empty():
        sp=q.get_nowait(); await pg.evaluate("s=>{ window.ST=''; window.addEventListener('message',e=>{ if(e.data&&e.data.t==='state') window.ST=e.data.s; }); [...document.querySelectorAll('#classes button')]; }",sp)
        c=await f.evaluate("s=>[Object.keys(SPECS).findIndex(c=>SPECS[c].some(x=>x.id===s)), Object.values(SPECS).find(l=>l.some(x=>x.id===s)).findIndex(x=>x.id===s)]",sp)
        await pg.click(f'#classes button >> nth={c[0]}'); await pg.click(f'#specs button >> nth={c[1]}'); await pg.wait_for_selector('.grid button'); await pg.wait_for_timeout(2500)
        K=await pg.evaluate("[...document.querySelectorAll('.grid button')].map(b=>[b.dataset.k,!!b.querySelector('img')])"); K=[x for x in K if not NUR or x[0] in NUR]
        if await f.evaluate("s=>Object.keys(HR_ART).some(k=>k.startsWith(s+'_')&&k!==s+'_b')",sp) and await pg.evaluate("document.getElementById('forms').hidden"): OHNE.append(sp)
        for k,img in K:
            er.clear(); await pg.evaluate("k=>{ ST=''; document.querySelector(`.grid button[data-k=\"${k}\"]`).click(); }",k); t=time.time()
            try: await pg.wait_for_function("ST==='fertig'||ST==='wahl'",timeout=14000,polling=50)
            except Exception: er.append('kein Ende')
            r=await f.evaluate(r"""()=>({seen:KVSEEN,dt:Math.round(KVLAST-KVT0),ph:S.phase,neu:window.KVF,hp:heroList().concat(S.enemies).map(u=>u.hp).join(),akt:(()=>{ const a=[...document.querySelectorAll('.unit.player.active')]; return a.length===1&&heroList().find(h=>h.el===a[0]).spec; })(),un:document.querySelectorAll('#arena .unit').length,stat:heroList().concat(S.enemies).map(u=>Object.keys(u.status||{}).filter(k=>u.status[k]).length).join(),h:heroList().length,e:S.enemies.filter(e=>!e.dead).length,ov:[...document.querySelectorAll('body>*,#stage>*')].filter(e=>e.id&&!['stage','arena','hand','wall','floor','hud','log','drawPile','discardPile','vanishPile','endTurn'].includes(e.id)&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none'&&+getComputedStyle(e).opacity>.05&&e.querySelector('button')&&e.getBoundingClientRect().width>200&&e.getBoundingClientRect().height>100).map(e=>e.id)})""")
            ERG.append(dict(sp=sp,k=k,img=img,st=await pg.evaluate('ST'),s=round(time.time()-t,1),er=list(er),**r))
        print(sp,len(K),flush=True)
    await pg.close()
async def alle(b):     # Subklassen aus dem Spiel, neue sind damit von selbst dabei
    pg=await b.new_page(); await pg.goto(U); await pg.wait_for_function("document.getElementById('wait').hidden",timeout=90000); f=[x for x in pg.frames if 'game.html' in x.url][0]; L=await f.evaluate("()=>Object.values(SPECS).flat().map(x=>x.id)"); await pg.close(); return L
async def m():
    async with async_playwright() as p:
        B=[await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']) for _ in range(PAR)]
        q=asyncio.Queue(); [q.put_nowait(x) for x in (ONLY or await alle(B[0]))]
        await asyncio.gather(*[eins(b,q) for b in B]); [await b.close() for b in B]
    if os.environ.get('ROH'): json.dump(ERG,open(os.environ['ROH'],'w'))
    dt=sorted(x['dt'] for x in ERG if x['seen']); print(len(ERG),'Karten; Klick bis Effekt ms Mitte',dt[len(dt)//2:len(dt)//2+1],'max',dt[-1:])
    HP={}
    for x in ERG: HP.setdefault(x['sp'],[]).append(x)
    print('neue Kaempfe je Klasse',{s:L[-1]['neu']-L[0]['neu'] for s,L in HP.items() if L[-1]['neu']-L[0]['neu']}); print('Leben veraendert',[(s,sorted({x['hp'] for x in L})[:3]) for s,L in HP.items() if len({x['hp'] for x in L})>1][:5]); print('Figurenzahl',[(s,sorted({x['un'] for x in L})) for s,L in HP.items()]); print('langsamste',sorted([(x['s'],x['sp'],x['k']) for x in ERG])[-6:])
    print('falscher Held aktiv',[(x['sp'],x['k'],x['akt']) for x in ERG if x['akt']!=x['sp']][:10])
    for n,f in (('ohne Bild',lambda x:not x['img']),('ohne Effekt',lambda x:not x['seen']),('Fehler',lambda x:x['er']),('Auswahl offen',lambda x:x['ov'] or x['st']=='wahl'),('falsche Gruppe',lambda x:x['h']!=2 or x['e']<3 or x['ph']!='hero')):
        L=[x for x in ERG if f(x)]; print(n,len(L),[(x['sp'],x['k'],x['er'][:1],x['ov'],x['ph'],x['h'],x['e']) for x in L[:14]])
asyncio.run(m())
bad=[x for x in ERG if not x['img'] or x['er'] or x['akt']!=x['sp'] or x['h']!=2 or x['e']<3 or x['ph']!='hero']
if OHNE: print('Formen ohne Knoepfe (FORMS in bridge.js ergaenzen):',OHNE)
print('kartenschau','FEHLER' if bad or OHNE else 'ok',len(ERG),'Karten,',len(bad),'mit Fehlern'); sys.exit(1 if bad or OHNE else 0)
