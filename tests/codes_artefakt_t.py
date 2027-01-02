#!/usr/bin/env python3
"""Artefakt "Abyss Gift Codes" gegen nachgestellte Datenbank (nichts geht an Cloudflare). usage: python3 tests/codes_artefakt_t.py <gebaute seite>"""
import asyncio, hashlib, json, sqlite3, subprocess, sys
from playwright.async_api import async_playwright
bad=[]; db=sqlite3.connect(':memory:'); db.row_factory=sqlite3.Row
db.executescript(subprocess.check_output(['python3','/home/claude/dev/tools/skin_codes.py','--tabellen'],text=True))
def ok(c,t,x=''): print(('ok   ' if c else 'FAIL ')+t,x if not c else ''); c or bad.append(t)
def sql(q,p):
  try: r=[dict(x) for x in db.execute(q,p or []).fetchall()]; db.commit(); return json.dumps([{'results':r,'success':True}])
  except Exception as e: return json.dumps({'err':str(e)})
MOCK="""window.claude={use:async n=>n==='mcp'?{callTool:async(s,t,i)=>{const r=JSON.parse(await __sql(i.sql,i.params||null));if(r.err)throw Object.assign(Error(r.err),{code:'tool_error'});return {payload:r}}}:null}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1200,'height':1000}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200]))
    await pg.expose_function('__sql',sql); await pg.add_init_script(MOCK); await pg.goto('file://'+sys.argv[1]); await pg.wait_for_timeout(1200); R=lambda q:[dict(x) for x in db.execute(q)]
    ok('Noch keine Codes' in await pg.inner_text('#em'),'leere Liste'); await pg.click('#go'); await pg.wait_for_timeout(400); r=R('select * from gift_codes'); ok(len(r)==1 and r[0]['keys']=='dlc_all' and r[0]['max_uses']==1 and len(r[0]['code'])==12 and r[0]['hash']==hashlib.sha256(('gift'+r[0]['code']).encode()).hexdigest(),'zufaelliger Code, alle DLC-Skins',r)
    ok(await pg.inner_text('#tkc')==r[0]['code'],'Gutschein zeigt den Code')
    await pg.click('label:has(#a2)'); await pg.fill('#own','abyss 2027!'); await pg.click('label:has(#w2)'); await pg.click('#go'); ok('mindestens einen Skin' in await pg.inner_text('#msg'),'ohne Skin abgelehnt')
    await pg.fill('#q','tidecaller'); await pg.click('#sk section:not([hidden]) label >> nth=0'); await pg.click('#sk section:not([hidden]) label >> nth=1'); await pg.click('label:has(#u_n)'); await pg.fill('#un','3'); await pg.fill('#note',"Freund's Runde"); await pg.screenshot(path='/home/claude/dev/bilder/codes/hell.png',full_page=True); await pg.click('#go'); await pg.wait_for_timeout(400)
    r=R("select * from gift_codes where code='ABYSS2027'"); ok(len(r)==1 and r[0]['max_uses']==3 and r[0]['keys'].count(',')==1 and r[0]['note']=="Freund's Runde",'eigener Code, zwei Skins, drei Nutzungen',r)
    await pg.click('#go'); await pg.wait_for_timeout(400); ok('gibt es schon' in await pg.inner_text('#msg'),'doppelter Code abgelehnt'); await pg.fill('#own','abc'); await pg.click('#go'); ok('4 bis 20' in await pg.inner_text('#msg'),'zu kurz abgelehnt')
    await pg.click('label:has(#a1)'); await pg.fill('#len','4'); await pg.fill('#anz','20'); await pg.click('label:has(#u_inf)'); await pg.click('label:has(#w1)'); await pg.click('#go'); await pg.wait_for_timeout(700); r=R("select * from gift_codes where max_uses=1000000"); ok(len(r)==20 and all(len(x['code'])==4 for x in r),'20 kurze unbegrenzte Codes',len(r))
    h=R("select hash from gift_codes where code='ABYSS2027'")[0]['hash']; db.executemany('insert into gift_uses (hash,pid) values (?,?)',[(h,'a'),(h,'b')]); db.commit(); await pg.click('#re'); await pg.wait_for_timeout(400); ok('noch 1-mal' in await pg.inner_text("#li li:has-text('ABYSS2027')"),'Aktualisieren zeigt den Rest')
    x=pg.locator("#li li:has-text('ABYSS2027') button:has-text('perren')"); await x.click(); await x.click(); await pg.wait_for_timeout(400); ok(await pg.locator("#li li:has-text('ABYSS2027')").count()==0 and R("select max_uses m from gift_codes where code='ABYSS2027'")[0]['m']==2,'gesperrt und aus der Liste'); await pg.click('#alt'); ok(await pg.locator("#li li:has-text('ABYSS2027')").count()==1,'verbrauchte einblenden')
    for w in (1200,700,360): await pg.set_viewport_size({'width':w,'height':800}); ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'Breite {w}')
    await pg.fill('#len','20'); ok(await pg.evaluate('document.documentElement.scrollWidth<=innerWidth'),'langer Code am Handy'); await pg.evaluate("document.documentElement.dataset.theme='dark'"); await pg.set_viewport_size({'width':390,'height':844}); await pg.screenshot(path='/home/claude/dev/bilder/codes/handy.png',clip={'x':0,'y':0,'width':390,'height':1700},full_page=True)
    await pg.set_viewport_size({'width':1200,'height':900}); await pg.click('label:has(#a2)'); await pg.evaluate("document.querySelector('.top').scrollIntoView()"); await pg.screenshot(path='/home/claude/dev/bilder/codes/liste.png'); ok(not er,'keine Fehler',er); print('codes_artefakt','OK' if not bad else bad); await b.close()
asyncio.run(main())
