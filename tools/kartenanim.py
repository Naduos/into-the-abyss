#!/usr/bin/env python3
"""Stand der Kartenanimationen aus dem laufenden Spiel (CANIM.state).
  kartenanim.py               schreibt die Listen in docs/projekt/kartenanimationen.md (nur der Teil ab "## Stand je Subklasse")
  kartenanim.py check [spec]  Pruefung: meldet jede Karte ohne eigene Animation; mit spec Rueckgabewert 1, wenn in dieser Subklasse eine fehlt
GAME=/pfad/game.html (Vorgabe: gebaute HTML, es wird nur gelesen). Fehlen Dateien aus hero_atk/ oder card_anim/ im Build, werden sie zur Laufzeit geladen."""
import re, asyncio, json, os, sys, glob
from collections import OrderedDict
from playwright.async_api import async_playwright
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); C = D + '/ev2/c30/'; GAME = os.environ.get('GAME', '/home/claude/src/game.html'); DOC = D + '/docs/projekt/kartenanimationen.md'; MARK = '## Stand je Subklasse'
JS = r"""()=>{ const cl={}; for(const c in SPECS) SPECS[c].forEach(s=>cl[s.id]=[c,s.name]); return Object.keys(CARDS).map(k=>{ const c=CARDS[k]; let st='allgemein'; try{ st=CANIM.state(k); }catch(e){ st='allgemein'; } return {k, n:c.name, t:c.type, r:c.rarity, s:c.spec||'', ch:c.char||(cl[c.spec]||[''])[0], sn:(cl[c.spec]||['',''])[1], tok:!!(c.token||c.noPool||c.crafted), st}; }); }"""
async def read():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); c = await b.new_context(); await c.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort()); pg = await c.new_page(); await pg.goto('file://' + GAME); await pg.wait_for_timeout(2500)
        for f in sorted(glob.glob(C + 'hero_atk/*.js')):
            if f.endswith('core.js'): continue
            sp = [m.split("'")[1] for m in open(f).read().split('\n') if m.startswith("reg('")]
            if not await pg.evaluate('s=>s.every(x=>HATK.SPEC[x])', sp):
                try: await pg.add_script_tag(content=open(f).read())
                except Exception as e: print('nicht geladen', f, str(e)[:120])
        if not await pg.evaluate('()=>!!window.CANIM'):
            for f in ['core', 'props'] + sorted(os.path.basename(x)[:-3] for x in glob.glob(C + 'card_anim/*.js') if os.path.basename(x) not in ('core.js', 'props.js')): await pg.add_script_tag(content=open(C + f'card_anim/{f}.js').read())
        r = await pg.evaluate(JS); await b.close(); return r
T = {'attack': 'Attack', 'skill': 'Skill', 'block': 'Block', 'buff': 'Power'}; RR = ['common', 'uncommon', 'rare', 'epic', 'legendary']; Z = {'eigen': 'ja', 'geteilt': 'nein, teilt sich einen Schlag', 'allgemein': 'nein'}
def main():
    L = [x for x in asyncio.run(read()) if x['t'] in T]; G = OrderedDict()
    for x in sorted(L, key=lambda x: (x['ch'] or 'zz', bool(x['s']), x['sn'])): G.setdefault((x['ch'], x['s'], x['sn'] or ('Gemeinsame Karten ' + x['ch'].capitalize() if x['ch'] else 'Neutrale Karten')), []).append(x)
    miss = [x for x in L if x['st'] != 'eigen']
    if sys.argv[1:2] == ['check']:
        sp = sys.argv[2] if len(sys.argv) > 2 else None; m = [x for x in miss if not sp or sp in (x['s'], x['ch'] if not x['s'] else '')]
        for x in m: print(f"{x['s'] or x['ch'] or 'neutral'}: {x['n']} ({x['k']}, {T[x['t']]}, {x['r']}), {x['st']}")
        print(len(m), 'Karten ohne eigene Animation'); sys.exit(1 if sp and m else 0)
    o = [MARK, '', f'Erzeugt mit `python3 tools/kartenanim.py`, nicht von Hand ändern. **{len(L)} Karten, {len(L) - len(miss)} mit eigener Animation, {len(miss)} ohne.** „Geteilt“ heißt, mehrere Karten zeigen denselben Schlag der Klasse. Erzeugte und nicht ziehbare Karten sind mitgezählt (Spalte „erzeugt“).', '', '| Subklasse | intern | Karten | eigen | geteilt | allgemein | erzeugt |', '|---|---|---|---|---|---|---|']
    for (c, s, n), v in G.items(): q = lambda z: sum(x['st'] == z for x in v); o.append(f"| {n} | {s or c or '-'} | {len(v)} | {q('eigen')} | {q('geteilt')} | {q('allgemein')} | {sum(x['tok'] for x in v)} |")
    for (c, s, n), v in G.items():
        o += ['', f"### {n} ({s or c or 'neutral'})", '', '| Karte | Schlüssel | Typ | Seltenheit | eigene Animation |', '|---|---|---|---|---|'] + [f"| {x['n']} | {x['k']} | {T[x['t']]} | {x['r'].capitalize() if x['r'] else '-'} | {Z[x['st']]} |" for x in sorted(v, key=lambda x: (RR.index(x['r']) if x['r'] in RR else 9, x['n']))]
    old = open(DOC).read().split(MARK)[0] if os.path.exists(DOC) else ''; open(DOC, 'w').write(old + '\n'.join(o) + '\n'); print(DOC, len(L), 'Karten,', len(miss), 'ohne eigene'); [print(f"{n}: {sum(x['st'] != 'eigen' for x in v)}/{len(v)}", end='; ') for (c, s, n), v in G.items()]
main()
