import asyncio, json, os, sys
from playwright.async_api import async_playwright
# Metaprogression Phase B (20.12.): Wirkung jedes allgemeinen Knotens (ohne die 4 Klassenknoten) x alle 24 Subklassen, Vorher/Nachher-Messwerte, Koop-Hash.
# Aufruf: GAME=/pfad/kopie.html python3 tests/meta_nodes_t.py [bilderordner]   (nie auf src/game.html)
SEC = os.environ.get('SEC', 'ABCDEFG')
if 'cls' in SEC:   # Phase C (20.12.): Klassenknoten je Subklasse -> eigene Datei
    os.execv(sys.executable, [sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'meta_cls_t.py')] + sys.argv[1:])
GAME = os.environ.get('GAME', '/tmp/metafx/g.html'); OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/dev/bilder/meta'
os.makedirs(OUT, exist_ok=True); FAIL = []; STAT = {}
def check(ok, msg):
    print(('OK   ' if ok else 'FAIL ') + msg, flush=True)
    if not ok: FAIL.append(msg)
HP1 = ['V1','VH1','VH2','VH3','M2L','M2R','M4','M5','S1','S2L','S2R','S4','S5','JVMa','JVMb','JMFa','JFCb','JCSa','JCSb','JSVa','JSVb']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':1280,'height':720}); errs = []
        await ctx.add_init_script("try{ if(!localStorage.getItem('dc-tips')) localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true})); }catch(e){}")
        async def mk():
            pg = await ctx.new_page(); pg.set_default_timeout(120000)
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.route(lambda u: not u.startswith('file:') and not u.startswith('data:'), lambda r: r.abort())
            await pg.goto('file://' + GAME, wait_until='domcontentloaded'); await pg.wait_for_timeout(3500)
            await pg.evaluate("OPT.speed=3; OPT.name='x'; localStorage.removeItem('abyssMeta')"); return pg
        A = await mk(); E = lambda js: A.evaluate(js)
        specs = await E("Object.entries(SPECS).flatMap(([cls, L]) => L.map(s => [cls, s.id]))")
        check(len(specs) >= 24, f'{len(specs)} Subklassen')
        # Pfad (Knoten fuer Sanitize) zu einem Knoten: BFS vom Start
        await E("""window.pathTo = id => { const prev = {start:null}, q = ['start']; while(q.length){ const n = q.shift(); if(n === id) break; for(const m of META_TREE[n].adj) if(!(m in prev)){ prev[m] = n; q.push(m); } }
          const out = []; for(let n = id; n && n !== 'start'; n = prev[n]) out.push(n); return out.reverse(); };
          window.startRun1 = (cls, spec, nodes, seed) => { dispatch({t:'start', seed:seed || 777, roles:{[cls]:'host'}, party:[cls], specs:{[cls]:spec}, mode:'solo', difficulty:'normal', diffMods:[], meta:{[cls]:nodes}}); };""")
        general = await E("META_ORDER.filter(i => META_TREE[i].kind !== 'start' && META_TREE[i].kind !== 'c')")
        check(len(general) == 66, f'66 allgemeine Knoten ({len(general)})')
        paths_ok = await E("META_ORDER.filter(i => META_TREE[i].kind!=='start').every(i => metaSanitize(pathTo(i)).length === pathTo(i).length)")
        check(paths_ok, 'jeder Knoten ueber seinen Pfad gueltig (<= 25 Punkte)')
        # ---------- A: Run-Start-Werte, alle Subklassen x relevante Knoten ----------
        nA = 0
        for cls, spec in (specs if 'A' in SEC else []):
            await E(f"startRun1('{cls}','{spec}',[],777)"); await A.wait_for_timeout(120)
            base = await E(f"(()=>{{ const h=S.heroes['{cls}']; return {{hp:h.maxHp, gold:h.gold, rr:h.rerolls, up:h.deck.filter(c=>c.upgraded).length, n:h.deck.length}}; }})()")
            bc = await E(f"(()=>{{ const h=S.heroes['{cls}']; const o={{}}; for(const t of ['attack','block','skill']) o[t]=h.deck.filter(c=>cardD(c).type===t && canUpgrade(c)).length; return o; }})()")
            for node in HP1 + ['VHN', 'F1','F2L','F4','F5','JMFb','JFCa','C2L','C2R','C5','JSV','MM3','VBN','SM3']:
                nodes = await E(f"pathTo('{node}')"); await E(f"startRun1('{cls}','{spec}',{json.dumps(nodes)},777)"); await A.wait_for_timeout(60)
                m = await E(f"(()=>{{ const h=S.heroes['{cls}']; const t=c=>cardD(c).type; return {{hp:h.maxHp, cur:h.hp, gold:h.gold, rr:h.rerolls, n:h.deck.length, up:h.deck.filter(c=>c.upgraded).map(t), phase:S.phase}}; }})()")
                # erwartete Summen entlang des Pfades
                cnt = lambda nm: sum(1 for i in nodes if STAT['names'][i] == nm) if 'names' in STAT else 0
                if 'names' not in STAT: STAT['names'] = await E("Object.fromEntries(META_ORDER.map(i => [i, META_TREE[i].name]))")
                exp_hp = sum(1 for i in nodes if STAT['names'][i] == '+1 Max HP') + (4 if 'VHN' in nodes else 0) + (2 if 'JSV' in nodes else 0)
                exp_gold = sum(10 for i in nodes if STAT['names'][i] == '+10 Gold') + sum(5 for i in nodes if STAT['names'][i] == '+5 Gold')
                exp_rr = sum(1 for i in nodes if STAT['names'][i] == '+1 Reroll')
                ok = m['hp'] - base['hp'] == exp_hp and m['cur'] == m['hp'] and m['gold'] - base['gold'] == exp_gold and m['rr'] - base['rr'] == exp_rr
                t = {'MM3':'attack', 'VBN':'block', 'SM3':'skill'}.get(node)
                if t:
                    ups = [x for x in m['up']]; cands = bc[t]
                    ok = ok and (len(ups) == (1 if cands > 0 else 0)) and all(x == t for x in ups)
                if not ok: check(False, f'A {spec} {node}: {m} vs base {base} erwartet hp+{exp_hp} gold+{exp_gold} rr+{exp_rr}')
                nA += 1
        check(True, f'A: Start-Werte (Max HP, Gold, Rerolls, Upgrades) {nA} Faelle geprueft, Fehler oben falls vorhanden')
        # ---------- B: Karten-Werte (Sharpen/Bulwark/Soothe) und Executioner: alle Karten jeder Subklasse ----------
        cover = {'multi':0, 'aoe':0, 'single':0, 'blockAll':0, 'block1':0, 'healAll':0, 'heal1':0, 'exec_single':0, 'exec_multi':0, 'hot1':0, 'hotAll':0}
        bad = []
        for cls, spec in (specs if 'B' in SEC else []):
            await E(f"startRun1('{cls}','{spec}',[],777)"); await A.wait_for_timeout(100)
            res = await E(f"""(()=>{{ const h = S.heroes['{cls}'], out = {{bad:[], cov:{{}}}}, keys = cardPool(h.id, h.spec); const cs = keys.map(k => ({{id:uid++, key:k, gems:[]}})); h.deck.push(...cs);
              const cov = k => out.cov[k] = (out.cov[k]||0)+1; const dummy = hp => ({{hp, maxHp:20, status:{{}}, hero:false, block:0, id:'d'}});
              for(const c of cs){{ const d = cardD(c); S.meta = {{}}; const b = stats(c); S.meta = {{'{cls}':['MNL','VBN2','SN2','MN2']}}; const a = stats(c);
                const kk = () => ({{dmg:0,pct:0,ls:0,crit:false,dealt:0,killed:false,consumed:0,atk:true,dmgc:true,missing:0}});   // 21.12.: Warrior-Boni laufen ueber K.dmgc (alle Schadenskarten)
                if(d.type==='attack' && (b.dmg>0 || b.dmgMax>0)){{ const want = gemMulti(b) ? 1 : 2; if(a.dmg - b.dmg !== want) out.bad.push([c.key,'sharpen',b.dmg,a.dmg,want]); cov(gemMulti(b)?'multi':'single'); if(b.aoe) cov('aoe'); }}
                else if(a.dmg !== b.dmg) out.bad.push([c.key,'sharpen-nonatk',b.dmg,a.dmg]);
                if(d.type==='block' && (b.block>0 || b.blockAll>0)){{ const w = b.blockAll>0 ? [1,0] : [0,2]; if(a.blockAll-b.blockAll!==w[0] || a.block-b.block!==w[1]) out.bad.push([c.key,'bulwark',b.block,a.block,b.blockAll,a.blockAll]); cov(b.blockAll>0?'blockAll':'block1'); }}
                else if(a.block !== b.block || a.blockAll !== b.blockAll) out.bad.push([c.key,'bulwark-other',b.block,a.block]);
                if(b.heal>0 || b.healAll>0){{ if(a.heal-b.heal !== (b.heal>0?2:0) || a.healAll-b.healAll !== (b.healAll>0?1:0)) out.bad.push([c.key,'soothe',b.heal,a.heal,b.healAll,a.healAll]); cov(b.healAll>0?'healAll':'heal1'); }}
                else if(a.heal !== b.heal || a.healAll !== b.healAll) out.bad.push([c.key,'soothe-other']);
                if(b.ax && !b.wrathConv) for(const k of ['hot','regrow','gemHot','deerRegrow']) if(b.ax[k] > 0){{ const w = d.allyTarget ? 2 : 1; if(a.ax[k] - b.ax[k] !== w) out.bad.push([c.key,'hot',k,b.ax[k],a.ax[k],w]); cov(d.allyTarget ? 'hot1' : 'hotAll'); }}
                  else if(b.ax && b.ax[k] !== a.ax[k] && !b.wrathConv) out.bad.push([c.key,'hot-other',k]);
                if(d.type==='attack' && b.dmg>0 && !(b.kx && (b.kx.execPct || b.kx.lo50Pct || b.kx.lostPct)) && !['wexecute','pheavenwrath'].includes(c.key)){{ S.meta = {{}}; const x0 = krHit(h, b, dummy(3), kk(), 10), y0 = krHit(h, b, dummy(15), kk(), 10);
                  S.meta = {{'{cls}':['MN2']}}; const x1 = krHit(h, b, dummy(3), kk(), 10), y1 = krHit(h, b, dummy(15), kk(), 10); const want = gemMulti(b) ? 1 : 2;
                  if(x1 - x0 !== want || y1 !== y0) out.bad.push([c.key,'exec',x0,x1,y0,y1,want]); cov(gemMulti(b)?'exec_multi':'exec_single'); }}
              }}
              h.deck = h.deck.filter(c => !cs.includes(c)); S.meta = {{}}; return out; }})()""")
            bad += [(spec, x) for x in res['bad']]
            for k, v in res['cov'].items(): cover[k] += v
        if 'B' in SEC: check(not bad, f'B: Sharpen/Bulwark/Soothe/Executioner stimmen auf allen Karten aller Subklassen ({len(bad)} Abweichungen {bad[:4]})')
        if 'B' in SEC: check(all(cover[k] > 0 for k in ['multi', 'aoe', 'single', 'blockAll', 'block1', 'healAll', 'heal1', 'exec_single', 'exec_multi', 'hot1']), 'B: Abdeckung ' + json.dumps(cover))
        # ---------- C: Kampf je Subklasse: Brace, Ambush, Statussymbole, Kill, Heilung, Steadfast, Overflow ----------
        for cls, spec in (specs[:int(os.environ.get('LIM', '99'))] if 'C' in SEC else []):
            nodes = ['V1','VH1','VB1','VBN','VB2','VBN2','VB3','VBK','M1','M2L','M2R','MK','JVMa','JVM','S1','S2L','S2R','SK','JSV']
            await E(f"startRun1('{cls}','{spec}',[],777)"); await A.wait_for_timeout(150)
            for i in range(40):
                await E(f"(()=>{{ if(S.phase==='biome') dispatch({{t:'biomego', h:'{cls}'}}); }})()"); await A.wait_for_timeout(250)
                if await E("S.phase==='hero'"): break
            ph = await E("S.phase");
            if ph != 'hero': check(False, f'C {spec}: Kampf startet nicht ({ph})'); continue
            if cls == specs[0][0] and spec == specs[0][1]:
                await E(f"S.round=1; S.meta={{'{cls}':['VBK','SK']}}; evRoundStart(S.heroes['{cls}']); updateUnit(S.heroes['{cls}']); refreshUI()"); await A.wait_for_timeout(400)
                await A.screenshot(path=f'{OUT}/status_symbole_kampf.png')
                await A.hover('.unit.player .statuses .status'); await A.wait_for_timeout(500); await A.screenshot(path=f'{OUT}/status_symbole_tooltip.png')
            r = await E(f"""(()=>{{ const h = S.heroes['{cls}'], out = {{}}; const T = (nodes, fn) => {{ S.meta = {{'{cls}':nodes}}; return fn(); }};
              const setup = () => {{ h.block = 0; h.energy = 3; h.status = {{}}; }};
              // Brace (VB1 +2, VB2 +2, VB3 +1) und Ambush
              S.round = 1;
              setup(); S.meta = {{}}; evRoundStart(h); out.b0 = h.block; out.e0 = h.energy;
              for(const [n, w] of [['VB1',2],['VB2',2],['VB3',1]]){{ setup(); S.meta = {{'{cls}':[n]}}; evRoundStart(h); out['b'+n] = [h.block, w]; }}
              setup(); S.meta = {{'{cls}':['MK']}}; evRoundStart(h); out.mk = [h.energy, 5];
              setup(); h.energy = MAX_SAVED_ENERGY; S.meta = {{'{cls}':['MK']}}; evRoundStart(h); out.mkCap = h.energy;
              setup(); S.meta = {{'{cls}':['VBK','SK']}}; evRoundStart(h); out.st = [h.status.mfxSteady, h.status.mfxOver];
              // Steadfast
              h.block = 8; h.gmBwkKeep = 0; S.meta = {{}}; plCounter(h); out.keep0 = h.gmBwkKeep || 0;
              h.block = 8; h.gmBwkKeep = 0; S.meta = {{'{cls}':['VBK']}}; plCounter(h); out.keep = h.gmBwkKeep || 0;
              h.block = 3; h.gmBwkKeep = 0; plCounter(h); out.keep3 = h.gmBwkKeep || 0; h.gmBwkKeep = 0;
              S.meta = {{}}; h.block = 20; h.status.gmBwk = 30; plCounter(h); out.bw = h.gmBwkKeep || 0;
              S.meta = {{'{cls}':['VBK']}}; h.block = 20; h.status.gmBwk = 30; plCounter(h); out.bwSt = h.gmBwkKeep || 0;
              h.block = 8; h.status.gmBwk = 100; plCounter(h); out.all = h.gmBwkKeep || 0; h.gmBwkKeep = 0; delete h.status.gmBwk;
              // Heilung: Lifebond, Overflow
              const hp0 = () => {{ h.hp = Math.max(1, h.maxHp - 12); h.block = 0; S.actor = null; }};
              S.meta = {{}}; hp0(); heal(h, 3); out.h0 = h.hp - (h.maxHp - 12);
              S.meta = {{'{cls}':['JSV']}}; hp0(); heal(h, 3); out.hJSV = h.hp - (h.maxHp - 12);
              S.meta = {{}}; h.hp = h.maxHp - 2; h.block = 0; S.actor = h; h.mfxOv = null; heal(h, 12); out.ov0 = h.block;
              S.meta = {{'{cls}':['SK']}}; h.hp = h.maxHp - 2; h.block = 0; S.actor = h; h.mfxOv = null; heal(h, 12); out.ov = h.block;
              h.hp = h.maxHp - 2; heal(h, 12); out.ov2 = h.block;   // gleicher Zug: Deckel 5 insgesamt
              S.actor = null; h.block = 0; h.hp = h.maxHp;
              // Kill: Bloodletting, Vanguard
              const en = S.enemies.filter(e => !e.dead);
              out.kill = null;
              if(en.length){{ S.meta = {{'{cls}':['M1','JVM']}}; h.hp = Math.max(1, h.maxHp - 10); h.block = 0; S.actor = h; const hb = h.hp; killEnemy(en[0]); out.kill = [h.hp - hb, h.block]; S.actor = null; }}
              S.meta = {{}}; return out; }})()""")
            ok = (r['b0'] == r['b0'] and r['bVB1'][0] - r['b0'] == 2 and r['bVB2'][0] - r['b0'] == 2 and r['bVB3'][0] - r['b0'] == 1 and r['mk'][0] - r['e0'] == 2 and r['mkCap'] == 10
                  and r['st'] == [5, 5] and r['keep0'] == 0 and r['keep'] == 5 and r['keep3'] == 3 and r['bw'] == 6 and r['bwSt'] == 11 and r['all'] == 8 and r['hJSV'] - r['h0'] == 2 and r['ov0'] == 0 and r['ov'] == 5 and r['ov2'] == 5)
            if r['kill'] is not None: ok = ok and r['kill'][0] in (1,) and r['kill'][1] >= 5
            check(ok, f'C {spec}: Brace/Ambush/Status/Steadfast/Lifebond/Overflow/Kill {json.dumps(r)}')
        # ---------- D: Sieg (Bounty, Plunder, Spoils), Belohnungen, Shop, Camp, Remove, Reforge, Koop (auf 3 Subklassen) ----------
        sub = [specs[0], specs[len(specs)//2], specs[-1]]
        for cls, spec in sub:
            # Entfernen: Cheap Remove, Thrift, Purge
            await E(f"startRun1('{cls}','{spec}',[],777)"); await A.wait_for_timeout(100)
            await E(f"(()=>{{ const h = S.heroes['{cls}']; for(const k of cardPool(h.id, h.spec).slice(0, 5)) h.deck.push(newCard(k)); }})()")
            rc = await E(f"""(()=>{{ const h = S.heroes['{cls}'], o = {{}}; S.meta = {{}}; o.base = removeCost(h); h.removals = 2; o.base2 = removeCost(h); h.removals = 0;
              S.meta = {{'{cls}':['C1']}}; o.c1 = removeCost(h); S.meta = {{'{cls}':['C1','C4']}}; o.c14 = removeCost(h);
              S.meta = {{'{cls}':['CNL']}}; h.removals = 2; o.th = removeCost(h); S.meta = {{'{cls}':['CNL','C1','C4']}}; o.thc = removeCost(h); h.removals = 0;
              S.meta = {{'{cls}':['CK']}}; o.purge = removeCost(h); h.mfxPurge = S.biomeIdx; o.purgeUsed = removeCost(h); S.biomeIdx++; o.purgeNext = removeCost(h); S.biomeIdx--; h.mfxPurge = undefined; S.meta = {{}}; return o; }})()""")
            check(rc == {'base':50, 'base2':100, 'c1':45, 'c14':40, 'th':80, 'thc':70, 'purge':0, 'purgeUsed':50, 'purgeNext':0}, f'D {spec}: Remove-Kosten {rc}')
            r2b = await E(f"""(async()=>{{ const h = S.heroes['{cls}']; S.meta = {{'{cls}':['CK']}}; h.mfxPurge = undefined; h.removals = 3; h.gold = 300; S.phase = 'post'; S.post = {{'{cls}':{{kind:'reward', cards:[], foils:[], picked:true, gemsDone:true, removed:false, ready:false}}}};
              hideBiomeIntro(); hideAllScreens(); showGemScreen(h, S.post['{cls}'], 'remove'); await new Promise(r => setTimeout(r, 300)); const o = {{tab:document.querySelector('#gsTabs .gxtab[data-m=remove] small').textContent, hint:document.querySelector('#gsHint').textContent}};
              if('{cls}' === '{sub[0][0]}') window.__shot = 1; return o; }})()""")
            if cls == sub[0][0]: await A.screenshot(path=f'{OUT}/purge_free.png')
            check(r2b['tab'] == 'Free' and 'free' in r2b['hint'] and 'Gold' not in r2b['hint'], f'D {spec}: Purge zeigt Free statt Preis {r2b}')
            await E(f"hideAllScreens(); S.heroes['{cls}'].removals = 0; S.meta = {{}}")
            # Remove-Aktion mit Purge: kostenlos, Preis steigt nicht
            r2 = await E(f"""(async()=>{{ const h = S.heroes['{cls}']; S.meta = {{'{cls}':['CK']}}; h.gold = 200; h.removals = 0; S.phase = 'post'; S.post = {{'{cls}':{{kind:'reward', cards:[], foils:[], picked:true, gemsDone:true, removed:false, ready:false}}}};
              const c = h.deck.find(x => !cardD(x).noRemove), n0 = h.deck.length; await execute({{t:'remove', h:'{cls}', card:c.id}});
              const o = {{n:n0 - h.deck.length, gold:h.gold, rem:h.removals, pb:h.mfxPurge === S.biomeIdx}}; S.post['{cls}'].removed = false; o.next = removeCost(h);
              await execute({{t:'remove', h:'{cls}', card:h.deck.find(x => !cardD(x).noRemove).id}}); o.gold2 = h.gold; o.rem2 = h.removals; S.meta = {{}}; return o; }})()""")
            check(r2['n'] == 1 and r2['gold'] == 200 and r2['rem'] == 0 and r2['pb'] and r2['next'] == 50 and r2['gold2'] == 150 and r2['rem2'] == 1, f'D {spec}: Purge: kostenlos, 1x je Biom, danach normal {r2}')
        # Sieg: Bounty/Plunder/Spoils, Keen Eye, Gem Sense, Prospector
        cls, spec = sub[0]
        await E(f"startRun1('{cls}','{spec}',[],777)"); await A.wait_for_timeout(100)
        for i in range(40):
            await E(f"(()=>{{ if(S.phase==='biome') dispatch({{t:'biomego', h:'{cls}'}}); }})()"); await A.wait_for_timeout(250)
            if await E("S.phase==='hero'"): break
        async def win(nodes, elite=True):
            return await E(f"""(async()=>{{ const h = S.heroes['{cls}']; S.meta = {{'{cls}':{json.dumps(nodes)}}}; S.mfx.el = {{}}; S.mfx.vf = -1; h.gold = 0; h.gems = []; S.fight += 1;
              S.enemies.forEach(e => {{ e.elite = {str(elite).lower()}; e.dead = true; e.hp = 0; }}); S.special = null; S.evFight = null; seedRng(99);
              await victory(); const p = S.post['{cls}']; const o = {{gold:p.gold, hg:h.gold, gems:h.gems.length, bonus:(p.bonus||[]).length, kind:p.cardKind}}; S.meta = {{}}; return o; }})()""")
        w0 = await win([]); w1 = await win(['F2R']); w2 = await win(['JMF']); w3 = await win(['FK']); w4 = await win(['F2R', 'JMF', 'FK'], False)
        check(w1['gold'] - w0['gold'] == 5 and w1['hg'] - w0['hg'] == 5, f'Bounty +5 Gold nach Elite {w0} {w1}')
        check(w2['gold'] - w0['gold'] == 15 and w2['hg'] - w0['hg'] == 15, f'Plunder +15 Gold nach Elite {w2}')
        check(w3['gems'] - w0['gems'] == 1 and w3['bonus'] == w0['bonus'] + 1, f'Spoils of War +1 Gem beim ersten Elite {w3}')
        check(w4['gold'] == w0['gold'] - 0 or w4['kind'] != 'eliteCard', f'Nicht-Elite: keine Boni {w4}')
        # zweites Elite im selben Biom: kein Spoils-Gem
        w5 = await E(f"""(async()=>{{ const h = S.heroes['{cls}']; S.meta = {{'{cls}':['FK']}}; S.mfx.el = {{}}; S.mfx.vf = -1; const out = []; for(let k = 0; k < 2; k++){{ h.gems = []; S.fight += 1; S.enemies.forEach(e => {{ e.elite = true; e.dead = true; }}); await victory(); out.push(h.gems.length); }} S.meta = {{}}; return out; }})()""")
        check(w5[1] - w5[0] == -1 or w5[1] < w5[0], f'Spoils nur beim ersten Elite je Biom {w5}')
        # Karten-Seltenheit (Keen Eye +3 Prozentpunkte), Gem Sense (+5 %), Prospector (einmal je Biom, sicher)
        r3 = await E(f"""(()=>{{ const h = S.heroes['{cls}'], N = 6000, o = {{}}; S.biomeIdx = 0;
          const rar = nodes => {{ S.meta = {{'{cls}':nodes}}; seedRng(5); let n = 0; for(let i = 0; i < N; i++){{ const k = rewardChoices(h.id, 1, null, 'card', [])[0]; if(RARITY_ORDER.indexOf(CARDS[k].rarity) >= 2) n++; }} return n / N; }};
          o.r0 = rar([]); o.r1 = rar(['FM3']);
          const tier = nodes => {{ S.meta = {{'{cls}':nodes}}; seedRng(7); let s = 0; for(let i = 0; i < N; i++){{ h.mfxProsp = 99; s += rollGem('gem', h).tier; }} return s / N; }};
          o.t0 = tier([]); o.t1 = tier(['FCR']);
          S.meta = {{'{cls}':['FNL']}}; h.mfxProsp = undefined; seedRng(11); const g1 = rollGem('gem', h); h.mfxProsp = undefined; S.meta = {{}}; seedRng(11); const g0 = rollGem('gem', h);
          S.meta = {{'{cls}':['FNL']}}; h.mfxProsp = undefined; seedRng(12); rollGem('gem', h); const second = rollGem('gem', h); seedRng(12); S.meta = {{}}; rollGem('gem', h); const second0 = rollGem('gem', h);
          o.pro = [g1.tier - g0.tier, second.tier - second0.tier]; S.meta = {{}}; return o; }})()""")
        check(0.5 <= (r3['r1'] - r3['r0']) * 100 <= 3.5, f'Keen Eye: Rare+ {r3["r0"]*100:.1f}% -> {r3["r1"]*100:.1f}% (5 % je Belohnung, genau: tests/tierup_t.py)')
        check(0.07 <= r3['t1'] - r3['t0'] <= 0.13, f'Gem Sense: mittlere Stufe {r3["t0"]:.3f} -> {r3["t1"]:.3f} (+10 % Chance auf +1)')
        check(r3['pro'] == [1, 0], f'Prospector: erster Gem je Biom +1 Stufe, zweiter nicht {r3["pro"]}')
        # Shop: Haggler, Layaway
        r4 = await E(f"""(async()=>{{ const h = S.heroes['{cls}'], o = {{}}; S.phase = 'post'; S.biomeIdx = 0;
          const shop = nodes => {{ S.meta = {{'{cls}':nodes}}; seedRng(31); return makeShop(h); }}; const s0 = shop([]), s1 = shop(['FN2']);
          o.prices = [s0.cards.map(c => c.price), s1.cards.map(c => c.price), s0.gems.map(c => c.price), s1.gems.map(c => c.price)];
          o.haggle = [...s0.cards, ...s0.gems].every((c, i) => s1[i < s0.cards.length ? 'cards' : 'gems'][i < s0.cards.length ? i : i - s0.cards.length].price === Math.max(1, Math.round(c.price * 0.8)));
          // Layaway: einfrieren, naechster Shop zeigt es wieder, uebernaechster nicht
          S.meta = {{'{cls}':['JFC']}}; h.lay = null; S.room = 5; S.fight = 5; seedRng(40); const a = makeShop(h); S.post['{cls}'] = {{kind:'shop', shop:a, picked:true, gemsDone:true}};
          await execute({{t:'mfx', k:'lay', h:'{cls}', kind:'card', idx:0}}); o.frozen = h.lay && h.lay[0].item.key; const key = a.cards[0].key, gk = a.gems[0].gem.id;
          S.room = 6; S.fight = 6; seedRng(41); const b = makeShop(h); o.back = b.cards.some(c => c.key === key && c.lay); const nb = b.cards.length;
          S.room = 6; seedRng(42); const b2 = makeShop(h); o.backReroll = b2.cards.some(c => c.key === key && c.lay);
          S.room = 7; S.fight = 7; seedRng(43); const c3 = makeShop(h); o.gone = !c3.cards.some(c => c.lay) && !h.lay;
          // Gem einfrieren
          S.room = 8; S.fight = 8; seedRng(44); const d = makeShop(h); S.post['{cls}'].shop = d; await execute({{t:'mfx', k:'lay', h:'{cls}', kind:'gem', idx:0}}); await execute({{t:'mfx', k:'lay', h:'{cls}', kind:'gem', idx:1}}); await execute({{t:'mfx', k:'lay', h:'{cls}', kind:'card', idx:1}}); o.fg = h.lay.length === 3; const gid = d.gems[0].gem.id, gid2 = d.gems[1].gem.id, ck = d.cards[1].key;
          S.room = 9; S.fight = 9; seedRng(45); const e = makeShop(h); o.gemBack = e.gems.some(g => g.gem.id === gid && g.lay) && e.gems.some(g => g.gem.id === gid2 && g.lay) && e.cards.some(c => c.key === ck && c.lay);
          // ohne Talent keine Freeze-Aktion
          S.meta = {{}}; h.lay = null; await execute({{t:'mfx', k:'lay', h:'{cls}', kind:'card', idx:0}}); o.noNode = h.lay === null; S.meta = {{}}; return o; }})()""")
        check(r4['haggle'] and r4['prices'][1] != r4['prices'][0], f'Haggler: alle Shop-Preise -20 % {r4["prices"][:2]}')
        check(r4['frozen'] and r4['back'] and r4['backReroll'] and r4['gone'] and r4['fg'] and r4['gemBack'] and r4['noNode'], f'Layaway: Karte+Gem kommen im naechsten Shop wieder, danach weg, ohne Talent nichts {r4}')
        # Lagerfeuer: Vigor, Tales, Second Wind, Cleansing Fire
        r5 = await E(f"""(async()=>{{ const h = S.heroes['{cls}'], o = {{}}; S.phase = 'post'; S.meta = {{}}; o.heal0 = campHeal(h); S.meta = {{'{cls}':['VHN2']}}; o.heal1 = campHeal(h);
          for(const k of cardPool(h.id, h.spec).slice(0, 5)) h.deck.push(newCard(k));
          S.meta = {{'{cls}':['VHN2','JCS','CCF']}}; h.hp = 1; S.post = {{'{cls}':{{kind:'camp', picked:true, gemsDone:true, ready:false}}}};
          await execute({{t:'rest', h:'{cls}'}}); o.rest = h.hp; h.hp = 5; S.post['{cls}'] = {{kind:'camp', picked:true, gemsDone:true, ready:false}};
          const c = h.deck.find(x => canUpgrade(x)); await execute({{t:'campup', h:'{cls}', card:c.id}}); o.up = h.hp - 5;
          h.hp = h.maxHp; S.post['{cls}'] = {{kind:'camp', picked:true, gemsDone:true, ready:false}}; const n0 = h.deck.length, cc = h.deck.find(x => !cardD(x).noRemove);
          await execute({{t:'mfx', k:'cf', h:'{cls}', card:cc.id}}); o.cf = n0 - h.deck.length; const gold = h.gold; await execute({{t:'rest', h:'{cls}'}}); o.restAfter = !S.post['{cls}'].restDone;
          await execute({{t:'mfx', k:'cf', h:'{cls}', card:h.deck[0].id}}); o.cf2 = n0 - h.deck.length;
          S.post['{cls}'] = {{kind:'camp', picked:true, gemsDone:true, ready:false}}; S.meta = {{}}; await execute({{t:'mfx', k:'cf', h:'{cls}', card:h.deck[0].id}}); o.noNode = n0 - h.deck.length;
          S.meta = {{}}; return o; }})()""")
        check(abs(r5['heal1'] - r5['heal0'] - 0.1) < 1e-9, f'Vigor: Rast +10 % ({r5["heal0"]} -> {r5["heal1"]})')
        check(r5['up'] == 8, f'Second Wind: Upgrade am Feuer heilt 8 HP ({r5["up"]})')
        check(r5['cf'] == 1 and r5['restAfter'] and r5['cf2'] == 1 and r5['noNode'] == 1, f'Cleansing Fire: 1 Karte kostenlos weg, danach kein Rasten/zweites Entfernen, ohne Talent nichts {r5}')
        # Campfire Tales (2 Helden)
        await E("startRun1('knight','barbarian',[],777)"); await A.wait_for_timeout(100)
        t = await E("""(async()=>{ dispatch({t:'start', seed:5, roles:{knight:'host', mage:'host'}, party:['knight','mage'], specs:{knight:'barbarian', mage:'celestial'}, mode:'solo', difficulty:'normal', diffMods:[], meta:{}}); await new Promise(r => setTimeout(r, 400));
          const k = S.heroes.knight, m = S.heroes.mage; S.phase = 'post'; S.meta = {knight:['SNL'], mage:[]}; k.hp = 1; m.hp = 1; S.post = {knight:{kind:'camp'}, mage:{kind:'camp'}};
          await execute({t:'rest', h:'knight'}); const o = {mage:m.hp - 1, want:Math.max(1, Math.round(m.maxHp * 0.1))}; S.meta = {}; return o; })()""")
        check(t['mage'] == t['want'], f'Campfire Tales: andere Helden heilen 10 % {t}')
        # G: Max HP bleibt im Kampf erhalten (Klassen mit eigener Max-HP-Logik); 1 HP weniger = Scorching Sun am Rundenbeginn
        if 'G' in SEC or SEC == 'ABCDEFG':
            for cls, spec in [x for x in specs if x[1] in ('barbarian', 'knockout', 'acolyte', 'drunkmaster', 'popidol')]:
                await E(f"startRun1('{cls}','{spec}',[],777)"); await A.wait_for_timeout(100); base = await E(f"S.heroes['{cls}'].maxHp")
                await E(f"startRun1('{cls}','{spec}',['V1','VH1','VHN'],777)"); await A.wait_for_timeout(150)
                for i in range(40):
                    await E(f"(()=>{{ if(S.phase==='biome') dispatch({{t:'biomego', h:'{cls}'}}); }})()"); await A.wait_for_timeout(250)
                    if await E("S.phase==='hero'"): break
                m = await E(f"[S.heroes['{cls}'].maxHp, S.heroes['{cls}'].hp, S.phase]")
                check(m[0] == base + 6 and m[0] - 1 <= m[1] <= m[0] and m[2] == 'hero', f'G {spec}: Max HP im Kampf {m} (Basis {base} + 6)')
        # ---------- E: Reforge (Fenster, Aktionen, Regeln) ----------
        for nodes, nm, n in ((['CM3'], 'Reforge', 1), (['CM3', 'CN2'], 'Reforge + Greater Reforge', 3)):
            nodes = await E(f"[...new Set([...pathTo('{nodes[-1]}'), ...pathTo('{nodes[0]}')])]")
            await E(f"startRun1('{cls}','{spec}',{json.dumps(nodes)},777)"); await A.wait_for_timeout(300)
            st = await E("({rf:!!(S.mfx && S.mfx.rf), phase:S.phase, ov:document.querySelector('#overlay.show') ? document.querySelector('#overlay h1').textContent : null})")
            check(st['rf'] and st['phase'] == 'idle' and st['ov'] == 'Reforge', f'Reforge ({nm}): Fenster offen, Spiel wartet {st}')
            if nm == 'Reforge':
                await E(f"(()=>{{ S.heroes['{cls}'].deck.push(newCard('hex')); mfxRfRender(); }})()"); await A.wait_for_timeout(300)
                info = await E("[...document.querySelectorAll('#mfxRf .card')].map(e => e.className)")
                nd = await E(f"S.heroes['{cls}'].deck.filter(c => cardD(c).type !== 'curse').length")
                check(len(info) == nd and not any('Hex' in e for e in info), f'Reforge: Fluch (Hex) nicht waehlbar, {len(info)} von {nd} Karten gezeigt')
                check(all(any(t_ in e for t_ in ('attack', 'skill', 'block', 'buff')) for e in info), 'Reforge: Karten mit echter Kartenklasse ' + str(info[:2]))
                rej = await E(f"(()=>{{ const h = S.heroes['{cls}']; const hx = h.deck.find(c => c.key === 'hex'); const r0 = JSON.stringify(S.mfx.rf['{cls}']); mfxRfAction({{k:'rfsel', h:'{cls}', card:hx.id}}); return r0 === JSON.stringify(S.mfx.rf['{cls}']); }})()")
                check(rej, 'Reforge: Aktion auf Fluch wird abgelehnt')
                await E(f"S.heroes['{cls}'].deck = S.heroes['{cls}'].deck.filter(c => c.key !== 'hex'); mfxRfRender()"); await A.wait_for_timeout(300)
                await A.screenshot(path=f'{OUT}/reforge_fenster_schritt1.png')
            done = 0
            for k in range(n):
                old = await E(f"S.heroes['{cls}'].deck.map(c => c.key)")
                sel = await E(f"S.heroes['{cls}'].deck[0].id"); await E(f"dispatch({{t:'mfx', k:'rfsel', h:'{cls}', card:{sel}}})"); await A.wait_for_timeout(200)
                q = await E(f"JSON.parse(JSON.stringify(S.mfx.rf['{cls}']))")
                rar = await E(f"S.mfx.rf['{cls}'].opt.map(k => CARDS[k].rarity)")
                if k == 0 and nm == 'Reforge': await A.screenshot(path=f'{OUT}/reforge_fenster_schritt2.png')
                check(len(q['opt']) == 3 and all(r in ('common', 'uncommon') for r in rar) and len(set(q['opt'])) == 3, f'Reforge ({nm}) Runde {k+1}: 3 Optionen, hoechstens Uncommon {rar}')
                await E(f"dispatch({{t:'mfx', k:'rfopt', h:'{cls}', i:1}})"); await A.wait_for_timeout(200)
                new = await E(f"S.heroes['{cls}'].deck.map(c => c.key)")
                done += sum(1 for a_, b_ in zip(old, new) if a_ != b_) if k >= 0 else 0
            ph = await E("S.phase")
            check(done == n and not await E("!!(S.mfx && S.mfx.rf)") and ph == 'biome', f'Reforge ({nm}): {done} von {n} Karten ersetzt, danach Biom-Wahl (phase {ph})')
        # Skip
        nodes = await E("pathTo('CM3')"); await E(f"startRun1('{cls}','{spec}',{json.dumps(nodes)},777)"); await A.wait_for_timeout(300); d0 = await E(f"S.heroes['{cls}'].deck.map(c => c.key)")
        await E(f"dispatch({{t:'mfx', k:'rfskip', h:'{cls}'}})"); await A.wait_for_timeout(200)
        check(await E("S.phase") == 'biome' and d0 == await E(f"S.heroes['{cls}'].deck.map(c => c.key)"), 'Reforge ueberspringen: Deck unveraendert, Spiel geht weiter')
        # Bilder: Shop mit Layaway, Lagerfeuer mit Cleansing Fire, Belohnung mit Reroll
        await E(f"startRun1('{cls}','{spec}',[],777)"); await A.wait_for_timeout(200)
        await E(f"""(()=>{{ const h = S.heroes['{cls}']; S.meta = {{'{cls}':['JFC','CCF']}}; h.gold = 400; S.phase = 'post'; S.biomeIdx = 0; S.room = 3; h.lay = null;
          S.post = {{'{cls}':{{kind:'shop', shop:makeShop(h), picked:true, gemsDone:true, ready:false}}}}; showShop(h, S.post['{cls}']); }})()"""); await A.wait_for_timeout(500)
        await E(f"dispatch({{t:'mfx', k:'lay', h:'{cls}', kind:'card', idx:0}})"); await A.wait_for_timeout(500); await E(f"showShop(S.heroes['{cls}'], S.post['{cls}'])"); await A.wait_for_timeout(400)
        await E("document.head.insertAdjacentHTML('beforeend', '<style>.tipBub,#achToasts{display:none!important}</style>')"); await A.screenshot(path=f'{OUT}/layaway_shop.png')
        await E(f"""(()=>{{ const h = S.heroes['{cls}']; for(const k of cardPool(h.id, h.spec).slice(0, 4)) h.deck.push(newCard(k)); S.post['{cls}'] = {{kind:'camp', picked:true, gemsDone:true, ready:false}}; showCamp(h, S.post['{cls}']); }})()"""); await A.wait_for_timeout(500)
        await A.screenshot(path=f'{OUT}/cleansing_fire_lagerfeuer.png')
        await E(f"document.querySelector('#campCF').click()"); await A.wait_for_timeout(500); await A.screenshot(path=f'{OUT}/cleansing_fire_auswahl.png')
        await E("roomScreen.classList.remove('show')")
        await E(f"""(()=>{{ const h = S.heroes['{cls}']; S.meta = {{'{cls}':['C2L']}}; h.rerolls = 2; S.post['{cls}'] = {{kind:'reward', gold:15, cards:rewardChoices(h.id,3), foils:[false,false,false], bonus:[], picked:false, gemsDone:true, ready:false}}; showReward(h, S.post['{cls}']); }})()"""); await A.wait_for_timeout(600)
        await A.screenshot(path=f'{OUT}/reroll_belohnung.png')
        # ---------- F: Koop: 2 Seiten, verschiedene Talente, Reforge-Aktionen, Hash gleich ----------
        await A.close(); A = await mk(); B = await mk(); pages = [A, B]
        nodesH = await A.evaluate("[...new Set([...(()=>{ const f = id => { const prev = {start:null}, q = ['start']; while(q.length){ const n = q.shift(); if(n === id) break; for(const m of META_TREE[n].adj) if(!(m in prev)){ prev[m] = n; q.push(m); } } const out = []; for(let n = id; n && n !== 'start'; n = prev[n]) out.push(n); return out.reverse(); }; return [...f('CM3'), ...f('MM3'), ...f('F1'), ...f('JVM')]; })()])]")
        nodesG = await A.evaluate("[...new Set(['V1','VB1','VBN','VB2','VBN2','M1','M2L','MNL','S1','S2R','SCR'.replace('SCR','S2L')])]")
        act = {'t':'start', 'seed':4242, 'roles':{'knight':'host', 'mage':'g1'}, 'party':['knight', 'mage'], 'specs':{'knight':'barbarian', 'mage':'celestial'}, 'mode':'solo', 'formation':['knight', 'mage'], 'difficulty':'normal', 'diffMods':[], 'meta':{'knight':nodesH, 'mage':nodesG}}
        for pg in pages: await pg.evaluate("a => dispatch(a)", act)
        await A.wait_for_timeout(1200)
        hs = [await pg.evaluate("[stateHash(), !!(S.mfx && S.mfx.rf), JSON.stringify(S.meta).length]") for pg in pages]
        check(hs[0] == hs[1] and hs[0][1], f'Koop: nach Start gleicher Hash, Reforge offen {hs}')
        for a_ in ({'t':'mfx', 'k':'rfsel', 'h':'knight', 'card':None}, ):
            for pg in pages:
                sel = await pg.evaluate("S.heroes.knight.deck[2].id"); await pg.evaluate("a => dispatch(a)", {'t':'mfx', 'k':'rfsel', 'h':'knight', 'card':sel})
            await A.wait_for_timeout(300)
            for pg in pages: await pg.evaluate("dispatch({t:'mfx', k:'rfopt', h:'knight', i:2})")
            await A.wait_for_timeout(300)
        hs = [await pg.evaluate("[stateHash(), S.phase, S.heroes.knight.deck.map(c=>c.key).join(), S.heroes.knight.maxHp, S.heroes.mage.maxHp, S.heroes.knight.gold]") for pg in pages]
        check(hs[0] == hs[1] and hs[0][1] == 'biome', f'Koop: nach Reforge (verschiedene Talente) gleicher Hash und Deck {hs[0][1:]}')
        for pg in pages: await pg.evaluate("dispatch({t:'biomego', h:'knight'}); dispatch({t:'biomego', h:'mage'})")
        for i in range(60):
            await A.wait_for_timeout(300)
            ph = [await pg.evaluate("S.phase") for pg in pages]
            if all(x == 'hero' for x in ph): break
        hs = [await pg.evaluate("[stateHash(), S.phase, S.heroes.knight.block, S.heroes.mage.block, S.heroes.knight.hp]") for pg in pages]
        check(hs[0] == hs[1] and hs[0][1] == 'hero' and hs[0][2] >= 2, f'Koop: Kampfstart (Brace/Hardy je Held) gleicher Hash {hs}')
        check(not errs, 'keine Seitenfehler ' + str(errs[:3]))
        await b.close()
    print('FAILED %d' % len(FAIL) if FAIL else 'ALL OK'); sys.exit(1 if FAIL else 0)
asyncio.run(main())
