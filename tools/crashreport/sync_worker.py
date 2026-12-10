#!/usr/bin/env python3
# Bettet tools/crashreport/crash-endpoint.js in cloudflare/leaderboard-worker.template.js (Marker //@@CRASH@@) ein und ruft tools/lb_sync.py auf.
import subprocess
R='/home/claude/dev/'
t=open(R+'cloudflare/leaderboard-worker.template.js').read()
c=open(R+'tools/crashreport/crash-endpoint.js').read().rstrip()+'\n'
a='// ===== CRASH BEGIN (aus tools/crashreport/crash-endpoint.js, nicht von Hand aendern) =====\n'; b='// ===== CRASH END =====\n'
if '//@@CRASH@@' in t: t=t.replace('//@@CRASH@@',a+c+b)
elif a in t: t=t[:t.index(a)]+a+c+b+t[t.index(b)+len(b):]
else: raise SystemExit('Marker fehlt')
rt="      if(req.method === 'POST' && url.pathname === '/crash') return await crashSubmit(req, env);\n"
if rt not in t: t=t.replace("      if(url.pathname === '/' )", rt+"      if(url.pathname === '/' )",1)
open(R+'cloudflare/leaderboard-worker.template.js','w').write(t)
subprocess.run(['python3',R+'tools/lb_sync.py'],check=True)
