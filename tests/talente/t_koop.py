# 31.12.: Koop-Gleichlauf der reparierten Klassentalente. Zwei Seiten bekommen dieselben Aktionen, nach jedem Zug muss der Hash gleich sein. PAAR=0..6
import os, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tlib import *
from playwright.async_api import async_playwright
PAARE = [
 ('gladiator', 'deadeye', [('a', 'gquickjab'), ('b', 'de_firedisc'), ('b', 'de_deadlyprec'), ('a', 'gquickjab')]),
 ('stormweaver', 'deathbringer', [('a', 'sparkarrow'), ('b', 'db2_lancet'), ('b', 'toxiccut'), ('b', 'db2_septic'), ('a', 'sparkarrow')]),
 ('elemental', 'assassin', [('a', 'efirearmor'), ('a', 'sparkinit'), ('b', 'openwound')]),
 ('templar', 'popidol', [('a', 'shieldfaith'), ('a', 'shieldfaithful')]),
 ('runebinder', 'drunkmaster', [('b', 'dmx_jab'), ('a', 'rb_deepetch'), ('a', 'rb_masterpiece'), ('b', 'dmx_jab')]),
 ('tidecaller', 'nightfighter', [('b', 'sf_gift_sn_off'), ('a', 'summonguardian')]),
 ('acolyte', 'deadeye', [('a', 'gazeabyss'), ('b', 'de_deadlyprec'), ('b', 'de_firingline')]),
]
async def main():
    wahl = [int(x) for x in os.environ.get('PAAR', ','.join(map(str, range(len(PAARE))))).split(',')]; rot = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND', '--mute-audio']); ERR = []; pages = []
        for _ in range(2):
            c = await b.new_context(viewport={'width':1280, 'height':720}); pg = await c.new_page(); pg.on('pageerror', lambda e: ERR.append(str(e)[:200])); await pg.goto('file://' + os.environ['GAME'], wait_until='domcontentloaded'); pages.append(pg)
        await pages[0].wait_for_timeout(2500)
        for pg in pages: await pg.evaluate("OPT.speed = 40; OPT.name = 'x'"); await pg.evaluate(HELFER)
        beide = lambda js, arg=None: asyncio.gather(*[pg.evaluate(js, arg) for pg in pages])
        for n in wahl:
            sa, sb, zug = PAARE[n]
            ca, cb = await pages[0].evaluate("L => L.map(s => Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === s)))", [sa, sb])
            await beide("""([ca, cb, sa, sb]) => { try { cwUnlock(); } catch(e){} const f = id => { const prev = {start:null}, q = ['start']; while(q.length){ const n = q.shift(); if(n === id) break; for(const m of META_TREE[n].adj) if(!(m in prev)){ prev[m] = n; q.push(m); } } const out = []; let c = id; while(c && c !== 'start'){ out.push(c); c = prev[c]; } return out.reverse(); };
              const m = [...new Set([...f('VC'), ...f('MCR'), ...f('SCR')])]; dispatch({t:'start', seed:21, roles:{[ca]:'host', [cb]:'g1'}, party:[ca, cb], specs:{[ca]:sa, [cb]:sb}, mode:'solo', formation:[ca, cb], difficulty:'normal', diffMods:[], meta:{[ca]:m, [cb]:m}}); }""", [ca, cb, sa, sb])
            for i in range(80):
                await beide("([a, b]) => { if(S.phase === 'biome'){ dispatch({t:'biomego', h:a}); dispatch({t:'biomego', h:b}); } }", [ca, cb]); await asyncio.sleep(.2)
                if all(await beide("S.phase === 'hero' && !busy() && !qRunning && !Q.length")): break
            await beide("T_.ruhig()"); st = []
            H = "() => [stateHash(), S.round, heroList().map(h => [h.hp, h.block, h.status.gcounter || 0]), S.enemies.map(e => [e.hp, e.status.poison || 0, e.status.bleed || 0]), ['VC', 'MCR', 'SCR'].every(k => heroList().every(h => metaHas(h, k)))]"
            st.append(('Start', await beide(H)))
            await beide("() => { for(const e of S.enemies){ e.maxHp = e.hp = 400; } for(const h of heroList()){ h.maxHp = 300; h.hp = 200; } }")
            for r in range(2):
                for w, k in zug:
                    await beide("""async ([hid, k]) => { const h = S.heroes[hid]; if(h.dead) return; h.hand = h.hand.slice(0, 4); if(h.spec === 'tidecaller') h.status.depth = 10; const c = T_.karte(h, k), e = S.enemies.find(x => !x.dead), d = cardD(c), u = heroList().find(x => x !== h && !x.dead); try { await T_.spiel(h, c, d.type === 'attack' || /lancet|septic|sf_gift/.test(k) ? e : u); } catch(x){ window.__nf = (window.__nf || []).concat(k + ': ' + x.message); } }""", [ca if w == 'a' else cb, k])
                    st.append((k, await beide(H)))
                await beide("T_.ende()"); st.append((f'Rundenende {r + 1}', await beide(H)))
            bad = [(k, x) for k, x in st if x[0] != x[1]]; nf = await beide("() => { const n = window.__nf || []; window.__nf = []; return n; }")
            ok = not bad and all(x[0][4] for _, x in st[:1]) and st[-1][1][0][1] >= 2 and not nf[0]; rot += not ok
            print(f"{'OK   ' if ok else 'FAIL '} Koop {sa} + {sb}: {len(st)} Vergleiche gleich={len(st) - len(bad)}, Runde {st[-1][1][0][1]} {nf[0] if nf[0] else ''} {json.dumps(bad[:1])[:500] if bad else json.dumps(st[-1][1][0][2:4])}", flush=True)
        print('Seitenfehler', ERR[:3]); print('ALLES OK' if not rot and not ERR else 'FEHLER'); await b.close()
if __name__ == '__main__': asyncio.run(main())
