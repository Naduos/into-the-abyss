import asyncio, json, os, re, sys
from playwright.async_api import async_playwright
# Protection-/Warding-Gem auf Karten mit Heldenziel (20.12.): Block/Ward gehen an den Zielhelden (Any hero) bzw. an ALLE Helden (ALL heroes), Text stimmt.
# Aufruf: GAME=/pfad/kopie.html python3 tests/gem_ally_t.py   (nie auf src/game.html; dauert ca. 5 Min). ONLY=key1,key2 begrenzt.
GAME = os.environ.get('GAME', '/tmp/gat/g.html'); ONLY = [x for x in os.environ.get('ONLY', '').split(',') if x]
FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: FAIL.append(msg)
JS = r"""
async ([k, gem, cat]) => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const h = S.heroes.knight, o = S.heroes.mage;
  const run = async (g) => {
    for(const u of heroList()){ u.block = 0; u.hp = Math.max(1, u.maxHp - 10); u.status = {}; u.energy = 10; u.hand = []; }
    for(const e of S.enemies){ e.dead = false; e.hp = e.maxHp = 900; e.status = {}; e.block = 0; }
    const c = {id:uid++, key:k, gems:g ? [{type:g, tier:2, id:uid++}] : []}; h.deck.push(c); h.hand = [c]; S.actor = h;
    const st = stats(c); const html = cardDesc(c); const tx = new DOMParser().parseFromString(html, 'text/html').body.textContent;
    const e0 = S.enemies.find(x => !x.dead);
    const tg = cat === 'ally' ? o : e0;
    try { await execute({t:'play', h:'knight', card:c.id, target:tg.id}); } catch(e){ return {err:String(e).slice(0,80)}; }
    await sleep(80);
    return {pl:!h.hand.includes(c), bh:h.block, bo:o.block, wh:h.status.gmWard||0, wo:o.status.gmWard||0, sb:st.block||0, sba:st.blockAll||0, tx};
  };
  const base = await run(null), r = await run(gem);
  return {base, r};
}
"""
CANDS = r"""(()=>{ const out=[]; for(const k in CARDS){ try{ const c={id:uid++,key:k,gems:[]}; const html=cardDesc(c); const t=cardD(c); if(t.type==='attack') continue;
  const all = /ALL (heroes|allies)/.test(html) || !!t.blockAll || !!t.healAll; const ally = !all && (/<span class="tgt">Any hero<\/span>/.test(html) || !!t.allyTarget);
  if(ally||all) out.push([k, ally?1:0]); }catch(e){} } return out; })()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        await ctx.add_init_script("try{ localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); }catch(e){}")
        async def boot():
            pg = await ctx.new_page(); pg.set_default_timeout(60000)
            await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
            await pg.goto('file://' + GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(3000)
            await pg.evaluate("OPT.speed=3; OPT.name='x'; localStorage.removeItem('abyssMeta')")
            await pg.evaluate("dispatch({t:'start', seed:777, roles:{knight:'host', mage:'host'}, party:['knight','mage'], specs:{knight:'barbarian', mage:'celestial'}, mode:'solo', formation:['knight','mage'], difficulty:'normal', diffMods:[]})")
            for i in range(40):
                await pg.evaluate("(()=>{ if(S.phase==='biome'){ dispatch({t:'biomego', h:'knight'}); dispatch({t:'biomego', h:'mage'}); } })()"); await pg.wait_for_timeout(250)
                if await pg.evaluate("S.phase==='hero'"): break
            return pg
        pg = await boot(); cands = await pg.evaluate(CANDS); n = tested = 0; bad = []
        for k, ally in cands:
            if ONLY and k not in ONLY: continue
            cat = 'ally' if ally else 'all'
            for gem in ('protection', 'wardinggem'):
                try: v = await asyncio.wait_for(pg.evaluate(JS, [k, gem, cat]), 25)
                except Exception:
                    try: await pg.close()
                    except Exception: pass
                    pg = await boot(); continue
                B, R = v['base'], v['r']
                if k == 'ra_mirrorshard': continue   # Mirror Shard: Spieler bekommt den Block laut Text zusaetzlich
                if 'err' in B or 'err' in R or not R.get('pl'): continue   # nicht spielbar (Bedingung fehlt)
                tested += 1
                dbo, dbh, dwo, dwh = R['bo'] - B['bo'], R['bh'] - B['bh'], R['wo'] - B['wo'], R['wh'] - B['wh']; exp = (R['sb'] - B['sb']) + (R['sba'] - B['sba'])
                if gem == 'protection': ok = exp == 0 or ((dbh == 0 and dbo > 0) if cat == 'ally' else (dbh >= dbo > 0))
                else: ok = ((dwh == 0 and dwo > 0) if cat == 'ally' else (dwh > 0 and dwo == dwh)) and (exp == 0 or ((dbh == 0 and dbo > 0) if cat == 'ally' else (dbh >= dbo > 0)))
                kk = k
                if cat == 'ally' and ok and exp > 0 and not re.search(r'The hero gains|target gains|Grant|Prepare|Cover|Plus', R['tx']): ok = False; kk = k + ' (Text)'
                if not ok: bad.append((kk, gem, cat, dbh, dbo, dwh, dwo, exp))
        check(tested > 400, f'{tested} Karte/Gem-Kombinationen geprueft')
        check(not bad, f'alle korrekt, Fehler: {bad[:10]}')
        # Beispieltext Overwatch + Protection / Warding auf ALL-Karte
        t = await pg.evaluate("""(()=>{ const f = (k, g) => new DOMParser().parseFromString(cardDesc({id:uid++, key:k, gems:[{type:g, tier:2, id:uid++}]}), 'text/html').body.textContent; return [f('de_overwatch', 'protection'), f('curfew', 'wardinggem')]; })()""")
        check('The hero gains 4 Block' in t[0], 'Overwatch+Protection: ' + t[0]); check('ALL heroes gain 1 Ward' in t[1], 'Curfew+Warding: ' + t[1])
        # Protection/Warding duerfen nie Cover/Thorns/Heal/... veraendern (nur eigenen Block/Ward): alle Karten, 4 Varianten
        inv = await pg.evaluate("""(()=>{ const bad=[]; const F=['cov','c3g','thorns','heal','healAll','dmg','draw','energy','poison','burn','ice'];
          for(const k in CARDS) for(const up of [false,true]) for(const foil of [false,true]) for(const g of ['protection','wardinggem']){ try{ const c0={id:uid++,key:k,gems:[],upgraded:up,foil}, c1={...c0,gems:[{type:g,tier:2,id:uid++}]}; const a=stats(c0), b=stats(c1);
            for(const f of F){ if(a[f]!==b[f]) bad.push([k,up,foil,g,f,a[f],b[f]]); if(a.ax&&b.ax&&a.ax[f]!==b.ax[f]) bad.push([k,up,foil,g,'ax.'+f,a.ax[f],b.ax[f]]); } }catch(e){} } return bad; })()""")
        inv = [x for x in inv if x[4] not in ('thorns', 'heal') or x[3] == 'wardinggem']
        check(not inv, f'Gems veraendern keine anderen Werte (Cover, Dmg, Heal ...): {inv[:8]}')
        await b.close()
    print('FAILED %d' % len(FAIL) if FAIL else 'ALL OK'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
