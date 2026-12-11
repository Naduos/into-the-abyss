/* ===== Archer-Umbau (03.12.): Mechanik des Deadeye. Karten stehen in archer_cards.js (Entwurf tools/archer_rework.md). =====
   Mark:      kein Hoechststand, Wirkung hoechstens +30 %, jeder Gegner verliert am Ende der Gegnerrunde 5 Mark (Endless Hunt: nie). Detonate zaehlt hoechstens 30 % Bonus.
   Fallen:    Deadeye-Fallen stapeln (gleiche Falle auf demselben Gegner addiert Zahlen), Crit ab 20 Mark (Passiv).
   Cover:     Heldenstatus deCover (Zahl = Schaden). Greift ein Gegner den Helden an (jeder Angreifer, den ganzen Gegnerzug), schiesst der Deadeye vorher (Eternal Vigil: mehrfach) (Mark %, Crit ab 20 Mark).
              h.deCovBy[deadeyeId] = Anteil je Deadeye (mehrere Deadeyes: Summe, Schuetze = groesster Anteil), h.deCovFired = bisherige Schuesse (Eternal Vigil).
   Safeguard: Heldenstatus deSafeguard, Block bei jeder Cover-Ausloesung.
   Zustand pro Deadeye (alles im Spielzustand, deterministisch): h.deFired (Return Fire), h.deRoof (Rooftop Perch), h.deLock (Lock On). */
