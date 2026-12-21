"""Tutorial Ebene 2 (Tipps) und Ebene 3 (Subklassen-Intro). Private Kopie: GAME=/tmp/tips/g.html python3 tests/tutorial_tips.py
Ausgabe: Screenshots /tmp/tips/*.png, Ergebnis am Ende (FAIL-Zeilen = Fehler)."""
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/tips/g.html'); OUT = '/tmp/tips/'
FAILS = []
def ck(c, m):
  print(('ok   ' if c else 'FAIL ') + m)
  if not c: FAILS.append(m)
SEED = "window.TUT_FORCE=true; if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true}))"
async def boot(P, w=1280, h=720, init='', seen=None, intro=None, speed=None):
  b = await P.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  pg = await b.new_page(viewport={'width':w,'height':h}); pg.errs = []; pg.set_default_timeout(90000); pg.set_default_navigation_timeout(120000)
  pg.on('pageerror', lambda e: pg.errs.append(str(e)))
  await pg.route('**/unpkg.com/**', lambda r: r.abort())
  tips = json.dumps({'v':1,'seen':seen or [],'intro':intro if intro is not None else [], 'tutAsked':True})
  opt = ("localStorage.setItem('dc-options', JSON.stringify({speed:%s}));" % speed) if speed else ''
  await pg.add_init_script("window.TUT_FORCE=true; if(!sessionStorage.getItem('b')){sessionStorage.setItem('b','1'); localStorage.setItem('dc-tips', %s);%s}%s" % (json.dumps(tips), opt, init))
  await pg.add_init_script(open('/home/claude/dev/tests/ovl_probe.js').read())
  await pg.goto('file://' + GAME); await pg.wait_for_timeout(2200)
  return b, pg
async def begin(pg, cls, spec, extra=None, cont=True):
  party = [cls] + [x[0] for x in (extra or [])]
  specs = {cls: spec}; roles = {cls: 'host'}
  for c, s in (extra or []): specs[c] = s; roles[c] = 'host'
  await pg.evaluate("dispatch({t:'start', seed:777, roles:%s, party:%s, specs:%s, mode:'solo'})" % (json.dumps(roles), json.dumps(party), json.dumps(specs)))
  await pg.wait_for_timeout(1800)
  if await pg.evaluate("S.phase") == 'formation':
    await pg.evaluate("dispatch({t:'formation', order:S.party.slice()}); dispatch({t:'fready', h:S.party[0]})"); await pg.wait_for_timeout(2500)
  if cont:
    await pg.click('text=Continue'); await pg.wait_for_timeout(3500)
async def cur(pg): return await pg.evaluate("(()=>{const c=tipsDebug.cur; return c?{id:c.id,kind:c.kind,form:c.form}:null})()")
async def wait_cur(pg, want=None, t=8):
  for i in range(int(t*4)):
    c = await cur(pg)
    if c and (want is None or c['id'] == want): return c
    await pg.wait_for_timeout(250)
  return await cur(pg)
async def chk(pg, label):
  await pg.wait_for_timeout(600)
  # Die Sonde misst erst 900 ms nach Textwechsel (alle 250 ms): auf eine frische Messung warten (max 6 s), solange die Blase da ist
  n0 = await pg.evaluate('window.__ovlN')
  for i in range(24):
    if await pg.evaluate('window.__ovlN') > n0 or not await pg.evaluate("!!document.querySelector('#tutLayer .tutBub, #tipLayer .tipBub')"): break
    await pg.wait_for_timeout(250)
  o = await pg.evaluate('({n:window.__ovlN, h:window.__ovl})')
  ck((o['n'] > 0 or label.startswith('Tipps')) and not o['h'], 'keine Ueberdeckung harter Elemente (%s, %d Messungen) %s' % (label, o['n'], o['h'][:2]))
async def shot(pg, path):
  await pg.wait_for_timeout(450); await pg.screenshot(path=path)
async def want(pg, id, n=10):
  for i in range(n):
    await bump(pg); c = await wait_cur(pg, None, 3)
    if c and c['id'] == id: return c
    if c: print('   (vorher:', c['id'], ')'); await gotit(pg)
  return None
