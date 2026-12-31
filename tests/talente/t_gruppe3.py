"""Gruppe 3: Soulforger, Acolyte, Dreamweaver, Tidecaller, Melody, Diss Rapper, Pop Idol (Talente VC, MCR, SCR) ueber echte Spielzuege.
Aufruf: GAME=<kopie> ONLY=<spec> python3 tests/talente/t_gruppe3.py"""
import os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tlib import *

# Vorbereitung: hart = alle Gegner 500 HP, Absicht harmlos; solo = nur ein Gegner mit gesetzter Absicht
P = r"""
const hart = (tgt) => { const L = gegner(); for(const e of L) e.intent = {name:'x', atk:'normal', dmg:0, tgt:(tgt || h).id}; return L; };
const solo = (dmg, hits, tgt) => { const L = hart(tgt); L.slice(1).forEach(e => { e.dead = true; e.hp = 0; }); L[0].intent = {name:'x', atk:'normal', dmg, hits, tgt:(tgt || h).id}; return L[0]; };
const summe = () => S.enemies.reduce((t, e) => t + (e.dead ? 0 : 500 - e.hp), 0);
const txt = c => { const el = makeCard(c, {h}); return el.textContent.replace(/\s+/g, ' ').trim(); };
"""
async def wert(t, spec, node, name, js, ohne, mit, **k):
    await t.fall(spec, node, name, P + js, ohne, mit, **k)
async def info(t, spec, node, name, js, **k):
    if ONLY and spec not in ONLY: return
    for m in ([], [node]):
        try: print(f'INFO  {spec} {node} {name} mit={bool(m)}: ' + json.dumps(await t.mess(spec, m, P + js, **k)))
        except Exception as e: print(f'FEHLER {spec} {node} {name}: {str(e)[:300]}')

# ---------------- Soulforger ----------------
SF_SELF = "o.dead = true; o.hp = 0; hart(); h.maxHp = h.hp = %d; await ende(); const m = sfThreat(h.id); return [h.block, !!(m && m.inDanger)];"
async def soulforger(t):
    await wert(t, 'soulforger', 'VC', 'Passiv auf sich selbst, keine Gefahr: +2', SF_SELF % 999, [5, False], [7, False])
    await info(t, 'soulforger', 'VC', 'Passiv auf sich selbst, wenig HP [block, inDanger]', SF_SELF % 30)
    for s in (21, 22, 23, 25):
        await info(t, 'soulforger', 'VC', f'Verbuendeter ist Ziel seed {s} [blockVerb, blockSelbst, inDanger]', "hart(); h.maxHp = h.hp = 999; o.maxHp = o.hp = 30; await ende(); const m = sfThreat(o.id); return [o.block, h.block, !!(m && m.inDanger)];", seed=s)
    await info(t, 'soulforger', 'VC', 'Kampfstart Runde 1 [block sf, block verb]', "return [h.block, o.block];")
    await wert(t, 'soulforger', 'VC', 'zwei Runden nacheinander', "o.dead = true; o.hp = 0; hart(); h.maxHp = h.hp = 999; await ende(); const a = h.block; hart(); await ende(); return [a, h.block];", None, lambda a, b: [y - x for x, y in zip(a, b)] == [2, 2])   # Steinschlag-Affix nimmt ab Runde 3 Block weg, darum Differenz
    await info(t, 'soulforger', 'SCR', 'sich selbst in Gefahr [block, inDanger]', SF_SELF % 30)
    await wert(t, 'soulforger', 'SCR', 'nicht in Gefahr: keine Wirkung', SF_SELF % 999, [5, False], [5, False])
    for s in (21, 22, 23, 25):
        await info(t, 'soulforger', 'SCR', f'Verbuendeter in Gefahr seed {s} [blockVerb, blockSelbst, inDanger]', "hart(); h.maxHp = h.hp = 999; o.maxHp = o.hp = 20; await ende(); const m = sfThreat(o.id); return [o.block, h.block, !!(m && m.inDanger)];", seed=s)

