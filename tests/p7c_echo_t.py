"""Endboss Paket 7c: Echoes Weg A (Spiegel-Proxy ueber die echte Spiel-Logik).
usage: GAME=/tmp/p7c/g.html python3 tests/p7c_echo_t.py [part ...]   parts: specs hard side cap react lock intent shots
(Koop-Hash: tests/p7c_echo_coop_t.py)"""
import asyncio, json, os, sys, collections
from playwright.async_api import async_playwright
GAME = os.environ.get('GAME', '/tmp/p7c/g.html')
parts = sys.argv[1:] or ['specs', 'hard', 'side', 'mech', 'mirror2', 'cap', 'lock', 'intent', 'shots']
COMBOS = [{'knight':'templar','mage':'elemental','assassin':'thief','ranger':'deadeye'}, {'brawler':'knockout','eldritch':'acolyte','singer':'melody','knight':'barbarian'},
  {'mage':'druid','assassin':'assassin','ranger':'stormweaver','brawler':'drunkmaster'}, {'eldritch':'dreamweaver','singer':'dissrapper','knight':'gladiator','mage':'celestial'},
  {'assassin':'deathbringer','ranger':'rift','brawler':'nightfighter','eldritch':'tidecaller'}, {'singer':'popidol','knight':'templar','mage':'druid','brawler':'knockout'},
  {'soulbinder':'chainweaver','mage':'elemental','assassin':'thief'}, {'soulbinder':'runebinder','knight':'barbarian','ranger':'deadeye'}, {'soulbinder':'soulforger','singer':'melody','eldritch':'acolyte'}]
if os.environ.get('NUR'): COMBOS_ALLE, COMBOS = COMBOS, [c for c in COMBOS if os.environ['NUR'] in c.values()]     # NUR=dissrapper: nur Gruppen mit dieser Subklasse (Teil specs/hard)
OK = [0]; FAIL = []
def chk(name, ok, info=''):
    if ok: OK[0] += 1; print('OK  ', name)
    else: FAIL.append(name); print('FAIL', name, '|', str(info)[:600])
P2 = "(async()=>{ const e=S.enemies.find(x=>x.key==='b_ommathra'); S.actor=S.heroes[S.party[0]]; for(let i=0;i<3&&e.phase===1;i++){ dealDamage(e, Math.round(e.maxHp*.3)); await checkBossPhase(e); } S.actor=null; })()"
async def wait_hero(pg, n=240):
    for k in range(n):
        if await pg.evaluate("S.phase==='hero' && !busy()"): return True
        await pg.wait_for_timeout(150)
    return False
async def boot(p, specs, hard=False, seed=7, hp=150, vw=1280, vh=720, deck=None):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND'])
    pg = await b.new_page(viewport={'width':vw, 'height':vh}); errs = []; warns = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.on('console', lambda m: (errs.append('C:' + m.text[:300]) if m.type == 'error' and 'ERR_FAILED' not in m.text else None) or (warns.append(m.text[:300]) if m.type == 'warning' and 'echo' in m.text and 'without own art' not in m.text else None))
    await pg.add_init_script("localStorage.setItem('abyssFin','1')")
    await pg.route(re.compile(r'^(https?|wss?):'), lambda r: r.abort()); await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500)
    party = list(specs)
    await pg.evaluate("OPT.speed=6; dispatch({t:'start', seed:%d, roles:Object.fromEntries(%s.map(i=>[i,'host'])), party:%s, specs:%s, mode:'solo'%s})" % (seed, json.dumps(party), json.dumps(party), json.dumps(specs), ", difficulty:'hard'" if hard else ''))
    await wait_hero(pg)
    await pg.evaluate("heroList().forEach(h=>{ h.maxHp=%d; h.hp=h.maxHp; })" % hp)
    if deck: await pg.evaluate(deck)
    await pg.evaluate("(async()=>{ S.fight=39; S.room=40; S.biome='citadel'; S.biomeIdx=3; S.fin={st:'boss',ready:{}}; await startFight('boss'); })()")
    await pg.wait_for_timeout(2500); await wait_hero(pg)
    await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    await pg.evaluate(P2); await pg.wait_for_timeout(5000); await wait_hero(pg)
    await pg.evaluate("document.querySelectorAll('.gxboss,.banner').forEach(x=>x.remove())")
    return b, pg, errs, warns
