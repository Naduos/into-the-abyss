# Leaderboard-Ansicht: Schwierigkeits-Knoepfe wirken, Hard-Run sichtbar, Oeffnen springt auf eigenen Run / letzte Auswahl
import asyncio, os, json
from urllib.parse import urlparse, parse_qs
from playwright.async_api import async_playwright
GAME = os.environ['GAME']
ROWN = {'names':['Bob'],'classes':['A','B','C','D'],'own':None,'difficulty':'normal','score':9000,'won':0,'act':2,'run_id':'normalrun0001','date':'2026-12-12'}
ROWE = {'names':['Eve'],'classes':['A','B','C','D'],'own':None,'difficulty':'easy','score':30000,'won':1,'act':4,'run_id':'easyrun00001','date':'2026-12-11'}
ROW22 = {'names':['Ribi','Nadu'],'classes':['Knockout Champion','Nightblade','Druid','Pop Idol'],'own':[0,1,1,0],'difficulty':'hard','score':24364,'won':1,'act':4,'run_id':'dx46ay5yd90nlaot','date':'2026-12-13'}
REQ = []
async def top(r):
    q = parse_qs(urlparse(r.request.url).query); p, d = q['players'][0], q['difficulty'][0]; REQ.append((p, d))
    rows = [dict(x, rank=1) for x in {'hard':[ROW22],'normal':[ROWN],'easy':[ROWE]}.get(d, [])] if p == '4' else []
    await r.fulfill(status=200, body=json.dumps({'ok':True,'players':int(p),'difficulty':d,'rows':rows}), headers={'Access-Control-Allow-Origin':'*'})
async def main():
    errs = []; res = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width':1280,'height':720})).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/top*', top); await pg.route('**/submit', lambda r: r.abort()); await pg.route('**/run?*', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_function('typeof lbOpen==="function" && typeof S==="object"', timeout=90000); await pg.wait_for_timeout(1500)
        await pg.evaluate("localStorage.removeItem('abyss-lb-view'); localStorage.removeItem('abyss-lb-queue'); LB.queue=[]; LB.last=null; LB.lastRun=null; S.difficulty='hard'")
        # 1) Hauptmenue ohne Auswahl: kein Filter -> alle 3 Stufen abgefragt, kein Knopf aktiv
        await pg.evaluate("lbOpen()"); await pg.wait_for_timeout(700)
        res['on0'] = await pg.evaluate("[...document.querySelectorAll('.lb-df-b.on')].map(b=>b.dataset.d)")
        await pg.click('.lb-tab[data-p="4"]'); await pg.wait_for_timeout(800)
        res['all_rows'] = await pg.evaluate("[...document.querySelectorAll('#lbWin .lb-row .lb-sc, #lbWin .lb-row')].length")
        res['all_order'] = await pg.evaluate("[...document.querySelectorAll('#lbWin .lb-row')].map(r=>r.dataset.id)")
        await pg.screenshot(path='/tmp/lbfix/filter_alle.png')
        # 2) Hard anklicken -> nur Hard
        await pg.click('.lb-df-b[data-d="hard"]'); await pg.wait_for_timeout(700)
        res['hard'] = [REQ[-1], await pg.evaluate("[...document.querySelectorAll('.lb-df-b.on')].map(b=>b.dataset.d)"), await pg.evaluate("[...document.querySelectorAll('#lbWin .lb-row')].map(r=>r.dataset.id)")]
        await pg.screenshot(path='/tmp/lbfix/filter_hard.png')
        # 3) Hard nochmal -> wieder alle
        await pg.click('.lb-df-b[data-d="hard"]'); await pg.wait_for_timeout(800)
        res['off'] = [await pg.evaluate("[...document.querySelectorAll('.lb-df-b.on')].length"), await pg.evaluate("document.querySelectorAll('#lbWin .lb-row').length")]
        # 4) Normal-Filter, schliessen, neu oeffnen -> Auswahl bleibt
        await pg.click('.lb-df-b[data-d="normal"]'); await pg.wait_for_timeout(600)
        await pg.evaluate("lbClose(); lbOpen()"); await pg.wait_for_timeout(700)
        res['reopen'] = REQ[-1]
        # 5) eigener Hard-Run, Filter Normal gespeichert -> Filter faellt weg (alle), Tab 4, Run markiert
        await pg.evaluate("""lbClose(); LB.lastRun={run_id:'dx46ay5yd90nlaot',players:4,difficulty:'hard',names:['Ribi','Nadu'],classes:[]}; LB.last={run_id:'dx46ay5yd90nlaot',score:24364,rank:1,players:4}; lbOpen()"""); await pg.wait_for_timeout(800)
        res['own'] = [await pg.evaluate("[LB.tab, LB.diff]"), await pg.evaluate("document.querySelectorAll('#lbWin .lb-row.mine').length"), await pg.evaluate("document.querySelector('.lb-foot-t').textContent")]
        await b.close()
    res['errs'] = errs
    ok = res['on0'] == [] and res['all_order'] == ['easyrun00001','dx46ay5yd90nlaot','normalrun0001'] and res['hard'][0] == ('4','hard') and res['hard'][1] == ['hard'] and res['hard'][2] == ['dx46ay5yd90nlaot'] and res['off'] == [0, 3] and res['reopen'] == ('4','normal') and res['own'][0] == [4, ''] and res['own'][1] == 1 and 'rank 2' in res['own'][2] and not errs
    print(json.dumps(res)); print('OK' if ok else 'FAIL')
asyncio.run(main())
