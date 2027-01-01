"""Gem Sense, Keen Eye, Prospector, Spoils of War, Haggler, Shop-Garantie, Slot Machine (01.01.2027): Chancen, Grenzen, alle Subklassen.
  GAME=/tmp/x/g.html python3 tests/tierup_t.py          Anzeige und Video: tests/tierup_film.py, Koop: tests/tierup_coop_t.py"""
import asyncio, os, json
from playwright.async_api import async_playwright
GAME = os.environ['GAME']; FAIL = []
def check(ok, m):
    print(('ok   ' if ok else 'FAIL ') + m, flush=True)
    if not ok: FAIL.append(m)
JS = r"""async () => { const o = {}, W = ms => new Promise(r => setTimeout(r, ms)), R = k => RARITY_ORDER.indexOf(CARDS[k].rarity);
 const start = async (cls, spec) => { dispatch({t:'start', seed:777, roles:{[cls]:'host'}, party:[cls], specs:{[cls]:spec}, mode:'solo'}); await W(60); return S.heroes[cls]; };
 const specs = Object.entries(SPECS).flatMap(([c, L]) => L.map(s => [c, s.id])); o.specs = specs.length;
 let h = await start('mage', 'elemental'); const T = (...n) => { S.meta = {mage:n}; };
 /* Gem Sense */ { T('FCR'); S.biomeIdx = 3; seedRng(5); let up = 0, can = 0, bad = 0; const N = 30000; for(let i = 0; i < N; i++){ const g = rollGem('gem', h); if(g.mup){ up++; if(g.mup[0] !== 'FCR' || g.mup[1] !== g.tier || g.tier > 5 || !gemFits(g.type, g.tier)) bad++; } if(g.mup || (g.tier < 5 && gemFits(g.type, g.tier + 1))) can++; }
   o.sense = [up / can, bad]; let ev = 0, mx = 0; for(let i = 0; i < 20000; i++){ const g = evGemH(h, 3); if(g.mup) ev++; if(evGemH(h, 5).tier > 5) mx++; } o.senseEv = [ev / 20000, mx]; T(); let no = 0; for(let i = 0; i < 3000; i++) if(rollGem('gem', h).mup || evGemH(h, 3).mup) no++; o.senseOff = no; T('FCR'); let sh = 0; for(let i = 0; i < 300; i++) for(const x of makeShop(h).gems) if(x.gem.mup) sh++; o.senseShop = sh; }
 /* Prospector */ { T('FNL'); h.mfxProsp = undefined; S.biomeIdx = 0; const a = evGemH(h, 2), b = evGemH(h, 2); S.biomeIdx = 1; const c = rollGem('gem', h), d = rollGem('gem', h); o.pro = [a.tier, a.mup && a.mup[0], b.tier, !!c.mup, !!d.mup]; }
 /* beide zusammen: nie zwei Stufen */ { T('FNL', 'FCR'); let two = 0; for(let i = 0; i < 4000; i++){ h.mfxProsp = undefined; if(evGemH(h, 2).tier > 3) two++; } o.both = two; }
 /* Spoils */ { const N = 30000, c = [0, 0, 0, 0, 0]; T(); S.biomeIdx = 1; for(let i = 0; i < N; i++) c[rollGem('spoilGem', h).tier - 1]++; const e = [0, 0, 0, 0, 0]; for(let i = 0; i < N; i++) e[rollGem('eliteGem', h).tier - 1]++; o.spoil = c.map(x => x / N); o.elite = e.map(x => x / N); }
 /* Keen Eye */ { let up = 0, tot = 0, bad = [], off = 0; for(const [c, s] of specs){ const q = await start(c, s); S.biomeIdx = 1; S.meta = {[c]:['FM3']}; seedRng(91); const pool = new Set(cardPool(c, q.spec));
     for(const kd of ['card', 'eliteCard', 'bossCard']) for(let i = 0; i < 900; i++){ const r = rewardChoices(c, 3, null, kd, []), k = q.mfxKE; tot++; if(k){ up++; if(r[k.i] !== k.to || R(k.to) !== R(k.from) + 1 || !pool.has(k.to)) bad.push([s, k]); } if(new Set(r.map(x => CARDS[x].name)).size !== 3) bad.push([s, r]); if(r.some(x => !pool.has(x))) bad.push([s, 'pool', r]); }
     S.meta = {}; q.mfxKE = undefined; for(let i = 0; i < 100; i++){ rewardChoices(c, 3, null, 'card', []); if(q.mfxKE) off++; } } o.eye = [up / tot, bad.slice(0, 3), bad.length, off, tot]; }
 /* Shop, alle Subklassen x Biome */ { let n = 0, bad = []; const rr = [0, 0, 0, 0, 0], ct = [0, 0, 0, 0, 0], gt = [0, 0, 0, 0, 0]; for(const [c, s] of specs){ const q = await start(c, s); S.meta = {}; for(let b = 0; b < 5; b++){ S.biomeIdx = b; seedRng(13 + b); for(let i = 0; i < 60; i++){ const z = makeShop(q); n++;
     if(!z.cards.some(x => R(x.key) >= 3)) bad.push([s, b, 'card']); if(!z.gems.slice(0, 3).some(x => x.gem.tier >= (b >= 2 ? 4 : 3))) bad.push([s, b, 'gem']); if(z.cards.length !== 3 || z.gems.length < 2 || z.gems.length > 4 || new Set(z.cards.map(x => x.key)).size !== 3) bad.push([s, b, 'n']);
     for(const x of [...z.cards, ...z.gems]) if(!(x.price > 0) || (x.gem && !gemFits(x.gem.type, x.gem.tier))) bad.push([s, b, 'x']); if([...z.cards, ...z.gems].filter(x => x.disc).length !== 2) bad.push([s, b, 'disc']); } } } o.shop = [n, bad.slice(0, 4), bad.length];
   const q = await start('mage', 'druid'); S.biomeIdx = 2; const p = nodes => { S.meta = {mage:nodes}; seedRng(44); const z = makeShop(q); return [...z.cards, ...z.gems].map(x => x.price); }, a = p([]), b = p(['FN2']); o.hag = a.every((v, i) => b[i] === Math.max(1, Math.round(v * .8))); }
 /* Slot Machine */ { const q = await start('mage', 'druid'); S.meta = {}; const fa = FASTFWD, hc = ev2HeroCheck; ev2HeroCheck = () => {}; let res = {}; for(const n of [0, 2]){ const c = {}; seedRng(3); for(let i = 0; i < 1500; i++){ q.gold = 999; q.hp = q.maxHp; const ev = {type:'fortune', picks:{}, pend:{}, fs:{[q.id]:{n, done:false, boom:false, reels:[3, 1, 2], last:null}}}; FASTFWD = true; S.event = ev; await EV3_ACT.fortune(ev, {op:'fpull'}, q); const l = ev.fs[q.id].last.split(' ')[0]; c[l] = (c[l] || 0) + 1; } res[n + 1] = c; } FASTFWD = fa; ev2HeroCheck = hc; o.slot = res; }
 o.desc = ['FM3', 'FCR', 'FNL', 'FN2', 'FK'].map(k => META_TREE[k].name + ': ' + META_TREE[k].desc); return o; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--host-resolver-rules=MAP * ~NOTFOUND']); errs = []
        pg = await b.new_page(viewport={'width':1280, 'height':720}); pg.set_default_timeout(110000); pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text else None)
        await pg.goto('file://' + GAME); await pg.wait_for_function("typeof dispatch === 'function' && typeof META_TREE !== 'undefined'"); await pg.wait_for_timeout(1500)
        r = await pg.evaluate(JS); await b.close()
    check(.09 < r['sense'][0] < .11 and r['sense'][1] == 0, f"Gem Sense {r['sense'][0]*100:.1f} % der Gems, die steigen koennen, nie ueber Legendary")
    check(.09 < r['senseEv'][0] < .11 and r['senseEv'][1] == 0, f"Gem Sense bei Event-Gems {r['senseEv'][0]*100:.1f} %, Legendary bleibt"); check(r['senseOff'] == 0 and r['senseShop'] == 0, 'ohne Talent und bei Shop-Gems keine Verwandlung')
    check(r['pro'] == [3, 'FNL', 2, True, False] or (r['pro'][:3] == [3, 'FNL', 2] and not r['pro'][4]), f"Prospector einmal je Biom {r['pro']}"); check(r['both'] == 0, 'beide Talente: nie zwei Stufen auf einmal')
    s, e = r['spoil'], r['elite']; check(s[0] == s[1] == 0 and abs(s[3] - e[3]) < .012 and abs(s[4] - e[4]) < .008 and abs(s[2] - e[0] - e[1] - e[2]) < .015, f'Spoils of War {[round(x*100,1) for x in s]} gegen Elite {[round(x*100,1) for x in e]}')
    y = r['eye']; check(.045 < y[0] < .055 and y[2] == 0 and y[3] == 0, f'Keen Eye {y[0]*100:.2f} % von {y[4]} Belohnungen, {r["specs"]} Subklassen, falsch {y[2]} {y[1]}')
    check(r['shop'][2] == 0, f"Shop-Garantie in {r['shop'][0]} Shops, Fehler {r['shop'][2]} {r['shop'][1]}"); check(r['hag'], 'Haggler -20 %')
    for n, c in r['slot'].items(): t = sum(c.values()); print('     Slot, Zug', n, {k:f'{v*100/t:.1f}%' for k, v in sorted(c.items(), key=lambda x: -x[1])})
    n1 = r['slot']['1'].get('Nothing', 0) / 1500; check(.28 < n1 < .37, f'Slot Machine: Nieten beim 1. Zug {n1*100:.1f} % (vorher 43 %)')
    print('\n'.join('     ' + d for d in r['desc'])); check(not errs, f'keine Seitenfehler {errs[:3]}')
    print('ALLES OK' if not FAIL else f'{len(FAIL)} FEHLER')
asyncio.run(main())
