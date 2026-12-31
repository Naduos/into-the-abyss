import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tlib import *
BUND = "const e = gegner()[0]; let g = 0; h.block = 0; for(let i = 0; i < 3; i++){ const a = karte(h, 'cw_resonantstrike'), b = karte(o, 'cw_resonantstrike'); sbAdd(a.id, b.id, h.id, 'auto', 50); await spiel(h, a, e); await spiel(o, b, e); }"
async def chain(t):
    await t.fall('chainweaver', 'VC', '3 Soulbinds, je +2 Block', BUND + "return h.block;", 0, 6)
    await t.fall('chainweaver', 'MCR', '3 Soulbinds, je +1 Strength', BUND + "return [h.status.strength || 0, o.status.strength || 0];", [0, 0], [3, 0])
    await t.fall('chainweaver', 'SCR', 'Soul Mend heilt 3 statt 2', BUND + "o.hp = 20; await execute({t:'cwmend', h:h.id, target:o.id}); await ruhig(); return o.hp - 20;", 2, 3)
if __name__ == '__main__': lauf([chain])
