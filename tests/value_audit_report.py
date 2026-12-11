import json,re,collections
d=json.load(open('/tmp/value_audit/raw.json'))['res']
SUB={'':'klassenlos'}
NEXT={'kx.nextDmg','kx.turnDmg','kx.lo50Next','kx.feastPer','ax.promise','ax.fullPow','ax.hotPow','ax.contract','ax.investDmg','ax.sentDmg','ax.lnMin','ax.lnMax','ax.resF','ax.sfTakeN','ax.focus','imprint.n','ax.rebirth'}
rows=[]; 
def add(r,field,a,b,art): rows.append((art,r['name'],r['k'],r['ch'],r['spec'],r['v'],field,a,b))
def nums(t): return re.findall(r'\d+',t)
for r in d:
    for p,a,b in r['sd']:
        if p in('ax.cov','ax.covAll'): add(r,p,a,b,'1 Cover')
        elif p in('ax.sg','ax.sgAll'): add(r,p,a,b,'2 Safeguard')
        elif p=='ax.c3n' and r['k']=='de_snarefield': add(r,p,a,b,'3 Mark (Falle)')
        elif p=='ax.bened': add(r,'% max HP Heilung pro Tick (ax.bened)',str(a)+'%',str(b)+'%','4 Prozentwert')
        elif p in NEXT: add(r,p,a,b,'5 Bonus auf spätere Angriffe/Karten (Schaden-Buff, Focus, Imprint)')
        elif p=='buff.n':
            ty=r['t1']; art='6 Dauer-Buff mit Schaden/Block (Power)'
            add(r,'buff.n',a,b,art)
        elif p in('ax.pbBlk','ax.dmzLiverMax'): add(r,p,a,b,'6 Dauer-Buff mit Schaden/Block (Power)')
    dm=dict((q,(a,b)) for q,a,b in r['sd'])
    if 'dmgMax' in dm:   # Art 7: Min und Max muessen um denselben Wert steigen
        dn=(dm.get('dmgMin',(0,0))[1]-dm.get('dmgMin',(0,0))[0]); dx=dm['dmgMax'][1]-dm['dmgMax'][0]
        if dn!=dx: add(r,'Schadensspanne max (min %+d, max %+d)'%(dn,dx),dm['dmgMax'][0],dm['dmgMax'][1],'7 Inkonsistent (Spanne)')
# Art 8: Text zeigt andere Zahl als Wirkung (nur Buff-Karten mit buff.n-Aenderung: Schwelle darf sich nie aendern, Zahl muss buff.n sein)
for r in d:
    dm=dict((q,(a,b)) for q,a,b in r['sd'])
    if r['k']=='selfmutation' and 'buff.n' in dm:
        t0=re.search(r'(\d+) self-inflicted',r['t0']); t1=re.search(r'(\d+) self-inflicted',r['t1']); pl=re.search(r'\+(\d+) damage per hit',r['t1'])
        if t0.group(1)!=t1.group(1) or int(pl.group(1))!=dm['buff.n'][1]: add(r,'Text: Schwelle/Wert',t0.group(1),t1.group(1),'8 Text zeigt anderen Wert als Wirkung')
    if r['k']=='awakening' and 'buff.n' in dm:
        t1=re.search(r'2.\s*(\d+) damage',r['t1'])
        if int(t1.group(1))!=dm['buff.n'][1]: add(r,'Text: Sleeping One 2x',dm['buff.n'][1],t1.group(1)+' (Text)','8 Text zeigt anderen Wert als Wirkung')
    if r['k']=='astralbened' and 'ax.bened' in dm:
        add(r,'Astral Benediction aendert sich (sollte nicht)',dm['ax.bened'][0],dm['ax.bened'][1],'8 Text zeigt anderen Wert als Wirkung')
rows.sort(key=lambda x:(x[0],x[1],['N','U','F','FU'].index(x[5])))
out=['# Value-Edelstein Audit (Gem-Typ damage, Stufe 1, nicht fleeting)','',
'Spielstand: Kopie von /home/claude/src/game.html (9,57 MB), 4432 Zeilen (Karten ohne Flüche/Token x N/U/F/FU), stats() und cardDesc() je ohne/mit Gem. Rohdaten /tmp/value_audit/raw.json, Skripte tests/value_audit.py + tests/value_audit_report.py.',
'Gewollt und daher NICHT gelistet: direkter Schaden, Block, Heilung (dmg, block, blockAll, heal, healAll, Heal-over-Time-Ticks, Schadensspannen, Fallenschaden, Schaden pro Treffer bei Karten mit abgeleitetem Schaden "Each hit: +1 damage").','',
'Keine Prozent über 100 %. Schwellen: werden in stats() nicht verändert (nur selfmutation zeigt im TEXT eine geänderte Schwelle, siehe Art 8).','']
cnt=collections.defaultdict(set)
for x in rows: cnt[x[0]].add(x[1])
out+=['## Zusammenfassung nach Art','','| Art | Karten | Beispiele |','|---|---|---|']
for a in sorted(cnt): out.append(f'| {a[2:]} | {len(cnt[a])} | {", ".join(sorted(cnt[a])[:4])} |')
out+=['','## Liste','','| Karte (Subklasse) | Variante | Wert | vorher → nachher | Art |','|---|---|---|---|---|']
for a,n,k,ch,sp,v,f,x,y in rows:
    out.append(f'| {n} ({sp or ch or "klassenlos"}) | {v} | {f} | {x} → {y} | {a[2:]} |')
open('/tmp/value_audit/liste.md','w').write('\n'.join(out)+'\n')
for l in out[8:20]: print(l)
print(len(rows))
