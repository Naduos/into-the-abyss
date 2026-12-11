import asyncio, sys, os, json
sys.path.insert(0,'/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
JS = r"""
() => {
  const plain = h => { const d = document.createElement('div'); d.innerHTML = h; d.querySelectorAll('.tip,.tooltip').forEach(x=>x.remove()); return d.textContent.replace(/\s+/g,' ').trim(); };
  const clean = s => JSON.parse(JSON.stringify(s, (k,v)=> typeof v==='function'?undefined:v));
  const diff = (a, b, p, out, dep) => { if(dep>5) return;
    if(a && b && typeof a==='object' && typeof b==='object'){ for(const k of new Set([...Object.keys(a),...Object.keys(b)])){ if(k==='_flex') continue; diff(a[k],b[k],p?p+'.'+k:k,out,dep+1);} return; }
    if(a!==b && !(a==null&&b==null)){ if(typeof a==='object'||typeof b==='object'){ if(JSON.stringify(a)===JSON.stringify(b)) return; } out.push([p,a===undefined?null:a,b===undefined?null:b]); } };
  const VARS=[['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
  const GEMS=[['bolstergem',[1,5,6]],['malicegem',[1,5,6]],['resonancegem',[2,5,6]],['flurrygem',[5,6]]];
  const res=[];
  for(const k of Object.keys(CARDS)){ if(k.startsWith('__')) continue; const d=CARDS[k]; if(d.curse||d.type==='curse'||d.token||k==='hex') continue;
   for(const [vl,v] of VARS){ const rec={k,name:d.name,spec:d.spec||'',type:d.type,v:vl,g:{}};
    try{ const c0={...newCard(k),...v}; c0.gems=[]; const s0=clean(stats(c0)); const t0=plain(cardDesc(c0)); rec.t0=t0;
     for(const [gt,tiers] of GEMS){ const e=rec.g[gt]={};
      const gem={type:gt,tier:tiers[0]}; e.sock=canSocket(c0,gem)||'';
      for(const t of tiers){ const c1={...newCard(k),...v}; c1.gems=[{type:gt,tier:t}]; const s1=clean(stats(c1)); const out=[]; diff(s0,s1,'',out,0); const t1=plain(cardDesc(c1)); e[t]={sd:out,t:t1}; }
     }
     rec.s0=s0;
    }catch(er){ rec.err=String(er.message||er).slice(0,150); }
    res.push(rec); } }
  return res; }
"""
async def main():
    async with async_playwright() as p:
        b,pg,errs = await r40.boot(p, party=['knight'], seed=21, specs={'knight':'templar'})
        res = await pg.evaluate(JS)
        json.dump({'res':res,'errs':errs[:20]}, open('/tmp/newgems/raw.json','w'), ensure_ascii=False)
        print(len(res), 'rows pageerrs', len(errs), errs[:3]); await b.close()
asyncio.run(main())
