#!/usr/bin/env python3
"""02.01. Nutzer: nach vielen Kills (und einem Split) kleben die uebrigen Gegner nicht am rechten Rand, sondern stehen in der Mitte ihrer Haelfte. usage: GAME=/tmp/x/g.html [OUT=ordner] python3 tests/reihe_mitte_t.py"""
import os,sys,subprocess
from playwright.sync_api import sync_playwright
if len(sys.argv)<3:   # jede Aufstellung in eigenem Prozess, zwei gleichzeitig je Phase
    P=[subprocess.Popen([sys.executable,__file__,ph,n]) for ph in ('hero','enemy') for n in ('4','5')]; rc=[q.wait() for q in P]; print('reihe_mitte','OK' if not any(rc) else rc); raise SystemExit(any(rc))
bad=[]; O=os.environ.get('OUT')
POS="()=>{const A=alive().filter(e=>e.el&&!e.el.classList.contains('c3gone')),st=document.getElementById('stage').getBoundingClientRect(),z=st.width/1280,L=A.map(e=>e.el.getBoundingClientRect()),l=Math.min(...L.map(r=>r.left)),r=Math.max(...L.map(r=>r.right)),h=fgExtent(document.getElementById('playerSide')),e=fgExtent(document.getElementById('enemySide'));return {n:A.length,mitte:Math.round(((l+r)/2-st.left)/z),abstand:Math.round(e[0]-h[1]),rechts:Math.round(e[1]),scale:document.getElementById('enemySide').style.scale||'1',grow:FGR.grow}}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    for phase in (sys.argv[1],):
      for n in (int(sys.argv[2]),):
        g=b.new_page(viewport={'width':1280,'height':720}); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))"); g.goto('file://'+os.environ['GAME']); g.wait_for_timeout(2500)
        g.evaluate("dispatch({t:'start', seed:21, roles:{knight:'host'}, party:['knight'], mode:'solo', specs:{knight:'gladiator'}})"); g.wait_for_timeout(3000)
        g.evaluate("()=>{document.querySelectorAll('.biomeintro,#biomeIntro').forEach(e=>e.remove());startFight('normal')}"); g.wait_for_function("S.phase==='hero'&&alive().length>0",timeout=25000); g.wait_for_timeout(1500)
        g.evaluate("async n=>{const k=Object.keys(MINIONS)[0];const L=window.__L=alive()[0];for(const e of alive())if(e!==L){e.hp=0;killEnemy(e)}for(let i=0;i<9&&alive().length<n;i++)await summonMinion(L,k)}",n); g.wait_for_timeout(2200); v=g.evaluate(POS)
        # alle bis auf zwei toeten, dann "splittet" sich einer
        g.evaluate("ph=>{window.__ph=S.phase;S.phase=ph;const A=alive();A.forEach(e=>{if(e!==__L){e.hp=0;killEnemy(e)}})}",phase); g.wait_for_timeout(300); g.evaluate("async()=>{const k=Object.keys(MINIONS)[0];await summonMinion(__L,k)}"); g.wait_for_timeout(2600)
        m=g.evaluate(POS); g.evaluate("()=>{const e=alive().find(x=>x!==__L);e.hp=0;killEnemy(e)}"); g.wait_for_timeout(2400); r=g.evaluate(POS)
        if O: os.makedirs(O,exist_ok=True); g.screenshot(path=f'{O}/{phase}_{n}.png')
        gut=all(q['mitte']<=925 and q['abstand']>=50 for q in (m,r)) and not er; print('ok  ' if gut else 'FAIL',phase,n,'voll',v,'nach Split',m,'letzter',r,er[:1]); gut or bad.append((phase,n)); g.close()
    b.close()
raise SystemExit(bool(bad))
