import asyncio, json, os
from playwright.async_api import async_playwright
D='/home/claude/dev/tools/enemy_art_draft/'
KEYS=['briarbrute','dwarfslayer','cutthroat']
async def grab(b, common):
    pg = await b.new_page(); await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file:///tmp/ead/g.html'); await pg.wait_for_timeout(1200)
    await pg.add_script_tag(content=open(common).read())
    for f in ['forest.js','night.js','mountain.js','desert.js']: await pg.add_script_tag(content=open(D+f).read())
    r = await pg.evaluate("(K)=>({figs:K.map(k=>[BIOME_ENEMIES[k].name, enemyArt2(BIOME_ENEMIES[k].art)]), axe:'<svg width=\"120\" height=\"170\" viewBox=\"-40 -66 80 90\" overflow=\"visible\">'+EA2_WPN.axe()+'</svg>'})", KEYS)
    await pg.close(); return r
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        old = await grab(b, '/tmp/ead/olddraft/common.js'); new = await grab(b, D+'common.js')
        pg = await b.new_page(viewport={"width":1500,'height':800}, device_scale_factor=1.5)
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file:///tmp/ead/g.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate("""([o,n])=>{ const el=document.createElement('div'); el.id='sh'; el.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#2a2633;padding:12px;font:15px sans-serif;color:#eee;display:grid;grid-template-columns:repeat(4,330px);gap:8px';
          const cell=(t,a,b2)=>`<div style="background:#3a3546;border-radius:6px;padding:6px;text-align:center"><div>${t}</div><div style="display:flex;justify-content:space-around;align-items:flex-end;height:190px"><div>${a}</div><div>${b2}</div></div><div style="font-size:12px;color:#bbb">Entwurf alt | neu</div></div>`;
          el.innerHTML = cell('Axt (Waffe)', o.axe, n.axe) + o.figs.map((f,i)=>cell(f[0], f[1], n.figs[i][1])).join('');
          document.body.appendChild(el); }""", [old, new])
        await pg.wait_for_timeout(300); await pg.locator('#sh').screenshot(path='/tmp/enemies_axes.png'); await b.close()
asyncio.run(main())
