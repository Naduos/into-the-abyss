# Archer-Umbau (03.12.): alle alten Archer-Karten (Deadeye, Stormweaver, Rift, allgemein, Basics) aus dem Quelltext entfernen.
# Laeuft als Teil von archer.py ganz am Ende des Builds (auch die spaeter eingefuegten Kunst-Tabellen sind dann erfasst).
# Bleibt bewusst: sparkarrow (Token). Die alten giftXY-Karten entfielen am 20.12. (gift_del.py).
import re as _re
_OLD = '''adrenaline aimedshot analyze arrowhail barrage breach camouflage cascade cataclysm chainreaction evasiveroll execshot finale flare focus headshot judgmentarrow killzone markshot masterplan overclock perfectseq pinpoint reposition ricochet riftbolt runeforge scout smokearrow snipe stormarrows tactical tempo thunderquiver tripleshot zenith shot sidestep
assassinarrow bullseye calmbreath deadlyprec deathvolley doubletap eagleeye explodetip ghillie hawkeye hunterblind killorder longshot oneshot painttarget piercingshot shrapnel snipernest spotter killshot
archvision carverune dimensiondoor foldspace glypharrow glyphruin phaseshot riftbreaker riftgate riftshard rifttear runeblast runecascade runestorm runeward runicbulwark runicstudy tempostep warpguard riftrelease
arcarrow chainbarrage chargequiver conductmark endlessquiver galvanize ionarrows overchargebow reflexes skyfury staticrain staticshot stormcloak stormlance stormvolley supercell tempesteye tempestvolley thunderhead thunderstep sparkrelease'''.split()
_n = 0
_L = s.split('\n'); _out = []
_pat = _re.compile(r"^\s*(%s):\s*(\{|`|'|SVG|\()" % '|'.join(_OLD))
for _l in _L:
    m = _pat.match(_l)
    if m and not _l.lstrip().startswith(m.group(1) + ':s('):
        _n += 1; continue
    _out.append(_l)
s = '\n'.join(_out)
# leere Huellen
s = _re.sub(r"addExpansion\(\{\s*(?://[^\n]*\n\s*)*\}, \{\s*\}\);?\n?", "", s)
print('archer_del: %d Zeilen entfernt' % _n)
s = _re.sub(r"(const RANGER_CARDS = \{)(?:\s*//[^\n]*)*(\s*sparkarrow:[^\n]*\n\};)", r"\1\2", s)