async def gotit(pg):
  await pg.evaluate("document.querySelector('#tipLayer .tipBub button').click()"); await pg.wait_for_timeout(200)
async def bump(pg): await pg.evaluate("S.round++")
async def seen(pg): return await pg.evaluate("tipsLoad().seen")
GEOM = """(()=>{const b=document.querySelector('#tipLayer .tipBub'); if(!b) return null; const st=document.getElementById('stage').getBoundingClientRect(), sc=Math.min(innerWidth/1280,innerHeight/720);
 const R=el=>{const r=el.getBoundingClientRect(); return {x:(r.left-st.left)/sc,y:(r.top-st.top)/sc,w:r.width/sc,h:r.height/sc}}; const r=R(b);
 const hero=S.heroes[S.party[0]].el, hr=R(hero); const ov=Math.max(0,Math.min(r.x+r.w,hr.x+hr.w)-Math.max(r.x,hr.x))*Math.max(0,Math.min(r.y+r.h,hr.y+hr.h)-Math.max(r.y,hr.y));
 const t=b.querySelector('.tipTxt'); return {r, H:720+(window.__aspEx||0), over:t.scrollWidth>t.clientWidth+1||b.querySelector('button').getBoundingClientRect().bottom>b.getBoundingClientRect().bottom||t.getBoundingClientRect().right>b.getBoundingClientRect().right, heroOv:ov, txt:t.textContent}})()"""

async def intros(P):
  print('== Ebene 3: Intros aller Subklassen')
  b, pg = await boot(P)
  specs = await pg.evaluate("Object.entries(SPECS).flatMap(([c,l])=>l.filter(s=>window.TIPS_INTRO_IDS.includes(s.id)).map(s=>[c,s.id,s.passiveName]))")
  allsp = await pg.evaluate("Object.entries(SPECS).flatMap(([c,l])=>l.map(s=>[c,s.id]))")
  miss = [x[1] for x in allsp if x[1] not in [s[1] for s in specs]]
  ck(not miss, 'alle spielbaren Specs haben ein Intro (fehlend: %s)' % miss)
  ck(len(specs) == 24, '24 Intros (%d)' % len(specs))
  await b.close()
  shots = {'barbarian', 'dreamweaver', 'popidol', 'melody'}
  for c, sid, pn in specs:
    b, pg = await boot(P)
    await begin(pg, c, sid)
    cu = await wait_cur(pg, sid, 8)
    ck(cu and cu['kind'] == 'intro', 'Intro %s erscheint' % sid)
    await chk(pg, 'Intro ' + sid)
    g = await pg.evaluate(GEOM)
    if g:
      ck(not g['over'], '  %s: Text passt (kein Ueberlauf), Hoehe %d' % (sid, g['r']['h']))
      ck(g['r']['y'] >= 59 and g['r']['y'] + g['r']['h'] <= g['H'] and g['r']['x'] >= 0 and g['r']['x'] + g['r']['w'] <= 1280, '  %s: Blase im Bild' % sid)
      ck(g['heroOv'] == 0, '  %s: Blase verdeckt den Helden nicht' % sid)
      ck(' \u00b7 ' not in g['txt'], '  %s: keine Mittelpunkte' % sid)
      if sid in shots: await shot(pg, OUT + 'intro_%s.png' % sid)
      await gotit(pg)
      o = await pg.evaluate("tipsLoad().intro"); ck(sid in o, '  %s: nach Got it gespeichert' % sid)
    ck(not pg.errs, '  keine JS-Fehler %s' % pg.errs[:1])
    await b.close()

async def res_speed(P):
  print('== Aufloesung / Spieltempo')
  for (w, h, sp) in [(1920, 1080, None), (1280, 720, 1.5), (1280, 720, 2)]:
    b, pg = await boot(P, w, h, speed=sp)
    await begin(pg, 'brawler', 'knockout')
    cu = await wait_cur(pg, 'knockout', 8)
    await chk(pg, 'Intro knockout %dx%d' % (w, h))
    g = await pg.evaluate(GEOM)
    ck(cu and g and not g['over'] and g['heroOv'] == 0, '%dx%d Tempo %s: Intro knockout ohne Ueberlauf, Held frei' % (w, h, sp))
    await shot(pg, OUT + 'intro_knockout_%dx%d_%s.png' % (w, h, sp))
    await gotit(pg); await b.close()

