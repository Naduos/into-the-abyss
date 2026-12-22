"""Strenge Auswertung von gem_audit_t.py play mit ALL=1 (GAOUT, Vorgabe /tmp/ag/gems): je Gem die erwartete Groesse und Schrittweite laut Gem-Text (Teststufe = max(minTier, 2)).
NOFX = keine Wirkung, MISS = erwartetes Feld unveraendert, STEP = Zuwachs kein Vielfaches des Gem-Werts, NEG = Rueckgang. python3 tests/gem_audit_an2.py [gem]"""
import json, glob, collections, sys, os
D = os.environ.get('GAOUT', '/tmp/ag/gems')
E = {'poison':(['e.poison'],2),'toxingem':(['e.poison'],3),'burn':(['e.burn'],2),'pyregem':(['e.burn'],1),'ice':(['e.ice','e.frozen'],1),'glaciergem':(['e.ice','e.frozen'],1),'bleedgem':(['e.bleed'],4),'markgem':(['e.mark'],5),
 'virulgem':(['e.dbVir'],0),'debtgem':(['e.owed'],1),'dreamgem':(['e.dream'],1),'protection':(['p.blk','a.blk'],0),'knowledge':(['hand'],1),'energy':(['p.en'],1),'infinite':(['p.en'],1),'vampire':(['p.hp'],0),
 'lightning':(['e.hp'],0),'holygem':(['p.s.thorns'],2),'flowgem':(['p.s.momentum'],0),'aegisgem':(['p.blk','a.blk'],2),'naturegem':(['p.hp','a.hp'],3),'wardinggem':(['p.s.gmWard'],1),'secondwindgem':(['p.hp'],0),'stoneskingem':(['p.s.gmSkin'],0),
 'bulwarkgem':(['p.s.gmBwk','a.s.gmBwk'],0),'echogem':(['hand'],0),'flurrygem':(['e.hp'],0),'swiggem':(['e.hp'],0),'damage':(['e.hp','p.blk','a.blk','p.hp','a.hp'],0),'linkgem':(['e.hp','p.blk','a.blk','p.hp','a.hp'],0),'glorygem':(['e.hp','p.blk','a.blk'],0),
 'harmonygem':(['p.blk','a.blk'],4),'bloodpactgem':(['p.hp'],0),'snipergem':(['e.hp'],0),'mfdgem':(['e.hp'],0),'depthgem':(['e.hp'],0),'riftgem':(['e.hp'],0),'blightgem':(['e.hp'],0),'ragegem':(['e.hp'],0)}
WHITE = {'haste','retaingem','finalegem','overturegem'}   # wirken erst bei Kampfbeginn/Zugende: Modus scen
res = {}
for f in glob.glob(D + '/play_*.json'):
    try: res.update(json.load(open(f)))
    except Exception: pass
T = collections.defaultdict(collections.Counter); X = collections.defaultdict(lambda: collections.defaultdict(list)); base = []; n = 0
for key, x in res.items():
    k = key.split('/', 2)[2]
    if x.get('err') or not x.get('g'): base.append((k, x.get('err') or str(x.get('base'))[:60])); continue
    for g, v in x['g'].items():
        n += 1
        if 'blocked' in v: T[g]['gesperrt'] += 1; X[g]['gesperrt'].append(k + ' [' + v['blocked'] + ']'); continue
        if 'st' in v: T[g][v['st']] += 1; X[g][v['st']].append(k); continue
        d = v['diff']; c = 'OK'
        if not d: c = 'WARTET' if g in WHITE else 'NOFX'
        elif g in E and g not in WHITE:
            F, st = E[g]; s = [d[f] for f in F if f in d]
            if not s: c = 'MISS'
            elif st and any(abs(q) % st for q in s): c = 'STEP'
            elif g not in ('bloodpactgem',) and not any((q < 0 if f == 'e.hp' else q > 0) for f, q in ((f, d[f]) for f in F if f in d)): c = 'NEG'
        T[g][c] += 1
        if c != 'OK': X[g][c].append(k + ('' if not d else ' ' + json.dumps({a: b for a, b in d.items() if 'sig' not in a})[:130]))
print(len(res), 'Karten,', n, 'Kombinationen; ohne Ergebnis:', len(base)); only = sys.argv[1] if len(sys.argv) > 1 else None
if only == 'base': print('\n'.join(map(str, base))); sys.exit()
for g in sorted(T):
    if only and g != only: continue
    print(f'{g}: {dict(T[g])}')
    for c in X[g]:
        if c in ('gesperrt', 'WARTET') and not only: continue
        print('   ' + c + ': ' + '; '.join(X[g][c][:400 if only else 7]))
