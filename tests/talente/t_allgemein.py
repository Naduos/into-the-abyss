# CCR (Edelstein auf Startkarte, echter Runstart mit gueltigem Pfad, alle Subklassen) und allgemeine Kampf-Talente echt ausgespielt.   TEIL=ccr|kampf|flaeche
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tlib import *
async def ccr(t):
    await t.pg.evaluate("""window.pfad = id => { const v = {start:null}, q = ['start']; while(q.length){ const n = q.shift(); if(n === id) break; for(const m of META_TREE[n].adj) if(!(m in v)){ v[m] = n; q.push(m); } } const o = []; for(let n = id; n && n !== 'start'; n = v[n]) o.push(n); return o.reverse(); }""")
    for cls, spec in await t.pg.evaluate("Object.entries(SPECS).flatMap(([c, L]) => L.map(s => [c, s.id]))"):
        if ONLY and spec not in ONLY: continue
        N[0] += 1; R = []
        for seed in (21, 22, 23, 24):
            R.append(await t.pg.evaluate("""async ([cls, spec, seed]) => { try { cwUnlock(); } catch(e){} const los = async m => { dispatch({t:'start', seed, roles:{[cls]:'host'}, party:[cls], specs:{[cls]:spec}, mode:'solo', difficulty:'normal', diffMods:[], meta:{[cls]:m}}); await new Promise(r => setTimeout(r, 120)); return S.heroes[cls].deck.filter(c => (c.gems || []).length); };
              const a = (await los([])).length, L = await los(pfad('CCR')); if(L.length !== 1) return {ohne:a, mit:L.length}; const c = L[0], g = c.gems[0], sig = x => JSON.stringify(stats(x), (k, v) => typeof v === "function" ? undefined : v); const m = sig(c); c.gems = []; const o = sig(c); c.gems = [g]; return {ohne:a, mit:1, karte:c.key, gem:g.type, stufe:g.tier, wirkt:m !== o, passt:canSocket({...c, gems:[]}, g) || 'ja'}; }""", [cls, spec, seed]))
        ok = all(r['ohne'] == 0 and r['mit'] == 1 and r.get('wirkt') and r.get('stufe') == R[0].get('stufe') and r.get('passt') == 'ja' for r in R)
        if not ok: FAIL.append((spec, 'CCR'))
        print('OK   ' if ok else 'FAIL ', spec, 'CCR', '; '.join(f"{r.get('karte')} {r.get('gem')}{r.get('stufe')}{'' if r.get('wirkt') else ' OHNE WIRKUNG'}{'' if r.get('passt') == 'ja' else ' PASST NICHT ' + str(r.get('passt'))}" for r in R))
    print('Stufennamen', await t.pg.evaluate("typeof GEM_TIERS !== 'undefined' ? JSON.stringify(GEM_TIERS).slice(0, 200) : 0"))
