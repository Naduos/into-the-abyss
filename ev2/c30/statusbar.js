/* ---------- Status-Reihen (16.12.): obere Reihe = Buffs, untere Reihe = Debuffs, bei Gegnern UND Helden ----------
   Aufbau je Einheit: .statuses.sbuf (Buffs, ueber der HP-Leiste) – .bars – .statuses (Debuffs, unter der HP-Leiste). Beide sind echte Kaesten (kein display:contents).
   Farben: Gegner Buffs rot, Debuffs gruen; Helden umgekehrt (gruen = gut fuer euch, rot = schlecht fuer euch). Unremovable (Schloss) = gold, immer vorn.
   Breite = HP-Leiste (Bosse/Elites mind. 172 px); passt nicht alles in die Reihe, zeigt ein "+N"-Chip ein Panel mit allen Status.
   Aufgerufen aus updateUnit (anim.py) per sbRender(u, el). Ausnahmen/Listen: SR_* unten. */
const SR_EXTRA_DEB = new Set(['bleed','shaken','fear','stun','stunned','frail','exposed','silenced','slow','blind','confused','root','rooted','taunted','koMarked','omWatched','binding','bwSilenced','c3summon']);   // 20.12. Nutzer: 'Summoned by …' steht bei Gegnern in der Debuff-Reihe (mit Schloss)
const SR_DOT = ['poison','burn','bleed','radiance','scorch','benedBurn','dbInfect','dbVir','dbTaint','bloodroot','celSmite'];   // Schadens-Debuffs in dieser Reihenfolge; Rust direkt dahinter (Gruppe 0.5)
const SR_CTRL = new Set(['frozen','ice','paralyze','corruptedMind','stun','stunned','taunted','sgShut','hShut','bwSilenced','c3sealed','c3trapped','c3chain','celSealed','strings','gripped','binding','hauled','dream','challenged','c3duel','sfBribed','omWatched']);
const SR_WEAK = new Set(['weak','vulnerable','brittle','mark','drained','frail','hunted','exposed','celExposed','fear','shaken','prey','quarry','spotted','sentence','condemned','celCondemned','tremor','owed','koMarked']);
const SR_BUFF_FORCE = new Set(['cwPerfect','acWhisper','immortal','corruption','taunt','etaunt','ccImmune','sfPrep']);   // Nutzer 16.12.: Perfect Soulbind und Whispering (Anzahl Whisper-Karten, positiv) sind Buffs
const SR_ABSTRACT_DEBUFF = new Set(['c3sigil','c3portal','thief','celStarcurse','dbZero','swRod']);
const SR_RX_DEB = /(takes?|receives?) (\d+% )?(more|extra|additional) damage|deals? (\d+% )?less|(at the (start|end) of (its|their|your|the) turn|each turn|every turn)[^.]*?\b(takes?|loses?|suffers?)\b|loses? \d+ (HP|hp|Block)|\bcannot\b|can't|\bskips?\b|\bstunn?ed\b|\bfrozen\b|\bsilenced\b|is marked|less Block|reduced|weakened|is slowed|costs? \d+ more/i;
const SR_RX_BUF = /\bgains?\b|deals? (\d+% )?more|\+\d+|\bheals?\b|\bimmune\b|reflects?|\bdodges?\b|less damage|\bBlock\b|\bStrength\b|Intangible|negates?|ignores?|can't kill|stays at 1 HP/i;
const srCache = {};
function srTip(k, u){ try { return String(STATUS[k].tip(2, u || {status:{}, passive:{}}) || '').replace(/<[^>]+>/g, ''); } catch(e){ return ''; } }
function srClassify(k, u){                                   // -> {deb, grp}: Debuff? und Sortiergruppe (je kleiner, desto weiter vorn)
  if(srCache[k]) return srCache[k];
  const d = STATUS[k] || {}, tip = srTip(k, u);
  let deb = false;
  const dc = typeof DBF_COL !== 'undefined' && DBF_COL[k], df = typeof DBF_FX !== 'undefined' && DBF_FX[k];
  if(SR_BUFF_FORCE.has(k)) deb = false;
  else if(DEBUFF_SET.has(k) || HERO_DEBUFF_KEYS.includes(k) || ENEMY_DEBUFFS.includes(k) || (typeof M2_DEBUFF_KEYS !== 'undefined' && M2_DEBUFF_KEYS.includes(k)) || SR_EXTRA_DEB.has(k) || SR_ABSTRACT_DEBUFF.has(k)) deb = true;
  else if(dc || df) deb = true;
  else if(LOCKED_BUFFS.has(k) || d.locked) deb = false;
  else { const nd = SR_RX_DEB.test(tip), nb = SR_RX_BUF.test(tip); deb = nd && !nb; }
  let grp;
  if(deb){
    grp = k === 'taunted' ? -1 : SR_DOT.includes(k) ? SR_DOT.indexOf(k) / 100 : k === 'rust' ? 0.5 : SR_CTRL.has(k) ? 2 : SR_WEAK.has(k) ? 1
      : /(start|end) of[^.]*(takes?|loses?)[^.]*(damage|HP)/i.test(tip) ? 0.4
      : /cannot|can't|skip|stunn|frozen|silenc/i.test(tip) ? 2
      : /more damage|less damage|less Block|reduc/i.test(tip) ? 1 : 3;
  } else {
    const p = SR_PRIO[k];
    grp = p !== undefined ? (p <= 13 ? 1 : 2)
      : /Strength|deals? (\d+% )?more|\+\d+ damage|damage[^.]*increase|critical|crit/i.test(tip) ? 1
      : /Block|less damage|Thorns|heal|immune|reflect|dodge|evade|Intangible|Regenerat/i.test(tip) ? 2 : 3;
  }
  return srCache[k] = {deb, grp};
}
const SR_PRIO = {wrath:10, fury:11, rage:11, bloodrage:11, endlessfury:11, avatarRage:11, strength:12, power:12, empower:12, critBuff:12, momentum:13, combo:13};