# MCR: jedes offensive Gift der anderen Subklassen (Empfaenger + Soulforger in der Gruppe)
SCHADEN = {'drunkmaster':'sf_gift_dm_off', 'gladiator':'sf_gift_gl_off', 'elemental':'sf_g_prismaticcore', 'acolyte':'sf_g_choirforge', 'dreamweaver':'sf_gift_dw_off', 'popidol':'sf_gift_pi_off', 'soulforger':'sf_gift_sf_off'}
async def mcr(t):
    for spec, key in SCHADEN.items():
        if ONLY and spec not in ONLY and 'mcr' not in ONLY: continue
        oth = ('knight', 'barbarian') if spec == 'soulforger' else ('soulbinder', 'soulforger')
        for var in ('N', 'U', 'FU'):
            r = []
            for an in (False, True):
                try:
                    cls, o = await t.kampf(spec, oth=oth)
                    r.append(await t.pg.evaluate("async ([c, o, key, an, v]) => { const h = S.heroes[c], {karte, gegner, spiel} = T_; " + P.replace('const o', 'const oo') +
                        "S.meta = an ? {soulbinder:['MCR']} : {}; const e = solo(0, 1); const k = karte(h, key, {sfGift:1, sfv:v, upgraded:v === 'U' || v === 'FU', foil:v === 'F' || v === 'FU'});"
                        "const s = stats(k), tx = txt(k); await spiel(h, k, e); return {stat:s.dmg, hits:s.hits || 1, schaden:500 - e.hp, text:tx.slice(0, 90)}; }", [cls, o, key, an, var]))
                except Exception as ex: r.append({'fehler': str(ex)[:200]})
            print(f'INFO  soulforger MCR {key} [{var}] ohne {json.dumps(r[0])}\n      mit  {json.dumps(r[1])}')

# ---------------- Acolyte ----------------
MIND = "hart(); h.corruption = 0; h.sanity = 4; const k = karte(h, 'madwhisper'); await spiel(h, k, gegner()[0]); hart(); return [h.block, sanityOf(h), !!h.turnDone];"
async def acolyte(t):
    await wert(t, 'acolyte', 'VC', 'Corrupted Mind durch Sanity-Karte: +5 Block', MIND, [0, 30, True], [5, 30, True])
    await wert(t, 'acolyte', 'VC', 'Sanity faellt nicht auf 0: nichts', "const L = hart(); h.sanity = 9; await spiel(h, karte(h, 'madwhisper'), L[0]); return h.block;", 0, 0)
    await info(t, 'acolyte', 'VC', 'Corrupted Mind beim Zugbeginn [block, sanity, turnDone, round]', "hart(); h.corruption = 50; h.sanity = 5; await ende(); return [h.block, sanityOf(h), !!h.turnDone, S.round];")
    await info(t, 'acolyte', 'VC', 'zweimal im selben Kampf [block1, block2]', "const L = hart(); h.sanity = 4; await spiel(h, karte(h, 'madwhisper'), L[0]); const a = h.block; hart(); await ende(); hart(); h.corruption = 0; h.sanity = 4; h.turnDone = false; const b0 = h.block; await spiel(h, karte(h, 'madwhisper'), L[0]); return [a, h.block - b0];")
    HIT = "const e = solo(0, 1); h.corruption = %d; h.sanity = 30; await spiel(h, karte(h, '%s'), e); return 500 - e.hp;"
    for c, plus in ((40, 0), (60, 1), (100, 2)):
        await info(t, 'acolyte', 'MCR', f'Einzeltreffer Corrupted Strike C{c} (Soll +{plus})', HIT % (c, 'corruptstrike'))
    await info(t, 'acolyte', 'MCR', 'Grenze C49 Corrupted Strike (+1 Corruption durch Karte)', HIT % (49, 'corruptstrike'))
    await info(t, 'acolyte', 'MCR', 'Zweifachtreffer Lucid Terror C100 (Soll +4)', HIT % (100, 'lucidterror'))
    await info(t, 'acolyte', 'MCR', 'Zweifachtreffer Lucid Terror C60 (Soll +2)', HIT % (60, 'lucidterror'))
    AOE = "const L = hart(); h.corruption = %d; h.sanity = 30; await spiel(h, karte(h, '%s'), L[0]); return [summe(), L.length];"
    await info(t, 'acolyte', 'MCR', 'Flaeche Eldritch Roar C100 (Soll +2 je Gegner)', AOE % (100, 'eldritchroar'))
    await info(t, 'acolyte', 'MCR', 'Flaeche 3x Tentacles of Order C60 (Soll +1 je Treffer je Gegner)', AOE % (60, 'tentaclesorder'))
    await info(t, 'acolyte', 'MCR', 'Kartentext auf der Hand C100', "solo(0, 1); h.corruption = 100; return txt(karte(h, 'corruptstrike'));")
    await info(t, 'acolyte', 'MCR', 'Whisper am Zugende Drone C0', "const L = hart(); h.corruption = 0; karte(h, 'ac2_drone'); h.hand = h.hand.filter(c => c.key === 'ac2_drone').slice(-1); await ende(); return summe();")
    await info(t, 'acolyte', 'MCR', 'Whisper am Zugende Drone C100', "const L = hart(); h.corruption = 100; h.sanity = 30; karte(h, 'ac2_drone'); h.hand = h.hand.filter(c => c.key === 'ac2_drone').slice(-1); await ende(); return summe();")
    await info(t, 'acolyte', 'MCR', 'Gift Choir of the Forge (Recite) mit Drone in Hand C100', "const e = solo(0, 1); h.corruption = 100; h.hand = []; karte(h, 'ac2_drone'); await spiel(h, karte(h, 'sf_g_choirforge', {sfGift:1, sfv:'N'}), e); return 500 - e.hp;")
    TR = "hart(); h.corruption = %d; h.sanity = 30; h.hp = h.maxHp - 20; const a = h.hp; await spiel(h, karte(h, 'corruptstrike'), gegner()[0]); return [h.corruption, h.hp - a];"
    await wert(t, 'acolyte', 'SCR', 'Verwandlung 9->10 heilt 5', TR % 9, [10, 0], [10, 5])
    await wert(t, 'acolyte', 'SCR', 'keine Verwandlung 11->12', TR % 11, [12, 0], [12, 0])
    await wert(t, 'acolyte', 'SCR', 'mehrfach 9->10 und 24->25', "const L = hart(); h.hp = h.maxHp - 30; const a = h.hp; h.corruption = 9; await spiel(h, karte(h, 'corruptstrike'), gegner()[0]); h.corruption = 24; await spiel(h, karte(h, 'corruptstrike'), gegner()[0]); return h.hp - a;", 0, 10)
    await wert(t, 'acolyte', 'SCR', 'rueckwaerts 27->22 (Flesh, -5 HP Kosten)', "hart(); h.corruption = 27; h.hp = h.maxHp - 20; const a = h.hp; await spiel(h, karte(h, 'fleshforgotten'), h); return [h.corruption, h.hp - a];", [22, -5], [22, 0])
    await info(t, 'acolyte', 'SCR', 'Gaze into the Abyss hin und zurueck am Rundenende [heilung beim Spielen, corr, heilung nach Rundenende, corr]', "hart(); h.corruption = 0; h.hp = h.maxHp - 30; const a = h.hp; await spiel(h, karte(h, 'gazeabyss'), h); const b = h.hp - a, c1 = h.corruption; hart(); await ende(); return [b, c1, h.hp - a, h.corruption];")

