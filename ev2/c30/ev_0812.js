/* ===== EVENTS 08.12.: The Fairy Ring (Wald), The Sleepless Bell (Nacht), The Glass Storm (Wueste) + Event-Elite Bell Warden =====
   Entwurf: tools/entwurf_2026-12-07.md Teil 2. Szenen: c30/ev_scene_0812.js (EV0812_BG, generiert aus tools/entwurf_svg).
   Bilder des Grafikers: c30/ev_art_0812.js (EV0812_ART, EBA_ART.bellwarden/thebell/restlessdead), Vertrag + Platzhalter-Schluessel: tools/events_0812_keys.md.
   Fehlt ein Bild, zeichnet dieses Modul einen einfachen Platzhalter (Spiel laeuft trotzdem).
   Alle Zufaelle ueber rng()/pick()/shuffle() (koop-synchron), Zustand in S.event / e.elv / S.bellExtra (reine Daten).
   Bell Warden (nur ueber "Silence the Bell"): Warden + The Bell (eigenes Ziel, greift nie an). Toll 3,2,1: in der Runde mit Toll 1 laeutet die
   Glocke zu Beginn des Gegnerzugs (vor allen Angriffen): alle Helden verlieren ihren Block, ein Restless Dead steht auf. Glocke zerstoert:
   kein Laeuten mehr, die Toten verstummen, der Warden ist 2 Angriffe lang Silenced (-25 % Schaden). Warden faellt: die Glocke verstummt mit ihm.
   Hard: Glocke +20 % HP, Passive Funeral Toll (beim Laeuten zusaetzlich 1 Weak auf alle Helden, 2 Restless Dead). */
