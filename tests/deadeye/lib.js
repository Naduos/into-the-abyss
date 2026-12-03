window.DT = {};
(() => {
 const D = window.DT;
 D.sleep = ms => new Promise(r => setTimeout(r, ms));
 D.wait = async (ms = 30000) => { const t0 = Date.now(); while(busy() && Date.now() - t0 < ms) await D.sleep(30); return !busy(); };
 D.H = id => S.heroes[id || 'ranger'];
 D.fresh = (o = {}) => { S.affix = null;
   alive().forEach(e => { e.hp = e.maxHp = o.ehp || 900; e.block = 0; e.status = {}; e.passive = {}; e.ccImmune = false; e.c3traps = []; e.c3atkMul = 1; e.frozen = false; e.intentDone = false; e.intent = {name:'Test', atk:'front', dmg:0}; });
   heroList().forEach(h => { h.status = {}; h.energy = 5; h.block = 0; h.hp = h.maxHp; h.turnPlays = 0; h.lastType = null; delete h.deCovBy; h.deCovFired = 0; delete h.deFired; delete h.deFiredR; delete h.deRoof; delete h.deLock; h.hand.length = 0; });
   const R = D.H(); };
 D.card = (hid, key, v) => { const c = {...newCard(key), ...(v || {})}; c.gems = c.gems || []; const h = D.H(hid); h.hand.push(c); h.deck.push(c); return c; };
 D.play = async (hid, key, o = {}) => { const c = D.card(hid, key, o.v); if(o.gems) c.gems = o.gems; const h = D.H(hid); if(o.en) h.energy = o.en;
   dispatch({t:'play', h:hid, card:c.id, target:o.tgt}); await D.wait(); return c; };
 D.E = i => alive()[i];
 D.intent = (i, it) => { const e = alive()[i]; e.intent = {name:'Test', atk:'front', dmg:10, ...it}; e.intentDone = false; };
 D.silence = () => { alive().forEach(e => { e.intent = {name:'Idle', atk:'front', dmg:0}; e.intentDone = false; }); };
 D.snap = () => ({r:S.round, e:alive().map(e => ({hp:e.hp, blk:e.block, mark:e.status.mark||0, st:{...e.status}, tr:(e.c3traps||[]).map(t => t.k + ':' + t.n + '/' + t.m)})), h:Object.fromEntries(heroList().map(h => [h.id, {hp:h.hp, blk:h.block, cov:h.status.deCover||0, sg:h.status.deSafeguard||0, st:{...h.status}, en:h.energy, hand:h.hand.length}]))});
 D.endRound = async (ms = 40000) => { const r0 = S.round; const t0 = Date.now();
   for(const h of heroList()) if(!h.turnDone && !h.dead) dispatch({t:'end', h:h.id});
   while(Date.now() - t0 < ms){ await D.sleep(60); if(S.phase === 'hero' && !busy() && S.round > r0) return {ok:true, ms:Date.now() - t0}; if(S.phase !== 'hero' && S.phase !== 'enemy' && !busy()) return {ok:true, phase:S.phase, ms:Date.now() - t0}; }
   return {ok:false, phase:S.phase, busy:busy(), ms}; };
})();

window.DT.rows = [];
window.DT.ck = (area, name, exp, act, note) => { const ok = JSON.stringify(exp) === JSON.stringify(act); DT.rows.push({area, name, exp:JSON.stringify(exp), act:JSON.stringify(act), ok, note:note||''}); return ok; };
window.DT.expShot = (n, mk, o = {}) => { let v = n; if(o.roof) v = Math.round(v * 1.5); const m = mk + (o.cross || 0); if(m >= 20) v *= 2; return Math.round(v * (1 + Math.min(30, m) / 100)); };
