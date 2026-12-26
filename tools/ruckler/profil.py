# profil.py <html> [laeufe] : dasselbe Edge-Profil mehrmals starten; Aussetzer ab Kampfbeginn
import sys,os,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from edge import *; import edge; F=sys.argv[1]; N=int(sys.argv[2]) if len(sys.argv)>2 else 2; PORT=int(os.environ.get('PORT','8805'))
JS=open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/ab.py').read().split('JS="""')[1].split('"""%(')[0]
JS=JS.split(" await spiel(4500); const D={};")[0].replace('%%','%').replace("S.biome='%s'","S.biome='"+os.environ.get('BIOM','mountain')+"'").replace('const VAR=%s; VAR.basis=()=>()=>{};','')+""" const F=[]; await spiel(15000,F); let t=0; out.aus=F.map(x=>[Math.round((t+=x)-x)/1000,Math.round(x)]).filter(x=>x[1]>=40).map(x=>x[0].toFixed(1)+'s:'+x[1]).join(' '); out.ue30=F.filter(x=>x>30).length; out.ue20=F.filter(x=>x>20).length; }catch(e){ out.err=String(e.stack||e); } await fetch('/fertig',{method:'POST',body:JSON.stringify(out)}); })();"""
H=os.environ.get('HELDEN')   # z.B. warrior:barbarian,rogue:thief
if H: P=[x.split(':') for x in H.split(',')]; JS=JS.replace("['singer','eldritch','knight']",str([a for a,_ in P])).replace("{singer:'melody',eldritch:'dreamweaver',knight:'templar'}",str(dict(P)))
d=None
for i in range(N):
    R,ev,sv=server(F,JS,PORT+i) if 0 else server(F,JS,PORT)
    if d is None: pid,d=start(PORT)
    else: pid=ps(f"$p=Start-Process -PassThru -FilePath 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' -ArgumentList '--headless=new','--no-first-run','--mute-audio','--window-size=1920,1080','--user-data-dir={d}\\p','--host-resolver-rules=\"MAP * ~NOTFOUND, EXCLUDE localhost\"','http://localhost:{PORT}/s.html'; Write-Output $p.Id").strip()
    ev.wait(50); print('Lauf',i+1,R,flush=True); time.sleep(3); sv.shutdown(); sv.server_close()
    if i<N-1: ps(f"taskkill /PID {pid} /T /F | Out-Null; Start-Sleep 1")
ende(pid,d)
