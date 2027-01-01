"""Edelsteine, die erst spaeter wirken (Haste, Overture, Retain, Finale), auf ALLEN Karten der drei Soulbinder-Klassen, im echten Kampfablauf (Kampfstart, Zugende, naechster Zug).
  GAME=/tmp/x/g.html python3 tests/soulbinder_gems_spaet_t.py      ergaenzt soulbinder_gems_t.py voll; SPEC=runebinder GEM=haste,finalegem teilt auf"""
import asyncio, os, sys, re
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
from cwlib import *
from cwj import HELP
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'soulbinder_gems_t.py'), encoding='utf-8').read(); JS0 = SRC.split('JS0 = r"""')[1].split('"""')[0].replace('ONLY', os.environ.get('ONLY') or '.')
JS = r"""async ([spec, gem, tier]) => { const W = async (f, n = 400) => { for(let i = 0; i < n; i++){ if(f()) return true; await sleep(10); } return false; };
 const h = S.heroes.soulbinder, bad = [], out = {n:0, bad, gesperrt:0}; FASTFWD = true; PREVIEW = false; h.spec = spec; const old = h.deck;
 const fit = (k, v) => { const c = SBQ.mk(k, v); h.deck.push(c); const g = {type:gem, tier, id:7}, r = canSocket(c, g); h.deck.pop(); if(r){ out.gesperrt++; return null; } c.gems = [g]; return c; };
 const L = SBQ.keys.filter(k => k.startsWith('sb_') || SBQ.spec(k) === spec).flatMap(k => [fit(k, 0), fit(k, 3)]).filter(Boolean); out.n = L.length;
 const ruhe = () => { for(const u of heroList()){ u.dead = false; u.maxHp = 9000; u.hp = 9000; } };
 const fight = async cards => { await W(() => !busy()); ruhe(); h.deck = [...Array.from({length:25}, () => newCard('sb_soullash')), ...cards]; S.enemies.length = 0; await startFight('normal'); await W(() => S.phase === 'hero' && !busy()); for(const e of S.enemies){ e.maxHp = e.hp = 90000; } };
 const ende = async () => { ruhe(); const r0 = S.round; for(const u of living()) await dispatch({t:'end', h:u.id}); const ok = await W(() => S.phase === 'hero' && S.round > r0 && !busy(), 1500); ruhe(); return ok; };
 try {
  if(gem === 'haste' || gem === 'overturegem') for(let i = 0; i < L.length; i += tier >= 6 ? 1 : 4){ const B = L.slice(i, i + (tier >= 6 ? 1 : 4));   /* prismatisch: jede Kopie zieht zusaetzlich Karten, mehrere fuellen die Hand */ await fight(B); for(const c of B){ const x = h.hand.find(q => q.id === c.id); if(!x) bad.push([c.key, c.upgraded, 'nicht in der Starthand']); else if(gem === 'overturegem'){ const d = {...x, gems:[]}, a = stats(x).cost, b = stats(d).cost, w = Math.max(0, b - (tier >= 6 ? 2 : 1)); if(a !== w) bad.push([c.key, c.upgraded, `Kosten ${b} -> ${a}, erwartet ${w}`]); } } }
  if(gem === 'retaingem'){ await fight([]); for(let i = 0; i < L.length; i += 5){ const B = L.slice(i, i + 5); h.hand = B.concat(newCard('sb_soullash')); const frei = h.hand[h.hand.length - 1].id; if(!await ende()){ bad.push(['Zugende haengt', i]); break; } for(const c of B) if(!h.hand.some(q => q.id === c.id)) bad.push([c.key, c.upgraded, 'nicht behalten']); if(h.hand.some(q => q.id === frei)) bad.push(['Gegenprobe: Karte ohne Retain blieb']); h.discard = []; h.draw = Array.from({length:25}, () => newCard('sb_soullash')); } }
  if(gem === 'finalegem'){ await fight([]); const so = gm3FinSum([{type:gem, tier}]); out.soll = so;
   for(const c0 of L){ ruhe(); T.clean(); h.turnDone = false; h.energy = 10; h.hand = [c0]; const o = T.put('knight', 'sb_soullash'), o2 = T.put('mage', 'sb_soullash'), o4 = T.put('ranger', 'sb_soullash'); T.put('soulbinder', 'sb_soullash'); h.finLast = null; let cwp; const k = c0.key;
     if(/^cw/.test(k)){ T.edge(c0, o); cwPrimeCard(c0.id, true); T.edge(o2, o4); cwGainEssence(h, 1); const m = CARDS[k].cwPick; if(m) cwp = cwPickEligible(m, h, c0).slice(0, m === 'union' ? 2 : 1).map(y => y.id || y.c.id); }
     if(/^rb/.test(k)){ h.discard.push(newCard('sb_soullash')); S.rbImp = {}; for(const y of [c0, o, h.draw[0], h.discard[0]]) try { rbGive(y, 'edge', {v:2, ch:2, by:h.id, manual:true}); } catch(e){} }
     if(/eternalinscription/.test(k)) for(const u of heroList()) for(const y of u.hand) if(!u.deck.includes(y)) u.deck.push(y);
     await T.play('soulbinder', c0, undefined, cwp ? {cwp} : {}); await W(() => !busy()); if(h.hand.some(q => q.id === c0.id)){ bad.push([k, c0.upgraded, 'nicht ausgespielt']); continue; }
     if(JSON.stringify(h.finLast) !== JSON.stringify(so)) bad.push([k, c0.upgraded, 'Finale nicht vorgemerkt ' + JSON.stringify(h.finLast)]); }
   const zug = async g => { await fight([]); const c = newCard('sb_soullash'); c.gems = g; h.hand = [c]; h.energy = 5; h.block = 0; h.draw = Array.from({length:25}, () => newCard('sb_soullash')); await T.play('soulbinder', c, S.enemies[0].id); h.energy = 0; await ende(); return [h.hand.length, h.energy, h.block]; };
   const a = await zug([]), b = await zug([{type:gem, tier, id:7}]); out.zug = [a, b]; if(b[0] - a[0] !== so.draw || b[1] - a[1] !== (so.en || 0) || b[2] - a[2] < (so.blk || 0)) bad.push(['naechster Zug', JSON.stringify([a, b, so])]); }
 } catch(e){ bad.push(['Ausnahme', String(e && e.stack || e).slice(0, 300)]); } h.deck = old; return out; }"""
