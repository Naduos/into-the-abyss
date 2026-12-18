/* === 01.12.: Knockout – Counter Punch in der Schadensvorschau (finaler Schaden mit allen Buffs) === */
let C3_PV_PUNCHED = null;                                               // Gegner-IDs, die der Counter Punch in der Vorschau trifft
const koWillPunch = k => k && !k.dead && k.spec === 'knockout' && (k.status.fury || 0) >= FURY_NEED && !(k.koOver && !k.koOverD) && !k.koDelayArm && (typeof koDelayAtOk !== 'function' || koDelayAtOk(k)) && (k.koDelayR == null || S.round >= k.koDelayR + 1);   /* 18.12.: scharfes Megaton+ verzoegert -> keine Schlag-Vorschau */
/* 06.12.: Die Kartenvorschau spielt den Counter Punch NICHT mehr nach jeder Karte ab – sie zeigt nur, was die Karte selbst auslöst.
   Vorher bekam der Knockout bei jeder Karte (auch eines Mitspielers) die Punch-Heilung als grünes „+N“ und der Punch-Schaden
   floss in die Kartenzahl ein. Den Schlag zeigt allein der Punch-Chip (c3PunchIdle). Karten, die den Punch selbst feuern (Last Resort), bleiben drin. */
{ const _dps = dmgPreviewStart; dmgPreviewStart = async function(){          // Kartenvorschau und Counter-Punch-Chip stehen gestapelt (kein Zusammenführen mehr)
    C3_PV_PUNCHED = null;
    return _dps.apply(this, arguments); }; }
const C3_FIST = '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M5 11 Q5 7 8 7 L8 6 Q8 4 10 4 Q12 4 12 6 Q12 4 14 4 Q16 4 16 6 Q16 5 18 5 Q20 5 20 8 L20 14 Q20 20 14 20 L10 20 Q5 20 5 15Z" fill="#ff6a3a" stroke="#3a0a04" stroke-width="1.6"/><path d="M8 7 V10 M12 6 V10 M16 6 V10" stroke="#3a0a04" stroke-width="1.2"/><path d="M5 12 Q8 11 10 13" stroke="#3a0a04" stroke-width="1.2" fill="none"/></svg>';
/* Ruhezustand: steht der Counter Punch an (Fury ≥ 10), zeigt das Ziel dauerhaft seinen finalen Schaden */
async function c3SimPunch(force, seed){   // force = Held-ID: nur dieser Schlag, bei Fury < 10 mit 10 Fury gerechnet (Hover-Vorschau)
  if(qRunning || PREVIEW) return null;
  const real = {...S}, savedSeed = _seed, savedUid = uid, sfx = AUDIO.sfx, out = {};
  const snap = pvClone(real, new Map());
  PREVIEW = true; AUDIO.sfx = () => {};
  try {
    if(seed != null) _seed = seed;   // 07.12.: Zufall (Lightning, Schadensspanne) je Durchlauf variieren
    for(const k of Object.keys(S)) delete S[k];
    Object.assign(S, snap);
    const before = new Map(S.enemies.map(e => [e.id, [e.hp, (e.block || 0) + (e.status.aegis || 0), !!(e.nmSt && e.nmSt.undyingUsed)]]));
    S._koEnd = true;
    if(force){ const k = living().find(x => x.id === force); if(k && k.spec === 'knockout'){ k.status.fury = Math.max(k.status.fury || 0, FURY_NEED); k.koDelayR = null; k.koDelayAt = null; k.koDelayArm = false; if(k.koOver) k.koOverD = true; await checkPunchInner(k); } }
    else for(const k of living().filter(koWillPunch)) await checkPunchInner(k);
    for(const e of S.enemies){ const b = before.get(e.id); if(!b) continue; const blk = Math.max(0, b[1] - ((e.block || 0) + (e.status.aegis || 0)));
      const rev = !e.dead && !e.boss && !b[2] && !!(e.nmSt && e.nmSt.undyingUsed);   /* 18.12.: Undying belebt im Schlag wieder -> volle HP waren Schaden, kein negativer Wert */
      if(rev) out[e.id] = {hp:b[0], blk, dead:false, rev:true};
      else if(e.hp < b[0] || blk) out[e.id] = {hp:Math.max(0, b[0] - Math.max(0, e.hp)), blk, dead:!!e.dead || e.hp <= 0}; }
  } catch(err){ console.warn('punch preview', err); }
  finally {
    for(const k of Object.keys(S)) delete S[k];
    Object.assign(S, real);
    _seed = savedSeed; uid = savedUid; AUDIO.sfx = sfx; PREVIEW = false;
  }
  return out;
}
/* 07.12. (Nutzer): Der Schlag hat Zufall (Lightning, Kartenspanne). Die Vorschau rechnet ihn mehrfach mit verschiedenem Zufall durch:
   Zahl = Spanne (min–max); Totenkopf nur, wenn er sicher toetet; Totenkopf mit "?", wenn er nur manchmal toetet. */
