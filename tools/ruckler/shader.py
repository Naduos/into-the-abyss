# spitzen.py <html> : was steckt in den Bildern, die länger als 17 ms brauchen (Windows-Edge)
import sys,json,os,time,collections; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from edge import *; F=sys.argv[1]; PORT=8806; GR=float(os.environ.get('GRENZE','17'))*1000
JS=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/ab.py').read().split('JS="""')[1].split('"""%(')[0]
JS=JS.split(" const D={};")[0].replace('%%','%').replace("S.biome='%s'","S.biome='"+os.environ.get('BIOM','mountain')+"'").replace('const VAR=%s; VAR.basis=()=>()=>{};','')+""" performance.mark('MESS_A'); const F=[]; await spiel(14000,F); performance.mark('MESS_Z'); out.n=F.length/14; }catch(e){ out.err=String(e.stack||e); } await fetch('/fertig',{method:'POST',body:JSON.stringify(out)}); })();"""
H=os.environ.get('HELDEN')
if H: P=[x.split(':') for x in H.split(',')]; JS=JS.replace("['singer','eldritch','knight']",str([a for a,_ in P])).replace("{singer:'melody',eldritch:'dreamweaver',knight:'templar'}",str(dict(P)))
R,ev,sv=server(F,JS,PORT); CAT=os.environ.get('CAT') or 'devtools.timeline,blink.user_timing,disabled-by-default-devtools.timeline,disabled-by-default-v8.cpu_profiler'
pid,d=start(PORT,f"'--trace-startup={CAT}','--trace-startup-duration=36','--trace-startup-format=json','--trace-startup-record-mode=record-as-much-as-possible',('--trace-startup-file='+$d+'\\t.json'),"); w='/mnt/'+d[0].lower()+d[2:].replace('\\','/')+'/t.json'
try:
    t=time.time(); ev.wait(60); alt=-1
    while time.time()-t<90:
        n=os.path.getsize(w) if os.path.exists(w) else -1
        if n>0 and n==alt: break
        alt=n; time.sleep(1.5)
    E=json.loads(open(w,encoding='utf8').read())
finally: ende(pid,d)
E=E['traceEvents'] if isinstance(E,dict) else E; json.dump(E,open('/tmp/ruckler_sg.json','w')); print(R)
