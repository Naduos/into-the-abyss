#!/usr/bin/env python3
"""Regression (08.12.): Host spielt vorher solo (PRE=3), dann Koop mit 2 Gaesten (je eigener Browser-Kontext/localStorage). Erwartet: abweichend=0, keine "sync problem"-Meldung.
usage: GAME=/tmp/x/g.html PRE=3 python3 tests/coop_prerun_t.py hostach 1  (Szenarien: none, hostach, guestach, seen)
Lobby-Protokoll, Run starten, Raeume spielen, STATE_HASH vergleichen, Desync-Meldungen protokollieren.
usage: GAME=... python3 t3.py SZENARIO [rooms]"""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/dsach/gdev.html')
SC = sys.argv[1] if len(sys.argv) > 1 else 'hostach'
ROOMS = int(sys.argv[2]) if len(sys.argv) > 2 else 3
SEED = int(os.environ.get('SEED', '7'))
INIT = """
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__me, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {} }) }) };
window.__warn = []; { const w = console.warn.bind(console); console.warn = (...a) => { try { const t = a.map(String).join(' '); window.__warn.push(t.slice(0,200)); } catch(e){} w(...a); }; }
"""
ACH1 = {'v':1, 'got':{'gen_firstwin':1765000000000}, 'prog':{}, 'sets':{}, 'seen':{}, 'rw':{}, 'runT0':0}
def store(kind):
    d = {}
    if kind in ('ach', 'both'): d['abyssAch'] = json.dumps(ACH1)
    if kind in ('seen', 'both'): d['dc-seen'] = 'SEENALL'
    return d
SCEN = {  # host, g1, g2
    'none':    ('', '', ''),
    'hostach': ('ach', '', ''),
    'guestach':('', 'ach', ''),
    'seen':    ('both', 'seen', ''),
}
STEP = """(()=>{ const ph=S.phase; if(busy()) return 'busy'; const me=S.party.filter(mine); if(!me.length) return 'none';
  if(ph==='formation'){ if(!(S.formReady||{})[myRole()]) dispatch({t:'fready', h:me[0]}); return ph; }
  if(ph==='biome'){ if(!(S.biomeOk||{})[myRole()]) dispatch({t:'biomego', h:me[0]}); return ph; }
  if(ph==='map'){ if(myRole()==='host') dispatch({t:'room', type:S.mapOpts.includes('normal')?'normal':S.mapOpts[0], h:me[0]}); return ph; }
  if(ph==='event'){ dispatch({t:'ev', op:'leave', h:me[0]}); return ph; }
  if(ph==='post'){ for(const id of me){ const p=S.post[id]; if(!p||p.ready) continue; if(p.kind==='reward'&&!p.picked){ dispatch({t:'pick', h:id, key:(p.cards||[])[0]||null}); return ph; } if(p.kind==='camp'&&!p.campDone){ dispatch({t:'campdone', h:id}); return ph; } dispatch({t:'ready', h:id}); return ph; } return ph; }
  if(ph==='hero'){ const h=heroList().find(x=>mine(x.id)&&!x.dead&&!x.turnDone); if(!h) return ph; const e=alive()[0];
    const c=h.hand.find(c=>{const s=stats(c); return s.cost<=h.energy && !CARDS[c.key].unplayable && !(s.dmg && !e);});
    if(c) dispatch({t:'play', h:h.id, card:c.id, target:stats(c).dmg?e.id:h.id}); else dispatch({t:'end', h:h.id}); return ph; }
  return ph; })()"""
WATCH = """(()=>{ window.__toasts=[]; const _t=toast; toast=function(m){ try{ window.__toasts.push(String(m).slice(0,120)); }catch(e){} return _t.apply(this, arguments); };
  window.__alogs=[]; if(typeof alog==='function'){ const _a=alog; alog=function(m){ try{ if(/sync|desync|coop/i.test(String(m))) window.__alogs.push(String(m).slice(0,200)); }catch(e){} return _a.apply(this, arguments); }; } })()"""
