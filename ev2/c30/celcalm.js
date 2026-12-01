/* ===== Celestial Mage: Quiet Vespers, Atonement, Reforged Halo – Wrath verlassen + Wrath-Zähler zurücksetzen (01.12.) =====
   Zwei Zähler: h.m2.haloHeals = Wrath-Zähler (löst Wrath aus, HUD „Fractured Halo n/3“, wird von diesen Karten auf 0 gesetzt).
   h.m2.heals = Zug-Gesamtzähler (Starfall Judgment, Astral Convergence, Bedingung „healFx“, Atonement) bleibt unberührt.
   Beide folgen der Heal-over-Time-Regel aus celhot.js (m2HealCount wird nur umhüllt). */
{ const _fs = m2FightStart; m2FightStart = function(h){ const r = _fs.apply(this, arguments); if(h && h.m2) h.m2.haloHeals = 0; return r; }; }
{ const _hc = m2HealCount; m2HealCount = function(h, n = 1){
    const M = h && h.spec === 'celestial' && !h.dead && h.m2;
    if(!M) return _hc.apply(this, arguments);
    if(M.calmGuard){ M.heals = (M.heals || 0) + n; M.haloHeals = (M.haloHeals || 0) + n; m2Hud(h); return; }     // eigene Heilung der Calm-Karten: zählt, löst aber kein Wrath aus
    const k = M.heals || 0, a = M.haloHeals || 0;
    M.heals = a; M.swp = 1;                                                                                   // Original (inkl. celhot-Regel) rechnet mit dem Wrath-Zähler
    try { _hc.apply(this, arguments); } finally { const dn = (M.heals || 0) - a; M.haloHeals = a + dn; M.heals = k + dn; M.swp = 0; }
    m2Hud(h); }; }
{ const _ts = m2TeamTurnStart; m2TeamTurnStart = function(){ for(const h of heroList()) if(h.m2) h.m2.haloHeals = 0; return _ts.apply(this, arguments); }; }
{ const _hud = m2Hud; m2Hud = function(u){
    const M = u && u.spec === 'celestial' && u.m2;
    if(!M || M.swp) return _hud.apply(this, arguments);
    const k = M.heals; M.heals = M.haloHeals || 0; M.swp = 1;
    try { return _hud.apply(this, arguments); } finally { M.heals = k; M.swp = 0; } }; }

