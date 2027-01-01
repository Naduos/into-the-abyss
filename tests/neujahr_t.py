"""01.01.2027: Gems passen immer ins Deck (A), Prozent-Gems staerken Imprints (B), Zugende oeffnet sich wieder (C), Soul Mend links ohne Ueberdeckung (D).
  GAME=/tmp/x/g.html python3 tests/neujahr_t.py A|B|C|D [bilderordner]   Teile einzeln und parallel starten"""
import asyncio, os, sys, json
from playwright.async_api import async_playwright
GAME = os.environ['GAME']; T = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None; FAIL = []
def check(ok, m):
    print(('ok   ' if ok else 'FAIL ') + m, flush=True)
    if not ok: FAIL.append(m)
START = "window.W = ms => new Promise(r => setTimeout(r, ms)); window.go = async (party, specs, seed) => { dispatch({t:'start', seed:seed || 777, roles:Object.fromEntries(party.map(p => [p, 'host'])), party, specs, mode:'solo'}); await W(80); }; window.ruhe = async () => { for(let i = 0; i < 200 && (busy() || S.phase !== 'hero'); i++) await W(50); };"
A = r"""async () => { const o = {bad:[], n:0, rep:0, full:0}, specs = Object.entries(SPECS).flatMap(([c, L]) => L.map(s => [c, s.id])); let t = 0, N = 0;
 for(const [c, s] of specs){ await go([c], {[c]:s}); const h = S.heroes[c]; S.meta = {[c]:['FCR']}; const pool = cardPool(c, s);
  for(const grow of [0, 8]){ for(let i = 0; i < grow; i++) h.deck.push(newCard(pool[(i * 7) % pool.length]));
   for(let b = 0; b < 4; b++){ S.biomeIdx = b; seedRng(40 + b); for(const k of ['gem', 'eliteGem', 'spoilGem', 'bossGem'].filter(k => DROP[k])) for(let i = 0; i < 6; i++){ const a = performance.now(), g = rollGem(k, h); t += performance.now() - a; N++; o.n++; if(!h.deck.some(x => canSocket(x, g) === '') || !gemFits(g.type, g.tier)) o.bad.push([s, k, g.type, g.tier, grow]); }
     for(const tr of [2, 3, 4, 5]){ const g = evGemH(h, tr); o.n++; if(!h.deck.some(x => canSocket(x, g) === '')) o.bad.push([s, 'ev', g.type, g.tier, grow]); }
     const pg = gemForDeck(h, prismRandomGem()); o.n++; if(pg.tier !== 6 || !h.deck.some(x => canSocket(x, pg) === '')) o.bad.push([s, 'prism', pg.type, grow]); } }
  /* nur eine Karte mit Platz, danach ganz voll */
  const one = h.deck[0]; for(const x of h.deck) while(x.gems.length < slotsOf(cardD(x).rarity)) x.gems.push({id:uid++, type:'damage', tier:1}); one.gems = [];
  for(let i = 0; i < 12; i++){ const g = rollGem('gem', h); o.n++; if(canSocket(one, g) !== '' && GEM_ORDER.some(q => q !== 'foilgem' && gemFits(q, g.tier) && canSocket(one, {...g, type:q}) === '')) o.bad.push([s, 'eine Karte', g.type, g.tier]); }
  one.gems = Array.from({length:slotsOf(cardD(one).rarity)}, () => ({id:uid++, type:'damage', tier:1})); for(let i = 0; i < 6; i++){ const g = rollGem('gem', h); o.full++; if(!h.deck.some(x => canSocket({...x, gems:[]}, g) === '')) o.bad.push([s, 'voll', g.type, g.tier]); } }
 o.ms = t / N; const roll = () => { seedRng(5); return Array.from({length:40}, () => { const g = rollGem('gem', heroList()[0]); return g.type + g.tier + g.fleeting; }).join(); }; o.det = roll() === roll(); return o; }"""
