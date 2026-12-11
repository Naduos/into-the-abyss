import json,sys
R=json.load(open(sys.argv[1]))['res']
base={}
for r in R:
    if r['gt']=='-': base[(r['k'],r['v'])]=r
def getE(r):
    e=r['exp']; ax=e.get('ax') or {}; kx=e.get('kx') or {}
    h=max(1,e['hits'] or 1); d=(e['dmg'] or 0)*h
    for f in ('pDmg','debuffBonus'):
        d+=(ax.get(f,0)+kx.get(f,0))*h if r['k'] in('venomfang','smite') else 0
    return {'hpLoss':d,'weak':e['weak']+(e.get('wa') or 0),'vuln':e['vuln'],'poison':e['poison'],'mark':e['mark'],'burn':e['burn'],'ice':e['ice'],
            'block':(e['block'] or 0)+(e['blockAll'] or 0),'guard':e['guard'],'power':e['power'],'thorns':e['thorns'],'heroHp':(e['heal'] or 0)+(e['healAll'] or 0)-(e['selfDmg'] or 0),'draw':e['draw'],'energy':e['energy']}
def getA(r):
    a=r['act']; hb=a['hbuff']
    return {'hpLoss':a['hpLoss'],'weak':a['est'].get('weak',0),'vuln':a['est'].get('vuln',a['est'].get('vulnerable',0)),'poison':a['poison']-(1 if r['k']=='venomfang' else 0),'mark':a['mark'],'burn':a['burn'],'ice':a['ice'],'block':a['block'],'guard':hb.get('guard',0),'power':hb.get('power',0),'thorns':hb.get('thorns',0),'heroHp':a['heroHp'],'draw':a['hand'],'energy':a['energy']}
n=0;bad=0;gam=[]
for r in R:
    if r['gt']=='-' or r['err']: 
        if r['err']: print('ERR',r['k'],r['v'],r['gt'],r['err'][:80])
        continue
    b=base[(r['k'],r['v'])]
    ed={k:getE(r)[k]-getE(b)[k] for k in getE(r)}; ad={k:getA(r)[k]-getA(b)[k] for k in getA(r)}
    if r['gt']=='gamblegem': gam.append((r['k'],r['v'],r['gam'],{k:(getE(b)[k],getA(r)[k]) for k in ed if getE(b)[k] or getA(r)[k]})); continue
    n+=1
    mm={k:(ed[k],ad[k]) for k in ed if ed[k]!=ad[k]}
    if mm: bad+=1; print(r['k'],r['v'],r['gt'],r['tier'],mm)
print('cases',n,'bad',bad)
for g in gam[:40]: print('GAM',g)
