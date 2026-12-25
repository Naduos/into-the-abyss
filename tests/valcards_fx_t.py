"""Messlauf: echte Wirkung von Value auf jeder Karte mit Value-Sockel (normale Variante, Foil-Stichprobe).
Je Karte: einmal ohne, einmal mit Value (Tier 2) ausspielen, Summe aus Schaden + Block + Heilung (+ Status-/Diener-/HoT-Signatur) vergleichen.
Ergebnis: /tmp/valfx/result.json (+ result.txt). Aufruf: GAME_URL=file:///tmp/cwx/g.html python3 tests/valcards_fx_t.py  (langsam, ~30-60 min)
Klassen: OK (Wirkung steigt), NOFX (Text aendert sich, Wirkung nicht), WRONG (Wirkung sinkt), UNPLAYABLE (nicht spielbar im Standardzustand)."""
import asyncio, sys, os, json, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chain'))
from cwlib import *
from cwj import HELP
OUT = '/tmp/valfx' + ('_deep' if os.environ.get('DEEP') else ''); os.makedirs(OUT, exist_ok=True)
ONLY = os.environ.get('ONLY'); DEEP = os.environ.get('DEEP'); LIMIT = int(os.environ.get('LIMIT', '0'))
LIST = r"""() => { const G = {type:'damage', tier:2, id:1}, o = []; for(const k of Object.keys(CARDS)){ const d = CARDS[k]; if(d.curse) continue; let r; try { r = canSocket({...newCard(k), gems:[]}, G); } catch(e){ continue; } if(r) continue;
  const sp = d.spec || null, ch = d.char || (d.spec && (EXP_SPEC_CHAR[d.spec])) || null; o.push([k, sp, ch]); } return o; }"""
RUN = r"""async ([keys, foilSample, deepMode]) => {
  const G = {type:'damage', tier:2, id:1}, res = [];
  const num = (o, dep) => { if(o == null || dep > 3) return 0; if(typeof o === 'number') return o; if(typeof o !== 'object') return 0; let s = 0; for(const k in o){ if(k === 'el' || k === 'node') continue; try { s += num(o[k], dep + 1); } catch(e){} } return s; };
  const snap = () => { const H = heroList(), E = S.enemies; return {en:E.reduce((a, e) => a + Math.max(0, e.hp), 0), blk:H.reduce((a, u) => a + (u.block || 0), 0), hp:H.reduce((a, u) => a + u.hp, 0),
    st:H.concat(E).reduce((a, u) => a + num(u.status, 0) + num(u.servants && u.servants.map(x => x.atk), 0) + num(u.m2hot, 1) + num(u.m2later, 1), 0) + num(S.pendingFx && S.pendingFx.map(f => f.n), 0)}; };
  const reset = () => { T.clean(); for(const u of heroList()){ u.maxHp = 300; u.hp = 40; u.block = 20; u.dead = false; u.energy = 10; u.gold = 500; u.sanity = 100; u.status.depth = 30; if(u.sg){ u.sg.cheer = 10; u.sg.boo = 10; } u.status = {depth:30}; u.servants = []; u.hand.length = 0; u.m2hot = []; u.m2later = []; }
    for(const e of S.enemies){ e.dead = false; e.maxHp = 5000; e.hp = 5000; e.block = 0; e.status = {poison:10, burn:10, bleed:10, mark:15, dream:5, ice:2}; } S.pendingFx = []; };
  const once = async (hid, key, gems, up, foil, deep) => { reset(); const h = S.heroes[hid]; try { if(CARDS[key].sacrifice || CARDS[key].sacAll || /servant/i.test(JSON.stringify(CARDS[key]).slice(0, 400))){ for(let i = 0; i < 2; i++) summonServant(h, Object.keys(SERVANTS)[0]); } } catch(e){} const c = T.put(hid, key, {gems, upgraded:!!up, foil:!!foil}); const s = stats(c), d = CARDS[key];
    const tgt = (d.allyTarget || d.heroTarget || (d.target && /hero/i.test(d.target))) ? (heroList().find(u => u.id !== hid) || h).id : undefined;
    const t = tgt !== undefined ? tgt : T.tgt(c); const a = snap();
    try { await Promise.race([dispatch({t:'play', h:hid, card:c.id, target:t, opt:'off'}), sleep(4000)]); } catch(e){ return {err:String(e).slice(0, 80)}; }
    for(let i = 0; i < 100 && busy(); i++) await sleep(40);
    const played = !h.hand.some(x => x.id === c.id);
    if(deep){ try { const atk = h.deck.find(x => CARDS[x.key].type === 'attack' && CARDS[x.key].dmg > 0 && x.key !== key); if(atk){ const f = T.put(hid, atk.key, {}); h.energy = 10; await Promise.race([dispatch({t:'play', h:hid, card:f.id, target:S.enemies[0].id, opt:'off'}), sleep(4000)]); for(let i = 0; i < 100 && busy(); i++) await sleep(40); }
      const r0 = S.round; for(const u of heroList()) if(!u.turnDone) dispatch({t:'end', h:u.id}); for(let i = 0; i < 300 && !(S.round > r0 && S.phase === 'hero' && !busy()); i++) await sleep(50); } catch(e){} }
    const b = snap();
    return {played, dmg:a.en - b.en, blk:b.blk - a.blk, heal:b.hp - a.hp, st:b.st - a.st, M:(a.en - b.en) + (b.blk - a.blk) + (b.hp - a.hp)}; };
  const hid = Object.keys(S.heroes)[0];
  for(const [key, hidx] of keys){ const hh = hidx; const r = {key};
    try { for(const [up, foil] of (foilSample ? [[0, 0], [0, 1]] : [[0, 0]])){ const tag = foil ? 'foil' : 'n'; let ok = null, last = null;
        for(let t = 0; t < 3 && ok !== 'OK'; t++){ const A = await once(hh, key, [], up, foil, deepMode), B = await once(hh, key, [G], up, foil, deepMode); last = [A, B];
          if(A.err || B.err){ ok = 'ERR'; break; } if(!A.played || !B.played){ ok = 'UNPLAYABLE'; break; }
          if(B.M > A.M || B.st !== A.st) ok = 'OK'; else if(B.M < A.M) ok = 'WRONG'; else ok = 'NOFX'; }
        r[tag] = ok; r[tag + 'd'] = last; } } catch(e){ r.err = String(e).slice(0, 100); }
    res.push(r); }
  return res; }"""
