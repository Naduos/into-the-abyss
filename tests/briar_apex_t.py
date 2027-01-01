"""01.01.: 1. Briarblade-Zwillinge mit drittem Gegner: faellt auch der zweite, verschwindet der Keimling (stand sonst mit 0 HP da). 2. Apex Predator: Bolster/Equilibrium nicht sockelbar und ohne Wirkung.
Aufruf: GAME=/tmp/x/g.html python3 tests/briar_apex_t.py [bilderordner]"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ['GAME']; OUT=sys.argv[1] if len(sys.argv)>1 else None
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:160])); bad=0
        await pg.add_init_script("try{localStorage.setItem('dc-tips',JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_function("typeof dispatch==='function'&&typeof startFight==='function'")
        await pg.evaluate("""async()=>{ const W=m=>new Promise(r=>setTimeout(r,m)); dispatch({t:'start',seed:5,roles:{knight:'host',mage:'host'},party:['knight','mage'],specs:{knight:'templar',mage:'elemental'},mode:'solo'}); await W(1200); S.biome='forest'; setBiomeBg('forest'); S.biomeOk={}; document.getElementById('biomeIntro')?.classList.remove('show'); S.room=6; S.eliteBag=['briarblades']; S.phase='map'; await startFight('elite'); for(let i=0;i<80&&(busy()||S.phase!=='hero');i++) await W(100); }""")
        def pr(ok,n,*w):
            nonlocal bad; bad+=not ok; print('OK  ' if ok else 'FAIL',n,*w,flush=True)
        Z="S.enemies.map(e=>({k:e.elk||e.key,hp:e.hp,dead:!!e.dead,cls:e.el.className,op:+getComputedStyle(e.el).opacity,rg:e.regrowIn||0}))"
        for first,second in (('briarblade','thornblade'),('thornblade','briarblade')):
            await pg.evaluate("""async()=>{ const W=m=>new Promise(r=>setTimeout(r,m)); S.eliteBag=['briarblades']; S.room=6; await startFight('elite'); for(let i=0;i<80&&(busy()||S.phase!=='hero');i++) await W(100);
              const e=makeEnemy(BT.snapjaw,2); S.enemies.push(e); const el=buildUnit(e,false); document.getElementById('enemySide').appendChild(el); rollIntent(e); S.enemies.forEach(updateUnit); try{fitEnemySide()}catch(x){} await W(300); }""")
            await pg.evaluate("k=>{const e=S.enemies.find(x=>x.elk===k); e.hp=0; killEnemy(e);}",first); await pg.wait_for_timeout(900); z=await pg.evaluate(Z); f=[x for x in z if x['k']==first][0]
            pr(f['rg']==2 and 'regrowing' in f['cls'],f'{first} faellt: Keimling waechst nach',f['rg'])
            await pg.evaluate("k=>{const e=S.enemies.find(x=>x.elk===k); e.hp=0; killEnemy(e);}",second); await pg.wait_for_timeout(1500); z=await pg.evaluate(Z); tw=[x for x in z if x['k'] in(first,second)]
            pr(all(x['dead'] and x['op']<.05 and not x['rg'] for x in tw),f'{second} faellt danach: beide weg',[(x['k'],x['op'],x['cls'][-40:]) for x in tw])
            if OUT: await pg.screenshot(path=f'{OUT}/nach_{second}.png')
            await pg.evaluate("async()=>{ for(const h of heroList()){h.hp=h.maxHp;h.block=90} for(const h of heroList()) dispatch({t:'end',h:h.id}); }")
            for _ in range(80):
                await pg.wait_for_timeout(150)
                if await pg.evaluate("S.phase==='hero'&&!busy()&&S.round>1"): break
            z=await pg.evaluate(Z); tw=[x for x in z if x['k'] in(first,second)]; pr(all(x['dead'] and x['op']<.05 for x in tw),'auch in der naechsten Runde nicht wieder da')
        r=await pg.evaluate("""()=>{ const o={}; for(const [u,f] of [[0,0],[1,0],[0,1],[1,1]]){ const c={id:900+u+2*f,key:'c3_apex',upgraded:!!u,foil:!!f,gems:[]}; const t0=cardDesc(c).replace(/<[^>]*>/g,''); const why=['bolstergem','resonancegem'].map(t=>canSocket(c,{id:1,type:t,tier:3})||''); const g={...c,gems:[{id:1,type:'bolstergem',tier:6}]}; o[u+''+f]={why,gleich:cardDesc(g).replace(/<[^>]*>/g,'')===t0&&stats(g).buff.n===stats(c).buff.n,t0}; } o.andere=canSocket({id:1,key:'sg_x'in CARDS?'sg_x':Object.keys(CARDS).find(k=>CARDS[k].guard>0&&!CARDS[k].noPool),gems:[]},{id:2,type:'bolstergem',tier:3})||''; return o; }""")
        for k in ('00','10','01','11'): pr(all(r[k]['why']) and r[k]['gleich'] and 'exactly 1 Servant' in r[k]['t0'],'Apex Predator',k,r[k]['why'][0],'|',r[k]['t0'])
        pr(not r['andere'],'Bolster auf anderer Buff-Karte weiter sockelbar',r['andere']); print('Seitenfehler',er[:3]); print('ERGEBNIS','alles ok' if not bad and not er else f'{bad} Fehler'); await b.close()
asyncio.run(main())
