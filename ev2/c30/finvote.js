/* ===== 10.12. Endboss Paket 1 + 2 (Entwurf: tools/endboss_entwurf.md, Abschnitt 1.1, 1.2, 12) =====
   Paket 1: Abstimmung nach jedem Biom-Boss als Event-Bildschirm (Szenenbild je Biom, 2 bebilderte Optionskarten, Auswahl-Animation,
            Stimm-Marker). Regel unveraendert: der Run endet nur, wenn ALLE "End the Run" waehlen (Aktion 'deeper', S.deeperVote).
   Paket 2: Run-Zustand S.fin (Endboss-Phase), Abstimmung nach Raum 40 "The Abyss Is Not Done" (eigene Szene), Zweig in victory():
            Leave = Sieg wie bisher, Descend = Sanctum of the Last Hope (PLATZHALTER) -> Endboss-Kampf (PLATZHALTER: Stellvertreter-Boss),
            Niederlage dort = Run verloren (S.fin.st 'lost', Lb: won=false -> kein Win-/Clear-Bonus, Raumpunkte bleiben).
   Schalter FIN_ON: seit 0.8 AN im Build. AUS nur zum Testen: localStorage 'abyssFin' = '0' (dann endet Raum 40 wie frueher mit Sieg).
   Zustand S.fin = {st:'sanctum'|'boss'|'won'|'lost'|'left', ready:{slot:true}} (wird mit S gespeichert; Phase 'finsanctum').
   Haken (c30.py): Aktion 'deeper' (Animation + Zweig), neue Aktion 'finready', victory(): Raum-40-Boss ohne runWon solange finOpen(). */
let FIN_ON = (() => { try { return localStorage.getItem('abyssFin') !== '0'; } catch(e){ return true; } })();   // ab 0.8 (11.12.) AN; Abschalten nur zum Testen: localStorage 'abyssFin' = '0'

const finRoom = () => FIN_ON && (S.room || 0) >= ROOMS_PER_RUN;                 // Abstimmung nach Raum 40 aktiv?
const finOpen = () => finRoom() && !S.fin;                                      // Raum-40-Boss gerade besiegt, Abstimmung steht noch aus
const bvLock = {fx:false};

/* ---------------------------------------------------------------- Texte */
const BV_TXT = {
  forest:{p:["The forest falls silent. Morrgan's last shape dissolves into leaves, and the vines finally loosen their grip.", "Between the roots, a stair of old stone winds downward. The air rising from it is cold."]},
  night:{p:["The Hollow King's crown rolls across the floor and goes dark. For the first time, the moon above the crypt seems to flicker.", "Behind the throne, a sealed door has cracked open. Something below is breathing."]},
  mountain:{p:["The Aegis Colossus kneels and does not rise again. Its crystal eye fades to grey.", "Where its shield struck the ground, the mountain has split. A path leads down into the rock."]},
  desert:{p:["The sun disc cracks and sinks into the sand. Dusk settles over the dunes in a single breath.", "The sand drains away into a funnel, revealing a buried stair."]},
  citadel:{p:["The Clockwork King's machine grinds to a halt, and every gear in the city stops with it.", "A maintenance hatch hangs open. Brass ladders lead into the dark beneath the city."]},
  fin:{title:'The Abyss Is Not Done', kick:'The Last Door', p:["The last guardian falls, and for a moment the dark is perfectly quiet. Then the floor breathes. Far below, something vast turns its attention toward you.", "A narrow ledge leads to a small, lit sanctum at the edge of the deep. Beyond it there is only darkness, and whatever has been watching you all along."]}
};
const bvKey = () => finRoom() ? 'fin' : (BV_TXT[S.biome] ? S.biome : 'forest');
const bvOpts = fin => fin
  ? [{id:'go', name:'Descend Further', icon:'bvDesc', lines:['Rest at Sanctum of the Last Hope, then face what waits below. Falling there means losing the run.']},   // wie bei den Biom-Bossen: weiter links, Ende rechts
     {id:'end', name:'Leave the Abyss', icon:'bvLeave', lines:['End the run as a victory.']}]
  : [{id:'go', name:'Go Deeper', icon:'bvGo', lines:['Descend into the next biome.']},
     {id:'end', name:'End the Run', icon:'bvEnd', lines:['Leave the abyss with your victory.']}];

