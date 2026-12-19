# Alte Kartenbilder streichen, die durch ART_V2 ersetzt sind (02.12.). Läuft in post29.py nach artv2.py, arbeitet auf s.
# Findet per acorn (artprune.js) die Bild-Literale der ART_V2-Schlüssel vor dem ART-V2-Block und ersetzt sie durch ''.
# Bedingt: fehlt node/acorn oder gibt es einen Fehler, bleibt s unverändert.
# Nicht gestrichen werden Schlüssel, die als Alias-Quelle dienen (artFrom:'k', A('x','k')), siehe _skip.
import re as _re, json as _json, subprocess as _sp, os as _os
def _artprune(s):
    _m = '\n/* === ART V2 (02.12.) === */\n'
    if _m not in s: print('artprune: kein ART-V2-Block, nichts gestrichen'); return s
    _ms = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
    body = _ms.group(1); i = body.find(_m)
    if i < 0: print('artprune: Block nicht im Hauptskript'); return s
    keys = sorted(set(_re.findall(r"ART_V2\[['\"]?(\w+)['\"]?\]\s*=", body[i:])))
    pre = body[:i]
    # Alias-Quellen: Schlüssel, aus denen andere Karten ihr Bild übernehmen
    skip = set(_re.findall(r"artFrom\s*:\s*['\"](\w+)['\"]", pre))
    for m in _re.finditer(r"\b\w+\(\s*['\"]\w+['\"]\s*,\s*['\"](\w+)['\"]\s*\)", pre): skip.add(m.group(1)) if m.group(1) in keys else None
    # Namen, die auch als Member anderer Tabellen gelesen werden (SVG.x, SPEC_ART.x, CALM_ART.x, CARD_ART.x ...): Alias-Quellen bzw. Nicht-Karten-Bilder, nie streichen
    _kset = set(keys)
    for m in _re.finditer(r"\b([A-Za-z_$][\w$]*)\s*(?:\.\s*([A-Za-z_]\w*)|\[\s*['\"](\w+)['\"]\s*\])", pre):
        n = m.group(2) or m.group(3)
        if n in _kset and m.group(1) not in ('C', 'CARDS', 'ART_V2'): skip.add(n)
        elif n and n.startswith('card_') and n[5:] in _kset and m.group(1) == 'SVG': pass
    # 19.12.: neue Kartenbilder (CARD_ART_FIX/FIX2, Pakete 18./19.12.) werden nach ART_V2 erneut angewandt -> nie streichen
    for _fm in _re.finditer(r"const CARD_ART_FIX\d* = \{([\s\S]*?)\n\};", pre): skip.update(_re.findall(r'"(\w+)":', _fm.group(1)))
    ks = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'artprune.js')
    try:
        r = _sp.run(['node', ks], input=_json.dumps({'src': pre, 'keys': keys, 'skip': sorted(skip)}), capture_output=True, text=True, timeout=180)
        rng = _json.loads(r.stdout)
    except Exception as e:
        print('artprune: übersprungen (%s)' % e); return s
    rng.sort(key=lambda t: (t[0], -t[1])); keep = []; end = -1
    for a, b, k in rng:
        if a >= end: keep.append((a, b, k)); end = b
    # acorn zählt in UTF-16-Einheiten, Python in Zeichen: über UTF-16 ersetzen
    p16 = pre.encode('utf-16-le', 'surrogatepass'); q = "''".encode('utf-16-le')
    for a, b, k in sorted(keep, reverse=True): p16 = p16[:2 * a] + q + p16[2 * b:]
    new = p16.decode('utf-16-le', 'surrogatepass')
    print('artprune: %d Bilder gestrichen (%d Zeichen), %d Alias-Quellen behalten' % (len(keep), len(pre) - len(new), len(skip & set(keys))))
    return s[:_ms.start(1)] + new + body[i:] + s[_ms.end(1):]
s = _artprune(s)
