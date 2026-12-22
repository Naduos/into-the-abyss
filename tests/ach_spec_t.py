"""Achievements 62-110 (Agent B): je Achievement ein Ausloese-Weg + Gegen-Test auf PRIVATER Kopie der gebauten HTML.
Aufruf: python3 tests/ach_spec_t.py [Partei-Buchstaben, z. B. ABCDEF]   Ergebnis: /tmp/b/ach_spec_result.txt"""
import asyncio, json, os, shutil, sys, subprocess
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
STEP = open(os.path.join(HERE, 'ach_spec_step.js')).read()
SRC = os.environ.get('GAME', '/home/claude/src/game.html'); GAME = '/tmp/b/as.html'
LIB = r"""
window.T = {
  sleep: ms => new Promise(r => setTimeout(r, ms)),
  wait: async () => { await T.sleep(90); for(let i=0;i<400;i++){ if(!busy()) break; await T.sleep(25); } await T.sleep(60); for(let i=0;i<400;i++){ if(!busy()) break; await T.sleep(25); } },
  swp: async () => { await T.sleep(450); refreshUI(); await T.sleep(60); },
  got: id => achGot(id),
  prog: id => (achLoad().prog[id] || 0),
  H: sp => heroList().find(h => h.spec === sp),
  clean: n => { for(const h of heroList()){ h.maxHp = h.hp = 9999; h.block = 0; h.energy = 10; h.dead = false; } T.fill(n || 3); },
  fill: n => { const base = S.enemies.find(e => !e.dead); S.enemies.forEach(e => { if(!e.dead){ e.hp = e.maxHp = 5000; e.block = 0; e.status = {}; e.frozen = false; } });
    while(alive().length < n){ T.n = (T.n||0) + 1; S.enemies.push({...base, status:{}, id:'t' + T.n, hp:5000, maxHp:5000, dead:false, block:0, frozen:false}); } },
  atk: hid => { const h = S.heroes[hid]; const c = h.deck.map(x=>x.key).find(k => CARDS[k] && CARDS[k].type === 'attack' && CARDS[k].dmg > 0 && CARDS[k].cost <= 1 && !CARDS[k].aoe && !CARDS[k].ax) || h.deck.map(x=>x.key).find(k => CARDS[k] && CARDS[k].type === 'attack'); return c; },
  mk: key => ({...newCard(key), gems:[]}),
  give: (hid, key) => { const c = T.mk(key); S.heroes[hid].hand.push(c); return c; },
  play: async (hid, key, tgt) => { const c = T.give(hid, key); const h = S.heroes[hid]; h.energy = 10; dispatch({t:'play', h:hid, card:c.id, target:tgt ? (tgt.id || tgt) : null}); await T.wait(); return c; },
  hit: (h, e, n) => { const pa = S.actor; S.actor = h; dealDamage(e, n); S.actor = pa; },
  endRound: async () => { const r0 = S.round; for(const h of heroList()) if(!h.dead && !h.turnDone) dispatch({t:'end', h:h.id});
    for(let i=0;i<1200;i++){ await T.sleep(50); if((S.round > r0 && S.phase === 'hero' && !busy()) || ['won','lost','reward'].includes(S.phase)) break; } await T.wait(); return S.round; },
  win: async (hid) => { const h = S.heroes[hid]; for(let k=0;k<12 && alive().length;k++){ const e = alive()[0]; e.hp = 1; e.block = 0; e.status = {}; h.energy = 10; h.dead = false; const c = T.give(hid, T.atk(hid)); dispatch({t:'play', h:hid, card:c.id, target:e.id}); await T.wait(); }
    for(let i=0;i<200 && S.phase === 'hero'; i++) await T.sleep(50); },
};
"""
async def boot(p, party, specs, seed=21):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + GAME, timeout=180000); await pg.wait_for_timeout(1200)
    await pg.evaluate("localStorage.removeItem('abyssAch'); ACH.d = null;")
    roles = {k:'host' for k in party}
    await pg.evaluate(f"OPT.speed=8; dispatch({{t:'start', seed:{seed}, roles:{json.dumps(roles)}, party:{json.dumps(party)}, specs:{json.dumps(specs)}, mode:'solo'}})")
    await fight(pg, 0); await pg.evaluate(LIB)
    return b, pg, errs