const DE_ICON = (body) => `<svg width="22" height="22" viewBox="0 0 40 40">${body}</svg>`;
const DE_K = '#0a0614';
Object.assign(SVG, {
  deCoverIcon: DE_ICON(`<path d="M20 5 L33 10 V20 Q33 30 20 36 Q7 30 7 20 V10Z" fill="#2a6ab0" stroke="${DE_K}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="20" cy="19" r="8.5" fill="none" stroke="${DE_K}" stroke-width="4"/><circle cx="20" cy="19" r="8.5" fill="none" stroke="#5aff8a" stroke-width="2.2"/><path d="M20 7 V13 M20 25 V31 M8 19 H14 M26 19 H32" stroke="${DE_K}" stroke-width="3.6" stroke-linecap="round"/><path d="M20 7 V13 M20 25 V31 M8 19 H14 M26 19 H32" stroke="#5aff8a" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="19" r="1.8" fill="#ff5a5a"/>`),
  deSafeguardIcon: DE_ICON(`<path d="M20 4 L34 9 V20 Q34 31 20 37 Q6 31 6 20 V9Z" fill="#3a86d8" stroke="${DE_K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 9 L29 12.5 V20 Q29 27.5 20 32 Z" fill="#6aaaf0" opacity=".55"/><circle cx="20" cy="20" r="5" fill="#5aff8a" stroke="${DE_K}" stroke-width="1.8"/>`),
  deFocusIcon: DE_ICON(`<path d="M3 20 Q20 5 37 20 Q20 35 3 20Z" fill="#e8d8c0" stroke="${DE_K}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="20" cy="20" r="7" fill="#d8402a" stroke="${DE_K}" stroke-width="1.8"/><circle cx="20" cy="20" r="3" fill="${DE_K}"/><path d="M20 3 V8 M20 32 V37" stroke="${DE_K}" stroke-width="2.4" stroke-linecap="round"/>`),
  deCrossfireIcon: DE_ICON(`<circle cx="14" cy="15" r="8" fill="none" stroke="${DE_K}" stroke-width="4.4"/><circle cx="14" cy="15" r="8" fill="none" stroke="#ff5a5a" stroke-width="2.2"/><circle cx="26" cy="25" r="8" fill="none" stroke="${DE_K}" stroke-width="4.4"/><circle cx="26" cy="25" r="8" fill="none" stroke="#ff9a5a" stroke-width="2.2"/><path d="M14 4 V26 M3 15 H25 M26 14 V36 M15 25 H37" stroke="${DE_K}" stroke-width="3" stroke-linecap="round"/><path d="M14 4 V26 M3 15 H25 M26 14 V36 M15 25 H37" stroke="#ffe0c0" stroke-width="1.2" stroke-linecap="round"/>`),
  deRhythmIcon: DE_ICON(`<path d="M2 21 H11 L15 9 L21 32 L25 15 L28 21 H34" fill="none" stroke="${DE_K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 21 H11 L15 9 L21 32 L25 15 L28 21 H34" fill="none" stroke="#ff6a6a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 14 L38 21 L30 28Z" fill="#f0d080" stroke="${DE_K}" stroke-width="1.6" stroke-linejoin="round"/>`),
  deBrothersIcon: DE_ICON(`<path d="M3 26 L15 14 L24 20 L12 32Z" fill="#c89868" stroke="${DE_K}" stroke-width="2" stroke-linejoin="round"/><path d="M37 26 L25 14 L16 20 L28 32Z" fill="#d8a878" stroke="${DE_K}" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="9" r="4" fill="#5aff8a" stroke="${DE_K}" stroke-width="1.6"/>`),
  deTrapIIcon: DE_ICON(`<path d="M5 32 Q5 8 20 8 Q35 8 35 32" fill="none" stroke="${DE_K}" stroke-width="5" stroke-linecap="round"/><path d="M5 32 Q5 8 20 8 Q35 8 35 32" fill="none" stroke="#c8a060" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 2.5"/><circle cx="20" cy="22" r="6.5" fill="#f0e8d8" stroke="${DE_K}" stroke-width="1.8"/><circle cx="20" cy="22" r="3" fill="#d8402a" stroke="${DE_K}" stroke-width="1.2"/>`),
  deFiringIcon: DE_ICON(`<circle cx="20" cy="20" r="13" fill="none" stroke="${DE_K}" stroke-width="5.4"/><circle cx="20" cy="20" r="13" fill="none" stroke="#ff6a6a" stroke-width="3" stroke-dasharray="3.2 3.4"/><circle cx="20" cy="20" r="5" fill="#ffd24a" stroke="${DE_K}" stroke-width="1.8"/>`),
  deSteadyIcon: DE_ICON(`<rect x="12" y="8" width="16" height="22" rx="3" fill="#e8c860" stroke="${DE_K}" stroke-width="2"/><path d="M20 12 Q25 18 20 26 Q15 18 20 12Z" fill="#fff2b0" stroke="#c88a20" stroke-width="1.2"/><path d="M14 8 Q20 1 26 8 M10 34 H30" stroke="${DE_K}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M14 8 Q20 1 26 8" stroke="#8a8a98" stroke-width="1.4" fill="none"/>`),
  deEternalIcon: DE_ICON(`<circle cx="20" cy="20" r="11" fill="#1c2a1a" stroke="${DE_K}" stroke-width="2.4"/><circle cx="20" cy="20" r="11" fill="none" stroke="#5aff8a" stroke-width="1.6"/><path d="M20 3 V9 M20 31 V37 M3 20 H9 M31 20 H37 M8 8 L12 12 M32 8 L28 12 M8 32 L12 28 M32 32 L28 28" stroke="#ffd24a" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="20" r="4.4" fill="#ff5a5a" stroke="${DE_K}" stroke-width="1.6"/>`),
  deEndlessIcon: DE_ICON(`<path d="M8 28 Q3 20 10 12 Q18 6 26 11 Q33 17 31 25 Q28 31 21 31" fill="none" stroke="${DE_K}" stroke-width="5" stroke-linecap="round"/><path d="M8 28 Q3 20 10 12 Q18 6 26 11 Q33 17 31 25 Q28 31 21 31" fill="none" stroke="#d8402a" stroke-width="2.6" stroke-linecap="round"/><path d="M21 25 L12 31 L21 37Z" fill="#d8402a" stroke="${DE_K}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="20" r="3" fill="#f0e8d8" stroke="${DE_K}" stroke-width="1.4"/>`),
  deGroundIcon: DE_ICON(`<circle cx="20" cy="22" r="13" fill="#3a5a2a" stroke="${DE_K}" stroke-width="2.2"/><path d="M8 22 L11 17 L14 22 L17 17 L20 22 L23 17 L26 22 L29 17 L32 22" fill="none" stroke="#c8ccd4" stroke-width="2.2" stroke-linejoin="round"/><circle cx="20" cy="10" r="4.5" fill="#ff5a5a" stroke="${DE_K}" stroke-width="1.6"/>`),
  deLockIcon: DE_ICON(`<path d="M5 13 V5 H13 M27 5 H35 V13 M35 27 V35 H27 M13 35 H5 V27" fill="none" stroke="${DE_K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 13 V5 H13 M27 5 H35 V13 M35 27 V35 H27 M13 35 H5 V27" fill="none" stroke="#ff5a5a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="20" r="5" fill="#ffd24a" stroke="${DE_K}" stroke-width="1.8"/>`),
  deRoofIcon: DE_ICON(`<path d="M3 34 L20 14 L37 34Z" fill="#6a4a3a" stroke="${DE_K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 4 A8 8 0 1 0 31 15 A6.5 6.5 0 0 1 24 4Z" fill="#fff2b0" stroke="${DE_K}" stroke-width="1.6"/>`),
});
const DE_COVER_SHOT_NOTE = 'Crits against enemies with 20+ Marks.';
GLOSS_STATUS.push(
  ['deCoverIcon', 'Cover', 'A hero with Cover X: every enemy that attacks this hero during the enemy turn is shot first by the Deadeye for X damage (with Mark bonus, Crit against 20+ Marks). Cover fades at the start of the Deadeye\'s next turn. Several Cover cards add up to one stronger shot.'],
  ['deSafeguardIcon', 'Safeguard', 'Each time the Cover of this hero fires, the hero gains that much Block first. Fades together with Cover.']);
