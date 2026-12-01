import asyncio, sys, json
sys.path.insert(0,'/tmp'); from r40 import *
JS = r"""async()=>{
  const h=S.heroes.mage; try{applySpec(h,'elemental')}catch(e){} h.spec='elemental'; S.active='mage';
  const keys=['zeroabsolute','frozeneternity','sunfall','stormcollapse'].length&&0?[]:Object.keys(CARDS).filter(k=>{const d=CARDS[k]; return (d.spec==='elemental'||d.spec===undefined&&d.char==='mage') && (d.el || (d.ax&&d.ax.giftEl)) && !d.token;});
  try{ FASTFWD=true; }catch(e){}
  const reset=()=>{ heroList().forEach(x=>{x.block=0; x.status={}; x.hp=x.maxHp; x.dead=false; delete x.m2hot;}); S.enemies.forEach(e=>{e.hp=e.maxHp=999; e.block=0; e.status={}; e.dead=false; e.frozen=false; delete e.m2dot;}); delete h.m2; m2st(h); h.m2.els={}; h.m2.lq=[]; h.hand=[]; h.draw=Array.from({length:20},(_,i)=>({id:'d'+i+Math.random(),key:'arcanepulse',gems:[]})); h.discard=[]; h.energy=9; h.manaTurn=0; };
  const snap=()=>{ const E=S.enemies.filter(e=>!e.dead); return {edmg:E.reduce((a,e)=>a+(999-e.hp),0), eburn:E.reduce((a,e)=>a+(e.status.burn||0),0), eice:E.reduce((a,e)=>a+(e.status.ice||0),0), eweak:E.reduce((a,e)=>a+(e.status.weak||0),0), escorch:E.reduce((a,e)=>a+(e.status.scorch||0),0), frozen:E.filter(e=>e.frozen).length,
     block:heroList().reduce((a,x)=>a+x.block,0), armB:heroList().reduce((a,x)=>a+(x.status.armBurn||0),0), armI:heroList().reduce((a,x)=>a+(x.status.armIce||0),0), armS:heroList().reduce((a,x)=>a+(x.status.armShock||0),0),
     energy:h.energy, hand:h.hand.length, lq:(h.m2.lq||[]).reduce((a,q)=>a+(q.hits||0)+(q.min||0)+(q.pct||0),0), fNext:h.m2.fNext||0, iNext:h.m2.iNext||0, selfburn:h.status.burn||0, heal:heroList().reduce((a,x)=>a+x.hp,0), focus:h.m2.focus||0, atkPct:h.m2.atkPct||0}; };
  const play=async(k,dbl)=>{ reset(); _seed=424242; if(dbl){h.m2.dbl=1;h.m2.dblUsed=0;} else {h.m2.dblUsed=1;}
    heroList().forEach(x=>{ if(x!==h) x.hp=Math.max(1,x.maxHp-30); }); const c={id:'t'+k+Math.random(),key:k,gems:[]}; h.hand.push(c);
    const s0=snap(); const st=stats(c); const tgt=needsTarget(st)?S.enemies.find(e=>!e.dead).id:(CARDS[k].allyTarget?h.id:null);
    dispatch({t:'play',h:h.id,card:c.id,target:tgt}); for(let i=0;i<200;i++){ await new Promise(r=>setTimeout(r,30)); if(!busy()) break; }
    const s1=snap(); const d={}; for(const kk in s1){ d[kk]=s1[kk]-s0[kk]; } return d; };
  const out=[];
  for(const k of keys){ try{ const a=await play(k,false), b=await play(k,true); const bad=[]; for(const kk in a){ const ex = kk==='energy'||kk==='hand' ? null : 2*a[kk]; if(kk==='energy'){ const ga=a[kk], gb=b[kk]; const cost=stats({key:k,gems:[]}).cost; if((gb+cost)!==2*(ga+cost)) bad.push(`${kk}: ${ga+cost}→${gb+cost}`); continue; } if(kk==='hand'){ if(b[kk]+1!==2*(a[kk]+1)) bad.push(`draw: ${a[kk]+1}→${b[kk]+1}`); continue; } if(a[kk]!==0 && Math.abs(b[kk]-ex) > Math.max(1, Math.abs(ex)*0.25)) bad.push(`${kk}: ${a[kk]}→${b[kk]}`); else if(a[kk]===0 && b[kk]!==0) bad.push(`${kk}: 0→${b[kk]}`); }
      out.push([k, CARDS[k].name, bad.join(', '), JSON.stringify({a,b})]); }catch(e){ out.push([k,CARDS[k].name,'ERR '+e.message]); } }
  return out; }"""
async def main():
  async with async_playwright() as p:
    b,pg,errs = await boot(p, ['mage','knight'])
    r = await pg.evaluate(JS)
    ok=[x for x in r if not x[2]]; bad=[x for x in r if x[2]]
    print(len(r),'Karten,',len(ok),'ok'); 
    for x in bad: print(x[0],x[2]); print('   ',x[3][:400])
    print(errs[:3]); await b.close()
asyncio.run(main())
