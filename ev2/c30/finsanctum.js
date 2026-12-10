/* ===== 10.12. Endboss Paket 3: Sanctum of the Last Hope (Entwurf: tools/endboss_entwurf.md, Abschnitt 1.3) =====
   Ersetzt den Platzhalter in finvote.js (Phase 'finsanctum'). Keine Heilung. Je Held: 1 Karte upgraden (kostenlos, einmal),
   1 Karte entfernen (kostenlos, einmal), eigener Shop (beliebig oft, solange das Gold reicht), Gem Bench (Gems fusen und einsetzen).
   Aktionen laufen ueber 'finready' mit a.op: 'up' / 'rm' (ohne op = Ready umschalten). Speichern/Laden: alles Aktionen im Protokoll,
   Laden mitten im Sanctum spielt sie nach; die Bildschirm-Ansicht (fin3View) ist lokal und startet immer auf der Stationsreihe.
   Zustand: S.fin.hero[heldId] = {up, rm}; S.post[heldId] = Shop-Daten (kind 'shop'), damit Shop und Gem-Fenster unveraendert laufen.
   Run-Rauten-Hook: S.fin.st = 'sanctum' wird in finDescend() gesetzt, bevor der Bildschirm erscheint (danach 'boss'). */
let fin3View = 'main', fin3Last = null, fin3Sel = null, fin3Lock = false;

/* ---------------------------------------------------------------- Zustand */
const fin3Heroes = () => (S.party || []).filter(id => S.heroes[id]);
const fin3Mine = () => fin3Heroes().filter(id => mine(id));
const fin3Cur = () => { const m = fin3Mine(); return m.includes(fin3Sel) ? fin3Sel : (m[0] || null); };
const fin3St = id => ((S.fin && S.fin.hero) || {})[id] || {up:0, rm:0};
const fin3Rm = h => h.deck.filter(c => !cardD(c).punchCard && !cardD(c).noRemove);
const fin3CanUp = h => h.deck.some(canUpgrade);
const fin3CanRm = h => c3DeckLen(h) > MIN_DECK && fin3Rm(h).length > 0;
function fin3Init(){                       // aus finDescend(): in der Aktion 'deeper', auf jedem Client gleich (rng im Gleichschritt)
  S.fin.hero = {}; S.post = {}; fin3View = 'main'; fin3Last = null; fin3Sel = null;
  for(const id of fin3Heroes()){
    const h = S.heroes[id]; S.fin.hero[id] = {up:0, rm:0};
    S.post[id] = {kind:'shop', shop:makeShop(h), picked:true, gemsDone:true, shopDone:true, ready:false, sanct:true};
  }
}
function fin3Act(a){                       // Aktionen 'finready' mit op
  if(S.phase !== 'finsanctum' || !S.fin) return;
  const h = S.heroes[a.h], sl = S.roles[a.h]; if(!h || !S.fin.hero) return;
  const fs = S.fin.hero[a.h] || (S.fin.hero[a.h] = {up:0, rm:0});
  if(S.fin.ready[sl]) return;              // bereit: erst Ready zuruecknehmen
  if(a.op === 'up'){
    const c = h.deck.find(x => x.id === a.card); if(fs.up || !c || !canUpgrade(c)) return;
    c.upgraded = true; fs.up = 1;
    try { if(typeof sgRun === 'function'){ const R = sgRun(h); if(R && R.extraUp > 0){ R.extraUp--; fs.up = 0; } } } catch(e){}   // Soulforger: zusaetzliches Upgrade
  } else if(a.op === 'rm'){
    const c = h.deck.find(x => x.id === a.card); if(fs.rm || !c) return;
    if(evRemoveCard(h, a.card)) fs.rm = 1;
  }
}

