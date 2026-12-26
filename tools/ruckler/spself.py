"""Eigenzeit je Funktion (ms je Sekunde) und Aufrufer aus einer Zeitaufnahme. python3 tools/ruckler/spself.py /tmp/ruckler_sp.json gebaute.html [N]"""
import json,sys,collections
T=json.load(open(sys.argv[1])); T=T['traceEvents'] if isinstance(T,dict) else T; L=open(sys.argv[2],encoding='utf8',errors='replace').read().split('\n'); N=int(sys.argv[3]) if len(sys.argv)>3 else 45
a=next((e['ts'] for e in T if e.get('name')=='MESS_A'),0); b=next((e['ts'] for e in T if e.get('name')=='MESS_B'),1e30)
P={}; S=collections.defaultdict(list); t0={}
for e in sorted((e for e in T if e.get('name') in('Profile','ProfileChunk')),key=lambda e:e['ts']):
    k=(e['pid'],e['id'])
    if e['name']=='Profile': t0[k]=e['args']['data']['startTime']; continue
    d=e['args']['data']; c=d.get('cpuProfile',{})
    for n in c.get('nodes',[]): P[(k,n['id'])]=((k,n['parent']) if 'parent' in n else None,n['callFrame'])
    for s,dt in zip(c.get('samples',[]),d.get('timeDeltas',[])): S[k].append((s,dt))
best=max(S,key=lambda k:len(S[k])); t=t0.get(best,0); self_=collections.Counter(); tot=collections.Counter(); auf=collections.defaultdict(collections.Counter); m0=m1=None
nm=lambda f:f"{f.get('functionName') or '(anon)'}@{f.get('lineNumber',0)+1}:{f.get('columnNumber',0)+1}"
for s,dt in S[best]:
    t+=dt
    if t<a or t>b: continue
    m0=m0 or t; m1=t; n=P.get((best,s)); 
    if not n: continue
    k=nm(n[1]); self_[k]+=dt; seen=set(); q=n; par=None
    while q:
        z=nm(q[1])
        if z not in seen: tot[z]+=dt; seen.add(z)
        q=P.get(q[0]) if q[0] else None
        if par is None and q: par=nm(q[1]); auf[k][par]+=dt
D=(m1-m0)/1e6; print('Dauer %.1f s'%D); print('ms/s eigen | gesamt | Funktion | Hauptaufrufer | Text')
for k,v in self_.most_common(N):
    z=k.rsplit('@',1)[1].split(':'); i,c=int(z[0])-1,int(z[1])-1; tx=L[i][max(0,c-25):c+75].strip() if 0<=i<len(L) and not k.startswith('(') else ''
    print('%6.1f %6.1f  %-34s < %-28s %s'%(v/1e3/D,tot[k]/1e3/D,k[:34],(auf[k].most_common(1) or [('','')])[0][0][:28],tx))