# allgemeine Talente: Barbarian schlaegt, Celestial heilt, Gladiator blockt
AN = "const E = gegner(); "
async def kampf(t):
    F = t.fall
    if os.environ.get('NUR') != 'mehr':
     for n, w in (('VB1', 2), ('VB2', 2), ('VB3', 1)): await F('gladiator', n, f'Runde 1 +{w} Block', "return h.block;", None, lambda a, b, w=w: b - a == w)
    await F('gladiator', 'VB1', 'Runde 2 kein Block', "for(const e of S.enemies) e.maxHp = e.hp = 500; h.hp = h.maxHp = 300; o.hp = o.maxHp = 300; await ende(); return h.block;", None, lambda a, b: a == b)
    await F('barbarian', 'MK', 'Runde 1 +2 Energie, +1 Karte', "return [h.energy, h.hand.length];", None, lambda a, b: [b[0] - a[0], b[1] - a[1]] == [2, 1])
    K = await t.pg.evaluate("""(() => { const f = (s, p) => { const id = Object.keys(SPECS).find(c => SPECS[c].some(x => x.id === s)); return cardPool(id, s).filter(k => p(CARDS[k], stats({id:-1, key:k, gems:[]}))); }; const schlicht = (d, s) => !s.crit && !d.cwPick && !(s.kx && Object.keys(s.kx).length) && !(s.ax && Object.keys(s.ax).length);
      return {ein:f('gladiator', (d, s) => d.type === 'attack' && s.dmg > 0 && !gemMulti(s) && !s.aoe && schlicht(d, s)), mehr:f('gladiator', (d, s) => d.type === 'attack' && s.dmg > 0 && (s.hits || 1) > 1 && !s.aoe && !d.cwPick), alle:f('gladiator', (d, s) => d.type === 'attack' && s.aoe && s.dmg > 0 && !d.cwPick), block:f('gladiator', (d, s) => d.type === 'block' && s.block > 0 && schlicht(d, s)), blockAll:f('gladiator', (d, s) => d.type === 'block' && s.blockAll > 0), heil:f('celestial', (d, s) => s.heal > 0 && schlicht(d, s)), heilAll:f('celestial', (d, s) => s.healAll > 0)}; })()"""); print('Karten', {k: v[:3] for k, v in K.items()})
    def sch(k, hp=500, mx=500): return AN + f"for(const e of E){{ e.maxHp = {mx}; e.hp = {hp}; }} const c = karte(h, '{k}'), n = stats(c).hits || 1; await spiel(h, c, E[0]); return [n, ...E.map(e => {hp} - e.hp)];"
    for art, node, w in (('ein', 'MNL', 2), ('mehr', 'MNL', 1), ('alle', 'MNL', 1)):
        for k in K[art][:2]: await F('gladiator', node, f'Sharpen {art} {k}', sch(k), None, lambda a, b, w=w: b[1] - a[1] == w * a[0] and (art != 'alle' or b[2] - a[2] == w * a[0]))
    for k in K['ein'][:1] + K['mehr'][:1]:
        w = 2 if k in K['ein'] else 1; await F('gladiator', 'MN2', f'Executioner unter 25% {k}', sch(k, 100), None, lambda a, b, w=w: b[1] - a[1] == w * a[0]); await F('gladiator', 'MN2', f'Executioner ueber 25% {k}', sch(k, 200), None, lambda a, b: a == b)
    BL = AN + "h.block = o.block = 0; const c = karte(h, '%s'); await spiel(h, c, CARDS[c.key].allyTarget ? o : null); return [h.block, o.block];"
    for k in K['block'][:2]: await F('gladiator', 'VBN2', f'Bulwark einzeln {k}', BL % k, None, lambda a, b: sum(b) - sum(a) == 2)
    for k in K['blockAll'][:1]: await F('gladiator', 'VBN2', f'Bulwark alle {k}', BL % k, None, lambda a, b: [b[0] - a[0], b[1] - a[1]] == [1, 1])
    HL = AN + "h.maxHp = o.maxHp = 200; h.hp = o.hp = 150; const c = karte(h, '%s'); await spiel(h, c, CARDS[c.key].allyTarget ? o : null); return [h.hp, o.hp];"
    for k in K['heil'][:2]: await F('celestial', 'SN2', f'Soothe einzeln {k}', HL % k, None, lambda a, b: sum(b) - sum(a) == 2)
    for k in K['heilAll'][:1]: await F('celestial', 'SN2', f'Soothe alle {k}', HL % k, None, lambda a, b: [b[0] - a[0], b[1] - a[1]] == [1, 1])
    if K['heil']:
        k = K['heil'][0]; await F('celestial', 'JSV', f'Lifebond +2 empfangene Heilung {k}', AN + f"h.maxHp = o.maxHp = 200; h.hp = 150; o.hp = 190; const c = karte(h, '{k}'); await spiel(h, c, CARDS[c.key].allyTarget ? h : null); return [h.hp, o.hp];", None, lambda a, b: b[0] - a[0] == 2)
        await F('celestial', 'SK', f'Overflow: Ueberheilung wird Block, hoechstens 5 {k}', AN + f"h.hp = h.maxHp; o.hp = o.maxHp; h.block = o.block = 0; for(let i = 0; i < 3; i++){{ const c = karte(h, '{k}'); await spiel(h, c, CARDS[c.key].allyTarget ? h : null); }} return [h.block, o.block];", None, lambda a, b: a[0] == 0 and b[0] == 5)
    TOT = AN + "E[0].hp = 1; h.hp = h.maxHp - 10; h.block = 0; const v = h.hp; await spiel(h, karte(h, '%s'), E[0]); return [E[0].dead || E[0].hp <= 0, h.hp - v, h.block];" % (K['ein'] or ['strike'])[0]
    await F('gladiator', 'M1', 'Bloodletting: Kill heilt 1', TOT, None, lambda a, b: a[0] and b[0] and b[1] - a[1] == 1); await F('gladiator', 'JVM', 'Vanguard: Kill gibt 5 Block', TOT, None, lambda a, b: a[0] and b[2] - a[2] == 5)
    ST = "for(const e of S.enemies){ e.maxHp = e.hp = 500; } h.maxHp = h.hp = o.maxHp = o.hp = 300; h.block = %d; for(const e of S.enemies) e.status = {frozen:0}; await ende(); return h.block;"
    await F('barbarian', 'VBK', 'Steadfast behaelt hoechstens 5', ST % 200, None, lambda a, b: b - a == 5)
async def flaeche(t):   # Karten auf alle Gegner / alle Helden, aus allen Subklassen
    K = await t.pg.evaluate("""(() => { const o = {dmg:[], block:[], heil:[]}; for(const c of Object.keys(SPECS)) for(const {id:s} of SPECS[c]) for(const k of cardPool(c, s)){ const d = CARDS[k], x = stats({id:-1, key:k, gems:[]}); if(d.cwPick || d.unplayable) continue;
      if(d.type === 'attack' && x.aoe && x.dmg > 0 && !o.dmg.some(q => q[0] === s)) o.dmg.push([s, k]); if(d.type === 'block' && x.blockAll > 0 && !o.block.some(q => q[0] === s)) o.block.push([s, k]); if(x.healAll > 0 && !o.heil.some(q => q[0] === s)) o.heil.push([s, k]); } return o; })()"""); print({k: len(v) for k, v in K.items()})
    for s, k in K['dmg'][:3]: await t.fall(s, 'MNL', f'Sharpen alle Gegner {k}', AN + f"const c = karte(h, '{k}'), n = stats(c).hits || 1; await spiel(h, c, E[0]); return [n, ...E.map(e => 500 - e.hp)];", None, lambda a, b: all(y - x == (2 if a[0] == 1 else a[0]) for x, y in zip(a[1:], b[1:])))
    for s, k in K['block'][:3]: await t.fall(s, 'VBN2', f'Bulwark alle Helden {k}', AN + f"h.block = o.block = 0; await spiel(h, karte(h, '{k}')); return [h.block, o.block];", None, lambda a, b: [b[0] - a[0], b[1] - a[1]] == [1, 1])
    for s, k in K['heil'][:3]: await t.fall(s, 'SN2', f'Soothe alle Helden {k}', AN + f"h.maxHp = o.maxHp = 200; h.hp = o.hp = 150; await spiel(h, karte(h, '{k}'), E[0]); return [h.hp, o.hp];", None, lambda a, b: [b[0] - a[0], b[1] - a[1]] == [1, 1])
if __name__ == '__main__': lauf([{'ccr': ccr, 'kampf': kampf, 'flaeche': flaeche}[os.environ.get('TEIL', 'ccr')]])