Object.assign(KW_TERMS, {'Cover':['Cover'], 'Safeguard':['Safeguard']});
try { KW_SCAN = null; } catch(e){}
const deShotsOf = sh => sh && sh.status.deEternal ? Math.min(3, sh.status.deEternal) : 1;
Object.assign(STATUS, {
  deCover:{icon:'deCoverIcon', tip:(n, u) => { const sh = deShooter(u), k = deShotsOf(sh), g = sh && sh.status.deSteady;
    return `Cover ${n}: each enemy that attacks this hero is shot first by the Deadeye for ${n} damage${k > 1 ? ` (${k} shots, each for the full value)` : ''}. ${DE_COVER_SHOT_NOTE} ${g ? `Does not fade, grows by ${g} each turn.` : 'Fades at the start of the Deadeye\'s next turn.'}`; }},
  deSafeguard:{icon:'deSafeguardIcon', tip:n => `Safeguard ${n}: each time this hero's Cover fires, the hero gains ${n} Block first.`},
  deFocus:{icon:'deFocusIcon', tip:n => `Hunter's Focus (power): at the start of your turn, apply ${n} Mark to the enemy with the most Marks.`},
  deCrossfire:{icon:'deCrossfireIcon', tip:n => `Crossfire (power): your Cover shots apply ${n} Mark before they hit.`},
  deRhythm:{icon:'deRhythmIcon', tip:(n, u) => `Hunter's Rhythm (power): your first Crit each turn gives you ${n} Energy${c3fx(u, 'deRhythm') ? ' and draws 1 card' : ''}.`},
  deBrothers:{icon:'deBrothersIcon', tip:n => `Brothers in Arms (power): whenever a Cover fires, the covered hero gains ${n} Might.`},
  deTrapI:{icon:'deTrapIIcon', tip:n => `Trapper's Instinct (power): whenever one of your Traps triggers, apply ${n} Mark to that enemy first and gain 1 Momentum.`},
  deFiring:{icon:'deFiringIcon', tip:n => `Firing Line (power): at the start of your turn, ALL heroes gain ${n} Cover.`},
  deSteady:{icon:'deSteadyIcon', tip:n => `Steady Vigil (power): Cover no longer fades at the start of your turn. Instead it grows by ${n}.`},
  deEternal:{icon:'deEternalIcon', tip:n => `Eternal Vigil (power): each Cover shoots ${Math.min(3, n)} times per attacker.`},
  deEndless:{icon:'deEndlessIcon', tip:n => `Endless Hunt (power): Whenever a Marked enemy dies, its Marks move to a random enemy and you draw ${n} card${n > 1 ? 's' : ''}.`},
  deGround:{icon:'deGroundIcon', tip:n => `Killing Ground (power): at the start of your turn, set a Trap on the enemy with the most Marks. When triggered: ${n} damage, Crit if it has 20+ Marks.`},
  deLock:{icon:'deLockIcon', flag:true, tip:() => 'Lock On: your next Crit card this turn Crits.'},
  deRoof:{icon:'deRoofIcon', flag:true, tip:() => 'Rooftop Perch: until your next turn, your Cover shots deal 50% more damage.'},
});
Object.assign(STATUS_LABEL, {deCover:'Cover', deSafeguard:'Safeguard', deFocus:"Hunter's Focus", deCrossfire:'Crossfire', deRhythm:"Hunter's Rhythm", deBrothers:'Brothers in Arms', deTrapI:"Trapper's Instinct",
  deFiring:'Firing Line', deSteady:'Steady Vigil', deEternal:'Eternal Vigil', deEndless:'Endless Hunt', deGround:'Killing Ground', deLock:'Lock On', deRoof:'Rooftop Perch'});
try { ['deFocus', 'deCrossfire', 'deRhythm', 'deBrothers', 'deTrapI', 'deFiring', 'deSteady', 'deEternal', 'deEndless', 'deGround'].forEach(k => RADIUS_NO_BUFF.add(k)); } catch(e){}
try { C3_FOILFX.deRhythm = [['gives you 1 Energy.', 'gives you 1 Energy <b class="up">and draws 1 card</b>.']]; } catch(e){}
STATUS.mark.tip = n => `Mark ${n}: this enemy takes +${Math.min(MARK_CAP, n)}% damage from every hit (from every hero, max +${MARK_CAP}%). Marks above ${MARK_CAP} only count for Detonate and for card thresholds. Marks do not fade.`;

/* ---------- Mark: Abbau, Detonate, Endless Hunt ---------- */
const deEndlessOn = () => living().some(h => h.status.deEndless);
function deMarkDecay(){ /* Marks verfallen nicht mehr (Nutzer 04.12.) */ }
{ const _ke = killEnemy; killEnemy = function(e){
    const m = e && !e.dead && e.status ? (e.status.mark || 0) : 0, by = m ? living().filter(h => h.status.deEndless) : [];
    const r = _ke.apply(this, arguments);
    try { if(m && by.length && e.dead && !PREVIEW){ const A = alive(); if(A.length){ const t = pick(A); applyStatus(t, 'mark', m); updateUnit(t); floatText(t, `+${m} Marks`, 'status-f');
        for(const h of by) drawCards(h, h.status.deEndless); } } } catch(x){}
    return r; }; }
/* ---------- Passiv: Crit ab 20 Mark (auch Fallen und Cover-Schuesse); Lock On ---------- */
const deCritOk = (h, t, K) => !!(t && ((t.status.mark || 0) >= 20 || (K && K.deLock)));
{ const _pre = krPre; krPre = function(h, c, s, d, target, recipient){
    const K = _pre.apply(this, arguments);
    try { if(h.status.deLock && s.crit){ K.deLock = true; delete h.status.deLock; if(!PREVIEW) updateUnit(h); }
      K.deRc = recipient && recipient.hero ? recipient : h; } catch(e){}
    return K; }; }
{ const _hit = krHit; krHit = function(h, s, t, K, amount){
    let a = _hit.apply(this, arguments);
    try { if(s.ax && s.ax.hsTriple && s.crit && deCritOk(h, t, K) && (t.status.mark || 0) >= 30) a = Math.round(a * 1.5); } catch(e){}   // Headshot: Crit dreifach ab 30 Mark
    return a; }; }
