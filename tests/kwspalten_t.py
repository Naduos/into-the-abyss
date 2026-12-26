"""26.12.: Begriffs-Kaesten neben Karten: fuer jede Karte (normal und Upgrade) links, mittig, rechts: nichts ragt aus dem Bild, Karte bleibt frei. Dazu Reprise (frueher Encore! des Diss Rappers) und stapelnde Ovation.
Aufruf: GAME=/tmp/x/g.html OUT=ordner/ python3 tests/kwspalten_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); OUT=os.environ.get('OUT','/tmp/'); fails=[]
def ck(n,ok,x=''):
    print('ok  ' if ok else 'FAIL',n,x)
    if not ok: fails.append(n)
START="async () => { const W=m=>new Promise(r=>setTimeout(r,m)); dispatch({t:'start',seed:5,roles:{singer:'host',knight:'host',mage:'host'},party:['singer','knight','mage'],specs:{singer:'dissrapper',knight:'templar',mage:'elemental'},mode:'solo'}); await W(1500); S.biome='forest'; S.affix=null; S.room=3; startFight('normal'); await W(4500); document.querySelectorAll('#biomeIntro').forEach(e=>e.remove()); }"
KW="""() => { const st=document.getElementById('stage'), sr=st.getBoundingClientRect(), out={raus:[], verdeckt:[], zwei:new Set(), n:0}; const box=document.createElement('div'); box.style.cssText='position:absolute;z-index:50;top:240px'; st.appendChild(box);
 for(const key of Object.keys(CARDS)) for(const up of [false,true]) for(const x of [60,570,1080]){ const c={id:'t',key,gems:[],upgraded:up}; let el; try { el=makeCard(c); } catch(e){ continue; } if(x!==60&&!out.zwei.has(key)) continue; box.style.left=x+'px'; box.replaceChildren(el); try { showKeywords(el,c); } catch(e){ continue; } const p=document.getElementById('kwPanel'); if(!p||p.style.display==='none') continue; p.style.animation='none'; out.n++; const r=p.getBoundingClientRect(), q=el.getBoundingClientRect(); if(p.classList.contains('kw2')) out.zwei.add(key); if(r.bottom>sr.bottom+1||r.top<sr.top-1||r.left<sr.left-1||r.right>sr.right+1) out.raus.push(key+(up?'+':'')+'@'+x+' '+Math.round(r.height)); if(p.classList.contains('kw2')&&Math.min(r.right,q.right)-Math.max(r.left,q.left)>12) out.verdeckt.push([key,x,r.left,r.right,q.left,q.right,p.style.left,p.style.width].map(v=>typeof v==='number'?Math.round(v):v).join(' ')); hideKeywords(); }
 box.remove(); out.zwei=[...out.zwei]; return out; }"""
OV="""async () => { const h=S.heroes.singer, k=S.heroes.knight, e=S.enemies[0], out={}; const W=m=>new Promise(r=>setTimeout(r,m)); S.enemies.forEach(e=>{e.maxHp=e.hp=9000; e.status={}; e.passive={}; e.block=0;}); const hit=()=>{ e.block=0; const a=e.hp; sgStrike(k,e,20,{}); return a-e.hp; }; k.status={}; out.d=[hit()]; for(let i=0;i<3;i++){ await sgOvation(h); out.d.push(hit()); } out.st=k.status.sgOvation; const t=k.el.querySelector('.status.s-sgOvation'); out.tip=t&&t.dataset.tip; out.zahl=t&&t.textContent;
 out.name=CARDS.sgdencore.name; const c={id:'q',key:'sgcurtain',gems:[]}; out.text=makeCard(c).querySelector('.cdesc').textContent; out.text2=makeCard({...c,upgraded:true}).querySelector('.cdesc').textContent; out.kw=cardKeywords(c,out.text).map(x=>x[1]);
 h.status={}; h.hand=[]; sgS(h).last={k:'ovation'}; const c1=newCard('sgdencore'); h.hand.push(c1); h.energy=10; renderHand(); await W(300); const v=k.status.sgOvation; dispatch({t:'play',h:'singer',card:c1.id,target:'singer'}); await W(2500); out.rep=[v,k.status.sgOvation];
 return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(2500); await pg.evaluate(START)
        r=await pg.evaluate(KW); ck('alle Kaesten im Bild',not r['raus'],f"{r['n']} geprueft, zwei Spalten: {r['zwei']}, raus: {r['raus'][:12]} ({len(r['raus'])})"); ck('Karte bleibt frei',not r['verdeckt'],r['verdeckt'][:8])
        r=await pg.evaluate(OV); print(r); ck('Ovation stapelt',r['d']==[20,30,40,50] and r['st']==3 and '150%' in (r['tip'] or '')); ck('Reprise wiederholt',r['rep'][1]==r['rep'][0]+1); ck('kein Encore beim Diss Rapper',r['name']=='Reprise' and 'Encore' not in r['text']+r['text2'] and 'Encore' not in r['kw'])
        await pg.evaluate("() => { const st=document.getElementById('stage'), d=document.createElement('div'); d.id='tt'; d.style.cssText='position:absolute;z-index:50;top:240px;left:260px'; const c={id:'t',key:'sgcurtain',gems:[]}, e=makeCard(c); d.appendChild(e); st.appendChild(d); showKeywords(e,c); }"); await pg.wait_for_timeout(400); await pg.screenshot(path=OUT+'curtaincall.png')
        await b.close(); ck('Seitenfehler',not er,er[:2]); print('ERGEBNIS','alles ok' if not fails else f'{len(fails)} Fehler: '+'; '.join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
