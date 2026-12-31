"""Klassentalente VC/MCR/SCR: Thornwarden, Barbarian, Gladiator, Elemental, Druid, Celestial, Thief, Nightblade.
ONLY=<spec> [NODE=VC,MCR,SCR]. Gemessen nur ueber echte Spielzuege; vorbereitet werden HP, Block, Status, Gold, Spirit, Absicht der Gegner.
Ausgabe: je Fall 'ohne' / 'mit', verglichen mit dem, was der TEXT verlangt."""
import os, sys, asyncio, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tlib import *
NODE = [x for x in os.environ.get('NODE', '').split(',') if x]
PRE = r"""
const E = gegner(500), hold = () => S.enemies.forEach(x => { if(!x.dead){ x.frozen = true; } }); hold();
const atk = (x, t, dmg, more) => { x.frozen = false; x.freezeCD = false; x.ccImmune = false; x.intentDone = false; x.intent = {name:'T', atk:'normal', dmg, tgt:t.id, ...(more || {})}; };
const loss = async (who, key, tgt, o) => { const a = E.map(x => x.hp); const c = karte(who, key, o); await spiel(who, c, tgt); return E.reduce((s, x, i) => s + a[i] - x.hp, 0); };
const txt = (who, key, o) => { const c = karte(who, key, o); const t = cardDesc(c).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); who.hand.splice(who.hand.indexOf(c), 1); return t; };
const turn = async () => { await ende(); gegnerLeer(); };
const gegnerLeer = () => hold();
"""
async def f(t, spec, node, name, js, ohne, mit, **k):
    if NODE and node not in NODE: return
    await t.fall(spec, node, name, PRE + js, ohne, mit, **k)

async def templar(t):
    s = 'templar'
    await f(t, s, 'VC', '2 Angriffe voll geblockt: +2 HP', "h.hp = 50; h.block = 100; atk(E[0], h, 5); atk(E[1], h, 5); await ende(); return h.hp;", 50, 52)
    await f(t, s, 'VC', 'teilgeblockt: nichts', "h.hp = 50; h.block = 2; atk(E[0], h, 5); await ende(); return h.hp;", 46, 46)   # Gegnertreffer im Aufbau +1 (auch ohne Talent)
    await f(t, s, 'VC', 'ungeblockt: nichts', "h.hp = 50; atk(E[0], h, 5); await ende(); return h.hp;", 44, 44)
    await f(t, s, 'VC', 'voll geblockt bei vollen HP: kein Ueberheilen', "h.block = 100; atk(E[0], h, 5); await ende(); return h.hp - h.maxHp;", 0, 0)
    await f(t, s, 'VC', 'Angriff mit 3 Treffern voll geblockt [HP]', "h.hp = 50; h.block = 100; atk(E[0], h, 4, {hits:3, times:3}); await ende(); return h.hp;", 50, 53)
    await f(t, s, 'VC', 'Verbuendeter blockt voll: Thornwarden nichts', "h.hp = 50; o.block = 100; atk(E[0], o, 5); await ende(); return h.hp;", 50, 50)
    await f(t, s, 'MCR', 'Thorns in Runde 1/2/3 (+1 je Runde, verfaellt)', "const r = [h.status.thorns || 0]; await ende(); hold(); r.push(h.status.thorns || 0); await ende(); r.push(h.status.thorns || 0); return r;", [0, 0, 0], [1, 1, 1])
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'Thorns wirkt beim Angriff (Runde 2): +1', PRE + "await ende(); hold(); const a = E[0].hp; h.block = 100; atk(E[0], h, 3); await ende(); return a - E[0].hp;", None, lambda a, b: b - a == 1)
    await f(t, s, 'SCR', 'Protect the Weak auf Verbuendeten: Verbuendeter +1 HP', "o.hp = 30; h.hp = 30; await spiel(h, karte(h, 'protectweak'), o); return [o.hp - 30, o.block, h.hp - 30];", [0, 7, 0], [1, 7, 0])
    await f(t, s, 'SCR', 'Shield of the Faithful (ALL Block + selbst)', "o.hp = 30; h.hp = 30; await spiel(h, karte(h, 'shieldfaithful')); return [o.hp - 30, h.hp - 30];", [0, 0], [1, 1])
    await f(t, s, 'SCR', 'Schild auf sich selbst (a hero) [HP]', "h.hp = 30; await spiel(h, karte(h, 'shieldfaith'), h); return h.hp - 30;", 0, 1)
    await f(t, s, 'SCR', 'zweimal gegeben: +2', "o.hp = 30; await spiel(h, karte(h, 'protectweak'), o); await spiel(h, karte(h, 'protectweak'), o); return o.hp - 30;", 0, 2)
    await f(t, s, 'SCR', 'Block des Verbuendeten selbst: nichts', "o.hp = 30; await spiel(o, karte(o, 'manabarrier'), o); return o.hp - 30;", 0, 0)

