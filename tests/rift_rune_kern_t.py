"""Runen im Kern der Kartenanimationen (core.js: c.rune, c.got). Verschachtelte Karte, fremder Block, stats nur einmal; Ommathra-Echo mit einer Sheltering- und einer Mending-Karte.
usage: GAME=/tmp/x/g.html [ALT=/tmp/x/ohne.html] python3 tests/rift_rune_kern_t.py"""
import asyncio, json, os, re, sys
T = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(T, '..', 'tools'))
import hero_atk_view as V
from playwright.async_api import async_playwright
UI = open(T + '/coop2h.py').read().split('UI = """')[1].split('"""')[0]; P2 = open(T + '/p7c_echo_coop_t.py').read().split('P2 = "')[1].split('"\n')[0]; FAIL = []; OK = [0]
def chk(n, ok, i=''):
    if ok: OK[0] += 1
    else: FAIL.append(n); print('FAIL', n, '|', str(i)[:500], flush=True)
BEREIT = """()=>{ heroList().forEach(x=>{ x.energy=9; x.block=0; x.hp=Math.round(x.maxHp*.5); for(const s in x.status) delete x.status[s]; }); S.enemies.forEach(e=>{ e.hp=e.maxHp=5000; e.status={}; }); S.busy=false; heroList().concat(S.enemies).forEach(updateUnit); const h=heroList().find(x=>x.spec==='rift'); h.hand.length=0; window.RU=[]; window.BL=[]; return 1; }"""
async def kampf(p, game):
    V.GAME = game; b, pg = await V.open_game(p, {'party': ['ranger', 'mage'], 'specs': ['rift', None], 'biome': 'forest', 'foes': ['oakshield', 'dewlily', 'oakshield']}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:200])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and err.append(m.text[:200])); return b, pg, err
async def lauf(pg, ms): await pg.evaluate("async m=>{ for(let t=0;t<m;t+=1000/60) await CLK.step(1000/60); }", ms)
async def kern(p):
    n = {}
    for g in [os.environ.get('ALT'), os.environ['GAME']]:
        if not g: continue
        b, pg, err = await kampf(p, g); await pg.evaluate(BEREIT)
        n[g] = await pg.evaluate("()=>{ let z=0; const s=stats; stats=function(){ z++; return s.apply(this,arguments); }; const h=heroList().find(x=>x.spec==='rift'); h.hand.push({key:'ra_phasebarrier',id:'z',gems:[],rune:rfNewRune('rn_shelter')}); playCard(h,0,h); stats=s; return z; }"); await b.close()
    if len(n) > 1: chk('stats im Kartenbeginn gleich oft', len(set(n.values())) == 1, n)
    b, pg, err = await kampf(p, os.environ['GAME'])
    await pg.evaluate("""()=>{ for(const k of ['ra_crystalbastion']){ const d=CANIM.DEF.rift[k], f=d.fx; d.fx=function(c){ RU.push([k,c.rune&&c.rune.type||c.rune||null]); return f.apply(this,arguments); }; } }""")
    # aeussere Karte ohne Rune, waehrenddessen dieselbe Karte mit Mending durch denselben Helden, danach wieder die aeussere
    for nm, L, soll in (('ohne Rune, dann mit', [None, 'rn_mend'], 2), ('mit Rune, dann ohne', ['rn_mend', None], 2)):
        await pg.evaluate(BEREIT); await pg.evaluate("L=>{ const h=heroList().find(x=>x.spec==='rift'); L.forEach((r,i)=>h.hand.push({key:'ra_crystalbastion',id:'v'+i,gems:[],...(r?{rune:rfNewRune(r)}:{})})); window.INF=[]; playCard(h,0,h); }", L); await lauf(pg, 500); await pg.evaluate("()=>{ const h=heroList().find(x=>x.spec==='rift'); playCard(h,h.hand.length-1,h); }"); await lauf(pg, 2500)
        r = await pg.evaluate('RU'); hat = [bool(x[1]) for x in r]; print(nm, r); chk(nm, all(bool(a) == bool(q) for a, q in zip(L, hat)) if len(hat) == 2 else len(hat) == 1 and hat[0] == bool(L[1]), r)
    # fremder Block: nach dem Wirken der Karte bekommt derselbe Held Block von einem Mitspieler, das Einheitsbild muss kommen
    for wer, akt in (('Mitspieler', "heroList().find(x=>x.spec!=='rift')"), ('Zugende', 'null')):
        await pg.evaluate(BEREIT); await pg.evaluate("()=>{ const h=heroList().find(x=>x.spec==='rift'); h.hand.push({key:'ra_crackshot' in CARDS?'ra_crackshot':Object.keys(CARDS).find(k=>CARDS[k].spec==='rift'&&CARDS[k].type==='attack'&&!CARDS[k].aoe),id:'f',gems:[],rune:rfNewRune('rn_shelter')}); playCard(h,0,h); }"); await lauf(pg, 1250)
        r = await pg.evaluate("a=>{ const h=heroList().find(x=>x.spec==='rift'), n=()=>h.el.querySelectorAll('.gx-bsweep,[class*=gx-b]').length, v=n(), A=S.actor; S.actor=eval(a); gainBlock(h,5); S.actor=A; return [v,n()]; }", akt); chk(f'fremder Block behaelt sein Bild ({wer})', r[1] > r[0], r); await lauf(pg, 2500)
    chk('Kern ohne Fehler', not err, err[:3]); await b.close()
