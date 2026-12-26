"""Arbeitszeit je Bild (ms) statt Bilder je Sekunde: schwankt viel weniger. Nach einem koop4-Lauf mit TRACE=1 KAT=toplevel,cc,blink.user_timing,devtools.timeline
python3 tools/ruckler/arbeit.py [/tmp/ruckler_sp.json]"""
import json,sys
T=json.load(open(sys.argv[1] if len(sys.argv)>1 else '/tmp/ruckler_sp.json')); a=next((e['ts'] for e in T if e.get('name')=='MESS_A'),None); b=next((e['ts'] for e in T if e.get('name')=='MESS_B'),None); X=[e for e in T if e.get('ph')=='X' and e.get('dur')]; a=a or min(e['ts'] for e in X); b=b or max(e['ts'] for e in X)
TN={(e['pid'],e['tid']):e['args']['name'] for e in T if e.get('name')=='thread_name'}; W={'CrRendererMain':'Haupt','CrGpuMain':'Grafik','VizCompositorThread':'Viz','DedicatedWorker thread':'Worker','Compositor':'Compositor'}
o={}; main=None; L={}
for e in X:
    if a<=e['ts']<=b: L.setdefault((e['pid'],e['tid']),[]).append(e)
for k,E in L.items():
    n=W.get(TN.get(k,''));
    if not n: continue
    E.sort(key=lambda e:e['ts']); end=0; bu=0
    for e in E:
        f=e['ts']+e['dur']
        if f>end: bu+=f-max(end,e['ts']); end=f
    if n=='Haupt':
        if main and main[0]>=bu: continue
        main=(bu,k,E); o[n]=bu
    else: o[n]=o.get(n,0)+bu
B=sorted(e['dur'] for e in main[2] if e['name']=='ProxyMain::BeginMainFrame'); nb=len(B) or 1; D=(b-a)/1e6
print('Bilder/s %.0f | je Bild ms: %s | Hauptbild p50 %.1f p90 %.1f | ueber 5,5 ms: %.0f %%'%(nb/D,' '.join('%s %.2f'%(k,v/1e3/nb) for k,v in sorted(o.items())),B[nb//2]/1e3,B[int(nb*.9)]/1e3,100*sum(x>5500 for x in B)/nb))
