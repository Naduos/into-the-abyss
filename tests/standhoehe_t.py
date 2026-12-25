"""Standhoehe (Regel 17d): Stehende beruehren den Boden, nur Flieger schweben. Dauerhafter Test, bei jedem neuen oder umgezeichneten Gegner laufen lassen.
   GAME=/pfad/g.html python3 tests/standhoehe_t.py [gegner ...]        ohne Angabe: alle Gegner, Diener, Elites, Event-Gegner, Bosse und Helden (mehrere Minuten)
     Gruppen: normal minion elite event boss helden            einzelne Schluessel: oakshield thornwood khepri gearheart gladiator ...
   JS=a.js,b.js   Entwurfsdateien, die nach dem Laden dazukommen (in dieser Reihenfolge)
   ATK=0          ohne Angriff (nur Ruhe und Atmen)       OUTF=x.json  Messwerte       BILD=ordner  Bild je Figur       TEIL=1/3  nur ein Teil der Liste
   Gemessen im echten Kampf bei 1280x720, Licht aus: Unterkante der Figur (ohne Schatten) gegen die Mitte ihres Bodenschattens, dazu Unterkante gegen die gemeinsame Bodenlinie.
     Ruhe = Median aus 6 Zeitpunkten (Atmen: Spanne dieser Werte), danach dasselbe nach einem Angriff. Rueckgabewert 1 bei Fehlern.
   Unbekannte neue Gegner gelten als Stehende; wer wirklich fliegt, kommt in FLIEGER (einzige Stelle) und braucht im Spiel flyer:true (abgesetzter Schatten aus flyshadow.js) oder einen abgesetzten Schatten im Bild."""
import sys, os, asyncio, json, io, statistics
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
FLIEGER = set('''imp drone nightbat bloodbat batmother moaningwraith shade banshee dustdjinn miragedjinn hawkform '''.split())
WECHSELT = set('phantomduel masterhouse'.split())   # fest steht er, als Phantom schwebt er: beides erlaubt, aber entweder ganz am Boden oder mit Abstand
SOCKEL = set('''hero:rift spiritbear'''.split())        # stehen auf einer gezeichneten Scheibe oder Wolke, die unter die Schattenmitte reicht
LOCKER = set('''ommathra omshard boss hero:dreamweaver'''.split())   # Fangarme, Kristall, Umhangspitzen: Unterkante bewegt sich selbst; colossalworm graebt sich beim Angriff ein (8 px)
GETRAGEN = set('''grimrider sunking'''.split())   # sitzen auf einer anderen Figur, kein eigener Boden
TOL_S, TOL_B, TOL_A, TOL_V, TOL_X = 6, 4.6, 2.5, 2.5, 16   # Fuss zu Schattenmitte, Fuss zu Bodenlinie, Atmen (Fuesse), Versatz nach Angriff, Schatten seitlich neben den Fuessen (px)
LINIE = {'gegner':-5, 'held':-10}                # Fussunterkante gegen die Oberkante des Namensschilds: gemeinsame Bodenlinie je Seite
HOCH = 14                                        # so viel Luft muss ein Flieger mindestens haben
CSS = '''.unit.stealthed .sprite>svg.hr-fig{opacity:1!important}   /* Nightblade startet unsichtbar: durchscheinend findet die Messung seine Fuesse nicht */
#tipLayer,#tutLayer,#biomeIntro{display:none!important}
html.sth,html.sth body,html.sth #stage{background:transparent!important}html.sth *{visibility:hidden!important}html.sth .sth-on .sprite{filter:none!important}
html.sth .sth-on .sprite>svg,html.sth .sth-on .sprite>svg *{visibility:visible!important}html.sth .sth-on .sprite>svg{filter:none!important}html.sth .sth-on,html.sth .sth-on .sprite,html.sth .sth-on .sprite>svg{opacity:1!important}html.sth .sth-sh,html.sth .sth-sh *,html.sth .lt-r,html.sth .lt-sh{visibility:hidden!important}'''
LISTE = '''() => { const o = {normal:Object.keys(BIOME_ENEMIES), minion:Object.keys(MINIONS), elite:Object.keys(BE), event:['smith', 'demon', 'crystalgiant', 'spiritbear', 'masterhouse'], boss:[], helden:[]};
  o.boss = ['wolfform', 'bearform', 'serpentform', 'hawkform', 'malgrath1', 'malgrath2', 'malgrath3', 'vaelor', 'khepri1', 'khepri2', 'khepri3', 'gearheart1', 'gearheart2', 'gearheart3', 'ommathra', 'omshard', ...Object.keys(SVG).filter(k => k.startsWith('b_echo_')).map(k => k.slice(2))];
  o.normal = o.normal.filter(k => !MINIONS[k]); return o; }'''
