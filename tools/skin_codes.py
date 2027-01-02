#!/usr/bin/env python3
"""Geschenk-Codes fuer Character Skins erzeugen.
usage: python3 tools/skin_codes.py <schalter[,schalter2]> [anzahl] [einloesungen je code]     z. B. python3 tools/skin_codes.py pack1 20
       python3 tools/skin_codes.py dlc_all 1          Schalter dlc_all = alle DLC-Skins, auch kuenftige (nicht die aus Erfolgen)
       python3 tools/skin_codes.py --tabellen     SQL fuer die einmalige Einrichtung
Schreibt die Codes nach geheim/codes_<zeit>.txt (gitignored, nur dort stehen sie lesbar) und das SQL fuer die Datenbank daneben. Der Server kennt nur Hashwerte."""
import hashlib, os, re, secrets, sys, time
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SQL = """CREATE TABLE IF NOT EXISTS gift_codes (hash TEXT PRIMARY KEY, keys TEXT NOT NULL, max_uses INTEGER NOT NULL DEFAULT 1, batch TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')), code TEXT, note TEXT);
CREATE TABLE IF NOT EXISTS gift_uses (hash TEXT NOT NULL, pid TEXT NOT NULL, at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (hash, pid));
CREATE TABLE IF NOT EXISTS gift_tries (ip_hash TEXT NOT NULL, at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS gift_tries_ip ON gift_tries (ip_hash, at);"""
if len(sys.argv) < 2: sys.exit(__doc__)
if sys.argv[1] == '--tabellen': print(SQL); sys.exit()
K = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 1; m = int(sys.argv[3]) if len(sys.argv) > 3 else 1
if not re.fullmatch(r'[a-z0-9_]{2,24}(,[a-z0-9_]{2,24})*', K) or not 1 <= n <= 1000 or m < 1: sys.exit('ungueltige Angaben')
A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; C = [''.join(secrets.choice(A) for _ in range(12)) for _ in range(n)]; t = time.strftime('%Y%m%d_%H%M%S'); D = R + '/geheim'; os.makedirs(D, mode=0o700, exist_ok=True)
with open(f'{D}/codes_{t}.txt', 'w') as f: f.write(f'Schalter: {K}, je Code {m}x einloesbar\n' + '\n'.join('-'.join(c[i:i + 4] for i in (0, 4, 8)) for c in C) + '\n')
with open(f'{D}/codes_{t}.sql', 'w') as f: f.write('INSERT INTO gift_codes (hash, keys, max_uses, batch, code) VALUES\n' + ',\n'.join("('%s', '%s', %d, '%s', '%s')" % (hashlib.sha256(('gift' + c).encode()).hexdigest(), K, m, t, c) for c in C) + ';\n')
print(f'{n} Codes: geheim/codes_{t}.txt, SQL: geheim/codes_{t}.sql')
