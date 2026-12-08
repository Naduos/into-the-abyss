/* ===== ENEMYFX (06.12.): Angriffs-/Todes-Animationen der normalen Gegner (Wald, Nacht, Berge, Wüste), Diener und Event-Gegner =====
   Technik wie citadel_fx.js: Arm + Waffe liegen in den Figuren als eigene Gruppen mit Drehpunkt (eart/enemy/*.js, EA2.grp):
     .ewf vorderer Arm/Waffe, .ewb hinterer, .eww Waffe, .ewo Schild/Nebenhand, .edp eigenes Todes-Teil.
   - Angriff: die Gruppe holt aus und schlägt zu (CSS an .lunge, Schlag ≈ Schaden bei 130 ms). Fernkämpfer springen nicht vor
     (kleiner Rückstoß) und schießen ein Geschoss, das genau zum Schaden ankommt. Einzel / Mehrfach (letzter Treffer nur etwas
     größer, kein Extra-Klang) / Area als Band über die Heldenreihe / Pierce fliegt durch / Splash = Nebenziele kleiner.
     Mehrere Ziele gleichzeitig = übereinander. Flüche ohne Schaden: Wolke über den Zielen (läuft parallel, keine Wartezeit).
   - Tod: Figur vergeht im Thema des Bioms (Wald welkt, Nacht verraucht, Berge bröckeln, Wüste rieselt weg),
     Teilchen im Thema + ein eigenes Teil der Figur fällt/rollt/fliegt weg (Klon der echten Gruppe) + Klang.
   Rein optisch: keine rng()-Aufrufe, keine Änderung am Spielzustand, kein zusätzliches Warten. PREVIEW/FASTFWD: nichts. */