async def fight(pg, f0):
    for k in range(400):
        if await pg.evaluate(f"S.phase==='hero' && !busy() && S.fight !== {f0}"): return
        if not await pg.evaluate("S.phase==='hero'"): await pg.evaluate(STEP)
        await pg.wait_for_timeout(120)
P = {
 'A': (['knight','mage','assassin','ranger'], {'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye'}),
 'B': (['knight','mage','assassin','ranger'], {'knight':'barbarian','mage':'druid','assassin':'assassin','ranger':'stormweaver'}),
 'C': (['knight','mage','assassin','ranger'], {'knight':'gladiator','mage':'celestial','assassin':'deathbringer','ranger':'rift'}),
 'D': (['brawler','eldritch','singer','knight'], {'brawler':'knockout','eldritch':'acolyte','singer':'melody','knight':'barbarian'}),
 'E': (['brawler','eldritch','singer','knight'], {'brawler':'drunkmaster','eldritch':'dreamweaver','singer':'dissrapper','knight':'templar'}),
 'F': (['brawler','eldritch','singer','mage'], {'brawler':'nightfighter','eldritch':'tidecaller','singer':'popidol','mage':'elemental'}),
}
# Jeder Test: (Name, JS-Rumpf, erwartet), Rumpf liefert {neg:[ids die noch false sein muessen], pos:[ids die true sein muessen]}
# 'win' = nach dem Test naechsten Kampf abwarten
TESTS = {
'A': [
 ('templar_1', "T.clean(); const h=T.H('templar'); applyStatus(h,'thorns',60); await T.swp(); const n=T.got('sp_templar_1'); applyStatus(h,'thorns',50); await T.swp(); return {neg:{sp_templar_1:n}, pos:['sp_templar_1']};"),
 ('templar_2', "T.clean(); const h=T.H('templar'); h.hp=h.maxHp-500; heal(h,30); gainBlock(h,20); const n=T.got('sp_templar_2'); gainBlock(h,15); return {neg:{sp_templar_2:n}, pos:['sp_templar_2']};"),
 ('elemental_2', "T.clean(5); const E=alive(); applyStatus(E[0],'ice',99); applyStatus(E[1],'ice',99); await T.swp(); const n=T.got('sp_elemental_2'); applyStatus(E[2],'ice',99); await T.swp(); return {neg:{sp_elemental_2:n}, pos:['sp_elemental_2']};"),
 ('elemental_1', """T.clean(3); const h=T.H('elemental'); const k=el=>Object.keys(CARDS).filter(x=>CARDS[x].spec==='elemental'&&CARDS[x].el===el&&CARDS[x].type==='attack'&&CARDS[x].cost<=1)[0];
   const rounds=async()=>{ T.clean(3); const e=alive()[0]; for(const el of ['fire','ice','light','fire']){ await T.play(h.id,k(el),e); } await T.swp(); };
   await rounds(); await T.endRound(); await rounds(); const n=T.got('sp_elemental_1'); await T.endRound(); await rounds(); return {neg:{sp_elemental_1:n}, pos:['sp_elemental_1']};"""),
 ('thief_1', "T.clean(); const h=T.H('thief'); h.gold=499; await T.swp(); const n=T.got('sp_thief_1'); h.gold=500; await T.swp(); return {neg:{sp_thief_1:n}, pos:['sp_thief_1']};"),
 ('thief_2', """T.clean(); const h=T.H('thief'); h.thRigged=2; await thRoll(h); await thRoll(h); await thRollApply(h,{r:3,jackpot:false,low:false,dice:[3],spent:false}); h.thRigged=2; await thRoll(h); await thRoll(h); const n=T.got('sp_thief_2');
   h.thRigged=1; await thRoll(h); return {neg:{sp_thief_2:n}, pos:['sp_thief_2']};"""),
 ('deadeye_1', """T.clean(); const h=T.H('deadeye'); const e=alive()[0]; await T.play(h.id,'de_verdict',e); const n=T.got('sp_deadeye_1'); e.hp=e.maxHp=5000;
   for(const u of heroList()) u.status.deCover=100; await T.play(h.id,'de_verdict',e); return {neg:{sp_deadeye_1:n}, pos:['sp_deadeye_1']};"""),
 ('deadeye_2', """T.clean(5); const h=T.H('deadeye'); const E=alive(); for(let i=0;i<4;i++){ await T.play(h.id,'de_bellwire',E[i]); await c3TrapsFire(E[i],E[i].intent); } const n=T.got('sp_deadeye_2');
   await T.play(h.id,'de_bellwire',E[4]); await c3TrapsFire(E[4],E[4].intent); return {neg:{sp_deadeye_2:n}, pos:['sp_deadeye_2']};"""),
 ('overkill', "T.clean(); const h=T.H('thief'), e=alive()[0]; T.hit(h,e,150); await T.sleep(50); const n=T.got('sec_overkill'); T.hit(h,e,400); await T.sleep(50); return {neg:{sec_overkill:n}, pos:['sec_overkill']};"),
 ('pacifist_neg_thread_pos', """T.clean(); for(const e of alive()) e.hp=1; const h=T.H('thief'); h.hp=2; await T.win(h.id); return {neg:{sec_pacifist:T.got('sec_pacifist')}, pos:[]};"""),
 ('thread', "T.clean(); const h=T.H('thief'); h.hp=1; await T.win(h.id); return {neg:{}, pos:['sec_thread']};"),
 ('broke_neg', "T.clean(); const h=T.H('thief'); h.gold=5; S.special={boss:true,name:'Test Boss'}; await T.win(h.id); const n=T.got('sec_broke'); return {neg:{sec_broke:n}, pos:[]};"),
 ('broke_pos', "T.clean(); const h=T.H('thief'); h.gold=0; S.special={boss:true,name:'Test Boss'}; await T.win(h.id); return {neg:{}, pos:['sec_broke']};"),
 ('pacifist', """T.clean(3); for(const e of alive()){ e.status.poison=9999; } await T.endRound(); for(let i=0;i<100&&S.phase!=='post'&&S.phase!=='reward'&&S.phase!=='map';i++) await T.sleep(100); return {neg:{}, pos:['sec_pacifist']};"""),
],
}