/* ---------- Fallen: Deadeye-Fallen stapeln, Trapper's Instinct ---------- */
{ const _st = c3SetTrap; c3SetTrap = function(h, e, key, v){
    const D = C3_TRAPS[key];
    if(D && D.stack && e && !e.dead){ const cur = (e.c3traps || []).find(t => t.k === key && t.by === h.id);
      if(cur){ cur.n = (cur.n || 0) + (v.n || 0); cur.m = (cur.m || 0) + (v.m || 0); cur.q = (cur.q || 0) + (v.q || 0); if(!PREVIEW){ c3TrapRender(e, key); try { AUDIO.sfx('card', 'skill'); } catch(x){} } return; } }
    return _st.apply(this, arguments); }; }
function deTrapDmg(h, e, n, extra){ c3OwnerHit(h, e, n, {crit:deCritOk(h, e)}); }
Object.assign(C3_TRAPS, {
  bellwire:{name:'Bell Wire', stack:true, tip:t => `When this enemy attacks: it takes ${t.n} damage and gets ${t.m} Mark.`,
    fire:async (h, e, t) => { deTrapDmg(h, e, t.n); if(!e.dead) applyStatus(e, 'mark', t.m); }},
  springsnare:{name:'Spring Snare', stack:true, tip:t => `When this enemy attacks: it takes ${t.n} damage (Crit if it has 20+ Marks). You gain ${t.m} Momentum.`,
    fire:async (h, e, t) => { deTrapDmg(h, e, t.n); if(h && !h.dead) gainMomentum(h, t.m); }},
  snarefield:{name:'Snare Field', stack:true, tip:t => `When this enemy attacks: it gets ${t.n} Mark and you gain ${t.m} Momentum.`,
    fire:async (h, e, t) => { applyStatus(e, 'mark', t.n); if(h && !h.dead) gainMomentum(h, t.m); }},
  beartrap:{name:'Bear Trap', stack:true, tip:t => `When this enemy attacks: it takes ${t.n} damage (Crit if it has 20+ Marks) and its attack deals 50% less.`,
    prev:(e, v) => Math.round(v * .5),
    fire:async (h, e, t) => { deTrapDmg(h, e, t.n); if(!e.dead){ e.c3atkMul = (e.c3atkMul ?? 1) * .5; if(!PREVIEW) updateUnit(e); } }},
  groundtrap:{name:'Killing Ground', stack:true, tip:t => `When this enemy attacks: it takes ${t.n} damage (Crit if it has 20+ Marks).`,
    fire:async (h, e, t) => { deTrapDmg(h, e, t.n); }},
});
for(const k of ['bellwire', 'springsnare', 'snarefield', 'beartrap', 'groundtrap']){ const D = C3_TRAPS[k], f = D.fire;
  D.fire = async function(h, e, t, ctx){ if(h && h.status.deTrapI && !e.dead){ applyStatus(e, 'mark', h.status.deTrapI); gainMomentum(h, 1); } return f.call(this, h, e, t, ctx); }; }
