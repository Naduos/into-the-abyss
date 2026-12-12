# 12.12.: Power-/Diener-Karten – Wirkzahlen als Datenwerte (c30/power_vals.js): Effekt-Stellen lesen pwv(u, key, id) statt fester Zahlen. Laeuft am Ende von c30.py (Endform des Codes).
import re as _re3
_scr = max(_re3.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === POWER VALUES (12.12.) === */\n' + open('/home/claude/ev2/c30/power_vals.js').read() + '\n' + s[_scr.end(1):]   # ganz am Ende des Skripts: nach powerblock.js und allen Gem-Modulen
R("buffApply(x, s.buff.key, s.buff.n, s.buff.foil); if(s.pbb)", "buffApply(x, s.buff.key, s.buff.n, s.buff.foil, s.buff.pv); if(s.pbb)")
# Celestial Fortress
R("gainBlock(x, pbAdd(h, 'celFort', bcpm(h, 'celFort', (h.status.celFort >= 2 ? 15 : 10))), true)", "gainBlock(x, pwv(h, 'celFort', 'block'), true)")
R("applyStatus(u, 'thorns', bcpm(u, 'celFort', (u.status.celFort >= 2 ? 5 : 3)))", "applyStatus(u, 'thorns', pwv(u, 'celFort', 'thorn'))")
# Retribution Incarnate
R("Math.round(n * (1 + Math.min(1, (u.status.retInc >= 2 ? .75 : .5) * bcp(u, 'retInc'))))", "Math.round(n * (1 + Math.min(1, pwv(u, 'retInc', 'more') / 100)))")
R("applyStatus(h, 'thorns', bcpm(h, 'retInc', (h.status.retInc >= 2 ? 7 : 5)))", "applyStatus(h, 'thorns', pwv(h, 'retInc', 'thorn'))")
# Colosseum Champion
R("gainBlock(h, pbAdd(h, 'colChamp', Math.round((up ? 15 : 10) * c)))", "gainBlock(h, pwv(h, 'colChamp', 'block'))")
R("h.kxRage = (h.kxRage || 0) + Math.round((up ? 15 : 10) * c);", "h.kxRage = (h.kxRage || 0) + pwv(h, 'colChamp', 'dmg');")
# A Thousand Sleeping Eyes
R("addDream(t, bcpi(h, 'sleepingeyes'))", "addDream(t, pwv(h, 'sleepingeyes', 'dream'))")
R("drawCards(x, bcpi(x, 'sleepingeyes')); if(x.status.sleepingeyes >= 2){ x.energy = Math.min(MAX_SAVED_ENERGY, x.energy + bcpi(x, 'sleepingeyes')); floatText(x, '+1 Energy', 'blk'); updateUnit(x); }",
  "drawCards(x, pwv(x, 'sleepingeyes', 'draw')); { const _en = pwv(x, 'sleepingeyes', 'energy'); if(_en > 0){ x.energy = Math.min(MAX_SAVED_ENERGY, x.energy + _en); floatText(x, `+${_en} Energy`, 'blk'); updateUnit(x); } }")
# Plague Engine
R("const n = h.status.plagueEng, ex = h.status.poison ? n - 1 : 0;", "const n = pwv(h, 'plagueEng', 'poison'), ex = h.status.poison ? pwv(h, 'plagueEng', 'bonus') : 0;")
# Heart of Venom
R("selfPoison(S.actor, 1); S._hv = false;", "selfPoison(S.actor, pwv(S.actor, 'heartVenom', 'self')); S._hv = false;")
R("const mc = Math.round(m * bcp(h, 'heartVenom'));", "const mc = pwv(h, 'heartVenom', 'energy'), md = pwv(h, 'heartVenom', 'draw');")
R("floatText(h, `Heart of Venom! +${mc} Energy`, 'crit-f'); drawCards(h, mc);", "floatText(h, `Heart of Venom! +${mc} Energy`, 'crit-f'); drawCards(h, md);")
# Self-Inflicted Mutation
R("u.mutAtk = (u.mutAtk || 0) + u.status.toxmut;", "u.mutAtk = (u.mutAtk || 0) + pwv(u, 'toxmut', 'dmg');")
# Avatar of the Elements
R("const n = Math.round(h.status.avatarEl * bcp(h, 'avatarEl'));", "const n = pwv(h, 'avatarEl', 'burn'), n2 = pwv(h, 'avatarEl', 'ice');")
R("if(d.el === 'ice'){ if(s.ice) s.ice += n; if(s.iceAll) s.iceAll += n; }", "if(d.el === 'ice'){ if(s.ice) s.ice += n2; if(s.iceAll) s.iceAll += n2; }")
# Avatar of the Guardian
R("const av = h.status.guardAvatar ? bcpm(h, 'guardAvatar', (h.status.guardAvatar >= 2 ? 2 : 1)) : 0;", "const av = h.status.guardAvatar ? pwv(h, 'guardAvatar', 'turns') : 0;")
R("Math.round(amount * (1 + Math.min(1, (u.status.guardAvatar >= 2 ? .75 : .5) * bcp(u, 'guardAvatar'))))", "Math.round(amount * (1 + Math.min(1, pwv(u, 'guardAvatar', 'more') / 100)))")
R("if(h.status.guardAvatar) heal(h, bcpm(h, 'guardAvatar', (h.status.guardAvatar >= 2 ? 8 : 5)));", "if(h.status.guardAvatar) heal(h, pwv(h, 'guardAvatar', 'heal'));")
R("applyStatus(x, 'thorns', bcpm(x, 'guardAvatar', (x.status.guardAvatar >= 2 ? 8 : 5)))", "applyStatus(x, 'thorns', pwv(x, 'guardAvatar', 'thorn'))")
R("if(h.status.guardAvatar) v += bcpm(h, 'guardAvatar', (h.status.guardAvatar >= 2 ? 8 : 5));", "if(h.status.guardAvatar) v += pwv(h, 'guardAvatar', 'heal');")
# Unbreakable Faith
R("gainBlock(h, pbAdd(h, 'unbreak', R2((up ? 20 : 15) * c))); applyStatus(h, 'thorns', R2((up ? 15 : 10) * c));", "gainBlock(h, pwv(h, 'unbreak', 'block')); applyStatus(h, 'thorns', pwv(h, 'unbreak', 'thorn'));")
# King of the Arena
R("gainBlock(h, pbAdd(h, 'kingArena', bcpm(h, 'kingArena', (h.status.kingArena >= 2 ? 5 : 3))))", "gainBlock(h, pwv(h, 'kingArena', 'block'))")
R("const n = bcpm(h, 'kingArena', (h.status.kingArena >= 2 ? 2 : 1));", "const n = pwv(h, 'kingArena', 'energy');")
R("(u.status.kingArena ? bcpm(u, 'kingArena', (u.status.kingArena >= 2 ? 3 : 2)) : 0)", "(u.status.kingArena ? pwv(u, 'kingArena', 'dmg') : 0)")
# Master of Combat
R("amount += 10 * Math.max(1, bcp(h, 'moc'))", "amount += pwv(h, 'moc', 'dmg')")
# The Last Drop
R("h.energy + Math.round((L ? 3 : 2) * c)); heal(h, Math.round((L ? 25 : 15) * c));", "h.energy + pwv(h, 'lastDrop', 'energy')); heal(h, pwv(h, 'lastDrop', 'heal'));")
R("K.ls += Math.min(100, bcpm(h, 'lastDrop', (h.status.lastDrop >= 2 ? 15 : 10)))", "K.ls += Math.min(100, pwv(h, 'lastDrop', 'ls'))")
# Unstoppable, Endless Fury, Berserker's Heart, Unbound Berserker, Unbreakable Champion
R("const n = h.status.unstop; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + n); krNext(h, {dmg:4 + 4 * n});", "const n = pwv(h, 'unstop', 'energy'); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + n); krNext(h, {dmg:pwv(h, 'unstop', 'dmg')});")
R("const add = (h.status.unrelent || 0) + (h.status.endlessfury || 0);", "const add = (h.status.unrelent || 0) + pwv(h, 'endlessfury', 'dmg');")
R("const c = Math.max(1, ((h.bcl && h.bcl.endlessfury) || []).length); h.energy", "const c = pwv(h, 'endlessfury', 'energy'); h.energy")
R("h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + h.status.bheart); if(!PREVIEW) floatText(h, `Berserker's Heart +${h.status.bheart} Energy`, 'blk');", "{ const _be = pwv(h, 'bheart', 'energy'); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + _be); if(!PREVIEW) floatText(h, `Berserker's Heart +${_be} Energy`, 'blk'); }")
R("pct += Math.min(100, Math.round((up ? 75 : 50) * c));", "pct += Math.min(100, pwv(h, 'unbound', 'lo25'));")
R("pct += Math.min(100, Math.round((up ? 40 : 25) * c));", "pct += Math.min(100, pwv(h, 'unbound', 'lo50'));")
R("gainBlock(h, pbAdd(h, 'unbChamp', R3((up ? 30 : 20) * c))); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + R3((up ? 2 : 1) * c));", "gainBlock(h, pwv(h, 'unbChamp', 'block')); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + pwv(h, 'unbChamp', 'energy'));")
# Pyramid Scheme, Stock Market Genius, Heart of the Abyss
R("const c = bcpi(h, 'pyramid'); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + c); floatText(h, `+${c} Energy`, 'blk'); alive().forEach(e => applyStatus(e, 'owed', 5 * c));", "const c = pwv(h, 'pyramid', 'energy'); h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + c); floatText(h, `+${c} Energy`, 'blk'); alive().forEach(e => applyStatus(e, 'owed', pwv(h, 'pyramid', 'owed')));")
R("const g = Math.min(3 * n, x.status.stockgenius - (x.stockGot || 0));", "const g = Math.min(pwv(x, 'stockgenius', 'gold') * n, x.status.stockgenius - (x.stockGot || 0));")
R("Math.floor(dmg * .5 * c3Cps(h, 'heartabyss'))", "Math.floor(dmg * pwv(h, 'heartabyss', 'pct') / 100)")
# Diener
R("summonServant(h, s.summon, {up:s.summonUp});", "summonServant(h, s.summon, {up:s.summonUp, ...(s.summonPv || {})});")
R("if(sv.blk){ n.blk = o.up ? sv.upBlk : sv.blk; n.blkO = o.up ? sv.upBlkO : sv.blkO; }", "if(sv.blk){ n.blk = o.blk || (o.up ? sv.upBlk : sv.blk); n.blkO = o.blkO || (o.up ? sv.upBlkO : sv.blkO); }")
R("${svText(d.summon, s.summonUp)}", "${svTextPv(d.summon, s.summonUp, s)}")

# Shared Slumber: Kopieranteil aus ax.dwCopy (12.12.)
R("const n = Math.floor(enemy.status.dream * s.spread);", "const n = Math.floor(enemy.status.dream * (s.ax && s.ax.dwCopy ? s.ax.dwCopy : s.spread * 100) / 100);")
R("if(s.spread) L.push(`Copy <b>${Math.round(s.spread * 100)}%</b> of the target's Dream to ALL other enemies.`);", "if(s.spread) L.push(`Copy <b${s.ax && s.ax.dwCopy > 75 ? ' class=\"up\"' : ''}>${s.ax && s.ax.dwCopy || Math.round(s.spread * 100)}%</b> of the target's Dream to ALL other enemies.`);")

# Elemental: Avatar of the Elements (Treffer), Kindle, Thorn Whip (12.12.)
R("if(h.status.avatarEl && M.lcount % (h.status.avatarEl >= 3 ? 2 : 3) === 0) s.hits += bcpi(h, 'avatarEl');", "if(h.status.avatarEl && M.lcount % (h.status.avatarEl >= 3 ? 2 : 3) === 0) s.hits += pwv(h, 'avatarEl', 'hit');")
R("txt:() => [cnd(cndOn('enemyBurn'), 'If the target already has Burn: gain <b>1</b> Energy.')]}", "txt:(s, x, b) => [cnd(cndOn('enemyBurn'), `If the target already has Burn: gain ${m2v(x.kindleE, b('kindleE'))} Energy.`)]}")
R("if(x.kindleE && MX.tBurn){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 1); floatText(h, '+1 Energy', 'blk'); updateUnit(h); }", "if(x.kindleE && MX.tBurn){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + x.kindleE); floatText(h, `+${x.kindleE} Energy`, 'blk'); updateUnit(h); }")
R("txt:() => [cnd(cndOn('spirit', 'wolf'), 'In Wolf Spirit: apply <b>1</b> Weak.')]}", "txt:(s, x, b) => [cnd(cndOn('spirit', 'wolf'), `In Wolf Spirit: apply ${m2v(x.wolfWeak, b('wolfWeak'))} Weak.`)]}")

# G.O.A.T. (doppelt gespielt: Karten ziehen), Silent Approach, Between Two Worlds, The Dreamer Must Die (12.12.)
R("let dup = null; try { const c = h && h.hand && h.hand[i], d = c && cardD(c);", "let dup = null, dupN = 2; try { const c = h && h.hand && h.hand[i], d = c && cardD(c); dupN = (c && stats(c).ax && stats(c).ax.dupDraw) || 2;")
R("if(dup && !dup.dead) drawCards(dup, 2);", "if(dup && !dup.dead) drawCards(dup, dupN);")
R("out = out.replace(/(<b class=\"vanishkw\">)/, 'If already active: draw <b>2</b> cards instead. $1');", "out = out.replace(/(<b class=\"vanishkw\">)/, 'If already active: draw <b' + (((stats(c).ax || {}).dupDraw || 2) > 2 ? ' class=\"up\"' : '') + '>' + ((stats(c).ax || {}).dupDraw || 2) + '</b> cards instead. $1');")
R("if(x.sapproach){ if(AX.invisStart) s.draw = (s.draw || 0) + 2; else s.invis = true; }", "if(x.sapproach){ if(AX.invisStart) s.draw = (s.draw || 0) + (x.sapDraw || 2); else s.invis = true; }")
R("'If you are Invisible: draw <b>2</b> cards.'", "`If you are Invisible: draw ${n(x.sapDraw, b('sapDraw'))} cards.`")
R("if(k){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + k); floatText(h, `+${k} Energy`, 'blk'); drawCards(h, k); updateUnit(h); }", "if(k){ const pE = (s.ax && s.ax.purgeE) || 1, pD = (s.ax && s.ax.purgeD) || 1; h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + k * pE); floatText(h, `+${k * pE} Energy`, 'blk'); drawCards(h, k * pD); updateUnit(h); }")
R("if(s.purge) L.push(`Remove all Dream from the target: <b>+1</b> Energy and draw 1 card per <b>${s.purge.per}</b> Dream (max ${s.purge.max}).`);", "if(s.purge){ const pE = (s.ax && s.ax.purgeE) || 1, pD = (s.ax && s.ax.purgeD) || 1; L.push(`Remove all Dream from the target: <b${pE > 1 ? ' class=\"up\"' : ''}>+${pE}</b> Energy and draw <b${pD > 1 ? ' class=\"up\"' : ''}>${pD}</b> card${pD > 1 ? 's' : ''} per <b>${s.purge.per}</b> Dream (max ${s.purge.max}).`); }")
R("if(s.d7Pct && dPre >= 7) amount = Math.round(amount * (1 + s.d7Pct));", "if(s.d7Pct && dPre >= 7) amount = Math.round(amount * (1 + (s.ax && s.ax.d7P ? s.ax.d7P / 100 : s.d7Pct)));")
R("<b>+${Math.round(s.d7Pct * 100)}%</b> damage.`));", "<b${s.ax && s.ax.d7P > 50 ? ' class=\"up\"' : ''}>+${s.ax && s.ax.d7P || Math.round(s.d7Pct * 100)}%</b> damage.`));")
