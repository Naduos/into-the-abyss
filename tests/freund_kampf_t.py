"""Rueckmeldung eines Mitspielers (25.12.): 1 Reroll Tokens, 2 Melody Refrain + Cue, 3 nur „Miss!“ statt „CRIT!“, 4 Selbstschaden-Vorschau.
usage: GAME=/tmp/x/g.html python3 tests/freund_kampf_t.py [reroll|melody|miss|selbst]"""
import asyncio, os, sys, time
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/home/claude/src/game.html'); ERR = []; FAIL = []; OK = [0]
SEED = "try{localStorage.setItem('abyssFin','1'); localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}))}catch(e){}"
VAR = [('', 0, 0), ('+', 1, 0), ('F', 0, 1), ('F+', 1, 1)]
def chk(n, ok, i=''):
    if ok: OK[0] += 1
    else: FAIL.append(n); print('FAIL', n, '|', str(i)[:300])
async def boot(b, party, specs, diff='normal', mods=None, speed=4, fight=True):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: ERR.append(str(e)[:300]))
    await pg.add_init_script(SEED); await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_function("typeof dispatch==='function' && typeof SPECS==='object'")
    await pg.evaluate("([p,s,d,m,v])=>{ OPT.speed=v; OPT.tips=0; dispatch({t:'start',seed:7,roles:Object.fromEntries(p.map(i=>[i,'host'])),party:p,specs:s,mode:'solo',difficulty:d, ...(m?{diffMods:m}:{})}) }", [party, specs, diff, mods, speed]); await pg.wait_for_timeout(900)
    if fight:
        for _ in range(30):     # mit zwei Helden: erst Aufstellung und Biom-Intro abschliessen
            ph = await pg.evaluate("S.phase")
            if ph == 'formation': await pg.evaluate("()=>{ const o=S.formation.slice(), m=S.party.filter(i=>!o.includes(i)); if(m.length){ o[o.indexOf(null)]=m[0]; dispatch({t:'formation',h:m[0],order:o}) } else dispatch({t:'fready',h:S.party[0]}) }")
            elif ph == 'biome': await pg.evaluate("dispatch({t:'biomego',h:S.party[0]})")
            else: break
            await pg.wait_for_timeout(200)
        await pg.evaluate("async ()=>{ await startFight('normal') }"); await pg.wait_for_function("S.phase==='hero' && !busy()", timeout=15000)
    await pg.evaluate("()=>{ hideBiomeIntro(); document.querySelectorAll('.banner,.gxboss').forEach(x=>x.remove()) }")
    return pg
RR = "()=>{ const h=heroList()[0], b=document.querySelector('#rerollBtn'); return [h.rerolls, b?b.innerText.replace(/\\n/g,' / '):null, (S.post[h.id].cards||[]).join()] }"
async def victory(pg, tokens=None):
    await pg.evaluate("async n=>{ if(n!=null) heroList()[0].rerolls=n; S.enemies.forEach(e=>{e.hp=0;e.dead=true}); await victory(); refreshUI(); postFlow() }", tokens)
    await pg.wait_for_selector('#ovBtn', timeout=15000); await pg.wait_for_timeout(500)
