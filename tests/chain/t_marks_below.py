"""Chainweaver-Linkanzeige (20.12.): Faehnchen zeigt Partner-Heldensymbol, Marken liegen UNTER dem Namensschild (.uname) ohne Ueberlappung; 1/2/4 Helden, Koop-Namen nachgestellt. Aufruf: GAME_URL=file:///tmp/x/g.html python3 tests/chain/t_marks_below.py [tag]"""
import asyncio, json, sys, os
sys.path.insert(0, '/home/claude/dev/tests/chain')
from cwlib import *
from cwj import HELP
TAG = sys.argv[1] if len(sys.argv) > 1 else "test"
OUT = '/home/claude/dev/bilder/chainweaver/'
MEAS = r"""() => { const R = x => { const b = x.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
  const ov = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const chips = [...document.querySelectorAll('#cwMarks .ch')]; const out = [];
  for(const c of chips){ const h = S.heroes[c.dataset.h]; const r = R(c); const bad = [];
    const nm = h.el && h.el.querySelector('.uname'); if(nm && ov(r, R(nm))) bad.push('uname');
    for(const s of ['.hpbar','.hp','.statusRow','.sts','.intent']) h.el && h.el.querySelectorAll(s).forEach(x => { if(x.offsetParent && ov(r, R(x))) bad.push(s); });
    document.querySelectorAll('#hand .card').forEach(x => { if(ov(r, R(x))) bad.push('handcard'); });
    for(const o of heroList()) if(o !== h && o.el && ov(r, R(o.el.querySelector('.uname') || o.el))) bad.push('other:' + o.id);
    out.push({h: c.dataset.h, r, name: nm ? R(nm) : null, below: nm ? r[1] >= R(nm)[3] - 0.5 : null, bad}); }
  const flags = [...document.querySelectorAll('#cwFlags .t')].map(t => ({pf: !!t.querySelector('.pf svg, .pf img'), letter: !!t.querySelector('b')}));
  return {chips: out, flags}; }"""
async def run(p, party, sb='soulbinder'):
    b, pg, errs = await boot(p, party=party); await pg.evaluate(HELP)
    await pg.evaluate("""() => { T.clean(); const me = S.heroes.soulbinder; const others = heroList().filter(h => h !== me);
      me.hand = me.hand.slice(0, 4);
      const a = T.put('soulbinder', 'cw_pluckthread'); 
      others.forEach((o, i) => { const c = o.hand[0] || T.put(o.id, o.deck ? o.deck[0].key : 'strike'); T.edge(me.hand[i], c); });
      if(!others.length){ T.edge(me.hand[0], me.hand[1]); }
      try { cwSyncStatus(); } catch(e){}  try{ render(); }catch(e){} try{ renderHand(); }catch(e){} }""")
    await pg.evaluate("() => { const b = [...document.querySelectorAll('#heroSwitch .hsw')].find(x => x.dataset.id === 'soulbinder'); b && b.click(); }")
    for i in range(4):
        await pg.evaluate("() => { [...document.querySelectorAll('button, .btn, div')].filter(x => /^(No thanks|Got it)$/.test((x.textContent||'').trim()) && x.offsetParent).slice(0,1).forEach(x => x.click()); }")
        await pg.wait_for_timeout(300)
    if len(party) > 1:   # Koop-Namensschild nachstellen (Spielername unter dem Helden)
        await pg.evaluate("() => { S.mode = 'coop'; document.querySelectorAll('.unit.player .who').forEach((w, i) => { w.textContent = 'Player ' + (i + 1); w.style.color = ['#ff8a8a','#8ad0ff','#a0ff9a','#ffd27a'][i]; }); }")
    await pg.wait_for_timeout(900)
    return b, pg, errs
async def main():
    async with async_playwright() as p:
        res = {}
        for n, party in [(1, ('soulbinder',)), (2, ('knight', 'soulbinder')), (4, ('knight', 'mage', 'soulbinder', 'ranger'))]:
            b, pg, errs = await run(p, party)
            await pg.screenshot(path=f'{OUT}{TAG}_{n}p.png')
            r = await pg.evaluate("() => { const c = document.querySelector('#hand .card[data-cwid]'); if(!c) return null; const b = c.getBoundingClientRect(); return [b.left, b.top]; }")
            if r: await pg.screenshot(path=f'{OUT}{TAG}_{n}p_flag.png', clip={'x': max(0, r[0]-40), 'y': max(0, r[1]-20), 'width': 300, 'height': 130})
            if r:
                from PIL import Image
                im = Image.open(f'{OUT}{TAG}_{n}p_flag.png'); im.resize((im.width*3, im.height*3), Image.LANCZOS).save(f'{OUT}{TAG}_{n}p_flag.png')
            res[n] = await pg.evaluate(MEAS); res[n]['errs'] = errs[:3]
            await b.close()
        print(json.dumps(res, indent=0))
        ok = all(not c['bad'] and c['below'] is not False for v in res.values() for c in v['chips']) and all(f['pf'] or f['letter'] for v in res.values() for f in v['flags'])
        print('OK' if ok else 'FAIL')
asyncio.run(main())