/* ---------- Unremovable: EINE Quelle fuer Anzeige (Schloss) und Entfernen (Cleanse/Purge) ---------- */
/* Power-Karten (Kartentyp 'buff'): Status, die beim Ausspielen entstehen oder wachsen, werden an der Einheit in u.pw vermerkt = nicht entfernbar. */
{ const _lk = isLockedBuff;
  isLockedBuff = function(u, k){ try { if(u && u.pw && u.pw[k] && ((u.status || {})[k] || 0) > 0) return true; } catch(e){} return _lk.apply(this, arguments); }; }
function srSnapAll(){ const m = new Map(); for(const u of [...heroList(), ...(S.enemies || [])]){ const o = {}; for(const k in (u.status || {})) if(typeof u.status[k] === 'number') o[k] = u.status[k]; m.set(u, o); } return m; }
function srMarkPower(snap){
  for(const [u, o] of snap){ if(!u || !u.status) continue;
    for(const k in u.status){ const v = u.status[k]; if(typeof v !== 'number' || v <= (o[k] || 0) || !STATUS[k]) continue;
      if(srClassify(k, u).deb) continue;
      (u.pw = u.pw || {})[k] = 1; } } }
{ const _pi = playCardInner;
  playCardInner = async function(h, i, target){
    let snap = null; try { const c = h && h.hand && h.hand[i]; if(c && CARDS[c.key] && CARDS[c.key].type === 'buff') snap = srSnapAll(); } catch(e){}
    const r = await _pi.apply(this, arguments);
    try { if(snap) srMarkPower(snap); } catch(e){}
    return r; }; }
