import json
TOP='guard power thorns thornsAll momentum flameArmor frostArmor staticArmor weak weakAll vuln vulnAll poison poisonAll burn burnAll ice iceAll mark markAll dream dreamAll owed owedAll d7Vuln d7HitVuln delayVuln delayDream'.split()
AX='cov covAll covSelf sg sgAll fdCov fdSg glCov piM sgPower sgPowerAll sgPowerOther sgHPower sgGuardSelf sgHGuard sgHGuardAll bearGuard rfPortal rfPortalAll rfFewest afterMark armBurn armIce comboVuln dbInf hitVuln lowMark sc sgMark sgMarkAll sgVuln sgDVuln sgDWeak sgWeakAll sgBeef sgCallOut spRandP spiderAll spiderHitP spiderP pPoison neuroP swRod swBr sfBr sfHb sfN thVuln catP dmzSBp spread hot'.split()
KX='selfThorns bleed lo50Bleed lo50WeakAll'.split()
NO=set('celFort colChamp sgLegends sgShowGo acChoir acMouths avatarWild communion dbEndless dmthief dwLDreamer enduring eternalFlame forbidden heartabyss koDown koSplash koTricked moc raBulwark raCorridor raKeystone retInc sgCurtain sgForte sgGoat sgMagnum sgPlatinum sgPoly swEndless swPerfect unbound'.split())
_CH={}
def cls_of(k):
    import json
    global _CH
    if not _CH:
        _CH=json.load(open('/tmp/newgems/cardcls.json'))
    return tuple(_CH.get(k,['knight','templar']))