TESTS['B'] = [
 ('barbarian_2', """T.clean(); const h=T.H('barbarian'), e=alive()[0]; h.status.strength=100; await T.play(h.id,T.atk(h.id),e); const n=T.got('sp_barbarian_2'); h.status.strength=200; await T.play(h.id,T.atk(h.id),e); return {neg:{sp_barbarian_2:n}, pos:['sp_barbarian_2']};"""),
 ('druid_1', """T.clean(); const h=T.H('druid'); m2SetSpirit(h,'wolf'); m2SetSpirit(h,'bear'); const n=T.got('sp_druid_1'); for(const k of ['deer','raven','spider','wolf','bear']) m2SetSpirit(h,k); return {neg:{sp_druid_1:n}, pos:['sp_druid_1']};"""),
 ('druid_2', """T.clean(); const h=T.H('druid'); for(let i=0;i<5;i++) await T.play(h.id,'sp_wolf',alive()[0]); const n=T.got('sp_druid_2'); await T.play(h.id,'sp_wolf',alive()[0]); return {neg:{sp_druid_2:n}, pos:['sp_druid_2']};"""),
 ('assassin_1', """T.clean(5); const h=T.H('assassin'); const E=alive(); for(let i=0;i<3;i++) E[i].hp=1; for(let i=0;i<3;i++) await T.play(h.id,T.atk(h.id),alive()[0].hp===1?alive()[0]:alive().find(x=>x.hp===1)); const n=T.got('sp_assassin_1');
   T.clean(5); const E2=alive(); for(let i=2;i<5;i++) E2[i].hp=1; await T.play(h.id,'blinkstrike',E2[4]); for(let i=0;i<4;i++){ const c=h.hand.find(x=>x.key==='blinkstrike'); const t=alive().reverse().find(x=>x.hp===1); if(!c||!t) break; h.energy=10; dispatch({t:'play',h:h.id,card:c.id,target:t.id}); await T.wait(); }
   return {neg:{sp_assassin_1:n}, pos:['sp_assassin_1']};"""),
 ('assassin_2', """T.clean(3); const h=T.H('assassin'); const one=async()=>{ T.fill(3); const e=alive().find(x=>x.hp===5000); e.hp=50; await T.play(h.id,'ex_mercystroke',e); };
   for(let i=0;i<19;i++) await one(); const n=T.got('sp_assassin_2'), p=T.prog('sp_assassin_2'); await one(); return {neg:{sp_assassin_2:n}, pos:['sp_assassin_2'], info:[p,T.prog('sp_assassin_2')]};"""),
 ('storm_1', """T.clean(5); const h=T.H('stormweaver'); const E=alive(); for(let i=0;i<4;i++) await T.play(h.id,T.atk(h.id),E[i]); const n=T.got('sp_storm_1'); await T.play(h.id,T.atk(h.id),E[4]); return {neg:{sp_storm_1:n}, pos:['sp_storm_1']};"""),
 ('storm_2', "T.clean(); const h=T.H('stormweaver'); applyStatus(h,'swCloud',49); await T.swp(); const n=T.got('sp_storm_2'); applyStatus(h,'swCloud',1); await T.swp(); return {neg:{sp_storm_2:n}, pos:['sp_storm_2']};"),
 ('barbarian_1_neg', "T.clean(); const h=T.H('barbarian'); h.hp=10; await T.win(h.id); return {neg:{sp_barbarian_1:T.got('sp_barbarian_1')}, pos:[]};"),
 ('barbarian_1', "T.clean(); const h=T.H('barbarian'); h.hp=3; await T.win(h.id); return {neg:{}, pos:['sp_barbarian_1']};"),
]
TESTS['C'] = [
 ('gladiator_1', "T.clean(); const h=T.H('gladiator'); h.block=58; plCounter(h); const n=T.got('sp_gladiator_1'); h.block=60; plCounter(h); return {neg:{sp_gladiator_1:n}, pos:['sp_gladiator_1']};"),
 ('celestial_1', """T.clean(); const h=T.H('celestial'), e=alive()[0]; T.hit(h,e,150); await T.sleep(50); const n0=T.got('sp_celestial_1'); m2EnterWrath(h); T.hit(h,e,60); await T.sleep(50); const n=T.got('sp_celestial_1'); T.hit(h,e,50); await T.sleep(50); return {neg:{a:n0,b:n}, pos:['sp_celestial_1']};"""),
 ('plague_1', "T.clean(5); const E=alive(); for(let i=0;i<4;i++) applyStatus(E[i],'poison',10); await T.swp(); const n=T.got('sp_plague_1'); applyStatus(E[4],'poison',10); await T.swp(); return {neg:{sp_plague_1:n}, pos:['sp_plague_1']};"),
 ('plague_2', "T.clean(); const e=alive()[0]; e.status.dbVir=99; await T.swp(); const n=T.got('sp_plague_2'); e.status.dbVir=100; await T.swp(); return {neg:{sp_plague_2:n}, pos:['sp_plague_2']};"),
 ('rift_1', "T.clean(); const h=T.H('rift'); applyStatus(h,'raPortal',4); await T.swp(); const n=T.got('sp_rift_1'); applyStatus(h,'raPortal',1); await T.swp(); return {neg:{sp_rift_1:n}, pos:['sp_rift_1']};"),
 ('rift_2', "T.clean(); const h=T.H('rift'); h.gems.push({id:99991,rune:true,type:'rn_wide',tier:3,lv:3}); await T.swp(); const n=T.got('sp_rift_2'); h.gems.push({id:99992,rune:true,type:'rn_wide',tier:3,lv:4}); await T.swp(); return {neg:{sp_rift_2:n}, pos:['sp_rift_2']};"),
 ('celestial_2_neg', "T.clean(); const h=T.H('celestial'); m2EnterWrath(h); S.special={boss:true,name:'Test Boss'}; await T.win(T.H('gladiator').id); return {neg:{sp_celestial_2:T.got('sp_celestial_2')}, pos:[]};"),
 ('celestial_2', "T.clean(); S.special={boss:true,name:'Test Boss'}; await T.win(T.H('gladiator').id); return {neg:{}, pos:['sp_celestial_2']};"),
 ('gladiator_2_neg', "T.clean(); S.event={type:'arena'}; S.arena='medium'; await T.win(T.H('gladiator').id); return {neg:{sp_gladiator_2:T.got('sp_gladiator_2')}, pos:[]};"),
 ('gladiator_2', "T.clean(); S.event={type:'arena'}; S.arena='hard'; await T.win(T.H('gladiator').id); return {neg:{}, pos:['sp_gladiator_2']};"),
]
TESTS['D'] = [
 ('ko_1', """T.clean(); const h=T.H('knockout'); h.maxHp=h.hp=60; for(let i=0;i<2;i++){ h.status.fury=10; await koFireOnce(h); } await T.swp(); const n=T.got('sp_ko_1'); h.status.fury=10; await koFireOnce(h); await T.swp(); return {neg:{sp_ko_1:n}, pos:['sp_ko_1'], info:h.koHpG};"""),
 ('acolyte_1', "T.clean(); const h=T.H('acolyte'); h.corruption=99; await T.swp(); const n=T.got('sp_acolyte_1'); h.corruption=100; await T.swp(); return {neg:{sp_acolyte_1:n}, pos:['sp_acolyte_1']};"),
 ('acolyte_2_neg', "T.clean(); const h=T.H('acolyte'); h.corruption=60; await T.swp(); h.corruption=0; ACH.ended=null; achRunEnd(true); return {neg:{sp_acolyte_2:T.got('sp_acolyte_2')}, pos:[]};"),
 ('melody_1', "T.clean(); const h=T.H('melody'); h.sgMel=['drive']; await T.swp(); h.sgMel=['lament']; await T.swp(); const n=T.got('sp_melody_1'); h.sgMel=['melancholy']; await T.swp(); return {neg:{sp_melody_1:n}, pos:['sp_melody_1']};"),
 ('melody_2_neg', "T.clean(); S.special={boss:true,name:'Test Boss'}; await T.win(T.H('barbarian').id); return {neg:{sp_melody_2:T.got('sp_melody_2')}, pos:[]};"),
 ('melody_2', "T.clean(); sgRun(T.H('melody')).head=true; S.special={boss:true,name:'Test Boss'}; await T.win(T.H('barbarian').id); return {neg:{}, pos:['sp_melody_2']};"),
 ('ko_2_neg', "T.clean(); const h=T.H('knockout'); h.maxHp=60; h.hp=40; await T.play(h.id,'ko_lastresort'); const hp=h.hp; await T.win(T.H('barbarian').id); return {neg:{sp_ko_2:T.got('sp_ko_2')}, pos:[], info:hp};"),
 ('ko_2', "T.clean(); const h=T.H('knockout'); h.maxHp=60; h.hp=10; await T.play(h.id,'ko_lastresort'); const hp=h.hp; await T.win(T.H('barbarian').id); return {neg:{}, pos:['sp_ko_2'], info:hp};"),
]
TESTS['E'] = [
 ('drunk_1', """T.clean(); const h=T.H('drunkmaster'); for(let i=0;i<5;i++) await T.play(h.id,'drunkenfist',alive()[0]); const n=T.got('sp_drunk_1'); await T.play(h.id,'drunkenfist',alive()[0]); return {neg:{sp_drunk_1:n}, pos:['sp_drunk_1']};"""),
 ('drunk_2', "T.clean(5); const E=alive(); for(let i=0;i<4;i++){ applyStatus(E[i],'poison',3); applyStatus(E[i],'burn',3); } applyStatus(E[4],'poison',3); await T.swp(); const n=T.got('sp_drunk_2'); applyStatus(E[4],'burn',3); await T.swp(); return {neg:{sp_drunk_2:n}, pos:['sp_drunk_2']};"),
 ('dream_1', "T.clean(5); const E=alive(); nightmare(E[0]); nightmare(E[1]); const n=T.got('sp_dream_1'); nightmare(E[2]); return {neg:{sp_dream_1:n}, pos:['sp_dream_1']};"),
 ('dream_2', "T.clean(); const h=T.H('dreamweaver'); h.dwLucid=9; await T.swp(); const n=T.got('sp_dream_2'); h.dwLucid=10; await T.swp(); return {neg:{sp_dream_2:n}, pos:['sp_dream_2']};"),
 ('diss_1', "T.clean(); const h=T.H('dissrapper'); await sgOvation(h); const n=T.got('sp_diss_1'); await sgShutdown(h); return {neg:{sp_diss_1:n}, pos:['sp_diss_1']};"),
 ('diss_2', "T.clean(); const h=T.H('dissrapper'); await sgTumult(h,1); await sgTumult(h,1); const n=T.got('sp_diss_2'); await sgTumult(h,1); return {neg:{sp_diss_2:n}, pos:['sp_diss_2']};"),
]
TESTS['F'] = [
 ('street_1', "T.clean(); const h=T.H('nightfighter'), e=alive()[0]; h._consumeOwed=true; e.status.owed=29; cashOwed(h,e); const n=T.got('sp_street_1'); e.status.owed=30; cashOwed(h,e); return {neg:{sp_street_1:n}, pos:['sp_street_1']};"),
 ('street_2', "T.clean(); const h=T.H('nightfighter'); delete h.status.paybackNext; h.status.payback=49; await T.swp(); const n=T.got('sp_street_2'); applyStatus(h,'payback',1); await T.swp(); return {neg:{sp_street_2:n}, pos:['sp_street_2']};"),
 ('tide_1', "T.clean(); const h=T.H('tidecaller'); h.servants=[]; summonServant(h,'spawn',{atk:99}); await T.swp(); const n=T.got('sp_tide_1'); summonServant(h,'spawn',{atk:100}); await T.swp(); return {neg:{sp_tide_1:n}, pos:['sp_tide_1']};"),
 ('tide_2', "T.clean(); const h=T.H('tidecaller'); h.servants=[]; for(let i=0;i<4;i++) summonServant(h,'sleeper'); await T.swp(); const n=T.got('sp_tide_2'); summonServant(h,'sleeper'); await T.swp(); return {neg:{sp_tide_2:n}, pos:['sp_tide_2']};"),
 ('pop_1', """T.clean(); const a=T.H('elemental'); sgSpotTAdd(a,9); await T.swp(); for(let i=0;i<3;i++) await T.endRound(); T.clean(); a.status.sgSpotT=9; const n=T.got('sp_pop_1'); await T.endRound(); await T.swp(); return {neg:{sp_pop_1:n}, pos:['sp_pop_1']};"""),
 ('pop_2_neg', """T.clean(); const idol=T.H('popidol'); const L=heroList(); for(const u of L.slice(0,3)){ sgSpotSet(u,idol); await T.swp(); } await T.win(T.H('elemental').id); return {neg:{sp_pop_2:T.got('sp_pop_2')}, pos:[]};"""),
 ('pop_2', """T.clean(); const idol=T.H('popidol'); for(const u of heroList()){ sgSpotSet(u,idol); await T.swp(); } await T.win(T.H('elemental').id); return {neg:{}, pos:['sp_pop_2']};"""),
]
P['G'] = (['eldritch','knight'], {'eldritch':'acolyte','knight':'barbarian'})
TESTS['G'] = [
 ('acolyte_2', "T.clean(); const h=T.H('acolyte'); h.corruption=20; await T.swp(); ACH.ended=null; achRunEnd(true); return {neg:{}, pos:['sp_acolyte_2']};"),
 ('allcards', """const L=achDef('sec_allcards').list(); for(const k of L) SEEN.delete(k); for(const k of L.slice(0,-1)) markSeen(k); await T.sleep(100); const n=T.got('sec_allcards'), c=achCount(achDef('sec_allcards')); markSeen(L[L.length-1]); await T.sleep(100); return {neg:{sec_allcards:n}, pos:['sec_allcards'], info:[L.length,c]};"""),
 ('nothing', """const ev={type:'djinn', made:[], pend:{}, log:[]}; S.event=ev; let err=null; try{ await EV3_RESOLVE.djinn(ev,'stop'); }catch(e){ err=String(e).slice(0,100); } return {neg:{}, pos:['sec_nothing'], info:err};"""),
 ('jammed', """const h=S.heroes.eldritch; for(let i=0;i<8;i++) h.deck.push(T.mk(h.deck[0].key)); const run=async(r)=>{ const c=h.deck[0]; const ev={type:'replicator', pend:{[h.id]:[{kind:'citRepO'}]}}; S.event=ev; const _r=rng; rng=()=>r; let err=null; try{ await EV3_ACT.replicator(ev,{op:'repCard',card:c.id},h); }catch(e){ err=String(e).slice(0,120); } rng=_r; return err; };
   await run(0.9); await run(0.1); await run(0.1); await T.sleep(50); const n=T.got('sec_jammed'), p=T.prog('sec_jammed'); await run(0.1); await T.sleep(50); return {neg:{sec_jammed:n}, pos:['sec_jammed'], info:[p,T.prog('sec_jammed')]};"""),
]

