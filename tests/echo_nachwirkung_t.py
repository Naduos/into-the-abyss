"""Nachwirkungen der Ommathra-Echos: Jede Karte aller Subklassen (normal und Foil+Upgrade) wird von einem Echo gespielt. Danach darf sich an der echten Partie nur das geaendert haben,
was ein Gegner anrichten darf (Schaden, Debuffs), und in der naechsten Runde darf die Gruppe durch die Karte nicht mehr HP, Block, Energie, Diener oder Karten haben als ohne sie.
Dazu gezielt: Phase Barrier (auch mit Mending-Rune) wirkt in der Folgerunde aufs Echo, Vorschau = echt, totes Echo wirkt nicht nach, Counter Punch des Knockout-Echos endet, Speicherstand nimmt die Nachwirkung mit, Vorschau und Hover hinterlassen nichts.
usage: GAME=/tmp/x/g.html python3 tests/echo_nachwirkung_t.py [ziel] [koop] [0 1 .. 8]   (ziel = gezielte Faelle, koop = Host und Gast, Zahl = Kartenlauf einer Heldengruppe; ohne Angabe alles, Laufzeit je Gruppe 3-10 min)"""
import asyncio, json, os, re, subprocess, sys
from playwright.async_api import async_playwright
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'p7c_echo_t.py')).read().split('async def round_cmp')[0]
ARGS = sys.argv[1:] or ['ziel', 'koop'] + [str(i) for i in range(9)]; exec(SRC.replace("sys.argv[1:]", "[]"))   # COMBOS, boot (ohne Netz), chk
JS = r"""window.EN = (() => {
  const isN = v => typeof Node !== 'undefined' && v instanceof Node;
  function cl(v, m){ if(v === null || typeof v !== 'object' || isN(v)) return v; if(m.has(v)) return m.get(v);
    if(Array.isArray(v)){ const a = []; m.set(v, a); for(let i = 0; i < v.length; i++) a[i] = cl(v[i], m); return a; }
    if(v instanceof Map){ const n = new Map(); m.set(v, n); v.forEach((x, k) => n.set(k, cl(x, m))); return n; }
    if(v instanceof Set){ const n = new Set(); m.set(v, n); v.forEach(x => n.add(cl(x, m))); return n; }
    const p = Object.getPrototypeOf(v); if(p !== Object.prototype && p !== null) return v;
    const o = {}; m.set(v, o); for(const k of Object.keys(v)) o[k] = cl(v[k], m); return o; }
  const J = v => JSON.stringify(v, (k, x) => k === 'el' || k[0] === '_' || isN(x) ? undefined : x instanceof Map || x instanceof Set ? [...x] : k && x && typeof x === 'object' && x.status && 'hp' in x && 'id' in x ? '@' + x.id : x);
  let base, bs, bu;
  const load = () => { const n = cl(base, new Map()); for(const k of Object.keys(S)) delete S[k]; Object.assign(S, n); _seed = bs; uid = bu; };
  /* Stand mit Spuren der echten Gruppe, die ein Echo nie anfassen darf */
  function prep(){ const H = heroList(), h = H[0], g = H[H.length - 1], q = h.hand.concat(h.draw), w = g.hand.concat(g.draw);
    H.forEach(x => { x.maxHp = 2000; x.hp = 800; x.block = 0; x.status = x.spec === 'tidecaller' ? {depth:3} : {}; x.energy = 3; x.turnDone = true; });
    S.enemies.forEach(e => { e.intentDone = true; e.block = 0; if(e.echo){ e.maxHp = 400; e.hp = 150; } else { e.maxHp = 5000; e.hp = 3500; } });
    S.sb = {seq:1, edges:{E1:{id:'E1', a:q[0].id, b:w[0].id, by:h.id, src:'auto', pct:50, add:0, state:'open', res:[]}}, manual:{}, essence:{[h.id]:3}, done:0}; h.status.cwEssence = 3;
    S.rbImp = {[q[0].id]:{amp:null, mod:null}}; S.sgSpot = [g.id]; S.nmCount = 2; S.gmWdUsed = 1; S.pendingFx = [{round:S.round + 1, kind:'heal', n:6, h:h.id}]; S.playOpt = 'plunder'; S.sfSeq = 4;
    base = cl({...S}, new Map()); bs = _seed; bu = uid; }
  /* was ein Echo an der echten Partie aendern darf */
  const OKS = /^(history|histStack|stats|rs|omEB|omRB|m2lh|dbSeq|c3depth|_\w+)$/, OKH = /^(sg|hp|block|status|dead|_\w+|kxLost|m2dbs|m2dot|m2scT|gmLow|koDmgBy|koHpLost|dbBy|dbSeq|dbTaintN|dmTaunt|tauntBy|tauntGlobal|c3duel|c3traps|sentence|mindStun|frozen|freezeCD|ccImmune|nmCount|c3pc|c3sig\w+|deMarkBy|fury|c3oath\w*)$/;
  const GUT = ['cwEssence', 'c3life', 'c3grove', 'dmparty', 'sgShare', 'sgSpotlight', 'sgBlindOn', 'sgRequiemOn', 'rbPrime', 'strength', 'guard', 'thorns', 'c3sealed'];
  const field = () => { const o = {}; for(const k of Object.keys(S)) if(k !== 'heroes' && k !== 'enemies' && !OKS.test(k)) o['S.' + k] = J(S[k]);
    for(const h of heroList()){ for(const k of Object.keys(h)) if(k !== 'el' && !OKH.test(k)) o[h.id + '.' + k] = J(h[k]); for(const k of GUT) if(h.status[k]) o[h.id + '.status.' + k] = J(h.status[k]); } return o; };
  const diff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => (a[k] ?? 'null') !== (b[k] ?? 'null')).map(k => k + ': ' + String(a[k]).slice(0, 90) + ' -> ' + String(b[k]).slice(0, 90));
  const val = () => ({h:heroList().map(h => ({id:h.id, hp:h.dead ? 0 : h.hp, block:h.block, energy:h.energy, sv:(h.servants || []).length, hand:h.hand.length, gold:h.gold, ...Object.fromEntries(GUT.map(k => [k, h.status[k] | 0]))}))});
  async function fast(fn){ const ff = FASTFWD, sl = window.SIM_LITE; FASTFWD = true; window.SIM_LITE = true; try { return await fn(); } finally { FASTFWD = ff; window.SIM_LITE = sl; } }
  const mk = L => ({omEcho:1, name:'Mirror', cards:L.map((c, i) => ({k:c.k, u:c.u | 0, f:c.f | 0, g:c.g || [], r:c.r || null, cost:3, x:0, ci:i}))});
  const turn = async (e, L, o = {}) => { e.intent = mk(L); e.intentDone = false; await OMECHO.echoTurn(e, {f:1, live:false, ...o}); e.intentDone = true; };
  /* eine Karte: Echo-Zug, dann Gegnerphase ohne weitere Angriffe und neue Runde */
  async function karte(id, L){ load(); return fast(async () => { const e = S.enemies.find(x => x.id === id), a = field(); await turn(e, L); const d = diff(a, field()), tot = heroList().some(h => h.dead);
      S.enemies.forEach(x => { x.intentDone = true; x.block = 0; }); heroList().forEach(h => { h.dead = false; h.hp = 800; h.block = 0; for(const k of ['poison', 'burn', 'bleed', 'taunted']) delete h.status[k]; });
      await enemyTurn(); return {d, tot, v:val()}; }).finally(load); }
  return {prep, load, karte, turn, fast, J, cl, val, mk}; })();"""
