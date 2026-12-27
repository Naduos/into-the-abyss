# Hilfen: unsichtbares Windows-Edge mit Wegwerfprofil starten/beenden
import subprocess,http.server,threading,json,re,sys,os
sys.path.insert(0,'/home/claude/dev/tests'); _a=sys.argv; sys.argv=['x']; import takt_alle_t as T; sys.argv=_a
PS='/mnt/c/WINDOWS/System32/WindowsPowerShell/v1.0/powershell.exe'
def ps(c,t=40): return subprocess.run([PS,'-NoProfile','-Command',c],capture_output=True,text=True,errors="replace",timeout=t).stdout
# PROFIL=name: fester Browser-Ordner wie im echten Spiel (user://webview), damit schon uebersetzte Zeichenprogramme (Shader) erhalten bleiben; sonst jedes Mal leer = allererster Start
def start(port,args=''):
    PROF="(Join-Path $env:TEMP 'ita-profil-%s')"%os.environ['PROFIL'] if os.environ.get('PROFIL') else "$d+'\\p'"
    L=ps(f"$d=Join-Path $env:TEMP ('ita-mess-'+[guid]::NewGuid()); New-Item -ItemType Directory $d | Out-Null; $p=Start-Process -PassThru -FilePath 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe' -ArgumentList '--headless=new','--no-first-run','--mute-audio','--window-size=1920,1080',('--user-data-dir='+{PROF}),'--host-resolver-rules=\"MAP * ~NOTFOUND, EXCLUDE localhost\"',{args}'http://localhost:{port}/s.html'; Write-Output $p.Id; Write-Output $d").split('\n'); return L[0].strip(),L[1].strip()
def ende(pid,d): ps(f"taskkill /PID {pid} /T /F | Out-Null; Start-Sleep 1; if('{d}' -like '*\\ita-mess-*'){{ Remove-Item -Recurse -Force '{d}' -ErrorAction SilentlyContinue }}")
AUTO="<script>"+T.SEED+"localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}));</script>"
def server(html,js,port):
    R={}; ev=threading.Event()
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(s,*a): pass
        def do_GET(s):
            if s.path!='/s.html': s.send_response(404); s.end_headers(); return
            b=(open(html,encoding='utf8').read().replace('<head>','<head>'+AUTO,1)+'<script>'+js+'</script>').encode(); s.send_response(200); s.send_header('Content-Type','text/html; charset=utf-8'); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
        def do_POST(s): R.update(json.loads(s.rfile.read(int(s.headers['Content-Length'])))); s.send_response(204); s.end_headers(); ev.set()
    sv=http.server.ThreadingHTTPServer(('0.0.0.0',port),H); threading.Thread(target=sv.serve_forever,daemon=True).start(); return R,ev,sv
# 26.12.: Abbruch von aussen (timeout, SIGTERM/SIGHUP) beendet den Messbrowser trotzdem: als SystemExit laufen die finally-Bloecke der Messskripte
import signal as _sg, sys as _sy
def _ab(*_): _sy.exit(143)
for _s in (_sg.SIGTERM, _sg.SIGHUP): _sg.signal(_s, _ab)
