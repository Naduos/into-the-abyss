"""Bogen mit den neuen Karten einer Spezialisierung: Bild, Name, Kosten, Text (wie im Spiel).
python3 exp_sheet.py <spec> [<spec> ...]"""
import asyncio, sys
from playwright.async_api import async_playwright
SPECS = sys.argv[1:]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1500, 'height': 900})
        pg.on('pageerror', lambda e: print('PAGEERR', e))
        pg.on('console', lambda m: print('CONSOLE', m.text) if m.type in ('warning', 'error') else None)
        await pg.goto('file:///home/claude/src/game.html'); await pg.wait_for_timeout(1200)
        for sp in SPECS:
            info = await pg.evaluate("""(sp)=>{ hideTitle();
              const src=document.querySelector('script:not([src])').textContent;
              const blk=src.split('KARTEN-ERWEITERUNG START')[1].split('KARTEN-ERWEITERUNG ENDE')[0];
              const ks=Object.keys(CARDS).filter(k=>CARDS[k].spec===sp && blk.includes('\\n  '+k+':'));
              const order=['common','uncommon','rare','epic','legendary']; ks.sort((a,b)=>order.indexOf(CARDS[a].rarity)-order.indexOf(CARDS[b].rarity));
              const col={common:'#9a9a9a',uncommon:'#4ac84a',rare:'#3a8aff',epic:'#b44aff',legendary:'#ffb03a'};
              const old=document.getElementById('xsheet'); if(old) old.remove();
              const d=document.createElement('div'); d.id='xsheet';
              d.style.cssText='position:fixed;inset:0;z-index:9999;background:#1e1828;display:flex;flex-wrap:wrap;gap:8px;padding:10px;align-content:flex-start;font:12px sans-serif;color:#eee';
              d.innerHTML=ks.map(k=>{const c={key:k,id:k,gems:[]}; const cu={key:k,id:k,gems:[],upgraded:true};
                return `<div style="width:232px;height:200px;background:#2c2438;border:2px solid ${col[CARDS[k].rarity]};border-radius:8px;padding:6px;box-sizing:border-box">
                <div style="display:flex;gap:6px;align-items:center">${CARDS[k].art().replace('width="54" height="54"','width="64" height="64"')}
                <div><b style="font-size:13px">${CARDS[k].name}</b><br><span style="color:${col[CARDS[k].rarity]}">${CARDS[k].rarity}</span> · ${stats(c).cost} E · ${CARDS[k].type}</div></div>
                <div style="margin-top:4px;line-height:1.3">${cardDesc(c)}</div>
                <div style="margin-top:4px;color:#aac;font-size:11px">+ ${cardDesc(cu)}</div></div>`}).join('');
              document.body.appendChild(d); return ks.length; }""", sp)
            print(sp, info, 'Karten')
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'/home/claude/tools/exp_{sp}.png', clip={'x': 0, 'y': 0, 'width': 1500, 'height': 650})
        await b.close()
asyncio.run(main())
