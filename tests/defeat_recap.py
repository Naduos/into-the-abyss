#!/usr/bin/env python3
"""Regression 08.12.: Niederlage fuehrt immer zum Recap (0.7.3: Blackscreen nach Niederlage, recapShow warf bei Best event find).
usage: python3 tests/defeat_recap.py GAME.html TAG [normal elite boss bossphase bossmal hard self gems evfind skipclick saveload throw throw2]
Screenshots /tmp/defeat/TAG_SZENARIO.png; Zeile OK/HANG je Szenario."""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
STEP = r"""(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
          if(ph==='spec'){ me.filter(id=>!S.heroes[id].spec).forEach(id=>dispatch({t:'spec', h:id, spec:SPECS[id][0].id})); return ph; }
          if(ph==='formation'){ const o=S.formation.slice(), bench=S.party.filter(id=>!o.includes(id)); if(bench.length){ o[o.indexOf(null)]=bench[0]; dispatch({t:'formation', h:me[0], order:o}); } else if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
          if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
          if(ph==='map'){ if(myRole()==='host') dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); return ph; }
          if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return ph; }
          if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
          if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
            const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
            if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return ph; }
          return ph; })()"""
GAME, TAG = sys.argv[1], sys.argv[2]
SC = sys.argv[3:] or ['normal', 'elite', 'boss', 'bossphase', 'hard', 'self', 'gems', 'evfind', 'skipclick', 'saveload']
OUT = '/tmp/defeat'; import os; os.makedirs(OUT, exist_ok=True)

