#!/usr/bin/env python3
"""02.01.: Edelstein in der Beute-Zeile des Siegesbildschirms hat eigenes Symbol und Hover-Text mit Wirkung. usage: GAME=/tmp/x/g.html python3 tests/beute_hover_t.py"""
import asyncio,os
from playwright.async_api import async_playwright
O='/home/claude/dev/bilder/beute/'; os.makedirs(O,exist_ok=True); bad=[]
def ok(b,t,x=''): print('ok  ' if b else 'FAIL',t,'' if b else x); b or bad.append(t)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1600,'height':900}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}))"); await pg.goto('file://'+os.environ['GAME']); await pg.wait_for_timeout(2500)
    alle=await pg.evaluate("()=>{const o=[];for(const type in GEM_TYPES)for(let tier=1;tier<=(GEM_TYPES[type].prism?6:5);tier++)for(const fleeting of [false,true]){const g={type,tier};if(fleeting)g.fleeting=true;const q=tplGemOf(gemTitle(g));if(!q||gemTitle(q)!==gemTitle(g)||gemFx(q)!==gemFx(g))o.push(gemTitle(g))}return o}"); ok(not alle,'jeder Edelstein wird aus dem Namen erkannt',alle[:5])
    await pg.evaluate("dispatch({t:'start', seed:21, roles:{assassin:'host'}, party:['assassin'], mode:'solo', specs:{assassin:'assassin'}})"); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{document.querySelectorAll('.biomeintro,#biomeIntro').forEach(e=>e.remove());const h=heroList()[0],g=Object.keys(CARDS).filter(k=>CARDS[k].spec==='assassin'&&CARDS[k].rarity==='legendary').slice(0,3);S.post={[h.id]:{gold:24,cards:g,bonus:[gemTitle({type:'protection',tier:3}),'Something else'],gem:{id:1,type:'damage',tier:1},cardKind:'card'}};showReward(h,S.post[h.id])}"); await pg.wait_for_timeout(1500)
    c=pg.locator('.tpl-cg'); ok(await c.count()==1,'nur der Edelstein hat einen Hover-Text'); await c.first.hover(); await pg.wait_for_timeout(700); await pg.screenshot(path=O+'sieg_hover.png')
    t=await pg.evaluate("()=>{const e=document.querySelector('.tpl-cg'),T=[...document.querySelectorAll('.shx-tipgem')].find(x=>x.offsetParent),r=T&&T.getBoundingClientRect();return {t:T&&T.innerText,fx:gemFx({type:'protection',tier:3}).replace(/<[^>]+>/g,''),drin:r&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}}"); ok(t['t'] and t['fx'][:12] in t['t'] and t['drin'],'Wirkung steht im Hover-Text',t); print(t)
    ok(not er,'keine Seitenfehler',er); await b.close()
asyncio.run(main()); print('beute_hover',bad or 'OK'); raise SystemExit(bool(bad))