function srPwSync(u){ if(u && u.pw){ for(const k in u.pw) if(!((u.status || {})[k] > 0)) delete u.pw[k]; if(!Object.keys(u.pw).length) delete u.pw; } }
const SR_DERIVED = new Set(['acWhisper']);                   // aus dem Zustand abgeleitet (Whisper-Karten auf der Hand): nicht entfernbar
function sbLocked(u, k){                                     // true = Unremovable (Schloss, wird von Cleanse/Purge nie entfernt)
  if(!u || !STATUS[k]) return false;
  try { if(isLockedBuff(u, k)) return true; } catch(e){}
  if(LOCKED_BUFFS.has(k) || STATUS[k].locked) return true;
  if(SR_DERIVED.has(k)) return true;
  if(!u.hero && u.nmAfx && /^nm[A-Z]/.test(k)) return true;
  if(!u.hero && u.passive && u.passive[k] && !(u.status && u.status[k])) return true;
  if(srClassify(k, u).deb && !srDebRemovable(u, k)) return true;     // Debuff, den kein Cleanse dieser Seite entfernt (Zug-/Mechanik-Zustaende): ehrlich als Unremovable gekennzeichnet
  return false;
}
/* Entfernbare Debuffs je Seite = genau die Listen der echten Wege: Held -> m2Cleanse/m2CleanseAll/foeDrop (M2_DEBUFF_KEYS, FOE_CLEANSE, CLEANSE_MORE), Gegner-Heiler -> ENEMY_DEBUFFS */
function srDebRemovable(u, k){
  if(!u.hero) return ENEMY_DEBUFFS.includes(k);
  return M2_DEBUFF_KEYS.includes(k) || (typeof WHOLE !== 'undefined' && WHOLE.includes(k)) || (typeof CLEANSE_MORE !== 'undefined' && CLEANSE_MORE.includes(k));
}

