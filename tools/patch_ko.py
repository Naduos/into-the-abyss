"""Knockout Champion: Arme mit Ellbogen (Ober-/Unterarm), Jab + Gerade aus der Deckung, Bewegungsstreifen nur beim Schlag."""
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
i = s.index("  knockout:`<svg"); j = s.index("</svg>`", i)
t = s[i:j]
a0 = t.index('<g><animateTransform attributeName="transform" type="rotate" values="0 42 66;')
a1 = t.index('<rect x="56" y="52" width="12" height="12" fill="#d9a074"/>')
D = 'dur="1.8s" repeatCount="indefinite"'
SK = '#d9a074'
glove = lambda cx, cy: f'<ellipse cx="{cx}" cy="{cy}" rx="13" ry="12" fill="#2a6fd6" stroke="#0e2a5a" stroke-width="2.5"/><path d="M{cx-9} {cy-5} Q{cx-1} {cy-11} {cx+8} {cy-5}" stroke="#bfe0ff" stroke-width="2" fill="none"/>'
# hinterer Arm (Gerade quer über den Körper), Schulter 42/66, Ellbogen 34/84, Handschuh 42/58
back = f'''<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;28 -2;28 -2;0 0;0 0" keyTimes="0;.5;.58;.66;.8;1" {D}/>
<g><animateTransform attributeName="transform" type="rotate" values="0 42 66;0 42 66;-104 42 66;-104 42 66;0 42 66;0 42 66" keyTimes="0;.5;.58;.66;.8;1" {D}/>
<path d="M42 66 L34 84" stroke="{SK}" stroke-width="12" stroke-linecap="round"/>
<g><animateTransform attributeName="transform" type="rotate" values="0 34 84;0 34 84;176 34 84;176 34 84;0 34 84;0 34 84" keyTimes="0;.5;.58;.66;.8;1" {D}/>
<path d="M34 84 L40 64" stroke="{SK}" stroke-width="11" stroke-linecap="round"/>{glove(41, 58)}</g></g></g>'''
# vorderer Arm (Jab nach rechts), Schulter 82/66, Ellbogen 92/84, Handschuh 100/58
front = f'''<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;-18 6;-18 6;0 0;0 0" keyTimes="0;.5;.58;.66;.8;1" {D}/>
<g><animateTransform attributeName="transform" type="rotate" values="0 82 66;0 82 66;-62 82 66;-62 82 66;0 82 66;0 82 66;10 82 66;10 82 66;0 82 66;0 82 66" keyTimes="0;.06;.14;.22;.36;.5;.58;.66;.8;1" {D}/>
<path d="M82 66 L92 84" stroke="{SK}" stroke-width="12" stroke-linecap="round"/>
<g><animateTransform attributeName="transform" type="rotate" values="0 92 84;0 92 84;134 92 84;134 92 84;0 92 84;0 92 84;-14 92 84;-14 92 84;0 92 84;0 92 84" keyTimes="0;.06;.14;.22;.36;.5;.58;.66;.8;1" {D}/>
<path d="M92 84 L98 64" stroke="{SK}" stroke-width="11" stroke-linecap="round"/>{glove(100, 58)}</g></g></g>'''
# Bewegungsstreifen + Treffer-Blitz nur im Moment des Schlags
def streaks(x, y, kt):
    return f'''<g opacity="0" stroke="#ffcf4a" stroke-width="2.5" stroke-linecap="round"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="{kt}" {D}/>
<path d="M{x-30} {y-7} H{x-16} M{x-34} {y} H{x-17} M{x-30} {y+7} H{x-16}"/><path d="M{x+10} {y-10} l5 -5 M{x+13} {y} h7 M{x+10} {y+10} l5 5" stroke="#fff3b0"/></g>'''
fx = streaks(126, 64, "0;.11;.14;.22;.25;1") + streaks(116, 66, "0;.55;.58;.66;.69;1")
new_arms = front + '\n' + back + '\n'
t = t[:a0] + new_arms + t[a1:]
old_lines = '<path d="M10 92 l-8 -4 M8 104 l-9 0 M126 80 l8 -4 M128 94 l9 0" stroke="#ffcf4a" stroke-width="2.5" stroke-linecap="round"/>'
assert t.count(old_lines) == 1
t = t.replace(old_lines, fx)
t = t.replace('<svg width="150" height="176" viewBox="-13 -8 150 176">', '<svg width="150" height="176" viewBox="-13 -8 150 176" overflow="visible">', 1)   # Jab darf über den Rand reichen
s = s[:i] + t + s[j:]
open(p, 'w', encoding='utf-8').write(s); print('ok')
