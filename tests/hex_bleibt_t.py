#!/usr/bin/env python3
"""02.01. Nutzer: Flueche verschwinden nie still. Hex im Deck uebersteht Kampf, naechsten Kampf und Speichern/Laden; Hex aus einem Kampf kommt nicht ins Deck; entfernt ein Event einen Hex, zeigt das Ergebnisfenster ihn. usage: GAME=/tmp/x/g.html python3 tests/hex_bleibt_t.py"""
import asyncio,os
from playwright.async_api import async_playwright
O='/home/claude/dev/bilder/hex/'; os.makedirs(O,exist_ok=True); bad=[]
def ok(b,t,x=''): print('ok  ' if b else 'FAIL',t,'' if b else x); b or bad.append(t)
N="heroList()[0].deck.filter(c=>c.key==='hex').length"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1600,'height':900}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}))"); await pg.goto('file://'+os.environ['GAME']); await pg.wait_for_timeout(2500)
    await pg.evaluate("dispatch({t:'start', seed:21, roles:{knight:'host'}, party:['knight'], mode:'solo', specs:{knight:'gladiator'}})"); await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{const h=heroList()[0];h.deck.push(newCard('hex'),newCard('hex'))}"); ok(await pg.evaluate(N)==2,'2 Hex im Deck')
    for i in (1,2):
      await pg.evaluate("()=>{S.forceFight=1;try{startFight('normal')}catch(e){console.error(e)}}"); await pg.wait_for_timeout(3500); q=await pg.evaluate("()=>{const h=heroList()[0];h.discard.push(newCard('hex'));return {n:h.deck.filter(c=>c.key==='hex').length,st:[...h.hand,...h.draw,...h.discard].filter(c=>c.key==='hex').length}}"); ok(q['n']==2 and q['st']==3,f'Kampf {i}: beide Deck-Hex im Spiel, Kampf-Hex zaehlt nicht zum Deck',q)
    s=await pg.evaluate("()=>{const h=heroList()[0];const d=JSON.parse(JSON.stringify(h.deck,(k,v)=>k[0]==='_'?undefined:v));return d.filter(c=>c.key==='hex').length}"); ok(s==2,'beim Speichern dabei',s)
    await pg.evaluate("()=>{const h=heroList()[0];window.__s=GXS();evRemoveCard(h,h.deck.find(c=>c.key==='hex').id);window.__t=GXE(__s,{title:'Lost to the sand',theme:'sand'})}"); await pg.wait_for_timeout(650); await pg.screenshot(path=O+'verlust.png')
    t=await pg.evaluate("()=>({t:__t,txt:[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&e.offsetParent&&/Hex/.test(e.textContent)).map(e=>e.textContent).slice(0,5)})"); ok(t['t']>0 and any('Hex' in x for x in t['txt']),'Ergebnisfenster zeigt den entfernten Hex',t); ok(await pg.evaluate(N)==1,'nur dieser eine ist weg'); da=await pg.evaluate("async()=>{const f=()=>[...document.querySelectorAll('#toasts .toast')].some(e=>/^1 Hex removed from the deck$/.test(e.textContent));for(let i=0;i<100;i++){if(f())return true;await new Promise(r=>setTimeout(r,50))}return false}"); await pg.wait_for_timeout(400); ok(da,'Hinweis erscheint nach der Kartenanzeige'); await pg.screenshot(path=O+'hinweis.png'); ok(not er,'keine Seitenfehler',er); await b.close()
asyncio.run(main()); print('hex_bleibt',bad or 'OK'); raise SystemExit(bool(bad))