/* ---------------------------------------------------------------- Bilder */
const SNC_K = '#0e0414', snc2 = v => Math.round(v * 100) / 100, sncH = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const sncLantern = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="snc-lant"><circle r="46" fill="#ffcf5a" opacity=".16"/><circle r="24" fill="#ffcf5a" opacity=".2"/></g>
  <path d="M0 -40 V-26" stroke="${SNC_K}" stroke-width="3"/><path d="M-10 -26 H10 L8 -20 H-8Z" fill="#5a4220" stroke="${SNC_K}" stroke-width="2"/>
  <path d="M-11 -20 H11 L13 14 H-13Z" fill="#ffe08a" stroke="${SNC_K}" stroke-width="2.6" stroke-linejoin="round"/><path d="M-4 -16 V10 M4 -16 V10" stroke="#c89a3a" stroke-width="1.6"/><path d="M-6 -2 Q0 -14 6 -2 Q6 6 0 8 Q-6 6 -6 -2Z" fill="#fff6d0"/>
  <path d="M-15 14 H15 L12 20 H-12Z" fill="#5a4220" stroke="${SNC_K}" stroke-width="2"/><path d="M-8 -17 L-9 4" stroke="#fff" stroke-width="1.4" opacity=".6" stroke-linecap="round"/></g>`;
const sncEye = (cx, cy, rx, op) => `<g opacity="${op}" class="snc-eye"><path d="M${cx - rx} ${cy} Q${cx} ${cy - rx * .42} ${cx + rx} ${cy} Q${cx} ${cy + rx * .38} ${cx - rx} ${cy}Z" fill="#14061e" opacity=".55"/>
  <path d="M${cx - rx} ${cy} Q${cx} ${cy - rx * .42} ${cx + rx} ${cy}" fill="none" stroke="#4a2a6a" stroke-width="6"/><path d="M${cx - rx} ${cy} Q${cx} ${cy + rx * .38} ${cx + rx} ${cy}" fill="none" stroke="#2a1a3a" stroke-width="4"/><path d="M${cx - rx * .6} ${cy + 2} Q${cx} ${cy + 10} ${cx + rx * .6} ${cy + 2}" fill="none" stroke="#ffcf5a" stroke-width="3.4" opacity=".8"/>
  <ellipse cx="${cx}" cy="${cy + 4}" rx="${rx * .1}" ry="3.2" fill="#ffcf5a" opacity=".7"/></g>`;
const sncFog = (y, h, col, op, n, seed) => { let o = ''; for(let i = 0; i < n; i++){ const x = sncH(i + seed) * 1400 - 60, w = 220 + sncH(i * 3 + seed) * 300; o += `<ellipse cx="${snc2(x)}" cy="${snc2(y + (sncH(i * 7 + seed) - .5) * h)}" rx="${snc2(w)}" ry="${snc2(28 + sncH(i * 5 + seed) * 30)}" fill="${col}" opacity="${snc2(op * (.6 + sncH(i + 9) * .4))}"/>`; } return o; };
EVBG2.bv_sanctum = () => {
  let sp = ''; for(let i = 0; i < 26; i++) sp += `<circle class="snc-spark" style="animation-delay:-${snc2(sncH(i + 20) * 9)}s;animation-duration:${snc2(6 + sncH(i + 31) * 6)}s" cx="${snc2(470 + sncH(i) * 340)}" cy="${snc2(420 + sncH(i + 9) * 240)}" r="${snc2(1 + sncH(i + 4) * 2)}" fill="#ffe9a8" opacity="${snc2(.35 + sncH(i + 2) * .5)}"/>`;
  const pillar = x => `<path d="M${x - 34} 720 V150 Q${x} 128 ${x + 34} 150 V720Z" fill="#2a1840" stroke="${SNC_K}" stroke-width="3"/><path d="M${x - 26} 720 V160" stroke="#3e2658" stroke-width="5"/><path d="M${x - 44} 150 H${x + 44} V128 H${x - 44}Z" fill="#3a2452" stroke="${SNC_K}" stroke-width="3"/><path d="M${x - 44} 690 H${x + 44} V720 H${x - 44}Z" fill="#3a2452" stroke="${SNC_K}" stroke-width="3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id="sncWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1026"/><stop offset="1" stop-color="#2a1840"/></linearGradient>
    <radialGradient id="sncArch" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#1a0a28"/><stop offset="1" stop-color="#060208"/></radialGradient>
    <radialGradient id="sncGlow" cx=".5" cy=".85" r=".6"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".5"/><stop offset=".5" stop-color="#ffcf5a" stop-opacity=".12"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>
    <radialGradient id="sncPool" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#fff2c0"/><stop offset=".6" stop-color="#ffcf5a"/><stop offset="1" stop-color="#c88a2a"/></radialGradient>
    <linearGradient id="sncFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e1c44"/><stop offset="1" stop-color="#140a1e"/></linearGradient></defs>
  <rect width="1280" height="720" fill="url(#sncWall)"/>
  ${Array.from({length:9}, (_, r) => Array.from({length:14}, (_, c) => `<rect x="${c * 96 + (r % 2) * 48 - 48}" y="${r * 56}" width="94" height="54" rx="4" fill="#22163a" stroke="#160c22" stroke-width="2" opacity=".55"/>`).join('')).join('')}
  <path d="M440 720 V300 Q440 70 640 40 Q840 70 840 300 V720Z" fill="#3a2452" stroke="${SNC_K}" stroke-width="4"/>
  <path d="M470 720 V310 Q470 100 640 72 Q810 100 810 310 V720Z" fill="url(#sncArch)" stroke="${SNC_K}" stroke-width="3"/>
  ${sncFog(420, 120, '#3a2a50', .25, 6, 3)}
  ${sncEye(640, 250, 110, .7)}
  ${pillar(250)}${pillar(1030)}
  <rect width="1280" height="720" fill="url(#sncGlow)"/>
  <path d="M0 520 H1280 V720 H0Z" fill="url(#sncFloor)"/>
  ${[0, 1, 2].map(i => `<path d="M${200 + i * 60} ${540 + i * 34} H${1080 - i * 60} V${560 + i * 34} H${200 + i * 60}Z" fill="#3a2452" stroke="${SNC_K}" stroke-width="2.6"/><path d="M${206 + i * 60} ${543 + i * 34} H${1074 - i * 60}" stroke="#5a3e78" stroke-width="2"/>`).join('')}
  <ellipse cx="640" cy="672" rx="260" ry="44" fill="#1a0e26" stroke="${SNC_K}" stroke-width="4"/><g class="snc-pool"><ellipse cx="640" cy="670" rx="236" ry="34" fill="url(#sncPool)"/></g>
  <path d="M470 668 Q560 660 640 664 M700 676 Q760 672 800 676" stroke="#fffbe8" stroke-width="2.4" opacity=".7" stroke-linecap="round" fill="none"/>${sp}
  ${sncLantern(190, 470, 1.1)}${sncLantern(1090, 470, 1.1)}
  <path d="M150 500 H230 V720 H150Z M1050 500 H1130 V720 H1050Z" fill="#2a1840" stroke="${SNC_K}" stroke-width="3"/>
  </svg>`;
};
(() => {
  const K = SNC_K, I = (body, defs = '') => `<svg viewBox="0 0 64 64" width="64" height="64"><defs>${defs}</defs>${body}</svg>`;
  EVI.sncUp = I(`<path d="M10 46 H54 L50 54 H14Z" fill="#4a4c5a" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 38 H48 Q58 38 58 32 H44 L40 38" fill="#6a6c7a" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 38 H36 V46 H20Z" fill="#3a3c48" stroke="${K}" stroke-width="2"/>
    <g transform="rotate(-10 30 20)"><rect x="20" y="4" width="20" height="28" rx="3" fill="#c83a3a" stroke="${K}" stroke-width="2.2"/><rect x="23.5" y="8" width="13" height="11" rx="1.5" fill="#ffe9a8" stroke="${K}" stroke-width="1.4"/><path d="M30 24 l3 3 l-3 3 l-3 -3Z" fill="#ffe08a" stroke="${K}" stroke-width="1"/></g>
    <path d="M46 8 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2Z" fill="#ffe08a" stroke="${K}" stroke-width="1.2"/><path d="M12 40 H40" stroke="#a8aab8" stroke-width="1.4" opacity=".8"/>`);
  EVI.sncRm = I(`<path d="M18 50 Q14 40 22 32 Q20 42 28 44 Q24 32 34 22 Q34 36 42 38 Q44 30 40 24 Q52 34 46 50Z" fill="url(#sncFire)" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
    <g transform="rotate(18 32 30)"><rect x="22" y="14" width="18" height="26" rx="3" fill="#7a4ab0" stroke="${K}" stroke-width="2.2"/><rect x="25" y="18" width="12" height="9" rx="1.4" fill="#d8c8f0" stroke="${K}" stroke-width="1.2"/><path d="M22 34 L27 30 L31 35 L36 29 L40 33 V40 H22Z" fill="#2a1638" opacity=".85"/></g>
    <path d="M12 54 H52" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M12 54 H52" stroke="#5a4a3a" stroke-width="2" stroke-linecap="round"/>`,
    `<linearGradient id="sncFire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".5" stop-color="#ff8a2a"/><stop offset="1" stop-color="#c83a1a"/></linearGradient>`);
  EVI.sncShop = I(`<path d="M18 22 Q32 14 46 22 L50 52 Q32 60 14 52Z" fill="url(#sncBag)" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 22 Q32 28 44 22" fill="none" stroke="${K}" stroke-width="2.2"/><path d="M22 18 Q26 10 32 12 Q38 10 42 18" fill="#8a5a2a" stroke="${K}" stroke-width="2"/>
    <circle cx="32" cy="40" r="8" fill="#ffd23a" stroke="${K}" stroke-width="2"/><path d="M32 35 V45 M29 37.5 H34 Q35.5 37.5 35.5 39 Q35.5 40.5 34 40.5 H30 Q28.5 40.5 28.5 42 Q28.5 43.5 30 43.5 H35" fill="none" stroke="#8a5a10" stroke-width="1.6"/>
    <circle cx="50" cy="16" r="5" fill="#ffd23a" stroke="${K}" stroke-width="1.8"/><circle cx="12" cy="44" r="4" fill="#ffd23a" stroke="${K}" stroke-width="1.6"/><path d="M22 26 Q20 36 21 46" stroke="#e8b878" stroke-width="1.6" fill="none" opacity=".6" stroke-linecap="round"/>`,
    `<linearGradient id="sncBag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c88a4a"/><stop offset="1" stop-color="#7a4a1a"/></linearGradient>`);
  EVI.sncGem = I(`<path d="M8 50 H56 V56 H8Z" fill="#5a4a6a" stroke="${K}" stroke-width="2"/>
    <path d="M14 34 L20 26 H30 L34 34 L24 46Z" fill="url(#sncG1)" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path d="M14 34 H34 M20 26 L24 34 L30 26" stroke="${K}" stroke-width="1" opacity=".55" fill="none"/>
    <path d="M32 30 L38 22 H48 L52 30 L42 42Z" fill="url(#sncG2)" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path d="M32 30 H52 M38 22 L42 30 L48 22" stroke="${K}" stroke-width="1" opacity=".55" fill="none"/>
    <path d="M33 12 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2Z" fill="#fff2c0" stroke="${K}" stroke-width="1.2"/><path d="M28 36 Q33 30 38 34" fill="none" stroke="#ffe08a" stroke-width="2" stroke-dasharray="2 2"/>
    <circle cx="32" cy="50" r="4.5" fill="#1a1020" stroke="#c8a878" stroke-width="1.6"/><path d="M18 30 L20 28" stroke="#fff" stroke-width="1.4" opacity=".8"/>`,
    `<linearGradient id="sncG1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8af0ea"/><stop offset="1" stop-color="#2a8a9a"/></linearGradient><linearGradient id="sncG2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8aa8"/><stop offset="1" stop-color="#b02a4a"/></linearGradient>`);
})();

