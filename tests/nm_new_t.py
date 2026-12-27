"""18.12.: Test der 7 neuen Nightmare-Affixe (Frenzied, Disruptive, Plated, Splitting, Hunting, Withering, Siphoning) im echten Spiel,
inklusive Grenzfaellen. Aufruf: python3 tests/nm_new_t.py  (Build vorher: sh tools/build.sh). Gibt je Pruefung OK/FAIL aus."""
import asyncio, json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from startrun import full_specs
from playwright.async_api import async_playwright
STEP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'latejoin.py')).read().split('STEP = """')[1].split('"""')[0]
RES = []
def ok(name, cond, info=''):
    RES.append((name, bool(cond))); print(('OK   ' if cond else 'FAIL ') + name + ('' if cond else '  -> ' + str(info)))

async def boot(p, party, seed=21, force=None, b=None):
    b = b or await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width':1280, 'height':720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' and 'nm' in m.text else None)
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + __import__('os').environ.get('GAME', '/home/claude/src/game.html')); await pg.wait_for_timeout(1200)
    sp = full_specs(party)
    await pg.evaluate("""([seed, specs, force]) => { window.NM_TEST = true; if(force) window.__NM_FORCE = force; OPT.speed = 3;
      const party = Object.keys(specs); dispatch({t:'start', seed, roles:Object.fromEntries(party.map(id => [id, 'host'])), party, specs, mode:'solo', difficulty:'nightmare'}); }""", [seed, sp, force])
    for k in range(150):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(STEP); await pg.wait_for_timeout(150)
    return b, pg, errs

async def wq(pg):
    for i in range(300):
        if not await pg.evaluate("busy()"): return
        await pg.wait_for_timeout(50)

HELP = """window.T = {
  E: () => alive(), H: () => living(),
  give(e, ids){ for(const id of Object.keys(NM_AFX_D)) nmTake(e, id); e.nmSt = {}; for(const id of [].concat(ids)) nmGive(e, id); updateUnit(e); },
  clean(){ for(const e of S.enemies) { for(const id of Object.keys(NM_AFX_D)) nmTake(e, id); e.nmSt = {}; e.block = 0; e.status = {}; } for(const h of heroList()){ h.block = 0; h.status = {}; h.hp = h.maxHp; h.nmDis = 0; } },
};"""

