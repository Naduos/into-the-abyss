#!/usr/bin/env python3
"""Uebersicht aller runden Koepfe (jede Subklasse, jeder Skin), wie im Talent-Menue. usage: GAME=/tmp/x/g.html python3 tools/gesichter.py <ordner>
Kreuz = Mitte. Sitzt ein Gesicht daneben: Skin-Eintrag in ev2/c30/skins_list.js 'face:[x, y]' (Gesichtsmitte im viewBox der Figur) oder 'eyes' anpassen, Original in HRH.FACE (hero_rev/hook.js)."""
import asyncio, os, sys
from playwright.async_api import async_playwright
O=sys.argv[1]; os.makedirs(O,exist_ok=True)
JS="""([specs,alt])=>{let h='';const w=document.createElement('div');w.id='GS';w.style.cssText='position:fixed;inset:0;z-index:999999;background:#17101f;display:grid;grid-template-columns:150px repeat(10,118px);gap:6px 4px;align-items:center;font:12px Inter;color:#ddd;padding:8px';
 for(const sp of specs){const b=document.createElement('b');b.textContent=sp;w.appendChild(b);const L=skinsOf(sp).slice(0,10);for(let i=0;i<10;i++){const s=L[i],c=document.createElement('div');c.style.cssText='position:relative;text-align:center';if(s){const old=SKX.cur[sp]||'';skinWear(sp,s.id);c.innerHTML=(window.__mh||muHead)(muSpecOf(sp),96)+'<i style="position:absolute;left:10px;top:47px;width:96px;height:1px;background:#0f08"></i><i style="position:absolute;left:58px;top:0;width:1px;height:96px;background:#0f08"></i><div style="font-size:10px">'+(s.id||'std')+'</div>';c.firstChild.style.cssText+=';display:block;margin:0 auto';skinWear(sp,old)}w.appendChild(c)}}
 document.body.appendChild(w)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1400,'height':900}); await pg.goto('file://'+os.environ['GAME']); await pg.wait_for_timeout(2000)
    if os.environ.get('PATCH'): await pg.add_script_tag(content=open(os.environ['PATCH']).read())
    S=await pg.evaluate("skinOrder()")
    for i in range(0,len(S),5):
      await pg.evaluate("()=>{const g=document.getElementById('GS');if(g)g.remove()}"); await pg.evaluate(JS,[S[i:i+5],0]); await pg.wait_for_timeout(300); await pg.screenshot(path=f'{O}/g{i//5}.png',clip={'x':0,'y':0,'width':1400,'height':760})
    await b.close()
asyncio.run(main())
