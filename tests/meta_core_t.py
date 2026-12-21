import asyncio, json, os, sys
from playwright.async_api import async_playwright
# Metaprogression Phase A (20.12.): Speicher, Baum-Regeln, XP, Achievement-XP + rueckwirkend, Start-Aktion (Solo + 2-Spieler-Hash), Tutorial ohne meta.
# Aufruf: GAME=/pfad/kopie.html python3 tests/meta_core_t.py   (nie auf src/game.html)
GAME = os.environ.get('GAME', '/tmp/meta_t/g.html'); FAIL = []
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg)
    if not ok: FAIL.append(msg)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720}); errs = []
        async def mk():
            pg = await ctx.new_page(); pg.set_default_timeout(90000)
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
            await pg.goto('file://' + GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(3500); return pg
        A = await mk(); E = lambda js: A.evaluate(js)
        check(await E("Object.keys(META_TREE).length") == 71 and await E("META_EDGES.length") == 80, 'Baum: 71 Knoten, 80 Kanten')
        check(await E("META_ORDER.every(i => META_TXT[i].name && (META_TREE[i].kind==='start'||META_TREE[i].kind==='c'||META_TXT[i].desc))"), 'alle Knoten haben englische Texte')
        check(await E("['templar','barbarian','gladiator','elemental','druid','celestial','thief','assassin','plaguedoctor','deadeye','stormweaver','riftarch','knockout','drunkmaster','streetfighter','chainweaver','runebinder','soulforger','acolyte','dreamweaver','tidecaller','melody','dissrapper','popidol'].length")==24, 'dummy')
        miss = await E("(()=>{ const ids = Object.values(SPECS).flat().map(s => s.id).filter(i => !metaClassTxt(i)); return ids; })()")
        check(not miss, 'Klassentexte fuer jede Subklasse: fehlt ' + str(miss))
        # Speicher
        await E("localStorage.removeItem('abyssMeta'); META.d = null; metaLoad(); metaAddXp(10,'t'); metaFlush()")
        check(await E("(META.d = null, metaLoad().xp)") == 10 and json.loads(await E("localStorage.getItem('abyssMeta')"))['v'] == 1, 'Speichern/Laden')
        await E("localStorage.setItem('abyssMeta','{kaputt'); META.d=null; metaLoad()")
        check(await E("metaLoad().xp") == 0, 'kaputter Speicher -> leer')
        # Kurve
        check(await E("metaXpForLevel(25)") == 6200 and await E("metaLvlOf(6199)") == 24 and await E("metaLvlOf(6200)") == 25, "Kurve: Level 25 bei 6200 XP")
        late = await E("[metaXpForLevel(26)-metaXpForLevel(25), metaXpForLevel(27)-metaXpForLevel(26), metaXpStep(24)]")
        check(late[0] == 500 and late[1] == 520 and late[2] == 440, 'Kurve ab 25 flach: 500, 520 (' + str(late) + ')')
        c60 = await E("[metaXpForLevel(60) - metaXpForLevel(25), metaXpStep(80), metaXpStep(200), metaLvlOf(metaXpForLevel(61) - 1), metaLvlOf(metaXpForLevel(61))]")
        check(26000 < c60[0] < 27000 and c60[1] == 1200 and c60[2] == 1200 and c60[3:] == [60, 61], 'Level 60 bei ~32 700 XP gesamt, Deckel 1200 ' + str(c60))
        # Level 30: 25 Punkte
        await E("META.d.xp = metaXpForLevel(30); META.d.lvl = metaLvlOf(META.d.xp)")
        check(await E("metaLevel()") == 30 and await E("metaPoints()") == 25, 'Level 30 gibt weiter 25 Punkte')
        # Baum-Regeln
        await E("META.d.xp = metaXpForLevel(4); META.d.lvl = 4; META.d.alloc = {}")
        check(await E("metaPoints()") == 4, 'Level 4 = 4 Punkte')
        check(await E("!metaCanTake('barbarian','VH1') && metaCanTake('barbarian','V1')"), 'nur erreichbar ab Start')
        await E("metaTake('barbarian','V1'); metaTake('barbarian','VH1')")
        check(await E("metaCanTake('barbarian','VC')") and await E("metaSpent('barbarian')") == 2, 'VC erreichbar (VH1 gesetzt), 2 Punkte')
        await E("metaTake('barbarian','VC')"); check(await E("!metaCanTake('barbarian','VHN') && metaFree('barbarian')") == 0, 'keine freien Punkte -> nichts mehr nehmbar'); await E("metaDrop('barbarian','VC')")
        check(not await E("metaDrop('barbarian','V1')"), 'Drop V1 verboten (VH1 haengt daran)')
        check(await E("metaDrop('barbarian','VH1') && metaSpent('barbarian')") == 1, 'Drop VH1 ok')
        check(await E("metaSpent('thief')") == 0, 'andere Subklasse getrennt')
        await E("metaReset('barbarian')"); check(await E("metaSpent('barbarian')") == 0, 'Reset')
        check(await E("metaSanitize(['VH1']).length") == 0 and await E("metaSanitize(['V1','VH1','zzz']).length") == 2 and await E("metaSanitize(['V1','VH1']).length") == 2, 'Sanitize: unverbunden/unbekannt -> leer')
        # XP Sieg/Niederlage
        check(await E("[metaRunXp(true,7500), metaRunXp(false,7500), metaRunXp(true,0)]") == [100, 50, 0], 'XP: Sieg voll, Niederlage halbiert')
        await E("META.d.xp=0; META.d.lvl=0; META.d.alloc={}; META.d.ach={}; META.d.retro=true; ACH.d.got={}")
        await E("dispatch({t:'start', seed:5, roles:{knight:'host'}, party:['knight'], specs:{knight:'barbarian'}, mode:'solo', meta:{knight:['V1','VH1']}})"); await A.wait_for_timeout(500)
        check(await E("JSON.stringify(S.meta)") == '{"knight":["V1","VH1"]}' and await E("metaHas(S.heroes.knight,'V1')"), 'Start-Aktion setzt S.meta')
        await E("S.rs.fl=[[1,'n',3],[2,'n',3],[3,'n',3],[4,'n',3]]; S.rs.ol=[]; META.ended=null; S.room=40")
        sc = await E("rcScore(true)")
        g = await E("metaRunEnd(true)")
        check(g and g['gained'] == round(sc / 75) and g['xpBefore'] == 0 and g['xpAfter'] == g['gained'] and g['parts'][0]['why'] == 'run', f"XP Sieg {g and g['gained']} aus Score {sc}")
        await E("META.ended=null; META.d.xp=0; META.d.lvl=0")
        g2 = await E("metaRunEnd(false)"); sc2 = await E("rcScore(false)")
        check(g2 and g2['gained'] == max(1, round(sc2 / 75 * .5)) and any(x['why'] == 'defeat' for x in g2['parts']), f"XP Niederlage {g2 and g2['gained']} (halbiert), Score {sc2}")
        check(await E("metaRunEnd(true)") is None, 'XP nur einmal je Run')
        # Run-Ende-Pfad (End the Run = runWon): voller Wert
        await E("META.ended=null; META.d.xp=0; META.d.lvl=0; try{ runWon(); }catch(e){}"); await A.wait_for_timeout(800)
        check(await E("META.lastGain && META.lastGain.won && META.lastGain.gained") > 0 and await E("metaXp()") == await E("META.lastGain.gained"), 'runWon() (auch End the Run) vergibt volle XP')
        # Nutzer 20.12.: frueh beenden (vor Raum 40) = volle XP ohne Sieg-Bonus, voller Sieg mit Bonus
        for room, early in ((10, True), (40, False)):
            await E(f"META.ended=null; META.d.xp=0; META.d.lvl=0; S.room={room}; try{{ metaRunEnd(true); }}catch(e){{}}")
            want = await E(f"Math.round(rcScore({'false' if early else 'true'}) / META_XP_DIV)")
            check(await E('metaXp()') == want, f'Raum {room}: {"frueh beendet ohne" if early else "voller Sieg mit"} Sieg-Bonus ({want} XP)')
        # Achievement-XP
        await E("META.d.xp=0; META.d.lvl=0; META.d.ach={}; ACH.d.got={}; achUnlock('gen_runwin')")
        x1 = await E("metaXp()"); await E("achUnlock('gen_runwin')")
        check(x1 == await E("metaAchXpOf(achDef('gen_runwin'))") and x1 > 0 and await E("metaXp()") == x1, f'Achievement-XP genau einmal ({x1})')
        tiers = await E("[...new Set(ACH_DEFS.filter(d=>!d.noXp).map(metaAchTier))].sort()")
        check(tiers == [1, 2, 3], 'Schwierigkeitsstufen 1/2/3 vorhanden ' + str(tiers))
        # Level-Achievements ohne XP
        await E("META.d.xp=metaXpForLevel(5); META.d.lvl=5; ACH.d.got={}; META.d.ach={}; metaLevelAch()")
        check(await E("achGot('meta_lvl5') && !achGot('meta_lvl15') && metaXp()") == await E("metaXpForLevel(5)"), 'Level 5: Achievement, keine XP daraus')
        await E("metaAddXp(metaXpForLevel(15)-metaXp(),'x')"); check(await E("achGot('meta_lvl15') && !achGot('meta_lvl25')"), 'Level 15')
        await E("metaAddXp(metaXpForLevel(25)-metaXp(),'x')"); check(await E("achGot('meta_lvl25')") and await E("metaXp()") == await E("metaXpForLevel(25)"), 'Level 25 (Abyss-Touched), keine Zusatz-XP')
        # Rueckwirkend
        await E("META.d.xp=0; META.d.lvl=0; META.d.ach={}; META.d.retro=false; ACH.d.got={gen_runwin:1, gen_firstwin:1, meta_lvl5:1}")
        r1 = await E("metaRetro()"); r2 = await E("metaRetro()")
        want = await E("metaAchXpOf(achDef('gen_runwin')) + metaAchXpOf(achDef('gen_firstwin'))")
        check(r1 == want and r2 == 0 and await E("metaXp()") == want, f'rueckwirkend genau einmal ({r1}), noXp-Achievement zaehlt nicht')
        # Koop: 2 Seiten, gleiche Start-Aktion, Hash gleich; Gast-Talente per Claim
        await E("NET.metaSel=null; NET.assign={knight:'host', mage:'g1'}; metaClaim('g1',{hero:'mage', spec:'celestial', meta:['V1','VB1','VBN']})")
        await E("META.d.alloc = {barbarian:['V1','VH1']}")
        act = await E("(()=>{ const party=['knight','mage'], specs={knight:'barbarian', mage:'celestial'}; return {t:'start', seed:11, roles:{knight:'host', mage:'g1'}, party, specs, mode:'coop', meta:metaStartData(party, specs, id=>NET.assign[id], metaHostMine)}; })()")
        check(act['meta'] == {'knight':['V1','VH1'], 'mage':['V1','VB1','VBN']}, 'Koop-Start-Aktion traegt Host- und Gast-Talente ' + json.dumps(act['meta']))
        bad = await E("metaClaim('g1',{hero:'mage', spec:'celestial', meta:['VH1']}), metaStartData(['mage'],{mage:'celestial'},()=>'g1',metaHostMine)")
        check(bad == {}, 'Gast-Claim mit unverbundenen Knoten wird verworfen')
        B = await mk(); hs = []
        for pg in (A, B):
            await pg.evaluate("OPT.speed=3; OPT.name='x'"); await pg.evaluate("a => dispatch(a)", act); await pg.wait_for_timeout(1500)
            hs.append([await pg.evaluate("stateHash()"), await pg.evaluate("JSON.stringify(S.meta)")])
        check(hs[0] == hs[1] and '"mage"' in hs[0][1], 'Koop: Hash und S.meta gleich auf beiden Seiten ' + str(hs[0][0]))
        # Tutorial ohne meta
        await B.close(); B = await mk(); await B.evaluate("metaLoad().alloc = {barbarian:['V1','VH1']}")
        await B.evaluate("dispatch({t:'start', seed:20261219, roles:{knight:'host'}, party:['knight'], specs:{knight:'barbarian'}, mode:'solo', difficulty:'normal', diffMods:[]})"); await B.wait_for_timeout(500)
        print(await B.evaluate("JSON.stringify(S.meta)+S.runActive+JSON.stringify(S.party)")); check(await B.evaluate("JSON.stringify(S.meta)") == '{}', 'Start ohne meta (Tutorial) -> S.meta leer')
        check(await B.evaluate("typeof tutStart==='function' && /dispatch\\(\\{t:'start'[^)]*\\)/.test(tutStart.toString()) && !/meta/.test(tutStart.toString())"), 'tutStart enthaelt kein meta')
        check(not errs, 'keine Seitenfehler ' + str(errs[:3]))
        await b.close()
        # Neulade-Zyklen (21.12.): Meta- und Achievement-Speicher ueberleben Neuladen, auch ohne metaFlush (pagehide) und nach Run-Ende.
        # Ueber http, nicht file://: Chromium liefert nach reload() einer file://-Seite gelegentlich (~10-60 %) einen veralteten
        # localStorage-Stand, schon vor dem ersten Spielskript und auch fuer Schluessel, die das Spiel nie anfasst -> Browser-Artefakt.
        # Ueber http: 0/40. Die exe laedt die Seite ueber res:// (WebView), nicht file://.
        import http.server, threading, functools
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(type('Q', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=os.path.dirname(os.path.abspath(GAME))))
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        URL = 'http://127.0.0.1:%d/%s' % (srv.server_address[1], os.path.basename(GAME))
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        rc = await b.new_context(viewport={'width':1280,'height':720}); R = await rc.new_page(); R.set_default_timeout(90000)
        await R.route(lambda u: not u.startswith('http://127.0.0.1') and not u.startswith('data:'), lambda r: r.abort())
        await R.add_init_script("if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],tutAsked:true,tutDone:true}));")
        await R.goto(URL, wait_until='domcontentloaded'); await R.wait_for_timeout(2500)
        await R.evaluate("(()=>{ const d = metaLoad(); d.retro = true; d.xp = 0; d.alloc = {}; metaFlush(); })()")
        bad = []; N = int(os.environ.get('RELOADS', '30'))
        for i in range(N):
            flush = i % 2 == 0; runEnd = i % 10 == 9
            exp = await R.evaluate("""([i, flush, runEnd]) => { const d = metaLoad(); d.xp += 3; d.alloc = {druid:['V1'], tst:['c' + i]};
                const a = achLoad(); a.prog = a.prog || {}; a.prog.__rl = i;
                if(runEnd){ dispatch({t:'start', seed:777 + i, roles:{knight:'host'}, party:['knight'], specs:{knight:'templar'}, mode:'solo', difficulty:'normal', diffMods:[]}); metaRunEnd(false); }
                metaSave(); achSave(); if(flush){ metaFlush(); achFlush(); }
                return {xp:d.xp, runs:d.runs | 0, al:d.alloc.tst.join()}; }""", [i, flush, runEnd])
            await R.reload(wait_until='domcontentloaded'); await R.wait_for_timeout(1500)
            got = await R.evaluate("(() => { const d = metaLoad(), a = achLoad(); return {xp:d.xp, runs:d.runs | 0, al:(d.alloc.tst || []).join(), rl:(a.prog || {}).__rl}; })()")
            if got['xp'] < exp['xp'] or got['runs'] != exp['runs'] or got['al'] != exp['al'] or got['rl'] != i: bad.append((i, flush, runEnd, exp, got))
        check(not bad and exp['runs'] >= N // 10, 'Neuladen %dx (mit/ohne metaFlush, Run-Ende): Meta + Achievements bleiben, runs=%d %s' % (N, exp['runs'], bad[:3]))
        await b.close(); srv.shutdown()
    print('FAILED %d' % len(FAIL) if FAIL else 'ALL OK'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