/* ---------------------------------------------------------------- Auswahl-Animation (Station anklicken) */
{ const R = EVOFX.R;
  R['sanct.up'] = c => { const d = 700, m = c.o; c.dim(.3, 0, d); c.glow(m.x, m.y, 130, 'rgba(255,224,138,.9)', 0, 600, .6, true);
    c.burst(m.x, m.y, {n:16, shape:'spark', cols:['#ffe08a', '#fff'], spd:300, size:5, life:550, grav:200, front:true}); c.ring(m.x, m.y, 16, 110, 'rgba(255,224,138,.8)', 4, 0, 500, true); c.snd(0, 'clang'); c.snd(220, 'chime'); return d; };
  R['sanct.rm'] = c => { const d = 700, m = c.o; c.dim(.35, 0, d); c.glow(m.x, m.y, 120, 'rgba(255,138,42,.85)', 0, 600, .55, true);
    c.rise({n:16, shape:'mote', cols:['#ffb04a', '#ff6a2a', '#fff3a0'], x:m.x, y:m.y + 10, w:60, spd:240, size:4, life:650, grav:-60, stagger:200}); c.snd(0, 'whoosh'); return d; };
  R['sanct.shop'] = c => { const d = 700, m = c.o; c.dim(.25, 0, d); c.glow(m.x, m.y, 120, 'rgba(255,200,58,.8)', 0, 600, .5, true);
    c.burst(m.x, m.y - 20, {n:7, shape:'coin', cols:['#ffc83a'], spd:360, dir:-Math.PI / 2, spread:1.6, size:8, life:700, grav:800, front:true}); c.snd(0, 'sfx:coin'); return d; };
  R['sanct.gem'] = c => { const d = 700, m = c.o; c.dim(.3, 0, d); c.glow(m.x, m.y, 130, 'rgba(138,240,234,.8)', 0, 600, .55, true);
    c.burst(m.x, m.y, {n:14, shape:'spark', cols:['#8af0ea', '#ff8aa8', '#fff'], spd:280, size:5, life:550, grav:120, front:true}); c.ring(m.x, m.y, 16, 100, 'rgba(138,240,234,.8)', 4, 0, 500, true); c.snd(0, 'gem'); return d; };
}

