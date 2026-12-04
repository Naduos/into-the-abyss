# Event-Gegner Screenshots: /tmp/event_<name>.png mit sichtbarem Gimmick. usage: python3 tests/event_shots.py game.html [name ...]
import asyncio, sys, json
from playwright.async_api import async_playwright
GAME = sys.argv[1]; NAMES = sys.argv[2:] or ['smith','demon','giant','bear','wolf','serpent','falcon','master','hired','poachers']
PARTY = ['knight', 'mage', 'assassin']
FIGHT = {
 'smith': "S.efUp={[heroList()[1].id]:2,[heroList()[0].id]:1}; S.event={type:'forge'}; await startFight('smith');",
 'demon': "await ev2Fight({ev:'demon', list:[{t:'demon'}], special:{name:EV_DEMON.name, desc:EV_DEMON.desc}, elite:true});",
 'giant': "await ev2Fight({ev:'smash', list:[{t:'giant'}], special:{name:'Crystal Giant', desc:EV_CRYSTAL_GIANT.desc}, elite:true});",
 'bear': "await ev2Fight({ev:'hunt', spirit:'bear', list:HUNT_FIGHTS.bear.list, special:null});",
 'wolf': "await ev2Fight({ev:'hunt', spirit:'wolf', list:HUNT_FIGHTS.wolf.list, special:null});",
 'serpent': "await ev2Fight({ev:'hunt', spirit:'serpent', list:HUNT_FIGHTS.serpent.list, special:null});",
 'falcon': "await ev2Fight({ev:'hunt', spirit:'falcon', list:HUNT_FIGHTS.falcon.list, special:null});",
 'master': "await ev2Fight({ev:'attic', list:[{be:'phantomduel', hpMul:1.3}, {mn:'imp'}, {mn:'imp'}], special:{name:'x', desc:'x'}, elite:true});",
 'hired': "S.hiredBlades = true; S.eliteBag = ['thornwood']; await startFight('elite');",
 'poachers': "await ev2Fight({ev:'rob', list:POACHERS.map(bt => ({bt})), special:null});",
}
SETUP = {
 'smith': "const e=S.enemies[0]; e.turn=1; rollIntent(e); updateUnit(e);",
 'demon': "const e=S.enemies[0]; e.efv.hunger=3; S.actor=heroList()[0]; S.round=S.round; e.efv.hr=0; e.efv.hrk=S.round; S.actor=null; e.passive.hunger=3; updateUnit(e); rollIntent(e); e.turn=3; rollIntent(e);",
 'giant': "const e=S.enemies[0]; e.efv.light=6; e.passive.storedLight=6; e.turn=1; rollIntent(e); updateUnit(e);",
 'bear': "const e=S.enemies[0]; e.block=14; e.turn=2; rollIntent(e); updateUnit(e);",
 'wolf': "",
 'serpent': "heroList().forEach(h=>{h.status.poison=4; updateUnit(h);});",
 'falcon': "S.enemies.forEach(e=>{e.passive.updraft=1; e.turn=1; rollIntent(e); updateUnit(e);});",
 'master': "",
 'hired': "const e=S.enemies[0]; e.hp=Math.round(e.maxHp*.22); S.actor=heroList()[0]; dealDamage(e,1); S.actor=null; updateUnit(e);",
 'poachers': "",
}
async def one(p, nm):
  b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
  pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
  pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
  await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1200)
  await pg.add_script_tag(path='/home/claude/dev/tools/sim_bot.js')
  await pg.evaluate("OPT.speed=8; dispatch({t:'start', seed:5, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:Object.fromEntries(%s.map(i=>[i,SPECS[i][0].id])), mode:'solo'})" % (json.dumps(PARTY), json.dumps(PARTY), json.dumps(PARTY)))
  for k in range(200):
    if await pg.evaluate("S.phase==='map' || S.phase==='hero'"): break
    await pg.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()"); await pg.wait_for_timeout(100)
  await pg.evaluate("(async()=>{ S.biome='forest'; S.biomeIdx=0; S.biomesSeen=['forest']; S.room=7; %s })()" % FIGHT[nm]); await pg.wait_for_timeout(5000)
  for k in range(100):
    if await pg.evaluate("S.phase==='hero' && !busy()"): break
    await pg.wait_for_timeout(200)
  await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
  if SETUP[nm]: await pg.evaluate("(async()=>{ %s })()" % SETUP[nm]); await pg.wait_for_timeout(1200)
  await pg.evaluate("document.querySelectorAll('.banner').forEach(x=>x.remove())")
  await pg.screenshot(path='/tmp/event_%s.png' % nm)
  print(nm, 'errs', errs[:2]); await b.close()
async def main():
  async with async_playwright() as p:
    for n in NAMES: await one(p, n)
asyncio.run(main())