async def main():
    global ALLSPECS
    t0 = time.time(); res = {}
    async with async_playwright() as p:
        b, pg, errs = await boot(p, ('knight', 'mage', 'ranger'), 21); await pg.evaluate(HELP)
        lst = await pg.evaluate(LIST); ALLSPECS = set(await pg.evaluate('Object.keys(EXP_SPEC_CHAR)')); await b.close()
    if ONLY: lst = [x for x in lst if x[0] in ONLY.split(',')]
    groups = {}
    SPECCHAR = {}
    for k, sp, ch in lst: groups.setdefault((ch or 'knight', sp), []).append(k)
    if os.environ.get('TEIL'): i, m = map(int, os.environ['TEIL'].split('/')); groups = {g:groups[g] for g in sorted(groups, key=str)[i - 1::m]}   # TEIL=1/4: jede vierte Gruppe, parallel laufen lassen
    print(len(lst), 'Karten,', len(groups), 'Gruppen', flush=True)
    n = 0
    async with async_playwright() as p:
        for (ch, sp), keys in sorted(groups.items(), key=lambda x: str(x[0])):
            if ch not in DEFSPEC_ALL: ch = 'knight'
            party = (ch,) + tuple(x for x in ('knight', 'mage', 'ranger') if x != ch)[:2]
            extra = {ch: sp} if sp and sp in ALLSPECS else {}
            for i in range(0, len(keys), 25):
                chunk = keys[i:i + 25]
                try:
                    b, pg, errs = await boot(p, party, 21, extra=extra); await pg.evaluate(HELP)
                    r = await pg.evaluate(RUN, [[[k, ch] for k in chunk], ((n % 10) == 0 and not DEEP) or bool(os.environ.get('FOILALL')), bool(DEEP)])
                    for x in r: res[x['key']] = x
                    await b.close()
                except Exception as e:
                    for k in chunk: res.setdefault(k, {'key':k, 'n':'CRASH ' + str(e)[:80]})
                    try: await b.close()
                    except Exception: pass
                n += len(chunk); json.dump(res, open(OUT + '/result.json', 'w'))
                print(ch, sp, n, 'von', len(lst), int(time.time() - t0), 's', flush=True)
    summ = {}
    for k, x in res.items():
        c = x.get('n') or ('ERR' if x.get('err') else 'CRASH'); summ.setdefault(c, []).append(k)
    with open(OUT + '/result.txt', 'w') as f:
        for c, ks in summ.items(): f.write(f'{c} {len(ks)}: {" ".join(sorted(ks))}\n')
        for k, x in res.items():
            if x.get('foil') not in (None, 'OK') and x.get('foil') != x.get('n'): f.write(f'FOILDIFF {k} n={x.get("n")} foil={x.get("foil")}\n')
    print({c: len(v) for c, v in summ.items()})
DEFSPEC_ALL = ('knight', 'mage', 'assassin', 'ranger', 'brawler', 'soulbinder', 'eldritch', 'singer')
asyncio.run(main())