# ---------------- Dreamweaver ----------------
NM1 = "const L = hart(); L[0].status.dream = 9; await spiel(h, karte(h, 'nightwhisper'), L[0]); "
async def dreamweaver(t):
    await wert(t, 'dreamweaver', 'VC', 'Nightmare: +4 Block', NM1 + "return [h.block, o.block, L[0].status.dream || 0];", [0, 0, 0], [4, 0, 0])
    await wert(t, 'dreamweaver', 'VC', 'Dream unter 10: nichts', "const L = hart(); L[0].status.dream = 2; await spiel(h, karte(h, 'nightwhisper'), L[0]); return h.block;", 0, 0)
    await wert(t, 'dreamweaver', 'VC', 'Flaeche: 2 Gegner Nightmare = 2x4', "const L = hart(); L.forEach(e => e.status.dream = 9); await spiel(h, karte(h, 'lullaby'), L[0]); return [L.length, h.block];", [2, 0], [2, 8])
    await wert(t, 'dreamweaver', 'VC', 'zweimal nacheinander', NM1 + "L[0].status.dream = 9; await spiel(h, karte(h, 'nightwhisper'), L[0]); return h.block;", 0, 8)
    NMD = "const L = hart(); const e = L[0]; e.boss = %s; e.status.dream = 9; await spiel(h, karte(h, 'nightwhisper'), e); return 500 - e.hp;"
    await wert(t, 'dreamweaver', 'MCR', 'Nightmare 500 HP: 80 -> 83', NMD % 'false', 80, 83)
    await wert(t, 'dreamweaver', 'MCR', 'Boss 8%: 40 -> 43', NMD % 'true', 40, 43)
    await wert(t, 'dreamweaver', 'MCR', 'zweimal am selben Gegner 2x +3', NM1 + "e_ = L[0]; e_.status.dream = 9; await spiel(h, karte(h, 'nightwhisper'), e_); return 500 - L[0].hp;".replace('e_ = ', 'const e_ = '), 160, 166)
    await wert(t, 'dreamweaver', 'MCR', 'Flaeche je Gegner +3', "const L = hart(); L.forEach(e => e.status.dream = 9); await spiel(h, karte(h, 'lullaby'), L[0]); return L.map(e => 500 - e.hp);", [80, 80], [83, 83])
    RED = "const e = solo(10, %d, %s); e.status.dream = %d; const u = %s; u.hp = u.maxHp = 500; u.block = 0; await ende(); return 500 - u.hp;"
    await info(t, 'dreamweaver', 'SCR', 'Dream 4, 3x10 auf Verbuendeten', RED % (3, 'o', 4, 'o'))
    await info(t, 'dreamweaver', 'SCR', 'Dream 4, 3x10 auf Dreamweaver', RED % (3, 'h', 4, 'h'))
    await info(t, 'dreamweaver', 'SCR', 'Dream 3 (keine Wirkung), 3x10', RED % (3, 'o', 3, 'o'))
    await info(t, 'dreamweaver', 'SCR', 'Dream 7, 1x10', RED % (1, 'o', 7, 'o'))
    await info(t, 'dreamweaver', 'SCR', 'Anzeige Dream 4 [Absicht am Gegner, eingehender Schaden beim Ziel]', "const e = solo(10, 3, o); e.status.dream = 4; updateUnit(e); refreshUI(); await new Promise(r => setTimeout(r, 600)); return [e.el.textContent.replace(/\\s+/g, ' ').trim().slice(0, 80), o.el.textContent.replace(/\\s+/g, ' ').trim().slice(0, 80)];")

