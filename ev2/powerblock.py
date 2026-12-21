# 09.12.: Power-Karten mit wiederkehrendem Block: Block-/Value-Edelsteine erhoehen den Block-Wert der Power (kein Sofort-Block mehr).
# Ausloese-Stellen bekommen den Gem-Bonus (pbAdd/pbBn); Modul c30/powerblock.js (Stats, Text, Tooltip, Speicherung je Kopie).
import re as _re2
def _pb(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:70], s.count(a))
    s = s.replace(a, b)
_pb("buffApply(x, s.buff.key, s.buff.n, s.buff.foil); if(s.buff.fx)", "buffApply(x, s.buff.key, s.buff.n, s.buff.foil); if(s.pbb) pbStore(x, s.buff.key, s.pbb, s.pbv); if(s.buff.fx)")
_pb("for(const u of living()){ m2Heal(h, u, h.status.heartForest); gainBlock(u, h.status.heartForest); }", "for(const u of living()){ m2Heal(h, u, pbAdd(h, 'heartForest', h.status.heartForest, 2)); gainBlock(u, pbAdd(h, 'heartForest', h.status.heartForest)); }")  # 17.12.: Value auch auf die Heilung
_pb("living().reduce((a, u) => a + (u.status.heartForest || 0), 0)", "living().reduce((a, u) => a + (u.status.heartForest ? pbAdd(u, 'heartForest', u.status.heartForest) : 0), 0)", 3)
_pb("bcpm(h, 'celFort', (h.status.celFort >= 2 ? 15 : 10))", "pbAdd(h, 'celFort', bcpm(h, 'celFort', (h.status.celFort >= 2 ? 15 : 10)))")
_pb("gainBlock(h, R2((up ? 20 : 15) * c))", "gainBlock(h, pbAdd(h, 'unbreak', R2((up ? 20 : 15) * c)))")
_pb("gainBlock(h, Math.round((up ? 15 : 10) * c)); h.kxRage", "gainBlock(h, pbAdd(h, 'colChamp', Math.round((up ? 15 : 10) * c))); h.kxRage")
_pb("gainBlock(h, R3((up ? 30 : 20) * c))", "gainBlock(h, pbAdd(h, 'unbChamp', R3((up ? 30 : 20) * c)))")
_pb("gainBlock(h, bcpm(h, 'kingArena', (h.status.kingArena >= 2 ? 5 : 3)))", "gainBlock(h, pbAdd(h, 'kingArena', bcpm(h, 'kingArena', (h.status.kingArena >= 2 ? 5 : 3))))")
_pb("gainBlock(u, 3 * k + 3, true)", "gainBlock(u, pbAdd(o, 'sgAfterglow', 3 * k + 3), true)")
_pb("gainBlock(h, typeof undefBlk === 'function' ? undefBlk(h, ud) : 8 + (ud - 3) * 4)", "gainBlock(h, pbAdd(h, 'c3undef', typeof undefBlk === 'function' ? undefBlk(h, ud) : 8 + (ud - 3) * 4))")
_pb("n = Math.round(m * h.status.raBulwark); if(n > 0)", "n = Math.round(m * h.status.raBulwark) + pbBn(h, 'raBulwark'); if(n > 0)")
_pb("gainBlock(h, dmg, true); }", "gainBlock(h, pbAdd(h, 'dwDreamIn', dmg), true); }")
_m = _re2.findall(r"gainBlock\(h, n, true\);(?=\s*\}\s*checkHeroDeaths\(\);)", s); assert len(_m) == 1, len(_m)
s = _re2.sub(r"gainBlock\(h, n, true\);(?=\s*\}\s*checkHeroDeaths\(\);)", "gainBlock(h, pbAdd(h, 'thSore', n), true);", s)
_scr = max(_re2.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === POWERBLOCK (09.12.) === */\n' + open('/home/claude/ev2/c30/powerblock.js').read() + '\n' + s[_scr.end(1):]