/* ---------- Reihen bauen ---------- */
const srRowW = u => u.el && u.el.querySelector(':scope > .citTag') ? 150 : Math.max(u._srW || 124, (u.boss || u.elite) && !u.hero ? 172 : 0);
const SR_KEY = new Set(['fury', 'guard', 'wrath', 'rage', 'bloodrage', 'combo', 'momentum', 'strength', 'power', 'corruption', 'depth', 'glory', 'reach', 'taunt', 'etaunt', 'taunted', 'invis', 'thorns', 'frozen', 'stun', 'stunned']);
const SR_LINES = 2;                                          // 24.12. Nutzer: Buffs und Debuffs je zwei Zeilen, erst danach "+N"
const srCap = u => Math.max(3, Math.floor((srRowW(u) - 12 + 3) / 23));
function srLockTip(el){
  if(/Unremovable/.test(el.dataset.tip || '')) return;
  el.dataset.tip = ((el.dataset.tip || '') + ' Unremovable.').trim();
  if(el.dataset.tiph){ try { el.dataset.tiph = encodeURIComponent(decodeURIComponent(el.dataset.tiph) + '<div class="tpsub">Unremovable.</div>'); } catch(e){} }
}
function srRows(u){                                          // -> {buf, deb}: HTML der beiden Reihen
  const h = statusHTML(u); if(!h || typeof h !== 'string') return {buf:'', deb:''};
  const t = document.createElement('template'); t.innerHTML = h;
  const B = [], D = [];
  [...t.content.querySelectorAll('.status')].forEach((el, i) => {
    const k = ((/(?:^|\s)s-(\w+)/.exec(el.className)) || [])[1] || '';
    el.dataset.st = k; el.classList.remove('sb-hid', 'sb-deb');
    const c = srClassify(k, u), lk = sbLocked(u, k);
    el.classList.add(lk && !(k === 'c3summon' && c.deb) ? 'sr-l' : c.deb ? 'sr-d' : 'sr-b');   // 20.12. Nutzer: Summoned-Status in Debuff-Farbe (Schloss bleibt)
    if(lk){ srLockTip(el); if(!el.querySelector('.sr-lk')) el.insertAdjacentHTML('beforeend', '<i class="sr-lk"></i>'); }
    if((k === 'radiance' || k === 'hot') && c3Reihe(u, k === 'hot' ? 'm2hot' : 'm2dot').length) el.insertAdjacentHTML('beforeend', '<i class="sr-up"></i>');   // Wert steigt jeden Zug (Slow Sunrise)
    (c.deb ? D : B).push({el, g:lk ? -1 : c.grp, i});
  });
  const row = L => {
    L.sort((a, b) => a.g - b.g || a.i - b.i);
    const c1 = srCap(u), cap = c1 * SR_LINES, over = L.length > cap ? L.length - (cap - 1) : 0;
    if(over){                                                 // hinter "+N" verschwinden die hintersten Symbole, nie die laufenden Klassenwerte (Fury, Guard, Combo ...); die Reihenfolge bleibt
      let n = over; for(let j = L.length - 1; j >= 0 && n; j--) if(!SR_KEY.has(L[j].el.dataset.st)){ L[j].el.classList.add('sb-hid'); n--; }
      for(let j = L.length - 1; j >= 0 && n; j--) if(!L[j].el.classList.contains('sb-hid')){ L[j].el.classList.add('sb-hid'); n--; } }
    row.n = Math.ceil(Math.min(L.length, cap) / c1);
    return L.map(r => r.el.outerHTML).join('') + (over ? `<div class="sb-chip sr-more">+${over}</div>` : '');
  };
  const buf = row(B), nb = row.n, deb = row(D);
  return {buf, deb, nb, nd:row.n};
}
function sbEnsure(el){                                       // obere Reihe (Buffs) vor der HP-Leiste anlegen
  let b = el.querySelector(':scope > .statuses.sbuf');
  if(!b){ b = document.createElement('div'); b.className = 'statuses sbuf sr-row sr-buf'; const bars = el.querySelector(':scope > .bars'); el.insertBefore(b, bars); }
  const d = el.querySelector(':scope > .statuses:not(.sbuf)'); if(d) d.classList.add('sr-row', 'sr-deb');
  return {b, d};
}
function sbRender(u, el){
  srPwSync(u);
  const {b, d} = sbEnsure(el), r = srRows(u);
  if(b._h !== r.buf){ b.innerHTML = r.buf; b._h = r.buf; }
  if(d && d._h !== r.deb){ d.innerHTML = r.deb; d._h = r.deb; }
  el._srN = [r.nb, r.nd]; srLines(el);
  el.classList.toggle('sr-hb', !!r.buf);
  gxBuffBump(u, b); if(d) gxBuffBump(u, d);
}
/* Zwei Zeilen je Reihe. Reicht bei hohen Gegnern der Platz nach oben nicht, stehen dieselben Symbole in EINER doppelt langen Zeile (el._srT: 1 = Debuffs, 2 = beide Reihen),
   so bleibt die Absicht unter der oberen Leiste. Der Zaehler ueber der Absicht (Morrgan) rueckt dann neben sie. Gerechnet wird aus Layout-Massen (offsetTop), nicht aus laufenden Bewegungen. */
