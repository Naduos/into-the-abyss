# 29.11. spät: Bedienung blockiert nicht mehr, während andere (oder man selbst) etwas ausführen.
# Klicks/Karten/End Turn werden einfach in die Aktions-Warteschlange gestellt und danach ausgeführt (execute prüft alles erneut).
import re as _re
_keep = ('setInterval', 'autoLeave', 'STATE_HASH', 'function specFlow', 'function postFlow', 'if(busy() || menuOpen()) return;', 'const busy =')
_L = s.split('\n'); _n = 0
_in = None
for _i, _l in enumerate(_L):
    if _l.startswith('function onCardClick(') or _l.startswith('function onEnemyClick(') or _l.startswith('function onHeroClick(') or _l.startswith('function localEndTurn('): _in = 6
    _hot = ('onclick' in _l) or (_in is not None and _in > 0) or ('btn.disabled = !((myOpen.length' in _l)
    if _in is not None: _in -= 1
    if not _hot or 'busy()' not in _l or any(k in _l for k in _keep): continue
    _o = _l
    _l = _l.replace(' && !busy()', '').replace('!busy() && ', '').replace(' || busy()', '').replace('busy() || ', '').replace('if(busy()) return; ', '').replace('if(!busy()) ', '').replace('!busy()', 'true')
    _l = _re.sub(r'if\(busy\(\)\) return;\s*', '', _l)
    if _l != _o: _L[_i] = _l; _n += 1
s = '\n'.join(_L)
# mehrzeilige Fälle (Türen, Fuse)
s = s.replace("  roomScreen.querySelectorAll('.door').forEach(b => b.onclick = () => {\n    if(busy()) return;\n", "  roomScreen.querySelectorAll('.door').forEach(b => b.onclick = () => {\n")
s = s.replace("      if(busy() || gsFuse.length !== 3) return;", "      if(gsFuse.length !== 3) return;")
print('nobusy: lines changed', _n, '- remaining busy():', s.count('busy()'))
s = s.replace("  if(S.selKind !== 'hero' || t.dead || !h || busy()) return;", "  if(S.selKind !== 'hero' || t.dead || !h) return;")
s = s.replace("  const send = o => { if(!busy()) dispatch({t:'ev', op:'claim', h:h.id, ...o}); };", "  const send = o => { dispatch({t:'ev', op:'claim', h:h.id, ...o}); };")
s = s.replace("  const send = o => { if(!busy() && myHero) dispatch({t:'formation', h:myHero, order:o}); };", "  const send = o => { if(myHero) dispatch({t:'formation', h:myHero, order:o}); };")
s = s.replace("  const v = go => { if(!busy() && me && !myV) dispatch({t:'deeper', h:me, go}); };", "  const v = go => { if(me && !myV) dispatch({t:'deeper', h:me, go}); };")
