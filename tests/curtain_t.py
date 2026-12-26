"""26.12.: Curtain Call (0-Kosten-Karte je Ovation/Shutdown/Tumult, mit Upgrade sofort, sonst naechster Zug, loest sich nicht selbst aus) und Shots Fired (+1 Boo je Kopie).
Aufruf: GAME=/tmp/x/g.html python3 tests/curtain_t.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import importlib.util
GAME=os.environ.get('GAME','/tmp/x/g.html'); fails=[]
def ck(n,ok,x=''):
    print('ok  ' if ok else 'FAIL',n,x)
    if not ok: fails.append(n)
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'kwspalten_t.py')).read(); START=src.split('START="',1)[1].split('"\n',1)[0]
JS="""async () => { const h=S.heroes.singer, k=S.heroes.knight, W=m=>new Promise(r=>setTimeout(r,m)), out={}, ruhe=async()=>{ for(let i=0;i<80;i++){ await W(100); if(!busy()) break; } };
 const reset=()=>{ S.enemies.forEach(e=>{e.maxHp=e.hp=9000; e.status={}; e.passive={}; e.block=0;}); for(const x of living()){ x.status={}; x.hp=x.maxHp; } h.hand=[]; h.sgCurt=[]; h.sgCurtPend=[]; h.sg={cheer:0,boo:0,turnCheer:0,last:null,played:[],ear:{}}; h.energy=10; };
 const spiel=async(key,o,t)=>{ const c={...newCard(key),gems:[],...(o||{})}; h.hand.push(c); h.energy=10; renderHand(); dispatch({t:'play',h:'singer',card:c.id,target:t||'singer'}); await ruhe(); return c; };
 const hand=()=>h.hand.map(c=>c.key+(c.sgN?':'+c.sgN:''));
 for(const up of [false,true]){ const o=out[up?'up':'normal']={}; reset(); await spiel('sgcurtain',{upgraded:up}); o.kosten=stats({...newCard('sgcurtain'),upgraded:up}).cost; o.foil=stats({...newCard('sgcurtain'),upgraded:up,foil:true}).cost;
  await sgOvation(h); await sgShutdown(h); await sgTumult(h,7); o.sofort=hand(); o.offen=(h.sgCurtPend||[]).length; if(!up){ sgCurtGive(h); o.naechste=hand(); }
  o.tip=STATUS.sgCurtain.tip(1,h); const tu=h.hand.find(c=>c.key==='sgreptu'); o.text=makeCard(tu).querySelector('.cdesc').textContent; o.c0=h.hand.map(c=>stats(c).cost+(stats(c).exhaust?'v':''));
  const e0=S.enemies.reduce((a,e)=>a+e.hp,0); const L=h.hand.slice(); let hp; for(const c of L){ h.energy=0; renderHand(); if(c===tu) hp=S.enemies.reduce((a,e)=>a+e.hp,0); dispatch({t:'play',h:'singer',card:c.id,target:'singer'}); await ruhe(); } o.nachher=hand(); o.pend=(h.sgCurtPend||[]).length; o.ov=k.status.sgOvation; o.weak=S.enemies.map(e=>e.status.weak); o.tuDmg=hp-S.enemies.reduce((a,e)=>a+e.hp,0); o.vanished=(h.exhausted||h.exhaust||h.vanished||[]).length; o.ablage=h.discard.filter(c=>/^sgrep/.test(c.key)).length; }
 reset(); await spiel('sgcurtain'); await spiel('sgcurtain',{upgraded:true}); await sgOvation(h); out.zwei=[hand(),h.sgCurtPend.length,STATUS.sgCurtain.tip(2,h)];
 h.hand=Array.from({length:10},()=>newCard('sgmicdrop')); h.sgCurtPend=[]; await sgOvation(h); out.voll=[h.hand.length,h.sgCurtPend.length];
 out.boo={}; const ein=Object.keys(CARDS).filter(x=>['sgdiss','sgcallout','sgbeef','sgcrowdwork'].includes(x)); for(const n of [0,1,2]){ reset(); if(n) h.status.drShots=n; await spiel('sgcallout',{},S.enemies[0].id); out.boo[n]=[sgS(h).boo, S.enemies.map(e=>e.status.vulnerable||0)]; }
 return out; }"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e: er.append(str(e)[:200])); pg.on('console',lambda m: er.append(m.text[:200]) if m.type=='error' and 'ERR_' not in m.text else None)
        await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}")
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(2500); await pg.evaluate(START); r=await pg.evaluate(JS)
        for k,v in r.items(): print(k,v)
        A=['sgrepov','sgrepsh','sgreptu:7']; n,u=r['normal'],r['up']
        ck('Kosten 3/2, Foil je 1 weniger',(n['kosten'],u['kosten'],n['foil'],u['foil'])==(3,2,2,1)); ck('normal: naechster Zug',n['sofort']==[] and n['offen']==3 and n['naechste']==A); ck('Upgrade: sofort',u['sofort']==A and u['offen']==0)
        for x in (n,u): ck('0 Energie, Vanish, kein Selbstausloesen',x['c0']==['0v']*3 and x['nachher']==[] and x['pend']==0 and x['ablage']==0); ck('Wirkung wiederholt',x['ov']==2 and x['weak'][0]==6 and x['tuDmg']>0)
        ck('zwei Curtain Calls',len(r['zwei'][0])==1 and r['zwei'][1]==1); ck('volle Hand: naechster Zug',r['voll'][0]==10 and r['voll'][1]>=1); ck('Shots Fired: +1 Boo je Kopie',[r['boo'][k][0] for k in ('0','1','2')]==[1,2,3]); ck('keine Fehler',not er,er[:3])
        await b.close(); print('ERGEBNIS','alles ok' if not fails else f'{len(fails)} Fehler: '+'; '.join(fails)); sys.exit(1 if fails else 0)
asyncio.run(main())
