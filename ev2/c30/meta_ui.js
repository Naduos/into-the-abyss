/* ===== Metaprogression UI (20.12.): Spielerlevel-Fenster mit Subklassenwahl, Talentbaum (Knoten, Klicklogik, Tooltips), Player-Karte, Heldenwahl-Knopf, XP-Animation am Run-Ende =====
   Zugang (Nutzer 20.12.): Player-Karte im Hauptmenue -> Spielerlevel-Fenster -> Subklasse waehlen -> Baum (Zurueck -> Spielerlevel).
   Heldenwahl: Knopf beim angezeigten Helden -> Baum dieser Subklasse (Zurueck -> Heldenwahl). Kein eigener Menuepunkt.
   Daten nur ueber die API aus meta.js. Eigene Speicherung nur des Anzeige-Merkers "neue Punkte gesehen" (META.d.uiSeen).
   Optik: Tempel-Stil wie Achievements, flache Symbole mit dunkler Kontur, Glanz sehr dezent, Animationen nur transform/opacity. */
const MU = {spec:null, back:null, hint:0, rsT:0};
const muLvl = () => metaLevel() | 0;
const muFmt = n => (Math.round(n) || 0).toLocaleString('en-US');
const muEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
/* Fortschritt innerhalb eines Levels (Leveln ist endlos) */
function muProg(xp, lvl){ const a = metaXpForLevel(lvl), b = metaXpForLevel(lvl + 1); return {f:Math.max(0, Math.min(1, (xp - a) / Math.max(1, b - a))), cur:Math.max(0, xp - a), need:Math.max(1, b - a)}; }
const muSpecs = () => { const L = []; try { for(const cls of Object.keys(SPECS)) for(const s of SPECS[cls]) if(s && s.id && !s.locked) L.push({cls, id:s.id, name:s.name, color:s.color}); } catch(e){} return L; };
const muSpecOf = id => muSpecs().find(s => s.id === id) || null;
const muClsName = cls => { try { return HEROES[cls].name; } catch(e){ return cls; } };
/* Anzeige-Merker: Punkte bis zu diesem Level wurden schon angesehen (Spielerlevel-Fenster oder Baum geoeffnet) */
function muSeenLvl(){ const d = metaLoad(); return d.uiSeen == null ? Math.min(META_MAX_PTS, d.lvl | 0) : d.uiSeen | 0; }
function muMarkSeen(){ const d = metaLoad(); const v = Math.min(META_MAX_PTS, d.lvl | 0); if(d.uiSeen !== v){ d.uiSeen = v; metaSave(); } }
const muNewPts = () => { try { return Math.max(0, metaPoints() - Math.min(META_MAX_PTS, muSeenLvl())); } catch(e){ return 0; } };

/* ---------- Klang (leise, weich; Pegel wie fxtiers/achievements) ---------- */
function muSnd(k){
  try { if(typeof achOff === 'function' && achOff()) return; const A = AUDIO.state; if(!A || !A.ctx || !A.g || !A.g.sfx) return;
    const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx, rv = A.g.sfxRev;
    const tone = (f, at, dur, pk, type = 'sine', cut = 2400) => { const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.linearRampToValueAtTime(pk, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + dur);
      o.connect(lp); lp.connect(g); g.connect(out); if(rv && pk > .02) g.connect(rv); o.start(t + at); o.stop(t + at + dur + .05); };
    if(k === 'take'){ tone(392, 0, .22, .035, 'triangle', 1800); tone(587.33, .06, .34, .03); tone(784, .1, .3, .008); }
    else if(k === 'drop'){ tone(493.88, 0, .18, .026, 'triangle', 1500); tone(329.63, .07, .26, .024); }
    else if(k === 'deny'){ tone(146.83, 0, .16, .05, 'triangle', 700); tone(138.59, .08, .18, .035, 'triangle', 600); }
    else if(k === 'reset'){ [523.25, 440, 349.23, 293.66].forEach((f, i) => tone(f, i * .05, .22, .02, 'triangle', 1500)); }
    else if(k === 'open'){ tone(293.66, 0, .3, .028, 'triangle', 1400); tone(440, .07, .36, .022); }
    else if(k === 'tick'){ tone(880, 0, .05, .005, 'sine', 2600); }
    else if(k === 'lvl'){ tone(392, 0, .5, .03); tone(493.88, .07, .5, .026); tone(587.33, .14, .7, .026); tone(783.99, .22, .8, .01); tone(98, 0, .6, .04, 'sine', 500); }
    else if(k === 'pt'){ tone(659.25, 0, .4, .02); tone(987.77, .05, .45, .007); }
  } catch(e){}
}

/* ---------- Symbole (20x20, flach, dunkle Kontur, sehr dezenter Glanz) ---------- */
const MU_O = '#1a0f22';
/* 25.12.: jede Flaeche mit Licht- und Schattenseite (Verlauf je Farbe, gleiche Farbe = gleiche id), kraeftigere Kontur */
const muMix = (h, t, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.substr(i, 2), 16) * (1 - k) + t * k).toString(16).padStart(2, '0')).join('');
const muGrad = h => { if(!/^#[0-9a-f]{6}$/i.test(h)) return ['', h]; const id = 'mug' + h.slice(1); return [`<linearGradient id="${id}" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${muMix(h, 255, .34)}"/><stop offset=".46" stop-color="${h}"/><stop offset="1" stop-color="${muMix(h, 14, .42)}"/></linearGradient>`, `url(#${id})`]; };
const muS = (d, fill, w = 1.3) => { const [g, f] = muGrad(fill); return `${g}<path d="${d}" fill="${f}" stroke="${MU_O}" stroke-width="${(w * 1.18).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`; };
const muGl = d => `<path d="${d}" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".25"/>`;
const muLn = (d, col, w = 1.6) => `<path d="${d}" fill="none" stroke="${MU_O}" stroke-width="${w + 1.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const MU_HEART = 'M10 16.8C4.6 13.2 2.6 10.4 2.6 7.4A3.6 3.6 0 0 1 10 5.6A3.6 3.6 0 0 1 17.4 7.4C17.4 10.4 15.4 13.2 10 16.8Z';
const MU_SHIELD = 'M10 2.4L16.4 4.6V9.4C16.4 13.4 13.6 16.2 10 17.6C6.4 16.2 3.6 13.4 3.6 9.4V4.6Z';
const MU_CARD = 'M5.4 3H14.6Q15.8 3 15.8 4.2V15.8Q15.8 17 14.6 17H5.4Q4.2 17 4.2 15.8V4.2Q4.2 3 5.4 3Z';
const MU_UP = 'M10 6L13.4 9.6H11.4V13.6H8.6V9.6H6.6Z';
const MU_LOGS = muLn('M3.2 16.6L16.8 13.6M3.2 13.6L16.8 16.6', '#8a5a30', 1.8);
const MU_ICON = {
  heart: () => muS(MU_HEART, '#e2475a') + muGl('M5.2 6.6Q5.8 5.4 7 5.3'),
  tough: () => muS(MU_HEART, '#c9303f') + muLn('M10 7.6V12.8M7.4 10.2H12.6', '#ffe2e2', 1.3),
  hearts: () => muS('M7.6 15C3.6 12.4 2 10.2 2 8A2.8 2.8 0 0 1 7.6 6.6A2.8 2.8 0 0 1 13.2 8C13.2 10.2 11.6 12.4 7.6 15Z', '#e2475a') + muS('M13 17.4C9.6 15.2 8.4 13.4 8.4 11.6A2.4 2.4 0 0 1 13 10.4A2.4 2.4 0 0 1 17.6 11.6C17.6 13.4 16.4 15.2 13 17.4Z', '#5ccf7a'),
  hardy: () => muS('M1.8 17.2L7.4 7.6L10.4 12L12.6 9L18.2 17.2Z', '#6a7a8e') + muS('M7.4 7.6L5.8 10.4L7.4 10L8.6 11.4Z', '#e8eef4', .9) + muS('M13.6 8.4C11.4 6.8 10.6 5.8 10.6 4.6A1.6 1.6 0 0 1 13.6 3.9A1.6 1.6 0 0 1 16.6 4.6C16.6 5.8 15.8 6.8 13.6 8.4Z', '#e2475a', 1.1),
  rest: () => MU_LOGS + muS('M10 2.4C12.2 4.8 14 6.6 14 9.4A4 4 0 0 1 6 9.4C6 7.6 7 6.4 8 5.6C8.2 7 8.8 7.6 9.6 7.8C9.2 5.8 9.6 4 10 2.4Z', '#ff9a3a') + muS('M10 12.4C8.4 11.3 7.8 10.6 7.8 9.8A1.1 1.1 0 0 1 10 9.3A1.1 1.1 0 0 1 12.2 9.8C12.2 10.6 11.6 11.3 10 12.4Z', '#e2475a', .8),
  camp: () => MU_LOGS + muS('M10 2C12.4 4.6 14.4 6.6 14.4 9.6A4.4 4.4 0 0 1 5.6 9.6C5.6 7.6 6.8 6.2 7.8 5.4C8 7 8.8 7.6 9.6 7.8C9.2 5.6 9.6 3.8 10 2Z', '#ffb43a') + muS('M10 7.4C11 8.6 11.8 9.6 11.8 10.8A1.8 1.8 0 0 1 8.2 10.8C8.2 9.6 9 8.6 10 7.4Z', '#fff0a8', .8),
  brace: () => muS(MU_SHIELD, '#4f86e0') + muS('M10 4.6L14.2 6.1V9.4C14.2 12 12.4 14 10 15Z', '#8ab4f4', .9),
  bulwark: () => muS(MU_SHIELD, '#3a6cc8') + muLn('M10 6.6V13.2M6.8 9.9H13.2', '#e8f0ff', 1.5),
  steadfast: () => muS('M4 3H16V10C16 13.8 13.4 16.4 10 17.8C6.6 16.4 4 13.8 4 10Z', '#5a6a8a') + muS('M4 7.4H16', 'none', 1.2) + muS('M7 10.6H13V12.6H7Z', '#d8b04a', .9) + muGl('M5.6 4.6H8'),
  upA: () => muS(MU_CARD, '#d8473e') + muS(MU_UP, '#ffe9a8', 1),
  upB: () => muS(MU_CARD, '#3f78d8') + muS(MU_UP, '#ffe9a8', 1),
  upS: () => muS(MU_CARD, '#8a4ad0') + muS(MU_UP, '#ffe9a8', 1),
  drop: () => muS('M10 2.4C12.8 6.4 15.2 9.2 15.2 12.2A5.2 5.2 0 0 1 4.8 12.2C4.8 9.2 7.2 6.4 10 2.4Z', '#c42a3a') + muGl('M7.4 11.2Q7.4 9.6 8.4 8.6'),
  blade: () => muS('M17.6 1.8L17.2 5.4L9 13.2L6.8 11L14.4 2.6Z', '#dfe6f2') + muLn('M15.8 3.8L8.6 11.2', '#8f9ab4', .3) + muS('M3.8 9.8L10.2 16.2L8.8 17.6L6.8 15.8L4.6 18.2L1.8 15.4L4.2 13.2L2.4 11.2Z', '#e0a03a', 1.1),
  axe: () => muLn('M4.4 17.8L13 5.4', '#a86a34', 1.9) + muS('M9.2 4.6C11 1.8 15.6 1 18.8 3.6C17.4 6.4 17.4 9.4 18 12.4C14.8 12 12 10.8 9.6 8Z', '#c8d2e4') + muLn('M17 4.4Q15.8 7.6 16.4 10.8', '#f4f8ff', .5),
  bolt: () => muS('M10 1.8A8.2 8.2 0 1 1 9.99 1.8Z', '#3a7ae0') + muS('M11 4.2L6.4 11H9.6L8.6 15.8L13.6 8.6H10.4Z', '#ffe066', 1),
  coin: () => muS('M10 1.8A8.2 8.2 0 1 1 9.99 1.8Z', '#f0b43a') + muS('M10 4.4A5.6 5.6 0 1 1 9.99 4.4Z', '#d8922a', .7) + muS('M10 5.6L11.3 8.6L14.5 8.9L12.1 11L12.8 14.2L10 12.5L7.2 14.2L7.9 11L5.5 8.9L8.7 8.6Z', '#fff0b0', .8),
  coin5: () => muS('M10 3A7 7 0 1 1 9.99 3Z', '#e0a43a') + muS('M10 5.4A4.6 4.6 0 1 1 9.99 5.4Z', '#c4822a', .7) + muS('M10 7.2L12.8 10L10 12.8L7.2 10Z', '#fff0b0', .8),
  sack: () => muS('M7 6.2C4.2 8.4 3.4 11 3.4 13.2C3.4 16 5.8 17.4 10 17.4C14.2 17.4 16.6 16 16.6 13.2C16.6 11 15.8 8.4 13 6.2Z', '#b8874a') + muS('M7 6.2L5.8 3.2L8.6 4.2L10 2.6L11.4 4.2L14.2 3.2L13 6.2Z', '#a07040') + muS('M10 9.2A2.6 2.6 0 1 1 9.99 9.2Z', '#ffd84a', 1),
  sack2: () => muS('M7 6.2C4.2 8.4 3.4 11 3.4 13.2C3.4 16 5.8 17.4 10 17.4C14.2 17.4 16.6 16 16.6 13.2C16.6 11 15.8 8.4 13 6.2Z', '#9a6a3a') + muS('M7 6.2L5.8 3.2L8.6 4.2L10 2.6L11.4 4.2L14.2 3.2L13 6.2Z', '#8a5a30') + muS('M15.4 2.2L17 3.8L10.6 10.2L9 8.6Z', '#dfe6ee', 1),
  gem: () => muS('M6 3H14L18 7.8L10 17.8L2 7.8Z', '#3ac4dc') + muS('M6 3L2 7.8H6.8Z', '#c4f6ff', .7) + muS('M13.2 7.8H18L10 17.8Z', '#1f86a8', .7) + muS('M6.8 7.8H13.2L10 17.8Z', '#5cdcf0', .7),
  gemup: () => muS('M5 5H11L14.4 9L8 17.6L1.6 9Z', '#c060e0') + muS('M5 5L1.6 9H5.6Z', '#f0c4ff', .7) + muS('M10.4 9H14.4L8 17.6Z', '#7e34a4', .7) + muS('M15.4 1.4L19 5.6H17V9.6H13.8V5.6H11.8Z', '#7ae07a', 1),
  eye: () => muS('M1.8 10C4.4 5.6 7 4.2 10 4.2C13 4.2 15.6 5.6 18.2 10C15.6 14.4 13 15.8 10 15.8C7 15.8 4.4 14.4 1.8 10Z', '#f0eadc') + muS('M10 6.6A3.4 3.4 0 1 1 9.99 6.6Z', '#4ab0e0', 1) + `<circle cx="10" cy="10" r="1.5" fill="${MU_O}"/>`,
  tag: () => muS('M2.4 10L9.4 2.6H17.4V10.6L10 17.6Z', '#f0c45a') + `<circle cx="14" cy="6" r="1.6" fill="${MU_O}"/>` + muLn('M6.6 10.4L9.6 13.4M8.8 8.4L11.8 11.4', '#a8641c', .5),
  chest: () => muS('M2.6 9H17.4V16.6H2.6Z', '#a8682e') + muS('M2.6 9C2.6 5 5.4 3.6 10 3.6C14.6 3.6 17.4 5 17.4 9Z', '#c07a36') + muS('M6.6 3.9V16.6M13.4 3.9V16.6M2.6 9H17.4', 'none', 1) + muS('M8.6 8H11.4V11.6H8.6Z', '#e8c040', 1),
  cut: () => muS(MU_CARD, '#9484b8') + muS('M6.2 5H13.8V8.6H6.2Z', '#5a4a7e', .7) + muLn('M5.6 14.6L14.4 7.4M5.6 7.4L14.4 14.6', '#ff7a6a', 1.7),
  thrift: () => muS('M8.6 2.6A6.6 6.6 0 1 1 8.59 2.6Z', '#e8b83a') + '<circle cx="8.6" cy="9.2" r="3.8" fill="none" stroke="#a87a1a" stroke-width="1.1"/>' + muS('M15.2 17.8L18.2 14.8H16.4V10.8H14V14.8H12.2Z', '#7ae07a', 1),
  dice: () => muS('M4.6 3.4H15.4Q16.6 3.4 16.6 4.6V15.4Q16.6 16.6 15.4 16.6H4.6Q3.4 16.6 3.4 15.4V4.6Q3.4 3.4 4.6 3.4Z', '#f2ece0') + [[7, 7], [13, 7], [10, 10], [7, 13], [13, 13]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.25" fill="${MU_O}"/>`).join(''),
  anvil: () => muS('M2.4 6H15.6C15.6 8 17 8.6 18.2 8.6V9.6H13.2L12 12.4H13.8V15.6H6.2V12.4H8L6.8 9.6C4.4 9.6 2.4 8.4 2.4 6Z', '#6a7488') + muGl('M4 7Q5.6 7.4 8 7.4'),
  anvil2: () => muS('M2.4 8.6H14.6C14.6 10.2 15.8 10.8 17 10.8V11.6H12.6L11.6 13.8H13.2V16.6H5.8V13.8H7.4L6.4 11.6C4.2 11.6 2.4 10.6 2.4 8.6Z', '#6a7488') + muS('M13.4 1.6L14.2 4.2L16.8 5L14.2 5.8L13.4 8.4L12.6 5.8L10 5L12.6 4.2Z', '#ffd84a', .9),
  purge: () => muS(MU_CARD, '#8a7aa8') + muS('M10 5.2C11.8 7.2 13.2 8.6 13.2 10.8A3.2 3.2 0 0 1 6.8 10.8C6.8 9.4 7.6 8.4 8.4 7.8C8.6 8.8 9 9.2 9.6 9.4C9.4 8 9.6 6.4 10 5.2Z', '#ff8a3a', 1),
  cfire: () => MU_LOGS + muS('M10 2.2C12.6 5 14.6 7 14.6 10A4.6 4.6 0 0 1 5.4 10C5.4 8 6.6 6.6 7.6 5.8C7.8 7.4 8.6 8 9.4 8.2C9 6 9.6 4 10 2.2Z', '#9a6ae8') + muS('M10 7.6C11.1 8.8 11.9 9.8 11.9 11A1.9 1.9 0 0 1 8.1 11C8.1 9.8 8.9 8.8 10 7.6Z', '#f4e8ff', .8),
  cross: () => muS('M7.6 2.8H12.4V7.6H17.2V12.4H12.4V17.2H7.6V12.4H2.8V7.6H7.6Z', '#4fc46a') + muGl('M8.8 4.2V6.6'),
  overflow: () => muS(MU_SHIELD, '#3a6cc8') + muS('M10 5.6C11.8 8.2 13.2 9.8 13.2 11.6A3.2 3.2 0 0 1 6.8 11.6C6.8 9.8 8.2 8.2 10 5.6Z', '#5cd08a', 1),
  vanguard: () => muS(MU_SHIELD, '#4f86e0') + muS('M15.6 1.8L17.4 3.6L9.8 11.2L8.2 9.6Z', '#dfe6ee', 1) + muLn('M7 9.4L10.4 12.8', '#b07a3a', 1.3),
  frost: () => muLn('M10 1.8V18.2M2.9 5.9L17.1 14.1M2.9 14.1L17.1 5.9M7.6 3.4L10 5.6L12.4 3.4M7.6 16.6L10 14.4L12.4 16.6M3 9L6 7.8L5.4 4.6M17 11L14 12.2L14.6 15.4M3 11L6 12.2L5.4 15.4M17 9L14 7.8L14.6 4.6', '#a8e2fa', 1.1) + muS('M10 7.6L12.1 8.8V11.2L10 12.4L7.9 11.2V8.8Z', '#e8f8ff', .9),
  wind: () => muLn('M2.6 7.4H11.6A2.4 2.4 0 1 0 9.4 4.4M2.6 11H14.6A2.6 2.6 0 1 1 12.2 14.4M2.6 14.6H8', '#bfe8e0', 1.6),
  crest: () => muS('M3 15.6L2.2 5.8L6.6 9.4L10 3.2L13.4 9.4L17.8 5.8L17 15.6Z', '#ffd24a') + muS('M3 13.4H17', 'none', 1.1) + `<circle cx="10" cy="11" r="1.3" fill="#d84a6a" stroke="${MU_O}" stroke-width=".8"/>`,
  start: () => muS('M10 2.2L11.9 8.1L17.8 10L11.9 11.9L10 17.8L8.1 11.9L2.2 10L8.1 8.1Z', '#c8b0f4') + '<circle cx="10" cy="10" r="1.8" fill="#fff" opacity=".7"/>',
  tp: () => muS('M10 1.6L12.4 7.6L18.4 10L12.4 12.4L10 18.4L7.6 12.4L1.6 10L7.6 7.6Z', '#ffd24a') + muS('M10 5.6L11.2 8.8L14.4 10L11.2 11.2L10 14.4L8.8 11.2L5.6 10L8.8 8.8Z', '#b46ae8', .8),
  back: () => muLn('M12.6 4.4L6.8 10L12.6 15.6', '#f0e4d0', 2.2)
};
const MU_ICON_OF = {'+1 Max HP':'heart', 'Toughness':'tough', 'Vigor':'rest', 'Hardy':'hardy', 'Brace':'brace', 'Drilled':'upB', 'Bulwark':'bulwark', 'Steadfast':'steadfast',
  'Bloodletting':'drop', 'Sharpen':'blade', 'Battle-Tested':'upA', 'Executioner':'axe', 'Ambush':'bolt', '+10 Gold':'coin', '+5 Gold':'coin5', 'Bounty':'sack', 'Prospector':'gemup',
  'Keen Eye':'eye', 'Gem Sense':'gem', 'Haggler':'tag', 'Spoils of War':'chest', 'Cheap Remove':'cut', '+1 Reroll':'dice', 'Thrift':'thrift', 'Reforge':'anvil', 'Greater Reforge':'anvil2',
  'Purge':'purge', 'Cleansing Fire':'cfire', 'Campfire Tales':'camp', 'Practiced':'upS', 'Soothe':'cross', 'Overflow':'overflow', 'Vanguard':'vanguard', 'Plunder':'sack2',
  'Layaway':'frost', 'Second Wind':'wind', 'Lifebond':'hearts'};
