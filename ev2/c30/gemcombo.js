/* Karten x Gem-Kombinationen (06.12.): ein zweiter Stein gleicher Art, der nichts (mehr) bewirkt, wird gesperrt (Regel 13).
   Schalter-Steine (Zeal, Surge, Wrath, Wild, Fold, Encore, Tipsy, Arena, Rune ...) und Steine, die durch den neuen ueberschrieben wuerden. */
/* 13.12.: Gems, die mehrfach auf einer Karte sitzen duerfen (Wirkung addiert sich, Text zeigt die Summe in Gelb) */
const GC_STACK = new Set(['finalegem', 'wardinggem', 'secondwindgem', 'stoneskingem', 'overturegem']);
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune) return r;
    try { const same = (c.gems || []).filter(x => x && !x.rune && x !== g && x.id !== g.id && x.type === g.type);
      if(!same.length || GC_STACK.has(g.type)) return r;   // 13.12.: zwei Finale-Gems erlaubt (Wirkung addiert sich ueber gm3FinSum, kein Stats-Unterschied sichtbar)
      const others = (c.gems || []).filter(x => x && x !== g && x.id !== g.id), SJ = s => JSON.stringify(s, (k, v) => typeof v === 'function' ? undefined : v), SD = cc => { let t = ''; try { t = String(cardDesc(cc)); } catch(e){} return t; };   /* 20.12.: auch der Kartentext zaehlt (Bolster/Malice/Equilibrium wirken bei manchen Karten erst beim Ausspielen und nur im Text sichtbar) */
      const FG = {...c, gems:[...others, g]}, full = SJ(stats(FG)) + SD(FG), SS = gs => { const cc = {...c, gems:gs}; return SJ(stats(cc)) + SD(cc); };
      const dead = full === SS(others) || same.some(o => full === SS([...others.filter(x => x !== o), g]));
      if(dead) return `${(GEM_TYPES[g.type] || {}).name || 'Gem'} would have no effect (already socketed)`; } catch(e){}
    return r; }; }
