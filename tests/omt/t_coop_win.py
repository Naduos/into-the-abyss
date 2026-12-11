import sys; sys.path.insert(0,'/home/claude/dev/tests/omt')
from lib import *
E_ = "S.enemies.find(x=>x.key==='b_ommathra')"
PEER, PEERN = {}, {}
async def main():
  async with async_playwright() as p:
    br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); errs=[]; pages={}
    async def mk(ctx, name):
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(name + ': ' + str(e)[:300]))
        pg.on('console', lambda m: errs.append(name + ' C: ' + m.text[:200]) if m.type == 'error' and 'ERR_FAILED' not in m.text and 'Failed to load' not in m.text else None)
        async def relay(m):
            for n, o in list(pages.items()):
                if n != name and not o.is_closed(): asyncio.ensure_future(o.evaluate("m=>window.__recv(m)", json.loads(m)))
        await pg.expose_function('relay', relay)
        PEERN[name] = PEERN.get(name, 0) + 1; pid = name if name == 'host' else f'{name}-{PEERN[name]}'; PEER[name] = pid   # Mock wie PeerJS: jede Verbindung eigene Peer-ID
        await pg.add_init_script(INIT + f"window.__peer='{pid}'; localStorage.setItem('abyssFin','1'); if(!localStorage.getItem('abyssMe')) localStorage.setItem('abyssMe','{name.lower()}0001');")   # feste Spieler-ID wie im echten (dauerhaften) Speicher
        await pg.route('**/unpkg.com/**', lambda r: r.abort())
        await pg.goto('file://' + GAME); await pg.wait_for_timeout(1500); pages[name] = pg; return pg
    ctx = await br.new_context(viewport={'width':1280,'height':720}); H = await mk(ctx, 'host')
    await H.evaluate("c3SlotUse(1); OPT.name='Anna'; OPT.speed=6; hostGame()"); await H.wait_for_timeout(1000)
    gctx = await br.new_context(viewport={'width':1280,'height':720}); G = await mk(gctx, 'Ben'); await G.evaluate("OPT.name='Ben'; OPT.speed=6")
    code = await H.evaluate('NET.code'); await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(4000)
    await H.evaluate("hostCommit({t:'start', tokens:lobbyData().tokens, seed:5, roles:{knight:'host',mage:'g1'}, party:['knight','mage'], mode:'coop', difficulty:'hard', specs:{knight:'templar',mage:'celestial'}, formation:['knight','mage']})")
    await H.wait_for_timeout(1500)
    both = lambda js: asyncio.gather(H.evaluate(js), G.evaluate(js))
    async def idle2():
        for pg in (H, G): await idle(pg)
    async def drive2(until, n=900):
        for i in range(n):
            for pg in (H, G):
                try: await pg.evaluate(STEP)
                except Exception: pass
            await H.wait_for_timeout(100)
            if await H.evaluate(until): return True
        return False
    await both("window.__vote=null")
    await drive2("S.phase==='map' && !busy()"); await idle2()
    await both("(()=>{ S.room=39; S.biome='citadel'; S.biomeIdx=3; S.biomeFor=30; heroList().forEach(h=>{ h.maxHp=9000; h.hp=9000; h.deck.forEach(c=>{ c.bonusDmg=300; }); }); })()")
    await H.evaluate("S.mapOpts=['boss']; C3SV.snapRoom=null; dispatch({t:'room', type:'boss', h:S.party.filter(mine)[0]})"); await H.wait_for_timeout(800)
    ok = await drive2("S.phase==='deeper' || S.phase==='lost'", 1200); await idle2(); await H.wait_for_timeout(1200)
    await both("window.__vote='go'"); ok2 = await drive2("S.phase==='finsanctum'", 300); await idle2(); await H.wait_for_timeout(1000)
    chk('[coop] Abstimmung -> Sanctum auf beiden', ok and ok2 and await H.evaluate("S.fin.st") == 'sanctum' and await G.evaluate("S.phase") == 'finsanctum', (ok, ok2))
    await both("heroList().forEach(h=>{ h.deck.forEach(c=>{ c.bonusDmg=0; }); h.maxHp=400; h.hp=400; })")
    await H.evaluate("dispatch({t:'finready', h:'knight'})"); await H.wait_for_timeout(500)
    chk('[coop] Ein Ready startet den Kampf nicht', await H.evaluate("S.phase") == 'finsanctum')
    await G.evaluate("dispatch({t:'finready', h:'mage'})")
    ok3 = await drive2("S.fin && S.fin.st==='boss'", 200)
    for k in range(200):
        if await H.evaluate("S.phase==='hero' && !busy()") and await G.evaluate("S.phase==='hero' && !busy()"): break
        await H.wait_for_timeout(150)
    chk('[coop] Alle Ready -> Endkampf, beide im Heldenzug', ok3 and await G.evaluate("S.phase") == 'hero', ok3)
    async def rejoin(tag):
        nonlocal G
        await G.close(); del pages['Ben']
        await H.evaluate("p=>window.__peers.forEach(f=>f({left:[{peer:p}], joined:[], updated:[], peers:[]}))", PEER['Ben'])   # Relay meldet das Trennen (wie PeerJS conn.close)
        await H.wait_for_timeout(2500)
        await H.evaluate("openMenu(); renderPlayersPage()"); await H.wait_for_timeout(300)
        if await H.query_selector('#mpOpen'): await H.click('#mpOpen'); await H.wait_for_timeout(800)
        G = await mk(gctx, 'Ben'); await G.evaluate("OPT.name='Ben'; OPT.speed=6")
        code = await H.evaluate("NET.code"); await G.evaluate(f"joinGame('{code}')"); await G.wait_for_timeout(8000)
        slot = await G.evaluate("NET.mySlot")
        await H.click(f'.mphero button[data-h="mage"][data-s="{slot}"]'); await H.wait_for_timeout(1500); await H.evaluate("closeMenu()")
        OWN['mage'] = G; await idle2(); await H.wait_for_timeout(1500)
        await shot(G, 'coop_guest_rejoin_' + tag)
    hashes = []
    async def same(tag):
        await idle2(); await H.wait_for_timeout(500)
        a, b = await H.evaluate("stateHash()"), await G.evaluate("stateHash()")
        s = lambda pg: pg.evaluate("JSON.stringify((()=>{const e=%s; return e?{hp:e.hp,ph:e.phase,b:e.block,R:e.mem&&e.mem.R,fix:e.mem&&e.mem.fix,it:e.intent&&e.intent.name,st:e.status,ech:S.enemies.filter(x=>/^b_echo/.test(x.key)).map(x=>[x.key,x.hp,x.block,x.dead?1:0,JSON.stringify(x.intent||null),JSON.stringify(x.status)])}:null})())" % E_)
        sa, sb = await s(H), await s(G)
        chk('[coop] stateHash gleich: %s' % tag, a == b and sa == sb, (a, b) if a != b else sa[:160]); return a == b
    await same('Kampfstart')
    OWN = {'knight': H, 'mage': G}
    async def cplay(hid, key, bonus=0):
        v = {'bonusDmg': int(bonus)}
        cid = await H.evaluate("(()=>{ const h=S.heroes['%s']; const c={...newCard('%s'), ...%s, gems:[]}; h.hand.push(c); h.energy=5; return c.id; })()" % (hid, key, json.dumps(v)))
        await G.evaluate("(()=>{ const h=S.heroes['%s']; const c={...newCard('%s'), ...%s, gems:[]}; c.id=%d; h.hand.push(c); h.energy=5; })()" % (hid, key, json.dumps(v), cid))
        await OWN[hid].evaluate("dispatch({t:'play', h:'%s', card:%d, target:%s.id})" % (hid, cid, E_)); await idle2(); await H.wait_for_timeout(300)
    async def cross(thr, hid):
        for k in range(8):
            cap = await H.evaluate("Math.floor(%s.maxHp*%d/100)" % (E_, thr)); hp = await H.evaluate("%s.hp" % E_)
            if hp <= cap: break
            await both("%s.block=0" % E_); mul = 6.5 if await H.evaluate("%s.phase" % E_) == 2 else 1.6   # Phase 2: Ommathra nimmt -75 % (Paket 7c)
            await cplay(hid, 'pholystrike', (hp - cap) * mul + 5)
        await idle2(); await H.wait_for_timeout(1500); await idle2()
    async def cround():
        r0 = await H.evaluate("S.round")
        await OWN['knight'].evaluate("dispatch({t:'end', h:'knight'})"); await OWN['mage'].evaluate("dispatch({t:'end', h:'mage'})")
        for k in range(600):
            await H.wait_for_timeout(100)
            if await H.evaluate("S.round") != r0 and await H.evaluate("S.phase==='hero' && !busy()") and await G.evaluate("S.phase==='hero' && !busy()"): break
        await idle2()
    m = await H.evaluate("%s.maxHp*.03" % E_)
    for h in ('knight', 'mage'):
        await both("%s.block=0" % E_); await cplay(h, 'pholystrike', m * 1.3)
    await same('Phase 1 nach Karten'); await cround(); await same('Phase 1 nach Boss-Zug')
    await cross(75, 'knight'); await same('Lock 75 / Phase 2 mit Lernen')
    R = json.loads(await H.evaluate("JSON.stringify(%s.mem.R)" % E_)); chk('[coop] Lock 75 hat beide Helden gelernt', all(R.get(h, {}) for h in ('knight','mage')), R)
    await cround(); await same('Phase 2 Boss-Zug')
    ne = await H.evaluate("S.enemies.filter(x=>/^b_echo/.test(x.key)&&!x.dead).length"); chk('[coop] Phase 2: Echoes da (Host)', ne >= 1, ne)
    chk('[coop] Phase 2: Echo-Anzahl Gast = Host', ne == await G.evaluate("S.enemies.filter(x=>/^b_echo/.test(x.key)&&!x.dead).length"))
    await shot(H, 'p12_coop_p2_host'); await shot(G, 'p12_coop_p2_guest')
    await rejoin('p2'); await same('Gast-Rejoin in Phase 2 (mit Echoes)')
    ne2 = await G.evaluate("S.enemies.filter(x=>/^b_echo/.test(x.key)&&!x.dead).length"); chk('[coop] Rejoin P2: Echoes auf Gast da', ne2 == ne, (ne, ne2))
    await shot(G, 'p12_coop_p2_guest_rejoined')
    await cround(); await same('Phase 2 Runde nach Rejoin (Echoes spielen)')
    await cround(); await same('Phase 2 zweite Runde nach Rejoin')
    await cross(50, 'mage'); await same('Lock 50 / Phase 3 (Kristalle)')
    n = await H.evaluate("S.enemies.filter(x=>x.key==='b_omshard'&&!x.dead).length"); chk('[coop] Phase 3: Kristalle auf beiden', n >= 1 and n == await G.evaluate("S.enemies.filter(x=>x.key==='b_omshard'&&!x.dead).length"), n)
    await cround(); await same('Phase 3 Runde')
    await rejoin('p3')
    await same('Gast-Rejoin in Phase 3')
    await cround(); await same('Phase 3 nach Rejoin')
    await cross(25, 'knight'); await same('Lock 25 / Phase 4')
    await H.evaluate("(()=>{const e=%s; e.hp=Math.floor(e.maxHp*.2);})()" % E_); await G.evaluate("(()=>{const e=%s; e.hp=Math.floor(e.maxHp*.2);})()" % E_)
    for rd in range(4):
        await both("heroList().forEach(h=>{h.hp=h.maxHp;h.block=0}); %s.block=0; %s.hp=Math.floor(%s.maxHp*.2)" % (E_, E_, E_))
        await cplay('knight', 'pholystrike', m * 1.0); await cplay('mage', 'pholystrike', m * 1.0)
        await cround(); await same('Phase 4 Runde %d (Fixation, Unraveling)' % (rd + 1))
    fx = await H.evaluate("JSON.stringify({R:%s.mem.R, unr:%s.status.omUnraveling})" % (E_, E_)); print('P4', fx)
    await rejoin('p4'); await same('Gast-Rejoin in Phase 4'); await cround(); await same('Phase 4 nach Rejoin')
    await shot(H, 'p12_coop_host_p4'); await shot(G, 'p12_coop_guest_p4')
    await both("%s.block=0" % E_)
    for k in range(6):
        if await H.evaluate("S.phase")=='won': break
        await cplay('knight', 'pholystrike', 6000); await H.wait_for_timeout(500)
        await both("%s.block=0" % E_)
        if await H.evaluate("S.phase")!='won' and await H.evaluate("S.phase==='hero' && !busy()"): await cplay('mage', 'pholystrike', 6000)
    for k in range(120):
        await H.wait_for_timeout(500)
        if await H.evaluate("S.phase")=='won' and await G.evaluate("S.phase")=='won': break
    pH, pG = await H.evaluate("S.phase"), await G.evaluate("S.phase"); chk('[coop hard] Sieg ueber Ommathra auf beiden Clients', pH=='won' and pG=='won', (pH,pG))
    await H.wait_for_timeout(9000)
    for nm, pg in (('host',H),('guest',G)):
        t = await pg.evaluate("document.body.innerText.replace(/\\s+/g,' ')"); chk('[coop hard] Recap %s: Victory + Ommathra defeated' % nm, 'VICTORY' in t.upper() and 'Ommathra is defeated' in t, t[t.upper().find('VICTORY'):][:140] if 'VICTORY' in t.upper() else t[:100])
        await shot(pg, 'p12_coop_hard_win_'+nm)
    chk('[coop hard] S.fin.st won beide', await H.evaluate("S.fin&&S.fin.st")=='won' and await G.evaluate("S.fin&&S.fin.st")=='won')
    chk('[coop] Hard: S.difficulty', await H.evaluate("S.difficulty")=='hard', await H.evaluate("S.difficulty"))
    chk('[coop] Keine JS-Fehler', not errs, errs[:4])
    open('/tmp/p12/coop_hard.log', 'w').write('\n'.join(LOG)); await br.close()
asyncio.run(main())
