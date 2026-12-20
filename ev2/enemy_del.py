# Alte Gegner entfernen (20.12.): Der alte Nicht-Biom-Pfad (NORMALS, ELITES, SUPPORTS, BOSSES, pickElites) ist seit den Biomen
# nie mehr erreichbar (S.biome ist in jedem Lauf gesetzt). Entfernt werden die Tabellen, ihre Bilder (SVG-Schluessel), die Minions
# Goblin Grunt und Slimeling, der Slime-King-Split und der tote Zweig in spawnEnemies. Bleibt: imp/bones (Malgrath, Necromancer),
# smith, BOSS/AEGIS_BOSS/SHIFTER_BOSS (Biom-Bosse), alle Biom-Gegner.
# Laeuft in post29.py vor lazyart.py, arbeitet auf s. Grundlage: acorn (enemy_del.js) findet die Bereiche, Text-Ersetzungen mit Zaehlpruefung.
import re as _re, json as _json, subprocess as _sp, os as _os
def _enemy_del(s):
    _ms = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
    body = _ms.group(1)
    r = _sp.run(['node', _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'enemy_del.js')], input=_json.dumps({'src': body}), capture_output=True, text=True, timeout=180)
    if r.returncode: raise SystemExit('enemy_del: ' + r.stderr[-400:])
    rng = _json.loads(r.stdout)
    kinds = {}
    for a, b, w in rng: kinds[w.split('.')[0].split(' ')[0]] = kinds.get(w.split('.')[0].split(' ')[0], 0) + 1
    rng.sort(key=lambda t: (t[0], -t[1])); keep = []; end = -1
    for a, b, w in rng:
        if a >= end: keep.append((a, b, w)); end = b
    p16 = body.encode('utf-16-le', 'surrogatepass')
    for a, b, w in sorted(keep, reverse=True): p16 = p16[:2 * a] + p16[2 * b:]
    body2 = p16.decode('utf-16-le', 'surrogatepass')
    names = sorted(set(w for _, _, w in keep))
    must = ['const NORMALS', 'const ELITES', 'const BOSSES', 'const SUPPORTS', 'const SUPPORT_THEME', 'const SUPPORT_CHANCE', 'const eliteUnits', 'function pickElites', 'NORMALS.push', 'ELITES.push', 'MINIONS.grunt', 'MINIONS.slimeling']
    miss = [m for m in must if m not in names]
    if miss: raise SystemExit('enemy_del: erwartete Stellen fehlen: %s' % miss)
    # Text-Ersetzungen (genau eine Fundstelle)
    def T(old, new):
        nonlocal body2
        if body2.count(old) != 1: raise SystemExit('enemy_del: Anker %dx: %r' % (body2.count(old), old[:70]))
        body2 = body2.replace(old, new)
    i0 = body2.index("  if(S.biome) return spawnBiome(kind);\n  const r = S.room;\n  if(kind === 'normal'){")
    i1 = body2.index("/* Gegner mit Taunt im Repertoire")
    if not (0 < i0 < i1 < i0 + 5000): raise SystemExit('enemy_del: spawnEnemies-Bereich unplausibel')
    body2 = body2[:i0] + "  return spawnBiome(kind);\n}\n" + body2[i1:]
    j0 = body2.index("  if(e.passive && e.passive.split){")
    j1 = body2.index("  if(e.passive && e.passive.bond){")
    if not (0 < j0 < j1 < j0 + 900): raise SystemExit('enemy_del: split-Bereich unplausibel')
    body2 = body2[:j0] + body2[j1:]
    T("  split:     {icon:'splitIcon',      flag:true, tip:() => `Split: turns into two Slimelings when it dies.`},\n", "")
    n = body.count('\n') - body2.count('\n')
    print('enemy_del: %d Bereiche gestrichen (%d Zeichen, %d Zeilen): %s' % (len(keep), len(body) - len(body2), n, ', '.join('%s %d' % kv for kv in sorted(kinds.items()))))
    s = s[:_ms.start(1)] + body2 + s[_ms.end(1):]
    _css = ".unit.hydrahead{z-index:2}\n.unit.hydrahead .sprite{margin-bottom:110px}\n.unit.hydrabody{z-index:1}\n.unit.hydrahead.regrowing{opacity:.3}\n"
    if s.count(_css) != 1: raise SystemExit('enemy_del: CSS-Anker %dx' % s.count(_css))
    return s.replace(_css, '')
s = _enemy_del(s)