# ---------------- Tidecaller ----------------
SUM = "hart(); h.status.depth = 10; await spiel(h, karte(h, '%s', %s), h); "
async def tidecaller(t):
    G = SUM % ('summonguardian', '{}') + "hart(); await ende(); return [h.block, o.block];"
    await wert(t, 'tidecaller', 'VC', 'Guardian: 6 -> 8, andere 2', G, [6, 2], [8, 2])
    await wert(t, 'tidecaller', 'VC', 'Guardian+ : 8 -> 10, andere 3', SUM % ('summonguardian', '{upgraded:true}') + "hart(); await ende(); return [h.block, o.block];", [8, 3], [10, 3])
    await wert(t, 'tidecaller', 'VC', 'zwei Guardians 12 -> 16', SUM % ('summonguardian', '{}') + SUM % ('summonguardian', '{}') + "hart(); await ende(); return [h.block, o.block];", [12, 4], [16, 4])
    await wert(t, 'tidecaller', 'VC', 'Spawn statt Guardian: kein Block', SUM % ('summonspawn', '{}') + "hart(); await ende(); return h.block;", 0, 0)
    await wert(t, 'tidecaller', 'VC', 'Kartentext Guardian nennt 8', "return /gain 8 Block/.test(txt(karte(h, 'summonguardian')));", False, True)
    await wert(t, 'tidecaller', 'MCR', 'Depth bei Kampfstart (inkl. +1 Zugbeginn)', "return h.status.depth || 0;", 4, 5)
    await wert(t, 'tidecaller', 'MCR', 'naechste Runde nur +1', "hart(); await ende(); return h.status.depth || 0;", 5, 6)
    H = "o.maxHp = 100; o.hp = 20; h.hp = h.maxHp; "
    await info(t, 'tidecaller', 'SCR', 'Healer 1 Zugende', SUM % ('summonhealer', '{}') + H + "hart(); await ende(); return o.hp - 20;")
    await info(t, 'tidecaller', 'SCR', 'Healer+ 1 Zugende', SUM % ('summonhealer', '{upgraded:true}') + H + "hart(); await ende(); return o.hp - 20;")
    await info(t, 'tidecaller', 'SCR', 'zwei Healer', SUM % ('summonhealer', '{}') + SUM % ('summonhealer', '{}') + H + "hart(); await ende(); return o.hp - 20;")
    await info(t, 'tidecaller', 'SCR', 'Spawn-Schaden unveraendert', SUM % ('summonspawn', '{}') + "hart(); await ende(); return summe();")
    await wert(t, 'tidecaller', 'SCR', 'Kartentext Healer nennt 3', "return /for 3\\./.test(txt(karte(h, 'summonhealer')));", False, True)
    await info(t, 'tidecaller', 'SCR', 'Kartentext Healer und Diener', "const a = txt(karte(h, 'summonhealer')); await spiel(h, h.hand[h.hand.length - 1], h).catch(() => 0); h.status.depth = 10; return [a, (h.servants || []).map(s => [s.key, s.atk])];")