async def reroll(b):
    pg = await boot(b, ['knight'], {'knight': 'templar'}); await victory(pg)
    r = await pg.evaluate(RR); chk('ohne Token kein Knopf', r[1] is None, r)
    for k in (1, 2, 3):     # Tokens natuerlich sammeln: Skip
        await pg.click('#ovBtn'); await pg.wait_for_timeout(200); chk(f'Skip gibt Token {k}', await pg.evaluate('heroList()[0].rerolls') == k)
        await pg.evaluate("async ()=>{ S.phase='map'; await startFight('normal') }"); await pg.wait_for_timeout(500); await victory(pg)
    seen = [(await pg.evaluate(RR))[2]]
    for left in (2, 1, 0):
        await pg.click('#rerollBtn'); await pg.wait_for_timeout(300); r = await pg.evaluate(RR)
        chk(f'Reroll, Rest {left}', r[0] == left and r[2] != seen[-1] and (r[1] is None) == (left == 0), r); seen.append(r[2])
    await pg.close()
    pg = await boot(b, ['knight'], {'knight': 'templar'}, diff='easy'); await victory(pg, 2); want = [2, 1, 0]
    for k, left in enumerate(want):
        await pg.click('#rerollBtn'); await pg.wait_for_timeout(300); r = await pg.evaluate(RR); chk(f'Easy: Klick {k + 1}, Rest {left}', r[0] == left, r)
    await pg.close()
    pg = await boot(b, ['knight'], {'knight': 'templar'}, diff='hard', mods=['tightPockets']); await victory(pg)
    for k in range(2):
        await pg.click('#ovBtn'); await pg.wait_for_timeout(200)
        await pg.evaluate("async ()=>{ S.phase='map'; await startFight('normal') }"); await pg.wait_for_timeout(500); await victory(pg)
    r = await pg.evaluate(RR); chk('Tight Pockets: hoechstens 1 Token', r[0] == 1, r); await pg.close()
PLAY = """async ([o])=>{ const h=S.heroes[o.h], c=newCard(o.key); c.upgraded=!!o.u; c.foil=!!o.f; h.hand.push(c); S.busy=false; renderHand();
  dispatch({t:'play', h:h.id, card:c.id, target:o.t==='enemy'?alive()[0].id:o.t||null}); for(let i=0;i<300;i++){ await new Promise(r=>setTimeout(r,20)); if(!h.hand.includes(c) && !busy()) break; } await new Promise(r=>setTimeout(r,120)); return !h.hand.includes(c) }"""
async def melody(b):
    pg = await boot(b, ['singer', 'knight'], {'singer': 'melody', 'knight': 'templar'}, speed=8)
    RESET = "()=>{ const h=S.heroes.singer, k=S.heroes.knight; h.sg=h.sg||{}; h.hand=[]; h.status={}; h.draw=Array.from({length:12},()=>newCard('sghum')); sgS(h).cheer=10; h.energy=10; k.energy=1; k.status={}; S.busy=false; updateUnit(h); updateUnit(k) }"
    for rn, ru, rf in VAR:
        for cf in (0, 1):
            await pg.evaluate(RESET)
            await pg.evaluate(PLAY, [{'h': 'singer', 'key': 'sgrefrain', 'u': ru, 'f': rf}]); await pg.evaluate(PLAY, [{'h': 'singer', 'key': 'sgcue', 'f': cf, 't': 'knight'}])
            r = await pg.evaluate("[S.heroes.knight.energy, S.heroes.singer.status.sgRefrainOn||0]"); chk(f'Refrain{rn} + Cue{"F" if cf else ""} = 2 Energie', r == [3, 0], r)
    await pg.evaluate(RESET); await pg.evaluate(PLAY, [{'h': 'singer', 'key': 'sgcue', 't': 'knight'}]); chk('Cue allein = 1 Energie', await pg.evaluate('S.heroes.knight.energy') == 2)
    await pg.evaluate(RESET); await pg.evaluate("()=>{ S.heroes.knight.energy=MAX_SAVED_ENERGY-1 }"); await pg.evaluate(PLAY, [{'h': 'singer', 'key': 'sgrefrain'}]); await pg.evaluate(PLAY, [{'h': 'singer', 'key': 'sgcue', 't': 'knight'}])
    chk('Energie bleibt bei der Spielgrenze', await pg.evaluate('S.heroes.knight.energy===MAX_SAVED_ENERGY'))
    await pg.evaluate(RESET); await pg.evaluate("()=>{ S.meta={...(S.meta||{}), singer:['MCR']} }")
    await pg.evaluate(PLAY, [{'h': 'singer', 'key': 'sgrefrain'}]); await pg.evaluate(PLAY, [{'h': 'singer', 'key': 'sgcue', 't': 'knight'}])
    r = await pg.evaluate("[S.heroes.knight.energy, S.heroes.knight.status.strength||0]"); chk('MCR mit Refrain: 2 Energie, 2 Strength', r == [3, 2], r)
    await pg.evaluate("()=>{ delete S.meta.singer }")
    for key in ('sgprelude', 'sgcleansing'):     # Karten mit „Draw 1“: die Wiederholung zieht ebenfalls mindestens 1
        await pg.evaluate(RESET); n = []
        for ref in (0, 1):
            await pg.evaluate(RESET)
            if ref: await pg.evaluate(PLAY, [{'h': 'singer', 'key': 'sgrefrain'}])
            a = await pg.evaluate('S.heroes.singer.draw.length'); await pg.evaluate(PLAY, [{'h': 'singer', 'key': key, 't': 'knight' if key == 'sgcleansing' else None}]); n.append(a - await pg.evaluate('S.heroes.singer.draw.length'))
        chk(f'{key}: mit Refrain zieht die Wiederholung 1', n == [1, 2], n)
    await pg.close()
