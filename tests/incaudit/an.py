import json, sys, collections
files = sys.argv[1:]
rows = []; bad = []; tot = 0; errs = []
for fn in files:
  for l in open(fn):
    d = json.loads(l)
    if 'err' in d or 'errs' in d: errs.append(d); continue
    if 'pre' not in d: continue
    for p, r in zip(d['pre'], d['real']):
        tot += 1
        n = p['n']; blk = p['block']
        if d.get('hex') and p['tipN'] >= 0: n = p['tipN']   # Hex: Tooltip-Zahl enthaelt den Hex-Schaden am Zugende
        predHp = max(0, n - blk)
        actTot = r['dHp'] + r['dBlk']
        issues = []
        if not d.get('hex') and 'nmshattering' not in d['tag'] and p['tipN'] != n and not (n == 0 and p['tipN'] in (0,-1)): issues.append(f"tip {p['tipN']}!=n {n}")
        if r['dead']: issues.append('hero died')
        if r['dHp'] != predHp: issues.append(f"HP pred {predHp} act {r['dHp']}")
        if actTot != n and r['dHp'] != predHp: issues.append(f"tot pred {n} act {actTot}")
        if issues:
            bad.append((d['tag'], d['r'], d['v'], p['id'], n, blk, r['dHp'], r['dBlk'], p['hits'], d['intents'], issues, d.get('thrown')))
print('hero-rounds', tot, 'bad', len(bad), 'errs', len(errs))
for e in errs: print('ERR', json.dumps(e)[:200])
for b in bad: print(json.dumps(b)[:420])