async def barbarian(t):
    s = 'barbarian'
    mc = lambda nm, js, pred: t.fall(s, 'VC', nm, PRE + js, None, pred) if not NODE or 'VC' in NODE else asyncio.sleep(0)
    # Grundschaden je Treffer liegt im Aufbau bei +1 (auch ohne Talent), darum Differenz mit/ohne
    await mc('unter 25% gefallen: 5 Block faengt vom 2. Treffer 5', "h.hp = 20; atk(E[0], h, 5); atk(E[1], h, 8); await ende(); return h.hp;", lambda a, b: a > 0 and b - a == 5)
    await mc('once per fight: 2. Runde kein neuer Block', "h.hp = 22; atk(E[0], h, 8); await ende(); hold(); h.hp = 22; h.block = 0; atk(E[0], h, 8); atk(E[1], h, 2); await ende(); return h.hp;", lambda a, b: a > 0 and a == b)
    await mc('war schon unter 25%: nichts', "h.hp = 15; atk(E[0], h, 2); atk(E[1], h, 4); await ende(); return h.hp;", lambda a, b: a > 0 and a == b)
    await mc('bleibt ueber 25%: nichts', "h.hp = 40; atk(E[0], h, 5); atk(E[1], h, 7); await ende(); return h.hp;", lambda a, b: a >= 18 and a == b)
    await mc('Gift bringt unter 25% (kein Angriff): nichts', "h.hp = 20; h.status.poison = 5; atk(E[0], h, 6); await ende(); return h.hp;", lambda a, b: a > 0 and a == b)
    for hp, d in ((70, 0), (34, 1), (15, 2)):
        if not NODE or 'MCR' in NODE:
            await t.fall(s, 'MCR', f'Axe Cleave Schaden bei {hp}/70: +{d}', PRE + f"h.hp = {hp}; return await loss(h, 'axecleave', E[0]);", None, lambda a, b, d=d: b - a == d)
            await t.fall(s, 'MCR', f'Axe Cleave Kartentext bei {hp}/70 zeigt +{d}', PRE + f"h.hp = {hp}; return txt(h, 'axecleave');", None, lambda a, b, d=d: (a != b) if d else a == b)
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'Brutal Rampage 3 Treffer unter 50%: +3', PRE + "h.hp = 34; return await loss(h, 'brampage', E[0]);", None, lambda a, b: b - a == 3)
    await f(t, s, 'SCR', 'Blood Feast auf sich bei 60/70: +1', "h.hp = 60; await spiel(h, karte(h, 'bloodfeast'), h); return h.hp - 60;", 5, 6)
    await f(t, s, 'SCR', 'Blood Feast bei 30/70: +2 (5+3+2)', "h.hp = 30; await spiel(h, karte(h, 'bloodfeast'), h); return h.hp - 30;", 8, 10)
    await f(t, s, 'SCR', 'Blood Feast bei 10/70: +3', "h.hp = 10; await spiel(h, karte(h, 'bloodfeast'), h); return h.hp - 10;", 8, 11)
    if not NODE or 'SCR' in NODE:
        await t.fall(s, 'SCR', 'Kartentext Blood Feast bei 10/70 zeigt 11', PRE + "h.hp = 10; return txt(h, 'bloodfeast');", None, lambda a, b: '11' in b)
    await f(t, s, 'SCR', 'Heilkarte eines Verbuendeten auf den Barbar [offen: Text erlaubt beides]', "h.hp = 30; await spiel(o, karte(o, 'celmend'), h); return h.hp - 30;", 6, 6)

