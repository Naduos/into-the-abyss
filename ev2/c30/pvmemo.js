/* ---------- 25.12.: Vorschau-Rechnungen ohne Ruckler ----------
   Schadens-, Reinigungs- und Geschenk-Vorschau spielen dieselbe Karte bis zu 36-mal (12 Wuerfe je Ziel) probeweise durch, bisher alles in einer Browser-Aufgabe (ueber 100 ms Stillstand beim Anheben einer Karte)
   und jede Vorschau fuer sich. Jetzt: Ergebnis je Kampfstand, Karte, Ziel und Wurf merken und gemeinsam nutzen; nach 6 ms Rechnen kommt der Browser wieder zum Zeichnen. Werte bleiben gleich. */
{
  let acc = 0, VER = 0, sig0 = '', H0 = null, M = new Map(), Q = Promise.resolve();
  const ch = new MessageChannel(), wait = []; ch.port1.onmessage = () => { acc = 0; const f = wait.shift(); if(f) f(); };
  const pause = () => new Promise(r => { wait.push(r); ch.port2.postMessage(0); }), later = ms => new Promise(r => setTimeout(r, ms));
  /* Probelaeufe laufen strikt nacheinander und nie, waehrend eine echte Aktion laeuft */
  let offen = 0;
  const lock = f => { if(!offen++) acc = 99;   // nie in der Aufgabe der Mausbewegung selbst rechnen
    const r = Q.then(async () => { if(acc > 6) await pause(); while(PREVIEW || qRunning) await later(4); const t = performance.now(); try { return await f(); } finally { acc += performance.now() - t; offen--; } }); Q = r.catch(() => {}); return r; };
  { const _ex = execute; execute = async function(){ VER++; try { return await _ex.apply(this, arguments); } finally { VER++; } }; }
  const unit = u => [u.id, u.hp, u.maxHp, u.block, u.dead ? 1 : 0, u.energy, u.phase, u.status, u.m2 || 0, u.hand ? u.hand.map(c => c.id + c.key + (c.upgraded ? 1 : 0) + (c.foil ? 1 : 0) + (c.gems || []).length) : 0];
  const sig = () => { let s; try { s = JSON.stringify([VER, S.runId, S.round, S.phase, _seed, heroList().map(unit), (S.enemies || []).map(unit)]); } catch(e){ s = 'x' + (++VER); } return s; };
  /* Karten mit Wahl- oder Gluecksspiel-Edelstein haengen von der Reihenfolge der Wuerfe ab: nicht merken */
  const frei = (hid, cid) => { const h = S.heroes[hid], c = h && (h.hand || []).find(x => x.id === cid); return !!c && !gamGem(c) && !c3PvOpts(stats(c)); };
  /* Kommt in einem Probelauf kein Zufall vor, gilt sein Ergebnis fuer jeden Wurf (Schluessel ohne Seed) */
  let RN = 0; { const _r = rng; rng = function(){ RN++; return _r.apply(this, arguments); }; }
  const _sp = simulatePlay;
  simulatePlay = function(hid, cid, tid, seed){
    if(qRunning) return Promise.resolve({});
    const cap = CP_CAP, rec = window.SF_REC, geben = e => { if(cap && e.cp) cap.out = e.cp; if(rec) for(const x of e.sf) rec.push({...x, pkg:sfClone(x.pkg)}); Object.assign(CULL.pv, e.cull); return e.r; };
    return lock(async () => {
      let ok = false, k = ''; try { ok = !window.PF_NOMEMO && frei(hid, cid); if(ok){ const s = sig(); if(s !== sig0 || S.heroes !== H0){ sig0 = s; H0 = S.heroes; M.clear(); } k = `${hid}|${cid}|${tid}|`; if(!M.has(k)) k += seed; } } catch(e){ ok = false; }
      if(ok && M.has(k)) return geben(M.get(k));
      const a = CP_CAP, b = window.SF_REC, p = CULL.pv, e = {}; CP_CAP = {}; window.SF_REC = []; CULL.pv = {}; const dot = window.PV_DOT = {id:hid}, rn = RN; let zufall = true;
      try { e.r = await _sp(hid, cid, tid, seed); zufall = RN !== rn; if(e.r) Object.defineProperty(e.r, '_dot', {value:dot.dot || null, configurable:true}); } finally { e.cp = CP_CAP && CP_CAP.out; e.sf = window.SF_REC || []; e.cull = CULL.pv; CP_CAP = a; window.SF_REC = b; CULL.pv = p; window.PV_DOT = null; }
      if(ok) M.set(zufall ? k : `${hid}|${cid}|${tid}|`, e); return geben(e); }); };
  { const _c = c3SimPunch; c3SimPunch = function(){ const a = arguments; return qRunning ? Promise.resolve(null) : lock(() => _c.apply(null, a)); }; }
}
