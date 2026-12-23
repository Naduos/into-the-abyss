# Paladin neu (29.11.): Avatar, Dornen-Stufen, Idle, Angriff, Tod, Kartenbilder
import re as _re
_lg = open('/home/claude/ev2/pal/logic.js').read(); _css = open('/home/claude/ev2/pal/art.css').read(); _cards = open('/home/claude/ev2/pal/cards.js').read()
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
_end = _scr.end(1)
s = s[:_end] + '\n/* === PALADIN NEU (29.11.) === */\n' + _lg + '\n' + _cards + '\n' + s[_end:]
s = s.replace('</head>', '<style>' + _css + '</style></head>', 1)
R("""function plOnHit(h, dealt, b0, e){
  if(h.dead) return;""", """function plOnHit(h, dealt, b0, e){
  if(h.dead) return;
  try { plThornHitFx(h); } catch(x){}""")
R("""        if(st.thorns){ dealDamage(e, plThornDmg(h)); }""", """        if(st.thorns){ try { plThornFx(h, e); } catch(x){} dealDamage(e, plThornDmg(h)); }""")
R("""function gainBlock(u, amount, fromCard = false){""", """function gainBlock(u, amount, fromCard = false){
  if(amount > 0 && !PREVIEW) try { plRuneFx(u); } catch(x){}""")
R("""function applyStatus(u, key, n){
  if(u.dead || !n) return;""", """function applyStatus(u, key, n){
  if(u.dead || !n) return;
  if(key === 'thorns' && n > 0 && !PREVIEW) try { plRuneFx(u); } catch(x){}""")
