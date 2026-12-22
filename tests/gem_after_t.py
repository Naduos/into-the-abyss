"""Gem-Audit, Nachlauf: Gems, deren Wirkung erst spaeter kommt (Powers, "naechste Schadenskarte", Zugende ...).
Je Paar Karte+Gem: Kampfzustand sichern, _seed fest, Karte spielen, dann fester Nachlauf (Angriff, Klassenkarten, Heilung, HP-Verlust, Zugende, Gegnerzug, naechster Zugbeginn); einmal ohne, einmal mit Gem. Unterschied = Gem wirkt.
Eingabe PAIRS=datei.json [[char, spec, karte, gem], ...], Teil PART=i/n, Ausgabe OUTF. GAME_URL wie gem_audit_t.py."""
import asyncio, sys, os, json, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
from cwlib import *
from cwj import HELP
JS = r"""async ([hid, key, gt, wrath]) => {
  const SKIP = new Set(['el', 'node']), cl = o => { try { return JSON.parse(JSON.stringify(o, (k, v) => SKIP.has(k) || v instanceof Node || typeof v === 'function' ? undefined : v)); } catch(e){ return undefined; } };
  if(!window.GA0){ GA0 = {heroes:{}, en:[...S.enemies], es:S.enemies.map(cl), s:{}}; for(const u of heroList()) GA0.heroes[u.id] = cl(u); for(const k in S) if(typeof S[k] !== 'object' && typeof S[k] !== 'function') GA0.s[k] = S[k]; GA0.sb = cl(S.sb); }
  const put = (o, src) => { const c = cl(src); for(const k of Object.keys(o)) if(!SKIP.has(k) && typeof o[k] !== 'function' && !(o[k] instanceof Node) && !(k in c)) delete o[k]; for(const k in c) o[k] = c[k]; };
  const restore = () => { S.enemies.length = 0; GA0.en.forEach((e, i) => { S.enemies.push(e); put(e, GA0.es[i]); e.dead = false; e.maxHp = 5000; e.hp = 2400; e.block = 0; e.status = {poison:6, burn:6, bleed:6, mark:25, dream:9, ice:2, weak:3, vulnerable:3}; });
    for(const u of heroList()){ put(u, GA0.heroes[u.id]); u.maxHp = 300; u.hp = 60; u.block = 20; u.dead = false; u.energy = 9; u.hand = []; u.servants = u.servants || []; if(u.m2) u.m2.wrath = 0; if(u.sg){ u.sg.cheer = 6; }
      u.draw = u.deck.concat(u.deck).slice(0, 14).map((c, i) => ({...cl(c), id:900000 + i + heroList().indexOf(u) * 100, gems:[]})); u.discard = []; u.status = {...(u.status || {}), depth:20, thorns:6, momentum:6, block:undefined}; delete u.status.block; }
    for(const k in GA0.s) S[k] = GA0.s[k]; S.sb = cl(GA0.sb) || S.sb; S.pendingFx = []; S.gold = 100; const h = S.heroes[hid]; if(wrath && h.m2) h.m2.wrath = 1; _seed = 4711; uid = 700000; };
  const wait = async n => { for(let i = 0; i < n && busy(); i++) await sleep(30); };
  const snap = () => { const o = {}; for(const u of heroList()){ o[u.id + '.hp'] = u.hp; o[u.id + '.blk'] = u.block; o[u.id + '.en'] = u.energy; o[u.id + '.hand'] = u.hand.map(c => c.key + (c.cost ?? '')).join(','); for(const k in u.status){ const v = u.status[k]; o[u.id + '.s.' + k] = typeof v === 'object' ? JSON.stringify(v) : v; } o[u.id + '.sv'] = (u.servants || []).length; }
    S.enemies.forEach((e, i) => { o['e' + i + '.hp'] = e.hp; for(const k in e.status){ const v = e.status[k]; o['e' + i + '.' + k] = typeof v === 'object' ? JSON.stringify(v) : v; } }); o.gold = S.gold; return o; };
  const play = async (h, k, gems) => { const c = T.put(h.id, k, {gems}), d = CARDS[k]; h.energy = 9; let t; const al = heroList().find(u => u.id !== h.id);
    if(!wrath && (d.allyTarget || d.heroTarget || /Any hero/.test(cardDesc(c)))) t = al.id; else { try { if(needsTarget(stats(c)) || d.type === 'attack' || wrath) t = S.enemies[0].id; } catch(e){} }
    if(d.selfOnly) t = undefined; try { await Promise.race([dispatch({t:'play', h:h.id, card:c.id, target:t, opt:'off'}), sleep(3500)]); } catch(e){ return 'ERR ' + e.message; } await wait(100);
    const inHand = h.hand.some(x => x.id === c.id); if(inHand) h.hand = h.hand.filter(x => x.id !== c.id); return inHand ? 'nicht gespielt' : ''; };
  const run = async gems => { restore(); const h = S.heroes[hid], out = []; const st = await play(h, key, gems); out.push(snap()); if(st) return {st, out};
    const seen = new Set([key]), ks = ['axecleave']; for(const c of h.deck) if(!seen.has(c.key) && ks.length < 5){ seen.add(c.key); ks.push(c.key); }
    const X = {druid:['sp_wolf', 'sp_spider'], thief:['th2_knucklebones'], rift:['ra_riftshot'], elemental:['frostneedle'], dreamweaver:['dreamseed'], melody:[], tidecaller:['summonspawn'], acolyte:[]}[h.spec] || []; for(const k of X) if(CARDS[k] && k !== key) ks.push(k);
    for(const k of ks){ await play(h, k, []); } out.push(snap());
    try { S.actor = h; const al = heroList().find(u => u.id !== hid); heal(al, 9); heal(h, 4); loseHP(h, 3); if(h.sanity !== undefined && typeof loseSanity === 'function') loseSanity(h, 1); } catch(e){} await wait(40); out.push(snap());
    const r0 = S.round; for(const u of heroList()) if(!u.ended && !u.dead && !u.turnDone){ try { await Promise.race([dispatch({t:'end', h:u.id}), sleep(6000)]); } catch(e){} }
    for(let i = 0; i < 260 && (busy() || S.phase !== 'hero' || S.round === r0); i++) await sleep(40); await sleep(150); out.push(snap()); return {st:'', out, r:S.round - r0}; };
  const g = {type:gt, tier:Math.max(3, GEM_TYPES[gt].minTier || 1), id:77};
  if((() => { restore(); const c = {id:5, key, gems:[]}; return canSocket(c, g); })()) return {st:'gesperrt'};
  const BK = key + '|' + wrath, BC = window.__gaBase = window.__gaBase || {}; const A = BC[BK] || (BC[BK] = await run([])), B = await run([g]);   // Lauf ohne Gem je Karte nur einmal (fester Startwert)
  if(A.st || B.st) return {st:A.st || B.st};
  const d = {}; ['play', 'karten', 'heil', 'runde'].forEach((n, i) => { const a = A.out[i], b = B.out[i]; if(!a || !b) return; for(const k of new Set([...Object.keys(a), ...Object.keys(b)])) if(a[k] !== b[k]) (d[n] = d[n] || {})[k] = [a[k], b[k]]; });
  return {st:'', d, r:[A.r, B.r]}; }"""
