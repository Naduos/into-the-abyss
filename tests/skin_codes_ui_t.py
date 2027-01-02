#!/usr/bin/env python3
"""Geschenk-Code im Spiel eingeben (Server nachgestellt, nichts geht ins Netz). usage: GAME=/tmp/x/g.html python3 tests/skin_codes_ui_t.py"""
import asyncio, json, os
from playwright.async_api import async_playwright
O='/home/claude/dev/bilder/skinmenue/'; bad=[]
def ok(c,t,x=''): print(('ok   ' if c else 'FAIL ')+t,x if not c else ''); c or bad.append(t)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--mute-audio','--host-resolver-rules=MAP * ~NOTFOUND']); pg=await b.new_page(viewport={'width':1600,'height':900}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); req=[]
    async def srv(r):
      j=json.loads(r.request.post_data); req.append(j); a={'ABCDEFGHJKMN':{'ok':True,'keys':['dlc_all']},'USEDUSEDUSED':{'ok':False,'error':'used'}}.get(j['code'],{'ok':False,'error':'code'})
      await r.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps(a))
    await pg.route('**/redeem',srv); await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}))")
    await pg.goto('file://'+os.environ['GAME']); await pg.wait_for_timeout(2500)
    await pg.evaluate("()=>{const t=window.toast;window.__T=[];toast=function(m){__T.push(String(m));return t.apply(this,arguments)};cosmOpen()}"); await pg.wait_for_timeout(300); await pg.click('#achWin .cz-sub button[data-k=skin]'); await pg.wait_for_timeout(600)
    C="()=>{const L=skinOrder().flatMap(s=>skinsOf(s)).filter(s=>s.unlock);return {dlc:L.filter(s=>s.unlock.key).length,dlcAuf:L.filter(s=>s.unlock.key&&skinOwned(s)).length,ach:L.filter(s=>s.unlock.ach).length,achAuf:L.filter(s=>s.unlock.ach&&skinOwned(s)).length}}"
    v=await pg.evaluate(C); ok(v['dlc']>=72 and v['dlcAuf']==0 and v['achAuf']==0,'vorher alles gesperrt',v)
    async def give(c): await pg.fill('.skx-cd input',c); await pg.click('.skx-cd button'); await pg.wait_for_timeout(500); return (await pg.evaluate("__T.slice(-1)[0]"))
    await pg.screenshot(path=O+'code_feld.png')
    lay=await pg.evaluate("()=>{const r=e=>e.getBoundingClientRect(),h=document.querySelector('.skx-hd'),L=[...h.children].map(r),H=r(h);return L.every((a,i)=>a.right<=H.right+1&&(!i||a.left>=L[i-1].right-1))}"); ok(lay,'Feld passt in die Kopfzeile')
    ok('not complete' in await give('AB-C'),'zu kurz'); ok('not valid' in await give('XXXXXXXXXXXX'),'falscher Code'); ok('already used' in await give('USED-USED-USED'),'verbrauchter Code'); ok(len(req)==2,'zu kurze Codes gehen nicht ans Netz',req)
    t=await give('abcd-efgh-jkmn'); n=await pg.evaluate(C); ok(t=='Code redeemed: All skin packs','Meldung',t); ok(n['dlcAuf']==n['dlc'] and n['achAuf']==0,'alle DLC-Skins offen, Erfolgs-Skins gesperrt',n); ok(req[-1]['code']=='ABCDEFGHJKMN' and len(req[-1]['pid'])==20 and set(req[-1])=={'code','pid'},'nur Code und zufaellige Kennung gesendet',req[-1])
    await pg.wait_for_timeout(300); await pg.screenshot(path=O+'code_eingeloest.png')
    await pg.evaluate("()=>{CZ.skSpec='deadeye';cbuRenderBodyKeep(true)}"); await pg.wait_for_timeout(500); ok(await pg.evaluate("()=>{const h=document.querySelector('.skx-hd').getBoundingClientRect();return [...document.querySelectorAll('.skx-hd>*')].every(e=>e.getBoundingClientRect().right<=h.right+1)&&h.height<48}"),'Heldenansicht: Kopfzeile passt'); await pg.screenshot(path=O+'code_held.png')
    await pg.reload(); await pg.wait_for_timeout(2500); z=await pg.evaluate(C); ok(z['dlcAuf']==n['dlc'],'bleibt nach Neustart',(z,n,await pg.evaluate("[JSON.stringify(metaLoad().keys),localStorage.getItem('abyssMeta')]"))); ok(not er,'keine Fehler',er); print('skin_codes_ui','OK' if not bad else bad); await b.close()
asyncio.run(main())
