import json,re,collections
def unc(path):
    D=json.load(open(path))['res']; out=collections.Counter(); ex={}; tot=0; bycard=collections.defaultdict(set)
    for r in D:
        if 'err' in r: continue
        html=r['html']; ms=list(re.finditer(r'<b(?: class="[^"]*")?>([^<]*)</b>', html)); hit=set()
        for g,ch in r['chg'].items(): hit|=set(ch)
        for i,m in enumerate(ms):
            if not re.search(r'\d',m.group(1)): continue
            tot+=1
            if i in hit: continue
            bycard[r['k']].add(r['v'])
            pre=re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',html[max(0,m.start()-40):m.start()]))[-24:]; post=re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',html[m.end():m.end()+30]))[:20]
            out[r['v']]+=1; ex.setdefault(r['k'],[]).append(f"{pre}[{m.group(1)}]{post}")
    return tot,sum(out.values()),dict(out),ex
t0,u0,o0,e0=unc('/tmp/gemall/a0.json'); t1,u1,o1,e1=unc('/tmp/gemall/a7.json')
print('vorher',t0,u0,o0); print('nachher',t1,u1,o1)
json.dump({'before':e0,'after':e1},open('/tmp/gemall/uncov_all.json','w'),ensure_ascii=False)
print('cards before',len(e0),'after',len(e1))
for k,v in list(e1.items())[:0]: pass