KOOP = '''        await H.evaluate("""(()=>{ const e=OMECHO.echoes().find(x=>x.echo.spec==='rift'); e.hp=60; heroList().forEach(h=>{ h.maxHp=900; h.hp=600; }); e.echo.pool=[0,1,2].map(i=>({k:'ra_phasebarrier',u:0,f:0,g:[],r:i?{id:9100+i,rune:true,type:'rn_mend',tier:3}:null,uid:'ranger:x'+i}));
          e.echo.gone=[]; e.echo.pile=[]; e.echo.pr=-1; e.intentDone=true; rollIntent(e); e.echo.sw={...(e.echo.sw||{}), pendingFx:[{round:S.round, kind:'heal', n:9, h:'ranger'}]}; queueIncoming(); })()""")
'''
async def karten(p, i):
    b, pg, errs, warns = await boot(p, COMBOS[i], hp=200); await pg.evaluate(JS); await pg.evaluate('EN.prep()'); bad = {}; n = 0
    for eid, sp in await pg.evaluate("OMECHO.echoes().map(e=>[e.id,e.echo.spec])"):
        leer = await pg.evaluate("i=>EN.karte(i,[])", eid); assert leer['d'] == [], leer['d']
        L = await pg.evaluate("sp=>{ const e=OMECHO.echoes().find(x=>x.echo.spec===sp), c=e.echo.px.key||e.echo.hid; return Object.keys(CARDS).filter(k=>{ const d=CARDS[k]; return (d.spec===sp || (!d.spec && !d.noPool && (d.char===e.echo.hid||d.char===c))) && !d.curse && !d.status && d.type!=='curse' && d.type!=='status' && !d.unplayable; }); }", sp)
        RU = await pg.evaluate("sp=>sp==='rift'&&typeof rfNewRune==='function'?Object.keys(RUNE_TYPES).filter(t=>t.startsWith('rn_')).map(t=>rfNewRune(t)):[]", sp) if sp == 'rift' else []
        for j in range(0, len(L), 8):
            r = await pg.evaluate("async([id,L,RU])=>{ const o=[]; for(const k of L) for(const [v,r] of [[0,null],[1,null],...RU.filter(r=>rfFits({key:k,gems:[]},r.type)).map(r=>[0,r])]) o.push([k+(v?' F+U':'')+(r?' '+(r.type||r.k||'Rune'):''), await EN.karte(id,[{k,u:v,f:v,r}])]); return o; }", [eid, L[j:j + 8], RU])
            for k, x in r:
                n += 1; m = list(x['d'])
                if x['tot']: m = [q for q in m if 'S.sb' not in q and 'cwEssence' not in q]   # gefallener Held: seine Soulbinds reissen zu Recht
                for q in leer['v']['h'][0]:   # Summe der Gruppe: eigene Passiven (Soulforger) duerfen sich ein anderes Ziel suchen
                    if q != 'id' and (A := sum(h[q] for h in x['v']['h'])) > (C := sum(h[q] for h in leer['v']['h'])): m.append(f'Folgerunde Gruppe {q}: {C} -> {A}')
                if m: bad[k] = m
    chk(f"Gruppe {i} {'/'.join(COMBOS[i].values())}: {n} Ausspiele, echte Partie unberuehrt", not bad, f"{len(bad)} Karten: " + ' || '.join(k + ' => ' + '; '.join(v)[:170] for k, v in bad.items()))
    if bad and os.environ.get('OUT'): json.dump(bad, open(os.environ['OUT'] + str(i) + '.json', 'w'), indent=0)
    chk(f'Gruppe {i}: keine Fehler', not errs and not warns, (errs[:3], warns[:3])); await b.close()