# ---------------- Melody ----------------
MEL = "hart(); await execute({t:'sgmel', h:h.id, m:'%s'}); await ruhig(); "
async def melody(t):
    await wert(t, 'melody', 'VC', 'Lament: alle 5 statt 4 Block', MEL % 'lament' + "return [h.block, o.block];", [4, 4], [5, 5])
    await wert(t, 'melody', 'VC', 'Drive: kein Block', MEL % 'drive' + "return [h.block, o.block];", [0, 0], [0, 0])
    await wert(t, 'melody', 'VC', 'Fortissimo, dann Lament: 8 -> 10', "h.sg.cheer = 20; await spiel(h, karte(h, 'sgfortissimo'), h); h.block = 0; o.block = 0; " + MEL % 'lament' + "return [h.block, o.block];", [8, 8], [10, 10])
    await wert(t, 'melody', 'VC', 'zweite Runde erneut', MEL % 'lament' + "hart(); await ende(); h.block = 0; o.block = 0; " + MEL % 'lament' + "return [h.block, o.block];", [4, 4], [5, 5])
    await info(t, 'melody', 'VC', 'Leisten-Tooltip Lament', "return [...document.querySelectorAll('[data-m=lament]')].map(e => (e.dataset.tip || e.title || e.textContent).replace(/<[^>]+>/g, ''));")
    CUE = "hart(); await spiel(h, karte(h, 'sgcue'), o); "
    await wert(t, 'melody', 'MCR', 'Cue: +1 Strength beim Ziel', CUE + "return [o.status.strength || 0, o.status.power || 0, h.status.strength || 0];", [0, 0, 0], [1, 0, 0])
    await wert(t, 'melody', 'MCR', 'zweimal Cue = 2', CUE + CUE + "return o.status.strength || 0;", 0, 2)
    await wert(t, 'melody', 'MCR', 'andere Karte: kein Strength', "hart(); await spiel(h, karte(h, 'sghum'), o); return o.status.strength || 0;", 0, 0)
    await info(t, 'melody', 'MCR', 'Wirkung im Angriff nach Cue [Schaden1, Schaden2, strength, Symbol]', CUE + "const e = solo(0, 1, o); const k = o.deck.find(c => CARDS[c.key].type === 'attack').key; await spiel(o, karte(o, k), e); const a = 500 - e.hp; e.hp = 500; await spiel(o, karte(o, k), e); return [a, 500 - e.hp, o.status.strength || 0, !!o.el.querySelector('.st-strength, [data-st=strength]')];")
    DEB = "hart(); o.status.weak = 5; h.status.weak = 5; "
    await wert(t, 'melody', 'SCR', 'Melancholy: 2 statt 1 Stapel', DEB + MEL % 'melancholy' + "return [h.status.weak, o.status.weak];", [4, 4], [3, 3])
    await wert(t, 'melody', 'SCR', 'Lament: Debuffs bleiben', DEB + MEL % 'lament' + "return [h.status.weak, o.status.weak];", [5, 5], [5, 5])
    await info(t, 'melody', 'SCR', 'mit Fortissimo (Basis 2, Text waere 4)', "h.sg.cheer = 20; await spiel(h, karte(h, 'sgfortissimo'), h); " + DEB + MEL % 'melancholy' + "return [h.status.weak, o.status.weak];")

