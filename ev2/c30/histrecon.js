/* === 16.12. (Nutzer): Kampfverlauf (History) nachvollziehbar: jede HP-, Block- und Status-Aenderung steht im Verlauf ===
   Bericht /tmp/histaudit/luecken.md. Prinzip: Zustandsabgleich (nur Ablesen, kein rng, nie in PREVIEW, S.history ist nicht Teil von stateStr/stateHash).
   Vor jeder aeusseren Aktion und an den Eckpunkten (Ende startRound/enemyTurn) wird der Zustand mit dem Verlauf verglichen: was sich geaendert hat, ohne dass
   eine Zeile es erklaert, wird nachgetragen (Rest, Eintrag mit rs:true) und der Zustand als neuer Bezugspunkt gemerkt.
   Neue Zeilentypen: "-N Block" (Block verbraucht, z. B. Shieldstrike), "Weak 2 -> 1" (Stapel zaehlt herunter, Zeile "Start of turn"/"Enemy turn").
   Block, der am Zugwechsel verfaellt, wird bewusst nicht gemeldet (Spielregel). Abschalten zum Vergleich: window.HIST_RECON = false. */
const HR = {hist:null, cp:null};
const hrOn = () => { try { return window.HIST_RECON !== false && !PREVIEW && !window.SIM_LITE && S.history && S.phase !== 'title' && inCombat(); } catch(x){ return false; } };
const hrName = u => { try { return String(histName(u)).replace(/<[^>]+>/g, ''); } catch(x){ return '?'; } };
function hrTake(){
  const m = new Map();
  for(const u of [...heroList(), ...(S.enemies || [])]){
    if(!u) continue; const n = histName(u);
    const o = m.get(n) || {hp:0, blk:0, st:{}, dead:true, hero:!!u.hero, any:false}; m.set(n, o);
    o.any = true; o.dead = o.dead && !!u.dead; if(u.dead) continue;
    o.hp += Math.max(0, +u.hp || 0); o.blk += +u.block || 0;
    if(u.hero && typeof cwEssence === 'function' && u.spec === 'chainweaver'){ const q = cwEssence(u); if(q > 0) o.st.cwEssence = (o.st.cwEssence || 0) + q; }   // Spiegel-Status hinkt hinterher: Register direkt lesen
    for(const k in (u.status || {})){ if(k === 'cwEssence' && u.spec === 'chainweaver') continue; if(!STATUS[k] || (typeof C3_DERIVED !== 'undefined' && C3_DERIVED.includes(k))) continue; const v = u.status[k] === true ? 1 : +u.status[k]; if(v > 0) o.st[k] = (o.st[k] || 0) + v; }
  }
  return m;
}
function hrLedger(from){
  const L = new Map(), U = n => { let o = L.get(n); if(!o){ o = {dmg:0, heal:0, abs:0, blk:0, lost:0, cull:0, st:{}}; L.set(n, o); } return o; };
  const H = S.history || [];
  for(let i = Math.max(0, from); i < H.length; i++) for(const f of (H[i].fx || [])){
    if(!f.who) continue; const o = U(f.who), k = f.kind, n = +f.n || 0;
    if(k === 'hp') o.dmg += n; else if(k === 'heal') o.heal += n; else if(k === 'absorbed') o.abs += n; else if(k === 'block') o.blk += n; else if(k === 'blockLost') o.lost += n; else if(k === 'cull') o.cull++;
    else if(k.startsWith('st:')) o.st[k.slice(3)] = (o.st[k.slice(3)] || 0) + n;
    else if(k.startsWith('rm:') || k.startsWith('ex:') || k.startsWith('dn:')) o.st[k.slice(3)] = (o.st[k.slice(3)] || 0) - n;
  }
  return L;
}
function hrResid(a, b, L, flush){
  const fx = [];
  for(const [n, y] of b){
    const x = a.get(n); if(!x || !x.any || !y.any) continue;
    const l = L.get(n) || {dmg:0, heal:0, abs:0, blk:0, lost:0, cull:0, st:{}};
    const rh = (y.hp - x.hp) - (l.heal - l.dmg);
    if(rh < 0 && !(y.dead && (l.cull > 0 || y.hp - x.hp >= l.heal - l.dmg - 0) && l.cull > 0)) fx.push({who:n, kind:'hp', n:-rh, hero:y.hero, rs:true});
    else if(rh > 0) fx.push({who:n, kind:'heal', n:rh, hero:y.hero, rs:true});
    const rb = (y.blk - x.blk) - (l.blk - l.abs - l.lost);
    if(rb < 0 && !flush && !y.dead) fx.push({who:n, kind:'blockLost', n:-rb, hero:y.hero, rs:true});
    else if(rb > 0) fx.push({who:n, kind:'block', n:rb, hero:y.hero, rs:true});
    if(y.dead) continue;                                      // Gefallene: ihre Status verschwinden mit ihnen, keine Zeilen dazu
    const ks = new Set([...Object.keys(x.st), ...Object.keys(y.st), ...Object.keys(l.st)]);
    for(const k of ks){ const r = ((y.st[k] || 0) - (x.st[k] || 0)) - (l.st[k] || 0);
      if(r > 0) fx.push({who:n, kind:'st:' + k, n:r, hero:y.hero, rs:true});
      else if(r < 0){ const to = y.st[k] || 0;
        if(flush) fx.push({who:n, kind:'dn:' + k, n:-r, from:x.st[k] || 0, to, hero:y.hero, rs:true});
        else fx.push({who:n, kind:'rm:' + k, n:-r, hero:y.hero, rs:true}); } }
  }
  return fx;
}
function hrFlush(label){                                          // Aenderungen zwischen/nach Aktionen als eigene Zeile
  if(!hrOn() || (S.histStack && S.histStack.length)) return;
  const now = hrTake();
  if(HR.hist !== S.history || !HR.cp){ HR.hist = S.history; HR.cp = {state:now, len:S.history.length}; return; }
  const fx = hrResid(HR.cp.state, now, hrLedger(HR.cp.len), true);
  if(fx.length) S.history.push({round:S.round || 1, hero:S.phase === 'hero', who:label || (S.phase === 'enemy' ? 'Enemy turn' : 'Start of turn'), what:'', fx});
  HR.cp = {state:now, len:S.history.length};
}
{ const _hb = histBegin; histBegin = function(){
    let top = false; try { top = hrOn() && !(S.histStack && S.histStack.length); if(top) hrFlush(); } catch(x){}
    const e = _hb.apply(this, arguments);
    try { if(e && top && HR.cp && HR.hist === S.history) e._hr = {state:HR.cp.state, len:S.history.length - 1}; } catch(x){}
    return e; }; }
{ const _he = histEnd; histEnd = function(e){
    const r = _he.apply(this, arguments);
    try { if(e && e._hr && hrOn() && HR.hist === S.history && !(S.histStack && S.histStack.length)){
        const now = hrTake(), fx = hrResid(e._hr.state, now, hrLedger(e._hr.len), false);
        if(fx.length){ e.fx.push(...fx); if(S.history.lastIndexOf(e) < 0) S.history.push(e); }
        HR.cp = {state:now, len:S.history.length}; } } catch(x){}
    return r; }; }
{ const _hft = histFxText; histFxText = function(f){
    if(f.kind === 'blockLost') return `<span class="hblk">−${f.n} Block</span> ${f.who}`;
    if(f.kind.startsWith('dn:')){ const k = f.kind.slice(3); const nm = STATUS_LABEL[k] || k[0].toUpperCase() + k.slice(1);
      return f.to > 0 ? `<span class="hrm">${nm} ${f.from} → ${f.to}</span> on ${f.who}` : `<span class="hrm">${nm} ran out</span> on ${f.who} (was ${f.from})`; }
    return _hft.apply(this, arguments); }; }
/* histfull.js meldet Auslaufen und direkt gesetzte Zuwaechse selbst: hier uebernimmt der Abgleich das (sonst doppelt), "joins the fight" bleibt */
{ const _d = hfDiff; hfDiff = function(snap, now, expire){ const fx = _d.call(this, snap, now, false);
    return window.HIST_RECON === false ? _d.apply(this, arguments) : fx.filter(f => !String(f.kind).startsWith('st:')); }; }
{ const _sr = startRound; startRound = async function(){ const r = await _sr.apply(this, arguments); try { hrFlush('Start of turn'); } catch(x){} return r; }; }
{ const _et = enemyTurn; enemyTurn = async function(){ const r = await _et.apply(this, arguments); try { hrFlush('Enemy turn'); } catch(x){} return r; }; }
