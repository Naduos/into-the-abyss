#!/usr/bin/env python3
"""Regression 08.12.: Koop Host+Gast, Niederlage -> Recap auf beiden Seiten (auch nach Desync-Resync: Recap-Waechter).
usage: python3 tests/defeat_recap_coop.py GAME.html TAG [normal evfind boss self desync]"""
import asyncio, json, sys
from playwright.async_api import async_playwright
import os; os.makedirs('/tmp/defeat', exist_ok=True)
GAME, TAG = sys.argv[1], sys.argv[2]; SC = sys.argv[3:] or ['normal', 'evfind', 'boss', 'self']
INIT = r"""
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__me, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {} }) }) };
window.__warn = []; { const w = console.warn.bind(console); console.warn = (...a) => { try { const t = a.map(String).join(' '); if(/Koop|Desync|desync/.test(t)) window.__warn.push(t.slice(0,200)); } catch(e){} w(...a); }; }
"""
CHECK = """(()=>{ const r=document.getElementById('rcp'), o=document.getElementById('rsScreen'), v=document.getElementById('rsVeil'), ov=document.querySelector('#overlay.show');
  return {ph:S.phase, rcp:!!r && r.classList.contains('on') && getComputedStyle(r).display!=='none', old:!!o, veil:!!v, ov:!!ov}; })()"""
async def run(b, sc):
    ctx = await b.new_context(viewport={'width':1280,'height':720}); pages = {}; errs = []
    async def mk(name):
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
        async def relay(m):
            for n, o in pages.items():
                if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
        await pg.expose_function('relay', relay)
        await pg.add_init_script(INIT + f"window.__me='{name}';")
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.evaluate(f"OPT.name='{'Anna' if name=='host' else 'Ben'}'; OPT.speed=3")
        pages[name] = pg; return pg
    H = await mk('host'); G = await mk('guest')
    await H.evaluate("hostGame()"); await H.wait_for_timeout(800)
    code = await H.evaluate("NET.code"); await G.evaluate(f"joinGame('{code}')")
    for i in range(60):
        if await G.evaluate("!!(NET.mySlot && HSEL.ctx)"): break
        await G.wait_for_timeout(200)
    await H.evaluate("HSEL.ctx.onPick('knight','barbarian')"); await H.wait_for_timeout(500)
    await G.evaluate("HSEL.ctx.onPick('mage','elemental')"); await H.wait_for_timeout(800)
    await G.evaluate("HSEL.ctx.onGo()"); await H.wait_for_timeout(800); await H.evaluate("HSEL.ctx.onGo()")
    for i in range(60):
        if await H.evaluate("S.runActive") and await G.evaluate("S.runActive"): break
        await H.wait_for_timeout(250)
    async def both(js): await H.evaluate(js); await G.evaluate(js)
    # bis zum ersten Kartenraum / Kampf: Formation/Biom bestaetigen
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
    want = 'map' if sc == 'boss' else 'hero'
    for k in range(400):
        a = await H.evaluate("S.phase"); g = await G.evaluate("S.phase")
        if a == want and g == want and not await H.evaluate("busy()") and not await G.evaluate("busy()"): break
        await H.evaluate(STEP); await G.evaluate(STEP); await H.wait_for_timeout(120)
    if sc == 'boss':
        await both("(()=>{ S.biome='night'; BIOMES[S.biome].boss='malgrath'; S.biomeIdx=0; S.room=8; S.mapOpts=['boss']; })()")
        await H.evaluate("dispatch({t:'room', type:'boss', h:'knight'})")
        for k in range(300):
            if await H.evaluate("S.phase==='hero' && !busy()") and await G.evaluate("S.phase==='hero' && !busy()"): break
            await H.wait_for_timeout(100)
    if sc == 'evfind':
        await both("S.rs.ef={k:'card', key:S.heroes.knight.deck[0].key, up:1, fo:0, ev:'The Fairy Ring', h:'knight', r:2, b:'forest'}")
    info = await H.evaluate("({ph:S.phase, room:S.room, en:alive().map(e=>e.name)})")
    if sc == 'desync':   # wie urspruenglich versehentlich: nur Host aendert die Karte -> Gast spielt per Resync nach
        await both("(()=>{ const m=S.heroes.mage; m.hp=0; m.dead=true; updateUnit(m); const b=S.heroes.knight; b.hp=2; b.block=0; b.status={}; b.energy=3; updateUnit(b); })()")
        await H.evaluate("(()=>{ const c=S.heroes.knight.hand[0]; c.key='recklessswing'; dispatch({t:'play', h:'knight', card:c.id, target:alive()[0].id}); })()")
    if sc == 'self':
        await both("(()=>{ const m=S.heroes.mage; m.hp=0; m.dead=true; updateUnit(m); const b=S.heroes.knight; b.hp=2; b.block=0; b.status={}; b.energy=3; updateUnit(b); })()")
        await both("(()=>{ const c=S.heroes.knight.hand[0]; c.key='recklessswing'; })()")
        await H.evaluate("(()=>{ const c=S.heroes.knight.hand[0]; dispatch({t:'play', h:'knight', card:c.id, target:alive()[0].id}); })()")
    res = {}
    for i in range(200):
        if i % 10 == 0 and sc not in ('self', 'desync'):
            await both("(()=>{ if(S.phase!=='hero') return; heroList().forEach(h=>{ if(!h.dead){ h.hp=1; h.block=0; h.status={}; updateUnit(h);} }); })()")
            await H.evaluate("(()=>{ if(S.phase==='hero' && !busy()) heroList().filter(h=>!h.dead&&!h.turnDone&&mine(h.id)).forEach(h=>dispatch({t:'end', h:h.id})); })()")
            await G.evaluate("(()=>{ if(S.phase==='hero' && !busy()) heroList().filter(h=>!h.dead&&!h.turnDone&&mine(h.id)).forEach(h=>dispatch({t:'end', h:h.id})); })()")
        res = {'H': await H.evaluate(CHECK), 'G': await G.evaluate(CHECK)}
        ok = lambda r: r['rcp'] or r['old'] or r['ov']
        if ok(res['H']) and ok(res['G']): break
        await H.wait_for_timeout(100)
    await H.wait_for_timeout(900)
    await H.screenshot(path=f'/tmp/defeat/{TAG}_coop_{sc}_host.png'); await G.screenshot(path=f'/tmp/defeat/{TAG}_coop_{sc}_guest.png')
    ok = lambda r: r.get('rcp') or r.get('old') or r.get('ov')
    w = await G.evaluate('(window.__warn||[]).slice(0,3)')
    print('guestwarn', w)
    print(f"{TAG:6} coop-{sc:7} H:{'OK ' if ok(res['H']) else 'HANG'} G:{'OK ' if ok(res['G']) else 'HANG'} {json.dumps(res)} {json.dumps(info)} errs={errs[:3]}", flush=True)
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for sc in SC:
            try: await asyncio.wait_for(run(b, sc), 240)
            except Exception as e: print(TAG, sc, 'EXC', str(e)[:300], flush=True)
        await b.close()
asyncio.run(main())
