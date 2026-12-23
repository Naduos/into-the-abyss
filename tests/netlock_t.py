# Testsperre beim automatischen Senden (lbTestLock): echter Chrome OHNE Automatisierung muss senden, mit Automatisierung nicht, mit __allowNet = 1 wieder.
# Chrome laeuft direkt (kein Playwright, kein DevTools-Anschluss) gegen einen lokalen Server; in der Spielkopie zeigt LB_URL dorthin, Namensaufloesung ist gesperrt.
# GAME=/tmp/x/g.html xvfb-run -a python3 tests/netlock_t.py
import http.server, json, os, shutil, signal, subprocess, tempfile, threading, time
GAME = os.environ['GAME']; GOT = []; PAGE = {'b': b''}; WORKER = "const LB_URL = 'https://into-the-abyss-leaderboard.into-the-abyss.workers.dev'"
PROBE = """<script>setTimeout(async () => { await fetch('/probe', {method:'POST', body:JSON.stringify({webdriver:navigator.webdriver, ua:navigator.userAgent, lock:lbTestLock()})});
  LB.queue = [{run:{players:1, names:['Test'], run_id:'netlocktest00001'}, needName:false, tries:0, fail:''}]; lbUploadQueue(); setTimeout(() => { throw new Error('netlock test'); }, 0);
  setTimeout(() => { const t = Date.now(); while(Date.now() - t < 11000){} setTimeout(() => fetch('/ende', {method:'POST', body:'{}'}), 2500); }, 7000); }, 2000)</script>"""   # der Endlosschleifen-Teil loest den Worker-Bericht aus
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        ok = self.path == '/'; self.send_response(200 if ok else 404); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.end_headers()
        if ok: self.wfile.write(PAGE['b'])
    def do_POST(self):
        b = self.rfile.read(int(self.headers.get('Content-Length') or 0)); GOT.append((self.path, json.loads(b or b'{}')))
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(b'{"ok":true,"score":1,"rank":1}')
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}'
src = open(GAME, encoding='utf-8').read(); assert src.count(WORKER) == 1; src = src.replace(WORKER, f"const LB_URL = '{URL}'"); assert 'workers.dev\'' not in src.split('const LB_URL', 1)[1][:200]
fail = 0
for name, extra, allow, want in [('normaler Start', [], 0, True), ('mit --enable-automation', ['--enable-automation'], 0, False), ('Automatisierung + __allowNet', ['--enable-automation'], 1, True)]:
    GOT.clear(); PAGE['b'] = (src.replace('<head>', '<head><script>window.__allowNet = 1</script>', 1) if allow else src).replace('</body>', PROBE + '</body>').encode()
    prof = tempfile.mkdtemp(prefix='netlock')
    p = subprocess.Popen(['/usr/bin/google-chrome', '--no-sandbox', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-sync', '--user-data-dir=' + prof, '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', *extra, URL + '/'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    t = time.time()
    while time.time() - t < 75 and not any(x[0] == '/ende' for x in GOT): time.sleep(.5)
    os.killpg(p.pid, signal.SIGTERM); p.wait(20); shutil.rmtree(prof, ignore_errors=True)
    pr = [b for u, b in GOT if u == '/probe']; sent = [u + ' ' + b.get('kind', b.get('run_id', '')) for u, b in GOT if u in ('/submit', '/crash')]
    ende = any(u == '/ende' for u, b in GOT); need = {'/submit netlocktest00001', '/crash error', '/crash hang'}
    ok = bool(pr) and ende and (need <= set(sent) if want else not sent); fail += not ok
    print('OK  ' if ok else 'FAIL', name, '| webdriver', pr and pr[0]['webdriver'], '| Sperre', pr and pr[0]['lock'], '| gesendet', sent, '' if ende else '| kein Ende', '|', pr and pr[0]['ua'].split(') ')[-1])
print('FAIL', fail); raise SystemExit(1 if fail else 0)
