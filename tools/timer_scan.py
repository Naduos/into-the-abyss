#!/usr/bin/env python3
"""Timer-Audit: findet setTimeout/rAF/.then-Rückrufe, die Spielzustand ändern. Aufruf: python3 tools/timer_scan.py game.html (siehe tools/timer_audit.md)"""
import re,sys
s=open(sys.argv[1],encoding='utf8').read()
pat=re.compile(r'(?:\b(?:setTimeout|requestAnimationFrame|setInterval|queueMicrotask)\(|\.then\(|\.finally\(|\.onfinish\s*=\s*|addEventListener\(.animationend.,)')
st=[r'\.hp\s*[-+]?=(?!=)',r'\.block\s*[-+]?=(?!=)',r'status\.\w+\s*[-+]?=(?!=)',r'delete \w+\.status',r'\bheal\(',r'gainBlock\(',r'applyStatus\(',r'loseHP\(',r'dealDamage\(',r'damageUnit\(',r'drawCards?\(',r'\.energy\s*[-+]?=(?!=)',r'\bgold\s*[-+]?=(?!=)',r'\brng\(',r'\brand\(',r'newCard\(',r'\.hand\.(push|splice|unshift)',r'\.deck\.(push|splice)',r'\.discard\.(push|splice)',r'S\.enemies\.(push|splice)',r'S\.enemies\s*=',r'delete S\.',r'\bS\.\w+\s*=(?!=)',r'\.dead\s*=(?!=)',r'\bdispatch\(',r'hostCommit\(',r'enqueue\(',r'allyRemove\(',r'spawn\w*\(',r'killUnit|checkDeaths|checkHeroDeaths',r'\bdefeat\(\)|\bvictory\(',r'\.gems\.(push|splice)',r'Math\.random']
out=[]
for m in pat.finditer(s):
  i=m.end(); d=1; j=i
  while j<len(s) and d>0 and j-i<4000:
    c=s[j]
    if c=='(': d+=1
    elif c==')': d-=1
    j+=1
  body=s[i:j]
  hits=[p for p in st if re.search(p,body)]
  if hits:
    ln=s.count('\n',0,m.start())+1
    out.append((ln,hits,' '.join(body.split())[:260]))
for o in out: print(o[0], o[1], '|', o[2])
