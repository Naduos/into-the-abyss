/* ===== Gladiator: Testudo (gtestudo, Rare Block) und Unbreachable (gunbreach, Legendary Power), 13.12.2026 =====
   Entwurf: tools/entwurf_gladiator_bulwark_2026-12-13.md, Nutzerentscheidungen 13.12.
   Testudo: 18/24 Block (Foil 27/36), 50 % Bulwark (Foil 75 %) fuer EINEN Zug. Nutzt den vorhandenen Status gmBwk des Bulwark-Edelsteins; zwei Testudo (oder Gem + Testudo) im selben Zug:
     hoechster Wert gilt, keine Addition. Bulwark-Gem auf Testudo nicht sockelbar. Radius: die Radius-Helden bekommen Block und gmBwk (gleiche Regel wie der Gem: jeder, dessen Block steigt).
   Unbreachable: sofort 10 Block (Upgrade 13, Foil 15, Foil+Upgrade 20) und Status gBwkPerm bis Kampfende. Zahl = Obergrenze des behaltenen Blocks (30/40/45/60), Kopien addieren (Regel 10).
     Zu Zugbeginn bleibt min(Block, Obergrenze) erhalten, zusammen mit Bulwark aus Gem/Testudo gilt der groessere Betrag: keep = max(floor(Block*pct/100), min(Block, Obergrenze)).
     Radius-Gem erlaubt (Nutzer 13.12.): generische Radius-Regel fuer Power-Karten (radiusSpread): die Radius-Helden bekommen den Buff mit derselben Staerke UND den Sofort-Block.
   Alles laeuft ueber Kartenaktionen bzw. plCounter (Zugende), kein Zufall; gBwkPerm steht im stateStr. */
