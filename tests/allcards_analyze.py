#!/usr/bin/env python3
"""Wertet /tmp/allcards/raw_*.jsonl aus (Ausgabe von allcards_check.py). Schreibt /tmp/allcards/findings.json und druckt eine Zusammenfassung."""
import json, glob, re, sys, collections, os
D = os.environ.get('ACOUT', '/tmp/allcards')
VN = ['normal', 'Upgrade', 'Foil', 'Foil+Upgrade']
F = []; ncards = 0; CK = collections.Counter()
def add(k, ch, sp, cat, v, msg, sev='fehler'): F.append({'k': k, 'ch': ch, 'spec': sp, 'cat': cat, 'v': VN[v] if isinstance(v, int) else v, 'msg': msg, 'sev': sev})
def nums(s): return [float(x) for x in re.findall(r'\d+(?:\.\d+)?', s)]
SKIP_DMG = re.compile(r'equal|for each|\bper (?!hit)|double|triple|\bX\b|additional|extra|random|instead|Spend|Consume|Whisper|if |If |when |When|scales|gains?\b.*damage', re.I)
for fn in sorted(glob.glob(D + '/raw_*.jsonl')):
    L = [json.loads(l) for l in open(fn, encoding='utf8')]; head = L[0]; base = head['base']; sn = head['sn']
    bAtk = base['attack']['dmg'] - 10
    for row in L[1:]:
        ncards += 1; k, ch, sp = row['k'], row['ch'], row['spec']; st = row['static']; pl = row['play']
        for e in row.get('pageerrs', []): add(k, ch, sp, 'JS-Fehler', 'normal', e[:160])
        for v in range(4):
            s = st[v]; p = pl[v] if v < len(pl) else None
            if s.get('err'): add(k, ch, sp, 'Crash (Text/Stats)', v, s['err'][:160]); continue
            txt = s['txt']; html = s['html']
            if '·' in txt or '·' in s['name']: add(k, ch, sp, 'Textregel', v, 'Mittelpunkt als Trenner: ' + txt[:100])
            if re.search(r'undefined|NaN|null|\[object|Infinity', txt) : add(k, ch, sp, 'Textfehler', v, 'ungueltige Zahl im Text: ' + txt[:120])
            elif re.search(r'\d\.\d', txt): add(k, ch, sp, 'Textfehler', v, 'Dezimalwert im Text (Absicht?): ' + txt[:120], 'pruefen')
            if re.search(r'\b0 (damage|Block|HP|cards?)\b', txt) and not re.search(r'\b[1-9]\d* ', txt[:0]): add(k, ch, sp, 'Textfehler', v, 'Wert 0 im Text: ' + txt[:120], 'pruefen')
            if p:
                if p.get('err'): add(k, ch, sp, 'Crash beim Spielen', v, p['err'][:200])
                if p.get('timeout'): add(k, ch, sp, 'Haenger', v, 'playCard nach 5 s nicht fertig / busy()')
                for e in p.get('errs', []): add(k, ch, sp, 'JS-Fehler', v, e[:160])
            o = s.get('ovf') or {}
            if o.get('err'): add(k, ch, sp, 'Render-Crash', v, o['err'])
            # Textueberlauf: nicht hier (vor fitCardDesc gemessen), sondern tests/allcards_ovf.py
            # Vanish/Once/Banish Reihenfolge
            h2 = re.sub(r'<span class="tgt[^"]*">.*?</span>', '', html)
            vs = [m_ for m_ in re.finditer(r'<b class="vanishkw"><span class="kwy">Vanish</span></b>', h2)]
            if vs:
                rest = re.sub(r'<[^>]+>', '', h2[vs[-1].end():]).strip()
                if rest: add(k, ch, sp, 'Textregel', v, 'Vanish nicht letzte Zeile, danach: ' + rest[:60])
                if re.search(r'class="cnd', h2[vs[-1].end():]): add(k, ch, sp, 'Textregel', v, 'Bedingung steht nach Vanish')
            m = re.search(r'(Once per fight|Banish)(.*)$', html, re.S)
            if m and re.search(r'class="cnd', m.group(2)): add(k, ch, sp, 'Textregel', v, 'Bedingung steht nach Once per fight/Banish')
            # per hit
            sx = s['stats']
            if sx and (sx['hits'] or 1) > 1 and any((sx.get(x) or 0) > 0 for x in ('weak', 'vuln', 'poison', 'burn', 'ice', 'mark')) and 'per hit' not in txt and not re.search(r'to ALL', txt):
                add(k, ch, sp, 'Textregel', v, '"per hit" fehlt (hits=%s): %s' % (sx['hits'], txt[:100]))
            if re.search(r'\bApply \d+ [A-Za-z ]+?\b(?:twice|\d+ times)', txt): add(k, ch, sp, 'Textregel', v, 'Status mit Mehrfachtreffer ohne per hit: ' + txt[:100], 'pruefen')
            # it/they
            for mm in re.finditer(r'\b(it|they|them|their)\b', txt, re.I):
                add(k, ch, sp, 'Textregel it/they', v, '…' + txt[max(0, mm.start() - 40):mm.end() + 30] + '…', 'pruefen'); break
            # Prozent > 100 durch Foil
            if v in (2, 3):
                chance = lambda t_: re.findall(r'\((\d+)%\)|(\d+)% chance|chance of (\d+)%|with (\d+)%', t_); fl = lambda t_: [int(y) for x in chance(t_) for y in x if y]
                pf = [x for x in fl(txt) if x > 100]; pn = [x for x in fl(st[v - 2]['txt']) if x > 100]
                if pf and not pn: add(k, ch, sp, 'Foil', v, 'Prozent > 100: ' + ','.join(map(str, pf)) + ' | ' + txt[:100])
                # Schwellen: Bedingungsteil vor dem ':' aus cnd-Zeilen
                def thr(h): return [re.sub(r'<[^>]+>', '', c).split(':')[0] for c in re.findall(r'<span class="cnd[^"]*">(.*?)</span>', h, re.S)]
                a_, b_ = thr(st[v - 2]['html']), thr(html)
                if a_ != b_:
                    na, nb = [nums(x) for x in a_], [nums(x) for x in b_]
                    dbl = any(len(x) == len(y) and any(i2 > 0 and j2 >= 2 * i2 for i2, j2 in zip(x, y)) for x, y in zip(na, nb))
                    add(k, ch, sp, 'Foil', v, 'Schwelle %s: %s -> %s' % ('verdoppelt' if dbl else 'veraendert (nicht verdoppelt)', a_[:2], b_[:2]), 'fehler' if dbl else 'info')
            # Foil unterscheidet sich
            sig = lambda x: json.dumps([x['cost'], x['html'], x['stats']], sort_keys=True)
            if v == 2 and sig(s) == sig(st[0]): add(k, ch, sp, 'Foil', v, 'Foil identisch zu normal')
            if v == 3 and sig(s) == sig(st[1]): add(k, ch, sp, 'Foil', v, 'Foil+Upgrade identisch zu Upgrade')
            if v == 1 and sig(s) == sig(st[0]): add(k, ch, sp, 'Upgrade', v, 'Upgrade identisch zu normal', 'pruefen')
            # echte Wirkung gegen Text
            if not p or p.get('err') or p.get('timeout'): continue
            ty = {'attack': 'attack', 'block': 'block', 'buff': 'buff'}.get(p and (k and 'x') and None, None)
            bt = None
            t = txt
            noisy = bool(re.search(r'Whisper|Spend|Spirit|Form|If |when |When|At the start|At the end|next|Next|each turn|Until', t))
            if sx and sx.get('dmg', 0) > 0 and not sx.get('random') and bAtk == 0 and not re.search(r'Back Attack|Assassinate|Execute|Delayed|damage per|equal|Costs? \\d+ Sanity|Spend|Whisper', t):
                exp = sx['dmg'] * (sx['hits'] or 1); CK['Schaden vs Stats'] += 1
                got = p['dmg'] if sx.get('aoe') else max(p['dmgPer'])
                if sx.get('aoe'): exp = exp * 3
                if got < exp: add(k, ch, sp, 'Wirkung<>Stats', v, 'Schaden Stats %d (%dx%d), tatsaechlich %d | %s' % (exp, sx['dmg'], sx['hits'], got, t[:100]), 'pruefen')
            md = re.match(r'(?:.*?\. )?Deal (\d+) damage(?: (to ALL enemies))?(?: (twice)| (\d+) times)?', t)
            if md and not SKIP_DMG.search(t.replace(md.group(0), '')) and bAtk == 0:
                n = int(md.group(1)); hits = 2 if md.group(3) else int(md.group(4) or 1); alln = 3 if md.group(2) else 1
                if '3 times' in t and False: pass
                exp = n * hits * alln; CK['Schaden geprueft'] += 1
                if p['dmg'] != exp and not noisy and (p['dmg'] < exp or not re.search(r'Attack|Assassinate|Encore|Corruption|Offensive|Defensive|Deserves|Dream|Cheer|Follow', t)): add(k, ch, sp, 'Wirkung<>Text', v, 'Schaden Text %d (x%d x%d) = %d, tatsaechlich %d | %s' % (n, hits, alln, exp, p['dmg'], t[:100]), 'fehler' if p['dmg'] < exp else 'pruefen')
            mb = re.search(r'Gain (\d+) Block', t)
            if mb and not noisy and not re.search(r'per|for each|equal|Block for', t):
                CK['Block geprueft'] += 1; exp = int(mb.group(1)); got = p['blk'] - max(base['skill']['blk'], 0)
                if abs(got - exp) > 0: add(k, ch, sp, 'Wirkung<>Text', v, 'Block Text %d, tatsaechlich %d (Grundrauschen %d) | %s' % (exp, p['blk'], base['skill']['blk'], t[:100]), 'fehler' if p['blk'] < exp else 'pruefen')
            mh = re.search(r'Heal (?:the hero |ALL heroes )?(\d+)(?: HP)?', t)
            if mh and not noisy and not re.search(r'per|for each|equal|%', t):
                CK['Heilung geprueft'] += 1; exp = int(mh.group(1)); got = p['heal']
                if got != exp and got < 40: add(k, ch, sp, 'Wirkung<>Text', v, 'Heilung Text %d, tatsaechlich %d | %s' % (exp, got, t[:100]), 'pruefen')
            md2 = re.search(r'Draw (\d+) cards?', t)
            if md2 and not noisy and not re.search(r'per|for each|equal|Discard|discard', t):
                exp = int(md2.group(1)); CK['Ziehen geprueft'] += 1
                if p['hand'] != exp: add(k, ch, sp, 'Wirkung<>Text', v, 'Ziehen Text %d, Hand danach %d | %s' % (exp, p['hand'], t[:100]), 'pruefen')
            me = re.search(r'Gain (\d+) Energy', t)
            if me and not noisy and p['cost'] is not None:
                CK['Energie geprueft'] += 1; exp = int(me.group(1)); got = p['energyAfter'] - (10 - p['cost'])
                if got != exp and 10 - p['cost'] + exp <= 10: add(k, ch, sp, 'Wirkung<>Text', v, 'Energie Text %d, tatsaechlich %d | %s' % (exp, got, t[:100]), 'pruefen')
            for ms in re.finditer(r"Apply (\d+) ([A-Za-z' ]+?)( per hit)?( to ALL enemies| to a random enemy| to ALL heroes)?(?:[.,]|$| and)", t):
                n = int(ms.group(1)); name = ms.group(2).strip().lower(); keys = sn.get(name) or sn.get(name + ' (buff)') or sn.get(name + ' (debuff)')
                if not keys or noisy: continue
                hits = (sx['hits'] if sx and ms.group(3) else 1) or 1; alln = 3 if ms.group(4) and 'ALL enemies' in ms.group(4) else 1
                exp = n * hits * alln; CK['Status geprueft'] += 1; got = sum(d.get(kk, 0) for kk in keys for d in p['stE'])
                if got == 0 and sum(p['stH'].get(kk, 0) for kk in keys): continue                # landet beim Helden (Selbst-Status)
                if got < exp: add(k, ch, sp, 'Wirkung<>Text', v, 'Status %s Text %d (hits %s), tatsaechlich %d | %s' % (name, exp, hits, got, t[:100]), 'pruefen')
by = collections.Counter((f['sev'], f['cat']) for f in F)
json.dump(F, open(D + '/findings.json', 'w'), ensure_ascii=False, indent=0)
print('Karten', ncards, 'Befunde', len(F), dict(CK)); [print(n, c, s) for (s, c), n in sorted(by.items(), key=lambda x: -x[1])]
