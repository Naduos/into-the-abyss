# Alte Tailored-Gift-Karten entfernt (20.12., Nutzer-Freigabe): giftsteel ... giftfame (alle Subklassen-Gifts des frueheren Soulbinder-Systems).
# Laeuft in post29.py direkt nach soulbinder_del.py auf s. Die Basis (game_before_clean.bak) bleibt unveraendert; Module (artv2, singer, c30) sind direkt bereinigt.
# GIFT_BY_SPEC/GIFT_BY_CLASS bleiben als leere Objekte, giftFor() faellt damit immer auf 'soulspark' zurueck (altes craft:{kind:'gift'} bleibt lauffaehig).
# Die neuen Soulforger-Gifts (sf_gift_*, SF_GIFTS) sind unberuehrt.
import re as _re
_GK = ('steel venom hunt fury void dreams tide rage glory greed shadow gale rift spirits night thread soul elements wild radiance song hype fame etch').split()
_GA = '|'.join('gift' + _k for _k in _GK)
_pat = _re.compile(r"^\s*(%s):\s*(\{name:|''|`<(?!svg width=\"58\")|\{\s*$)" % _GA)
_L = s.split('\n'); _out = []; _n = 0; _i = 0
while _i < len(_L):
    _l = _L[_i]
    if _pat.match(_l):
        _n += 1; _i += 1
        if _l.lstrip().split(':', 1)[1].lstrip().startswith('{name:') and _i < len(_L) and _re.match(r"^\s+txt:", _L[_i]) and not _re.match(r"^\s*\w+:\s*\{name:", _L[_i]):
            _i += 1
        continue
    _out.append(_l); _i += 1
s = '\n'.join(_out)
s = _re.sub(r"ART_V2\['(?:%s)'\] = [^\n]*\n" % _GA, '', s)
s, _m1 = _re.subn(r"const GIFT_BY_CLASS = \{[^}]*\};", "const GIFT_BY_CLASS = {};", s)
s, _m2 = _re.subn(r"const GIFT_BY_SPEC = \{[^}]*\};", "const GIFT_BY_SPEC = {};", s)
s, _m3 = _re.subn(r"Object\.assign\(GIFT_BY_SPEC, \{elemental:'giftelements'[^\n]*\n", "", s)
print('gift_del: %d Eintraege entfernt, GIFT_BY_* geleert %d/%d, Zuordnung %d' % (_n, _m1, _m2, _m3))