/* ---------------------------------------------------------------- Bildschirm */
function fin3Unused(){                     // eigene Helden mit offenen Gratis-Stationen
  const o = [];
  for(const id of fin3Mine()){ const h = S.heroes[id], fs = fin3St(id), t = [];
    if(!fs.up && fin3CanUp(h)) t.push('a free upgrade'); if(!fs.rm && fin3CanRm(h)) t.push('a free removal');
    if(t.length) o.push(`${h.name} still has ${t.join(' and ')}.`); }
  return o;
}
function fin3Main(){
  const heroes = fin3Heroes(), slots = playerSlots(), multi = slots.length > 1, R = S.fin.ready || {};
  const cur = fin3Cur(), h = cur ? S.heroes[cur] : null, fs = fin3St(cur), myR = cur ? !!R[S.roles[cur]] : false;
  if(fin3Last !== 'main'){ hideAllScreens(); fin3Last = 'main'; }
  const ui = bvScene('bv-fin bv-sanctum', 'sanctum', '#ffcf5a');
  if(cur){ S.uiHero = cur; try { updateCounters(); hudGold(); } catch(e){} }
  const used = k => heroes.filter(i => fin3St(i)[k]).map(i => ev2Tok(S.heroes[i])).join('');
  const lock = myR ? 'Undo Ready first' : '';
  const o = h ? [
    {id:'up', name:'Upgrade', icon:'sncUp', lines:['Upgrade 1 card.', 'Free, once'], off:fs.up ? 'Done' : lock || (fin3CanUp(h) ? '' : 'Nothing to upgrade'), top:used('up')},
    {id:'rm', name:'Remove', icon:'sncRm', lines:['Remove 1 card from your deck.', 'Free, once'], off:fs.rm ? 'Done' : lock || (fin3CanRm(h) ? '' : c3DeckLen(h) <= MIN_DECK ? 'The deck is at its minimum' : 'Nothing to remove'), top:used('rm')},
    {id:'shop', name:'Shop', icon:'sncShop', lines:['Buy cards and gems.', `${h.gold} Gold`], off:lock, top:''},
    {id:'gem', name:'Gem Bench', icon:'sncGem', lines:['Fuse gems you bought and socket them.', `${h.gems.length} in the bag`], off:lock || (h.gems.length ? '' : 'No gems in the bag'), top:''}] : [];
  const objs = o.map(x => ev2Obj(x, 'snc-st' + (x.off === 'Done' ? ' snc-done' : ''), x.top)).join('');
  const strip = heroes.map(id => { const hh = S.heroes[id], st = fin3St(id), rd = R[S.roles[id]], my = mine(id);
    return `<button class="ev2-hero snc-hero${cur === id ? ' cur' : ''}${rd ? ' done' : ''}" data-h="${id}" ${my && heroes.length > 1 ? '' : 'disabled'}>${heroPortrait(id, 30, true)}<span><b>${hh.name}</b><small>${hh.gold} Gold</small>
      <i><em class="snc-pip${st.up ? ' on' : ''}">Upgrade</em><em class="snc-pip${st.rm ? ' on' : ''}">Remove</em><em class="snc-pip rdy${rd ? ' on' : ''}">Ready</em></i></span></button>`; }).join('');
  const pips = slots.filter(sl => R[sl]).map(sl => `<span class="vpip" style="--vc:${voteColor(sl)}" title="${pName(sl)}">${(pName(sl) || '?').trim().charAt(0).toUpperCase()}</span>`).join('');
  const nR = slots.filter(sl => R[sl]).length, un = fin3Unused();
  const hint = myR ? 'Waiting for the others. Click Ready again to change something.' : '';   // offene Gratis-Stationen zeigen die Helden-Fenster (Upgrade/Remove/Ready)
  const html = `<div class="ev2-scroll"><div class="evx-main ev2-main"><div class="evx-kicker">Sanctum</div><h1>Sanctum of the Last Hope</h1>
    <div class="evx-story"><p>One last rest before the deep. Prepare well.</p><p class="evx-rules">Each hero may upgrade one card and remove one card for free. The shop and the Gem Bench stay open until you are ready.</p></div>
    <div class="ev2-heroes snc-strip">${strip}</div><div class="ev2-objs n4">${objs}</div>
    <div class="evx-btns"><button class="evx-btn pri bv-ready${myR ? ' mine' : ''}" id="sncReady">${myR ? 'Ready (click to undo)' : 'Ready'}<span class="ev2-bpips">${multi ? pips : ''}</span></button></div>
    <p class="evx-note">${multi ? `Everyone must be ready (${nR}/${slots.length}). ` : ''}${hint}</p></div></div>`;
  if(ui._h !== html){ ui.innerHTML = html; ui._h = html; }
  ui.querySelectorAll('.snc-hero').forEach(b => b.onclick = () => { if(b.disabled) return; fin3Sel = b.dataset.h; fin3Last = null; ui._h = null; fin3Show(); });
  ui.querySelectorAll('.ev2-obj.snc-st').forEach(b => b.onclick = () => { if(!b.disabled) fin3Pick(b.dataset.v, b); });
  const rb = $('#sncReady'); if(rb) rb.onclick = () => {
    const me = fin3Mine()[0]; if(!me || busy()) return;
    const go = () => dispatch({t:'finready', h:me}), u = fin3Unused();
    if(!myR && u.length) fin3Box('Ready to descend?', u.join(' ') + ' Continue anyway?', 'Ready', null, go); else go(); };
}
async function fin3Pick(id, el){
  if(fin3Lock || busy()) return; const cur = fin3Cur(); if(!cur) return; fin3Lock = true;
  try { if(!PREVIEW && !FASTFWD) await EVOFX.play('sanct', id, {el, v:id}); } catch(e){} finally { fin3Lock = false; }
  if(S.phase !== 'finsanctum') return;
  const p = S.post[cur]; if(id === 'shop' && p) p.shopDone = false; if(id === 'gem' && p) p.gemsDone = false;
  fin3View = id; fin3Last = null; fin3Show();
}
function fin3Box(title, text, yes, c, onConfirm){      // wie showUpgradePreview (liegt ueber dem Raum-Bildschirm, anders als #confirm)
  const box = document.createElement('div'); box.id = 'upPreview';
  box.innerHTML = `<div class="upp-inner"><h2>${title}</h2>${c ? '<div class="upp-cards"><div class="upp-old"></div></div>' : ''}
    <p class="evx-note" style="margin:8px 0">${text}</p><div class="mrow"><button class="mbtn" id="uppYes">${yes}</button></div></div>`;
  if(c) box.querySelector('.upp-old').appendChild(makeCard(c)); $('#stage').appendChild(box);
  const close = dismissable(box); box.querySelector('#uppYes').onclick = () => { close(); onConfirm(); };
}
/* Karten waehlen (Upgrade / Remove), Aufbau wie am Lagerfeuer */
function fin3Grid(kind){
  const cur = fin3Cur(), h = S.heroes[cur], fs = fin3St(cur), up = kind === 'up';
  if(S.fin.ready[S.roles[cur]] || (up ? fs.up : fs.rm)){ fin3View = 'main'; return fin3Main(); }
  if(fin3Last !== kind){ hideAllScreens(); fin3Last = kind; }
  const list = sortCards(h.deck).filter(c => up ? canUpgrade(c) : !cardD(c).punchCard && !cardD(c).noRemove);
  roomScreen.className = 'show event'; roomScreen.style.removeProperty('--ac');
  roomScreen.innerHTML = `<div class="rs-head"><div><div class="herohead">${h.name}</div><h1>${up ? 'Upgrade a card' : 'Remove a card'}</h1></div><button class="mbtn" id="sncBack">Back</button></div>
    <p class="ev-desc">${up ? 'Click a card to see its upgraded version. Right-click a card to see all its versions.' : 'Click a card to remove it from the deck for free. Its gems go back into the bag.'}</p><div class="cgrid" id="sncGrid"></div>`;
  $('#sncBack').onclick = () => { fin3View = 'main'; fin3Last = null; fin3Show(); };
  const grid = $('#sncGrid');
  list.forEach(c => {
    const w = document.createElement('div'); w.className = 'ev-card'; const el = makeCard(c); el.classList.add('pickable'); w.appendChild(el);
    el.onclick = () => {
      if(up) showUpgradePreview(c, () => { fin3View = 'main'; fin3Last = null; roomScreen.classList.remove('show'); const oldEl = makeCard(c); dispatch({t:'finready', op:'up', h:cur, card:c.id});
        try { gxUpgradeFx(oldEl, () => { const nc = h.deck.find(x => x.id === c.id); return nc && nc.upgraded ? makeCard(nc) : null; }); } catch(e){} });
      else fin3Box(`Remove ${cardName(c)}?`, 'Free, but only once. The card is gone for this run, its gems go back into the bag.', 'Remove', c, () => { fin3View = 'main'; fin3Last = null; try { gxPoofFx(el); } catch(e){} const d = PREVIEW || FASTFWD ? 0 : 900;
        setTimeout(() => dispatch({t:'finready', op:'rm', h:cur, card:c.id}), d); });
    };
    el.oncontextmenu = ev => { ev.preventDefault(); ev.stopPropagation(); showCardDetail(c); };
    grid.appendChild(w);
  });
}
function fin3Show(){
  if(S.phase !== 'finsanctum' || !S.fin) return;
  const cur = fin3Cur(); if(!cur) return fin3Main();
  const h = S.heroes[cur], p = S.post[cur];
  if(S.fin.ready[S.roles[cur]] && fin3View !== 'main') fin3View = 'main';
  if(fin3View === 'shop'){ if(p && !p.shopDone){ S.uiHero = cur; fin3Last = 'shop'; return showShop(h, p); } fin3View = 'main'; }
  if(fin3View === 'gem'){ if(p && !p.gemsDone){ S.uiHero = cur; fin3Last = 'gem'; roomScreen.classList.remove('show'); return showGemScreen(h, p, 'socket'); } fin3View = 'main'; }
  if(fin3View === 'up' || fin3View === 'rm') return fin3Grid(fin3View);
  return fin3Main();
}