const GBW_ARTS = {
gtestudo: `<circle cx="27" cy="27" r="23" fill="#16203a"/>
<path d="M44 20 A17 13 0 0 0 10 17" stroke="#0a0612" stroke-width="6.4" fill="none" stroke-linecap="round"/>
<path d="M44 20 A17 13 0 0 0 10 17" stroke="#4aa8ff" stroke-width="3.6" fill="none" stroke-linecap="round"/>
<path d="M4.5 15 L10 23.5 L15.5 15Z" fill="#4aa8ff" stroke="#0a0612" stroke-width="2" stroke-linejoin="round"/>
<g transform="translate(17 36) scale(0.82)"><path d="M-8 -13 Q0 -16 8 -13 L8 13 Q0 16 -8 13Z" fill="#c8282e" stroke="#0a0612" stroke-width="2" stroke-linejoin="round"/>
<path d="M-8 -13 Q0 -16 8 -13 L8 13 Q0 16 -8 13Z" fill="none" stroke="#ffcf4a" stroke-width="1.6" transform="scale(.82)"/>
<circle r="3.2" fill="#ffcf4a" stroke="#0a0612" stroke-width="1.2"/><path d="M0 -10 V-4 M0 4 V10" stroke="#ffcf4a" stroke-width="1.6"/></g><g transform="translate(37 36) scale(0.82)"><path d="M-8 -13 Q0 -16 8 -13 L8 13 Q0 16 -8 13Z" fill="#c8282e" stroke="#0a0612" stroke-width="2" stroke-linejoin="round"/>
<path d="M-8 -13 Q0 -16 8 -13 L8 13 Q0 16 -8 13Z" fill="none" stroke="#ffcf4a" stroke-width="1.6" transform="scale(.82)"/>
<circle r="3.2" fill="#ffcf4a" stroke="#0a0612" stroke-width="1.2"/><path d="M0 -10 V-4 M0 4 V10" stroke="#ffcf4a" stroke-width="1.6"/></g><g transform="translate(27 34) scale(0.95)"><path d="M-8 -13 Q0 -16 8 -13 L8 13 Q0 16 -8 13Z" fill="#e0363a" stroke="#0a0612" stroke-width="2" stroke-linejoin="round"/>
<path d="M-8 -13 Q0 -16 8 -13 L8 13 Q0 16 -8 13Z" fill="none" stroke="#ffd85a" stroke-width="1.6" transform="scale(.82)"/>
<circle r="3.2" fill="#ffd85a" stroke="#0a0612" stroke-width="1.2"/><path d="M0 -10 V-4 M0 4 V10" stroke="#ffd85a" stroke-width="1.6"/></g>
<path d="M22 22.4 Q24.3 21.2 26.6 21.2" stroke="#fff" stroke-width="1.1" fill="none" opacity=".5" stroke-linecap="round"/>`,
gunbreach: `<circle cx="27" cy="27" r="23" fill="#2a1a10"/>
<path d="M5 44 V24 Q5 10 27 8 Q49 10 49 24 V44Z" fill="#b88a52" stroke="#0a0612" stroke-width="2" stroke-linejoin="round"/>
<g fill="#3a2414" stroke="#0a0612" stroke-width="1.2"><path d="M6 44 V31 Q6 26 9.5 26 Q13 26 13 31 V44Z"/><path d="M41 44 V31 Q41 26 44.5 26 Q48 26 48 31 V44Z"/><path d="M9 22 V17 Q12 13.5 15 17 V22Z"/><path d="M39 22 V17 Q42 13.5 45 17 V22Z"/></g>
<path d="M27 11 Q39 13 39 18 L39 34 Q39 44 27 49 Q15 44 15 34 L15 18 Q15 13 27 11Z" fill="#5a6e8e" stroke="#0a0612" stroke-width="2" stroke-linejoin="round"/>
<path d="M27 14 Q36.5 15.5 36.5 19.5 L36.5 34 Q36.5 42 27 46 Q17.5 42 17.5 34 L17.5 19.5 Q17.5 15.5 27 14Z" fill="#8aa4c8"/>
<g transform="translate(27 32)"><path d="M-4.5 -3 V-6 Q-4.5 -10.5 0 -10.5 Q4.5 -10.5 4.5 -6 V-3" stroke="#0a0612" stroke-width="4.4" fill="none"/><path d="M-4.5 -3 V-6 Q-4.5 -10.5 0 -10.5 Q4.5 -10.5 4.5 -6 V-3" stroke="#4aa8ff" stroke-width="2.2" fill="none"/>
<rect x="-7" y="-3.5" width="14" height="11" rx="2" fill="#2a7ae0" stroke="#0a0612" stroke-width="2" stroke-linejoin="round"/><circle cy="1" r="1.8" fill="#0a1a3a"/><path d="M0 2 V5" stroke="#0a1a3a" stroke-width="1.6"/></g>
<g fill="#ffd24a" stroke="#4a2a04" stroke-width="1"><ellipse cx="16" cy="12" rx="3" ry="1.5" transform="rotate(-35 16 12)"/><ellipse cx="20" cy="9" rx="3" ry="1.5" transform="rotate(-20 20 9)"/><ellipse cx="24" cy="7.5" rx="3" ry="1.5" transform="rotate(-8 24 7.5)"/><ellipse cx="30" cy="7.5" rx="3" ry="1.5" transform="rotate(8 30 7.5)"/><ellipse cx="34" cy="9" rx="3" ry="1.5" transform="rotate(20 34 9)"/><ellipse cx="38" cy="12" rx="3" ry="1.5" transform="rotate(35 38 12)"/></g>
<path d="M20 17.5 Q23 15.6 26 15.6" stroke="#fff" stroke-width="1.2" fill="none" opacity=".55" stroke-linecap="round"/>`,
};

