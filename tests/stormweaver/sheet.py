import asyncio, sys, json
sys.path.insert(0,'/tmp/swt'); import boot
from playwright.async_api import async_playwright
JS = r"""
async (R) => {
 const h = S.heroes[S.party.find(id=>S.heroes[id].spec==='stormweaver')];
 h.hand=[]; h.status={swCloud:7}; h.swT={cards:3,atk:2,sb:2,sparks:2}; for(let i=0;i<2;i++) h.hand.push(newCard('sparkarrow'));
 const VAR=[['',{}],['',{upgraded:true}],['',{foil:true}],['',{foil:true,upgraded:true}]];
 const out={}; const bad=[];
 for(const rar of ['common','uncommon','rare','epic','legendary','token']){
   const keys = rar==='token' ? ['sparkarrow'] : Object.keys(CARDS).filter(k=>CARDS[k].spec==='stormweaver' && CARDS[k].rarity===rar);
   const o=document.createElement('div'); o.id='sheet_'+rar; o.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:12px;display:flex;flex-wrap:wrap;gap:10px 26px;width:1860px';
   for(const k of keys){ const g=document.createElement('div'); g.style.cssText='display:flex;gap:6px;padding:4px;background:#1d1a2a;border-radius:6px';
     for(const [l,v] of (k==='sparkarrow'?[VAR[0]]:VAR)){ const c={...newCard(k),...v,gems:[]}; const el=makeCard(c); g.append(el);
       // Overflow
       el.dataset.k=k+(v.foil?'F':'')+(v.upgraded?'U':''); }
     o.append(g); }
   document.body.append(o); out[rar]=keys.length;
   await new Promise(r=>setTimeout(r,200));
   o.querySelectorAll('.card').forEach(el=>{ const d=el.querySelector('.cdesc'), n=el.querySelector('.cname'), cr=el.getBoundingClientRect();
     const issues=[]; const rg=document.createRange(); if(d){ rg.selectNodeContents(d); const rs=[...rg.getClientRects()]; const cb=Math.max(...rs.map(r=>r.bottom)); const t=el.querySelector('.tgt'); const tr=t?t.getBoundingClientRect():null; const lim = tr? tr.top : cr.bottom-26; el.dataset.cb=Math.round(cb-cr.top); el.dataset.lim=Math.round(lim-cr.top); if(cb>lim+1) issues.push('text '+Math.round(cb-lim)+'px over '+(tr?'target label':'bottom gem')); } if(d){ if(d.scrollHeight>d.clientHeight+1) issues.push('desc scroll '+d.scrollHeight+'>'+d.clientHeight); const dr=d.getBoundingClientRect(); if(dr.bottom>cr.bottom+1) issues.push('desc bottom out'); if(dr.right>cr.right+1) issues.push('desc right'); [...d.children].forEach(ch=>{ const r=ch.getBoundingClientRect(); if(r.bottom>dr.bottom+1||r.right>dr.right+1) issues.push('child out '+(ch.textContent||'').slice(0,20)); }); }
     if(n){ if(n.scrollWidth>n.clientWidth+1) issues.push('name overflow '+n.scrollWidth+'>'+n.clientWidth); }
     if(issues.length) bad.push([el.dataset.k, issues.join('; ')]); });
 }
 return {out, bad};
}
"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot.boot(p)
        await pg.set_viewport_size({'width':1900,'height':1000})
        await pg.evaluate("document.querySelectorAll('.card').forEach(()=>0)")
        r = await pg.evaluate(JS, None)
        for rar in ['common','uncommon','rare','epic','legendary','token']:
            el = await pg.query_selector('#sheet_'+rar)
            await pg.evaluate(f"document.querySelectorAll('[id^=sheet_]').forEach(e=>e.style.display=(e.id==='sheet_{rar}'?'flex':'none'))")
            await el.screenshot(path=f'/tmp/sw_cards_{rar}.png')
        print(json.dumps(r)); print('ERRS', errs[:5])
        await b.close()
asyncio.run(main())
