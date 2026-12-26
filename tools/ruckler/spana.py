import json,collections,sys; E=json.load(open('/tmp/ruckler_sp.json')); GR=float(sys.argv[2])*1000 if len(sys.argv)>2 else 17000
M={e['name']:e['ts'] for e in E if e['name'] in('MESS_A','MESS_Z')}; A,Z=M['MESS_A'],M['MESS_Z']; nm={(e['pid'],e['tid']):e['args']['name'] for e in E if e.get('name')=='thread_name'}
mt=collections.Counter((e['pid'],e['tid']) for e in E if e.get('ph')=='X' and nm.get((e['pid'],e['tid']))=='CrRendererMain').most_common(1)[0][0]
X=sorted((e for e in E if e.get('ph')=='X' and 'dur' in e and (e['pid'],e['tid'])==mt and A<=e['ts']<=Z),key=lambda e:(e['ts'],-e['dur'])); C=[e['ts'] for e in X if e['name']=='Commit']; G=[(a,b) for a,b in zip(C,C[1:]) if b-a>GR]; print('Bilder/s',round(len(C)/((Z-A)/1e6)),'lange',len(G),[round((b-a)/1000) for a,b in G])
import bisect; S0=[a for a,b in G]
def inn(t):
    i=bisect.bisect_right(S0,t)-1; return i>=0 and t<G[i][1]
def summe(ok):
    ty=collections.Counter(); s=[]
    for e in X:
        while s and s[-1][0]<=e['ts']: s.pop()
        if ok(e['ts']):
            if s: ty[s[-1][1]]-=e['dur']
            ty[e['name']]+=e['dur']
        s.append((e['ts']+e['dur'],e['name']))
    return ty
tl=sum(b-a for a,b in G); n=len(G); a=summe(inn); b=summe(lambda t:not inn(t)); m=len(C)-n
print('Art: je langem Bild / je normalem Bild (ms)'); [print(f'   {k.split("::")[-1]:28s}{v/1000/n:6.2f} {b[k]/1000/m:6.2f}') for k,v in a.most_common(14)]
P=[e for e in E if e['name'] in('Profile','ProfileChunk') and e['pid']==mt[0]]; base={e['id']:e['args']['data']['startTime'] for e in P if e['name']=='Profile'}; N={}; ges=collections.Counter(); selb=collections.Counter(); allg=collections.Counter()
src=open(sys.argv[1],encoding='utf8').read().split('\n')
for e in sorted((e for e in P if e['name']=='ProfileChunk'),key=lambda e:e['ts']):
    d=e['args']['data']; cp=d.get('cpuProfile',{}); i=e['id']
    for q in cp.get('nodes',[]): N[(i,q['id'])]=((i,q['parent']) if 'parent' in q else None,q['callFrame'])
    t=base.get(i,0)
    for s,dt in zip(cp.get('samples',[]),d.get('timeDeltas',[])):
        t+=dt
        if not A<=t<=Z: continue
        f=N.get((i,s)); seen=set(); first=1; z=inn(t)
        while f:
            c=f[1]; k=(c['functionName'] or '(anon)',c.get('lineNumber',-1)+1,c.get('columnNumber',-1))
            if z:
                if first: selb[k]+=dt
                if k not in seen: ges[k]+=dt
            if k not in seen: allg[k]+=dt
            seen.add(k); first=0; f=N.get(f[0]) if f[0] else None
    base[i]=t
def zeig(k): z=src[k[1]-1] if 0<k[1]<=len(src) else ''; c=max(0,k[2]-14); return f'{k[0]}@{k[1]}: '+z[c:c+80].strip()
print('JS in langen Bildern, ms je langem Bild (gesamt ueber alles ms/s)'); [print(f'  {v/1000/n:5.2f} {allg[k]/1000/((Z-A)/1e6):5.1f} {zeig(k)}') for k,v in ges.most_common(70) if k[1]>0]
print('selbst'); [print(f'  {v/1000/n:5.2f} {zeig(k)}') for k,v in selb.most_common(18)]
