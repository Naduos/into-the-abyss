"""26.12.: nach einem Reroll gibt Skippen keinen Token, ohne Reroll schon; nach dem Reroll keine schon gezeigte Karte, keine doppelten.  GAME=/tmp/x/g.html python3 tests/reroll_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
GAME=os.environ.get('GAME','/tmp/x/g.html'); fails=[]
def ck(n,ok,x=''):
    print('ok  ' if ok else 'FAIL',n,x)
    if not ok: fails.append(n)
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kwspalten_t.py')).read(); START=src.split('START="',1)[1].split('"\n',1)[0]
JS="""async()=>{ const o={dopp:0,wieder:0,leer:0,sofort:0,n:0}; const post=(k,kind,min)=>S.post[k]={gold:1,cards:rewardChoices(k,3,min||null,kind||'card'),cardKind:kind,cardMin:min,picked:false}; const nm=k=>CARDS[k].name;
 const h=S.heroes.singer; h.rerolls=5; post('singer'); await execute({t:'pick',h:'singer',key:null}); o.ohne=h.rerolls; post('singer'); await execute({t:'reroll',h:'singer'}); await execute({t:'pick',h:'singer',key:null}); o.mit=h.rerolls; post('singer'); await execute({t:'pick',h:'singer',key:null}); o.danach=h.rerolls;
 for(const k of S.party) for(const [kind,min] of [['card'],['bossCard'],['card','epic'],['card','legendary']]) for(let i=0;i<25;i++){ S.heroes[k].rerolls=9; const p=post(k,kind,min); let seen=p.cards.slice(); for(let j=0;j<3;j++){ const vor=p.cards.map(nm); await execute({t:'reroll',h:k}); o.n++; const c=p.cards.map(nm); if(c.length<3) o.leer++; if(new Set(c).size<c.length) o.dopp++; const L=cardPool(k,S.heroes[k].spec).filter(x=>CARDS[x].rarity==='legendary').length; if(min==='legendary') (o.leg=o.leg||{})[k]=L; if(c.some(x=>vor.includes(x))&&!(min==='legendary'&&L<6)) o.sofort++; if(min!=='legendary'&&kind!=='bossCard'&&c.some(x=>seen.map(nm).includes(x))) o.wieder++; seen=seen.concat(p.cards); } }
 h.rerolls=3; const p=post('singer'); S.phase='post'; showReward(h,p); o.b1=document.querySelector('#ovBtn').innerText; p.rr=true; showReward(h,p); o.b2=document.querySelector('#ovBtn').innerText; return o; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200]))
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500); await pg.evaluate(START); r=await pg.evaluate(JS); print(r)
        ck('Skip ohne Reroll: +1',r['ohne']==6); ck('Skip nach Reroll: nur der Reroll ist weg',r['mit']==5); ck('naechster Kampf wieder +1',r['danach']==6); ck('nichts doppelt',r['dopp']==0); ck('nichts aus der letzten Auswahl',r['sofort']==0); ck('nichts schon Gezeigtes',r['wieder']==0); ck('immer 3 Karten',r['leer']==0); ck('Knopf',('Token' in r['b1']) and ('Token' not in r['b2']),(r['b1'],r['b2'])); ck('keine Fehler',not er,er[:2]); await b.close(); print('ERGEBNIS','alles ok' if not fails else fails); sys.exit(1 if fails else 0)
asyncio.run(main())
