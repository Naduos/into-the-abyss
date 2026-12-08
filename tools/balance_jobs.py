#!/usr/bin/env python3
"""Jobliste für balance_run.py. Ausgabe: Tab-getrennt (tag diff mods party specidx seed).
 b2jobs  : Subklassen-Rangliste, Paare (Soulbinder ausgeschlossen), Runden mit je 21 Specs gepaart (ausgewogen)
 hard    : Hart ohne Mods / Hart mit 3 Mods auf den Teams einer Normal-Jobliste (gleiche Seeds)"""
import sys,random
S={"knight":["templar","barbarian","gladiator"],"mage":["elemental","druid","celestial"],"assassin":["thief","assassin","deathbringer"],"ranger":["deadeye","stormweaver","rift"],"brawler":["knockout","drunkmaster","nightfighter"],"eldritch":["acolyte","dreamweaver","tidecaller"],"singer":["melody","dissrapper","popidol"]}
ALL=[(c,i) for c in S for i in range(3)]
def rank(rounds,seed0,tag='RANK'):
    R=random.Random(seed0); out=[]; sd=seed0
    for r in range(rounds):
        while True:
            P=ALL[:]; R.shuffle(P); pairs=[]; ok=True
            left=P[:]
            while len(left)>1:
                a=left.pop(); j=next((i for i,b in enumerate(left) if b[0]!=a[0]),None)
                if j is None: ok=False;break
                pairs.append((a,left.pop(j)))
            if ok: break
        if left: # Rest: zufälliger Partner einer anderen Klasse
            a=left[0]; b=R.choice([x for x in ALL if x[0]!=a[0]]); pairs.append((a,b))
        for a,b in pairs:
            out.append((tag,'normal','-',a[0]+','+b[0],f'{a[1]},{b[1]}',sd)); sd+=1
    return out
if __name__=='__main__':
    if sys.argv[1]=='rank':
        for j in rank(int(sys.argv[2]),int(sys.argv[3])): print('\t'.join(map(str,j)))
    elif sys.argv[1]=='hard':
        mods='tightPockets,inflation,shortFuse'
        for l in open(sys.argv[2]):
            t=l.rstrip('\n').split('\t'); 
            print('\t'.join(['HARD','hard','-']+t[3:])); print('\t'.join(['HARDM','hard',mods]+t[3:]))
