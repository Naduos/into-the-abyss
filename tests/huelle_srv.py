# Testserver fuer die Huelle (ev2/huelle): liefert web/index.html (Huelle), web/spiel.html und die Lader g1, g2 so aus, wie das Programm es tut; dazu Vermittlung fuer PeerJS nachgebildet (Koop per Code ohne Internet).
# Benutzung: from huelle_srv import start; port = start(html). Browser mit --host-resolver-rules=MAP res.web 127.0.0.1, MAP res.g1 127.0.0.1, MAP res.g2 127.0.0.1, MAP * ~NOTFOUND
import re, json, base64, os, threading, http.server
REGEL = '--host-resolver-rules=MAP res.web 127.0.0.1, MAP res.g1 127.0.0.1, MAP res.g2 127.0.0.1, MAP * ~NOTFOUND'
EV2 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ev2'); roh = lambda n: open(os.path.join(EV2, n), encoding='utf-8').read()
def frisch(t):   # QUELLE=1: Huelle, Kopf und wechsel.js aus den Quelldateien statt aus dem Bau (schnelle Probe ohne neuen Bau)
  for marke, neu in (('window.WECHSEL = {', roh('c30/wechsel.js')), ('window.__hue; if(!D)', roh('huelle/kopf.js'))):
    i = t.index(marke); a = t.rindex('<script>', 0, i) + 8; e = t.index('</script>', i); t = t[:a] + '\n' + neu + '\n' + t[e:]
  a = 'updateBiomeLabel(); } } catch(e){}'; i = t.index(a, t.index('function c3SnapUnits')); z = 'try { if(S.runActive) updateRoomLabel(); } catch(e){}'
  if z not in t[i:i + 200]: t = t[:i + len(a)] + '\n' + z + t[i + len(a):]
  return t
def teile(pfad):
  t = open(pfad, encoding='utf-8').read(); m = re.search(r'window\.HUELLE_HTML\s*=\s*(\{.*?\})', t, re.S); d = dict(re.findall(r'"?(huelle|lader)"?:"([^"]+)"', m.group(1)))
  if os.environ.get('QUELLE'): return frisch(t).encode(), roh('huelle/huelle.html').encode(), roh('huelle/lader.html').encode()
  return t.encode(), base64.b64decode(d['huelle']), base64.b64decode(d['lader'])
def start(pfad):
  spiel, huelle, lader = teile(pfad)
  class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
      h = self.headers.get('Host', ''); p = self.path.split('?')[0]; typ = 'text/html; charset=utf-8'
      if h.startswith('res.g'): b = lader if p == '/index.html' else None
      elif p == '/index.html': b = huelle
      elif p == '/spiel.html': b = spiel
      elif p == '/peerjs.min.js': b, typ = b'/* Attrappe kommt aus dem Test */', 'text/javascript'
      else: b = None
      self.send_response(200 if b is not None else 404); self.send_header('Content-Type', typ); self.send_header('Content-Length', str(len(b or b''))); self.end_headers()
      try: self.wfile.write(b or b'')
      except OSError: pass
  s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_address[1]