async def main():
    fehl = 0
    async with async_playwright() as p:
        b, pg, errs = await boot(p); pg.set_default_timeout(0); await pg.evaluate(JS0); await pg.evaluate(HELP)
        for spec in (os.environ.get('SPEC') or 'chainweaver,runebinder,soulforger').split(','):
            for gem, ts in (('haste', (5,)), ('retaingem', (3,)), ('finalegem', (3, 4, 5, 6)), ('overturegem', (5, 6))):
                if os.environ.get('GEM') and gem not in os.environ['GEM'].split(','): continue
                for t in ts:
                    try: r = await asyncio.wait_for(pg.evaluate(JS, [spec, gem, t]), 200)
                    except Exception as e: r = {'n': 0, 'bad': [[str(e)[:200]]], 'gesperrt': 0}
                    fehl += len(r['bad']); print('FEHL' if r['bad'] else 'ok  ', spec, gem, t, f"{r['n']} Karten, {r['gesperrt']} gesperrt", r.get('soll', ''), r.get('zug', ''), flush=True)
                    for x in r['bad'][:12]: print('       ', x)
        ee = [e for e in errs if 'ERR_' not in e and 'hatk' not in e]; print('Seitenfehler', ee[:5]); await b.close()
    sys.exit(1 if fehl else 0)
asyncio.run(main())