async def gladiator(t):
    s = 'gladiator'
    for b, k in ((10, 2), (1, 1), (0, 0)):
        await f(t, s, 'VC', f'Block {b} am Rundenende: {k} behalten', f"h.block = {b}; await ende(); return h.block;", 0, k)
    await f(t, s, 'VC', 'dritte Runde in Folge (Runde 2 trifft der Bergschaden den Rest): 2', "h.block = 10; await ende(); hold(); h.block = 20; await ende(); hold(); h.block = 20; await ende(); return h.block;", 0, 2)
    await f(t, s, 'VC', 'nach Gegnerangriff (10 Block, 9 Schaden): 1 behalten', "h.block = 10; atk(E[0], h, 8); await ende(); return h.block;", 0, 1)
    await f(t, s, 'MCR', 'Counterstrike aus 20 Block: 6 -> 8', "h.block = 20; await ende(); return h.status.gcounter || 0;", 6, 8)
    await f(t, s, 'MCR', 'Counterstrike aus 3 Block: 0 -> 1', "h.block = 3; await ende(); return h.status.gcounter || 0;", 0, 1)
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'Schadenskarte mit Counterstrike: +2', PRE + "h.block = 20; await ende(); hold(); h.block = 0; const tx = txt(h, 'griposte'); return [await loss(h, 'griposte', E[0]), tx];", None, lambda a, b: b[0] - a[0] == 2)
    await f(t, s, 'SCR', 'Block-Karte auf Verbuendeten (fremde Karte mana barrier, Gladiator hat keine eigene)', "await spiel(h, karte(h, 'manabarrier'), o); return o.block;", 6, 7)
    await f(t, s, 'SCR', 'eigener Block: unveraendert', "await spiel(h, karte(h, 'gshieldup'), h); return h.block;", 9, 9)

async def elemental(t):
    s = 'elemental'
    P = "const P = async k => { await spiel(h, karte(h, k), E[0]); }; "
    A = "await P('embershot'); await P('frostneedle'); await P('sparkinit'); "
    await f(t, s, 'VC', 'alle 3 Elemente in einem Zug: +3 Block', P + A + "return h.block;", 0, 3)
    await f(t, s, 'VC', 'nur 2 Elemente: nichts', P + "await P('embershot'); await P('frostneedle'); await P('embershot'); return h.block;", 0, 0)
    await f(t, s, 'VC', '3 Elemente + weitere 3 im selben Zug: nur 1x', P + A + A + "return h.block;", 0, 3)
    await f(t, s, 'VC', 'Zug 1 alle 3, Zug 2 alle 3: wieder +3', P + A + "await ende(); hold(); h.block = 0; " + A + "return h.block;", 0, 3)
    await f(t, s, 'VC', 'Zug 2 ohne Vorgeschichte aus Zug 1 (2 Elemente in Zug 1)', P + "await P('embershot'); await ende(); hold(); h.block = 0; " + A + "return h.block;", 0, 3)
    await f(t, s, 'MCR', 'Ember Shot Burn 2 -> 3', P + "await P('embershot'); return E[0].status.burn || 0;", 2, 3)
    await f(t, s, 'MCR', 'Cinder Toss 2 Treffer: Burn je Treffer +1', "await loss(h, 'cindertoss', E[0]); return E.reduce((a, x) => a + (x.status.burn || 0), 0);", 4, 6)
    await f(t, s, 'MCR', 'Ice-Karte: kein Burn/Schaden-Bonus', P + "const d = await loss(h, 'frostneedle', E[0]); return [d, E[0].status.ice || 0];", [4, 2], [4, 2])
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'Spark Initiate (Lightning) Schaden +1', PRE + "return await loss(h, 'sparkinit', E[0]);", None, lambda a, b: b - a == 1)
        await t.fall(s, 'MCR', 'Spark Initiate Kartentext zeigt +1', PRE + "return txt(h, 'sparkinit');", None, lambda a, b: a != b)
        await t.fall(s, 'MCR', 'Chain Flicker 3 Treffer: +3', PRE + "CARDS.chainflicker.dmgMin = CARDS.chainflicker.dmgMax = 5; return await loss(h, 'chainflicker', E[0]);", None, lambda a, b: b - a == 3)
        await t.fall(s, 'MCR', 'Ember Shot Kartentext zeigt Burn 3', PRE + "return txt(h, 'embershot');", None, lambda a, b: a != b)
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'Fire Armor (Fire-Karte, Angreifer erhaelt Burn): +1', PRE + "await spiel(h, karte(h, 'efirearmor'), h); atk(E[0], h, 3); const a = E[0].hp; await ende(); return [E[0].status.burn || 0, a - E[0].hp];", None, lambda a, b: b != a)
    await f(t, s, 'SCR', 'Frost Needle Ice 2 -> 3', P + "await P('frostneedle'); return E[0].status.ice || 0;", 2, 3)
    await f(t, s, 'SCR', 'Frost Needle zweimal: 4 -> 6', P + "await P('frostneedle'); await P('frostneedle'); return E[0].status.ice || 0;", 4, 6)
    await f(t, s, 'SCR', 'Crystal Prison Ice 4 -> 5', P + "await P('crystalprison'); return E[0].status.ice || 0;", 4, 5)
    await f(t, s, 'SCR', 'Fire-Karte: kein Ice', P + "await P('embershot'); return E[0].status.ice || 0;", 0, 0)
    if not NODE or 'SCR' in NODE:
        await t.fall(s, 'SCR', 'Frost Needle Kartentext zeigt Ice 3', PRE + "return txt(h, 'frostneedle');", None, lambda a, b: a != b)
        await t.fall(s, 'SCR', 'Frost Armor (Ice-Karte, Angreifer erhaelt Ice): +1', PRE + "await spiel(h, karte(h, 'efrostarmor'), h); atk(E[0], h, 3); await ende(); return E[0].status.ice || 0;", None, lambda a, b: b - a == 1)