async def main():
    pairs = json.load(open(os.environ['PAIRS'])); i, n = map(int, os.environ.get('PART', '0/1').split('/')); out = []; cur = None; b = None; t0 = time.time()
    mine = [x for j, x in enumerate(sorted(pairs, key=lambda x: (str(x[1]), x[0], x[2]))) if j * n // len(pairs) == i]
    async with async_playwright() as p:
        for ch, sp, key, g, *w in mine:
            for tr in (0, 1):
                if cur != (ch, sp) or tr:
                    if b:
                        try: await b.close()
                        except Exception: pass
                    b, pg, errs = await boot(p, (ch,) + tuple(x for x in ('knight', 'mage', 'ranger') if x != ch)[:2], 21, extra={ch: sp} if sp else {}); await pg.evaluate(HELP); cur = (ch, sp)
                try: r = await asyncio.wait_for(pg.evaluate(JS, [ch, key, g, (w or [0])[0]]), 60)
                except Exception as e: r = {'st': 'ERR ' + str(e)[:90]}
                if not r['st'] or r['st'] == 'gesperrt': break
            out.append([ch, sp, key, g, (w or [0])[0], r]); json.dump(out, open(os.environ["OUTF"], "w"))
        if b: await b.close()
    print('Teil', i, len(out), 'Paare', int(time.time() - t0), 's')
asyncio.run(main())
