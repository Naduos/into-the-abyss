"""Auslastung je Thread und teuerste Aufgaben. python3 tools/ruckler/spthread.py /tmp/ruckler_sp.json"""
import json,sys,collections
T=json.load(open(sys.argv[1])); T=T['traceEvents'] if isinstance(T,dict) else T
a=next((e['ts'] for e in T if e.get('name')=='MESS_A'),None); b=next((e['ts'] for e in T if e.get('name')=='MESS_B'),None); X=[e for e in T if e.get('ph')=='X' and e.get('dur')]; a=a or min(e['ts'] for e in X); b=b or max(e['ts'] for e in X)
print('A/B',a,b,(b-a)/1e6); TN={(e['pid'],e['tid']):e['args']['name'] for e in T if e.get('name')=='thread_name'}; PN={e['pid']:e['args']['name'] for e in T if e.get('name')=='process_name'}
B=collections.defaultdict(list)
for e in X:
    if a<=e['ts']<=b: B[(e['pid'],e['tid'])].append(e)
R=[]
for k,L in B.items():
    L.sort(key=lambda e:(e['ts'],-e['dur'])); end=0; busy=0; st=[]; own=collections.Counter(); cnt=collections.Counter()
    for e in L:
        s,f=e['ts'],e['ts']+e['dur']
        if f>end: busy+=f-max(s,end); end=f
        while st and st[-1][0]<=s: st.pop()
        own[e['name']]+=e['dur']; cnt[e['name']]+=1
        if st: own[st[-1][1]]-=e['dur']
        st.append((f,e['name']))
    R.append((busy,k,own,cnt))
D=(b-a)/1e6
for busy,k,own,cnt in sorted(R,key=lambda r:-r[0])[:9]:
    print('\n%5.1f %%  %s / %s'%(busy/1e4/D,PN.get(k[0],k[0]),TN.get(k,k[1])))
    for n,v in own.most_common(int(sys.argv[2]) if len(sys.argv)>2 else 9): print('     %6.1f ms/s  %6.0f/s  %s'%(v/1e3/D,cnt[n]/D,n))
