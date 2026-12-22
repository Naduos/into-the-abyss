# 22.12.: Alte Kartenbilder streichen, die cardart_rev1.js / cardart_rev2.js ersetzen (Regel "Ersetzen heisst loeschen").
# Laeuft in post29.py kurz vor lazyart.py ueber alle Script-Bloecke vor den beiden Modulen; nutzt artprune.js. REVPRUNE=0 schaltet ab (Vergleich: tests/artprune_rev_t.py).
import re as _re, json as _json, subprocess as _sp, os as _os
def _revprune(s):
    base = _os.path.dirname(_os.path.abspath(__file__)); keys = set()
    for f, a, b in (('cardart_rev1.js', 'R1A', None), ('cardart_rev2.js', 'ART', None)):
        t = open(base + '/c30/' + f).read(); keys |= set(_re.findall(r"(?m)(?:^|[{,;]\s*|\b" + a + r"\.)['\"]?(\w+)['\"]?\s*(?:[:=])\s*(?:\(\)\s*=>|function)", t))
    cut = s.find('/* 22.12.: Kartenbilder-Ueberarbeitung Teil 2'); cut1 = s.find(open(base + '/c30/cardart_rev1.js').read()[:80])
    if min(cut, cut1) < 0: print('artprune_rev: Module nicht gefunden, nichts gestrichen'); return s
    end = min(cut, cut1); pre = s[:end]
    skip = set(_re.findall(r"artFrom\s*:\s*['\"](\w+)['\"]", pre))
    for m in _re.finditer(r"\b\w+\(\s*['\"]\w+['\"]\s*,\s*['\"](\w+)['\"]\s*\)", pre): skip.add(m.group(1))
    for m in _re.finditer(r"\b([A-Za-z_$][\w$]*)\s*(?:\.\s*([A-Za-z_]\w*)|\[\s*['\"](\w+)['\"]\s*\])", pre):
        n = m.group(2) or m.group(3)
        if n in keys and m.group(1) not in ('C', 'CARDS', 'ART_V2', 'CARD_ART'): skip.add(n)
        elif n and n.startswith('card_') and n[5:] in keys and not _re.match(r"\s*=[^=]", pre[m.end():m.end() + 6]): skip.add(n[5:])
    for m in _re.finditer(r"CARD_ART(?:\.(\w+)|\[\s*['\"](\w+)['\"]\s*\])(?!\s*=[^=])", pre): skip.add(m.group(1) or m.group(2))
    n = c = 0; out = []; pos = 0
    for m in _re.finditer(r'<script>([\s\S]*?)(?:</script>|\Z)', s):
        if m.start(1) >= end: break
        body = m.group(1); part = body
        if m.end(1) > end: part = body[:end - m.start(1)]
        try:
            r = _sp.run(['node', base + '/artprune.js'], input=_json.dumps({'src': part, 'keys': sorted(keys), 'skip': sorted(skip)}), capture_output=True, text=True, timeout=180); rng = _json.loads(r.stdout)
        except Exception as e: print('artprune_rev: Block uebersprungen (%s)' % str(e)[:80]); continue
        rng.sort(key=lambda t: (t[0], -t[1])); keep = []; e0 = -1
        for a, b, k in rng:
            if a >= e0: keep.append((a, b)); e0 = b
        p16 = part.encode('utf-16-le', 'surrogatepass'); q = "''".encode('utf-16-le')
        for a, b in sorted(keep, reverse=True): p16 = p16[:2 * a] + q + p16[2 * b:]
        new = p16.decode('utf-16-le', 'surrogatepass'); n += len(keep); c += len(part) - len(new)
        out.append(s[pos:m.start(1)] + new); pos = m.start(1) + len(part)
    print('artprune_rev: %d alte Bilder gestrichen (%d Zeichen) bei %d neuen Bildern, %d behalten' % (n, c, len(keys), len(skip & keys)))
    return ''.join(out) + s[pos:]
if _os.environ.get('REVPRUNE', '1') != '0': s = _revprune(s)