MK = '''k => { const side = document.getElementById('enemySide'); S.enemies.forEach(e => e.el && e.el.remove()); S.enemies.length = 0;
  const E = {smith:() => { const e = makeEnemy(SMITH, 1, {elite:true}); e.efk = 'smith'; return [e]; }, demon:() => [makeEnemy(EV_DEMON, 1, {elite:true})], crystalgiant:() => [makeEnemy(EV_CRYSTAL_GIANT, 1, {elite:true})], spiritbear:() => [makeEnemy(EV_SPIRIT_BEAR, 1, {elite:true})], vaelor:() => [makeEnemy(AEGIS_BOSS, 1)]};
  E.masterhouse = () => { const e = makeEnemy(BE.phantomduel, 1, {elite:true}); e.efk2 = 'master'; return [e]; };
  for(const f of ['wolf', 'bear', 'serpent', 'hawk']) E[f + 'form'] = () => { const e = makeEnemy(SHIFTER_BOSS, 1); e.form = f; e.key = f + 'form'; return [e]; };
  for(const ph of [1, 2, 3]) E['malgrath' + ph] = () => { const e = makeEnemy(BOSS, 1); e.phase = ph; return [e]; };
  const L = E[k] ? E[k]() : BE[k] ? (BE[k].parts && k !== 'conductor' ? BE[k].parts : [BE[k]]).map(p => makeEnemy(p, 1, {elite:true})) : [makeEnemy(BT[k] || MINIONS[k] || BIOME_ENEMIES[k], 1)];
  side.classList.remove('crowd', 'joined'); for(const e of L){ if(MINIONS[k]) e.minion = true; S.enemies.push(e); side.appendChild(buildUnit(e, false)); }
  S.enemies.forEach(e => { try { rollIntent(e); } catch(x){} updateUnit(e); }); fitEnemySide(); }'''
BOSS = '''async a => { const [boss, ph] = a, b = {khepri:'desert', gearheart:'citadel'}[boss]; hideAllScreens(); S.over = false; S.phase = 'map'; S.enemies = []; S.biome = b; BIOMES[b].boss = boss; setBiomeBg(b); S.room = 8; S.biomeFor = null; for(const h of heroList()){ h.dead = false; h.maxHp = 400; h.hp = 400; h.status = {}; } startFight('boss'); }'''
OMM = '''k => { hideAllScreens(); S.biome = 'deep'; setBiomeBg('deep'); const side = document.getElementById('enemySide'); S.enemies.forEach(e => e.el && e.el.remove()); S.enemies.length = 0;
  const e = makeEnemy(k === 'ommathra' ? BIOME_BOSSES.ommathra : {key:'b_' + k, name:k, hp:30, passive:{}, ai:() => null}, 1); S.enemies.push(e); side.appendChild(buildUnit(e, false)); fitEnemySide(); }'''