(() => {
const ART = (typeof EV0812_ART !== 'undefined' && EV0812_ART) || {};
const BGS = (typeof EV0812_BG !== 'undefined' && EV0812_BG) || {};
const K = '#1a0e04';
const fx = () => { try { return !PREVIEW && !FASTFWD && !gxOff(); } catch(x){ return false; } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const alive_ = () => heroList().filter(h => !h.dead);
const pct = (h, p) => Math.round(h.maxHp * p);

/* ---------- Szenen ---------- */
EVBG2.fairyring = () => (ART.bg && ART.bg.fairyring ? ART.bg.fairyring() : BGS.fairyring) || '';
EVBG2.sleeplessbell = () => (ART.bg && ART.bg.sleeplessbell ? ART.bg.sleeplessbell() : BGS.sleeplessbell) || '';
EVBG2.glassstorm = () => (ART.bg && ART.bg.glassstorm ? ART.bg.glassstorm() : BGS.glassstorm) || '';

/* ---------- Optionsbilder (64x64): Grafiker-Bild oder Platzhalter ---------- */
const PH = (c, inner) => `<svg viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="27" fill="#241a30" stroke="${c}" stroke-width="3"/>${inner}</svg>`;
const BELLP = (c, x = 0) => `<path d="M${32 + x} 14 Q${44 + x} 16 ${45 + x} 32 L${49 + x} 44 H${15 + x} L${19 + x} 32 Q${20 + x} 16 ${32 + x} 14Z" fill="${c}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="${32 + x}" cy="48" r="4" fill="#caa040" stroke="${K}" stroke-width="2.5"/>`;
const ICON_PH = {
  fairyDance:PH('#ff9ad8', `<ellipse cx="32" cy="44" rx="20" ry="7" fill="#d83aa8" stroke="${K}" stroke-width="2.5"/><path d="M22 38 l3 -10 l3 10 M36 40 l3 -12 l3 12" stroke="#ffe0f4" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="20" r="5" fill="#fff6a0" stroke="${K}" stroke-width="2"/>`),
  fairyOffer:PH('#ff9ad8', `<path d="M16 42 Q32 22 48 42Z" fill="#ff9ad8" stroke="${K}" stroke-width="3"/><circle cx="32" cy="30" r="8" fill="#ffc83a" stroke="${K}" stroke-width="2.5"/><circle cx="32" cy="30" r="4.5" fill="none" stroke="#a8680e" stroke-width="1.8"/>`),
  fairySwap:PH('#ff9ad8', `<path d="M14 26 H42 M34 18 L42 26 L34 34" stroke="#ffe0f4" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 40 H22 M30 32 L22 40 L30 48" stroke="#ff9ad8" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  bellSilence:PH('#ffd86a', `${BELLP('#e8b840')}<path d="M16 16 L48 52" stroke="#e8483a" stroke-width="5" stroke-linecap="round"/>`),
  bellRing:PH('#ffd86a', `${BELLP('#e8b840')}<path d="M32 4 V14" stroke="#7a5a2a" stroke-width="4"/><path d="M10 28 Q6 36 10 44 M54 28 Q58 36 54 44" stroke="#ffe8a0" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  bellPray:PH('#ffd86a', `<rect x="26" y="26" width="12" height="22" rx="2" fill="#f4ecd0" stroke="${K}" stroke-width="2.5"/><path d="M32 12 Q40 22 36 26 H28 Q24 22 32 12Z" fill="#ffb02a" stroke="#6a2a04" stroke-width="2.2"/><path d="M16 52 H48" stroke="#8a8a9a" stroke-width="4" stroke-linecap="round"/>`),
  glassWalk:PH('#7ad8f0', `<path d="M10 22 L26 28 M8 34 L24 36 M14 46 L28 42" stroke="#c8f4ff" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="22" r="5" fill="#2a3a4a" stroke="${K}" stroke-width="2"/><path d="M40 27 V42 M40 42 L34 52 M40 42 L46 52 M40 32 L32 38 M40 32 L48 36" stroke="#2a3a4a" stroke-width="4" stroke-linecap="round"/>`),
  glassStatue:PH('#7ad8f0', `<path d="M32 10 L44 24 L40 52 H24 L20 24Z" fill="#a8e8ff" stroke="${K}" stroke-width="3" stroke-linejoin="round" opacity=".9"/><path d="M30 14 L36 30 L28 40 L34 52" stroke="#2a5a7a" stroke-width="2.5" fill="none"/>`),
  glassShelter:PH('#7ad8f0', `<path d="M8 50 Q24 24 40 40 Q48 28 58 46 V54 H8Z" fill="#e8c070" stroke="${K}" stroke-width="3"/><path d="M14 30 Q32 14 50 30 L46 40 Q32 28 18 40Z" fill="#c85a4a" stroke="${K}" stroke-width="2.5"/>`),
};
for(const k in ICON_PH) EVI[k] = (ART.icons && ART.icons[k]) || ICON_PH[k];

/* ---------- Status-Symbole (16x18, viewBox 0 0 40 46) ---------- */
const ico = b => `<svg width="16" height="18" viewBox="0 0 40 46">${b}</svg>`;
const ST_PH = {
  toll:ico(`<path d="M20 5 Q31 7 32 22 L36 33 H4 L8 22 Q9 7 20 5Z" fill="#e8b840" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="37" r="4" fill="#caa040" stroke="${K}" stroke-width="2.4"/><path d="M20 1 V6" stroke="#7a5a2a" stroke-width="3"/>`),
  bwSilenced:ico(`<path d="M20 5 Q31 7 32 22 L36 33 H4 L8 22 Q9 7 20 5Z" fill="#8a8a98" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M5 5 L36 40" stroke="#d83a3a" stroke-width="4.5" stroke-linecap="round"/>`),
  hpFuneralToll:`<svg width="16" height="16" viewBox="0 0 40 40"><path d="M20 4 Q31 6 32 20 L36 30 H4 L8 20 Q9 6 20 4Z" fill="#6a5a8a" stroke="#14081e" stroke-width="2.6" stroke-linejoin="round"/><circle cx="20" cy="34" r="3.6" fill="#caa040" stroke="#14081e" stroke-width="2"/><path d="M14 12 Q20 10 26 12" stroke="#fff" stroke-width="1.5" fill="none" opacity=".4"/></svg>`,
};
for(const k in ST_PH) SVG[k === 'toll' ? 'ev_toll' : k === 'bwSilenced' ? 'ev_silenced' : k] = (ART.status && ART.status[k]) || ST_PH[k];
SVG.ev_tollIntent = (ART.status && ART.status.tollIntent) || SVG.ev_toll;
SVG.ev_tollSoon = (ART.status && ART.status.tollSoon) || SVG.ev_toll;

/* ---------- Gegnerfiguren: EBA_ART (Grafiker) oder Platzhalter ---------- */
const svgOf = (w, h, body) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="visible">${body}</svg>`;
const PHA = {
  bellwarden:(st = {}) => svgOf(180, 230, `<ellipse cx="90" cy="224" rx="52" ry="8" fill="#000" opacity=".3"/>
    <path d="M48 218 L60 96 Q90 66 120 96 L134 218Z" fill="${st.silenced ? '#6a6a7a' : '#6a3aa8'}" stroke="#140d0a" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="90" cy="74" r="25" fill="#d8c8a8" stroke="#140d0a" stroke-width="3.5"/>
    <path d="M60 82 Q56 38 90 36 Q124 38 120 82 Q104 62 90 62 Q76 62 60 82Z" fill="#3a2060" stroke="#140d0a" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="81" cy="76" r="3.2" fill="#140d0a"/><circle cx="99" cy="76" r="3.2" fill="#140d0a"/><path d="M82 90 Q90 94 98 90" stroke="#140d0a" stroke-width="2.6" fill="none"/>
    <g><path d="M52 120 L36 150" stroke="#3a2060" stroke-width="9" stroke-linecap="round"/><rect x="22" y="148" width="24" height="30" rx="4" fill="#e8b840" stroke="#140d0a" stroke-width="3"/><path d="M34 148 V138" stroke="#140d0a" stroke-width="3"/><ellipse cx="34" cy="163" rx="6" ry="9" fill="#fff0a0" opacity=".85"/></g>
    <g style="${st.swing ? 'transform:rotate(-30deg);transform-origin:128px 120px' : ''}"><path d="M128 120 L152 60" stroke="#7a4a22" stroke-width="7" stroke-linecap="round"/><circle cx="156" cy="52" r="15" fill="#caa040" stroke="#140d0a" stroke-width="3.5"/><path d="M149 47 Q154 43 160 45" stroke="#fff" stroke-width="2" fill="none" opacity=".4"/></g>`),
  thebell:(st = {}) => svgOf(130, 170, `<ellipse cx="65" cy="164" rx="40" ry="6" fill="#000" opacity=".3"/>
    <rect x="6" y="6" width="118" height="12" rx="3" fill="#5a3a22" stroke="#140d0a" stroke-width="3"/><path d="M65 18 V34" stroke="#3a2a1a" stroke-width="6"/>
    <g style="${st.ring ? 'transform:rotate(7deg);transform-origin:65px 20px' : ''}"><path d="M65 32 Q96 36 98 80 L110 128 H20 L32 80 Q34 36 65 32Z" fill="${st.cracked ? '#b8902e' : '#e8b840'}" stroke="#140d0a" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40 60 Q46 42 62 40" stroke="#fff" stroke-width="3" fill="none" opacity=".4" stroke-linecap="round"/><circle cx="65" cy="136" r="9" fill="#caa040" stroke="#140d0a" stroke-width="3"/>
    ${st.cracked ? '<path d="M70 38 L62 66 L74 84 L64 112" stroke="#140d0a" stroke-width="3.5" fill="none" stroke-linejoin="round"/>' : ''}</g>
    ${st.ring ? '<path d="M8 60 Q0 80 8 100 M122 60 Q130 80 122 100" stroke="#ffe8a0" stroke-width="4" fill="none" stroke-linecap="round"/>' : ''}`),
  restlessdead:(st = {}) => svgOf(112, 124, `<ellipse cx="56" cy="118" rx="30" ry="5" fill="#000" opacity=".3"/>
    <path d="M32 114 L38 62 Q56 48 74 62 L80 114Z" fill="#6a7a5e" stroke="#140d0a" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="56" cy="40" r="19" fill="#d8dccc" stroke="#140d0a" stroke-width="3.5"/><circle cx="49" cy="40" r="4.5" fill="#140d0a"/><circle cx="63" cy="40" r="4.5" fill="#140d0a"/><path d="M48 52 H64 M52 49 V55 M56 49 V55 M60 49 V55" stroke="#140d0a" stroke-width="2"/>
    <path d="M34 70 L18 94 M78 70 L96 92" stroke="#6a7a5e" stroke-width="7" stroke-linecap="round"/><path d="M34 70 L18 94 M78 70 L96 92" stroke="#140d0a" stroke-width="1.5" opacity=".4"/>`),
};
const artOf = (name, st) => (typeof EBA_ART !== 'undefined' && typeof EBA_ART[name] === 'function') ? EBA_ART[name](st) : PHA[name](st);
SVG.b_bellwarden = artOf('bellwarden', {}); SVG.b_thebell = artOf('thebell', {}); SVG.b_restlessdead = artOf('restlessdead', {});

/* ---------- Status ---------- */
const defST = (k, icon, tip, label, o = {}) => { STATUS[k] = Object.assign({icon, tip:(...a) => String(typeof tip === 'function' ? tip(...a) : tip).replace(/ ?Unremovable\.$/, ''), locked:true}, o); STATUS_LABEL[k] = label; try { LOCKED_BUFFS.add(k); } catch(x){} };
const TOLL_TXT = () => `At the start of the enemy turn, before anything attacks: every hero loses all Block and ${hardOn() ? '2 Restless Dead rise and every hero gets 1 Weak' : 'a Restless Dead rises'}.`;
defST('toll', 'ev_toll', n => `Toll ${n}: ${+n === 1 ? 'the Bell tolls this round.' : `the Bell tolls in ${n} rounds.`} ${TOLL_TXT()} Destroy the Bell to stop it. Unremovable.`, 'Toll', {show:(n, u) => n});
try { STATUS.toll.iconFor = u => (u && u.status && u.status.toll <= 1 ? 'ev_tollSoon' : 'ev_toll'); } catch(x){}
defST('bwSilenced', 'ev_silenced', n => `Silenced ${n}: the Bell is gone. The Bell Warden deals 25% less damage for ${n} more attack${+n === 1 ? '' : 's'}. Unremovable.`, 'Silenced');
defST('hpFuneralToll', 'hpFuneralToll', () => `Funeral Toll: when the Bell tolls, every hero also gets 1 Weak and 2 Restless Dead rise. The Bell has 20% more HP. Unremovable.`, 'Funeral Toll', {flag:true});
GLOSS_STATUS.push(['ev_toll', 'Toll', 'The Bell counts down 3, 2, 1. At 1 it tolls at the start of the enemy turn: every hero loses all Block and a Restless Dead rises. Destroying the Bell ends the tolling. Unremovable.'],
  ['ev_silenced', 'Silenced', 'The Bell is gone and the Bell Warden is muffled: 25% less damage for 2 attacks. Unremovable.'],
  ['hpFuneralToll', 'Funeral Toll', 'Hard difficulty. The Bell also gives every hero 1 Weak when it tolls, 2 Restless Dead rise instead of 1, and the Bell has 20% more HP. Unremovable.']);

/* ---------- Gegner ---------- */
const WD = 'The sexton of a graveyard that never sleeps. His bell tolls every third round: all your Block is gone, and the dead rise. Smash the Bell to silence it, and he fights muffled.';
const BD = 'It tolls every third round: all heroes lose their Block and a Restless Dead rises. It never attacks. Destroy it to lay the dead to rest and muffle the Warden.';
const tollN = u => 3 - (((u | 0) - 1) % 3);                                    // Toll fuer die Runde u (1 -> 3, 2 -> 2, 3 -> 1)
window.bwAI = e => [{atk:'front', dmg:13, name:'Clapper Swing'}, {atk:'normal', dmg:9, block:8, name:'Lantern Strike'}, {atk:'splash', dmg:8, name:'Dirge Sweep'}][((e.turn || 1) - 1) % 3];
window.bellAI = e => ((S.round || 0) + 1) % 3 === 0 ? {elx:'toll', name:'Toll the Bell'} : {name:'Swaying'};
BE.bellwarden = {id:'bellwarden', key:'b_bellwarden', name:'The Bell Warden', hp:85, passive:{}, desc:WD, ai:window.bwAI, elk:'bellwarden', flyer:false};
BE.thebell = {id:'thebell', key:'b_thebell', name:'The Bell', hp:30, passive:{}, desc:BD, ai:window.bellAI, elk:'thebell', flyer:false};
try { if(!window.basicAI && typeof basicAI === 'function') window.basicAI = basicAI; } catch(x){}   // Schnappschuss: Standard-KI der Diener muss als window-Funktion registrierbar sein
MINIONS.restlessdead = {key:'b_restlessdead', name:'Restless Dead', hp:[9, 12], atk:[3, 5], blk:[2, 3], atkChance:.8, minion:true, desc:'Woken by the Bell. Weak, but they keep coming.'};
const EVT = e => e.elv || (e.elv = {});
const bellOf = () => (S.enemies || []).find(o => o.elk === 'thebell' && !o.dead);
const wardenOf = () => (S.enemies || []).find(o => o.elk === 'bellwarden' && !o.dead);
{ const _me = makeEnemy;
  makeEnemy = function(t){
    const e = _me.apply(this, arguments);
    try {
      if(t && t.elk === 'thebell'){
        e.elk = 'thebell'; e.elite = false; EVT(e);
        e.hp = e.maxHp = Math.max(1, Math.round(evL([25, 30, 35, 40]) * partyHpMult() * easyF() * (hardOn() ? 1.2 : 1)));
        e.status.toll = 3; if(hardOn()) e.passive.hpFuneralToll = 1; }
      if(t && t.elk === 'bellwarden'){ e.elk = 'bellwarden'; EVT(e); }
    } catch(x){ console.error('ev0812 makeEnemy', x); }
    return e; }; }

/* Absicht: Glocken-Symbol und Text */
{ const _ih = intentHTML;
  intentHTML = function(e){
    const r = _ih.apply(this, arguments);
    try { const it = e && e.intent; if(!it || it.elx !== 'toll' || e.frozen || e.mindStun) return r;
      const h = hardOn(), ic = SVG.ev_tollIntent, txt = h ? 'Tolls at the start of the enemy turn: every hero loses all Block and gets <b>1</b> Weak, <b>2</b> Restless Dead rise' : 'Tolls at the start of the enemy turn: every hero loses all Block, a Restless Dead rises';
      r.html += `<span class="ip deb">${ic}</span>`;
      r.tip += (r.tip.endsWith(': ') ? '' : ', ') + txt.replace(/<[^>]+>/g, '');
      r.tipHtml += `<div class="tl"><span class="ti">${ic}</span><span>${txt}</span></div>`;
    } catch(x){}
    return r; }; }

/* Silenced: -25 % Schaden */
{ const _am = c3AtkMod;
  c3AtkMod = function(e, v){
    v = _am.apply(this, arguments);
    try { if(e && !e.hero && e.status && e.status.bwSilenced > 0) v = Math.max(1, Math.round(v * .75)); } catch(x){}
    return v; }; }

/* Toll-Zaehler zu Rundenbeginn */
{ const _sr = startRound;
  startRound = async function(){
    try { if(!PREVIEW){ const b = bellOf(); if(b){ const n = tollN((S.round || 0) + 1); b.status.toll = n; updateUnit(b); } } } catch(x){ console.error('ev0812 round', x); }
    return _sr.apply(this, arguments); }; }

/* Das Laeuten */
const tollDue = () => (S.enemies || []).find(o => o.elk === 'thebell' && !o.dead && o.intent && o.intent.elx === 'toll' && !o.intentDone && !o.frozen && !o.mindStun && EVT(o).rang !== S.round);
const boxOf = u => { try { return EATK_LIB.box(u); } catch(x){ return null; } };
async function doToll(b){
  const ev = EVT(b); ev.rang = S.round; b.intentDone = true;
  const hs = living(), hard = hardOn();
  if(fx()){
    ev.ring = 1; updateUnit(b);
    try { AUDIO.sfx('toll'); } catch(x){}
    try { const bx = boxOf(b); if(bx) EATK_LIB.fx(1500, p => (ART.fx && ART.fx.toll ? ART.fx.toll(p, bx.cx, bx.cy) : [0, 1, 2].map(i => { const q = Math.max(0, Math.min(1, p * 1.25 - i * .17)); return q > 0 ? `<circle cx="${bx.cx}" cy="${bx.cy}" r="${24 + q * 520}" fill="none" stroke="#ffd86a" stroke-width="${(7 * (1 - q) + 1).toFixed(1)}" opacity="${((1 - q) * .8).toFixed(2)}"/>` : ''; }).join(''))); } catch(x){}
    try { EATK_LIB.shake(5, 420); } catch(x){}
    await wait(520 / (OPT.speed || 1));
    for(const h of hs){ if(h.block > 0){ try { if(ART.fx && ART.fx.shatter) ART.fx.shatter(h); else { AX.sparks(h, ['#8ab4ff', '#dfe8ff', '#fff'], 10, {dist:46, sz:5, shape:'shard', spin:4, dur:520}); } AX.flash(h, '#ffd86a', {b:1.25, dur:300}); } catch(x){} } }
    await wait(260 / (OPT.speed || 1));
  }
  for(const h of hs){ h.block = 0; if(hard) applyStatus(h, 'weak', 1); updateUnit(h); }
  const n = hard ? 2 : 1;
  for(let k = 0; k < n; k++){
    const before = new Set(S.enemies);
    await summonMinion(b, 'restlessdead');
    const g = S.enemies.find(o => !before.has(o)), w = wardenOf();
    if(g && w){ const i = S.enemies.indexOf(g); S.enemies.splice(i, 1); S.enemies.splice(S.enemies.indexOf(w) + 1, 0, g); if(!PREVIEW && g.el && w.el) w.el.after(g.el); }
  }
  ev.ring = 0; updateUnit(b);
  try { renderHand(); } catch(x){}
}
{ const _ea = enemyAction;
  enemyAction = async function(e){
    if(PREVIEW || !e) return _ea.apply(this, arguments);
    try { const b = tollDue(); if(b) await doToll(b); } catch(x){ console.error('ev0812 toll', x); }
    if(e.elk === 'thebell' && e.intent && e.intent.elx === 'toll') return;      // hat schon geläutet (oder ist erstarrt)
    const r = await _ea.apply(this, arguments);
    try { if(e.elk === 'bellwarden' && e.status.bwSilenced > 0){ e.status.bwSilenced--; if(e.status.bwSilenced <= 0) delete e.status.bwSilenced; updateUnit(e); } } catch(x){}
    return r; }; }

/* Tod: Glocke -> Warden Silenced, Tote verstummen; Warden -> Glocke verstummt mit ihm */
{ const _ke = killEnemy;
  killEnemy = function(e){
    const was = e && e.dead, r = _ke.apply(this, arguments);
    try {
      if(e && !was && e.dead && !PREVIEW){
        if(e.elk === 'thebell'){
          const w = wardenOf();
          if(w){ w.status.bwSilenced = 2; updateUnit(w); if(fx()){ try { if(DBF_FX.bwSilenced) DBF_FX.bwSilenced(w, DBF_COL.bwSilenced || '#aeb0c0', 260); setTimeout(() => { try { AUDIO.sfx('dbf', {k:'bwSilenced'}); } catch(x){} }, 280); } catch(x){} } }
          if(fx()){ try { AUDIO.sfx('chime'); const bx = boxOf(e); if(bx && ART.fx && ART.fx.bellBreak) EATK_LIB.fx(1100, p => ART.fx.bellBreak(p, bx.cx, bx.cy)); else AX.sparks(e, ['#e8b840', '#fff0a0', '#caa040'], 16, {dist:70, sz:6, shape:'shard', spin:5, dur:700}); } catch(x){} }
        }
        if(e.elk === 'bellwarden'){ const b = bellOf(); if(b){ b.hp = 0; killEnemy(b); } }
      }
    } catch(x){ console.error('ev0812 kill', x); }
    return r; }; }

/* Figur folgt dem Zustand (nur Anzeige) */
function bwApply(u){
  if(PREVIEW || !u || !u.el || !u.elk) return;
  const nm = u.elk; if(nm !== 'bellwarden' && nm !== 'thebell') return;
  const sp = u.el.querySelector('.sprite'); if(!sp) return;
  const half = u.hp < u.maxHp * .5, st = {};
  if(nm === 'bellwarden'){ if(half) st.hurt = 1; if(u.status && u.status.bwSilenced > 0) st.silenced = 1; if(u.intent && !u.intentDone && u.intent.dmg) st.swing = 1; }
  else { if(EVT(u).ring) st.ring = 1; if(half) st.cracked = 1; }
  const sig = nm + JSON.stringify(st), cur = sp.querySelector(':scope > svg');
  if(cur && cur.dataset.eaSig === sig) return;
  const t = document.createElement('div'); t.innerHTML = artOf(nm, st); const nu = t.firstElementChild; if(!nu) return;
  nu.dataset.eaSig = sig; if(cur) cur.replaceWith(nu); else sp.prepend(nu);
}
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); try { if(u && !u.hero) bwApply(u); } catch(x){} return r; }; }

/* Angriffs-Animationen des Wardens (Schlag mit dem Klöppel) */
(() => { const A = window.EATK, L = window.EATK_LIB; if(!A || !L) return;
  const GD = ['#e8b840', '#fff0a0', '#caa040'], m = o => Object.assign({t:'melee', up:60, down:-35, lunge:46, lean:8, snd:'atk:hammer', trail:'#e8c860'}, o);
  A.bellwarden = {moves:{
    single:m({imp:{cols:GD, shape:['spark', 'shard'], n:9, spd:44, size:4, slash:'#fff0a0'}}),
    multi:m({alt:'back', imp:{cols:GD, shape:'spark', n:7, spd:40, size:3.6}}),
    splash:m({lunge:52, imp:{cols:GD, shape:['spark', 'shard'], n:10, spd:48, size:4.2, shake:3}}),
    area:{t:'slam', up:60, down:-30, shake:5, wave:{n:10, shape:'puff', cols:['#d8d8e8', '#a8a8b8'], size:6, h:30}},
    block:{t:'guard', up:30, shell:{kind:'hex', col:'#caa040', n:10}, snd:'block'},
    buff:{t:'power', col:'#e8b840', cols:GD, snd:'warcry'},
  }};
})();

/* ---------- Der Kampf ---------- */
EV3_VMOD.bell = (h, post) => {
  const g = evL([60, 75, 90, 105]); h.gold += g; post.gold += g;
  post.cardMin = 'rare'; post.cardKind = 'card'; post.cards = rewardChoices(h.id, 3, 'rare', 'card'); post.foils = post.cards.map(() => rollFoil());
};
EV3_AFTER.bell = () => {};
/* Ring it Louder: der naechste Kampf hat 1 Gegner mehr */
{ const _se = spawnEnemies;
  spawnEnemies = function(kind){
    const r = _se.apply(this, arguments);
    try { if(!PREVIEW && S.bellExtra && r && r.list && r.list.length){
        S.bellExtra = false;
        const sum = r.list.some(e => e.boss || e.ecls === 'summoner' || e.cls === 'summoner');
        if(r.list.length < MAX_ENEMIES - (sum ? 1 : 0)) r.list.unshift(...biomeExtras(S.room, 1, 1)); } } catch(x){ console.warn('ev0812 extra', x); }
    return r; }; }
{ const _rr = resetRunState; resetRunState = function(){ S.bellExtra = false; return _rr.apply(this, arguments); }; }

/* ======================================================================================= Events */
BIOME_EVENTS.forest.push('fairyring'); BIOME_EVENTS.night.push('sleeplessbell'); BIOME_EVENTS.desert.push('glassstorm');

const hitFx = (h, cols, shape = 'shard') => { if(!fx() || !mine(h.id)) return; try { AX.flash(h, cols[0], {b:1.35, dur:300}); AX.sparks(h, cols, 14, {dist:56, sz:5, shape, spin:4, dur:560}); } catch(x){} };
const FXQ = new Map();                                                     // h.id -> Promise der Anzeige (Zustand steht schon, nur die Folgeanimation wartet)
{ const _hp = ev2HeroPick;
  ev2HeroPick = async function(ev, h, o){
    const r = await _hp.apply(this, arguments);
    try { const p = h && FXQ.get(h.id); if(p){ FXQ.delete(h.id); if(alive_().every(x => ev.picks[x.id])) await p; } } catch(x){}   // nur der letzte Held haelt den Abschluss an, sonst laeuft die Anzeige nebenher
    return r; }; }

/* Karte zeigen: Upgrade (vorhandene Hammer-Animation) bzw. Foil (Enthuellung mit Glanz) */
async function upFx(h, cards, at){
  if(!fx() || !mine(h.id)) return; await wait(at);
  for(const c of cards){ try { const oe = makeCard({...c, upgraded:false}); gxUpgradeFx(oe, () => makeCard(c)); } catch(x){ continue; } await wait(2900 * gxK()); }
}
async function foilFx(h, c, at){
  if(!fx() || !mine(h.id)) return; await wait(at);
  try {
    const k = gxK(), T = 2600 * k, L = gxLayer('gxup', T + 80);
    L.innerHTML = '<div class="gxup-dim"></div>'; L.firstChild.animate([{opacity:0}, {opacity:1, offset:.08}, {opacity:1, offset:.9}, {opacity:0}], {duration:T, fill:'forwards'});
    const st = document.createElement('div'); st.className = 'gxup-card'; st.appendChild(makeCard({...c, foil:false})); L.appendChild(st);
    const sc = Math.min(innerWidth / 1280, innerHeight / 720) * 1.5; st.style.transform = `translate(-50%,-50%) scale(${sc})`;
    st.animate([{opacity:0, transform:`translate(-50%,-46%) scale(${sc * .9})`}, {opacity:1, transform:`translate(-50%,-50%) scale(${sc})`, offset:.1}, {opacity:1, transform:`translate(-50%,-50%) scale(${sc})`, offset:.9}, {opacity:0, transform:`translate(-50%,-50%) scale(${sc})`}], {duration:T, fill:'forwards'});
    setTimeout(() => { if(!L.isConnected) return;
      const ne = makeCard(c); ne.style.cssText += ';position:absolute;left:0;top:0;margin:0'; st.appendChild(ne);
      const rv = ne.animate([{clipPath:'circle(0% at 50% 50%)'}, {clipPath:'circle(75% at 50% 50%)'}], {duration:620 * k, easing:'cubic-bezier(.3,.6,.4,1)', fill:'forwards'});
      rv.onfinish = () => { const old = st.firstChild; if(old && old !== ne) old.remove(); ne.style.position = ''; ne.style.left = ''; ne.style.top = ''; ne.style.margin = ''; try { rv.cancel(); } catch(x){} ne.style.clipPath = ''; };
      ne.animate([{filter:'brightness(3) saturate(0)'}, {filter:'brightness(1.4)', offset:.4}, {filter:'none'}], {duration:900 * k});
      st.animate([{filter:'drop-shadow(0 0 0 rgba(255,154,216,0))'}, {filter:'drop-shadow(0 0 34px rgba(255,154,216,1))', offset:.3}, {filter:'drop-shadow(0 0 12px rgba(143,232,255,.6))'}], {duration:1200 * k, fill:'forwards'});
      const r = st.getBoundingClientRect();
      for(let i = 0; i < 26; i++){ const sp = document.createElement('i'); sp.className = 'gxup-spark'; sp.style.left = (r.left + r.width / 2) + 'px'; sp.style.top = (r.top + r.height / 2) + 'px'; L.appendChild(sp);
        const a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 190;
        sp.animate([{transform:'translate(0,0) scale(1)', opacity:1}, {transform:`translate(${Math.cos(a) * v}px,${Math.sin(a) * v}px) scale(.2)`, opacity:0}], {duration:(500 + Math.random() * 600) * k, easing:'cubic-bezier(.15,.6,.5,1)', fill:'forwards'}); }
      try { AUDIO.sfx('upgraded'); AUDIO.sfx('reveal'); } catch(x){}
    }, 700 * k);
    await wait(T);
  } catch(x){ console.error('ev0812 foilFx', x); }
}
const noBack = f => { try { if(typeof RW !== 'undefined') RW.noBack = 1; return f(); } finally { try { if(typeof RW !== 'undefined') RW.noBack = 0; } catch(x){} } };
const cardRar = c => (CARDS[c.key] || {}).rarity;
const cardTyp = c => (CARDS[c.key] || {}).type;
const swapOk = c => !!c && !(CARDS[c.key] || {}).token && cardTyp(c) !== 'curse' && ['common', 'uncommon', 'rare', 'epic'].includes(cardRar(c));
const swapWhy = c => cardTyp(c) === 'curse' ? 'Cursed card' : cardRar(c) === 'legendary' ? 'Already Legendary' : 'Cannot be traded';
const foilOk = c => !!c && !c.foil && cardTyp(c) !== 'curse' && !(CARDS[c.key] || {}).token;

/* ---------------------------------------------------------------- 1. The Fairy Ring (Wald, pro Held) */
Object.assign(EV2, {
  fairyring:{name:'The Fairy Ring', biome:'forest', ac:'#ff9ad8', mode:'hero',
    story:['Deep in the woods the trees step back and leave a clearing. A perfect ring of glowing mushrooms circles the grass, and tiny lights drift above it to a tune no one can quite hear.',
      'Shapes of light dance inside the ring and beckon you to join. The old stories warn that the fair folk are generous, but they never let a guest leave without taking something in return.'],
    rules:'Every hero chooses for themselves.',
    opts:ev => {
      const g = evL([40, 55, 70, 85]);
      return [
        {id:'dance', icon:'fairyDance', name:'Join the Dance', fx:'Upgrade 2 random cards. Take damage equal to 15% of your max HP.',
          off:h => !h.deck.some(canUpgrade) ? 'Nothing to upgrade' : h.hp <= pct(h, .15) ? 'Not enough HP' : ''},
        {id:'offer', icon:'fairyOffer', name:'Leave an Offering', fx:`Pay ${g} gold. Gain a random gem.`, off:h => h.gold < g ? 'Not enough gold' : ''},
        {id:'swap', icon:'fairySwap', name:'Trade with the Fae', fx:'Choose a card to lose. Gain a random card of the next higher rarity. Its gems return to your bag.',
          off:h => h.deck.length <= MIN_DECK ? `Deck needs more than ${MIN_DECK} cards` : !h.deck.some(swapOk) ? (h.deck.some(c => cardRar(c) === 'legendary') ? 'Already Legendary' : 'No card to trade') : ''},
        {id:'leave', name:'Step around the ring', fx:'', btn:true}]; }},
});
EV3_PICK.fairyring = (ev, h, o) => {
  const sn = GXS();
  if(o.id === 'dance'){
    const ups = shuffle(h.deck.filter(canUpgrade)).slice(0, 2); ups.forEach(c => { c.upgraded = true; });
    evHurt(h, pct(h, .15)); hitFx(h, ['#ff9ad8', '#fff', '#ffd8f0'], 'glint'); updateUnit(h);
    const T = GXE(sn, {title:'The dance', theme:'crystal', col:'#ff9ad8', notes:ups.map(c => `${cardName(c)} is upgraded`)}) || 0;
    if(fx() && mine(h.id)) FXQ.set(h.id, upFx(h, ups, T + 150));
  }
  if(o.id === 'offer'){
    const g = evL([40, 55, 70, 85]); h.gold -= g; floatText(h, `-${g} Gold`, 'dmg'); try { histGold(h, -g); } catch(x){}
    rwSrc('fairy ring offering'); h.gems.push(rollGem('gem', h)); updateCounters(); updateUnit(h);
    GXE(sn, {title:'An offering', theme:'crystal', col:'#ff9ad8'});
  }
  if(o.id === 'swap') ev.pend[h.id] = [{kind:'fairySwap'}];
};
EV3_ACT.fairyring = async (ev, a, h) => {
  if(a.op !== 'claim') return 'next';
  const q = h && ev.pend[h.id] && ev.pend[h.id][0]; if(!q || q.kind !== 'fairySwap') return 'next';
  const c = h.deck.find(x => x.id === a.card); if(!c || !swapOk(c) || h.deck.length <= MIN_DECK) return;
  const rar = RARITY_ORDER[RARITY_ORDER.indexOf(cardRar(c)) + 1];
  const pool = cardPool(h.id, h.spec).filter(k => CARDS[k].rarity === rar && !CARDS[k].token); if(!pool.length) return;
  const sn = GXS();
  noBack(() => { evRemoveCard(h, c.id); h.deck.push(newCard(pick(pool))); });
  ev.pend[h.id] = []; updateUnit(h);
  GXE(sn, {title:'A fair trade', theme:'crystal', col:'#ff9ad8', notes:['The Fae smile. Nobody can say who got the better deal.']});
  return ev2HeroCheck(ev);
};
{ const _ch = ev2ClaimHTML;
  ev2ClaimHTML = function(ev){
    const h = evMyHeroes().find(x => (ev.pend[x.id] || []).length), c = h && ev.pend[h.id][0];
    if(!c || c.kind !== 'fairySwap') return _ch.apply(this, arguments);
    return `<div class="evm ev2-claim"><div class="evm-head"><div><div class="evx-kicker">${EV2[ev.type].name}</div><h2>${h.name}: trade a card</h2></div></div>
      <p class="evx-note">Click a card to give it to the Fae. You get a random card of the next higher rarity. Its gems return to your bag.</p><div class="evm-scroll"><div class="cgrid ev2-cgrid" data-h="${h.id}"></div></div></div>`; };
  const _bd = ev2Bind;
  ev2Bind = function(ev){
    const r = _bd.apply(this, arguments);
    try {
      const h = evMyHeroes().find(x => (ev.pend[x.id] || []).length), c = h && ev.pend[h.id][0]; if(!c || c.kind !== 'fairySwap') return r;
      const grid = roomScreen.querySelector('.ev2-cgrid'); if(!grid) return r; grid.innerHTML = '';
      sortCards(h.deck).forEach(card => {
        const ok = swapOk(card), w = document.createElement('div'); w.className = 'ev-card'; const el = makeCard(card); w.appendChild(el);
        if(ok){ el.classList.add('pickable'); el.onclick = () => { if(busy()) return; try { gxPoofFx(el); el.style.visibility = 'hidden'; } catch(x){} setTimeout(() => dispatch({t:'ev', op:'claim', h:h.id, card:card.id}), 900); }; }
        else { el.style.opacity = .45; w.insertAdjacentHTML('beforeend', `<div class="evbtns"><span class="keys">${swapWhy(card)}</span></div>`); }
        grid.appendChild(w); });
      grid.querySelectorAll('.card').forEach(x => { try { fitCardDesc(x); } catch(e){} });
    } catch(x){ console.error('ev0812 claim ui', x); }
    return r; };
}

/* ---------------------------------------------------------------- 2. The Sleepless Bell (Nacht, Abstimmung) */
Object.assign(EV2, {
  sleeplessbell:{name:'The Sleepless Bell', biome:'night', ac:'#ffd86a', mode:'vote', caution:['leave', 'pray', 'ring', 'silence'],
    story:['A lonely bell tower rises above a graveyard, and its bell is swinging on its own. With every toll the soil on the graves trembles, and pale hands push up through the earth.',
      'Someone has to stop it before the whole yard wakes. Or you could ring it louder still and see what answers the call.'],
    rules:'The group votes. Silencing the bell starts a fight.',
    storyNow:ev => ev.resolved ? '<p class="evx-rules"><b>The bell rings louder.</b> Everyone takes their reward.</p>' : ''},
});
EV2_VOTES.sleeplessbell = ev => ev.resolved ? [] : [
  {id:'silence', icon:'bellSilence', name:'Silence the Bell', lines:['Fight the Bell Warden.', `Every hero gains ${evL([60, 75, 90, 105])} gold and chooses 1 of 3 Rare cards.`]},
  {id:'ring', icon:'bellRing', name:'Ring it Louder', lines:['Every hero takes damage equal to 10% of max HP and chooses 1 of 3 Epic cards.', 'The next fight has 1 extra enemy.']},
  {id:'pray', icon:'bellPray', name:'Pray for the Dead', lines:['All heroes heal 40% of max HP.', 'Every hero gets 1 Hex in the deck.']},
  {id:'leave', name:'Slip past', btn:true}];
EV3_DONE.sleeplessbell = ev => ev2Finish();
EV3_RESOLVE.sleeplessbell = async (ev, v) => {
  if(v === 'leave') return ev2Finish();
  if(v === 'silence'){
    await banner('The Bell Warden', 'He guards the bell. Break it before it wakes the dead.', 1600);
    return ev2Fight({ev:'bell', list:[{be:'bellwarden'}, {be:'thebell'}], special:{name:'The Bell Warden', desc:WD}, elite:true});
  }
  const sn = GXS();
  if(v === 'pray'){
    await bellPrayFx();   // 08.12. (Nutzer): kurze Gebets-Animation, Heilung 40 %
    alive_().forEach(h => { evHeal(h, .4); h.deck.push(newCard('hex')); floatText(h, '+1 Hex', 'status-f'); updateUnit(h); });
    GXE(sn, {title:'A prayer for the dead', theme:'curse', col:'#ffd86a', notes:['The dead rest easier. A Hex lingers.']});
    return ev2Finish();
  }
  if(v === 'ring'){
    ev.resolved = true; S.bellExtra = true;
    try { AUDIO.sfx('toll'); } catch(x){}
    if(fx()){ try { roomScreen.animate([{transform:'translate(0,0)'}, {transform:'translate(-6px,3px)'}, {transform:'translate(5px,-3px)'}, {transform:'translate(-3px,-2px)'}, {transform:'translate(0,0)'}], {duration:420, iterations:2}); } catch(x){} }
    alive_().forEach(h => { evHurt(h, pct(h, .1)); hitFx(h, ['#ffd86a', '#fff0a0', '#e8b840'], 'glint'); (ev.pend[h.id] = ev.pend[h.id] || []).push({kind:'cards', keys:evSpecCards(h, 'epic')}); updateUnit(h); });
    GXE(sn, {title:'The bell rings louder', theme:'curse', col:'#ffd86a', notes:['Something answers the call: the next fight has 1 extra enemy']});
  }
};

/* ---------------------------------------------------------------- 3. The Glass Storm (Wueste, pro Held) */
Object.assign(EV2, {
  glassstorm:{name:'The Glass Storm', biome:'desert', ac:'#7ad8f0', mode:'hero',
    story:['The wind turns and the horizon goes dark. This is no ordinary sandstorm: the sand has been burnt into glass, and the shards sing as they whirl past.',
      'A warrior of clear glass stands half buried in the dunes, frozen mid-stride. Whoever is caught in the storm comes out cut, but some swear they leave it changed.'],
    rules:'Every hero chooses for themselves.',
    opts:ev => [
      {id:'walk', icon:'glassWalk', name:'Walk into the Storm', fx:'Take damage equal to 20% of your max HP. A random card in your deck becomes Foil.',
        off:h => h.hp <= pct(h, .2) ? 'Not enough HP' : !h.deck.some(foilOk) ? 'No card without Foil' : ''},
      {id:'statue', icon:'glassStatue', name:'Break the Statue', fx:'Gain 2 random gems. Take damage equal to 10% of your max HP.', off:h => h.hp <= pct(h, .1) ? 'Not enough HP' : ''},
      {id:'shelter', icon:'glassShelter', name:'Shelter behind the Dunes', fx:'Heal 15% of your max HP.'}]},
});
EV3_PICK.glassstorm = (ev, h, o) => {
  const sn = GXS(), cy = ['#7ad8f0', '#c8f4ff', '#fff'];
  if(o.id === 'walk'){
    const c = pick(h.deck.filter(foilOk));
    evHurt(h, pct(h, .2)); hitFx(h, cy); if(c) c.foil = true; updateUnit(h);
    const T = GXE(sn, {title:'Into the storm', theme:'crystal', col:'#7ad8f0', notes:c ? [`${cardName(c)} is now Foil`] : []}) || 0;
    if(c && fx() && mine(h.id)) FXQ.set(h.id, foilFx(h, c, T + 150));
  }
  if(o.id === 'statue'){
    rwSrc('glass storm statue'); h.gems.push(rollGem('gem', h), rollGem('gem', h));
    evHurt(h, pct(h, .1)); hitFx(h, cy); updateCounters(); updateUnit(h);
    GXE(sn, {title:'The statue shatters', theme:'crystal', col:'#7ad8f0'});
  }
  if(o.id === 'shelter'){ evHeal(h, .15); updateUnit(h); GXE(sn, {title:'Shelter', theme:'heal', col:'#7ad8f0'}); }
};

/* ======================================================================================= Anzeige-Reste */
{ const st = document.createElement('style'); st.id = 'ev0812Css'; st.textContent = '.evx-fairyring,.evx-sleeplessbell,.evx-glassstorm{--evx-dummy:0}'; document.head.appendChild(st); }
window.EV0812 = {tollN, doToll, swapOk, foilOk};
})();

/* 08.12.: Gebets-Animation fuer "Pray for the Dead" (ca. 1,6 s, nur Optik): warmes Kerzenlicht, ein Lichtschein faellt herab,
   goldene Seelenlichter steigen von den Graebern auf und verblassen. */
async function bellPrayFx(){
  if(typeof PREVIEW !== 'undefined' && PREVIEW) return;
  try {
    if(!document.getElementById('bellPrayCss')){ const st = document.createElement('style'); st.id = 'bellPrayCss'; st.textContent = `
#bellPray{position:fixed;inset:0;z-index:9000;pointer-events:none;overflow:hidden;animation:bpFade 1.7s ease-in-out forwards}
#bellPray .bp-glow{position:absolute;left:50%;top:58%;width:70vmin;height:70vmin;margin:-35vmin 0 0 -35vmin;border-radius:50%;background:radial-gradient(circle,rgba(255,220,140,.55),rgba(255,190,90,.18) 40%,transparent 70%);animation:bpGlow 1.7s ease-in-out forwards}
#bellPray .bp-ray{position:absolute;left:50%;top:-10%;width:26vmin;height:80%;margin-left:-13vmin;background:linear-gradient(180deg,rgba(255,236,180,.0),rgba(255,230,160,.35) 45%,rgba(255,220,140,0));filter:blur(6px);transform-origin:top center;animation:bpRay 1.7s ease-out forwards}
#bellPray .bp-mote{position:absolute;bottom:18%;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle,#fff6d6,#ffd86a 55%,rgba(255,200,90,0) 72%);box-shadow:0 0 10px 3px rgba(255,214,110,.6);opacity:0;animation:bpRise 1.5s ease-out forwards}
@keyframes bpFade{0%{background:rgba(10,8,20,0)}25%{background:rgba(10,8,20,.35)}75%{background:rgba(10,8,20,.35)}100%{background:rgba(10,8,20,0)}}
@keyframes bpGlow{0%{opacity:0;transform:scale(.6)}35%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.15)}}
@keyframes bpRay{0%{opacity:0;transform:scaleY(.2)}40%{opacity:1;transform:scaleY(1)}100%{opacity:0;transform:scaleY(1)}}
@keyframes bpRise{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-42vh) scale(1.1)}}`; document.head.appendChild(st); }
    const o = document.createElement('div'); o.id = 'bellPray';
    let h = '<div class="bp-glow"></div><div class="bp-ray"></div>';
    for(let i = 0; i < 14; i++){ const x = 18 + (i * 61 % 64), d = (i % 7) * 0.08; h += `<div class="bp-mote" style="left:${x}%;animation-delay:${d}s"></div>`; }
    o.innerHTML = h; document.body.appendChild(o);
    try { AUDIO.sfx('chime'); } catch(e){}
    await new Promise(r => setTimeout(r, 1700)); o.remove();
  } catch(e){}
}
