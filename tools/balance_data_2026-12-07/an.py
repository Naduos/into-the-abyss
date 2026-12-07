import json,glob,collections,statistics as st
R=[]
for f in glob.glob('/tmp/bal/out/*.json'):
    tag=f.split('/')[-1].split('_')[0]+'_'+f.split('/')[-1].split('_')[1]
    for x in json.load(open(f)): x['tag']=f.split('/')[-1]; R.append(x)
def lvl(x):
    if x['diff']=='normal': return 'Normal'
    return 'Hard+mods' if x['mods'] else 'Hard'
A=[x for x in R if x['tag'].startswith('A_')]
out=[]
out.append('runs total %d, A %d, errs %d, stuck %d, limit %d'%(len(R),len(A),sum(1 for x in R if x['errs']),sum(1 for x in R if x['stuck']),sum(1 for x in R if x['limit'])))
out.append('| Stufe | n | Ø Raum | Median | Siege | Ø Score | Ø dm | Top-Tode |');out.append('|--|--|--|--|--|--|--|--|')
for L in ['Normal','Hard','Hard+mods']:
    rs=[x for x in A if lvl(x)==L]
    if not rs: continue
    d=collections.Counter(x['deadIn'] for x in rs if not x['won']).most_common(3)
    out.append(f"| {L} | {len(rs)} | {st.mean(x['room'] for x in rs):.1f} | {st.median(x['room'] for x in rs)} | {sum(x['won'] for x in rs)}/{len(rs)} | {st.mean((x.get('score') or 0) for x in rs):.0f} | {st.mean(x.get('dm') or 0 for x in rs):.2f} | {'; '.join(f'{n} x{c}' for n,c in d)} |")
out.append('\nPaarweise (gleiches Team+Seed) Raum Normal/Hard/Hard+mods:')
by=collections.defaultdict(dict)
for x in A: by[(tuple(x['party']),x['seed'])][lvl(x)]=x
for k,v in sorted(by.items(),key=lambda a:a[0][1]):
    out.append(f"- {','.join(k[0])} specs {v[next(iter(v))]['specs']}: "+' / '.join(f"{L} r{v[L]['room']}{'W' if v[L]['won'] else ''} ({v[L]['deadIn'][:22]})" for L in ['Normal','Hard','Hard+mods'] if L in v))
out.append('\nTodesorte je Stufe (alle):')
for L in ['Normal','Hard','Hard+mods']:
    rs=[x for x in A if lvl(x)==L and not x['won']]
    out.append(L+': '+str(collections.Counter(x['deadIn'] for x in rs).most_common(8)))
# B
N=[x for x in R if lvl(x)=='Normal']
S=collections.defaultdict(list)
for x in N:
    for sp in x['specs']: S[sp].append(x)
rows=[]
for sp,rs in S.items():
    solo=[x for x in rs if len(x['party'])==1]
    rows.append((st.mean(x['room'] for x in rs),sp,len(rs),sum(x['won'] for x in rs),st.median(x['room'] for x in rs),st.mean(x.get('score') or 0 for x in rs),collections.Counter(x['deadIn'] for x in rs if not x['won']).most_common(2),st.mean(len(x['party']) for x in rs)))
out.append('\nRangliste (Normal, alle Läufe mit der Subklasse):')
out.append('| # | Subklasse | n | Ø Raum | Median | Siege | Ø Score | Ø Teamgröße | häufigster Tod |');out.append('|--|--|--|--|--|--|--|--|--|')
for i,r in enumerate(sorted(rows,reverse=True),1):
    out.append(f"| {i} | {r[1]} | {r[2]} | {r[0]:.1f} | {r[4]} | {r[3]} | {r[5]:.0f} | {r[7]:.1f} | {'; '.join(f'{n[:20]} x{c}' for n,c in r[6])} |")
out.append('\nGesamt Normal Ø Raum %.1f'%st.mean(x['room'] for x in N))
print('\n'.join(out))
