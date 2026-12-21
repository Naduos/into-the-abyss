import json,glob,collections
def load(p):
    r={}
    for f in glob.glob(p):
        try:
            for x in json.load(open(f)): r[x['seed']]=x
        except: pass
    return r
a=load('/tmp/ms/out_reg916/*.json*'); d=load('/tmp/ms/out_dev2/*.json*')
ks=sorted(k for k in a if k in d); print('gepaart',len(ks))
b10=lambda x:x['room']>10
print('916 beat',sum(b10(a[k]) for k in ks),'dev2 beat',sum(b10(d[k]) for k in ks))
tk=lambda x:sum(h['taken'] for h in x['runStats'])/max(1,min(x['room'],11))
print('taken/room 916 %.1f dev2 %.1f'%(sum(tk(a[k]) for k in ks)/len(ks),sum(tk(d[k]) for k in ks)/len(ks)))
# (a) Boss: Tod in Raum 10
for n,x in(('916',a),('dev2',d)):
    c=collections.Counter(x[k]['deadIn'].split(',')[0].split(' ')[0] for k in ks if x[k]['room']==10); print(n,'Tod Raum10 nach Boss',dict(c))
# Boss in Raum 10 pro Seed (916 vs dev) und Ergebnis
bs=collections.defaultdict(lambda:[0,0,0,0])
for k in ks:
    boss=(a[k]['deadIn'] if a[k]['room']==10 else d[k]['deadIn'] if d[k]['room']==10 else 'beaten').split(',')[0].split(' ')[0]
    bs[boss][0]+=1; bs[boss][1]+=b10(a[k]); bs[boss][2]+=b10(d[k])
print('(a) Boss(Tod) n/916 gewonnen/dev gewonnen',dict(bs))
# (b) Subklasse im Team
sp=collections.defaultdict(lambda:[0,0,0])
for k in ks:
    for s in a[k]['specs']: sp[s][0]+=1; sp[s][1]+=b10(a[k]); sp[s][2]+=b10(d[k])
print('(b) Subklasse: n, 916, dev, delta')
for s,v in sorted(sp.items(),key=lambda x:x[1][2]-x[1][1]): print(' ',s,v,v[2]-v[1])
# (c) paired differences
ch=[(k,b10(a[k]),b10(d[k])) for k in ks if b10(a[k])!=b10(d[k])]; print('Unterschiede',ch)
