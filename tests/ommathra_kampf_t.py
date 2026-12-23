"""23.12.: Endboss Ommathra komplett im echten Spielablauf, Phase 1 bis Tod und Finale (enemy_atk/ommathra.js, ommathra_echo_atk.js).
usage: GAME=/tmp/x/g.html python3 tests/ommathra_kampf_t.py [n=2] [coop] [calm] [tempo=2] [runden=2]
n Helden (1..4); coop: Host und Gast ueber Relay, stateHash nach jedem Schritt; calm: prefers-reduced-motion.
Prueft je Schritt: keine Effektreste (.omL, .enatk, om-gone ohne tote Figur), keine toten Anzeigen ohne Figur, keine Seitenfehler."""
import re, asyncio, json, os, sys
from playwright.async_api import async_playwright
T = '/home/claude/dev/tests/'
INIT = open(T + 'coop_desync.py').read().split('INIT = """')[1].split('"""')[0]
UI = open(T + 'coop2h.py').read().split('UI = """')[1].split('"""')[0]
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); A = sys.argv[1:]
arg = lambda k, d: next((float(a.split('=')[1]) for a in A if a.startswith(k + '=')), d)
N, COOP, CALM, SPD, RND = int(arg('n', 2)), 'coop' in A, 'calm' in A, arg('tempo', 2), int(arg('runden', 2))
PARTY = ['knight', 'ranger', 'singer', 'mage'][:N]; SPECS = dict(knight='templar', ranger='deadeye', singer='popidol', mage='elemental')
B = "S.enemies.find(x=>x.key==='b_ommathra')"
STATE = f"(()=>{{ const b={B}; return {{ph:S.phase, rd:S.round, seq:S.mode==='host'?NET.seq:NET.expect-1, busy:busy(), hash:stateHash(), boss:b?[b.phase,b.hp,!!b.dead]:null, en:(S.enemies||[]).filter(e=>!e.dead).length}}; }})()"
REST = """(()=>{ const vis=x=>{ if(!x) return false; for(let e=x;e&&e.nodeType===1;e=e.parentElement){ const c=getComputedStyle(e); if(+c.opacity<.05||c.visibility==='hidden'||c.display==='none') return false; } return x.getClientRects().length>0; };
  const out=[]; document.querySelectorAll('.omL,.enatk,#omFxL,#omBlack').forEach(x=>out.push(x.className.baseVal||x.className||x.id));
  document.querySelectorAll('.unit.enemy').forEach(u=>{ const s=u.querySelector('.sprite'), fig=vis(s&&(s.querySelector('svg')||s)), hp=vis(u.querySelector('.hp')); if(hp&&!fig) out.push('Leiste ohne Figur: '+u.className); if(fig&&!hp) out.push('Figur ohne Leiste: '+u.className); }); return out; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pages, errs, bad, omx = {}, [], [], set()
        async def mk(name):
            c = await b.new_context(viewport={'width':1280, 'height':720}, reduced_motion='reduce' if CALM else 'no-preference'); pg = await c.new_page()
            pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200])); pg.on('console', lambda m: ('omma ' in m.text or 'enemy_atk' in m.text or 'ECHO' in m.text) and m.type in ('error', 'warning') and errs.append(name + ': ' + m.text[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(INIT + f"window.__me='{name}'; localStorage.setItem('abyssFin','1');")
            await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort())
            await pg.goto('file://' + GAME, timeout=180000); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=8")
        await H.evaluate("o=>dispatch({t:'start', seed:11, roles:Object.fromEntries(o.p.map(k=>[k,'host'])), party:o.p, mode:'solo', specs:Object.fromEntries(o.p.map(k=>[k,o.s[k]]))})", dict(p=PARTY, s=SPECS))
        async def ready(pg, n=150):
            for _ in range(n):
                if await pg.evaluate("S.phase==='hero' && !busy()"): return True
                await pg.wait_for_timeout(200)
            return False
        for _ in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(UI); await H.wait_for_timeout(200)
        await H.evaluate("(async()=>{ S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; heroList().forEach(h=>{h.maxHp=160;h.hp=160;}); await startFight('boss'); })()"); await H.wait_for_timeout(2500); await ready(H)
        if COOP:
            await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800); code = await H.evaluate('NET.code')
            G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=8"); await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(5000)
            await H.evaluate("k=>{ hostCommit({t:'assign', roles:{[k]:'g1'}}); closeMenu(); }", PARTY[-1]); await H.wait_for_timeout(2000)
        for pg in pages.values():
            await pg.evaluate("v=>{ OPT.speed=v; document.querySelectorAll('#tipLayer,#tutLayer').forEach(x=>x.remove()); }", SPD)
        async def settle(tag, done=lambda v: v['ph'] == 'hero'):
            s = None
            for _ in range(240):
                s = {k: await pg.evaluate(STATE) for k, pg in pages.items()}
                if all(not v['busy'] and done(v) for v in s.values()) and len({v['seq'] for v in s.values()}) == 1: break
                await H.wait_for_timeout(200)
            else: bad.append(tag + ': haengt ' + json.dumps(s))
            if len({v['hash'] for v in s.values()}) > 1: bad.append(tag + ': ABWEICHUNG ' + json.dumps(s))
            await H.wait_for_timeout(1300 / SPD + 300)
            for k, pg in pages.items():
                r = await pg.evaluate(REST)
                if r and done is not DEAD: bad.append(f'{tag} {k}: Reste {r[:4]}')
            print(tag, s['host']['boss'], 'Runde', s['host']['rd'], 'Gegner', s['host']['en'], flush=True); return s
        DEAD = lambda v: not v['boss'] or v['boss'][2]
        async def both(js):
            for pg in pages.values(): await pg.evaluate(js)
        async def strike(tag, hp, done=None):   # Boss knapp ueber die Schwelle, dann echter Angriff eines Helden
            for k in range(8):
                await both(f"(()=>{{ const b={B}; b.hp={hp}; b.block=0; delete b.status.omUnraveling; heroList().forEach(h=>{{h.hp=h.maxHp;}}); updateUnit(b); }})()")
                for pg in pages.values():
                    a = await pg.evaluate(f"(()=>{{ const b={B}; for(const h of heroList().filter(x=>mine(x.id)&&!x.dead&&!x.turnDone)){{ const c=h.hand.find(c=>{{ const s=stats(c); return s.dmg>0&&s.cost<=h.energy&&!CARDS[c.key].unplayable&&CARDS[c.key].type==='attack'; }}); if(c){{ dispatch({{t:'play', h:h.id, card:c.id, target:b.id}}); return h.id+':'+c.key; }} }} return null; }})()")
                    if not a: continue
                    p0 = await H.evaluate(f"{B}.phase"); await H.wait_for_timeout(1500); r = await settle(f'{tag} ({a})', done or (lambda v: v['ph'] == 'hero')); v = r['host']['boss']
                    if done or not v or v[0] > p0: return r
                    break   # abgewehrt (Echo faengt ab, Block): naechster Versuch
                await rnd(tag + ' ziehen')
            bad.append(tag + ': kein Angriff auf der Hand')
        async def rnd(tag):
            omx.add(await H.evaluate(f"({B}.intent||{{}}).omx||'?'"))
            for pg in pages.values(): await pg.evaluate("heroList().filter(x=>mine(x.id)&&!x.dead&&!x.turnDone).forEach(h=>{h.hp=h.maxHp; dispatch({t:'end', h:h.id});})") if not COOP else await pg.evaluate("heroList().filter(x=>mine(x.id)&&!x.dead&&!x.turnDone).forEach(h=>dispatch({t:'end', h:h.id}))")
            await H.wait_for_timeout(1500); await settle(tag); await both("heroList().forEach(h=>{ if(!h.dead) h.hp=h.maxHp; })")
        for ph in (1, 2, 3, 4):
            for r in range(RND): await rnd(f'P{ph} Zug {r + 1}')
            if ph < 4: await strike(f'Wechsel {ph}->{ph + 1}', f"Math.floor(b.maxHp*C3_BOSS_THR['b_ommathra'][{ph - 1}]/100)+1"); await both("heroList().forEach(h=>{ if(!h.dead) h.hp=h.maxHp; })")
            got = await H.evaluate(f"({B}||{{}}).phase")
            if ph < 4 and got != ph + 1: bad.append(f'Phase {got} statt {ph + 1}')
        await strike('Tod', '1', DEAD); await H.wait_for_timeout(16000 / SPD + 6000)
        for k, pg in pages.items():
            r = await pg.evaluate("[S.phase, !!document.querySelector('#omBlack'), document.querySelectorAll('.omL,.enatk,#omFxL').length, (document.querySelector('#overlay')||{}).className||'']"); print('Ende', k, r)
            if r[1] or r[2]: bad.append(f'Ende {k}: {r}')
        print('OK  ' if not bad and not errs else 'FAIL', f'Ommathra {N} Helden{" Koop" if COOP else ""}{" ruhig" if CALM else ""} Tempo {SPD}, Zuege {sorted(omx)}', bad[:6], errs[:4]); await b.close()
asyncio.run(main())
