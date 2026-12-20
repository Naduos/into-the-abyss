# Kartenvorschau-Audit 20.12.: python3 tests/incaudit/an_cards.py res.jsonl ...  (Laeufe mit drv.py --cards 1)
# Vergleicht simulatePlay (Vorschau, gleicher Seed) mit dem echten playCard: Schaden je Gegner und Tod (Totenkopf).
import json, sys, collections
tot = 0; bad = []; kinds = collections.Counter(); errs = []
for fn in sys.argv[1:]:
  for l in open(fn):
    d = json.loads(l)
    for c in d.get('cards') or []:
      if 'err' in c: errs.append((d['tag'], c)); continue
      if c.get('none'): continue
      tot += 1; iss = []
      ids = set(c['sim']) | set(c['real'])
      for i in ids:
        s = c['sim'].get(i, {'hp':0, 'dead':False}); r = c['real'].get(i, {'hp':0, 'dead':False})
        if s['hp'] != r['hp']: iss.append(f"{i}: hp sim {s['hp']} real {r['hp']}")
        if s['dead'] != r['dead']: iss.append(f"{i}: dead sim {s['dead']} real {r['dead']}"); kinds['dead'] += 1
      hs = {k:v for k,v in (c.get('hurtSim') or {}).items() if v}; hr = {k:v for k,v in (c.get('hurtReal') or {}).items() if v}
      if hs != hr and not all(v['dead'] for v in c['real'].values()): iss.append(f"hurt sim {hs} real {hr}")
      if iss:
        kinds[c['cv']] += 1
        bad.append((d['tag'], d['r'], c['hero'], c['card'], 'U' if c['up'] else '', 'F' if c['foil'] else '', c['cv'], c.get('gem'), c.get('nm'), c['tgt'], iss[:4]))
print('cards', tot, 'bad', len(bad), dict(kinds), 'errs', len(errs))
for e in errs[:10]: print('ERR', e)
for b in bad: print(json.dumps(b)[:400])
