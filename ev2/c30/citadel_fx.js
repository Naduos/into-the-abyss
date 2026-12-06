/* ===== CITADEL FX (06.12., Phase 2): Laufzeit der 16 normalen Citadel-Gegner + Drone =====
   Gegner-Daten: c30/citadel_enemies.js (vor BT eingesetzt), Figuren: c30/eart/enemy/citadel.js (Waffe/Arm in <g class="cwpn cw-…">).
   - Angriff: die Waffe bewegt sich bei jedem Treffer (CSS an .lunge), Fernkämpfer springen nicht vor (kleiner Rückstoß) und schießen
     ein Geschoss, das genau zum Schaden (sleep 130) ankommt. Einzel / Mehrfach (letzter Treffer nur etwas größer, kein Extra-Klang) /
     Area als Band über die Heldenreihe / Pierce fliegt durch. Mehrere Ziele gleichzeitig = übereinander.
   - Tod: Figur ruckelt und sackt ab, zerfällt in Zahnräder + Dampf, je Typ ein eigenes Teil (Sägeblatt rollt, Zylinder fällt …) + Klang.
     Auch Elites/Boss der Citadel bekommen den Citadel-Todesklang (AUDIO 'death' mit b:'citadel').
   - Beschwörung der Drone: Dampfwolke + Funken + Ratschen-Klang.
   - Move-Eigenschaft rust:n: Absicht (Debuff-Symbol + Zeile) und Anwendung auf die getroffenen Ziele (STATUS.rust kommt aus Phase 1/Affix).
   Alles rein optisch außer rust: keine rng()-Aufrufe, Koop-deterministisch. PREVIEW/FASTFWD: keine Grafik. */
const CIT_KEYS = ['brassgolem','gatehouse','sawrunner','pistonbrute','clockspider','springheel','rivetgunner','harpooner',
  'rustalchemist','smogweaver','teslacoil','boilerimp','workmaster','assemblyline','oilcan','steammedic','drone'];
