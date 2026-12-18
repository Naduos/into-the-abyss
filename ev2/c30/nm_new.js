/* ===== 18.12. Nightmare: 7 neue Affixe (Frenzied, Disruptive, Plated, Splitting, Hunting, Withering, Siphoning).
   Daten stehen in NM_AFX_D (nightmare.js), Symbole in nm_afx_icons.js, Aura in nm_aura.js. Hier nur Zuteilungsregeln und Wirkung.
   Determinismus: nur Zustand im Gegner/Helden (e.nmSt, h.nmDis, c.nmDis), Zufall nur ueber rng() in Aktionen/Rundenablauf. ===== */
(function(){
const has = (e, id) => typeof nmHas === 'function' && nmHas(e, id);
const pct = (n, p) => Math.max(1, Math.round(n * p / 100));
const SINGLE = new Set(['normal', 'pierce', 'splash']);                       // Angriffsarten, die Hunting auf die Beute lenkt
const typeOf = it => (it && (atkOf(it) || 'normal')) || 'normal';

/* ---------- Zuteilung ---------- */
const nmSplitOk = e => { const k = String(e.key || ''); const p = e.passive || {};
  return k.startsWith('b_') && !!BT[k.slice(2)] && !e.boss && !e.elite && !e.group && !e.minion && !e.summoner && !e.echo && !p.split && !p.regrow && !p.hpReassemble && !/burrower/.test(k) && k !== 'b_slimeking'; };
{ const _el = nmEligible; nmEligible = function(e, id, list, o){
    if(!_el.apply(this, arguments)) return false;
    if(id === 'splitting') return nmSplitOk(e);
    if(id === 'hunting') return living().length >= 2;
    return true; }; }
/* Hunting: Beute = Held mit den wenigsten HP beim Kampfaufbau (bei Gleichstand der vorderste) */
const nmLowest = () => { const L = formationLiving(); let b = null; for(const h of L) if(!b || h.hp < b.hp) b = h; return b; };
function nmHunted(e){
  if(!has(e, 'hunting')) return null;
  const id = e.nmSt && e.nmSt.hunt, h = id && S.heroes[id];
  return h && !h.dead ? h : nmLowest();                                        // Beute tot: der aktuell schwaechste (wird zu Rundenbeginn fest gespeichert)
}
window.nmHunted = nmHunted;
const nmHuntFix = () => { for(const e of alive()) if(has(e, 'hunting')){ const h = nmHunted(e); e.nmSt = e.nmSt || {}; if(h) e.nmSt.hunt = h.id; } };
{ const _f = evFightStart2; evFightStart2 = function(){ const r = _f.apply(this, arguments);
    try { nmClearDis(); if(nmOn() && !PREVIEW) nmHuntFix(); } catch(x){ console.error('nm hunt', x); } return r; }; }

/* ---------- Frenzied + Hunting: Angriffswert (gilt fuer Intent, Vorschau und Treffer) ---------- */
const nmTaunted = e => { try { return !!(dmTauntedBy(e) || tauntHero() || (e.c3duel && S.heroes[e.c3duel.by] && !S.heroes[e.c3duel.by].dead)); } catch(x){ return false; } };
{ const _am = c3AtkMod; c3AtkMod = function(e, v){
    v = _am.apply(this, arguments);
    try {
      if(e && !e.hero && e.nmAfx && v > 0){
        let m = 1;
        if(has(e, 'frenzied') && e.hp > 0 && e.hp < e.maxHp / 2) m *= 1 + (e.nmV.frenzied || 0) / 100;
        if(has(e, 'hunting') && e.intent && SINGLE.has(typeOf(e.intent)) && nmHunted(e) && !nmTaunted(e)) m *= 1 + (e.nmV.hunting || 0) / 100;
        if(m !== 1) v = Math.max(1, Math.round(v * m));
      }
    } catch(x){}
    return v; }; }
/* Hunting: Einzelangriffe zielen auf die Beute (Taunt/Duell haben Vorrang) */
{ const _at = atkTargets; atkTargets = function(e, it){
    let r = _at.apply(this, arguments);
    try {
      if(e && has(e, 'hunting') && SINGLE.has(typeOf(it)) && !nmTaunted(e)){
        const g = nmHunted(e), L = formationLiving();
        if(g && L.includes(g)){ const j = L.indexOf(g), type = typeOf(it);
          if(type === 'pierce') r = [[g, 1], ...(L[j + 1] ? [[L[j + 1], 0.5]] : [])];
          else if(type === 'splash') r = [[g, 1], ...[L[j - 1], L[j + 1]].filter(Boolean).map(x => [x, 0.5])];
          else r = [[g, 1]]; }
      }
    } catch(x){}
    return r; }; }
/* Intent-Tooltip: Beute nennen */
{ const _ih = intentHTML; intentHTML = function(e){
    const r = _ih.apply(this, arguments);
    try {
      if(r && e && has(e, 'hunting') && e.intent && e.intent.dmg && SINGLE.has(typeOf(e.intent))){
        const g = nmHunted(e);
        if(g){ const txt = nmTaunted(e) ? `Hunting <b>${heroLabel(g.id)}</b> (Taunt overrides the hunt)` : `Hunting: focuses <b>${heroLabel(g.id)}</b> (+${e.nmV.hunting}% damage)`;
          const ic = `<span class="ti">${SVG.nmHunting || ''}</span>`;
          if(r.tipHtml){ if(!nmTaunted(e)) r.tipHtml = r.tipHtml.replace('hits one random hero', 'hits the hunted hero'); r.tipHtml += `<div class="tl">${ic}<span>${txt}</span></div>`; }
          if(r.tip) r.tip += ' ' + txt.replace(/<[^>]+>/g, ''); }
      }
    } catch(x){}
    return r; }; }

/* ---------- Plated (weniger Schaden ab dem 4. Treffer je Runde), auch in PREVIEW ---------- */
{ const _ad = affixDmg; affixDmg = function(t, amount){
    let r = _ad.apply(this, arguments);
    try {
      if(r > 0 && t && !t.hero && has(t, 'plated') && S.actor && S.actor.hero && !S.dotTick && !S._thornHit){
        const st = t.nmSt || (t.nmSt = {});
        if(st.plR !== S.round){ st.plR = S.round; st.plN = 0; }
        st.plN++;
        if(st.plN > 3){ r = Math.max(1, r - (t.nmV.plated || 0)); if(!PREVIEW && st.plN === 4) try { floatText(t, 'Plated!', 'blk'); } catch(x){} }
      }
    } catch(x){}
    return r; }; }

/* ---------- Withering: Heilung auf Helden schwaecher (staerkster Withering-Gegner zaehlt, nicht stapelnd) ---------- */
const nmWither = () => { if(!nmOn() || !S.enemies) return 0; let p = 0; for(const e of S.enemies) if(has(e, 'withering')) p = Math.max(p, e.nmV.withering || 0); return p; };
window.nmWither = nmWither;
{ const _h = heal; heal = function(t, amount){
    try { if(t && t.hero && amount > 0 && !t.dead){ const p = nmWither(); if(p) amount = Math.max(1, Math.round(amount * (1 - p / 100))); } } catch(x){}
    return _h.call(this, t, amount); }; }

/* ---------- Disruptive + Siphoning: Treffer des Gegners auf Helden ---------- */
const SIPH = {power:'strength', thorns:'thorns'};                              // stehlbar: Might (wird Strength) und Thorns
{ const _dd = dealDamage; dealDamage = function(t, amount){
    const A = NMX.act, ok = !PREVIEW && A && !NMX.mute && t && t.hero && A.e && !A.e.dead && S.actor === A.e && amount > 0;
    const r = _dd.apply(this, arguments);
    try {
      if(ok && !t.dead){
        if(has(A.e, 'disruptive')){ const ds = A.ds || (A.ds = new Set());
          if(!ds.has(t)){ ds.add(t); t.nmDis = Math.min(2, (t.nmDis || 0) + 1); floatText(t, 'Disrupted', 'status-f'); } }
        if(has(A.e, 'siphoning') && r > 0){
          const L = Object.keys(SIPH).filter(k => (t.status[k] || 0) > 0);
          if(L.length){ const k = L[Math.floor(rng() * L.length)], n = Math.min(t.status[k], A.e.nmV.siphoning || 1);
            t.status[k] -= n; if(t.status[k] <= 0) delete t.status[k];
            if(k === 'thorns'){ A.e.passive = A.e.passive || {}; A.e.passive.thorns = (A.e.passive.thorns || 0) + n; } else applyStatus(A.e, SIPH[k], n); floatText(t, `${STATUS_LABEL[k] || k} −${n}`, 'status-f'); updateUnit(t); updateUnit(A.e); }
        }
      }
    } catch(x){ console.error('nm new dd', x); }
    return r; }; }
/* Disruptive: beim naechsten Ziehen kostet je ausstehendem Stoerer eine zufaellige Karte der Hand 1 mehr (bis zum Ende dieses Zuges) */
function nmClearDis(){ try { for(const h of heroList()) for(const c of [...(h.hand || []), ...(h.draw || []), ...(h.discard || []), ...(h.exhaust || [])]) if(c && c.nmDis) delete c.nmDis; } catch(x){} }
window.nmClearDis = nmClearDis;
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments); try { if(c && c.nmDis && s && typeof s.cost === 'number' && s.cost >= 0) s.cost += c.nmDis; } catch(x){} return s; }; }
{ const _dc = drawCards; drawCards = function(h, n){
    const r = _dc.apply(this, arguments);
    try {
      if(h && h.nmDis > 0 && !PREVIEW){
        let k = h.nmDis; h.nmDis = 0;
        const pool = (h.hand || []).filter(c => { const d = cardD(c); return typeof d.cost === 'number' && d.cost >= 0 && !d.unplayable && !c.nmDis; });
        while(k-- > 0 && pool.length){ const c = pool.splice(Math.floor(rng() * pool.length), 1)[0]; c.nmDis = 1; }
        try { if(typeof renderHand === 'function') renderHand(); } catch(x){}
      }
    } catch(x){ console.error('nm dis', x); }
    return r; }; }
