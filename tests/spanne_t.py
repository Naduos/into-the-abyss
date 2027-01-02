#!/usr/bin/env python3
"""02.01. Nutzer: Die Schadensvorschau zeigt bei Lightning-Gems immer die ganze Spanne (kleinster bis groesster Wurf), nie einen festen Wert; der Bonus geht mit Invisible und Assassinate mit. usage: GAME=/tmp/x/g.html [BILD=datei.png] python3 tests/spanne_t.py"""
import os
from playwright.sync_api import sync_playwright
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND']); g=b.new_page(viewport={'width':1280,'height':720}); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))"); g.goto('file://'+os.environ['GAME']); g.wait_for_timeout(2500)
    g.evaluate("dispatch({t:'start', seed:21, roles:{assassin:'host'}, party:['assassin'], mode:'solo', specs:{assassin:'assassin'}})"); g.wait_for_timeout(3000); g.evaluate("()=>{document.querySelectorAll('.biomeintro,#biomeIntro').forEach(e=>e.remove());startFight('normal')}"); g.wait_for_function("S.phase==='hero'&&alive().length>0",timeout=25000); g.wait_for_timeout(1500)
    K=['deathblossom','serrated','shadowclone','thousandcuts','phantomreaper','sq_crosscut','nightblade','ex_reaperchain','stab']
    for k in K:
      for inv in (0,1):
        r=g.evaluate("""async([k,inv])=>{const h=heroList()[0];for(const e of alive().slice(1)){e.hp=0;killEnemy(e)}const e=alive()[0];e.maxHp=e.hp=900;e.block=0;e.status={};const c=newCard(k);c.gems=[{id:uid++,type:'lightning',tier:3,fleeting:false}];h.hand=[c];h.energy=8;h.status=inv?{invis:1}:{};renderHand();updateUnit(h);const s=stats(c);
          DRAG.active=true;const t0=performance.now();await dmgPreviewStart(h,c);const ms=Math.round(performance.now()-t0),el=e.el.querySelector('.dmgprev');const txt=el?el.textContent.replace(/\\u00a0/g,' '):'';const Z=(txt.match(/\\d+/g)||[]).map(Number);
          const V=[];for(let i=1;i<=40;i++){const x=await simulatePlay(h.id,c.id,needsTarget(s)?e.id:null,(_seed+31337*i)|0);V.push(x[e.id].hp)}DRAG.active=false;return {txt,Z,ms,hits:s.hits,min:Math.min(...V),max:Math.max(...V),bonus:s.bonusRange,fest:new Set(V).size===1}}""",[k,inv])
        # Obergrenze: je Treffer die ganze Spanne, mit Invisible mindestens x1,5 (Rundung: 1 je Treffer)
        n=r['hits']; f=1.5 if inv else 1; gut=len(r['Z'])==2 and r['Z'][0]<=r['min'] and r['Z'][1]>=r['max'] and r['Z'][1]-r['Z'][0]>=n*r['bonus']*f-n
        print('ok  ' if gut else 'FAIL',k,'invisible' if inv else '-',r); gut or bad.append((k,inv))
        if k=='shadowclone' and inv and os.environ.get('BILD'): g.evaluate("async()=>{DRAG.active=true;await dmgPreviewStart(heroList()[0],heroList()[0].hand[0])}"); g.screenshot(path=os.environ['BILD'])
    if er: bad.append(er[:2])
    b.close()
print('spanne',bad or 'OK'); raise SystemExit(bool(bad))
