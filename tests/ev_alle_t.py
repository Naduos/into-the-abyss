#!/usr/bin/env python3
"""Alle Events durchklicken: jede Option jedes Events, echte Klicks auf sichtbare Knoepfe, bis das Event vorbei ist (Kaempfe spielt der Bot).
usage: GAME=/tmp/x.html python3 tests/ev_alle_t.py solo|coop BIOM[,BIOM]|- [--types a,b] [--rounds 4] [--out DIR] [--speed 12] [--party "..."]
Runden wechseln zwischen reich (Gold, Gems, volles Deck), arm (wenig HP, kein Gold, keine Gems, 10 Karten) und 'ein Held tot' (nur Koop/Gruppe).
Geprueft: Haenger, Seitenfehler, Konsolenfehler, verdeckte/tote Auswahl, ungueltige Werte (NaN, HP > max, Gold < 0), Koop: Hash + tiefer Vergleich Host = Gast nach jedem Event."""
import asyncio, json, os, sys, time, argparse
from playwright.async_api import async_playwright
ap = argparse.ArgumentParser(); ap.add_argument('mode'); ap.add_argument('biomes'); ap.add_argument('--types', default=''); ap.add_argument('--rounds', type=int, default=4)
ap.add_argument('--out', default='/tmp/ev_alle'); ap.add_argument('--speed', type=int, default=12); ap.add_argument('--party', default='knight:templar:host,mage:elemental:g1,assassin:thief:g1,ranger:deadeye:host'); ap.add_argument('--shots', action='store_true')
A = ap.parse_args(); GAME = os.environ['GAME']; os.makedirs(A.out, exist_ok=True)
SRC = open('/home/claude/dev/tests/coop_long.py').read(); INIT = SRC.split('INIT = """')[1].split('"""')[0]; HELP = SRC.split('HELP = r"""')[1].split('"""')[0]
T = '/home/claude/dev/tools/'
CL = r"""
window.__cnt = {};
window.__cand = () => { const out = []; if(!S.event) return out; const ev = S.event;
  const claim = roomScreen.querySelector('.ev2-claim'); const roots = [...[...document.querySelectorAll('.upp-inner')].map(x => x.parentElement), document.getElementById('confirm'), document.getElementById('overlay'), claim || roomScreen];
  for(const r of roots){ if(!r || (['overlay', 'confirm'].includes(r.id) && !r.classList.contains('show'))) continue;
    for(const el of r.querySelectorAll('button:not(:disabled),.pickable,.ar-item.can,.fdg,[data-v]:not(:disabled),[onclick]')){
      if(!el.offsetWidth || el.classList.contains('off')) continue; if(el.parentElement.closest('button,.pickable') && el.tagName !== 'BUTTON') continue;
      const lab = el.classList.contains('pickable') ? 'CARD' : el.classList.contains('cit-gbtn') || el.dataset.g || el.classList.contains('fdg') ? 'GEM' : el.dataset.v || el.dataset.k || el.dataset.a || el.id || (el.textContent || '').trim().slice(0, 24);
      out.push({el, hero:el.classList.contains('ev2-hero'), key:ev.type + '/' + (ev.stage || '') + '/' + (claim ? 'claim:' : '') + lab}); } }
  return out; };
window.__over = c => { c.el.scrollIntoView({block:'nearest'}); const r = c.el.getBoundingClientRect(), x = Math.min(innerWidth - 2, r.left + r.width / 2), y = Math.min(innerHeight - 2, r.top + r.height / 2), t = document.elementFromPoint(x, y); return t && !t.closest('#tipLayer') && t !== c.el && !c.el.contains(t) && !t.contains(c.el) ? String(t.className.baseVal ?? t.className ?? t.tagName) || t.id || t.tagName : ''; };
window.__click = () => { const all = __cand(), L = all.filter(c => !c.hero); let use = L.length ? L : all, cov = ''; if(!use.length) return null;
  const min0 = use.sort((a, b) => (__cnt[a.key] || 0) - (__cnt[b.key] || 0) || Math.random() - .5); let c = null;
  for(const k of min0.slice(0, 40)){ const o = __over(k); if(!o){ c = k; break; } cov = cov || k.key + ' unter ' + o; }
  if(!c) return {cov};                                  // alles verdeckt: gleich noch einmal (Gewinn-Anzeige, Animation)
  __cnt[c.key] = (__cnt[c.key] || 0) + 1; c.el.click(); return {key:c.key}; };
window.__bad = () => { const b = []; for(const h of heroList()){ for(const k of ['hp', 'maxHp', 'gold', 'block']) if(!Number.isFinite(h[k]) || h[k] < 0 || h[k] % 1) b.push(h.id + '.' + k + '=' + h[k]); if(h.hp > h.maxHp) b.push(h.id + ' hp>max'); if(h.deck.some(c => !CARDS[c.key])) b.push(h.id + ' deck'); if(new Set(h.deck.map(c => c.id)).size !== h.deck.length) b.push(h.id + ' doppelte Karten-ID'); if(h.gems.some(g => !g || !g.id)) b.push(h.id + ' gems'); } return b; };
window.__set = (b, t, lv, sc) => { S.biome = b; S.biomeIdx = lv; S.biomesSeen = S.biomesSeen && S.biomesSeen.length > lv ? S.biomesSeen : ['forest','night','mountain','desert'].slice(0, lv + 1); S.room = lv * 10 + 4; S.sinceElite = 0; S.arena = null; S.forcedFights = 0; S.tramSkip = false; S.mapForced = null; S.mapOpts = ['event']; S.mapVote = {};
  const all = [...EVENT_TYPES, ...Object.values(BIOME_EVENTS).flat()]; S.eventsSeen = all.filter(x => x !== t); if(!S.eventsSeen.length) S.eventsSeen = [];
  heroList().forEach((h, i) => { h.dead = false; h.status = {}; const poor = sc === 'poor';
    if(poor){ h.gold = 0; h.gems = []; h.deck = h.deck.slice(0, MIN_DECK); h.hp = 3; }
    else { h.gold = 400; h.hp = Math.round(h.maxHp * .7); while(h.deck.length < 14) h.deck.push({...newCard(pick(cardPool(h.id, h.spec)))}); for(const ti of [1, 2, 3]) if(h.gems.filter(g => g.tier === ti && !g.rune).length < 1) h.gems.push(evGem(ti)); }
    if(sc === 'dead' && i === 1){ h.dead = true; h.hp = 0; } updateUnit(h); }); refreshUI(); return [...new Set([...EVENT_TYPES, ...(BIOME_EVENTS[b] || [])])]; };
"""
SOLO = "window.__st = () => ({busy:!!busy(), ph:S.phase, q:Q.length});"
find = []; cov = {}; done = []
def log(*a): print(time.strftime('%H:%M:%S'), *a, flush=True)
def bad(k, m): find.append((k, m)); log('BEFUND', k, m[:400])
def diff(a, b, p='', o=None):
    o = [] if o is None else o
    if len(o) > 8: return o
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)): diff(a.get(k, '--'), b.get(k, '--'), p + '.' + k, o)
    elif isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        for i in range(len(a)): diff(a[i], b[i], f'{p}[{i}]', o)
    elif a != b: o.append(f'{p}: H={json.dumps(a)[:70]} G={json.dumps(b)[:70]}')
    return o
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--num-raster-threads=1', '--host-resolver-rules=MAP * ~NOTFOUND'])
    ctx = await b.new_context(viewport={'width':1280, 'height':720}); pages = {}; cur = ['']
    await ctx.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true}))}catch(e){}")
    async def mk(name):
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: bad('SEITENFEHLER', f'{cur[0]} {name}: {e}'))
        pg.on('console', lambda m: bad('KONSOLE', f'{cur[0]} {name}: {m.text[:250]}') if m.type == 'error' and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
        async def relay(m):
            for n, o in pages.items():
                if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
        await pg.expose_function('relay', relay)
        if A.mode == 'coop': await pg.add_init_script(INIT + f"window.__me='{name}';")
        await pg.goto('file://' + GAME); await pg.wait_for_function("typeof dispatch==='function'"); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"OPT.speed={A.speed}")
        for f in ('sim_bot.js', 'sim_bot2.js'): await pg.add_script_tag(path=T + f)
        await pg.add_script_tag(content=HELP); await pg.add_script_tag(content=CL)
        if A.mode == 'solo': await pg.add_script_tag(content=SOLO)
        pages[name] = pg; return pg
    H = await mk('host'); P = [H]; party = [x.split(':') for x in A.party.split(',')]
    if A.mode == 'solo':
        ids = [x[0] for x in party]
        await H.evaluate("([ids,sp]) => dispatch({t:'start', seed:11, roles:Object.fromEntries(ids.map(i=>[i,'host'])), party:ids, specs:sp, mode:'solo'})", [ids, {x[0]:x[1] for x in party}])
    else:
        G = await mk('guest'); P.append(G); await H.evaluate("hostGame()"); await H.wait_for_timeout(800); await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')")
        await G.wait_for_function("!!(NET.mySlot && HSEL.ctx)")
        for c, s, o in party: await (H if o == 'host' else G).evaluate(f"HSEL.ctx.onPick('{c}','{s}')"); await H.wait_for_timeout(500)
        await G.evaluate("HSEL.ctx.onGo()"); await H.wait_for_timeout(800); await H.evaluate("HSEL.ctx.onGo()"); await G.wait_for_function("S.runActive")
    async def settle(t=40):
        t0 = time.time()
        while time.time() - t0 < t:
            s = [await asyncio.wait_for(pg.evaluate("__st()"), 30) for pg in P]
            if not any(x['busy'] or x['q'] for x in s) and (len(s) < 2 or (not s[1]['lj'] and s[0]['seq'] == s[1]['exp'] - 1 == s[1]['done'] == s[0]['done'])): return s[0]
            await asyncio.sleep(.05)
        return None
    async def bot(until, t=170):
        t0 = time.time()
        while time.time() - t0 < t:
            s = await settle()
            if not s: bad('HAENGER', f'{cur[0]}: nicht ruhig'); return False
            if s['ph'] in until: return True
            if s['ph'] in ('lost', 'won'): bad('ENDE', f'{cur[0]}: {s["ph"]}'); return False
            if s['ph'] == 'event': await step(); continue
            if s['ph'] == 'hero':
                for pg in P: await pg.evaluate("S.enemies.forEach(e => { if(!e.dead) e.hp = Math.min(e.hp, 2); }); heroList().forEach(h => { if(!h.dead){ h.hp = h.maxHp; h.block = 600; } })")
            if os.environ.get('DBG'): log(s, await H.evaluate('[S.biome,S.room]'))
            d = await asyncio.wait_for(H.evaluate("__decide()"), 120)
            if d.get('none'):
                if len(P) == 1: await H.evaluate("(()=>{ const a = botStep(0); if(a) botApply(a); })()")
                await asyncio.sleep(.15); continue
            await (P[1] if len(P) > 1 and d.get('who') not in (None, 'host') else H).evaluate("a=>dispatch(a)", d['a'])
        bad('HAENGER', f'{cur[0]}: Bot-Zeit um, Phase {s["ph"]}'); return False
    turn = [0]; zu = [0]
    async def step():
        for k in range(len(P)):
            pg = P[(turn[0] + k) % len(P)]; r = await pg.evaluate("__click()")
            if r and r.get('cov'):
                zu[0] += 1
                if zu[0] == 40: bad('VERDECKT', f'{cur[0]}: {r["cov"]}'); await H.screenshot(path=f'{A.out}/verdeckt_{cur[0]}.png')
                await asyncio.sleep(.15); continue
            if r:
                if os.environ.get('DBG'): log(cur[0], r['key'], await pg.evaluate("JSON.stringify([S.event&&S.event.picks,S.event&&S.event.pend]).slice(0,260)"))
                zu[0] = 0; turn[0] += 1; cov[r['key']] = cov.get(r['key'], 0) + 1
                await asyncio.sleep(.12); await settle(); return r
        return None
    if A.mode == 'solo':
        await settle()
        if await H.evaluate("S.phase==='formation'"):
            await H.evaluate("dispatch({t:'formation', h:S.party[0], order:S.party.slice()})"); await settle(); await H.evaluate("S.phase==='formation' && dispatch({t:'fready', h:S.party[0]})"); await settle()
    if not await bot(('map', 'event'), 240): log('kein Start'); return
    for bi in A.biomes.split(','):
        evs = A.types.split(',') if A.types else await H.evaluate(f"[...new Set([...(BIOME_EVENTS['{bi}']||[]), ...('{bi}'==='forest' ? EVENT_TYPES : [])])]")
        for t in evs:
            for r in range(A.rounds):
                sc = ['rich', 'poor', 'rich', 'dead'][r % 4] if len(party) > 1 else ['rich', 'poor'][r % 2 if r < 2 else 0]; lv = [0, 3, 2, 1][r % 4]
                cur[0] = f'{t}#{r}{sc}'; await settle()
                for pg in P: await pg.evaluate("a=>__set(...a)", [bi, t, lv, sc])
                await H.evaluate("dispatch({t:'room', type:'event'})"); await settle(); got = await H.evaluate("S.event && S.event.type || S.phase")
                if await H.evaluate('S.phase') == 'map' or (got != t and t != 'campfire'): bad('TYP', f'{cur[0]}: erhalten {got}')
                if A.shots and r == 0: await H.wait_for_timeout(900); await H.screenshot(path=f'{A.out}/{A.mode}_{t}.png')
                n = idle = 0
                while True:
                    s = await settle()
                    if not s: bad('HAENGER', f'{cur[0]}: nicht ruhig'); break
                    if s['ph'] != 'event': break
                    c = await step(); n += 1
                    if not c:
                        idle += 1; await asyncio.sleep(.3)
                        if idle == 50: await H.screenshot(path=f'{A.out}/haenger_{A.mode}_{t}_{r}.png'); bad('HAENGER', f'{cur[0]}: keine Auswahl moeglich, {await H.evaluate("JSON.stringify(S.event).slice(0,300)")}'); return
                    else: idle = 0
                    if n > 400: bad('SCHLEIFE', cur[0]); break
                f = s and s['ph'] == 'hero'
                if not await bot(('map',)): await H.screenshot(path=f'{A.out}/haenger_{A.mode}_{t}_{r}.png'); return
                for pg in P:
                    x = await pg.evaluate("__bad()")
                    if x: bad('WERTE', f'{cur[0]}: {x}')
                if len(P) > 1:
                    h = [await pg.evaluate("stateHash()") for pg in P]; rh, rg = [await pg.evaluate("__rich()") for pg in P]; d = [x for x in diff(rh, rg) if not x.startswith(('.hudTxt', '.event.rolled'))]
                    if h[0] != h[1] or d: bad('KOOP', f'{cur[0]}: Hash {h} {" | ".join(d[:6])}')
                done.append(cur[0]); log('ok', cur[0], 'Klicks', n, 'Kampf' if f else '')
    await b.close()
async def run():
    try: await asyncio.wait_for(main(), 3000)
    except Exception as e: bad('ABBRUCH', repr(e)[:400])
    print('\nOPTIONEN'); [print(' ', v, k) for k, v in sorted(cov.items())]
    print(f'FERTIG {A.mode} {A.biomes}: {len(done)} Durchlaeufe, {len(find)} Befunde'); [print('  ', k, m[:300]) for k, m in find]
asyncio.run(run())
