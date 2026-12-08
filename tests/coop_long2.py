#!/usr/bin/env python3
"""Koop-Langtest: Host + Gast (2 Seiten in EINEM Browser-Kontext) ueber das echte Lobby-/Netz-Protokoll
(hostGame / joinGame / claim / lready / start), Netz = Relay wie in tests/coop_desync.py.
Bot v2 (tools/sim_bot2.js) entscheidet auf der Host-Seite, die Aktion geht von der Seite ab, der der Held gehoert
(Gast-Helden: dispatch auf der Gast-Seite = echtes 'req' ans Host). Events klicken beide Seiten selbst (botEvent).
Nach jeder Aktion: STATE_HASH[q] Host = Gast. Bei jedem Phasenwechsel: tiefer Zustandsvergleich (Helden, Gegner, Intents,
Belohnungen/Shop/Event, Abstimmung, Score-Faktor, Topbar-Score).

usage: python3 tests/coop_long.py NAME "knight:templar:host,singer:popidol:host,ranger:deadeye:g1,mage:celestial:g1" \
          "fogOfWar,loneWolves,eliteEscort" [--rooms 20] [--minutes 40] [--heal] [--saveload 6] [--out /tmp/cooplong]
Umgebung: GAME=/pfad/game.html (privater Build)
"""
import asyncio, json, os, sys, time, re, argparse
from playwright.async_api import async_playwright

ap = argparse.ArgumentParser()
ap.add_argument('name'); ap.add_argument('party'); ap.add_argument('mods')
ap.add_argument('--rooms', type=int, default=20); ap.add_argument('--minutes', type=float, default=40)
ap.add_argument('--heal', action='store_true', help='Testhilfe: zwischen den Raeumen lebende Helden auf volle HP (beide Seiten gleich)')
ap.add_argument('--god', action='store_true', help='Testhilfe: zu Beginn jeder Kampfrunde lebende Helden auf volle HP (beide Seiten gleich), damit der Run tief kommt')
ap.add_argument('--boss', default='', help='forest:morrgan, night:malgrath, mountain:vaelor, desert:khepri: im ersten Kartenraum beide Seiten gleich auf diesen Boss setzen (wie bosscoop_all)')
ap.add_argument('--saveload', type=int, default=0, help='in diesem Raum (Kartenphase) Speichern/Laden mitten im Koop-Run')
ap.add_argument('--out', default='/tmp/cooplong'); ap.add_argument('--speed', type=int, default=25)
ap.add_argument('--shots', default='1,6,11,16,20')
ap.add_argument('--diff', default='hard'); ap.add_argument('--plan', default='', help='Szenarien: "ROOM:ev:NAME:PICKS|ROOM:cover|ROOM:boss:BIOME:KEY|ROOM:savefight|ROOM:saveev:NAME:PICKS"; PICKS = kommagetrennt je Held (Reihenfolge Party) oder ein Votum')
ap.add_argument('--druid', default='wolf,raven')
A = ap.parse_args()
GAME = os.environ.get('GAME', '/tmp/cooplong/game.html')
TOOLS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools')
INIT = """
window.__h = {}; window.__peers=[];
window.__recv = (m) => { (window.__h[m.topic]||[]).forEach(f=>{ try{ f({topic:m.topic, data:m.data, peer:m.from, isMe:false, sameTab:false}); }catch(e){ console.error(e); } }); };
window.claude = { use: async () => ({ join: async name => ({ name,
   emit: async (t,d) => { window.relay(JSON.stringify({from:window.__me, topic:t, data:d})); },
   on: (t,f) => { (window.__h[t]=window.__h[t]||[]).push(f); return () => { window.__h[t]=window.__h[t].filter(x=>x!==f); }; },
   onPeers: f => { window.__peers.push(f); return ()=>{}; }, peers: () => [], connected: () => true, leave: async () => {} }) }) };
window.__warn = []; { const w = console.warn.bind(console); console.warn = (...a) => { try { const t = a.map(String).join(' '); if(/Koop|Desync|desync/.test(t)) window.__warn.push(t.slice(0,200)); } catch(e){} w(...a); }; }
"""
HELP = r"""
window.__ser = function ser(v, seen, depth){
  if(v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : v;
  if(v instanceof Node || v === window) return undefined;
  if(seen.has(v) || depth > 6) return '[cyc]';
  seen.add(v); let r;
  if(Array.isArray(v)) r = v.map(x => { const y = ser(x, seen, depth + 1); return y === undefined ? null : y; });
  else { r = {}; for(const k of Object.keys(v)){ if(/^(el|dom|node|timer|tmr|_.*|\$.*)$/.test(k)) continue; const x = ser(v[k], seen, depth + 1); if(x !== undefined) r[k] = x; } }
  seen.delete(v); return r;
};
window.__rich = function(){
  const S_ = (o) => window.__ser(o, new WeakSet(), 0);
  let sc = null, hud = null; try { sc = dhScore(); } catch(e){}
  try { const e = document.getElementById('diffHud'); hud = e ? e.textContent : null; } catch(e){}
  return {room:S.room, rnd:S.round, ph:S.phase, biome:S.biome, mapOpts:S.mapOpts, mapVote:S.mapVote, roles:S.roles, party:S.party,
    diffMult:S.diffMult, diff:S.difficulty, mods:S.diffMods, diffExp:diffScoreMult(S.difficulty || 'normal', Array.isArray(S.diffMods) ? S.diffMods : undefined),
    seed:_seed, uid:uid, heroes:heroList().map(h => S_(h)), enemies:S_(S.enemies),
    intentDom:(S.enemies || []).map(e => { const i = e.el && e.el.querySelector('.intent'); return i ? i.textContent.trim() : null; }),
    post:S_(S.post), event:S_(S.event), score:sc, hudTxt:hud, aff:S.affix, sinceElite:S.sinceElite};
};
window.__st = () => ({busy:!!busy(), seq:NET.seq, exp:NET.expect, done:NET.done, ph:S.phase, room:S.room, rnd:S.round, q:Q.length, wait:!!S.waiting,
  h:(STATE_HASH[NET.done] || 0), lj:!!NET.lateJoin});
window.__decide = async function(){
  const ph = S.phase;
  if(ph === 'hero'){
    const hs = heroList().filter(h => !h.dead && !h.turnDone).sort((a, b) => b2Order(a) - b2Order(b)); if(!hs.length) return {none:1};
    const a = await b2HeroTurn(hs[0]); return {a, who:S.roles[a.h]};
  }
  if(ph === 'post'){ const a = b2Post(); return a ? {a, who:S.roles[a.h]} : {none:1}; }
  if(ph === 'map'){ const a = b2Map(); return {a, who:'host', map:1, opts:S.mapOpts}; }
  if(ph === 'biome'){ for(const id of S.party){ const sl = S.roles[id]; if(!(S.biomeOk || {})[sl]) return {a:{t:'biomego', h:id}, who:sl}; } return {none:1}; }
  if(ph === 'deeper'){ for(const id of S.party){ const sl = S.roles[id]; if(!(S.deeperVote || {})[sl]) return {a:{t:'deeper', h:id, go:true}, who:sl}; } return {none:1}; }
  if(ph === 'event') return {ev:1};
  return {none:1, ph};
};
window.__evstep = function(){            // Event: botEvent der eigenen Seite, Aktionen nur fuer eigene Helden
  const a = botEvent(); if(!a) return {none:1};
  if(a.t === 'evclick'){ botApply(a); return {clicked:1}; }
  if(a.h && !mine(a.h)){ const m = S.party.find(mine); if(!m) return {none:1}; a.h = m; }
  if(a.t === 'ev' && a.op === 'leave' && !a.h){ const m = S.party.find(mine); if(m) a.h = m; }
  dispatch(a); return {sent:a.op || a.t};
};
"""