async def main():
    out = []
    def log(m): out.append(m); print(m, flush=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pages = {}; errs = []
        async def mk(name, kind):
            ctx = await b.new_context(viewport={'width':1280,'height':720}); pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:200]))
            async def relay(m):
                for n, o in list(pages.items()):
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            st = store(kind)
            pre = ''
            for k, v in st.items():
                if v == 'SEENALL': pre += f"try{{ if(!sessionStorage.__x) localStorage.setItem('{k}', '__ALL__'); }}catch(e){{}}"
                else: pre += f"try{{ if(!sessionStorage.__x) localStorage.setItem({json.dumps(k)}, {json.dumps(v)}); }}catch(e){{}}"
            pre += "try{ sessionStorage.__x=1; }catch(e){}"
            await pg.add_init_script(INIT + f"window.__me='{name}';" + pre)
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
            if 'dc-seen' in st:   # "gesehene Karten": alle Pool-Karten in SEEN
                await pg.evaluate("(()=>{ const L=Object.keys(CARDS).filter(k=>CARDS[k].rarity); localStorage.setItem(SEEN_KEY, JSON.stringify(L)); L.forEach(k=>SEEN.add(k)); })()")
            await pg.evaluate(f"OPT.name='{name}'; OPT.speed=25")
            await pg.evaluate(WATCH)
            pages[name] = pg; return pg
        hk, g1k, g2k = SCEN[SC]
        H = await mk('host', hk); G1 = await mk('g1', g1k); G2 = await mk('g2', g2k)
        log(f'Szenario {SC}: host={hk or "-"} g1={g1k or "-"} g2={g2k or "-"}  game={os.path.basename(GAME)} seed={SEED}')
        log('ach got: ' + str([await pg.evaluate("Object.keys(achLoad().got).length") for pg in (H, G1, G2)]) + ' seen: ' + str([await pg.evaluate("SEEN.size") for pg in (H, G1, G2)]))
        PRE = int(os.environ.get('PRE', '0'))
        if PRE:
            await H.add_script_tag(path=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools', 'sim_bot.js'))
        if PRE:   # Host spielt vorher solo (dabei ggf. Achievement), kehrt ohne Neuladen zum Titel zurueck
            await H.evaluate("dispatch({t:'start', seed:11, roles:{knight:'host',mage:'host',ranger:'host'}, party:['knight','mage','ranger'], specs:{knight:'templar',mage:'elemental',ranger:'deadeye'}, mode:'solo'})")
            t1 = time.time()
            while time.time() - t1 < 150 and await H.evaluate("S.room||0") <= PRE:
                try: await asyncio.wait_for(H.evaluate("(()=>{ if(busy()) return; const a = botStep(0); if(a) botApply(a); })()"), 10)
                except Exception as e: log('pre err ' + str(e)[:100])
                await H.wait_for_timeout(100)
            log('Vorlauf solo bis Raum ' + str(await H.evaluate('S.room')))
            await H.evaluate("(async()=>{ resetRunState(); $('#playerSide').innerHTML=''; S.runActive=false; S.mode='solo'; await leaveNet(); showTitle(); })()"); await H.wait_for_timeout(1000)
        await H.evaluate("hostGame()"); await H.wait_for_timeout(800)
        code = await H.evaluate("NET.code")
        for G in (G1, G2):
            await G.evaluate(f"joinGame('{code}')")
            for i in range(60):
                if await G.evaluate("!!(NET.mySlot && HSEL.ctx)"): break
                await G.wait_for_timeout(200)
        await H.wait_for_timeout(600)
        await H.evaluate("HSEL.ctx.onPick('knight','templar')"); await H.wait_for_timeout(500)
        await G1.evaluate("HSEL.ctx.onPick('mage','elemental')"); await H.wait_for_timeout(500)
        await G2.evaluate("HSEL.ctx.onPick('ranger','deadeye')"); await H.wait_for_timeout(800)
        await G1.evaluate("HSEL.ctx.onGo()"); await G2.evaluate("HSEL.ctx.onGo()"); await H.wait_for_timeout(800)
        await H.evaluate(f"(()=>{{ try{{ HSEL.seed={SEED}; }}catch(e){{}} HSEL.ctx.onGo(); }})()")
        for i in range(60):
            if all([await pg.evaluate("!!S.runActive") for pg in (H, G1, G2)]): break
            await H.wait_for_timeout(250)
        log('start roles ' + json.dumps(await H.evaluate("S.roles")) + ' phases ' + str([await pg.evaluate("S.phase") for pg in (H, G1, G2)]))
        for n, pg in pages.items():
            log(f'RING1 {n}: ' + str(await pg.evaluate("JSON.stringify(Object.entries(C3_RING).slice(0,2).map(([q,r])=>[q,r.h,r.s]))"))[:900])
        await H.wait_for_timeout(1500)
        KS = "JSON.stringify(Object.fromEntries(Object.keys(S).filter(k=>!['enemies','post','heroes','log','ui'].includes(k)).sort().map(k=>{ let v; try{ v=JSON.stringify(S[k]); }catch(e){ v='?'; } return [k,(v||'').slice(0,80)]; })))"
        ks = {n: json.loads(await pg.evaluate(KS)) for n, pg in pages.items()}
        for n in ('g1', 'g2'):
            d = [k for k in sorted(set(ks['host']) | set(ks[n])) if ks['host'].get(k) != ks[n].get(k)]
            log(f'S-Felder Host vs {n} direkt nach Start: ' + '; '.join(f'{k}: H={ks["host"].get(k)} G={ks[n].get(k)}' for k in d)[:1500])
        t0 = time.time()
        while time.time() - t0 < 240:
            for pg in (H, G1, G2):
                try: await asyncio.wait_for(pg.evaluate(STEP), 10)
                except Exception as e: pass
            await H.wait_for_timeout(120)
            r = await H.evaluate("S.room||0")
            if r > ROOMS: break
        await H.wait_for_timeout(4000)
        st = {n: await pg.evaluate("({room:S.room, ph:S.phase, done:NET.done, seq:NET.seq, uid, hs:Object.fromEntries(Object.entries(STATE_HASH)), warn:window.__warn.filter(t=>/Koop|esync/.test(t)), toasts:window.__toasts.filter(t=>/sync/i.test(t)), alogs:window.__alogs, ds:localStorage.getItem('abyssDesync'), got:Object.keys(achLoad().got)})") for n, pg in pages.items()}
        hh = st['host']['hs']
        for n in ('g1', 'g2'):
            gh = st[n]['hs']; common = sorted(set(hh) & set(gh), key=int); bad = [q for q in common if hh[q] != gh[q]]
            log(f'{n}: done={st[n]["done"]} host.done={st["host"]["done"]} uid H/G={st["host"]["uid"]}/{st[n]["uid"]} gemeinsame Hashes={len(common)} abweichend={len(bad)} erste={bad[:3]}')
        for n, s in st.items():
            log(f'{n}: room={s["room"]} ph={s["ph"]} warn={s["warn"][:3]} toasts={s["toasts"][:3]} alogs={s["alogs"][:4]} report={"ja" if s["ds"] else "nein"} ach={s["got"]}')
            if s['ds']:
                r = json.loads(s['ds']); ring = r.get('host') or r.get('ring') or {}
                for q in sorted(ring, key=int)[:2]: log(f'  {n} ring{q} h={ring[q].get("h")} s=' + str(ring[q].get('s'))[:700])
                if r.get('guest'): log(f'  {n} guestring1 s=' + str(r['guest'].get('1', {}).get('s'))[:700])
        log('errors ' + str(errs[:5]))
        await b.close()
    os.makedirs('/tmp/dsach', exist_ok=True); open(f'/tmp/dsach/out_{SC}_{os.path.basename(GAME)}.txt', 'w').write('\n'.join(out))
asyncio.run(main())
