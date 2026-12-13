"""Regressionstest 13.12.: zwei Opener-Gems auf einer Karte bleiben dauerhaft (Nutzermeldung "Opening Bolstering Fever Pitch+").
Ursache war: canSocket (Duplikat-Sperre gemcombo.js) hing am offenen Gem-Fenster (DOM, gm3Sock) -> Host/Mitspieler/Nachspielen lehnten
die socket-Aktion ab, beim Abgleich flog der zweite Opener zurueck in den Beutel.
Prueft: (1) canSocket gleich mit offenem/geschlossenem Gem-Fenster, (2) Solo: Sockeln per Aktion (Fenster ZU, wie beim Mitspieler/Laden),
3 Kaempfe mit Belohnung, Speichern/Laden, weitere Kaempfe -> Karte behaelt beide Opener, (3) Wirkung beim ersten Kartenspiel = Text (+60 %).
(4) Koop (Argument coop): Gast sockelt, Host/Gast gleich ueber 2 Kaempfe.
Aufruf: GAME_URL=file:///tmp/x/g.html python3 tests/gem_dup_keep.py [bild.png] [coop]"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import r40
from playwright.async_api import async_playwright
FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg)
    if not ok: FAIL.append(msg)
INJ = """() => { const h=S.heroes.assassin; const c=newCard('db2_feverpitch'); c.upgraded=true; h.deck.push(c);
 h.gems.push({id:uid++,type:'openergem',tier:5,fleeting:false},{id:uid++,type:'openergem',tier:4,fleeting:false},{id:uid++,type:'bolstergem',tier:4,fleeting:false},
   {id:uid++,type:'bolstergem',tier:3,fleeting:false}); return c.id; }"""
CARD = "S.heroes.assassin.deck.find(x=>x.key==='db2_feverpitch'&&x.upgraded)"
SNAP = "() => { const h=S.heroes.assassin, c=" + CARD + "; return {ph:S.phase, f:S.fight, gems:c?c.gems.map(g=>g.type+g.tier).sort().join(','):'GONE', bagOp:h.gems.filter(g=>g.type==='openergem').length}; }"
DET = """() => { const h=S.heroes.assassin, c=""" + CARD + """, gs=document.getElementById('gemScreen'); const R=[];
 const o5={id:-71,type:'openergem',tier:5}, o4={id:-72,type:'openergem',tier:4}, b4={id:-73,type:'bolstergem',tier:4}, sv=c.gems;
 for(const pre of [[o5],[o5,b4],[b4,o5]]){ c.gems=pre; const a=[]; for(const on of [false,true]){ gs.classList.toggle('show',on); a.push(canSocket(c,o4)||'ok'); } R.push(a); }
 c.gems=sv; gs.classList.remove('show'); return R; }"""
SOCK = """() => { const h=S.heroes.assassin, c=""" + CARD + """; const out=[], used=new Set();
 for(const ty of ['bolstergem','openergem','openergem','bolstergem']){ const g=h.gems.find(x=>x.type===ty&&!used.has(x)); used.add(g); out.push(ty+g.tier); dispatch({t:'socket',h:h.id,card:c.id,gem:g.id}); }
 return out; }"""
EFF = """async () => { const h=S.heroes.assassin, c=""" + CARD + """; if(!c) return null;
 for(const p of ['hand','draw','discard']) h[p]=h[p].filter(x=>x!==c); h.hand.unshift(c);
 const first=(h.cardsTurn||0)===0, sOn=stats(c).buff.n, sOff=stats({...c, gems:c.gems.filter(g=>g.type!=='openergem')}).buff.n;
 const txt=cardDesc(c).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' '); const before=h.status.dbFever||0; h.energy=Math.max(h.energy, stats(c).cost);
 dispatch({t:'play',h:h.id,card:c.id,target:h.id}); for(let i=0;i<80;i++){ await sleep(60); if(!busy()&&i>3) break; }
 return {first, sOn, sOff, got:(h.status.dbFever||0)-before, pct:(txt.match(/Opener ?: values \\+(\\d+)%/)||[])[1]}; }"""
async def until(pg, cond, n=400):
    for i in range(n):
        if await pg.evaluate(cond): return True
        if await pg.evaluate("S.phase==='hero'&&!busy()"): await pg.evaluate("()=>{ for(const e of alive()) e.hp=1; }")
        await pg.evaluate(r40.STEP); await pg.wait_for_timeout(50)
    return False
async def main():
    png = next((a for a in sys.argv[1:] if a.endswith('.png')), None)
    async with async_playwright() as p:
        b, pg, errs = await r40.boot(p, party=['assassin'], seed=21, specs={'assassin':'deathbringer'})
        await pg.evaluate(INJ)
        d = await pg.evaluate(DET); print('canSocket zu/offen', d)
        check(all(a[0] == a[1] for a in d), 'canSocket fuer zweiten Opener unabhaengig vom Gem-Fenster (koop-deterministisch)')
        await until(pg, "S.fight>=1 && S.phase==='post'")
        r = await pg.evaluate(SOCK); await pg.wait_for_timeout(300); print('socket', r)
        s = await pg.evaluate(SNAP); print('A', s)
        check(s['gems'].count('openergem') == 2, 'beide Opener gesockelt (Aktion bei geschlossenem Gem-Fenster)')
        for k in range(2):                                   # zwei weitere Kaempfe, je Opener-Karte als erste Karte gespielt
            await until(pg, f"S.fight>={s['f']+1} && S.phase==='hero' && !busy() && (S.heroes.assassin.cardsTurn||0)===0")
            e = await pg.evaluate(EFF); print('Wirkung', e)
            check(e and e['first'] and e['got'] == e['sOn'] and e['sOn'] > e['sOff'] and e['pct'] == '60', f'Kampf {k+1}: Opener +60 %% wirkt wie Text ({e})')
            await until(pg, "S.phase==='post' || S.phase==='map'"); s = await pg.evaluate(SNAP); print('nach Kampf', s)
            check(s['gems'].count('openergem') == 2 and s['bagOp'] == 0, f'nach Kampf {k+1}: beide Opener auf der Karte, keiner im Beutel')
        await until(pg, "S.phase==='hero' && !busy()")
        await pg.evaluate("c3SaveNow()"); await pg.wait_for_timeout(500); pre = await pg.evaluate(SNAP)
        await pg.reload(); await pg.wait_for_timeout(1800)
        await pg.click('#tiCont'); await pg.wait_for_timeout(400); await pg.click('.c3slot:not(.empty)')
        for i in range(400):
            if await pg.evaluate("!document.getElementById('c3Load') && !C3SV.resuming"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(800); s = await pg.evaluate(SNAP); print('nach Laden', s)
        check(s['gems'] == pre['gems'] and s['gems'].count('openergem') == 2, 'nach Speichern/Laden: beide Opener auf der Karte')
        f0 = s['f']; await until(pg, f"S.fight>={f0+1} && S.phase==='hero' && !busy()"); s = await pg.evaluate(SNAP); print('weiterer Kampf', s)
        check(s['gems'].count('openergem') == 2 and s['bagOp'] == 0, 'Kampf nach dem Laden: beide Opener bleiben')
        if png:
            await pg.evaluate("() => { const c=" + CARD + "; const el=makeCard(c); el.id='shotcard'; el.style.cssText+=';position:fixed;left:520px;top:180px;z-index:99999;transform:scale(1.6);transform-origin:top left'; document.body.appendChild(el); }")
            await pg.wait_for_timeout(400); await pg.locator('#shotcard').screenshot(path=png); print('Bild', png)
        check(not errs, f'keine Seitenfehler {errs[:2]}')
        await b.close()
COOP_SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coop_desync.py')).read()
CINIT = COOP_SRC.split('INIT = """')[1].split('"""')[0]
async def coop():
    """Koop: Gast (Plaguedoctor) sockelt mit offenem Gem-Fenster, Host hat es zu. Beide Seiten gleich, ueber 2 Kaempfe."""
    GAME = os.environ.get('GAME_URL', 'file:///home/claude/src/game.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720}); pages = {}; errs = []
        async def mk(name):
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name+': '+str(e)))
            async def relay(m):
                for n, o in pages.items():
                    if n != name: asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
            await pg.expose_function('relay', relay); await pg.add_init_script(CINIT + f"window.__me='{name}';")
            await pg.route('**/unpkg.com/**', lambda r: r.abort()); await pg.goto(GAME); await pg.wait_for_timeout(3000)
            pages[name] = pg; return pg
        H = await mk('host'); await H.evaluate("OPT.name='Anna'; OPT.speed=3")
        await H.evaluate("dispatch({t:'start', seed:21, roles:{knight:'host',assassin:'host'}, party:['knight','assassin'], mode:'solo', specs:{knight:'templar',assassin:'deathbringer'}})")
        for i in range(80):
            if await H.evaluate("S.phase==='hero' && !busy()"): break
            await H.evaluate(r40.STEP); await H.wait_for_timeout(200)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk('guest'); await G.evaluate("OPT.name='Ben'; OPT.speed=3")
        await G.evaluate(f"joinGame('{await H.evaluate('NET.code')}')"); await G.wait_for_timeout(5000)
        await H.click('.mphero button[data-h="assassin"][data-s="g1"]', timeout=180000); await H.wait_for_timeout(1500); await H.evaluate("closeMenu()")
        async def both(js): await H.evaluate(js); await G.evaluate(js)
        async def idle():
            for i in range(150):
                if await H.evaluate("!busy()") and await G.evaluate("!busy()"): return
                await H.wait_for_timeout(100)
        await both("(" + INJ + ")()"); await idle()
        await G.evaluate("document.getElementById('gemScreen').classList.add('show')")
        await G.evaluate("(" + SOCK + ")()"); await H.wait_for_timeout(2500); await idle()
        await G.evaluate("document.getElementById('gemScreen').classList.remove('show')")
        sh, sg = await H.evaluate(SNAP), await G.evaluate(SNAP); hh, hg = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
        print('Koop nach Sockeln host', sh, 'gast', sg)
        check(sh['gems'] == sg['gems'] and sh['gems'].count('openergem') == 2 and hh == hg, 'Koop: Host und Gast sehen beide Opener, Zustand gleich')
        f0 = sh['f']
        for k in range(400):
            sh = await H.evaluate(SNAP)
            if sh['f'] >= f0 + 2 and sh['ph'] == 'hero': break
            if sh['ph'] == 'hero' and await H.evaluate("!busy()") and await G.evaluate("!busy()"): await both("(()=>{ for(const e of alive()) e.hp=1; })()")
            await H.evaluate(r40.STEP); await G.evaluate(r40.STEP); await H.wait_for_timeout(120)
        await idle(); await H.wait_for_timeout(1500)
        sh, sg = await H.evaluate(SNAP), await G.evaluate(SNAP); hh, hg = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
        print('Koop nach 2 Kaempfen host', sh, 'gast', sg, 'hash gleich', hh == hg)
        check(sh['f'] >= f0 + 2 and sg['gems'] == sh['gems'] and sg['gems'].count('openergem') == 2 and sg['bagOp'] == 0, 'Koop-Gast nach 2 Kaempfen: beide Opener auf der Karte, keiner im Beutel')
        check(hh == hg, 'Koop: stateHash Host == Gast')
        check(not errs, f'Koop: keine Seitenfehler {errs[:2]}')
        await b.close()
async def run():
    if 'coop' not in sys.argv[1:]: await main()
    else: await coop()
    print('ERGEBNIS', 'FAIL' if FAIL else 'OK', len(FAIL))
if __name__ == '__main__':
    if 'coop' in sys.argv[1:]: sys.argv = [a for a in sys.argv if a != 'coop'] + ['coop']
    asyncio.run(run())