/* ---------- Cover ---------- */
function deShooter(u){
  const by = u && u.deCovBy; if(!by) return null;
  let best = null, bn = 0; for(const id in by){ const x = S.heroes[id]; if(x && !x.dead && by[id] > bn){ best = x; bn = by[id]; } }
  return best;
}
function deGive(src, hero, n){
  if(!hero || hero.dead || !src || !n) return;
  hero.status.deCover = (hero.status.deCover || 0) + n; hero.deCovBy = hero.deCovBy || {}; hero.deCovBy[src.id] = (hero.deCovBy[src.id] || 0) + n;
  if(!PREVIEW){ updateUnit(hero); deGainFx(hero); }
  deRefresh();
}
function deGiveSg(hero, n){ if(!hero || hero.dead || !n) return; hero.status.deSafeguard = (hero.status.deSafeguard || 0) + n; if(!PREVIEW) updateUnit(hero); }
function deRefresh(){ if(PREVIEW) return; try { for(const e of alive()) updateUnit(e); queueIncoming(); } catch(x){} }
function deGainFx(h){
  try { if(typeof COVERFX !== 'undefined' && COVERFX.gain){ COVERFX.gain(h); return; }
    const sp = h.el && (h.el.querySelector('.sprite') || h.el); if(!sp) return;
    const r = document.createElement('div'); r.className = 'decovgain'; r.innerHTML = '<svg viewBox="0 0 60 60" width="64" height="64"><circle cx="30" cy="30" r="24" fill="none" stroke="#5aff8a" stroke-width="2.4"/><path d="M30 2 V14 M30 46 V58 M2 30 H14 M46 30 H58" stroke="#5aff8a" stroke-width="2.6" stroke-linecap="round"/></svg>';
    sp.appendChild(r); setTimeout(() => r.remove(), 700); } catch(x){}
}
function deCoverExpire(dead, keepSteady){                              // zu Beginn des Zuges des Deadeye: sein Anteil verfaellt (nicht mit Steady Vigil: dann waechst er)
  const g = dead.dead ? 0 : (dead.status.deSteady || 0);                // toter Deadeye: sein Cover verschwindet (kein Wachstum)
  for(const u of heroList()){
    if(!u.status.deCover && !u.status.deSafeguard) continue;
    const by = u.deCovBy || {}, mine = by[dead.id] || 0;
    if(g){ if(mine){ by[dead.id] = mine + g; u.status.deCover += g; if(!PREVIEW) updateUnit(u); } continue; }
    if(!mine && Object.keys(by).length) continue;
    u.status.deCover = Math.max(0, (u.status.deCover || 0) - mine); delete by[dead.id];
    if(!u.status.deCover){ delete u.status.deCover; delete u.status.deSafeguard; u.deCovFired = 0; }
    if(!PREVIEW) updateUnit(u);
  }
}
function deClearCover(u){ delete u.status.deCover; delete u.status.deSafeguard; u.deCovBy = {}; u.deCovFired = 0; if(!PREVIEW) updateUnit(u); }
function deShotDmg(sh, n, e){                                          // Schaden eines Cover-Schusses (Vorschau und echt gleich)
  let v = n; if(sh.deRoof) v = Math.round(v * 1.5);
  let mk = (e.status.mark || 0) + (sh.status.deCrossfire || 0);
  const crit = mk >= 20; if(crit) v *= 2;
  v = Math.round(v * (1 + Math.min(MARK_CAP, mk) / 100));
  if(sh.status.weak) v = Math.round(v * WEAK_MULT);
  return {v, crit};
}
async function deCoverShot(hero, e, first){                          // Cover bleibt den ganzen Gegnerzug: jeder Angreifer loest K Schuesse aus, Safeguard bei jedem Schuss
  const sh = deShooter(hero); if(!sh || e.dead) return;
  const n = hero.status.deCover;
  const sg = hero.status.deSafeguard || 0;                              // Safeguard bei JEDEM Schuss (Eternal Vigil: 2-/3-mal Block)
  if(sg) gainBlock(hero, sg, true);
  if(!PREVIEW) updateUnit(hero);
  const he = histBegin(sh, `Cover shot (${hero.name})`);
  sh.deFired = true;
  const {v, crit} = deShotDmg(sh, n, e);                               // vor dem Auftragen der Crossfire-Marks (deShotDmg zaehlt sie schon mit)
  if(sh.status.deCrossfire) applyStatus(e, 'mark', sh.status.deCrossfire);
  const pa = S.actor;
  let killed = false;
  if(!PREVIEW && typeof COVERFX !== 'undefined' && COVERFX.fire){
    try { const r = await COVERFX.fire(sh, hero, e, {dmg:v, crit, onHit:(t) => { dealDamage(t, v); if(t.hp <= 0) killEnemy(t); }}); killed = !!(r && r.killed); } catch(x){ if(!e.dead){ dealDamage(e, v); if(e.hp <= 0) killEnemy(e); } }
  } else {
    if(!PREVIEW){ retrigger(sh.el, 'lunge'); await sleep(220); }
    S.actor = sh; dealDamage(e, v); S.actor = pa;
    if(!PREVIEW) retrigger(e.el, 'hit');
    if(e.hp <= 0) killEnemy(e);
  }
  S.actor = pa;
  if(sh.status.deBrothers && !hero.dead) applyStatus(hero, 'power', sh.status.deBrothers);
  histEnd(he);
  if(!PREVIEW){ updateUnit(e); deRefresh(); await sleep(180); }
}
async function deCoverFire(e, it){
  if(!e || e.dead || !it || !it.dmg) return;
  const T = atkTargets(e, it).map(x => x[0]).filter(u => u && u.hero && !u.dead && u.status.deCover > 0);
  for(const u of T){ for(let i = 0, K = deShotsOf(deShooter(u)); i < K && !e.dead && u.status.deCover > 0; i++) await deCoverShot(u, e, i === 0); }
}
/* ---------- Schadensvorschau: wer stirbt durch Cover, wie viel Schaden gibt es ---------- */
function deCoverPlan(){                                                // aus der gemeinsamen Simulation (trapprev.js cvSim): echter Ablauf Falle -> Cover
  const P = new Map(); if(PREVIEW || S.phase !== 'hero' || !alive().length) return P;
  for(const [e, R] of cvSim()){ const c = R.cover; if(!c) continue;
    P.set(e, {shot:c.dmg, blocked:c.blk, aeg:c.aeg, K:c.K, crit:c.crit, hero:S.heroes[c.hero], lethal:R.dead === 'cover', sg:c.sg}); }
  return P;
}
{ const _inc = incomingFor; incomingFor = function(h){
    if(h.dead || S.phase !== 'hero' || !alive().length || !(heroList().some(u => u.status.deCover > 0))) return _inc.apply(this, arguments);
    const P = deCoverPlan(), skip = [...P].filter(([e, o]) => o.lethal).map(([e]) => e);
    if(!skip.length) return _inc.apply(this, arguments);
    const hold = skip.map(e => [e, e.intentDone]); skip.forEach(e => { e.intentDone = true; });
    try { return _inc.apply(this, arguments); } finally { hold.forEach(([e, v]) => { e.intentDone = v; }); } }; }
/* ---------- Safeguard in der Heldenvorschau: Block, den Cover beim Angriff gibt, zaehlt der Reihe nach (Cover feuert vor dem Treffer) ----------
   cvSim liefert je Gegner den Block, den der Held durch seine Cover-Schuesse bekommt (R.gain[heldId]); die Treffer je Gegner kommen aus incomingFor mit Gegnern eins nach dem anderen (Praefix-Differenz). */
