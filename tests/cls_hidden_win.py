"""Versteckte Klassen-Erfolge im echten Windows-Programm: python3 tests/cls_hidden_win.py <html> <spec,spec,...> [Bilderordner]   Startet eine Kopie des Spiels mit leerem Datenordner und beendet nur diese."""
import sys, os, http.server, threading, subprocess
D = os.path.dirname(os.path.abspath(__file__)); S = open(sys.argv[1], 'rb').read(); J = (open(D + '/../tools/sim_bot.js').read() + '\n;' + open(D + '/cls_hidden_t.js').read()).encode()
class H(http.server.BaseHTTPRequestHandler):
    def log_message(s, *x): pass
    def do_GET(s):
        X = {'/s.html':S, '/t.js':J}.get(s.path)
        if X is None: s.send_response(404); s.end_headers(); return
        s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8' if s.path == '/s.html' else 'text/plain; charset=utf-8'); s.send_header('Content-Length', str(len(X))); s.end_headers(); s.wfile.write(X)
sv = http.server.ThreadingHTTPServer(('0.0.0.0', 0), H); threading.Thread(target=sv.serve_forever, daemon=True).start()
w = lambda p: subprocess.run(['wslpath', '-w', p], capture_output=True, text=True).stdout.strip()
sys.exit(subprocess.run(['/mnt/c/Program Files/nodejs/node.exe', '-', str(sv.server_port), sys.argv[2], w(sys.argv[3]) if len(sys.argv) > 3 else ''], stdin=open(D + '/cls_hidden_win.js'), cwd='/mnt/c/Windows/Temp').returncode)   # Skript ueber die Eingabe: Node liest vom WSL-Netzpfad nicht zuverlaessig