PHASE = '''async q => { const e = S.enemies.find(x => x.boss); e.phase = q; e.hp = Math.floor(e.maxHp * (q === 2 ? .62 : .3)); await BOSS_PHASES[e.key === 'b_khepri' ? 'khepri' : e.key][q].enter(e); updateUnit(e); }'''
# Schatten suchen und markieren, Bodenlinie und Ausschnitt melden
INFO = '''() => { const st = document.querySelector('#stage').getBoundingClientRect(), k = st.width / 1280; document.querySelectorAll('.sth-sh').forEach(e => e.classList.remove('sth-sh'));
  return [...document.querySelectorAll('#enemySide > .unit:not(.dead):not(.c3gone), #playerSide > .unit.player')].map((el, i) => { const v = el.querySelector('.sprite > svg'); if(!v) return null; el.dataset.sth = i; const r = v.getBoundingClientRect(); if(!r.width) return null; let sy = null, sx = null, sr = 0, sw = 0;
    const lum = f => { const m = /^rgba?\\(([\\d.]+), ([\\d.]+), ([\\d.]+)/.exec(f); return m ? (+m[1]) * .3 + m[2] * .59 + m[3] * .11 : /url/.test(f) ? 0 : 99; };
    for(const e of v.querySelectorAll('ellipse,path')){ const q = e.getBoundingClientRect(), c = getComputedStyle(e); if(q.width < r.width * .2 || q.width < q.height * 3.2 || q.top + q.height / 2 < r.top + r.height * .72) continue; if(e.tagName === 'path' && !/shadow|gsh/.test(e.getAttribute('class') || '')) continue;
      let op = 1; for(let n = e; n !== v; n = n.parentNode) op *= +getComputedStyle(n).opacity; op *= +c.fillOpacity || 1; if(!(lum(c.fill) < 42 && (op < .75 || /url/.test(c.fill))) || c.stroke !== 'none') continue; if(e.closest('defs,clipPath,mask')) continue;
      e.classList.add('sth-sh'); if(getComputedStyle(e).display !== 'none' && q.width > sw){ sw = q.width; sx = q.left + q.width / 2; sy = q.top + q.height / 2; sr = q.height / 2; } }
    const g = el.querySelector('.fly-gr i'); if(g && el.classList.contains('flyer')){ const q = g.getBoundingClientRect(); sx = q.left + q.width / 2; sy = q.top + q.height / 2; sr = q.height / 2; }
    v.querySelectorAll('.gsh,.gshadow').forEach(e => e.classList.add('sth-sh'));
    const un = el.querySelector('.uname').getBoundingClientRect(), id = (el.className.match(/(?:k|hero)-([\\w]+)/) || [])[1] || '?', u = [...S.enemies, ...heroList()].find(x => x.el === el) || {};
    return {i, id:el.classList.contains('player') ? 'hero:' + (u.spec || id) : (u.efk2 === 'master' ? 'masterhouse' : u.elk || u.key || id).replace(/^b_/, '') , fly:el.classList.contains('flyer'), sy, sx, sw, sr, r:[r.left, r.top, r.width, r.height], un:un.top, k}; }).filter(Boolean); }'''
PARTS = {}
async def shot(pg, i, r):
    x, y = max(0, r[0] - 30), max(0, r[1] - 20); w, h = min(1280 - x, r[2] + 60), min(720 - y, r[3] + 60)
    await pg.evaluate("i => { document.documentElement.classList.add('sth'); const e = document.querySelector(`[data-sth=\"${i}\"]`); if(e) e.classList.add('sth-on'); }", i)
    b = await pg.screenshot(clip=dict(x=x, y=y, width=max(1, w), height=max(1, h)), omit_background=True)
    await pg.evaluate("() => { document.documentElement.classList.remove('sth'); document.querySelectorAll('.sth-on').forEach(e => e.classList.remove('sth-on')); }")
    a = np.array(Image.open(io.BytesIO(b)).convert('RGBA')); m = (a[..., 3] > 200).sum(1); rows = np.where(m >= 5)[0]
    if not len(rows): return None, None
    f = np.where((a[max(0, rows[-1] - 13):rows[-1] + 1, :, 3] > 200).any(0))[0]; return float(y + rows[-1] + 1), float(x + (f[0] + f[-1]) / 2)   # Unterkante, Mitte der Fuesse
async def messen(pg, n, hero=False, bild=None):
    R = {}
    for t in range(n):
        for u in await pg.evaluate(INFO):
            if u['id'].startswith('hero:') != hero: continue
            y, fx = await shot(pg, u['i'], u['r']); d = R.setdefault((u['i'], u['id']), dict(u, y=[], s=[], fx=[])); d['s'].append(u['sy'])
            if y is not None: d['y'].append(y); d['fx'].append(fx)
        await pg.wait_for_timeout(330)
    return R