LOG = []; LASTLOG = [time.time()]
def log(m):
    LASTLOG[0] = time.time(); l = time.strftime('%H:%M:%S ') + m; LOG.append(l); print(l, flush=True)

def diff(a, b, path='', out=None, lim=10):
    if out is None: out = []
    if len(out) >= lim: return out
    if type(a) != type(b): out.append(f'{path}: H={json.dumps(a)[:80]} G={json.dumps(b)[:80]}'); return out
    if isinstance(a, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a: out.append(f'{path}.{k}: nur Gast {json.dumps(b[k])[:60]}')
            elif k not in b: out.append(f'{path}.{k}: nur Host {json.dumps(a[k])[:60]}')
            else: diff(a[k], b[k], f'{path}.{k}', out, lim)
    elif isinstance(a, list):
        if len(a) != len(b): out.append(f'{path}: Laenge H={len(a)} G={len(b)}')
        for i in range(min(len(a), len(b))): diff(a[i], b[i], f'{path}[{i}]', out, lim)
    elif a != b: out.append(f'{path}: H={a} G={b}')
    return out

R = {'name':A.name, 'party':A.party, 'mods':A.mods, 'findings':[], 'rooms':{}, 'compares':0, 'hashchecks':0, 'steps':0}
def finding(kind, msg):
    R['findings'].append({'kind':kind, 'msg':msg}); log(f'FINDING {kind}: {msg}')

async def main():
    os.makedirs(A.out, exist_ok=True)
    botjs = open(os.path.join(TOOLS, 'sim_bot.js')).read(); bot2 = open(os.path.join(TOOLS, 'sim_bot2.js')).read()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720})
        pages = {}; errs = []
        async def mk(name, first=True):
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: (errs.append(name + ': ' + str(e)[:300]), log('PAGEERROR ' + name + ': ' + str(e)[:200])))
            pg.on('console', lambda m: errs.append(name + ' console: ' + m.text[:200]) if (m.type == 'error' and 'ERR_FAILED' not in m.text and 'Failed to load' not in m.text) else None)
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay)
            await pg.add_init_script(INIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort())
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
            await pg.evaluate(f"OPT.name='{'Anna' if name == 'host' else 'Ben'}'; OPT.speed={A.speed}")
            await inject(pg, name)
            pages[name] = pg; return pg
        async def inject(pg, name):
            await pg.add_script_tag(content=botjs)
            if name == 'host': await pg.add_script_tag(content=bot2)
            await pg.add_script_tag(content=HELP)
        H = await mk('host'); G = await mk('guest')
        party = [x.split(':') for x in A.party.split(',')]
        mods = [m for m in A.mods.split(',') if m]
        # ---- Lobby (echtes Protokoll) ----
        await H.evaluate("hostGame()"); await H.wait_for_timeout(800)
        code = await H.evaluate("NET.code"); log('Code ' + code)
        await G.evaluate(f"joinGame('{code}')")
        for i in range(60):
            if await G.evaluate("!!(NET.mySlot && HSEL.ctx)"): break
            await G.wait_for_timeout(200)
        await H.evaluate(f"diffSet('{A.diff}')")
        for cls, spec, owner in party:
            pg = H if owner == 'host' else G
            await pg.evaluate(f"HSEL.ctx.onPick('{cls}','{spec}')"); await H.wait_for_timeout(500)
            if spec == 'druid':
                await pg.evaluate(f"HSEL.view=['{cls}','druid']; drawHeroSelect()"); await pg.wait_for_timeout(300)
                for sp in A.druid.split(','): await pg.click(f'.ds-tile[data-ds={sp}]'); await pg.wait_for_timeout(200)
                log('Druid-Spirits Host sieht ' + await H.evaluate("JSON.stringify(NET.spirits)"))
        for m in mods: await H.evaluate(f"diffModToggle('{m}')")     # erst nach der Heldenwahl (loneWolves braucht >= 2 Helden)
        await H.wait_for_timeout(1000)
        lobby = await H.evaluate("({a:NET.assign, s:NET.specs, m:HSEL.mods, d:HSEL.diff, lm:lobbyData().mods})")
        gl = await G.evaluate("({m:(NET.lobby||{}).mods, d:(NET.lobby||{}).diff, specs:(NET.lobby||{}).specs})")
        log(f'Lobby Host mods={lobby["lm"]} diff={lobby["d"]}; Gast sieht mods={gl["m"]} diff={gl["d"]}')
        if sorted(gl['m'] or []) != sorted(mods): finding('LOBBY', f'Gast sieht Mods {gl["m"]}, gewaehlt {mods}')
        await G.evaluate("HSEL.ctx.onGo()"); await H.wait_for_timeout(800)
        await H.evaluate("HSEL.ctx.onGo()")
        for i in range(60):
            if await H.evaluate("S.runActive") and await G.evaluate("S.runActive"): break
            await H.wait_for_timeout(250)
        info = await H.evaluate("({seed:NET.log[NET.runStart].seed, roles:S.roles, party:S.party, dm:S.diffMult, mods:S.diffMods, d:S.difficulty})")
        R['start'] = info; log('Start ' + json.dumps(info))
        exp = await H.evaluate("(()=>{ let m = DIFFS['%s'].f; (S.diffMods||[]).forEach(id => m *= DIFF_MODS[id].f); return Math.round(m*100)/100; })()" % A.diff)
        R['expMult'] = exp
        # ---- Spielschleife ----
        t0 = time.time(); last_key = None; sh_done = set(); stuck_n = 0; n_ev = 0; healed = 0; saved = False
        shots = {int(x) for x in A.shots.split(',') if x}
        hashlog = []
        async def st(pg):
            try: return await asyncio.wait_for(pg.evaluate("__st()"), 25)
            except asyncio.TimeoutError: return {'busy':True, 'seq':-1, 'exp':-9, 'done':-1, 'ph':'FROZEN', 'room':-1, 'rnd':-1, 'q':9, 'h':0, 'lj':False}
        async def settle(tmax=40):
            t1 = time.time(); a = g = None
            while time.time() - t1 < tmax:
                a, g = await asyncio.gather(st(H), st(G))
                if not a['busy'] and not g['busy'] and not a['q'] and not g['q'] and not g['lj'] and a['seq'] == g['exp'] - 1 and g['done'] == a['seq'] and a['done'] == a['seq']: return True, a, g
                await asyncio.sleep(0.04)
            return False, a, g
        async def compare_hash(a, g):
            # gleicher Aktionszaehler -> gleicher Prüfwert
            R['hashchecks'] += 1
            if a['done'] == g['done'] and a['h'] != g['h']:
                gs = await G.evaluate(f"STATE_HASH[{a['done']}]"); hs = await H.evaluate(f"STATE_HASH[{a['done']}]")
                if hs != gs:
                    act = await H.evaluate(f"JSON.stringify(NET.log[{a['done']}])")
                    finding('HASH', f'Aktion {a["done"]} Raum {a["room"]} Phase {a["ph"]}: Host {hs} Gast {gs}; Aktion {act[:200]}'); return False
            return True
        async def deep(tag, shot=None):
            await H.wait_for_timeout(120)
            rh, rg = await asyncio.gather(H.evaluate("__rich()"), G.evaluate("__rich()"))
            R['compares'] += 1
            d = [x for x in diff(rh, rg) if not x.startswith(('.event.rolled:', '.hudTxt:'))]   # hudTxt wird nur alle 400 ms aktualisiert: eigener Test hudcheck()
    #   # Date.now()-Animationsmarke (Buddy-Event), nur lokal
            # Topbar-Score erst nach dem 400-ms-Takt
            if d: finding('STATE', f'{tag}: ' + ' | '.join(d[:8]))
            for nm, r in (('Host', rh), ('Gast', rg)):
                if r['diff'] == A.diff:
                    if r['diffMult'] != r['diffExp'] or r['diffMult'] != R['expMult']: finding('SCORE', f'{tag} {nm}: S.diffMult={r["diffMult"]} diffScoreMult={r["diffExp"]} erwartet={R["expMult"]}')
                else: finding('SCORE', f'{tag} {nm}: Schwierigkeit {r["diff"]} statt {A.diff}')
            return rh, rg
        async def hudcheck(tag):
            await H.wait_for_timeout(520)
            th, tg = await asyncio.gather(H.evaluate("(document.getElementById('diffHud')||{}).textContent||null"), G.evaluate("(document.getElementById('diffHud')||{}).textContent||null"))
            if th != tg: finding('HUD', f'{tag}: Topbar Host "{th}" Gast "{tg}"')
            return th
        async def shot(tag):
            await H.screenshot(path=f'{A.out}/{A.name}_{tag}_host.png'); await G.screenshot(path=f'{A.out}/{A.name}_{tag}_guest.png')
        sv_done = False
        nonlocal_save = [None]


        async def watchdog():
            # alle 60 s: kam seit 150 s kein Log -> Zustand beider Seiten sichern (Bild + S-Auszug), damit Haenger eingegrenzt werden koennen
            n = 0
            while True:
                await asyncio.sleep(60)
                if time.time() - LASTLOG[0] < 150: continue
                n += 1
                if n > 4: continue
                try:
                    info = {}
                    for nm, pg in (('host', H), ('guest', G)):
                        try:
                            info[nm] = await asyncio.wait_for(pg.evaluate("({ph:S.phase, rnd:S.round, busy:!!busy(), q:Q.length, qr:!!qRunning, act:S.active, wait:!!S.waiting, heroes:heroList().map(h=>[h.id,h.hp,h.dead,h.turnDone,(h.hand||[]).length,h.energy]), en:(S.enemies||[]).map(e=>[e.key,e.hp,e.dead,!!e.intentDone,e.phase,e.turn]), anim:document.getAnimations().length, top:(document.querySelector('.banner,.modal,#popup,.evm')||{}).className||null, seq:NET.seq, exp:NET.expect, done:NET.done})"), 10)
                            await asyncio.wait_for(pg.screenshot(path=f'{A.out}/{A.name}_STALL{n}_{nm}.png'), 15)
                        except Exception as ex: info[nm] = 'FROZEN? ' + str(ex)[:80]
                    finding('STALL', f'{int(time.time() - LASTLOG[0])} s ohne Fortschritt: ' + json.dumps(info)[:1500])
                except Exception as ex: log('watchdog ' + str(ex)[:100])
        asyncio.ensure_future(watchdog())
        PLAN = []; PFIGHT = []
        for it in [x for x in A.plan.split('|') if x]:
            f = it.split(':'); PLAN.append((int(f[0]), f[1], *f[2:]))
        BIO = {'fairyring':'forest', 'sleeplessbell':'night', 'glassstorm':'desert'}
        async def both(js): await asyncio.gather(H.evaluate(js), G.evaluate(js))
        async def sync_wait(t=40):
            ok, a, g = await settle(t)
            if not ok: finding('HANG', f'Szenario nicht ruhig: {json.dumps(a)} {json.dumps(g)}')
            return ok
        EVSTEP = """(picks)=>{ const ev=S.event; if(!ev) return 'noev'; const out=[]; const idx=id=>S.party.indexOf(id);
          if(EV2[ev.type] && EV2[ev.type].mode==='vote'){ const h=S.party.find(mine); const sl=S.roles[h]; if(h && !ev.votes[sl] && !ev.resolved){ dispatch({t:'ev',op:'vote',h,v:picks[0]}); out.push('vote:'+picks[0]); } }
          else { for(const id of S.party){ if(!mine(id)) continue; const q=(ev.pend&&ev.pend[id])||[]; if(q.length){ const k=q[0];
              if(k.kind==='fairySwap'){ const c=S.heroes[id].deck.find(x=>{const r=CARDS[x.key]; return r && ['common','uncommon','rare','epic'].includes(r.rarity) && !r.token && r.type!=='curse';}); if(c){ dispatch({t:'ev',op:'claim',h:id,card:c.id}); out.push('claim:'+id); } } continue; }
              if(!ev.picks[id]){ const v=picks[idx(id)%picks.length]; dispatch({t:'ev',op:'pick',h:id,v}); out.push(id+':'+v); } } }
          return out.join(',') || 'wait'; }"""
        async def run_event(name, picks, tag, shotkey=None, savemid=False):
            nonlocal H, G
            bio = BIO.get(name, 'forest')
            await both("heroList().forEach(h=>{ if(!h.dead) h.hp=h.maxHp; });")
            await both(f"S.phase='map'; S.mapOpts=['event']; S.biome='{bio}'; S.eventsSeen=[...EVENT_TYPES,...Object.values(BIOME_EVENTS).flat()].filter(x=>x!=='{name}')")
            await H.evaluate("dispatch({t:'room', type:'event', h:S.party.find(mine)})"); await H.wait_for_timeout(1500)
            await sync_wait(60)
            ty = await asyncio.gather(H.evaluate("S.event&&S.event.type"), G.evaluate("S.event&&S.event.type"))
            exp_ok = ty[0] == name and ty[1] == name
            log(f'Event {name}: Typ Host {ty[0]} Gast {ty[1]}')
            if not exp_ok: finding('EVENT', f'{tag}: Event {name} erzwungen, Typ Host {ty[0]} Gast {ty[1]}'); return
            await deep(tag + '-start')
            if shotkey: await shot(shotkey + '_start')
            sh2 = False
            if savemid:
                ok2 = await saveload(H, G, code, errs, mk, inject, pages, party, want='event')
                H = pages['host']; G = pages['guest']; log('Speichern/Laden mitten im Event: ' + ('OK' if ok2 else 'FEHLER'))
                if not ok2: return
            for i in range(30):
                for pg in (H, G):
                    r = await pg.evaluate("(p)=>{ try { return (%s)(p); } catch(e){ return 'ERR '+e.message; } }" % EVSTEP, picks)
                    if str(r).startswith('ERR'): finding('EVENT', f'{tag}: {r}')
                    await sync_wait(30)
                if await H.evaluate("S.phase") != 'event' or await H.evaluate("S.enemies && S.enemies.length>0 && S.phase==='hero'"): break
                if shotkey and not sh2 and i == 1: sh2 = True; await shot(shotkey + '_mid')
            await sync_wait(60)
            await deep(tag + '-nach')
            ph2 = await asyncio.gather(H.evaluate("S.phase"), G.evaluate("S.phase"))
            log(f'Event {name} fertig: Phase {ph2}')
            if ph2[0] != ph2[1]: finding('EVENT', f'{tag}: Phase Host {ph2[0]} Gast {ph2[1]}')
            if shotkey: await shot(shotkey + '_end')
        async def run_plan(item):
            nonlocal H, G
            room, kind = item[0], item[1]; tag = f'P{room}-{kind}'
            if kind == 'ev':
                await run_event(item[2], item[3].split(','), tag, f'{A.name}_{item[2]}')
                if item[2] == 'sleeplessbell' and item[3].split(',')[0] == 'silence':
                    en = await H.evaluate("S.enemies.map(e=>e.key+':'+e.hp+'/'+e.maxHp)"); log('Bell-Warden-Kampf: ' + json.dumps(en))
                    R['bellfight'] = {'diff':A.diff, 'enemies':en}
                    await shot(f'{A.name}_bellwarden_fight')
            elif kind == 'boss':
                bi, bk = item[2], item[3]
                await both(f"(()=>{{ heroList().forEach(h=>{{h.dead=false; h.hp=h.maxHp;}}); S.biome='{bi}'; BIOMES[S.biome].boss='{bk}'; S.biomeIdx=0; S.room=8; S.phase='map'; S.mapOpts=['boss']; S.enemies=[]; }})()")
                await H.evaluate("dispatch({t:'room', type:'boss'})"); await H.wait_for_timeout(2500); await sync_wait(60)
                bi2 = await asyncio.gather(H.evaluate("(S.enemies||[]).map(e=>e.key+':'+(e.boss?'B':'')+e.hp+'/'+e.maxHp)"), G.evaluate("(S.enemies||[]).map(e=>e.key+':'+(e.boss?'B':'')+e.hp)"))
                log(f'Boss-Raum {bk}: Host {bi2[0]} Gast {bi2[1]}')
                if not any(':B' in x for x in bi2[0]): finding('PLAN', f'Boss {bk} nicht gestartet: {bi2[0]}')
                async def p3():
                    await both("(()=>{ for(const e of (S.enemies||[])) if(e.boss){ e.hp=Math.round(e.maxHp*0.27); updateUnit(e); } heroList().forEach(h=>{ h.dead=false; h.hp=h.maxHp; }); })()")
                    log('Boss auf 27% gesetzt (Phase 3 Test)'); await sync_wait(30)
                    await shot(f'{A.name}_boss_p3_set')
                PFIGHT.append({'name':'bossp3', 'rnd':2, 'fn':p3})
                R['boss'] = bk
            elif kind == 'cover':
                await both("heroList().forEach(h=>{ if(!h.dead) h.hp=h.maxHp; }); S.phase='map'; S.mapOpts=['normal']")
                await H.evaluate("dispatch({t:'room', type:'normal'})"); await H.wait_for_timeout(2500); await sync_wait(60)
                async def cov():
                    ids = await H.evaluate("S.party.slice()")
                    hasde = 'ranger' in ids; tank = 'knight' in ids
                    if not (hasde and tank): log('cover: kein Deadeye+Knight in der Party'); return
                    # Deadeye: Falle auf Gegner, Cover auf Tank; Tank: Taunt (Zustand auf beiden Seiten gleich gesetzt)
                    await both("(()=>{ const r=S.heroes.ranger; r.hand.push(newCard('de_beartrap'), newCard('de_overwatch')); r.energy=Math.max(r.energy,6); const k=S.heroes.knight; k.status.taunt=3; updateUnit(k); updateUnit(r); renderHand&&renderHand(); })()")
                    await sync_wait(20)
                    own = await asyncio.gather(H.evaluate("mine('ranger')"), G.evaluate("mine('ranger')"))
                    pg = H if own[0] else G
                    r1 = await pg.evaluate("(()=>{ const r=S.heroes.ranger, e=alive()[0]; const t=r.hand.find(c=>c.key==='de_beartrap'); dispatch({t:'play', h:'ranger', card:t.id, target:e.id}); return 'trap'; })()"); await sync_wait(30)
                    r2 = await pg.evaluate("(()=>{ const r=S.heroes.ranger; const c=r.hand.find(c=>c.key==='de_overwatch'); if(!c) return 'nocover'; dispatch({t:'play', h:'ranger', card:c.id, target:'knight'}); return 'cover'; })()"); await sync_wait(30)
                    log(f'cover: {r1} {r2}'); await shot(f'{A.name}_cover_set')
                    R['cover'] = [r1, r2]
                PFIGHT.append({'name':'cover', 'rnd':1, 'fn':cov})
            elif kind == 'saveev':
                await run_event(item[2], item[3].split(','), tag, f'{A.name}_save_{item[2]}', savemid=True)
            elif kind == 'savefight':
                await run_event('sleeplessbell', ['silence'], tag, f'{A.name}_savefight')
                async def svf():
                    nonlocal H, G
                    ok2 = await saveload(H, G, code, errs, mk, inject, pages, party, want='hero')
                    H = pages['host']; G = pages['guest']; log('Speichern/Laden mitten im Bell-Warden-Kampf: ' + ('OK' if ok2 else 'FEHLER'))
                    R['savefight'] = ok2
                PFIGHT.append({'name':'savefight', 'rnd':2, 'fn':svf})
        while True:
            if time.time() - t0 > A.minutes * 60: log('Zeitgrenze'); R['end'] = 'time'; break
            ok, a, g = await settle()
            if not ok:
                finding('HANG', f'nicht synchron/ruhig nach 40 s: Host {json.dumps(a)} Gast {json.dumps(g)}')
                stuck_n += 1
                if stuck_n == 1: await freeze_dump(ctx, H, G, a, g)
                if stuck_n >= 3: R['end'] = 'hang'; break
                continue
            stuck_n = 0
            if not await compare_hash(a, g): R['end'] = 'hashdiff'; await dump(H, G, a); break
            ph, room, rnd = a['ph'], a['room'], a['rnd']
            R['steps'] += 1
            if ph in ('lost', 'won') or (await H.evaluate("S.runActive") is False):
                log(f'Run endet: {ph} Raum {room}'); R['end'] = ph; break
            if room and room >= A.rooms and ph == 'map': log('Raumziel erreicht'); R['end'] = 'rooms'; break
            key = (room, ph, rnd if ph == 'hero' else 0)
            if key != last_key:
                last_key = key
                tag = f'R{room}-{ph}' + (f'-t{rnd}' if ph == 'hero' else '')
                rh, rg = await deep(tag)
                if ph == 'hero': log(f'  Runde {room}.{rnd}: Helden-HP {[h["hp"] for h in rh["heroes"]]} Gegner-HP {[(e.get("key"), e.get("hp")) for e in (rh["enemies"] or [])]}')
                R['rooms'].setdefault(room, {})[ph] = {'hp':[h['hp'] for h in rh['heroes']], 'en':[e.get('key') for e in (rh['enemies'] or [])]}
                if ph == 'hero' and A.god:
                    await asyncio.gather(*[pg.evaluate("heroList().forEach(h => { if(!h.dead) h.hp = h.maxHp; }); refreshUI()") for pg in (H, G)])
                if ph == 'hero' and rnd == 1:
                    log(f'Raum {room} Gegner {[e.get("key") for e in (rh["enemies"] or [])]} Intent-DOM Host {rh["intentDom"]} Gast {rg["intentDom"]}')
                if ph == 'hero' and rnd == 1 and room in shots and (room, 'hero') not in sh_done: sh_done.add((room, 'hero')); await shot(f'room{room:02d}_fight')
                if ph in ('event', 'post') and (room in shots or room + 1 in shots) and (room, ph) not in sh_done: sh_done.add((room, ph)); await shot(f'room{room:02d}_{ph}')
                if ph == 'map':
                    th = await hudcheck(tag)
                    log(f'Raum {room} Karte: HP {[ (h["hp"], h["maxHp"]) for h in rh["heroes"]]} Score-Topbar "{th}" x{rh["diffMult"]}')
                    if room in shots and (room, 'map') not in sh_done: sh_done.add((room, 'map')); await shot(f'room{room:02d}_map')
                    if A.boss and not R.get('bossdone'):
                        R['bossdone'] = True; bi, bk = A.boss.split(':')
                        await asyncio.gather(*[pg.evaluate(f"(()=>{{ heroList().forEach(h=>{{h.dead=false; h.hp=h.maxHp;}}); S.biome='{bi}'; BIOMES[S.biome].boss='{bk}'; S.biomeIdx=0; S.room=8; }})()") for pg in (H, G)])
                        await H.evaluate("dispatch({t:'room', type:'boss'})"); last_key = None; continue
                    if A.heal and room >= 1:
                        await asyncio.gather(*[pg.evaluate("heroList().forEach(h => { if(!h.dead) h.hp = h.maxHp; }); refreshUI()") for pg in (H, G)]); healed += 1
                    if A.saveload and room >= A.saveload and not sv_done:
                        sv_done = True
                        ok2 = await saveload(H, G, code, errs, mk, inject, pages, lobby_party=party)
                        if not ok2: R['end'] = 'saveload'; break
                        H = pages['host']; G = pages['guest']
                        last_key = None
                        continue

            # ---- Szenarien (--plan) ----
            if ph == 'map' and PLAN and room >= PLAN[0][0]:
                item = PLAN.pop(0); R.setdefault('plan_done', []).append(item[1:])
                try: await run_plan(item)
                except Exception as ex: finding('PLAN', f'Szenario {item[1:]} Ausnahme {str(ex)[:200]}')
                last_key = None; continue
            if PFIGHT and ph == 'hero' and rnd >= PFIGHT[0].get('rnd', 1) and not PFIGHT[0].get('done'):
                PFIGHT[0]['done'] = True; f = PFIGHT.pop(0)
                try: await f['fn']()
                except Exception as ex: finding('PLAN', f'Kampf-Szenario {f["name"]} Ausnahme {str(ex)[:200]}')
                last_key = None; continue
            # ---- naechster Schritt ----
            if ph == 'event':
                n_ev += 1
                for pg, nm in ((H, 'host'), (G, 'guest')):
                    await pg.evaluate("__evstep()"); ok3, a3, g3 = await settle(15)
                if n_ev > 400: finding('HANG', f'Event Raum {room} nach 400 Schritten nicht beendet'); R['end'] = 'eventhang'; break
                continue
            n_ev = 0
            try: d = await asyncio.wait_for(H.evaluate("__decide()"), 240)
            except asyncio.TimeoutError:
                finding('HANG', f'Bot-Entscheidung (Host) dauert > 240 s in Phase {ph} Raum {room} Runde {rnd}: Seite haengt in __decide()/b2Sim'); R['end'] = 'botfreeze'; break
            if d.get('none'):
                await asyncio.sleep(0.15); stuck_n += 0; R['idle'] = R.get('idle', 0) + 1
                if R['idle'] > 4000: finding('HANG', f'Phase {ph} Raum {room}: keine Aktion moeglich'); R['end'] = 'noaction'; break
                continue
            act = d['a']
            if d.get('map') and len(d['opts']) > 1:
                # Gast stimmt ab (echte Abstimmung), Host muss die Stimme sehen; Host entscheidet trotzdem
                gh = await G.evaluate("S.party.find(mine)")
                if gh:
                    other = [o for o in d['opts'] if o != act['type']]
                    vt = other[0] if other else act['type']
                    await G.evaluate(f"dispatch({{t:'mvote', h:'{gh}', type:'{vt}'}})"); await settle(10)
                    mv = await asyncio.gather(H.evaluate("S.mapVote"), G.evaluate("S.mapVote"))
                    if mv[0] != mv[1] or not mv[0]: finding('VOTE', f'Raum {room} Karten-Abstimmung: Host {mv[0]} Gast {mv[1]}')
            who = d.get('who') or 'host'
            pg = H if who == 'host' else G
            if who != 'host' and not await G.evaluate("true"): pass
            await pg.evaluate(f"dispatch({json.dumps(act)})")
        # ---- Abschluss ----
        R['warn'] = {'host': await H.evaluate("window.__warn"), 'guest': await G.evaluate("window.__warn")}
        R['errs'] = errs; R['healed'] = healed
        try:
            R['alog_host'] = [l for l in (await H.evaluate("ALOG.all.map(x => typeof x === 'string' ? x : JSON.stringify(x)).slice(-400)")) if re.search(r'desync|coop|took over|resync', l, re.I)][-40:]
            R['alog_guest'] = [l for l in (await G.evaluate("ALOG.all.map(x => typeof x === 'string' ? x : JSON.stringify(x)).slice(-400)")) if re.search(r'desync|coop|took over|resync', l, re.I)][-40:]
        except Exception as e: R['alog_err'] = str(e)[:100]
        R['finalRoom'] = await H.evaluate("S.room"); R['secs'] = round(time.time() - t0)
        for nm in ('desync',):
            for side in ('host', 'guest'):
                n = sum(1 for w in R['warn'][side] if 'esync' in w)
                if n: finding('DESYNC-WARN', f'{side}: {n} Desync-Meldung(en): {R["warn"][side][:3]}')
        for e in errs: finding('JSERROR', e)
        await b.close()
    json.dump(R, open(f'{A.out}/{A.name}.json', 'w'), indent=1, default=str)
    open(f'{A.out}/{A.name}.log', 'w').write('\n'.join(LOG))
    log(f'FERTIG {A.name}: Raum {R.get("finalRoom")}, Ende {R.get("end")}, {len(R["findings"])} Befunde, {R["compares"]} Tiefvergleiche, {R["hashchecks"]} Hashvergleiche, {R["secs"]} s')

