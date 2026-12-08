/* ===== CITADEL (06.12.) Phase 3: Elites The Grand Marionettist, Gearwork Twins, The Great Clock =====
   Entwurf: tools/biome_citadel.md 4.2 bis 4.4 (Rev. 3). Figuren: c30/eart/elite/citadel.js (Zustaende ueber ev2/c30/enemyart.js eaState).
   Zustand liegt in e.elv (cyc, h, hits, snap, recal ...) und in e.status (Spiegelung fuer Symbole), alles ueber rng()/Aktionen -> Koop-deterministisch.
   Gemeinsam mit citadel_boss.js: p3Sfx (Klaenge), p3Die (Todes-Animation), Statussymbole. Angriffs-Animationen: citadel_p3atk.js (nach eliteatk.js). */
const P3 = (() => {
const NH = () => Math.max(1, (S.party || []).length), MVX = 1.45, O = '#1c1014';
const sc = (e, base, single) => Math.max(1, Math.round(base * ((e && e.mult) || 1) * MVX * (single ? (PARTY_DMG[NH()] || 1) : 1)));
const EV = e => e.elv || (e.elv = {});
const GC_HMAX = 4, GC_H0 = () => hardOn() ? 3 : 4;   // 08.12. Nutzer: Uhr startet bei 4 Stunden (Hart 3), -1 pro Zug, X Treffer in einer Runde +1 (max 4)
const gfx = () => { try { return !PREVIEW && !gxOff(); } catch(x){ return false; } };
const sleepP = ms => sleep(ms);

/* ---------- Klaenge ---------- */
function p3Sfx(kind){
  const A = citAud(); if(!A) return; const c = A.ctx, t = c.currentTime + .01, out = A.g.sfx;
  const noise = (dur, type, f, q, pk, a, dec, at = 0) => { const n = citNoise(c, t + at, dur), x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q || 1; const g = citEnv(c, t + at, a, pk, dec); n.connect(x); x.connect(g); g.connect(out); };
  const tone = (f, dur, type, pk, at = 0, f2) => { const os = c.createOscillator(); os.type = type; os.frequency.setValueAtTime(f, t + at); if(f2) os.frequency.exponentialRampToValueAtTime(f2, t + at + dur); const g = citEnv(c, t + at, .003, pk, dur); os.connect(g); g.connect(out); os.start(t + at); os.stop(t + at + dur + .1); };
  switch(kind){
    case 'pluck': tone(98, .5, 'triangle', .26, 0, 90); tone(196, .35, 'triangle', .1, .01); noise(.05, 'bandpass', 1800, 3, .1, .001, .05, .02); break;      // gezupfte tiefe Saite + Holzklacken
    case 'strings': tone(110, .45, 'triangle', .22, 0, 100); tone(147, .4, 'triangle', .13, .06, 140); tone(220, .3, 'triangle', .08, .12); noise(.04, 'bandpass', 1500, 3, .1, .001, .04, .03); break;
    case 'snap': noise(.12, 'highpass', 4200, 1, .22, .001, .1); tone(880, .12, 'triangle', .12, 0, 300); tone(70, .25, 'sine', .2, .02, 45); break;                    // Faden reisst
    case 'curtain': noise(.7, 'bandpass', 700, .8, .12, .05, .6); tone(150, .5, 'sawtooth', .07, 0, 90); tone(76, .6, 'sine', .22, .1, 50); break;                    // Vorhang faellt
    case 'clank': noise(.18, 'bandpass', 2400, 4, .22, .001, .16); tone(310, .3, 'square', .06, 0, 240); tone(620, .25, 'triangle', .05, .01); break;                  // Metall auf Metall
    case 'twin': tone(520, .22, 'triangle', .1, 0, 440); tone(520, .22, 'triangle', .1, .12, 440); noise(.05, 'highpass', 5000, 1, .09, .001, .05); break;             // Tick-Tock
    case 'desync': tone(300, .4, 'sawtooth', .09, 0, 120); noise(.3, 'bandpass', 1200, 2, .15, .01, .28, .05); tone(90, .35, 'sine', .2, .1, 40); break;                // Ausfall, Getriebe stockt
    case 'ratchet': for(let i = 0; i < 4; i++){ tone(1500 - i * 80, .025, 'square', .06, i * .045); noise(.03, 'highpass', 5000, 1, .08, .001, .03, i * .045); } break;   // Zeiger zurueckdrehen
    case 'toll': for(const [f, a] of [[196, 1], [392, .55], [588, .3], [790, .2]]) tone(f, 2.4, 'sine', .22 * a); tone(60, .6, 'sine', .3, 0, 40); noise(.3, 'bandpass', 900, 1.5, .18, .002, .25); break;   // Mitternachtsschlag
    case 'chime': tone(523, 1.1, 'sine', .1); tone(1046, .8, 'sine', .04); noise(.2, 'bandpass', 2000, 3, .06, .002, .18); break;
    case 'klonk': tone(110, .35, 'square', .18, 0, 70); noise(.15, 'lowpass', 500, 1, .25, .001, .14); break;
    case 'boom': tone(80, .6, 'sine', .4, 0, 30); noise(.7, 'lowpass', 900, .7, .35, .003, .65); noise(.4, 'bandpass', 2500, 1, .15, .004, .35, .05); break;
    case 'alarm': tone(660, .22, 'square', .1, 0, 520); tone(660, .22, 'square', .1, .26, 520); break;
    case 'weld': noise(.5, 'highpass', 3500, 1, .16, .01, .45); tone(220, .4, 'sawtooth', .05, 0, 330); break;
    case 'saw': noise(.45, 'bandpass', 2200, 2.5, .2, .01, .4); tone(180, .4, 'sawtooth', .08, 0, 520); break;
    case 'cannon': tone(95, .35, 'sine', .35, 0, 38); noise(.35, 'bandpass', 700, 1, .3, .001, .3); noise(.12, 'highpass', 3500, 1, .15, .001, .1, .02); break;
    case 'grab': noise(.1, 'bandpass', 1800, 3, .2, .001, .09); tone(240, .25, 'square', .08, .05, 160); noise(.14, 'bandpass', 900, 2, .18, .001, .12, .12); break;
    case 'patch': noise(.3, 'bandpass', 3000, 2, .1, .02, .28); tone(660, .15, 'triangle', .07, .05); tone(990, .2, 'triangle', .06, .15); break;
    case 'hiss': noise(.6, 'highpass', 3000, .8, .14, .05, .55); break;
    case 'dome': tone(1200, .5, 'sine', .08, 0, 380); tone(1800, .4, 'sine', .05, .02, 600); noise(.35, 'highpass', 4500, 1, .12, .001, .3); break;
    case 'cool': noise(.5, 'highpass', 5200, 1, .1, .02, .45); tone(1320, .5, 'sine', .06, 0, 880); tone(1760, .4, 'sine', .04, .06, 1100); break;
    case 'rebuild': for(let i = 0; i < 5; i++){ noise(.06, 'bandpass', 2400, 4, .16, .001, .05, i * .09); tone(420 + i * 60, .08, 'square', .05, i * .09); } tone(880, .3, 'triangle', .09, .5); break;
    case 'laugh': for(let i = 0; i < 5; i++) tone(520 + (i % 2) * 90, .09, 'sawtooth', .07, i * .11, 380); break;
    case 'dieMr': tone(180, .6, 'sine', .22, 0, 60); for(let i = 0; i < 6; i++){ noise(.05, 'bandpass', 1400 + i * 120, 3, .12, .001, .05, .1 + i * .09); tone(260 - i * 20, .1, 'triangle', .05, .1 + i * .09); } noise(.4, 'bandpass', 600, 1, .1, .1, .35, .55); break;
    case 'dieTw': tone(520, .4, 'triangle', .1, 0, 180); for(let i = 0; i < 5; i++) noise(.04, 'highpass', 4500, 1, .1, .001, .04, .15 + i * .1); tone(70, .5, 'sine', .25, .05, 38); break;
    case 'dieClock': for(const [f, a] of [[196, 1], [294, .6], [392, .45]]) tone(f, 1.8, 'sine', .22 * a, 0, f * .96); noise(.5, 'bandpass', 1500, 1.4, .22, .002, .45); for(let i = 0; i < 4; i++) noise(.05, 'highpass', 4000, 1, .1, .001, .05, .3 + i * .14); break;
    case 'dieBoss': tone(70, 1, 'sine', .45, 0, 28); noise(1.1, 'lowpass', 1000, .7, .4, .003, 1); for(let i = 0; i < 7; i++){ noise(.2, 'bandpass', 900 + i * 200, 1, .2, .002, .18, .25 + i * .22); tone(110 - i * 8, .3, 'sine', .15, .25 + i * .22, 40); } for(let i = 0; i < 6; i++) tone(300 + i * 150, .15, 'triangle', .05, 1.2 + i * .1); break;
  }
}

/* ---------- Symbole (16x18, viewBox 40x46) ---------- */
const ico = b => `<svg width="16" height="18" viewBox="0 0 40 46">${b}</svg>`;
const G = (x, y, r, n, th, fill, hub = O) => `<path d="${citGearPath(r, n, th)}" transform="translate(${x} ${y})" fill="${fill}" stroke="${O}" stroke-width="2.3" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${(r * .36).toFixed(1)}" fill="${hub}"/>`;
const dial = (h, red) => { const a = (12 - Math.max(0, Math.min(12, h))) / 12 * Math.PI * 2, hx = (20 + Math.sin(a) * 11).toFixed(1), hy = (23 - Math.cos(a) * 11).toFixed(1), col = red ? '#d83a2a' : '#1c1014';
  return ico(`<circle cx="20" cy="23" r="17" fill="${red ? '#ffd8cc' : '#f8f0dc'}" stroke="${O}" stroke-width="3"/>${[0, 3, 6, 9].map(i => { const q = i / 12 * Math.PI * 2; return `<path d="M${(20 + Math.sin(q) * 13).toFixed(1)} ${(23 - Math.cos(q) * 13).toFixed(1)}L${(20 + Math.sin(q) * 15.5).toFixed(1)} ${(23 - Math.cos(q) * 15.5).toFixed(1)}" stroke="${O}" stroke-width="2.4"/>`; }).join('')}<path d="M20 23L${hx} ${hy}" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/><path d="M20 23L20 13" stroke="${O}" stroke-width="2.4" stroke-linecap="round" opacity=".55"/><circle cx="20" cy="23" r="2.6" fill="${red ? '#d83a2a' : '#e0a845'}" stroke="${O}" stroke-width="1.4"/>`); };
for(let h = 0; h <= 3; h++) SVG['cit_hours' + h] = dial(h, h <= 1);
SVG.cit_strings = (window.MARIO_STRINGS && MARIO_STRINGS.icon) ? MARIO_STRINGS.icon() : ico(`<path d="M6 12H34M20 4V24" stroke="#e8b440" stroke-width="5" stroke-linecap="round"/>`);
SVG.cit_puppetmaster = ico(`<path d="M20 3V8" stroke="#e8b440" stroke-width="2.4" stroke-linecap="round"/><path d="M5 9Q20 3 35 9V25Q35 40 20 44Q5 40 5 25Z" fill="#f4ecdc" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M20 7V42" stroke="${O}" stroke-width="1.6" opacity=".5"/><path d="M9 20Q13 15 17 20" stroke="${O}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M23 18Q27 23 31 18" stroke="${O}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 29Q14 36 18 30" stroke="${O}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M22 34Q27 28 32 34" stroke="${O}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M27 22Q25 27 27 29Q29 27 27 22Z" fill="#7ab8ff" stroke="${O}" stroke-width="1"/>`);
SVG.cit_inSync = ico(`${G(14, 17, 8, 9, 3.4, '#e0a845')}${G(28, 30, 9, 10, 3.6, '#d0703e')}<path d="M9 40Q20 46 34 40" stroke="#5ae06a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
SVG.cit_outOfSync = ico(`${G(11, 13, 8, 9, 3.4, '#e0a845')}${G(30, 33, 9, 10, 3.6, '#d0703e')}<path d="M24 8L17 22L24 22L16 38" stroke="${O}" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M24 8L17 22L24 22L16 38" stroke="#ff4a3a" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`);
SVG.cit_offBeat = ico(`${G(20, 24, 14, 11, 4.4, '#c8903a', '#3a2418')}<path d="M16 6L24 4L21 15L26 14L17 30L19 22L14 23Z" fill="#ffe060" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`);
SVG.cit_tempo = ico(`<path d="M12 40L16 8H24L28 40Z" fill="#c8903a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M20 36L28 6" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M20 36L28 6" stroke="#f4f0e8" stroke-width="2" stroke-linecap="round"/><rect x="23" y="13" width="9" height="8" rx="1.6" fill="#ffd860" stroke="${O}" stroke-width="2" transform="rotate(14 27 17)"/><rect x="8" y="38" width="24" height="6" rx="2" fill="#7a4a1a" stroke="${O}" stroke-width="2.4"/>`);
SVG.cit_hauled = ico(`<path d="M20 2V16" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M20 2V16" stroke="#9aa2b2" stroke-width="2.2" stroke-linecap="round"/><path d="M20 16Q8 18 10 30Q12 40 22 38Q30 36 28 30" fill="none" stroke="${O}" stroke-width="6.4" stroke-linecap="round"/><path d="M20 16Q8 18 10 30Q12 40 22 38Q30 36 28 30" fill="none" stroke="#ffd040" stroke-width="3.2" stroke-linecap="round"/><path d="M30 26L26 32L32 33Z" fill="#ffd040" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`);

const defST = (k, svgKey, tip, o = {}) => { STATUS[k] = Object.assign({icon:svgKey, tip:(...a) => String(typeof tip === 'function' ? tip(...a) : tip).replace(/ ?Unremovable\.$/, ''), locked:true}, o); try { STATUS_LABEL[k] = o.label || k; } catch(x){} };
const mrPer = () => { const m = (S.enemies || []).find(o => o.elk === 'marionettist'); return m ? sc(m, hardOn() ? 8 : 6, true) : (hardOn() ? 8 : 6); };
defST('puppetmaster', 'cit_puppetmaster', "Puppet Master: pulls your Strings at the Curtain Call. At 2/3 and 1/3 of his HP, every hero's Strings snap by 1. Unremovable.", {flag:true, label:'Puppet Master'});
defST('strings', 'cit_strings', n => `Strings ${n}: at the Curtain Call, you strike an ally for ${mrPer()} damage per String (the ally with the most HP, spread out so nobody is struck twice if avoidable). Alone, you strike yourself. Cleanse cuts all Strings.`, {locked:false, label:'Strings'});
defST('inSync', 'cit_inSync', 'In Sync: Tick and Tock only act together. If one loses a turn, the other falls out of sync and skips too. Unremovable.', {flag:true, label:'In Sync'});
defST('tempo', 'cit_tempo', n => `Tempo ${n}: their joint attacks deal +2 damage per point. Resets when they fall out of sync. Unremovable.`, {label:'Tempo'});
defST('outOfSync', 'cit_outOfSync', 'Out of Sync: skips this turn and takes 15% more damage until its next turn. Unremovable.', {flag:true, label:'Out of Sync'});
defST('offBeat', 'cit_offBeat', 'Off Beat: its twin is gone. Acts alone every turn with +2 Strength. Unremovable.', {flag:true, label:'Off Beat'});
defST('hours', 'cit_hours3', n => { const m = (S.enemies || []).find(o => o.elk === 'greatclock'), X = 3 + NH(); const ev = m && m.elv, k = ev && ev.hr === S.round ? ev.hits | 0 : 0, h0 = GC_H0(); return `Hours ${n}: the Great Clock loses 1 hour on each of its turns. If it starts a turn at 0 hours, it casts Midnight Toll on all heroes and resets to ${h0}. The counter below (${k}/${X}) counts single-target hits on the clock this round. At ${X}/${X} it gains 1 hour (max ${GC_HMAX}, once per round), even at 0 hours, which stops the Toll. Unremovable.`; },
  {label:'Hours', iconFor:u => 'cit_hours' + Math.max(0, Math.min(3, (u && u.elv && u.elv.h != null) ? u.elv.h : 3)), show:(n, u) => (u && u.elv && u.elv.h != null) ? u.elv.h : n,
   turns:u => { const ev = u && u.elv; return ev ? ((ev.hr === S.round ? ev.hits | 0 : 0) + '/' + (3 + NH())) : 0; }});
DEBUFF_SET.add('strings'); HERO_DEBUFF_KEYS.push('strings');
DBF_COL.strings = '#e8c050';
DBF_FX.strings = (u, c, d) => { try {
  AX.icon(u, `<svg viewBox="-30 -90 60 110" width="60" height="110"><path d="M-14 -86H14M0 -90V-70" stroke="#a8701a" stroke-width="7" stroke-linecap="round"/><path d="M-14 -86H14M0 -90V-70" stroke="#e8b440" stroke-width="4" stroke-linecap="round"/><path d="M-10 -84L-6 0M0 -70L0 2M10 -84L6 -4" stroke="#140d0a" stroke-width="3.4" stroke-linecap="round"/><path d="M-10 -84L-6 0M0 -70L0 2M10 -84L6 -4" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    [{transform:'translate(0,-40px)', opacity:0}, {transform:'translate(0,0)', opacity:1, offset:.3}, {transform:'translate(0,0) scaleY(1.04)', opacity:1, offset:.7}, {transform:'translate(0,6px)', opacity:0}], 720, {delay:d, z:27, at:'top', dy:30}); } catch(x){}
  try { AX.flash(u, c, {delay:d + 220, b:1.25}); AX.sparks(u, [c, '#fff2b0'], 6, {dist:30, sz:3.4, shape:'glint', delay:d + 260, dur:520}); } catch(x){} };
GLOSS_STATUS.push(['cit_strings', 'Strings', 'Debuff from The Grand Marionettist: at his Curtain Call, you strike an ally for 6 damage per String (most HP first, spread out; blockable). Alone, you strike yourself. Cleanse cuts all Strings. Max 4.'],
  ['cit_puppetmaster', 'Puppet Master', 'The Grand Marionettist pulls your Strings at the Curtain Call. At 2/3 and 1/3 of his HP, every hero loses 1 String. Unremovable.'],
  ['cit_inSync', 'In Sync', 'Tick and Tock only act together. If one loses a turn (Frozen, Stun), the other skips too and both take 15% more damage. Unremovable.'],
  ['cit_tempo', 'Tempo', 'The Gearwork Twins deal +2 damage with their joint attacks per point of Tempo (max 3). Resets when they fall out of sync. Unremovable.'],
  ['cit_outOfSync', 'Out of Sync', 'Skips this turn and takes 15% more damage until its next turn. Unremovable.'],
  ['cit_offBeat', 'Off Beat', 'The twin is gone: acts alone every turn with +2 Strength and no Tempo. Unremovable.'],
  ['cit_hours3', 'Hours', 'The Great Clock loses 1 hour each turn. At 0, Midnight Toll strikes all heroes. Enough single-target hits in one round turn it back 1 hour (once per round). Unremovable.']);
{ const _as = applyStatus;                                           // Strings: hoechstens 4
  applyStatus = function(u, key, n){ if(key === 'strings' && n > 0){ n = Math.min(n, 4 - ((u.status && u.status.strings) || 0)); if(n <= 0) return; } return _as.call(this, u, key, n); }; }
{ const _kc = krCleanse;                                             // Cleanse schneidet zuerst alle Fäden
  krCleanse = function(h, n){ if(h && h.status && h.status.strings > 0 && n > 0){ delete h.status.strings; n--; if(!PREVIEW){ try { AX.sparks(h, ['#e8c050', '#fff2b0'], 7, {dist:32, sz:3.4, shape:'glint', dur:480}); p3Sfx('snap'); } catch(x){} }
      if(n <= 0){ if(!PREVIEW){ floatText(h, 'Cleansed', 'heal-f'); updateUnit(h); } return; } }
    return _kc.call(this, h, n); }; }
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){ try { if(n === 'dbf' && o && o.k === 'strings'){ p3Sfx('strings'); return; } } catch(x){} return _sfx.apply(this, arguments); }; }

/* ---------- Vorlagen ---------- */
const MRD = 'A hollow brass puppeteer in a red tailcoat. He hangs Strings on the heroes and, at the Curtain Call, makes them strike their own allies. Cleanse cuts the Strings, Block on the ally catches the blow.';
const TWD = 'Two clockwork duellists that only act together. Freeze or stun one and both stall, and fall out of sync.';
const GCD = 'A living tower clock. Its Hours run down every turn, and at midnight the bell tolls for the whole party. Turn the hands back with many single-target hits each round.';
const mrAI = e => { const c = (e.turn - 1) % 3, solo = NH() === 1;
  return [{atk:'normal', dmg:solo ? 9 : 7, elx:'tangle', name:'Tangle'}, {atk:'front', dmg:14, block:8, elx:'jig', name:'Jig'}, {elx:'curtain', name:'Curtain Call'}][c]; };
const twAI = e => { const c = (EV(e).cyc | 0) % 3, tick = e.elk === 'tick';
  if(c === 0) return {atk:tick ? 'front' : 'back', dmg:9, elx:'pincer', name:'Pincer', ...(hardOn() ? {rust:1} : {})};
  if(c === 1) return {atk:'pierce', dmg:7, elx:'crossfire', name:'Crossfire'};
  return {block:8, elx:'mainspring', name:'Mainspring'}; };
const gcAI = e => { const ev = EV(e); if((ev.h | 0) <= 0) return {atk:'aoe', dmg:22, elx:'toll', name:'Midnight Toll'};
  return [{atk:'front', dmg:15, elx:'pendulum', name:'Pendulum Swing'}, {atk:'splash', dmg:9, elx:'cogspit', name:'Cog Spit'}, {block:12, elx:'chime', name:'Chime'}][(ev.cyc | 0) % 3]; };

SVG.b_marionettist = EBA_ART.marionettist(); SVG.b_ticktwin = EBA_ART.ticktwin(); SVG.b_tocktwin = EBA_ART.tocktwin(); SVG.b_greatclock = EBA_ART.greatclock({hours:2});
BIOME_ELITES.marionettist = {name:'The Grand Marionettist', desc:MRD, hp:128, art:'b_marionettist', elk:'marionettist', passive:{}, ai:mrAI};
BE.marionettist = {id:'marionettist', key:'b_marionettist', name:'The Grand Marionettist', hp:128, passive:{}, desc:MRD, ai:mrAI, elk:'marionettist', flyer:false};
BIOME_ELITES.gearworktwins = {name:'Gearwork Twins', desc:TWD, parts:[{key:'b_ticktwin', name:'Tick', hp:56, art:'b_ticktwin', elk:'tick', passive:{}, ai:twAI}, {key:'b_tocktwin', name:'Tock', hp:56, art:'b_tocktwin', elk:'tock', passive:{}, ai:twAI}]};
BE.gearworktwins = {id:'gearworktwins', name:'Gearwork Twins', desc:TWD, parts:BIOME_ELITES.gearworktwins.parts.map(p => ({key:p.key, name:p.name, hp:p.hp, passive:p.passive, desc:TWD, ai:twAI, elk:p.elk, flyer:false}))};
BIOME_ELITES.greatclock = {name:'The Great Clock', desc:GCD, hp:116, art:'b_greatclock', elk:'greatclock', passive:{}, ai:gcAI};
BE.greatclock = {id:'greatclock', key:'b_greatclock', name:'The Great Clock', desc:GCD, hp:116, passive:{}, ai:gcAI, elk:'greatclock', flyer:false};
const CIT_ELK = ['marionettist', 'tick', 'tock', 'greatclock'];
const mine = e => !!e && CIT_ELK.includes(e.elk);
const twins = () => (S.enemies || []).filter(o => (o.elk === 'tick' || o.elk === 'tock') && !o.dead);
const mrOf = () => (S.enemies || []).find(o => o.elk === 'marionettist' && !o.dead);
const clockOf = () => (S.enemies || []).find(o => o.elk === 'greatclock' && !o.dead);

{ const _me = makeEnemy;
  makeEnemy = function(t){ const e = _me.apply(this, arguments);
    if(t && CIT_ELK.includes(t.elk)){ e.elk = t.elk; const ev = EV(e);
      if(t.elk === 'marionettist') e.status.puppetmaster = 1;
      if(t.elk === 'tick' || t.elk === 'tock'){ e.status.inSync = 1; ev.cyc = 0; }
      if(t.elk === 'greatclock'){ const h0 = GC_H0(); ev.h = h0; ev.cyc = 0; ev.hits = 0; ev.hr = -1; e.status.hours = h0; } }
    return e; }; }

/* ---------- Absichten rollen ---------- */
{ const _ri = rollIntent;
  rollIntent = function(e){
    if(!e || PREVIEW || !mine(e)) return _ri.apply(this, arguments);
    const ev = EV(e);
    const r = _ri.apply(this, arguments);
    try { const it = e.intent;
      if(e.elk === 'marionettist' && it){
        if(it.elx === 'tangle'){ const L = formationLiving(); const n = NH() >= 3 ? 3 : NH() === 1 ? 1 : 2;
          it.tg = shuffle(L.slice()).slice(0, n).map(h => h.id); }
        if(it.elx === 'curtain'){ const L = formationLiving(); it.cc = [];
          const cnt = {}; for(const h of L) if(h.status.strings > 0){ const al = L.filter(o => o !== h);   // verteilt: zuerst Verbuendete ohne zugewiesenen Schlag, davon der mit den meisten HP (Gleichstand: vorderer)
            const tg = al.length ? al.slice().sort((a, b) => (cnt[a.id] | 0) - (cnt[b.id] | 0) || b.hp - a.hp || L.indexOf(a) - L.indexOf(b))[0] : h; cnt[tg.id] = (cnt[tg.id] | 0) + 1; it.cc.push([h.id, tg.id]); } } }
      if(e.elk === 'tock' && it && it.elx === 'crossfire'){ const tk = S.enemies.find(o => o.elk === 'tick' && !o.dead); if(tk && tk.intent && tk.intent.elx === 'crossfire' && tk.intent.tgt) it.tgt = tk.intent.tgt; }
      if(e.elk === 'greatclock') e.status.hours = (ev.h | 0) > 0 ? ev.h : '0';
    } catch(x){ console.error('p3 roll', x); }
    return r; }; }
/* Tangle trifft zufaellig gewaehlte Helden (Ziele stehen schon in der Absicht).
   Taunt (06.12., Nutzer): wie bei anderen Einzelzielangriffen geht JEDER Treffer auf den Taunt-Helden (auch Duel-Taunt), die Strings landen dann alle auf ihm. */
const mrTgList = (e, it) => { const L = (it.tg || []).map(id => S.heroes[id]).filter(h => h && !h.dead); if(!L.length) return L;
  const tn = dmTauntedBy(e) || c3TauntTgt(e); return tn && !tn.dead ? L.map(() => tn) : L; };
const mrAllSame = L => L.length > 1 && L.every(x => x === L[0]);
{ const _at = atkTargets;
  atkTargets = function(e, it){ let r = _at.apply(this, arguments);
    try { if(e && e.elk === 'marionettist' && it && it.elx === 'tangle' && it.tg){ const L = mrTgList(e, it); if(L.length) r = L.map(h => [h, 1]); } } catch(x){}
    return r; }; }
{ const _inc = incomingFor; incomingFor = function(h){                    // Vorschau: bei Taunt trifft jeder Tangle-Treffer den Provokateur (n Treffer auf einem Helden)
    const ts = (S.enemies || []).filter(e => !e.dead && e.elk === 'marionettist' && e.intent && e.intent.elx === 'tangle' && e.intent.tg && !e.intentDone && !e.frozen && !e.mindStun);
    if(!ts.length) return _inc.apply(this, arguments);
    const hold = ts.map(e => [e, e.intent]); ts.forEach(e => { const L = mrTgList(e, e.intent); e.intent = {...e.intent, hits:mrAllSame(L) ? L.length : 1}; });
    try { return _inc.apply(this, arguments); } finally { hold.forEach(([e, it]) => { e.intent = it; }); } }; }
/* Curtain Call: Schlaege der Strings-Helden als rohe Treffer in der Helden-Schadensvorschau (Hook incExtraHits in c30.py) */
const mrCcVal = (e, s, k) => { let v = sc(e, 6, true) * k; if(s.status.weak) v = Math.max(1, Math.round(v * WEAK_MULT)); return v; };
const mrCcHits = e => { const out = [];
  for(const [a, b] of (e.intent.cc || [])){ const s = S.heroes[a], t = S.heroes[b]; if(!s || !t || s.dead || t.dead || !(s.status.strings > 0)) continue; out.push([t, mrCcVal(e, s, s.status.strings)]); }
  return out; };
/* Zielpfeile Curtain Call: kein Angriff des Marionettist (Taunt aendert nichts, curtainCall kehrt vor dem Taunt-Zusatzschlag zurueck) -> Pfeile vom schlagenden zum geschlagenen Helden */
{ const _sa2 = showAtkArrows; showAtkArrows = function(e){ const r = _sa2.apply(this, arguments);
    try { if(PREVIEW || !e || e.dead || e.elk !== 'marionettist' || !e.intent || e.intent.elx !== 'curtain' || !inCombat()) return r;
      const pairs = (e.intent.cc || []).map(([a, b]) => [S.heroes[a], S.heroes[b]]).filter(([s, t]) => s && t && !s.dead && !t.dead && s !== t && s.el && t.el && s.status.strings > 0);
      if(!pairs.length) return r;
      const st = $('#stage'), sr = st.getBoundingClientRect(), k = stageScale();
      const ctr = (el, dy) => { const q = (el.querySelector('.sprite') || el).getBoundingClientRect(); return [(q.left + q.width / 2 - sr.left) / k, (q.top + q.height * dy - sr.top) / k]; };
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'atkArrows'; svg.setAttribute('viewBox', '0 0 1280 720');
      let html = '<defs><marker id="ahead" markerWidth="5" markerHeight="5" refX="3.2" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5Z" fill="#ff3a3a"/></marker></defs>';
      pairs.forEach(([s, t], i) => { const [x1, y1] = ctr(s.el, .4), [x2, y2] = ctr(t.el, .4), mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 70 - i * 18;
        html += `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="#ff3a3a" stroke-width="5" stroke-linecap="round" marker-end="url(#ahead)" opacity=".9"/>`; });
      svg.innerHTML = html; st.appendChild(svg);
    } catch(x){}
    return r; }; }
window.incExtraHits = (e, h) => { if(!e || e.elk !== 'marionettist' || !e.intent || e.intent.elx !== 'curtain' || e.intentDone || e.frozen || e.mindStun) return []; return mrCcHits(e).filter(([t]) => t === h).map(x => x[1]); };
{ const _am = c3AtkMod;                                             // Tempo: +2 Schaden je Punkt auf die gemeinsamen Angriffe
  c3AtkMod = function(e, v){ v = _am.apply(this, arguments);
    try { if(e && (e.elk === 'tick' || e.elk === 'tock') && e.status.tempo && e.intent && (e.intent.elx === 'pincer' || e.intent.elx === 'crossfire')) v += sc(e, 2 * e.status.tempo, true); } catch(x){}
    return v; }; }

/* ---------- Schaden: Out of Sync +15 %, Fadenriss, Great Clock Treffer, Marionettist ---------- */
const mrSnap = t => {                                                 // bei 2/3 und 1/3 der HP reisst je 1 Faden pro Held
  if(!t || t.elk !== 'marionettist' || PREVIEW) return; const ev = EV(t); ev.snap = ev.snap || {};
  for(const q of [2 / 3, 1 / 3]){ const lim = Math.floor(t.maxHp * q); if(t.hp <= lim && !ev.snap[q]){ ev.snap[q] = 1;
      for(const h of heroList()) if(!h.dead && h.status.strings > 0){ h.status.strings--; if(!h.status.strings) delete h.status.strings; try { AX.sparks(h, ['#e8c050', '#fff2b0', '#8a4224'], 9, {dist:40, sz:4, shape:'shard', dur:560}); } catch(x){} updateUnit(h); }
      p3Sfx('snap'); updateUnit(t); } } };
const clockHit = (t, amount, single) => {
  if(PREVIEW || !single || !(amount > 0) || t.dead) return; const ev = EV(t);
  if(ev.hr !== S.round){ ev.hr = S.round; ev.hits = 0; }
  ev.hits++; const X = 3 + NH();
  if(ev.hits >= X && ev.back !== S.round && (ev.h | 0) < GC_HMAX){ ev.back = S.round; const was = ev.h | 0; ev.h = was + 1; t.status.hours = ev.h; p3Sfx('ratchet');
    try { AX.sparks(t, ['#ffe8a0', '#e0a845', '#fff'], 10, {dist:44, sz:4, shape:'glint', dur:520}); AX.ring(t, '#ffd860', 90, {at:'top', flat:true, dur:480}); } catch(x){}
    if(was === 0){ try { floatText(t, 'Toll averted', 'status-f'); p3Sfx('klonk'); } catch(x){} t.intentDone = false; rollIntent(t); }   // letzte Chance: Toll faellt aus, neue Absicht
    updateUnit(t); }
  else updateUnit(t); };
{ const _dd = dealDamage;
  dealDamage = function(t, amount){
    if(!t || t.hero || !mine(t) || t.dead) return _dd.apply(this, arguments);
    const A = S.actor, byHero = !!(A && A.hero) && !S.dotTick && !S._thornDmg, cx = S._elCtx, single = !!(byHero && cx && !cx.aoe && !cx.rnd);
    if(t.status && t.status.outOfSync && amount > 0) arguments[1] = Math.max(amount + 1, Math.round(amount * 1.15));
    const r = _dd.apply(this, arguments);
    try { if(t.elk === 'greatclock') clockHit(t, amount, single); mrSnap(t); } catch(x){ console.error('p3 dmg', x); }
    return r; }; }
{ const _lh = loseHP; loseHP = function(t){ const r = _lh.apply(this, arguments); try { if(t && t.elk === 'marionettist') mrSnap(t); } catch(x){} return r; }; }

/* ---------- Gearwork Twins: Out of Sync ---------- */
function twinSync(){
  const T = twins(); if(T.length < 2) return;
  const lost = T.filter(o => o.frozen || o.mindStun);
  if(!lost.length) return;
  for(const o of T){ const ev = EV(o); delete o.status.tempo; o.status.outOfSync = 1; if(!lost.includes(o)) ev.recal = 1; updateUnit(o); }
  if(gfx()){ p3Sfx('desync'); for(const o of T){ try { AX.sparks(o, ['#ffd860', '#ff6a3a', '#fff'], 9, {dist:46, sz:4, shape:'spark', dur:520}); } catch(x){} } }
}
{ const _et = enemyTurn;
  enemyTurn = async function(){ try { if(!PREVIEW) twinSync(); } catch(x){ console.error('twinSync', x); } return _et.apply(this, arguments); }; }

/* ---------- Aktionen ---------- */
const lungeAt = async (from, to, ms = 170) => { if(!gfx() || !from.el || !to.el) return; try { const a = from.el.getBoundingClientRect(), b = to.el.getBoundingClientRect(), k = (typeof stageScale === 'function' ? stageScale() : 1) || 1;
    const dx = ((b.left + b.width / 2) - (a.left + a.width / 2)) / k * .55; from.el.animate([{transform:'none'}, {transform:`translateX(${dx}px)`, offset:.45}, {transform:'none'}], {duration:ms / (OPT.speed || 1), easing:'ease-in-out'}); } catch(x){} await sleep(ms * .55); };
async function curtainCall(e, it){
  const list = (it.cc || []).map(([a, b]) => [S.heroes[a], S.heroes[b]]).filter(([a, b]) => a && b && !a.dead);
  if(!list.length){ if(gfx()) p3Sfx('curtain'); await sleep(350); return; }
  if(gfx()){ p3Sfx('curtain'); try { citStringsTaut(true); } catch(x){} await sleep(380); }
  const per = sc(e, 6, true);
  for(const [h, tg0] of list){
    if(h.dead || !(h.status.strings > 0)) continue;
    let tg = tg0 && !tg0.dead ? tg0 : null; if(!tg){ const al = formationLiving().filter(o => o !== h); tg = al.length ? al.slice().sort((a, b) => b.hp - a.hp)[0] : h; }
    const v = mrCcVal(e, h, h.status.strings);
    await lungeAt(h, tg, 190);
    tg._rustAct = S.citAid;                                           // kein Rust (kein Angriff im Sinne des Affixes)
    try { slashFx(tg); } catch(x){}
    dealDamage(tg, v);
    if(gfx()){ try { AX.sparks(tg, ['#e8c050', '#fff2b0', '#e8404a'], 8, {dist:36, sz:4, shape:'shard', dur:500}); } catch(x){} p3Sfx('clank'); }
    checkHeroDeaths(); if(allHeroesDead()) return;
    await sleep(200);
  }
  try { citStringsTaut(false); } catch(x){}
}
{ const _ea = enemyAction;
  enemyAction = async function(e){
    const it = e && e.intent;
    if(!e || !it || !mine(e)) return _ea.apply(this, arguments);
    const ev = EV(e);
    try {
      /* Zwillinge */
      if(e.elk === 'tick' || e.elk === 'tock'){
        if(ev.recal){ ev.recal = 0; floatText(e, 'Recalibrating', 'status-f'); await sleep(450); return; }
        const other = twins().find(o => o !== e);
        if(other){ if(!e.status.outOfSync && !other.status.outOfSync){} delete e.status.outOfSync; if(!other.status.outOfSync){ /* beide synchron */ } }
        else delete e.status.outOfSync;
      }
      if(e.elk === 'greatclock'){
        if(it.elx === 'toll'){ p3Sfx('toll'); if(gfx()){ try { citClockToll(e); } catch(x){} } await sleep(gfx() ? 500 : 0); }
        else { ev.h = Math.max(0, (ev.h | 0) - 1); e.status.hours = ev.h > 0 ? ev.h : '0'; updateUnit(e); if(it.elx === 'chime') p3Sfx('chime'); }
      }
      if(e.elk === 'marionettist' && it.elx === 'curtain'){ await curtainCall(e, it); ev.act = 1; return; }
    } catch(x){ console.error('p3 pre', x); }
    const r = await _ea.apply(this, arguments);
    try {
      if(e.dead) return r;
      if(e.elk === 'marionettist' && it.elx === 'tangle' && it.tg){
        for(const h of mrTgList(e, it)) if(h && !h.dead) applyStatus(h, 'strings', 2); if(gfx()) await sleep(260); }
      if(e.elk === 'tick' || e.elk === 'tock'){
        const T = twins(), first = T[0] === e;
        if(it.elx === 'mainspring' && T.length >= 2 && ev.tpR !== S.round){ for(const o of T){ EV(o).tpR = S.round; applyStatus(o, 'tempo', Math.min(1, 3 - (o.status.tempo | 0))); } if(gfx()){ p3Sfx('twin'); } }
        if(first || T.length === 1){ for(const o of T) EV(o).cyc = (EV(o).cyc | 0) + 1; }
      }
      if(e.elk === 'greatclock'){
        if(it.elx === 'toll'){ const h0 = GC_H0(); ev.h = h0; e.status.hours = h0; ev.hits = 0; updateUnit(e); }
        else ev.cyc = (ev.cyc | 0) + 1;
      }
    } catch(x){ console.error('p3 post', x); }
    return r; }; }
/* Zwilling stirbt: der Ueberlebende ist Off Beat */
{ const _ke = killEnemy;
  killEnemy = function(e){
    const was = e && e.dead, r = _ke.apply(this, arguments);
    try { if(!PREVIEW && e && !was && (e.elk === 'tick' || e.elk === 'tock')){ const o = twins()[0];
        if(o){ delete o.status.tempo; delete o.status.outOfSync; delete o.status.inSync; o.status.offBeat = 1; EV(o).recal = 0; applyStatus(o, 'strength', 2); updateUnit(o); if(gfx()){ p3Sfx('desync'); try { AX.flash(o, '#ff3a2a', {b:1.3}); AX.sparks(o, ['#ff6a3a', '#ffd860'], 10, {dist:50, sz:4, shape:'spark', dur:560}); } catch(x){} } } }
      if(!PREVIEW && e && !was && mine(e) && !window.CIT3_DIE) p3Die(e);   // CIT3_DIE: Todes-Animationen aus citadel_p3atk.js
    } catch(x){ console.error('p3 kill', x); }
    return r; }; }
/* Hours: Zeiger folgen dem Zustand, Zaehler wird mit Rundenwechsel sichtbar 0 */
{ const _sr = startRound; startRound = function(){ try { for(const e of (S.enemies || [])) if(e.elk === 'greatclock' && !e.dead && !PREVIEW) updateUnit(e); } catch(x){} return _sr.apply(this, arguments); }; }

/* ---------- Intent: Zusatzzeilen (Tooltips) ---------- */
{ const _ih = intentHTML;
  intentHTML = function(e){ const r = _ih.apply(this, arguments);
    try { const it = e && e.intent; if(!it || !it.elx || e.frozen || e.mindStun || !mine(e)) return r;
      const add = (pill, icon, text) => { if(pill) r.html += pill; r.tip += (r.tip.endsWith(': ') ? '' : ', ') + text.replace(/<[^>]+>/g, ''); r.tipHtml += `<div class="tl"><span class="ti">${icon}</span><span>${text}</span></div>`; };
      const ic = k => SVG['cit_' + k] || '';
      if(it.elx === 'tangle'){ const f = t => t.replace(/Targets?: (<b>)?([^<,]+?)(?:, \2)+(<\/b>)?/, (m, b1, nm, b2) => `Target: ${b1 || ''}${nm} ×${m.split(', ').length}${b2 || ''}`); r.tipHtml = f(r.tipHtml); r.tip = f(r.tip); }
      if(it.elx === 'tangle') add(`<span class="ip deb">${ic('strings')}2</span>`, ic('strings'), NH() === 1 ? 'Adds <b>2 Strings</b> (also if the attack is blocked)' : it.tg && mrAllSame(mrTgList(e, it)) ? `Taunted: all <b>${mrTgList(e, it).length}</b> hits land on <b>${mrTgList(e, it)[0].name}</b>, adding <b>2 Strings</b> per hit (also if blocked)` : `Strikes <b>${it.tg ? it.tg.length : (NH() >= 3 ? 3 : 2)}</b> random heroes and adds <b>2 Strings</b> to each (also if blocked)`);
      if(it.elx === 'curtain'){
        const per = sc(e, 6, true), cc = (it.cc || []).filter(([a]) => S.heroes[a] && !S.heroes[a].dead);
        const tot = mrCcHits(e).reduce((a, x) => a + x[1], 0);
        add(`<span class="ip atk at-normal">${ic('puppetmaster')}${tot || ''}</span>`, ic('puppetmaster'), `Every hero with <b>Strings</b> strikes an ally (spread out, most HP first) for <b>${per}</b> damage per String (blockable). Alone, the hero strikes himself. Strings stay.`);
        for(const [a, b] of cc){ const h = S.heroes[a], g = S.heroes[b], k = h.status.strings | 0; if(h) r.tipHtml += `<div class="tl"><span class="ti">${ic('strings')}</span><span><b>${h.name}</b> strikes <b>${g === h ? 'himself' : g.name}</b> for <b>${mrCcVal(e, h, k)}</b></span></div>`; }
        if(!cc.length) r.tipHtml += `<div class="tl"><span class="ti">${ic('strings')}</span><span>No hero has Strings: the curtain falls on an empty stage.</span></div>`; }
      if(it.elx === 'crossfire') add('', ic('inSync'), 'Both twins pierce the <b>same</b> hero');
      if(it.elx === 'mainspring') add(`<span class="ip buf">${ic('tempo')}+1</span>`, ic('tempo'), '<b>Tempo +1</b> for both twins (max 3): +2 damage per point on their joint attacks');
      if(it.elx === 'toll'){ const ev = EV(e), k = ev.hr === S.round ? ev.hits | 0 : 0, X = 3 + NH(); add(`<span class="ip atk at-aoe">${SVG.cit_hours0}</span>`, SVG.cit_hours0, `Hours ran out: <b>Midnight Toll</b>. Last chance: <b>${X}</b> single-target hits this round (${k}/${X}) turn the clock back and stop the Toll.`); }
      if(it.elx === 'chime') add('', SVG.cit_hours2, 'Chime: its cabinet doors close as Block');
    } catch(x){}
    return r; }; }

/* ---------- Faeden-Overlay (Kreuz -> Helden mit Strings, Curtain-Call-Linien) ---------- */
const NS = 'http://www.w3.org/2000/svg';
let strTaut = false, strRaf = 0;
window.citStringsTaut = on => { strTaut = !!on; citStringsDraw(); };
function citStringsDraw(){
  try {
    const m = mrOf(), has = m && m.el && heroList().some(h => !h.dead && h.status.strings > 0);
    let sv = document.getElementById('citStr');
    if(!has || PREVIEW || !gfx()){ if(sv) sv.innerHTML = ''; return; }
    if(!sv){ sv = document.createElementNS(NS, 'svg'); sv.id = 'citStr'; sv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;overflow:visible;z-index:3'; document.body.appendChild(sv); }
    const sp = m.el.querySelector('.sprite > svg') || m.el.querySelector('.sprite svg'); if(!sp) return; const r = sp.getBoundingClientRect();
    const from = [r.left + r.width * .14, r.top + r.height * .17];
    let s = '';
    for(const h of heroList()){ const k = Math.min(4, h.status.strings | 0); if(!(k > 0) || h.dead || !h.el) continue;
      const q = (h.el.querySelector('.sprite svg') || h.el.querySelector('.sprite') || h.el).getBoundingClientRect();
      const top = [q.left + q.width * .5, q.top - Math.max(30, r.top < q.top ? 0 : 0) - 26];
      const pts = [[q.left + q.width * .5, q.top + q.height * .1], [q.left + q.width * .26, q.top + q.height * .5], [q.left + q.width * .74, q.top + q.height * .5], [q.left + q.width * .45, q.top + q.height * .78]];
      if(window.MARIO_STRINGS) s += MARIO_STRINGS.overlay(from, [top[0], Math.max(8, q.top - 34)], pts, k, strTaut ? 'taut' : 'idle', 'all'); }
    sv.innerHTML = s;
  } catch(x){}
}
window.citStringsDraw = citStringsDraw;
setInterval(() => { try { if(S.enemies && S.enemies.some(o => o.elk === 'marionettist' && !o.dead)) citStringsDraw(); else { const sv = document.getElementById('citStr'); if(sv && sv.firstChild) sv.innerHTML = ''; } } catch(x){} }, 120);
{ const _vc = victory, _df = defeat; for(const [n, f] of [['victory', _vc], ['defeat', _df]]) window[n] = function(){ try { const sv = document.getElementById('citStr'); if(sv) sv.innerHTML = ''; } catch(x){} return f.apply(this, arguments); }; }

/* ---------- Great Clock: Toll-Effekt ---------- */
function citClockToll(e){
  if(!gfx()) return;
  try { const h = heroList().filter(x => !x.dead);
    for(let i = 0; i < 3; i++) setTimeout(() => { for(const u of h){ try { AX.ring(u, i ? '#ffd860' : '#fff2b0', 90 + i * 40, {at:'feet', flat:true, dur:560}); } catch(x){} } }, i * 160 / (OPT.speed || 1));
    AX.flash(e, '#ffd860', {b:1.5, dur:420}); if(window.EATK_LIB) EATK_LIB.shake(5, 320);
    const sp = e.el.querySelector('.sprite'); if(sp) sp.animate([{transform:'none'}, {transform:'translateX(-4px) rotate(-1.4deg)', offset:.15}, {transform:'translateX(4px) rotate(1.4deg)', offset:.3}, {transform:'translateX(-3px)', offset:.5}, {transform:'none'}], {duration:520 / (OPT.speed || 1)});
  } catch(x){}
}

/* ---------- Tod: Animation + Klang je Elite ---------- */
let DYING = null;
function p3Die(e){
  if(!gfx() || !e.el || !window.EATK_LIB) return;
  const L = EATK_LIB, b = L.box(e); if(!b) return; const sp = e.el.querySelector('.sprite'); const GOLD = ['#ffe8a0', '#e0a845', '#a8702c'], STEAM = ['#eef0f4', '#c8ccd8', '#a8acb8'], RED = ['#e8404a', '#ffe48a', '#a8101e'];
  const k = e.elk === 'marionettist' ? 'dieMr' : e.elk === 'greatclock' ? 'dieClock' : 'dieTw'; DYING = k;
  if(e.elk === 'marionettist'){                                         // Faeden fallen, Figur knickt Gelenk fuer Gelenk ein, Zylinder rollt
    if(sp) sp.animate([{transform:'none'}, {transform:'translateY(4px) rotate(-3deg) scaleY(.97)', offset:.2}, {transform:'translateY(14px) rotate(5deg) scaleY(.9)', offset:.45}, {transform:'translateY(30px) rotate(-8deg) scale(1.03,.78)', offset:.7}, {transform:'translateY(40px) rotate(-12deg) scale(1.06,.62)'}], {duration:900 / (OPT.speed || 1), fill:'forwards', easing:'ease-in'});
    L.burst(b.cx, b.y + b.h * .12, {n:9, cols:['#e8c050', '#fff2b0'], shape:'spark', spd:30, dir:90, spread:140, grav:200, size:3.4, life:800});
    L.burst(b.cx + b.w * .1, b.y + b.h * .18, {n:5, cols:['#2a2230', '#4e4660'], shape:'chip', spd:46, dir:-30, spread:80, grav:180, size:6, life:900});
    L.burst(b.cx, b.y + b.h * .5, {n:12, cols:RED, shape:'chip', spd:40, dir:-90, spread:150, grav:150, size:4.4, life:700}, 200); L.ring(b.cx, b.bot, '#e8c050', b.w * .6, 300, 3, .28);
  } else if(e.elk === 'greatclock'){                                    // Zifferblatt platzt, Zahnraeder und Glockenschlag
    if(sp) sp.animate([{transform:'none'}, {transform:'translateX(-5px) rotate(-1.6deg)', offset:.12}, {transform:'translateX(5px) rotate(1.6deg)', offset:.24}, {transform:'translateX(-4px)', offset:.36}, {transform:'translateY(18px) scale(1.04,.86)', offset:.7}, {transform:'translateY(26px) scale(1.06,.74)'}], {duration:1000 / (OPT.speed || 1), fill:'forwards', easing:'ease-in'});
    for(let i = 0; i < 4; i++) L.burst(b.cx + (i - 1.5) * b.w * .16, b.y + b.h * (.22 + (i % 2) * .2), {n:7, cols:GOLD, shape:['chip', 'spark'], spd:50, dir:-90, spread:200, grav:170, size:5, life:800}, i * 120);
    L.burst(b.cx, b.y + b.h * .3, {n:10, cols:STEAM, shape:'puff', spd:36, dir:-90, spread:120, grav:-40, size:6, life:900, spin:0});
    for(let i = 0; i < 3; i++) L.ring(b.cx, b.y + b.h * .3, '#ffd860', b.w * .5, i * 220, 3); L.shake(4, 260);
  } else {                                                              // Zwilling: Feder springt, Zahnraeder und Funken, Figur sackt zusammen
    if(sp) sp.animate([{transform:'none'}, {transform:'translateY(-8px) rotate(-3deg)', offset:.18}, {transform:'translateY(16px) rotate(6deg) scale(1.03,.85)', offset:.6}, {transform:'translateY(26px) rotate(10deg) scale(1.05,.7)'}], {duration:760 / (OPT.speed || 1), fill:'forwards', easing:'ease-in'});
    L.burst(b.cx, b.y + b.h * .3, {n:11, cols:[...GOLD, '#d0703e'], shape:['chip', 'spark'], spd:52, dir:-90, spread:200, grav:170, size:5, life:760});
    L.burst(b.cx, b.y + b.h * .6, {n:6, cols:STEAM, shape:'puff', spd:30, dir:-90, spread:120, grav:-30, size:5, life:800, spin:0}, 120);
  }
}
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){ if(n === 'death' && DYING){ const k = DYING; DYING = null; p3Sfx(k); return; } return _sfx.apply(this, arguments); }; }

/* ---------- Statussymbole am Marionettist sind Helden-Zustand, Sprites folgen ueber enemyart.js ---------- */
return {NH, sc, EV, MVX, p3Sfx, p3Die, defST, ico, G, O, gfx, twins, mrOf, clockOf, citStringsDraw};
})();
