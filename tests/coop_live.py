#!/usr/bin/env python3
"""Echter Koop-Test: Host + 1-3 Gaeste als getrennte Browser-Kontexte (eigener localStorage je Spieler),
Verbindung ueber das echte PeerJS-Protokoll (peerAdapter im Spiel), Signalserver lokal (npm "peer" in /tmp/coopsrv,
Port 9100). Das Spiel wird nicht geaendert: unpkg-PeerJS wird per Route durch die lokale peerjs.min.js ersetzt,
daran haengt ein Wrapper, der new Peer() auf den lokalen Server zeigt.
Bot: tools/sim_bot2.js entscheidet auf der Host-Seite, die Aktion geht von der Seite des Besitzers ab.
Nach jeder Aktion: STATE_HASH[q] Host = alle Gaeste; bei Phasenwechsel tiefer Vergleich.

usage: GAME=/tmp/coop/g.html python3 tests/coop_live.py NAME "knight:templar:host,mage:celestial:g1" [--rooms 8]
         [--tips] [--plan "3:reconnect:g1|5:boss"] [--out /tmp/coop]
Besitzer: host,g1,g2,g3. Plan-Eintraege: ROOM:reconnect[:g1] (Gast trennt/verbindet neu), ROOM:reload[:g1] (Seite neu laden + neu beitreten),
ROOM:switch (Heldenwechsel pruefen), ROOM:boss (Boss-Raum + Deeper-Abstimmung).
"""
import asyncio, json, os, sys, time, re, argparse, subprocess, shutil
from playwright.async_api import async_playwright
from playwright.async_api import Page
_ev0 = Page.evaluate
async def _ev(self, *a, **k): return await asyncio.wait_for(_ev0(self, *a, **k), 120)
Page.evaluate = _ev

ap = argparse.ArgumentParser()
ap.add_argument('name'); ap.add_argument('party')
ap.add_argument('--rooms', type=int, default=8); ap.add_argument('--minutes', type=float, default=25)
ap.add_argument('--out', default='/tmp/coop'); ap.add_argument('--speed', type=int, default=25)
ap.add_argument('--tips', action='store_true'); ap.add_argument('--plan', default='')
ap.add_argument('--diff', default='normal'); ap.add_argument('--god', action='store_true')
ap.add_argument('--shots', default='1,3,5,7')
A = ap.parse_args()
GAME = os.environ.get('GAME', '/tmp/coop/g.html')
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.join(HERE, '..', 'tools')
PEERJS = os.path.join(TOOLS, 'node_modules', 'peerjs', 'dist', 'peerjs.min.js')
SRV = '/tmp/coopsrv'
WRAP = """
;(function(){ const P = window.Peer; window.Peer = function(a, b){ const o = Object.assign({host:'localhost', port:9100, path:'/', secure:false, config:{iceServers:[]}}, (typeof a === 'object' && a) ? a : (b || {}));
  return (typeof a === 'string') ? new P(a, o) : new P(o); }; window.Peer.prototype = P.prototype; })();
"""
INIT = """
window.__warn = []; { const w = console.warn.bind(console); console.warn = (...a) => { try { const t = a.map(String).join(' '); if(/Koop|Desync|desync|netrejoin/.test(t)) window.__warn.push(t.slice(0,200)); } catch(e){} w(...a); } }
"""
TIPS_INIT = "window.TUT_FORCE=true; if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true}));"
HELP = open(os.path.join(HERE, 'coop_long2.py')).read().split('HELP = r"""')[1].split('"""')[0]

LOG = []
def log(m):
    l = time.strftime('%H:%M:%S ') + m; LOG.append(l); print(l, flush=True)
