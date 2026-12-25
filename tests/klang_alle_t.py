"""Jeder Klangname, der irgendwo gespielt wird (sfx('x') / AUDIO.sfx('x')), muss im Spiel wirklich etwas abspielen (sonst bleibt die Stelle stumm und niemand merkt es).
   Spielt jeden Namen einmal im Browser und zaehlt gestartete Tonquellen.   GAME=/pfad/g.html python3 tests/klang_alle_t.py"""
import asyncio, os, re, sys
from playwright.async_api import async_playwright
G = os.environ.get('GAME', '/home/claude/src/game.html')
t = re.sub(r'data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+', '', open(G, encoding='utf-8').read()); use = {}
for m in re.finditer(r"(?<![\w$])sfx\(\s*(['\"])([\w:]+)\1\s*(?:,\s*\{\s*(k|kind)\s*:\s*(['\"])(\w+)\4)?", t): use.setdefault((m.group(2), m.group(3) or '', m.group(5) or ''), t[max(0, m.start() - 70):m.start() + 40])
# ohne passenden Kampf stumm gewollt: amb/svatk/hrev brauchen eigene Angaben; Glocken-, Waechter- und Untoten-Klaenge laufen ueber eigene Funktionen (ev_art_0812.js), 'atk:' ueber ENFX.EL.snd
EXTRA = {'amb', 'svatk', 'hrev', 'bellCrack', 'bellFall', 'bellToll', 'blockShatter', 'deadDie', 'deadRise', 'wardenDie', 'toll', 'chime'}
use = {k: w for k, w in use.items() if k[0] not in EXTRA and not k[0].startswith('atk:')}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.add_init_script("window.__n = 0; for(const C of [AudioBufferSourceNode, OscillatorNode, AudioScheduledSourceNode]){ if(!Object.prototype.hasOwnProperty.call(C.prototype, 'start')) continue; const s = C.prototype.start; C.prototype.start = function(...a){ window.__n++; return s.apply(this, a); }; }")
        await pg.goto('file://' + G); await pg.wait_for_timeout(5000); await pg.mouse.click(5, 5); await pg.wait_for_timeout(1500); bad = []
        base = await pg.evaluate("async () => { __n = 0; await new Promise(r => setTimeout(r, 400)); const g = __n; __n = 0; AUDIO.sfx('click'); AUDIO.sfx('card', {}); return [g, __n]; }")
        if not base[1]: print('FAIL Ton ist aus, Test misst nichts', base); await b.close(); return 1
        for (n, kk, k), w in sorted(use.items()):
            r = await pg.evaluate("""async ([n, kk, k]) => { let c = 0, er = null; for(const o of [kk ? {[kk]:k} : undefined, {}]){ await new Promise(r => setTimeout(r, 160)); const a = __n; try { AUDIO.sfx(n, o); } catch(e){ er = String(e).slice(0, 120); } await new Promise(r => setTimeout(r, 25)); c = Math.max(c, __n - a); if(c) break; } return [c, er]; }""", [n, kk, k])
            if not r[0]: bad.append(n)
            if not r[0]: print('STUMM', n, k, r[1] or '', repr(w))
        print('OK' if not bad else 'FAIL', len(use), 'Klaenge gespielt,', len(bad), 'stumm', base, errs[:3]); await b.close(); return bool(bad)
sys.exit(asyncio.run(main()))