const muIconKey = n => n.kind === 'c' ? 'crest' : n.kind === 'start' ? 'start' : MU_ICON_OF[n.name] || 'start';
const muIco = (k, px) => `<svg class="mu-ic" viewBox="0 0 20 20" width="${px}" height="${px}">${(MU_ICON[k] || MU_ICON.start)()}</svg>`;

/* Level-Abzeichen: Sechseck-Medaillon, Zahl als HTML (Umklapp-Animation), auch fuer 2-3 Stellen */
let MU_BID = 0;
function muBadge(lvl, px){ const g = 'muBdg' + (++MU_BID);
  return `<div class="mu-bdg" style="--s:${px}px"><svg viewBox="0 0 40 44" class="mu-bdg-bg"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4ad0"/><stop offset="1" stop-color="#3a1c6a"/></linearGradient></defs>
    <path d="M20 1.6L37.4 11.6V32.4L20 42.4L2.6 32.4V11.6Z" fill="#f3cd78" stroke="${MU_O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 5.6L33.8 13.6V30.4L20 38.4L6.2 30.4V13.6Z" fill="url(#${g})" stroke="#8a5a1a" stroke-width="1"/>
    <path d="M9.4 14.6L20 8.6" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".2"/></svg>
    <i class="mu-ring"></i><b class="mu-bn${String(lvl).length >= 3 ? ' w3' : ''}"><span>${lvl}</span></b></div>`; }
