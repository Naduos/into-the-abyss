"""Formationsfelder gleich groß · Boxer-Gerade ohne abgelöste Schulter · Fury ab Knockout Punch mit 0 sichtbar · Karte im Fury-Tooltip größer/vollständig"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:90])
    s = s.replace(a, b)

# 1) Formationsfelder: feste, gleiche Größe
rep(".formation .fslot b{font-family:Cinzel,serif;font-size:15px;color:#ffcf6a}",
    ".formation .fslot b{font-family:Cinzel,serif;font-size:15px;color:#ffcf6a;height:36px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.15}")
rep(".formation .fslot{width:132px;", ".formation .fslot{width:132px;height:184px;box-sizing:border-box;justify-content:flex-start;")
rep(".formation .fbh b{font-family:Cinzel,serif;font-size:13px;color:#ffcf6a}",
    ".formation .fbh{width:120px}\n.formation .fbh b{font-family:Cinzel,serif;font-size:13px;color:#ffcf6a;height:32px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.15}")

# 2) Boxer: hinterer Arm bleibt an der Schulter, stattdessen lehnt sich die ganze Figur in die Gerade
i = s.index("  knockout:`<svg"); j = s.index("</svg>`", i); t = s[i:j]
old_tr = '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;28 -2;28 -2;0 0;0 0" keyTimes="0;.5;.58;.66;.8;1" dur="1.8s" repeatCount="indefinite"/>\n'
assert t.count(old_tr) == 1
t = t.replace(old_tr, '<g>\n')
# ganze Figur (ohne Schatten) in eine Gruppe, die sich bei den Schlägen leicht nach vorne lehnt
shadow = '<ellipse cx="62" cy="158" rx="42" ry="6" fill="#000" opacity=".4"/>\n'
assert t.count(shadow) == 1
lean = '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;3 0;3 0;0 0;0 0;8 -1;8 -1;0 0;0 0" keyTimes="0;.06;.14;.22;.36;.5;.58;.66;.8;1" dur="1.8s" repeatCount="indefinite"/>\n'
t = t.replace(shadow, shadow + lean)
t = t + '</g>\n'
# hinterer Arm etwas weiter durchstrecken (bleibt am Schultergelenk)
rep_t = [('values="0 42 66;0 42 66;-104 42 66;-104 42 66;0 42 66;0 42 66"', 'values="0 42 66;0 42 66;-112 42 66;-112 42 66;0 42 66;0 42 66"'),
         ('values="0 34 84;0 34 84;176 34 84;176 34 84;0 34 84;0 34 84"', 'values="0 34 84;0 34 84;186 34 84;186 34 84;0 34 84;0 34 84"')]
for a, b in rep_t:
    assert t.count(a) == 1, a; t = t.replace(a, b)
s = s[:i] + t + s[j:]
# Streifen der Geraden an die neue Handschuh-Position
old_st = s[i:s.index("</svg>`", i)]
import re
m = re.search(r'<path d="M86 59 H100 M82 66 H99 M86 73 H100"/><path d="M126 56 l5 -5 M129 66 h7 M126 76 l5 5" stroke="#fff3b0"/>', old_st)
if m:
    s = s.replace(m.group(0), '<path d="M70 61 H84 M66 68 H83 M70 75 H84"/><path d="M110 58 l5 -5 M113 68 h7 M110 78 l5 5" stroke="#fff3b0"/>')

# 3) Fury: ab gespieltem Knockout Punch auch mit 0 Stapeln sichtbar
rep("""  if(u.hero && u.corruption) all.corruption = u.corruption;
  return Object.keys(STATUS).filter(k => all[k]).map(k => {""",
    """  if(u.hero && u.corruption) all.corruption = u.corruption;
  if(u.hero && u.spec === 'knockout' && inCombat() && !all.fury && (u.vanished || []).some(c => CARDS[c.key].punchCard)) all.fury = '0';   // Fury ab gespieltem Knockout Punch zeigen
  return Object.keys(STATUS).filter(k => all[k]).map(k => {""")
# Karte im Tooltip etwas größer und vollständig lesbar; Kartentext kürzer
rep(".ftip{display:flex;gap:12px;align-items:flex-start;width:430px;text-align:left}", ".ftip{display:flex;gap:14px;align-items:flex-start;width:470px;text-align:left}")
rep(".ftip .ftcard{flex:none;width:150px;height:206px;position:relative}", ".ftip .ftcard{flex:none;width:154px;height:236px;position:relative}")
rep(".ftip .ftcard .card{position:absolute;left:0;top:0;transform:scale(.88);", ".ftip .ftcard .card{position:absolute;left:0;top:0;transform:scale(1.1);")
rep("    L.push(`Fires at ${FURY_NEED} Fury. Playing it uses it up for this fight.`);", "    L.push(`Fires at ${FURY_NEED} Fury. Used up when played.`);")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
