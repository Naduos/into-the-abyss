# 31.12.: jede Talent-Reparatur einzeln, nur ueber echte Spielzuege (ONLY=<spec>)
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tlib import *
P = r"""const txt = c => { const e = makeCard(c, null, {}); return (e.el || e).textContent.replace(/\s+/g, ' ').trim(); };
const leer = () => { for(const u of [h, o]){ u.status = {}; u.block = 0; u.maxHp = 300; u.hp = 200; u.hand = []; u.deCovBy = {}; } S.rbImp = {}; }; const G = () => { leer(); return gegner(3000); }; """
async def alle(t):
    F = lambda s, n, name, js, a, b, **k: t.fall(s, n, name, P + js, a, b, **k)
    # Gladiator: Counterstrike gibt anderen 1 Block je 10
    GC = "const E = G(); h.block = %d; o.block = 0; for(const e of E){ e.intent = {name:'wartet'}; } await ende(); for(const u of [h, o]) u.block = 0; const g = h.status.gcounter || 0; const e2 = gegner(3000)[0]; await spiel(h, karte(h, 'gquickjab'), e2); const b1 = [h.block, o.block]; await spiel(h, karte(h, 'gquickjab'), e2); return [Math.floor(g / 10), ...b1, o.block];"
    for bl in (100, 40, 20): await F('gladiator', 'SCR', f'{bl} Block -> Counterstrike', GC % bl, None, lambda a, b: a[1:] == [0, 0, 0] and b[1] == 0 and b[2] == b[0] == b[3])
    # Deadeye: 40 % fuer alle, Tooltip, Glossar; Cover
    MK = "G(); const e = S.enemies.find(x => !x.dead); const r = []; for(const m of [30, 40, 60]){ e.hp = 3000; e.block = 0; e.status = {mark:m}; await spiel(o, karte(o, '%s'), e); r.push(3000 - e.hp); } e.status = {mark:60}; const tip = typeof STATUS.mark.tip === 'function' ? STATUS.mark.tip(60, e) : ''; const gl = GLOSS_STATUS.find(g => g[1] === 'Mark (Archer)')[2]; return [r, /max \\+40%%/.test(tip), /\\+40%%/.test(gl), /30/.test(tip + gl)];"
    await F('deadeye', 'MCR', 'Mitspieler: Marks 30/40/60, Tooltip und Glossar 40', MK % 'axecleave', None, lambda a, b: a[0][0] == a[0][1] == a[0][2] == b[0][0] < b[0][1] == b[0][2] and a[1:] == [False, False, True] and b[1:] == [True, True, False])
    await F('deadeye', 'MCR', 'eigener Angriff: Marks 30/40/60', "G(); const e = S.enemies.find(x => !x.dead), r = []; for(const m of [30, 40, 60]){ e.hp = 3000; e.status = {mark:m}; await spiel(h, karte(h, 'de_deadlyprec'), e); r.push(3000 - e.hp); } return r;", None, lambda a, b: a[0] == a[2] == b[0] < b[1] and abs(b[1] - a[1] * 1.4 / 1.3) <= 1)
    CV = "const E = G(); h.status.momentum = 3; const c = karte(h, '%s'), x = txt(c); await spiel(h, c, %s); return [h.status.deCover || 0, o.status.deCover || 0, x];"
    await F('deadeye', 'VC', 'Fire Discipline', CV % ('de_firedisc', 'null'), None, lambda a, b: [b[0] - a[0], b[1] - a[1]] == [1, 1] and a[2] != b[2])
    await F('deadeye', 'VC', 'Firing Line', "G(); const c = karte(h, 'de_firingline'), x = txt(c); await spiel(h, c, h); for(const e of S.enemies) e.intent = {name:'wartet'}; h.status.deCover = 0; await ende(); return [h.status.deCover || 0, o.status.deCover || 0, x];", None, lambda a, b: a[:2] == [5, 5] and b[:2] == [6, 6] and '6 Cover' in b[2])
    await F('deadeye', 'VC', 'Glancing Round Text und Wirkung', "const E = G(); h.critNext = 1; const c = karte(h, 'de_glancing'), x = txt(c), n = stats(c).ax.glCov; return [n, x];", None, lambda a, b: b[0] - a[0] == 1 and f"{b[0]} Cover" in b[1])
    # Plaguedoctor
    PV = "const E = G(); E[0].status.poison = 10; const sp = () => E.reduce((n, e) => n + (e.status.poison || 0), 0), sv = () => E.reduce((n, e) => n + (e.status.dbVir || 0), 0), p = sp(), v = sv(), c = karte(h, '%s'), x = txt(c); await spiel(h, c, E[0]); return [sp() - p, sv() - v, x];"
    for k, w in (('db2_lancet', [0, 1]), ('db2_septic', [0, 1]), ('toxiccut', [1, 0]), ('sf_g_feveredtithe', [0, 1])): await F('deathbringer', 'MCR', k, PV % k, None, lambda a, b, w=w: [b[0] - a[0], b[1] - a[1]] == w and a[2] != b[2])
    await F('deathbringer', 'MCR', 'Spreading Infection (Ziel und Nachbar)', PV % 'spreadinfect', None, lambda a, b: b[0] - a[0] == 2)
    # Elemental
    AR = "G(); const c = karte(h, '%s'), x = txt(c); await spiel(h, c, h); return [h.status.%s || 0, x];"
    await F('elemental', 'MCR', 'Fire Armor', AR % ('efirearmor', 'armBurn'), None, lambda a, b: b[0] - a[0] == 1 and a[1] != b[1]); await F('elemental', 'SCR', 'Frost Armor', AR % ('efrostarmor', 'armIce'), None, lambda a, b: b[0] - a[0] == 1 and a[1] != b[1])
    await F('elemental', 'MCR', 'Lightning: jede Zahl +1 im Text und Schaden', "const E = G(); const c = karte(h, 'sparkinit'), s = stats(c); await spiel(h, c, E[0]); return [s.dmgMin || s.dmg, s.dmgMax || s.dmg, 3000 - E[0].hp, txt({id:-5, key:'sparkinit', gems:[]}), txt(karte(h, 'sparkinit'))];", None, lambda a, b: b[0] - a[0] == 1 and b[1] - a[1] == 1 and b[2] - a[2] == (1 if True else 0) and a[4] != b[4])
    # Stormweaver
    AF = "const E = G(); const a = karte(h, 'sparkarrow'); const x = txt(a); karte(h, 'sparkarrow'); await spiel(h, karte(h, 'sw_arcflood'), E[0]); return [h.block, h.status.swCloud || 0, x, h.block + o.block];"
    K = await t.pg.evaluate("Object.keys(CARDS).find(k => CARDS[k].name === 'Arc Flood')"); AF = AF.replace('sw_arcflood', K)
    await F('stormweaver', 'VC', 'Arc Flood spielt 2 Spark Arrows', AF, None, lambda a, b: b[0] - a[0] == 2); await F('stormweaver', 'MCR', 'Arc Flood spielt 2 Spark Arrows, Text 2 Thundercloud', AF, None, lambda a, b: b[1] - a[1] == 2 and 'Gain 2 Thundercloud' in b[2] and 'Gain 1 Thundercloud' in a[2])
    SC = "const E = G(); h.hp = 100; for(const k of %s) await spiel(h, karte(h, k), E[0]); return h.block + o.block;"
    await F('stormweaver', 'SCR', 'jede 3. Karte, Spark Arrows zaehlen mit', SC % "['sparkarrow', 'sparkarrow', 'sparkarrow']", None, lambda a, b: b - a == 1)
    await F('stormweaver', 'SCR', 'Arc Flood mit 2 Spark Arrows = 3 Karten', AF, None, lambda a, b: b[3] - a[3] == 1)
    # Street Fighter
    await F('nightfighter', 'VC', 'Unpaid Tab: 2 Payback = 2 Block', "const E = G(); await spiel(h, karte(h, 'sf_gift_sn_off'), E[0]); return [h.block, h.status.payback || 0];", None, lambda a, b: b[1] == a[1] and b[0] - a[0] >= 2)
    await F('nightfighter', 'VC', 'Payback-Edelstein: 1 Block je Payback', "const E = G(); const k = cardPool(h.id, h.spec).find(k => { const s = stats({id:-3, key:k, gems:[]}); return CARDS[k].type === 'attack' && s.dmg > 0 && (s.hits || 1) > 1 && !s.consumePayback; }); await spiel(h, karte(h, k, {gems:[{type:'paybackgem', tier:5}]}), E[0]); return [h.block, h.status.payback || 0];", None, lambda a, b: a[1] > 0 and b[0] - a[0] == min(a[1], 99))
    # Runebinder
    RB = "G(); o.hand = []; const z = karte(o, 'axecleave'); const q = () => Object.values(S.rbImp || {}).map(m => m.amp ? m.amp.t + m.amp.v : '-').join(); const r = []; for(const k of %s){ if(k === '+'){ karte(o, 'axecleave'); continue; } await spiel(h, karte(h, k), o); r.push(q()); } return r;"
    await F('runebinder', 'MCR', 'Mirror Glyph kopiert den Bonus nicht doppelt', RB % "['rb_whettingglyph', '+', 'rb_mirrorglyph']", None, lambda a, b: len(set(b[-1].split(','))) == 1 and int(b[-1].split(',')[0][4:]) - int(a[-1].split(',')[0][4:]) == 1)
    await F('runebinder', 'MCR', 'Deep Etch, dann Masterpiece: Bonus bleibt', RB % "['rb_deepetch', 'rb_masterpiece']", None, lambda a, b: int(b[-1][4:]) - int(a[-1][4:]) == 1 and int(b[0][4:]) - int(a[0][4:]) == 1)
    # Thornwarden: auch er selbst
    TW = "const E = G(); await spiel(h, karte(h, '%s'), %s); return [h.hp - 200, o.hp - 200];"
    await F('templar', 'SCR', 'Shield of Faith auf sich', TW % ('shieldfaith', 'null'), None, lambda a, b: b[0] - a[0] == 1 and b[1] == a[1]); await F('templar', 'SCR', 'Protect the Weak auf Mitspieler', TW % ('protectweak', 'o'), None, lambda a, b: [b[0] - a[0], b[1] - a[1]] == [0, 1]); await F('templar', 'SCR', 'Shield of the Faithful: alle', TW % ('shieldfaithful', 'null'), None, lambda a, b: b[0] - a[0] >= 1 and b[1] - a[1] == 1)
    # Nightblade: Kill durch eigenen Bleed
    await F('assassin', 'VC', 'Kill durch eigenen Bleed heilt 5', "const E = G(); await spiel(h, karte(h, 'openwound'), E[0]); E[0].hp = 1; for(const e of S.enemies) if(!e.dead) e.intent = {name:'wartet'}; const v = h.hp; await ende(); return [E[0].dead, h.hp - v];", None, lambda a, b: a[0] and b[0] and b[1] - a[1] == 5)
    # Pop Idol
    await F('popidol', 'SCR', 'Runde 1: Spotlight-Verbuendeter 3 Block', "return [h.block, o.block];", [0, 0], [0, 3]); await F('popidol', 'SCR', 'Runde 2: nichts', "for(const e of S.enemies) e.intent = {name:'wartet'}; await ende(); return [h.block, o.block];", [0, 0], [0, 0])
    # Tidecaller Kartentext
    await F('tidecaller', 'VC', 'Guardian-Text und Block', "G(); const c = karte(h, 'summonguardian'), x = txt(c); h.status.depth = 10; await spiel(h, c); return [x, h.servants[0].blk];", None, lambda a, b: 'gain 6 Block' in a[0] and 'gain 8 Block' in b[0] and b[1] == 8)
    await F('tidecaller', 'SCR', 'Healer-Text und Heilung', "G(); const k = Object.keys(CARDS).find(k => CARDS[k].summon === 'healer'), c = karte(h, k), x = txt(c); h.status.depth = 10; await spiel(h, c); return [x, h.servants[0].atk];", None, lambda a, b: 'for 2' in a[0] and 'for 3' in b[0] and b[1] == 3)
    # Dreamweaver: Absicht
    await F('dreamweaver', 'SCR', 'Absicht zeigt 1 weniger ab 4 Dream', "const E = G(); E[0].intent = {name:'Hieb', atk:'normal', dmg:10, hits:3}; const z = () => { const d = document.createElement('div'); d.innerHTML = intentHTML(E[0]).html; return parseInt(d.querySelector('.atk').textContent); }; const a = z(); E[0].status.dream = 4; return [a, z()];", None, lambda a, b: a[0] == b[0] and b[1] == a[1] - 1)
    # Acolyte: Gaze zurueck
    await F('acolyte', 'SCR', 'Gaze: hin und zurueck je 5', "G(); h.corruption = 0; h.hp = 100; await spiel(h, karte(h, 'gazeabyss'), h); const b = h.hp - 100; for(const e of S.enemies) e.intent = {name:'wartet'}; h.sanity = 30; const v = h.hp; await ende(); return [b, h.hp - v, h.corruption];", None, lambda a, b: b[0] - a[0] == 5 and b[1] - a[1] == 5)
    # Drunk Master: Treffer von Mitspielern zaehlen
    await F('drunkmaster', 'MCR', 'von Mitspieler getroffen: +1', "const E = G(); for(const e of E) await spiel(o, karte(o, 'axecleave'), e); const vor = E.map(e => 3000 - e.hp > 0); for(const e of E) e.hp = 3000; const k = 'dmx_jab', c = karte(h, CARDS[k] ? k : 'drunkenfist'), n = stats(c).hits || 1; await spiel(h, c, E[0]); return [n, E.reduce((x, e) => x + 3000 - e.hp, 0), vor, E.map(e => 3000 - e.hp)];", None, lambda a, b: any(a[2]) and a[2] == b[2] and all(y - x == (x if v else 0) or not v and y >= x for v, x, y in zip(a[2], a[3], b[3])) and b[1] > a[1])
if __name__ == '__main__': lauf([alle])
