import asyncio, json, sys
from playwright.async_api import async_playwright
SRC=sys.argv[1]; OUT=sys.argv[2]
JS = r"""
(()=>{ const res=[]; const keys=Object.keys(CARDS);
 const box=document.createElement('div'); box.id='scanbox'; box.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#000'; document.body.appendChild(box);
 let n=0;
 for(const k of keys){ for(const up of [0,1]) for(const foil of [0,1]){
   try{
     const c={id:900000+(n++),key:k,upgraded:!!up,foil:!!foil,gems:[]};
     const hasOpt = (typeof makeCard==='function');
     const desc = cardDesc(c);
     const plain = desc.replace(/<[^>]+>/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
     const issues=[];
     if(plain.includes(' · ')) issues.push('mittelpunkt');
     const low=plain.toLowerCase();
     for(const ph of ['until the end of the fight:','once per fight','banish','vanish','crit.','assassinate.']){ const i=low.indexOf(ph); if(i>=0 && low.indexOf(ph,i+ph.length)>=0) issues.push('doppelt:'+ph); }
     // allgemein: Satz (>=12 Zeichen) doppelt
     const parts=plain.split(/(?<=[.:!?])\s+/).filter(x=>x.length>=14); const seen={}; for(const p of parts){ if(seen[p.toLowerCase()]) issues.push('satz doppelt:'+p.slice(0,40)); seen[p.toLowerCase()]=1; }
     let ov=null;
     try{ box.innerHTML=''; const el=makeCard(c,{}); box.appendChild(el); 
        const q=el.querySelector('.desc,.cdesc,.ctext,.text')||el; 
        const r=el.getBoundingClientRect();
        let worst=0, who=''; el.querySelectorAll('*').forEach(ch=>{ const cr=ch.getBoundingClientRect(); if(!cr.width) return; const d=Math.max(cr.bottom-r.bottom, cr.right-r.right, r.left-cr.left, r.top-cr.top); if(d>worst){worst=d; who=ch.className||ch.tagName;} });
        // Textbox: scrollHeight > clientHeight
        let sc=null; const cd=el.querySelector('.cdesc'); if(cd){ const cr=cd.getBoundingClientRect(); const rg=document.createRange(); rg.selectNodeContents(cd); const rr=rg.getBoundingClientRect(); const gem=el.querySelector('.gem'); const gt=gem?gem.getBoundingClientRect().top:1e9; const over=Math.round(rr.bottom-cr.bottom), gap=Math.round(gt-rr.bottom); if(over>1||gap<2) sc='cdesc over='+over+' gapToGem='+gap; }
        ov={worst:Math.round(worst), who, sc};
     }catch(e){ ov={err:String(e).slice(0,80)}; }
     res.push({k,up,foil,issues,ov,plain});
   }catch(e){ res.push({k,up,foil,issues:['ERR '+String(e).slice(0,100)],plain:''}); }
 } }
 return res; })()
"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1280,'height':720}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/unpkg.com/**',lambda r:r.abort())
        await pg.goto('file://'+SRC); await pg.wait_for_timeout(2000)
        await pg.evaluate("PREVIEW=true") if False else None
        res=await pg.evaluate(JS)
        json.dump({'res':res,'errs':errs},open(OUT,'w'))
        print(len(res),'varianten; pageerrors',len(errs))
        bad=[r for r in res if r['issues']]
        print('mit Textproblemen',len(bad))
        from collections import Counter
        print(Counter(i.split(':')[0]+':'+(i.split(':')[1][:30] if ':' in i else '') for r in bad for i in r['issues']).most_common(15))
        ovb=[r for r in res if r.get('ov') and (r['ov'].get('err') or r['ov'].get('sc'))]
        print('Overflow/Fehler',len(ovb))
        await b.close()
asyncio.run(main())
