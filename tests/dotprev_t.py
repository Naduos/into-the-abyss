"""22.12.: Heldenvorschau (Burn/Bleed aus dem kommenden Gegnerzug, c30/dotprev.js) gegen den echten Schaden zum naechsten Zugstart; Bleed tickt beim Gegner im Gegnerzug nach Burn. GAME=/tmp/x/g.html python3 tests/dotprev_t.py"""
import asyncio,sys,os
from playwright.async_api import async_playwright
G=os.environ.get('GAME','/tmp/x/g.html'); D=os.environ.get('OUT','/tmp/dotprev/'); os.makedirs(D,exist_ok=True)
JS="""async ([n,it,st,tag,blk])=>{OPT.speed=20;const z=t=>new Promise(r=>setTimeout(r,t));const P=['berserker','knight','mage','ranger'].filter(k=>HEROES[k]).slice(0,n);const Q=P.length?P:['knight'];
 const SP={berserker:'barbarian',knight:'templar',mage:'elemental',ranger:'deadeye'};
 dispatch({t:'start',seed:7,roles:Object.fromEntries(Q.map(k=>[k,'host'])),party:Q,specs:Object.fromEntries(Q.map(k=>[k,SP[k]])),mode:'solo',difficulty:st.hard?'hard':'normal'});await z(900);
 S.biome=Object.keys(BIOMES)[0];S.biomeIdx=0;S.room=3;await startFight('fight');for(let i=0;i<150&&(S.phase!=='hero'||busy());i++)await z(40);
 const E=alive();E.forEach((e,i)=>{e.hp=e.maxHp=200;e.passive={};e.ai=()=>({...it});e.intent=i?{block:1,name:'Guard'}:{...it};e.intentDone=false;updateUnit(e);});
 for(const h of living()){h.block=blk||0;h.passive=h.passive||{};for(const k in st)if(k!=='hard')h.status[k]=st[k];updateUnit(h);} updateIncoming();await z(300);
 const H=living(),pre=H.map(h=>({id:h.id,hp:h.hp,burn:h.status.burn||0,bleed:h.status.bleed||0,inc:incomingFor(h),hits:(h._incHits||[]).slice(),dot:incDotDmg(h),add:dotIncoming(h),chip:(h.el.querySelector('.hudstack>.incoming:not(.dmgprev)')||{}).innerText,tip:(h.el.querySelector('.hudstack>.incoming:not(.dmgprev)')||{dataset:{}}).dataset.tip,b:h.block}));
 window.__go=async()=>{const log=[];const L=loseHP;loseHP=function(u,a,c){const p=u.hp;const r=L.apply(this,arguments);log.push([S.phase,u.hero?u.id:'E'+S.enemies.indexOf(u),c,p-u.hp]);return r;};
  const r0=S.round;for(const h of living())dispatch({t:'end',h:h.id});for(let i=0;i<400&&!(S.round>r0&&S.phase==='hero'&&!busy());i++)await z(40);await z(200);loseHP=L;
  return {log,post:H.map(h=>({id:h.id,hp:h.hp,burn:h.status.burn||0,bleed:h.status.bleed||0})),round:S.round-r0,ph:S.phase};};
 return pre;}"""
C=[('burn',1,dict(dmg=6,burn=3,name='Hellfire'),{},0),('burnblock',1,dict(dmg=6,burn=3,name='Hellfire'),{},20),('burn2x2',2,dict(atk='aoe',dmg=4,hits=2,burn=3,name='Hellfire'),{'burn':2},5),('bleed',2,dict(atk='aoe',dmg=5,bleed=2,name='Bleed'),{'hard':1},0),('pbleed',1,dict(dmg=3,hits=3,pbleed=1,name='Rake'),{'hard':1,'bleed':2},0),('onlyburn',2,dict(atk='aoe',burn=4,name='Embers'),{},0),('ward',1,dict(dmg=6,burn=3,name='Hellfire'),{'dbBlock':1},0),('ebleed',1,dict(block=1,name='Guard'),{},0)]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); sem=asyncio.Semaphore(4); bad=0
    async def one(tag,n,it,st,blk):
     nonlocal bad
     async with sem:
      pg=await b.new_page(viewport={'width':1280,'height':720}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' and 'ERR_' not in m.text else 0)
      await pg.route('**/unpkg.com/**',lambda r:r.abort()); await pg.route('**/*workers.dev/**',lambda r:r.abort()); await pg.goto('file://'+G); await pg.wait_for_timeout(1400)
      pre=await pg.evaluate(JS,[n,it,st,tag,blk])
      for _ in range(5):
        await pg.evaluate("[...document.querySelectorAll('button')].filter(b=>/^(Got it|Continue)$/.test(b.textContent.trim())&&b.offsetParent).forEach(b=>b.click())"); await pg.wait_for_timeout(300)
      await pg.wait_for_timeout(300); await pg.screenshot(path=f'{D}{tag}.png')
      if tag=='ebleed': await pg.evaluate("()=>{const e=alive()[0];e.status.bleed=5;e.status.burn=4;updateUnit(e)}")
      r=await pg.evaluate("()=>__go()"); out=[]
      for a in pre:
        real=sum(x[3] for x in r['log'] if x[1]==a['id'] and x[2]!='poison-f' and x[0]=='hero'); ok=real==a['dot']; bad+=not ok; out.append((a['id'],'erwartet',a['dot'],'echt',real,'OK' if ok else 'FALSCH',repr(a['chip']),a['add']))
      if tag=='ebleed' and [x[:3] for x in r['log'] if x[1]=='E0'][:2]!=[['enemy','E0','burn-f'],['enemy','E0','bleed-f']]: bad+=1
      bad+=len(er); print(tag,er,*out,(a['tip'] or '')[-110:],[x for x in r['log'] if x[1][0]=='E'][:4],sep='\n   ')
    await asyncio.gather(*[one(*c) for c in C]); print('FALSCH',bad); await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