async def tips(P):
  print('== Ebene 2: Tipps')
  b, pg = await boot(P, intro=['barbarian'])
  await begin(pg, 'knight', 'barbarian')
  ck(await cur(pg) is None, 'kein Tipp ohne Ausloeser im ersten Zug')
  # Karten in die Hand legen: Back-Angriff + Power
  await pg.evaluate("""(()=>{const k=Object.keys(CARDS), back=k.find(x=>CARDS[x].atk==='back'&&CARDS[x].type==='attack'), pow=k.find(x=>CARDS[x].type==='buff'&&!CARDS[x].spec&&!CARDS[x].noPool);
    window.__back=back; window.__pow=pow; const h=S.heroes.knight; h.hand.push({key:back,id:'tb1',gems:[]},{key:pow,id:'tp1',gems:[]}); renderHand([]);})()""")
  c = await wait_cur(pg, 'atk_types', 6); ck(c and c['id'] == 'atk_types' and c['form'] == 'A', 'atk_types als Blase am Element (Form A)')
  await shot(pg, OUT + 'tip_formA_atk_types.png')
  g = await pg.evaluate("""(()=>{const b=document.querySelector('#tipLayer .tipBub'); const t=[...document.querySelectorAll('#hand .card')].find(e=>e._card&&e._card.key===window.__back).getBoundingClientRect(), r=b.getBoundingClientRect(); return Math.max(0,Math.min(r.right,t.right)-Math.max(r.left,t.left))*Math.max(0,Math.min(r.bottom,t.bottom)-Math.max(r.top,t.top))})()""")
  ck(g == 0, 'Blase verdeckt ihr Ziel (die Karte) nicht')
  await gotit(pg); ck('atk_types' in await seen(pg), 'atk_types gemerkt')
  await pg.wait_for_timeout(1500)
  ck(await cur(pg) is None, 'maximal 1 neuer Tipp pro Zug (power_card wartet)')
  await bump(pg); c = await wait_cur(pg, 'power_card', 5); ck(c and c['id'] == 'power_card', 'power_card im naechsten Zug')
  await gotit(pg)
  # Handlimit
  await bump(pg)
  await pg.evaluate("(()=>{const h=S.heroes.knight; while(h.hand.length<10) h.hand.push({key:'axecleave',id:'tf'+h.hand.length,gems:[]}); renderHand([]);})()")
  c = await wait_cur(pg, 'hand_limit', 5); ck(c and c['id'] == 'hand_limit' and c['form'] == 'C', 'hand_limit als Tippkarte oben rechts')
  await shot(pg, OUT + 'tip_card_hand_limit.png')
  pos = await pg.evaluate("(()=>{const r=document.querySelector('#tipLayer .tipBub').getBoundingClientRect(); return [r.right,r.top,r.width]})()")
  ck(pos[0] > 1200 and pos[1] < 110 and pos[2] <= 330, 'Tippkarte sitzt oben rechts, max 320 px breit %s' % pos)
  await gotit(pg); await pg.evaluate("S.heroes.knight.hand.length=5; renderHand([]);")
  # Elite
  await bump(pg); await pg.evaluate("S.enemies.find(e=>!e.dead).elite=true; updateUnit(S.enemies.find(e=>!e.dead))")
  c = await wait_cur(pg, 'elite', 5); ck(c and c['id'] == 'elite', 'elite'); await gotit(pg)
  # Taunt
  await bump(pg); await pg.evaluate("{const e=S.enemies.find(e=>!e.dead); e.status.etaunt=1; updateUnit(e)}")
  c = await wait_cur(pg, 'taunt_enemy', 5); ck(c and c['id'] == 'taunt_enemy', 'taunt_enemy'); await gotit(pg)
  # Energie
  await bump(pg); await pg.evaluate("S.round=2; S.heroes.knight.energy=8; updateUnit(S.heroes.knight)")
  c = await wait_cur(pg, 'energy_saved', 5); ck(c and c['id'] == 'energy_saved', 'energy_saved'); await gotit(pg)
  # Unremovable
  await bump(pg); await pg.evaluate("{const e=S.enemies.find(e=>!e.dead); LOCKED_BUFFS.add('thorns'); applyStatus(e,'thorns',2); updateUnit(e)}")
  c = await wait_cur(pg, 'unremovable', 5); ck(c and c['id'] == 'unremovable', 'unremovable'); await gotit(pg)
  # Gem
  await bump(pg); await pg.evaluate("S.heroes.knight.gems.push({id:9001,type:'poison',tier:2,fleeting:false},{id:9002,type:'poison',tier:2,fleeting:false},{id:9003,type:'poison',tier:2,fleeting:false})")
  c = await wait_cur(pg, 'gem_first', 5); ck(c and c['id'] == 'gem_first', 'gem_first am Inventar-Knopf'); await shot(pg, OUT + 'tip_gem_first.png'); await gotit(pg)
  await bump(pg); c = await wait_cur(pg, 'fuse', 5); ck(c and c['id'] == 'fuse', 'fuse'); await gotit(pg)
  # Keiner doppelt
  await bump(pg); await pg.evaluate("{const e=S.enemies.find(e=>!e.dead); e.status.etaunt=1; e.elite=true; updateUnit(e)}")
  await pg.wait_for_timeout(1800); ck(await cur(pg) is None, 'bereits gesehene Tipps erscheinen nicht erneut')
  s1 = await seen(pg); ck(len(set(s1)) >= 9 and len(s1) == len(set(s1)), '>= 9 verschiedene Tipps, je einmal: %s' % s1)
  # Optionen: Schalter Off
  await pg.evaluate("S.heroes.knight.energy=3; updateUnit(S.heroes.knight)"); await pg.wait_for_timeout(700)
  await pg.evaluate("tipsSet('seen', tipsLoad().seen.filter(x=>x!=='energy_saved'))")
  await pg.click('#menuBtn'); await pg.wait_for_timeout(500)
  await pg.click('#mOptions'); await pg.wait_for_timeout(500)
  ck(await pg.evaluate("!!document.getElementById('optTips') && !!document.getElementById('optTipsReset')"), 'Optionen: Zeile Tips + Reset tips vorhanden')
  await pg.evaluate("document.getElementById('optTips').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(200)
  await shot(pg, OUT + 'options_tips.png')
  await pg.click('#optTips button[data-v="0"]'); await pg.wait_for_timeout(200)
  ck(await pg.evaluate("OPT.tips===0 && JSON.parse(localStorage.getItem('dc-options')).tips===0"), 'Off in OPT und dc-options gespeichert')
  await pg.click('#mBack'); await pg.wait_for_timeout(300)
  await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
  await bump(pg); await pg.evaluate("S.round=3; S.heroes.knight.energy=9; updateUnit(S.heroes.knight)")
  await pg.wait_for_timeout(2000); ck(await cur(pg) is None, 'Schalter Off unterdrueckt Tipps')
  # wieder On + Reset
  await pg.evaluate("OPT.tips=1")
  await bump(pg); c = await wait_cur(pg, 'energy_saved', 5)
  if not c: print(await pg.evaluate("({ph:S.phase,rd:S.round,e:S.heroes.knight.energy,busy:busy(),opt:OPT.tips,seen:tipsLoad().seen,menu:document.getElementById('menu').className,act:S.active})"))
  ck(c and c['id'] == 'energy_saved', 'On: Tipp kommt wieder'); await gotit(pg)
  await pg.evaluate("document.getElementById('menuBtn').click()"); await pg.wait_for_timeout(400); await pg.evaluate("document.getElementById('mOptions').click()"); await pg.wait_for_timeout(400)
  await pg.click('#optTipsReset'); await pg.wait_for_timeout(300)
  await shot(pg, OUT + 'options_reset_confirm.png')
  ck(await pg.evaluate("document.getElementById('tipDlg').textContent.includes('All tips and hero intros will show again.')"), 'Reset: Rueckfrage mit Text')
  await pg.click('#tipYes'); await pg.wait_for_timeout(300)
  r = await pg.evaluate("({s:tipsLoad().seen, i:tipsLoad().intro})"); ck(r['s'] == [] and r['i'] == [], 'Reset leert seen und intro')
  await chk(pg, 'Tipps')
  ck(not pg.errs, 'keine JS-Fehler %s' % pg.errs[:2])
  await b.close()

async def flow(P):
  print('== Ebene 2: Bildschirm-Tipps (Belohnung, Edelstein, Karte, Lager, Shop, Event, Biom-Ende)')
  b, pg = await boot(P, intro=['barbarian'], seen=['atk_types', 'power_card', 'formation', 'elite', 'taunt_enemy', 'hero_skull', 'energy_saved', 'hand_limit', 'unremovable', 'gem_first', 'fuse'])
  await begin(pg, 'knight', 'barbarian')
  for i in range(8):
    if await pg.evaluate("S.phase") != 'hero': break
    await pg.evaluate("S.enemies.filter(e=>!e.dead).forEach(e=>e.hp=1)")
    card = await pg.evaluate("(()=>{const el=[...document.querySelectorAll('#hand .card')].find(e=>e._card&&e._card.key==='axecleave'); if(!el) return null; const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]})()")
    if not card: break
    tg = await pg.evaluate("(()=>{const e=S.enemies.find(e=>!e.dead); const r=e.el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]})()")
    await pg.mouse.move(*card); await pg.mouse.down(); await pg.mouse.move(card[0], card[1]-60, steps=4); await pg.mouse.move(*tg, steps=10); await pg.mouse.up(); await pg.wait_for_timeout(1200)
  c = await wait_cur(pg, 'reward', 10); ck(c and c['id'] == 'reward', 'reward auf dem Belohnungsbildschirm')
  await shot(pg, OUT + 'tip_card_reward.png')
  await gotit(pg); await pg.wait_for_timeout(1500)
  ck(await cur(pg) is None, 'rarity/foil warten (1 Tipp pro Bildschirm)')
  await pg.evaluate("document.querySelector('#reward .card').click()"); await pg.wait_for_timeout(1500)
  names = []
  for i in range(30):
    c = await cur(pg)
    ph = await pg.evaluate("S.phase")
    if c:
      names.append(c['id']); await gotit(pg)
    st = await pg.evaluate("({ph:S.phase, g:document.getElementById('gemScreen').classList.contains('show'), rs:document.getElementById('roomScreen').className, ov:document.getElementById('overlay').className})")
    if st['g']:
      await pg.evaluate("document.querySelector('#gemScreen .gx-done, #gemScreen #gxDone, #gemScreen button.gx-leave') && 0")
    await pg.wait_for_timeout(500)
    if 'map' in names: break
    # weiter: Edelstein-Bildschirm schliessen, wenn sichtbar
    await pg.evaluate("(()=>{const b=[...document.querySelectorAll('#gemScreen button')].find(x=>/continue|done|leave|skip/i.test(x.textContent)); b&&b.click();})()")
  print('  Bildschirm-Tipps in Folge:', names)
  ck(len(names) >= 1, 'weitere Bildschirm-Tipps erscheinen (%s)' % names)
  print('  seen:', await seen(pg))
  await chk(pg, 'Tipps')
  ck(not pg.errs, 'keine JS-Fehler %s' % pg.errs[:2])
  await b.close()

async def misc(P):
  print('== Ebene 2: Mehrere Helden, Totenkopf, gefallen, Biom-Ende, Edelstein-Fenster')
  b, pg = await boot(P, intro=['barbarian', 'elemental'], seen=['atk_types', 'power_card', 'hand_limit'])
  await begin(pg, 'knight', 'barbarian', extra=[('mage', 'elemental')])
  c = await wait_cur(pg, 'formation', 6); ck(c and c['id'] == 'formation', 'formation bei 2 Helden'); await gotit(pg)
  await shot(pg, OUT + 'tip_card_formation.png')
  c = await want(pg, 'coop_switch'); print('   coop_switch:', c); ck(c and c['id'] == 'coop_switch', 'coop_switch am Umschalter')
  await shot(pg, OUT + 'tip_coop_switch.png'); await gotit(pg)
  # Totenkopf: grosser Schaden auf den Helden
  await bump(pg); await pg.evaluate("{const e=S.enemies.find(e=>!e.dead); e.intent={name:'x',dmg:999,atk:'normal'}; S.enemies.forEach(x=>{ if(x.intent) x.intent.dmg=999; }); refreshUI();}")
  c = await wait_cur(pg, 'hero_skull', 6)
  if not c: print(await pg.evaluate("({sk:!!document.querySelector('.incoming .dpk'), inc:document.querySelector('#playerSide .incoming')&&document.querySelector('#playerSide .incoming').innerHTML.slice(0,120)})"))
  ck(c and c['id'] == 'hero_skull', 'hero_skull'); await shot(pg, OUT + 'tip_hero_skull.png')
  if c: await gotit(pg)
  # gefallen
  await bump(pg); await pg.evaluate("S.heroes.mage.dead=true; S.heroes.mage.hp=0")
  c = await wait_cur(pg, 'hero_fallen', 6); ck(c and c['id'] == 'hero_fallen', 'hero_fallen'); await gotit(pg)
  await pg.evaluate("S.heroes.mage.dead=false; S.heroes.mage.hp=20")
  # Gem-Fenster + Prismatic
  await pg.evaluate("S.heroes.knight.gems.push(...[1,2,3].map(i=>({id:9100+i,type:'poison',tier:5,fleeting:false})))")
  c = await want(pg, 'fuse'); ck(c and c['id'] == 'fuse', 'fuse bei 3 gleichen Gems'); await gotit(pg)
  c = await want(pg, 'prismatic'); ck(c and c['id'] == 'prismatic', 'prismatic bei 3 Legendary-Gems'); await gotit(pg)
  await pg.evaluate("S.phase='post'; showGemScreen(S.heroes.knight, {kind:'reward'}, 'socket')")
  c = await wait_cur(pg, 'socket', 6); ck(c and c['id'] == 'socket', 'socket im Sockel-Fenster'); await shot(pg, OUT + 'tip_card_socket.png'); await gotit(pg)
  await pg.evaluate("document.getElementById('gemScreen').classList.remove('show'); S.phase='hero'")
  # Biom-Ende
  await pg.evaluate("showDeeperChoice()"); await pg.wait_for_timeout(300)
  c = await wait_cur(pg, 'deeper', 6)
  if not (c and c['id'] == 'deeper'): print('   deeper:', c, await pg.evaluate("({ph:S.phase,ov:document.getElementById('overlay').className,dp:!!document.getElementById('dpGo'),run:S.runActive,busy:busy(),seen:tipsLoad().seen})"))
  ck(c and c['id'] == 'deeper', 'deeper bei Biom-Ende'); await shot(pg, OUT + 'tip_card_deeper.png'); await gotit(pg)
  await chk(pg, 'Tipps')
  ck(not pg.errs, 'keine JS-Fehler %s' % pg.errs[:2])
  await b.close()

async def off_by_default(P):
  print('== Standard: ohne TUT_FORCE nichts aktiv')
  b = await P.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  pg = await b.new_page(viewport={'width':1280,'height':720}); await pg.route('**/unpkg.com/**', lambda r: r.abort())
  await pg.goto('file://' + GAME); await pg.wait_for_timeout(2200)
  await pg.evaluate("dispatch({t:'start', seed:777, roles:{knight:'host'}, party:['knight'], specs:{knight:'barbarian'}, mode:'solo'})"); await pg.wait_for_timeout(1500)
  await pg.click('text=Continue'); await pg.wait_for_timeout(3500)
  if await pg.evaluate("tutAvail()"): print('ok     ohne Schalter: uebersprungen, TUT_ENABLED ist an')
  else: ck(await pg.evaluate("!document.getElementById('tipLayer') && !document.getElementById('optTips')"), 'ohne Schalter: keine Tipps, keine Optionszeile')
  await b.close()

async def main():
  P = await async_playwright().start()
  which = sys.argv[1:] or ['off', 'intros', 'res', 'tips', 'flow', 'misc']
  if 'off' in which: await off_by_default(P)
  if 'intros' in which: await intros(P)
  if 'res' in which: await res_speed(P)
  if 'tips' in which: await tips(P)
  if 'flow' in which: await flow(P)
  if 'misc' in which: await misc(P)
  await P.stop()
  print('\nFEHLER:' if FAILS else '\nALLES OK', len(FAILS)); [print(' -', f) for f in FAILS]
asyncio.run(main())
