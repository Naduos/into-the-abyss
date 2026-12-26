import json,sys,collections; E=json.load(open('/tmp/ruckler_sg.json')); M={e['name']:e['ts'] for e in E if e['name'] in('MESS_A','MESS_Z')}; A=M['MESS_A']; nm={(e['pid'],e['tid']):e['args']['name'] for e in E if e.get('name')=='thread_name'}
U=sorted((e for e in E if e['name'] in('GraphitePipelineUse','createGraphicsPipeline')),key=lambda e:e['ts']); seen={}; 
for e in U:
    k=json.dumps(e['args']); 
    if e['name']=='createGraphicsPipeline': seen.setdefault(k,e)
R=sorted((e for e in E if e['name'].endswith('RunTask') and nm.get((e['pid'],e['tid']))=='CrGpuMain' and e.get('dur',0)>30000 and e['ts']>A-6e6),key=lambda e:e['ts']); print(len(E),'Pipelines',len(seen),'lange',len(R),'Ende',(M.get('MESS_Z',0)-A)/1e6)
print(U[0]['args'] if U else '')
L=sorted(seen.values(),key=lambda e:e['ts']); x=-9e18
for r in R:
    a,b=r['ts'],r['ts']+r['dur']
    if a<x: continue
    x=b; print(f"{(a-A)/1e6:7.2f}s {r['dur']/1000:4.0f}ms")
    for e in L:
        if a-20000<=e['ts']<=b: print('        ',(nm.get((e['pid'],e['tid'])) or '')[:9],json.dumps(e['args'])[10:300])