const muBn = (el, lvl) => { const b = el.querySelector('.mu-bn'); if(!b) return; b.querySelector('span').textContent = lvl; b.classList.toggle('w3', String(lvl).length >= 3); };
const muStones = n => `<div class="mu-stones">${Array.from({length:META_MAX_PTS}, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;

/* ---------- Symbole der Level-Achievements (Rahmen wie die General-Symbole, goldener Ring) ---------- */
(function(){ try { if(typeof ACH_ICONS === 'undefined') return;
  const frame = (id, inner, ring = '#e7c176', ring2 = '#8b6d32') => `<svg viewBox="0 0 64 64" width="54" height="54" class="ach-ic"><defs><linearGradient id="${id}_f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ring}"/><stop offset="1" stop-color="${ring2}"/></linearGradient><radialGradient id="${id}_r" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#4a2e6a"/><stop offset="1" stop-color="#1c1228"/></radialGradient><linearGradient id="${id}_h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4ad0"/><stop offset="1" stop-color="#3a1c6a"/></linearGradient></defs><circle cx="32" cy="32" r="29.5" fill="url(#${id}_f)" stroke="#1a1420" stroke-width="2.5"/><circle cx="32" cy="32" r="26.4" fill="none" stroke="#eed49f" stroke-width="1.1" opacity=".7"/><circle cx="32" cy="32" r="23.2" fill="url(#${id}_r)" stroke="#1a1420" stroke-width="2"/><path d="M12 20 Q17 9 30 5.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.4"/>${inner}</svg>`;
  const hex = (id, s, rim) => { const p = r => [0, 1, 2, 3, 4, 5].map(i => `${(32 + r * Math.cos((60 * i - 90) * Math.PI / 180)).toFixed(1)},${(33 + r * Math.sin((60 * i - 90) * Math.PI / 180)).toFixed(1)}`).join(' ');
    return `<polygon points="${p(s)}" fill="${rim}" stroke="#1a1420" stroke-width="2" stroke-linejoin="round"/><polygon points="${p(s - 3.4)}" fill="url(#${id}_h)" stroke="#1a1420" stroke-width="1"/>`; };
  const num = (n, fs) => `<text x="32" y="${33 + fs * .36}" text-anchor="middle" font-family="Lilita One,Cinzel,sans-serif" font-size="${fs}" fill="#fff4d8" stroke="#1a1420" stroke-width="2.4" paint-order="stroke">${n}</text>`;
  const step = (x, y) => `<path d="M${x} ${y}h6v-4h6v-4h6" fill="none" stroke="#1a1420" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x} ${y}h6v-4h6v-4h6" fill="none" stroke="#c8b0f4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  ACH_ICONS.meta_lvl5 = frame('mla5', hex('mla5', 15, '#c8884a') + num(5, 17) + step(20, 54));
  ACH_ICONS.meta_lvl15 = frame('mla15', hex('mla15', 16, '#c8d0e0') + num(15, 15) + `<path d="M14 24l-4-5M50 24l4-5M12 36H6M52 36h6" stroke="#1a1420" stroke-width="3.4" stroke-linecap="round"/><path d="M14 24l-4-5M50 24l4-5M12 36H6M52 36h6" stroke="#c8b0f4" stroke-width="1.6" stroke-linecap="round"/>`);
  ACH_ICONS.meta_lvl25 = frame('mla25', hex('mla25', 16.5, '#ffd24a') + num(25, 15) + `<path d="M21 17L19 9L25.4 12.6L32 6L38.6 12.6L45 9L43 17Z" fill="#ffd24a" stroke="#1a1420" stroke-width="1.6" stroke-linejoin="round"/><circle cx="32" cy="12.6" r="1.6" fill="#b46ae8" stroke="#1a1420" stroke-width=".9"/>`);
} catch(e){} })();

/* ---------- Stil ---------- */
(function(){ try { if(document.getElementById('muCss')) return; const st = document.createElement('style'); st.id = 'muCss'; st.textContent = `
.mu-win{position:absolute;inset:0;z-index:96;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 60%,rgba(40,8,40,.55),rgba(4,2,8,.9) 70%);font-family:Inter,sans-serif;color:#e9dcc0;animation:muFade .18s ease-out}
@keyframes muFade{from{opacity:0}to{opacity:1}}
.mu-box{position:relative;box-sizing:border-box;border-radius:200px 200px 16px 16px/54px 54px 16px 16px;border:3px solid #4a3458;
 background:radial-gradient(ellipse 70% 30% at 50% 108%,rgba(150,30,120,.22),transparent 70%),radial-gradient(ellipse 22% 18% at 22% 4%,rgba(255,150,60,.1),transparent),radial-gradient(ellipse 22% 18% at 78% 4%,rgba(255,150,60,.1),transparent),repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 38px),linear-gradient(#211a2c,#120d1a 60%,#0c0812);
 box-shadow:0 0 0 2px #0a0614,0 0 0 6px #1a1222,0 0 0 8px #3a2a46,0 14px 50px rgba(0,0,0,.75),inset 0 2px 0 rgba(255,255,255,.05),inset 0 0 60px rgba(0,0,0,.5)}
.mu-pil{position:absolute;top:56px;bottom:14px;width:18px;border-radius:4px;border:2px solid #0a0614;background:linear-gradient(90deg,#2a2234,#4a3e58 35%,#5a4c6a 50%,#2e2638 80%,#1e1828);pointer-events:none}
.mu-pil:before,.mu-pil:after{content:"";position:absolute;left:-5px;right:-5px;height:8px;border:2px solid #0a0614;border-radius:3px;background:linear-gradient(#5e5070,#2e2638)}
.mu-pil:before{top:-10px}.mu-pil:after{bottom:-10px}.mu-pil.l{left:10px}.mu-pil.r{right:10px}
.mu-x{position:absolute;top:16px;right:46px;z-index:3;width:32px;height:32px;border-radius:50%;border:2px solid #3a2f4c;background:#150f1e;color:#9a8cb0;font-size:22px;line-height:1;padding:0;cursor:pointer;transition:color .15s,border-color .15s}
.mu-x:hover{color:#f3cd78;border-color:#8a6a3a}
.mu-h1{position:absolute;left:50%;top:18px;transform:translateX(-50%);margin:0;font:400 27px/1.1 Cinzel,serif;letter-spacing:2.5px;color:#f3cd78;display:flex;align-items:center;gap:10px;white-space:nowrap;text-shadow:0 2px 0 #0a0614}
.mu-gold{padding:7px 22px;border-radius:10px;border:2px solid #6b4a12;background:linear-gradient(#ffd76a,#e0a42a 55%,#b87a1a);color:#2a1606;font:400 15px Cinzel,serif;letter-spacing:.5px;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 3px 0 #4a2e08,0 6px 14px rgba(0,0,0,.45);transition:filter .12s,transform .1s}
.mu-gold:hover{filter:brightness(1.08)}.mu-gold:active{transform:translateY(1px)}
.mu-dark{display:inline-flex;align-items:center;gap:5px;padding:6px 14px;border-radius:10px;border:2px solid #5a4470;background:linear-gradient(#2c2238,#1a1424);color:#e6d8f4;font:400 14px Cinzel,serif;letter-spacing:.4px;cursor:pointer;box-shadow:0 3px 0 #0a0614;transition:border-color .12s,color .12s}
.mu-dark:hover{border-color:#a07ad0;color:#fff}
.mu-dark.warn{border-color:#c05a4a;color:#ffb8a8}
.mu-dark[disabled]{opacity:.45;cursor:default}
.mu-bdg{position:relative;width:var(--s);height:calc(var(--s) * 1.1);flex:none}
.mu-bdg-bg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 2px 2px rgba(0,0,0,.6))}
.mu-bn{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 calc(var(--s) * .44)/1 Cinzel,serif;color:#fff4d8;text-shadow:0 1px 0 #1a0f22,0 0 2px #1a0f22;perspective:200px}
.mu-bn.w3{font-size:calc(var(--s) * .32)}
.mu-bn span{display:inline-block}
.mu-ring{position:absolute;left:50%;top:50%;width:calc(var(--s) * 1.5);height:calc(var(--s) * 1.5);margin:calc(var(--s) * -.75) 0 0 calc(var(--s) * -.75);border-radius:50%;border:3px solid #ffd870;box-shadow:0 0 12px rgba(255,210,110,.5);opacity:0;pointer-events:none}
.mu-bar{position:relative;height:var(--h,8px);border-radius:6px;background:#0c0814;border:1.5px solid #3a2c4a;overflow:hidden;box-shadow:inset 0 1px 3px rgba(0,0,0,.6)}
.mu-bar > i{position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(var(--f,0));background:linear-gradient(90deg,#5a2ab0,#9a5ae8 70%,#c08af8);border-radius:5px}
.mu-bar > i:after{content:"";position:absolute;left:4px;right:4px;top:1px;height:1px;background:#fff;opacity:.2;border-radius:1px}
.mu-bar > em{position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,236,190,.5),transparent);opacity:0;transform:translateX(-100%)}
.mu-stones{display:flex;gap:1px;flex-wrap:nowrap}
.mu-stones i{width:8px;height:8px;flex:none;transform:rotate(45deg) scale(.72);border:1.5px solid #3a2c4a;background:#120c1a;box-sizing:border-box;transition:background .3s,border-color .3s}
.mu-stones i.on{background:linear-gradient(135deg,#ffe48a,#e8a83a);border-color:#1a0f22}
.mu-stones i.nw{animation:muStone .7s ease-out}
@keyframes muStone{0%{transform:rotate(45deg) scale(.3);opacity:.2}55%{transform:rotate(45deg) scale(1.3);opacity:1}100%{transform:rotate(45deg) scale(.72)}}
.mu-new{position:absolute;top:-5px;right:-5px;width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffe9a0,#f0b030 60%,#b8741a);border:2px solid #1a0f22;box-shadow:0 0 7px rgba(255,200,90,.55);pointer-events:none;animation:muBeat 1.8s ease-in-out infinite}
@keyframes muBeat{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.82);opacity:.7}}
/* ===== Talent-Fenster ===== */
#muTree .mu-box{width:1252px;height:696px}
#muTree .mu-pts{position:absolute;right:92px;top:16px;display:flex;align-items:center;gap:10px}
#muTree .mu-pc{display:flex;align-items:center;gap:7px;padding:3px 12px 3px 9px;border-radius:12px;border:2px solid #6a4a1a;background:linear-gradient(#2a1e14,#160f0a);box-shadow:0 3px 0 #0a0614}
#muTree .mu-pc b{font:400 23px/1 Cinzel,serif;color:#ffd870;text-shadow:0 2px 0 #1a0f22}
#muTree .mu-pc span{font:700 13px Inter,sans-serif;color:#c8b8a0;white-space:nowrap}
#muTree .mu-pc em{font:700 10px Inter,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#b49a7a;font-style:normal;margin-right:2px}
#muTree .mu-pc.full b{color:#a89a8a}
#muTree .mu-backb{position:absolute;left:44px;top:18px}
#muTree .mu-side{position:absolute;left:36px;top:76px;width:240px;bottom:20px;display:flex;flex-direction:column;gap:10px}
#muTree .mu-ab{flex:1;min-height:0;display:flex;flex-direction:column;padding:8px 6px 8px 10px;border-radius:12px;background:rgba(0,0,0,.24);border:1px solid #2e2440}
#muTree .mu-ab h4{flex:none;margin:0 0 6px;font:700 10px Inter,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#e8c46a}
#muTree .mu-abl{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding-right:4px;scrollbar-width:thin;scrollbar-color:#4a3a66 transparent}
#muTree .mu-abr{position:relative;padding:3px 0 4px 12px;font:500 11.5px/1.35 Inter,sans-serif;color:#d8cce4;border-bottom:1px solid rgba(255,255,255,.04)}
#muTree .mu-abr:before{content:"";position:absolute;left:1px;top:8px;width:6px;height:6px;transform:rotate(45deg);background:var(--c);border:1px solid #1a0f22}
#muTree .mu-abr b{color:var(--c);font-weight:700}
#muTree .mu-abr.nw{animation:muAbNew .7s ease-out}
@keyframes muAbNew{0%{opacity:.2;transform:translateX(-6px)}100%{opacity:1;transform:none}}
#muTree .mu-abr .y{color:#ffd870}
#muTree .mu-abe{font:500 12px Inter,sans-serif;color:#8a7ea0;padding:4px 2px}
#muTree .mu-cur{display:flex;align-items:center;gap:10px;padding:8px;border-radius:12px;background:rgba(0,0,0,.28);border:1px solid #3a2c4a}
#muTree .mu-cur strong{display:block;font:400 16px/1.15 Cinzel,serif;color:#f3cd78;letter-spacing:.3px}
#muTree .mu-cur small{display:block;font:700 10px Inter,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#a898c0;margin-top:3px}
#muTree .mu-acc{display:flex;align-items:center;gap:9px;padding:8px;border-radius:12px;background:rgba(0,0,0,.2);border:1px solid #2e2440}
#muTree .mu-acc > div:not(.mu-bdg){flex:1;min-width:0}
#muTree .mu-acc small{display:block;font:700 10px Inter,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:#b48ae0}
#muTree .mu-acc span{display:block;font:700 11px Inter,sans-serif;color:#a898c0;margin-top:4px;white-space:nowrap}
#muTree .mu-acc .mu-bar{--h:7px;margin-top:5px}
/* Weltraum-Hintergrund der Baumflaeche (nur transform/opacity animiert) */
#muTree .mu-space{position:absolute;left:288px;top:64px;width:930px;height:626px;border-radius:14px;overflow:hidden;pointer-events:none;border:2px solid #0a0614;box-shadow:0 0 0 1px #3a2a52,inset 0 0 40px rgba(2,2,10,.85),inset 0 0 120px rgba(4,2,16,.55);
 background:radial-gradient(ellipse 46% 38% at 22% 30%,rgba(46,100,160,.26),transparent 70%),radial-gradient(ellipse 42% 34% at 80% 72%,rgba(130,40,125,.26),transparent 70%),radial-gradient(ellipse 36% 30% at 76% 22%,rgba(64,52,160,.22),transparent 70%),radial-gradient(ellipse 40% 30% at 26% 82%,rgba(30,90,110,.14),transparent 70%),linear-gradient(160deg,#0a0d24,#0d0a26 45%,#140a2a 75%,#0a0718)}
#muTree .mu-space > svg{position:absolute;left:0;top:0}
#muTree .mu-sp-drift{will-change:transform;animation:muDrift 140s ease-in-out infinite alternate}
@keyframes muDrift{from{transform:translate3d(0,0,0)}to{transform:translate3d(-48px,-14px,0)}}
#muTree .mu-sp-gal{will-change:transform;animation:muGalSpin 420s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes muGalSpin{to{transform:rotate(360deg)}}
#muTree .mu-sp-tw{transform-box:fill-box;transform-origin:center;animation:muTwk 5s ease-in-out infinite}
@keyframes muTwk{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:.85;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){#muTree .mu-sp-drift,#muTree .mu-sp-gal,#muTree .mu-sp-tw{animation:none!important}}
#muTree .mu-stage{position:absolute;left:286px;top:60px;width:940px;height:628px}
#muTree .mu-stage > svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#muTree .mu-hint{position:absolute;left:50%;bottom:0;transform:translateX(-50%);padding:4px 14px;border-radius:10px;background:rgba(10,6,16,.75);border:1px solid #2e2440;font:600 12px Inter,sans-serif;color:#a898c0;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s,color .2s,border-color .2s}
#muTree .mu-hint.on{opacity:1}
#muTree .mu-hint.warn{color:#ffb8a8;border-color:#8a3a3a}
#muTree .mu-hint b{color:#ffd870}
.mu-hd{position:relative;width:var(--z,40px);height:var(--z,40px);flex:none;border-radius:50%;background:radial-gradient(circle at 50% 35%,var(--c,#4a3a66),#140c1c 80%);border:2px solid #3a2c4a;overflow:hidden;box-sizing:border-box}
.mu-hd svg{position:absolute;left:0;top:0;width:100%;height:100%}
.mu-n{cursor:pointer}
.mu-n .mu-core,.mu-n .mu-halo,.mu-n .mu-burst{transform-box:fill-box;transform-origin:center}
.mu-n .mu-halo{opacity:0;transition:opacity .25s}
.mu-n .mu-burst{opacity:0}
.mu-n .mu-icg{transition:opacity .2s}
.mu-n.lock{cursor:default}
.mu-n.lock .mu-icg{opacity:.38}
.mu-n.reach .mu-halo{animation:muReach 2.2s ease-in-out infinite}
@keyframes muReach{0%,100%{opacity:.12}50%{opacity:.36}}
.mu-n.on .mu-halo{opacity:.42}
.mu-n:not(.lock):hover .mu-core{transform:scale(1.1)}
.mu-n.pop .mu-core{animation:muPop .38s cubic-bezier(.2,.8,.3,1)}
@keyframes muPop{0%{transform:scale(1)}40%{transform:scale(1.34)}100%{transform:scale(1)}}
.mu-n.pop .mu-burst{animation:muBurst .55s ease-out}
@keyframes muBurst{0%{opacity:.85;transform:scale(.8)}100%{opacity:0;transform:scale(2.1)}}
.mu-n.unpop .mu-core{animation:muUnpop .3s ease-out}
@keyframes muUnpop{0%{transform:scale(1)}45%{transform:scale(.78)}100%{transform:scale(1)}}
.mu-n.deny .mu-core{animation:muDeny .36s ease-in-out}
@keyframes muDeny{0%,100%{transform:translateX(0)}20%{transform:translateX(-3px)}40%{transform:translateX(3px)}60%{transform:translateX(-2px)}80%{transform:translateX(2px)}}
.mu-n.blk .mu-halo{animation:muBlk .9s ease-out}
@keyframes muBlk{0%{opacity:.1}30%{opacity:.85}100%{opacity:.42}}
.mu-eg{opacity:0;transition:opacity .25s}.mu-eg.on{opacity:.4}
.mu-lab{font:400 12.5px Cinzel,serif;letter-spacing:.3px;fill:#f0e4d0;stroke:#0c0812;stroke-width:3.5px;paint-order:stroke;pointer-events:none}
.mu-alab{font:400 17px Cinzel,serif;letter-spacing:3px;stroke:#0c0812;stroke-width:4px;paint-order:stroke;pointer-events:none}
@media (prefers-reduced-motion:reduce){.mu-n .mu-core,.mu-n .mu-burst,.mu-n .mu-halo,.mu-new,.mu-rx .mu-rg{animation:none!important}}
/* ===== Spielerlevel-Fenster ===== */
#muLvl .mu-box{width:1160px;height:660px}
#muLvl .mu-l{position:absolute;left:44px;top:72px;width:330px;bottom:18px;display:flex;flex-direction:column}
#muLvl .mu-lt{display:flex;align-items:center;gap:16px}
#muLvl .mu-lt > div:not(.mu-bdg){flex:1;min-width:0}
#muLvl small.cap,#muLvl h3{display:block;margin:0;font:700 11px Inter,sans-serif;letter-spacing:1.8px;text-transform:uppercase;color:#b48ae0}
#muLvl .mu-lt strong{display:block;font:400 27px/1.1 Cinzel,serif;color:#f3cd78;margin:2px 0 8px;text-shadow:0 2px 0 #0a0614}
#muLvl .mu-lx{display:flex;justify-content:space-between;gap:8px;margin-top:5px;font:700 11.5px Inter,sans-serif;color:#c8b8d8;white-space:nowrap}
#muLvl .mu-lx span:last-child{color:#a898c0}
#muLvl .mu-lp{display:flex;align-items:center;gap:12px;padding:10px 12px;margin:16px 0 0;border-radius:12px;background:rgba(0,0,0,.3);border:1px solid #3a2c4a}
#muLvl .mu-lp > div:not(.mu-bdg){flex:1;min-width:0}
#muLvl .mu-lp b{display:block;font:400 17px Cinzel,serif;color:#ffd870}
#muLvl .mu-lp b span{font:600 12.5px Inter,sans-serif;color:#c8b8d8;margin-left:5px}
#muLvl .mu-lp em{display:block;font:500 11.5px/1.35 Inter,sans-serif;font-style:normal;color:#a898c0;margin:3px 0 6px}
#muLvl h3{margin:18px 0 8px}
#muLvl .mu-src{display:flex;flex-direction:column;gap:9px}
#muLvl .mu-src div{display:flex;align-items:flex-start;gap:10px;font:500 12.5px/1.4 Inter,sans-serif;color:#d8cce4}
#muLvl .mu-src svg{flex:none;margin-top:1px}
#muLvl .mu-src b{color:#f0e4d0}
#muLvl .mu-close{margin-top:auto;align-self:flex-start}
#muLvl .mu-r{position:absolute;left:398px;right:44px;top:72px;bottom:18px;display:flex;flex-direction:column}
#muLvl .mu-r h3{margin:0 0 3px}
#muLvl .mu-rh{display:flex;justify-content:space-between;align-items:baseline}
#muLvl .mu-rh span{font:600 11.5px Inter,sans-serif;color:#a898c0}
#muLvl .mu-grid{display:flex;flex-direction:column;gap:5px;margin-top:6px}
#muLvl .mu-row{display:flex;align-items:center;gap:8px;height:62px;padding:0 6px 0 10px;border-radius:12px;background:rgba(0,0,0,.18);border:1px solid #2a2038}
#muLvl .mu-row > span{width:86px;flex:none;font:400 14px/1.1 Cinzel,serif;color:#d8c8a8}
#muLvl .mu-t{all:unset;position:relative;flex:1;min-width:0;height:52px;display:flex;align-items:center;gap:8px;padding:0 8px 0 5px;border-radius:10px;cursor:pointer;border:1.5px solid transparent;box-sizing:border-box;transition:background .15s,border-color .15s}
#muLvl .mu-t:hover{background:rgba(160,120,220,.12);border-color:#6a4a8a}
#muLvl .mu-t .mu-hd{--z:42px;transition:transform .15s}
#muLvl .mu-t:hover .mu-hd{transform:scale(1.06)}
#muLvl .mu-t > div{min-width:0;flex:1}
#muLvl .mu-t strong{display:block;font:400 13.5px/1.12 Cinzel,serif;color:#f0e4d0;letter-spacing:.2px}
#muLvl .mu-t small{display:block;margin-top:3px;font:700 10.5px Inter,sans-serif;color:#a898c0;white-space:nowrap}
#muLvl .mu-t small b{color:#ffd870}
#muLvl .mu-t.free small b{color:#ffd870}
#muLvl .mu-t.some{border-color:#4a3a2a}
/* ===== Player-Karte im Hauptmenue ===== */
/* 21.12.: Level + Talente als eigener Knopf rechts, getrennt vom Namen (Nutzer: Weg zum Talentbaum nicht erkennbar) */
#mm2Badge .mu-pbox{all:unset;position:relative;display:grid;grid-template-columns:auto auto;align-items:center;column-gap:8px;row-gap:5px;margin-left:6px;padding:6px 10px 7px;border-radius:10px;border:1.5px solid #6a4a8a;background:linear-gradient(#2c2238,#1a1424);box-shadow:0 2px 0 #0a0614;cursor:pointer;flex:none;transition:border-color .15s,background .15s}
#mm2Badge .mu-pbox:hover{border-color:#c09af0;background:linear-gradient(#36294a,#1f182c)}
#mm2Badge .mu-pbox:focus-visible{outline:2px solid #c09af0;outline-offset:2px}
#mm2Badge .mu-plv{display:inline-flex;align-items:center;padding:0 7px;height:18px;border-radius:9px;background:linear-gradient(#5a2ab0,#3a1c6a);border:1px solid #1a0f22;color:#fff4d8;font:700 11px/18px Inter,sans-serif;letter-spacing:.3px;white-space:nowrap}
#mm2Badge .mu-plv b{margin-left:3px;font-size:12px}
#mm2Badge .mu-ptl{display:inline-flex;align-items:center;gap:5px;color:#efe4ff;font:700 12px Inter,sans-serif;white-space:nowrap}
#mm2Badge .mu-ptl svg{flex:none}
#mm2Badge .mu-pbar{--h:4px;grid-column:1 / -1;margin:0;border-width:1px}
#mm2Badge .mu-new{top:-6px;right:-6px}
/* Heldenwahl-Knopf */
#heroSelect .mu-hsbtn{all:unset;position:relative;display:flex;align-items:center;gap:6px;padding:4px 10px 4px 7px;border-radius:9px;border:1.5px solid #6a4a8a;background:linear-gradient(#2c2238,#1a1424);color:#efe4ff;font:700 12px Inter,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 2px 0 #0a0614;transition:border-color .12s}
#heroSelect .mu-hsbtn:hover{border-color:#c09af0}
#heroSelect .mu-hsbtn b{font:700 11px Inter,sans-serif;color:#ffd870;padding:0 5px;border-radius:6px;background:rgba(0,0,0,.4)}
#heroSelect .mu-hsbtn .mu-new{top:-6px;right:-6px}
/* Run-Ende */
.mu-rx{position:relative;z-index:3;flex:none;width:236px;min-height:72px;box-sizing:border-box;padding:7px 10px;border-radius:12px;background:linear-gradient(rgba(30,22,40,.96),rgba(16,11,22,.96));border:1.5px solid #3a2c4a;box-shadow:0 4px 12px rgba(0,0,0,.45);display:flex;align-items:center;gap:10px;opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s}
.mu-rx.on{opacity:1;transform:none}
.mu-rx.l{justify-self:start}.mu-rx.r{justify-self:end;cursor:pointer}
.rc-btns.has-rx{display:grid;grid-template-columns:minmax(236px,1fr) minmax(0,auto) minmax(236px,1fr);gap:14px}.rc-btns.has-rx .mu-rxm{display:flex;justify-content:center;gap:14px;align-items:center;min-width:0}.rc-btns.has-rx .mu-rxm>button{flex:none}.rc-btns.has-rx .mu-rxm>.rc-wait{flex:0 1 auto;min-width:0;max-width:max-content;white-space:normal;text-wrap:balance;text-align:center;line-height:1.25}
.mu-rx > div:not(.mu-bdg){flex:1;min-width:0}
.mu-rx small{display:flex;justify-content:space-between;align-items:center;gap:6px;font:700 10px Inter,sans-serif;letter-spacing:1.2px;text-transform:uppercase;color:#b48ae0;white-space:nowrap}
.mu-rx small em{font-style:normal;color:#ffd870;letter-spacing:.3px;font-size:11.5px;text-transform:none;display:inline-block}
.mu-rx .mu-bar{--h:9px;margin:5px 0 3px}
.mu-rx .mu-rxx{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;margin-top:2px;font:600 10px/1.2 Inter,sans-serif;color:#d8c8f0;overflow:hidden}.mu-rx .mu-rxx b{color:#ffd870}
.mu-rx .mu-rxn{display:block;font:700 10.5px Inter,sans-serif;color:#a898c0;white-space:nowrap}
.mu-rx.r .mu-stones{margin-top:9px;gap:0;justify-content:space-between}
.mu-rx small span{display:inline-flex;align-items:center;gap:4px}
.mu-rx small span svg{flex:none}
.mu-rx.r:hover{border-color:#8a6aa8}
.mu-rx.r.glow{border-color:#c89a46}
.mu-rx .mu-rg{position:absolute;inset:-2px;border-radius:13px;box-shadow:0 0 14px rgba(255,200,100,.45);opacity:0;pointer-events:none}
.mu-rx.r.glow .mu-rg{animation:muGlow 2.4s ease-in-out infinite}
@keyframes muGlow{0%,100%{opacity:.2}50%{opacity:.8}}
body.mu-open #mm2Badge{visibility:hidden}
#muTree .mu-pts .mu-dark{padding:5px 12px;font-size:13px}
.mu-pop{position:absolute;left:50%;top:84px;transform:translateX(-50%);z-index:6;width:600px;max-height:560px;box-sizing:border-box;padding:14px 18px 14px;border-radius:14px;border:2px solid #5a4470;background:linear-gradient(#241a30,#140e1c);box-shadow:0 10px 36px rgba(0,0,0,.7),0 0 0 2px #0a0614;display:flex;flex-direction:column;gap:9px}
.mu-pop h2{margin:0;font:400 19px Cinzel,serif;letter-spacing:1.5px;color:#f3cd78}
.mu-pop p{margin:0;font:500 12px/1.4 Inter,sans-serif;color:#a898c0}
.mu-pop .mu-pr{display:flex;gap:8px;justify-content:flex-end;align-items:center}
.mu-pop .mu-pr span{flex:1;font:600 12px Inter,sans-serif;color:#9fd8a0}
.mu-pop .mu-pr span.warn{color:#ffb8a8}
.mu-cg{display:flex;flex-direction:column;gap:6px;overflow-y:auto;overflow-x:hidden;padding-right:4px;max-height:330px;scrollbar-width:thin;scrollbar-color:#4a3a66 transparent}
.mu-cr{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0}.mu-cr>em{flex:none;width:96px;font:700 10px Inter,sans-serif;letter-spacing:1px;text-transform:uppercase;color:#8d7c9e;font-style:normal}
.mu-cc{display:inline-flex;align-items:center;gap:6px;flex:0 1 auto;min-width:0;max-width:100%;box-sizing:border-box;padding:3px 9px;border-radius:7px;border:1px solid #2e2440;background:#150f1e;color:#b3a6c6;font:500 11.5px Inter,sans-serif;cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s}
.mu-cc>span{overflow:hidden;text-overflow:ellipsis;min-width:0}
.mu-cc b{flex:none;margin-left:2px;padding:0 5px;border-radius:6px;background:rgba(255,255,255,.07);font:600 10px Inter,sans-serif;color:#a898c0}
.mu-cc:hover{border-color:#5c4a78;color:#e6d8f4}
.mu-cc.on{border-color:#a98a52;background:#2a2230;color:#fff}.mu-cc.on::before{content:"\\2713";flex:none;font-size:10px;color:#e8c878}
.mu-cc[disabled]{opacity:.4;cursor:default}
.mu-ca{display:flex;justify-content:flex-end;margin:-2px 0 -2px}
.mu-cc.all{all:unset;box-sizing:border-box;cursor:pointer;font:600 11px Inter,sans-serif;color:#a898c0;text-decoration:underline;text-underline-offset:3px;padding:2px 4px}
.mu-cc.all::before{content:none!important}
.mu-cc.all:hover{color:#f3cd78}.mu-cc.all.on{color:#e8c878}
.mu-sl{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:10px;border:1.5px solid #3a2c4a;background:rgba(0,0,0,.25)}
.mu-sl>i{flex:none;font:400 20px Cinzel,serif;color:#ffd870;font-style:normal;width:20px;text-align:center}
.mu-sl>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.mu-sl input{box-sizing:border-box;width:100%;padding:3px 7px;border-radius:7px;border:1.5px solid #3a2c4a;background:#120c1a;color:#e6d8f4;font:600 12.5px Inter,sans-serif}
.mu-sl small{font:600 11px Inter,sans-serif;color:#a898c0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mu-sl small b{font-weight:700}
.mu-sl .mu-dark{padding:4px 10px;font-size:12.5px;flex:none}
`; document.head.appendChild(st); } catch(e){} })();

/* ---------- Fensterrahmen ---------- */
function muFrame(id, inner){
  muClose(true); const stage = document.getElementById('stage') || document.body, w = document.createElement('div'); w.id = id; w.className = 'mu-win';
  w.innerHTML = `<div class="mu-box"><i class="mu-pil l"></i><i class="mu-pil r"></i><button class="mu-x b-no" title="Close (Esc)">&times;</button>${inner}</div>`;
  stage.appendChild(w); document.body.classList.add('mu-open');
  w.addEventListener('pointerdown', e => e.stopPropagation());
  w.addEventListener('click', e => { if(e.target === w) muClose(); });
  w.querySelector('.mu-x').onclick = () => muClose();
  removeEventListener('keydown', muKey, true); addEventListener('keydown', muKey, true); return w;
}
function muClose(quiet){ ['muTree', 'muLvl'].forEach(i => { const e = document.getElementById(i); if(e) e.remove(); });
  if(quiet) return; document.body.classList.remove('mu-open'); removeEventListener('keydown', muKey, true); MU.back = null;
  try { if(typeof hideTip === 'function') hideTip(); } catch(e){} muRefreshAll(); }
/* Esc: im Baum zurueck (Spielerlevel bzw. Heldenwahl), sonst schliessen */
function muKey(e){ if(e.key !== 'Escape') return; e.stopPropagation(); e.preventDefault(); { const pp = document.querySelector('.mu-pop'); if(pp){ pp.remove(); return; } } if(document.getElementById('muTree') && MU.back === 'lvl') muOpenLevel(); else muClose(); }

/* ---------- Talentbaum ---------- */
const MU_R = {s:9, n:13, j:13, c:15, k:19, start:14};
const MU_AREA_COL = {Vitality:'#4fc46a', Strength:'#e0503a', Fortune:'#e8b83a', Artifice:'#5a8ae8', Support:'#3fc9c0'};
const MU_ST_W = 940, MU_ST_H = 628;
const MU_KIND = {s:'Minor talent', n:'Notable talent', j:'Junction', c:'Class talent', k:'Keystone', start:'Start'};
/* Baumkoordinaten -> Buehne: Hoehe begrenzt, Breite leicht gestreckt (mehr Luft zwischen den Knoten) */
function muMap(){
  const N = Object.values(META_TREE); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  N.forEach(n => { x0 = Math.min(x0, n.x); x1 = Math.max(x1, n.x); y0 = Math.min(y0, n.y); y1 = Math.max(y1, n.y); });
  const padT = 60, padB = 56, padX = 124, sy = (MU_ST_H - padT - padB) / (y1 - y0), sx = Math.min(sy * 1.4, (MU_ST_W - 2 * padX) / (x1 - x0)), ox = MU_ST_W / 2 - (x0 + x1) / 2 * sx;
  return (x, y) => [Math.round((x * sx + ox) * 10) / 10, Math.round(((y - y0) * sy + padT) * 10) / 10];
}
const muHex = r => [0, 1, 2, 3, 4, 5].map(i => `${(r * Math.cos((60 * i - 90) * Math.PI / 180)).toFixed(1)},${(r * Math.sin((60 * i - 90) * Math.PI / 180)).toFixed(1)}`).join(' ');
function muNodeShape(k, r, fill, stroke, ow = 4){
  if(k === 'c') return `<polygon points="${muHex(r + 1)}" fill="${MU_O}" stroke="${MU_O}" stroke-width="${ow + 1}" stroke-linejoin="round"/><polygon class="mu-rim" points="${muHex(r)}" fill="${fill}" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/>`;
  let h = `<circle r="${r + 1}" fill="${MU_O}" stroke="${MU_O}" stroke-width="${ow}"/>`;
  if(k === 'k') h += `<circle r="${r + 4.5}" fill="none" stroke="${stroke}" stroke-width="1.6" opacity=".65"/>`;
  return h + `<circle class="mu-rim" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${k === 's' ? 2.2 : 2.6}"/>`;
}
const muNodeCol = n => n.kind === 'c' ? '#ffd24a' : n.kind === 'j' ? '#b08ae8' : n.kind === 'start' ? '#c8b0f4' : (n.col || MU_AREA_COL[n.area] || '#b08ae8');
const muAreaCol = a => { for(const id in META_TREE){ const n = META_TREE[id]; if(n.area === a && n.kind !== 'j' && n.kind !== 'c' && n.col) return n.col; } return MU_AREA_COL[a] || '#c8b8d8'; };
const muState = (spec, id) => id === 'start' || metaAlloc(spec).includes(id) ? 'on' : metaReachable(spec, id) ? 'reach' : 'lock';
function muTipHtml(spec, id){
  const n = META_TREE[id]; if(!n) return ''; if(id === 'start') return `<b>Start</b><div>Every tree begins here. Take a talent next to it first.</div>`;
  const t = metaText(spec, id) || {name:n.name, desc:n.desc}, st = muState(spec, id), free = metaFree(spec), area = n.kind === 'j' ? 'between two areas' : n.area || '';
  const s = st === 'on' ? (metaCanDrop(spec, id) ? '<span style="color:#7ae08a">Taken.</span> Click to remove.' : '<span style="color:#7ae08a">Taken.</span> <span style="color:#ffb8a8">Remove the talents behind it first.</span>')
    : st === 'reach' ? (n.cost <= free ? '<span style="color:#ffd870">Available.</span> Click to take.' : `<span style="color:#ffb8a8">Not enough points</span> (${free} free).`)
    : '<span style="color:#9a8cb0">Locked.</span> Take a talent next to it first.';
  return `<b>${muEsc(t.name)}</b><div style="color:#a898c0;font-size:11.5px;margin:1px 0 4px">${MU_KIND[n.kind]}${area ? ', ' + muEsc(area) : ''}, <span style="color:#ffd870">${n.cost} ${n.cost === 1 ? 'point' : 'points'}</span></div><div>${muEsc(t.desc)}</div><div style="margin-top:5px;font-size:12px">${s}</div>`;
}
function muSvgTree(){
  const f = muMap(), P = {}; for(const id in META_TREE) P[id] = f(META_TREE[id].x, META_TREE[id].y);
  const E = []; for(const id in META_TREE) for(const b of META_TREE[id].adj) if(id < b) E.push([id, b]);
  const ln = (cls, a, b, col, w) => `<line class="${cls}" data-e="${a}|${b}" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
  const cols = [...new Set(Object.values(META_TREE).map(muNodeCol))];
  let h = `<defs>${cols.map(c => [c.slice(1), c]).map(([a, c]) => `<radialGradient id="muF${a}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".28" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".78"/></radialGradient>`).join('')}</defs>`;
  h += `<g>${E.map(([a, b]) => ln('mu-eg', a, b, '#d8c0ff', 9)).join('')}${E.map(([a, b]) => ln('mu-e', a, b, '#3a3054', 4)).join('')}</g>`;
  /* Bereichsnamen: Vitality oben, Strength rechts und Support links ueber den Keystones, Fortune/Artifice unten aussen neben den Keystones */
  const lc = {}; try { for(const [t, , , c] of META_LABELS) lc[t] = c; } catch(e){}
  const A = (t, x, y, anc = 'middle') => `<text class="mu-alab" x="${x}" y="${y}" text-anchor="${anc}" fill="${lc[t] || muAreaCol(t)}">${t.toUpperCase()}</text>`;
  h += A('Vitality', P.V1[0], 22) + A('Strength', P.MK[0], P.MK[1] - 44) + A('Support', P.SK[0], P.SK[1] - 44) + A('Fortune', P.FK[0] + 34, P.FK[1] + 6, 'start') + A('Artifice', P.CK[0] - 34, P.CK[1] + 6, 'end');
  h += '<g>';
  for(const id of META_ORDER){
    const n = META_TREE[id], r = MU_R[n.kind] || 9, [x, y] = P[id], col = muNodeCol(n), isz = Math.round(r * (n.kind === 's' ? 1.5 : 1.3));
    h += `<g class="mu-n k-${n.kind}" data-id="${id}" data-tip="${muEsc(n.name)}" data-g="${col.slice(1)}" data-col="${col}" transform="translate(${x} ${y})">
      <circle class="mu-halo" r="${r + 8}" fill="${col}"/><circle class="mu-burst" r="${r + 3}" fill="none" stroke="${col}" stroke-width="3"/>
      <g class="mu-core">${muNodeShape(n.kind, r, '#211a32', col)}<g class="mu-icg" transform="translate(${-isz / 2} ${-isz / 2})">${muIco(muIconKey(n), isz)}</g></g></g>`;
    if(n.kind === 'k'){ const top = y < 150; h += `<text class="mu-lab" x="${x}" y="${top ? y - r - 12 : y + r + 20}" text-anchor="middle">${muEsc(n.name)}</text>`; }
  }
  return h + '</g>';
}
function muPaint(w){
  const spec = MU.spec, A = metaAlloc(spec), on = new Set(['start', ...A]);
  w.querySelectorAll('.mu-n').forEach(g => { const id = g.dataset.id, st = muState(spec, id); g.classList.remove('on', 'reach', 'lock'); g.classList.add(st);
    const rims = g.querySelectorAll('.mu-rim'), m = rims[rims.length - 1];
    if(m){ m.setAttribute('fill', st === 'on' ? `url(#muF${g.dataset.g})` : st === 'reach' ? '#2e2448' : '#18122a'); m.setAttribute('stroke', st === 'lock' ? '#4a4060' : g.dataset.col); }
    g._tipHtml = muTipHtml(spec, id); });
  w.querySelectorAll('.mu-e').forEach(l => { const [a, b] = l.dataset.e.split('|'), both = on.has(a) && on.has(b), one = on.has(a) || on.has(b);
    l.setAttribute('stroke', both ? '#f0e0ff' : one ? '#6a5a8c' : '#2e2644'); });
  w.querySelectorAll('.mu-eg').forEach(l => { const [a, b] = l.dataset.e.split('|'); l.classList.toggle('on', on.has(a) && on.has(b)); });
  muBonus(w);
  const used = metaSpent(spec), pts = metaPoints(), pc = w.querySelector('.mu-pc');
  pc.querySelector('b').textContent = used; pc.querySelector('span').textContent = '/ ' + pts; pc.classList.toggle('full', used >= pts);
  const rs = w.querySelector('#muReset'); rs.disabled = !A.length;
  try { if(typeof tipFor !== 'undefined' && tipFor && tipFor.closest && tipFor.closest('#muTree')) showTip(tipFor); } catch(e){}
}
/* ---------- Uebersicht "Active bonuses": was die gesetzten Knoten zusammen bewirken (gleichartige Zahlen addiert, Farbe nach Bereich) ---------- */
const MU_SUM = [   // [Muster auf META_TXT.desc, Schluessel, Text mit Summe]
  [/^\+(\d+) max HP\./, 'hp', n => `<b>+${n}</b> max HP`],
  [/^Round 1 of each fight: \+(\d+) Block\./, 'brace', n => `<b>+${n} Block</b> in round 1 of each fight`],
  [/^\+(\d+) starting gold\./, 'gold', n => `<b>+${n}</b> starting gold`],
  [/^\+(\d+) gold after each Elite fight\./, 'egold', n => `<b>+${n} gold</b> after each Elite fight`],
  [/^\+(\d+) reroll per run/, 'reroll', n => `<b>+${n} reroll${n === 1 ? '' : 's'}</b> per run for card rewards`],
  [/^Card Remove after a fight costs (\d+) gold less\./, 'crem', n => `<b>Card Remove</b> after a fight costs ${n} gold less`]
];
function muBonusList(spec){
  const A = metaAlloc(spec), sums = {}, rows = [], col = id => muNodeCol(META_TREE[id]);
  for(const id of META_ORDER){ if(!A.includes(id)) continue; const n = META_TREE[id], t = metaText(spec, id) || {name:n.name, desc:n.desc}; let d = String(t.desc || ''), hit = false;
    for(const [re, k, f] of MU_SUM){ const m = d.match(re); if(m){ const o = sums[k] || (sums[k] = {n:0, f, c:col(id), w:0}); o.n += +m[1]; if(n.cost > o.w){ o.w = n.cost; o.c = col(id); } d = d.replace(re, '').trim(); hit = true; break; } }
    if(hit && !d) continue;
    if(n.kind === 'c'){ let h = muEsc(d); try { if(typeof hsPassiveColor === 'function') h = hsPassiveColor(h); } catch(e){} rows.push({k:'c' + id, c:muAreaCol(n.area), h:`<b>Class</b> ${h}`}); continue; }
    rows.push({k:'n' + id, c:col(id), h:`<b>${muEsc(t.name)}</b> ${muEsc(d)}`}); }
  const top = Object.keys(sums).map(k => ({k:'s' + k, c:sums[k].c, h:sums[k].f(sums[k].n)}));
  return top.concat(rows);
}
function muBonus(w){
  const box = w.querySelector('.mu-abl'); if(!box) return; const L = muBonusList(MU.spec), old = box._k || {}, now = {};
  box.innerHTML = L.length ? L.map(r => `<div class="mu-abr" data-k="${r.k}" style="--c:${r.c}">${r.h}</div>`).join('') : '<div class="mu-abe">No talents taken yet.</div>';
  box.querySelectorAll('.mu-abr').forEach(e => { const k = e.dataset.k; now[k] = e.innerHTML; if(box._k && old[k] !== now[k]) e.classList.add('nw'); });
  box._k = now;
}
function muHint(w, txt, warn){
  /* nur kurze Rueckmeldungen (z. B. gesperrtes Entfernen), keine Dauer-Anleitung (Nutzer 20.12.) */
  const h = w.querySelector('.mu-hint'); clearTimeout(MU.hint); if(txt) h.innerHTML = txt; h.classList.toggle('warn', !!warn); h.classList.toggle('on', !!txt);
  if(txt) MU.hint = setTimeout(() => { if(h.isConnected) h.classList.remove('on', 'warn'); }, 2600);
}
const muHead = (sp, z) => { let svg = ''; try { svg = specSvg(sp.cls, sp.id, false); const v = HRH.head(sp.id); if(v) svg = svg.replace(/viewBox="[^"]*"/, `viewBox="${v}"`); } catch(e){} return `<span class="mu-hd" style="--c:${sp.color || '#4a3a66'};--z:${z}px">${svg}</span>`; };
/* Knoten m haengt an id: ohne id ist m nicht mehr vom Start erreichbar */
function muDepends(spec, id, m){ const rest = metaAlloc(spec).filter(x => x !== id), seen = new Set(['start']), q = ['start'];
  while(q.length){ const c = q.pop(); for(const a of META_TREE[c].adj) if(rest.includes(a) && !seen.has(a)){ seen.add(a); q.push(a); } } return !seen.has(m); }
/* Weltraum-Hintergrund: 3 Sternenebenen (fern/mittel driftend/nah mit Funkeln), Nebel per CSS, dezente Spiralgalaxie hinter dem Startknoten */
const MU_SP_W = 930, MU_SP_H = 626;
function muSpace(){
  let sd = 917; const R = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
  const W = MU_SP_W, H = MU_SP_H, cols = ['#ffffff', '#cfe0ff', '#ffe8c8', '#d8c8ff'];
  /* keine Sterne hinter den Bereichsnamen (Lesbarkeit), Driftebene mit Rand fuer die Bewegung */
  let LB = []; try { const f = muMap(), q = id => f(META_TREE[id].x, META_TREE[id].y); LB = [[q('V1')[0], 18], [q('MK')[0], q('MK')[1] - 48], [q('SK')[0], q('SK')[1] - 48], [q('FK')[0] + 100, q('FK')[1]], [q('CK')[0] - 100, q('CK')[1]]].map(([x, y]) => [x - 2, y + 4]); } catch(e){}
  const free = (x, y, m) => !LB.some(([a, b]) => Math.abs(x - a) < 100 + m && Math.abs(y - b) < 18);
  const pt = (w, h, m) => { for(let k = 0; k < 20; k++){ const x = R() * w, y = R() * h; if(free(x - m, y, m)) return [x, y]; } return [-9, -9]; };
  const dots = (n, w, h, r0, r1, a0, a1, m = 0) => { let o = ''; for(let i = 0; i < n; i++){ const [x, y] = pt(w, h, m); o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r0 + R() * (r1 - r0)).toFixed(2)}" fill="${cols[(R() * 4) | 0]}" opacity="${(a0 + R() * (a1 - a0)).toFixed(2)}"/>`; } return o; };
  let s0 = 0; try { const [x, y] = muMap()(META_TREE.start.x, META_TREE.start.y); s0 = [x - 2, y + 4]; } catch(e){ s0 = [W / 2, H * .6]; }
  const [gx, gy] = s0, arm = k => { let d = ''; for(let i = 0; i <= 36; i++){ const t = i / 36, a = k * Math.PI + t * 3.4, r = 14 + t * 190; d += (i ? 'L' : 'M') + (gx + Math.cos(a) * r).toFixed(1) + ' ' + (gy + Math.sin(a) * r).toFixed(1); } return d; };
  let armStars = ''; for(let k = 0; k < 2; k++) for(let i = 0; i < 26; i++){ const t = .15 + R() * .85, a = k * Math.PI + t * 3.4 + (R() - .5) * .35, r = 14 + t * 190 + (R() - .5) * 18;
    armStars += `<circle cx="${(gx + Math.cos(a) * r).toFixed(1)}" cy="${(gy + Math.sin(a) * r).toFixed(1)}" r="${(.6 + R() * .9).toFixed(2)}" fill="#e8e0ff" opacity="${(.25 + R() * .4).toFixed(2)}"/>`; }
  const gal = `<g transform="translate(${gx} ${gy}) scale(1 .5) rotate(-18) translate(${-gx} ${-gy})"><g class="mu-sp-gal">
    <circle cx="${gx}" cy="${gy}" r="230" fill="url(#muSpHalo)"/>
    ${[0, 1].map(k => `<path d="${arm(k)}" fill="none" stroke="#7a6ad8" stroke-width="50" stroke-linecap="round" opacity=".15" filter="url(#muSpBl)"/><path d="${arm(k)}" fill="none" stroke="#c0b0ff" stroke-width="16" stroke-linecap="round" opacity=".15" filter="url(#muSpBl)"/>`).join('')}
    ${armStars}<circle cx="${gx}" cy="${gy}" r="70" fill="url(#muSpCore)"/></g></g>`;
  let tw = ''; for(let i = 0; i < 9; i++){ const [px, py] = pt(W, H, 0), x = px.toFixed(1), y = py.toFixed(1), r = 1.1 + R() * .6, c = cols[(R() * 4) | 0];
    tw += `<g class="mu-sp-tw" style="animation-delay:${(-R() * 5).toFixed(2)}s;animation-duration:${(4 + R() * 3).toFixed(2)}s"><path d="M${x} ${(y - r * 3.2).toFixed(1)}L${(+x + r * .5).toFixed(1)} ${y}L${x} ${(+y + r * 3.2).toFixed(1)}L${(x - r * .5).toFixed(1)} ${y}ZM${(x - r * 3.2).toFixed(1)} ${y}L${x} ${(y - r * .5).toFixed(1)}L${(+x + r * 3.2).toFixed(1)} ${y}L${x} ${(+y + r * .5).toFixed(1)}Z" fill="${c}" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="#fff"/></g>`; }
  return `<div class="mu-space">
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
      <radialGradient id="muSpHalo"><stop offset="0" stop-color="#8a7ae0" stop-opacity=".22"/><stop offset=".45" stop-color="#5a4ab0" stop-opacity=".09"/><stop offset="1" stop-color="#2a2060" stop-opacity="0"/></radialGradient>
      <radialGradient id="muSpCore"><stop offset="0" stop-color="#fff2dc" stop-opacity=".38"/><stop offset=".35" stop-color="#d8b8ff" stop-opacity=".16"/><stop offset="1" stop-color="#8a6ae0" stop-opacity="0"/></radialGradient>
      <filter id="muSpBl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
      <radialGradient id="muSpBand"><stop offset="0" stop-color="#9a8ae0" stop-opacity=".09"/><stop offset=".6" stop-color="#6a7ad0" stop-opacity=".04"/><stop offset="1" stop-color="#6a7ad0" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="${W * .5}" cy="${H * .45}" rx="${W * .72}" ry="${H * .2}" transform="rotate(33 ${W * .5} ${H * .45})" fill="url(#muSpBand)"/>
      ${dots(230, W, H, .35, .8, .18, .5)}${gal}</svg>
    <svg class="mu-sp-drift" width="${W + 60}" height="${H + 20}" viewBox="0 0 ${W + 60} ${H + 20}">${dots(80, W + 60, H + 20, .7, 1.25, .35, .75, 24)}</svg>
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${tw}</svg></div>`;
}
function muOpenTree(spec, back){
  const L = muSpecs(); MU.spec = L.find(s => s.id === spec) ? spec : (MU.spec && L.find(s => s.id === MU.spec) ? MU.spec : L[0].id); MU.back = back || null;
  muSnd('open'); muMarkSeen();
  const sp = muSpecOf(MU.spec), lvl = muLvl(), xp = metaXp(), pr = muProg(xp, lvl);
  const w = muFrame('muTree', `
    ${back === 'lvl' ? `<button type="button" class="mu-dark mu-backb b-no" id="muBack">${muIco('back', 14)}<span>Player Level</span></button>` : back === 'hs' ? `<button type="button" class="mu-dark mu-backb b-no" id="muBack">${muIco('back', 14)}<span>Hero selection</span></button>` : ''}
    <h1 class="mu-h1">${muIco('tp', 26)}<span>Talents</span></h1>
    <div class="mu-pts"><button type="button" class="mu-dark b-no" id="muCopy">Copy to…</button><button type="button" class="mu-dark b-no" id="muTpl">Templates</button><div class="mu-pc" data-tip="Points: talent points spent in this subclass / points earned. Every subclass can use all of them."><em>Points</em><b>0</b><span>/ 0</span></div><button type="button" class="mu-dark b-no" id="muReset">Reset</button></div>
    <div class="mu-side">
      <div class="mu-cur">${muHead(sp, 48)}<div><strong>${muEsc(sp.name)}</strong><small>${muEsc(muClsName(sp.cls))}</small></div></div>
      <div class="mu-acc">${muBadge(lvl, 34)}<div><small>Player level</small><div class="mu-bar"><i style="--f:${pr.f}"></i></div><span>${muFmt(pr.cur)} / ${muFmt(pr.need)} XP</span></div></div>
      <div class="mu-ab"><h4>Active bonuses</h4><div class="mu-abl"></div></div>
    </div>
    ${muSpace()}
    <div class="mu-stage"><svg viewBox="0 0 ${MU_ST_W} ${MU_ST_H}">${muSvgTree()}</svg><div class="mu-hint"></div></div>`);
  { const b = w.querySelector('#muBack'); if(b) b.onclick = () => back === 'lvl' ? muOpenLevel() : muClose(); }
  muPaint(w);
  w.querySelector('#muCopy').onclick = () => muPop(w, 'copy'); w.querySelector('#muTpl').onclick = () => muPop(w, 'tpl');
  const rs = w.querySelector('#muReset'); let armed = 0;
  rs.onclick = () => { if(!metaAlloc(MU.spec).length) return;
    if(!armed){ armed = setTimeout(() => { armed = 0; rs.textContent = 'Reset'; rs.classList.remove('warn'); }, 2500); rs.textContent = 'Sure?'; rs.classList.add('warn'); return; }
    clearTimeout(armed); armed = 0; rs.textContent = 'Reset'; rs.classList.remove('warn');
    const was = metaAlloc(MU.spec).slice(); metaReset(MU.spec); muSnd('reset'); try { metaResendClaim(); } catch(e){}
    muPaint(w); was.forEach(id => { const g = w.querySelector(`.mu-n[data-id="${id}"]`); if(g){ g.classList.remove('unpop'); g.getBoundingClientRect(); g.classList.add('unpop'); setTimeout(() => g.classList.remove('unpop'), 320); } });
    muHint(w, 'All points of this subclass are free again.'); };
  w.querySelector('.mu-stage svg').addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('.mu-n'); if(!g) return; const id = g.dataset.id, spec = MU.spec; if(id === 'start') return;
    const anim = (c, ms) => { g.classList.remove('pop', 'unpop', 'deny'); g.getBoundingClientRect(); g.classList.add(c); setTimeout(() => g.classList.remove(c), ms); };
    if(metaAlloc(spec).includes(id)){
      if(metaDrop(spec, id)){ anim('unpop', 320); muSnd('drop'); muPaint(w); muHint(w, ''); try { metaResendClaim(); } catch(x){} return; }
      anim('deny', 380); muSnd('deny');
      META_TREE[id].adj.filter(m => m !== 'start' && metaAlloc(spec).includes(m) && muDepends(spec, id, m)).forEach(m => { const q = w.querySelector(`.mu-n[data-id="${m}"]`); if(q){ q.classList.remove('blk'); q.getBoundingClientRect(); q.classList.add('blk'); setTimeout(() => q.classList.remove('blk'), 950); } });
      muHint(w, 'Other talents depend on this one. <b>Remove the outer ones first.</b>', true); return; }
    if(metaTake(spec, id)){ anim('pop', 560); muSnd('take'); muPaint(w); muHint(w, ''); try { metaResendClaim(); } catch(x){} return; }
    anim('deny', 380); muSnd('deny');
    if(!metaReachable(spec, id)) muHint(w, 'Locked. <b>Take a talent next to it first.</b>', true);
    else muHint(w, `Not enough points: this talent costs <b>${META_TREE[id].cost}</b>, ${Math.max(0, metaFree(spec))} free.`, true);
  });
}


/* ---------- Komfort: Baum kopieren / Vorlagen (Fenster im Talentfenster) ---------- */
function muAreaTxt(ids){ const P = metaAreaPts(ids), AB = {Vitality:'Vit', Strength:'Str', Fortune:'For', Artifice:'Art', Support:'Sup'}, L = Object.keys(P).filter(k => P[k]).map(k => `<b style="color:${MU_AREA_COL[k] || '#cbbfdc'}">${AB[k] || k} ${P[k]}</b>`); return L.length ? L.join(' ') : '<b>empty</b>'; }
function muPop(w, mode){
  const old = w.querySelector('.mu-pop'); if(old){ const same = old.dataset.mode === mode; old.remove(); if(same) return; }
  const spec = MU.spec, pop = document.createElement('div'); pop.className = 'mu-pop'; pop.dataset.mode = mode; w.querySelector('.mu-box').appendChild(pop);
  pop.addEventListener('pointerdown', e => e.stopPropagation());
  let armed = 0, undo = null; const arm = (btn, txt, fn) => { if(btn._arm){ clearTimeout(btn._arm); btn._arm = 0; fn(); return; } const o = btn.textContent; btn.textContent = txt; btn.classList.add('warn'); btn._arm = setTimeout(() => { btn._arm = 0; btn.textContent = o; btn.classList.remove('warn'); }, 2600); };
  const repaint = () => { muPaint(w); try { metaResendClaim(); } catch(e){} };
  if(mode === 'copy'){
    const L = muSpecs().filter(s => s.id !== spec), by = {}; L.forEach(s => (by[s.cls] = by[s.cls] || []).push(s)); const sel = new Set();
    const src = metaAlloc(spec);
    pop.innerHTML = `<h2>Copy to…</h2><p>Copies the ${src.length} talents of this tree (${metaSpent(spec)} points, class talents too) to the chosen subclasses. Their old setup is replaced.</p>
      <div class="mu-ca"><button type="button" class="mu-cc all b-no" data-all="1">Select all</button></div><div class="mu-cg">${Object.keys(by).map(c => `<div class="mu-cr"><em>${muEsc(muClsName(c))}</em>${by[c].map(s => { const u = metaSpent(s.id); return `<button type="button" class="mu-cc b-no" data-sp="${s.id}" title="${muEsc(s.name)}"><span>${muEsc(s.name)}</span>${u ? `<b>${u}</b>` : ''}</button>`; }).join('')}</div>`).join('')}</div>
      <div class="mu-pr"><span></span><button type="button" class="mu-dark b-no" id="muPopUndo" style="display:none">Undo</button><button type="button" class="mu-dark b-no" id="muPopGo" disabled>Copy</button><button type="button" class="mu-dark b-no" id="muPopX">Close</button></div>`;
    const go = pop.querySelector('#muPopGo'), msg = pop.querySelector('.mu-pr span'), un = pop.querySelector('#muPopUndo');
    const upd = () => { pop.querySelectorAll('.mu-cc[data-sp]').forEach(b => b.classList.toggle('on', sel.has(b.dataset.sp))); { const al = pop.querySelector('.mu-cc.all'); al.classList.toggle('on', sel.size === L.length); al.textContent = sel.size === L.length ? 'Clear all' : 'Select all'; }
      go.disabled = !sel.size || !src.length; go.textContent = 'Copy'; go.classList.remove('warn'); clearTimeout(go._arm); go._arm = 0; msg.className = ''; msg.textContent = !src.length ? 'This tree is empty.' : sel.size ? `${sel.size} selected` : ''; if(!src.length) msg.className = 'warn'; };
    pop.addEventListener('click', e => { const b = e.target.closest('.mu-cc'); if(!b) return; if(b.dataset.all){ if(sel.size === L.length) sel.clear(); else L.forEach(s => sel.add(s.id)); } else if(sel.has(b.dataset.sp)) sel.delete(b.dataset.sp); else sel.add(b.dataset.sp); un.style.display = 'none'; upd(); });
    go.onclick = () => { const t = [...sel], over = t.filter(i => metaAlloc(i).length && !metaSame(metaAlloc(i), src)).length;
      const run = () => { const r = metaCopyTree(spec, t); undo = r.undo; muSnd('take'); repaint(); pop.querySelectorAll('.mu-cc[data-sp]').forEach(b => { const u = metaSpent(b.dataset.sp), x = b.querySelector('b'); if(x) x.remove(); if(u) b.insertAdjacentHTML('beforeend', `<b>${u}</b>`); });
        sel.clear(); upd(); msg.textContent = `Copied to ${r.n} subclass${r.n === 1 ? '' : 'es'}.`; un.style.display = r.n ? '' : 'none'; };
      if(over) arm(go, `Overwrite ${over}?`, run); else run(); };
    un.onclick = () => { metaUndoCopy(undo); undo = null; muSnd('reset'); repaint(); un.style.display = 'none'; pop.querySelectorAll('.mu-cc[data-sp]').forEach(b => { const u = metaSpent(b.dataset.sp), x = b.querySelector('b'); if(x) x.remove(); if(u) b.insertAdjacentHTML('beforeend', `<b>${u}</b>`); }); msg.className = ''; msg.textContent = 'Copy undone.'; };
    upd();
  } else {
    const draw = () => { const T = metaTpl(spec), cur = metaAlloc(spec);
      pop.innerHTML = `<h2>Templates</h2><p>Three saved setups for this subclass. Load replaces the current talents.</p>${T.map((e, i) => `<div class="mu-sl" data-i="${i}"><i>${i + 1}</i><div><input type="text" maxlength="14" placeholder="Name (optional)" value="${muEsc(e ? e.name : '')}"><small>${e ? `${metaCost(e.ids)} points: ${muAreaTxt(e.ids)}` : 'Empty'}</small></div><button type="button" class="mu-dark b-no" data-a="save"${cur.length ? '' : ' disabled'}>Save</button><button type="button" class="mu-dark b-no" data-a="load"${e ? '' : ' disabled'}>Load</button></div>`).join('')}
        <div class="mu-pr"><span></span><button type="button" class="mu-dark b-no" id="muPopX">Close</button></div>`; };
    draw(); const msg = () => pop.querySelector('.mu-pr span');
    pop.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if(!b) return; const row = b.closest('.mu-sl'), i = +row.dataset.i, T = metaTpl(spec), cur = metaAlloc(spec);
      if(b.dataset.a === 'save'){ const run = () => { metaTplSave(spec, i, row.querySelector('input').value.trim()); muSnd('take'); draw(); msg().textContent = `Saved to slot ${i + 1}.`; };
        if(T[i] && !metaSame(T[i].ids, cur)) arm(b, 'Replace?', run); else run(); }
      else { const run = () => { if(metaTplLoad(spec, i)){ muSnd('take'); repaint(); draw(); msg().textContent = `Loaded slot ${i + 1}.`; } else { draw(); msg().className = 'warn'; msg().textContent = 'Not enough points for this setup.'; } };
        if(cur.length && !metaSame(T[i].ids, cur)) arm(b, 'Replace?', run); else run(); } });
    pop.addEventListener('keydown', e => e.stopPropagation());
  }
  pop.addEventListener('click', e => { if(e.target.id === 'muPopX') pop.remove(); });
}
/* ---------- Spielerlevel-Fenster mit Subklassenwahl ---------- */
const MU_MEDAL = `<svg viewBox="0 0 20 20" width="22" height="22">${muS('M6 1.6H9.4L10 6.4L7.8 7.6Z', '#c84a5a', 1)}${muS('M14 1.6H10.6L10 6.4L12.2 7.6Z', '#4a6ac8', 1)}${muS('M10 6.2A5.6 5.6 0 1 1 9.99 6.2Z', '#e8b83a')}<circle cx="10" cy="11.8" r="3.2" fill="none" stroke="#a87a1a" stroke-width="1.1"/></svg>`;
function muOpenLevel(){
  const first = !document.getElementById('muLvl') && !document.getElementById('muTree'); if(first) muSnd('open');
  muMarkSeen();
  const lvl = muLvl(), xp = metaXp(), pr = muProg(xp, lvl), pts = metaPoints(), max = META_MAX_PTS, runs = metaLoad().runs | 0, ax = Array.isArray(META_ACH_XP) ? META_ACH_XP.slice(1, 4) : [1, 2, 3].map(k => META_ACH_XP * k);
  const ptsTxt = pts >= max ? 'All talent points earned.' : `Next talent point at level ${lvl + 1}.`;
  const L = muSpecs(), by = {}; L.forEach(s => (by[s.cls] = by[s.cls] || []).push(s));
  const tile = s => { const u = metaSpent(s.id); return `<button type="button" class="mu-t b-no${u ? ' some' : ''}" data-sp="${s.id}">${muHead(s, 42)}<div><strong>${muEsc(s.name)}</strong><small><b>${u}</b> / ${pts} points spent</small></div></button>`; };
  const w = muFrame('muLvl', `
    <h1 class="mu-h1">${muIco('tp', 24)}<span>Player Level</span></h1>
    <div class="mu-l">
      <div class="mu-lt">${muBadge(lvl, 70)}<div><small class="cap">Player level</small><strong>Level ${lvl}</strong><div class="mu-bar" style="--h:11px"><i style="--f:${pr.f}"></i></div>
        <div class="mu-lx"><span>${muFmt(pr.cur)} / ${muFmt(pr.need)} XP</span><span>${muFmt(pr.need - pr.cur)} XP to level ${lvl + 1}</span></div></div></div>
      <div class="mu-lp">${muIco('tp', 30)}<div><b>${pts} / ${max}<span>talent points</span></b><em>${ptsTxt} Every subclass can spend all of them.</em>${muStones(pts)}</div></div>
      <h3>How to earn XP</h3>
      <div class="mu-src">
        <div>${muIco('chest', 22)}<span><b>Runs:</b> every run gives XP from its score. A defeat gives half.${runs ? ` Runs so far: <b>${runs}</b>.` : ''}</span></div>
        <div>${muIco('axe', 22)}<span><b>Hard, Nightmare and modifiers</b> raise the score and with it the XP.</span></div>
        <div>${MU_MEDAL}<span><b>Achievements:</b> most give XP once, from ${ax[0]} up to ${Math.max(ax[2], ...Object.values(META_ACH_CXP))}.</span></div>
      </div>
      <button type="button" class="mu-dark mu-close b-no" id="muLvlClose">Close</button>
    </div>
    <div class="mu-r"><div class="mu-rh"><h3>Talent trees</h3><span>Choose a subclass to set up its talents.</span></div>
      <div class="mu-grid">${Object.keys(by).map(c => `<div class="mu-row"><span>${muEsc(muClsName(c))}</span>${by[c].map(tile).join('')}</div>`).join('')}</div></div>`);
  w.querySelector('#muLvlClose').onclick = () => muClose();
  w.querySelector('.mu-grid').addEventListener('click', e => { const t = e.target.closest('.mu-t'); if(t) muOpenTree(t.dataset.sp, 'lvl'); });
  muFitNames(w);
}
/* lange Subklassennamen (z. B. "Street Fighter at Night") passen immer in 2 Zeilen: Schrift nur so weit wie noetig verkleinern */
function muFitNames(w){ w.querySelectorAll('.mu-t strong').forEach(s => { let fs = 13.5; while(fs > 10.5 && (s.scrollHeight > 32 || s.scrollWidth > s.clientWidth + 1)){ fs -= .5; s.style.fontSize = fs + 'px'; } }); }

/* ---------- Player-Karte im Hauptmenue: Level, XP-Balken, Marker fuer neue Punkte; Klick -> Spielerlevel ---------- */
function muMark(el){ if(!el) return; const n = muNewPts() > 0, m = el.querySelector(':scope > .mu-new'); if(n && !m) el.insertAdjacentHTML('beforeend', '<i class="mu-new"></i>'); else if(!n && m) m.remove(); }
function muTitle(){
  try { const bd = document.getElementById('mm2Badge'); if(!bd) return;
    const lab = bd.querySelector('.mm2-nm small'), nm = bd.querySelector('.mm2-nm');
    try { lab.querySelector('.mu-plv')?.remove(); nm.querySelector(':scope > .mu-pbar')?.remove(); bd.querySelector(':scope > .mu-new')?.remove(); } catch(e){}   // alte Lage (im Namen) aufraeumen
    let box = bd.querySelector('.mu-pbox');
    if(!box){ box = document.createElement('button'); box.type = 'button'; box.className = 'mu-pbox b-no';
      box.innerHTML = `<span class="mu-plv">Lv<b>0</b></span><span class="mu-ptl">${muIco('tp', 14)}Talents</span><div class="mu-pbar mu-bar"><i></i></div>`;
      box.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); muOpenLevel(); }); bd.appendChild(box); }
    const lvl = muLvl(), pr = muProg(metaXp(), lvl); box.querySelector('.mu-plv b').textContent = lvl; box.querySelector('.mu-pbar i').style.setProperty('--f', pr.f);
    const pts = metaPoints(), fr = muNewPts();
    box.dataset.tip = `Player level ${lvl}: ${muFmt(pr.cur)} / ${muFmt(pr.need)} XP.` + (fr > 0 ? ` New talent points to spend.` : '') + ` Click for talents and level rewards`;
    if(lab) delete lab.dataset.tip;
    muMark(box);
  } catch(e){ console.warn('meta_ui title', e); }
}
function muRefreshAll(){ try { muTitle(); muHsBtn(); const r = document.querySelector('.mu-rx.r'); if(r) r.classList.toggle('glow', muNewPts() > 0); } catch(e){} }
{ const _st = showTitle; showTitle = function(){ const r = _st.apply(this, arguments); muTitle(); return r; }; }
addEventListener('load', () => setTimeout(muTitle, 150)); setTimeout(muTitle, 0);
try { let _q = 0; new MutationObserver(() => { if(_q) return; _q = 1; requestAnimationFrame(() => { _q = 0; if(document.getElementById('mm2Badge') && !document.querySelector('#mm2Badge .mu-plv')) muTitle(); }); })
  .observe(document.getElementById('stage') || document.body, {childList:true, subtree:true}); } catch(e){}

/* ---------- Heldenwahl: Knopf "Talents" beim angezeigten Helden (nur lokal, aendert den Lobby-Zustand nicht; Koop-Gast sendet seine Claims neu) ---------- */
function muHsBtn(){
  try { if(typeof HSEL === 'undefined' || !HSEL.view) return; const act = document.querySelector('#heroSelect .hs-dhead .hs-act'); if(!act) return;
    const spec = HSEL.view[1]; let b = act.querySelector('.mu-hsbtn');
    if(!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'mu-hsbtn b-no'; b.innerHTML = `${muIco('tp', 15)}<span>Talents</span><b></b>`;
      b.addEventListener('click', ev => { ev.stopPropagation(); muOpenTree(b.dataset.sp, 'hs'); }); act.appendChild(b); }
    const used = metaSpent(spec), pts = metaPoints(); b.dataset.sp = spec; b.querySelector('b').textContent = `${used}/${pts}`;
    b.dataset.tip = pts ? `Talents of this subclass: ${used} of ${pts} points spent` : 'Talents: earn XP to get talent points';
    muMark(b);
  } catch(e){}
}
{ const _dh = drawHeroSelect; drawHeroSelect = function(){ const r = _dh.apply(this, arguments); muHsBtn(); return r; }; }

/* ---------- Start/Ready mit unverteilten Talentpunkten (Nutzer 20.12.): Hinweisfenster, nur fuer die eigenen Helden des lokalen Spielers.
   Der urspruengliche onGo (Start bzw. Ready, Koop-Sync unveraendert) laeuft erst nach "Start/Ready anyway". */
function muFreeOwn(ctx){
  try { if(window.TUTG && TUTG.on) return []; const t = ctx.team || {}, L = [];
    for(const k of teamKeys()) if(t[k] && t[k].owner === ctx.me){ const f = metaFree(t[k].spec); if(f > 0) L.push({cls:k, spec:t[k].spec, free:f, name:(muSpecOf(t[k].spec) || {}).name || t[k].spec}); }
    return L; } catch(e){ return []; }
}
function muReadyPop(ctx, L, go){
  const el = heroSelectEl(); let pop = el.querySelector('#muReady'); if(pop) pop.remove();
  const solo = ctx.mode === 'solo', pts = n => `${n} talent point${n === 1 ? '' : 's'}`;
  const txt = L.length === 1 ? `The ${muEsc(L[0].name)} has <b>${pts(L[0].free)}</b> left to spend.` : `${L.map(x => `The ${muEsc(x.name)} has <b>${pts(x.free)}</b>`).join(',<br>')} left to spend.`;
  pop = document.createElement('div'); pop.id = 'muReady';
  pop.innerHTML = `<div class="panel mu-rp"><h2>${muIco('tp', 24)}<span>Unspent talent points</span></h2><div class="mu-rph">${L.map(x => { const sp = muSpecOf(x.spec); return sp ? muHead(sp, 46) : ''; }).join('')}</div><p>${txt}</p>
    <div class="mrow"><button class="mbtn b-pri" id="muRpOpen">Open talents</button><button class="mbtn b-sec" id="muRpGo">${solo ? 'Start anyway' : 'Ready anyway'}</button></div></div>`;
  el.appendChild(pop); muSnd('open');
  const close = () => { pop.remove(); document.removeEventListener('keydown', key, true); };
  const key = ev => { if(ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); close(); } }; document.addEventListener('keydown', key, true);
  pop.querySelector('#muRpOpen').onclick = ev => { ev.stopPropagation(); close(); muOpenTree(L[0].spec, 'hs'); };
  pop.querySelector('#muRpGo').onclick = ev => { ev.stopPropagation(); close(); go(); };
  pop.addEventListener('click', ev => { ev.stopPropagation(); if(ev.target === pop) close(); });
}
{ const _shs = showHeroSelect; showHeroSelect = function(ctx){
  if(ctx && ctx.onGo && !ctx._muGo){ const og = ctx.onGo; ctx._muGo = 1; ctx.onGo = function(){ const a = arguments, self = this;
    const unready = ctx.mode !== 'solo' && ctx.ready && ctx.ready[ctx.me];   // Ready wieder zuruecknehmen: kein Hinweis
    const L = unready ? [] : muFreeOwn(ctx); if(L.length){ muReadyPop(ctx, L, () => og.apply(self, a)); return; }
    return og.apply(this, arguments); }; }
  return _shs.apply(this, arguments); }; }
(function(){ try { const st = document.createElement('style'); st.textContent = `
#muReady{position:absolute;inset:0;z-index:80;display:grid;place-items:center;background:rgba(5,3,8,.72)}
#muReady .mu-rp{width:440px;max-width:86vw;padding:20px 26px 18px;text-align:center;box-sizing:border-box}
#muReady h2{margin:0 0 10px;display:flex;align-items:center;justify-content:center;gap:8px;font:400 22px Cinzel,serif;color:#f3cd78;letter-spacing:.5px}
#muReady .mu-rph{display:flex;justify-content:center;gap:8px;margin:0 0 10px}
#muReady .mu-rph .mu-hd{border-color:#c89a46}
#muReady p{margin:0 0 16px;font:500 14px/1.45 Inter,sans-serif;color:#e0d4ec}
#muReady p b{color:#ffd870}
#muReady .mrow{display:flex;justify-content:center;gap:12px}
`; document.head.appendChild(st); } catch(e){} })();

/* ---------- Run-Ende: Level-Abzeichen + XP-Balken (links), Talentpunkte (rechts), Animation nach dem Score-Aufbau ---------- */
function muRunEnd(won, instant){
  const host = document.getElementById('rcp'); if(!host || host.querySelector('.mu-rx')) return;
  const lvlNow = muLvl(), xpNow = metaXp(), max = META_MAX_PTS;
  let G = META.lastGain; if(!G || G.xpAfter !== xpNow) G = {xpBefore:xpNow, xpAfter:xpNow, lvlBefore:lvlNow, lvlAfter:lvlNow, gained:0, parts:[], ptsBefore:Math.min(max, lvlNow), ptsAfter:Math.min(max, lvlNow)};
  const WHY = {run:'Run score', defeat:'Defeat, halved', achievements:'Achievements'};
  const nxL = G.lvlAfter + 1, nxR = typeof cosmNextTxt === 'function' ? cosmNextTxt(nxL) : nxL <= max ? '+1 talent point' : 'no more points, level only';
  const tip = (G.parts && G.parts.length ? G.parts.map(p => `${WHY[p.why] || p.why}: ${p.n < 0 ? '−' : '+'}${muFmt(Math.abs(p.n))} XP`).join('<br>') : 'No XP this run.') + `<br><span style="color:#ffd870">Next:</span> level ${nxL}, ${muEsc(nxR)}` + (typeof cosmGained === 'function' ? cosmGained(G.lvlBefore, G.lvlAfter) : '');
  const L = document.createElement('div'); L.className = 'mu-rx l'; L.dataset.tip = 'XP'; L.dataset.tiph = encodeURIComponent(`<b>Player XP</b><div>${tip}</div>`);
  L.innerHTML = `${muBadge(G.lvlBefore, 38)}<div><small>Player XP<em>+0 XP</em></small><div class="mu-bar"><i style="--f:${muProg(G.xpBefore, G.lvlBefore).f}"></i><em></em></div><span class="mu-rxn"></span><span class="mu-rxx"></span></div>`;
  const R = document.createElement('div'); R.className = 'mu-rx r'; R.dataset.tip = 'Open the talent tree';
  R.innerHTML = `<i class="mu-rg"></i><div><small><span>${muIco('tp', 12)}Talent points</span><em>${G.ptsBefore} / ${max}</em></small>${muStones(G.ptsBefore)}</div>`;
  R.onclick = ev => { ev.stopPropagation(); let sp = null; try { const H = heroList(), me = S.mode === 'guest' ? H.find(h => h.owner === NET.me) : H[0]; sp = (me || H[0]).spec; } catch(e){} muOpenTree(sp); };
  const bt = host.querySelector('.rc-btns');   // Kaesten sitzen in der Knopfleiste (links/rechts der Knoepfe), nichts liegt mehr ueber den Highlights
  if(bt){ const mid = document.createElement('div'); mid.className = 'mu-rxm'; while(bt.firstChild) mid.appendChild(bt.firstChild); bt.append(L, mid, R); bt.classList.add('has-rx'); } else { host.appendChild(L); host.appendChild(R); }
  const em = L.querySelector('small em'), bar = L.querySelector('.mu-bar > i'), shine = L.querySelector('.mu-bar > em'), nx = L.querySelector('.mu-rxn'), nxx = L.querySelector('.mu-rxx'), bdg = L.querySelector('.mu-bdg');
  const ptsEm = R.querySelector('small em'), stones = R.querySelectorAll('.mu-stones i');
  const setNx = (xp, lvl) => { const p = muProg(xp, lvl); nx.textContent = `${muFmt(p.cur)} / ${muFmt(p.need)} XP`; nxx.innerHTML = `Next: <b>Level ${lvl + 1}</b>, ${typeof cosmNextTxt === 'function' ? muEsc(cosmNextTxt(lvl + 1)) : lvl + 1 <= max ? '+1 talent point' : '+1 level'}`; return p; };
  setNx(G.xpBefore, G.lvlBefore);
  const final = () => { bar.style.setProperty('--f', muProg(G.xpAfter, G.lvlAfter).f); muBn(bdg, G.lvlAfter); em.textContent = `+${muFmt(G.gained)} XP`; setNx(G.xpAfter, G.lvlAfter);
    ptsEm.textContent = `${G.ptsAfter} / ${max}`; stones.forEach((s, i) => s.classList.toggle('on', i < G.ptsAfter)); R.classList.toggle('glow', muNewPts() > 0); L.dataset.done = '1'; };
  const show = () => { L.classList.add('on'); R.classList.add('on'); };
  if(instant || !(G.gained > 0)){ final(); show(); return; }
  /* Segmente je Level; gesamt 1,5-2,4 s, ease-out ueber die ganze Strecke; Klick/Taste springt ans Ende */
  const segs = []; for(let l = G.lvlBefore; l <= G.lvlAfter; l++) segs.push({l, b:l < G.lvlAfter ? metaXpForLevel(l + 1) : G.xpAfter});
  const DUR = Math.min(2400, 1500 + (G.lvlAfter - G.lvlBefore) * 300), total = G.xpAfter - G.xpBefore, ease = k => 1 - Math.pow(1 - k, 2.4);
  let t0 = 0, raf = 0, cur = 0, done = false, lastTick = 0;
  const levelUp = nl => {
    const sp = bdg.querySelector('.mu-bn span');
    sp.animate([{transform:'rotateX(0)', opacity:1}, {transform:'rotateX(90deg)', opacity:0}], {duration:170, easing:'ease-in'}).onfinish = () => { muBn(bdg, nl);
      bdg.querySelector('.mu-bn span').animate([{transform:'rotateX(-90deg) scale(1.2)', opacity:0}, {transform:'rotateX(0) scale(1.12)', opacity:1, offset:.6}, {transform:'none', opacity:1}], {duration:380, easing:'cubic-bezier(.2,.8,.3,1)'}); };
    bdg.querySelector('.mu-ring').animate([{opacity:.9, transform:'scale(.55)'}, {opacity:0, transform:'scale(1.15)'}], {duration:620, easing:'ease-out'});
    bdg.animate([{transform:'scale(1)'}, {transform:'scale(1.14)', offset:.35}, {transform:'scale(1)'}], {duration:520, easing:'cubic-bezier(.2,.8,.3,1)'});
    shine.animate([{opacity:0, transform:'translateX(-100%)'}, {opacity:1, transform:'translateX(0)', offset:.5}, {opacity:0, transform:'translateX(100%)'}], {duration:520, easing:'ease-out'});
    muSnd('lvl');
    if(nl <= max){ const s = stones[nl - 1]; setTimeout(() => { if(done || !s) return; s.classList.add('on', 'nw'); setTimeout(() => s.classList.remove('nw'), 750); ptsEm.textContent = `${nl} / ${max}`;
      ptsEm.animate([{transform:'scale(1.3)'}, {transform:'scale(1)'}], {duration:320, easing:'cubic-bezier(.2,.8,.3,1)'}); muSnd('pt'); R.classList.add('glow'); }, 260); }
  };
  const step = now => {
    if(!L.isConnected || done) return; if(!t0) t0 = now; const k = Math.min(1, (now - t0) / DUR), xp = G.xpBefore + total * ease(k);
    while(cur < segs.length - 1 && xp >= segs[cur].b){ cur++; levelUp(segs[cur].l); }
    bar.style.setProperty('--f', muProg(xp, segs[cur].l).f); setNx(Math.floor(xp), segs[cur].l); em.textContent = `+${muFmt(xp - G.xpBefore)} XP`;
    if(now - lastTick > 95 && k < .95){ lastTick = now; muSnd('tick'); }
    if(k < 1) raf = requestAnimationFrame(step); else finish(true);
  };
  const finish = soft => { if(done) return; done = true; cancelAnimationFrame(raf); final(); removeEventListener('keydown', onKey, true); host.removeEventListener('pointerdown', onPtr, true);
    if(soft) em.animate([{transform:'scale(1.25)'}, {transform:'scale(1)'}], {duration:300}); };
  const onKey = e => { if(e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') finish(); };
  const onPtr = () => finish();
  /* Start erst, wenn der Score-Aufbau (fxtiers) geschlossen ist */
  const wait = () => { if(!host.isConnected) return; if(host.querySelector('.fxs')){ MU.rsT = setTimeout(wait, 150); return; }
    show(); setTimeout(() => { if(!host.isConnected || done) return; raf = requestAnimationFrame(step); host.addEventListener('pointerdown', onPtr, true); addEventListener('keydown', onKey, true); }, 420); };
  clearTimeout(MU.rsT); MU.rsT = setTimeout(wait, 600);
}
{ const _rs = recapShow; recapShow = function(won, instant){ const r = _rs.apply(this, arguments); try { muRunEnd(won, instant); } catch(e){ console.warn('meta_ui recap', e); } return r; }; }