/* Karten */
const CALM_ART = {
  quietvespers:'<circle cx="27" cy="27" r="25" fill="#1c2558" stroke="#0a0d22" stroke-width="2"/><path d="M3 34 H51 Q50 44 44 50 Q36 53 27 53 Q18 53 10 50 Q4 44 3 34Z" fill="#23457e"/><ellipse cx="27" cy="14" rx="15" ry="5.5" fill="none" stroke="#2a1a04" stroke-width="6.5"/><ellipse cx="27" cy="14" rx="15" ry="5.5" fill="none" stroke="#ffd24a" stroke-width="3.6"/><path d="M33 9 Q41 10 42 14" stroke="#ff6a3a" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M15 12 Q20 9 26 8.6" stroke="#fffbe0" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M44 8 q-2 -3 1 -5 M47 10 q-2 -3 1 -5" stroke="#c8d0e0" stroke-width="1.3" fill="none" opacity=".8" stroke-linecap="round"/><path d="M27 22 Q36 33 27 40 Q18 33 27 22Z" fill="#7ac8ff" stroke="#0a2348" stroke-width="2" stroke-linejoin="round"/><path d="M24 30 Q24.5 27 27 25" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="27" cy="45" rx="13" ry="3" fill="none" stroke="#0a1a3a" stroke-width="3"/><ellipse cx="27" cy="45" rx="13" ry="3" fill="none" stroke="#bfe6ff" stroke-width="1.6"/><ellipse cx="27" cy="45" rx="6" ry="1.4" fill="none" stroke="#ffffff" stroke-width="1.2"/>',
  atonement:'<circle cx="27" cy="27" r="25" fill="#2a1638" stroke="#0a0410" stroke-width="2"/><path d="M21 2 H33 L41 52 H13Z" fill="#fff3c0" opacity=".28"/><path d="M14 11 A13 5 0 0 1 27 6" stroke="#2a0a04" stroke-width="6.5" fill="none"/><path d="M27 6 A13 5 0 0 1 40 11 A13 5 0 0 1 14 11" stroke="#2a1a04" stroke-width="6.5" fill="none"/><path d="M14 11 A13 5 0 0 1 26 6" stroke="#ff4a2a" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M28 6 A13 5 0 0 1 40 11 A13 5 0 0 1 14 11" stroke="#ffd24a" stroke-width="3.6" fill="none"/><path d="M27 3.5 V8.5 M24.5 6 H29.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/><path d="M13 21 H41 Q40 34 27 36 Q14 34 13 21Z" fill="#ffc83a" stroke="#3a2406" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="27" cy="21" rx="14" ry="3" fill="#fff6c8" stroke="#3a2406" stroke-width="2"/><path d="M24 36 H30 V43 H24Z" fill="#e0a82a" stroke="#3a2406" stroke-width="2"/><path d="M17 47 Q27 41 37 47 Z" fill="#ffc83a" stroke="#3a2406" stroke-width="2.2" stroke-linejoin="round"/><path d="M16.5 25 Q18 31 23 33" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="11" cy="27" r="2" fill="#fff3c0" stroke="#3a2406" stroke-width="1"/><circle cx="43" cy="29" r="2.4" fill="#fff3c0" stroke="#3a2406" stroke-width="1"/><circle cx="9" cy="35" r="1.5" fill="#fff3c0"/><circle cx="45" cy="38" r="1.6" fill="#fff3c0"/>'
};
const CALM_LINE = 'Leave <b>Wrath</b> and reset your Wrath counter.';
c3Add({
  quietvespers:{name:'Quiet Vespers', rarity:'common', cost:1, type:'skill', heal:4, allyTarget:true, ax:{calm:1}, up:{heal:2}, upText:'Heal 6',
    txt:() => []},
  atonement:{name:'Atonement', rarity:'epic', cost:1, type:'skill', ax:{retain:1, calm:1, atone:3}, up:{ax:{atone:1}}, upText:'4 per effect',
    txt:(s, x, b) => { const h = c3Live(), n = h && h.m2 ? (h.m2.heals || 0) : 0;
      return [`Heal ALL heroes ${m2v(x.atone, b('atone'))} for each healing effect you triggered this turn.${n ? ` <b class="up">(now ${x.atone * n})</b>` : ''}`]; }},
}, 'mage', 'celestial');
for(const k in CALM_ART){ CARD_ART[k] = CALM_ART[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${CALM_ART[k]}</svg>`; if(CARDS[k]) CARDS[k].art = () => SVG['card_' + k]; }
FOIL_FIELDS.ax.push('atone');
/* Reforged Halo: gleiche Wortwahl, setzt auch den Wrath-Zähler zurück */
CARDS.reforgedhalo.txt = (s, x, b) => [`Remove ${m2v(x.cleanseMe, b('cleanseMe'))} debuff${x.cleanseMe > 1 ? 's' : ''} from yourself.`];

/* Text: Wrath-Zeile steht oben (nach Stichwortzeilen wie Retain), dann der Rest */
{ const _dp = m2DescPre; m2DescPre = function(c, s, d, L){
    const x = s && s.ax || {};
    if(x.calm) L.push(CALM_LINE);
    else if(x.reforge) L.push('Leave <b>Wrath</b>, reset your Wrath counter and Wrath mode to the normal 3 healing effects.');
    return _dp.apply(this, arguments); }; }

/* Wirkung: ZUERST Wrath verlassen + Zähler auf 0 (m2Pre, vor jeder Heilung), DANN heilen/ziehen. Die eigene Heilung zählt als 1. Heileffekt des neuen Zählers. */
{ const _pre = m2Pre; m2Pre = function(h, c, s, d, target, recipient){
    const r = _pre.apply(this, arguments), x = s && s.ax || {}, M = h && h.spec === 'celestial' && h.m2;
    if(M && (x.calm || x.reforge)){ m2LeaveWrath(h); M.haloHeals = 0; m2Hud(h); }
    return r; }; }
{ const _mp = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const x = s.ax || {}, M = h && h.spec === 'celestial' && h.m2;
    if(!M || !x.atone || !x.calm) return _mp.apply(this, arguments);
    const n0 = M.heals || 0, N = x.gemHot || 0;                                                                  // Dawn läuft hier selbst (nur wenn Atonement heilt)
    const r = await _mp.call(this, h, c, {...s, ax:{...x, gemHot:0}}, d, MX, target, recipient);
    if(h.dead) return r;
    const v = x.atone * n0;
    if(v > 0){
      for(let rep = 0; rep < Math.max(1, s.repeats || 1); rep++){ if(rep && !PREVIEW) await sleep(220); for(const u of living()) m2Heal(h, u, v); }
      m2HealCount(h, 1);                                                                                           // 1 Heileffekt (zählt für Wrath-Zähler und Starfall/Convergence)
      if(N) for(const u of living()){ (u.m2hot = u.m2hot || []).push({n:N, pct:0, pow:0, left:2, by:h.id}); m2HotStatus(u); }
    }
    m2Hud(h);
    return r; }; }
/* Stichwort, Glossar, Edelsteine */
{ const _mk = m2Keywords; m2Keywords = function(c, s, d, add){ if(s.ax && s.ax.calm) add('Wrath (Celestial Mage)'); return _mk.apply(this, arguments); }; }
{ const g = GLOSS_STATUS.find(q => q[0] === 'm2wrathIcon'); const t = ' Some cards reset the Wrath counter (the healing effects counted toward Wrath).'; if(g && !g[2].includes(t)) g[2] += t; }
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune) return r;
    const x = (CARDS[c.key] || {}).ax || {};
    if(g.type === 'wrathgem' && x.calm) return 'Leaves Wrath';
    if(g.type === 'radius' && x.atone) return 'Already heals ALL';
    return r; }; }
