#!/usr/bin/env python3
"""02.01. Nutzer: Verschmelzen gibt immer einen Gem, der in eine Karte des Decks passt (wie beim Fund); 3 gleiche behalten ihren Typ, eine Stufe hoeher. usage: GAME=/tmp/x/g.html python3 tests/fuse_passt_t.py"""
import os
from playwright.sync_api import sync_playwright
bad=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND']); g=b.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e))); g.goto('file://'+os.environ['GAME']); g.wait_for_timeout(2500)
    g.evaluate("dispatch({t:'start', seed:21, roles:{knight:'host'}, party:['knight'], mode:'solo', specs:{knight:'gladiator'}})"); g.wait_for_timeout(3500)
    r=g.evaluate("""()=>{const h=S.heroes.knight,o={n:0,tot:[],gleich:[],gn:0,typen:{}},deck=h.deck.slice();
      const fuse=L=>{h.gems=L.map((q,i)=>({id:7000+i,type:q,tier:fuse.t,fleeting:false}));S.post={knight:{}};execute({t:'fuse',h:'knight',gems:h.gems.map(x=>x.id)});return h.gems[0]};
      const mats=t=>GEM_ORDER.filter(k=>gemFits(k,t));
      for(const d of ['ganz','block']){h.deck=d==='ganz'?deck:deck.filter(c=>CARDS[c.key].type==='block'||CARDS[c.key].block).slice(0,2).map(c=>({...c,gems:[]}));if(!h.deck.length){o.leer=1;continue}
       for(let t=1;t<=5;t++)for(let i=0;i<60;i++){fuse.t=t;const M=mats(t),a=M[i%M.length],q=M[(i+1)%M.length],ng=fuse([a,a,q]);o.n++;o.typen[ng.type]=1;if(ng.tier!==t+1||!gemFitsDeck(h,ng))o.tot.push([d,t,a,q,ng.type,ng.tier])}
       for(let t=1;t<=5;t++)for(const k of mats(t)){fuse.t=t;const ng=fuse([k,k,k]);o.gn++;if(ng.tier!==t+1||(gemFits(k,t+1)?ng.type!==k:!gemFitsDeck(h,ng)))o.gleich.push([t,k,ng.type,ng.tier])}}
      h.deck=deck;o.typen=Object.keys(o.typen).length;return o}""")
    print(r['n'],'gemischt,',r['gn'],'gleiche,',r['typen'],'Typen'); 
    if r['tot']: bad.append(('passt nicht',r['tot'][:6]))
    if r['gleich']: bad.append(('gleiche',r['gleich'][:6]))
    if r.get('leer'): bad.append('kein Block-Deck')
    if er: bad.append(er)
    b.close()
print('fuse_passt',bad or 'OK'); raise SystemExit(bool(bad))
