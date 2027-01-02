#!/usr/bin/env python3
"""Character-Skins-Menue: Bilder aller Ansichten, Ueberlappung, Scrollen, Anlegen, Weg aus der Heldenwahl und zurueck, Startaktion. usage: GAME=/tmp/x/g.html python3 tests/skins_ui_t.py
Anderer Held: REAL=deadeye RID=s3 CLS=ranger. Erwartet: o leer (auch wenn alle Helden lange Skin-Namen tragen), details mit Fehlern [], zurueck True."""
import asyncio, os
from playwright.async_api import async_playwright
G=os.environ['GAME']; O=os.environ.get('OUT','/home/claude/dev/bilder/skinmenue/'); real=os.environ.get('REAL','deadeye'); rid=os.environ.get('RID','s3')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND'])
    pg=await (await b.new_context(viewport={'width':1600,'height':900})).new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:250])); pg.on('console',lambda m:errs.append(m.text[:250]) if m.type in('error','warning') and 'ERR_NAME' not in m.text and 'own art' not in m.text else None)
    await pg.add_init_script("localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}))")
    await pg.goto('file://'+G); await pg.wait_for_timeout(3500)
    await pg.evaluate("(()=>{ const d=metaLoad(); d.xp=metaXpForLevel(22); d.lvl=22; metaFlush(); OPT.name='Nadu'; })()")
    sh=lambda n:pg.screenshot(path=O+n+'.png')
    await pg.evaluate("""()=>{window.__frei = (sp, id) => { const s = skinDef(sp, id); skinKeyAdd(sp + '_' + id); if(s && s.unlock && s.unlock.ach) achLoad().got[s.unlock.ach] = Date.now(); };}""")
    await pg.evaluate("cosmOpen()"); await pg.wait_for_timeout(300)
    await pg.click('#achWin .cz-areas button[data-a=skin]'); await pg.wait_for_timeout(700); await sh('1_uebersicht')
    M="""() => { const o=[], r=e=>e.getBoundingClientRect(), g=document.querySelector('#achWin .cz-grid'); const L=[...g.querySelectorAll('.cz-it')]; for(let i=0;i<L.length;i++){ const a=r(L[i]); for(let j=i+1;j<L.length;j++){ const b=r(L[j]); if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1) o.push('ueberlappt '+L[i].dataset.id+'/'+L[j].dataset.id); } for(const c of L[i].querySelectorAll('b,small,.cz-iv')){ const q=r(c); if(q.right>a.right+1||q.left<a.left-1||q.bottom>a.bottom+1||c.scrollWidth>c.clientWidth+1) o.push('ragt raus '+L[i].dataset.id+' '+c.tagName); } } const p=r(document.querySelector('.cz-prev')), q=r(g); if(p.right>q.left) o.push('Vorschau ueber Raster'); const f=r(document.querySelector('#achClose')); if(q.bottom>f.top||p.bottom>f.top) o.push('ueber Close '+p.bottom+' '+q.bottom+' '+f.top); const v=document.querySelector('.cz-prev'); if(v.scrollHeight>v.clientHeight+1) o.push('Vorschau abgeschnitten '+v.scrollHeight+'/'+v.clientHeight); return {n:L.length, scroll:g.scrollHeight>g.clientHeight, o}; }"""
    print('uebersicht',await pg.evaluate(M))
    await pg.hover('#achWin .cz-grid'); await pg.mouse.wheel(0,2000); await pg.wait_for_timeout(700); await sh('2_uebersicht_unten'); print('scrollTop',await pg.evaluate("document.querySelector('#achWin .cz-grid').scrollTop"))
    bad=[]
    for s in await pg.evaluate("skinOrder()"):
      await pg.evaluate("s=>{CZ.skSpec=s; cbuRenderBodyKeep(true)}",s); await pg.wait_for_timeout(60); r=await pg.evaluate(M)
      if r['o']: bad.append((s,r))
    print('details mit Fehlern',bad[:6])
    # jeder Skin einmal angelegt: Name in der Uebersicht ganz lesbar
    lang=[]
    for n in range(6):
      await pg.evaluate("n=>{ const d=metaLoad(); d.skins={}; for(const s of skinOrder()){ const L=skinsOf(s).filter(x=>!x.std), x=L[n%L.length]; if(x){ __frei(s,x.id); d.skins[s]=x.id; } } CZ.skSpec=''; cbuRenderBodyKeep(true); }",n); await pg.wait_for_timeout(150); r=await pg.evaluate(M)
      if r['o']: lang.append((n,r['o'][:6]))
      if n==2: await sh('9_uebersicht_angelegt')
    print('angelegt mit Fehlern',lang); await pg.evaluate("()=>{ const d=metaLoad(); d.skins={}; d.keys=[]; achLoad().got={}; }")
    await pg.evaluate("s=>{CZ.skSpec=s; cbuRenderBodyKeep(true)}",real or 'deadeye'); await pg.wait_for_timeout(500); await sh('3_skins_eines_helden')
    await pg.hover('.cz-it[data-id="%s"]'%rid); await pg.wait_for_timeout(500); await sh('4_gesperrt'); D="()=>[ACHW.detail, (document.querySelector('#achWin .ach-back')||{}).innerText||'', (document.querySelector('#achWin .cz-it.skx-s')?CZ.skSpec:''), document.querySelector('#achWin h1 span').innerText]"
    await pg.click('.cz-it[data-id="%s"]'%rid); await pg.wait_for_timeout(500); await sh('4b_erfolg'); print('Klick gesperrt -> Erfolg', await pg.evaluate(D)); await pg.click('#achWin .ach-back'); await pg.wait_for_timeout(300); print('zurueck', await pg.evaluate(D))
    await pg.click('.cz-it[data-id="%s"] .skx-ach'%rid); await pg.wait_for_timeout(200); print('Medaille -> Erfolg', await pg.evaluate(D)); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); print('Escape', await pg.evaluate(D))
    await pg.evaluate("()=>document.querySelectorAll('#achWin .skx-s.lock').forEach(b=>{if(!b.querySelector('.skx-ach'))b.click()})"); print('ohne Erfolg bleibt im Menue', await pg.evaluate(D), 'Medaillen', await pg.evaluate("document.querySelectorAll('#achWin .skx-ach').length")); print('gesperrt bleibt', await pg.evaluate("s=>!skinSel(s)",real)); await pg.evaluate("([s,i])=>{__frei(s,i); cbuRenderBodyKeep(true)}",[real,rid]); await pg.wait_for_timeout(300)
    await pg.click('.cz-it[data-id="%s"]'%rid); await pg.wait_for_timeout(500); await pg.mouse.move(20,20); await pg.wait_for_timeout(300); await sh('5_angelegt'); print('gewaehlt',await pg.evaluate("JSON.stringify(metaLoad().skins)"))
    await pg.evaluate("achClose()")
    await pg.evaluate("""()=>{ HSEL.view=['%s','%s']; }"""%(os.environ.get('CLS','ranger'),real or 'deadeye'))
    await pg.evaluate("typeof openSolo==='function'?openSolo():typeof showClassSelect==='function'?showClassSelect():backToSelection()"); await pg.wait_for_timeout(1200)
    await pg.evaluate("HSEL.view=['%s','%s']; HSEL.ctx.onPick('%s','%s'); drawHeroSelect()"%((os.environ.get('CLS','ranger'),real or 'deadeye')*2)); await pg.wait_for_timeout(900); await sh('6_heldenauswahl')
    await pg.click('#heroSelect .skx-btn'); await pg.wait_for_timeout(700); await sh('7_aus_heldenauswahl'); await pg.click('.cz-it[data-id="%s"] .skx-ach'%rid); await pg.wait_for_timeout(500); await sh('7b_erfolg_aus_heldenauswahl'); print('solo Erfolg', await pg.evaluate(D)); await pg.click('#achWin .ach-back'); await pg.wait_for_timeout(300); print('solo zurueck', await pg.evaluate(D)); await pg.click('.skx-bk'); await pg.wait_for_timeout(500); await sh('8_alle_aus_heldenauswahl'); print('solo', await pg.evaluate(M)); await pg.click('#achClose'); await pg.wait_for_timeout(300); print('zurueck',await pg.evaluate("document.getElementById('heroSelect').classList.contains('show')"))
    await pg.click('#hsStart'); await pg.wait_for_timeout(600); print('start',await pg.evaluate("[S.runActive, JSON.stringify(S.skins), S.phase, (document.querySelector('#muReady')||{}).innerText]"))
    if await pg.query_selector('#muRpGo'): await pg.click('#muRpGo'); await pg.wait_for_timeout(1500); print('start',await pg.evaluate("[S.runActive, JSON.stringify(S.skins), S.phase, JSON.stringify(SKX.cur)]"))
    print('Fehler',errs[:8]); await b.close()
asyncio.run(main())
