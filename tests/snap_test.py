"""Schnappschuss-Vollstaendigkeit (05.12.): Seite A spielt (Bot), nimmt an vielen Stellen (Karte, Event, Shop, Lager,
mitten im Kampf, Elite, Boss) c3SnapTake(), spielt weiter. Eine frische Seite B stellt den Schnappschuss her und bekommt
genau dieselben folgenden Aktionen. Danach muessen stateHash UND der komplette Zustand (Schnappschuss-Kodierung) gleich sein.
Aufruf: python3 tests/snap_test.py [checkpoints je Party] [aktionen danach]   GAME=/pfad/game.html
Protokoll: /tmp/snap/snap_test.txt, Bilder der wiederhergestellten Seite: /tmp/snap/restore_*.png"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html')
NCP = int(sys.argv[1]) if len(sys.argv) > 1 else 6
K = int(sys.argv[2]) if len(sys.argv) > 2 else 25
GAP = int(os.environ.get('GAP', '120'))
OUT = '/tmp/snap'; os.makedirs(OUT, exist_ok=True)
SRC = open(os.path.join(os.path.dirname(__file__), 'replay_coop.py')).read()
HOOK = SRC.split('HOOK = """')[1].split('"""')[0]
STEP = SRC.split('STEP = """')[1].split('"""')[0]
# Bot zusaetzlich: Shop/Lager/Events laenger offen lassen, damit dort Schnappschuesse entstehen
PARTIES = [
  ({'knight':'templar','mage':'elemental','mage2':'celestial','singer':'popidol'}, 21),
  ({'assassin':'thief','ranger':'stormweaver','brawler':'drunkmaster','soulbinder':'soulforger'}, 22),
  ({'eldritch':'acolyte','ranger':'rift','assassin':'deathbringer','knight':'barbarian'}, 23),
  ({'eldritch':'dreamweaver','soulbinder':'soulforger','mage':'druid','singer':'melody'}, 24),
  ({'eldritch':'tidecaller','soulbinder':'soulforger','ranger':'deadeye','brawler':'nightfighter'}, 25),
  ({'knight':'gladiator','assassin':'assassin','singer':'dissrapper','brawler':'knockout'}, 26),
]
ENC = "JSON.stringify(c3SnapTake())"
VOLATILE = set(os.environ.get('SNAP_IGNORE', '_h5r,_svFl,_sv6,_fxLast,_fxN,_axH,_bigHit,_hrLast,_hrHurt,history').split(',')) - {''}   # reine Anzeige: Ruhe-Animation, Schwebetext-Zaehler, Kampfprotokoll
def canon(v, p, defs):
    """$i/$r durch Pfade ersetzen (Nummern verschieben sich sonst bei jeder Abweichung)"""
    if isinstance(v, dict):
        if '$r' in v: return {'$ref': defs.get(v['$r'], '?')}
        if '$i' in v: defs[v['$i']] = p
        out = {}
        for k, x in v.items():
            if k == '$i': continue
            out[k] = canon(x, p if k in ('$o', '$a', '$m', '$s') else p + '.' + k, defs)
        return out
    if isinstance(v, list): return [canon(x, f'{p}[{i}]', defs) for i, x in enumerate(v)]
    return v
def diffs(a, b, p='S', out=None):
    out = [] if out is None else out
    if len(out) > 12: return out
    if p.split('.')[-1].split('[')[0] in VOLATILE: return out
    if type(a) != type(b): out.append(p + f' type {str(a)[:70]} | {str(b)[:70]}'); return out
    if isinstance(a, dict):
        for k in sorted(set(a) | set(b)):
            if k in VOLATILE: continue
            if k not in a or k not in b: out.append(p + '.' + k + f' only in {"A" if k in a else "B"}'); continue
            diffs(a[k], b[k], p + ('' if k in ('$o', '$a', '$m', '$s') else '.' + k), out)
        return out
    if isinstance(a, list):
        if len(a) != len(b): out.append(p + f' len {len(a)} != {len(b)}'); return out
        for i, (x, y) in enumerate(zip(a, b)): diffs(x, y, p + f'[{i}]', out)
        return out
    if a != b: out.append(p + f' {str(a)[:70]} != {str(b)[:70]}')
    return out
def diffpath(a, b, p='S'):
    r = diffs(canon(a, p, {}), canon(b, p, {}), p)
    return ' ; '.join(r) if r else None
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        log = open(f'{OUT}/snap_test.txt', 'w'); errs = []
        def note(x): print(x, flush=True); log.write(x + '\n'); log.flush()
        async def page(tag):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(tag + ': ' + str(e)[:200])); pg.on('console', lambda m: errs.append(tag + ' ' + m.text[:240]) if 'action failed' in m.text else None)
            await pg.add_init_script("window.__fast = 12;")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(1000)
            await pg.evaluate(HOOK + "; OPT.speed=4"); return pg
        async def idle(pg, n=200):
            for i in range(n):
                if await pg.evaluate("c3SnapIdle() && !busy()"): return True
                await pg.wait_for_timeout(100)
            return False
        async def still(pg, ms=2600):
            # Lagerfeuer-Moment (camprest.js, bis 1,9 s) meldet danach von selbst campdone/ready: warten, bis keine Aktion mehr nachkommt
            q = -1
            for _ in range(20):
                n = await pg.evaluate('NET.seq')
                if n == q: return
                q = n; await pg.wait_for_timeout(ms)
        total = bad = 0; phases = {}
        for party, seed in PARTIES:
            if os.environ.get('SEEDS') and str(seed) not in os.environ['SEEDS'].split(','): continue
            A = await page('A'); ids = list(party)
            await A.evaluate(f"dispatch({{t:'start', seed:{seed}, roles:{json.dumps({i:'host' for i in ids})}, party:{json.dumps(ids)}, specs:{json.dumps(party)}, mode:'solo'}})")
            steps = 0; cps = 0; lastcp = 0; want = ['map', 'hero', 'event', 'post', 'hero', 'map', 'hero', 'post', 'hero', 'event', 'hero', 'hero']
            while cps < NCP and steps < 6000:
                await A.evaluate(STEP); await A.wait_for_timeout(30); steps += 1
                ph = await A.evaluate("S.phase")
                if steps < 15 or steps - lastcp < GAP or ph not in ('map', 'hero', 'event', 'post', 'biome', 'formation', 'deeper') or (ph != want[cps % len(want)] and steps % 97): continue
                if not await idle(A): continue
                info = await A.evaluate("({ph:S.phase, room:S.room, biome:S.biome, ev:S.event&&S.event.type, fight:S.fight&&(S.fight.kind||S.fight.type)||null, boss:(S.enemies||[]).some(e=>e.boss&&!e.dead), elite:(S.enemies||[]).some(e=>e.elite&&!e.dead), post:S.post&&Object.values(S.post).map(x=>x&&x.kind).join(','), q:NET.seq})")
                snap = await A.evaluate(ENC)
                # weiterspielen: genau K Aktionen
                q0 = info['q']
                for i in range(600):
                    if await A.evaluate(f"NET.seq >= {q0 + K}"): break
                    await A.evaluate(STEP); await A.wait_for_timeout(30); steps += 1
                okA = await idle(A, 600)
                await still(A)
                if not okA: note('   A nicht ruhig: ' + str(await A.evaluate("JSON.stringify({seq:NET.seq,ph:S.phase,round:S.round,busy:busy(),idle:c3SnapIdle()})")))
                q1 = await A.evaluate("NET.seq")
                acts = await A.evaluate(f"JSON.stringify(NET.log.slice({q0 + 1}, {q1 + 1}))")
                endA = json.loads(await A.evaluate(ENC)); hA = await A.evaluate("stateHash()")
                B = await page('B')
                await B.evaluate("S.mode='solo'")
                okApply = await B.evaluate(f"c3SnapApply({snap})")
                await B.wait_for_timeout(400)
                tag = f"{seed}_{cps}_{info['ph']}"
                await B.screenshot(path=f'{OUT}/restore_{tag}.png')
                await B.evaluate(f"(()=>{{ NET.seq={q0}; NET.runStart=1; for(const a of {acts}){{ logAct(a); enqueue(a); }} }})()")
                okB = await idle(B, 600)
                await still(B); okB = okB and await idle(B, 600)
                if not okB or await B.evaluate('NET.seq') != q1: note(f'   B nicht ruhig: idle {okB} ' + str(await B.evaluate("JSON.stringify({seq:NET.seq,ph:S.phase,round:S.round,busy:busy(),idle:c3SnapIdle(),en:S.enemies.map(e=>[e.name,e.hp,e.dead,e.intentDone,e.intent&&e.intent.name])})")))
                endB = json.loads(await B.evaluate(ENC)); hB = await B.evaluate("stateHash()")
                d = diffpath(endA['S'], endB['S']) or diffpath(endA['x'], endB['x'], 'x')
                fd = ''
                if hA != hB:
                    HA = await A.evaluate(f"JSON.stringify(Object.fromEntries(Object.entries(window.__H).filter(([q])=>q>{q0})))"); HB = await B.evaluate("JSON.stringify(window.__H)")
                    HA = json.loads(HA); HB = json.loads(HB); L = json.loads(acts)
                    for q in range(q0 + 1, q1 + 1):
                        x, y = HA.get(str(q)), HB.get(str(q))
                        if not x or not y or x[1] != y[1]:
                            fd = f" FIRST DIFF action {q} {json.dumps(L[q - q0 - 1])[:160]} A {x and x[1][:200]} B {y and y[1][:200]}"; break
                d = (d or '') + fd
                total += 1; ok = hA == hB and not d and okApply
                if not ok: bad += 1
                phases[info['ph']] = phases.get(info['ph'], 0) + 1
                note(f"{'OK  ' if ok else 'FAIL'} {tag} {info} acts {q1 - q0} apply {okApply} hash {'=' if hA == hB else '!='} miss {endA.get('miss')} {d or ''}")
                await B.close(); cps += 1; lastcp = steps
            await A.close()
        note(f"phases {phases}")
        note(f"pageerrors {len(errs)} {errs[:4]}")
        note(f"SNAP {'OK' if not bad and total else 'FAIL'} {total - bad}/{total}")
        await b.close()
asyncio.run(main())