/* Anzeige: gestoerte Karte bekommt ein Riss-Abzeichen an den Kosten und rote Kostenzahl */
{ const st = document.createElement('style'); st.textContent = `
.card.nm-dis .cost{color:#ff6a5a!important}
.card.nm-dis .nm-disb{position:absolute;left:24px;top:-9px;width:22px;height:22px;z-index:6;pointer-events:auto;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6));animation:nmDisIn .5s cubic-bezier(.3,1.5,.5,1) both}
.card.nm-dis .nm-disb>svg{width:100%;height:100%;display:block}
@keyframes nmDisIn{0%{opacity:0;transform:scale(.3) rotate(-20deg)}100%{opacity:1;transform:none}}`; document.head.appendChild(st); }
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments);
    try { if(c && c.nmDis && el && !PREVIEW){ el.classList.add('nm-dis'); const i = document.createElement('i'); i.className = 'nm-disb';
      i.innerHTML = (SVG.nmDisruptive || '').replace(/width="18" height="18"/, ''); i.dataset.tip = 'Disrupted: costs ' + c.nmDis + ' more this turn (Disruptive).'; el.appendChild(i); } } catch(x){}
    return el; }; }
{ const _tt = startTeamTurn; startTeamTurn = async function(){ try { if(nmOn()){ nmClearDis(); nmHuntFix(); } } catch(x){} return _tt.apply(this, arguments); }; }
{ const _v = victory; victory = async function(){ try { nmClearDis(); for(const h of heroList()) h.nmDis = 0; } catch(x){} return _v.apply(this, arguments); }; }

