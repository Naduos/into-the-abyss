import asyncio, sys, os, json
os.environ.setdefault('GAME_URL','file:///tmp/p1t/g.html')
sys.path.insert(0, __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)), '..'))
import r40
from playwright.async_api import async_playwright
JS = r"""
([keys]) => {
  const VV = [['N',{}],['Upgrade',{upgraded:true}],['Foil',{foil:true}],['Foil+Up',{foil:true,upgraded:true}]];
  const rows = [], bad = [];
  const h = S.heroes.ranger;
  for(const k of keys){ const row = [];
    for(const [l, v] of VV){ const c = {...newCard(k), ...v}; c.gems = []; h.hand.push(c);
      const el = makeCard(c); row.push({lab: CARDS[k].name + ' ' + l, html: el.outerHTML}); }
    rows.push(row); }
  return rows;
}
"""
CHK = r"""
() => { const bad = [];
  document.querySelectorAll('#oqo .card').forEach(c => {
    const lab = c.parentElement.firstChild.textContent;
    const cr = c.getBoundingClientRect();
    c.querySelectorAll('*').forEach(x => { if(/cost|gem|sheen|glitter|foil|badge|rar/.test(String(x.className&&x.className.baseVal!==undefined?x.className.baseVal:x.className))) return; const r = x.getBoundingClientRect(); if(!r.width) return;
      if(r.bottom > cr.bottom + 1 || r.right > cr.right + 1 || r.left < cr.left - 1) bad.push(lab + ' outside: ' + x.className + ' ' + (x.textContent||'').slice(0,30));
      if(x.scrollHeight > x.clientHeight + 2 && /desc|text|body/.test(x.className)) bad.push(lab + ' scroll: ' + x.className + ' ' + x.scrollHeight + '>' + x.clientHeight); });
  });
  return bad; }
"""
async def main():
  keys = json.load(open('/tmp/dt/keys.json'))
  async with async_playwright() as p:
    b, pg, errs = await r40.boot(p, ['knight','mage','assassin','ranger'], 21)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    per = 6; allbad = []
    for n in range(0, len(keys), per):
      rows = await pg.evaluate(JS, [keys[n:n+per]])
      await pg.evaluate("""([rows]) => { document.getElementById('oqo')?.remove(); const o=document.createElement('div'); o.id='oqo'; o.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#14121c;padding:14px;display:flex;flex-direction:column;gap:14px;width:max-content';
        rows.forEach(row => { const r=document.createElement('div'); r.style.cssText='display:flex;gap:14px'; row.forEach(it=>{const w=document.createElement('div'); w.style.cssText='display:flex;flex-direction:column;align-items:center;gap:6px'; const l=document.createElement('div'); l.textContent=it.lab; l.style.cssText='color:#e8e0f0;font:bold 14px sans-serif'; const h=document.createElement('div'); h.innerHTML=it.html; const c=h.firstElementChild; c.style.position='relative'; c.style.margin='0'; c.style.transform='none'; c.style.left=c.style.top='auto'; w.append(l,c); r.append(w);}); o.append(r);}); document.body.append(o); }""", [rows])
      await pg.wait_for_timeout(300)
      await (await pg.query_selector('#oqo')).screenshot(path=f'/tmp/de_cards_{n//per+1:02d}.png')
      allbad += await pg.evaluate(CHK)
    json.dump({'bad':allbad,'errs':errs}, open('/tmp/dt/render_res.json','w'), indent=1)
    print(len(allbad), errs[:3]); await b.close()
asyncio.run(main())
