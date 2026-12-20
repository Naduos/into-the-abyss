# Soulbinder-Karten entfernt (07.12., Soulforger-Rework Teil 1): alle allgemeinen Soulbinder-Karten sowie alle Karten von Chainweaver, Runebinder und Soulforger.
# Laeuft in post29.py direkt nach druid_del.py auf s. Die c3_-Karten (c30/cards.js, c30/art.js) und ART_V2 (artv2/soulbinder.js) sind direkt in den Quellen entfernt.
# Bleiben: soulspark (Token), Mechanik-Code (Links, Imprints ...), Spec-Daten. Die alten Tailored Gifts (giftsteel ... giftsoul) entfernt gift_del.py (20.12.).
# Alte Spielstaende: c30/save.js (C3_DROPPED).
import re as _re
_SBK = ('soullash spiritveil soulbindc etchedge etchward kindredgift etchmend etchhaste soulsiphon sharedsoul spiritbulwark '
 'chainlink tetherlash kinshield resonate networkpulse soulwebc fateweave tapestry spiritknot boundblow linkguard threadheal weavestrike soulchorus twinbond netlash harmonics spiderweb soulspear bondshield grandweave soulstorm oneheart unbreakbond worldweb finalchord '
 'deepetch runeburst glyphguard overwrite etchstorm layered runicstrike masterwork eternalrune etchspark inscribewall quicketch glyphstrike doubleetch mendglyph runelash hasteglyph engrave glyphnova echoglyph runearmor grandinscribe amplifier codex sealedward livingscript eternityrune '
 'spiritblade wardcraft forgestrike soulforgec giftplenty soulhammer soulanvil avatarforge handspark sharedward anvilstrike temper twinforge sparkrain emberingot quench masterforge arsenal bellows forgeshield grandforge starmetal smithoath heartforge legendforge soulsteel '
 'soulavatar spiritward').split()
_L = s.split('\n'); _out = []; _n = 0
_pat = _re.compile(r"^\s*(%s):\s*(\{name:|''|`<(?!svg width=\"58\")|\{\s*$)" % '|'.join(_SBK))
for _l in _L:
    if _pat.match(_l): _n += 1; continue
    _out.append(_l)
s = '\n'.join(_out)
s = _re.sub(r"ART_V2\['(?:%s)'\] = [^\n]*\n" % '|'.join(_SBK), '', s)
print('soulbinder_del: %d Eintraege entfernt' % _n)