function incHeartBlk(){ let t = 0; for(const u of living()) if(u.status.heartForest) t += typeof pbAdd === 'function' ? pbAdd(u, 'heartForest', u.status.heartForest) : u.status.heartForest; return t; }   // Heart of the Forest: Block vor dem Gegnerzug (wie updateIncoming)
function incSgSeq(h, blk0, n){                                          // -> {eff, gain, src} oder null (kein Safeguard-Zugewinn)
  if(PREVIEW || h.dead || S.phase !== 'hero' || !(h.status.deSafeguard > 0)) return null;
  const M = cvSim(), A = alive().filter(e => !e.dead); let any = false;
  const gains = A.map(e => { const R = M.get(e), g = R && R.gain && R.gain[h.id] || 0; if(g) any = true; return g; });
  if(!any) return null;
  const hold = A.map(e => e.intentDone), steps = []; CVS.freeze = true;
  try {
    A.forEach(e => { e.intentDone = true; }); incomingFor(h); let len = (h._incHits || []).length;
    A.forEach((e, k) => { e.intentDone = hold[k]; incomingFor(h); const H = h._incHits || []; steps.push({gain:gains[k], hits:H.slice(len)}); len = H.length; });
  } finally { A.forEach((e, k) => { e.intentDone = hold[k]; }); CVS.freeze = false; }
  incomingFor(h);                                                       // Zustand (_incHits, Felssturz usw.) wieder wie normal
  const pois = h.status.intangible ? Math.min(1, h.status.poison || 0) : (h.status.poison || 0), tot = gains.reduce((a, g) => a + g, 0);
  let b = blk0, abs = 0; for(const st of steps){ b += st.gain; for(const v of st.hits){ const a = Math.min(b, v); b -= a; abs += a; } }
  abs += Math.min(b, pois);
  h._incSeq = {steps, src:h._incHits, pois};
  return {eff: abs >= n ? blk0 + tot : abs, gain:tot};
}
function incBlkEff(h, blk0, n){ try { const q = incSgSeq(h, blk0, n); h._incSgGain = q ? q.gain : 0; return q ? q.eff : blk0; } catch(x){ return blk0; } }
{ const _il = incLethal; incLethal = function(h, blk){
    const q = h._incSeq; if(!q || q.src !== h._incHits) return _il.apply(this, arguments);
    const hpr = incHealPerHit(h), mx = h.maxHp || h.hp; let hp = h.hp - q.pois, b = (h.block || 0) + incHeartBlk();
    if(hp <= 0) return true;
    for(const st of q.steps){ b += st.gain; for(const v of st.hits){ const a = Math.min(b, v); b -= a; hp -= v - a; if(hp <= 0) return true; if(hpr) hp = Math.min(mx, hp + hpr); } }
    return false; }; }
{ const _ui = updateIncoming; updateIncoming = function(){
    const r = _ui.apply(this, arguments);
    try { if(PREVIEW) return r;
      for(const h of heroList()){                                       // Anzeige neu, wenn Safeguard-Block zaehlt (Felssturz/Dampf: dort rechnen rockprev/ventprev mit incBlkEff)
        if(h.dead || h._incRock > 0 || h._incVent > 0) continue;
        const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box) continue;
        const n = incomingFor(h); if(!n) continue;
        const blk0 = (h.block || 0) + incHeartBlk(), blk = incBlkEff(h, blk0, n); if(blk === blk0) continue;
        const through = Math.max(0, n - blk), kind = through > 0 ? 'broken' : 'safe', lethal = incLethal(h, blk), hpr = incHealPerHit(h);
        box.className = 'incoming ' + kind;
        box.innerHTML = kind === 'broken' ? `<span class="ib">${INC_ICON.broken}<b>${blk}</b></span><span class="ir">${INC_ICON.hit}<b>${through}</b>${lethal ? `<i class="dpk">${INC_ICON.skull}</i>` : ''}</span>` : INC_ICON.safe + `<b>${n}</b>`;
        box.dataset.tip = (kind === 'safe' ? `Incoming this round: ${n} damage – fully blocked.` : `Incoming this round: ${n} damage – your Block absorbs ${blk}, ${through} damage hits your HP.`) + ` Includes ${h._incSgGain} Block from Safeguard (the Cover fires before each hit).`
          + (hpr && (h._incHits || []).length ? ` Heals ${hpr} HP per hit.` : '') + (lethal ? ' This would kill the hero!' : ''); } } catch(x){}
    try { if(PREVIEW) return r; const P = deCoverPlan();
      for(const h of heroList()){ const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(!box) continue;
        const sgN = [...P.values()].filter(o => o.hero === h).reduce((a, o) => a + o.sg, 0);
        if(sgN && box.className.includes('hit') || sgN && box.className.includes('broken')){ box.dataset.tip = (box.dataset.tip || '') + ` Safeguard: ${sgN} Block each time the Cover fires.`; } } } catch(x){}
    return r; }; }