const ENEMYFX = (() => {
  const off = () => (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD);
  const spd = () => Math.min(8, Math.max(.25, (typeof OPT !== 'undefined' && +OPT.speed) || 1));
  const T = ms => ms / spd();
  const OL = '#140d0a', NS = 'http://www.w3.org/2000/svg';
  const log = []; const note = (k, a) => { log.push([k, a, Math.round(performance.now())]); if(log.length > 400) log.shift(); };
  const CFG = {};                                                    // Rezepte je Gegner-Schlüssel (unten je Biom)
  const keyOf = u => { if(!u || u.hero || u.elite || u.boss || u.mirage || typeof u.key !== 'string') return null;
    const k = u.key.startsWith('b_') ? u.key.slice(2) : u.key; return CFG[k] ? k : null; };

  /* ---------- Stil: Bewegung der Arm-/Waffengruppen ---------- */
  const MOVES = {   // Ausholen bis ~25 %, Schlag bei ~42 % (≈ 130 ms = Schaden), dann zurück
    slash:'0%{transform:none}25%{transform:rotate(40deg)}42%{transform:rotate(-36deg)}70%{transform:rotate(-10deg)}100%{transform:none}',
    chop:'0%{transform:none}26%{transform:rotate(58deg)}43%{transform:rotate(-26deg)}72%{transform:rotate(-6deg)}100%{transform:none}',
    stab:'0%{transform:none}24%{transform:translate(6px,-1px) rotate(4deg)}42%{transform:translate(-17px,2px) rotate(-6deg)}70%{transform:translate(-5px,0)}100%{transform:none}',
    bash:'0%{transform:none}24%{transform:translate(5px,0)}42%{transform:translate(-15px,0) scale(1.06)}72%{transform:translate(-4px,0)}100%{transform:none}',
    punch:'0%{transform:none}24%{transform:rotate(16deg)}42%{transform:rotate(-30deg) translate(-4px,0)}72%{transform:rotate(-8deg)}100%{transform:none}',
    bite:'0%{transform:none}26%{transform:rotate(-26deg)}42%{transform:rotate(7deg)}62%{transform:rotate(2deg)}100%{transform:none}',
    cast:'0%{transform:none;filter:none}24%{transform:rotate(14deg) translate(0,-4px);filter:brightness(1.25)}42%{transform:rotate(-16deg) translate(-4px,0);filter:brightness(1.45)}100%{transform:none;filter:none}',
    shoot:'0%{transform:none}10%{transform:translate(-2px,0)}26%{transform:translate(7px,-1px) rotate(3deg)}100%{transform:none}',
    throw:'0%{transform:none}10%{transform:rotate(40deg)}24%{transform:rotate(-38deg)}60%{transform:rotate(-12deg)}100%{transform:none}',
    flap:'0%{transform:none}24%{transform:scale(1,.55) rotate(-8deg)}42%{transform:scale(1.06,1.12) rotate(6deg)}100%{transform:none}',
    sting:'0%{transform:none}25%{transform:rotate(20deg)}42%{transform:rotate(-30deg)}72%{transform:rotate(-8deg)}100%{transform:none}',
    lunge:'0%{transform:none}25%{transform:translate(6px,2px) scale(.96)}42%{transform:translate(-16px,-2px) scale(1.06)}100%{transform:none}',
    gape:'0%{transform:none}25%{transform:scale(.82) rotate(6deg)}42%{transform:scale(1.3) rotate(-8deg)}70%{transform:scale(1.08)}100%{transform:none}',
  };
  const DIE = {     // Figur vergeht je Thema
    wood:'0%{transform:none;filter:none}12%{transform:translate(-2px,0) rotate(-1.5deg)}24%{transform:translate(2px,0) rotate(1.5deg)}100%{transform:translate(4px,12px) rotate(5deg) scale(.95,.84);filter:saturate(.25) brightness(.62) sepia(.4)}',
    night:'0%{transform:none;filter:none;opacity:1}18%{filter:brightness(1.5) saturate(.6)}100%{transform:translate(0,-10px) scale(.92,1.06);filter:brightness(.5) saturate(0) blur(1.5px);opacity:.15}',
    bones:'0%{transform:none}10%{transform:translate(-2px,0) rotate(-2deg)}20%{transform:translate(2px,0) rotate(2deg)}100%{transform:translate(0,18px) scale(1.04,.7);filter:brightness(.6) saturate(.4)}',
    stone:'0%{transform:none}8%{transform:translate(-3px,0)}16%{transform:translate(3px,0)}24%{transform:translate(-2px,1px)}32%{transform:translate(2px,0)}100%{transform:translate(0,16px) scale(.97,.82);filter:brightness(.55) saturate(.5)}',
    sand:'0%{transform:none;clip-path:inset(0 -20% 0 -20%);filter:none}15%{transform:translate(-1px,0)}100%{transform:translate(0,8px);clip-path:inset(100% -20% 0 -20%);filter:sepia(.7) saturate(.6) brightness(.9)}',
  };
  const css = `.ewf,.ewb,.edp{transform-box:view-box}
${Object.entries(MOVES).map(([k, kf]) => `@keyframes efm_${k}{${kf}}
.unit.enemy.lunge.efm-${k}.efp-f .ewf,.unit.enemy.lunge.efm-${k}.efp-fb .ewf,.unit.enemy.lunge.efm-${k}.efp-b .ewb{animation:efm_${k} .32s cubic-bezier(.3,.1,.3,1)}
.unit.enemy.lunge.efm-${k}.efp-fb .ewb{animation:efm_${k} .32s cubic-bezier(.3,.1,.3,1) .06s}`).join('\n')}
/* Verbündeter Crystal Golem (08.12.): Schlagarm bewegt sich beim Angriff wie bei den Gegner-Golems */
.unit.ally.attack .ewf{animation:efm_punch .32s cubic-bezier(.3,.1,.3,1)}
.unit.enemy.efr.lunge .sprite{animation:efKick .3s ease-out}
@keyframes efKick{25%{transform:translateX(6px)}}
${Object.entries(DIE).map(([k, kf]) => `@keyframes efd_${k}{${kf}}\n.unit.enemy.efd-${k} .sprite{animation:efd_${k} ${k === 'sand' ? .75 : .6}s ease-in forwards}`).join('\n')}
.unit.efh-eww .eww,.unit.efh-ewwb .ewwb,.unit.efh-ewo .ewo,.unit.efh-edp .edp,.unit.efh-ewf .ewf,.unit.efh-ewb .ewb{visibility:hidden}
.efp{position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity}
.efp>svg{display:block;overflow:visible}`;
  { const st = document.createElement('style'); st.id = 'enemyfx-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }

  /* ---------- Geometrie ---------- */
  const spr = u => u && u.el && (u.el.querySelector('.sprite') || u.el);
  const sSvg = u => u && u.el && u.el.querySelector('.sprite svg');
  const rect = el => { const r = el && el.getBoundingClientRect(); return r && r.width ? r : null; };
  const ctr = (u, fy = .48) => { const r = rect(spr(u)); return r ? [r.left + r.width / 2, r.top + r.height * fy, r] : null; };
  const zz = () => { try { return stageScale(); } catch(x){ return 1; } };
  const grpEl = (e, c) => { const s = sSvg(e); if(!s) return null; const p = c.p === 'b' ? '.ewb' : '.ewf';
    return s.querySelector(p + ' .eww, ' + p + ' .ewwb') || s.querySelector(p); };
  /* Mündung: c.mz = Anteil im Figurenrechteck, sonst Anteil im Waffenrechteck je Bewegung */
  const MZ = {cast:[.25, .04], shoot:[.05, .5], throw:[.3, .1], flap:[.1, .5], sting:[.1, .1], bite:[.05, .5], punch:[0, .5], lunge:[0, .45]};
  function muzzle(e, c){
    if(c.mz){ const r = rect(spr(e)); return r ? [r.left + r.width * c.mz[0], r.top + r.height * c.mz[1]] : null; }
    const w = grpEl(e, c), r = rect(w) || rect(spr(e)); if(!r) return null; const m = MZ[c.m] || [0, .5];
    return [r.left + r.width * m[0], r.top + r.height * m[1]]; }
  const layer = ms => gxLayer('enemyfx', T(ms) + 200);
  const div = (L, html, x, y) => { const d = document.createElement('div'); d.className = 'efp'; d.innerHTML = html; d.style.transform = `translate(${x}px,${y}px)`; L.appendChild(d); return d; };
  const svgEl = L => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('width', innerWidth); s.setAttribute('height', innerHeight); s.style.cssText = 'position:absolute;left:0;top:0;overflow:visible'; L.appendChild(s); return s; };
  const path = (s, d, col, w, x = {}) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('stroke', col); p.setAttribute('stroke-width', w); p.setAttribute('fill', x.fill || 'none');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); if(x.op != null) p.setAttribute('opacity', x.op); s.appendChild(p); return p; };

  /* ---------- Farben ---------- */
  const hx = c => { c = c.replace('#', ''); if(c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lt = (c, t = .35) => mix(c, '#ffffff', t), dk = (c, t = .35) => mix(c, '#000000', t);

  /* ---------- kleine Bilder – Mittelpunkt (0,0), Flug nach links ---------- */
  const sv = (w, h, body) => `<svg width="${w}" height="${h}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}" style="margin:${-h / 2}px 0 0 ${-w / 2}px">${body}</svg>`;
  const S = (s, b) => `<g transform="scale(${s})">${b}</g>`;
  let gid = 0; const rgd = (a, b) => { const id = 'efg' + (++gid % 999); return [id, `<defs><radialGradient id="${id}" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="${lt(a, .6)}"/><stop offset=".5" stop-color="${a}"/><stop offset="1" stop-color="${b || dk(a, .3)}"/></radialGradient></defs>`]; };
  const IMG = {
    arrow:(s, c = '#9ab84a') => sv(76 * s, 16 * s, S(s, `<path d="M8 0 H30" stroke="#fff" stroke-width="2.4" opacity=".22" stroke-linecap="round"/><path d="M-12 0 H22" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><path d="M-12 0 H22" stroke="#b89a5a" stroke-width="1.8" stroke-linecap="round"/>`
      + `<path d="M-22 0 L-11 -4.4 L-13 0 L-11 4.4Z" fill="#d8dce4" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M15 0 L24 -5 L27 -5 L21 0 L27 5 L24 5Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`)),
    bolt:(s, c = '#6a4a2a') => sv(56 * s, 16 * s, S(s, `<path d="M6 0 H24" stroke="#fff" stroke-width="2.4" opacity=".2" stroke-linecap="round"/><path d="M-10 0 H14" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/><path d="M-10 0 H14" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`
      + `<path d="M-19 0 L-9 -5 L-9 5Z" fill="#c8ccd4" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M9 0 L16 -5 L18 0 L16 5Z" fill="${lt(c, .3)}" stroke="${OL}" stroke-width="1"/>`)),
    orb:(s, c = '#ffcf4a') => { const [id, d] = rgd(c); return sv(40 * s, 40 * s, `${d}<circle r="${15 * s}" fill="${c}" opacity=".2"/><path d="M${6 * s} ${-5 * s} Q${22 * s} ${-2 * s} ${30 * s} 0 Q${22 * s} ${2 * s} ${6 * s} ${5 * s}Z" fill="${c}" opacity=".45"/><circle r="${8 * s}" fill="url(#${id})" stroke="${OL}" stroke-width="1.3"/><circle cx="${-2.4 * s}" cy="${-2.6 * s}" r="${2 * s}" fill="#fff" opacity=".55"/>`); },
    glob:(s, c = '#a83ad8') => { const [id, d] = rgd(c); return sv(46 * s, 26 * s, `${d}${S(s, `<path d="M-9 0 Q-9 -8 0 -8 Q8 -8 18 -2 Q24 0 18 2 Q8 8 0 8 Q-9 8 -9 0Z" fill="url(#${id})" stroke="${OL}" stroke-width="1.4"/><circle cx="-3" cy="-3" r="2" fill="#fff" opacity=".45"/><circle cx="20" cy="5" r="2" fill="${c}" stroke="${OL}" stroke-width=".8"/>`)}`); },
    drop:(s, c = '#7ad0ff') => sv(30 * s, 20 * s, S(s, `<path d="M-8 0 Q-8 -6 0 -6 Q8 -5 16 0 Q8 5 0 6 Q-8 6 -8 0Z" fill="${c}" stroke="${OL}" stroke-width="1.3"/><path d="M-5 -2 Q-3 -4 0 -4" stroke="#fff" stroke-width="1.2" opacity=".6" fill="none"/>`)),
    puff:(s, c = '#eef0f4') => sv(40 * s, 32 * s, S(s, `<g fill="${c}" stroke="${OL}" stroke-width="1.3" opacity=".9"><circle cx="-7" cy="3" r="7"/><circle cx="6" cy="4" r="7.5"/><circle cx="0" cy="-3" r="8.5"/></g><circle cx="-3" cy="-6" r="2.4" fill="#fff" opacity=".3"/>`)),
    leaf:(s, c = '#5aa83a') => sv(30 * s, 30 * s, S(s, `<path d="M-11 0 Q0 -9 11 0 Q0 9 -11 0Z" fill="${c}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M-9 0 H9" stroke="${dk(c, .4)}" stroke-width=".9"/>`)),
    petal:(s, c = '#f4ecff') => sv(26 * s, 26 * s, S(s, `<path d="M-9 0 Q-2 -7 9 -2 Q4 6 -9 0Z" fill="${c}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M-6 0 Q0 -2 5 -1" stroke="${dk(c, .25)}" stroke-width=".8" fill="none"/>`)),
    needle:(s, c = '#e0c8ff') => sv(50 * s, 10 * s, S(s, `<path d="M8 0 H22" stroke="${c}" stroke-width="2" opacity=".35" stroke-linecap="round"/><path d="M-14 0 L8 -2.2 L11 0 L8 2.2Z" fill="${c}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`)),
    seed:(s, c = '#e0c8ff') => sv(30 * s, 30 * s, S(s, `${[0, 40, 80, 120, 160, 200].map(a => `<path d="M2 0 L12 0" transform="rotate(${a - 80})" stroke="#f4f0ff" stroke-width="1.1" stroke-linecap="round"/>`).join('')}<path d="M-7 0 L1 -2.4 L3 0 L1 2.4Z" fill="${c}" stroke="${OL}" stroke-width="1.1"/>`)),
    cone:(s, c = '#8a5a2a') => sv(24 * s, 24 * s, S(s, `<ellipse rx="6" ry="8" fill="${c}" stroke="${OL}" stroke-width="1.3"/><path d="M-5 -3 H5 M-5.6 1 H5.6 M-4.4 5 H4.4" stroke="${dk(c, .5)}" stroke-width="1"/><path d="M0 -8 V-11" stroke="${OL}" stroke-width="1.6"/>`)),
    splinter:(s, c = '#8a6236') => sv(22 * s, 12 * s, S(s, `<path d="M-9 -1 L7 -3 L9 0 L6 2.6 L-8 2Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M-6 0 H4" stroke="${dk(c, .4)}" stroke-width=".7"/>`)),
    spore:(s, c = '#c8ff8a') => sv(20 * s, 20 * s, `<circle r="${6 * s}" fill="${c}" opacity=".22"/><circle r="${2.8 * s}" fill="${c}" stroke="${OL}" stroke-width=".9"/>`),
    wisp:(s, c = '#c88aff') => sv(52 * s, 26 * s, S(s, `<path d="M-8 0 Q-6 -7 2 -6 Q12 -5 24 -1 Q14 0 24 3 Q12 6 2 6 Q-6 7 -8 0Z" fill="${c}" opacity=".5"/><circle r="6" fill="${c}" stroke="${OL}" stroke-width="1.2"/><circle cx="-1.6" cy="-1.6" r="2.4" fill="#fff" opacity=".6"/>`)),
    bone:(s, c = '#ece4ce') => sv(30 * s, 16 * s, S(s, `<path d="M-8 0 H8" stroke="${OL}" stroke-width="5.4" stroke-linecap="round"/><path d="M-8 0 H8" stroke="${c}" stroke-width="3" stroke-linecap="round"/>${[[-9, -2.4], [-9, 2.4], [9, -2.4], [9, 2.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" stroke="${OL}" stroke-width="1"/>`).join('')}`)),
    skull:(s, c = '#5aff9a') => sv(40 * s, 30 * s, S(s, `<path d="M4 -4 Q18 -3 26 0 Q18 3 4 4Z" fill="${c}" opacity=".45"/><circle r="7.4" fill="#e8e0c8" stroke="${OL}" stroke-width="1.3"/><path d="M-4 5 H4 V9 H-4Z" fill="#e8e0c8" stroke="${OL}" stroke-width="1.1"/><circle cx="-2.8" cy="0" r="2" fill="${c}"/><circle cx="2.8" cy="0" r="2" fill="${c}"/>`)),
    rock:(s, c = '#9a8a7a') => sv(34 * s, 34 * s, S(s, `<path d="M-11 -3 Q-12 -11 -2 -12 Q10 -12 12 -2 Q13 9 1 11 Q-11 11 -11 -3Z" fill="${c}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 -10 Q12 -4 11 4 Q6 9 1 10 Q8 2 6 -10Z" fill="${dk(c, .35)}" opacity=".5"/><path d="M-6 -6 L-1 -2 M3 2 L7 5" stroke="${dk(c, .45)}" stroke-width="1"/>`)),
    chip:(s, c = '#9a8a7a') => sv(16 * s, 16 * s, `<path d="M${-5 * s} ${-3 * s} L${3 * s} ${-5 * s} L${5 * s} ${2 * s} L${-2 * s} ${5 * s}Z" fill="${c}" stroke="${OL}" stroke-width="1"/>`),
    shard:(s, c = '#c8f0ff') => sv(16 * s, 20 * s, S(s, `<path d="M0 -8 L4 0 L0 8 L-3 0Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M0 -6 L1.6 0" stroke="#fff" stroke-width=".8" opacity=".5"/>`)),
    crystal:(s, c = '#7ac8f0') => sv(40 * s, 20 * s, S(s, `<path d="M-14 0 L-4 -6 L12 -3 L16 0 L12 3 L-4 6Z" fill="${c}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M-4 -6 L-2 0 L-4 6 M-2 0 L16 0" stroke="${dk(c, .35)}" stroke-width=".9" fill="none"/><path d="M-10 -1 L-4 -4" stroke="#fff" stroke-width="1" opacity=".5"/>`)),
    fire:(s, c = '#ff7a1a') => { const [id, d] = rgd('#ffcf3a', c); return sv(50 * s, 30 * s, `${d}${S(s, `<path d="M-8 0 Q-8 -9 2 -8 Q10 -7 24 -4 Q16 -1 26 2 Q12 6 2 8 Q-8 8 -8 0Z" fill="${c}" stroke="${OL}" stroke-width="1.3"/><circle cx="-1" r="5.6" fill="url(#${id})"/>`)}`); },
    ember:(s, c = '#ffb03a') => sv(12 * s, 12 * s, `<circle r="${3 * s}" fill="${c}" stroke="${dk(c, .5)}" stroke-width="1"/>`),
    sand:(s, c = '#d8b070') => sv(40 * s, 30 * s, S(s, `<g fill="${c}" stroke="${OL}" stroke-width="1.1" opacity=".85"><circle cx="-6" cy="2" r="6"/><circle cx="5" cy="3" r="6.4"/><circle cx="0" cy="-3" r="7"/></g>${[[-12, -6], [12, -5], [-10, 8], [13, 7]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${dk(c, .2)}"/>`).join('')}`)),
    grain:(s, c = '#d8b070') => sv(8 * s, 8 * s, `<circle r="${1.6 * s}" fill="${c}"/>`),
    snow:(s, c = '#f2f8ff') => sv(16 * s, 16 * s, `<circle r="${3.4 * s}" fill="${c}" stroke="${mix(c, '#5a7a9a', .5)}" stroke-width="1"/>`),
    spike:(s, c = '#e0d0a0') => sv(20 * s, 12 * s, S(s, `<path d="M-8 0 L6 -3 Q8 0 6 3Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`)),
    bat:(s, c = '#3a2a3a') => sv(36 * s, 20 * s, S(s, `<path d="M0 -2 Q-6 -10 -15 -6 Q-11 -3 -12 1 Q-7 -1 -4 3 Q0 1 4 3 Q7 -1 12 1 Q11 -3 15 -6 Q6 -10 0 -2Z" fill="${c}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="-1.4" cy="-1" r=".9" fill="#ffd23a"/><circle cx="1.4" cy="-1" r=".9" fill="#ffd23a"/>`)),
    soul:(s, c = '#bfe8ff') => sv(30 * s, 46 * s, S(s, `<path d="M0 -6 Q7 -4 6 4 Q4 12 0 20 Q-4 12 -6 4 Q-7 -4 0 -6Z" fill="${c}" opacity=".35"/><circle r="5.5" fill="${c}" stroke="${OL}" stroke-width="1.1"/><circle cx="-1.6" cy="-1.6" r="2" fill="#fff" opacity=".7"/>`)),
    rune:(s, c = '#7ad8ff') => sv(30 * s, 30 * s, S(s, `<circle r="12" fill="${c}" opacity=".2"/><circle r="8" fill="#5a5a66" stroke="${OL}" stroke-width="1.3"/><path d="M-3 -4 L3 0 L-3 4 M2 -5 V5" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`)),
    scarab:(s, c = '#2a7a6a') => sv(26 * s, 22 * s, S(s, `<ellipse rx="7" ry="5.4" fill="${c}" stroke="${OL}" stroke-width="1.2"/><path d="M0 -5 V5" stroke="${OL}" stroke-width=".9"/><circle cx="-8" r="2.6" fill="${dk(c, .3)}" stroke="${OL}" stroke-width="1"/><path d="M-4 -5 L-6 -8 M2 -5 L2 -8 M-4 5 L-6 8 M2 5 L2 8" stroke="${OL}" stroke-width="1"/>`)),
    spark:(s, c = '#ffd84a') => sv(26 * s, 26 * s, S(s, `<g stroke="${c}" stroke-width="2" stroke-linecap="round">${[[-9, -6], [-4, -11], [5, -10], [10, -3], [-10, 3], [7, 6], [0, 10]].map(([a, b]) => `<path d="M${a * .3} ${b * .3} L${a} ${b}"/>`).join('')}</g><circle r="2.8" fill="#fff6c0"/>`)),
    ring:(s, c) => sv(60 * s, 60 * s, `<circle r="${22 * s}" fill="none" stroke="${c}" stroke-width="${3 * s}" opacity=".8"/><circle r="${22 * s}" fill="none" stroke="${OL}" stroke-width="${1 * s}" opacity=".35"/>`),
    slash:(s, c) => sv(60 * s, 60 * s, `<path d="M${-18 * s} ${-16 * s} Q${6 * s} ${-6 * s} ${16 * s} ${18 * s}" stroke="${OL}" stroke-width="${7 * s}" fill="none" stroke-linecap="round" opacity=".5"/><path d="M${-18 * s} ${-16 * s} Q${6 * s} ${-6 * s} ${16 * s} ${18 * s}" stroke="${c}" stroke-width="${3.6 * s}" fill="none" stroke-linecap="round"/>`),
    bite:(s, c) => sv(50 * s, 50 * s, S(s, `${[-1, 1].map(k => `<path d="M-14 ${k * 4} Q0 ${k * 16} 14 ${k * 4}" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-14 ${k * 4} Q0 ${k * 16} 14 ${k * 4}" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>${[-8, 0, 8].map(x => `<path d="M${x - 2.4} ${k * (7 + (x ? 0 : 3))} L${x} ${k * (2 + (x ? 0 : 3))} L${x + 2.4} ${k * (7 + (x ? 0 : 3))}Z" fill="#f2f0d8" stroke="${OL}" stroke-width=".9"/>`).join('')}`).join('')}`)),
  };
  const PSC = {drop:1.7, puff:1.4, glob:1.45, needle:1.5, arrow:1.35, bolt:1.5, leaf:1.5, cone:1.5, seed:1.5, wisp:1.4, skull:1.3, bone:1.5, rock:1.4, sand:1.5, orb:1.4, fire:1.4, crystal:1.4, rune:1.3, scarab:1.4, bat:1.4};   // Geschossgröße
  /* Geschosse, die nicht nach Flugrichtung gedreht werden, sondern trudeln */
  const SPIN = {leaf:-540, cone:-360, rock:-300, bone:-720, seed:-200, scarab:0, puff:0, sand:0, orb:0, fire:0, glob:0, drop:0, wisp:0, skull:0, rune:-360};

  /* ---------- Bewegung ---------- */
  const fly = (d, x0, y0, x1, y1, ms, o = {}) => { const n = 10, kf = [];
    for(let i = 0; i <= n; i++){ const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - (o.lift || 0) * 4 * t * (1 - t);
      const rot = o.spin ? o.spin * t : o.aim ? Math.atan2(y1 - y0 - (o.lift || 0) * 4 * (1 - 2 * t), x1 - x0) * 180 / Math.PI + 180 : (o.rot || 0);
      kf.push({transform:`translate(${x}px,${y}px) rotate(${rot}deg) scale(${o.sc ? o.sc(t) : 1})`, opacity:o.fade != null && t > o.fade ? 1 - (t - o.fade) / (1 - o.fade) : 1}); }
    return d.animate(kf, {duration:ms, easing:o.ease || 'linear', fill:'forwards', delay:o.delay || 0}); };
  const pop = (L, html, x, y, ms, o = {}) => { const d = div(L, html, x, y);
    d.animate([{transform:`translate(${x}px,${y}px) scale(${o.s0 ?? .4}) rotate(0deg)`, opacity:o.o0 ?? 1}, {transform:`translate(${x + (o.dx || 0)}px,${y + (o.dy || 0)}px) scale(${o.s1 ?? 1.2}) rotate(${o.rot || 0}deg)`, opacity:0}],
      {duration:ms, easing:o.ease || 'cubic-bezier(.2,.7,.3,1)', fill:'both', delay:o.delay || 0}); return d; };
  const zig = (s, x0, y0, x1, y1, col, w, seg = 7, jag = 12, k = 0) => { let d = `M${x0} ${y0}`; const nx = -(y1 - y0), ny = x1 - x0, ln = Math.hypot(nx, ny) || 1;
    for(let i = 1; i < seg; i++){ const t = i / seg, j = (i % 2 ? 1 : -1) * jag * (.55 + ((i * 7 + k * 3) % 5) * .1); d += ` L${x0 + (x1 - x0) * t + nx / ln * j} ${y0 + (y1 - y0) * t + ny / ln * j}`; }
    d += ` L${x1} ${y1}`; return [path(s, d, OL, w + 3), path(s, d, col, w), path(s, d, '#ffffff', w * .35, {op:.8})]; };
  const fadeOut = (els, ms, delay = 0) => els.forEach(el => el.animate([{opacity:1}, {opacity:0}], {duration:ms, delay, fill:'forwards'}));
  const showAt = (els, ms) => { els.forEach(p => p.style.opacity = 0); setTimeout(() => els.forEach(p => p.style.opacity = 1), ms); };

  /* ---------- Treffer am Ziel: [Art, Farbe] ---------- */
  function impact(L, im, x, y, s){
    const [kind, c = '#ffd84a'] = im || ['thud'], z = s * 1.3;
    if(kind === 'thud'){ pop(L, IMG.ring(.8 * z, c), x, y, T(280), {s0:.3, s1:1.1}); for(let i = 0; i < 3; i++) pop(L, IMG.chip(1 * z, c), x, y, T(300), {s0:1, s1:.6, dx:(i - 1) * 16 * z, dy:(-14 + i * 6) * z, rot:200}); }
    else if(kind === 'slash'){ pop(L, IMG.slash(1 * z, c), x, y, T(260), {s0:.7, s1:1.1}); }
    else if(kind === 'stab'){ pop(L, IMG.spark(.85 * z, c), x, y, T(220), {s0:.5, s1:1.05}); }
    else if(kind === 'bite'){ pop(L, IMG.bite(1 * z, c), x, y, T(280), {s0:1.3, s1:.85}); }
    else if(kind === 'splash'){ pop(L, IMG.ring(.8 * z, c), x, y, T(300), {s0:.3, s1:1.15}); for(let i = 0; i < 4; i++) pop(L, IMG.drop(.7 * z, c), x, y, T(340), {s0:1, s1:.6, dx:(i - 1.5) * 14 * z, dy:(-8 + (i % 2) * 18) * z, rot:(i - 1.5) * 40}); }
    else if(kind === 'puff'){ pop(L, IMG.puff(1.05 * z, c), x, y, T(420), {s0:.4, s1:1.45, dy:-10 * z}); pop(L, IMG.ring(.7 * z, c), x, y, T(280), {s0:.3, s1:1.1}); }
    else if(kind === 'burst'){ pop(L, IMG.spark(1.1 * z, c), x, y, T(240), {s0:.5, s1:1.2}); pop(L, IMG.ring(.85 * z, c), x, y, T(300), {s0:.25, s1:1.15}); }
    else if(kind === 'chips'){ pop(L, IMG.ring(.75 * z, '#d8d0c0'), x, y, T(260), {s0:.3, s1:1}); for(let i = 0; i < 4; i++) pop(L, IMG.chip(1.1 * z, c), x, y, T(340), {s0:1, s1:.7, dx:(i - 1.5) * 18 * z, dy:(-18 + (i % 2) * 10) * z, rot:(i % 2 ? 1 : -1) * 220}); }
    else if(kind === 'fire'){ pop(L, IMG.puff(1 * z, '#5a4a48'), x, y - 6 * z, T(420), {s0:.4, s1:1.3, dy:-14 * z, o0:.7}); pop(L, IMG.spark(1 * z, c), x, y, T(260), {s0:.5, s1:1.2}); for(let i = 0; i < 3; i++) pop(L, IMG.ember(1 * z, c), x, y, T(380), {s0:1, s1:.5, dx:(i - 1) * 14 * z, dy:-20 * z, delay:T(i * 30)}); }
    else if(kind === 'sand'){ pop(L, IMG.sand(1.1 * z, c), x, y, T(420), {s0:.4, s1:1.5, dy:-6 * z}); for(let i = 0; i < 5; i++) pop(L, IMG.grain(1.3 * z, c), x, y, T(340), {s0:1, s1:1, dx:(i - 2) * 12 * z, dy:(4 + i % 2 * 8) * z}); }
    else if(kind === 'shards'){ pop(L, IMG.ring(.8 * z, c), x, y, T(280), {s0:.3, s1:1.1}); for(let i = 0; i < 4; i++) pop(L, IMG.shard(1 * z, c), x, y, T(320), {s0:1, s1:.6, dx:(i - 1.5) * 16 * z, dy:(-16 + (i % 2) * 14) * z, rot:(i - 1.5) * 90}); }
    else if(kind === 'zap'){ pop(L, IMG.spark(1 * z, c), x, y, T(220), {s0:.6, s1:1.2}); pop(L, IMG.ring(.6 * z, c), x, y, T(240), {s0:.3, s1:1}); }
    else if(kind === 'shadow'){ pop(L, IMG.puff(1.1 * z, c), x, y, T(460), {s0:.5, s1:1.5, dy:-8 * z, o0:.85}); pop(L, IMG.ring(.75 * z, lt(c, .3)), x, y, T(300), {s0:.3, s1:1.1}); }
  }

  /* ---------- Geschoss vom Gegner zum Ziel (kommt nach ms an) ---------- */
  function shoot(L, SV, c, pj, src, P, sc, ms, through){
    const [kind, col] = pj, z = zz();
    if(kind === 'zap'){ const els = zig(SV, src[0], src[1], P[0], P[1], col, 2.4 * sc, 7, 11 * z); showAt(els, T(ms - 50)); fadeOut(els, T(200), T(ms - 20));
      if(through){ const t2 = zig(SV, P[0], P[1], through[0], through[1], col, 1.8 * sc, 5, 8 * z, 1); showAt(t2, T(ms)); fadeOut(t2, T(200), T(ms + 40)); } return; }
    if(kind === 'beam'){ const end = through ? [through[0] - 40 * z, through[1]] : P;
      const els = [path(SV, `M${src[0]} ${src[1]} L${end[0]} ${end[1]}`, col, 14 * sc, {op:.25}), path(SV, `M${src[0]} ${src[1]} L${end[0]} ${end[1]}`, OL, 7 * sc, {op:.55}), path(SV, `M${src[0]} ${src[1]} L${end[0]} ${end[1]}`, col, 5 * sc), path(SV, `M${src[0]} ${src[1]} L${end[0]} ${end[1]}`, '#fffbe8', 1.8 * sc)];
      showAt(els, T(ms - 60)); fadeOut(els, T(220), T(ms - 10)); return; }
    const d = div(L, IMG[kind](sc * (PSC[kind] || 1.35), col), src[0], src[1]); const spin = SPIN[kind], aim = spin == null;
    if(through){                                                       // Pierce: durch das erste Ziel (genau zum Schaden) weiter
      const end = [through[0] - 70 * z, through[1]], d1 = Math.hypot(P[0] - src[0], P[1] - src[1]), d2 = Math.hypot(end[0] - P[0], end[1] - P[1]), f = d1 / (d1 + d2 || 1);
      const rot = aim ? Math.atan2(end[1] - P[1], end[0] - P[0]) * 180 / Math.PI + 180 : (spin || 0) * 1.6, rot0 = aim ? Math.atan2(P[1] - src[1], P[0] - src[0]) * 180 / Math.PI + 180 : (spin || 0);
      d.animate([{transform:`translate(${src[0]}px,${src[1]}px) rotate(${aim ? rot0 : 0}deg)`, opacity:1}, {transform:`translate(${P[0]}px,${P[1]}px) rotate(${rot0}deg)`, opacity:1, offset:f},
        {transform:`translate(${end[0]}px,${end[1]}px) rotate(${rot}deg)`, opacity:0}], {duration:T(ms) / f, fill:'forwards'}).onfinish = () => d.remove(); return; }
    const lift = (c.lift || (kind === 'rock' || kind === 'cone' || kind === 'bone' ? 40 : 0)) * z;
    fly(d, src[0], src[1], P[0], P[1], T(ms), {aim, spin, lift, sc:kind === 'puff' || kind === 'sand' ? t => .6 + t * .7 : null}).onfinish = () => d.remove();
  }

  /* ---------- Area-Band über die Heldenreihe ---------- */
  function band(L, SV, c, src, tg, s, flight){
    const z = zz(), rs = tg.map(([h]) => rect(spr(h))).filter(Boolean); if(!rs.length) return;
    const x0 = Math.min(...rs.map(q => q.left)) - 16 * z, x1 = Math.max(...rs.map(q => q.right)) + 16 * z, y0 = Math.min(...rs.map(q => q.top + q.height * .25)), y1 = Math.max(...rs.map(q => q.top + q.height * .7)), ym = (y0 + y1) / 2;
    const [kind, col, img] = c.band || ['wave', '#eef0f4'];
    if(kind === 'rain'){ const nP = Math.max(5, Math.round((x1 - x0) / (34 * z))), im = img || 'arrow';
      for(let i = 0; i < nP; i++){ const px = x0 + (x1 - x0) * (i + .5) / nP, py = ym + ((i % 3) - 1) * 12 * z, sx = px + 70 * z, sy = y0 - 120 * z, d = div(L, IMG[im](.9 * s, col), sx, sy); d.style.opacity = 0;
        const dl = T(Math.max(0, flight - 100) + (i % 3) * 14); setTimeout(() => { d.style.opacity = 1; fly(d, sx, sy, px, py, T(100), {aim:SPIN[im] == null, spin:SPIN[im], fade:.88}).onfinish = () => d.remove(); }, dl); } }
    else if(kind === 'wave'){ const nP = Math.max(4, Math.round((x1 - x0) / (46 * z))), im = img || 'puff';
      for(let i = 0; i < nP; i++){ const px = x1 - (x1 - x0) * i / (nP - 1), py = ym + ((i % 2) - .5) * 18 * z;
        pop(L, IMG[im](1.15 * s, col), px, py, T(440), {s0:.3, s1:1.5, dy:-12 * z, delay:T(flight * .55 + i * 16)}); } }
    else if(kind === 'beam'){ const els = [path(SV, `M${x1 + 30 * z} ${ym} L${x0} ${ym}`, col, (y1 - y0) * .9, {op:.22}), path(SV, `M${x1 + 30 * z} ${ym} L${x0} ${ym}`, col, (y1 - y0) * .35, {op:.55}), path(SV, `M${x1 + 30 * z} ${ym} L${x0} ${ym}`, '#fffbe8', 3 * s, {op:.9})];
      if(src) els.push(...[path(SV, `M${src[0]} ${src[1]} L${x1 + 30 * z} ${ym}`, OL, 7 * s, {op:.5}), path(SV, `M${src[0]} ${src[1]} L${x1 + 30 * z} ${ym}`, col, 4.4 * s)]);
      showAt(els, T(flight - 70)); fadeOut(els, T(260), T(flight)); }
    else if(kind === 'zap'){ const els = []; if(src) els.push(...zig(SV, src[0], src[1], x1, ym, col, 2.4 * s, 8, 14 * z));
      for(let i = 0; i < 3; i++) els.push(...zig(SV, x1, y0 + (y1 - y0) * (i + .5) / 3, x0, y0 + (y1 - y0) * ((i + 1) % 3 + .5) / 3, i % 2 ? lt(col, .4) : col, 2 * s, 10, 11 * z, i));
      showAt(els, T(flight - 40)); fadeOut(els, T(240), T(flight + 30)); }
    else if(kind === 'quake'){ const els = [path(SV, `M${x1} ${y1 + 30 * z} L${x0} ${y1 + 30 * z}`, OL, 5 * s, {op:.6}), path(SV, `M${x1} ${y1 + 30 * z} ${Array.from({length:9}, (_, i) => `L${x1 - (x1 - x0) * (i + 1) / 9} ${y1 + 30 * z + (i % 2 ? -5 : 4) * z}`).join(' ')}`, col, 3 * s)];
      showAt(els, T(flight - 60)); fadeOut(els, T(300), T(flight + 40));
      tg.forEach(([h], i) => { const r = rect(spr(h)); if(r) for(let j = 0; j < 3; j++) pop(L, IMG[img || 'rock'](.8 * s, lt(col, .1)), r.left + r.width * (.3 + j * .2), r.bottom - 6 * z, T(380), {s0:.6, s1:1, dy:-34 * z, dx:(j - 1) * 10 * z, rot:(j - 1) * 120, delay:T(flight - 20 + i * 15)}); }); }
    else if(kind === 'swarm'){ const nP = Math.max(4, Math.round((x1 - x0) / (40 * z))), im = img || 'bat';
      for(let i = 0; i < nP; i++){ const px = x0 + (x1 - x0) * (i + .5) / nP, py = ym + ((i % 3) - 1) * 16 * z, sx = src ? src[0] : x1 + 80 * z, sy = (src ? src[1] : ym) - 10 * z, d = div(L, IMG[im](.9 * s, col), sx, sy); d.style.opacity = 0;
        setTimeout(() => { d.style.opacity = 1; fly(d, sx, sy, px - 20 * z, py, T(flight - 10), {lift:(20 + i % 3 * 10) * z, fade:.85}).onfinish = () => d.remove(); }, T(i * 8)); } }
    tg.forEach(([h], i) => { const q = ctr(h); if(q && c.bimp !== 0) setTimeout(() => impact(L, c.bimp || c.imp, q[0], q[1], s * .85), T(flight + i * 12)); });
  }

  /* ---------- ein Treffer (k von n) eines Angriffs ---------- */
  const tgOf = (e, it) => { try { return atkTargets(e, it).filter(([h]) => h && !h.dead); } catch(x){ return []; } };
  function hitFx(e, it, k, n){
    if(off()) return; const key = keyOf(e), c = CFG[key]; if(!c) return;
    const tg = tgOf(e, it); if(!tg.length) return;
    const z = zz(), last = n > 1 && k === n - 1, s = z * (last ? 1.18 : 1) * (c.s || 1), type = atkOf(it) || 'normal', flight = 128;
    const L = layer(1000), SV = svgEl(L); note('hit', key + ':' + type + ':' + k);
    if(k === 0) snd(c.snd, c);
    const src = muzzle(e, c) || ctr(e), P1 = ctr(tg[0][0], .45);
    if(type === 'aoe'){ band(L, SV, c, src, tg, s, flight); return; }
    const pierceTo = type === 'pierce' && tg[1] ? ctr(tg[1][0], .45) : null;
    const extra = type === 'splash' ? tg.slice(1).map(([h]) => ctr(h, .45)).filter(Boolean) : [];
    const im = c.imp;
    if(!c.proj || !src || !P1){                                        // Nahkampf: Treffer genau zum Schaden
      setTimeout(() => { if(P1) impact(L, im, P1[0] + 6 * z, P1[1], s); if(pierceTo) impact(L, im, pierceTo[0], pierceTo[1], s * .8); extra.forEach(q => impact(L, im, q[0], q[1], s * .75)); }, T(flight));
      return; }
    const pj = (type === 'splash' && c.proj2) || (type === 'pierce' && c.projP) || c.proj, rel = 18, fl = flight - rel;
    setTimeout(() => { shoot(L, SV, c, pj, src, P1, s, fl, pierceTo); extra.forEach(q => shoot(L, SV, c, pj, src, q, s * .75, fl)); }, T(rel));
    setTimeout(() => { impact(L, im, P1[0], P1[1], s); if(pierceTo) impact(L, im, pierceTo[0], pierceTo[1], s * .8); extra.forEach(q => impact(L, im, q[0], q[1], s * .75)); }, T(flight));
  }
  /* Fluch ohne Schaden: Wolke zieht zu den Zielen (parallel, kein Warten) */
  const DEB = ['poison', 'weak', 'brittle', 'vulnerable', 'hex', 'burn', 'drain', 'frail', 'bleed'];
  function curseFx(e, it){
    const key = keyOf(e), c = CFG[key]; if(off() || !c) return; const z = zz(), L = layer(1200), src = muzzle(e, c) || ctr(e);
    const tg = tgOf(e, it.atk ? it : {...it, atk:'aoe'}); if(!tg.length || !src) return;
    const col = c.cc || (c.proj && c.proj[1]) || '#8ac86a'; note('curse', key); snd(c.csnd || 'curse', c);
    retrigger(e.el, "lunge");
    tg.forEach(([h], i) => { const q = ctr(h, .4); if(!q) return; const d = div(L, IMG.puff(.7 * z, col), src[0], src[1]); d.style.opacity = 0;
      setTimeout(() => { d.style.opacity = 1; fly(d, src[0], src[1], q[0], q[1] - 20 * z, T(200), {lift:30 * z, sc:t => .6 + t * .6, fade:.9}).onfinish = () => d.remove(); }, T(30 + i * 30));
      pop(L, IMG.puff(1.4 * z, col), q[0], q[1], T(560), {s0:.3, s1:1.6, dy:-10 * z, delay:T(220 + i * 30)});
      if(c.cbit) for(let j = 0; j < 3; j++) pop(L, IMG[c.cbit](.9 * z, col), q[0] + (j - 1) * 14 * z, q[1] - 6 * z, T(420), {s0:.6, s1:1, dy:-22 * z, delay:T(260 + i * 30 + j * 40)}); });
  }

  /* ---------- Klänge (dezent, Tiefpass, Pegel wie citadel_fx) ---------- */
  function A(){ if(off()) return null; try { const S0 = AUDIO.state, c = S0 && S0.ctx, g = S0 && S0.g; return c && g && g.sfx ? {c, g} : null; } catch(x){ return null; } }
  function kit(ax, vol = .55, lpF = 2600){ const {c, g} = ax, out = c.createGain(); out.gain.value = vol; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = lpF; out.connect(lp); lp.connect(g.sfx);
    const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
    const osc = (type, f, t0, t1, f1) => { const s = c.createOscillator(); s.type = type; s.frequency.setValueAtTime(f, t0); if(f1) s.frequency.exponentialRampToValueAtTime(f1, t1); s.start(t0); s.stop(t1 + .05); return s; };
    const tone = (type, f, t0, peak, dec, f1, rev) => { const e = env(t0, .003, peak, dec); osc(type, f, t0, t0 + dec + .05, f1).connect(e); e.connect(out); if(rev && g.sfxRev) e.connect(g.sfxRev); };
    const noise = (t0, d, f, q, v, type = 'bandpass', a = .004) => { const len = Math.max(1, Math.floor(c.sampleRate * (d + .05))), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0); for(let i = 0; i < len; i++) x[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(); s.buffer = b; const f1 = c.createBiquadFilter(); f1.type = type; f1.frequency.value = f; f1.Q.value = q; const e = env(t0, a, v, d); s.connect(f1); f1.connect(e); e.connect(out); s.start(t0); s.stop(t0 + d + .06); return f1; };
    return {c, t:c.currentTime + .01, env, osc, tone, noise, out}; }
  const sweep = (K, t, d, f0, f1, q, v) => { const f = K.noise(t, d, f0, q, v); f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); };
  function snd(kind, c = {}){ const ax = A(); if(!ax || !kind) return; try {
    const K = kit(ax), t = K.t, h = T(110) / 1000;
    switch(kind){
      case 'swish': sweep(K, t + .02, .14, 500, 1400, 1.4, .045); break;
      case 'chop': sweep(K, t, .16, 400, 1100, 1.2, .04); K.tone('sine', 110, t + h, .08, .16, 55); K.noise(t + h, .05, 700, 1, .04); break;
      case 'thud': K.tone('sine', 95, t + h, .085, .18, 48); K.noise(t + h, .06, 500, .9, .04, 'lowpass'); break;
      case 'stab': sweep(K, t + .03, .08, 900, 1600, 2, .035); K.noise(t + h, .035, 1300, 2, .035); break;
      case 'bite': K.noise(t + h - .01, .025, 1100, 2.5, .05); K.tone('sine', 140, t + h, .06, .1, 80); K.noise(t + h + .03, .02, 900, 2.5, .03); break;
      case 'twang': K.tone('triangle', 196, t, .045, .2, 170); K.tone('sine', 392, t, .012, .12); sweep(K, t + .02, .1, 1400, 700, 1.2, .025); break;
      case 'xbow': K.noise(t, .02, 1200, 3, .045); K.tone('sine', 150, t, .06, .1, 70); sweep(K, t + .02, .1, 1300, 600, 1, .02); break;
      case 'cast': K.noise(t, .3, 900, .7, .03, 'bandpass', .08); K.tone('sine', 330, t + .02, .02, .28, 520); K.tone('sine', 495, t + .06, .01, .22, 700); break;
      case 'drip': K.tone('sine', 520, t + .02, .025, .1, 880); K.tone('sine', 700, t + h, .02, .08, 420); K.noise(t + h, .08, 1200, 1, .02); break;
      case 'squelch': K.noise(t, .18, 600, .8, .04, 'lowpass', .02); K.tone('sine', 180, t + .02, .035, .16, 110); K.tone('sine', 240, t + h, .02, .1, 140); break;
      case 'spore': K.noise(t, .32, 800, .5, .04, 'lowpass', .06); K.noise(t + .05, .2, 1600, 1, .012); break;
      case 'leaf': sweep(K, t, .22, 700, 1800, .8, .03); K.noise(t + h, .1, 1500, 1, .02); break;
      case 'beam': K.tone('sine', 440, t, .02, .32, 660); K.tone('sine', 660, t + .02, .012, .26, 990); K.noise(t, .3, 1300, .6, .018, 'bandpass', .05); break;
      case 'curse': K.noise(t, .4, 500, .6, .04, 'lowpass', .1); K.tone('sine', 220, t + .02, .02, .34, 160); K.tone('sine', 233, t + .02, .016, .34, 168); break;
      case 'shade': K.noise(t, .3, 420, .6, .04, 'lowpass', .05); K.tone('sine', 180, t, .03, .26, 120); break;
      case 'wail': K.tone('sine', 520, t, .016, .4, 380); K.tone('sine', 523, t + .03, .012, .36, 360); K.noise(t, .35, 900, .6, .02, 'bandpass', .1); break;
      case 'bone': for(let i = 0; i < 3; i++) K.tone('triangle', 620 + i * 90, t + i * .03, .018, .05, 480); K.noise(t + h, .04, 900, 2, .03); break;
      case 'flap': for(let i = 0; i < 3; i++) K.noise(t + i * .05, .05, 500, .7, .045, 'lowpass', .012); break;
      case 'rock': K.tone('sine', 80, t + h, .09, .22, 40); K.noise(t + h, .14, 600, .7, .045, 'lowpass'); for(let i = 0; i < 3; i++) K.noise(t + h + .03 + i * .03, .02, 1200, 3, .02); break;
      case 'throw': sweep(K, t, .2, 450, 1100, 1.1, .03); break;
      case 'clang': [[1, 1], [2.4, .4], [3.9, .18]].forEach(([r, a]) => K.tone('sine', 260 * r, t + h, .04 * a, .2, 0, true)); K.noise(t + h, .04, 700, 1.2, .045); break;
      case 'zap': for(let i = 0; i < 4; i++) K.noise(t + i * .03, .02, 1400, 1.2, .035); K.tone('square', 95, t, .007, .16); break;
      case 'fire': K.noise(t, .32, 700, .5, .05, 'lowpass', .04); for(let i = 0; i < 4; i++) K.noise(t + .05 + i * .05, .015, 1300, 3, .02); K.tone('sine', 120, t, .03, .2, 70); break;
      case 'crystal': [1180, 1480].forEach((f, i) => K.tone('sine', f, t + h + i * .03, .012, .2)); K.noise(t + h, .05, 1500, 1.5, .03); break;
      case 'sand': K.noise(t, .3, 1400, .5, .035, 'lowpass', .04); K.noise(t + h, .16, 900, .6, .03, 'lowpass'); break;
      case 'wind': sweep(K, t, .36, 300, 900, .9, .04); K.noise(t + .1, .26, 1300, .6, .02); break;
      case 'skitter': for(let i = 0; i < 5; i++) K.noise(t + i * .025, .012, 1500, 4, .03); K.tone('sine', 120, t + h, .05, .1, 70); break;
      case 'sting': sweep(K, t, .1, 600, 1500, 1.5, .03); K.noise(t + h, .03, 1400, 2.5, .04); K.tone('sine', 300, t + h, .015, .08, 200); break;
    }
  } catch(x){} }
  /* Todesklänge je Thema (v = Variante) */
  function deathSnd(th, v){ const ax = A(); if(!ax) return; try {
    const K = kit(ax, .6, 2400), t = K.t;
    if(th === 'wood'){ K.tone('sawtooth', 150, t, .012, .45, 85); K.tone('sine', 75, t + .06, .07, .3, 42, true);
      for(let i = 0; i < 4; i++) K.noise(t + .08 + i * .07, .09, 1600 + i * 200, .9, .022, 'bandpass', .02);           // Blätter rascheln
      if(v === 'wet') K.tone('sine', 180, t + .2, .03, .18, 100); if(v === 'puff') K.noise(t + .05, .5, 700, .5, .03, 'lowpass', .1); if(v === 'crack') K.noise(t + .02, .04, 900, 2, .05); }
    else if(th === 'night'){ const f = K.noise(t, .7, 500, .6, .045, 'lowpass', .12); f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(220, t + .7);   // Rauch
      K.tone('sine', 330, t + .05, .018, .6, 160, true); K.tone('sine', 494, t + .1, .008, .5, 240, true);
      if(v === 'bones') for(let i = 0; i < 6; i++) K.tone('triangle', 560 + (i * 137) % 300, t + .12 + i * .05, .016, .05, 420);
      if(v === 'bats') for(let i = 0; i < 5; i++) K.noise(t + .1 + i * .045, .04, 600, .7, .04, 'lowpass', .01);
      if(v === 'flesh') K.tone('sine', 85, t + .1, .08, .3, 45, true); }
    else if(th === 'stone'){ K.tone('sine', 62, t, .1, .45, 34, true); K.noise(t, .5, 380, .6, .05, 'lowpass', .03);
      for(let i = 0; i < 5; i++){ K.tone('sine', 110 + (i * 53) % 90, t + .1 + i * .07, .04, .1, 70); K.noise(t + .1 + i * .07, .03, 900, 2, .02); }
      if(v === 'snow') K.noise(t + .05, .5, 1500, .5, .02, 'bandpass', .1); if(v === 'helm') [1, 2.4].forEach((r, i) => K.tone('sine', 300 * r, t + .3, .02 / (i + 1), .25, 0, true));
      if(v === 'crystal') [1250, 1560, 990].forEach((f, i) => K.tone('sine', f, t + .05 + i * .06, .01, .22)); if(v === 'magma') K.noise(t + .05, .45, 900, .5, .025, 'lowpass', .05); }
    else if(th === 'sand'){ const f = K.noise(t, .9, 1600, .5, .04, 'lowpass', .1); f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(500, t + .9);   // Sand rieselt
      K.tone('sine', 70, t + .05, .06, .3, 40, true);
      if(v === 'shell'){ K.noise(t + .03, .05, 1100, 2, .05); K.noise(t + .1, .04, 1300, 2, .035); }
      if(v === 'wind') sweep(K, t, .6, 900, 300, .8, .035); if(v === 'plant') K.tone('sawtooth', 130, t, .01, .35, 80); }
  } catch(x){} }

  /* ---------- Tod: Figur vergeht, Teilchen im Thema, eigenes Teil fällt weg ---------- */
  const THEME_BITS = {wood:[['leaf', 5], ['splinter', 3]], night:[['puff', 4], ['soul', 1]], bones:[['bone', 4], ['puff', 2]], stone:[['rock', 4], ['chip', 4]], sand:[['grain', 14], ['sand', 3]]};
  function partFly(L, e, sel, mv, z, gy, rl = 1){   /* rl: Rollweg-Faktor (großer Kopf rollt weiter, Drehung passend) */
    const s = sSvg(e), el = s && s.querySelector('.' + sel); if(!el) return; const sr = rect(s), pr = rect(el); if(!sr || !pr) return;
    const vb = s.viewBox.baseVal, ov = document.createElementNS(NS, 'svg'); ov.setAttribute('width', sr.width); ov.setAttribute('height', sr.height);
    ov.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.width} ${vb.height}`); ov.setAttribute('overflow', 'visible'); ov.style.cssText = 'display:block;overflow:visible';
    const cl = el.cloneNode(true); cl.removeAttribute('style'); cl.classList.remove(sel); ov.appendChild(cl);
    const d = document.createElement('div'); d.className = 'efp'; d.appendChild(ov); L.appendChild(d);
    const ox = pr.left + pr.width / 2 - sr.left, oy = pr.top + pr.height / 2 - sr.top; d.style.transformOrigin = `${ox}px ${oy}px`;
    e.el.classList.add('efh-' + sel);
    const x0 = sr.left, y0 = sr.top, fall = gy - (pr.top + pr.height * .75), kf = (pts, o) => d.animate(pts.map(([x, y, r, op = 1]) => ({transform:`translate(${x0 + x}px,${y0 + y}px) rotate(${r}deg)`, opacity:op})), o);
    if(mv === 'roll') kf([[0, 0, 0], [12 * z * rl, fall * .6, 50], [40 * z * rl, fall, 200], [78 * z * rl, fall, 400, 0]], {duration:T(950), easing:'cubic-bezier(.3,.3,.6,1)', fill:'forwards'});
    else if(mv === 'fly') kf([[0, 0, 0], [30 * z, -50 * z, 300], [64 * z, -70 * z, 600, 0]], {duration:T(700), fill:'forwards'});
    else if(mv === 'drop') kf([[0, 0, 0], [6 * z, fall, 8], [8 * z, fall - 6 * z, 4], [10 * z, fall, 10], [10 * z, fall, 10, 0]], {duration:T(900), easing:'cubic-bezier(.5,0,.8,1)', fill:'forwards'});
    else if(mv === 'float') kf([[0, 0, 0], [10 * z, -30 * z, -20], [24 * z, -70 * z, 20, 0]], {duration:T(1000), fill:'forwards'});
    else kf([[0, 0, 0], [14 * z, fall * .5, 60], [24 * z, fall, 100], [26 * z, fall, 100, 0]], {duration:T(800), easing:'cubic-bezier(.5,0,.8,1)', fill:'forwards'});   // fall: kippt um
  }
  function deathFx(e){
    const key = keyOf(e), c = CFG[key]; if(off() || !c) return; const D = c.d || {}, r = rect(spr(e)); if(!r) return;
    const th = D.t || 'wood', z = r.height / 150, L = layer(1900), cx = r.left + r.width / 2, cy = r.top + r.height * .55, gy = r.top + r.height * .97;
    note('death', key); e.el.classList.add('efd-' + (D.css || th));
    const bits = D.bits || THEME_BITS[th] || [];
    bits.forEach(([kind, n, col], bi) => { for(let i = 0; i < n; i++){ const k = i + bi * 3, sgn = i % 2 ? 1 : -1, cl = Array.isArray(col) ? col[i % col.length] : col;
      const x = cx + (i - n / 2) * 9 * z, y = r.top + r.height * (.25 + (k * 37 % 50) / 100), html = IMG[kind](z * (kind === 'grain' ? 1.4 : 1) * (1 + (k % 3) * .15), cl);
      if(kind === 'leaf' || kind === 'petal'){ const d = div(L, html, x, y); fly(d, x, y, x + sgn * (18 + k * 7 % 30) * z + 14 * z, gy - (k % 3) * 4 * z, T(900 + k * 37 % 300), {spin:sgn * (200 + k * 40 % 160), fade:.75, ease:'cubic-bezier(.3,.1,.6,1)', lift:-10 * z, delay:T(k * 30)}); }
      else if(kind === 'splinter' || kind === 'chip' || kind === 'rock' || kind === 'bone' || kind === 'shard' || kind === 'spike' || kind === 'cone' || kind === 'needle'){ const d = div(L, html, cx, cy); fly(d, cx + (i - n / 2) * 6 * z, cy - 8 * z, cx + sgn * (24 + k * 13 % 40) * z + 10 * z, gy - 4 * z, T(560 + k * 23 % 200), {lift:(30 + k * 11 % 30) * z, spin:sgn * 420, fade:.8, ease:'cubic-bezier(.3,.2,.6,1)', delay:T(k * 20)}); }
      else if(kind === 'puff' || kind === 'sand' || kind === 'snow'){ pop(L, IMG[kind](1 + (i % 3) * .25, cl), cx + (i - n / 2) * 14 * z, cy - (i % 2) * 18 * z, T(900), {s0:.4, s1:1.7, dy:-(kind === 'sand' ? 6 : 40 + i * 8) * z, dx:(i % 2 ? 10 : -6) * z, delay:T(60 + i * 50), o0:.9}); }
      else if(kind === 'spore' || kind === 'ember' || kind === 'seed'){ const d = div(L, html, x, y); fly(d, x, y, x + sgn * 16 * z + 8 * z, y - (50 + k * 17 % 40) * z, T(1000), {fade:.5, delay:T(80 + k * 30), ease:'cubic-bezier(.2,.6,.4,1)'}); }
      else if(kind === 'soul'){ const d = div(L, html, cx, r.top + r.height * .4); fly(d, cx, r.top + r.height * .4, cx + 10 * z, r.top - 50 * z, T(1100), {fade:.55, delay:T(120 + i * 80), ease:'cubic-bezier(.3,0,.6,1)'}); }
      else if(kind === 'bat'){ const d = div(L, html, cx, cy - 10 * z); fly(d, cx + (i - n / 2) * 8 * z, cy - 10 * z, cx + (50 + i * 30) * z, r.top - (40 + i * 25) * z, T(800 + i * 60), {lift:(i % 2 ? 20 : -10) * z, fade:.7, delay:T(i * 50), sc:t => .7 + .3 * Math.abs(Math.sin(t * 18))}); }
      else if(kind === 'grain'){ const gx = r.left + r.width * (.25 + (k * 29 % 50) / 100), d = div(L, html, gx, r.top + r.height * (.2 + (k * 17 % 60) / 100)); fly(d, gx, r.top + r.height * .3, gx + sgn * 6 * z, gy, T(700), {fade:.85, delay:T((k * 41) % 500), ease:'cubic-bezier(.5,0,1,1)'}); }
      else if(kind === 'scarab'){ const d = div(L, html, cx, gy - 6 * z); fly(d, cx + (i - 1) * 10 * z, gy - 6 * z, cx + (60 + i * 40) * z * (i % 2 ? 1 : 1.2), gy - 4 * z, T(900), {rot:180, fade:.8, delay:T(150 + i * 60)}); }
      else { const d = div(L, html, x, y); fly(d, x, y, x + sgn * 20 * z, gy, T(700), {fade:.8, spin:sgn * 200, delay:T(k * 30)}); }
    } });
    const part = D.part || (sSvg(e) && (sSvg(e).querySelector('.ewo') ? 'ewo' : sSvg(e).querySelector('.eww') ? 'eww' : sSvg(e).querySelector('.edp') ? 'edp' : null));
    if(part) try { partFly(L, e, part, D.mv || 'fall', z, gy, D.rl || 1); } catch(x){}
  }

  /* ---------- Hooks ---------- */
  let CUR = null, DYING = null;
  const isCurse = it => it && !it.dmg && !it.summon && DEB.some(k => it[k] > 0);
  { const _rt = retrigger; retrigger = function(el, cls){ const r = _rt.apply(this, arguments);
      try { if(cls === 'lunge' && CUR && el === CUR.e.el && CUR.it.dmg){ const k = CUR.k++; hitFx(CUR.e, CUR.it, k, CUR.n); } } catch(x){ console.error('enemyfx hit', x); }
      return r; }; }
  { const _ea = enemyAction; enemyAction = async function(e){
      const key = keyOf(e), it = e && e.intent, c = key && CFG[key];
      if(!c || !it) return _ea.apply(this, arguments);
      const pre = CUR; CUR = {e, it, k:0, n:it.hits || 1}; const cls = ['efm-' + (c.m || 'lunge'), 'efp-' + (c.p || 'f')]; if(c.proj) cls.push('efr');
      try { if(e.el && !off()){ e.el.classList.add(...cls); if(isCurse(it) && !e.frozen && !e.mindStun) curseFx(e, it); }
        return await _ea.apply(this, arguments); }
      finally { CUR = pre; if(e.el) setTimeout(() => { if(CUR && CUR.e === e) return; e.el.classList.remove(...cls); }, 400); } }; }
  { const _sl = slashFx; slashFx = function(u){ if(CUR && u && u.hero && !off()) return; return _sl.apply(this, arguments); }; }   // eigener Treffer statt Schwert-Schnitt
  { const _ke = killEnemy; killEnemy = function(e){
      const key = keyOf(e), fresh = key && !e.dead;
      const pre = DYING; DYING = fresh ? key : pre;
      try { const r = _ke.apply(this, arguments); if(fresh && e.dead && !e.regrowIn) try { deathFx(e); } catch(x){ console.error('enemyfx death', x); } return r; }
      finally { DYING = pre; } }; }
  { const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
      if(n === 'death' && DYING){ const D = (CFG[DYING] || {}).d || {}; deathSnd(D.t || 'wood', D.v); return; }
      return _sfx.apply(this, arguments); }; }
  return {CFG, log, keyOf, hitFx, deathFx, curseFx, snd, deathSnd, IMG};
})();

/* ================= Rezepte =================
   m Bewegung (MOVES), p Gruppe f/b/fb, proj [Bild, Farbe] (Fernkampf; proj2 bei Splash, projP bei Pierce), imp [Treffer, Farbe],
   band [Art, Farbe, Bild] für Area, cc Fluchwolke, snd Klang, s Größe, mz Mündung (Anteil im Figurenrechteck),
   d Tod: t Thema (wood/night/bones/stone/sand), css Figur-Animation, bits [[Bild, Anzahl, Farbe(n)]], part Teil-Klasse, mv Bewegung, v Klang-Variante */
Object.assign(ENEMYFX.CFG, {
  /* ---------- Der Wütende Wald ---------- */
  oakshield:   {m:'chop', p:'b', imp:['thud', '#c89a5a'], snd:'chop', d:{t:'wood', bits:[['leaf', 6, ['#5aa83a', '#3a7a22']], ['splinter', 3, '#8a6236']], part:'ewo', mv:'roll', v:'crack'}},
  thornhide:   {m:'bash', p:'f', imp:['stab', '#e0d0a0'], snd:'thud', d:{t:'wood', bits:[['spike', 6, '#e0d0a0'], ['leaf', 4, ['#3f7a2c', '#2c5a1c']]], part:'ewo', mv:'fall'}},
  dewlily:     {m:'cast', p:'f', proj:['drop', '#8ad8ff'], imp:['splash', '#8ad8ff'], snd:'drip', d:{t:'wood', bits:[['petal', 7, ['#f4ecff', '#ffd84a']], ['spore', 3, '#8ad8ff']], part:'eww', v:'wet'}},
  mossmender:  {m:'cast', p:'f', proj:['puff', '#9ad06a'], imp:['puff', '#9ad06a'], snd:'spore', d:{t:'wood', bits:[['spore', 7, '#9ad06a'], ['leaf', 3, '#6aa84a']], part:'eww', v:'puff'}},
  nightshade:  {m:'cast', p:'f', proj:['glob', '#a83ad8'], imp:['puff', '#9a4ac8'], cc:'#9a4ac8', snd:'squelch', d:{t:'wood', bits:[['petal', 7, ['#7a2a9a', '#c8ff5a']], ['puff', 2, '#9a4ac8']], part:'eww', v:'puff'}},
  hexroot:     {m:'cast', p:'f', proj:['wisp', '#c88aff'], imp:['burst', '#c88aff'], cc:'#8a5aa8', snd:'cast', d:{t:'wood', bits:[['splinter', 5, '#5a3a5a'], ['leaf', 4, '#4a7a3a'], ['spore', 3, '#c88aff']], part:'eww', mv:'fly', v:'crack'}},
  sunpetal:    {m:'cast', p:'f', proj:['beam', '#ffcf4a'], imp:['burst', '#ffcf4a'], band:['beam', '#ffd84a'], snd:'beam', d:{t:'wood', bits:[['petal', 8, ['#ffcf4a', '#ff8a1a']], ['ember', 4, '#ffe07a']], part:'eww'}},
  thistle:     {m:'cast', p:'f', proj:['needle', '#e0c8ff'], imp:['stab', '#c88aff'], band:['rain', '#c88aff', 'needle'], snd:'cast', d:{t:'wood', bits:[['seed', 6, '#a86ad8'], ['petal', 4, '#a86ad8']], part:'eww'}},
  reedarcher:  {m:'shoot', p:'f', proj:['arrow', '#9ab84a'], imp:['stab', '#ffe07a'], band:['rain', '#9ab84a', 'arrow'], snd:'twang', d:{t:'wood', bits:[['leaf', 6, ['#9ab84a', '#c8a860']], ['splinter', 2, '#c8a860']], part:'eww', mv:'drop'}},
  pinesniper:  {m:'shoot', p:'f', proj:['bolt', '#6a4a2a'], proj2:['cone', '#8a5a2a'], imp:['thud', '#c89a5a'], snd:'xbow', d:{t:'wood', bits:[['needle', 6, '#2f6a3a'], ['cone', 3, '#8a5a2a']], part:'eww', mv:'drop', v:'crack'}},
  motherfern:  {m:'cast', p:'f', proj:['leaf', '#4a9a4a'], imp:['slash', '#9ae07a'], band:['rain', '#4a9a4a', 'leaf'], snd:'leaf', d:{t:'wood', bits:[['leaf', 9, ['#4a9a4a', '#9ae07a', '#2e7a34']]], part:'eww'}},
  sporeshaman: {m:'cast', p:'f', proj:['puff', '#c8ff8a'], imp:['puff', '#b8f07a'], band:['wave', '#c8ff8a', 'puff'], snd:'spore', d:{t:'wood', bits:[['spore', 10, ['#c8ff8a', '#f2e2c2']], ['puff', 2, '#c8ff8a']], part:'eww', v:'puff'}},
  briarbrute:  {m:'chop', p:'f', imp:['slash', '#ff5a4a'], cc:'#c83a3a', snd:'chop', d:{t:'wood', bits:[['spike', 5, '#a8242a'], ['leaf', 4, '#3a6a22'], ['splinter', 3, '#5a3a24']], part:'eww', v:'crack'}},
  bramblefist: {m:'slash', p:'fb', imp:['slash', '#c8b088'], snd:'swish', d:{t:'wood', bits:[['spike', 5, '#c8b088'], ['splinter', 4, '#3f6a2a']], part:'eww', mv:'fly'}},
  snapjaw:     {m:'bite', p:'f', imp:['bite', '#d8303a'], snd:'bite', d:{t:'wood', bits:[['leaf', 5, '#6ab83a'], ['spore', 4, '#f2f0d8']], part:'edp', v:'wet'}},
  thornstalker:{m:'stab', p:'fb', imp:['stab', '#9dff4a'], snd:'stab', d:{t:'wood', bits:[['leaf', 5, ['#2a4a2a', '#5a2a5a']], ['spore', 4, '#9dff4a']], part:'eww', mv:'fly'}},
  sprout:      {m:'punch', p:'f', imp:['thud', '#c8f08a'], snd:'thud', s:.8, d:{t:'wood', bits:[['leaf', 5, ['#8ad84a', '#c8f08a']], ['seed', 2, '#a8743a']], part:null}},
  /* ---------- Ewige Nacht ---------- */
  bonebulwark:  {m:'chop', p:'b', imp:['slash', '#e8e0c8'], snd:'chop', d:{t:'night', css:'bones', bits:[['bone', 5, '#ece4ce'], ['puff', 2, '#8a8aa0']], part:'ewo', mv:'roll', v:'bones'}},
  gravewarden:  {m:'chop', p:'b', imp:['thud', '#7a9a6a'], snd:'thud', d:{t:'night', css:'bones', bits:[['puff', 4, '#8aa87a'], ['chip', 4, '#6a6a74']], part:'ewo', mv:'drop', v:'flesh'}},
  bloodacolyte: {m:'cast', p:'f', proj:['glob', '#c83a4a'], imp:['splash', '#d8404a'], snd:'squelch', d:{t:'night', bits:[['puff', 4, '#8a2a3a'], ['soul', 1, '#ff8a9a'], ['spore', 4, '#c83a4a']], part:'eww', v:'flesh'}},
  plaguenurse:  {m:'cast', p:'f', proj:['puff', '#8aff6a'], imp:['puff', '#8ad86a'], cc:'#8ad86a', snd:'spore', d:{t:'night', css:'bones', bits:[['puff', 5, '#8ad86a'], ['spore', 4, '#8aff6a']], part:'eww', mv:'drop', v:'flesh'}},
  gravehexer:   {m:'cast', p:'f', proj:['skull', '#b47cff'], imp:['shadow', '#6a3a9a'], cc:'#7a4aa8', snd:'shade', d:{t:'night', css:'bones', bits:[['bone', 4, '#e0d8c0'], ['puff', 3, '#6a3a9a']], part:'edp', mv:'roll', v:'bones'}},
  moaningwraith:{m:'punch', p:'f', proj:['wisp', '#bfe8ff'], mz:[.12, .55], imp:['shadow', '#8ab8d8'], cc:'#6a8ab8', snd:'wail', d:{t:'night', bits:[['puff', 5, '#bfe8ff'], ['soul', 2, '#eaffff']], part:null}},
  bonemage:     {m:'cast', p:'f', proj:['orb', '#9a8aff'], imp:['burst', '#9a8aff'], band:['rain', '#9a8aff', 'orb'], snd:'cast', d:{t:'night', css:'bones', bits:[['bone', 4, '#e8e0c8'], ['spore', 4, '#9a8aff']], part:'eww', mv:'float', v:'bones'}},
  banshee:      {m:'punch', p:'fb', proj:['wisp', '#eef4ff'], mz:[.12, .5], imp:['shadow', '#a8b8e8'], band:['wave', '#dce8ff', 'puff'], cc:'#a8b8e8', snd:'wail', d:{t:'night', bits:[['puff', 6, '#dce8ff'], ['soul', 3, '#ffffff']], part:null}},
  skelarcher:   {m:'shoot', p:'f', proj:['arrow', '#a8a8b0'], imp:['stab', '#ece4ce'], band:['rain', '#a8a8b0', 'arrow'], snd:'twang', d:{t:'night', css:'bones', bits:[['bone', 5, '#ece4ce'], ['puff', 2, '#8a8aa0']], part:'edp', mv:'roll', v:'bones'}},
  rotcrossbow:  {m:'shoot', p:'f', proj:['bolt', '#6a5a4a'], imp:['thud', '#7a9a6a'], snd:'xbow', d:{t:'night', css:'bones', bits:[['puff', 4, '#7a9a6a'], ['chip', 3, '#6a5a4a']], part:'eww', mv:'drop', v:'flesh'}},
  necrophyte:   {m:'cast', p:'f', proj:['skull', '#5aff9a'], imp:['shadow', '#3a8a5a'], band:['wave', '#5aff9a', 'puff'], snd:'shade', d:{t:'night', css:'bones', bits:[['bone', 4, '#e0d8c0'], ['spore', 5, '#5aff9a']], part:'eww', mv:'fly', v:'bones'}},
  batmother:    {m:'flap', p:'fb', imp:['bite', '#f2e0d0'], band:['swarm', '#4a3a5a', 'bat'], bimp:['shadow', '#6a4a8a'], snd:'flap', d:{t:'night', bits:[['bat', 5, '#4a3a5a'], ['puff', 3, '#5a4a6a']], part:null, v:'bats'}},
  ghoulravager: {m:'punch', p:'f', imp:['slash', '#c83a2a'], snd:'chop', d:{t:'night', css:'bones', bits:[['puff', 4, '#6a7a5a'], ['chip', 3, '#c83a2a']], part:'eww', v:'flesh'}},
  bloodbat:     {m:'flap', p:'fb', imp:['bite', '#c83a4a'], snd:'flap', d:{t:'night', bits:[['bat', 3, '#7a1a2a'], ['spore', 4, '#c83a4a'], ['puff', 2, '#5a1a2a']], part:null, v:'bats'}},
  shade:        {m:'punch', p:'f', imp:['shadow', '#3a3654'], snd:'shade', d:{t:'night', bits:[['puff', 6, '#2e2c40'], ['soul', 1, '#a88aff']], part:null}},
  cryptstalker: {m:'stab', p:'fb', imp:['stab', '#9dff4a'], snd:'stab', d:{t:'night', css:'bones', bits:[['bone', 4, '#bab0a0'], ['spore', 3, '#9dff4a']], part:'edp', mv:'roll', v:'bones'}},
  nightbat:     {m:'flap', p:'fb', imp:['bite', '#f2e0d0'], snd:'flap', s:.8, d:{t:'night', bits:[['bat', 2, '#3a2a3a'], ['puff', 2, '#4a3a4a']], part:null, v:'bats'}},
  /* ---------- Zerklüftete Gipfel ---------- */
  granitesentinel:{m:'bash', p:'f', imp:['chips', '#8a8a92'], snd:'rock', d:{t:'stone', bits:[['rock', 4, '#8a8a92'], ['chip', 4, '#6a6a74']], part:'ewo', mv:'drop'}},
  dwarfshieldwall:{m:'chop', p:'b', imp:['thud', '#b8bec8'], snd:'clang', d:{t:'stone', bits:[['chip', 5, '#8a8e98'], ['snow', 3, '#f2f8ff']], part:'ewo', mv:'drop', v:'helm'}},
  runecleric:   {m:'cast', p:'f', proj:['rune', '#f0d070'], imp:['burst', '#f0d070'], snd:'cast', d:{t:'stone', bits:[['chip', 4, '#c8a850'], ['spore', 4, '#f0d070']], part:'eww', v:'helm'}},
  lichengolem:  {m:'punch', p:'f', proj:['rock', '#7aa84a'], mz:[.12, .72], imp:['chips', '#9ac86a'], snd:'rock', d:{t:'stone', bits:[['rock', 3, '#8a8a80'], ['leaf', 4, '#c8e07a']], part:'edp', mv:'roll'}},
  obsidianhex:  {m:'punch', p:'f', proj:['crystal', '#c84aff'], mz:[.12, .7], imp:['shards', '#e08aff'], cc:'#a84ad8', cbit:'shard', snd:'crystal', d:{t:'stone', bits:[['shard', 5, '#4a4458'], ['spore', 3, '#c84aff']], part:'edp', mv:'roll', v:'crystal'}},
  deephexer:    {m:'cast', p:'f', proj:['fire', '#ff8a2a'], imp:['fire', '#ff9a3a'], cc:'#5aff9a', snd:'fire', d:{t:'stone', bits:[['chip', 4, '#5a4a3a'], ['ember', 4, '#5aff9a']], part:'eww', mv:'drop', v:'helm'}},
  runepriest:   {m:'cast', p:'f', proj:['zap', '#7ad8ff'], imp:['zap', '#7ad8ff'], band:['zap', '#7ad8ff'], snd:'zap', d:{t:'stone', bits:[['chip', 4, '#2a5aa8'], ['spore', 4, '#7ad8ff']], part:'eww', mv:'float', v:'helm'}},
  magmagolem:   {m:'punch', p:'f', proj:['fire', '#ff7a1a'], mz:[.12, .7], imp:['fire', '#ff7a1a'], band:['rain', '#ff7a1a', 'fire'], snd:'fire', d:{t:'stone', bits:[['rock', 4, '#4a2a1e'], ['ember', 6, '#ffcf3a']], part:'edp', mv:'roll', v:'magma'}},
  dwarfxbow:    {m:'shoot', p:'f', proj:['bolt', '#7a5a3a'], imp:['thud', '#c8a060'], snd:'xbow', d:{t:'stone', bits:[['chip', 5, '#7a5a3a'], ['snow', 2, '#f2f8ff']], part:'eww', mv:'drop', v:'helm'}},
  boulderhurler:{m:'throw', p:'f', proj:['rock', '#9a8a7a'], lift:60, imp:['chips', '#9a8a7a'], snd:'throw', d:{t:'stone', bits:[['rock', 5, '#9a8a7a'], ['chip', 3, '#c8b8a0']], part:'eww', mv:'roll'}},
  golemshaper:  {m:'chop', p:'f', imp:['thud', '#c8a060'], band:['quake', '#c8a060', 'rock'], snd:'rock', d:{t:'stone', bits:[['chip', 4, '#6a4a2a'], ['rock', 2, '#9a8a7a']], part:'eww', v:'helm'}},
  earthcaller:  {m:'cast', p:'f', proj:['rock', '#8a6a4a'], imp:['chips', '#8a6a4a'], band:['quake', '#8a6a4a', 'rock'], snd:'rock', d:{t:'stone', bits:[['rock', 3, '#8a6a4a'], ['leaf', 4, '#6a8a3a']], part:'edp', mv:'roll'}},
  dwarfslayer:  {m:'slash', p:'fb', imp:['slash', '#ff7a1a'], cc:'#ff5a3a', snd:'swish', d:{t:'stone', bits:[['chip', 5, '#3a2a1e'], ['ember', 3, '#ff7a1a']], part:'eww', mv:'fly', v:'helm'}},
  avalanchegolem:{m:'punch', p:'f', imp:['chips', '#c8d4e2'], snd:'rock', d:{t:'stone', bits:[['snow', 6, '#f2f8ff'], ['rock', 3, '#c8d4e2']], part:'edp', mv:'roll', v:'snow'}},
  crystalgolem: {m:'punch', p:'f', proj:['crystal', '#7ac8f0'], mz:[.12, .7], imp:['shards', '#c8f0ff'], snd:'crystal', d:{t:'stone', bits:[['shard', 7, ['#7ac8f0', '#c8f0ff']], ['chip', 2, '#3a8ac8']], part:'edp', mv:'roll', v:'crystal'}},
  cutthroat:    {m:'slash', p:'fb', imp:['slash', '#c84a4a'], snd:'swish', d:{t:'stone', bits:[['chip', 4, '#6a5a4a'], ['snow', 2, '#f2f8ff']], part:'eww', mv:'fly', v:'helm'}},
  pebble:       {m:'punch', p:'f', imp:['chips', '#a8a098'], snd:'rock', d:{t:'stone', bits:[['chip', 6, '#a8a098'], ['rock', 2, '#8a8278']], part:'edp', mv:'roll', rl:1.35}},
  /* ---------- Sengende Wüste ---------- */
  cactusguard:  {m:'bash', p:'f', imp:['stab', '#f2e8c8'], snd:'thud', d:{t:'sand', bits:[['spike', 5, '#f2e8c8'], ['grain', 12, '#d8b070'], ['sand', 2, '#d8b070']], part:'ewo', mv:'roll', v:'plant'}},
  scarabshield: {m:'stab', p:'f', imp:['thud', '#5aa8e8'], snd:'thud', d:{t:'sand', bits:[['shard', 6, ['#2a5a9a', '#5aa8e8']], ['grain', 12, '#d8b070'], ['sand', 2, '#d8b070']], part:null, v:'shell'}},
  oasisbloom:   {m:'cast', p:'f', proj:['drop', '#4ac8c8'], imp:['splash', '#4ac8c8'], snd:'drip', d:{t:'sand', bits:[['petal', 6, ['#4ac8c8', '#ffef8a']], ['grain', 10, '#d8b070']], part:'eww', v:'plant'}},
  aloehealer:   {m:'slash', p:'f', proj:['drop', '#b8f0c8'], mz:[.15, .45], imp:['splash', '#a8e8b8'], snd:'drip', d:{t:'sand', bits:[['leaf', 5, '#7ab88a'], ['grain', 10, '#d8b070']], part:'edp', v:'plant'}},
  scorphexer:   {m:'sting', p:'f', proj:['glob', '#5aff6a'], mz:[.47, .22], imp:['puff', '#5aff6a'], cc:'#8a5ad8', snd:'squelch', d:{t:'sand', bits:[['shard', 5, '#6a3a8a'], ['grain', 12, '#d8b070'], ['spore', 3, '#5aff6a']], part:'edp', v:'shell'}},
  dustdjinn:    {m:'punch', p:'fb', proj:['sand', '#e8d0a0'], mz:[.14, .55], imp:['sand', '#e8d0a0'], cc:'#c8a030', snd:'wind', d:{t:'sand', bits:[['sand', 5, ['#e8d0a0', '#4a8ad8']], ['grain', 12, '#e8d0a0'], ['soul', 1, '#8ac8ff']], part:null, v:'wind'}},
  suncactus:    {m:'cast', p:'f', proj:['fire', '#ffb03a'], imp:['fire', '#ffb03a'], band:['beam', '#ffb03a'], snd:'fire', d:{t:'sand', bits:[['spike', 4, '#f2e8c8'], ['ember', 4, '#ff9a2a'], ['grain', 10, '#d8b070']], part:'eww', v:'plant'}},
  dustdevil:    {m:'lunge', p:'f', proj:['sand', '#c8a870'], mz:[.2, .45], imp:['sand', '#c8a870'], band:['wave', '#d8b880', 'sand'], snd:'wind', d:{t:'sand', bits:[['sand', 6, ['#c8a870', '#e8d0a0']], ['grain', 16, '#a8845a']], part:null, v:'wind'}},
  needlecactus: {m:'shoot', p:'f', proj:['needle', '#f8f0d8'], imp:['stab', '#ffef6a'], band:['rain', '#f8f0d8', 'needle'], snd:'twang', d:{t:'sand', bits:[['spike', 6, '#f8f0d8'], ['grain', 10, '#d8b070']], part:'eww', mv:'drop', v:'plant'}},
  scorpstinger: {m:'sting', p:'f', proj:['needle', '#e0a050'], mz:[.47, .22], imp:['stab', '#ff5a2a'], snd:'sting', d:{t:'sand', bits:[['shard', 5, '#b8742a'], ['grain', 12, '#d8b070']], part:'edp', v:'shell'}},
  broodworm:    {m:'gape', p:'f', imp:['bite', '#e8c8a0'], band:['swarm', '#c89a6a', 'scarab'], bimp:['sand', '#c89a6a'], snd:'skitter', d:{t:'sand', bits:[['sand', 4, '#c89a6a'], ['grain', 12, '#d8b070'], ['scarab', 2, '#c89a6a']], part:null, v:'shell'}},
  scarabcaller: {m:'cast', p:'f', proj:['orb', '#ffd24a'], imp:['burst', '#ffd24a'], band:['swarm', '#c8a020', 'scarab'], bimp:['burst', '#ffd24a'], snd:'cast', d:{t:'sand', bits:[['shard', 5, '#c8a020'], ['scarab', 2, '#2a6a8a'], ['grain', 10, '#d8b070']], part:'eww', v:'shell'}},
  saguarobrute: {m:'slash', p:'f', imp:['slash', '#f2e8c8'], snd:'swish', d:{t:'sand', bits:[['spike', 6, '#f2e8c8'], ['grain', 12, '#d8b070'], ['sand', 2, '#d8b070']], part:'eww', v:'plant'}},
  sandworm:     {m:'gape', p:'f', imp:['bite', '#e8cca8'], snd:'bite', d:{t:'sand', bits:[['sand', 5, '#c8a07a'], ['grain', 16, '#d8b070']], part:null, v:'wind'}},
  burrower:     {m:'gape', p:'f', imp:['bite', '#d8b080'], snd:'bite', d:{t:'sand', bits:[['sand', 4, '#a87a4a'], ['grain', 14, '#d8b070']], part:null}},
  dunestalker:  {m:'sting', p:'f', imp:['stab', '#ff5a3a'], snd:'sting', d:{t:'sand', bits:[['shard', 5, '#7a6a4a'], ['grain', 12, '#d8b070']], part:'edp', v:'shell'}},
  scarab:       {m:'stab', p:'f', imp:['bite', '#5ad8b8'], snd:'skitter', s:.8, d:{t:'sand', bits:[['shard', 4, ['#2a7a6a', '#5ad8b8']], ['grain', 8, '#d8b070']], part:null, v:'shell'}},
  /* ---------- Event-Gegner (Wilderer; Geister-Jagd nutzt die Wald-Rezepte über ihren Schlüssel) ---------- */
  poachbrute:   {m:'chop', p:'b', imp:['thud', '#a87a46'], snd:'chop', d:{t:'wood', css:'bones', bits:[['puff', 3, '#b8a888'], ['leaf', 3, '#5a8a3a'], ['splinter', 2, '#a87a46']], part:'ewo', mv:'roll', v:'crack'}},
  poacharcher:  {m:'shoot', p:'f', proj:['arrow', '#c83a2a'], imp:['stab', '#e8d8a8'], band:['rain', '#c83a2a', 'arrow'], snd:'twang', d:{t:'wood', css:'bones', bits:[['puff', 3, '#b8a888'], ['leaf', 4, '#3a6a2a']], part:'eww', mv:'drop'}},
  poachknife:   {m:'stab', p:'fb', imp:['stab', '#e8b83a'], snd:'stab', d:{t:'wood', css:'bones', bits:[['puff', 3, '#8a7a6a'], ['leaf', 3, '#4a2a2a']], part:'eww', mv:'fly'}},
  poachhex:     {m:'cast', p:'f', proj:['glob', '#8aff5a'], imp:['puff', '#8aff5a'], cc:'#8aff5a', snd:'squelch', d:{t:'wood', css:'bones', bits:[['puff', 3, '#6a3a6a'], ['spore', 5, '#8aff5a']], part:'eww'}},
  /* ---------- Diener/Beschwörungen ohne Arm-Gruppen (Elite-Figuren): ganzer Körper + Geschoss/Treffer/Tod im Thema ---------- */
  imp:          {m:'lunge', p:'f', proj:['fire', '#b45cff'], mz:[.25, .5], imp:['fire', '#c88aff'], snd:'fire', d:{t:'night', bits:[['puff', 4, '#5a2a7a'], ['ember', 5, '#c88aff']], part:null}},
  bones:        {m:'lunge', p:'f', imp:['slash', '#ece4cc'], snd:'bone', d:{t:'night', css:'bones', bits:[['bone', 6, '#ece4cc'], ['spore', 3, '#7cff4a']], part:null, v:'bones'}},
  slimeling:    {m:'lunge', p:'f', imp:['splash', '#7ae05a'], snd:'squelch', d:{t:'night', css:'bones', bits:[['spore', 6, '#7ae05a'], ['puff', 2, '#7ae05a']], part:null, v:'flesh'}},
  grunt:        {m:'lunge', p:'f', imp:['thud', '#c8a060'], snd:'thud', d:{t:'stone', css:'bones', bits:[['puff', 3, '#8a7a5a'], ['chip', 3, '#6a5a3a']], part:null}},
});
/* ===== /ENEMYFX ===== */
