/* === 08.12. (Nutzer): Fight History vollstaendig. Bericht tools/fighthistory_2026-12-08.md ===
   Luecken, die hier zentral geschlossen werden (alles aus dem Spielzustand, deterministisch, nicht in PREVIEW; Host und Gast rechnen gleich):
   1. dealDamage ausserhalb einer Aktion (Grip, Blizzard, Passive …) wurde stumm verworfen -> eigene Zeile (histAdd-Huelle).
   2. Bleed-Ticks hiessen "Damage" -> "Bleed".
   3. Status, die zwischen/nach Aktionen ganz auslaufen (Weak, Vulnerable, Taunt …) fehlten -> "X ran out on Y" (Abgleich des Zustands an den Eckpunkten).
   4. Status, die direkt gesetzt werden (nicht ueber applyStatus), fehlten -> "Name n -> Ziel" (nur der nicht verbuchte Zuwachs).
   5. Thorns und Low Bridge bekommen eine Kennzeichnung (Notiz bzw. eigene Zeile "Conductor - Low Bridge").
   6. Beschwoerungen / neue Gegner im Kampf fehlten -> "X joins the fight".
   Abschalten zum Vergleich: window.HIST_FULL = false.
   Der Zustandsabgleich liegt ausserhalb von S (Modulvariable), wird bei neuem Kampf (neues S.history) neu begonnen; Nur-Ablesen, aendert keinen Spielzustand. */
const HF = {hist:null, snap:null, tally:new Map(), row:null};
function hfTake(){
  const m = new Map();
  for(const u of [...heroList(), ...(S.enemies || [])]){
    if(!u) continue; const st = {};
    for(const k in (u.status || {})){ if(!STATUS[k]) continue; const v = u.status[k] === true ? 1 : +u.status[k]; if(v > 0) st[k] = v; }
    m.set(u, {dead:!!u.dead, st});
  }
  return m;
}
function hfDiff(snap, now, expire){
  const fx = [];
  for(const [u, a] of now){
    const b = snap.get(u);
    if(!b){ if(!a.dead && !u.hero) fx.push({kind:'note', text:`<span class="hsum">${histName(u)} joins the fight</span>`, n:1}); continue; }
    if(b.dead || a.dead) continue;
    if(expire) for(const k in b.st) if(!(a.st[k] > 0)) fx.push({who:histName(u), kind:'ex:' + k, n:b.st[k], hero:!!u.hero});
    const tl = HF.tally.get(u) || {};
    for(const k in a.st){ const inc = a.st[k] - (b.st[k] || 0) - (tl[k] || 0); if(inc > 0) fx.push({who:histName(u), kind:'st:' + k, n:inc, hero:!!u.hero}); }
  }
  return fx;
}
const hfOn = () => { try { return window.HIST_FULL !== false && !PREVIEW && S.history && S.phase !== 'title' && inCombat(); } catch(x){ return false; } };
function hfFlush(label){                                          // Aenderungen ausserhalb von Aktionen (Auslaufen, Beschwoerungen) als eigene Zeile
  if(!hfOn() || (S.histStack && S.histStack.length)) return;
  if(HF.hist !== S.history || !HF.snap){ HF.hist = S.history; HF.snap = hfTake(); HF.tally = new Map(); return; }
  const now = hfTake(), fx = hfDiff(HF.snap, now, true);
  HF.snap = now; HF.tally = new Map();
  if(fx.length) S.history.push({round:S.round || 1, hero:S.phase === 'hero', who:label || (S.phase === 'enemy' ? 'Enemy turn' : 'Start of turn'), what:'', fx});
}
{ const _hb = histBegin; histBegin = function(){
    try { hfFlush(); } catch(x){}
    return _hb.apply(this, arguments); }; }
{ const _he = histEnd; histEnd = function(e){
    try { if(e && hfOn() && S.histStack && S.histStack.length === 1 && S.histStack[0] === e && HF.hist === S.history && HF.snap){
        const now = hfTake(), fx = hfDiff(HF.snap, now, false); HF.snap = now; HF.tally = new Map(); if(fx.length) e.fx.push(...fx); } } catch(x){}
    return _he.apply(this, arguments); }; }
{ const _ha = histAdd; histAdd = function(u, kind, n, bd){
    try { if(hfOn() && n > 0 && u){
        if(kind.startsWith('st:')){ const t = HF.tally.get(u) || {}; t[kind.slice(3)] = (t[kind.slice(3)] || 0) + n; HF.tally.set(u, t); }
        else if((kind === 'hp' || kind === 'absorbed') && !(S.histStack && S.histStack.length)){      // Schaden ausserhalb jeder Aktion (vorher verworfen)
          const who = S.actor ? histName(S.actor) : 'Effect';
          let row = HF.row && HF.row.who === who ? HF.row : null;
          if(!row){ row = {round:S.round || 1, hero:S.actor ? !!S.actor.hero : !u.hero, who, what:'', fx:[]}; S.history.push(row); HF.row = row; Promise.resolve().then(() => { HF.row = null; }); }
          const nm = histName(u); let f = row.fx.find(x => x.who === nm && x.kind === kind);
          if(!f){ f = {who:nm, kind, n:0, hero:!!u.hero}; row.fx.push(f); } f.n += n;
          if(bd && kind === 'hp'){ (f.bd = f.bd || []).push(bd.map(x => x.slice())); if(f.bd.length > 8) f.bd.length = 8; }
          return;
        } } } catch(x){}
    return _ha.apply(this, arguments); }; }
{ const _ht = histTick; histTick = function(u, n, cls){
    if(cls === 'bleed-f' && hfOn() && n > 0 && !(S.histStack && S.histStack.length)){ S.history.push({round:S.round || 1, hero:!u.hero, who:'Bleed', what:'', fx:[{who:histName(u), kind:'hp', n, hero:!!u.hero}]}); return; }
    return _ht.apply(this, arguments); }; }
{ const _td = c3ThornDmg; c3ThornDmg = function(h, e, v){            // Thorns: Schaden am Angreifer als solchen kennzeichnen
    try { if(hfOn() && S.histStack && S.histStack.length) histNote(`Thorns (${histName(h)})`); } catch(x){}
    return _td.apply(this, arguments); }; }
{ const _hft = histFxText; histFxText = function(f){
    if(f.kind.startsWith('ex:')){ const k = f.kind.slice(3); return `<span class="hrm">${STATUS_LABEL[k] || k[0].toUpperCase() + k.slice(1)} ran out</span> on ${f.who}`; }
    return _hft.apply(this, arguments); }; }
{ const _sr = startRound; startRound = async function(){ const r = await _sr.apply(this, arguments); try { hfFlush('Start of turn'); } catch(x){} return r; }; }
{ const _et = enemyTurn; enemyTurn = async function(){ const r = await _et.apply(this, arguments); try { hfFlush('Enemy turn'); } catch(x){} return r; }; }
{ const st = document.createElement('style'); st.textContent = '.hist .hsum{color:#ffd9a0;font-weight:700}'; document.head.appendChild(st); }
