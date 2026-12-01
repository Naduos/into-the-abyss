import json, collections
R=[]
for f in ['/tmp/c3/simA.json','/tmp/c3/simB.json','/tmp/c3/simC.json','/tmp/c3/simD.json']:
  try: R+=json.load(open(f))
  except Exception as e: print(f, e)
print('runs', len(R), 'errs', sum(len(r['errs']) for r in R), 'stuck', sum(r['stuck'] for r in R))
for r in R:
  if r['errs']: print(r['party'], r['errs'][:2])
sp=collections.defaultdict(list)
for r in R:
  win = r['phase'] in ('runwon','won') or r['room']>=30
  for st in r.get('runStats',[]):
    sp[st['spec']].append((r['room'], win, st['dmg'], st['heal'], st['block'], st['dead'], r['fights']))
rows=[]
for k,v in sp.items():
  n=len(v); rooms=sum(x[0] for x in v)/n; dmgpf=sum(x[2]/max(1,x[6]) for x in v)/n; heal=sum(x[3]/max(1,x[6]) for x in v)/n; blk=sum(x[4]/max(1,x[6]) for x in v)/n
  rows.append((rooms,k,n,dmgpf,heal,blk,sum(x[1] for x in v)))
for r in sorted(rows, reverse=True): print(f"{r[1]:13s} n={r[2]} room={r[0]:5.1f} wins={r[6]} dmg/fight={r[3]:6.0f} heal/f={r[4]:5.0f} block/f={r[5]:5.0f}")
print(collections.Counter(r['phase'] for r in R)); print(sorted(r['room'] for r in R))