async def run(letters):
    os.makedirs('/tmp/b', exist_ok=True); shutil.copy(SRC, GAME); out = []; bad = 0
    async with async_playwright() as p:
        for L in letters:
            party, specs = P[L]; b, pg, errs = await boot(p, party, specs)
            for name, js in TESTS.get(L, []):
                f0 = await pg.evaluate("S.fight")
                import re
                await pg.evaluate("(ids)=>ids.forEach(i=>{ delete achLoad().got[i]; delete achLoad().prog[i]; delete achLoad().sets[i]; })", sorted(set(re.findall(r"(?:sp|sec)_[a-z0-9_]+", js))))
                try: r = await asyncio.wait_for(pg.evaluate("(async()=>{ " + js + " })()"), 240)
                except Exception as e: out.append(f'FAIL {L}:{name} Fehler {str(e)[:160]}'); bad += 1; continue
                got = await pg.evaluate("(ids)=>ids.map(i=>achGot(i))", r['pos']) if r['pos'] else []
                okp = all(got); okn = not any(r['neg'].values())
                if not (okp and okn): bad += 1
                out.append(f"{'ok  ' if okp and okn else 'FAIL'} {L}:{name} neg={r['neg']} pos={dict(zip(r['pos'], got))}" + (f" info={r['info']}" if r.get('info') is not None and not (okp and okn) else ''))
                if await pg.evaluate("S.phase!=='hero'"): await fight(pg, f0)
            e2 = await pg.evaluate("window.__e || []"); out.append(f'{L} pageerrors: {errs[:3]}'); await b.close()
    os.remove(GAME)
    open('/tmp/b/ach_spec_result.txt', 'w').write('\n'.join(out)); print('\n'.join(out)); print('FEHLER:', bad); return bad
if __name__ == '__main__':
    L = sys.argv[1] if len(sys.argv) > 1 else ''.join(P)
    sys.exit(1 if asyncio.run(run(L)) else 0)