const SR_TOP = 42, SR_LH = 23;                              // oberste erlaubte Kante (Buehnenpixel, unter der Kopfleiste), Hoehe einer Zeile
function srLines(el){
  const N = el._srN || [0, 0], T = el._srT || 0, b = el.querySelector(':scope > .sr-buf'), d = el.querySelector(':scope > .sr-deb');
  [[b, N[0] > 1, T >= 2 || (T === 1 && N[1] < 2)], [d, N[1] > 1, T >= 1]].forEach(([x, two, long]) => { if(!x) return; if(x === b && el.classList.contains('sr-b2') !== (two && !long)) el.classList.toggle('sr-b2', two && !long);
    if(x.classList.contains('sr-2') !== (two && !long)) x.classList.toggle('sr-2', two && !long);
    if(x.classList.contains('sr-long') !== (two && long)) x.classList.toggle('sr-long', two && long); });
}
function srFit(u){
  const el = u.el, st = document.getElementById('stage'); if(!el || u.hero || u.dead || !st || !el.offsetParent) return;
  const S0 = st.getBoundingClientRect(), sc = S0.width / 1280 || 1, ur = el.getBoundingClientRect(), k = ur.width / (el.offsetWidth || ur.width) / sc, N = el._srN || [0, 0];
  const it = el.querySelector(':scope > .intent'), y0 = (ur.top - S0.top) / sc + (it ? it.offsetTop : 0) * k;
  const H = n => n > 1 ? 42 : n ? 19 : 0, R2 = [el.querySelector(':scope > .sr-buf'), el.querySelector(':scope > .sr-deb')];
  const ist = R2.reduce((a, x) => a + (x ? x.offsetHeight : 0), 0), soll = H(N[0]) + H(N[1]);     // tatsaechliche Hoehe (die Reihe waechst weich) gegen die Hoehe mit zwei Zeilen
  const want = (N[0] > 1) + (N[1] > 1), y2 = y0 + (ist - soll) * k, over = SR_TOP - y2;
  const T = !want || over <= 1 ? 0 : want > 1 && over > (SR_LH - 4) * k + 1 ? 2 : 1;
  if((el._srT || 0) !== T){ el._srT = T; srLines(el); }
  /* lange Zeile: beginnt am linken Ende der HP-Leiste (Block-Schild bleibt frei), rueckt aber nie ueber den Buehnenrand; dann etwas mehr Abstand zur Leiste */
  let eng2 = false;
  if(T){ const w = srCap(u) * 2 * 23 + 12, bw = u._srW || srRowW(u), l0 = (ur.left - S0.left) / sc + (el.offsetWidth - bw) / 2 * k, dx = Math.min(0, (1274 - (l0 + w * k)) / k); eng2 = dx < -2;
    el.style.setProperty('--srl', w + 'px'); el.style.setProperty('--srx', dx.toFixed(0) + 'px'); }
  if(el.classList.contains('sr-lm') !== eng2) el.classList.toggle('sr-lm', eng2);
  const c = el.querySelector(':scope > .shiftctr');
  if(c && it){ const eng = y2 - it.offsetTop * k + (T * SR_LH - 58) * k < SR_TOP;
    const l = eng ? it.offsetLeft + it.offsetWidth + 10 + c.offsetWidth / 2 + 'px' : '', t = eng ? it.offsetTop + 3 + 'px' : '';
    if(c.style.left !== l) c.style.left = l; if(c.style.top !== t) c.style.top = t; }
}
/* Schadensvorschau und Zusatzanzeigen ueber den Helden: benachbarte duerfen sich nicht beruehren, sonst werden sie gerade so weit verkleinert */
let srStackQ = 0, srStackM = null;
function srStackFit(){
  if(srStackQ || PREVIEW) return;
  srStackQ = requestAnimationFrame(() => { srStackQ = 0; try {
    const st = document.getElementById('stage'), sc = st.getBoundingClientRect().width / 1280 || 1, x0 = st.getBoundingClientRect().left;
    const L = heroList().filter(h => h.el && h.el.offsetParent && !h.dead).map(h => h.el.querySelector('.hudstack')).filter(Boolean).flatMap(s => [...s.children]).filter(c => c.offsetParent && c.offsetWidth);
    /* Steht alles genau so wie nach dem letzten Einpassen, bleibt es dabei: kein Zuruecksetzen, kein zweites Layout */
    const lage = () => x0 + '|' + sc + L.map(c => { const r = c.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom, c.style.zoom].join(); }).join('|');
    if(srStackM && srStackM.L.length === L.length && srStackM.L.every((c, i) => c === L[i]) && srStackM.k === lage()) return;
    const z0 = L.map(c => { const z = c.style.zoom; if(z) c.style.zoom = ''; return z; });
    const B = L.map(c => c.getBoundingClientRect()), f = L.map(() => 1);
    for(let i = 0; i < L.length; i++){ const a = B[i], ca = (a.left + a.right) / 2; if(ca - a.width / 2 < x0 + 3 * sc) f[i] = Math.min(f[i], (ca - x0 - 3 * sc) / (a.width / 2));
      for(let j = 0; j < L.length; j++){ const b = B[j]; if(i === j || L[i].parentNode === L[j].parentNode || a.top >= b.bottom || b.top >= a.bottom) continue; const cb = (b.left + b.right) / 2, soll = (a.width + b.width) / 2 + 3 * sc, ist = Math.abs(ca - cb); if(ist < soll) f[i] = Math.min(f[i], (ist - 3 * sc) / (soll - 3 * sc)); } }
    L.forEach((c, i) => { const v = f[i] < .995 ? Math.max(.7, f[i]).toFixed(3) : ''; if(c.style.zoom !== v) c.style.zoom = v; });
    srStackM = {L, k:lage()};
  } catch(e){ console.error(e); } });
}
{ const _ui = updateIncoming; updateIncoming = function(){ const r = _ui.apply(this, arguments); srStackFit(); return r; }; }
/* Breite der Reihen = HP-Leiste; aendert sie sich (Bosse, Gleiten), neu zeichnen. Nicht im selben Frame (sonst Schleife) */
const SR_Q = new Set();   /* 19.12.: Breitenmessung je Einheit in einem rAF gebuendelt (vorher erzwungenes Layout nach jedem updateUnit) */
function sbFit(u){
  if(!u || !u.el || SR_Q.has(u)) return;
  if(!u.el.style.getPropertyValue('--srw')) u.el.style.setProperty('--srw', srRowW(u) + 'px');
  /* 26.12.: erst alle Breiten lesen, dann schreiben (vorher ein erzwungenes Layout je Figur) */
  SR_Q.add(u); if(SR_Q.size === 1) requestAnimationFrame(() => { const L = [...SR_Q].map(u => { try { const b = u.el && u.el.querySelector(':scope > .bars'); return [u, b ? b.offsetWidth : 0]; } catch(e){ return [u, 0]; } }); SR_Q.clear(); let st = 0;
    for(const [u, w] of L) try { if(!u.el) continue; if(w && u._srW !== w){ u._srW = w; u.el.style.setProperty('--srw', srRowW(u) + 'px'); u.el.style.setProperty('--srb', w + 'px'); updateUnit(u); } srFit(u); if(u.hero) st = 1; } catch(e){}
    if(st) try { srStackFit(); } catch(e){} });
}

