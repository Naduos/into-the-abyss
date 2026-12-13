# Natuerliche Gegenproben (Elites/Bosse): Gegner-KI laeuft echt ueber mehrere Runden, der "ohne X"-Fall wird real ausgeloest, danach Kill -> darf NICHT freischalten.
from ach_real_lib import *
OV = open('/home/claude/dev/tests/ach_real_b.py').read().split('OV = r"""')[1].split('"""')[0]
STALL = r"""
R.stall = async function(cond, max = 12, o = {}){
  const seen = [];
  for(let i = 0; i < max && S.phase === 'hero'; i++){
    for(const h of heroList()){ h.maxHp = h.hp = 9999; if(!o.keepBlock) h.block = 0; h.dead = false; }
    for(const e of S.enemies) if(!e.dead && !e.minion && !e._big && o.big !== false){ e._big = 1; e.maxHp = 3000; e.hp = 1500; }
    for(const e of S.enemies) if(!e.dead && e.elk === 'egg' && e.maxHp < 100){ e.maxHp = e.hp = 100; }
    seen.push(S.enemies.filter(e => !e.dead && e.intent).map(e => (e.elk || e.key) + ':' + (e.intent.elx || e.intent.name || '')).join(','));
    if(o.each) await o.each(i);
    await R.endTurn();
    if(cond && cond()) break;
  }
  return seen;
};
"""
# Neue Achievements 13.12. (Nr. 111-119): je ein Kampftest, Positiv- und Gegenprobe. Aufruf: GAME=/tmp/achnew/g.html python3 tests/ach_new_t.py [id,id]
# (Kopf dieser Datei = Kopf von ach_real_b2.py: OV/STALL-Helfer)
PICK = "const pick = async (e, elx, max = 12) => { for(let i = 0; i < max; i++){ e.intentDone = false; rollIntent(e); if(e.intent && e.intent.elx === elx) return true; e.turn = (e.turn || 1) + 1; } return false; };"
EF = lambda id, f='x.elk === \'%s\' && !x.mirage': "await TT.eliteFight('%s'); const Q = S.enemies.find(x => x.elk === '%s' && !x.mirage); const F = ACH.f; " % (id, id)
SUM = lambda rx: "const minis = () => S.enemies.filter(o => !o.dead && o.minion && o.summoner === Q.id); "
async def main():
    only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    p, b, pg, errs = await rlaunch(); await pg.evaluate(OV); await pg.evaluate(STALL); res = {}
    K = ['knight']
    def T(id, js, exp, party=K): return (id, js, exp, party)
    BIG = "const big = e => { e.maxHp = 5000; e.hp = 5000; e.block = 0; e._big = 1; };"
    tests = [
     # Weed Out: Queen toedlich, solange ein Sprout lebt -> nein; erst Sprouts, dann Queen -> ja; ohne je Sprouts -> ja (woertlich)
     T('el_weed', EF('bloodbloom') + "const s = await R.stall(() => S.enemies.some(o => !o.dead && o.minion && /sprout/i.test(o.key)), 10); const sp = S.enemies.filter(o => !o.dead && o.minion); const names = sp.map(o => o.key); Q.hp = 2; await R.kill(Q); return {s: s.length, names, qdead:Q.dead, xp:JSON.stringify(F.xp)};", False),
     T('el_weed', EF('bloodbloom') + "const s = await R.stall(() => S.enemies.some(o => !o.dead && o.minion && /sprout/i.test(o.key)), 10); for(const o of S.enemies.filter(o => !o.dead && o.minion)){ await R.kill(o); } const left = S.enemies.filter(o => !o.dead && o.minion).length; Q.hp = 2; await R.kill(Q); return {left, qdead:Q.dead, xp:JSON.stringify(F.xp)};", True),
     T('el_stake', EF('vampirelord') + "const s = await R.stall(() => S.enemies.some(o => !o.dead && o.minion && /nightbat/i.test(o.key)), 10); const names = S.enemies.filter(o => !o.dead && o.minion).map(o => o.key + '/' + o.name); Q.hp = 2; await R.kill(Q); return {names, qdead:Q.dead, xp:JSON.stringify(F.xp)};", False),
     T('el_stake', EF('vampirelord') + "const s = await R.stall(() => S.enemies.some(o => !o.dead && o.minion && /nightbat/i.test(o.key)), 10); for(const o of S.enemies.filter(o => !o.dead && o.minion)){ await R.kill(o); } const left = S.enemies.filter(o => !o.dead && o.minion).length; Q.hp = 2; await R.kill(Q); return {left, qdead:Q.dead, xp:JSON.stringify(F.xp)};", True),
     # Touche: Konterschaden mit HP-Verlust -> nein; Konter komplett geblockt -> ja; nie getroffen waehrend intangible -> ja
     T('el_touche', EF('phantomduel') + "const s = await R.stall(() => Q.status && Q.status.intangible, 6); const intang = !!(Q.status && Q.status.intangible); const h = TT.hero(); h.hp = h.maxHp = 500; h.block = 0; const hp0 = h.hp; const c = newCard('heavystrike'); h.hand.push(c); h.energy = 6; Q.hp = Q.maxHp = 3000; dispatch({t:'play', h:h.id, card:c.id, target:Q.id}); await TT.idle(); const lost = hp0 - h.hp; const dd = F.duelDmg; for(const x of S.enemies) if(!x.dead && x !== Q){ } Q.hp = 2; Q.block = 0; if(Q.status) delete Q.status.intangible; await R.hit(Q); return {intang, lost, dd, qdead:Q.dead};", False),
     T('el_touche', EF('phantomduel') + "const s = await R.stall(() => Q.status && Q.status.intangible, 6); const intang = !!(Q.status && Q.status.intangible); const h = TT.hero(); h.hp = h.maxHp = 500; h.block = 400; const hp0 = h.hp; const c = newCard('heavystrike'); h.hand.push(c); h.energy = 6; Q.hp = Q.maxHp = 3000; dispatch({t:'play', h:h.id, card:c.id, target:Q.id}); await TT.idle(); const lost = hp0 - h.hp; const eg = Object.keys((Q.elv && Q.elv.cnt) || {}).length; const dd = F.duelDmg; Q.hp = 2; Q.block = 0; if(Q.status) delete Q.status.intangible; await R.hit(Q); return {intang, lost, eg, dd, qdead:Q.dead};", True),
     T('el_touche', EF('phantomduel') + "Q.hp = 2; Q.block = 0; await R.hit(Q); return {qdead:Q.dead};", True),
     # Hands Off: >10 Thorns-Schaden -> nein, <=10 -> ja
     T('el_hands', EF('cactuswarlord') + "const h = TT.hero(); h.hp = h.maxHp = 900; Q.hp = Q.maxHp = 4000; let n = 0; for(let i = 0; i < 14 && (F.thornTaken | 0) <= 10; i++){ h.block = 0; await R.hit(Q); n++; } const tk = F.thornTaken; Q.hp = 2; Q.block = 0; await R.hit(Q); return {n, tk, tkEnd:F.thornTaken, qdead:Q.dead};", False),
     T('el_hands', EF('cactuswarlord') + "const h = TT.hero(); h.hp = h.maxHp = 900; Q.hp = 2; Q.block = 0; await R.hit(Q); return {tk:F.thornTaken, qdead:Q.dead};", True),
     # Seeing Clearly: dreimal nach Shimmer die echte zuerst -> ja; nur zweimal -> nein; eine Illusion zuerst zaehlt nicht
     T('el_seeing', EF('miragedjinn') + PICK + "const hits = []; for(let i = 0; i < 3; i++){ await pick(Q, 'shimmer'); await TT.act(Q); const real = S.enemies.find(x => x.elk === 'miragedjinn' && !x.mirage && !x.dead); real.hp = real.maxHp = 900; await R.hit(real); hits.push(F.mirHits); } return {hits, got:TT.got('el_seeing')};", True),
     T('el_seeing', EF('miragedjinn') + PICK + "const hits = []; for(let i = 0; i < 2; i++){ await pick(Q, 'shimmer'); await TT.act(Q); const real = S.enemies.find(x => x.elk === 'miragedjinn' && !x.mirage && !x.dead); real.hp = real.maxHp = 900; await R.hit(real); hits.push(F.mirHits); } await pick(Q, 'shimmer'); await TT.act(Q); const mir = S.enemies.find(x => x.mirage && !x.dead); await R.hit(mir); hits.push(F.mirHits + '/' + F.mirFail); return {hits, got:TT.got('el_seeing')};", False),
     # Poached: vier Poacher ohne Heldenfall -> ja; mit Heldenfall -> nein (2 Helden)
     T('el_poachers', "S.phase = 'map'; S.room = 4; S.biome = 'forest'; await ev2Fight({ev:'rob', list:POACHERS.map(bt => ({bt})), special:null}); await TT.idle(); const n = S.enemies.length; await R.killAll(); return {n, ph:S.phase, falls:achFalls()};", True),
     T('el_poachers', "S.phase = 'map'; S.room = 4; S.biome = 'forest'; await ev2Fight({ev:'rob', list:POACHERS.map(bt => ({bt})), special:null}); await TT.idle(); const n = S.enemies.length; const h2 = heroList()[1]; await R.fall(h2); await R.killAll(); return {n, ph:S.phase, falls:achFalls(), dead:h2.dead};", False, ['knight', 'mage']),
     T('el_poachers', "S.phase = 'map'; S.room = 4; S.biome = 'forest'; await ev2Fight({ev:'stagfree', list:[{bt:'poachbrute'}, {bt:'poacharcher'}, {bt:'poachknife'}], special:null}); await TT.idle(); await R.killAll(); return {ph:S.phase};", False),
     # Bear Hug: Baer stirbt mit aktivem Taunt -> ja; ohne -> nein
     T('el_bear', "S.phase = 'map'; S.room = 4; S.biome = 'forest'; await ev2Fight({ev:'hunt', spirit:'bear', list:[{t:'bear'}], special:null}); await TT.idle(); const B = S.enemies.find(x => x.key === 'b_spiritbear'); B.maxHp = B.hp = 900; let nm = null; for(let t = 0; t < 4 && nm !== 'Stand Your Ground'; t++){ B.turn = t; B.intentDone = false; rollIntent(B); nm = B.intent && B.intent.name; } await TT.act(B); const tn = B.status && B.status.etaunt; B.hp = 2; B.block = 0; await R.hit(B); return {nm, tn, dead:B.dead};", True),
     T('el_bear', "S.phase = 'map'; S.room = 4; S.biome = 'forest'; await ev2Fight({ev:'hunt', spirit:'bear', list:[{t:'bear'}], special:null}); await TT.idle(); const B = S.enemies.find(x => x.key === 'b_spiritbear'); B.hp = 2; B.block = 0; await R.hit(B); return {tn:B.status && B.status.etaunt, dead:B.dead};", False),
     # Perfect Balance
     T('gen_balance', "const h = TT.hero(); const c = h.deck.find(x => x.gems && x.gems.length < 6 && !canSocket(x, {id:0, type:'resonancegem', tier:6})) || h.deck[0]; const g = {id:uid++, type:'resonancegem', tier:6}; h.gems.push(g); dispatch({t:'socket', h:h.id, card:c.id, gem:g.id}); await TT.idle(); return {sock:c.gems.some(x => x.id === g.id)};", True),
     T('gen_balance', "const h = TT.hero(); const g = {id:uid++, type:'resonancegem', tier:5}; const g2 = {id:uid++, type:'bolstergem', tier:6}; const c = h.deck.find(x => !canSocket(x, g)); const c2 = h.deck.find(x => x !== c && !canSocket(x, g2)); h.gems.push(g, g2); dispatch({t:'socket', h:h.id, card:c.id, gem:g.id}); await TT.idle(); dispatch({t:'socket', h:h.id, card:c2.id, gem:g2.id}); await TT.idle(); return {s1:c.gems.some(x => x.id === g.id), s2:c2.gems.some(x => x.id === g2.id)};", False),
     # Flurry of Blows: 10 Treffer mit einer Karte -> ja; 9 -> nein; 5+5 in zwei Karten -> nein
     T('gen_flurry', "CARDS.tmpf = {...CARDS.twin, name:'Tmp', hits:9, dmg:1}; const h = TT.hero(); const E0 = S.enemies.find(x => !x.dead); E0.maxHp = E0.hp = 5000; E0.block = 0; await R.play(h, 'tmpf', E0); const n9 = ACHX.ch[h.id].n; CARDS.tmpf.hits = 5; await R.play(h, 'tmpf', E0); await R.play(h, 'tmpf', E0); return {n9, n5:ACHX.ch[h.id].n};", False),
     T('gen_flurry', "CARDS.tmpf = {...CARDS.twin, name:'Tmp', hits:10, dmg:1}; const h = TT.hero(); const E0 = S.enemies.find(x => !x.dead); E0.maxHp = E0.hp = 5000; E0.block = 0; await R.play(h, 'tmpf', E0); return {n:ACHX.ch[h.id].n};", True),
    ]
    PRE = {'el_weed':'', }
    for k, (id, js, exp, party) in enumerate(tests):
        if only and id not in only: continue
        pre = "" if id.startswith('el_') and id not in ('el_poachers', 'el_bear') or id == 'el_poachers' and False else ""
        if id in ('gen_balance', 'gen_flurry'): js = "await R.room('normal', {biome:'forest'}); " + js if id == 'gen_flurry' else js
        r = await scen(pg, party, {}, js, 220); g = await pg.evaluate("(id) => TT.got(id)", id)
        ok = (g == exp)
        print('OK  ' if ok else 'FAIL', id, 'exp=', exp, 'got=', g, str(r)[:380], flush=True); res[k] = {'id':id, 'got':g, 'ok':ok, 'r':str(r)[:380]}
    print('errors:', errs[:5]); json.dump(res, open('/tmp/achnew/res.json', 'w'), indent=1)
    await b.close(); await p.stop()
asyncio.run(main())
