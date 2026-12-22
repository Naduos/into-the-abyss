"""22.12.: Gems auf Karten, deren Schaden spaeter faellt (ev2/c30/gem_defer.js). Aufruf: GAME=kopie.html python3 tests/gem_defer_t.py"""
import asyncio, os, sys
os.environ.setdefault('GAME_URL', 'file://' + os.environ.get('GAME', '/home/claude/src/game.html')); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
from cwlib import *
FAIL = []
JS = """async ([hid, key, gems, opt, follow, n]) => { const W = async () => { for(let i = 0; i < 200 && busy(); i++) await sleep(30); }; await W();
  const h = S.heroes[hid], e = alive()[0]; for(const x of S.enemies){ x.maxHp = 5000; x.hp = 3000; x.block = 0; x.status = {}; } h.maxHp = 300; h.hp = 200; h.block = 0; h.status = {}; h.kxNext = []; h.c3cr = {}; h.energy = 10; h.hand = []; h.turnDone = false; _seed = 99;
  if(S.sb){ S.sb.edges = {}; }
  const put = (k, g) => { const c = {id:uid++, key:k, gems:(g || []).map((x, i) => ({type:x, tier:3, id:uid++}))}; h.hand.push(c); return c; };
  const play = async (c, t) => { h.energy = 10; await dispatch({t:'play', h:hid, card:c.id, target:t, opt:opt || undefined}); await W(); };
  const ok = gems.every(g => !canSocket({id:1, key, gems:[]}, {type:g, tier:3})); if(!follow) follow = h.deck.find(c => CARDS[c.key].type === 'attack' && CARDS[c.key].dmg > 0).key; const F = Array.from({length:n || 1}, () => put(follow)); const c = put(key, gems);
  const txt = cardDesc(c).replace(/<[^>]+>/g, ''); await play(c); const o = []; const E = () => S.enemies.reduce((a, x) => a + (x.status.poison || 0), 0), H = () => S.enemies.reduce((a, x) => a + x.hp, 0);
  for(const f of F){ const p = E(), d = H(), q = h.hp; if(h.hand.includes(f)) await play(f, e.id); o.push([E() - p, d - H(), h.hp - q]); }
  return {ok, txt, o}; }"""
def ck(ok, m):
    print(('OK   ' if ok else 'FAIL ') + m); ok or FAIL.append(m)
async def main():
    async with async_playwright() as p:
        (b, A, e1), (bb, C, e2) = await asyncio.gather(boot(p, ('knight', 'mage'), 21, extra={'knight':'barbarian'}), boot(p, ('soulbinder', 'knight'), 21, extra={'soulbinder':'chainweaver', 'knight':'gladiator'}))
        r = lambda pg, *a: pg.evaluate(JS, list(a))
        b0 = await r(A, 'knight', 'bbloodlust', [], '', 'axecleave', 2); b1 = await r(A, 'knight', 'bbloodlust', ['poison'], '', 'axecleave', 2); b2 = await r(A, 'knight', 'bbloodlust', ['damage'], '', 'axecleave', 2); b3 = await r(A, 'knight', 'bbloodlust', ['vampire'], '', 'axecleave', 2)
        print(b0, b1, b2, b3, sep='\n')
        ck(b1['ok'] and b1['o'][0][0] > 0 and b1['o'][1][0] == 0, 'Bloodlust Poison: genau die naechste Schadenskarte vergiftet'); ck(b2['ok'] and b2['o'][0][1] > b0['o'][0][1] and b2['o'][1][1] == b0['o'][1][1], 'Bloodlust Damage: naechste Schadenskarte staerker')
        ck(not b3['ok'] and b3['o'][0][2] > b0['o'][0][2], 'Bloodlust Vampire: gesperrt wie bei allen Verstaerkern, ein schon eingesetzter Gem wirkt aber')
        g1 = await r(C, 'knight', 'gadapt', ['poison'], 'gOff', '', 3); g2 = await r(C, 'knight', 'gadapt', ['poison'], 'gDef', '', 2); print(g1, g2, sep='\n')
        ck(g1['ok'] and [x[0] > 0 for x in g1['o']] == [True, True, False], 'Battle Adaptation Poison: genau die naechsten 2 Schadenskarten'); ck(all(x[0] == 0 for x in g2['o']), 'Battle Adaptation Block-Wahl: kein Gift')
        k = await C.evaluate("""()=>{ const c={id:9001,key:'cw_barbedknot',gems:[{type:'poison',tier:3,id:1},{type:'damage',tier:3,id:2}]}; const s=stats(c), e=alive()[0]; e.maxHp=5000; e.hp=3000; e.block=0; e.status={}; const h=S.heroes.soulbinder; window.sbOnComplete({by:h.id,burst:7,cr:s.carry},h,null); return [s.carry, 3000-e.hp, e.status.poison||0]; }"""); print(k)
        ck(k[1] == 10 and k[2] > 0, 'Barbed Knot: Knoten platzt mit Damage und Poison')
        z = await C.evaluate("['guardianoath','sfg_take','rb_greaterinscription','cw_soulretribution'].map(k=>['poison','burn','ice','lightning','vampire'].filter(g=>!canSocket({id:1,key:k,gems:[]},{type:g,tier:3})))"); ck(all(not x for x in z), f'wirkungslose Gems gesperrt {z}')
        m = await C.evaluate("['ko_lastresort','ko_round1'].map(k=>{const f=k==='ko_lastresort'?'c3n':'c3l',v=g=>stats({id:1,key:k,gems:g}).ax[f];return [v([]),v([{type:'bloodpactgem',tier:3,id:1}])]})"); ck(all(x[0] == x[1] > 0 for x in m), f'Max-HP-Verlust waechst nicht durch Blood Pact {m}')
        errs = [x for x in e1 + e2 if 'ERR_FAILED' not in str(x)]; ck(not errs, f'keine Seitenfehler {errs[:3]}'); await b.close(); await bb.close()
    raise SystemExit(1 if FAIL else 0)
asyncio.run(main())
