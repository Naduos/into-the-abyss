import asyncio, sys, json
from playwright.async_api import async_playwright
OUT='/tmp/night/8/'
async def st(pg): return await pg.evaluate("({on:TUTG.on, step:TUTG.step, txt:(document.querySelector('.tutBub .tutTxt')||{}).textContent, hint:(document.querySelector('.tutBub .tutHint')||{style:{}}).style.display, btn:[...document.querySelectorAll('.tutBub button')].map(b=>b.textContent+(b.disabled?'(dis)':'')), ph:S.phase, rd:S.round, hand:S.heroes.knight?S.heroes.knight.hand.map(c=>c.key):[]})")
async def until(pg, step, t=40):
  for i in range(t*4):
    s = await st(pg)
    if s['step']==step and s['txt'] and not (s['btn'] and '(dis)' in s['btn'][0]) : return s
    if s['btn'] and '(dis)' not in s['btn'][0] and s['step']<step: await pg.evaluate("(document.querySelector('.tutBub button')||{click(){}}).click()")
    await pg.wait_for_timeout(250)
  raise Exception('timeout step %d %s'%(step,s))
async def cpos(pg, js): return await pg.evaluate(js)
CARD="(k)=>{const el=[...document.querySelectorAll('#hand .card')].find(e=>e._card&&e._card.key===k); if(!el) return null; const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]}"
UNIT="(i)=>{const r=S.enemies[i].el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]}"
async def drag(pg,key,tx,ty,shot=None,release=True):
  box = await pg.evaluate(CARD,key)
  await pg.mouse.move(*box); await pg.mouse.down(); await pg.mouse.move(box[0],box[1]-60,steps=5); await pg.mouse.move(tx,ty,steps=12); await pg.wait_for_timeout(400)
  if shot: await pg.screenshot(path=OUT+shot)
  if release: await pg.mouse.up(); await pg.wait_for_timeout(300)
async def boot(force=True):
  p = await async_playwright().start()
  b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  pg = await b.new_page(viewport={'width':1280,'height':720}); pg.errs=[]
  pg.on('pageerror', lambda e: pg.errs.append(str(e)))
  await pg.route('**/unpkg.com/**', lambda r: r.abort())
  if force: await pg.add_init_script("window.TUT_FORCE=true")
  await pg.goto('file:///tmp/night/8/g1.html'); await pg.wait_for_timeout(2500)
  return p,b,pg