B = r"""async () => { const o = {rows:[], bad:[], lock:[]}; await go(['soulbinder', 'mage'], {soulbinder:'runebinder', mage:'celestial'}, 5); hideBiomeIntro(); S.biome = 'forest'; S.biomeIdx = 1; S.biomeOk = {}; S.room = 6; S.phase = 'map'; await startFight('normal'); await ruhe();
 const h = S.heroes.soulbinder, m = S.heroes.mage; OPT.speed = 8; S.enemies.forEach(e => { e.maxHp = e.hp = 9999; }); const plain = c => cardDesc(c).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
 const num = (t, n) => { const r = [...t.matchAll(new RegExp('\\b' + n + '(?: \\+ ?(\\d+))?', 'g'))]; return r.length ? r.map(x => x[1] ? +x[1] : RBI[n.toLowerCase()].v)[0] : null; };
 const atk = Object.keys(CARDS).filter(k => CARDS[k].spec === 'celestial' && CARDS[k].type === 'attack' && !CARDS[k].aoe && CARDS[k].dmg > 0 && (CARDS[k].hits || 1) === 1)[0], blk = 'rb_shieldsigil', hl = 'rb_mendingglyph';
 for(const k of Object.keys(SB_IMP).filter((x, i) => i % PN === PI)) for(let vi = 0; vi < 4; vi++) for(const g of [null, 'bloodpactgem', 'openergem']){
  const c = {id:uid++, key:k, gems:g ? [{id:uid++, type:g, tier:4, fleeting:false}] : [], upgraded:!!(vi & 1), foil:vi > 1}; if(g){ const why = canSocket({...c, gems:[]}, c.gems[0]); h.deck.push(c); const w2 = canSocket(Object.assign(c, {gems:[]}), {id:uid++, type:g, tier:4}); c.gems = [{id:uid++, type:g, tier:4, fleeting:false}]; if(w2) o.lock.push([k, g, w2]); } else h.deck.push(c);
  S.rbImp = {}; S.rb = null; rbS(); for(const u of [h, m]) delete u.rbPrime; h.hp = h.maxHp; h.energy = 9; h.playedThisTurn = 0;
  const A1 = {id:uid++, key:atk, gems:[]}, B1 = {id:uid++, key:blk, gems:[]}, H1 = {id:uid++, key:hl, gems:[]}; h.hand = [c, {...B1, id:uid++}, {...H1, id:uid++}]; m.hand = [A1]; if(k === 'rb_eternalinscription') m.deck.push(A1); h.discard = []; m.discard = [];
  if(k === 'rb_surgeglyph' || k === 'rb_rewrite') rbGive(A1, 'edge', {v:1, ch:2, by:h.id, manual:true});
  if(g === 'openergem'){ h.turnCards = 0; h.cardsPlayed = 0; }
  const txt = plain(c), v0 = (rbImpOf(A1) || {}).amp ? rbImpOf(A1).amp.v : 0; S.active = h.id; const tgt = (stats(c).dmg > 0 ? S.enemies[0] : m).id; const pk = RBK[k].pk ? [A1.id] : null;
  await execute({t:'play', h:h.id, card:c.id, target:tgt, pick:pk}); await ruhe();
  let got = null, ty = null; for(const u of [h, m]){ if(u.rbPrime && u.rbPrime.v){ got = u.rbPrime.v; ty = u.rbPrime.t; } for(const y of [...u.hand, ...u.discard]){ const q = rbImpOf(y); if(q && q.amp && q.amp.v && (got == null || y === A1)){ got = q.amp.v; ty = q.amp.t; } } }
  const want = k === 'rb_surgeglyph' ? Math.min(9, v0 + +(/by (\d+)/.exec(txt) || [])[1]) : ty ? num(txt, RBI[ty].name) : null;
  o.rows.push([k, vi, g || '-', want, got]); if(want !== got) o.bad.push([k, vi, g || '-', want, got, txt.slice(0, 150)]); h.deck.pop(); }
 const by = {}; for(const [k, vi, g, w] of o.rows) (by[k + vi] = by[k + vi] || {})[g] = w; o.weak = Object.entries(by).filter(([k, x]) => x['-'] < 9 && !(x.bloodpactgem > x['-'])).map(x => x[0]); return o; }"""
