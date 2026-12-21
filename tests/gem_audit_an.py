"""Auswertung von /tmp/ga/play*.json (gem_audit_t.py play): je Gem-Typ: OK / NOFX (setzbar, keine Wirkung) / MISS (Wirkung ausserhalb der erwarteten Zustandsfelder)."""
import json, glob, collections, sys
EXP = {'protection':['p.blk','a.blk','p.s.gmWard','a.s.gmWard'], 'knowledge':['hand'], 'energy':['p.en'], 'infinite':['p.en'], 'poison':['e.poison'], 'burn':['e.burn'], 'ice':['e.ice'], 'bleedgem':['e.bleed'],
  'vampire':['p.hp','a.hp'], 'lightning':['e.hp'], 'radius':['e.hp','a.blk','a.hp','a.en','p.blk','p.hp','hand','e.blk'], 'bloodpactgem':['p.hp'], 'echogem':['hand'], 'bulwarkgem':['p.s.gmBwk'], 'wardinggem':['p.s.gmWard'],
  'secondwindgem':['p.hp'], 'stoneskingem':['p.s.gmSkin'], 'flurrygem':['e.hp'], 'overturegem':['p.en'], 'openergem':['e.hp','p.blk','a.blk','p.hp','a.hp','hand','e.poison','e.burn','e.ice','e.bleed'], 'foilgem':['*'],
  'poison_':[]}
WHITE = {'haste':'Initiate wirkt erst bei Kampfbeginn (stats.initiate)', 'retaingem':'Retain wirkt erst am Zugende', 'finalegem':'Finale wirkt erst am Zugende'}
res = {}
for f in glob.glob('/tmp/ga/play[AB].json'): res.update(json.load(open(f)))
T = collections.defaultdict(lambda: collections.Counter()); ex = collections.defaultdict(lambda: collections.defaultdict(list))
for key, x in res.items():
    for g, v in (x.get('g') or {}).items():
        if 'blocked' in v: T[g]['blocked'] += 1; continue
        if 'st' in v: T[g][v['st']] += 1; continue
        d = v['diff']
        if not d: c = 'NOFX'
        elif g in EXP and EXP[g] and '*' not in EXP[g] and not any(k in d for k in EXP[g]): c = 'MISS'
        else: c = 'OK'
        T[g][c] += 1
        if c != 'OK': ex[g][c].append(key.split('/', 2)[2] + ('' if c == 'NOFX' else ' ' + json.dumps(d)))
out = []
for g in sorted(T):
    out.append(f"{g}: {dict(T[g])}")
    for c in ('NOFX', 'MISS'):
        if ex[g][c]: out.append(f"   {c}: " + '; '.join(ex[g][c][:14]))
open('/tmp/ga/play_report.txt', 'w').write('\n'.join(out)); print('\n'.join(out))
