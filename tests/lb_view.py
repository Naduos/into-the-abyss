# Leaderboard-Ansicht: Schwierigkeits-Knoepfe wirken, Hard-Run sichtbar, Oeffnen springt auf eigenen Run / letzte Auswahl
import asyncio, os, json
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
GAME = os.environ['GAME']
ROW22 = {'names':['Ribi','Nadu'],'classes':['Knockout Champion','Nightblade','Druid','Pop Idol'],'own':[0,1,1,0],'difficulty':'hard','score':24364,'won':1,'act':4,'run_id':'dx46ay5yd90nlaot','date':'2026-12-13'}
REQ = []
async def top(r):
    q = parse_qs(urlparse(r.request.url).query); p, d = q['players'][0], q['difficulty'][0]; REQ.append((p, d))
    rows = [dict(ROW22, rank=1)] if (p, d) == ('4', 'hard') else []
    await r.fulfill(status=200, body=json.dumps({'ok':True,'players':int(p),'difficulty':d,'rows':rows}), headers={'Access-Control-Allow-Origin':'*'})
async def main():
    errs = []; res = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/top*', top); await pg.route('**/submit', lambda r: r.abort()); await pg.route('**/run?*', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_function('typeof lbOpen==="function" && typeof S==="object"', timeout=90000); await pg.wait_for_timeout(1500)
        await pg.evaluate("localStorage.removeItem('abyss-lb-view'); localStorage.removeItem('abyss-lb-queue'); LB.queue=[]; LB.last=null; LB.lastRun=null; S.difficulty='hard'")
        # 1) Hauptmenue ohne eigenen Run: Schwierigkeit = aktuelle (hard)
        await pg.evaluate("lbOpen()"); await pg.wait_for_timeout(600)
        res['open_title'] = REQ[-1]
        res['on_buttons'] = await pg.evaluate("[...document.querySelectorAll('.lb-df-b.on')].map(b=>b.dataset.d)")
        # 2) Tab 4 klicken -> Run 22 erscheint
        await pg.click('.lb-tab[data-p="4"]'); await pg.wait_for_timeout(600)
        res['rows_4_hard'] = await pg.evaluate("document.querySelectorAll('#lbWin .lb-row').length")
        await pg.screenshot(path='/tmp/lbfix/nachher_4_hard.png')
        # 3) Normal klicken -> andere Abfrage, keine Zeile, Knopf wechselt
        await pg.click('.lb-df-b[data-d="normal"]'); await pg.wait_for_timeout(600)
        res['after_normal'] = [REQ[-1], await pg.evaluate("[...document.querySelectorAll('.lb-df-b.on')].map(b=>b.dataset.d)"), await pg.evaluate("document.querySelectorAll('#lbWin .lb-row').length")]
        await pg.click('.lb-df-b[data-d="hard"]'); await pg.wait_for_timeout(600)
        # 4) Schliessen + neu oeffnen -> letzte Auswahl (4, hard)
        await pg.evaluate("lbClose(); S.difficulty='normal'; lbOpen()"); await pg.wait_for_timeout(600)
        res['reopen'] = REQ[-1]
        # 5) eigener Run dieser Sitzung (Run-Statistik-Knopf, ohne opt) -> springt auf dessen Heldenzahl/Schwierigkeit
        await pg.evaluate("""lbClose(); localStorage.setItem('abyss-lb-view','1:easy'); LB.lastRun={run_id:'dx46ay5yd90nlaot',players:4,difficulty:'hard',names:['Ribi','Nadu'],classes:[]}; LB.last={run_id:'dx46ay5yd90nlaot',score:24364,rank:1,players:4}; lbOpen()"""); await pg.wait_for_timeout(600)
        res['own_run'] = REQ[-1]; res['mine_row'] = await pg.evaluate("document.querySelectorAll('#lbWin .lb-row.mine').length")
        await pg.screenshot(path='/tmp/lbfix/nachher_eigener_run.png')
        await b.close()
    res['errs'] = errs
    ok = res['open_title'] == ('1','hard') and res['on_buttons'] == ['hard'] and res['rows_4_hard'] == 1 and res['after_normal'][0] == ('4','normal') and res['after_normal'][1] == ['normal'] and res['reopen'] == ('4','hard') and res['own_run'] == ('4','hard') and res['mine_row'] == 1 and not errs
    print(json.dumps(res)); print('OK' if ok else 'FAIL')
asyncio.run(main())
