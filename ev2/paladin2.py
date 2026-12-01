# Paladin neu (29.11.): Avatar, Dornen-Stufen, Idle, Angriff, Tod, Kartenbilder
import re as _re
_art = open('/home/claude/ev2/pal/art.js').read(); _lg = open('/home/claude/ev2/pal/logic.js').read(); _css = open('/home/claude/ev2/pal/art.css').read(); _cards = open('/home/claude/ev2/pal/cards.js').read()
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
_end = _scr.end(1)
s = s[:_end] + '\n/* === PALADIN NEU (29.11.) === */\n' + _art + '\n' + _lg + '\n' + _cards + '\n' + s[_end:]
s = s.replace('</head>', '<style>' + _css + '</style></head>', 1)
R("""try { if(u.hero){ for(let i = 1; i <= 3; i++) el.classList.toggle('kr-s' + i, u.spec === 'barbarian' && !u.dead && krStage(u) === i); krChainSync(u, el); } } catch(e){}""",
  """try { if(u.hero){ for(let i = 1; i <= 3; i++) el.classList.toggle('kr-s' + i, u.spec === 'barbarian' && !u.dead && krStage(u) === i); krChainSync(u, el); plThornSync(u, el); } } catch(e){}""")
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
R("""        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""", """        bastion:() => { thud(t + 0.3, 0.32); ring(t + 0.32, [190, 420, 760], 0.09, 0.9); thud(t + 0.95, 0.4); ring(t + 1.0, [140, 300], 0.07, 1.2); [57, 52, 48].forEach((m, i) => tone(t + 1.1 + i * 0.3, m, 0.7, 0.025, 'triangle')); },
        kneel:() => { ring(t, [880, 2200, 3700], 0.08, 1.2);""")
R("""  const P = DEATH_PROPS[st] || DEATH_PROPS.fall;""", """  const P = DEATH_PROPS[st] || DEATH_PROPS.fall;
  if(st === 'bastion' && inCombat()) try { plDeathFx(u); } catch(e){}""")
s = s.replace("""bastion:() => { thud(t + 0.3, 0.32); ring(t + 0.32, [190, 420, 760], 0.09, 0.9); thud(t + 0.95, 0.4); ring(t + 1.0, [140, 300], 0.07, 1.2); [57, 52, 48].forEach((m, i) => tone(t + 1.1 + i * 0.3, m, 0.7, 0.025, 'triangle')); },""",
 """bastion:() => { thud(t + 0.5, 0.16); thud(t + 0.9, 0.34); ring(t + 0.92, [90, 170], 0.035, 0.7); },""", 1)