MISSLOG = """async ([key,idx,mode])=>{ const L=[], mo=new MutationObserver(ms=>{ for(const m of ms) for(const n of m.addedNodes){ const c=n.getAttribute&&n.getAttribute('class')||''; if(/\\bkr-(t|c|b)\\b/.test(c)) L.push('CRITFX'); else if(/\\bfloat\\b/.test(c)) L.push(n.textContent); } }); mo.observe(document.body,{subtree:true,childList:true});
  const sf=AUDIO.sfx; AUDIO.sfx=function(n){ if(n==='critfx') L.push('CRITSND'); return sf.apply(this,arguments); };
  const h=heroList()[0]; S.affix='sandstorm'; S.biomeIdx=idx; S.busy=false; alive().forEach(e=>{ e.hp=e.maxHp=900; e.block=0; e.status={}; delete e.efk; delete e.elk; delete e.passive; if(mode==='dodge'){ e.efk='x'; e.passive={updraft:true}; } });
  h.energy=10; h.status={critBuff:1}; const c=newCard(key); h.hand=[c]; renderHand(); dispatch({t:'play',h:h.id,card:c.id,target:alive()[alive().length-1].id}); await new Promise(r=>setTimeout(r,2200)); mo.disconnect(); AUDIO.sfx=sf; S.biomeIdx=0; return L }"""
async def miss(b):
    pg = await boot(b, ['assassin'], {'assassin': 'assassin'}, speed=2)
    for key in ('assassinate', 'deathblossom'):
        r = await pg.evaluate(MISSLOG, [key, 17, 'sand']); chk(f'{key} Sandsturm: nur Miss!', r and not [x for x in r if x.startswith('CRIT')] and any('Miss' in x for x in r), r)
        r = await pg.evaluate(MISSLOG, [key, 0, 'dodge']); first = next((i for i, x in enumerate(r) if x == 'Dodged'), None)
        n = sum(x.startswith('CRITFX') for x in r); chk(f'{key} Dodged: kein CRIT zum ausgewichenen Treffer', first is not None and (n == 0 if key == 'assassinate' else n > 0), r)
    r = await pg.evaluate(MISSLOG, ['assassinate', -3, 'sand']); chk('Gegenprobe Treffer: CRIT-Effekt da', any(x.startswith('CRITFX') for x in r), r)
    await pg.close()
HOVER = """([key,u,f,hp])=>{ const h=heroList()[0]; S.busy=false; h.hp=hp||h.maxHp; h.energy=10; h.status={}; h.block=20; alive().forEach(e=>{ e.hp=e.maxHp=900; e.block=0; e.status={}; }); const c=newCard(key); c.upgraded=!!u; c.foil=!!f; h.hand=[c]; updateUnit(h); renderHand(); }"""
READ = "()=>{ const b=[...document.querySelectorAll('.unit.player .dmgprev.selfhurt')]; return {n:b.length, text:b.map(x=>x.textContent).join(), cls:b.map(x=>x.className).join(), seg:document.querySelectorAll('.spv-seg').length} }"
async def hover(pg):
    await pg.mouse.move(640, 80); await pg.wait_for_timeout(60); await pg.hover('#hand .card'); await pg.wait_for_timeout(500); return await pg.evaluate(READ)
