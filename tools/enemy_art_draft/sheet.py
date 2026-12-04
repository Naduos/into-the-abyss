# Entwurfs-Werkzeug: Vergleichsbogen alt/neu je Biom (Playwright auf privater Kopie /tmp/ead/g.html)
# Usage: sheet.py <biome> <out.png> [newOnly]
import asyncio, sys, json, glob
from playwright.async_api import async_playwright
D='/home/claude/dev/tools/enemy_art_draft/'
async def main():
    biome, out = sys.argv[1], sys.argv[2]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1600,'height':1000}, device_scale_factor=float(sys.argv[3]) if len(sys.argv)>3 else 1)
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///tmp/ead/g.html'); await pg.wait_for_timeout(1200)
        for f in ['common.js'] + [x for x in ['forest.js','night.js','mountain.js','desert.js'] if __import__('os').path.exists(D+x)]:
            try: await pg.add_script_tag(content=open(D+f).read())
            except Exception as e: errs.append(f+': '+str(e))
        await pg.evaluate("""(biome)=>{ const B=BIOMES[biome]; const o=document.createElement('div'); o.id='sh';
          o.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#2a2633;padding:10px;display:grid;grid-template-columns:repeat(6,265px);gap:6px;font:12px sans-serif;color:#ddd';
          const keys = B.normals.concat([B.minion]);
          for(const k of keys){ const d=BIOME_ENEMIES[k]; const c=document.createElement('div'); c.style.cssText='background:#3a3546;border-radius:6px;padding:4px;text-align:center';
            let nw=''; try{ nw = (typeof enemyArt2==='function') ? enemyArt2(typeof ea2Art==='function'?ea2Art(k):d.art) : ''; }catch(e){ nw='ERR '+e.message; }
            c.innerHTML = '<div>'+d.name+'</div><div style="display:flex;justify-content:center;align-items:flex-end;height:170px"><div style="opacity:1">'+SVG['b_'+k]+'</div><div>'+nw+'</div></div>';
            o.appendChild(c); }
          document.body.appendChild(o); }""", biome)
        await pg.wait_for_timeout(300)
        await pg.locator('#sh').screenshot(path=out)
        print('\n'.join(errs[:5]))
        await b.close()
asyncio.run(main())
