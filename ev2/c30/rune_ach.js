/* === Runebinder-Achievements (15.12., Regel 21, vom Nutzer freigegeben): Runic Overload, Eternal Edge. Nur beobachtend (kein rng, nie in PREVIEW/Sims), keine Schwierigkeits-Abhaengigkeit. ===
   Runic Overload: eine Karte mit beiden Imprint-Slots (Amplification und Modification), je mindestens 3 Aufladungen, ausspielen. Eine Karte kann nur 2 Imprints tragen (je ein Slot), daher diese Fassung von "3 Imprints".
   Eternal Edge: 60 Edge-Zusatzschaden in einem Kampf. Gezaehlt wird nur der Edge-Zuschlag (Einzeltreffer: beim Ausspielen, Mehrfachtreffer: je Treffer ueber rbEdgeHit), nicht Eternal Inscription (permDmg). Reset in startFight.
   Solange die Klasse gesperrt ist (SB_LOCKED), werden die Definitionen nicht registriert: die Achievement-Liste und ihre Gesamtzahl bleiben unveraendert. rbAchInit() laeuft beim Laden (wenn frei) und aus rbUnlock. */
{
const ACHRB = {edge:0};
const rbaMine = h => { try { return !!h && h.spec === 'runebinder' && achMine(h.id); } catch(e){ return false; } };
const rbaOn = h => !(achOff() || PREVIEW || window.__SIM) && rbaMine(h);
const rbaAdd = (h, n) => { try { if(!(n > 0) || !rbaOn(h)) return; ACHRB.edge += n; if(ACHRB.edge >= 60) achEmit('rbAch', {k:'edge'}); } catch(e){} };
{ const _sf = startFight; startFight = function(){ ACHRB.edge = 0; return _sf.apply(this, arguments); }; }
{ const _rc = rbConsume; rbConsume = function(h, c){
    let ed = 0, ov = false;
    try { if(rbaOn(h)){ const m = rbImpOf(c); ov = !!(m && m.amp && m.mod && m.amp.ch >= 3 && m.mod.ch >= 3);
      if(m && m.amp && m.amp.t === 'edge'){ const s = stats(c); if(!s.rbEach && (s.dmg > 0 || s.dmgMax > 0)) ed = m.amp.v; } } } catch(e){}
    const r = _rc.apply(this, arguments);
    try { if(ov) achEmit('rbAch', {k:'overload'}); rbaAdd(h, ed); } catch(e){}
    return r; }; }
{ const _eh = rbEdgeHit; rbEdgeHit = function(h, s, k){
    const R = S.rb, pl = R && R.play && R.play[s.rbCid], n0 = pl && pl.hit ? pl.hit.n : 0, r = _eh.apply(this, arguments);
    try { if(pl && pl.hit && pl.hit.n > n0) rbaAdd(h, r); } catch(e){}
    return r; }; }
window.rbAchInit = function(){ if(window.__rbAchOn || SB_LOCKED.includes('runebinder')) return; window.__rbAchOn = 1;
  achAdd('subclasses', 'sp_runebinder_1', 'Runic Overload', 'Runebinder: play a card carrying 2 Imprints with at least 3 charges each.', {on:['rbAch'], check:(e, d) => d.k === 'overload'});
  achAdd('subclasses', 'sp_runebinder_2', 'Eternal Edge', 'Runebinder: deal 60 bonus damage with Edge in one fight.', {on:['rbAch'], check:(e, d) => d.k === 'edge'});};
{ const _ul = window.rbUnlock; if(_ul) window.rbUnlock = function(){ const r = _ul.apply(this, arguments); window.rbAchInit(); return r; }; }
window.rbAchInit();
const frame = (p, inner) => `<svg viewBox="0 0 64 64" width="54" height="54" class="ach-ic"><defs><linearGradient id="${p}_f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b48ae6"/><stop offset="1" stop-color="#5a2f8a"/></linearGradient><radialGradient id="${p}_r" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#4a2f73"/><stop offset="1" stop-color="#1a1230"/></radialGradient></defs><circle cx="32" cy="32" r="29.5" fill="url(#${p}_f)" stroke="#1a1420" stroke-width="2.5"/><circle cx="32" cy="32" r="26.4" fill="none" stroke="#d6b8f5" stroke-width="1.1" opacity=".7"/><circle cx="32" cy="32" r="23.2" fill="url(#${p}_r)" stroke="#1a1420" stroke-width="2"/><path d="M12 20 Q17 9 30 5.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.4"/>${inner}</svg>`;
/* Overload: Karte mit zwei leuchtenden Runenplaketten (Amplification gold, Modification violett), uebervoll geladen (Funken) */
ACH_ICONS['sp_runebinder_1'] = frame('rba1', `<rect x="20" y="14" width="24" height="35" rx="3.2" fill="#2a1d44" stroke="#1a1420" stroke-width="2.4"/><rect x="23" y="17" width="18" height="29" rx="1.8" fill="none" stroke="#9a7ad0" stroke-width="1" opacity=".7"/><circle cx="27.6" cy="38.5" r="5.2" fill="#ffb04a" stroke="#1a1420" stroke-width="2"/><circle cx="36.4" cy="38.5" r="5.2" fill="#c88aff" stroke="#1a1420" stroke-width="2"/><path d="M27.6 35.6V41.4M25 38.5H30.2" stroke="#fff3d8" stroke-width="1.4" stroke-linecap="round"/><path d="M36.4 35.8L38.4 38.5L36.4 41.2L34.4 38.5Z" fill="#fff" opacity=".85"/><path d="M32 20L28.8 27H32.6L30.6 33L36 25.4H32.4L34.4 20Z" fill="#ffd24a" stroke="#1a1420" stroke-width="1.6" stroke-linejoin="round"/><path d="M15 21L17 24M49 22L47 25M14 33L11.6 33.6M50 34L52.6 34.4M17 45L15.4 47.4M47 46L48.6 48.4" stroke="#ffe27a" stroke-width="2" stroke-linecap="round"/>`);
/* Eternal Edge: Klinge mit glühender Edge-Rune, Funkenspur */
ACH_ICONS['sp_runebinder_2'] = frame('rba2', `<path d="M45 12L50 17L28 41L22 43L21 37Z" fill="#e8eef8" stroke="#1a1420" stroke-width="2.4" stroke-linejoin="round"/><path d="M44 15L47 18L26 40" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".7"/><path d="M17 41L25 49M14 49L22 41L25 45" fill="none" stroke="#1a1420" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 41L25 49M14 49L22 41L25 45" fill="none" stroke="#c9904a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(35 27) rotate(40)"><path d="M0-6L3.6 4L0 1.6L-3.6 4ZM0-2V1.6" fill="none" stroke="#1a1420" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M0-6L3.6 4L0 1.6L-3.6 4ZM0-2V1.6" fill="none" stroke="#ff6a4a" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></g><path d="M16 22L18 25M23 15L24 18M12 31L9.6 31.6" stroke="#ff8a4a" stroke-width="2" stroke-linecap="round"/><path d="M50 36L52 38.4L50 40.8L48 38.4Z" fill="#ffd24a" stroke="#1a1420" stroke-width="1"/>`);
}