async def warten(pg):
    for _ in range(150):
        if await pg.evaluate("S.phase === 'hero' && !busy()"): return
        await pg.wait_for_timeout(100)
async def main():
    fails = []; out = {}; arg = sys.argv[1:]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio']); pg = await b.new_page(viewport=dict(width=1280, height=720)); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.route(lambda u: not u.startswith(('file:', 'data:', 'blob:')), lambda r: r.abort())
        await pg.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true})); }catch(e){}")
        await pg.goto('file://' + os.path.abspath(GAME)); await pg.wait_for_timeout(1200)
        for f in filter(None, os.environ.get('JS', '').split(',')): await pg.add_script_tag(path=f)
        await pg.add_style_tag(content=CSS); G = await pg.evaluate(LISTE); SP = await pg.evaluate("() => { const o = {}; for(const c of Object.keys(SPECS)) o[c] = Array.isArray(SPECS[c]) ? SPECS[c].map(s => s.id || s) : Object.keys(SPECS[c]); return o; }")
        hs = [(c, s) for c, l in SP.items() for s in l]; L = []; H = []
        for a in arg or list(G):
            if a == 'helden': H += hs
            elif a in G: L += G[a]
            elif any(s == a or c == a for c, s in hs): H += [(c, s) for c, s in hs if a in (c, s)]
            elif a in ('khepri', 'gearheart', 'malgrath'): L += [a + str(i) for i in (1, 2, 3)]
            else: L.append(a)
        if os.environ.get('TEIL'): i, n = map(int, os.environ['TEIL'].split('/')); L = L[i - 1::n]; H = H[i - 1::n]
        async def start(party, specs): 
            await pg.evaluate("a => { OPT.speed = 3; OPT.light = 0; dispatch({t:'start', seed:7, roles:Object.fromEntries(a.p.map(i => [i, 'host'])), party:a.p, mode:'solo', specs:a.s}); }", dict(p=party, s=specs)); await pg.wait_for_timeout(500)
            await pg.evaluate("() => { hideAllScreens(); S.biome = 'forest'; setBiomeBg('forest'); S.biomeIdx = 0; S.room = 3; startFight('normal'); }"); await warten(pg)
        def werten(key, u, nach=None):
            nm, ys = u['id'], u['y']; name = nm if nm == key else f'{key}/{nm}'
            if not ys: fails.append(name); print(f'FAIL {name}: nichts gezeichnet', flush=True); return
            if nm in GETRAGEN: return
            BODEN = LINIE['held' if nm.startswith('hero:') else 'gegner']; dx = statistics.median(u['fx']) - u['sx'] if u['sx'] is not None else 0
            fly = u['fly']; y = statistics.median(ys); s = [q for q in u['s'] if q is not None]; ds = y - statistics.median(s) if s else None; db = y - u['un']; at = max(ys) - min(ys); E = []; soll = nm in FLIEGER or key in FLIEGER or (fly and nm in WECHSELT)
            na = statistics.median(nach['y']) - y if nach and nach['y'] else None
            if fly and not soll: E.append('schwebt laut Spiel, steht nicht in FLIEGER')
            if ds is None: E.append('kein Bodenschatten')
            elif soll or fly: E += ['Flieger ohne Abstand zum Schatten'] if ds > -HOCH else []
            elif abs(ds) > (9 if nm in LOCKER else TOL_S) and not (nm in SOCKEL and ds > 0): E.append(f'Fuss {abs(ds):.0f} px {"ueber" if ds < 0 else "unter"} dem Schatten')
            if ds is not None and not (soll or fly) and not nm.startswith('hero:') and abs(dx) > max(TOL_X, u['sw'] * .16): E.append(f'Schatten {abs(dx):.0f} px {"links" if dx > 0 else "rechts"} neben den Fuessen')
            if not (soll or fly):
                if abs(db - BODEN) > (8 if nm in SOCKEL else TOL_B): E.append(f'Fuss {abs(db - BODEN):.0f} px {"ueber" if db < BODEN else "unter"} der Bodenlinie')
                if at > (5 if nm in LOCKER else TOL_A): E.append(f'Fuesse heben beim Atmen {at:.0f} px ab')
                if na is not None and abs(na) > (8 if nm == 'colossalworm' else 5 if nm in LOCKER else TOL_V): E.append(f'nach Angriff {na:+.0f} px')
            out[name] = dict(ds=ds, dx=dx, db=db, atmen=at, nach=na, fly=fly, fehler=E)
            if E: fails.append(name)
            if E or arg: print(('FAIL ' if E else 'ok   ') + f'{name}: Schatten {"-" if ds is None else f"{ds:+.1f}"}, Linie {db - BODEN:+.1f}, seitlich {dx:+.0f}, Atmen {at:.1f}' + ('' if na is None else f', nach Angriff {na:+.1f}') + (' | ' + ', '.join(E) if E else ''), flush=True)
        if L: await start(['knight', 'mage'], {'knight': 'gladiator', 'mage': 'elemental'})
        for k in L:
            try:
                base = k[:-1] if k[-1] in '123' else k
                if base in ('khepri', 'gearheart'):
                    await pg.evaluate(BOSS, [base, 1]); await warten(pg)
                    for q in range(2, int(k[-1]) + 1): await pg.evaluate(PHASE, q)
                    await pg.wait_for_timeout(900)
                elif k in ('ommathra', 'omshard') or k.startswith('echo_'): await pg.evaluate(OMM, k)
                else: await pg.evaluate(MK, k)
                await pg.wait_for_timeout(350); R = await messen(pg, 6); N = {}
                if os.environ.get('BILD'): os.makedirs(os.environ['BILD'], exist_ok=True); await pg.screenshot(path=f"{os.environ['BILD']}/{k}.png", clip=dict(x=480, y=90, width=800, height=440))
                if os.environ.get('ATK', '1') != '0' and R:
                    await pg.evaluate("""async () => { for(const h of heroList()){ h.dead = false; h.maxHp = 400; h.hp = 400; h.block = 0; } const e = S.enemies.find(x => !x.dead && x.intent); if(!e) return; S.phase = 'enemy'; try { if(window.ENATK) ENATK.ready(e); await sleep(200); S.actor = e; await Promise.race([enemyAct(e), new Promise(r => setTimeout(r, 6000))]); } catch(x){ console.warn(x); } S.actor = null; S.phase = 'hero'; hideAllScreens(); S.over = false; }""")
                    await pg.wait_for_timeout(1100); N = await messen(pg, 2)
                    if os.environ.get('BILD'): await pg.screenshot(path=f"{os.environ['BILD']}/{k}_nach.png", clip=dict(x=480, y=90, width=800, height=440))
                for q, u in R.items(): werten(k, u, N.get(q))
            except Exception as e: fails.append(k); print('FAIL', k, str(e)[:160].replace('\n', ' '), flush=True)
        cl = {}; [cl.setdefault(c, []).append(s) for c, s in H]
        while any(cl.values()):
            party = [c for c in cl if cl[c]][:4]; sp = {c: cl[c].pop(0) for c in party}
            try:
                await start(party, sp); await pg.wait_for_timeout(500)
                if os.environ.get('BILD'): os.makedirs(os.environ['BILD'], exist_ok=True); await pg.screenshot(path=f"{os.environ['BILD']}/held_{'_'.join(sp.values())}.png", clip=dict(x=0, y=90, width=640, height=440))
                R = await messen(pg, 6, True)
                for u in R.values(): werten(u['id'], u)
            except Exception as e: fails.append(str(sp)); print('FAIL', sp, str(e)[:160], flush=True)
        if errs: print('Seitenfehler:', list(dict.fromkeys(errs))[:3])
        await b.close()
    if os.environ.get('OUTF'): json.dump(out, open(os.environ['OUTF'], 'w'), indent=0)
    print(f'{len(out)} Figuren, {len(fails)} mit Fehler' + (': ' + ' '.join(fails) if fails else '')); sys.exit(1 if fails else 0)
if __name__ == '__main__': asyncio.run(main())