async def druid(t):
    s = 'druid'
    SP = "const sp = k => { h.m2.spirit = k; updateUnit(h); }; const C = async (k, tg) => { await spiel(h, karte(h, k), tg); }; "
    await f(t, s, 'VC', 'Call Wolf (Wechsel von Deer): +2 Block', SP + "sp('deer'); await C('callwolf'); return [h.m2.spirit, h.block];", ['wolf', 0], ['wolf', 2])
    await f(t, s, 'VC', 'gleicher Spirit: nichts', SP + "sp('wolf'); await C('callwolf'); return h.block;", 0, 0)
    await f(t, s, 'VC', 'zweimal wechseln: +4', SP + "sp('deer'); await C('callwolf'); await C('callraven'); return h.block;", 0, 4)
    await f(t, s, 'VC', 'Call of the Spider: +2', SP + "sp('deer'); await C('callspider'); return h.block;", 0, 2)
    await f(t, s, 'VC', 'Call of the Deer: +2', SP + "sp('wolf'); await C('calldeer'); return h.block;", 0, 2)
    await f(t, s, 'VC', 'Call of the Bear: +2', SP + "sp('wolf'); await C('callbear'); return h.block;", 0, 2)
    for k in ('arcanepulse', 'c3_ursswipe'):
        if not NODE or 'MCR' in NODE:
            await t.fall(s, 'MCR', f'{k}: Wolf gegen Weak +1', PRE + SP + f"sp('wolf'); E.forEach(x => x.status.weak = 3); return await loss(h, '{k}', E[0]);", None, lambda a, b: b - a == 1)
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'Twin Fangs 2 Treffer, Wolf gegen Weak: +2', PRE + SP + "sp('wolf'); E.forEach(x => x.status.weak = 3); return await loss(h, 'c3_twinfangs', E[0]);", None, lambda a, b: b - a == 2)
        await t.fall(s, 'MCR', 'Wolf-Spiritkarte gegen Weak: +1', PRE + SP + "sp('wolf'); E.forEach(x => x.status.weak = 3); return await loss(h, 'sp_wolf', E[0]);", None, lambda a, b: b - a == 1)
        await t.fall(s, 'MCR', 'Wolf ohne Weak: nichts', PRE + SP + "sp('wolf'); return await loss(h, 'arcanepulse', E[0]);", None, lambda a, b: a == b)
        await t.fall(s, 'MCR', 'Deer gegen Weak: nichts', PRE + SP + "sp('deer'); E.forEach(x => x.status.weak = 3); return await loss(h, 'arcanepulse', E[0]);", None, lambda a, b: a == b)
        await t.fall(s, 'MCR', 'Kartentext Wolf gegen Weak (Info)', PRE + SP + "sp('wolf'); E.forEach(x => x.status.weak = 3); return txt(h, 'arcanepulse');", None, lambda a, b: True)
        await t.fall(s, 'MCR', 'Spider-Spiritkarte Kartentext: Poison 4', PRE + SP + "sp('spider'); return txt(h, 'sp_spider');", None, lambda a, b: '4' in b and '3' in a)
    await f(t, s, 'MCR', 'Spider-Spiritkarte: Poison 3 -> 4', SP + "sp('spider'); await C('sp_spider', E[0]); return E[0].status.poison || 0;", 3, 4)
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'Silk Snare (keine Spiritkarte): unveraendert', PRE + SP + "sp('spider'); await C('c3_silksnare', E[0]); return E[0].status.poison || 0;", None, lambda a, b: a == b)
    if not NODE or 'SCR' in NODE:
        await t.fall(s, 'SCR', 'Bear: Verbuendeter nimmt 10 Schaden: 4 statt 3 ignoriert', PRE + SP + "sp('bear'); o.hp = 40; atk(E[0], o, 10); await ende(); return 40 - o.hp;", None, lambda a, b: a - b == 1)
    if not NODE or 'SCR' in NODE:
        await t.fall(s, 'SCR', 'Bear: Druid selbst', PRE + SP + "sp('bear'); h.hp = 40; atk(E[0], h, 10); await ende(); return 40 - h.hp;", None, lambda a, b: a - b == 1)
    await f(t, s, 'SCR', 'Bear: 2 Angriffe je 3 in einer Runde: gesamt 4 ignoriert', SP + "sp('bear'); o.hp = 40; atk(E[0], o, 3); atk(E[1], o, 3); await ende(); return 40 - o.hp;", 3, 2)
    if not NODE or 'SCR' in NODE:
        await t.fall(s, 'SCR', 'Bear: Deckel gilt neu in Runde 2', PRE + SP + "sp('bear'); o.hp = 40; atk(E[0], o, 10); await ende(); hold(); o.hp = 40; o.block = 0; atk(E[0], o, 10); await ende(); return 40 - o.hp;", None, lambda a, b: a - b == 1)
    await f(t, s, 'SCR', 'Deer: Natures Touch auf Held unter 50%: +1', SP + "sp('deer'); o.hp = 20; await C('naturestouch', o); return o.hp - 20;", 9, 10)
    await f(t, s, 'SCR', 'Deer: Held ueber 50%: nichts', SP + "sp('deer'); o.hp = 50; await C('naturestouch', o); return o.hp - 50;", 5, 5)
    await f(t, s, 'SCR', 'Wolf statt Deer: nichts', SP + "sp('wolf'); o.hp = 20; await C('naturestouch', o); return o.hp - 20;", 5, 5)
    await f(t, s, 'SCR', 'Deer: Deer-Spiritkarte unter 50%: +1', SP + "sp('deer'); o.hp = 20; await C('sp_deer', o); return o.hp - 20;", 7, 8)
    if not NODE or 'SCR' in NODE:
        await t.fall(s, 'SCR', 'Deer: Healing Rain beide unter 50%: je +1', PRE + SP + "sp('deer'); o.hp = 20; h.hp = 20; await C('healingrain'); return [o.hp - 20, h.hp - 20];", None, lambda a, b: b[0] - a[0] == 1 and b[1] - a[1] == 1)
        await t.fall(s, 'SCR', 'Deer: Fawn Blessing inkl. Regrowth naechster Zug: +1 je Heilung', PRE + SP + "sp('deer'); o.hp = 10; await C('c3_fawnbless', o); const x = o.hp - 10; await ende(); hold(); const m = o.hp; await ende(); return [x, o.hp - m];", None, lambda a, b: b[0] - a[0] == 1 and b[1] - a[1] == 1)

