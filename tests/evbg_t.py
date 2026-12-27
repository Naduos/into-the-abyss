"""Event-Kaempfe: jeder startet mit seinem eigenen Hintergrund, bei Host und Gast gleich, samt Boden und aus dem Nebenprozess gezeichnet; danach hat der naechste normale Kampf wieder den Biom-Hintergrund ohne Reste.
GAME=/tmp/x/g.html [TEIL=0/2] python3 tests/evbg_t.py"""
import os, asyncio, sys
__file__ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'menues_t.py'); exec(open(__file__).read().replace('asyncio.run(main())', ''))
Q = open(os.path.join(os.path.dirname(__file__), '../tools/evbg_shot.py'), encoding='utf8').read(); exec(Q[Q.index('BI = dict('):Q.index('async def main')])
ti, tn = map(int, os.environ.get('TEIL', '0/1').split('/'))
EXTRA = {'hired': ('evcaravan', "S.hiredBlades=true,startFight('elite')", 'desert'), 'stagfree': ('evcamp', "ev2Fight({ev:'stagfree',list:[{bt:'poachbrute'},{bt:'poacharcher'}],special:null})", 'forest'), 'baer': ('evspirit', "ev2Fight({ev:'hunt',spirit:'bear',list:HUNT_FIGHTS.bear.list,special:null})", 'forest'), 'arena_leicht': ('evarena', "S.arena='easy',startFight('normal')", 'night'), 'arena_schwer': ('evarena', "S.arena='hard',startFight('double')", 'mountain'), 'tram': ('', "ev2Fight({ev:'tram',list:[{be:'conductor'}],special:{name:'The Conductor',desc:''},elite:true})", 'citadel')}
async def main():
    bad = []; F = {k: (k, START[k], BI[k]) for k in START} | EXTRA; F = dict(list(F.items())[ti::tn])
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); S = await koop(b)
        LES = "()=>{ const w=document.querySelector('#wall'), f=document.querySelector('#floor'); return {wand:w.dataset.bgvar||'', biom:w.dataset.biome, boden:[...f.classList].filter(c=>/^(bv|bf)-/.test(c)).join(), css:getComputedStyle(f).backgroundImage.length, id:EVWALL.id(), an:WANDBILD.an, soll:(EVWALL.V[EVWALL.id()]||{}).floor||''}; }"
        for n, (soll, start, bi) in F.items():
            for pg in S.values(): await pg.evaluate("([bi,st])=>{ document.querySelectorAll('#biomeIntro').forEach(e=>e.remove()); hideOverlay(); _seed=99; S.evFight=null; S.arena=null; S.biome=bi; S.room=(S.room||0)+1; S.biomeFor=S.room; (0,eval)(st); }", [bi, start])
            await asyncio.sleep(2.2)
            for k, pg in S.items():
                x = await pg.evaluate(LES)
                for _ in range(24):   # Nebenprozess braucht unter Last laenger
                    if x['an']: break
                    await pg.wait_for_timeout(250); x = await pg.evaluate(LES)
                if x['wand'] != soll or (soll and (x['boden'] != x['soll'] or x['css'] < 400)) or (not soll and x['biom'] != 'citram') or not x['an']: bad.append((n, k, x))
            for pg in S.values(): await pg.evaluate("()=>{ S.evFight=null; S.arena=null; S.special=null; S.room++; _seed=5; startFight('normal'); }")
            await asyncio.sleep(1.2)
            for k, pg in S.items():
                x = await pg.evaluate(LES)
                if x['wand'].startswith('ev') or ',' in x['boden'] or not x['boden']: bad.append((n + ' danach', k, x))
        bad += [e for pg in S.values() for e in pg.err]; await b.close()
    [print('FAIL', x) for x in bad[:12]]; print('ERGEBNIS', f'{len(bad)} FAIL' if bad else 'alles ok', len(F), 'Kaempfe')
asyncio.run(main())