async def main():
  # A: abgeschaltet
  p,b,pg = await boot(False)
  print('OFF:', await pg.evaluate("({layer:!!document.getElementById('tutLayer'), css:!!document.getElementById('tutCss'), tips:localStorage.getItem('dc-tips'), g:typeof TUTG, dlg:!!document.getElementById('tutDlgBg')})"))
  await pg.click('#tiTut'); await pg.wait_for_timeout(600)
  print('OFF howto:', await pg.evaluate("({h1:(document.querySelector('#overlay h1')||{}).textContent, tabs:document.querySelectorAll('.tpl-tabs button').length, dlg:!!document.getElementById('tutDlgBg')})"))
  await pg.screenshot(path=OUT+'off_howto.png'); await b.close(); await p.stop()
  # B: How to play Auswahl bei force, schon gefragt
  p,b,pg = await boot(True)
  await pg.screenshot(path=OUT+'ask.png')
  await pg.click('text=No thanks'); await pg.wait_for_timeout(300)
  print('after no:', await pg.evaluate("localStorage.getItem('dc-tips')"))
  await pg.click('#tiTut'); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT+'choice.png')
  await pg.click('text=Read the manual'); await pg.wait_for_timeout(500)
  print('manual:', await pg.evaluate("(document.querySelector('#overlay h1')||{}).textContent"))
  await pg.screenshot(path=OUT+'manual.png')
  await pg.click('#ovBtn'); await pg.wait_for_timeout(300)
  await pg.evaluate("localStorage.setItem('abyssRunSave','KEEP'); localStorage.setItem('abyssLog', JSON.stringify({s:[{id:1,at:1,l:['x']}]})); window.__log0=localStorage.getItem('abyssLog'); window.__ach0=localStorage.getItem('abyssAch'); window.__seen0=localStorage.getItem('dc-seen')")
  await pg.click('#tiTut'); await pg.wait_for_timeout(400); await pg.click('text=Play the tutorial')
  s = await until(pg, 3)
  print('step3', s['txt'])
  # Fehlerfaelle
  wp = await pg.evaluate(CARD,'deepwound'); await pg.mouse.click(*wp); await pg.wait_for_timeout(300)
  await pg.keyboard.press('2'); await pg.keyboard.press('Space'); await pg.wait_for_timeout(300)
  await pg.click('#endTurn', force=True); await pg.wait_for_timeout(500)
  s = await st(pg); print('wrong card/end:', s['hand'], s['ph'], s['hint'], s['step'])
  await pg.screenshot(path=OUT+'err_wrong.png')
  lp = await pg.evaluate(UNIT,0)
  await drag(pg,'axecleave',*lp,shot='step3b_skull.png',release=False)
  print('3b text:', (await st(pg))['txt'])
  await pg.mouse.move(640,712); await pg.mouse.up(); await pg.wait_for_timeout(500)
  s = await st(pg); print('after abort:', s['step'], s['hand'])
  await pg.mouse.move(*await pg.evaluate(CARD,'axecleave')); await pg.mouse.down(); await pg.mouse.move(*lp,steps=8); await pg.keyboard.press('Escape'); await pg.mouse.up(); await pg.wait_for_timeout(500)
  await pg.screenshot(path=OUT+'err_esc.png')
  s = await st(pg); print('after esc/rclick:', s['step'], s['hand'], s['txt'])
  await pg.evaluate("document.getElementById('menu') && document.getElementById('menu').classList.contains('show') && closeMenu()")
  # Skip-Dialog
  await pg.click('.tutSkip'); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'skipq.png')
  await pg.click('text=Keep playing'); await pg.wait_for_timeout(200)
  print('still on:', (await st(pg))['on'])
  # normal weiter bis 14
  await drag(pg,'axecleave',*lp)
  await until(pg,4); await pg.wait_for_timeout(1300); await pg.evaluate("(document.querySelector('.tutBub button')||{click(){}}).click()")
  await until(pg,5); await pg.mouse.move(*await pg.evaluate("(()=>{const r=S.enemies[1].el.querySelector('.intent').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"))
  await until(pg,6); ar = await pg.evaluate("(()=>{const r=document.getElementById('arena').getBoundingClientRect();return [r.left+r.width/2,r.top+100]})()")
  await pg.screenshot(path=OUT+'step6.png')
  await drag(pg,'savageroar',*ar)
  await until(pg,7); await pg.screenshot(path=OUT+'step7.png'); ap = await pg.evaluate(UNIT,1); await drag(pg,'deepwound',*ap)
  await until(pg,8); await pg.screenshot(path=OUT+'step8.png')
  await pg.mouse.move(*await pg.evaluate("(()=>{const r=S.enemies[1].el.querySelector('.statuses.sr-deb .status').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"))
  await until(pg,9); await pg.screenshot(path=OUT+'step9.png'); hp = await pg.evaluate("(()=>{const r=S.heroes.knight.el.getBoundingClientRect();return [r.left+r.width/2,r.top-60]})()")
  await drag(pg,'braceyourself',*hp)
  await until(pg,10); await pg.screenshot(path=OUT+'step10.png'); await pg.evaluate("(document.querySelector('.tutBub button')||{click(){}}).click()")
  await until(pg,11); await pg.screenshot(path=OUT+'step11.png'); await pg.click('#endTurn')
  s = await until(pg,13, 60); await pg.screenshot(path=OUT+'step13.png'); await pg.evaluate("(document.querySelector('.tutBub button')||{click(){}}).click()")
  await until(pg,14); await pg.mouse.move(640,300); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT+'step14.png')
  # Runde 3: End ohne Kill
  await pg.keyboard.press('Space'); s = await until(pg,14,60)
  for i in range(60):
    s = await st(pg)
    if s['rd']>=3 and s['ph']=='hero' and len(s['hand'])>=4 and s['txt'] and 'Almost' in s['txt']: break
    await pg.wait_for_timeout(300)
  print('round3:', s['rd'], s['txt'], s['hand'])
  await pg.screenshot(path=OUT+'step14_round3.png')
  hand = s['hand']; key = 'recklessswing' if 'recklessswing' in hand else ('axecleave' if 'axecleave' in hand else hand[0])
  ap = await pg.evaluate(UNIT,0) if False else await pg.evaluate("(()=>{const e=S.enemies.find(x=>!x.dead);const r=e.el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
  for k in ['recklessswing','axecleave','axecleave']:
    if await pg.evaluate("(k)=>S.heroes.knight.hand.some(c=>c.key===k)",k) and await pg.evaluate("S.enemies.some(e=>!e.dead)"): await drag(pg,k,*ap); await pg.wait_for_timeout(800)
  s = await until(pg,15,40); await pg.screenshot(path=OUT+'step15.png'); await pg.evaluate("(document.querySelector('.tutBub button')||{click(){}}).click()"); await pg.wait_for_timeout(1500)
  await pg.screenshot(path=OUT+'complete.png')
  print('end:', await pg.evaluate("({on:TUTG.on, tips:localStorage.getItem('dc-tips'), save:localStorage.getItem('abyssRunSave'), logSame:localStorage.getItem('abyssLog')===window.__log0, achSame:localStorage.getItem('abyssAch')===window.__ach0, seenSame:localStorage.getItem('dc-seen')===window.__seen0, opt:OPT.endAsk})"))
  print('errs', pg.errs[:5])
  await b.close(); await p.stop()
asyncio.run(main())