async def celestial(t):
    s = 'celestial'
    C = "const C = async (k, tg) => { await spiel(h, karte(h, k), tg); }; const wr = async () => { await C('shatteredgrace'); if(!m2Wrath(h)) throw new Error('kein Wrath'); }; "
    await f(t, s, 'VC', 'heilt sich selbst: 1 Stapel Weak weg', C + "h.hp = 30; h.status.weak = 3; await C('celmend', h); return h.status.weak || 0;", 3, 2)
    await f(t, s, 'VC', 'bei vollen HP (0 Heilung) [Weak]', C + "h.status.weak = 3; await C('celmend', h); return h.status.weak || 0;", 3, 2)
    await f(t, s, 'VC', 'heilt Verbuendeten: nichts', C + "o.hp = 30; h.status.weak = 3; await C('celmend', o); return h.status.weak || 0;", 3, 3)
    await f(t, s, 'VC', 'nur 1 Stapel eines Debuffs (weak+vulnerable)', C + "h.hp = 30; h.status.weak = 2; h.status.vulnerable = 2; await C('celmend', h); return (h.status.weak || 0) + (h.status.vulnerable || 0);", 4, 3)
    await f(t, s, 'VC', 'Twin Stars (2 Heilungen) auf sich: 2 Stapel', C + "h.hp = 30; h.status.weak = 3; await C('twinstars', h); return h.status.weak || 0;", 3, 1)
    if not NODE or 'VC' in NODE:
        await t.fall(s, 'VC', 'Starlit (HoT) auf sich: Sofortheilung und Tick entfernen je 1', PRE + C + "h.hp = 30; h.status.vulnerable = 6; await C('starlit', h); const a = h.status.vulnerable || 0; await ende(); return [a, h.status.vulnerable || 0];", None, lambda a, b: a[0] - b[0] == 1 and a[1] - b[1] == 2)
    await f(t, s, 'MCR', 'Wrath: Holy Spark 6 -> x1.6', C + "await wr(); return await loss(h, 'holyspark', E[0]);", 9, 10)
    await f(t, s, 'MCR', 'Wrath: Wrath Judgment (crit) 14', C + "await wr(); return await loss(h, 'wrathjudg', E[0]);", 42, 45)
    await f(t, s, 'MCR', 'ohne Wrath: unveraendert', "return await loss(h, 'holyspark', E[0]);", 6, 6)
    await f(t, s, 'MCR', 'Wrath: Celestial Mend als Schaden (6)', C + "await wr(); return await loss(h, 'celmend', E[0]);", 9, 10)
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'Wrath Kartentext Holy Spark zeigt 10', PRE + C + "await wr(); return txt(h, 'holyspark');", None, lambda a, b: '10' in b and '9' in a)
        await t.fall(s, 'MCR', 'Wrath Kartentext Celestial Mend (Info)', PRE + C + "await wr(); return txt(h, 'celmend');", None, lambda a, b: a != b)
        await t.fall(s, 'MCR', 'Wrath HoT-Tick (Starlit auf Gegner) x1.6', PRE + C + "CARDS.starlit.ax.hot = 10; await wr(); const d = await loss(h, 'starlit', E[0]); const a = E[0].hp; await ende(); return [d, a - E[0].hp];", None, lambda a, b: b[0] >= a[0] and b[1] >= a[1] and b != a)
    for hp, d in ((50, 0), (30, 1), (10, 2)):
        await f(t, s, 'SCR', f'Celestial Mend auf Held {hp}/70: +{d}', C + f"o.maxHp = 70; o.hp = {hp}; await C('celmend', o); return o.hp - {hp};", 6, 6 + d)
    await f(t, s, 'SCR', 'auf sich selbst unter 25%: +2', C + "h.hp = 10; await C('celmend', h); return h.hp - 10;", 6, 8)
    await f(t, s, 'SCR', 'Twin Stars auf Held unter 25%: je +2', C + "o.hp = 5; await C('twinstars', o); return o.hp - 5;", 8, 12)
    await f(t, s, 'SCR', 'Quiet Vespers (nicht-cel Heilung) unter 50%', C + "o.hp = 30; await C('quietvespers', o); return o.hp - 30;", 4, 5)
    if not NODE or 'SCR' in NODE:
        await t.fall(s, 'SCR', 'HoT-Tick (Starlit) auf Held unter 25%: +2', PRE + C + "o.hp = 2; await C('starlit', o); const x = o.hp - 2; o.hp = 5; await ende(); return [x, o.hp - 5];", None, lambda a, b: b[0] - a[0] == 2 and b[1] - a[1] == 2)
        await t.fall(s, 'SCR', 'Kartentext Celestial Mend (Info: Ziel unbekannt)', PRE + C + "o.hp = 5; return txt(h, 'celmend');", None, lambda a, b: True)
    for hp, d in ((400, 0), (200, 2), (100, 3)):
        # (6 + Bonus) * 1.5: 9 / (7*1.5=10.5 -> 11) / (8*1.5=12)
        await f(t, s, 'SCR', f'Wrath: Mend als Schaden auf Gegner {hp}/500', C + f"await wr(); E[0].hp = {hp}; return await loss(h, 'celmend', E[0]);", 9, 9 + d)
    await f(t, s, 'SCR', 'Wrath: Schadenskarte Holy Spark auf Gegner unter 25% (kein Heil-Bonus)', C + "await wr(); E[0].hp = 100; return await loss(h, 'holyspark', E[0]);", 9, 9)
    if not NODE or 'SCR' in NODE:
        await t.fall(s, 'SCR', 'Wrath: HoT-Tick auf Gegner unter 25%: mehr', PRE + C + "await wr(); E[0].hp = 100; const d = await loss(h, 'starlit', E[0]); const a = E[0].hp; await ende(); return [d, a - E[0].hp];", None, lambda a, b: b[0] > a[0] and b[1] > a[1])