C = r"""async () => { const o = {}; OPT.tips = 0; OPT.endAsk = 0; await go(['soulbinder', 'knight', 'mage'], {soulbinder:'chainweaver', knight:'templar', mage:'elemental'}, 5); hideBiomeIntro(); S.biome = 'forest'; S.biomeIdx = 1; S.biomeOk = {}; S.room = 6; S.phase = 'map'; await startFight('normal'); await ruhe();
 const h = S.heroes.knight, w = S.heroes.soulbinder, L = S.enemies; L.forEach(e => { e.maxHp = e.hp = 999; }); const end = async x => { dispatch({t:'end', h:x.id}); await W(260); return x.turnDone; }, rest = async () => { refreshUI(); await W(450); };
 const try1 = async (x, f) => { const e0 = await end(x); await rest(); const e1 = x.turnDone; f(); await rest(); return [e0, e1, x.turnDone]; };
 S.active = 'mage'; h.energy = 3; o.energy = await try1(h, () => { h.energy += 1; }); o.view = S.active; o.btn = document.getElementById('endTurn').textContent; o.cls = document.getElementById('endTurn').className;
 o.card = await try1(h, () => { h.hand.push(newCard('strike' in CARDS ? 'strike' : h.deck[0].key)); }); o.lose = await try1(h, () => { h.hand.pop(); }); o.up = await try1(h, () => { h.hand[0].upgraded = true; });
 o.nix = await try1(h, () => { h.block += 5; h.status.thorns = 3; S.heroes.mage.energy -= 1; }); if(h.turnDone){ dispatch({t:'resume', h:h.id}); await W(250); } o.man = h.turnDone;
 o.mend = await try1(w, () => { S.sb.essence[w.id] = (S.sb.essence[w.id] || 0) + 1; }); o.mendUse = await try1(w, () => { S.sb.essence[w.id] -= 1; }); if(w.turnDone){ dispatch({t:'resume', h:w.id}); await W(250); }
 OPT.reopen = 0; o.off = await try1(h, () => { h.energy += 1; }); OPT.reopen = 1; await rest(); o.offon = h.turnDone; h.energy -= 1; await rest(); o.on2 = h.turnDone;
 const r0 = S.round; for(const x of heroList()) if(!x.turnDone) dispatch({t:'end', h:x.id}); for(let i = 0; i < 400 && S.round === r0; i++) await W(50); o.next = S.round - r0; return o; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); errs = []
        pg = await b.new_page(viewport={'width':1280, 'height':720}); pg.set_default_timeout(110000); await pg.add_init_script("try{localStorage.setItem('dc-tips', JSON.stringify({v:1, seen:[], intro:[], tutAsked:true, tutDone:true}))}catch(e){}"); pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text else None)
        await pg.goto('file://' + GAME); await pg.wait_for_function("typeof dispatch === 'function' && typeof gemForDeck !== 'undefined'"); await pg.wait_for_timeout(1500); await pg.evaluate(START)
        if T == 'A':
            r = await pg.evaluate(A); check(not r['bad'], f"{r['n']} Gems bei allen Subklassen passen ins Deck, falsch {len(r['bad'])} {r['bad'][:6]}"); check(r['det'], 'gleicher Startwert, gleiche Gems'); print('     volle Decks', r['full'], 'Zeit je Gem', round(r['ms'], 2), 'ms'); check(r['ms'] < 8, 'schnell genug')
        if T == 'B':
            r = await pg.evaluate(B.replace('PN', os.environ.get('PN', '1')).replace('PI', os.environ.get('PI', '0'))); check(not r['bad'], f"{len(r['rows'])} Faelle: Text = Wirkung, falsch {len(r['bad'])}"); [print('      ', x) for x in r['bad'][:14]]; check(not r['lock'], f"Blood Pact und Opener passen {r['lock'][:5]}"); check(not r['weak'], f"Blood Pact staerkt jeden Imprint unter der Obergrenze {r['weak'][:8]}"); print('      ', [x for x in r['rows'] if x[1] == 0 and x[2] != 'openergem'])
        if T == 'C':
            r = await pg.evaluate(C); print('     ', json.dumps(r)); ok = [True, True, False]
            for k, t in (('energy', 'Energie'), ('card', 'neue Karte'), ('lose', 'Karte weg'), ('up', 'Karte aufgewertet'), ('mend', 'neuer Soul Mend')): check(r[k] == ok, f'{t}: Zug wieder offen')
            check(r['nix'] == [True] * 3, 'Block, Status, fremde Energie: bleibt beendet'); check(r['mendUse'] == [True] * 3, 'eigener Soul Mend verbraucht: bleibt beendet'); check(r['view'] == 'mage', 'Ansicht springt nicht um'); check('reopened' in r['btn'] and 'reop' in r['cls'], 'Knopf nennt den Grund'); check(r['off'] == [True] * 3 and r['offon'] and not r['on2'], 'Menueoption aus und wieder an'); check(r['next'] == 1, 'Runde endet normal')
        if T == 'D': await layout(pg)
        if OUT and T == 'C':
            os.makedirs(OUT, exist_ok=True); await pg.evaluate("async () => { await W(1500); await ruhe(); const h = S.heroes.knight; for(const x of heroList()) x.energy = 3; dispatch({t:'end', h:h.id}); await W(300); refreshUI(); await W(300); h.energy += 1; refreshUI(); await W(1500); }"); await pg.screenshot(path=OUT + '/zug_offen.png')
            await pg.evaluate("document.getElementById('mOptions').click()"); await pg.wait_for_timeout(300); await pg.evaluate("(() => { const m = document.getElementById('menu') || document.getElementById('mOpts').closest('.show, .ov, .overlay'); })(); [...document.querySelectorAll('button')].find(b => /^\\W*Menu$/.test(b.textContent.trim()))?.click()"); await pg.wait_for_timeout(500); await pg.evaluate("document.getElementById('mOptions').click()"); await pg.wait_for_timeout(700); await pg.screenshot(path=OUT + '/menue.png'); print('     Menue', await pg.evaluate("(() => { let e = document.getElementById('mOpts'), L = []; for(; e && e !== document.body && L.length < 4; e = e.parentElement){ const r = e.getBoundingClientRect(); L.push([e.id || e.className, Math.round(r.top), Math.round(r.bottom), e.scrollHeight, e.clientHeight]); } return L; })()"))
        check(not errs, f'keine Seitenfehler {errs[:3]}'); await b.close()
    print('ALLES OK' if not FAIL else f'{len(FAIL)} FEHLER')
async def layout(pg):
    ALL = ['soulbinder', 'knight', 'mage', 'ranger']; SP = {'soulbinder':'chainweaver', 'knight':'templar', 'mage':'elemental'}
    for co in ([x if x == 'koop' else int(x) for x in os.environ['CO'].split(',')] if 'CO' in os.environ else (1, 2, 4, 'koop')):
        pty = ALL[:4 if co == 'koop' else co]
        await pg.evaluate("""async ([P, SP, co]) => { OPT.tips = 0; const sp = {...SP, ranger:SPECS.ranger[0].id}; dispatch({t:'start', seed:5, roles:Object.fromEntries(P.map((p, i) => [p, 'host'])), party:P, specs:sp, mode:'solo'}); await W(900); hideBiomeIntro(); S.biome = 'mountain'; S.biomeIdx = 1; S.biomeOk = {}; S.room = 6; S.phase = 'map'; await startFight('normal'); await ruhe();
          if(co === 'koop'){ for(const p of P) if(p !== 'soulbinder') S.roles[p] = 'guest'; } S.active = 'soulbinder'; S.sb.essence.soulbinder = 3; refreshUI(); }""", [pty, SP, co])
        for n in ([int(x) for x in os.environ['NN'].split(',')] if 'NN' in os.environ else (1, 3, 5, 7, 10)):
            for vw, vh in ((1280, 720), (1280, 960)):
                await pg.set_viewport_size({'width':vw, 'height':vh}); await pg.wait_for_timeout(120)
                r = await pg.evaluate("""async n => { const h = S.heroes.soulbinder, K = cardPool('soulbinder', 'chainweaver'); h.hand = Array.from({length:n}, (x, i) => newCard(K[(i * 5) % K.length])); renderHand(); await W(520); const B = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, vis = e => e && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden';
                  const M = [...document.querySelectorAll('#cwMend .card')].filter(vis).map(B), m = [Math.min(...M.map(x => x[0])), Math.min(...M.map(x => x[1])), Math.max(...M.map(x => x[2])), Math.max(...M.map(x => x[3]))], hit = [], ov = (a, b) => Math.min(Math.min(a[2], b[2]) - Math.max(a[0], b[0]), Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
                  const O = {}; const add = (s, nm) => document.querySelectorAll(s).forEach((e, i) => { if(vis(e)) O[nm + i] = B(e); }); add('#heroSwitch > *', 'Held'); add('#endTurn', 'EndTurn'); add('#drawPile', 'Ziehen'); add('#discardPile', 'Ablage'); add('#vanishPile:not(.none)', 'Vanish'); add('.unit .hp', 'HP'); add('.unit .uname', 'Name'); add('.unit .statuses', 'Status'); add('#hand .card', 'Karte');
                  for(const k in O) if(ov(m, O[k]) > 2) hit.push(['Soul Mend', k, ov(m, O[k])]); const C = [...document.querySelectorAll('#hand .card')].map(B); for(const k of ['EndTurn0', 'Ziehen0', 'Ablage0', 'Vanish0', 'Held0', 'Held1', 'Held2', 'Held3']) if(O[k]) C.forEach((c, i) => { if(ov(c, O[k]) > 2) hit.push(['Karte' + i, k, ov(c, O[k])]); });
                  return {m, hit, first:C[0], last:C[C.length - 1], held:Object.keys(O).filter(k => /^Held/.test(k)).length}; }""", n)
                check(not r['hit'] and r['m'][0] >= 0, f"{co} Held(en), {n} Karten, {vw}x{vh}: Soul Mend {r['m']}, Karten {r['first'][0]} bis {r['last'][2]}, Liste {r['held']} {r['hit'][:4]}")
                if OUT and vh == 720 and n in (5, 10): os.makedirs(OUT, exist_ok=True); await pg.screenshot(path=f'{OUT}/mend_{co}_{n}.png')
                if OUT and vh == 720 and n == 5: await pg.mouse.move(275, 640); await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}/mend_{co}_hover.png'); await pg.mouse.move(640, 100)
asyncio.run(main())