async function c3SimPunchRange(force){
  const N = 12, base = _seed, R = {}; let any = false;
  for(let i = 0; i < N; i++){
    const r = await c3SimPunch(force, i === 0 ? null : ((base + i * 7919) >>> 0) || (i + 1)); if(!r) return null;
    for(const id in r){ const x = r[id], t = x.hp + x.blk, o = R[id] || (R[id] = {lo:1e9, hi:-1, hlo:1e9, hhi:-1, blk:0, kills:0, revs:0, n:0}); if(x.rev) o.revs++;
      o.lo = Math.min(o.lo, t); o.hi = Math.max(o.hi, t); o.hlo = Math.min(o.hlo, x.hp); o.hhi = Math.max(o.hhi, x.hp); o.blk = Math.max(o.blk, x.blk); o.n++; if(x.dead) o.kills++; any = true; }
  }
  for(const id in R){ const o = R[id]; if(o.n < N){ o.lo = 0; o.hlo = 0; } o.dead = o.kills === N ? 'sure' : o.kills ? 'maybe' : ''; o.rev = o.revs === N ? 'sure' : o.revs ? 'maybe' : ''; }
  return R;
}
const c3Rng = (a, b) => a === b ? `${a}` : `${a}–${b}`;
const C3_REV = '<svg viewBox="0 0 24 24" width="15" height="15"><path d="M12 4a8 8 0 1 1-7.5 5.2" fill="none" stroke="#7ae0d0" stroke-width="2.6" stroke-linecap="round"/><path d="M2.5 4.5 4.6 9.6 9.6 7.6" fill="none" stroke="#7ae0d0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 9v6M9 12h6" stroke="#e8fffb" stroke-width="2.2" stroke-linecap="round"/></svg>';
const c3Rev = x => x && x.rev ? `<i class="dpk c3rev">${C3_REV}${x.rev === 'maybe' ? '<em>?</em>' : ''}</i>` : '';
const c3RevTip = x => x && x.rev ? (x.rev === 'sure' ? ' – kills it, but Undying revives it' : ' – may kill it, Undying would revive it') : '';
const c3Skull = d => d === 'sure' ? `<i class="dpk">${INC_ICON.skull}</i>` : d === 'maybe' ? `<i class="dpk dpkq">${INC_ICON.skull}<em>?</em></i>` : '';
{ const st = document.createElement('style'); st.textContent = '.dpk.c3rev{position:relative;margin-left:2px}.dpk.c3rev em{position:absolute;right:-9px;top:-7px;font:900 13px/1 Inter,sans-serif;font-style:normal;color:#ffd24a;text-shadow:0 0 2px #000}.dpk.dpkq{position:relative;opacity:.9}.dpk.dpkq em{position:absolute;right:-9px;top:-7px;font:900 13px/1 Inter,sans-serif;font-style:normal;color:#ffd24a;text-shadow:0 0 2px #000,0 1px 0 #000,1px 0 0 #000,-1px 0 0 #000}'; document.head.appendChild(st); }
function c3PunchIdleClear(){ document.querySelectorAll('.c3punchpv').forEach(x => x.remove()); }
let c3PunchTok = 0, c3PunchTimer = null, c3PunchKey = '';
function c3PunchIdle(){
  if(c3PunchTimer) return;
  c3PunchTimer = setTimeout(async () => { c3PunchTimer = null;
    try {
      const ok = inCombat() && S.phase === 'hero' && !qRunning && living().some(koWillPunch);
      if(!ok){ c3PunchIdleClear(); c3PunchKey = ''; return; }
      const key = JSON.stringify([S.round, living().map(k => [k.id, k.status.fury, k.status.power, k.status.strength, k.status.combo, k.status.reach, k.koTimes, k.maxHp, k.status.weak]), alive().map(e => [e.id, e.hp, e.block, e.status.mark, e.status.vulnerable])]);
      if(key === c3PunchKey && document.querySelector('.c3punchpv')) return;
      const tok = ++c3PunchTok; const r = await c3SimPunchRange(); if(tok !== c3PunchTok || !r) return;
      c3PunchIdleClear(); c3PunchKey = key;
      for(const e of alive()){ const x = r[e.id]; if(!x || !e.el) continue;
        const el = document.createElement('div'); el.className = 'incoming c3punchpv hit' + (x.dead === 'sure' ? ' lethal' : '');
        el.innerHTML = `<span class="c3fist">${C3_FIST}</span><b>${c3Rng(x.hlo, x.hhi)}</b>${c3Skull(x.dead)}${c3Rev(x)}`;
        el.dataset.tip = `Counter Punch (fires at the end of your turn): ${c3Rng(x.hlo, x.hhi)} damage with all current buffs${x.dead === 'sure' ? ' – lethal' : x.dead === 'maybe' ? ' – may be lethal, depends on the roll' : ''}`; el.dataset.tip += c3RevTip(x);
        e.el.appendChild(el); }
    } catch(err){ console.warn(err); }
  }, 180);
}
{ const _ru = refreshUI; refreshUI = function(){ const r = _ru.apply(this, arguments); if(!PREVIEW){ try { c3PunchIdle(); } catch(e){} } return r; }; }
{ const _dc = dmgPreviewClear; dmgPreviewClear = function(){ const r = _dc.apply(this, arguments); if(!PREVIEW) setTimeout(() => { try { c3PunchIdle(); } catch(e){} }, 0); return r; }; }

