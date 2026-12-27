"""Hover-Test: jede Karte, die eine andere Karte erzeugt (Follow up, Spark Arrow, Spirit Card, Tailored Gift ...),
muss beim Drübermausen die erzeugte Karte als Vorschau (#kwPrev) zeigen - in allen 4 Varianten.
Aufruf: GAME_URL=file:///tmp/fup/g.html python3 tests/followup_preview.py [--before] [--shot]
--before = Originalfunktion ohne madeprev.js (zeigt, was vorher fehlte)."""
import asyncio, sys, re, json
sys.path.insert(0, '/home/claude/dev/tests'); import r40
from playwright.async_api import async_playwright
BEFORE = '--before' in sys.argv; SHOT = '--shot' in sys.argv
JS = r"""async ([BEFORE]) => {
  const SK = BEFORE ? showKeywords._orig : showKeywords;
  const h = viewHero(); const res = [];
  const strip = t => t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  // unabhaengiges Orakel: Follow up / Add / Spirit / Gift direkt aus Kartendaten und Text
  const expect = (c) => {
    const d = CARDS[c.key], s = stats(c), out = new Set(), t = strip(cardDesc(c)), x = (s.ax || d.ax || {});
    if(s.followUp) out.add(s.followUp.key); if(s.createCard) out.add(s.createCard.key);
    if(s.craft && s.craft.kind !== 'gift') out.add(s.craft.kind);
    if(x.nbFuStab) out.add('sq_t_stab'); if(x.nbFuFade) out.add('sq_t_fade');
    if(x.spirit) out.add(M2_SPIRITS[x.spirit].card);
    for(const k in CARDS){ const n = CARDS[k].name; if(!CARDS[k].token || !n) continue;
      if(new RegExp('(Follow up[^.]*|\\b[Aa]dds?\\b[^.]*)' + n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(t)) out.add(k); }
    out.delete(c.key); if(c.key === 'sgcurtain') ['sgrepov','sgrepsh','sgreptu'].forEach(k=>out.add(k));
    return [...out];
  };
  const keys = Object.keys(CARDS).filter(k => { try { return expect({...newCard(k), gems:[]}).length || /Tailored Gift/.test(strip(cardDesc(newCard(k)))) && /\b(gets?|Shuffle)\b/.test(strip(cardDesc(newCard(k)))); } catch(e){ return false; } });
  const V = [['N',{}],['U',{upgraded:true}],['F',{foil:true}],['FU',{foil:true,upgraded:true}]];
  for(const k of keys) for(const [vl, v] of V){
    const c = {...newCard(k), ...v, gems:[]}; if(v.upgraded && !upgradeKind(CARDS[k])) continue;
    let el; try { el = makeCard(c); } catch(e){ res.push({k, vl, err:'makeCard ' + e}); continue; }
    el.style.position = 'fixed'; el.style.left = '500px'; el.style.top = '200px'; document.getElementById('stage').appendChild(el);
    hideKeywords(); try { SK(el, c); } catch(e){ res.push({k, vl, err:'' + e}); el.remove(); continue; }
    let shown = [...document.querySelectorAll('#kwPrev .kwpt')].map(e => e.textContent.replace(/^[^:]*:\s*/, '')); if(shown.join() === 'Creates one of these') shown = [...document.querySelectorAll('#kwPrev .card .cname')].map(e => e.textContent.trim());
    const exp = expect(c).map(q => CARDS[q].name); const gift = /Tailored Gift/.test(strip(cardDesc(c)));
    const miss = exp.filter(n => !shown.includes(n)), giftOk = !gift || shown.some(n => /^Gift/.test(n) || Object.values(GIFT_BY_SPEC).some(g => CARDS[g] && CARDS[g].name === n));
    res.push({k, spec:CARDS[k].spec || '', vl, exp, shown, miss, giftOk, cards:document.querySelectorAll('#kwPrev .card').length, up:[...document.querySelectorAll('#kwPrev .card')].map(e => e.className)});
    window.__lastEl = el; if(window.__keep === k + vl){ return res; }
    hideKeywords(); el.remove(); }
  return res; }
"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p)
        res = await pg.evaluate(JS, [BEFORE])
        bad = [r for r in res if r.get('err') or r.get('miss') or not r.get('giftOk', True) or (r.get('exp') and r['cards'] < len(r['exp']))]
        badk = sorted({r['k'] for r in bad})
        print(('VORHER ' if BEFORE else '') + f'{len(res)} Varianten geprueft, {len({r["k"] for r in res})} Erzeuger-Karten, fehlend: {len(badk)}')
        for k in badk:
            r = next(x for x in bad if x['k'] == k)
            print(' ', k, r.get('spec'), [x['vl'] for x in bad if x['k'] == k], 'erwartet', r.get('exp'), 'gezeigt', r.get('shown'), r.get('err', ''))
        if SHOT:
            await pg.evaluate("""() => { const h = viewHero(); const c = {...newCard('sq_cross'), gems:[]}; const el = makeCard(c); el.style.position='fixed'; el.style.left='400px'; el.style.top='180px'; document.getElementById('stage').appendChild(el); showKeywords(el, c); }""")
            await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/crossguard_hover.png')
        await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