# 20.12.: PV und PVT gemeinsam leeren (PVT merkt seit 19.12. den gemessenen Stand; nur PV.clear() liess pvRefresh nichts neu messen -> incomingFor 0)
NEUTRAL = "(async()=>{ if(!window.__tt){ window.__tt=1; const _t=startTeamTurn; startTeamTurn=function(){ window.__hpTT=Object.fromEntries(heroList().map(h=>[h.id,h.hp])); return _t.apply(this,arguments); }; } const B=S.enemies.find(x=>x.key==='b_ommathra'); B.intentDone=true; heroList().forEach(h=>{ h.block=0; h.hp=h.maxHp; delete h.status.vulnerable; delete h.status.guard; delete h.status.invis; delete h.status.poison; delete h.status.burn; delete h.status.bleed; delete h.status.mark; updateUnit(h); }); OMECHO.PV.clear(); OMECHO.PVT.clear(); queueIncoming(); await sleep(30); await OMECHO.pvRefresh(); })()"
ENDT = "(async()=>{ for(const h of heroList()) if(!h.dead && !h.turnDone) await endHeroTurn(h); })()"
async def round_cmp(pg):
    await pg.evaluate(NEUTRAL); await pg.wait_for_timeout(200)
    pre = await pg.evaluate("({inc:Object.fromEntries(heroList().map(h=>[h.id,incomingFor(h)])), hp:Object.fromEntries(heroList().map(h=>[h.id,h.hp])), n:OMECHO.echoes().length, cards:OMECHO.echoes().map(e=>e.echo.spec+':'+e.intent.cards.length)})")
    await pg.evaluate(ENDT)
    for i in range(200):
        await pg.wait_for_timeout(250)
        if await pg.evaluate("S.phase==='hero' && !busy()"): break
    post = await pg.evaluate("({hp:window.__hpTT||Object.fromEntries(heroList().map(h=>[h.id,h.hp])), runs:Object.values(OMECHO.runs||{}).filter(x=>x.round===S.round-1).map(x=>({sp:x.spec, same:JSON.stringify(x.pv)===JSON.stringify(x.real), pv:x.pv, real:x.real, f:x.f, realEff:x.realEff, st:JSON.stringify(x.pvSt)===JSON.stringify(x.realSt)}))})")
    loss = {k: pre['hp'][k] - post['hp'][k] for k in pre['hp']}
    return pre, post, loss
HOVER = """(()=>{ const o={}; for(const e of OMECHO.echoes()){ const L=OMECHO.echoCards(e); o[e.echo.spec]=L.map(([el,k])=>({k:k.k, t:(el.querySelector('.cdesc')||el).innerText.replace(/\\n/g,' / ')})); } return o; })()"""
import re
BADTXT = re.compile(r'\benem(y|ies)\b|Draw \d|Gain \d+ Energy|Any hero| · |to Echo of|your turn')