async def nachspiel(p):      # Rune ueber Wormhole beim Pop Idol: Karte selbst, Encore, One More Time. c.rune muss immer zur wirklich gespielten Karte gehoeren
    V.GAME = os.environ['GAME']; b, pg = await V.open_game(p, {'party': ['ranger', 'singer'], 'specs': ['rift', 'popidol'], 'biome': 'forest', 'foes': ['oakshield', 'dewlily', 'oakshield']}); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:200])); pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and err.append(m.text[:200]))
    await pg.evaluate("""()=>{ window.SO=[]; window.IST=[]; const P0=playCard; playCard=function(h,i,t){ const c=h.hand[i]; if(c) SO.push([c.key,c.rune?c.rune.type:null]); return P0.apply(this,arguments); };
      const H0=HATK.strike; HATK.strike=function(h){ const cl=(HATK.SPEC[h.spec]||{}).clips, x=cl&&cl.x; if(x&&x.fx&&!x._p){ x._p=1; const f=x.fx; x.fx=function(c){ const r=f.apply(this,arguments); IST.push([c.key,c.rune?c.rune.type||c.rune:null]); return r; }; } return H0.apply(this,arguments); }; }""")
    async def fertig():
        await pg.evaluate("async ()=>{ for(let i=0;i<900&&window.PEND;i++){ await CLK.step(1000/60); if(i%8===7) await new Promise(r=>{ const c=new MessageChannel(); c.port1.onmessage=r; c.port2.postMessage(0); }); } for(let i=0;i<150;i++) await CLK.step(1000/60); }")
    GO = "window.PEND=1; Promise.resolve(%s).finally(()=>{ window.PEND=0; });"
    for r in ('rn_shelter', 'rn_mend'):
        k = 'ra_riftshot' if r == 'rn_shelter' else 'ra_crystalbastion'
        await pg.evaluate(BEREIT); await pg.evaluate("([k,r])=>{ SO.length=IST.length=0; const R=heroList().find(x=>x.spec==='rift'), h=heroList().find(x=>x.spec==='popidol'); h.hand.length=0; h.sgPlayedTurn=[]; h.turnPlayed={}; sgS(h).cheer=6; R.hand.push({key:'ra_wormhole',id:'wh'+r,gems:[]},{key:k,id:'wk'+r,gems:[],rune:rfNewRune(r)}); " + GO % "(S.playPick=['wk'+r],playCard(R,0,h))" + " }", [k, r]); await fertig()
        n = await pg.evaluate("h=>heroList().find(x=>x.spec==='popidol').hand.map(c=>[c.key,c.rune&&c.rune.type])"); weg = 'Wormhole'
        if [k, r] not in n:      # Wahlfenster: die Karte dann direkt geben, wie sie nach Wormhole ankommt
            weg = 'direkt'; await pg.evaluate("([k,r])=>{ const h=heroList().find(x=>x.spec==='popidol'); h.hand.push({key:k,id:'wk'+r,gems:[],rune:rfNewRune(r)}); }", [k, r])
        await pg.evaluate("k=>{ S.busy=false; const h=heroList().find(x=>x.spec==='popidol'), i=h.hand.findIndex(c=>c.key===k); h.energy=9; " + GO % "playCard(h,i,CARDS[k].type==='block'?h:S.enemies[0])" + " }", k); await fertig()
        await pg.evaluate("([k,r])=>{ S.busy=false; const h=heroList().find(x=>x.spec==='popidol'); sgS(h).cheer=6; sgOfferEncore(h,{key:k,id:'enc',gems:[],rune:rfNewRune(r)}); if(h.sgEnc){ " + GO % "sgDoEncore(h)" + " } }", [k, r]); await fertig()
        await pg.evaluate("()=>{ S.busy=false; const h=heroList().find(x=>x.spec==='popidol'); h.energy=9; h.hand.length=0; h.hand.push({key:'sgonemore',id:'om',gems:[]}); " + GO % "playCard(h,0,S.enemies[0])" + " }"); await fertig()
        so, ist = await pg.evaluate('[SO,IST]'); print(r, weg, 'gespielt', so, 'gezeichnet', ist); chk(f'Nachspiel {r}: drei Mal gespielt', len([x for x in so if x[0] == k]) >= 3, so); chk(f'Nachspiel {r}: Kopien von Encore und One More Time behalten die Rune', all(x[1] == r for x in so if x[0] == k), so); rest = list(so)
        for x in ist: ok = x in rest; chk(f'Nachspiel {r}: {x[0]} mit eigener Rune', ok, (x, so)); ok and rest.remove(x)
    chk('Nachspiel ohne Fehler', not err, err[:3]); await b.close()