async def ziel(p):
    b, pg, errs, warns = await boot(p, {'ranger': 'rift', 'eldritch': 'tidecaller', 'brawler': 'knockout'}, hp=200); await pg.evaluate(JS); await pg.evaluate('EN.prep()')
    pb = """async([rune,tot,sp])=>{ EN.load(); const o=await EN.fast(async()=>{ const id=OMECHO.echoes().find(x=>x.echo.spec==='rift').id, E=()=>S.enemies.find(x=>x.id===id), h=S.heroes.ranger; S.pendingFx=[];
        await EN.turn(E(),[{k:'ra_phasebarrier',r:rune?rfNewRune(rune):null}]); if(tot) killEnemy(E());
        if(sp){ const x=c3SnapEnc(S); const ms=x.miss.filter(m=>m.includes('S.enemies')); if(ms.length) return {miss:ms}; const n=c3SnapDec(JSON.parse(JSON.stringify(x.data))); const el=heroList().concat(S.enemies).map(u=>u.el); for(const k of Object.keys(S)) delete S[k]; Object.assign(S,n); heroList().concat(S.enemies).forEach((u,i)=>{ u.el=el[i]; }); }
        S.enemies.forEach(e=>{ e.block=0; e.intentDone=true; }); heroList().forEach(q=>{ q.block=0; q.hp=800; }); const e=E(), z0=[e.hp,e.block]; if(tot){ await enemyTurn(); return {h:[h.hp-800,h.block], e:[E()?E().hp-z0[0]:0,0]}; }
        S.round++; await runPendingFx(); const hr=S.heroes.ranger, held=[hr.hp-800,hr.block], frueh=[e.hp-z0[0],e.block]; e.intent=EN.mk([]); e.intentDone=false; const pv=await OMECHO.sandbox(id,{f:1}); await EN.turn(e,[]); const e1=[e.hp-z0[0],e.block]; await EN.turn(e,[]);
        const C=pv.cards[-1]||{}; return {held, frueh, echo:e1, nochmal:[e.hp-z0[0],e.block], pv:[C.heal|0,C.blk|0]}; }); EN.load(); return o; }"""
    for rune, soll in ((None, [0, 5]), ('rn_mend', None)):
        for sp in (0, 1):
            r = await pg.evaluate(pb, [rune, 0, sp]); print('Phase Barrier', rune, 'Speicherstand' if sp else '', r); e = r.get('echo', [0, 0])
            chk(f"Phase Barrier {rune or 'ohne Rune'}{' nach Laden' if sp else ''}: Folgerunde wirkt einmal aufs Echo, nie auf den Helden, Vorschau = echt", r.get('held') == [0, 0] and r['frueh'] == [0, 0] and (e == soll if soll else e[0] > 0 and e[1] == 0) and r['pv'] == e == r['nochmal'], r)
        r = await pg.evaluate(pb, [rune, 1, 0]); chk(f"Phase Barrier {rune or 'ohne Rune'}: totes Echo wirkt nicht nach", r['h'] == [0, 0] and r['e'][0] <= 0, r)
    r = await pg.evaluate("""async()=>{ EN.load(); const e=OMECHO.echoes().find(x=>x.echo.spec==='rift'); e.intent=EN.mk([{k:'ra_phasebarrier',r:rfNewRune('rn_mend')},{k:'ra_phasebarrier'}]); for(const x of OMECHO.echoes()) x.intentDone=false; e.echo.px.hand=[]; const Z=()=>[EN.J({...S,heroes:0,enemies:0}),...heroList().map(h=>EN.J({...h})),...S.enemies.map(x=>EN.J({...x})),_seed,uid].map(String), a=Z();
        OMECHO.PV.clear(); OMECHO.PVT.clear(); await OMECHO.pvRefresh(); const L=OMECHO.echoCards(e).length; for(const x of OMECHO.echoes()){ OMECHO.hoverOpen(x); OMECHO.hoverClose(); } await OMECHO.measure(e); const b=Z(); const d=a.map((x,i)=>{ if(x===b[i]) return ''; let j=0; while(x[j]===b[i][j]) j++; return i+': '+x.slice(Math.max(0,j-60),j+60)+' => '+b[i].slice(Math.max(0,j-60),j+60); }).filter(Boolean); EN.load(); return {L,d,pv:OMECHO.PV.size}; }""")
    chk('Vorschau und Hover hinterlassen nichts', r['L'] == 2 and not r['d'], r)
    r = await pg.evaluate("""async()=>{ const e=OMECHO.echoes().find(x=>x.echo.spec==='rift'), leer=await EN.karte(e.id,[]), bad=[]; let n=0; for(const t of Object.keys(GEM_TYPES)) for(const k of ['ra_glintarrow','ra_phasebarrier','ra_crystalbastion','ra_refraction']){ n++; const x=await EN.karte(e.id,[{k,g:[{id:9000+n,type:t,tier:t==='summongem'?5:6}]}]);
        const m=[...x.d]; x.v.h.forEach((a,i)=>{ for(const q in a) if(q!=='id' && a[q]>leer.v.h[i][q]) m.push(a.id+'.'+q); }); if(m.length) bad.push(k+' '+t+': '+m.join('; ').slice(0,160)); } return {n,bad}; }""")
    chk(f"{r['n']} Ausspiele mit Edelsteinen: echte Partie unberuehrt", r['n'] > 40 and not r['bad'], r)
    try: r = await asyncio.wait_for(pg.evaluate("async()=>{ EN.load(); const e=OMECHO.echoes().find(x=>x.echo.spec==='knockout'); e.status.fury=12; await EN.fast(()=>EN.turn(e,[])); const f=e.status.fury|0; EN.load(); return f; }"), 60)
    except asyncio.TimeoutError: r = 'haengt'
    chk('Counter Punch des Knockout-Echos: ein Schlag, Fury verbraucht, keine Endlosschleife', r == 0, r)
    if r == 'haengt': return
    chk('gezielt: keine Fehler', not errs and not warns, (errs[:3], warns[:3])); await b.close()
