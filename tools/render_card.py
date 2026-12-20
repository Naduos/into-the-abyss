"""Karten mit dem echten Renderer (makeCard) als Bild zeigen (CLAUDE.md: Karten immer als Ingame-Bild).

Aufruf:
  python3 tools/render_card.py smite axe_cleave            -> /tmp/cards/<key>.png (4 Varianten nebeneinander)
  python3 tools/render_card.py smite --out /tmp/x.png      -> eine Datei mit allen genannten Karten
  python3 tools/render_card.py smite --gem damage:3        -> mit eingesetztem Edelstein (Typ:Stufe); --gem mehrfach angeben = mehrere Steine
Varianten je Karte: normal, Upgrade, Foil, Foil+Upgrade. Nutzt eine private Kopie der gebauten HTML.
"""
import asyncio, sys, os, shutil, argparse
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser()
ap.add_argument('keys', nargs='+')
ap.add_argument('--out', default=None)
ap.add_argument('--gem', action='append', default=None, help='Edelstein-Typ:Stufe, z. B. damage:3')
ap.add_argument('--html', default='/home/claude/src/game.html')
a = ap.parse_args()

JS = r"""
async ([keys, gem]) => {
  const wrap = document.createElement('div');
  wrap.id = 'rcWrap';
  wrap.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14101f;padding:16px;display:flex;flex-direction:column;gap:14px';
  const miss = [];
  for(const k of keys){
    if(!CARDS[k]){ miss.push(k); continue; }
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:14px;align-items:flex-start';
    for(const [up, foil, lbl] of [[false,false,'Normal'],[true,false,'Upgrade'],[false,true,'Foil'],[true,true,'Foil+Upgrade']]){
      const c = newCard(k); c.upgraded = up; if(foil) c.foil = true;
      if(gem){ c.gems = gem.map((x, i) => { const [t, s] = x.split(':'); return {type:t, tier:+s || 1, id:900 + i}; }); }
      const col = document.createElement('div'); col.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;color:#ddd;font:12px Inter,sans-serif';
      let el; try { el = makeCard(c); } catch(e){ el = document.createElement('div'); el.textContent = 'Fehler: ' + e.message; }
      el.style.position = 'relative'; el.style.transform = 'none';
      col.appendChild(el); const t = document.createElement('div'); t.textContent = lbl; col.appendChild(t); row.appendChild(col);
    }
    wrap.appendChild(row);
  }
  document.body.appendChild(wrap);
  try { document.querySelectorAll('#rcWrap .card').forEach(el => typeof fitCardDesc === 'function' && fitCardDesc(el)); } catch(e){}
  await new Promise(r => setTimeout(r, 500));
  return miss;
}
"""

async def main():
    os.makedirs('/tmp/cards', exist_ok=True)
    copy = '/tmp/cards/_game.html'; shutil.copy(a.html, copy)
    exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1400, 'height': 900})
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + copy); await pg.wait_for_function('(()=>{try{return typeof makeCard==="function"&&typeof newCard==="function"}catch(e){return false}})()', timeout=30000); await pg.wait_for_timeout(1000)
        groups = [a.keys] if a.out else [[k] for k in a.keys]
        for g in groups:
            miss = await pg.evaluate(JS, [g, a.gem])
            if miss: print('unbekannte Karten:', ', '.join(miss))
            out = a.out or f'/tmp/cards/{g[0]}.png'
            el = await pg.query_selector('#rcWrap')
            await el.screenshot(path=out); print(out)
            await pg.evaluate("document.getElementById('rcWrap').remove()")
        await b.close()

asyncio.run(main())
