/* === Chainweaver (15.12.): zufaellige Karten-Soulbinds (Cross Stitch, Balanced Weave, Barbed Knot, Loom of Souls) ===
   KEIN Limit pro Runde (Nutzer 15.12.), nur: max. 2 lebende Kanten je Karte, kein doppeltes Paar.
   Kanten: src 'card', pct 50, optional burst (Abschlussschaden Barbed Knot). Max. 2 lebende Kanten je Karte, nie zwei Kanten zwischen denselben Karten, Karten ohne Kante zuerst.
   Zufall (rng) nur beim regulaeren Ausspielen (x.ctx), nie in Vorschau, Replays, Echo, Thousand Cuts (dort ctx = null, kein Link). */
{
const cands = () => { const out = []; for(const u of heroList()){ if(u.dead) continue; for(const c of u.hand){ const d = CARDS[c.key]; if(!d || d.unplayable || d.noSoulbind) continue; out.push({h:u, c, k:sbEdgesOf(c.id).length}); } } return out; };
const shuffle = a => { for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bound = (a, b) => Object.values(S.sb.edges).some(e => e.state !== 'broken' && ((e.a === a.c.id && e.b === b.c.id) || (e.a === b.c.id && e.b === a.c.id)));
const typ = (o, t) => CARDS[o.c.key].type === t;
/* ein Paar waehlen: Versuche in Reihenfolge (erst Karten ohne Kante, erst verschiedene Helden) */
function pickPair(h, c0, mode){
  const X = cands().filter(o => o.c.id !== c0.id && o.k < 2);
  const any = () => true, tries = [];
  const att = (pa, pb, diffs) => { for(const k of [0, 1]) for(const diff of diffs) tries.push({pa, pb, diff, k}); };
  if(mode === 'cross'){ att(o => o.h === h, o => o.h !== h, [true]); att(o => o.h === h, o => o.h === h, [false]); }   // Mitspieler-Karte, sonst zwei eigene
  else if(mode === 'type') att(o => typ(o, 'attack'), o => typ(o, 'block'), [true, false]);
  else att(any, any, [true, false]);
  for(const t of tries){
    for(const A of shuffle(X.filter(o => t.pa(o) && o.k <= t.k))){
      const Bs = X.filter(o => o !== A && t.pb(o) && o.k <= t.k && (!t.diff || o.h !== A.h) && !bound(A, o));
      if(Bs.length) return [A, Bs[Math.floor(rng() * Bs.length)]];
    }
  }
  return null;
}
window.cwCardBind = function(x, o){
  const h = x.h, c = x.c; if(!sbOn() || !x.ctx || PREVIEW || h.dead) return 0;
  let made = 0;
  for(let p = 0; p < o.pairs; p++){
    const pr = pickPair(h, c, o.mode); if(!pr) break;
    const e = sbAdd(pr[0].c.id, pr[1].c.id, h.id, 'card', 50);
    if(o.burst > 0) e.burst = o.burst; if(o.burst > 0 && o.cr) e.cr = {...o.cr};
    made++;
    try { cwFxBond(pr[0].h, pr[1].h, pr[0].c, pr[1].c, e); } catch(er){}
  }
  if(!made){ try { floatText(h, 'No Soulbind', 'blk'); } catch(er){} }
  else cwSyncStatus();
  return made;
};
}
