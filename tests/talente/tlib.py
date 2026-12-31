"""Talente ECHT testen (31.12.): Wirkung nur ueber echte Spielzuege messen (execute({t:'play'|'end'|...}), echte Gegnerzuege, echter Kampfstart), nie die umhuellte Funktion direkt aufrufen.
Grund: Zwei Chainweaver-Talente wirkten im Spiel nie, der alte Test rief aber genau die umhuellte Funktion auf und war gruen.
Fall: await fall(spec, node, name, js, ohne, mit)   js = Rumpf einer async-Funktion mit den Helfern unten, gibt einen Messwert zurueck; laeuft einmal ohne und einmal nur mit diesem Talent, jeweils in einem frischen Kampf mit gleichem Seed."""
import asyncio, json, os, sys, functools
from playwright.async_api import async_playwright
print = functools.partial(print, flush=True)
GAME = os.environ.get('GAME') or sys.exit('GAME=<private Kopie der game.html> fehlt'); ONLY = [x for x in os.environ.get('ONLY', '').split(',') if x]
FAIL = []; ERR = []; N = [0]
HELFER = r"""
window.T_ = {
  ruhig: async (ms = 15000) => { const t = performance.now(); let gut = 0; while(performance.now() - t < ms){ if(!busy() && !qRunning && !Q.length) { if(++gut >= 3) return true; } else gut = 0; await new Promise(r => setTimeout(r, 40)); } return false; },
  karte: (h, key, o) => { const c = {id:uid++, key, gems:[], ...(o || {})}; h.hand.push(c); return c; },
  gegner: (hp = 500) => { for(const e of S.enemies){ if(e.dead) continue; e.maxHp = hp; e.hp = hp; e.block = 0; e.status = {}; } return S.enemies.filter(e => !e.dead); },
  spiel: async (h, c, ziel, mehr) => { h.energy = 10; await execute({t:'play', h:h.id, card:c.id, target:ziel ? ziel.id : undefined, ...(mehr || {})}); await T_.ruhig(); if(h.hand.some(x => x.id === c.id)) throw new Error('Karte ' + c.key + ' wurde nicht gespielt (liegt noch auf der Hand)'); },
  ende: async () => { const r = S.round; for(const h of heroList()) if(!h.dead) dispatch({t:'end', h:h.id}); const t = performance.now(); while(performance.now() - t < 40000){ if(S.phase !== 'hero' && S.phase !== 'enemy') break; if(S.phase === 'hero' && S.round > r && !busy() && !qRunning && !Q.length) break; await new Promise(q => setTimeout(q, 60)); } await T_.ruhig(); },
};"""
class Tal:
    def __init__(s, pg): s.pg = pg
    async def kampf(s, spec, oth=('knight', 'barbarian'), seed=21, meta=None):
        """frischer Kampf mit echtem Start (Talente ueber die Start-Aktion geht nur mit gueltigem Pfad; hier S.meta direkt nach dem Start, VOR Kampfbeginn)"""
        cls = await s.pg.evaluate("s => Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === s))", spec)
        if cls == oth[0]: oth = ('mage', 'celestial')
        await s.pg.evaluate("""([cls, spec, oth, ospec, seed, meta]) => { try { cwUnlock(); } catch(e){} document.querySelectorAll('button').forEach(b => /No thanks|Got it/.test(b.textContent) && b.click());
          dispatch({t:'start', seed, roles:{[cls]:'host', [oth]:'host'}, party:[cls, oth], specs:{[cls]:spec, [oth]:ospec}, mode:'solo', formation:[cls, oth], difficulty:'normal', diffMods:[], meta:{}}); window.__m = meta; }""", [cls, spec, oth[0], oth[1], seed, meta or []])
        for i in range(80):
            await s.pg.evaluate("([c, o]) => { if(S.heroes && S.heroes[c]) S.meta = __m.length ? {[c]:__m} : {}; if(S.phase === 'biome'){ dispatch({t:'biomego', h:c}); dispatch({t:'biomego', h:o}); } }", [cls, oth[0]]); await asyncio.sleep(.2)
            if await s.pg.evaluate("S.phase === 'hero' && !busy() && !qRunning && !Q.length"): break
        else: raise RuntimeError(f'{spec}: Kampf startet nicht, Phase ' + str(await s.pg.evaluate('S.phase')))
        await s.pg.evaluate("T_.ruhig()"); return cls, oth[0]
    async def mess(s, spec, node, js, **k):
        cls, oth = await s.kampf(spec, meta=node, **k)
        return await asyncio.wait_for(s.pg.evaluate("async () => { const h = S.heroes['%s'], o = S.heroes['%s'], {karte, gegner, spiel, ende, ruhig} = T_; %s }" % (cls, oth, js)), 90)
    async def fall(s, spec, node, name, js, ohne, mit, **k):
        """ohne/mit = erwarteter Messwert ohne/mit Talent (oder Funktion a, b -> bool im Parameter mit und ohne=None)"""
        if ONLY and spec not in ONLY: return
        N[0] += 1
        try: a = await s.mess(spec, [], js, **k); b = await s.mess(spec, [node] if isinstance(node, str) else node, js, **k)
        except Exception as e: FAIL.append((spec, node, name)); print(f'FEHLER {spec} {node} {name}: {str(e)[:300]}'); return
        ok = mit(a, b) if callable(mit) else a == ohne and b == mit
        if not ok: FAIL.append((spec, node, name))
        print(('OK    ' if ok else 'FAIL  ') + f'{spec} {node} {name}: ohne {json.dumps(a)}, mit {json.dumps(b)}' + ('' if ok or callable(mit) else f'   erwartet {ohne} / {mit}'))
def lauf(tests):
    async def main():
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--host-resolver-rules=MAP * ~NOTFOUND'])
            c = await b.new_context(viewport={'width':1280, 'height':720}); await c.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], off:true, tutAsked:true, tutDone:true})); }catch(e){}")
            pg = await c.new_page(); pg.set_default_timeout(100000); pg.on('pageerror', lambda e: ERR.append(str(e)[:200])); await pg.goto('file://' + GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(2500); await pg.evaluate("OPT.speed = 40; OPT.name = 'x'"); await pg.evaluate(HELFER)
            for t in tests: await t(Tal(pg))
            await b.close()
        print(f'{N[0]} Faelle, {len(FAIL)} Fehler {FAIL}, Seitenfehler {ERR[:4]}'); print('ALLES OK' if not FAIL and not ERR else 'FEHLER')
    asyncio.run(main())
