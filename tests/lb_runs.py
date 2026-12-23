# Leaderboard-Upload mit echten Runs (Bot spielt), Payloads gegen lbValidate des Workers.
# GAME=/tmp/lbx/g.html python3 tests/lb_runs.py   -> /tmp/lb_runs.json (Payloads + Server-Antwort), Ausgabe kurz
import asyncio, os, json, subprocess
from playwright.async_api import async_playwright
import netlock
GAME = os.environ.get('GAME', '/tmp/lbx/g.html')
BOT = open('/home/claude/dev/tools/sim_bot.js').read()
# Szenario: name, party, seed, Raumtypen je Raum (None = Bot entscheidet), dieAt = Raum, in dem die Helden fallen, evfight = Raum mit Event-Kampf
SC_ALL = [
  dict(name='solo1_r4_mix', party=['brawler'], seed=11, plan=['normal', 'event', 'shop', 'normal'], dieAt=4),
  dict(name='solo1_r4_events', party=['brawler'], seed=12, plan=['event', 'event', 'shop', 'normal'], dieAt=4),
  dict(name='first_fight', party=['mage'], seed=13, plan=['normal'], dieAt=1),
  dict(name='event_fight', party=['brawler'], seed=14, plan=['normal', 'event', 'normal'], dieAt=3, evfight=2),
  dict(name='heroes3', party=['brawler', 'mage', 'knight'], seed=15, plan=['normal', 'event', 'camp', 'normal', 'normal'], dieAt=5),
  dict(name='two_runs_a', party=['brawler'], seed=16, plan=['normal', 'normal'], dieAt=2, offline=True),
  dict(name='two_runs_b', party=['brawler'], seed=17, plan=['normal', 'event', 'normal'], dieAt=3),
]
SC = [x for x in SC_ALL if not os.environ.get('ONLY') or x['name'] in os.environ['ONLY'].split(',')]
async def run(pg, sc):
    await pg.evaluate("""sc => { window.__sub = []; window.__off = !!sc.offline; hideTitle && hideTitle(); OPT.speed = 20;
      dispatch({t:'start', seed:sc.seed, roles:Object.fromEntries(sc.party.map(id => [id, 'host'])), party:sc.party, specs:Object.fromEntries(sc.party.map(id=>[id,SPECS[id][0].id])), mode:'solo'}); }""", sc)
    for step in range(4000):
        st = json.loads(await pg.evaluate("JSON.stringify({p:S.phase, r:S.room||0, b:busy(), o:S.mapOpts||[], sub:__sub.length})"))
        if os.environ.get('DBG') : print(step, st)
        if st['p'] == 'lost': break
        if st['b']: await pg.wait_for_timeout(30); continue
        if st['p'] == 'hero' and st['r'] == sc['dieAt']:
            await pg.evaluate("heroList().forEach(h => { h.hp = 1; h.block = 0; })")
        if st['p'] == 'event' and st['r'] == sc.get('evfight'):
            await pg.evaluate("ev2Fight({ev:'haunt', list:[{bt:'shade'}], special:null})"); await pg.wait_for_timeout(200); continue
        if st['p'] == 'map' and st['r'] < len(sc['plan']):
            want = sc['plan'][st['r']]
            if want in st['o']: await pg.evaluate("t => dispatch({t:'room', type:t})", want); await pg.wait_for_timeout(50); continue
        a = await pg.evaluate("JSON.stringify(botStep(0))")
        if a != 'null' and '"t":"room"' in a and st['r'] < len(sc['plan']) and sc['plan'][st['r']] in st['o']: a = json.dumps({'t': 'room', 'type': sc['plan'][st['r']]})
        if a == 'null': await pg.wait_for_timeout(50); continue
        await pg.evaluate(f"botApply({a})")
    await pg.wait_for_timeout(6000)
    return json.loads(await pg.evaluate("""JSON.stringify({phase:S.phase, room:S.room, sub:__sub, pending:LB.pending, queue:(typeof LB.queue !== 'undefined' ? LB.queue : null),
      log:(ALOG.sess ? ALOG.sess.l : []).slice(-8)})"""))
async def main():
    out = []; errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=netlock.ARGS)
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await netlock.lock(pg, allow=True)
        await pg.add_init_script("""(() => { const f = window.fetch; window.fetch = async (u, o) => {
            if(String(u).includes('/submit')){ const body = JSON.parse(o.body); window.__sub.push(body);
              if(window.__off) throw new TypeError('Failed to fetch');
              return new Response(JSON.stringify({ok:true, score:1, rank:1}), {status:200}); }
            if(String(u).includes('/top')) return new Response(JSON.stringify({ok:true, rows:[]}), {status:200});
            return f(u, o); }; window.__sub = []; })();""")
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
        await pg.add_script_tag(content=BOT)
        await pg.evaluate("OPT.name = 'Nadu'; try { localStorage.setItem('abyss-lb-name', 'Nadu'); } catch(e){}")
        for sc in SC:
            r = await run(pg, sc); r['name'] = sc['name']; out.append(r)
    OUTF = os.environ.get('OUT', '/tmp/lb_runs.json'); json.dump({'runs': out, 'errs': errs}, open(OUTF, 'w'))
    # Server-Validierung (Node, echter Worker-Code)
    v = subprocess.run(['node', '/home/claude/dev/tests/lb_validate.mjs', OUTF], capture_output=True, text=True)
    print(v.stdout.strip()); print(v.stderr.strip()[-800:])
    for r in out:
        print(r['name'], 'phase', r['phase'], 'room', r['room'], 'sent', len(r['sub']), 'pending', bool(r['pending']), 'log', [l for l in r['log'] if 'leaderboard' in str(l)][-2:])
    print('ERRS', errs[:5])
asyncio.run(main())