PARTY = "['knight','mage']"
async def run(p, b, sc):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' and 'Failed to load' not in m.text and 'ERR_' not in m.text else None)
    await pg.route('**/unpkg.com/**', lambda r: r.abort())
    await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
    await pg.evaluate("localStorage.clear && 0")
    diff = 'hard' if sc == 'hard' else 'normal'
    await pg.evaluate(f"OPT.speed=3; try{{ diffSet('{diff}'); }}catch(e){{}}; dispatch({{t:'start', seed:7, roles:{{knight:'host',mage:'host'}}, party:{PARTY}, specs:{{knight:'barbarian', mage:'elemental'}}, mode:'solo', difficulty:'{diff}'}})")
    if sc == 'hard': await pg.evaluate("S.difficulty='hard'")
    want_map = sc in ('elite', 'boss', 'bossphase', 'bossmal', 'saveload')
    for k in range(300):
        ph = await pg.evaluate("S.phase")
        if want_map and ph == 'map' and not await pg.evaluate("busy()"): break
        if not want_map and ph == 'hero' and not await pg.evaluate("busy()"): break
        await pg.evaluate(STEP); await pg.wait_for_timeout(80)
    if sc == 'saveload':
        await pg.evaluate("try{ c3SaveNow(); }catch(e){}"); await pg.wait_for_timeout(800)
        sv = await pg.evaluate("(()=>{ const s=c3SaveRead(); return s?{n:s.n, room:s.room}:null; })()"); print('save', sv)
        await pg.reload(); await pg.wait_for_timeout(1800)
        await pg.click('#tiCont'); await pg.wait_for_timeout(500); await pg.evaluate("(()=>{ const n=c3SlotList().findIndex(x=>x.sv)+1; document.querySelector('.c3slot[data-n=\"'+n+'\"]').click(); })()")
        for i in range(300):
            if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
            await pg.wait_for_timeout(100)
        print('loaded', await pg.evaluate("({run:S.runActive, ph:S.phase, room:S.room})"))
        for k in range(300):
            if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate(STEP); await pg.wait_for_timeout(80)
    if sc == 'elite':
        await pg.evaluate("(()=>{ S.biome='forest'; S.biomeIdx=0; S.room=4; S.eliteBag=['bramblegolem']; S.mapOpts=['elite']; dispatch({t:'room', type:'elite', h:'knight'}); })()")
    if sc in ('boss', 'bossphase', 'bossmal'):
        bb = ('night','malgrath') if sc=='bossmal' else ('forest','morrgan')
        await pg.evaluate("(()=>{ S.biome='%s'; BIOMES[S.biome].boss='%s';" % bb + " S.biomeIdx=0; S.room=8; S.mapOpts=['boss']; dispatch({t:'room', type:'boss', h:'knight'}); })()")
    if want_map and sc != 'saveload':
        for k in range(300):
            if await pg.evaluate("S.phase==='hero' && !busy() && alive().length>0"): break
            await pg.wait_for_timeout(100)
    if sc == 'gems':
        await pg.evaluate("heroList().forEach(h=>h.deck.slice(0,3).forEach((c,i)=>{ c.gems=[i? {id:uid++,type:'damage',tier:3,fleeting:false} : prismRandomGem()]; }))")
    if sc == 'evfind':   # Kartenfund aus Event (0.7.3-Absturz in recapShow)
        await pg.evaluate("S.rs.ef={k:'card', key:heroList()[0].deck[0].key, up:1, fo:0, ev:'The Fairy Ring', h:heroList()[0].id, r:2, b:'forest'}")
    if sc == 'throw': await pg.evaluate("(()=>{ rcRank = function(){ throw new Error('test: recap wirft'); }; })()")
    if sc == 'throw2': await pg.evaluate("(()=>{ rcRank = function(){ throw new Error('test: recap wirft'); }; const g=document.getElementById.bind(document); document.getElementById = id => id==='rsScreen' ? null : g(id); })()")
    info = await pg.evaluate("({ph:S.phase, room:S.room, en:alive().map(e=>e.name), diff:S.difficulty})")
    # ---- toeten ----
    if sc in ('self', 'bossphase', 'bossmal'):
        js = """(async()=>{ const hs=heroList(); const b=hs.find(h=>h.id==='knight');
          hs.forEach(h=>{ if(h!==b){ h.hp=0; h.dead=true; updateUnit(h);} }); b.hp=2; b.block=0; b.status={}; updateUnit(b);
          const e=alive().find(x=>x.boss)||alive()[0]; if(%s){ e.hp=Math.floor(e.maxHp/2)+3; updateUnit(e); }
          const c=newCard('recklessswing'); b.deck.push(c); b.hand.push(c); b.energy=3;
          dispatch({t:'play', h:b.id, card:c.id, target:e.id}); })()""" % ('true' if sc in ('bossphase','bossmal') else 'false')
        await pg.evaluate(js)
    else:
        await pg.evaluate("""(()=>{ heroList().forEach(h=>{ h.hp=1; h.block=0; h.status={}; updateUnit(h); });
          alive().forEach(e=>{ e.intent = e.intent || null; });
          heroList().filter(h=>!h.dead && !h.turnDone).forEach(h=>dispatch({t:'end', h:h.id})); })()""")
    if sc == 'skipclick':   # waehrend Schleier/Banner wild klicken
        for i in range(30):
            await pg.mouse.click(640, 360); await pg.wait_for_timeout(150)
    res = None
    for i in range(160):
        if i % 10 == 9: await pg.evaluate("(()=>{ if(S.phase!=='hero'||busy()) return; heroList().forEach(h=>{ if(!h.dead){ h.hp=1; h.block=0; h.status={}; updateUnit(h);} }); heroList().filter(h=>!h.dead && !h.turnDone).forEach(h=>dispatch({t:'end', h:h.id})); })()")
        res = await pg.evaluate("""(()=>{ const r=document.getElementById('rcp'), o=document.getElementById('rsScreen'), v=document.getElementById('rsVeil'), ov=document.querySelector('#overlay.show');
          return {ph:S.phase, rcp:!!r && r.classList.contains('on') && getComputedStyle(r).display!=='none', old:!!o, veil:!!v, ov:!!ov, alive:heroList().filter(h=>!h.dead).length}; })()""")
        if res['rcp'] or res['old'] or res['ov']: break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(900)
    shot = f'{OUT}/{TAG}_{sc}.png'; await pg.screenshot(path=shot)
    ok = res['rcp'] or res['old'] or res['ov']
    print(f"{TAG:6} {sc:10} {'OK ' if ok else 'HANG'} {json.dumps(res)} {json.dumps(info)} errs={errs[:3]}", flush=True)
    await pg.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sc in SC:
            try: await asyncio.wait_for(run(p, b, sc), 150)
            except Exception as e: print(TAG, sc, 'EXC', str(e)[:200], flush=True)
        await b.close()
asyncio.run(main())