const CITFX = (() => {
  const K = new Set(CIT_KEYS), keyOf = u => u && typeof u.key === 'string' && u.key.startsWith('b_') && K.has(u.key.slice(2)) ? u.key.slice(2) : null;
  if(typeof CIT_CONTENT !== 'undefined'){ CIT_CONTENT.normals.splice(0, CIT_CONTENT.normals.length, ...CIT_NORMALS); CIT_CONTENT.minion = 'drone'; }   // Phase-1-Rahmen (c30/citadel.js)
  if(typeof BIOMES !== 'undefined' && BIOMES.citadel){ BIOMES.citadel.normals = typeof CIT_CONTENT !== 'undefined' ? CIT_CONTENT.normals : CIT_NORMALS.slice(); BIOMES.citadel.minion = 'drone'; }
  const off = () => (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD);
  const spd = () => Math.min(8, Math.max(.25, (typeof OPT !== 'undefined' && +OPT.speed) || 1));
  const T = ms => ms / spd();
  const OL = '#140d0a', NS = 'http://www.w3.org/2000/svg';
  const log = [];                                                    // [art, key, ms] – für Tests
  const note = (k, a) => { log.push([k, a, Math.round(performance.now())]); if(log.length > 300) log.shift(); };

  /* ---------- Stil: Waffen-Bewegung je Art, Fernkämpfer ohne Vorsprung ---------- */
  const RANGED = ['rivetgunner','harpooner','rustalchemist','smogweaver','teslacoil','boilerimp','workmaster','steammedic','drone'];
  const css = `
.cwpn{transform-box:view-box}
.unit.enemy.lunge .cwpn.cw-slam{animation:citSlam .36s cubic-bezier(.3,.1,.3,1)}
.unit.enemy.lunge .cwpn.cw-punch{animation:citPunch .32s cubic-bezier(.3,.1,.3,1)}
.unit.enemy.lunge .cwpn.cw-saw{animation:citSaw .32s ease-out}
.unit.enemy.lunge .cwpn.cw-thrust{animation:citThrust .3s ease-out}
.unit.enemy.lunge .cwpn.cw-slash{animation:citSlash .32s cubic-bezier(.3,.1,.3,1)}
.unit.enemy.lunge .cwpn.cw-recoil{animation:citRecoil .3s ease-out}
.unit.enemy.lunge .cwpn.cw-throw{animation:citThrow .34s cubic-bezier(.3,.1,.3,1)}
.unit.enemy.lunge .cwpn.cw-pump{animation:citPump .32s ease-out}
.unit.enemy.lunge .cwpn.cw-charge{animation:citCharge .32s ease-out}
.unit.enemy.citwind .cwpn.cw-recoil,.unit.enemy.citwind .cwpn.cw-throw{animation:citAim .2s ease-out forwards}
.unit.enemy.citwind .cwpn.cw-charge{animation:citGlow .2s ease-out forwards}
@keyframes citSlam{0%{transform:none}38%{transform:rotate(48deg)}62%{transform:rotate(-14deg)}100%{transform:none}}
@keyframes citPunch{0%{transform:none}30%{transform:rotate(-12deg)}58%{transform:rotate(38deg) translate(-4px,0)}100%{transform:none}}
@keyframes citSaw{0%{transform:none}45%{transform:translate(-14px,2px) rotate(-6deg)}100%{transform:none}}
@keyframes citThrust{0%{transform:none}25%{transform:translate(5px,0)}55%{transform:translate(-16px,0)}100%{transform:none}}
@keyframes citSlash{0%{transform:none}30%{transform:rotate(-40deg)}62%{transform:rotate(30deg)}100%{transform:none}}
@keyframes citRecoil{0%{transform:none}20%{transform:translate(7px,-2px) rotate(4deg)}100%{transform:none}}
@keyframes citThrow{0%{transform:none}30%{transform:rotate(-34deg)}60%{transform:rotate(26deg)}100%{transform:none}}
@keyframes citPump{0%{transform:none}35%{transform:scale(.8,1.08)}70%{transform:scale(1.12,.94)}100%{transform:none}}
@keyframes citCharge{0%{transform:none;filter:none}35%{transform:scale(1.14);filter:brightness(1.6)}100%{transform:none;filter:none}}
@keyframes citAim{to{transform:rotate(-6deg) translate(3px,0)}}
@keyframes citGlow{to{transform:scale(1.08);filter:brightness(1.4)}}
${RANGED.map(k => `.unit.enemy.k-b_${k}.lunge .sprite`).join(',')}{animation:citKick .3s ease-out}
@keyframes citKick{30%{transform:translateX(6px)}}
.unit.enemy.citdie .sprite{animation:citDie .5s ease-in forwards}
@keyframes citDie{0%{transform:none}12%{transform:translate(-3px,0) rotate(-2deg)}24%{transform:translate(3px,0) rotate(2deg)}36%{transform:translate(-2px,1px)}100%{transform:translate(0,14px) scale(.96,.86);filter:brightness(.7)}}
.citp{position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity}
.citp>svg{display:block;overflow:visible}`;
  { const st = document.createElement('style'); st.id = 'citfx-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }

  /* ---------- Geometrie ---------- */
  const spr = u => u && u.el && (u.el.querySelector('.sprite') || u.el);
  const rect = el => { const r = el && el.getBoundingClientRect(); return r && r.width ? r : null; };
  const ctr = (u, fy = .48) => { const r = rect(spr(u)); return r ? [r.left + r.width / 2, r.top + r.height * fy, r] : null; };
  const zz = () => { try { return stageScale(); } catch(x){ return 1; } };
  /* Mündung: Anteil im Rechteck der Waffe (Blick nach links) */
  const MUZ = {rivetgunner:[0, .45], harpooner:[0, .3], rustalchemist:[.2, .1], smogweaver:[0, .35], teslacoil:[.5, .42], boilerimp:[.1, .1],
    workmaster:[.1, .1], steammedic:[0, .55], drone:[.1, .95], assemblyline:[0, .7]};
  function muzzle(e){ const k = keyOf(e), w = e.el && e.el.querySelector('.cwpn'), r = rect(w) || rect(spr(e)); if(!r) return null;
    const m = MUZ[k] || [0, .5]; return [r.left + r.width * m[0], r.top + r.height * m[1]]; }
  const layer = ms => { const L = gxLayer('citfx', T(ms) + 200); return L; };
  const div = (L, html, x, y) => { const d = document.createElement('div'); d.className = 'citp'; d.innerHTML = html; d.style.transform = `translate(${x}px,${y}px)`; L.appendChild(d); return d; };
  const svgEl = (L) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('width', innerWidth); s.setAttribute('height', innerHeight); s.style.cssText = 'position:absolute;left:0;top:0;overflow:visible'; L.appendChild(s); return s; };
  const path = (s, d, col, w, x = {}) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('stroke', col); p.setAttribute('stroke-width', w); p.setAttribute('fill', x.fill || 'none');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); if(x.dash) p.setAttribute('stroke-dasharray', x.dash); s.appendChild(p); return p; };

  /* ---------- kleine Bilder (Geschosse, Teile) – Mittelpunkt (0,0), Blick/Flug nach links ---------- */
  const sv = (w, h, body) => `<svg width="${w}" height="${h}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" style="margin:${-h / 2}px 0 0 ${-w / 2}px">${body}</svg>`;
  const G = (r, k, fill, hole = '#2a1a10') => { let d = ''; for(let i = 0; i < k; i++){ const a = i / k * Math.PI * 2, w = Math.PI / k, th = Math.max(1.6, r * .24), p = (rr, aa) => `${(Math.cos(aa) * rr).toFixed(1)} ${(Math.sin(aa) * rr).toFixed(1)}`;
      d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + th, a - w * .38)}L${p(r + th, a + w * .38)}L${p(r, a + w * .55)}`; }
    return `<path d="${d}Z" fill="${fill}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><circle r="${(r * .42).toFixed(1)}" fill="${hole}" stroke="${OL}" stroke-width="1"/>`; };
  const IMG = {
    rivet: s => sv(70 * s, 12 * s, `<g transform="scale(${s})"><path d="M10 0 H34" stroke="#fff6d8" stroke-width="3" opacity=".35" stroke-linecap="round"/><path d="M-11 -3 L4 -3 L4 -5.5 Q10 -5.5 10 0 Q10 5.5 4 5.5 L4 3 L-11 3 L-13 0Z" fill="#c8ccd4" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-9 -1.2 H2" stroke="#fff" stroke-width=".8" opacity=".35"/><path d="M5 -3.5 Q8 -3 8.5 0" stroke="#e0a845" stroke-width="1.4" fill="none"/></g>`),
    harpoon: s => sv(44 * s, 16 * s, `<g transform="scale(${s})"><path d="M-6 0 L20 0" stroke="${OL}" stroke-width="4.4" stroke-linecap="round"/><path d="M-6 0 L20 0" stroke="#b8bec8" stroke-width="2.4" stroke-linecap="round"/><path d="M-20 0 L-8 -6 L-10 0 L-8 6Z" fill="#dfe4ec" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-8 -4 L-2 -8 L-4 -2Z M-8 4 L-2 8 L-4 2Z" fill="#b8bec8" stroke="${OL}" stroke-width="1.1"/></g>`),
    needle: s => sv(64 * s, 8 * s, `<g transform="scale(${s})"><path d="M12 0 H30" stroke="#c8fff0" stroke-width="2" opacity=".4" stroke-linecap="round"/><path d="M-14 0 L8 -2.4 L12 0 L8 2.4Z" fill="#e8f4f0" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="-14" r="1.4" fill="#7affe8"/></g>`),
    flask: s => sv(24 * s, 30 * s, `<g transform="scale(${s})"><path d="M-3 -13 L3 -13 L3 -6 Q10 -2 10 5 Q10 13 0 13 Q-10 13 -10 5 Q-10 -2 -3 -6Z" fill="#d8f0f0" stroke="${OL}" stroke-width="1.5"/><path d="M-9 3 Q0 0 9 3 Q10 12 0 12 Q-10 12 -9 3Z" fill="#d86a24"/><path d="M-4 -15 L4 -15 L4 -12 L-4 -12Z" fill="#6a3a1a" stroke="${OL}" stroke-width="1"/></g>`),
    wrench: s => sv(40 * s, 40 * s, `<g transform="scale(${s}) rotate(-30)"><path d="M-2.8 14 L2.8 14 L3 -12 L-3 -12Z" fill="#c8ccd4" stroke="${OL}" stroke-width="1.5"/><path d="M-8 -12 Q-10 -24 0 -26 L-1 -18 L3 -18 L4 -26 Q12 -24 8 -12Z" fill="#c8ccd4" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-5 14 Q0 20 5 14 L4 20 L-4 20Z" fill="#c8ccd4" stroke="${OL}" stroke-width="1.3"/></g>`),
    ball: (s, c1, c2) => sv(30 * s, 30 * s, `<defs><radialGradient id="cib${c1.slice(1)}" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#fff8e0"/><stop offset=".45" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><circle r="${8 * s}" fill="url(#cib${c1.slice(1)})" stroke="${OL}" stroke-width="1.4"/><circle r="${13 * s}" fill="${c1}" opacity=".22"/>`),
    puff: (s, col = '#eef0f4') => sv(40 * s, 32 * s, `<g transform="scale(${s})" fill="${col}" stroke="${OL}" stroke-width="1.3" opacity=".9"><circle cx="-7" cy="3" r="7"/><circle cx="6" cy="4" r="7.5"/><circle cx="0" cy="-3" r="8.5"/></g>`),
    gear: (s, fill, k = 8) => sv(26 * s, 26 * s, `<g transform="scale(${s})">${G(8, k, fill)}</g>`),
    spark: (s, c = '#ffd84a') => sv(26 * s, 26 * s, `<g transform="scale(${s})" stroke="${c}" stroke-width="2" stroke-linecap="round">${[[-9, -6], [-4, -11], [5, -10], [10, -3], [-10, 3], [7, 6], [0, 10]].map(([a, b]) => `<path d="M${a * .3} ${b * .3} L${a} ${b}"/>`).join('')}</g><circle r="${2.8 * s}" fill="#fff6c0"/>`),
    ring: (s, c) => sv(60 * s, 60 * s, `<circle r="${22 * s}" fill="none" stroke="${c}" stroke-width="${3 * s}" opacity=".8"/><circle r="${22 * s}" fill="none" stroke="${OL}" stroke-width="${1 * s}" opacity=".4"/>`),
    slash: (s, c) => sv(60 * s, 60 * s, `<path d="M${-18 * s} ${-16 * s} Q${6 * s} ${-6 * s} ${16 * s} ${18 * s}" stroke="${OL}" stroke-width="${7 * s}" fill="none" stroke-linecap="round" opacity=".5"/><path d="M${-18 * s} ${-16 * s} Q${6 * s} ${-6 * s} ${16 * s} ${18 * s}" stroke="${c}" stroke-width="${3.6 * s}" fill="none" stroke-linecap="round"/>`),
    shard: (s, c) => sv(14 * s, 14 * s, `<path d="M${-5 * s} ${-4 * s} L${5 * s} ${-2 * s} L${-1 * s} ${5 * s}Z" fill="${c}" stroke="${OL}" stroke-width="1" opacity=".9"/>`),
    drop: (s, c) => sv(12 * s, 16 * s, `<path d="M0 ${-6 * s} Q${5 * s} ${2 * s} 0 ${5 * s} Q${-5 * s} ${2 * s} 0 ${-6 * s}Z" fill="${c}" stroke="${OL}" stroke-width="1"/>`),
  };
  const PART = {                                                     // Todes-Teile je Typ
    saw: s => sv(40 * s, 40 * s, `<g transform="scale(${s})">${G(14, 18, '#d8dde6', '#c8282a')}<circle r="3" fill="#e0a845" stroke="${OL}" stroke-width="1"/></g>`),
    dome: s => sv(48 * s, 30 * s, `<g transform="scale(${s})"><path d="M-22 12 Q-22 -14 0 -14 Q22 -14 22 12Z" fill="#e0a845" stroke="${OL}" stroke-width="2"/><circle cx="-10" cy="0" r="7" fill="#d0703e" stroke="${OL}" stroke-width="1.5"/><circle cx="-10" cy="0" r="4.4" fill="#ffd84a" stroke="${OL}" stroke-width="1"/></g>`),
    tophat: s => sv(36 * s, 34 * s, `<g transform="scale(${s})"><path d="M-16 12 L16 12 L18 16 L-18 16Z" fill="#160a24" stroke="${OL}" stroke-width="1.6"/><path d="M-10 12 L-8 -12 L8 -12 L10 12Z" fill="#3a2456" stroke="${OL}" stroke-width="1.6"/><path d="M-9 4 L9 4 L9 8 L-9 8Z" fill="#8a1a2a"/></g>`),
    coil: s => sv(20 * s, 26 * s, `<g transform="scale(${s})"><path d="M-6 -10 L6 -7 L-6 -4 L6 -1 L-6 2 L6 5 L-6 8" stroke="${OL}" stroke-width="3.4" fill="none" stroke-linejoin="round"/><path d="M-6 -10 L6 -7 L-6 -4 L6 -1 L-6 2 L6 5 L-6 8" stroke="#b8bec8" stroke-width="1.6" fill="none" stroke-linejoin="round"/></g>`),
    sou: s => sv(46 * s, 26 * s, `<g transform="scale(${s})"><path d="M-22 8 Q0 -16 24 6 L22 10 Q0 2 -20 12Z" fill="#ffd040" stroke="${OL}" stroke-width="1.8"/></g>`),
    bars: s => sv(44 * s, 40 * s, `<g transform="scale(${s})">${[-14, -6, 2, 10].map(x => `<path d="M${x} -16 V14" stroke="${OL}" stroke-width="3.6"/><path d="M${x} -16 V14" stroke="#8a8e9a" stroke-width="1.8"/>`).join('')}<path d="M-16 -4 H14" stroke="${OL}" stroke-width="3.6"/><path d="M-16 -4 H14" stroke="#8a8e9a" stroke-width="1.8"/></g>`),
    lamp: s => sv(20 * s, 20 * s, `<circle r="${6 * s}" fill="#7a1a1a" stroke="${OL}" stroke-width="1.4"/>`),
    pipe: s => sv(34 * s, 16 * s, `<g transform="scale(${s})"><path d="M-14 -4 L14 -4 L14 4 L-14 4Z" fill="#4a4e5a" stroke="${OL}" stroke-width="1.6"/><path d="M-16 -6 L-11 -6 L-11 6 L-16 6Z M11 -6 L16 -6 L16 6 L11 6Z" fill="#d0703e" stroke="${OL}" stroke-width="1.2"/></g>`),
    cross: s => sv(22 * s, 22 * s, `<g transform="scale(${s})"><path d="M-3 -9 L3 -9 L3 -3 L9 -3 L9 3 L3 3 L3 9 L-3 9 L-3 3 L-9 3 L-9 -3 L-3 -3Z" fill="#e8303a" stroke="${OL}" stroke-width="1.5"/></g>`),
    bolt: s => sv(16 * s, 12 * s, `<g transform="scale(${s})"><path d="M-6 -2 L4 -2 L4 -4 L7 -4 L7 4 L4 4 L4 2 L-6 2Z" fill="#b8bec8" stroke="${OL}" stroke-width="1.2"/></g>`),
    prop: s => sv(40 * s, 10 * s, `<g transform="scale(${s})"><ellipse rx="17" ry="2.6" fill="#3a3a44" stroke="${OL}" stroke-width="1.2"/><circle r="3" fill="#e0a845" stroke="${OL}" stroke-width="1"/></g>`),
    orb: s => sv(46 * s, 46 * s, `<g transform="scale(${s})"><circle r="18" fill="#3a2a8a" stroke="${OL}" stroke-width="2" opacity=".85"/></g>`),
    ember: s => sv(10 * s, 10 * s, `<circle r="${3 * s}" fill="#ffb03a" stroke="#a83a0a" stroke-width="1"/>`),
    droneBall: s => sv(52 * s, 52 * s, `<g transform="scale(${s})"><circle r="20" fill="#e0a845" stroke="${OL}" stroke-width="2.4"/><path d="M-20 -2 Q0 6 20 -2 L20 4 Q0 12 -20 4Z" fill="#d0703e" stroke="${OL}" stroke-width="1.4"/><circle cx="-14" cy="-4" r="7" fill="#e0a845" stroke="${OL}" stroke-width="1.5"/><circle cx="-14" cy="-4" r="4.6" fill="#1a6a3a"/></g>`),
  };
  /* Todes-Rezept: Zahnräder (Anzahl, Farben), Dampf (Anzahl, Farbe), Teile [Art, Bewegung], Klang-Variante */
  const BRc = ['#e0a845', '#d0703e', '#b8bec8'];
  const DEATH = {
    brassgolem:   {g:4, steam:5, parts:[['dome', 'roll']], v:'heavy'},
    gatehouse:    {g:3, steam:2, parts:[['bars', 'drop'], ['lamp', 'fall'], ['lamp', 'fall']], v:'heavy'},
    sawrunner:    {g:3, steam:2, sc:'#3a3438', parts:[['saw', 'roll']], v:'saw'},
    pistonbrute:  {g:3, steam:6, parts:[['pipe', 'fly']], v:'heavy'},
    clockspider:  {g:6, steam:1, parts:[['coil', 'fly'], ['coil', 'fly'], ['coil', 'fly']], v:'light'},
    springheel:   {g:2, steam:2, sc:'#8a80a0', parts:[['tophat', 'fall'], ['coil', 'fly']], v:'light'},
    rivetgunner:  {g:3, steam:1, parts:[['bolt', 'shoot'], ['bolt', 'shoot'], ['bolt', 'shoot']], v:'light'},
    harpooner:    {g:3, steam:2, parts:[['sou', 'fall']], v:'light'},
    rustalchemist:{g:2, steam:4, sc:'#d07a3a', parts:[['shard', 'shard'], ['shard', 'shard'], ['shard', 'shard']], v:'glass'},
    smogweaver:   {g:2, steam:4, sc:'#7ac85a', parts:[['pipe', 'fall'], ['pipe', 'fall']], v:'light'},
    teslacoil:    {g:2, steam:1, parts:[['shard', 'shard'], ['shard', 'shard'], ['shard', 'shard'], ['shard', 'shard']], spark:'#b89aff', v:'glass'},
    boilerimp:    {g:2, steam:5, parts:[['ember', 'fall'], ['ember', 'fall'], ['ember', 'fall']], v:'whistle'},
    workmaster:   {g:4, steam:2, parts:[['bolt', 'fall'], ['bolt', 'fall'], ['gear', 'fall']], v:'heavy'},
    assemblyline: {g:4, steam:2, parts:[['prop', 'fly'], ['bolt', 'fall']], v:'heavy'},
    oilcan:       {g:2, steam:1, parts:[['oil', 'spread']], v:'oil'},
    steammedic:   {g:2, steam:4, parts:[['cross', 'fly']], v:'light'},
    drone:        {g:1, steam:1, parts:[['prop', 'fly'], ['prop', 'fly'], ['droneBall', 'plonk']], v:'plonk'},
  };

  /* ---------- Bewegung ---------- */
  const fly = (d, x0, y0, x1, y1, ms, o = {}) => { const n = 10, kf = [];
    for(let i = 0; i <= n; i++){ const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - (o.lift || 0) * 4 * t * (1 - t);
      const rot = o.spin ? o.spin * t : o.aim ? Math.atan2(y1 - y0 - (o.lift || 0) * 4 * (1 - 2 * t), x1 - x0) * 180 / Math.PI + 180 : 0;
      kf.push({transform:`translate(${x}px,${y}px) rotate(${rot}deg) scale(${o.sc ? o.sc(t) : 1})`, opacity:o.fade && t > o.fade ? 1 - (t - o.fade) / (1 - o.fade) : 1}); }
    return d.animate(kf, {duration:ms, easing:o.ease || 'linear', fill:'forwards'}); };
  const pop = (L, html, x, y, ms, o = {}) => { const d = div(L, html, x, y);
    d.animate([{transform:`translate(${x}px,${y}px) scale(${o.s0 ?? .4}) rotate(0deg)`, opacity:1}, {transform:`translate(${x + (o.dx || 0)}px,${y + (o.dy || 0)}px) scale(${o.s1 ?? 1.2}) rotate(${o.rot || 0}deg)`, opacity:0}],
      {duration:ms, easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards', delay:o.delay || 0}); return d; };
  const bolt = (s, x0, y0, x1, y1, col, w, seg = 7, jag = 14) => { let d = `M${x0} ${y0}`; const nx = -(y1 - y0), ny = x1 - x0, ln = Math.hypot(nx, ny) || 1;
    for(let i = 1; i < seg; i++){ const t = i / seg, j = (i % 2 ? 1 : -1) * jag * (.4 + Math.random() * .6); d += ` L${x0 + (x1 - x0) * t + nx / ln * j} ${y0 + (y1 - y0) * t + ny / ln * j}`; }
    d += ` L${x1} ${y1}`; const a = path(s, d, OL, w + 3), b = path(s, d, col, w), c = path(s, d, '#ffffff', w * .35);
    return [a, b, c]; };
  const fadeOut = (els, ms, delay = 0) => els.forEach(el => el.animate([{opacity:1}, {opacity:0}], {duration:ms, delay, fill:'forwards'}));

  /* ---------- Treffer-Effekte am Ziel ---------- */
  function impact(L, kind, x, y, s, ms){
    const z = s;
    if(kind === 'clang'){ pop(L, IMG.spark(1.3 * z), x, y, T(260)); pop(L, IMG.ring(.9 * z, '#ffd84a'), x, y, T(300), {s0:.3, s1:1.1}); }
    else if(kind === 'saw'){ for(let i = 0; i < 3; i++) pop(L, IMG.spark(.8 * z, i % 2 ? '#ffd84a' : '#ffb040'), x + (i - 1) * 8 * z, y + (i - 1) * 6 * z, T(240), {dx:-14 * z, dy:-10 * z + i * 8 * z, delay:T(i * 40)}); }
    else if(kind === 'steam'){ pop(L, IMG.puff(1.1 * z), x, y, T(380), {s0:.5, s1:1.4, dy:-12 * z}); pop(L, IMG.ring(.8 * z, '#e8ecf2'), x, y, T(300), {s0:.3, s1:1.2}); }
    else if(kind === 'stab'){ pop(L, IMG.spark(.8 * z, '#7affe8'), x, y, T(220), {s0:.5, s1:1}); }
    else if(kind === 'slash'){ pop(L, IMG.slash(1 * z, '#e89a5a'), x, y, T(260), {s0:.7, s1:1.1}); }
    else if(kind === 'rust'){ pop(L, IMG.puff(1 * z, '#d07a3a'), x, y, T(420), {s0:.4, s1:1.4, dy:-8 * z}); for(let i = 0; i < 3; i++) pop(L, IMG.drop(.9 * z, '#c0602a'), x + (i - 1) * 10 * z, y, T(360), {dy:22 * z, s0:1, s1:.7, delay:T(60 + i * 30)}); }
    else if(kind === 'smog'){ pop(L, IMG.puff(1.1 * z, '#8ac86a'), x, y, T(460), {s0:.4, s1:1.5, dy:-10 * z}); }
    else if(kind === 'zap'){ pop(L, IMG.spark(1 * z, '#c8b0ff'), x, y, T(220), {s0:.6, s1:1.2}); }
    else if(kind === 'burn'){ pop(L, IMG.puff(1 * z), x, y, T(380), {s0:.5, s1:1.3, dy:-12 * z}); pop(L, IMG.spark(.8 * z, '#ff8a2a'), x, y, T(240)); }
  }

  /* ---------- Angriffs-Rezepte je Gegner: proj = Geschoss, imp = Treffer, band = Area-Band ---------- */
  const R = {
    brassgolem:  {imp:'clang', snd:'clank'}, gatehouse:{imp:'clang', snd:'clank'}, sawrunner:{imp:'saw', snd:'saw'}, pistonbrute:{imp:'steam', snd:'piston'},
    clockspider: {imp:'stab', snd:'stab'}, springheel:{imp:'slash', snd:'stab', leap:1}, oilcan:{imp:'clang', snd:'clank'}, assemblyline:{imp:'clang', snd:'stamp', band:'sparks'},
    rivetgunner: {proj:'rivet', imp:'clang', snd:'shot'}, harpooner:{proj:'harpoon', imp:'clang', snd:'harpoon', chain:1},
    rustalchemist:{proj:'flask', imp:'rust', snd:'glass', lift:60}, smogweaver:{proj:'smog', imp:'smog', snd:'smog'},
    teslacoil:   {proj:'bolt', imp:'zap', snd:'zap', band:'bolts'}, boilerimp:{proj:'steamball', imp:'burn', snd:'steam', band:'steam'},
    workmaster:  {proj:'wrench', imp:'clang', snd:'throw', lift:40}, steammedic:{proj:'smogw', imp:'steam', snd:'smog'}, drone:{proj:'zap', imp:'zap', snd:'zap'},
  };
  const PROJ = {
    rivet: s => IMG.rivet(1.5 * s), harpoon: s => IMG.harpoon(1.35 * s), flask: s => IMG.flask(1.1 * s), wrench: s => IMG.wrench(1 * s),
    smog: s => IMG.puff(.95 * s, '#8ac86a'), smogw: s => IMG.puff(.95 * s), steamball: s => IMG.ball(1.25 * s, '#ff9a3a', '#c0301e'), needle: s => IMG.needle(1.4 * s),
  };
  /* ein Treffer (k von n) eines Angriffs */
  function hitFx(e, it, k, n){
    if(off()) return; const key = keyOf(e), r = R[key]; if(!r) return;
    const tg = (() => { try { return atkTargets(e, it).filter(([h]) => h && !h.dead); } catch(x){ return []; } })(); if(!tg.length) return;
    const z = zz(), last = n > 1 && k === n - 1, s = z * (last ? 1.18 : 1), type = atkOf(it) || 'normal', flight = 118;
    const L = layer(900); const SV = svgEl(L);
    note('hit', key + ':' + type + ':' + k);
    if(k === 0) snd(r.snd, key === 'drone' && it.atk === 'pierce' ? {needle:1} : {});
    const src = muzzle(e) || ctr(e);
    const mainT = tg[0][0], P1 = ctr(mainT, .45);
    if(type === 'aoe'){                                                  // Area: Band über die ganze Heldenreihe
      const rs = tg.map(([h]) => rect(spr(h))).filter(Boolean); if(!rs.length) return;
      const x0 = Math.min(...rs.map(q => q.left)) - 16 * z, x1 = Math.max(...rs.map(q => q.right)) + 16 * z, y0 = Math.min(...rs.map(q => q.top + q.height * .25)), y1 = Math.max(...rs.map(q => q.top + q.height * .7));
      const band = r.band || 'steam', ym = (y0 + y1) / 2;
      if(band === 'bolts'){ const els = []; if(src) els.push(...bolt(SV, src[0], src[1], x1, ym, '#c8b0ff', 2.6 * s, 8, 16 * z));
        for(let i = 0; i < 3; i++) els.push(...bolt(SV, x1, y0 + (y1 - y0) * (i + .5) / 3, x0, y0 + (y1 - y0) * ((i + 1) % 3 + .5) / 3, i % 2 ? '#b8f0ff' : '#e0d0ff', 2.2 * s, 10, 12 * z));
        els.forEach(p => p.style.opacity = 0); setTimeout(() => { els.forEach(p => p.style.opacity = 1); fadeOut(els, T(240), T(80)); }, T(flight - 40));
        tg.forEach(([h]) => { const c = ctr(h); if(c) setTimeout(() => impact(L, 'zap', c[0], c[1], s), T(flight)); }); }
      else if(band === 'steam'){ const nP = Math.max(4, Math.round((x1 - x0) / (46 * z)));
        for(let i = 0; i < nP; i++){ const px = x1 - (x1 - x0) * i / (nP - 1), py = ym + ((i % 2) - .5) * 18 * z;
          pop(L, IMG.puff(1.2 * s), px, py, T(420), {s0:.3, s1:1.5, dy:-14 * z, delay:T(flight * .5 + i * 18)}); }
        tg.forEach(([h]) => { const c = ctr(h); if(c && it.burn) setTimeout(() => impact(L, 'burn', c[0], c[1], s), T(flight)); }); }
      else if(band === 'sparks'){ const nP = Math.max(5, Math.round((x1 - x0) / (34 * z)));
        for(let i = 0; i < nP; i++){ const px = x0 + (x1 - x0) * (i + .5) / nP, d = div(L, IMG.spark(1 * s, i % 2 ? '#ffd84a' : '#ff9a3a'), px, y0 - 40 * z); d.style.opacity = 0;
          setTimeout(() => fly(d, px, y0 - 40 * z, px - 6 * z, ym + 10 * z, T(160), {fade:.7}), T(flight * .3 + (i % 3) * 30)); } }
      return;
    }
    const pierceTo = type === 'pierce' && tg[1] ? ctr(tg[1][0], .45) : null;
    const extra = type === 'splash' ? tg.slice(1).map(([h]) => ctr(h, .45)).filter(Boolean) : [];
    if(!r.proj){                                                        // Nahkampf: Treffer-Effekt am Ziel zum Schaden
      setTimeout(() => { if(P1) impact(L, r.imp, P1[0] + 6 * z, P1[1], s); if(pierceTo) impact(L, r.imp, pierceTo[0], pierceTo[1], s * .8); extra.forEach(c => impact(L, r.imp, c[0], c[1], s * .75)); }, T(flight));
      return; }
    if(!src || !P1) return;
    const pj = key === 'drone' && type === 'pierce' ? 'needle' : r.proj;
    const shoot = (P, sc, ms, through) => {
      if(pj === 'bolt' || pj === 'zap'){ const els = bolt(SV, src[0], src[1], P[0], P[1], pj === 'zap' ? '#8affb0' : '#c8b0ff', (pj === 'zap' ? 1.8 : 2.6) * sc, 6, 10 * z);
        els.forEach(p => p.style.opacity = 0); setTimeout(() => { els.forEach(p => p.style.opacity = 1); fadeOut(els, T(200), T(60)); }, T(ms - 50));
        if(through){ const t2 = bolt(SV, P[0], P[1], through[0], through[1], '#c8b0ff', 2 * sc, 5, 8 * z); t2.forEach(p => p.style.opacity = 0); setTimeout(() => { t2.forEach(p => p.style.opacity = 1); fadeOut(t2, T(200), T(60)); }, T(ms)); }
        return; }
      const kind = pj, d = div(L, PROJ[kind](sc), src[0], src[1]);
      const aim = ['rivet', 'harpoon', 'needle'].includes(kind), spin = kind === 'wrench' ? -720 : kind === 'flask' ? -360 : 0;
      if(through){                                                     // Pierce: fliegt durch das erste Ziel (genau zum Schaden) weiter
        const end = [through[0] - 70 * z, through[1]], d1 = Math.hypot(P[0] - src[0], P[1] - src[1]), d2 = Math.hypot(end[0] - P[0], end[1] - P[1]), f = d1 / (d1 + d2 || 1);
        const rot = Math.atan2(end[1] - P[1], end[0] - P[0]) * 180 / Math.PI + 180, rot0 = Math.atan2(P[1] - src[1], P[0] - src[0]) * 180 / Math.PI + 180;
        const a = d.animate([{transform:`translate(${src[0]}px,${src[1]}px) rotate(${rot0}deg)`, opacity:1}, {transform:`translate(${P[0]}px,${P[1]}px) rotate(${rot0}deg)`, opacity:1, offset:f},
          {transform:`translate(${end[0]}px,${end[1]}px) rotate(${rot}deg)`, opacity:0}], {duration:T(ms) / f, fill:'forwards'}); a.onfinish = () => d.remove(); }
      else { const a = fly(d, src[0], src[1], P[0], P[1], T(ms), {aim, spin, lift:(r.lift || 0) * z, sc:kind.startsWith('smog') ? t => .6 + t * .7 : null}); a.onfinish = () => d.remove(); }
      if(r.chain){ const cl = path(SV, '', OL, 4.2 * sc), ch = path(SV, '', '#a8aeb8', 2.2 * sc, {dash:`${4 * sc} ${3 * sc}`}), t0 = performance.now(), dur = T(ms);   // Kette folgt der Harpune
        const step = () => { const q = Math.min(1, (performance.now() - t0) / dur), x = src[0] + (P[0] - src[0]) * q, y = src[1] + (P[1] - src[1]) * q, dd = `M${src[0]} ${src[1]} L${x} ${y}`;
          cl.setAttribute('d', dd); ch.setAttribute('d', dd); if(q < 1) requestAnimationFrame(step); else fadeOut([cl, ch], T(240), T(60)); }; step(); }
    };
    shoot(P1, s, flight, pierceTo);
    extra.forEach(c => shoot(c, s * .75, flight));
    setTimeout(() => { impact(L, r.imp, P1[0], P1[1], s); if(pierceTo) impact(L, r.imp, pierceTo[0], pierceTo[1], s * .8); extra.forEach(c => impact(L, r.imp, c[0], c[1], s * .75)); }, T(flight));
  }
  /* Fluch ohne Schaden (Corroding Mist, Choking Smog): Wolke wandert über die Heldenreihe */
  async function curseFx(e, it){
    const key = keyOf(e); if(off() || !key) return; const z = zz(), L = layer(1200), src = muzzle(e) || ctr(e);
    const tg = (() => { try { return atkTargets(e, it).filter(([h]) => h && !h.dead); } catch(x){ return []; } })(); if(!tg.length || !src) return;
    const col = it.rust ? '#d07a3a' : '#8ac86a'; note('curse', key); snd(it.rust ? 'glass' : 'smog');
    if(it.rust){ const P = ctr(tg[Math.floor(tg.length / 2)][0], .3); if(P){ const d = div(L, IMG.flask(.9 * z), src[0], src[1]); fly(d, src[0], src[1], P[0], P[1] - 30 * z, T(220), {spin:-360, lift:70 * z}).onfinish = () => d.remove(); } }
    tg.forEach(([h], i) => { const c = ctr(h, .4); if(c) pop(L, IMG.puff(1.4 * z, col), c[0], c[1], T(560), {s0:.3, s1:1.6, dy:-10 * z, delay:T(it.rust ? 200 + i * 40 : 80 + i * 60)}); });
    await sleep(it.rust ? 360 : 320);
  }

  /* ---------- Klänge (dezent, Grundtöne ≤ 1,6 kHz, Tiefpass, Pegel etwa wie ferrycoin) ---------- */
  function A(){ if(off()) return null; try { const S0 = AUDIO.state, c = S0 && S0.ctx, g = S0 && S0.g; return c && g && g.sfx ? {c, g} : null; } catch(x){ return null; } }
  function kit(ax, vol = .55, lpF = 3000){ const {c, g} = ax, out = c.createGain(); out.gain.value = vol; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = lpF; out.connect(lp); lp.connect(g.sfx);
    const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
    const osc = (type, f, t0, t1, f1) => { const s = c.createOscillator(); s.type = type; s.frequency.setValueAtTime(f, t0); if(f1) s.frequency.exponentialRampToValueAtTime(f1, t1); s.start(t0); s.stop(t1 + .05); return s; };
    const tone = (type, f, t0, peak, dec, f1, rev) => { const e = env(t0, .003, peak, dec); osc(type, f, t0, t0 + dec + .05, f1).connect(e); e.connect(out); if(rev && g.sfxRev) e.connect(g.sfxRev); };
    const noise = (t0, d, f, q, v, type = 'bandpass', a = .004) => { const len = Math.max(1, Math.floor(c.sampleRate * (d + .05))), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0); for(let i = 0; i < len; i++) x[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(); s.buffer = b; const f1 = c.createBiquadFilter(); f1.type = type; f1.frequency.value = f; f1.Q.value = q; const e = env(t0, a, v, d); s.connect(f1); f1.connect(e); e.connect(out); s.start(t0); s.stop(t0 + d + .06); return f1; };
    return {c, t:c.currentTime + .01, env, osc, tone, noise, out}; }
  const metal = (K, t, v, base = 300) => [[1, 1], [2.32, .5], [3.9, .22]].forEach(([r, a]) => K.tone('sine', base * r * (1 + Math.random() * .03), t, v * a, .16 + Math.random() * .08, 0, true));
  function snd(kind, o = {}){ const ax = A(); if(!ax || !kind) return; try {
    const K = kit(ax), t = K.t;
    switch(kind){
      case 'clank': metal(K, t + T(110) / 1000, .045, 240); K.noise(t + T(110) / 1000, .05, 500, 1.2, .06); break;
      case 'stamp': K.tone('sine', 90, t + T(100) / 1000, .09, .2, 45); metal(K, t + T(110) / 1000, .035, 300); break;
      case 'piston': K.tone('sine', 80, t + T(100) / 1000, .1, .22, 40); K.noise(t + T(60) / 1000, .22, 2200, .7, .035); break;
      case 'saw': { const f = K.noise(t, .3, 1300, 3, .035); f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1500, t + .25); K.tone('sawtooth', 110, t, .012, .28, 140); break; }
      case 'stab': K.noise(t + T(90) / 1000, .04, 1600, 2, .045); K.tone('triangle', 520, t + T(90) / 1000, .02, .06, 380); break;
      case 'shot': K.tone('sine', 150, t, .07, .09, 60); K.noise(t, .035, 1400, 1.5, .06); metal(K, t + .03, .012, 520); break;
      case 'harpoon': K.tone('sine', 120, t, .07, .12, 55); K.noise(t, .12, 1800, .8, .03); for(let i = 0; i < 4; i++) K.noise(t + .03 + i * .025, .015, 1500, 4, .03); break;
      case 'glass': K.noise(t, .15, 700, .8, .02, 'lowpass'); K.tone('sine', 1100, t + T(120) / 1000, .018, .18); K.tone('sine', 1560, t + T(120) / 1000, .01, .14); K.noise(t + T(120) / 1000, .18, 900, .7, .03); break;
      case 'smog': K.noise(t, .4, 700, .6, .045, 'lowpass', .08); break;
      case 'zap': for(let i = 0; i < (o.needle ? 2 : 5); i++) K.noise(t + i * .03 + Math.random() * .015, .02, 1500, 1.2, .04); K.tone('square', 95, t, .008, .18); break;
      case 'steam': K.noise(t, .35, 2200, .7, .035, 'bandpass', .03); K.tone('sine', 160, t, .03, .15, 90); break;
      case 'throw': { const f = K.noise(t, .2, 500, 1.2, .03); f.frequency.linearRampToValueAtTime(1100, t + .18); break; }
      case 'ratchet': for(let i = 0; i < 6; i++){ K.noise(t + i * .05, .018, 1200, 3, .035); K.tone('triangle', 420, t + i * .05, .012, .03); } K.noise(t + .3, .3, 2000, .7, .025, 'bandpass', .03); break;
    }
  } catch(x){} }
  function deathSnd(v){ const ax = A(); if(!ax) return; try {
    const K = kit(ax, .6), t = K.t;
    K.tone('sine', 70, t, .1, .35, 38, true);                               // dumpfer Aufschlag
    const pings = v === 'light' ? 6 : v === 'glass' ? 4 : 5;
    for(let i = 0; i < pings; i++) metal(K, t + .06 + i * (.05 + Math.random() * .04), v === 'heavy' ? .03 : .022, (v === 'heavy' ? 180 : 300) + Math.random() * 160);   // Zahnräder klappern
    K.noise(t + .05, .55, 1800, .6, .03, 'bandpass', .06);                 // Dampf entweicht
    if(v === 'glass'){ [1180, 1420, 980].forEach((f, i) => K.tone('sine', f, t + .04 + i * .05, .012, .2)); K.noise(t + .04, .12, 1500, 1, .025); }
    if(v === 'whistle'){ K.tone('sine', 820, t + .02, .018, .5, 560); K.tone('sine', 1230, t + .02, .006, .45, 840); }
    if(v === 'oil'){ for(let i = 0; i < 3; i++) K.tone('sine', 220 - i * 30, t + .15 + i * .12, .03, .12, 120); }
    if(v === 'saw'){ const f = K.noise(t, .7, 1200, 3, .03); f.frequency.exponentialRampToValueAtTime(300, t + .7); }
    if(v === 'plonk'){ K.tone('sine', 180, t + .32, .06, .18, 120); K.tone('sine', 150, t + .58, .03, .12, 110); }
    if(v === 'heavy') K.tone('sine', 55, t + .12, .08, .4, 32, true);
  } catch(x){} }

  /* ---------- Tod: Zerfall in Zahnräder + Dampf + Typ-Teil ---------- */
  function deathFx(e){
    const key = keyOf(e); if(off() || !key) return; const D = DEATH[key] || DEATH.brassgolem, r = rect(spr(e)); if(!r) return;
    const z = r.height / 150, L = layer(1800), cx = r.left + r.width / 2, cy = r.top + r.height * .55, gy = r.top + r.height * .97, dir = 1;   // Teile fallen nach rechts weg (weg von den Helden)
    note('death', key); e.el.classList.add('citdie');
    for(let i = 0; i < D.g; i++){ const a = -Math.PI / 2 + (i - (D.g - 1) / 2) * .7, sp = (60 + i * 17 % 40) * z, x1 = cx + Math.cos(a) * sp * 1.4 * dir + (i % 2 ? 18 : -10) * z, col = BRc[i % 3];
      const d = div(L, IMG.gear(.8 + (i % 3) * .22, col, 7 + i % 3), cx, cy); fly(d, cx + (i - D.g / 2) * 6 * z, cy - 10 * z, x1, gy - 4 * z, T(620 + i * 40), {lift:(46 + (i * 13) % 30) * z, spin:(i % 2 ? 1 : -1) * 540, fade:.85, ease:'cubic-bezier(.3,.2,.6,1)'}); }
    for(let i = 0; i < D.steam; i++) pop(L, IMG.puff(1 + (i % 3) * .25, D.sc || '#eef0f4'), cx + (i - D.steam / 2) * 14 * z, cy - (i % 2) * 18 * z, T(900), {s0:.4, s1:1.7, dy:-(40 + i * 8) * z, dx:(i % 2 ? 10 : -6) * z, delay:T(60 + i * 50)});
    if(D.spark) for(let i = 0; i < 4; i++) pop(L, IMG.spark(1, D.spark), cx + (i - 1.5) * 12 * z, r.top + r.height * .2, T(420), {dx:(i - 1.5) * 16 * z, dy:-14 * z, delay:T(i * 40)});
    D.parts.forEach(([p, mv], i) => {
      if(p === 'oil'){ const d = div(L, sv(120 * z, 20 * z, `<ellipse rx="${50 * z}" ry="${6 * z}" fill="#1a1408" stroke="${OL}" stroke-width="1.2" opacity=".85"/><ellipse cx="${-14 * z}" cy="${-1.5 * z}" rx="${12 * z}" ry="${1.6 * z}" fill="#8a7a4a" opacity=".45"/>`), cx, gy - 2 * z);
        d.animate([{transform:`translate(${cx}px,${gy - 2 * z}px) scale(.15,.4)`, opacity:0}, {transform:`translate(${cx}px,${gy - 2 * z}px) scale(1,1)`, opacity:1, offset:.6}, {transform:`translate(${cx}px,${gy - 2 * z}px) scale(1.1,1)`, opacity:0}], {duration:T(1600), fill:'forwards', delay:T(200)});
        for(let j = 0; j < 3; j++) pop(L, IMG.drop(z, '#3a2a10'), cx + (j - 1) * 14 * z, cy, T(500), {dy:(gy - cy) * .9, s0:1, s1:.8, delay:T(j * 60)}); return; }
      const html = (PART[p] || ((s) => IMG[p] ? IMG[p](s, '#b8dcff') : ''))(z * (p === 'gear' ? 1.1 : 1));
      const x0 = cx + (i - D.parts.length / 2) * 10 * z, y0 = p === 'dome' || p === 'tophat' || p === 'sou' ? r.top + r.height * .22 : cy;
      const d = div(L, html, x0, y0); const fx = i % 2 ? -1 : 1;
      if(mv === 'roll') fly(d, x0, y0, x0 + 60 * z, gy - 12 * z, T(900), {lift:30 * z, spin:360, fade:.6, ease:'cubic-bezier(.3,.3,.6,1)'});   // kurz rollen, früh ausblenden (nicht über den Nachbarn liegen bleiben)
      else if(mv === 'fall') fly(d, x0, y0, x0 + (14 + i * 12) * z * fx, gy - 6 * z, T(560), {lift:22 * z, spin:(i % 2 ? -1 : 1) * 160, fade:.9, ease:'cubic-bezier(.5,0,.8,1)'});
      else if(mv === 'drop') fly(d, x0, y0 - 10 * z, x0, gy - 16 * z, T(300), {fade:.95, ease:'cubic-bezier(.6,0,1,1)'});
      else if(mv === 'fly') fly(d, x0, y0, x0 + (50 + i * 30) * z * fx, y0 - (70 + i * 16) * z, T(700), {spin:(i % 2 ? -1 : 1) * 720, fade:.55});
      else if(mv === 'shoot') fly(d, x0, y0, x0 + (i - 1) * 60 * z, y0 - (110 + i * 20) * z, T(520), {aim:true, fade:.5});
      else if(mv === 'shard') fly(d, x0, r.top + r.height * .2, x0 + (i - 1.5) * 34 * z, gy - 4 * z, T(520), {lift:30 * z, spin:(i % 2 ? 1 : -1) * 300, fade:.85});
      else if(mv === 'plonk'){ d.style.opacity = 0; setTimeout(() => { d.style.opacity = 1; d.animate([{transform:`translate(${x0}px,${y0}px)`}, {transform:`translate(${x0}px,${gy - 20 * z}px)`, offset:.35, easing:'cubic-bezier(.5,0,1,1)'},
          {transform:`translate(${x0 + 20 * z}px,${gy - 34 * z}px) rotate(60deg)`, offset:.5}, {transform:`translate(${x0 + 40 * z}px,${gy - 20 * z}px) rotate(160deg)`, offset:.62}, {transform:`translate(${x0 + 200 * z}px,${gy - 20 * z}px) rotate(720deg)`, opacity:0}],
          {duration:T(1500), fill:'forwards'}); }, T(40)); }
    });
  }

  /* ---------- Hooks ---------- */
  let CUR = null, DYING = null;
  { const _rt = retrigger; retrigger = function(el, cls){ const r = _rt.apply(this, arguments);
      try { if(cls === 'lunge' && CUR && el === CUR.e.el && CUR.it.dmg){ const k = CUR.k++; hitFx(CUR.e, CUR.it, k, CUR.n); } } catch(x){ console.error('citfx hit', x); }
      return r; }; }
  { const _ea = enemyAction; enemyAction = async function(e){
      const key = keyOf(e), it = e && e.intent;
      if(!key || !it) return _ea.apply(this, arguments);
      const hs = (S.heroes ? Object.values(S.heroes) : []).filter(h => h && !h.dead), snap = new Map(hs.map(h => [h, [h.hp, h.block || 0]]));
      const pre = CUR; CUR = {e, it, k:0, n:it.hits || 1};
      try {
        if(!off()){
          if(it.dmg && RANGED.includes(key) && !e.frozen){ e.el.classList.add('citwind'); await sleep(150); e.el.classList.remove('citwind'); }   // kurz zielen/aufladen
          else if(!it.dmg && it.atk === 'aoe' && (it.rust || it.poison)) await curseFx(e, it);
        }
        const r = await _ea.apply(this, arguments);
        if(it.rust && !e.dead && typeof STATUS !== 'undefined' && STATUS.rust){                       // Rust: alle getroffenen Ziele (Fluch: alle Ziele der Angriffsart)
          const tgt = it.dmg ? hs.filter(h => !h.dead && snap.has(h) && (h.hp < snap.get(h)[0] || (h.block || 0) < snap.get(h)[1]))
                             : (() => { try { return atkTargets(e, it).map(([h]) => h).filter(h => h && !h.dead); } catch(x){ return []; } })();
          if(tgt.length){ await sleep(120); tgt.forEach(h => applyStatus(h, 'rust', it.rust)); }
        }
        return r;
      } finally { if(e.el) e.el.classList.remove('citwind'); CUR = pre; } }; }
  { const _ke = killEnemy; killEnemy = function(e){
      const key = keyOf(e), fresh = key && !e.dead;
      const pre = DYING; DYING = fresh ? key : pre;
      try { const r = _ke.apply(this, arguments); if(fresh && e.dead && !e.regrowIn) try { deathFx(e); } catch(x){ console.error('citfx death', x); } return r; }
      finally { DYING = pre; } }; }
  { const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
      if(n === 'death' && (DYING || (o && o.b === 'citadel'))){ deathSnd(DYING ? (DEATH[DYING] || {}).v : 'heavy'); return; }
      return _sfx.apply(this, arguments); }; }
  { const _sm = summonMinion; summonMinion = async function(leader, kind){
      const before = new Set(S.enemies || []); const p = _sm.apply(this, arguments);
      try { if(kind === 'drone' && !off()){ const g = (S.enemies || []).find(o => !before.has(o)); if(g) setTimeout(() => summonFx(g), 30); } } catch(x){}
      return p; }; }
  function summonFx(g){ if(off() || !g.el) return; const r = rect(spr(g)); if(!r) return; const z = r.height / 108, L = layer(1000), cx = r.left + r.width / 2, cy = r.top + r.height * .55;
    note('summon', 'drone'); snd('ratchet');
    for(let i = 0; i < 4; i++) pop(L, IMG.puff(1.1, '#eef0f4'), cx + (i - 1.5) * 16 * z, cy + 10 * z, T(700), {s0:.5, s1:1.6, dy:-26 * z, delay:T(i * 50)});
    for(let i = 0; i < 3; i++) pop(L, IMG.spark(.9), cx + (i - 1) * 18 * z, cy - 10 * z, T(360), {dx:(i - 1) * 14 * z, dy:-10 * z, delay:T(120 + i * 60)});
    const gd = div(L, IMG.gear(1.4, '#e0a845', 10), cx, cy); gd.animate([{transform:`translate(${cx}px,${cy}px) scale(.3) rotate(0deg)`, opacity:1}, {transform:`translate(${cx}px,${cy}px) scale(1.6) rotate(200deg)`, opacity:0}], {duration:T(520), fill:'forwards'}); }
  /* Absicht: rust:n */
  { const _ih = intentHTML; intentHTML = function(e){ const r = _ih.apply(this, arguments);
      try { const it = e && e.intent; if(!it || !it.rust || e.frozen || e.mindStun) return r;
        const who = it.atk === 'aoe' || (!it.dmg && !it.atk) ? 'ALL heroes' : 'the targets', icon = SVG.citRustIcon || SVG.debuffIcon;
        if(!/class="ip deb"/.test(r.html)) r.html += `<span class="ip deb">${SVG.debuffIcon}</span>`;
        const text = `<b>${it.rust}</b> Rust on ${who}`;
        r.tipHtml += `<div class="tl"><span class="ti">${icon}</span><span>${text}</span></div>`; r.tip += (r.tip.endsWith(': ') ? '' : ', ') + text.replace(/<[^>]+>/g, '');
      } catch(x){}
      return r; }; }
  return {log, keyOf, hitFx, deathFx, summonFx, snd, deathSnd, DEATH, R};
})();