FOIL_FIELDS.ax.push('gBwk'); FOIL_PCT.add('gBwk');                       // Foil: 50 -> 75 %, nie ueber 100 %
for(const k in GBW_ARTS){ CARD_ART[k] = GBW_ARTS[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${GBW_ARTS[k]}</svg>`; }
c3Add({
  gtestudo:{name:'Testudo', rarity:'rare', cost:2, type:'block', block:18, selfOnly:true, ax:{gBwk:50}, up:{block:6}, upText:'24 Block', c3kw:['Bulwark'],
    c3txt:(s, x, b) => [`Gain ${C3V(x, b, 'gBwk')}% <span class="kwy">Bulwark</span>.`]},
  gunbreach:{name:'Unbreachable', rarity:'legendary', cost:3, type:'buff', block:10, selfOnly:true, buff:{key:'gBwkPerm', n:30},
    buffText:'Gain 100% Bulwark. Keep at most 30 Block.', buffTextUp:'Gain 100% Bulwark. Keep at most <b class="up">40</b> Block.',
    up:{buffN:10, block:3}, upText:'13 Block, max 40', c3kw:['Bulwark']},
}, 'knight', 'gladiator');

/* Testudo: Radius-Text nennt auch Bulwark. Unbreachable: die Sofort-Block-Zeile steht vor "Until the end of the fight:" (sonst wirkt sie wie Teil der Dauer-Wirkung) */
{ const _cd = cardDesc; cardDesc = function(c){ let r = _cd.apply(this, arguments);
    try { if(c && c.key === 'gtestudo') r = r.replace('</span></b> (most threatened)', ' and <span class="kwy">Bulwark</span></b> (most threatened)');
      if(c && c.key === 'gunbreach'){
      const m = r.match(/ (Gain (?:<b[^>]*>)?\d+(?:<\/b>)? <span class="kwy">Block<\/span>\.(?: <b class="up">[^<]*also gains? the Block[^<]*<\/b>)?)/);
      if(m) r = m[1] + ' ' + r.replace(m[0], '');
      const m2 = r.match(/ ?<b class="up">\d+ more heroe?s? also gains? the <span class="kwy">Block<\/span><\/b> \(most threatened\)\./);     // Radius: Block-Zeile mit nach vorn
      if(m2){ r = r.replace(m2[0], ''); r = r.replace(/<span class="tinydesc"/, m2[0].trim() + ' $&'); } } } catch(e){}
    return r; }; }

/* ---------- Status gBwkPerm: Obergrenze des dauerhaft behaltenen Blocks ---------- */
SVG.gBwkPermIcon = `<svg width="22" height="22" viewBox="0 0 40 40"><path d="M20 4 L34 9 V20 Q34 31 20 37 Q6 31 6 20 V9Z" fill="#5a6e8e" stroke="#0a0612" stroke-width="2.2" stroke-linejoin="round"/><path d="M20 8 L30.4 11.6 V20 Q30.4 28 20 33 Q9.6 28 9.6 20 V11.6Z" fill="#8aa4c8"/><path d="M15.6 21 V18.4 Q15.6 14 20 14 Q24.4 14 24.4 18.4 V21" stroke="#0a0612" stroke-width="4.4" fill="none"/><path d="M15.6 21 V18.4 Q15.6 14 20 14 Q24.4 14 24.4 18.4 V21" stroke="#ffd24a" stroke-width="2.2" fill="none"/><rect x="12.6" y="20.6" width="14.8" height="11" rx="2.2" fill="#2a7ae0" stroke="#0a0612" stroke-width="2"/><circle cx="20" cy="25" r="1.8" fill="#0a1a3a"/><path d="M20 26 V29" stroke="#0a1a3a" stroke-width="1.6" stroke-linecap="round"/></svg>`;
STATUS.gBwkPerm = {icon:'gBwkPermIcon', tip:(n, u) => { const k = u && u.bcopy && u.bcopy.gBwkPerm || 1, t = u && u.gBwTal || 0;
  return `Bulwark (until the end of the fight): at the start of your turn you keep your Block, up to ${n}.${t ? t < n ? ` ${t} of it from talents.` : ' From talents.' : ''}${k > 1 ? ` Played ${k}×.` : ''}`; }};
/* Ein gemeinsames Symbol (Nutzer 22.12.): Talente, die Block behalten (mfxSteady: Steadfast 5, Gladiator-Klassentalent 2), zeigen das Bulwark-Symbol und zaehlen mit Unbreachable zusammen (30 + 7 = 37).
   Intern bleiben es zwei Werte, gerechnet wird unveraendert in plCounter. */
{ const _sh = statusHTML; statusHTML = function(u){ const st = u && u.hero && u.status, tal = st && st.mfxSteady || 0; if(!tal) return _sh.apply(this, arguments);
    const status = {...st, gBwkPerm:(st.gBwkPerm || 0) + tal}; delete status.mfxSteady; return _sh.call(this, Object.assign(Object.create(Object.getPrototypeOf(u)), u, {status, gBwTal:tal})); }; }
STATUS_LABEL.gBwkPerm = 'Bulwark';
if(typeof BUFF_LEVEL_KEYS !== 'undefined' && BUFF_LEVEL_KEYS.gBwkPerm) delete BUFF_LEVEL_KEYS.gBwkPerm;     // Zahlen addieren (Regel 10)

/* ---------- Glossar: allgemeines Bulwark (Helden), getrennt vom Gem-Eintrag und vom Gegner-Status bulwark (hat kein Glossar) ---------- */
GLOSS_STATUS.push(['gBwkPermIcon', 'Bulwark', 'At the start of your next turn you keep a percentage of your Block instead of losing all of it. With Unbreachable you keep your Block for the rest of the fight, up to a limit. The highest source counts. Talents such as Steadfast add their Block on top.']);
try { KW_TERMS.Bulwark = ['Bulwark']; KW_TERMS['Bulwark (gem)'] = []; KW_SCAN = null; } catch(e){}

/* ---------- Testudo: gmBwk setzen (hoechster Wert), auch fuer Radius-Helden ---------- */
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, isT = !!(c && c.key === 'gtestudo'), before = h ? (h.cardsTurn || 0) : 0;
    let p = 0, bl0 = {};
    if(isT){ try { p = Math.min(100, (stats(c).ax || {}).gBwk || 0); for(const id in S.heroes) bl0[id] = S.heroes[id].block || 0; } catch(e){} }
    const r = await _pc.apply(this, arguments);
    try { if(isT && p > 0 && !PREVIEW && h && !h.dead && (h.cardsTurn || 0) > before){
      const rec = [h];
      for(const id in S.heroes){ const o = S.heroes[id]; if(o && !o.dead && o.hero !== false && (o.block || 0) > (bl0[id] || 0) && !rec.includes(o)) rec.push(o); }
      for(const o of rec) if(p > (o.status.gmBwk || 0)){ o.status.gmBwk = p; updateUnit(o); } }
    } catch(e){ console.error(e); }
    return r; }; }
/* ---------- Zugende: Unbreachable (Obergrenze) mit Gem/Testudo-Wert verrechnen (laeuft nach der Huelle von gem_bulwark.js) ---------- */
{ const _pl = plCounter; plCounter = function(h){
    let cap = 0, b0 = 0;
    try { if(h && !h.dead && !PREVIEW){ cap = h.status.gBwkPerm || 0; b0 = h.block || 0; } } catch(e){}
    const r = _pl.apply(this, arguments);
    try { if(cap > 0 && b0 > 0) h.gmBwkKeep = Math.max(h.gmBwkKeep || 0, Math.min(b0, cap)); } catch(e){ console.error(e); }
    return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { if(h){ delete h.status.gBwkPerm; if(h.bcopy) delete h.bcopy.gBwkPerm; } } catch(e){} return r; }; }
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune) return r;
    return g.type === 'bulwarkgem' && c.key === 'gtestudo' ? 'Already has Bulwark' : r; }; }
/* Koop: Pruefwert */
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const u of heroList()) if(u.status && u.status.gBwkPerm) t += 'gb' + u.id + ':' + u.status.gBwkPerm + ':' + ((u.bcopy && u.bcopy.gBwkPerm) || 1) + ';'; } catch(x){}
    return t; }; }
/* Counterstrike (Passiv, 21.12.): am Ende des eigenen Zuges (vor dem Gegnerzug) werden 33 % (Klassenknoten MCR: 40 %) des Blocks zum Bonusschaden */
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){ try { if(h && !PREVIEW) plCounterEnd(h); } catch(e){ console.error(e); } return _f.apply(this, arguments); }; }
try { KW_SCAN = null; } catch(e){}