def koop():   # p7c_echo_coop_t.py mit Rift, Chainweaver und Tidecaller: Nachwirkung steht schon vor dem Beitritt aus, Zuschauen (Hover) nur beim Host; verglichen wird auch e.echo.sw
    q = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'p7c_echo_coop_t.py')).read(); n = q
    for a, c in (("['knight','ranger','eldritch']", "['soulbinder','ranger','eldritch']"), ("{'knight':'gladiator','ranger':'stormweaver','eldritch':'tidecaller'}", "{'soulbinder':'chainweaver','ranger':'rift','eldritch':'tidecaller'}"),
      ("':'+JSON.stringify(e.status))", "':'+JSON.stringify(e.status)+':'+e.hp+':'+Object.keys(e.echo.sw||{}).sort().map(k=>k+JSON.stringify(e.echo.sw[k])).join(',')).concat(heroList().map(h=>h.id+(h.status.cwEssence|0)))"),
      ("        if MIX:   #", KOOP + "        if MIX:   #"), ("        for rnd in range(3):\n", "        for rnd in range(3):\n            await H.evaluate('OMECHO.echoes().forEach(e=>OMECHO.echoCards(e))')\n")): assert a in n, a; n = n.replace(a, c, 1)
    r = subprocess.run([sys.executable, '-c', n], capture_output=True, text=True); t = r.stdout + r.stderr[-600:]; print(t[-900:]); chk('Koop: Host und Gast gleich, Nachwirkung geht beim Beitritt mit', 'OK   Koop 2 Clients' in t, t[-600:])
async def main():
    async with async_playwright() as p:
        for a in ARGS:
            if a == 'koop': koop()
            else: await (ziel(p) if a == 'ziel' else karten(p, int(a)))
    print('echo_nachwirkung', 'ok' if not FAIL else 'FEHLER', OK[0], 'bestanden,', len(FAIL), 'nicht'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