# ---------------- Diss Rapper ----------------
TRG = "const L = hart(); h.sg.cheer = %d; h.sg.boo = %d; h.block = 0; "
PLAY = "await spiel(h, karte(h, 'sgmiccheck'), L[0]); "
async def dissrapper(t):
    await wert(t, 'dissrapper', 'VC', 'Shutdown (10 Boo): +5 Block', TRG % (0, 10) + PLAY + "return [h.block, h.sg.boo, o.block];", [0, 0, 0], [5, 0, 0])
    await wert(t, 'dissrapper', 'VC', 'Boo 8: kein Shutdown', TRG % (0, 8) + PLAY + "return h.block;", 0, 0)
    await wert(t, 'dissrapper', 'VC', 'zwei Shutdowns', TRG % (0, 10) + PLAY + "h.sg.boo = 10; " + PLAY + "return h.block;", 0, 10)
    await info(t, 'dissrapper', 'VC', 'Kombo 10+10 [block, boo, cheer]', TRG % (10, 10) + PLAY + "return [h.block, h.sg.boo, h.sg.cheer];")
    TUM = TRG % (5, 5) + "await spiel(h, karte(h, 'sgduck'), h); return summe();"
    await wert(t, 'dissrapper', 'MCR', 'Tumult 10 Treffer: 40 -> 50', TUM, 40, 50)
    await wert(t, 'dissrapper', 'MCR', 'Tumult zweimal 80 -> 100', TRG % (5, 5) + "await spiel(h, karte(h, 'sgduck'), h); h.sg.cheer = 5; h.sg.boo = 5; await spiel(h, karte(h, 'sgduck'), h); return summe();", 80, 100)
    await wert(t, 'dissrapper', 'MCR', 'ohne Tumult: Mic Check unveraendert', TRG % (0, 0) + PLAY + "return summe();", 5, 5)
    await info(t, 'dissrapper', 'MCR', 'Kombo 10+10 (Ovation +50%)', TRG % (10, 10) + "await spiel(h, karte(h, 'sgduck'), h); return summe();")
    OV = TRG % (10, 0) + "h.hp = h.maxHp - 20; o.hp = o.maxHp - 40; o.block = 0; await spiel(h, karte(h, 'sgduck'), o); const d = stats(karte(h, 'sgduck')).block; return [h.block, o.block - d, h.sg.cheer];"
    await wert(t, 'dissrapper', 'SCR', 'Ovation: 30% -> 35% (fehlt 20/40)', OV, [6, 12, 0], [7, 14, 0])
    await wert(t, 'dissrapper', 'SCR', 'volle HP: kein Block', TRG % (10, 0) + "await spiel(h, karte(h, 'sgmiccheck'), L[0]); return [h.block, o.block];", [0, 0], [0, 0])
    await info(t, 'dissrapper', 'SCR', 'Ovation-Tooltip/Status', "return [STATUS.sgOvation.tip(1), (document.querySelector('.sg-bar, .sgbars') || {}).textContent || ''];")

# ---------------- Pop Idol ----------------
def HIT(dmg, hits, cheer, block=0, front='h'):
    return (("S.formation = [o.id, h.id]; " if front == 'o' else "") + f"solo({dmg}, {hits}, h); h.hp = h.maxHp = 500; h.sg.cheer = {cheer}; h.block = 0; " +
            (f"h.status.gmWard = 0; h.block = {block}; " if block else "") + f"const main = (S.sgSpot || []).slice(); await ende(); return [h.sg.cheer, 500 - h.hp];")
async def popidol(t):
    await info(t, 'popidol', 'VC', 'Spotlight [sgSpot, formation, popidol main?]', "return [S.sgSpot, S.formation, sgInSpotMain(h), sgInSpotMain(o)];")
    await info(t, 'popidol', 'VC', '1 Treffer 5 Schaden, Cheer 12', HIT(5, 1, 12))
    await info(t, 'popidol', 'VC', '3 Treffer, Cheer 20', HIT(5, 3, 20))
    await info(t, 'popidol', 'VC', '1 Treffer, Cheer 4', HIT(5, 1, 4))
    await info(t, 'popidol', 'VC', '1 Treffer, Verbuendeter vorn, Cheer 12', HIT(5, 1, 12, front='o'))
    await info(t, 'popidol', 'VC', '3 Treffer, Verbuendeter vorn, Cheer 20', HIT(5, 3, 20, front='o'))
    await info(t, 'popidol', 'VC', 'voll geblockt (Block 20), Cheer 12', HIT(5, 1, 12, block=20))
    await info(t, 'popidol', 'VC', 'teils geblockt (Block 3 von 5), Cheer 12', HIT(5, 1, 12, block=3))
    await wert(t, 'popidol', 'MCR', 'Kampfstart mit 2 Cheer', "return h.sg.cheer;", 0, 2)
    await info(t, 'popidol', 'MCR', 'Kampfstart, Verbuendeter Spotlight +Cheer, naechste Runde', "hart(); await ende(); return h.sg.cheer;")
    await wert(t, 'popidol', 'SCR', 'Runde 1: vorderster Verbuendeter im Spotlight +3 Block', "return [h.block, o.block];", [0, 0], [0, 3])
    await info(t, 'popidol', 'SCR', 'Runde 2 kein Block', "hart(); await ende(); return [h.block, o.block];")

if __name__ == '__main__': lauf([soulforger, mcr, acolyte, dreamweaver, tidecaller, melody, dissrapper, popidol])