async def main():
    async with async_playwright() as p:
        party = ['knight', 'mage', 'assassin']
        b, pg, errs = await boot(p, party, 21)
        await pg.evaluate(HELP)
        ok('Lauf ist Nightmare', await pg.evaluate("S.difficulty === 'nightmare' && nmOn()"), await pg.evaluate("S.difficulty"))
        # ---------- Registrierung ----------
        NEW = ['frenzied', 'disruptive', 'plated', 'splitting', 'hunting', 'withering', 'siphoning']
        reg = await pg.evaluate("""(N) => N.map(id => { const a = NM_AFX_D[id]; return [id, !!a, !!(a && SVG[a.key] && SVG[a.key].includes('<svg')), !!(a && STATUS[a.key]), !!(a && GLOSS_STATUS.some(g => g[0] === a.key)), !!(NM_AURA_FX[id])]; })""", NEW)
        ok('7 neue Affixe: Daten, Symbol, Status, Glossar, Aura', all(all(r[1:]) for r in reg), reg)
        ok('Insgesamt 24 Affixe', await pg.evaluate("Object.keys(NM_AFX_D).length") == 24)
        ok('Achievement Know Your Fears ohne Splitting (23)', await pg.evaluate("achListNmAffixes().length === 23 && !achListNmAffixes().includes('splitting')"))
        ok('Aura fuer alle 24 Affixe definiert', await pg.evaluate("Object.keys(NM_AFX_D).every(id => NM_AURA_FX[id] && NM_AURA_COL2[id])"))
        # ---------- Zuteilungsregeln ----------
        el = await pg.evaluate("""() => { const e = alive()[0], L = S.enemies;
          const fake = (o) => Object.assign({}, e, o);
          return {normal:nmEligible(e, 'splitting', L), boss:nmEligible(fake({boss:true}), 'splitting', L), elite:nmEligible(fake({elite:true}), 'splitting', L),
                  minion:nmEligible(fake({minion:true}), 'splitting', L),
                  hunt3:nmEligible(e, 'hunting', L), frBoss:nmEligible(fake({boss:true}), 'frenzied', L)}; }""")
        ok('Splitting: normal ja, Boss/Elite/Diener nein', el['normal'] and not el['boss'] and not el['elite'] and not el['minion'], el)
        ok('Hunting mit 3 Helden erlaubt, Frenzied auf Bossen erlaubt', el['hunt3'] and el['frBoss'], el)
        ok('Zweiter Affix nie gleiche Kategorie (Frenzied+Brutal nein, Frenzied+Plated ja)', await pg.evaluate("!nmSecondOk('frenzied','brutal') && nmSecondOk('frenzied','plated') && !nmSecondOk('splitting','withering')"))

        # ---------- Frenzied ----------
        r = await pg.evaluate("""async () => { const bild = () => new Promise(r => setTimeout(r, 120));   /* Anzeige folgt im naechsten Bild (sparsam.js) */ T.clean(); const e = alive()[0]; T.give(e, 'frenzied'); e.intent = {name:'Hit', dmg:20, atk:'normal'};
          const v = e.nmV.frenzied, out = {v};
          e.hp = e.maxHp; out.full = attackValue(e, 20);
          e.hp = Math.ceil(e.maxHp / 2); out.half = attackValue(e, 20);
          e.hp = Math.floor(e.maxHp / 2) - 1; out.below = attackValue(e, 20); updateUnit(e); await bild(); out.hot = e.el.classList.contains('nm-hot');
          e.status.weak = 1; out.weak = attackValue(e, 20); delete e.status.weak;
          e.hp = e.maxHp; updateUnit(e); await bild(); out.cool = !e.el.classList.contains('nm-hot');
          out.intentShow = (() => { e.hp = 1; const h = intentHTML(e).html; e.hp = e.maxHp; return h; })();
          return out; }""")
        ok('Frenzied: volle HP und genau 50 % ohne Bonus', r['full'] == r['half'], r)
        ok('Frenzied: unter 50 % +v%', r['below'] == round(r['full'] * (1 + r['v'] / 100)), r)
        ok('Frenzied + Weak verrechnet', r['weak'] < r['below'] and r['weak'] > 0, r)
        ok('Frenzied: Aura wird unter 50 % heiss und danach wieder normal', r['hot'] and r['cool'], r)
        ok('Frenzied: Intent zeigt den erhoehten Wert', str(r['below']) in r['intentShow'], r['intentShow'][:200])
        # echter Angriff unter 50 %
        r = await pg.evaluate("""async () => { T.clean(); const e = alive()[0], h = living()[0]; T.give(e, 'frenzied'); e.hp = 1; e.intent = {name:'Hit', dmg:10, atk:'normal', tgt:h.id};
          const shown = attackValue(e, 10), hp0 = h.hp; S.actor = e; await enemyAction(e); S.actor = null; return {shown, lost:hp0 - h.hp}; }""")
        await wq(pg)
        ok('Frenzied: echter Treffer = angezeigter Wert', r['lost'] == r['shown'], r)

        # ---------- Hunting ----------
        r = await pg.evaluate("""() => { T.clean(); const e = alive()[0], L = formationLiving(); T.give(e, 'hunting');
          L[0].hp = L[0].maxHp; L[1].hp = 5; L[2].hp = 6; e.nmSt.hunt = null;
          const out = {};
          out.lowest = (nmHunted(e) || {}).id; out.expect = L[1].id;
          e.nmSt.hunt = L[1].id;
          out.normal = atkTargets(e, {dmg:8, atk:'normal'}).map(x => x[0].id);
          out.pierce = atkTargets(e, {dmg:8, atk:'pierce'}).map(x => x[0].id + ':' + x[1]);
          out.aoe = atkTargets(e, {dmg:8, atk:'aoe'}).length; out.front = atkTargets(e, {dmg:8, atk:'front'})[0][0].id; out.frontExp = L[0].id;
          e.intent = {dmg:10, atk:'normal'}; out.bonus = attackValue(e, 10); e.intent = {dmg:10, atk:'aoe'}; out.aoeVal = attackValue(e, 10);
          e.intent = {dmg:10, atk:'normal'}; out.tip = intentHTML(e).tipHtml || '';
          // Taunt
          L[0].status.taunt = 1; out.taunt = atkTargets(e, {dmg:8, atk:'normal'}).map(x => x[0].id); out.tauntVal = attackValue(e, 10); delete L[0].status.taunt;
          // Beute stirbt -> naechste mit wenigsten HP
          L[1].dead = true; L[1].hp = 0; out.after = (nmHunted(e) || {}).id; out.afterExp = L[2].id; L[1].dead = false; L[1].hp = L[1].maxHp;
          out.v = e.nmV.hunting; return out; }""")
        ok('Hunting: Beute = wenigste HP', r['lowest'] == r['expect'], r)
        ok('Hunting: normaler Angriff trifft die Beute', r['normal'] == [r['expect']], r)
        ok('Hunting: Pierce trifft Beute + dahinter halb', r['pierce'][0] == r['expect'] + ':1', r)
        ok('Hunting: Area trifft alle, Front bleibt vorne', r['aoe'] == 3 and r['front'] == r['frontExp'], r)
        ok('Hunting: +v% nur auf Einzelangriff', r['bonus'] == round(r['aoeVal'] * (1 + r['v'] / 100)) and r['aoeVal'] == 10 or r['bonus'] > r['aoeVal'], r)
        ok('Hunting: Taunt hat Vorrang, kein Bonus', r['taunt'] == ['knight'] and r['tauntVal'] == r['aoeVal'], r)
        ok('Hunting: Beute tot -> naechster Schwaechster', r['after'] == r['afterExp'], r)
        ok('Hunting: Intent-Tooltip nennt die Beute', 'Hunting' in r['tip'], r['tip'][-200:])

        # ---------- Plated ----------
        r = await pg.evaluate("""() => { T.clean(); const e = alive()[0], h = living()[0]; T.give(e, 'plated'); e.maxHp = e.hp = 999; e.passive.armor = 0;
          const v = e.nmV.plated, lost = []; S.actor = h;
          for(let i = 0; i < 6; i++){ const a = e.hp; dealDamage(e, 10); lost.push(a - e.hp); }
          const small = (() => { const a = e.hp; dealDamage(e, 2); return a - e.hp; })();
          S.dotTick = true; const a = e.hp; dealDamage(e, 10); const dot = a - e.hp; S.dotTick = false;
          S.round++; const b0 = e.hp; dealDamage(e, 10); const next = b0 - e.hp; S.round--;
          S.actor = null; return {v, lost, small, dot, next}; }""")
        ok('Plated: Treffer 1-3 voll, ab dem 4. um v weniger', r['lost'][:3] == [10, 10, 10] and all(x == 10 - r['v'] for x in r['lost'][3:]), r)
        ok('Plated: Mindestens 1 Schaden', r['small'] == 1, r)
        ok('Plated: DoT-Ticks zaehlen nicht und werden nicht reduziert', r['dot'] == 10, r)
        ok('Plated: neue Runde setzt den Zaehler zurueck', r['next'] == 10, r)
        # ---------- Withering ----------
        r = await pg.evaluate("""() => { T.clean(); const E = alive(), h = living()[0]; T.give(E[0], 'withering'); const v = E[0].nmV.withering;
          const out = {v}; h.hp = 10; heal(h, 10); out.one = h.hp - 10;
          h.hp = 10; heal(h, 1); out.tiny = h.hp - 10;
          if(E[1]){ T.give(E[1], 'withering'); E[1].nmV.withering = 60; h.hp = 10; heal(h, 10); out.two = h.hp - 10; T.give(E[1], []); }
          const e0 = E[0]; e0.hp = 10; heal(e0, 10); out.enemy = e0.hp - 10;
          e0.dead = true; h.hp = 10; heal(h, 10); out.dead = h.hp - 10; e0.dead = false; e0.hp = e0.maxHp;
          return out; }""")
        ok('Withering: Heilung um v% schwaecher', r['one'] == round(10 * (1 - r['v'] / 100)), r)
        ok('Withering: Mindestheilung 1', r['tiny'] == 1, r)
        ok('Withering: zwei Gegner -> staerkster zaehlt, nicht gestapelt', r.get('two') in (None, 4), r)
        ok('Withering: Gegner-Heilung unveraendert', r['enemy'] == 10, r)
        ok('Withering: nach Tod wieder volle Heilung', r['dead'] == 10, r)

        # ---------- Siphoning (stiehlt jeden Buff; Klassen-Ressourcen werden nur verringert) ----------
        SIPH = """async ([buffs, dmg, blockIt]) => { T.clean(); const E = alive(), e = E[0], h = living()[0]; T.give(e, 'siphoning'); e.nmV.siphoning = 1;
          for(const x of E.slice(1)) T.give(x, []);
          Object.assign(h.status, buffs); if(blockIt) h.block = 999; e.intent = {name:'Hit', dmg:dmg || 6, atk:'normal', tgt:h.id};
          S.actor = e; await enemyAction(e); S.actor = null; h.block = 0;
          const pick = k => [h.status[k] || 0, e.status[k] || 0];
          return {h:{...h.status}, e:{...e.status}, pick:Object.fromEntries(Object.keys(buffs).map(k => [k, pick(k)]))}; }"""
        r = await pg.evaluate(SIPH, [{'power':3}, 6, False]); await wq(pg)
        ok('Siphoning: Might wird gestohlen und bleibt Might (kein Umwandeln)', r['pick']['power'] == [2, 1] and not r['e'].get('strength'), r)
        r = await pg.evaluate("""async () => { const e = alive()[0], h = living()[0]; T.give(e, []); e.status = {power:2}; e.intent = {name:'Hit', dmg:6, atk:'normal', tgt:h.id};
          const v = attackValue(e, 6); h.block = 0; const hp0 = h.hp; S.actor = e; await enemyAction(e); S.actor = null; return {v, lost:hp0 - h.hp, left:e.status.power || 0}; }"""); await wq(pg)
        ok('Siphoning: gestohlenes Might wirkt beim Gegner (+4 je Stapel) und ist danach weg', r['v'] == 6 + 8 and r['lost'] == 14 and r['left'] == 0, r)
        r = await pg.evaluate(SIPH, [{'guard':3}, 6, False]); await wq(pg)
        ok('Siphoning: Guard wird gestohlen (Held 3 -1 durch den Treffer -1 gestohlen = 1, Gegner 1)', r['pick']['guard'] == [1, 1], r)
        r = await pg.evaluate("""() => { const e = alive()[0], h = living()[0]; e.status = {guard:2}; e.maxHp = e.hp = 500; S.actor = h; const a = e.hp; dealDamage(e, 20); const d1 = a - e.hp; const b0 = e.hp; dealDamage(e, 20); const d2 = b0 - e.hp; const c0 = e.hp; dealDamage(e, 20); const d3 = c0 - e.hp; S.actor = null; return {d1, d2, d3, left:e.status.guard || 0}; }""")
        ok('Siphoning: Guard auf Gegner = 20 %/10 % weniger, je Treffer -1', r['d1'] == 16 and r['d2'] == 18 and r['d3'] == 20 and r['left'] == 0, r)
        r = await pg.evaluate(SIPH, [{'gmWard':2}, 6, False]); await wq(pg)
        ok('Siphoning: Ward wird gestohlen', r['pick']['gmWard'] == [1, 1], r)
        r = await pg.evaluate("""() => { const e = alive()[0], h = living()[0]; e.status = {gmWard:1}; S.actor = h; applyStatus(e, 'weak', 2); const w1 = e.status.weak || 0; applyStatus(e, 'weak', 2); const w2 = e.status.weak || 0; S.actor = null; return {w1, w2, ward:e.status.gmWard || 0}; }""")
        ok('Siphoning: Ward auf Gegner verhindert den naechsten Debuff', r['w1'] == 0 and r['w2'] == 2 and r['ward'] == 0, r)
        r = await pg.evaluate(SIPH, [{'thorns':8}, 6, False]); await wq(pg)
        ok('Siphoning: Thorns (Wert-Buff) 25 % gestohlen: 8 -> 6, Gegner 2', r['pick']['thorns'] == [6, 2], r)
        r = await pg.evaluate("""async () => { const e = alive()[0], h = living()[0]; h.status = {}; h.block = 0; e.maxHp = e.hp = 500; const a = h.hp; S.actor = h; dealDamage(e, 5); S.actor = null; const lost = a - h.hp;
          S.dotTick = true; const b = h.hp; S.actor = h; dealDamage(e, 5); S.actor = null; S.dotTick = false; const dot = b - h.hp;
          e.intent = {name:'Wait', block:1}; S.actor = e; await enemyAction(e); S.actor = null; const still = e.status.thorns || 0;
          S.round++; e.intent = {name:'Wait', block:1}; S.actor = e; await enemyAction(e); S.actor = null; S.round--; return {lost, dot, still, gone:e.status.thorns || 0}; }"""); await wq(pg)
        ok('Siphoning: gestohlene Thorns treffen den angreifenden Helden (nicht bei DoT)', r['lost'] == 2 and r['dot'] == 0, r)
        ok('Siphoning: gestohlene Thorns halten bis zum Ende seines naechsten Zugs', r['still'] == 2 and r['gone'] == 0, r)
        r = await pg.evaluate(SIPH, [{'veil':20}, 6, False]); await wq(pg)
        ok('Siphoning: Veil 20 % -> Held 15, Gegner 5', r['pick']['veil'] == [15, 5], r)
        r = await pg.evaluate("""() => { const e = alive()[0], h = living()[0]; e.status = {veil:20}; e.maxHp = e.hp = 500; S.actor = h; const a = e.hp; dealDamage(e, 10); S.actor = null; return a - e.hp; }""")
        ok('Siphoning: Veil auf Gegner = weniger Schaden', r == 8, r)
        r = await pg.evaluate(SIPH, [{'fury':5}, 6, False]); await wq(pg)
        ok('Siphoning: Fury (Klassen-Ressource) wird nur verringert', r['pick']['fury'][0] <= 5 and r['pick']['fury'][1] == 0 and r['e'].get('fury') is None, r)
        r = await pg.evaluate(SIPH, [{'momentum':4}, 6, False]); await wq(pg)
        ok('Siphoning: Momentum wird nur verringert', r['pick']['momentum'] == [3, 0], r)
        r = await pg.evaluate(SIPH, [{'strength':3}, 6, False]); await wq(pg)
        ok('Siphoning: Strength (kampflang) wird nicht gestohlen', r['pick']['strength'] == [3, 0], r)
        r = await pg.evaluate(SIPH, [{'hot':6}, 6, False]); await wq(pg)
        r2 = await pg.evaluate("""async () => { const e = alive()[0], h = living()[0]; e.hp = e.maxHp - 20; const a = e.hp; e.intent = {name:'Wait', block:1}; S.actor = e; await enemyAction(e); S.actor = null; return {healed:e.hp - a, left:e.status.hot || 0}; }"""); await wq(pg)
        ok('Siphoning: Heal over Time (Power) wird nicht gestohlen', r['pick']['hot'] == [6, 0] and r2['healed'] == 0, (r, r2))
        r = await pg.evaluate(SIPH, [{'insight':2, 'weak':2}, 6, False]); await wq(pg)
        ok('Siphoning: Power-Effekte und Debuffs bleiben unangetastet', r['pick']['insight'] == [2, 0] and r['pick']['weak'][0] == 2, r)
        r = await pg.evaluate(SIPH, [{'power':3}, 6, True]); await wq(pg)
        ok('Siphoning: geblockter Treffer stiehlt nichts', r['pick']['power'] == [3, 0], r)
        r = await pg.evaluate(SIPH, [{}, 6, False]); await wq(pg)
        ok('Siphoning: ohne Buff passiert nichts', not any(k in r['e'] for k in ('power', 'guard', 'thorns')), r)
        r = await pg.evaluate("""async () => { T.clean(); const e = alive()[0], h = living()[0]; T.give(e, 'siphoning'); e.nmV.siphoning = 2; h.status.power = 5;
          e.intent = {name:'Flurry', dmg:2, hits:3, atk:'normal', tgt:h.id}; S.actor = e; await enemyAction(e); S.actor = null; return {h:h.status.power || 0, e:e.status.power || 0}; }"""); await wq(pg)
        ok('Siphoning: Mehrfachtreffer stiehlt je Treffer (v=2: 3x2 von 5 Might -> alles weg, Rest verbraucht)', r['h'] == 0, r)
        r = await pg.evaluate("""() => { const h = living()[0]; h.status = {power:2, guard:1, fury:3, thorns:4, insight:2, weak:1}; return nmSiphPool(h); }""")
        ok('Siphoning: Auswahl-Liste enthaelt Buffs und Ressourcen, keine Debuffs/Power-Effekte', set(r) == {'power', 'guard', 'fury', 'thorns'}, r)

        r = await pg.evaluate("""() => { const e = alive()[0], h = living()[0]; const keys = Object.keys(NM_SX_TIP); const bad = [];
          for(const k of keys){ if(!STATUS[k]) continue; e.status = {[k]:3}; e.nmSiT = {[k]:S.round}; const tipsOf = u => { const d = document.createElement('div'); d.innerHTML = statusHTML(u); return [...d.querySelectorAll('.status')].map(x => (x.dataset.tip || '') + ' ' + (x.dataset.tiph ? decodeURIComponent(x.dataset.tiph) : '')).join(' | '); }; const html = tipsOf(e);
            if(/this hero|your next|your turn|\\byou\\b|\\byour\\b/i.test(html.replace(/<[^>]+>/g, ' ')) || !html.includes('Stolen by Siphoning')) bad.push(k); }
          e.status = {}; e.nmSiT = {}; h.status = {veil:20, guard:2}; const hh = (() => { const d = document.createElement('div'); d.innerHTML = statusHTML(h); return [...d.querySelectorAll('.status')].map(x => x.dataset.tip || '').join(' | '); })(); h.status = {};
          return {bad, n:keys.length, heroKeeps:hh.includes('Veil') && !hh.includes('Stolen by Siphoning')}; }""")
        ok('Siphoning: Tooltips gestohlener Buffs auf Gegnern ohne Helden-Text (%d Buffs)' % r['n'], not r['bad'], r)
        ok('Siphoning: Helden behalten ihren eigenen Tooltip-Text', r['heroKeeps'], r)

        # ---------- Splitting ----------
        r = await pg.evaluate("""() => { T.clean(); const n0 = alive().length, e = alive().find(x => x.key.startsWith('b_')); if(!e) return {skip:1}; T.give(e, 'splitting'); const v = e.nmV.splitting;
          const max = e.maxHp; S.actor = living()[0]; e.hp = 0; killEnemy(e); S.actor = null;
          const kids = S.enemies.filter(x => x.nmSplit && !x.dead);
          return {v, n0, n1:alive().length, kids:kids.map(k => [k.key === e.key, k.hp, k.maxHp, (k.nmAfx || []).length, !!k.el && k.el.isConnected]), exp:Math.max(1, Math.round(max * v / 100))}; }""")
        ok('Splitting: zwei Kopien mit v% max HP, ohne Affixe, sichtbar', len(r['kids']) == 2 and all(k[0] and k[1] == r['exp'] and k[2] == r['exp'] and k[3] == 0 and k[4] for k in r['kids']), r)
        ok('Splitting: Gegnerzahl +1 (1 tot, 2 neu)', r['n1'] == r['n0'] + 1, r)
        r = await pg.evaluate("""() => { const L = alive(); const e = L.find(x => x.key.startsWith('b_') && !x.nmSplit) || L[0]; T.give(e, 'splitting');
          // Grenzfall: Feld voll (MAX_ENEMIES)
          const fill = []; while(alive().length < MAX_ENEMIES){ const m = makeEnemy(BT[String(e.key).slice(2)], 1); S.enemies.push(m); const el = buildUnit(m, false); document.getElementById('enemySide').appendChild(el); rollIntent(m); updateUnit(m); fill.push(m); }
          const before = S.enemies.length; S.actor = living()[0]; e.hp = 0; killEnemy(e); S.actor = null;
          const added = S.enemies.length - before;
          return {added, alive:alive().length}; }""")
        ok('Splitting: volles Feld -> nur so viele Kopien wie Platz (hier 1)', r['added'] == 1 and r['alive'] == 5, r)
        r = await pg.evaluate("""async () => { // letzter Gegner mit Splitting: Kampf darf nicht gewonnen sein
          T.clean(); const L = alive(); for(const x of L.slice(1)){ x.hp = 0; S.actor = living()[0]; killEnemy(x); } S.actor = null;
          const e = alive()[0]; T.give(e, 'splitting'); S.actor = living()[0]; e.hp = 0; killEnemy(e); S.actor = null;
          return {alive:alive().length, phase:S.phase, kids:alive().every(x => x.nmSplit)}; }""")
        ok('Splitting: letzter Gegner teilt sich -> Kampf geht weiter', r['alive'] == 2 and r['kids'] and r['phase'] != 'won', r)

        # ---------- Disruptive (ganzer Zugablauf) ----------
        r = await pg.evaluate("""async () => { T.clean(); const E = alive(), h = heroList().find(x => x.id === 'mage');
          for(const e of E) T.give(e, 'disruptive');
          const e = E[0]; e.intent = {name:'Flurry', dmg:2, hits:3, atk:'normal', tgt:h.id}; S.actor = e; await enemyAction(e); S.actor = null;
          const a = h.nmDis; h.block = 999; if(E[1]){ E[1].intent = {name:'Hit', dmg:2, atk:'normal', tgt:h.id}; S.actor = E[1]; await enemyAction(E[1]); S.actor = null; } const b = h.nmDis;
          if(E[1]){ E[1].intent = {name:'Hit', dmg:2, atk:'normal', tgt:h.id}; S.actor = E[1]; await enemyAction(E[1]); S.actor = null; } const c = h.nmDis; h.block = 0;
          return {a, b, c, n:E.length}; }""")
        ok('Disruptive: Mehrfachtreffer zaehlt einmal', r['a'] == 1, r)
        ok('Disruptive: auch geblockter Angriff stoert; hoechstens 2', r['n'] < 2 or (r['b'] == 2 and r['c'] == 2), r)
        await pg.evaluate("for(const e of alive()) T.give(e, []); window.__NM_FORCE = null;")
        # Zug beenden -> Gegner handeln -> neuer Zug: h.nmDis wird beim Ziehen eingeloest
        await pg.evaluate("""() => { const h = heroList().find(x => x.id === 'mage'); h.nmDis = 2; for(const x of heroList()) if(!x.dead && !x.turnDone) dispatch({t:'end', h:x.id}); }""")
        for k in range(80):
            if await pg.evaluate("S.phase==='hero' && !busy() && heroList().some(x => !x.dead && !x.turnDone)"): break
            await pg.wait_for_timeout(150)
        r = await pg.evaluate("""() => { const h = heroList().find(x => x.id === 'mage'); const D = h.hand.filter(c => c.nmDis);
          return {n:D.length, pend:h.nmDis, cost:D.map(c => [cardD(c).cost, stats(c).cost]), phase:S.phase, round:S.round}; }""")
        ok('Disruptive: 2 Karten der neuen Hand kosten 1 mehr', r['n'] == 2 and all(c[1] == c[0] + 1 for c in r['cost']) and r['pend'] == 0, r)
        r2 = await pg.evaluate("""async () => { const h = heroList().find(x => x.id === 'mage'); S.active = 'mage'; try { renderHand(); } catch(e){}
          await sleep(200); const els = [...document.querySelectorAll('#hand .card .cost.more')].length;
          const c = h.hand.find(c => c.nmDis), e0 = h.energy, need = stats(c).cost; h.energy = need; const i = h.hand.indexOf(c);
          const tgt = alive()[0]; dispatch({t:'play', h:'mage', card:c.id, target:(stats(c).dmg ? tgt.id : 'mage')}); await sleep(900);
          return {els, spent:need - h.energy, need, played:!h.hand.includes(c)}; }""")
        await wq(pg)
        ok('Disruptive: Kosten auf der Karte als "mehr" markiert', r2['els'] >= 1, r2)
        ok('Disruptive: Ausspielen kostet die erhoehten Kosten', r2['played'] and r2['spent'] == r2['need'], r2)
        await pg.screenshot(path='/tmp/fx/test_disruptive_hand.png')
        r = await pg.evaluate("""() => { nmClearDis(); return heroList().every(h => [...h.hand, ...h.draw, ...h.discard].every(c => !c.nmDis)); }""")
        ok('Disruptive: Aufraeumen entfernt alle Markierungen', r)

        ok('Keine Fehler bisher', not errs, errs[:5])
        await pg.close()

        # ---------- Echte Kaempfe mit erzwungenem Affix (Bot spielt), je Affix ein Lauf ----------
        for i, aff in enumerate(NEW + [['frenzied', 'plated'], ['hunting', 'withering'], ['siphoning', 'splitting']]):
            b2, pg2, er2 = await boot(p, ['knight', 'mage'] if aff != 'hunting' else ['knight', 'mage', 'assassin'], 31 + i, aff, b)
            await pg2.evaluate("for(const h of heroList()) h.status.power = 2")
            rooms = await pg2.evaluate("S.room")
            for k in range(260):
                ph = await pg2.evaluate(STEP); await pg2.wait_for_timeout(60)
                if await pg2.evaluate("S.room") >= rooms + 2 or await pg2.evaluate("!S.runActive"): break
            st = await pg2.evaluate("""() => ({room:S.room, run:S.runActive, nan:[...heroList(), ...S.enemies].some(u => !Number.isFinite(u.hp) || !Number.isFinite(u.maxHp)), afx:S.enemies.map(e => (e.nmAfx || []).join('+')).join(','),
              costs:heroList().some(h => h.hand.some(c => !Number.isFinite(stats(c).cost)))})""")
            ok(f'Kaempfe mit {aff}: keine Fehler, keine NaN-Werte', not er2 and not st['nan'] and not st['costs'], (er2[:3], st))
            await pg2.close()

        # Determinismus/Koop: tests/coop_long2.py mit --diff nightmare und erzwungenen Affixen (GAME-Kopie mit window.__NM_FORCE)
        await b.close()
    bad = [n for n, c in RES if not c]
    print(f'\n{len(RES) - len(bad)}/{len(RES)} OK' + ('' if not bad else '  FAIL: ' + '; '.join(bad)))
asyncio.run(main())