/* ---------- Splitting: beim Tod zwei kleinere Kopien ohne Affixe ---------- */
{ const _ke = killEnemy; killEnemy = function(e){
    const go = e && !e.dead && !PREVIEW && nmOn() && has(e, 'splitting') && !e.boss;
    const v = go ? (e.nmV.splitting || 25) : 0, r = _ke.apply(this, arguments);
    try {
      if(go && e.dead && !e.fled && alive().length < MAX_ENEMIES){
        const T = BT[String(e.key).slice(2)]; let at = S.enemies.indexOf(e), after = e.el;
        const hp = Math.max(1, Math.round(e.maxHp * v / 100));
        for(let k = 0; k < 2 && alive().length < MAX_ENEMIES && T; k++){
          const m = makeEnemy(T, e.mult); m.hp = m.maxHp = hp; m.nmSplit = 1; m.name = e.name;
          S.enemies.splice(++at, 0, m);
          const el = buildUnit(m, false); el.classList.add('summoned'); if(after && after.parentNode) after.after(el); else document.getElementById('enemySide').appendChild(el); after = el;
          rollIntent(m); m.intentDone = true; updateUnit(m);
        }
        floatText(e, 'Splits!', 'status-f');
        try { fitEnemySide(); } catch(x){}
      }
    } catch(x){ console.error('nm split', x); }
    return r; }; }

/* ---------- Zustand fuer Sync-Pruefung ---------- */
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const h of heroList()){ const d = (h.hand || []).filter(c => c.nmDis).map(c => c.id).join('.'); if(d || h.nmDis) t += '|nd' + h.id + ':' + (h.nmDis || 0) + ':' + d; } } catch(x){}
    return t; }; }
})();