const deCoverNote = o => `Cover shot${o.K > 1 ? 's' : ''}: −${o.shot}${cvBlk(o) ? ` (${cvBlk(o)})` : ''}${o.crit ? ' (Crit)' : ''}${o.lethal ? ' – dies to Cover, its attack is cancelled' : ''}`;
{ const _dp = dotPreview; dotPreview = function(u, el){
    const r = _dp.apply(this, arguments);
    try { if(PREVIEW || u.hero) return r; const bar = el.querySelector('.hp'); if(!bar) return r;
      const o = deCoverPlan().get(u), it = el.querySelector('.intent'); if(it){ it.classList.toggle('decovlethal', !!(o && o.lethal)); }
      if(!o){ cvBarSeg(bar, u, 'decov', 0, 0, false, []); return r; }
      cvBarSeg(bar, u, 'decov', o.shot, o.blocked + o.aeg, o.lethal, []);
      const add = deCoverNote(o);
      bar.dataset.tip = (bar.dataset.tip ? bar.dataset.tip + '; ' : '') + add; { const hx = tpSeg('decov', add); bar._tipHtml = bar._tipHtml ? bar._tipHtml + '<br>' + hx : hx; }
      if(it){ it.dataset.tip = (it.dataset.tip || '') + (it.dataset.tip ? ' | ' : '') + add; } } catch(x){}
    return r; }; }
/* updateUnit schreibt die Absicht zuletzt neu (className/Tooltip): Durchstreichen und Hinweis danach wieder setzen */
{ const _uu = updateUnit; updateUnit = function(u){
    const r = _uu.apply(this, arguments);
    try { if(!PREVIEW && u && !u.hero && u.el && S.phase === 'hero' && heroList().some(x => x.status.deCover > 0)){
        const it = u.el.querySelector('.intent');
        if(it && !it.classList.contains('hidden')){ const o = deCoverPlan().get(u); it.classList.toggle('decovlethal', !!(o && o.lethal));
          if(o){ const add = deCoverNote(o); if(!(it.dataset.tip || '').includes(add)) it.dataset.tip = (it.dataset.tip || '') + (it.dataset.tip ? ' | ' : '') + add; } } } } catch(x){}
    return r; }; }
{ const st = document.createElement('style'); st.textContent = `.intent.decovlethal{position:relative;opacity:.8}.intent.decovlethal::after{content:'';position:absolute;inset:-3px;background:linear-gradient(to top right,transparent 46%,#ff3a3a 46% 54%,transparent 54%);pointer-events:none;border-radius:6px}
.decovgain{position:absolute;left:50%;top:50%;margin:-32px 0 0 -32px;width:64px;height:64px;pointer-events:none;z-index:9;animation:decovgain .7s ease-out forwards}
@keyframes decovgain{0%{opacity:0;transform:scale(1.9)}35%{opacity:1}100%{opacity:0;transform:scale(.8)}}`; document.head.appendChild(st); }
/* Taunt-Zusatzschlag (Gegner ohne Angriff, z. B. Grave Warden mit Block/Taunt-Zug, trifft den Provokateur): Cover des Provokateurs schiesst auch dann */
{ const _ts = tauntStrike; tauntStrike = async function(e, amount){
    let args = arguments;
    try { const h0 = e && !e.dead && c3TauntTgt(e);                                  // Fallen vor Cover und Schlag (wie beim normalen Angriff); jede Falle nur einmal
      if(h0 && !h0.dead && e.c3traps && e.c3traps.length){
        const w0 = !!e.status.weak; delete e.c3atkMul; const cancel = await c3TrapsFire(e, trTauntIt(e, amount));
        let a = amount; if(e.c3atkMul != null) a = Math.round(a * e.c3atkMul); if(!w0 && e.status.weak) a = Math.round(a * WEAK_MULT); delete e.c3atkMul;
        if(e.dead){ checkHeroDeaths(); return; }
        if(cancel) return;
        args = [e, Math.max(1, a)]; } } catch(x){ console.error(x); }
    try { const h = e && !e.dead && c3TauntTgt(e);
      if(h && !h.dead && h.hero && h.status.deCover > 0){ for(let i = 0, K = deShotsOf(deShooter(h)); i < K && !e.dead && h.status.deCover > 0; i++) await deCoverShot(h, e, i === 0); if(e.dead){ checkHeroDeaths(); return; } } } catch(x){ console.error(x); }
    try { if(e && !e.dead && args[1] > 0) args = [e, Math.max(1, c3TauntPrev(e, args[1]))]; } catch(x){ console.error(x); }   // Enrage/Bribe/Silenced usw. (c3AtkMod) wirken auch auf den Zusatzschlag, wie in der Vorschau
    return _ts.apply(this, args); }; }
/* Cover: nach der Falle, vor dem eigentlichen Angriff (Einhaengen in enemyAct: archer.py) */
/* ---------- Rundenablauf: Mark-Abbau, Cover-Verfall, Machtkarten zu Zugbeginn ---------- */
{ const _rp = runPendingFx; runPendingFx = async function(){
    const r = await _rp.apply(this, arguments);
    try { deMarkDecay(); for(const h of heroList()) deCoverExpire(h); deRefresh(); } catch(x){ console.error(x); }
    return r; }; }
{ const _ks = krTurnStart; krTurnStart = function(h){
    const r = _ks.apply(this, arguments);
    try { if(h && !h.dead && h.spec === 'deadeye'){
        delete h.deRoof; delete h.status.deRoof; delete h.status.deLock; delete h.deRhythmUsed;
        if(h.status.deFocus){ const A = alive().slice().sort((a, b) => (b.status.mark || 0) - (a.status.mark || 0)); if(A[0]) applyStatus(A[0], 'mark', h.status.deFocus); }
        if(h.status.deFiring) for(const u of living()) deGive(h, u, h.status.deFiring);
        if(h.status.deGround){ const A = alive().slice().sort((a, b) => (b.status.mark || 0) - (a.status.mark || 0)); if(A[0]) c3SetTrap(h, A[0], 'groundtrap', {n:h.status.deGround, m:0}); }
        if(!PREVIEW) updateUnit(h); } } catch(x){ console.error(x); }
    return r; }; }
{ const _te = plTeamTurnEnd; plTeamTurnEnd = function(){
    const r = _te.apply(this, arguments);
    try { for(const h of heroList()){ if(h.deLock || h.status.deLock){ delete h.deLock; delete h.status.deLock; if(!PREVIEW) updateUnit(h); } if(h.deFired){ delete h.deFired; delete h.deFiredR; } } } catch(x){}   // Cover-Schuesse fallen in die Gegnerrunde, Return Fire liest das Flag im naechsten Zug: Zugende loescht es
    return r; }; }