class Gold(Tal):
    """wie Tal.kampf, setzt aber das Gold vor Kampfbeginn (Runde-1-Talente)"""
    def __init__(s, pg, gold): super().__init__(pg); s.gold = gold
    async def kampf(s, spec, **k):
        await s.pg.evaluate("g => { window.__gi = setInterval(() => { if(S.heroes && S.phase === 'biome') for(const h of Object.values(S.heroes)) if(h.spec === 'thief') h.gold = g; }, 20); }", s.gold)
        try: return await super().kampf(spec, **k)
        finally: await s.pg.evaluate("clearInterval(window.__gi)")

async def thief(t):
    s = 'thief'
    for gold, b in ((0, 0), (49, 0), (50, 1), (120, 2), (400, 5)):
        g = Gold(t.pg, gold)
        await f(g, s, 'VC', f'Runde 1 mit {gold} Gold: {b} Block', "return [h.gold, h.block];", [gold, 0], [gold, b])
    g = Gold(t.pg, 200)
    await f(g, s, 'VC', 'Runde 2: kein Block', "await ende(); return h.block;", 0, 0)
    KILL = "E.forEach(x => x.hp = 1); for(const x of E){ if(S.phase !== 'hero') break; h.energy = 10; const c = karte(h, 'fanblades'); await execute({t:'play', h:h.id, card:c.id, target:x.id}); await ruhig(); } const t0 = performance.now(); while(S.phase !== 'post' && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 100)); "
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'nach Kampfsieg +5 Gold', PRE + "const g = h.gold; " + KILL + "await new Promise(r => setTimeout(r, 1500)); return [S.phase, h.gold - g, (S.post[h.id] || {}).gold];", None, lambda a, b: b[1] - a[1] == 5 and b[2] - a[2] == 5)
    ST = "E[0].status.strength = 2; E[0].block = 10; "
    await f(t, s, 'SCR', 'Grand Theft: Buff + 5 Block gestohlen', ST + "await spiel(h, karte(h, 'c3_grandtheft'), E[0]); return [h.status.strength || 0, h.block, E[0].block];", [2, 0, 10], [2, 5, 5])
    await f(t, s, 'SCR', 'Gegner hat nur 3 Block: 3 gestohlen', "E[0].status.strength = 2; E[0].block = 3; await spiel(h, karte(h, 'c3_grandtheft'), E[0]); return [h.block, E[0].block];", [0, 3], [3, 0])
    await f(t, s, 'SCR', 'kein Buff: kein Block gestohlen', "E[0].block = 10; await spiel(h, karte(h, 'c3_grandtheft'), E[0]); return [h.block, E[0].block];", [0, 10], [0, 10])
    await f(t, s, 'SCR', 'Sticky Fingers: ebenso', ST + "await spiel(h, karte(h, 'c3_stickyfingers'), E[0]); return [h.block, E[0].block];", [0, 10], [5, 5])
    await f(t, s, 'SCR', 'zweimal stehlen: 10 Block', ST + "await spiel(h, karte(h, 'c3_grandtheft'), E[0]); E[0].status.strength = 1; await spiel(h, karte(h, 'c3_grandtheft'), E[0]); return [h.block, E[0].block];", [0, 10], [10, 0])

