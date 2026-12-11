import json, math, collections
R=json.load(open('/tmp/newgems/raw.json'))['res']
PCT={'bolstergem':{1:15,5:75,6:100},'malicegem':{1:15,5:75,6:100},'resonancegem':{2:15,5:60,6:90}}
B_top='guard power thorns thornsAll momentum flameArmor frostArmor staticArmor'.split()
B_ax='cov covAll covSelf sg sgAll fdCov fdSg glCov piM sgPower sgPowerAll sgPowerOther sgHPower sgGuardSelf sgHGuard sgHGuardAll bearGuard rfPortal rfPortalAll rfFewest'.split()
D_top='weak weakAll vuln vulnAll poison poisonAll burn burnAll ice iceAll mark markAll dream dreamAll owed owedAll d7Vuln d7HitVuln delayVuln delayDream'.split()
D_ax='afterMark armBurn armIce comboVuln dbInf hitVuln lowMark sc sgMark sgMarkAll sgVuln sgDVuln sgDWeak sgWeakAll sgBeef sgCallOut spRandP spiderAll spiderHitP spiderP pPoison neuroP swRod swBr sfBr sfHb sfN thVuln catP dmzSBp spread'.split()
D_kx=['bleed','lo50Bleed','lo50WeakAll']
def allowed(gt,path):
    if gt=='flurrygem': return path in('hits','hitsMin','hitsMax','_flurry') or path.startswith('gemX2') or path.startswith('ax.') or path.startswith('kx.') or path in('dmg','block','poison','burn','weak','vuln','ice','mark','dmgMin','dmgMax','blockAll','heal','backstab') or True
    F=[]
    if gt!='malicegem': F+=['buff.n']+B_top+['ax.'+x for x in B_ax]+['kx.selfThorns']
    if gt!='bolstergem': F+=D_top+['ax.'+x for x in D_ax]+['kx.'+x for x in D_kx]+['ax.hot']
    return path in F or path.startswith('_celRaw')
bad=collections.defaultdict(list); sockbad=[]; stat=collections.Counter(); textbad=[]; roundbad=[]
for r in R:
    if r.get('err'): bad['ERR'].append((r['k'],r['v'],r['err'])); continue
    for gt,e in r['g'].items():
        sock=e['sock']
        eff=False
        for t,x in e.items():
            if t=='sock': continue
            sd=x['sd']
            for p,a,b in sd:
                if not allowed(gt,p): bad[gt+' fld '+p].append((r['k'],r['v']))
            if sd: eff=True
            if gt!='flurrygem':
                for p,a,b in sd:
                    if isinstance(a,(int,float)) and isinstance(b,(int,float)) and not p.startswith('_celRaw') and allowed(gt,p):
                        pc=PCT[gt][int(t)]
                        # single-gem expectation
                        exp=a+max(1,math.ceil(a*pc/100-1e-9))
                        if b!=exp and not r['v'] in('x',): roundbad.append((r['k'],r['v'],gt,t,p,a,b,exp))
            if sd and x['t']==r['t0']: textbad.append((r['k'],r['v'],gt,t,'stats changed, text same',[s[0] for s in sd][:4]))
            if not sd and x['t']!=r['t0']: textbad.append((r['k'],r['v'],gt,t,'text changed, stats same'))
        if (sock=='' ) != eff: sockbad.append((r['k'],r['v'],gt,sock,eff))
        stat[(gt,'sock' if sock=='' else 'no')]+=1
print('rows',len(R)); print(stat)
print('sockbad',len(sockbad)); print(collections.Counter((a[2],a[3][:18],a[4]) for a in sockbad))
print('textbad',len(textbad)); print(collections.Counter((a[2],a[4]) for a in textbad))
print('roundbad',len(roundbad)); print(roundbad[:10])
print('badfields',{k:len(v) for k,v in bad.items()})
json.dump({'sockbad':sockbad,'textbad':textbad,'roundbad':roundbad,'bad':{k:v[:5] for k,v in bad.items()}},open('/tmp/newgems/an.json','w'))
