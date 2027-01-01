# Klangnamen in den Skins pruefen, die es in snd.js nicht gibt (HRS.play bleibt dann stumm). Keine Ausgabe = alles da.
import re,glob,os
snd=open('ev2/c30/hero_rev/snd.js',encoding='utf8').read()
names=set(re.findall(r"(\w+)\s*:\s*\(?K\b",snd)); names|=set(re.findall(r"(dw_\w+)\s*:",open("ev2/c30/hero_rev/dreamweaver_snd.js",encoding="utf8").read()))
for d in ('hero_skins',):
  for f in sorted(glob.glob(f'ev2/c30/{d}/*.js')):
    t=open(f,encoding='utf8').read(); bad={}
    for m in re.finditer(r"\bev\s*:|\.ev\s*=",t):
        s=t[m.end():m.end()+900]; 
        # klammerausgleich ab erster '['
        i=0; out=''
        while True:
            j=s.find('[',i)
            if j<0 or j-i>40: break
            dep=0;k=j
            while k<len(s):
                dep+= (s[k]=='[')-(s[k]==']')
                k+=1
                if dep==0: break
            out+=s[j:k]; i=k
            if not re.match(r"\s*:",s[i:]): break
        for n in re.findall(r"\[\s*[\d.]+\s*,\s*'([A-Za-z_]\w*)'",out):
            if n not in names: bad[n]=bad.get(n,0)+1
    if bad: print(d,os.path.basename(f),bad)