/* ---------- Karten-Haken fuer allgemeine ax-Felder ---------- */
const deRc = K => K && K.deRc && K.deRc.hero ? K.deRc : null;
{ const _po = krPost; krPost = async function(h, c, s, d, K){
    const r = await _po.apply(this, arguments);
    try { if(h && !h.dead && h.status.deRhythm && K && K.c3anyCrit && !h.deRhythmUsed){            // Hunter's Rhythm: erster echter Crit pro Zug (nicht Cover/Fallen)
        h.deRhythmUsed = true; c3Energy(h, h.status.deRhythm); if(c3fx(h, 'deRhythm')) drawCards(h, 1); } } catch(e){ console.error(e); }
    try { const x = s.ax; if(x && !h.dead){
      const rc = deRc(K) || h;
      if(x.cov) deGive(h, rc, x.cov);
      if(x.covSelf) deGive(h, h, x.covSelf);
      if(x.covAll) for(const u of living()) deGive(h, u, x.covAll);
      if(x.sg) deGiveSg(rc, x.sg);
      if(x.sgAll) for(const u of living()) deGiveSg(u, x.sgAll);
      if(x.afterMark){ const t = K.c3t; if(t && !t.hero && !t.dead) applyStatus(t, 'mark', x.afterMark); }
      if(x.lowMark){ const A = alive(); if(A.length) applyStatus(pick(A), 'mark', x.lowMark); }
      if(x.sc){ const R = rc; for(const e of alive()) if(e.intent && e.intent.dmg && !e.frozen && !e.mindStun && !e.intentDone && atkTargets(e, e.intent).some(q => q[0] === R)) applyStatus(e, 'mark', x.sc); }
      if(x.bwMax){ const n = Math.min(x.bwMax, living().reduce((q, u) => q + (u.status.deCover || 0), 0)); if(n) gainBlock(rc, n, true); }   // Hunter's Bulwark
      if(x.glCov && K.c3anyCrit) for(const u of living()) deGive(h, u, x.glCov);
      if(x.roof){ h.deRoof = true; h.status.deRoof = 1; if(!PREVIEW) updateUnit(h); }
      if(x.dEnergyNext){ (S.pendingFx = S.pendingFx || []).push({kind:'c3ghillie', round:S.round + 1, h:h.id, n:x.dEnergyNext}); }
      if(x.rfE){ const n = Math.min(x.rfE, alive().filter(e => (e.status.mark || 0) >= 20).length); if(n) c3Energy(h, n); if(x.rfDraw) drawCards(h, x.rfDraw); }
    } } catch(e){ console.error(e); }
    return r; }; }
C3H.ghillie = {delayed:async (h, f) => { if(!h || h.dead) return; c3Energy(h, f.n || 1); }};
C3H.lockon = {post:async (h) => { h.deLock = true; h.status.deLock = 1; if(!PREVIEW) updateUnit(h); }};
C3H.retfire = {hit:(h, s, t) => h.deFired ? s.ax.rf : 0};
C3H.headshot = {};
function deVerdictBonus(x, n){ return n > 0 ? Math.min(x.vdMax, Math.max(1, Math.round(n * (x.vdPct || 100) / 100))) : 0; }
C3H.verdict = {pre:(h, c, s, d, t, r, K) => { let n = 0; for(const u of living()) n += u.status.deCover || 0; K.deVerdict = deVerdictBonus(s.ax, n); for(const u of living()) if(u.status.deCover) deClearCover(u); },
  hit:(h, s, t, K) => K.deVerdict || 0};
C3H.rhythmhunt = {pre:(h, c, s, d, t, r, K) => { K.rhM = h.status.momentum || 0; h.status.momentum = 0; if(!PREVIEW) updateUnit(h); },
  post:async (h, c, s, d, K) => { const n = Math.min(s.ax.rhMax, Math.floor((K.rhM || 0) / 2)); if(n) drawCards(h, n); if(s.ax.rhE) c3Energy(h, s.ax.rhE); }};
C3H.overdrive = {post:async (h) => { h.status.momentum = 10; if(!PREVIEW){ updateUnit(h); floatText(h, 'Momentum 10!', 'crit-f'); } }};
C3H.markpack = {post:async (h, c, s, d, K) => { const t = K.c3t; if(!t || t.hero || t.dead) return; const m = t.status.mark || 0; if(!m) return;
  for(const e of alive()) if(e !== t) applyStatus(e, 'mark', Math.min(s.ax.c3q, m)); }};