async def freeze_dump(ctx, H, G, a, g):
    # eingefrorene Seite: per CDP anhalten und Aufrufstapel sichern, dazu die letzten Host-Aktionen
    try:
        d = a['done'] if a and a.get('done', -1) >= 0 else 0
        acts = await H.evaluate("(()=>{ const r = []; for(let q = NET.seq - 5; q <= NET.seq; q++) r.push(q + ': ' + JSON.stringify(NET.log[q])); return r; })()")
        R['freeze_actions'] = acts; log('letzte Host-Aktionen: ' + ' || '.join(x[:160] for x in acts))
        for nm, pg, st_ in (('guest', G, g), ('host', H, a)):
            if st_ and st_.get('ph') == 'FROZEN':
                cdp = await ctx.new_cdp_session(pg); fut = asyncio.get_event_loop().create_future()
                cdp.on('Debugger.paused', lambda ev: fut.done() or fut.set_result(ev))
                await cdp.send('Debugger.enable'); await cdp.send('Debugger.pause')
                ev = await asyncio.wait_for(fut, 20)
                fr = [f"{f['functionName'] or '(anon)'}:{f['location']['lineNumber'] + 1}" for f in ev['callFrames'][:14]]
                R['freeze_stack_' + nm] = fr; log(f'EINGEFROREN {nm}: Stapel ' + ' < '.join(fr))
    except Exception as e: log('freeze_dump Fehler ' + str(e)[:200])