async def selbst(b):
    pg = await boot(b, ['knight'], {'knight': 'barbarian'})
    for key in ('recklessswing', 'bloodletting', 'apocalypse'):
        for vn, u, f in VAR:
            await pg.evaluate(HOVER, [key, u, f, 0]); r = await hover(pg)
            a = await pg.evaluate("[heroList()[0].hp, heroList()[0].status.bleed||0]")
            await pg.mouse.move(640, 80); left = await pg.evaluate("document.querySelectorAll('.spv').length")
            await pg.evaluate("async ()=>{ const h=heroList()[0], c=h.hand[0]; dispatch({t:'play',h:h.id,card:c.id,target:needsTarget(stats(c))?alive()[0].id:null}); for(let i=0;i<300;i++){ await new Promise(r=>setTimeout(r,20)); if(!h.hand.includes(c)&&!busy()) break; } }")
            z = await pg.evaluate("[heroList()[0].hp, heroList()[0].status.bleed||0]"); loss, bl = a[0] - z[0], z[1] - a[1]
            want = (f'−{loss}' if loss else '') + (f'+{bl} Bleed' if bl > 0 else '')
            chk(f'{key}{vn}: Vorschau = echter Verlust ({want})', r['n'] == 1 and r['text'] == want and r['seg'] == (loss > 0) + (bl > 0), (r, want))
            chk(f'{key}{vn}: beim Verlassen sofort weg', left == 0, left)
    await pg.evaluate(HOVER, ['apocalypse', 0, 0, 5]); r = await hover(pg); chk('eigener Schaden laesst mindestens 1 HP, deshalb nicht toedlich markiert', 'lethal' not in r['cls'] and r['text'] == '−4', r)
    await pg.evaluate(HOVER, ['cleaver', 0, 0, 0]); r = await hover(pg); chk('Karte ohne Kosten: keine Anzeige', r['n'] == 0 and r['seg'] == 0, r)
    await pg.evaluate(HOVER, ['apocalypse', 0, 0, 0]); await pg.mouse.move(640, 80); bx = await (await pg.query_selector('#hand .card')).bounding_box()
    await pg.mouse.move(bx['x'] + bx['width'] / 2, bx['y'] + 60); await pg.mouse.down(); await pg.mouse.move(640, 330, steps=6); await pg.wait_for_timeout(700); r = await pg.evaluate(READ)
    chk('beim Ziehen: eine Anzeige mit Leiste', r['n'] == 1 and r['seg'] == 1 and '20' in r['text'], r)
    await pg.keyboard.press('Escape'); await pg.mouse.move(640, 700); await pg.mouse.up(); await pg.mouse.move(640, 80); await pg.wait_for_timeout(200)
    chk('nach dem Ziehen weg', await pg.evaluate("document.querySelectorAll('.spv').length") == 0)
    await pg.close()
    pg = await boot(b, ['assassin'], {'assassin': 'deathbringer'})
    await pg.evaluate(HOVER, ['bloodcatalyst', 0, 0, 0]); r = await hover(pg); chk('Deathbringer: Selbst-Poison', r['text'] == '+6 Poison' and r['seg'] == 1, r)
    await pg.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        gate = asyncio.Semaphore(3)     # unabhaengige Gruppen gleichzeitig, hoechstens 3
        async def run(f):
            async with gate:
                t0 = time.time()
                try: await asyncio.wait_for(f(b), 120)
                except Exception as e: chk(f.__name__ + ' Abbruch', False, repr(e))
                print(f'{f.__name__}: {time.time() - t0:.0f} s', flush=True)
        await asyncio.gather(*[run(f) for f in (selbst, reroll, melody, miss) if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]])
        await b.close()
    chk('keine Seitenfehler', not ERR, ERR[:3])
    print(f'{OK[0]} ok, {len(FAIL)} FAIL'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