/* ---------------------------------------------------------------- Haken */
{ const _rg = renderGemScreen; renderGemScreen = function(){          // im Sanctum: keine bezahlte Entfernung (Remove-Station ersetzt sie)
    if(S.phase === 'finsanctum' && gsMode === 'remove') gsMode = 'socket';
    const r = _rg.apply(this, arguments);
    if(S.phase === 'finsanctum'){ const t = $('#gsTabs .gxtab[data-m="remove"]'); if(t) t.style.display = 'none';
      const lv = $('#gsContinue'); if(lv) lv.innerHTML = lv.innerHTML.replace(/^Leave/, 'Back'); }
    return r; }; }
{ const _dp = dispatch; dispatch = function(a){ if(a && a.t === 'remove' && S.phase === 'finsanctum') return; return _dp.apply(this, arguments); }; }

/* ---------------------------------------------------------------- Optik */
{ const st = document.createElement('style'); st.id = 'sncCss'; st.textContent = `
.bv-sanctum .evx-bg svg .snc-pool{animation:sncBreathe 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.bv-sanctum .evx-bg svg .snc-lant{animation:bvFlick 2.6s ease-in-out infinite}
.bv-sanctum .evx-bg svg .snc-spark{animation:sncRise 8s linear infinite}
.bv-sanctum .evx-bg svg .snc-eye{animation:sncEye 10s ease-in-out .8s 1 both;transform-box:fill-box;transform-origin:center}
.bv-sanctum .evx-main h1{text-shadow:0 2px 14px rgba(0,0,0,.7)}
@keyframes sncBreathe{0%,100%{transform:scale(1);opacity:.92}50%{transform:scale(1.03,1.06);opacity:1}}
@keyframes sncRise{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-60px);opacity:0}}
@keyframes sncEye{0%{transform:scaleY(1)}10%{transform:scaleY(2.6)}28%{transform:scaleY(1)}100%{transform:scaleY(1)}}
.snc-strip{margin:6px 0 14px}
.snc-pip{font-style:normal;display:inline-block;margin-right:7px;font-size:11px;color:#8a8096;opacity:.8}
.snc-pip::before{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;border:1.5px solid #8a8096;margin-right:4px;vertical-align:-1px}
.snc-pip.on{color:#7dff8a;opacity:1;font-weight:700}.snc-pip.on::before{background:#7dff8a;border-color:#7dff8a;box-shadow:0 0 6px #7dff8a}
.snc-pip.rdy.on{color:#ffd35a}.snc-pip.rdy.on::before{background:#ffd35a;border-color:#ffd35a;box-shadow:0 0 6px #ffd35a}
.snc-hero:not(:disabled):hover{border-color:var(--ac)}
.ev2-obj.snc-st.snc-done{opacity:.55;filter:saturate(.5)}
.ev2-obj.snc-st.snc-done::after{content:'\\2713';position:absolute;right:10px;top:8px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#ffcf5a;color:#2a1808;font:700 16px/1 Inter,sans-serif;box-shadow:0 0 12px rgba(255,207,90,.7)}
.ev2-obj.snc-st .ev2-off{font-style:normal;font-size:11px;color:#ffcf8a}
@media (prefers-reduced-motion:reduce){.bv-sanctum .evx-bg svg *{animation:none!important}}`; document.head.appendChild(st); }