R = {'name': A.name, 'party': A.party, 'findings': [], 'compares': 0, 'hashchecks': 0, 'steps': 0, 'rooms': {}, 'cases': []}
def finding(k, m): R['findings'].append({'kind': k, 'msg': m}); log(f'FINDING {k}: {m}')
def case(name, exp, act, ok):
    R['cases'].append([name, exp, act, ok]); log(f'CASE {name}: erwartet {exp} / tatsaechlich {act} -> {"OK" if ok else "FEHLER"}')
    if not ok: finding('CASE', f'{name}: erwartet {exp}, tatsaechlich {act}')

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

def start_server():
    if not os.path.isdir(SRV + '/node_modules/peer'):
        os.makedirs(SRV, exist_ok=True)
        subprocess.run('npm init -y >/dev/null && npm i peer >/dev/null 2>&1', shell=True, cwd=SRV, check=True)
    open(SRV + '/srv.js', 'w').write("const {PeerServer}=require('peer'); PeerServer({port:9100,path:'/',allow_discovery:true},()=>console.log('up'));")
    try:
        import urllib.request; urllib.request.urlopen('http://localhost:9100/', timeout=2); return None
    except Exception: pass
    pr = subprocess.Popen(['node', 'srv.js'], cwd=SRV, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(2); return pr

async def main():
    os.makedirs(A.out, exist_ok=True)
    srv = start_server()
    botjs = open(os.path.join(TOOLS, 'sim_bot.js')).read(); bot2 = open(os.path.join(TOOLS, 'sim_bot2.js')).read()
    peerjs = open(PEERJS).read() + WRAP
    party = [x.split(':') for x in A.party.split(',')]
    owners = ['host'] + sorted({o for _, _, o in party if o != 'host'})
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-features=WebRtcHideLocalIpsWithMdns'])
        pages = {}; ctxs = {}
        async def mk(name):
            if name not in ctxs: ctxs[name] = await b.new_context(viewport={'width': 1280, 'height': 720})
            pg = await ctxs[name].new_page()
            pg.on('pageerror', lambda e: (errs.append(name + ': ' + str(e)[:300]), log('PAGEERROR ' + name + ': ' + str(e)[:200])))
            pg.on('console', lambda m: errs.append(name + ' console: ' + m.text[:200]) if (m.type == 'error' and not re.search('ERR_FAILED|Failed to load|ERR_CONNECTION|WebSocket|net::', m.text)) else None)
            await pg.route('**/unpkg.com/**', lambda r: r.fulfill(status=200, content_type='application/javascript', body=peerjs))
            await pg.add_init_script(INIT + (TIPS_INIT if A.tips else ''))
            await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
            nm = {'host': 'Anna', 'g1': 'Ben', 'g2': 'Cleo', 'g3': 'Dirk'}[name]
            await pg.evaluate(f"OPT.name='{nm}'; OPT.speed={A.speed}")
            await pg.add_script_tag(content=botjs)
            if name == 'host': await pg.add_script_tag(content=bot2)
            await pg.add_script_tag(content=HELP)
            pages[name] = pg; return pg
        t0 = time.time()
        async def finish():
            R['warn'] = {o: await pages[o].evaluate("window.__warn") for o in owners if not pages[o].is_closed()}
            for o, w in R['warn'].items():
                n = [x for x in w if 'esync' in x]
                if n: finding('DESYNC-WARN', f'{o}: {len(n)} Meldung(en): {n[:3]}')
            for e in errs: finding('JSERROR', e)
            R['finalRoom'] = await H.evaluate("S.room"); R['secs'] = round(time.time() - t0)
            await b.close()
            if srv: srv.terminate()
            json.dump(R, open(f'{A.out}/{A.name}.json', 'w'), indent=1, default=str)
            open(f'{A.out}/{A.name}.log', 'w').write('\n'.join(LOG))
            log(f'FERTIG {A.name}: Raum {R.get("finalRoom")}, Ende {R.get("end")}, {len(R["findings"])} Befunde, {R["compares"]} Tiefvergleiche, {R["hashchecks"]} Hashvergleiche')
        for o in owners: await mk(o)
        H = pages['host']; guests = lambda: [n for n in owners if n != 'host']
        allp = lambda: [pages[o] for o in owners]
        # ---------- Lobby ----------
        case('Peer geladen', True, await H.evaluate("typeof Peer==='function' && !!NET.room"), await H.evaluate("typeof Peer==='function' && !!NET.room"))
        await H.evaluate("hostGame()"); await H.wait_for_timeout(1500)
        code = await H.evaluate("NET.code"); log('Code ' + str(code))
        case('Host: Code', 'Code vorhanden', code, bool(code))
        for g in guests():
            await pages[g].evaluate(f"joinGame('{code}')")
            for i in range(80):
                if await pages[g].evaluate("!!(NET.mySlot && HSEL.ctx)"): break
                await pages[g].wait_for_timeout(250)
            slot = await pages[g].evaluate("NET.mySlot")
            case(f'Join {g}', 'Slot ' + g, slot, slot == g)
        await H.wait_for_timeout(600)
        names = await asyncio.gather(*[pg.evaluate("JSON.stringify(NET.names)") for pg in allp()])
        case('Lobby: Namen auf allen Seiten gleich', 'gleich', 'gleich' if len(set(names)) == 1 else names, len(set(names)) == 1)
        await H.evaluate(f"diffSet('{A.diff}')")
        for cls, spec, owner in party:
            pg = pages[owner]
            await pg.evaluate(f"HSEL.ctx.onPick('{cls}','{spec}')"); await H.wait_for_timeout(500)
        await H.wait_for_timeout(800)
        asg = await H.evaluate("NET.assign"); log('Zuteilung ' + json.dumps(asg))
        want = {c: o for c, s, o in party}
        asg2 = {c: o for c, o in asg.items() if o}
        ok = asg2 == want
        case('Heldenwahl: Zuteilung', json.dumps(want), json.dumps(asg2), ok)
        seen = await asyncio.gather(*[pages[g].evaluate("JSON.stringify((NET.lobby||{}).assign||{})") for g in guests()])
        case('Heldenwahl: Gaeste sehen Zuteilung', 'wie Host', 'ok' if all(json.loads(s) == asg for s in seen) else seen, all(json.loads(s) == asg for s in seen))
        await pages['host'].screenshot(path=f'{A.out}/{A.name}_lobby_host.png')
        for g in guests(): await pages[g].screenshot(path=f'{A.out}/{A.name}_lobby_{g}.png')
        for g in guests(): await pages[g].evaluate("HSEL.ctx.onGo()"); await H.wait_for_timeout(400)
        await H.evaluate("HSEL.ctx.onGo()")
        for i in range(80):
            if all(await asyncio.gather(*[pg.evaluate("S.runActive") for pg in allp()])): break
            await H.wait_for_timeout(250)
        run = await asyncio.gather(*[pg.evaluate("S.runActive") for pg in allp()])
        case('Start: Run laeuft auf allen Seiten', 'alle true', run, all(run))
        if not all(run): R['end'] = 'nostart'; return await finish()
        roles = await H.evaluate("S.roles"); log('Rollen ' + json.dumps(roles))
        # ---------- Hilfsfunktionen ----------
        async def st(pg):
            try: return await asyncio.wait_for(pg.evaluate("__st()"), 25)
            except asyncio.TimeoutError: return {'busy': True, 'seq': -1, 'exp': -9, 'done': -1, 'ph': 'FROZEN', 'room': -1, 'rnd': -1, 'q': 9, 'h': 0, 'lj': False}
        async def settle(tmax=40):
            t1 = time.time(); sts = None
            while time.time() - t1 < tmax:
                sts = await asyncio.gather(*[st(pg) for pg in allp()]); a = sts[0]
                if a['busy'] or a['q'] or a['done'] != a['seq']: await asyncio.sleep(0.05); continue
                if all((not s['busy']) and (not s['q']) and (not s['lj']) and s['done'] == a['seq'] and s['exp'] - 1 == a['seq'] for s in sts[1:]): return True, sts
                await asyncio.sleep(0.05)
            return False, sts
        async def compare_hash(sts):
            R['hashchecks'] += 1; a = sts[0]; ok = True
            for i, g in enumerate(guests()):
                s = sts[i + 1]
                if a['done'] == s['done'] and a['h'] != s['h']:
                    hs = await H.evaluate(f"STATE_HASH[{a['done']}]"); gs = await pages[g].evaluate(f"STATE_HASH[{a['done']}]")
                    if hs != gs:
                        act = await H.evaluate(f"JSON.stringify(NET.log[{a['done']}])")
                        finding('HASH', f'{g}: Aktion {a["done"]} Raum {a["room"]} Phase {a["ph"]}: Host {hs} Gast {gs}; {act[:200]}'); ok = False
            return ok
        async def transcheck(tag):
            # keine haengende Blende: scrBusy() muss nach kurzer Zeit false sein, #scrTrans leer
            for o in owners:
                pg = pages[o]; okk = False
                for i in range(30):
                    r = await pg.evaluate("(()=>{ const L=document.getElementById('scrTrans'); return {busy: typeof scrBusy==='function' ? scrBusy() : null, cls: L ? L.className : '', n: L ? L.children.length : 0}; })()")
                    if not r['busy'] and not r['cls'] and not r['n']: okk = True; break
                    await pg.wait_for_timeout(200)
                R['transchecks'] = R.get('transchecks', 0) + 1
                if not okk: finding('TRANS', f'{tag} {o}: Blende haengt {json.dumps(r)}')
        async def deep(tag):
            await H.wait_for_timeout(120)
            await transcheck(tag)
            rs = await asyncio.gather(*[pg.evaluate("__rich()") for pg in allp()]); R['compares'] += 1
            for g, rg in zip(guests(), rs[1:]):
                d = [x for x in diff(rs[0], rg) if not x.startswith(('.event.rolled:', '.hudTxt:')) and not (rs[0]['ph'] != 'hero' and x.startswith('.intentDom'))]
                if d: finding('STATE', f'{tag} {g}: ' + ' | '.join(d[:8]))
            return rs
        async def shot(tag):
            for o in owners: await pages[o].screenshot(path=f'{A.out}/{A.name}_{tag}_{o}.png')
        async def both(js): await asyncio.gather(*[pg.evaluate(js) for pg in allp()])
        EVSTEP = "__evstep()"
        PLAN = []
        for it in [x for x in A.plan.split('|') if x]:
            f = it.split(':'); PLAN.append((int(f[0]), f[1], *f[2:]))
        shots = {int(x) for x in A.shots.split(',') if x}; sh_done = set()
        last_key = None; stuck = 0; idle = 0; n_ev = 0
        votes_checked = set(); host_skip_checked = False
        async def stackdump(tag):
            for o in owners:
                try:
                    cdp = await ctxs[o].new_cdp_session(pages[o]); fut = asyncio.get_event_loop().create_future()
                    cdp.on('Debugger.paused', lambda ev, fut=fut: fut.done() or fut.set_result(ev))
                    await cdp.send('Debugger.enable'); await cdp.send('Debugger.pause')
                    ev = await asyncio.wait_for(fut, 20)
                    fr = [f"{f['functionName'] or '(anon)'}:{f['location']['lineNumber'] + 1}" for f in ev['callFrames'][:16]]
                    log(f'STACK {tag} {o}: ' + ' < '.join(fr)); R.setdefault('stacks', {})[f'{tag}-{o}'] = fr
                except Exception as ex: log(f'STACK {o}: {str(ex)[:80]}')
        async def sync_wait(t=40):
            ok, sts = await settle(t)
            if not ok: finding('HANG', 'nicht ruhig: ' + json.dumps(sts)[:500])
            return ok
        # ---------- Plan-Szenarien ----------
        async def reconnect(g, reload):
            nonlocal H
            pg = pages[g]
            h0 = await H.evaluate("({n:Object.keys(NET.guests).length, roles:S.roles, seq:NET.seq, ph:S.phase})")
            if reload:
                await pg.close(); pg = await mk(g)
            else:
                await pg.evaluate("NET.g && NET.g.leave && NET.g.leave()")
            await H.wait_for_timeout(1500)
            h1 = await H.evaluate("Object.keys(NET.guests).length")
            case(f'Reconnect {g}: Host bemerkt Abbruch', 'Gaeste-1', f'{h0["n"]}->{h1}', h1 == h0['n'] - 1)
            await pg.evaluate(f"joinGame('{code}')")
            ok = False
            for i in range(80):
                await pg.wait_for_timeout(500)
                s = await asyncio.gather(H.evaluate("__st()"), pg.evaluate("({st:__st(), lj:NET.lateJoin, run:S.runActive, slot:NET.mySlot})"))
                if s[1]['run'] and not s[1]['lj'] and s[1]['slot'] == g and not s[0]['busy'] and s[1]['st']['done'] == s[0]['seq']: ok = True; break
            case(f'Reconnect {g}: wieder im Run, gleicher Slot', f'slot {g}', 'ok' if ok else 'nein', ok)
            roles2 = await H.evaluate("S.roles")
            case(f'Reconnect {g}: Helden wieder beim Gast', json.dumps(h0['roles']), json.dumps(roles2), roles2 == h0['roles'])
            if roles2 != h0['roles']:
                gh = {h: s for h, s in roles2.items() if h0['roles'].get(h) == g}
                await H.evaluate(f"hostCommit({{t:'assign', roles:{json.dumps({h: g for h in gh})}}})"); await H.wait_for_timeout(1500)
            await sync_wait(40); await deep(f'nach Reconnect {g}'); await shot(f'reconnect_{g}')
        async def switchcheck():
            for g in owners:
                pg = pages[g]
                r = await pg.evaluate("(()=>{ if(S.phase!=='hero') return null; const m=heroList().filter(h=>mine(h.id)&&!h.dead); if(m.length<2) return null; const a=S.active, o=m.find(h=>h.id!==a)||m[0]; const before=stateHash(); switchHero(o.id); return {from:a, to:S.active, want:o.id, hashSame:before===stateHash()}; })()")
                if r: case(f'Heldenwechsel {g}', 'Wechsel lokal, Hash unveraendert', json.dumps(r), r['to'] == r['want'] and r['hashSame'])
                if r: await shot(f'switch_{g}')
        async def run_plan(item):
            room, kind = item[0], item[1]
            if kind == 'boss':
                await both("(()=>{ heroList().forEach(h=>{h.dead=false; h.hp=h.maxHp;}); S.biomeIdx=0; S.room=9; S.phase='map'; S.mapOpts=['boss']; S.enemies=[]; })()")
                await H.evaluate("dispatch({t:'room', type:'boss'})"); await H.wait_for_timeout(3000); await sync_wait(60)
                bs = await asyncio.gather(*[pg.evaluate("(S.enemies||[]).map(e=>e.key+':'+(e.boss?'B':'')+e.hp)") for pg in allp()])
                case('Boss-Raum: gleiche Gegner', 'gleich', 'ok' if len(set(map(json.dumps, bs))) == 1 else bs, len(set(map(json.dumps, bs))) == 1)
                await both("for(const e of (S.enemies||[])) if(e.boss){ e.hp=Math.max(1,Math.round(e.maxHp*0.05)); updateUnit(e); }"); await sync_wait(30)
                await shot('boss')
            if kind in ('reconnect', 'reload'):
                g = item[2] if len(item) > 2 else guests()[0]
                await reconnect(g, kind == 'reload')
        # ---------- Hauptschleife ----------
        while True:
          try:
            if time.time() - t0 > A.minutes * 60: log('Zeitgrenze'); R['end'] = 'time'; break
            ok, sts = await settle()
            if not ok:
                finding('HANG', 'nicht synchron/ruhig nach 40 s: ' + json.dumps(sts)[:600]); stuck += 1
                if any(x.get('ph') == 'FROZEN' for x in sts): await stackdump('hang')
                if stuck >= 2: R['end'] = 'hang'; break
                continue
            stuck = 0
            a = sts[0]
            if not await compare_hash(sts): R['end'] = 'hashdiff'; await shot('DESYNC'); break
            ph, room, rnd = a['ph'], a['room'], a['rnd']; R['steps'] += 1
            if ph in ('lost', 'won') or (await H.evaluate("S.runActive") is False): log(f'Run endet: {ph} Raum {room}'); R['end'] = ph; break
            if room >= A.rooms and ph == 'map': log('Raumziel erreicht'); R['end'] = 'rooms'; break
            key = (room, ph, rnd if ph == 'hero' else 0)
            if key != last_key:
                last_key = key; tag = f'R{room}-{ph}' + (f'-t{rnd}' if ph == 'hero' else '')
                rs = await deep(tag); rh = rs[0]
                R['rooms'].setdefault(room, {})[ph] = {'hp': [h['hp'] for h in rh['heroes']], 'en': [e.get('key') for e in (rh['enemies'] or [])]}
                if ph == 'hero':
                    if rnd == 1: log(f'Raum {room}: Gegner {[e.get("key") for e in (rh["enemies"] or [])]}')
                    if A.god: await both("heroList().forEach(h => { if(!h.dead) h.hp = h.maxHp; }); refreshUI()")
                if ph == 'hero' and rnd == 1 and (room, 'hero') not in sh_done and room in shots: sh_done.add((room, 'hero')); await shot(f'room{room:02d}_fight')
                if ph in ('event', 'post', 'map', 'deeper') and (room, ph) not in sh_done and (room in shots or room + 1 in shots): sh_done.add((room, ph)); await shot(f'room{room:02d}_{ph}')
                if ph == 'post':
                    kinds = sorted({(p or {}).get('kind') for p in (rh['post'] or {}).values()}); log(f'  post-Arten {kinds}'); R['rooms'][room]['postkinds'] = kinds
                    # Tipps: jeder sieht nur eigene
                if A.tips:
                    tp = await asyncio.gather(*[pg.evaluate("JSON.stringify({cur:(window.tipsDebug&&tipsDebug.cur)?tipsDebug.cur.id:null, seen:(typeof tipsLoad==='function')?tipsLoad().seen:null})") for pg in allp()])
                    R.setdefault('tips', {})[f'{room}-{ph}'] = tp
                if ph == 'hero' and rnd == 1 and room >= 2 and (room, 'sw') not in sh_done:
                    sh_done.add((room, 'sw'))
                    if any(sum(1 for r in roles.values() if r == o) > 1 for o in owners): await switchcheck()
            if ph == 'map' and PLAN and room >= PLAN[0][0]:
                item = PLAN.pop(0)
                try: await run_plan(item)
                except Exception as ex: finding('PLAN', f'{item} Ausnahme {str(ex)[:300]}')
                last_key = None; continue
            if ph == 'event':
                n_ev += 1
                for o in owners:
                    await pages[o].evaluate("__evstep()"); await settle(15)
                if n_ev > 400: finding('HANG', f'Event Raum {room} nach 400 Schritten nicht beendet'); R['end'] = 'eventhang'; break
                continue
            n_ev = 0
            try: d = await asyncio.wait_for(H.evaluate("__decide()"), 240)
            except asyncio.TimeoutError: finding('HANG', f'Bot haengt in {ph} Raum {room}'); R['end'] = 'botfreeze'; break
            if d.get('none'):
                await asyncio.sleep(0.15); idle += 1
                if idle == 150:
                    for o in owners:
                        try: log(f'IDLE {o}: ' + json.dumps(await pages[o].evaluate("({ph:S.phase, rnd:S.round, busy:!!busy(), q:Q.length, act:S.active, wait:!!S.waiting, scr:typeof scrBusy==='function'?scrBusy():null, heroes:heroList().map(h=>[h.id,h.hp,h.dead,h.turnDone,(h.hand||[]).length,h.energy]), en:(S.enemies||[]).map(e=>[e.key,e.hp,e.dead])})"))[:500]); await pages[o].screenshot(path=f'{A.out}/{A.name}_IDLE_{o}.png')
                        except Exception as ex: log('IDLE dump ' + str(ex)[:80])
                if idle > 1500: finding('HANG', f'Phase {ph} Raum {room}: keine Aktion moeglich'); R['end'] = 'noaction'; break
                continue
            idle = 0
            act = d['a']
            if d.get('map'):
                # Raumwahl rotieren, damit Event/Camp/Shop alle drankommen
                opts = d['opts']; pref = ['event', 'camp', 'shop', 'normal', 'elite'][(room) % 5:] + ['event', 'camp', 'shop', 'normal', 'elite']
                act['type'] = next((t for t in pref if t in opts), act['type'])
                if len(opts) > 1 and guests():
                    # jeder Gast stimmt ab, Host muss alle Stimmen sehen
                    for g in guests():
                        gh = await pages[g].evaluate("S.party.find(mine)")
                        if gh:
                            vt = [o for o in opts if o != act['type']][0]
                            await pages[g].evaluate(f"dispatch({{t:'mvote', h:'{gh}', type:'{vt}'}})")
                    for g in guests():
                        bz = await pages[g].evaluate("typeof scrBusy==='function' ? scrBusy() : null")
                        if bz: finding('TRANS', f'Raum {room}: Gast {g} durch Blende blockiert waehrend der Wegabstimmung')
                    await settle(10)
                    mv = await asyncio.gather(*[pg.evaluate("JSON.stringify(S.mapVote)") for pg in allp()])
                    case(f'Wegwahl-Abstimmung Raum {room}', 'alle sehen gleiche Stimmen', 'ok' if len(set(mv)) == 1 and mv[0] != '{}' else mv, len(set(mv)) == 1 and mv[0] != '{}')
                    if room + 1 in shots or room in shots: await shot(f'room{room:02d}_mapvote')
            who = d.get('who') or 'host'
            who = who if who in pages else 'host'
            if ph == 'deeper' and not host_skip_checked:
                host_skip_checked = True
                await shot('deeper_before')
                await H.evaluate(f"dispatch({json.dumps(act)})"); await sync_wait(20)
                ph2 = await asyncio.gather(*[pg.evaluate("S.phase+'|'+JSON.stringify(S.deeperVote)") for pg in allp()])
                if len(owners) > 1: case('Deeper: nur Host abgestimmt, Run wartet auf Gaeste', 'Phase deeper bleibt', ph2, all(x.startswith('deeper') for x in ph2))
                await shot('deeper_hostvoted'); continue
            await pages[who].evaluate(f"dispatch({json.dumps(act)})")
          except asyncio.TimeoutError:
            finding('HANG', 'Seite antwortet nicht (evaluate > 120 s): Spielschleife haengt in JS'); R['end'] = 'jsfreeze'; await stackdump('freeze')
            for o in owners:
                try: await asyncio.wait_for(pages[o].screenshot(path=f'{A.out}/{A.name}_FREEZE_{o}.png'), 20)
                except Exception as ex: log(f'FREEZE {o}: kein Screenshot ({str(ex)[:60]})')
            break
        await finish()

asyncio.run(main())