async def dump(H, G, a):
    try:
        for nm, pg in (('host', H), ('guest', G)):
            await pg.screenshot(path=f'{A.out}/{A.name}_DESYNC_{nm}.png')
    except Exception: pass

async def saveload(H, G, code, errs, mk, inject, pages, lobby_party, want='map'):
    """Speichern/Laden mitten im Koop-Run: Host speichert (automatisch), beide Seiten werden neu geladen, Host setzt fort,
    laedt wieder ein, Gast tritt bei, Host gibt die Helden zurueck. Danach muss der Hash gleich sein."""
    log('Speichern/Laden: Start')
    await H.wait_for_timeout(1500)
    before = await H.evaluate("({ph:S.phase, rnd:S.round, en:S.enemies.map(e=>e.hp), room:S.room, h:stateHash(), n:NET.seq, saved:!!localStorage.getItem(c3SlotKey()), roles:S.roles, hp:heroList().map(h=>h.hp), deck:heroList().map(h=>h.deck.length), gold:heroList().map(h=>h.gold)})")
    log('vor Laden ' + json.dumps(before))
    if not before['saved']: finding('SAVE', 'kein Spielstand nach 1.5 s auf der Karte'); return False
    spec_of = await H.evaluate("S.party.map(id => [id, S.heroes[id].spec])")
    mypage = await H.evaluate("1")
    await H.close(); await G.close(); pages.clear()
    # gleicher Kontext -> localStorage bleibt
    H2 = await mk('host'); await H2.evaluate("c3SaveRead() ? 1 : 0")
    sv = await H2.evaluate("(()=>{ const s = c3SaveRead(); return s ? {v:s.v, n:s.n, room:s.room, coop:s.coop, hash:s.hash} : null; })()")
    log('Spielstand ' + json.dumps(sv))
    if not sv: finding('SAVE', 'Spielstand nach Neuladen nicht lesbar'); return False
    await H2.evaluate("c3ResumeRun()")
    for i in range(120):
        await H2.wait_for_timeout(500)
        if await H2.evaluate("S.runActive && !C3SV.resuming && S.phase === '%s'" % want): break
    after = await H2.evaluate("({en:S.enemies.map(e=>e.hp), room:S.room, h:stateHash(), phase:S.phase, hp:heroList().map(h=>h.hp), deck:heroList().map(h=>h.deck.length), gold:heroList().map(h=>h.gold), mods:S.diffMods, dm:S.diffMult, d:S.difficulty, mode:S.mode, roles:S.roles})")
    log('nach Laden ' + json.dumps(after))
    if want != 'map': log(f'Raum/Phase vorher {before["ph"]}/{before["rnd"]} Gegner {before["en"]}, nachher {after["phase"]} Gegner {after.get("en")}')
    if after['h'] != before['h'] or after['hp'] != before['hp'] or after['deck'] != before['deck'] or after['gold'] != before['gold']:
        finding('SAVE', f'Zustand nach Fortsetzen anders: vorher {before} nachher {after}')
    if after['dm'] != R['expMult'] or after['d'] != A.diff: finding('SAVE', f'nach Fortsetzen diffMult {after["dm"]} / {after["d"]}, erwartet {R["expMult"]}/hard')
    await H2.evaluate("hostGame(true)"); await H2.wait_for_timeout(800)
    code2 = await H2.evaluate("NET.code")
    G2 = await mk('guest'); await G2.evaluate(f"joinGame('{code2}')")
    for i in range(80):
        await G2.wait_for_timeout(500)
        if await G2.evaluate("S.runActive && !NET.lateJoin && S.phase === '%s'" % want) : break
    # Helden dem Gast geben (Menue -> Players)
    gslot = await H2.evaluate("Object.values(NET.guests).map(g => g.slot)[0]")
    back = await H2.evaluate("S.roles")
    gheroes = [c for c, s, o in lobby_party if o != 'host']
    if gslot and any(back.get(h) == 'host' for h in gheroes):
        await H2.evaluate(f"hostCommit({{t:'assign', roles:{json.dumps({h:gslot for h in gheroes})}}})")
        log('Host gibt die Gast-Helden per Players-Menue zurueck (nicht automatisch erkannt)'); R['rejoin_manual'] = True
    else: R['rejoin_manual'] = False
    await H2.wait_for_timeout(2500)
    ok = False
    for i in range(40):
        a, g = await asyncio.gather(H2.evaluate("__st()"), G2.evaluate("__st()"))
        if not a['busy'] and not g['busy'] and not g['lj'] and a['seq'] == g['exp'] - 1 and g['done'] == a['seq']: ok = True; break
        await H2.wait_for_timeout(500)
    rh, rg = await asyncio.gather(H2.evaluate("__rich()"), G2.evaluate("__rich()"))
    d = diff(rh, rg)
    if not ok: finding('SAVE', f'Gast nach Wiedereinstieg nicht synchron: {a} {g}')
    if d: finding('SAVE', 'Zustand Host/Gast nach Wiedereinstieg verschieden: ' + ' | '.join(d[:8]))
    if not any(f['kind'] == 'SAVE' for f in R['findings']): log('Speichern/Laden OK')
    R['saveload'] = {'before':before, 'after':after, 'ok':ok, 'diff':d[:5]}
    await H2.screenshot(path=f'{A.out}/{A.name}_saveload_host.png'); await G2.screenshot(path=f'{A.out}/{A.name}_saveload_guest.png')
    return ok

asyncio.run(main())
