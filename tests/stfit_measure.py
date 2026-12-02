"""Misst alle STATUS-Symbole in echten Status-Kacheln gegen die Innenkante des Rahmens.
Aufruf: python3 tests/stfit_measure.py GAME out.json shot.png (window.NOFIX=1 misst ohne ST_FIT; Werte fuer ev2/c30/stfit.js)"""
import asyncio, sys, json
from playwright.async_api import async_playwright
GAME, OUT, SHOT = sys.argv[1], sys.argv[2], sys.argv[3]
JS = r"""async ()=>{
 const keys = Object.keys(STATUS).filter(k=>STATUS[k] && (STATUS[k].icon || STATUS[k].iconFor));
 const wrap = document.createElement('div'); wrap.id='icw';
 wrap.style.cssText='position:fixed;left:0;top:0;z-index:999999;background:#1a1424;padding:8px;width:1180px;display:flex;flex-wrap:wrap;gap:6px;transform:none;zoom:1';
 document.body.appendChild(wrap);
 const fake={hero:true,id:'x',spec:'lucky',status:{},passive:{},bcopy:{},maxHp:50,hp:50,block:0,energy:3,deck:[],hand:[],draw:[],discard:[]};
 const cells=[];
 for(const k of keys){ const d=STATUS[k]; let ic=d.icon; try{ if(d.iconFor) ic=d.iconFor(fake)||ic; }catch(e){}
   let s=SVG[ic]; if(typeof s==='function') try{ s=s(1); }catch(e){ s=''; }
   if(window.stFitSvg && !window.NOFIX) s=stFitSvg(ic, s);
   if(!s) continue;
   for(const mode of [1,2]){
   const cell=document.createElement('div'); cell.style.cssText='width:88px;display:flex;flex-direction:column;align-items:center;font:9px sans-serif;color:#ccc';
   cell.innerHTML=`<div class="unit player" style="position:relative;left:auto;top:auto;width:60px;height:auto;transform:none;animation:none;display:block"><div class="statuses${mode==2?' sb2':''}" style="min-width:0;width:60px;padding:0;height:22px;clip-path:none;justify-content:center"><div class="status s-${k}${DEBUFF_SET.has(k)?' sb-deb':''}">${s}${d.flag?'':'<span>3</span>'}</div></div></div><div style="max-width:86px;overflow:hidden;white-space:nowrap">${k}${mode==2?' (2)':''}</div>`;
   wrap.appendChild(cell); cells.push({k,ic,mode,cell}); }
 }
 await new Promise(r=>setTimeout(r,300));
 const SKIP=new Set(['defs','clipPath','mask','pattern','symbol','linearGradient','radialGradient','stop','filter','title','desc','style','metadata','marker']);
 const res=[];
 for(const {k,ic,mode,cell} of cells){
   const t=cell.querySelector('.status'), svg=t.querySelector(':scope>svg'); const tr=t.getBoundingClientRect(), cs=getComputedStyle(t);
   const bw=parseFloat(cs.borderTopWidth)||0;
   const inn={l:tr.left+bw,t:tr.top+bw,r:tr.right-bw,b:tr.bottom-bw};
   const sr=svg.getBoundingClientRect(); const clip=getComputedStyle(svg).overflow!=='visible';
   let U=null;
   const walk=el=>{ for(const c of el.children){ const tn=c.tagName; if(SKIP.has(tn)) continue;
     const st=getComputedStyle(c); if(st.display==='none'||st.visibility==='hidden'||parseFloat(st.opacity)===0) continue;
     if(tn==='g'||tn==='a'||tn==='svg'&&c!==svg){ walk(c); continue; }
     if(!c.getBBox) continue; let bb; try{ bb=c.getBBox(); }catch(e){ continue; } if(!bb.width&&!bb.height) continue;
     const hasStroke=st.stroke&&st.stroke!=='none'; const sw=hasStroke?parseFloat(st.strokeWidth)||0:0; const hasFill=st.fill&&st.fill!=='none';
     if(!hasStroke&&!hasFill&&tn!=='image'&&tn!=='use'&&tn!=='text') continue;
     const h=sw/2; const m=c.getScreenCTM(); if(!m) continue;
     const P=[[bb.x-h,bb.y-h],[bb.x+bb.width+h,bb.y-h],[bb.x-h,bb.y+bb.height+h],[bb.x+bb.width+h,bb.y+bb.height+h]].map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]);
     const xs=P.map(p=>p[0]), ys=P.map(p=>p[1]); let r={l:Math.min(...xs),t:Math.min(...ys),r:Math.max(...xs),b:Math.max(...ys)};
     if(clip){ r={l:Math.max(r.l,sr.left),t:Math.max(r.t,sr.top),r:Math.min(r.r,sr.right),b:Math.min(r.b,sr.bottom)}; if(r.r<=r.l||r.b<=r.t) continue; }
     U=U?{l:Math.min(U.l,r.l),t:Math.min(U.t,r.t),r:Math.max(U.r,r.r),b:Math.max(U.b,r.b)}:r; } };
   walk(svg); if(!U) continue;
   const o={L:inn.l-U.l,T:inn.t-U.t,R:U.r-inn.r,B:U.b-inn.b};
   // Faktor px pro viewBox-Einheit
   const vb=svg.viewBox&&svg.viewBox.baseVal; const ppu=vb&&vb.width?sr.width/vb.width:1;
   res.push({k,ic,mode,o,ppu,sx:sr.left-inn.l,sy:sr.top-inn.t,vbx:vb?vb.x:0,vby:vb?vb.y:0,inner:[inn.r-inn.l,inn.b-inn.t],svg:[sr.width,sr.height],U:[U.r-U.l,U.b-U.t]});
   const tol=0.5; if(Math.max(o.L,o.T,o.R,o.B)>tol){ const ov=document.createElement('div');
     ov.style.cssText=`position:fixed;left:${U.l}px;top:${U.t}px;width:${U.r-U.l}px;height:${U.b-U.t}px;outline:1px solid red;pointer-events:none;z-index:9999999`; wrap.appendChild(ov);
     cell.lastElementChild.style.color='#ff6060'; }
 }
 return res; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':1200,'height':900}, device_scale_factor=2)
        await pg.goto('file://'+GAME); await pg.wait_for_timeout(1500)
        res = await pg.evaluate(JS)
        json.dump(res, open(OUT,'w'), indent=0)
        h = await pg.evaluate("document.getElementById('icw').getBoundingClientRect().height")
        await pg.set_viewport_size({'width':1200,'height':int(h)+20})
        await pg.wait_for_timeout(200)
        await pg.locator('#icw').screenshot(path=SHOT)
        await b.close()
asyncio.run(main())