async def assassin(t):
    s = 'assassin'
    await f(t, s, 'VC', 'Kill: +5 HP', "h.hp = 40; E[1].hp = 1; await spiel(h, karte(h, 'quickexec'), E[1]); return [E.filter(x => x.dead).length, h.hp - 40];", [1, 0], [1, 5])
    if not NODE or 'VC' in NODE:
        await t.fall(s, 'VC', 'AoE killt alle: +5 je Kill', PRE + "h.hp = 30; E.forEach(x => x.hp = 1); const n = E.length; await execute({t:'play', h:h.id, card:karte(h, 'deathblossom').id, target:E[0].id}); await ruhig(); return [n, h.hp - 30];", None, lambda a, b: b[1] - a[1] == 5 * b[0])
    await f(t, s, 'VC', 'Kill durch Verbuendeten: nichts', "h.hp = 40; E[0].hp = 1; await spiel(o, karte(o, 'holyspark'), E[0]); return [E.filter(x => x.dead).length, h.hp - 40];", [1, 0], [1, 0])
    await f(t, s, 'VC', 'Kill durch Bleed der Nightblade im Gegnerzug: +5', "await spiel(h, karte(h, 'openwound'), E[0]); E[0].hp = 1; h.hp = 40; await ende(); return [E[0].dead, h.hp - 40];", [True, 0], [True, 5])
    await f(t, s, 'VC', 'kein Kill: nichts', "h.hp = 40; await spiel(h, karte(h, 'quickexec'), E[1]); return h.hp - 40;", 0, 0)
    INV = "h.status.invis = 1; updateUnit(h); "
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'unsichtbar: Quick Execution (+3 vor Invisible x1.5 = +4)', PRE + INV + "return await loss(h, 'quickexec', E[1]);", None, lambda a, b: a == 11 and b == 15)
        await t.fall(s, 'MCR', 'unsichtbar: Kartentext steigt', PRE + INV + "return txt(h, 'quickexec');", None, lambda a, b: a != b)
        await t.fall(s, 'MCR', 'unsichtbar: Fan of Blades 4 Treffer: mindestens +12', PRE + INV + "return await loss(h, 'fanblades', E[0]);", None, lambda a, b: b - a >= 12)
    await f(t, s, 'MCR', 'sichtbar: unveraendert', "delete h.status.invis; return await loss(h, 'quickexec', E[1]);", 7, 7)
    if not NODE or 'MCR' in NODE:
        await t.fall(s, 'MCR', 'Shadow Clone (macht erst unsichtbar) ohne Invisible: unveraendert', PRE + "delete h.status.invis; return await loss(h, 'shadowclone', E[0]);", None, lambda a, b: a == b)
    D = "h.hand.length = 0; o.hand.length = 0; for(let i = 0; i < 3; i++) karte(o, 'holyspark'); "
    await f(t, s, 'SCR', 'Kill: Held mit wenigsten Karten (Nightblade, 0) zieht 1', D + "E[1].hp = 1; await spiel(h, karte(h, 'quickexec'), E[1]); return [h.hand.length, o.hand.length];", [0, 3], [1, 3])
    await f(t, s, 'SCR', 'Kill: Verbuendeter hat weniger Karten und zieht', "h.hand.length = 0; o.hand.length = 0; for(let i = 0; i < 2; i++) karte(h, 'quickexec'); E[1].hp = 1; await spiel(h, karte(h, 'quickexec'), E[1]); return [h.hand.length, o.hand.length];", [2, 0], [2, 1])
    await f(t, s, 'SCR', 'Gleichstand 0/0: genau 1 Karte', "h.hand.length = 0; o.hand.length = 0; E[1].hp = 1; await spiel(h, karte(h, 'quickexec'), E[1]); return h.hand.length + o.hand.length;", 0, 1)
    await f(t, s, 'SCR', 'Kill durch Verbuendeten: nichts', "h.hand.length = 0; o.hand.length = 0; E[0].hp = 1; await spiel(o, karte(o, 'holyspark'), E[0]); return h.hand.length + o.hand.length;", 0, 0)

if __name__ == '__main__': lauf([templar, barbarian, gladiator, elemental, druid, celestial, thief, assassin])
