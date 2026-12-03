window.AU = {};
(() => {
 const wait = async () => { for(let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 25)); };
 S.affix = null; FASTFWD = true;
 const strip = t => String(t).replace(/<br\s*\/?>/g,' / ').replace(/<[^>]+>/g, '').replace(/\s+/g,' ').trim();
 const H = S.heroes.ranger, KN = S.heroes.knight;
 const reset = (marks, k) => { alive().forEach(e => { e.hp = e.maxHp = 900; e.block = 0; e.status = {}; e.passive = {}; e.ccImmune = false; e.c3traps = []; e.c3atkMul = 1; if(marks) e.status.mark = marks; });
   heroList().forEach(h => { h.status = {}; h.energy = 10; h.block = 0; h.hp = h.maxHp - 20; h.turnPlays = 1; h.lastType = k ? (CARDS[k].type) : 'attack'; h.deCovBy = {}; h.deCovFired = 0; delete h.deFired; delete h.deRoof; delete h.deLock; });
   H.hand.length = 0; };
 const snap = () => ({e:alive().map(e => ({hp:e.hp, blk:e.block, st:{...e.status}, tr:(e.c3traps||[]).map(t=>({k:t.k,n:t.n,m:t.m})) })), h:heroList().map(h => ({id:h.id, hp:h.hp, blk:h.block, st:{...h.status}, en:h.energy})), hand:H.hand.length, mom:H.status.momentum||0});
 const diff = (a, b, cost) => { const E = [];
   b.e.forEach((e, i) => { const x = {}; const dh = a.e[i].hp - e.hp; if(dh) x.dmg = dh; if(e.blk - a.e[i].blk) x.blk = e.blk - a.e[i].blk;
     for(const k in e.st){ const d = (e.st[k]||0) - (a.e[i].st[k]||0); if(d) x[k] = d; } for(const k in a.e[i].st) if(!(k in e.st)) x[k] = -(a.e[i].st[k]);
     if(JSON.stringify(e.tr) !== JSON.stringify(a.e[i].tr)) x.trap = JSON.stringify(e.tr); if(Object.keys(x).length) E.push(i + ':' + JSON.stringify(x)); });
   const Hh = []; b.h.forEach((h, i) => { const x = {}; if(h.blk - a.h[i].blk) x.blk = h.blk - a.h[i].blk; if(h.hp - a.h[i].hp) x.hp = h.hp - a.h[i].hp;
     for(const k in h.st){ const d = (h.st[k]||0) - (a.h[i].st[k]||0); if(d) x[k] = d; } if(h.en - a.h[i].en + (h.id==='ranger'?cost:0)) x.en = h.en - a.h[i].en + (h.id==='ranger'?cost:0);
     if(Object.keys(x).length) Hh.push(h.id + ':' + JSON.stringify(x)); });
   return {E: E.join(' '), H: Hh.join(' '), draw: b.hand - (a.hand - 1)}; };

 window.AU.one = async (k, vl, marks) => { const v = {N:{},U:{upgraded:true},F:{foil:true},FU:{foil:true,upgraded:true}}[vl];
   reset(marks, k); const c = {...newCard(k), ...v}; c.gems = []; H.hand.push(c); H.deck.push(c);
   const s = stats(c), d = CARDS[k]; const txt = strip(cardDesc(c)); let tgt;
   if(d.selfOnly) tgt = undefined; else if(heroTargetable(d)) tgt = 'knight'; else tgt = alive()[0].id;
   const a = snap(); let err = null;
   try { dispatch({t:'play', h:'ranger', card:c.id, target:tgt}); await wait(); } catch(e){ err = String(e); }
   const b = snap(); const df = diff(a, b, s.cost);
   return {k, name:d.name, v:vl, mk:marks, cost:s.cost, txt, tgt:tgt||'-', ...df, mom:b.mom - a.mom, err, busy:busy()}; };
 window.AU.txt = (k, vl) => strip(cardDesc({...newCard(k), ...{N:{},U:{upgraded:true},F:{foil:true},FU:{foil:true,upgraded:true}}[vl]}));
})()
