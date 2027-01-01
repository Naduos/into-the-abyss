"""Vorschau der Bilder der versteckten Klassen-Erfolge mit echtem Rahmen, ohne Build: python3 tools/ach_hid_schau.py <a|b|c|abc> out.png [spec ...]
Je Bild: gross (300 px), Detailansicht (110 px), Kachel (54 px), gesperrt (54 px und 110 px)."""
import asyncio, sys, os
from playwright.async_api import async_playwright
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../ev2/c30/')
R = lambda f: open(D + f, encoding='utf8').read()
ring = R('ach_ring.js'); i = ring.index('const ACH_RT'); j = ring.index('const achTier')
k = ring.index('function achRingSvg'); l = ring.index('const achRingWrap')
JS = ring[i:j] + ring[k:l] + R('ach_hid_art.js').split('/* == Anzeige == */')[0] + ''.join(R(f'ach_hid_art_{c}.js') for c in sys.argv[1]) + """
const SP = WAHL.length ? WAHL : Object.keys(CLS_HID_ART), u = 'url(&quot;data:image/svg+xml,' + encodeURIComponent(achRingSvg(4)) + '&quot;)';
const z = (k, n, g) => `<div style="position:relative;width:${n}px;height:${n}px;margin:${n * .14}px"><div style="position:absolute;inset:0;${g ? 'filter:saturate(.7) brightness(.86)' : ''}">${achHidSvg(k).replace('width="54" height="54"', 'width="100%" height="100%"')}</div><div style="position:absolute;inset:-12.5%;background:${u} center/100% 100% no-repeat;${g ? 'filter:saturate(.7) brightness(.62)' : ''}"></div></div>`;
document.body.innerHTML = SP.map(k => `<div class="k">${z(k, 300)}<div style="display:flex;align-items:center">${z(k, 110)}${z(k, 54)}${z(k, 54, 1)}${z(k, 110, 1)}</div><b>${k}</b></div>`).join('');
"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); pg = await b.new_page(viewport={'width':1720, 'height':600}); er = []; pg.on('pageerror', lambda e: er.append(str(e)))
        await pg.set_content('<style>body{margin:8px;background:#1c1530;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;color:#eee;font:16px sans-serif}.k{text-align:center;display:flex;flex-direction:column;align-items:center}</style><body></body>')
        await pg.add_script_tag(content='const WAHL = ' + repr(sys.argv[3:]) + ';' + JS); await pg.wait_for_timeout(300); await pg.screenshot(path=sys.argv[2], full_page=True); await b.close(); print('Fehler:' if er else 'ok', er)
asyncio.run(main())
