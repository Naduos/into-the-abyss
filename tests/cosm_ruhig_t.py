#!/usr/bin/env python3
"""Kosmetik anlegen (Icon, Rahmen, Titel, Lagerfeuer): Menue springt nicht, nichts wird neu aufgebaut. usage: GAME=/tmp/x/g.html python3 tests/cosm_ruhig_t.py"""
import asyncio, os
from playwright.async_api import async_playwright
bad=[]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1600,'height':900}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200]))
    await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}))"); await pg.goto('file://'+os.environ['GAME']); await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{const d=metaLoad();d.xp=60000;d.lvl=metaLvlOf(d.xp);metaFlush();cosmOpen()}"); await pg.wait_for_timeout(400)
    for k in ('icon','frame','title','camp'):
      await pg.evaluate("k=>{const b=document.querySelector(`#achWin .cz-sub button[data-k=${k}]`);b.click()}",k); await pg.wait_for_timeout(600)
      r=await pg.evaluate("()=>{const g=document.querySelector('#achWin .cz-grid');g.scrollTop=9999;const q=g.getBoundingClientRect(),T=[...g.querySelectorAll('.cz-it:not(.lock):not(.eq)')].filter(e=>{const r=e.getBoundingClientRect();return r.top>q.top+2&&r.bottom<q.bottom-2}).pop();if(!T){g.scrollTop=0}const t=T||g.querySelector('.cz-it:not(.lock):not(.eq)');if(!t)return null;const r=t.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,t.dataset.id]}")
      if not r: bad.append(k+' nichts frei'); print('FAIL',k,'nichts frei'); continue
      i=r[2]; await pg.mouse.move(r[0],r[1]); await pg.wait_for_timeout(500)
      await pg.evaluate("()=>{const g=document.querySelector('#achWin .cz-grid'),P=()=>[g.scrollTop,...[...document.querySelectorAll('.cz-it,.cz-prev,.ach-close')].flatMap(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})];window.__g=g;window.__alt=document.querySelector('#achWin .cz-it.eq');const A=P();window.__m=0;window.__n=0;let i=0;const f=()=>{const B=P();__n++;__m=Math.max(__m,B.length===A.length?Math.max(...B.map((v,j)=>Math.abs(v-A[j]))):999);if(i++<25)requestAnimationFrame(f)};requestAnimationFrame(f)}")   # bis 1,3 px (1 px mal Fenstermassstab): gewolltes Anheben beim Ueberfahren
      await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_function('__n>25')
      q=await pg.evaluate("()=>({bewegt:__m,bilder:__n,raster:__g===document.querySelector('#achWin .cz-grid'),eq:[...document.querySelectorAll('#achWin .cz-it.eq')].map(e=>e.dataset.id),alt:__alt&&__alt.querySelector(':scope>small,:scope>.cz-lv').textContent,neu:document.querySelector('#achWin .cz-it.eq').querySelector(':scope>small,:scope>.cz-lv').textContent,look:cosmLook()})")
      g=q['bewegt']<=1.3 and q['bilder']>3 and q['raster'] and q['eq']==[i] and q['look'][k]==i and q['neu']=='Equipped' and q['alt']!='Equipped'; print('ok  ' if g else 'FAIL',k,i,q['bewegt'] if g else q); g or bad.append(k)
    if er: bad.append(er)
    print('cosm_ruhig','OK' if not bad else bad); await b.close()
asyncio.run(main())