{ const _uuS = updateUnit; updateUnit = function(u){ const r = _uuS.apply(this, arguments); try { if(!PREVIEW && u && u.el) sbFit(u); } catch(e){} return r; }; }

document.addEventListener('transitionend', ev => { const x = ev.target; if(ev.propertyName !== 'height' || !x.classList || !x.classList.contains('sr-buf')) return; const u = (S.enemies || []).find(e => e.el === x.parentNode); if(u) try { srFit(u); } catch(e){} });

/* Puls bei neuem Buff (kein Schwebetext); Stapel-Zuwachs wie bisher (gxBuffBump) */
{ const _bb = gxBuffBump;
  gxBuffBump = function(u, sb){
    const prev = sb._st ? {...sb._st} : null;
    const r = _bb.apply(this, arguments);
    if(!prev || gxOff()) return r;
    for(const key in (sb._st || {})){
      if(prev[key] !== undefined) continue;
      const ic = sb.querySelector('.status.s-' + key); if(!ic || ic.classList.contains('sr-d')) continue;
      ic.querySelectorAll('.gx-bump').forEach(x => x.remove());
      const alt = ic.classList.contains('sr-new'); if(alt) ic.getAnimations().forEach(a => a.cancel()); else if(ic._bmp) ic._bmp.cancel();   // frisches Symbol: ohne erzwungenes Layout (24.12., Leistung)
      if(alt){ ic.classList.remove('sr-new'); void ic.offsetWidth; } ic.classList.add('sr-new');
      setTimeout(() => ic.classList.remove('sr-new'), 900);
    }
    return r;
  }; }

