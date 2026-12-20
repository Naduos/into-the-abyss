import asyncio, sys, json
from playwright.async_api import async_playwright
import os
OUT=os.environ.get('OUT','/tmp/tut2/'); os.makedirs(OUT, exist_ok=True)
GAMEF=os.environ.get('GAME','/tmp/tips/g.html'); BOT=os.environ.get('BOT','good')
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
  pg = await b.new_page(viewport={'width':int(os.environ.get('W','1280')),'height':int(os.environ.get('H','720'))}); pg.errs=[]; pg.set_default_timeout(90000); pg.set_default_navigation_timeout(120000)
  pg.on('pageerror', lambda e: pg.errs.append(str(e)))
  await pg.route('**/unpkg.com/**', lambda r: r.abort())
  if force: await pg.add_init_script("window.TUT_FORCE=true")
  await pg.add_init_script(open('/home/claude/dev/tests/ovl_probe.js').read())
  await pg.goto('file://'+GAMEF); await pg.wait_for_timeout(2500)
  return p,b,pg
async def main():
  # A: abgeschaltet
  p,b,pg = await boot(False)
  print('OFF:', await pg.evaluate("({layer:!!document.getElementById('tutLayer'), css:!!document.getElementById('tutCss'), tips:localStorage.getItem('dc-tips'), g:typeof TUTG, dlg:!!document.getElementById('tutDlgBg')})"))
  if await pg.evaluate("tutAvail()"): print('OFF: Schalter ist an (TUT_ENABLED), Abschnitt A uebersprungen'); await b.close(); await p.stop()
  else:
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
  # ---- Belohnung ----
  await pg.wait_for_timeout(4000); print('diag', await pg.evaluate("({ph:S.phase, busy:busy(), ov:document.getElementById('overlay').className, rw:!!document.querySelector('#reward .card'), post:JSON.stringify(Object.keys(S.post||{})), step:TUTG.step, pressed:TUTG.pressed, rewardOn:TUTG.rewardOn, h1:document.querySelector('#panel h1')&&document.querySelector('#panel h1').textContent})"))
  s = await until(pg,16,30); await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT+'reward.png')
  print('rew:', s['txt'], '|', await pg.evaluate("S.post.knight.cards.join()+' foils:'+S.post.knight.foils.join()+' gem:'+JSON.stringify(S.post.knight.gem)"))
  await pg.evaluate("document.getElementById('ovBtn').click()"); await pg.wait_for_timeout(500)
  print('skip locked:', await pg.evaluate("!S.post.knight.picked"))
  cp = await pg.evaluate("(()=>{const el=[...document.querySelectorAll('#reward .card')][2]; const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]})()")
  await pg.mouse.click(*cp); await pg.wait_for_timeout(1500)
  print('after pick click:', cp, await pg.evaluate("({picked:S.post.knight.picked, deck:S.heroes.knight.deck.length, step:TUTG.step, el:(document.elementFromPoint(%d,%d)||{}).className})" % tuple(cp)), pg.errs[:2])
  # ---- Gem ----
  s = await until(pg,17,30); await pg.wait_for_timeout(800); await pg.screenshot(path=OUT+'gem.png'); print('gem:', s['txt'])
  await pg.click('#gsContinue', force=True); await pg.wait_for_timeout(500)
  print('leave locked before socket:', await pg.evaluate("S.phase==='post' && !S.post.knight.gemsDone"))
  gt = await pg.evaluate("(()=>{const r=document.querySelector('#gsBag .gxt').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]})()")
  cd = await pg.evaluate("(()=>{const c=S.heroes.knight.deck.find(x=>x.key==='axecleave'); const r=document.querySelector(`#gsDeck .gs-wrap[data-cid=\"${c.id}\"] .card`).getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]})()")
  await pg.mouse.move(*gt); await pg.mouse.down(); await pg.mouse.move(gt[0]+30,gt[1]-20,steps=4); await pg.mouse.move(*cd,steps=14); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+'gem_drag.png'); await pg.mouse.up(); await pg.wait_for_timeout(700)
  await pg.screenshot(path=OUT+'gem_confirm.png')
  await pg.evaluate("document.getElementById('cfYes').click()"); await pg.wait_for_timeout(2500)
  print('diag2', await pg.evaluate("({g:S.heroes.knight.deck.filter(c=>c.gems.length).map(c=>c.key), cf:document.getElementById('confirm').className, cfd:getComputedStyle(document.getElementById('confirm')).display, step:TUTG.step, busy:busy(), gs:document.getElementById('gemScreen').className, tgt:!!document.querySelector('#gsBag .gxt')})"))
  s = await until(pg,18,20); await pg.screenshot(path=OUT+'gem_socketed.png'); print('slots:', s['txt'])
  s = await until(pg,19,20); await pg.screenshot(path=OUT+'gem_fuse.png'); print('fuse:', s['txt'])
  await pg.click('#gsTabs .gxtab[data-m="fuse"]'); await pg.wait_for_timeout(900)
  s = await until(pg,20,20); await pg.screenshot(path=OUT+'gem_fuse2.png'); print('fuse2:', s['txt'])
  for _ in range(3):
    await pg.click('#gsFuseView .gxf .gxt:not(.pick)'); await pg.wait_for_timeout(250)
  await pg.screenshot(path=OUT+'gem_fuse3.png')
  await pg.click('#gsFuseView .gxf-go'); await pg.wait_for_timeout(3500)
  await pg.screenshot(path=OUT+'gem_fused.png')
  s = await until(pg,21,20); await pg.screenshot(path=OUT+'gem_leave.png'); print('leave:', s['txt'])
  await pg.click('#gsContinue'); await pg.wait_for_timeout(2500)
  s = await until(pg,22,40); await pg.wait_for_timeout(600); await pg.screenshot(path=OUT+'fight2_start.png'); print('go2:', s['txt'], '| hand:', s['hand'], 'enemies:', await pg.evaluate("S.enemies.map(e=>e.name+' '+e.hp+' '+(e.intent&&e.intent.dmg))"))
  await pg.evaluate("(document.querySelector('.tutBub button')||{click(){}}).click()"); await pg.wait_for_timeout(800)
  await pg.screenshot(path=OUT+'fight2_free.png')
  print('free state:', await pg.evaluate("({step:TUTG.step, bub:!!document.querySelector('.tutBub'), ring:[...document.querySelectorAll('.tutRing')].filter(r=>r.style.display!=='none').length, lock:document.querySelectorAll('#hand .card.tutLock').length, endlock:document.getElementById('endTurn').classList.contains('tutLock'), skip:!!document.querySelector('.tutSkip')})"))
  # ---- Kampf 2 spielen ----
  rounds = 0; minhp = 999
  for it in range(80):
    st2 = await pg.evaluate("({on:TUTG.on, ph:S.phase, rd:S.round, hp:S.heroes.knight&&S.heroes.knight.hp, en:S.enemies.filter(e=>!e.dead).length})")
    if not st2['on']: break
    minhp = min(minhp, st2['hp'] or 999); rounds = max(rounds, st2['rd'])
    if st2['ph']!='hero' or await pg.evaluate("busy()"): await pg.wait_for_timeout(500); continue
    if await pg.evaluate("S.heroes.knight.hand.length===0") and st2['rd']>0:
      empt = locals().get('empt',0)+1
      if empt < 5: await pg.wait_for_timeout(500); continue
    empt = 0
    hand = await pg.evaluate("S.heroes.knight.hand.map(c=>({k:c.key,id:c.id,cost:CARDS[c.key].cost,t:CARDS[c.key].type,g:c.gems.length,d:CARDS[c.key].dmg||0}))")
    en = await pg.evaluate("S.heroes.knight.energy")
    if BOT=='good':
      hand.sort(key=lambda c: (0 if c['t']=='attack' else 1, -(c['d']+10*c['g'])))
      if st2['en']>0 and rounds>=1:
        pass
    print('  r%s en=%s hp=%s hand=%s foes=%s' % (st2['rd'], en, st2['hp'], [h['k'] for h in hand], await pg.evaluate("S.enemies.map(e=>e.name+':'+e.hp+(e.dead?'x':''))")))
    played = False
    for c in hand:
      if c['cost'] > en or c['k'] in ('recklessswing',) and BOT=='good' and False: continue
      if BOT=='good' and c['t']!='attack' and c['k'] not in ('braceyourself',): continue
      if BOT=='good' and c['k']=='braceyourself' and any(h['t']=='attack' and h['cost']<=en for h in hand if h is not c): continue
      el_ok = await pg.evaluate("(id)=>!!(([...document.querySelectorAll('#hand .card')].find(e=>e._card&&e._card.id===id)))", c['id'])
      if not el_ok: continue
      cpos = await pg.evaluate("(id)=>{const el=[...document.querySelectorAll('#hand .card')].find(e=>e._card&&e._card.id===id); const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]}", c['id'])
      if c['t']=='attack':
        tp = await pg.evaluate("(()=>{const e=S.enemies.find(x=>!x.dead); const r=e.el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]})()")
      else:
        tp = await pg.evaluate("(()=>{const r=document.getElementById('arena').getBoundingClientRect(); return [r.left+r.width/2,r.top+100]})()")
      await pg.mouse.move(*cpos); await pg.mouse.down(); await pg.mouse.move(cpos[0],cpos[1]-60,steps=4); await pg.mouse.move(*tp,steps=10); await pg.mouse.up(); await pg.wait_for_timeout(900)
      played = True; break
    if not played:
      await pg.click('#endTurn', force=True); await pg.wait_for_timeout(2500)
  print('KAMPF2 bot=%s: Runden %d, min HP %d' % (BOT, rounds, minhp))
  await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT+'complete.png')
  print('end:', await pg.evaluate("({on:TUTG.on, tips:localStorage.getItem('dc-tips'), save:localStorage.getItem('abyssRunSave'), logSame:localStorage.getItem('abyssLog')===window.__log0, achSame:localStorage.getItem('abyssAch')===window.__ach0, dlg:!!document.getElementById('tutDlgBg')})"))
  ov = await pg.evaluate('({n:window.__ovlN, hits:window.__ovl})'); u = {}
  for h in ov['hits']: u[h['t']+' '+','.join(h['hits'])] = 1
  jm = await pg.evaluate('({j:window.__jump||{}, a:window.__arrowHit||[]})'); print('SPRINGEN', {k:v for k,v in jm['j'].items() if v>=1} or 'keins', '| PFEIL UEBER BLASE', jm['a'] or 'keins')
  ag = await pg.evaluate('({h:window.__arrowHud||[], g:window.__grey||{}})'); print('PFEIL UEBER HUD', ag['h'] or 'keins', '| ZIEL GRAU', ag['g'] or 'keins')
  fl = await pg.evaluate('({f:window.__flicker||{}, b:window.__btnflip||{}})'); print('FLACKERN', fl['f'] or 'keins', '| KNOPFWECHSEL', fl['b'] or 'keins')
  print('OVERLAP samples=%d, Verstoesse=%d' % (ov['n'], len(ov['hits']))); [print('  OV', k) for k in list(u)[:12]]
  print('errs', pg.errs[:5])
  await b.close(); await p.stop()
asyncio.run(main())
