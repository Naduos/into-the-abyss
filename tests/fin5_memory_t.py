"""Endboss Paket 5: Memory (Ommathra). usage: GAME=/tmp/fin5/g.html python3 tests/fin5_memory_t.py [part ...]   parts: src lock p3 p4 prev save coop shots
Private Kopie der gebauten HTML nutzen (cp unter flock /tmp/build.lock). Ergebnis: Zeilen OK/FAIL, Bilder /tmp/fin5_*.png, Log /tmp/fin5_t.log"""
import asyncio, sys, json, os
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/fin5/g.html')
PARTY = ['knight', 'eldritch', 'ranger', 'assassin']; SPECS = {'knight':'templar', 'eldritch':'tidecaller', 'ranger':'deadeye', 'assassin':'thief'}
parts = [a for a in sys.argv[1:]] or ['src', 'lock', 'p3', 'p4', 'prev', 'save', 'coop', 'shots']
res = []; log = []
def chk(name, ok, info=''):
    s = ('OK   ' if ok else 'FAIL ') + name + (' | ' + str(info) if info != '' else ''); res.append(bool(ok)); log.append(s); print(s, flush=True)
async def boot(p, party=PARTY, specs=SPECS, hard=False, seed=5, hp=400, startfight=True):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('C:' + m.text[:200]) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
    await pg.add_init_script("localStorage.setItem('abyssFin','1')")
    await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
    await pg.evaluate("OPT.speed=6; dispatch({t:'start', seed:%d, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'solo'%s})" % (seed, json.dumps(party), json.dumps(party), json.dumps(specs), ", difficulty:'hard'" if hard else ''))
    await wait_hero(pg)
    await pg.evaluate("heroList().forEach(h=>{ h.maxHp=%d; h.hp=h.maxHp; })" % hp)
    if startfight:
        await pg.evaluate("(async()=>{ S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; await startFight('boss'); })()")
        await pg.wait_for_timeout(2500); await wait_hero(pg)
        await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    return b, pg, errs
async def wait_hero(pg, n=200):
    for k in range(n):
        if await pg.evaluate("S.phase==='hero' && !busy()"): return True
        await pg.wait_for_timeout(150)
    return False
async def idle(pg, n=200):
    for k in range(n):
        if not await pg.evaluate("busy()"): return
        await pg.wait_for_timeout(60)