/* Panel mit allen Status (Symbol, Name, Wert, Kurzbeschreibung) */
const sbPanel = document.createElement('div'); sbPanel.id = 'sbPanel'; document.body.appendChild(sbPanel);
let sbChip = null, sbTimer = null;
function sbPanelOpen(chip){
  if(!chip || !chip.isConnected){ sbPanelClose(); return; }
  const sb = chip.parentNode; sb._open = true; sbChip = chip;
  const rows = [...sb.querySelectorAll('.status')].map(el => {
    const tip = el.dataset.tip || '', i = tip.indexOf(':'), nm = i > 0 && i < 40 ? tip.slice(0, i).trim() : (el.dataset.st || ''), ds = i > 0 && i < 40 ? tip.slice(i + 1).trim() : tip;
    const v = el.querySelector(':scope > span'), tl = el.querySelector('.st-t'), ic = el.cloneNode(true);
    ic.removeAttribute('data-tip'); ic.className = 'status sbp-ic'; ic.querySelectorAll('span,.st-t,.st-lock,.sr-lk').forEach(x => x.remove());
    const row = document.createElement('div'); row.className = 'sbp-row';
    const h = document.createElement('div'); h.className = 'sbp-h';
    const b = document.createElement('b'); b.textContent = nm.charAt(0).toUpperCase() + nm.slice(1);
    const val = document.createElement('em'); val.textContent = [v ? v.textContent : '', tl ? `(${tl.textContent} turns)` : ''].filter(Boolean).join(' ');
    h.append(b, val);
    const d = document.createElement('div'); d.className = 'sbp-d'; d.textContent = ds.charAt(0).toUpperCase() + ds.slice(1);
    const tx = document.createElement('div'); tx.className = 'sbp-t'; tx.append(h, d);
    row.append(ic, tx); return row;
  });
  sbPanel.replaceChildren(...rows); sbPanel.classList.add('show');
  hideTip();
  const r = chip.getBoundingClientRect(), t = sbPanel.getBoundingClientRect();
  let x = r.left + r.width / 2 - t.width / 2, y = r.top - t.height - 8;
  if(y < 6){                                                                         // passt nicht darüber: neben die Einheit setzen, Chip bleibt frei
    const u = sb.getBoundingClientRect(); x = u.right + 8; if(x + t.width > innerWidth - 6) x = u.left - t.width - 8;
    y = Math.min(innerHeight - t.height - 6, r.top + r.height / 2 - t.height / 2);
  }
  sbPanel.style.left = Math.max(6, Math.min(innerWidth - t.width - 6, x)) + 'px'; sbPanel.style.top = Math.max(6, y) + 'px';
}
function sbPanelClose(){ sbPanel.classList.remove('show'); document.querySelectorAll('.statuses').forEach(s => { s._open = false; }); sbChip = null; }
document.addEventListener('mouseover', ev => { const c = ev.target.closest && ev.target.closest('.sb-chip'); clearTimeout(sbTimer); if(c){ if(c !== sbChip) sbPanelOpen(c); } else if(sbChip && !(ev.target.closest && ev.target.closest('#sbPanel'))) sbTimer = setTimeout(sbPanelClose, 120); });
document.addEventListener('click', ev => { const c = ev.target.closest && ev.target.closest('.sb-chip'); if(c){ ev.stopPropagation(); if(sbChip === c && sbPanel.classList.contains('show') && c._clk){ c._clk = false; sbPanelClose(); } else { sbPanelOpen(c); c._clk = true; } } else if(!(ev.target.closest && ev.target.closest('#sbPanel'))) sbPanelClose(); }, true);
document.addEventListener('scroll', e => { if(!(e.target && e.target.closest && e.target.closest('#sbPanel'))) sbPanelClose(); }, true);