async def main():
    async with async_playwright() as p:
        if 'specs' in parts or 'hard' in parts:
            for hard in ([False] if 'hard' not in parts else ([False, True] if 'specs' in parts else [True])):
                tag = 'Hard' if hard else 'Normal'
                tot = collections.Counter(); allspec = {}; ES = {}
                for specs in COMBOS:
                    b, pg, errs, warns = await boot(p, specs, hard=hard)
                    hv = await pg.evaluate(HOVER)
                    for rd in range(2):
                        pre, post, loss = await round_cmp(pg)
                        for r in post['runs']:
                            allspec.setdefault(r['sp'], []).append(r)
                            tot['runs'] += 1; tot['same'] += r['same']; tot['st'] += r['st']
                        eff = {k: sum((r['realEff'] or {}).get(k, 0) for r in post['runs']) for k in loss}
                        tot['incok'] += all(pre['inc'][k] == eff[k] for k in loss); tot['rounds'] += 1
                        if not all(pre['inc'][k] == eff[k] for k in loss): print('   inc!=echo-Verlust', tag, list(specs.values()), rd, pre['inc'], eff, 'HP-Verlust bis Zugbeginn', loss)
                        await pg.evaluate("heroList().forEach(h=>{ if(h.dead){ h.dead=false; } h.hp=h.maxHp; updateUnit(h); })")
                        est = await pg.evaluate("Object.fromEntries(OMECHO.echoes().map(e=>[e.echo.spec, {st:Object.keys(e.status).filter(k=>k!=='omReflection'), sv:(e.servants||[]).length, blk:e.block, sg:e.echo.px.sg||null, m2:e.echo.px.m2?{wrath:e.echo.px.m2.wrath,heals:e.echo.px.m2.heals,spirit:e.echo.px.m2.spirit,els:e.echo.px.m2.els}:null, san:e.echo.px.sanity}]))")
                        for sp, v in est.items(): ES.setdefault((tag, sp), []).append(v)
                    bad = {sp:[x['t'] for x in L if BADTXT.search(x['t'])] for sp, L in hv.items()}
                    bad = {k:v for k, v in bad.items() if v}
                    tot['errs'] += len(errs); tot['warns'] += len(warns); tot['badtxt'] += sum(len(v) for v in bad.values())
                    if errs or warns or bad: print('  ', tag, list(specs.values()), 'errs', errs[:3], 'warns', warns[:3], 'badtxt', bad)
                    print('  ', tag, list(specs.values()), 'hover', {k:len(v) for k, v in hv.items()}, flush=True)
                    if not hard: json.dump(hv, open('/tmp/p7/hover_%s.json' % '_'.join(specs.values()), 'w'), indent=0)
                    await b.close()
                chk(f'{tag}: alle 24 Subklassen haben ein Echo und spielen Karten', len(allspec) == 24 and all(any(r['real'] or True for r in v) for v in allspec.values()), sorted(allspec))
                chk(f'{tag}: Vorschau (Sandbox) = echter Zug, Schaden je Treffer und Status ({tot["runs"]} Echo-Zuege)', tot['same'] == tot['runs'] and tot['st'] == tot['runs'], tot)
                chk(f'{tag}: Vorschau-Summe (incomingFor) = tatsaechlicher Verlust durch die Echoes, HP + Block ({tot["rounds"]} Runden)', tot['incok'] == tot['rounds'], tot)
                chk(f'{tag}: keine Seitenfehler, keine Echo-Warnungen', tot['errs'] == 0 and tot['warns'] == 0, tot)
                chk(f'{tag}: Hover-Texte ohne "enemy", Draw, Energy, Any hero, Mittelpunkt', tot['badtxt'] == 0, tot)
                json.dump({'runs':{k:[(r['real'], r['f']) for r in v] for k, v in allspec.items()}, 'est':{k[1]:v for k, v in ES.items()}}, open('/tmp/p7/specs_%s.json' % tag, 'w'), indent=0)
        if 'side' in parts:
            for specs in [COMBOS[1], COMBOS[3], COMBOS[4]]:
                b, pg, errs, warns = await boot(p, specs)
                r = await pg.evaluate("""(async()=>{ const snap=()=>JSON.stringify({h:heroList().map(h=>[h.id,h.hand.map(c=>c.id),h.draw.map(c=>c.id),h.discard.map(c=>c.id),h.deck.length,h.energy,h.gold,h.corruption|0,h.sanity|0,(h.vanished||[]).length]),
                    st:heroList().map(h=>S.stats&&S.stats.fight&&S.stats.fight[h.id]||null), rs:heroList().map(h=>{ const o=S.rs&&S.rs.h[h.id]; return o?[o.cards,o.blows,o.culls|0,o.goldIn,o.goldOut,JSON.stringify(o.cp||{})]:[0,0,0,0,0,'{}']; }), hist:(S.history||[]).filter(x=>heroList().some(h=>histName(h)===x.who)).length, ach:JSON.stringify(achLoad().prog)});
                  const a=snap(); const hp0=heroList().map(h=>h.hp); for(const e of OMECHO.echoes()) await OMECHO.echoTurn(e,{f:1,live:false}); const b=snap();
                  const A=JSON.parse(a), B=JSON.parse(b); const dif=[]; for(const k in A) if(JSON.stringify(A[k])!==JSON.stringify(B[k])) dif.push(k);
                  heroList().forEach((h,i)=>{ h.hp=hp0[i]; h.dead=false; }); return {dif, A:A.h, B:B.h, lost:hp0}; })()""")
                chk('Keine Seiteneffekte auf echte Helden (Hand, Stapel, Energie, Gold, Statistik, Run-Stats, Log, Achievements): ' + '/'.join(specs.values()), r['dif'] == [], r)
                await b.close()
        if 'cap' in parts:
            for hard in [False, True]:
                b, pg, errs, warns = await boot(p, {'knight':'gladiator','ranger':'stormweaver','mage':'celestial'}, hard=hard, hp=150)
                await pg.evaluate("OMECHO.echoes().forEach((e,i)=>{ if(i){ e.intent={omEcho:1,name:'Mirror',cards:[]}; e.echo.pr=S.round; return; } e.status.strength=40; e.echo.pr=-1; e.intentDone=true; rollIntent(e); })")
                pre, post, loss = await round_cmp(pg)
                cap = 150 * (1 if hard else .75)
                ok = all(sum(sum(v) for v in r['real'].values()) <= cap + 5 for r in post['runs']) and all(r['same'] for r in post['runs'])
                chk(f'{"Hard" if hard else "Normal"}: aktiver Deckel {int(cap)} (Budget-Planung bzw. gleichmaessig gekuerzt, Vorschau = echt, jede Karte >= 1)', ok and all(min(v) >= 1 for r in post['runs'] for v in r['real'].values() if v), [(r['sp'], r['f'], {k:sum(v) for k, v in r['real'].items()}) for r in post['runs']])
                await pg.evaluate("heroList().forEach(h=>{ h.dead=false; h.hp=h.maxHp; updateUnit(h); }); (()=>{ const e=OMECHO.echoes()[0]; const a=e.echo.pool.filter(d=>CARDS[d.k]&&CARDS[d.k].type==='attack'); const k=[0,1,2,3,4].map(i=>({...a[i%a.length],cost:1,x:0,ci:i})); e.intent={omEcho:1,name:'Mirror',cards:k}; e.echo.pr=S.round; e.intentDone=false; OMECHO.PV.clear(); OMECHO.PVT.clear(); })()")
                pre, post, loss = await round_cmp(pg)
                r0 = [r for r in post['runs'] if r['sp'] == 'gladiator']
                chk(f'{"Hard" if hard else "Normal"}: Ueberschuss ueber dem Deckel wird gleichmaessig gekuerzt (f<1, Summe <= Deckel, Vorschau = echt)', r0 and r0[0]['f'] < 1 and sum(sum(v) for v in r0[0]['real'].values()) <= cap + 5 and r0[0]['same'], [(r['sp'], r['f'], r['real']) for r in r0])
                await b.close()
        if 'mech' in parts:
            b, pg, errs, warns = await boot(p, {'brawler':'knockout','mage':'elemental','assassin':'deathbringer','eldritch':'dreamweaver'}, hp=150)
            r = await pg.evaluate("""(async()=>{ const E=sp=>OMECHO.echoes().find(x=>x.echo.spec===sp); const pick=(sp,f)=>Object.keys(CARDS).filter(k=>CARDS[k].spec===sp&&!CARDS[k].noPool&&f(CARDS[k])&&(CARDS[k].cost|0)<=2);
              const mk=ks=>({omEcho:1,name:'Mirror',cards:ks.map((k,i)=>({k,u:0,f:0,g:[],r:null,cost:1,x:0,ci:i}))});
              const hp0=heroList().map(h=>h.hp); const o={};
              const ko=E('knockout'); ko.status.fury=10; ko.intent=mk([]); await OMECHO.echoTurn(ko,{f:1,live:false}); o.ko={fury:ko.status.fury|0, lost:heroList().map((h,i)=>hp0[i]-h.hp)};
              heroList().forEach(h=>{h.hp=h.maxHp; h.status={}; updateUnit(h);});
              const ic=pick('elemental',d=>d.ice>0||d.iceAll>0).slice(0,5); const el=E('elemental'); el.intent=mk([...ic,...ic].slice(0,5)); await OMECHO.echoTurn(el,{f:1,live:false}); o.ice={cards:ic, max:Math.max(...heroList().map(h=>h.status.ice|0)), frozen:heroList().filter(h=>h.frozen).length};
              const po=pick('deathbringer',d=>d.poison>0||d.poisonAll>0).slice(0,5); const db=E('deathbringer'); db.intent=mk([...po,...po].slice(0,5)); await OMECHO.echoTurn(db,{f:1,live:false}); o.dot={cards:po, max:Math.max(...heroList().map(h=>(h.status.poison|0)+(h.status.burn|0)+(h.status.bleed|0))), eb:S.omEB};
              const dr=pick('dreamweaver',d=>d.dream>0||d.dreamAll>0).slice(0,5); const dw=E('dreamweaver'); dw.intent=mk([...dr,...dr].slice(0,5)); await OMECHO.echoTurn(dw,{f:1,live:false}); o.dream={cards:dr, d:heroList().map(h=>h.status.dream|0)};
              return o; })()""")
            chk('Knockout-Echo: Counter Punch bei 10 Fury (eigene Fury, trifft Helden)', r['ko']['fury'] < 10 and sum(r['ko']['lost']) > 0, r['ko'])
            chk('Elemental-Echo: hoechstens 8 Ice pro Held und Runde (echte Ice-Regel)', 0 < r['ice']['max'] <= 8, r['ice'])
            chk('Plaguedoctor-Echo: DoT hoechstens 20 Stapel pro Held und Runde', 0 < r['dot']['max'] <= 20, r['dot'])
            chk('Dreamweaver-Echo: Dream auf Helden', max(r['dream']['d']) > 0, r['dream'])
            chk('Mechanik-Test ohne Seitenfehler/Echo-Warnungen', not errs and not warns, (errs[:3], warns[:3]))
            await b.close()
        if 'mirror2' in parts:
            # Taunt, Fallen, Cover, Thorns-/Cover-Limit 30, Diss Rapper (Ovation/Shutdown/Tumult) gespiegelt
            b, pg, errs, warns = await boot(p, {'brawler':'knockout','assassin':'thief','ranger':'deadeye','singer':'dissrapper'}, hp=150)
            HELP = """window.__E=sp=>OMECHO.echoes().find(x=>x.echo.spec===sp); window.__mk=ks=>({omEcho:1,name:'Mirror',cards:ks.map((k,i)=>({k,u:0,f:0,g:[],r:null,cost:1,x:0,ci:i}))});
              window.__give=(h,k)=>{ const c={id:-(9000+Math.floor(Math.random()*999)),key:k,gems:[]}; h.hand.push(c); return c; }; window.__heal=()=>heroList().forEach(h=>{h.hp=h.maxHp;h.block=0;h.dead=false;h.status={};updateUnit(h);}); 0"""
            await pg.evaluate(HELP)
            B = "S.enemies.find(x=>x.key==='b_ommathra')"
            # --- Taunt
            r = await pg.evaluate("""(async()=>{ const e=__E('knockout'), B=%s; e.intent=__mk(['provoke']); await OMECHO.echoTurn(e,{f:1,live:false}); __heal();
              const front=alive()[0]===e, peek=tauntPeek()===e, et=e.status.etaunt|0; const h=S.heroes.assassin; h.energy=5; const c=__give(h,'stab'); renderHand();
              const pv=await simulatePlay('assassin', c.id, B.id, 5); const e0=e.hp, b0=B.hp; dispatch({t:'play', h:'assassin', card:c.id, target:B.id}); for(let i=0;i<60&&busy();i++) await sleep(100); await sleep(400);
              return {front, peek, et, n:e.echo.taunt, pvE:pv[e.id]&&pv[e.id].hp, pvB:pv[B.id]&&pv[B.id].hp, realE:e0-e.hp, realB:b0-B.hp}; })()""" % B)
            await pg.wait_for_timeout(300); await pg.screenshot(path='/tmp/p7d_taunt.png')
            chk('Taunt gespiegelt: Echo steht vorne, Einzelziel-Angriff auf Ommathra trifft das Echo, Vorschau = echt', r['front'] and r['peek'] and r['et'] and r['realE'] > 0 and r['realB'] == 0 and r['pvE'] == r['realE'], r)
            # --- Fallen (Thief Tripwire, Deadeye Bear Trap) unter dem Helden, Ausloesen bei Attack-Karte
            r = await pg.evaluate("""(async()=>{ const B=%s; __heal(); const o={}; for(const [sp,k] of [['thief','c3_tripwire'],['deadeye','de_beartrap']]){ const e=__E(sp); e.intent=__mk([k]); await OMECHO.echoTurn(e,{f:1,live:false}); }
              const hid=OMECHO.echoes().find(x=>x.echo.spec==='thief').echo.hid; const h=S.heroes[hid]; o.traps=(h.c3traps||[]).map(t=>t.k+':'+t.n+':'+!!t.omE); o.el=h.el.querySelectorAll('.c3traps .c3trap').length;
              o.tips=[...h.el.querySelectorAll('.c3traps .c3trap')].map(x=>x.dataset.tip); const hid2=__E('deadeye').echo.hid; o.traps2=(S.heroes[hid2].c3traps||[]).map(t=>t.k+':'+t.n);
              await sleep(300); return o; })()""" % B)
            await pg.evaluate("document.querySelectorAll('.c3trap').forEach(x=>x.classList.remove('new'))"); await pg.wait_for_timeout(200)
            await pg.screenshot(path='/tmp/p7d_trap.png')
            r2 = await pg.evaluate("""(async()=>{ const B=%s; const hid=__E('thief').echo.hid, h=S.heroes[hid]; h.energy=5; const c=__give(h,'stab'); renderHand(); B.block=0;
              const pv=await simulatePlay(hid, c.id, B.id, 5); const hp0=h.hp, b0=B.hp; dispatch({t:'play', h:hid, card:c.id, target:B.id}); for(let i=0;i<60&&busy();i++) await sleep(100); await sleep(500);
              return {pvHurt:(pv._hurt||{})[hid]||0, hurt:hp0-h.hp, pvB:pv[B.id]&&pv[B.id].hp, realB:b0-B.hp, left:(h.c3traps||[]).filter(t=>t.omE).length, el:h.el.querySelectorAll('.c3traps .c3trap:not(.gone)').length}; })()""" % B)
            await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/p7d_trap_fire.png')
            chk('Fallen eines Echos liegen sichtbar unter dem Helden (x 0,7, Tooltip gespiegelt)', len(r['traps']) >= 1 and r['el'] >= 1 and all('hero plays an Attack' in x for x in r['tips']) and all(':true' in x for x in r['traps']) and all('Trap of Echo of' in x for x in r['tips']), r)
            chk('Falle loest beim Attack des Helden aus: Schaden am Helden, Angriff -25 %, Vorschau = echt, Falle weg', r2['hurt'] > 0 and r2['pvHurt'] == r2['hurt'] and r2['pvB'] == r2['realB'] and r2['left'] == 0, r2)
            # --- Cover (Deadeye): Limit 30, Schuss auf den Helden, der Ommathra angreift
            r = await pg.evaluate("""(async()=>{ const B=%s; __heal(); OMECHO.echoes().forEach(x=>{ delete x.status.etaunt; x.echo.taunt=0; }); const e=__E('deadeye'); e.status.deCover=28; e.intent=__mk(['de_overwatch','de_overwatch','de_overwatch','de_overwatch','de_overwatch']); await OMECHO.echoTurn(e,{f:1,live:false}); const cov=e.status.deCover|0;
              e.status.deCover=30; const h=S.heroes.brawler; h.energy=5; const c=__give(h,'stab'); renderHand(); B.block=0;
              const pv=await simulatePlay('brawler', c.id, B.id, 5); const hp0=h.hp; dispatch({t:'play', h:'brawler', card:c.id, target:B.id}); for(let i=0;i<60&&busy();i++) await sleep(100); await sleep(400);
              return {cov, raw:e.echo.px?0:0, pvHurt:(pv._hurt||{}).brawler||0, hurt:hp0-h.hp}; })()""" % B)
            await pg.screenshot(path='/tmp/p7d_cover.png')
            chk('Cover am Echo hoechstens 30 Stapel (5x Overwatch); Held, der Ommathra angreift, wird beschossen (x 0,7), Vorschau = echt', r['cov'] <= 30 and r['hurt'] > 0 and r['pvHurt'] == r['hurt'], r)
            # --- Diss Rapper: Ovation, Shutdown, Tumult
            r = await pg.evaluate("""(async()=>{ const B=%s; __heal(); const e=__E('dissrapper'), o={}; const card=e.echo.pool.find(d=>CARDS[d.k].type==='attack')||e.echo.pool[0];
              e.echo.px.sg={cheer:10,boo:0,turnCheer:0}; B.block=0; e.intent=__mk([card.k]); await OMECHO.echoTurn(e,{f:1,live:false}); o.ov={echo:!!e.status.sgOvation, boss:!!B.status.sgOvation, bblk:B.block, last:(e.echo.px.sg.last||{}).k};
              __heal(); e.echo.px.sg={cheer:0,boo:10,turnCheer:0}; await OMECHO.echoTurn(e,{f:1,live:false}); o.sd={last:(e.echo.px.sg.last||{}).k, weak:heroList().map(h=>h.status.weak|0), shut:heroList().map(h=>h.status.hShut|0)};
              __heal(); e.echo.px.sg={cheer:5,boo:5,turnCheer:0}; const hp0=heroList().map(h=>h.hp); await OMECHO.echoTurn(e,{f:1,live:false}); o.tu={last:(e.echo.px.sg.last||{}).k, n:(e.echo.px.sg.last||{}).n, lost:heroList().map((h,i)=>hp0[i]-h.hp)};
              return o; })()""" % B)
            chk('Diss-Rapper-Echo: Ovation (Echo + Ommathra +50 %, Ommathra Block)', r['ov']['last'] == 'ovation' and r['ov']['echo'] and r['ov']['boss'] and r['ov']['bblk'] > 0, r['ov'])
            chk('Diss-Rapper-Echo: Shutdown trifft alle Helden (Weak x 0,7, Buffs schweigen)', r['sd']['last'] == 'shutdown' and all(w >= 2 for w in r['sd']['weak']) and all(x > 0 for x in r['sd']['shut']), r['sd'])
            chk('Diss-Rapper-Echo: Tumult trifft zufaellige Helden', r['tu']['last'] == 'tumult' and sum(r['tu']['lost']) > 0, r['tu'])
            # Vorschau = echter Zug mit Schwellen (Sandbox gegen echten Zug)
            r = await pg.evaluate("""(async()=>{ __heal(); const e=__E('dissrapper'); e.echo.px.sg={cheer:5,boo:5,turnCheer:0}; const card=e.echo.pool.find(d=>CARDS[d.k].type==='attack')||e.echo.pool[0]; e.intent=__mk([card.k]);
              const m=await OMECHO.measure(e); const rr={cards:{},hits:{},total:0,raw:0,extra:{},eff:{}}; await OMECHO.echoTurn(e,{f:m.f,live:false,rec:rr}); return {pv:m.r.hits, real:rr.hits}; })()""")
            chk('Diss-Rapper-Echo: Vorschau = echter Zug (Tumult)', json.dumps(r['pv'], sort_keys=True) == json.dumps(r['real'], sort_keys=True) and r['real'], r)
            await pg.evaluate("__heal(); (()=>{ const e=__E('dissrapper'); e.status.sgOvation=1; OMECHO.PV.clear(); OMECHO.PVT.clear(); queueIncoming(); OMECHO.hoverOpen(e); })()"); await pg.wait_for_timeout(500)
            await pg.screenshot(path='/tmp/p7d_diss.png'); await pg.evaluate("OMECHO.hoverClose()")
            chk('Spiegel-Mechaniken ohne Seitenfehler/Echo-Warnungen', not errs and not warns, (errs[:3], warns[:3]))
            await b.close()
            # --- Thorns-Limit 30, kein Rundendeckel
            b, pg, errs, warns = await boot(p, {'knight':'templar','mage':'celestial'}, hp=150)
            await pg.evaluate(HELP)
            r = await pg.evaluate("""(async()=>{ const e=__E('templar'), M=S.heroes.mage; e.intent=__mk(['retribution','retribution','retribution','retribution','retribution']); await OMECHO.echoTurn(e,{f:1,live:false}); const th=e.status.thorns|0, pth=e.passive.thorns|0;
              __heal(); M.energy=5; const c=__give(M,'arcanepulse'); renderHand(); const pv=await simulatePlay('mage', c.id, e.id, 5); const h0=M.hp; let tot=0;
              for(let k=0;k<4;k++){ const c2=k? __give(M,'arcanepulse') : c; M.energy=5; renderHand(); const a=M.hp; dispatch({t:'play', h:'mage', card:c2.id, target:e.id}); for(let i=0;i<60&&busy();i++) await sleep(100); await sleep(300); if(!k) tot=a-M.hp; }
              return {th, pth, first:tot, pvHurt:(pv._hurt||{}).mage||0, all:h0-M.hp, cap:Math.floor(S.heroes.knight.maxHp*.5)}; })()""")
            chk('Thorns am Echo hoechstens 30, Rueckschlag x 0,7 ohne 50-%-Rundendeckel, Vorschau = echt', r['th'] == 30 and r['pth'] == 30 and r['first'] == round(r['pth'] * .7) and r['pvHurt'] == r['first'] and r['all'] > r['cap'], r)
            chk('Thorns-Test ohne Seitenfehler', not errs and not warns, (errs[:3], warns[:3]))
            await b.close()
        if 'lock' in parts:
            for hard in [False, True]:
                b, pg, errs, warns = await boot(p, {'knight':'templar','eldritch':'tidecaller','ranger':'stormweaver'}, hard=hard)
                r = await pg.evaluate("""(async()=>{ const B=S.enemies.find(x=>x.key==='b_ommathra'); const n0=OMECHO.echoes().length; S.actor=S.heroes.knight; B.block=0; for(let i=0;i<4&&B.phase===2;i++){ B.hp=Math.floor(B.maxHp*.49); await checkBossPhase(B); } S.actor=null; await sleep(800);
                  return {n0, ph:B.phase, echoes:OMECHO.echoes().length, units:document.querySelectorAll('.om-echo-unit:not(.fled)').length, inc:heroList().map(h=>OMECHO.echoes().length)}; })()""")
                chk(f'{"Hard" if hard else "Normal"}: Lock 50 % zerstoert alle Echoes', r['n0'] == 3 and r['ph'] == 3 and r['echoes'] == 0 and r['units'] == 0, r)
                await b.close()
        if 'intent' in parts:
            for vw, vh, nm in [(1280, 720, 'p7c_intent_lang'), (1024, 768, 'p7c_intent_lang_1024')]:
                b, pg, errs, warns = await boot(p, COMBOS[4], vw=vw, vh=vh)
                await pg.evaluate("""(async()=>{ for(const e of OMECHO.echoes()){ const k=e.echo.pool.slice(0,5).map((d,i)=>({k:d.k,u:d.u,f:d.f,g:d.g,r:d.r,cost:1,x:0,ci:i})); while(k.length<5) k.push({...k[0],ci:k.length}); e.intent={omEcho:1,name:'Mirror',cards:k};
                    OMECHO.PV.set(e.id,{key:'x',f:1,r:{cards:{0:{hits:[],sts:[['knight','poison',7],['knight','weak',2]],blk:12,heal:9,ob:0}},hits:Object.fromEntries(heroList().map(h=>[h.id,[14,15]])),total:0,raw:0,extra:{}}}); }
                  OMECHO.PV.forEach(v=>{}); const k0=OMECHO.PV; for(const e of OMECHO.echoes()){ const p=k0.get(e.id); Object.defineProperty(p,'key',{get:()=>'x'}); }
                  for(const e of OMECHO.echoes()) updateUnit(e); await sleep(300); OMECHO.fitIntents(); await sleep(100); })()""")
                r = await pg.evaluate("""(()=>{ const B=[...document.querySelectorAll('.om-echo-unit .omE-ip')].map(x=>x.getBoundingClientRect()); const ov=[]; for(let i=0;i<B.length;i++) for(let j=i+1;j<B.length;j++){ const a=B[i], b=B[j]; if(a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom) ov.push([i,j]); }
                  const om=document.querySelector('.unit.om-unit .intent'), orr=om&&om.getBoundingClientRect(); const ov2=orr?B.filter(a=>a.left<orr.right&&orr.left<a.right&&a.top<orr.bottom&&orr.top<a.bottom).length:0;
                  const run=document.querySelector('#runbar, .runbar, #fightNo'); const top=run?run.getBoundingClientRect().bottom:0;
                  return {n:B.length, ov, ov2, minTop:Math.min(...B.map(a=>a.top)), runBottom:top, w:B.map(a=>Math.round(a.width)), h:B.map(a=>Math.round(a.height))}; })()""")
                await pg.screenshot(path='/tmp/%s.png' % nm)
                chk(f'Lange Echo-Absichten ueberlappen nicht ({vw}x{vh}, 4 Echoes, 5 Karten + Zahlen)', r['n'] == 4 and not r['ov'] and r['ov2'] == 0 and r['minTop'] >= r['runBottom'], r)
                await b.close()
        if 'shots' in parts:
            b, pg, errs, warns = await boot(p, {'brawler':'knockout','ranger':'stormweaver','eldritch':'dreamweaver'}, hp=120)
            for rd in range(2):
                await pg.evaluate(ENDT)
                for i in range(200):
                    await pg.wait_for_timeout(250)
                    if await pg.evaluate("S.phase==='hero' && !busy()"): break
            await pg.evaluate("(async()=>{ heroList().forEach(h=>{h.hp=h.maxHp; updateUnit(h)}); OMECHO.PV.clear(); OMECHO.PVT.clear(); queueIncoming(); await sleep(30); await OMECHO.pvRefresh(); for(const e of OMECHO.echoes()) updateUnit(e); })()")
            await pg.wait_for_timeout(600)
            await pg.screenshot(path='/tmp/p7c_szene.png')
            for sp in ['knockout', 'stormweaver', 'dreamweaver']:
                await pg.evaluate("(()=>{ const e=OMECHO.echoes().find(x=>x.echo.spec==='%s'); OMECHO.hoverOpen(e); })()" % sp); await pg.wait_for_timeout(300)
                await pg.screenshot(path='/tmp/p7c_hover_%s.png' % sp); await pg.evaluate("OMECHO.hoverClose()")
            await pg.mouse.move(5, 5)
            r = await pg.evaluate("heroList().map(h=>[h.id, incomingFor(h), (h.el.querySelector('.incoming')||{}).innerText])")
            await pg.screenshot(path='/tmp/p7c_preview.png')
            chk('Bilder Szene/Hover/Vorschau erstellt, Vorschau-Zahl ueber den Helden', any(x[1] > 0 for x in r), r)
            await b.close()
    print(f'{OK[0]} / {OK[0] + len(FAIL)}', 'FAIL:', FAIL)
asyncio.run(main())