async def echo(p):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); pg = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page(); err = []; pg.on('pageerror', lambda e: err.append(str(e)[:300])); pg.on('console', lambda m: (m.type == 'error' or 'echo card' in m.text) and 'ERR_' not in m.text and err.append(m.text[:400]))
    await pg.add_init_script("localStorage.setItem('abyssFin','1');"); await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort()); await pg.goto('file://' + os.environ['GAME'], timeout=180000); await pg.wait_for_timeout(1500); await pg.evaluate('OPT.speed=2')
    async def ruhig():
        for _ in range(200):
            if await pg.evaluate("S.phase==='hero' && !busy()"): return
            await pg.wait_for_timeout(200)
    await pg.evaluate("dispatch({t:'start', seed:11, roles:{ranger:'host',knight:'host'}, party:['ranger','knight'], mode:'solo', specs:{ranger:'rift',knight:'templar'}})")
    for _ in range(80):
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
        await pg.evaluate(UI); await pg.wait_for_timeout(200)
    await pg.evaluate("(async()=>{ heroList().forEach(h=>{ h.maxHp=h.hp=400; }); S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; await startFight('boss'); })()"); await pg.wait_for_timeout(3000); await ruhig(); await pg.evaluate(P2); await pg.wait_for_timeout(5000); await ruhig()
    for k, r in (('ra_crackshot', 'rn_shelter'), ('ra_crystalbastion', 'rn_mend')):      # nicht Phase Barrier: deren Nachwirkung im naechsten Zug trifft im Spiel den echten Helden statt das Echo (gemeldet)
        da = await pg.evaluate("""([k,r])=>{ const e=OMECHO.echoes().find(x=>x.echo.spec==='rift'); if(!e) return 'kein Rift-Echo'; if(!CARDS[k]) k=Object.keys(CARDS).find(q=>CARDS[q].spec==='rift'&&CARDS[q].type==='attack'&&!CARDS[q].aoe); e.echo.pool=[0,1,2,3].map(i=>({k,u:0,f:0,g:[],r:rfNewRune(r),uid:e.echo.hid+':x'+i})); e.echo.gone=[]; e.echo.pile=[]; e.echo.pr=-1; e.hp=Math.round(e.maxHp/2); e.block=0; e.intentDone=true; rollIntent(e); heroList().forEach(h=>{ h.hp=h.maxHp; h.block=0; });
          window.LAGE={}; window.VOR=[e.block,e.hp]; window.MAXB=0; window.MAXH=0; window.PH={}; window.EE=e; window.HL=[]; if(!window.HW){ HW=1; const g=gxHealFx, b=gxBlockFx; gxHealFx=function(u){ HL.push(['heal',u.name]); return g.apply(this,arguments); }; gxBlockFx=function(u){ HL.push(['block',u.name]); return b.apply(this,arguments); }; } const see=()=>{ MAXB=Math.max(MAXB,e.block); MAXH=Math.max(MAXH,e.hp); PH[S.phase]=1; document.querySelectorAll('.ca-l').forEach(l=>{ if(!l.innerHTML||!l.querySelector('svg')) return; const u=l.closest('.unit')||l.parentNode&&l.parentNode.closest&&l.parentNode.closest('.unit'), w=!u?'frei':u===e.el?'Echo':(heroList().find(h=>h.el===u)||{}).id||'Gegner'; LAGE[w]=(LAGE[w]||0)+1; }); requestAnimationFrame(see); }; if(!window.SEH){ SEH=1; see(); } return e.intent.cards.map(c=>c.k+':'+(c.r&&c.r.type)); }""", [k, r])
        await pg.evaluate("(async()=>{ for(const h of heroList()) if(!h.dead && !h.turnDone) await endHeroTurn(h); })()"); await pg.wait_for_timeout(1500); await ruhig(); x = await pg.evaluate("()=>({bilder:HL, lage:LAGE, vor:VOR, block:MAXB, maxhp:MAXH, ph:Object.keys(PH), hp:EE.hp, helden:heroList().map(h=>h.hp)})"); x['bilder'] = sorted({b[1] for b in x['bilder']}); print('Echo', r, da, x); chk(f'Echo {r}: Block- und Heilbilder nur bei den Echos', x['bilder'] and all(n.startswith('Echo of') for n in x['bilder']), x['bilder']); chk(f'Echo {r}: keine Kartenanimation bei den Helden', not [q for q in x['lage'] if q not in ('Echo', 'Gegner', 'frei')], x['lage'])
        chk(f'Echo {r} spielt die Karte', isinstance(da, list) and any(r in q for q in da), da); chk(f'Echo {r} wirkt auf sich', x['block'] > 0 if r == 'rn_shelter' else x['maxhp'] > x['vor'][1], x); chk(f'Echo {r} ohne Fehler', not err, err[:3])
    await b.close()
async def main():
    async with async_playwright() as p: await kern(p); await nachspiel(p); await echo(p)
    print('Runen im Kern', 'ok' if not FAIL else 'FEHLER', OK[0], 'bestanden,', len(FAIL), 'nicht'); sys.exit(bool(FAIL))
asyncio.run(main())
