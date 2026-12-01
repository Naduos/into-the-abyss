import asyncio, sys, json
sys.path.insert(0,'/tmp'); from r40 import *
async def main():
  async with async_playwright() as p:
    b,pg,errs = await boot(p, ['knight','mage'])
    r = await pg.evaluate("""(()=>{ const out=[]; const T=c=>{ try{ const s=stats(c); return (s.cost)+'|'+cardDesc(c).replace(/<[^>]+>/g,'').replace(/\\s+/g,' ').trim(); }catch(e){ return 'ERR '+e.message; } };
      for(const k of Object.keys(CARDS)){ const d=CARDS[k]; if(d.token||d.curse||d.type==='curse') continue;
        const mk=(u,f)=>{ const c=newCard(k); c.upgraded=u; c.foil=f; return c; };
        const a=T(mk(false,false)), b=T(mk(true,false)), c=T(mk(false,true)), e=T(mk(true,true));
        const prob=[]; if(c===a) prob.push('F=S'); if(e===b && b!==a) prob.push('F+=U'); if(e===c && upgradeKind(d)) prob.push('F+=F'); const pc=(x)=>(x.match(/(\d+)%/g)||[]).some(v=>parseInt(v)>100); if(pc(c)&&!pc(a)||pc(e)&&!pc(b)) prob.push('>100%'); 
        if(prob.length) out.push([k, d.char, d.spec||'', prob.join(','), a.slice(0,90), c.slice(0,90), b.slice(0,90), e.slice(0,90)]); }
      return out; })()""")
    json.dump(r, open('/tmp/foilaudit2.json','w'), indent=0)
    print(len(r)); 
    from collections import Counter; print(Counter(x[3] for x in r)); print(Counter(x[1] for x in r))
    print(errs[:3]); await b.close()
asyncio.run(main())
