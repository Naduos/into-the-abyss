# Grafik-Pruefung: kein "NaN"/"undefined"/"[object" in Gegner-, Karten- und Heldenbildern (SVG-Fehler wie ellipse rx="undefined").
# Dazu: Todes-Animation jeder Subklasse laeuft ohne NaN im DOM. Aufruf: GAME=/tmp/x/g.html python3 tests/art_nan_t.py
import asyncio, sys, json
sys.path.insert(0, '/home/claude/dev/tests')
from ach_lib import *
SCAN = r"""(()=>{ const bad=[]; const chk=(k,v)=>{ if(typeof v==='string') v=v.replace(/data:[\w\/+.-]+;base64,[A-Za-z0-9+\/=]+/g,'');  /* Bilddaten koennen zufaellig "NaN" enthalten */ if(typeof v==='string' && /NaN|undefined|\[object/.test(v)) bad.push(k+': '+(v.match(/.{0,30}(NaN|undefined|\[object).{0,20}/)||[''])[0]); };
  for(const [k,v] of Object.entries(SVG||{})){ try{ chk('SVG.'+k, typeof v==='function'?v():v);}catch(e){bad.push('SVGerr '+k+' '+e.message)} }
  for(const [k,v] of Object.entries(CARD_ART)) chk('CARD_ART.'+k, v);
  for(const [k,v] of Object.entries(SPEC_ART)) chk('SPEC_ART.'+k, v);
  return bad; })()"""
async def main():
    p, b, pg, e = await launch()
    bad = await pg.evaluate(SCAN); print('statische Bilder:', 'OK' if not bad else bad)
    specs = await pg.evaluate("Object.fromEntries(Object.entries(SPECS).map(([k,v])=>[k,v.map(s=>s.id)]))")
    fail = list(bad)
    for grp in (['knight','mage','assassin','ranger'], ['brawler','soulbinder','eldritch','singer']):
        for si in range(3):
            sp = [specs[c][si] for c in grp]
            await pg.evaluate("([g,sp])=>TT.newRun(g,{specs:sp})", [grp, sp]); await pg.evaluate("TT.fight('normal')"); await pg.wait_for_timeout(400)
            out = await pg.evaluate(r"""(async()=>{ const o={}; for(const h of heroList()){ h.hp=1; h.block=0; loseHP(h,99); } checkHeroDeaths(); await sleep(3500);
              for(const h of heroList()){ const html=h.el?h.el.outerHTML.replace(/class="float undefined"/g,'').replace(/data:[\w\/+.-]+;base64,[A-Za-z0-9+\/=]+/g,''):''; const m=html.match(/.{0,40}(NaN|undefined).{0,30}/g); o[h.spec] = m?m.slice(0,2):'ok'; } return o; })()""")
            for k, v in out.items():
                if v != 'ok': fail.append('death ' + k + ' ' + str(v))
            bp = await pg.evaluate(r"""(()=>{ const r=[]; for(const h of heroList()) if(h.el) for(const e of h.el.querySelectorAll('[d]')){ const d=e.getAttribute('d'); if(/(^|[\s,])0\d+\.\d/.test(d)) r.push(h.spec+': '+d.slice(0,80)); } return r; })()""")
            fail += ['pfad ' + x for x in bp]
    print('Tod aller 24 Subklassen:', 'OK' if len(fail) == len(bad) else fail[len(bad):]); print('JS-Fehler:', e[:3])
    await b.close(); await p.stop(); sys.exit(1 if fail or e else 0)
asyncio.run(main())