/* 08.12.: Hover ueber den Fury-Status (Counter-Punch-Tooltip) zeigt die Schadensvorschau ueber den getroffenen Gegnern.
   Rechnet den echten Schlag in PREVIEW durch (c3SimPunch mit force): unter 10 Fury mit 10 Fury, ab 10 mit der echten Fury. Nur Anzeige. */
let kofHero = null, kofTok = 0;
function kofPvClear(){ kofHero = null; kofTok++; document.body.classList.remove('kofpvon'); document.querySelectorAll('.kofpv').forEach(x => x.remove()); }
async function kofPvShow(hid){
  if(PREVIEW || qRunning || !inCombat() || S.phase !== 'hero') return;
  const h = living().find(x => x.id === hid); if(!h || h.spec !== 'knockout' || !alive().length) return;
  kofHero = hid; const tok = ++kofTok;
  const r = await c3SimPunchRange(hid); if(tok !== kofTok || kofHero !== hid || !r) return;
  document.querySelectorAll('.kofpv').forEach(x => x.remove()); document.body.classList.add('kofpvon');
  for(const e of alive()){ const x = r[e.id]; if(!x || !e.el) continue; const tot = c3Rng(x.lo, x.hi);
    const el = document.createElement('div'); el.className = 'incoming dmgprev kofpv hit' + (x.dead === 'sure' ? ' lethal' : '');
    el.innerHTML = `<span class="c3fist">${C3_FIST}</span><b>${tot}</b>${c3Skull(x.dead)}${c3Rev(x)}`;
    el.dataset.tip = `Counter Punch: ${tot} damage${x.blk ? `, up to ${x.blk} absorbed by Block` : ''}${(h.status.fury || 0) < FURY_NEED ? ` (calculated with ${FURY_NEED} Fury)` : ''}${x.dead === 'sure' ? ' – lethal' : x.dead === 'maybe' ? ' – may be lethal, depends on the roll' : ''}`; el.dataset.tip += c3RevTip(x);
    e.el.appendChild(el); }
}
document.addEventListener('mouseover', ev => {
  const f = ev.target.closest && ev.target.closest('.s-fury'), u = f && f.closest('.unit.hero, .unit');
  if(f && u){ const h = heroList().find(x => x.el === u); if(h && h.spec === 'knockout' && kofHero !== h.id) kofPvShow(h.id); }
  else if(kofHero && !(ev.target.closest && ev.target.closest('#tip'))) kofPvClear();
});
document.addEventListener('mouseleave', () => kofPvClear());
{ const _ru2 = refreshUI; refreshUI = function(){ const r = _ru2.apply(this, arguments); if(!PREVIEW && kofHero){ const id = kofHero; if(!document.querySelector('.s-fury:hover')) kofPvClear(); else { kofHero = null; kofPvShow(id); } } return r; }; }
{ const st = document.createElement('style'); st.textContent = 'body.kofpvon .c3punchpv{display:none}'; document.head.appendChild(st); }