/* ---------------------------------------------------------------- Optionsbilder (64x64, freigestellt, dunkle Kontur, Stil wie EVI der Events) */
const BVIC = (() => {
  const O = '#140a1a';
  const G = (id, st, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const RG = (id, st, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
  const P = (d, f, w = 2.2, x = '') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
  const L = (d, c, w = 2, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const hl = d => `<path d="${d}" stroke="#fff" stroke-width="1.1" fill="none" opacity=".22" stroke-linecap="round"/>`;
  const s64 = (defs, b) => `<svg viewBox="0 0 64 64" width="64" height="64"><defs>${defs}</defs>${b}</svg>`;
  const o = {};
  /* Go Deeper: Torbogen im Fels, Stufen fuehren hinab in violettes Licht */
  o.bvGo = s64(G('bvgR', [[0, '#8a7ca8'], [1, '#3e3458']]) + G('bvgS', [[0, '#c8c0dc'], [1, '#7a7096']]) + RG('bvgL', [[0, '#e0c8ff'], [.45, '#8a5ad8'], [1, '#2a1048']], .5, .85, .7),
    P('M6 58 V26 Q6 6 32 6 Q58 6 58 26 V58Z', 'url(#bvgR)', 2.4)
    + P('M14 58 V28 Q14 14 32 14 Q50 14 50 28 V58Z', 'url(#bvgL)', 2)
    + P('M14 58 L22 50 H42 L50 58Z', 'url(#bvgS)', 1.8) + P('M22 50 L26 44 H38 L42 50Z', '#a89ec0', 1.6) + P('M26 44 L28.5 39 H35.5 L38 44Z', '#7a6e98', 1.4) + P('M28.5 39 L30 35.5 H34 L35.5 39Z', '#5a4e7a', 1.2)
    + L('M10 24 Q12 12 24 9', '#fff', 1.1, ' opacity=".2"') + L('M20 52 H44', '#fff', 1, ' opacity=".25"')
    + `<circle cx="32" cy="31" r="1.4" fill="#fff" opacity=".7"/><circle cx="27" cy="25" r=".9" fill="#fff" opacity=".5"/><circle cx="37" cy="23" r="1" fill="#fff" opacity=".5"/>`);
  /* End the Run: Siegesbanner auf dem Felsen vor der aufgehenden Sonne */
  o.bvEnd = s64(RG('bveSun', [[0, '#fff8d8'], [.6, '#ffd870'], [1, '#ffb040']]) + G('bveRock', [[0, '#9a8aa8'], [1, '#4a3e5a']]) + G('bveFlag', [[0, '#ff6a5a'], [1, '#b02a3a']], 1, 0) + G('bveGold', [[0, '#ffe9a0'], [1, '#c88a24']]),
    `<circle cx="38" cy="34" r="20" fill="#ffcf5a" opacity=".18"/>` + P('M22 40 A17 17 0 0 1 56 40Z', 'url(#bveSun)', 2.2)
    + L('M14 26 L10 22 M39 16 V11 M54 22 L58 18', '#ffcf5a', 2.2)
    + P('M4 58 L14 42 L24 46 L34 36 L46 44 L60 40 V58Z', 'url(#bveRock)', 2.4) + hl('M16 45 L23 48 M35 39 L44 45')
    + P('M25 43 V9', 'none', 3.4) + L('M25 43 V9', '#e8c070', 1.6) + `<circle cx="25" cy="8" r="2.6" fill="url(#bveGold)" stroke="${O}" stroke-width="1.6"/>`
    + P('M26 11 Q35 8 44 12 Q40 16 44 21 Q35 17 26 21Z', 'url(#bveFlag)', 2) + P('M31 13.6 L32.4 16.2 L35.2 16.4 L33 18 L33.8 20.6 L31 19 L28.6 20.6 L29.2 18 L27.4 16.4 L30 16.2Z', '#ffe27a', .9)
    + hl('M28 12.6 Q34 10.4 40 12.6'));
  /* Leave the Abyss: Leiter aus der Tiefe in eine helle Oeffnung mit Tageslicht */
  
  /* Descend Further: Sanctum-Laterne am Abgrund, darunter oeffnet sich in der Tiefe ein goldenes Auge */
  
  return o;
})();
Object.assign(EVI, BVIC);

/* Szenenbilder der Abstimmung (bv_<biom>, bv_fin): evart_1222.js */

/* ---------------------------------------------------------------- Bildschirm */
function bvHtml(fin, key){
  const T = BV_TXT[key], opts = bvOpts(fin), me = (S.party || []).find(mine), slots = playerSlots(), multi = slots.length > 1, V = S.deeperVote || {};
  const myV = me ? V[S.roles[me]] : null, n = slots.filter(sl => V[sl]).length;
  const pips = id => slots.filter(sl => V[sl] === id).map(sl => `<span class="vpip" style="--vc:${voteColor(sl)}" title="${pName(sl)}">${(pName(sl) || '?').trim().charAt(0).toUpperCase()}</span>`).join('');
  const objs = opts.map(o => ev2Obj(o, `vote${myV === o.id ? ' mine' : ''}`, multi ? pips(o.id) : '')).join('');
  const title = fin ? T.title : `${(BIOMES[S.biome] || {}).name || 'The Biome'} Cleared`, kick = fin ? T.kick : 'The Descent';
  const note = multi ? `Vote together – ${n}/${slots.length} voted. ${fin ? 'The run only ends if everyone chooses to leave.' : 'The run only ends if everyone chooses to end it.'}` : '';
  return `<div class="ev2-scroll"><div class="evx-main ev2-main"><div class="evx-kicker">${kick}</div><h1>${title}</h1><div class="evx-story">${T.p.map(p => `<p>${p}</p>`).join('')}</div>
    <div class="ev2-objs n2">${objs}</div>${note ? `<p class="evx-note">${note}</p>` : ''}</div></div>`;
}
function bvScene(cls, key, ac){
  const cls0 = 'show event evx ev2 evx-bossvote ' + cls; if(roomScreen.className !== cls0) roomScreen.className = cls0;
  roomScreen.style.setProperty('--ac', ac);
  if(!roomScreen.querySelector(`.evx-bg[data-t="bv_${key}"]`)) roomScreen.innerHTML = `<div class="evx-bg" data-t="bv_${key}">${EVBG2['bv_' + key]()}</div><div class="evx-shade"></div><div class="ev2-over"></div><div class="evx-ui"></div>`;
  return roomScreen.querySelector('.evx-ui');
}
function bvShow(){
  if(bvLock.fx) return;
  const fin = finRoom(), key = bvKey(), first = !roomScreen.classList.contains('evx-bossvote');
  const ui = bvScene(fin ? 'bv-fin' : 'bv-biome', key, fin ? '#ffcf5a' : ((BIOMES[S.biome] || {}).color || '#ffd35a'));
  const html = bvHtml(fin, key);
  if(ui._h !== html){
    const had = ui._h ? new Set([...ui.querySelectorAll('.vpip')].map(el => (el.closest('[data-v]') || {dataset:{}}).dataset.v + '|' + el.title)) : null;
    ui.innerHTML = html; ui._h = html;
    if(had) ui.querySelectorAll('.vpip').forEach(el => { if(had.has((el.closest('[data-v]') || {dataset:{}}).dataset.v + '|' + el.title)) el.style.animation = 'none'; });
  }
  const me = (S.party || []).find(mine), myV = me ? (S.deeperVote || {})[S.roles[me]] : null;
  roomScreen.querySelectorAll('.ev2-obj.vote').forEach(b => b.onclick = () => { if(!b.disabled && me && !busy() && myV !== b.dataset.v) dispatch({t:'deeper', h:me, go:b.dataset.v === 'go'}); });
  if(fin && first && !PREVIEW && !FASTFWD) try { EVOFX.snd('bell'); } catch(e){}
}
showDeeperChoice = function(){
  S.phase = 'deeper'; S.deeperVote = S.deeperVote || {}; refreshUI();
  hideAllScreens(); bvShow();
};

/* ---------------------------------------------------------------- Auswahl-Animation (bei der Aufloesung, auf jedem Client) */
{ const R = EVOFX.R;
  R['bossvote.go'] = c => { const d = 1300, m = c.o; c.dim(.45, 0, d);
    c.rise({s:100, n:16, shape:'petal', cols:['#ffe9a8', '#fff', c.ac], x:m.x, y:m.y - 10, w:140, spd:-220, size:5, life:1100, grav:420, stagger:300, spin:5});
    c.glow(m.x, m.y, 150, 'rgba(255,207,106,.8)', 100, 1000, .6); c.ring(m.x, m.y, 20, 140, c.ac, 5, 0, 800); c.snd(0, 'whoosh'); c.snd(250, 'rift'); return d; };
  R['bossvote.end'] = c => { const d = 1200, m = c.o; c.dim(.3, 0, d); c.wash('rgba(255,236,170,1)', .35, 0, d);
    c.rays(m.x, m.y - 40, 8, 'rgba(255,240,180,.9)', 260, 0, d, false, 0);
    c.rise({s:150, n:14, shape:'mote', cols:['#fff6c0', '#fff'], x:m.x, y:m.y + 20, w:120, spd:260, size:4, life:900, grav:-80, stagger:300}); c.snd(0, 'leave'); c.snd(300, 'chime'); return d; };
  R['bossvote.fin.end'] = c => { const d = 1400, m = c.o; c.dim(.25, 0, d); c.wash('rgba(255,240,190,1)', .4, 0, d);
    c.rays(m.x, m.y - 60, 10, 'rgba(255,244,200,.9)', 320, 0, d, false, 0); c.glow(m.x, m.y, 170, 'rgba(255,240,180,.9)', 0, 1100, .6);
    c.rise({s:150, n:16, shape:'mote', cols:['#fff6c0', '#fff'], x:m.x, y:m.y + 20, w:140, spd:280, size:4, life:1000, grav:-90, stagger:400}); c.snd(0, 'leave'); c.snd(300, 'chime'); return d; };
  R['bossvote.fin.go'] = c => { const d = 1800, m = c.o; c.dim(.6, 0, d, '10,2,24'); c.pulse();
    c.glow(m.x, m.y, 200, 'rgba(255,207,90,.8)', 100, 1200, .55);
    c.draw(500, 1200, (g, p) => { g.globalAlpha = Math.sin(Math.min(1, p) * Math.PI) * .8; const y = c.H * .3; g.translate(c.W / 2, y); g.fillStyle = '#ffcf5a'; g.beginPath(); g.moveTo(-170, 0); g.quadraticCurveTo(0, -40 * Math.sin(p * Math.PI), 170, 0); g.quadraticCurveTo(0, 14 * Math.sin(p * Math.PI), -170, 0); g.fill(); });
    c.ring(m.x, m.y, 30, 220, 'rgba(255,207,90,.8)', 5, 0, 900); c.shake(4, 500, 600); c.snd(0, 'rift'); c.snd(700, 'bell'); return d; };
}
async function bvResolveFx(end){
  if(PREVIEW || FASTFWD || (typeof C3SV !== 'undefined' && C3SV.resuming)) return;
  const fin = finRoom(), id = end ? 'end' : 'go', el = roomScreen.querySelector(`.ev2-obj[data-v="${id}"]`);
  bvLock.fx = true;
  try { await EVOFX.play('bossvote', (fin ? 'fin.' : '') + id, {el, v:id}); } catch(e){} finally { bvLock.fx = false; }
}

/* ---------------------------------------------------------------- Run-Zustand S.fin */
function finLeave(){ if(finRoom()) S.fin = {st:'left', ready:{}}; }
function finDescend(){            // aus der 'deeper'-Aktion: true = Zweig uebernommen
  if(!finRoom()) return false;
  S.fin = {st:'sanctum', ready:{}}; S.phase = 'finsanctum'; fin3Init();   // S.fin.st = 'sanctum' steht, bevor der Bildschirm erscheint (Hook fuer die Run-Rauten)
  hideAllScreens(); hideEventScreens(); refreshUI(); finShowSanctum(); return true;
}
function finEndRun(){             // Boss in Raum >= 40 besiegt, ohne offene Abstimmung
  if(S.fin && S.fin.st === 'boss') S.fin.st = 'won';
  return runWon();
}
function finStartBoss(){
  S.fin.st = 'boss'; S.fin.ready = {};
  return startFight('boss');      // PLATZHALTER: Stellvertreter-Boss des vierten Bioms, bis Ommathra (Paket 4) existiert
}
function finReadyAct(a){
  if(S.phase !== 'finsanctum' || !S.fin) return;
  if(a.op) return fin3Act(a);                 // Upgrade/Remove im Sanctum (c30/finsanctum.js)
  if(a.h && S.roles[a.h]) S.fin.ready[S.roles[a.h]] = !S.fin.ready[S.roles[a.h]] || !!a.on;
  if(!playerSlots().every(sl => S.fin.ready[sl])) return refreshUI();
  return finStartBoss();
}
function finShowSanctum(){ return fin3Show(); }      // Bildschirm: c30/finsanctum.js

/* Haken */
{ const _pf = postFlow; postFlow = function(){ if(S.phase === 'finsanctum'){ if(busy() || menuOpen()) return; return finShowSanctum(); } return _pf.apply(this, arguments); }; }
{ const _ss = c3SnapScreen; c3SnapScreen = function(){ const r = _ss.apply(this, arguments); try { if(S.phase === 'finsanctum') finShowSanctum(); } catch(e){} return r; }; }
{ const _em = enterMap; enterMap = function(){
    if(finOpen() && S.deeperFor !== S.room){ S.post = {}; return showDeeperChoice(); }      // nach dem Raum-40-Boss: Abstimmung statt Karte
    return _em.apply(this, arguments); }; }
{ const _df = defeat; defeat = function(){ try { if(S.fin && S.fin.st === 'boss') S.fin.st = 'lost'; } catch(e){} return _df.apply(this, arguments); }; }
{ const _rr = resetRunState; resetRunState = function(){ try { delete S.fin; } catch(e){} return _rr.apply(this, arguments); }; }

/* Optik */
{ const st = document.createElement('style'); st.id = 'bvCss'; st.textContent = `
.evx-bossvote .evx-main h1{text-shadow:0 2px 14px rgba(0,0,0,.7)}
.bv-fin .evx-bg svg .bv-deb{animation:bvDrift 9s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.bv-fin .evx-bg svg .bv-lant{animation:bvFlick 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}
.bv-fin .evx-bg svg .bv-vd{animation:bvVoid 24s ease-in-out infinite alternate}
.bv-fin .evx-bg svg .bv-neb{animation:bvNeb 22s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center}
.evx-bossvote .evx-bg svg .bv-breath{animation:bvBreath 5.2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes bvDrift{from{transform:translate(0,0) rotate(0)}to{transform:translate(10px,-14px) rotate(8deg)}}
@keyframes bvFlick{0%,100%{opacity:1}45%{opacity:.82}60%{opacity:.95}}
@keyframes bvVoid{0%{transform:translate(0,0);opacity:var(--o0)}50%{opacity:var(--o1)}100%{transform:translate(var(--dx),var(--dy));opacity:var(--o0)}}
@keyframes bvNeb{from{transform:scale(1) translate(0,0);opacity:.55}to{transform:scale(1.08) translate(-18px,8px);opacity:.9}}
@keyframes bvBreath{0%,100%{opacity:.05;transform:translateY(0) scale(.92)}50%{opacity:.22;transform:translateY(-10px) scale(1.06)}}
@media (prefers-reduced-motion:reduce){.evx-bossvote .evx-bg svg *{animation:none!important}}`; document.head.appendChild(st); }
