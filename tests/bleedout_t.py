#!/usr/bin/env python3
"""02.01. Nutzer: Bleed Out legt zuerst 10 Bleed auf, dann Schaden, dann Schaden in Hoehe des Bleed. Alle vier Varianten, mit Bleed-Edelstein. usage: GAME=/tmp/x/g.html python3 tests/bleedout_t.py"""
import os
from playwright.sync_api import sync_playwright
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND']); g=b.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.goto('file://'+os.environ['GAME']); g.wait_for_timeout(2500)
    g.evaluate("dispatch({t:'start', seed:21, roles:{assassin:'host'}, party:['assassin'], mode:'solo', specs:{assassin:'assassin'}})"); g.wait_for_timeout(3500)
    g.evaluate("()=>{startFight('normal')}"); g.wait_for_function("S.phase==='hero'&&alive().length>0",timeout=25000); g.wait_for_timeout(1500)
    for up in (False,True):
      for fo in (False,True):
        for gem in (None,'bleedgem'):
          r=g.evaluate("""async([up,fo,gem])=>{const h=heroList()[0];S.phase='hero';h.turnDone=false;h.energy=5;h.status={};h.hp=h.maxHp;const c=newCard('c3_bleedout');c.upgraded=up;c.foil=fo;if(gem)c.gems=[{id:uid++,type:gem,tier:3,fleeting:false}];h.hand=[c];
            const A=alive();for(const e of A){e.maxHp=e.hp=500;e.block=0;e.status={}}const t=backPrimary(A);t.status.bleed=3;const s=stats(c),L=[];const o=applyStatus,lo=dealDamage;
            applyStatus=function(u,k,n){L.push(k+n);return o.apply(this,arguments)};dealDamage=function(u,n){L.push('dmg');return lo.apply(this,arguments)};
            try{await execute({t:'play',h:h.id,card:c.id,target:null})}finally{applyStatus=o;dealDamage=lo}
            return {d:s.dmg,k:s.kx.bleed,weg:500-t.hp,bl:t.status.bleed,L,txt:makeCard(c).innerText.replace(/\\s+/g,' ')}}""",[up,fo,gem])
          soll=r['k']+3; gut=r['bl']==soll and r['weg']>=r['d']+soll and r['L'] and r['L'][0]=='bleed%d'%r['k'] and r['L'].count('bleed%d'%r['k'])==1 and 0<r['txt'].find('Apply')<r['txt'].find('Deal')
          print('ok  ' if gut else 'FAIL',up,fo,gem,r); gut or bad.append((up,fo,gem))
    if er: bad.append(er)
    b.close()
print('bleedout',bad or 'OK'); raise SystemExit(bool(bad))
