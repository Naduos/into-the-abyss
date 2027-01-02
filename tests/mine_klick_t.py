#!/usr/bin/env python3
"""02.01. Nutzer: The Collapsing Mine: schnelles Klicken graebt nur eine Stufe, nach dem Einsturz erscheint keine Beute mehr und niemand bekommt etwas. Dazu Bilder der Lagerfeuer-Auswahl. usage: GAME=… [BILD=ordner] python3 tests/mine_klick_t.py"""
import os
from playwright.sync_api import sync_playwright
bad=[]
TIPS="localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND']); g=b.new_page(viewport={'width':1280,'height':720}); g.on('pageerror',lambda e:bad.append(str(e)[:200])); g.add_init_script(TIPS); g.goto('file://'+os.environ['GAME']); g.wait_for_function("(()=>{try{return !!S.roles||!!S}catch(e){return false}})()",timeout=30000); g.wait_for_timeout(1500)
    g.evaluate("dispatch({t:'start', seed:21, roles:{knight:'host'}, party:['knight'], mode:'solo', specs:{knight:'gladiator'}})"); g.wait_for_timeout(2500)
    START="""(tiefe)=>{document.querySelectorAll('.biomeintro,#biomeIntro').forEach(e=>e.remove());roomScreen.className='';S.phase='event';S.enemies=[];S.event={type:'mine',upgrades:0,tries:0,stage:'roll',mods:[]};ev2Init(S.event);if(tiefe){S.event.depth=tiefe;S.event.cart={gold:20,gems:[2,3]}}ev2Show()}"""
    K="()=>{const b=document.querySelector('#roomScreen .digbtn, .evx-ui .digbtn');if(b&&!b.disabled)b.click()}"
    def knopf(n,ms):
        for _ in range(n): g.evaluate(K); g.wait_for_timeout(ms)
    # 1) Spam ohne Einsturz: genau eine Stufe
    g.evaluate("()=>{window.R0=MINE_RISK.slice();MINE_RISK.fill(0)}"); g.evaluate(START,0); g.wait_for_timeout(1200); knopf(30,90); r=g.evaluate("S.event.depth"); print('30 schnelle Klicks: Stufe',r); r==1 or bad.append(('spam',r))
    # 2) bewusst weiter klicken geht
    g.wait_for_timeout(1300); knopf(1,1500); r=g.evaluate("S.event.depth"); print('danach ein Klick: Stufe',r); r==2 or bad.append(('weiter',r))
    # 3) Einsturz kurz nach der Anzeige: keine Beute mehr zu sehen, nichts gutgeschrieben
    g.evaluate("()=>{MINE_RISK.fill(101);window.H0=[heroList()[0].gems.length,heroList()[0].gold];window.SEH=[];window.IV=setInterval(()=>{if(S.event&&S.event.collapsed)document.querySelectorAll('body *').forEach(e=>{if(!e.children.length&&/gem$|into the cart|for every hero/i.test(e.textContent)&&e.offsetWidth)SEH.push(e.textContent.trim())})},60)}"); knopf(25,90); g.wait_for_timeout(3000)
    r=g.evaluate("()=>{clearInterval(IV);const h=heroList()[0];return {ein:S.event.collapsed,gems:h.gems.length-H0[0],gold:h.gold-H0[1],seh:[...new Set(SEH)]}}"); print('Einsturz',r); (r['ein'] and not r['gems'] and not r['gold'] and not r['seh']) or bad.append(('einsturz',r))
    # 4) Nehmen mit Spam: einmal gutgeschrieben
    g.evaluate("()=>{const h=heroList()[0];h.dead=false;h.hp=h.maxHp;window.H0=[h.gems.length,h.gold]}"); g.evaluate(START,3); g.wait_for_timeout(1200)
    g.evaluate("()=>{for(let i=0;i<12;i++)setTimeout(()=>{const b=document.querySelector('.evx-ui [data-v=take]');b&&b.click()},i*80)}"); g.wait_for_timeout(4500); r=g.evaluate("()=>{const h=heroList()[0];return [h.gems.length-H0[0],h.gold-H0[1]]}"); print('genommen',r); r==[2,20] or bad.append(('nehmen',r))
    if os.environ.get('BILD'):
        g.evaluate("""()=>{const h=heroList()[0];h.hp=Math.round(h.maxHp*.6);h.gems=[];h.deck[0].gems=[{id:uid++,type:'damage',tier:2}];S.phase='post';S.post[h.id]={kind:'camp',picked:true,gemsDone:true,ready:false};showCamp(h,S.post[h.id])}"""); g.wait_for_timeout(2500); os.makedirs(os.environ['BILD'],exist_ok=True); g.screenshot(path=os.environ['BILD']+'/campfire.png')
    b.close()
print('mine_klick',bad or 'OK'); raise SystemExit(bool(bad))