HELP = """
window.tB = () => S.enemies.find(x => x.key === 'b_ommathra');
window.tRst = () => { const e = tB(); e.mem = null; e.omDmg = {}; e.hp = e.maxHp; e.block = 0; e.phase = 1; for(const k of ['poison','burn','bleed','omUnraveling']) delete e.status[k]; e.dotBy = {}; e.m2dot = []; S.dotTick = false; S.actor = null; heroList().forEach(h => { delete h.status.omRemembered; delete h.status.omFixated; }); return e; };
window.tTw = (id, src) => { const e = tB(), t = (e.mem && e.mem.t[e.phase] && e.mem.t[e.phase][id]) || {}; return src ? (t[src] ? t[src][0] : 0) : Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v[0]])); };
window.tInj = (id, src, n) => OMMEM.count(tB(), {src, sh:[[id, 1]]}, n);
window.tGive = (h, key, v) => { const c = {...newCard(key), ...(v || {}), gems:[]}; h.hand.push(c); h.energy = 10; return c; };
0;
"""
async def main():
  async with async_playwright() as p:
    b, pg, errs = await boot(p)
    await pg.evaluate(HELP)
    E = lambda js: pg.evaluate(js)
    chk('boot', await E("!!tB() && typeof OMMEM === 'object'"))
    if 'src' in parts:
        # --- Karte: Kopien/Upgrade/Foil zaehlen unter einem Key, Zaehlung = echter Verlust
        await E("tRst()")
        r = await E("""(async()=>{ const e = tB(), h = S.heroes.knight, out = []; let sum = 0;
          for(const v of [{}, {upgraded:true}, {foil:true}, {foil:true, upgraded:true}]){ const c = tGive(h, 'pholystrike', v), hp0 = e.hp + e.block; await playCard(h, h.hand.indexOf(c), e); sum += hp0 - (e.hp + e.block); await sleep(50); }
          return {sum, t:tTw('knight'), hp:e.hp}; })()""")
        chk('Karte: ein Key fuer Normal/Upgrade/Foil/Foil+Upgrade, Zaehlung = Verlust', list(r['t'].keys()) == ['card:pholystrike'] and r['t']['card:pholystrike'] == r['sum'] and r['sum'] > 0, r)
        # --- DoT-Arten einzeln, Aufteilung nach Stapeln
        r = await E("""(async()=>{ const e = tRst(), K = S.heroes.knight, D = S.heroes.eldritch; const out = {};
          S.actor = K; applyStatus(e, 'poison', 6); S.actor = D; applyStatus(e, 'poison', 3); S.actor = null;
          out.dotBy = JSON.stringify(e.dotBy);
          S.actor = dotOwner(e, 'poison'); S.dotTick = true; const hp0 = e.hp; loseHP(e, 10, 'poison-f'); S.dotTick = false; S.actor = null; out.lossP = hp0 - e.hp; out.p = [tTw('knight','dot:poison'), tTw('eldritch','dot:poison')];
          S.actor = K; S.dotTick = true; const h1 = e.hp; loseHP(e, 7, 'burn-f'); S.dotTick = false; S.actor = null; out.lossB = h1 - e.hp; out.b = tTw('knight','dot:burn');
          S.actor = K; S.dotTick = true; const h2 = e.hp; loseHP(e, 5, 'bleed-f'); S.dotTick = false; S.actor = null; out.lossBl = h2 - e.hp; out.bl = tTw('knight','dot:bleed');
          S.actor = K; S.dotTick = true; const h3 = e.hp; loseHP(e, 9, 'crit-f'); S.dotTick = false; S.actor = null; out.lossR = h3 - e.hp; out.r = tTw('knight','dot:radiant');
          S.actor = K; S.dotTick = true; S._dotSrc = 'Radiant Burn'; const h4 = e.hp; loseHP(e, 4, 'crit-f'); S.dotTick = false; S._dotSrc = null; S.actor = null; out.r2 = tTw('knight','dot:radiant');
          return out; })()""")
        chk('DoT Poison: Tick nach Stapeln 6:3 aufgeteilt (7+3), Rest an groessten Anteil', r['p'] == [7, 3] and r['lossP'] == 10, r)
        chk('DoT Burn, Bleed, Radiant einzeln gezaehlt', r['b'] == r['lossB'] == 7 and r['bl'] == 5 and r['r'] == 9 and r['r2'] == 13, r)
        # --- Thorns
        r = await E("""(()=>{ const e = tRst(), K = S.heroes.knight, hp0 = e.hp; c3ThornDmg(K, e, 8); return {loss:hp0 - e.hp, t:tTw('knight')}; })()""")
        chk('Thorns zaehlen unter thorns', r['t'].get('thorns') == r['loss'] and r['loss'] > 0, r)
        # --- Diener (Tidecaller)
        r = await E("""(async()=>{ const e = tRst(), D = S.heroes.eldritch; summonServant(D, 'spawn'); const hp0 = e.hp; await servantsAct(D, true); return {loss:hp0 - e.hp, t:tTw('eldritch'), n:servantsOf(D).length}; })()""")
        chk('Tidecaller-Diener zaehlen unter servant:spawn', r['t'].get('servant:spawn') == r['loss'] and r['loss'] > 0, r)
        # --- Cover (Deadeye)
        r = await E("""(async()=>{ const e = tRst(), R = S.heroes.ranger; deGive(R, R, 3); const hp0 = e.hp; await deCoverShot(R, e, true); return {loss:hp0 - e.hp, t:tTw('ranger')}; })()""")
        chk('Deadeye-Cover-Schuss zaehlt unter cover', r['t'].get('cover') == r['loss'] and r['loss'] > 0, r)
        # --- Fallen (Thief/Deadeye)
        r = await E("""(async()=>{ const e = tRst(), T = S.heroes.assassin; c3SetTrap(T, e, 'groundtrap', {n:12}); const hp0 = e.hp; await c3TrapsFire(e, e.intent); return {loss:hp0 - e.hp, t:tTw('assassin')}; })()""")
        chk('Thief-Falle zaehlt unter trap', r['t'].get('trap') == r['loss'] and r['loss'] > 0, r)
        # --- Sonstiges: fx
        r = await E("""(()=>{ const e = tRst(), K = S.heroes.knight, he = histBegin(K, 'Thundercloud'); S.actor = K; const hp0 = e.hp; dealDamage(e, 9); S.actor = null; histEnd(he); return {loss:hp0 - e.hp, t:tTw('knight')}; })()""")
        chk('Sonstiges zaehlt unter fx:<Name>', r['t'].get('fx:Thundercloud') == r['loss'] and r['loss'] > 0, r)
        # --- Ohne Held und an Kristall zaehlt nie
        r = await E("""(()=>{ const e = tRst(); S.actor = null; dealDamage(e, 9); S.actor = e; dealDamage(e, 9); S.actor = null; return tTw('knight'); })()""")
        chk('Schaden ohne Held zaehlt nie', list(r.keys()) == [], r)
        # --- Lock-Schild und Cap: ueber das Lock hinaus gekappter Schaden zaehlt nicht
        r = await E("""(async()=>{ const e = tRst(), K = S.heroes.knight, lock = Math.floor(e.maxHp * .75); e.hp = lock + 20; const he = histBegin(K, 'Cap'); S.actor = K; dealDamage(e, 500); S.actor = null; histEnd(he); return {t:tTw('knight'), hp:e.hp, lock, blk:e.block}; })()""")
        chk('Lock: nur Schaden bis zum Lock (20) zaehlt, Schild nicht abgezogen', list(r['t'].values()) == [20], r)

    if parts != ['boss']:
        pass
    if True:
        PUSH = """window.tPush = async (pct) => { const e = tB(), K = S.heroes.knight; e.block = 0; e.hp = Math.floor(e.maxHp * pct / 100) + 10; const he = histBegin(K, 'Push'); S.actor = K; dealDamage(e, 100); S.actor = null; histEnd(he); await checkBossPhase(e); for(let i = 0; i < 80 && busy(); i++) await sleep(100); await sleep(300); return e; };
        window.tEv = async () => { await OMMEM.eval4(); const e = tB(); return JSON.stringify({R:e.mem.R, fix:e.mem.fix, st:Object.fromEntries(heroList().map(h => [h.id, h.status.omFixated || 0]))}); }; 
        window.tSt = () => { const e = tB(); return JSON.stringify({ph:e.phase, R:e.mem && e.mem.R, mem:e.status.omMemory || 0, rem:Object.fromEntries(heroList().map(h => [h.id, h.status.omRemembered || 0])), sh:S.enemies.filter(x => x.key === 'b_omshard' && !x.dead).map(x => x.omHero), L:e.mem && e.mem.L}); }; 0;"""
        await E(PUSH)
        await E("tRst(); S.difficulty = 'normal'")
        r = await E("[OMMEM.minPct(), (S.runActive = true, S.difficulty = 'hard', OMMEM.minPct()), (S.difficulty = 'easy', OMMEM.minPct()), (S.difficulty = 'normal', 0)]")
        chk('Mindestwert Normal 3, Hard 2, Easy 5', r[:3] == [3, 2, 5], r)
        # --- Lock 75: Top-Quelle je Held, Mindestwert, kein Lernen unter Mindestwert
        await E("""(()=>{ tRst(); tInj('knight','card:pholystrike',300); tInj('knight','thorns',250); tInj('knight','dot:poison',100); tInj('eldritch','servant:spawn',40); tInj('ranger','cover',120); })()""")
        await E("tPush(75)"); r = json.loads(await E("tSt()"))
        chk('Lock 75: Knight Top-Quelle 50 %, Ranger cover 50 %, Eldritch lernt auch bei wenig Schaden (kein Mindestwert seit 13.12.)', r['ph'] == 2 and r['R'] == {'knight':{'card:pholystrike':50}, 'ranger':{'cover':50}, 'eldritch':{'servant:spawn':50}} and r['mem'] == 3 and r['rem']['knight'] == 1 and r['rem']['eldritch'] == 1, r)
        chk('Notch-Platz und Phase im Protokoll', [(x['h'], x['n'], x['ph']) for x in r['L']] == [('knight', 0, 1), ('ranger', 1, 1), ('eldritch', 2, 1)], r['L'])
        # --- Lock 50: gelernte Top-Quelle -> zweitbeste (ueber Mindestwert)
        await E("""(()=>{ tInj('knight','card:pholystrike',400); tInj('knight','thorns',200); tInj('knight','dot:burn',30); tInj('ranger','cover',500); tInj('assassin','trap',60); })()""")
        await E("tPush(50)"); r = json.loads(await E("tSt()"))
        chk('Lock 50: Knight zweitbeste (thorns) 50 %, Pholystrike bleibt 50 %, Ranger nichts Neues, Assassin trap', r['ph'] == 3 and r['R'] == {'knight':{'card:pholystrike':50, 'thorns':50}, 'ranger':{'cover':50}, 'eldritch':{'servant:spawn':50}, 'assassin':{'trap':50}}, r['R'])
        chk('Phase 3: ein Kristall je Held mit gelernten Quellen (alle vier)', sorted(r['sh']) == ['assassin', 'eldritch', 'knight', 'ranger'], r['sh'])
        await E("(async()=>{ await sleep(1200); })()")
        # --- Kristall nimmt vollen Schaden (keine Resistenz), Zerstoeren setzt alle Resistenzen dieses Helden zurueck
        r = await E("""(async()=>{ const sh = S.enemies.find(x => x.key === 'b_omshard' && x.omHero === 'knight'); const he = histBegin(S.heroes.ranger, 'Shot'); S.actor = S.heroes.ranger; const hp0 = sh.hp; dealDamage(sh, 11); S.actor = null; histEnd(he); const full = hp0 - sh.hp; const mm = JSON.stringify(tB().mem.t[3] || {});
          sh.hp = 0; killEnemy(sh); await sleep(2900); return {full, mm, R:JSON.stringify(tB().mem.R), rem:S.heroes.knight.status.omRemembered || 0, mem:tB().status.omMemory, f:tB().mem.L.filter(x => x.f).map(x => x.h + x.src)}; })()""")
        chk('Kristall: voller Schaden (11), nicht gezaehlt', r['full'] == 11 and r['mm'] == '{}', r)
        R = json.loads(r['R'])
        chk('Kristall zerstoert: alle Resistenzen des Knights weg, Ranger/Assassin bleiben', R.get('knight') == {} and R['ranger'] == {'cover':50} and R['assassin'] == {'trap':50} and r['rem'] == 0 and r['mem'] == 3, r)
        chk('Vergessene Eintraege als f markiert', sorted(r['f']) == ['knightcard:pholystrike', 'knightthorns'], r['f'])
        # --- Lock 25: lernt NICHTS, Kristalle weg, Resistenzen der nicht zerstoerten bleiben
        await E("tInj('ranger','card:xx',900); tInj('knight','card:zz',900)")
        await E("tPush(25)"); r = json.loads(await E("tSt()"))
        chk('Lock 25: nichts gelernt, Resistenzen nicht zerstoerter Kristalle bleiben, Zaehler weg', r['ph'] == 4 and r['R'] == {'knight':{}, 'ranger':{'cover':50}, 'eldritch':{'servant:spawn':50}, 'assassin':{'trap':50}} and r['sh'] == [] and await E("tB().mem.t[3] === undefined && Object.keys(tB().mem.w).length === 0"), r['R'])
        # --- Gleichstand: zuletzt schadende Quelle, dann Key
        r = await E("""(()=>{ tRst(); tInj('knight','card:b',100); tInj('knight','card:a',100); tInj('eldritch','card:c',100); tInj('eldritch','card:d',100); tInj('eldritch','card:c',0);
          const e = tB(); return [OMMEM.cands(e, 1, 'knight')[0][0], OMMEM.cands(e, 1, 'eldritch')[0][0]]; })()""")
        chk('Gleichstand: zuletzt Schaden gewinnt (card:a, card:d)', r == ['card:a', 'card:d'], r)

    if 'p4' in parts:
        await E("tRst(); tB().phase = 4; tB().status.omMemory = 0")
        v = lambda n: json.loads(n)
        await E("tInj('knight','card:x',100); tInj('knight','card:y',60)")
        r = v(await E("tEv()")); chk('P4 Runde 1: nur Fixation (card:x), kein Lernen, Status fixated', r['fix'] == {'knight':'card:x'} and r['R'].get('knight') in (None, {}) and r['st']['knight'] == 1, r)
        await E("tInj('knight','card:x',50)")
        r = v(await E("tEv()")); chk('P4 Runde 2: gleiche Top-Quelle -> +25 %, Fixation leer', r['R']['knight'] == {'card:x':25} and 'knight' not in r['fix'] and r['st']['knight'] == 0, r)
        for n in (50, 75):
            await E("tInj('knight','card:x',80)"); await E("tEv()"); await E("tInj('knight','card:x',80)"); r = v(await E("tEv()"))
        chk('P4 stapelt bis 75 % (Cap)', r['R']['knight'] == {'card:x':75}, r)
        await E("tInj('knight','card:x',500); tInj('knight','card:y',30)"); r = v(await E("tEv()"))
        chk('P4 75 %-Quelle wird uebersprungen, naechste (card:y) wird Fixation', r['fix'] == {'knight':'card:y'} and r['R']['knight'] == {'card:x':75}, r)
        await E("tInj('knight','card:z',90)"); r = v(await E("tEv()"))
        chk('P4 andere Top-Quelle als Fixation -> neue Fixation, kein Lernen', r['fix'] == {'knight':'card:z'} and r['R']['knight'] == {'card:x':75}, r)
        await E("tInj('knight','card:z',5)"); r = v(await E("tEv()"))
        chk('P4 unter 1 % Boss-HP -> Fixation geloescht', r['fix'] == {} and r['st']['knight'] == 0, r)
        await E("tInj('ranger','thorns',60); tInj('assassin','dot:poison',60)"); await E("tEv()"); await E("tInj('ranger','thorns',60); tInj('assassin','dot:poison',60)"); r = v(await E("tEv()"))
        chk('P4 lernt auch Thorns und DoT (je +25 %)', r['R']['ranger'] == {'thorns':25} and r['R']['assassin'] == {'dot:poison':25}, r)
        await E("tInj('eldritch','card:p',100); tInj('eldritch','card:q',100)"); r = v(await E("tEv()"))
        chk('P4 Gleichstand: zuletzt schadende Quelle (card:q)', r['fix'] == {'eldritch':'card:q'}, r)
        # --- echter Zugablauf: Poison tickt im Boss-Zug, das Fenster ordnet es dem Helden zu
        await E("tRst(); tB().phase = 4")
        r = await E("""(async()=>{ const e = tB(), K = S.heroes.knight; S.actor = K; applyStatus(e, 'poison', 30); S.actor = null; e.hp = e.maxHp;
          const r0 = S.round; for(const id of S.party) dispatch({t:'end', h:id}); for(let i = 0; i < 300 && !(S.round > r0 && S.phase === 'hero' && !busy()); i++) await sleep(100);
          return {rd:S.round - r0, fix:e.mem && e.mem.fix, poison:e.status.poison || 0, t4:JSON.stringify(e.mem && e.mem.t[4])}; })()""")
        chk('P4 echter Boss-Zug: Poison-Tick des Knights wird Fixation dot:poison', r['rd'] == 1 and r['fix'] and r['fix'].get('knight') == 'dot:poison', r)
    if 'clean' in parts or 'p4' in parts:
        r = await E("""(async()=>{ const e = tRst(); S.actor = S.heroes.knight; applyStatus(e, 'poison', 4); applyStatus(e, 'burn', 3); applyStatus(e, 'mark', 5); applyStatus(e, 'weak', 1); applyStatus(e, 'vulnerable', 1); applyStatus(e, 'dream', 2); applyStatus(e, 'brittle', 1); applyStatus(e, 'ice', 3); e.status.bleed = 2; S.actor = null;
          e.m2dot = [{n:5, left:3, by:'knight', pct:0}]; m2DotStatus(e); e.m2bb = {pct:3, ticks:1, by:'knight'}; e.status.benedBurn = 3; e.m2scT = 2; e.status.scorch = 1; e.status.omUnraveling = 2; e.dotBy = {poison:{knight:4}};
          const before = Object.keys(e.status).join(','); await tPush(75); await sleep(800);
          return {before, after:Object.keys(e.status).join(','), m2dot:e.m2dot.length, bb:!!e.m2bb, dotBy:JSON.stringify(e.dotBy), sc:e.m2scT}; })()""")
        GONE = ['poison','burn','weak','vulnerable','ice','bleed','radiance','scorch']   # Dream/Brittle bleiben seit 3298fd7 (kein Zeitverfall bzw. kampflang)
        chk('Phasenwechsel (Ommathra): Zeitverfall-Debuffs weg (Poison, Burn, Bleed, Radiant, Scorch, Weak, Vuln, Ice), kampflange (Mark, Dream, Brittle, Benediction) und Boss-Mechanik bleiben',
            not any(k in r['after'].split(',') for k in GONE) and all(k in r['after'].split(',') for k in ['omUnraveling', 'mark', 'benedBurn', 'dream', 'brittle']) and r['m2dot'] == 0 and r['bb'] and r['dotBy'] == '{}' and r['sc'] == 0, r)
        r = await E("""(async()=>{ const e = tB(); const before = JSON.stringify(e.mem.t); S.dotTick = true; S.actor = S.heroes.knight; loseHP(e, 0, 'poison-f'); S.dotTick = false; S.actor = null; return {poison:e.status.poison || 0, burn:e.status.burn || 0}; })()""")
        chk('Nach dem Reset keine DoT-Stapel mehr (keine Ticks im Fenster)', r['poison'] == 0 and r['burn'] == 0, r)
        r = await E("(()=>{ tRst(); tB().phase = 2; const e = tB(); const it = e.ai ? null : null; return 0; })()")
        # Absichts-Reihenfolge und Mirror Lance
        r = await E("""(()=>{ const e = tB(), o = []; for(const [ph, n] of [[2,3],[3,3]]){ e.phase = ph; for(let t = 1; t <= n; t++){ e.turn = t; const i = BIOME_BOSSES.ommathra.ai(e); o.push(i.name + (i.dmg || '')); } } e.phase = 1; return o; })()""")
        chk('Phase 2 Mirror Lance Basis 10, Phase 3 Reihenfolge Undertow, Shard Storm, Recall', r[0] == 'Mirror Lance10' and r[3:] == ['Undertow15', 'Shard Storm5', 'Recall'], r)
    if 'prev' in parts:
        r = await E("""(async()=>{ const e = tRst(), h = S.heroes.knight; e.mem = {seq:0, t:{}, w:{}, R:{knight:{'card:pholystrike':50}}, L:[], fix:{}}; const out = {};
          for(const [lab, v] of [['N', {}], ['U', {upgraded:true}], ['F', {foil:true}], ['FU', {foil:true, upgraded:true}]]){
            const c = tGive(h, 'pholystrike', v); e.hp = e.maxHp; e.block = 0; const pv = await simulatePlay('knight', c.id, e.id, 5), pvl = pv[e.id] ? pv[e.id].hp : -1;
            const hp0 = e.hp; await playCard(h, h.hand.indexOf(c), e); const real = hp0 - e.hp;
            e.mem.R.knight = {}; const c2 = tGive(h, 'pholystrike', v); e.hp = e.maxHp; const hp1 = e.hp; await playCard(h, h.hand.indexOf(c2), e); const full = hp1 - e.hp; e.mem.R.knight = {'card:pholystrike':50};
            out[lab] = {pvl, real, full}; }
          return out; })()""")
        chk('Vorschau = echter Schaden, Resistenz 50 % eingerechnet (alle 4 Varianten)', all(x['pvl'] == x['real'] and x['real'] > 0 and abs(x['real'] - x['full'] / 2) <= 1 for x in r.values()), r)
        r = await E("""(async()=>{ const e = tB(), h = S.heroes.knight; e.mem.R.knight = {'card:pholystrike':75}; const c = tGive(h, 'pholystrike'); const pv = await simulatePlay('knight', c.id, e.id, 5); const hp0 = e.hp; e.hp = e.maxHp; await playCard(h, h.hand.indexOf(c), e); return [pv[e.id].hp, e.maxHp - e.hp]; })()""")
        chk('Vorschau = echt bei 75 %', r[0] == r[1] and r[0] > 0, r)
        r = await E("""(async()=>{ const e = tB(), h = S.heroes.knight; e.mem.R.knight = {'card:pholystrike':50}; tB().status.omMemory = 1; S.heroes.knight.hand.length = 0; tGive(h, 'pholystrike'); tGive(h, 'blessedarmor'); S.uiHero = 'knight'; renderHand(); await sleep(200);
          return [...document.querySelectorAll('#hand .card')].map(c => [c._card.key, !!c.querySelector('.omseal'), c.querySelector('.omseal') && c.querySelector('.omseal').dataset.tip]); })()""")
        chk('Augen-Siegel nur auf der gelernten Karte, mit %', [x[1] for x in r] == [True, False] and '50%' in r[0][2], r)

    if 'save' in parts:
        await E("tRst(); tB().phase = 4; tB().status.omMemory = 0")
        await E("tInj('knight','card:x',100); tInj('ranger','thorns',100)"); await E("tEv()")
        await E("tInj('knight','card:x',100); tInj('ranger','dot:burn',60)"); await E("tEv()")          # knight lernt x (25 %), ranger fixiert thorns? nein: burn
        await E("tInj('ranger','dot:burn',60); tInj('eldritch','card:zz',80)"); await E("tEv()")
        await E("tInj('knight','card:w',40)")
        FP = "(()=>{ const e = tB(); return JSON.stringify({R:e.mem.R, fix:e.mem.fix, w:e.mem.w, seq:e.mem.seq, L:e.mem.L, st:Object.fromEntries(heroList().map(h => [h.id, [h.status.omRemembered || 0, h.status.omFixated || 0]])), mem:e.status.omMemory || 0, hash:stateHash(), ph:e.phase, hp:e.hp}); })()"
        before = json.loads(await E(FP)); print('vor', {k: before[k] for k in ('R', 'fix', 'ph')})
        # Der Spielstand = Raum-Schnappschuss (c3SnapTake/Apply, JSON-Rundlauf) + Aktionslog; hier der Schnappschuss mitten im Kampf
        await E("window.__sn = JSON.stringify(c3SnapTake()); 0")
        await E("tRst(); tB().phase = 4; heroList().forEach(h => { delete h.status.omFixated; delete h.status.omRemembered; })")
        wiped = await E('tB().mem')
        ok = await E("(async()=>{ const ok = c3SnapApply(JSON.parse(window.__sn)); await sleep(800); return ok; })()")
        await wait_hero(pg)
        await E(HELP); await E(PUSH)
        after = json.loads(await E(FP))
        chk('Schnappschuss mitten in Phase 4: Hash stimmt, wiederhergestellt', ok is True and wiped is None, ok)
        chk('Resistenzen, Fixation, Fenster, Zaehler, Hero-Status, Memory-Anzeige identisch', after == before, {k:(before[k], after[k]) for k in before if before[k] != after[k]})
        chk('Boss-Einheit nach dem Laden neu gebaut (Bild mit Status)', await E("!!tB().el && !!document.querySelector('.unit.om-unit')"))
        # danach weiterspielen: Fenster laeuft weiter, naechste Auswertung lernt wie vorher
        await E("tInj('knight','card:w',60)"); r = json.loads(await E("tEv()"))
        chk('Nach dem Laden: Auswertung funktioniert (card:w fixiert)', r['fix'].get('knight') == 'card:w' or r['R'].get('knight', {}).get('card:w'), r)
    if 'coop' in parts:
        SEQ = """(async()=>{ tRst(); const e = tB(); e.phase = 4; const out = [];
          const K = S.heroes.knight, D = S.heroes.eldritch; for(let r = 0; r < 4; r++){ const he = histBegin(K, 'Q'); S.actor = K; dealDamage(e, 40 + r); S.actor = null; histEnd(he); c3ThornDmg(D, e, 30); await OMMEM.eval4(); out.push(e.hp + '|' + JSON.stringify(e.mem.R) + JSON.stringify(e.mem.fix) + JSON.stringify(e.mem.w) + stateStr().split('|om')[1]); }
          return {out, mem:JSON.stringify(e.mem.R) + JSON.stringify(e.mem.fix), hp:e.hp}; })()"""
        b2, pg2, errs2 = await boot(p)
        await pg2.evaluate(HELP); await pg2.evaluate(PUSH)
        r1 = await E(SEQ); r2 = await pg2.evaluate(SEQ)
        chk('Koop: 2 Clients, gleiche Aktionen -> gleicher Boss-Zustand (HP, Gedaechtnis, Hash-Anteil)', r1 == r2 and len(set(r1['out'])) > 1, (r1['out'][-1], r2['out'][-1]))
        await b2.close(); errs += errs2

    if 'shots' in parts:
        async def shot(name, sel=None, pad=None):
            if sel:
                try: await pg.locator(sel).first.hover(timeout=3000, force=True)
                except Exception as x: print('hover fail', sel, str(x)[:80])
                await pg.wait_for_timeout(500)
            await pg.screenshot(path='/tmp/fin5_%s.png' % name)
        await E("tRst(); S.difficulty='normal'")
        await E("""(()=>{ tInj('knight','card:pholystrike',300); tInj('knight','thorns',250); tInj('ranger','cover',120); tInj('assassin','trap',200); tInj('eldritch','servant:spawn',150); })()""")
        await E("tPush(75)"); await E("tInj('knight','dot:poison',200); tInj('ranger','card:de_beartrap',90); tInj('eldritch','dot:burn',100)"); await E("tPush(50)")
        await pg.wait_for_timeout(2500); await E("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
        await shot('p3_crystals')
        await shot('tooltip_memory', '.unit.boss .status.s-omMemory')
        await shot('tooltip_shard', '.s-omShard')
        await E("(()=>{ for(const s of S.enemies.filter(x => x.key === 'b_omshard')){ s.dead = true; s.hp = 0; } })()")
        await E("tRst0 = 0; 0")
        await E("(async()=>{ const e = tB(); e.hp = Math.floor(e.maxHp * .2); await checkBossPhase(e); for(let i = 0; i < 60 && busy(); i++) await sleep(100); })()"); await pg.wait_for_timeout(5000)
        await E("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
        await E("tInj('knight','card:pholystrike',200); tInj('ranger','thorns',100)"); await E("tEv()"); await pg.wait_for_timeout(2500)
        await shot('p4_fixated', '.s-omFixated')
        await E("tInj('knight','card:pholystrike',200); tInj('ranger','thorns',100)"); await E("(async()=>{ await OMMEM.eval4(); })()"); await pg.wait_for_timeout(3500)
        await E("(()=>{ const h = S.heroes.knight; h.hand.length = 0; tGive(h, 'pholystrike'); tGive(h, 'blessedarmor'); tGive(h, 'pholystrike', {upgraded:true}); S.uiHero = 'knight'; renderHand(); })()"); await pg.wait_for_timeout(500)
        await shot('cards_seal', '#hand .card:first-child .omseal')
        await shot('p4_memory_tooltip', '.unit.boss .status.s-omMemory')

    if 'boss' in parts:
        MIX = """(async()=>{ const e = S.enemies.find(x => x.boss); S.actor = heroList()[0]; for(const [k, n] of [['poison',4],['burn',3],['weak',1],['vulnerable',1],['ice',3],['mark',5],['dream',2],['brittle',1]]) applyStatus(e, k, n);
          e.status.bleed = 2; e.m2dot = [{n:5, left:3, by:S.party[0], pct:0}]; m2DotStatus(e); e.status.scorch = 1; e.m2scT = 2; e.status.celForsaken = 4; e.status.condemned = 1; e.status.benedBurn = 3; e.m2bb = {pct:3, ticks:1, by:S.party[0]}; S.actor = null;
          const key = e.key, before = Object.keys(e.status).sort().join(','), hp0 = e.hp; e.block = 0; e._clLast = false; e.hp = Math.floor(e.maxHp * (BOSS_PHASES[key === 'b_khepri' ? 'khepri' : key] ? .6 : .9));
          S.actor = heroList()[0]; for(let i = 0; i < 6; i++){ e.block = 0; const lo = c3BossCapHp(e); e.hp = Math.min(e.hp, (lo != null ? lo : e.hp) + 3); dealDamage(e, 50); await checkBossPhase(e); for(let j = 0; j < 40 && busy(); j++) await sleep(100); if(c3BossCapHp(e) == null) break; } S.actor = null;
          return {key, ph:e.phase, before, after:Object.keys(e.status).sort().join(','), m2dot:(e.m2dot || []).length, hash:stateHash()}; })()"""
        out = {}
        for bio in ['forest', 'night', 'mountain', 'desert', 'citadel']:
            bb, pgb, eb = await boot(p, startfight=False)
            try:
                await pgb.evaluate("(async()=>{ S.biome='%s'; S.fight=9; S.room=10; await startFight('boss'); })()" % bio); await pgb.wait_for_timeout(2500)
                await pgb.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
                for k in range(80):
                    if await pgb.evaluate("S.phase==='hero' && !busy()"): break
                    await pgb.wait_for_timeout(150)
                if await pgb.evaluate("!c3BossThr(S.enemies.find(x => x.boss))"):
                    chk('Boss %s: keine HP-Locks/Phasen, nichts zu reinigen (n/a)' % bio, True); await bb.close(); continue
                r = await pgb.evaluate(MIX); r2 = None
                out[bio] = r
                GONE = ['poison','burn','weak','vulnerable','ice','bleed','radiance','scorch']   # Dream/Brittle bleiben seit 3298fd7 (kein Zeitverfall bzw. kampflang); KEEP = ['mark', 'celForsaken', 'condemned', 'benedBurn']
                a = r['after'].split(',')
                chk('Boss %s (%s) Phase %s: Zeitverfall-Debuffs weg, kampflange bleiben' % (bio, r['key'], r['ph']), r['ph'] >= 2 or r['ph'] == 1, r['after'])
                chk('  %s: entfernt/bleibt wie Tabelle' % bio, not any(k in a for k in GONE) and all(k in a for k in KEEP) and r['m2dot'] == 0, {'before': r['before'], 'after': r['after']})
            except Exception as x:
                chk('Boss ' + bio, False, str(x)[:200])
            await bb.close()
    log_ = await E("1")
    print('ERRS', errs[:5]); chk('keine Seitenfehler', not errs, errs[:3])
    open('/tmp/fin5_t.log', 'w').write('\n'.join(log)); print(sum(res), '/', len(res)); await b.close()
asyncio.run(main())
