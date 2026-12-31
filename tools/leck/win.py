"""Speicherverlauf im echten Windows-Edge, unsichtbar, eigenes Wegwerfprofil: python3 tools/leck/win.py <html> [sek=240] [tempo=1] [vor.js|-] [gc|kurz] [app|app-html]   Gibt priv (MB laut Windows), JS, Knoten alle 20 s und die Aufteilung aus."""
import sys, os, re, base64, http.server, threading, subprocess, socket
sys.path.insert(0, '/home/claude/dev/tests'); a = sys.argv; sys.argv = ['x']; import takt_alle_t as T; sys.argv = a
HTML = a[1]; SEK = a[2] if len(a) > 2 else '240'; TEMPO = a[3] if len(a) > 3 else '1'; VOR = open(a[4]).read() if len(a) > 4 and a[4] != '-' else ''; GC = a[5] if len(a) > 5 else ''
LK = re.search(r'JS = r"""(.*?)"""', open('/home/claude/dev/tools/leck/lauf.py').read(), re.S).group(1).replace('OPT.speed = 8;', '').replace('SPECS[i][0].id', '(LK.specs && LK.specs[i] || SPECS[i][0].id)')
FRT = __import__("json").loads(os.environ.get("LECK") or "{}").get("fr"); AUTO = "<script>" + T.SEED + (f"window.FR_TEST = {__import__('json').dumps(FRT)};" if FRT else "") + "localStorage.setItem('dc-tips', JSON.stringify({v:1,seen:[],intro:[],off:true,tutAsked:true,tutDone:true}));</script>"
S = open(HTML, encoding='utf8').read().replace('<head>', '<head>' + AUTO, 1) + '<script>' + open('/home/claude/dev/tools/sim_bot.js').read() + '</script><script>' + LK + '</script>'; S = S.encode(); BOT = ('(0, eval)(' + __import__('json').dumps(open('/home/claude/dev/tools/sim_bot.js').read() + '\n' + LK) + ')').encode(); SEED = AUTO[8:-9].encode()
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s, *x): pass
    def do_GET(s):
        X = {'/s.html':S, '/bot.js':BOT, '/seed.js':SEED}.get(s.path)
        if X is None: s.send_response(404); s.end_headers(); return
        s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.send_header('Content-Length', str(len(X))); s.end_headers(); s.wfile.write(X)
sv = http.server.ThreadingHTTPServer(('0.0.0.0', 0), H); threading.Thread(target=sv.serve_forever, daemon=True).start()
W = subprocess.run(['wslpath', '-w', '/home/claude/dev/tools/leck/' + ('winkoop.js' if '"koop"' in os.environ.get('LECK', '') else 'win.js')], capture_output=True, text=True).stdout.strip()
os.environ['WSLENV'] = ':'.join(x for x in (os.environ.get('WSLENV', ''), 'PCK/p', 'OHNEGC', 'LECK') if x)
sys.exit(subprocess.run(['/mnt/c/Program Files/nodejs/node.exe', W, str(sv.server_port), SEK, TEMPO, base64.b64encode(VOR.encode()).decode(), GC, a[6] if len(a) > 6 else '']).returncode)
