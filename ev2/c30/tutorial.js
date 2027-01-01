/* ===== Tutorial, Ebene 1: geführter erster Kampf (Plan tutorial-plan.md, Stand 19.12.) =====
   Alles AUS, solange TUT_ENABLED false ist (und kein window.TUT_FORCE gesetzt wird): keine Erststart-Frage, kein geänderter
   "How to play"-Knopf, keine Tipps. Der Zustand liegt in eigenem Objekt TUTG (nicht in S), Speicher nur localStorage['dc-tips'].
   Im Tutorial sind alle anderen localStorage-Schreibzugriffe, abyssLog, Achievements, Run-Speicher und dc-seen gesperrt/zurückgesetzt. */
(() => {
const TUT_ENABLED = true;   /* Schalter: vom Nutzer am 20.12. fuer 0.9.13 freigegeben */
const avail = () => TUT_ENABLED || window.TUT_FORCE === true;
const TIPS_KEY = 'dc-tips';
const LS = (() => { try { return window.localStorage; } catch(e){ return null; } })() || {length:0, key:() => null, getItem:() => null, setItem(){}, removeItem(){}};   // gesperrter Speicher darf das Spiel nicht anhalten
const _lsSet = Storage.prototype.setItem, _lsRem = Storage.prototype.removeItem;
const G = window.TUTG = {on:false, step:-1, pressed:false, won:false, ended:false, hov:{}, lastAct:0, calmAt:0, started:0};

/* ---------- Speicher (nur dc-tips) ---------- */
function tipsLoad(){ try { const o = JSON.parse(LS.getItem(TIPS_KEY)); if(o && typeof o === 'object') return Object.assign({v:1, seen:[], intro:[], tutAsked:false, tutDone:false}, o); } catch(e){} return {v:1, seen:[], intro:[], tutAsked:false, tutDone:false}; }
function tipsSave(o){ try { _lsSet.call(LS, TIPS_KEY, JSON.stringify(o)); } catch(e){} }
function tipsSet(k, v){ const o = tipsLoad(); o[k] = v; tipsSave(o); }
window.tipsLoad = tipsLoad; window.tipsSet = tipsSet; window.tutAvail = avail;

/* ---------- Texte (EN, als Daten) ---------- */
const T = {
  askT: 'Play the tutorial?', askX: 'New to the Abyss? One short guided fight shows you the basics. It takes about 3 minutes.', askYes: 'Play tutorial', askNo: 'No thanks', askFoot: 'You can start it anytime from How to play.',
  chT: 'How to play', chPlay: 'Play the tutorial', chRead: 'Read the manual', chBack: 'Back',
  skip: 'Skip tutorial', skipQ: 'Skip the tutorial? You can replay it anytime from How to play.', skipYes: 'Skip', skipNo: 'Keep playing',
  hint: 'Try the glowing card first.',
  doneT: 'Tutorial complete', doneX: "You're ready for the Abyss. More tips will pop up the first time you meet something new.", doneRun: 'Start a run', doneMenu: 'Main menu'
};
const ORDER = ['axecleave', 'savageroar', 'deepwound', 'braceyourself', 'axecleave', 'recklessswing', 'axecleave', 'bloodfeast', 'bloodletting', 'braceyourself'];

/* ---------- Helfer ---------- */
const hero = () => S.heroes && S.heroes.knight;
const lily = () => (S.enemies || []).find(e => e.key === 'b_dewlily');
const arch = () => (S.enemies || []).find(e => e.key === 'b_reedarcher');
const handKeys = () => (hero() ? hero().hand : []).map(c => c.key);
const inHand = k => handKeys().includes(k);
const cardEls = () => [...document.querySelectorAll('#hand .card')].filter(el => el._card);
const cardEl = k => cardEls().find(el => el._card.key === k) || null;
const bannerUp = () => { const b = document.getElementById('banner'); return !!(b && b.classList.contains('show') && parseFloat(getComputedStyle(b).opacity) > .05); };
const now = () => performance.now();
/* Gegnerreihe rueckt nach einem Tod zusammen (c3Collapse: Wartezeit + Breiten-Animation): solange gilt die Lage nicht als ruhig, sonst wandern Absichten unter eine schon eingefrorene Blase */
const rowSettling = () => fgMoving() || [...document.querySelectorAll('#enemySide .unit')].some(e => e._c3col);
function calm(){ const ok = G.on && S.phase === 'hero' && !busy() && !bannerUp() && !((typeof DRAG !== 'undefined' && DRAG.active)) && !rowSettling(); if(!ok){ G.calmAt = 0; return false; } if(!G.calmAt) G.calmAt = now(); return now() - G.calmAt > 380; }
const hl = html => { try { return hsPassiveColor(html); } catch(e){ return html; } };
const sleepMs = ms => new Promise(r => setTimeout(r, ms));
const stageEl = () => document.getElementById('stage');
const gemScreenOn = () => { const g = document.getElementById('gemScreen'); return !!(g && g.classList.contains('show')); };
const gemmed = () => !!hero() && hero().deck.some(c => c.gems && c.gems.length);
const gemTarget = () => { const h = hero(); if(!h) return null; const c = h.deck.find(x => x.key === 'axecleave' && (!x.gems || !x.gems.length)) || h.deck.find(x => x.gems && x.gems.length); const w = c && document.querySelector(`#gsDeck .gs-wrap[data-cid="${c.id}"]`); return w ? (w.querySelector('.card') || w) : null; };
const gemmedEl = () => { const h = hero(), c = h && h.deck.find(x => x.gems && x.gems.length), w = c && document.querySelector(`#gsDeck .gs-wrap[data-cid="${c.id}"]`); return w ? (w.querySelector('.card') || w) : null; };
const markSeen = ids => { const o = tipsLoad(); ids.forEach(i => { if(!o.seen.includes(i)) o.seen.push(i); }); tipsSave(o); };

/* ---------- Schritte ---------- */
const A = () => arch();
const archDmg = () => { const a = A(); if(!a || !a.intent || !a.intent.dmg) return 12; try { return Math.max(0, attackValue(a, a.intent.dmg)); } catch(e){ return a.intent.dmg; } };
const STEPS = [
  {id:'welcome', text:"Welcome to the Abyss! Let's learn the basics in one short fight.", btn:"Let's go", block:true, center:true, when:() => calm() && S.round === 1 && hero() && hero().hand.length >= 5},
  {id:'hero', text:'This is your Barbarian. If his HP drops to 0, he falls.', btn:'Next', block:true, holes:() => [hero().el]},
  {id:'energy', text:'You get 5 Energy every turn. The blue number on a card is its Energy cost.', btn:'Next', block:true,
    holes:() => [hero().el.querySelector('.energy'), (cardEl('axecleave') || {querySelector:() => null}).querySelector('.cost')].filter(Boolean)},
  {id:'axe', allow:['axecleave'], holes:() => [cardEl('axecleave'), lily() && lily().el, ...(lily() && lily().el.querySelector('.dmgprev') ? [lily().el.querySelector('.dmgprev')] : [])].filter(Boolean),
    arrow:() => [cardEl('axecleave'), lily() && lily().el],
    text:() => (typeof DRAG !== 'undefined' && DRAG.active) ? 'See the skull? This hit defeats the Lily. Let go!' : "Drag Axe Cleave up into the fight. It's a Front Attack, so it hits the enemy in front.",
    done:() => !!lily() && lily().dead},
  {id:'defeated', text:'Defeated! A defeated enemy never makes its move.', btn:'Next', delayBtn:1000, holes:() => lily() ? [lily().el] : [], when:() => calm() && lily() && lily().dead, block:true},
  {id:'intent', text:() => `Enemies show their next move above their heads. The Archer will shoot you for ${archDmg()}. Hover the icon for details.`, holes:() => [A().el.querySelector('.intent')],
    done:() => G.hov.intent, fallbackBtn:6000, btn:'Next'},
  {id:'roar', allow:['savageroar'], text:'Play Savage Roar to weaken that shot.', holes:() => [cardEl('savageroar')], arrow:() => [cardEl('savageroar'), document.getElementById('arena')], done:() => !inHand('savageroar')},
  {id:'wound', allow:['deepwound'], text:'Now Deep Wound. Savage Roar makes it hit harder.', holes:() => [cardEl('deepwound'), A().el], arrow:() => [cardEl('deepwound'), A().el], done:() => !inHand('deepwound')},
  {id:'status', text:'Icons under the HP bars are buffs and debuffs. Hover one to see what it does.', holes:() => [A().el.querySelector('.statuses.sr-deb')], done:() => G.hov.status, fallbackBtn:6000, btn:'Next'},
  {id:'brace', allow:['braceyourself'], text:() => `This number shows the damage coming at you: ${archDmg()}. Play Brace Yourself to block it.`, holes:() => [hero().el.querySelector('.incoming'), cardEl('braceyourself')],
    arrow:() => [cardEl('braceyourself'), hero().el], done:() => !inHand('braceyourself') && hero().block > 0},
  {id:'blocked', text:'Fully blocked! If a hit would defeat a hero, a skull shows up here.', btn:'Next', block:true, holes:() => [hero().el.querySelector('.incoming')]},
  {id:'end', allowEnd:true, text:'No Energy left. Press End Turn or Space. Unplayed cards are discarded, unused Energy is saved.', holes:() => [document.getElementById('endTurn')], done:() => G.ended},
  {id:'enemy', silent:true, block:true, when:() => G.ended, done:() => S.round === 2 && calm()},
  {id:'buff', text:'New turn, new hand. This icon means the Archer buffs itself instead of attacking.', btn:'Next', block:true, holes:() => [A().el.querySelector('.intent')], when:() => S.round >= 2 && calm() && hero().hand.length >= 4},
  {id:'finish', allow:'*', allowEnd:true, nodim:true, anchor:() => A() && A().el,
    holes:() => G.idle20 && cardEl('recklessswing') ? [cardEl('recklessswing')] : [],
    text:() => S.round >= 3 ? 'Almost! The Archer is still standing. Finish it this turn.' : 'Finish it! Drag cards toward the Archer and look for the skull.', done:() => !!A() && A().dead},
  {id:'victory', text:"Victory! That's every fight in a nutshell: read the moves, spend Energy, block what hurts. Now for your rewards.", btn:'Next', block:true, center:true, when:() => G.won && !busy(), onDone:() => { G.rewardOn = true; Promise.resolve(G.realVictory()).then(() => setTimeout(() => { try { if(G.on && S.phase === 'post' && !document.querySelector('#overlay.show #reward .card') && !gemScreenOn()) postFlow(); } catch(e){ console.error(e); } }, 700)); }},
  {id:'rew', w:640, slot:[{x:320, y:614}], mark:['reward', 'rarity'], text:'Pick a card for your deck. The label under each card shows its rarity: rarer cards are stronger. Skip and Reroll are locked this time.', holes:() => [document.getElementById('reward')],
    when:() => S.phase === 'post' && !!document.querySelector('#overlay.show #reward .card') && !busy(), done:() => !!(S.post && S.post.knight && S.post.knight.picked)},
  {id:'gem', w:250, slot:[{x:1010, y:524}], mark:['gem_first', 'socket'], text:'You found a gem! Drag it onto a glowing card to socket it. The gem on an Attack adds damage.',
    holes:() => [document.querySelector('#gsBag .gxt'), gemTarget()].filter(Boolean), arrow:() => [document.querySelector('#gsBag .gxt'), gemTarget()],
    when:() => gemScreenOn() && !busy() && !!document.querySelector('#gsBag .gxt') && !!gemTarget(), done:() => { if(gemmed()){ if(!G.gemAt) G.gemAt = now(); return true; } return false; }},
  {id:'slots', w:250, slot:[{x:1010, y:524}], text:'Each card has 1 gem slot per rarity step. Only a Campfire can take a gem out again.', btn:'Next', block:true, holes:() => [gemmedEl()].filter(Boolean),
    when:() => gemScreenOn() && !busy() && gemmed() && G.gemAt && now() - G.gemAt > 1300},
  {id:'fuse', w:250, slot:[{x:1010, y:524}], mark:['fuse'], text:'This is the Fuse tab. Click it to combine gems.', holes:() => [document.querySelector('#gsTabs .gxtab[data-m="fuse"]')].filter(Boolean),
    when:() => gemScreenOn() && !busy(),
    done:() => { if(gsMode !== 'fuse') return false; if(!G.fuseGiven){ G.fuseGiven = true; const h = hero(); for(let i = 0; i < 3; i++) h.gems.push({id:uid++, type:'damage', tier:1, fleeting:false}); try { renderGemScreen(); } catch(e){} } return true; }},
  {id:'fuse2', w:250, slot:[{x:1010, y:524}], text:'Click the 3 Value gems to select them, then press Fuse. 3 gems of the same rarity become 1 gem of the next rarity. 3 of the same kind keep their kind, mixed kinds turn random.',
    /* erst die noch nicht gewaehlten Gems, bei 3/3 der Fuse-Knopf (Blase bleibt dabei fest: gleicher Text, Anker = ganze Reihe) */
    anchor:() => document.querySelector('#gsFuseView .gxf'),
    holes:() => { const row = document.querySelector('#gsFuseView .gxf'); if(!row) return []; const go = row.querySelector('.gxf-go'); if(go && !go.disabled) return [go]; return [...row.querySelectorAll('.gxt:not(.pick)')]; }, when:() => gemScreenOn() && !busy() && gsMode === 'fuse' && !!document.querySelector('#gsFuseView .gxf'), done:() => !!G.fused},
  {id:'leave', w:250, slot:[{x:1010, y:524}], text:'All set. Press Leave to head into the next fight.', holes:() => [document.getElementById('gsContinue')].filter(Boolean), when:() => gemScreenOn() && !busy(), done:() => G.fight === 2 && S.phase === 'hero'},
  {id:'go2', text:'Your turn now. No more hints. Good luck!', btn:"Let's go", block:true, center:true, when:() => G.fight === 2 && calm() && hero() && hero().hand.length >= 5, onDone:() => { G.free = true; }},
  {id:'free', free:true, allow:'*', allowEnd:true}
];
const COUNTED = STEPS.filter(s => !s.silent && !s.free);

/* ---------- Ebene (Blase, Abdunklung, Ringe, Pfeil) ---------- */
const CSS = `
#tutLayer{position:absolute;inset:0;z-index:50;pointer-events:none;font-family:Inter,system-ui,sans-serif}
#tutLayer .tutBlock{position:absolute;inset:0;pointer-events:auto}
#tutLayer svg.tutDim{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;transition:opacity .2s}
#tutLayer svg.tutDim.on{opacity:1}
#tutLayer .tutRing{position:absolute;border:3px solid #ffc93c;border-radius:10px;box-shadow:0 0 0 2px #0d0a1c,inset 0 0 0 2px #0d0a1c;pointer-events:none;animation:tutPulse 1.1s ease-in-out infinite;will-change:transform,opacity}
#tutLayer .tutRing.hurry{animation-duration:.55s}
#gemScreen .gxtab.off.tutHot{opacity:1}
@keyframes tutPulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(1.035)}}
#tutLayer svg.tutArrow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#tutLayer svg.tutArrow g{animation:tutBob 1s ease-in-out infinite}
@keyframes tutBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
#tutLayer .tutBub{position:absolute;box-sizing:border-box;width:330px;background:#2a2350;color:#f4efff;border:3px solid #0d0a1c;border-radius:12px 5px 12px 5px;box-shadow:4px 4px 0 #0d0a1c;padding:24px 16px 14px;pointer-events:auto;animation:tutPop .18s ease-out;font-size:15px;line-height:1.35}
@keyframes tutPop{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:scale(1)}}
#tutLayer .tutBub .tutPlate{position:absolute;left:-8px;top:-15px;transform:rotate(-3deg);font:400 14px 'KLilita','Lilita One','Arial Black',sans-serif;letter-spacing:.3px;color:#fff3d8;background:repeating-linear-gradient(178deg,rgba(0,0,0,0) 0 5px,rgba(60,30,10,.18) 5px 6px),linear-gradient(180deg,#b07a42 0%,#8a5628 100%);border:2.5px solid #1c1008;border-radius:5px;padding:0 9px 1px;box-shadow:0 3px 0 #1c1008;text-shadow:-1px -1px 0 #1c1008,1px -1px 0 #1c1008,-1px 1px 0 #1c1008,1px 1px 0 #1c1008}
#tutLayer .tutBub .tutTxt .kwy{color:#ffd860}
#tutLayer .tutBub .tutHint{margin-top:6px;color:#ffd860;font-weight:700}
#tutLayer .tutBub .tutBtns{display:flex;justify-content:flex-end;gap:8px;margin-top:10px}
#tutLayer .tutBub .tutBtns button{pointer-events:auto;width:auto!important;min-width:110px;flex:none}
#tutLayer .tutBub .tutBtns button:disabled{opacity:.45}
#tutLayer .tutBub i.tutTail{position:absolute;width:14px;height:14px;background:#2a2350;border:3px solid #0d0a1c;transform:rotate(45deg)}
#tutLayer .tutSkip{position:absolute;top:48px;right:10px;width:auto!important;min-width:0!important;padding:5px 14px;font-size:14px;pointer-events:auto}
#tutLayer .tutSkip.low{top:auto;bottom:10px;right:auto;left:10px}
#tutLayer .tutDlgBg{position:absolute;inset:0;background:rgba(8,6,18,.7);display:grid;place-items:center;pointer-events:auto;z-index:5}
#tutLayer .tutDlg{position:relative;width:380px;max-width:92%;box-sizing:border-box;background:#2a2350;color:#f4efff;border:3px solid #0d0a1c;border-radius:12px 5px 12px 5px;box-shadow:4px 4px 0 #0d0a1c;padding:26px 20px 16px;text-align:center;animation:tutPop .18s ease-out}
#tutLayer .tutDlg h2{margin:0 0 8px;font:400 24px 'KLilita','Lilita One','Arial Black',sans-serif;color:#ffd860;letter-spacing:.4px}
#tutLayer .tutDlg p{margin:0 0 14px;font-size:15px;line-height:1.4}
#tutLayer .tutDlg .foot{margin:12px 0 0;font-size:12.5px;opacity:.75}
#tutLayer .tutDlg .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
#hand .card.tutLock{filter:grayscale(.85) brightness(.62);cursor:not-allowed}
#hand .card.tutShake{animation:tutShake .45s}
@keyframes tutShake{0%,100%{translate:0}20%{translate:-6px 0}40%{translate:6px 0}60%{translate:-4px 0}80%{translate:4px 0}}
#endTurn.tutLock,.rewardbtns button.tutLock,#gsContinue.tutLock{filter:grayscale(.85) brightness(.7);cursor:not-allowed}
`;
function ensureCss(){ if(document.getElementById('tutCss')) return; const s = document.createElement('style'); s.id = 'tutCss'; s.textContent = CSS; document.head.appendChild(s); }
let L = null, dimPath = null, bubEl = null, ringEls = [], arrowEl = null, shownKey = '', blockEl = null, skipEl = null;
function layer(){
  ensureCss();
  if(L && L.isConnected) return L;
  L = document.createElement('div'); L.id = 'tutLayer';
  L.innerHTML = `<svg class="tutDim" viewBox="0 0 1280 720" preserveAspectRatio="none"><path fill="rgba(8,6,18,.7)" fill-rule="evenodd" d=""/></svg>`;
  dimPath = L.querySelector('path'); stageEl().appendChild(L); return L;
}
function rectOf(el){ const sc = stageScale(), st = stageEl().getBoundingClientRect(), r = el.getBoundingClientRect(); return {x:(r.left - st.left) / sc, y:(r.top - st.top) / sc, w:r.width / sc, h:r.height / sc}; }
/* Leuchtrahmen/Loch: ganze sichtbare Flaeche inkl. herausragender Teile (Kostenkugel, Nummern-Abzeichen, Hover-Vergroesserung), hoechstens 60 px ueber den Rand hinaus */
function fullRect(el){
  const sc = stageScale(), st = stageEl().getBoundingClientRect(), b = el.getBoundingClientRect();
  let l = b.left, t = b.top, r = b.right, bo = b.bottom; const m = 60 * sc;
  el.querySelectorAll('*').forEach(d => { const q = d.getBoundingClientRect(); if(q.width < 2 || q.height < 2) return;
    l = Math.min(l, Math.max(q.left, b.left - m)); t = Math.min(t, Math.max(q.top, b.top - m)); r = Math.max(r, Math.min(q.right, b.right + m)); bo = Math.max(bo, Math.min(q.bottom, b.bottom + m)); });
  return {x:(l - st.left) / sc, y:(t - st.top) / sc, w:(r - l) / sc, h:(bo - t) / sc};
}
window.tutRectOf = rectOf;
const ovl = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
function setDim(rects, full){
  const svg = L.querySelector('svg.tutDim'), H = stageH(); svg.setAttribute('viewBox', `0 0 1280 ${H}`);
  let d = `M0 0H1280V${H}H0Z`;
  for(const r of rects){ const x = r.x - 8, y = r.y - 8, w = r.w + 16, h = r.h + 16, q = 9; d += `M${x + q} ${y}H${x + w - q}Q${x + w} ${y} ${x + w} ${y + q}V${y + h - q}Q${x + w} ${y + h} ${x + w - q} ${y + h}H${x + q}Q${x} ${y + h} ${x} ${y + h - q}V${y + q}Q${x} ${y} ${x + q} ${y}Z`; }
  dimPath.setAttribute('d', d); svg.classList.toggle('on', !!full);
}
/* nebeneinander liegende Ziele (gleiche Zeile, Luecke <= 24 px) zu einem gemeinsamen Rahmen zusammenfassen (Nutzer 21.12.: ein Ring um alle Gems statt einer je Gem) */
function mergeRow(rs){
  rs = rs.map(r => ({x:r.x, y:r.y, w:r.w, h:r.h}));
  for(let i = 0; i < rs.length; i++) for(let j = i + 1; j < rs.length; j++){ const a = rs[i], b = rs[j];
    const vo = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y), gap = Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w);
    if(vo >= .5 * Math.min(a.h, b.h) && gap <= 24){ const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); rs[i] = {x, y, w:Math.max(a.x + a.w, b.x + b.w) - x, h:Math.max(a.y + a.h, b.y + b.h) - y}; rs.splice(j, 1); j = i; } }
  return rs;
}
function setRings(rects, hurry){
  while(ringEls.length < rects.length){ const r = document.createElement('div'); r.className = 'tutRing'; L.appendChild(r); ringEls.push(r); }
  ringEls.forEach((el, i) => { const r = rects[i]; if(!r){ el.style.display = 'none'; return; } el.style.display = ''; el.classList.toggle('hurry', !!hurry);
    el.style.left = (r.x - 8) + 'px'; el.style.top = (r.y - 8) + 'px'; el.style.width = (r.w + 16) + 'px'; el.style.height = (r.h + 16) + 'px'; });
}
let arrowPts = null;   /* Punkte auf der Pfeilkurve: die Blase darf den Pfeil nicht ueberdecken */
function setArrow(pair){
  if(!pair){ arrowPts = null; if(arrowEl) arrowEl.style.display = 'none'; return; }
  if(!arrowEl){ arrowEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); arrowEl.setAttribute('class', 'tutArrow'); L.appendChild(arrowEl); }
  const a = rectOf(pair[0]), b = rectOf(pair[1]);
  if(a.w < 3 || a.h < 3 || b.w < 3 || b.h < 3){ arrowPts = null; arrowEl.style.display = 'none'; return; }   /* unsichtbares Ende (z. B. verstecktes Panel) -> Pfeil liefe von 0,0 ueber die HUD */
  arrowEl.style.display = ''; arrowEl.setAttribute('viewBox', `0 0 1280 ${stageH()}`);
  const x1 = a.x + a.w / 2, y1 = a.y + 4, x2 = b.x + b.w / 2, y2 = b.y + b.h * .55;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const ex = x2 - ux * 30, ey = y2 - uy * 30, cx = (x1 + ex) / 2 + 40, cy = (y1 + ey) / 2 - 60;
  const curve = (y0, out) => { const ddx = x2 - x1, ddy = y2 - y0, l = Math.hypot(ddx, ddy) || 1, qx = x2 - ddx / l * 30, qy = y2 - ddy / l * 30, kx = (x1 + qx) / 2 + 40, ky = (y0 + qy) / 2 - 60;
    for(let i = 0; i <= 24; i++){ const t = i / 24, u = 1 - t; out.push([u * u * x1 + 2 * u * t * kx + t * t * qx, u * u * y0 + 2 * u * t * ky + t * t * qy]); } return out; };
  arrowPts = curve(y1, []);
  /* Pfeil von einer Handkarte: beim Hover/Ziehen hebt sich die Karte und der Pfeilanfang mit -> auch die andere Lage freihalten, sonst muesste die Blase ausweichen */
  if(pair[0].matches && pair[0].matches('#hand .card')) curve(pair[0].matches(':hover,.keephov,.selected,.dragging,.playing') ? y1 + HAND_LIFT : y1 - HAND_LIFT, arrowPts);
  const ang = Math.atan2(ey - cy, ex - cx), h1 = [ex - Math.cos(ang - .45) * 20, ey - Math.sin(ang - .45) * 20], h2 = [ex - Math.cos(ang + .45) * 20, ey - Math.sin(ang + .45) * 20];
  arrowEl.innerHTML = `<g><path d="M${x1} ${y1}Q${cx} ${cy} ${ex} ${ey}" fill="none" stroke="#0d0a1c" stroke-width="9" stroke-linecap="round" stroke-dasharray="14 10"/><path d="M${x1} ${y1}Q${cx} ${cy} ${ex} ${ey}" fill="none" stroke="#ffc93c" stroke-width="5" stroke-linecap="round" stroke-dasharray="14 10"/>
    <path d="M${h1[0]} ${h1[1]}L${ex} ${ey}L${h2[0]} ${h2[1]}" fill="none" stroke="#0d0a1c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M${h1[0]} ${h1[1]}L${ex} ${ey}L${h2[0]} ${h2[1]}" fill="none" stroke="#ffc93c" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
function fillBtns(bx, btns){ bx.innerHTML = ''; (btns || []).forEach(b => { const e = document.createElement('button'); e.className = 'mbtn ' + (b.sec ? 'b-sec' : 'b-pri'); e.textContent = b.t; e.id = b.id || ''; if(b.dis) e.disabled = true; e.onclick = ev => { ev.stopPropagation(); b.fn(); }; bx.appendChild(e); }); }
function buildBubble(plate, html, btns, w, resv){
  if(bubEl) bubEl.remove();
  bubEl = document.createElement('div'); bubEl.className = 'tutBub'; if(w) bubEl.style.width = w + 'px';
  if(!(G.bp && G.bp.step === G.step)) bubEl.style.visibility = 'hidden';   /* neuer Schritt: erst zeigen, wenn der Platz feststeht (placeBubble) */
  bubEl.innerHTML = `<div class="tutPlate"></div><div class="tutTxt"></div><div class="tutHint" style="display:none">${T.hint}</div><div class="tutBtns"></div><i class="tutTail"></i>`;
  bubEl.querySelector('.tutPlate').textContent = plate; bubEl.querySelector('.tutTxt').innerHTML = html;
  const bx = bubEl.querySelector('.tutBtns'); fillBtns(bx, btns);
  L.appendChild(bubEl);
  /* Platz fuer spaeter Hinzukommendes freihalten (Knopf nach fallbackBtn, Hinweis nach falscher Karte): die Blase waechst nach unten und soll dabei nichts ueberdecken */
  bubEl._resv = 0;
  if(resv){ const h0 = bubEl.offsetHeight, hn = bubEl.querySelector('.tutHint'), hd = hn.style.display; let t = null;
    if(resv.hint) hn.style.display = '';
    if(resv.btn && !bx.children.length){ t = document.createElement('button'); t.className = 'mbtn b-pri'; t.textContent = resv.btn; bx.appendChild(t); }
    bubEl._resv = Math.max(0, bubEl.offsetHeight - h0); hn.style.display = hd; if(t) t.remove(); }
  return bubEl;
}
/* ---------- Platzierung: harte Hindernisse (HP-Leisten, Absichten, Status, Titel, Knoepfe ...) und freie Stelle per Raster ---------- */
const visEl = el => { if(!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if(r.width < 3 || r.height < 3) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > .05; };
const FIGHT_HARD = '.unit .hp,.unit .intent,.unit .statuses,.unit .incoming,.unit .energy,.unit .uname,.unit .blockb,.unit .dmgprev,.unit .servants,.unit .shiftctr,.unit .hudstack > *,#endTurn,#drawPile,#discardPile,#leftDock .hsw,.tutSkip';
const HAND_LIFT = 136;   /* #hand .card:hover/.selected: translateY(-104..-118px) scale(1.08..1.1) -> Oberkante ~133 px hoeher */
const SCREEN_LEAF = 'h1,h2,h3,p,button,.card,.door,.ev2-obj,.evx-opt,.ar-item,.rp,.gt,.gxt,.herohead,.mrow,.campopt,.gxtab,.shx-head,small';
function hardRects(){
  const out = [{x:0, y:0, w:1280, h:56}], add = (sel, root) => (root || document).querySelectorAll(sel).forEach(el => { if(el.closest('#tutLayer,#tipLayer') && !el.classList.contains('tutSkip')) return; if(!visEl(el)) return; const r = rectOf(el); if(r.w > 3 && r.h > 3) out.push(r); });
  const gem = document.getElementById('gemScreen'), ov = document.getElementById('overlay'), rs = document.getElementById('roomScreen');
  if(gem && gem.classList.contains('show')) { add('#gsKick,#gsTitle,#gsTabs button,#gsHint,#gsContinue,#gsBag .gxt,#gsDeck .card,.tutSkip'); }
  else if(ov && ov.classList.contains('show')) { add(SCREEN_LEAF, document.getElementById('panel')); add('.tutSkip'); }
  else if(rs && rs.classList.contains('show')) { add(SCREEN_LEAF, rs); add('.tutSkip'); }
  else { add(FIGHT_HARD);
    /* rs = Vorhalteflaeche (erscheint erst spaeter): findSpot meidet sie, gibt sie aber auf, wenn sonst kein freier Platz bleibt */
    /* Handkarten mit ihrer Hover-/Zieh-Anhebung: sonst liegt die Blase knapp ueber der Hand und die angehobene Karte schiebt sich darunter */
    document.querySelectorAll('#hand .card').forEach(el => { if(!visEl(el)) return; const r = rectOf(el); if(r.w < 4) return; out.push(r); if(!el.matches(':hover,.keephov,.selected,.dragging,.playing')) out.push({x:r.x - 8, y:r.y - HAND_LIFT, w:r.w + 16, h:HAND_LIFT + 8, rs:1}); });
    /* Schadensvorschau (.dmgprev, top:-30px ueber dem Gegner) erscheint erst beim Ziehen einer Karte: ihren Platz vorher freihalten */
    document.querySelectorAll('#enemySide .unit:not(.dead)').forEach(u => { if(!visEl(u)) return; const r = rectOf(u); out.push({x:r.x + r.w / 2 - 50, y:r.y - 34, w:100, h:30, rs:1}); }); }
  return out;
}
const rgap = (a, b) => Math.hypot(Math.max(0, Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w))), Math.max(0, Math.max(a.y - (b.y + b.h), b.y - (a.y + a.h))));
/* o: {anchor, extra:[rect], pref:{x,y}, slots:[{x,y}]} -> {x,y,hit} */
function findSpot(bw, bh, o){
  o = o || {}; const all = hardRects().concat(o.extra || []), sp = spotIn(bw, bh, o, all);
  if(sp.hit > 0 && all.some(h => h.rs)){ const sp2 = spotIn(bw, bh, o, all.filter(h => !h.rs)); if(sp2.hit === 0) return sp2; }
  return sp;
}
function spotIn(bw, bh, o, hard){
  const W = 1280, H = stageH();
  const hitOf = r => { let t = 0; for(const h of hard) t += ovl(r, h); return t; };
  /* das Holzschild ragt 16 px ueber und 8 px links aus der Blase heraus: gehoert zur belegten Flaeche */
  const box = (x, y) => ({x:x - 12, y:y - 22, w:bw + 12, h:bh + 22});
  for(const sl of (o.slots || [])){ if(sl.y + bh <= H - 4 && sl.x + bw <= W - 4 && hitOf(box(sl.x, sl.y)) === 0) return {x:sl.x, y:sl.y, hit:0}; }
  const soft = [...document.querySelectorAll('#playerSide .unit,#enemySide .unit:not(.dead)')].filter(visEl).map(rectOf);
  const a = o.anchor, pref = o.pref || (a ? null : {x:(W - bw) / 2, y:74});
  let best = null;
  for(let y = 74; y <= H - bh - 6; y += 8) for(let x = 14; x <= W - bw - 6; x += 4){
    const r = {x, y, w:bw, h:bh}, hit = hitOf(box(x, y)); if(best && best.hit === 0 && hit > 0) continue;
    let sc = pref ? Math.hypot(x - pref.x, y - pref.y) : rgap(r, a) * 3 + Math.hypot(x + bw / 2 - (a.x + a.w / 2), y + bh / 2 - (a.y + a.h / 2)) * .08;
    for(const u of soft) sc += ovl(r, u) * .02;
    if(!best || (hit === 0 && best.hit > 0) || (hit === best.hit ? sc < best.sc : hit < best.hit && best.hit > 0)) best = {x, y, hit, sc};
  }
  return best || {x:(W - bw) / 2, y:74, hit:1};
}
window.tutFindSpot = findSpot; window.tutHardRects = hardRects;
function placeBubble(anchor, holes, center, slots){
  const W = 1280, H = stageH(), bw = bubEl.offsetWidth, bh0 = bubEl.offsetHeight, bh = bh0 + (bubEl._resv || 0), tail = bubEl.querySelector('.tutTail');
  const sig = [bw, bh, H, S.phase, anchor ? [anchor.x | 0, anchor.y | 0, anchor.w | 0, anchor.h | 0].join() : '', holes.map(r => [r.x | 0, r.y | 0, r.w | 0, r.h | 0].join()).join('/'), center ? 1 : 0, arrowPts ? arrowPts.map(p => (p[0] | 0) + ',' + (p[1] | 0)).join(' ') : ''].join('|');
  if(bubEl._sig === sig && now() - bubEl._sigT < 500) return;
  bubEl._sig = sig; bubEl._sigT = now();
  const pad = (r, g) => ({x:r.x - g, y:r.y - g, w:r.w + 2 * g, h:r.h + 2 * g}), extra = holes.map(r => pad(r, 8));
  if(anchor && !center) extra.push(pad(anchor, 6));
  if(arrowPts) arrowPts.forEach(p => extra.push({x:p[0] - 12, y:p[1] - 12, w:24, h:24}));
  /* fester Platz je Schritt (auch wenn die Blase neu gebaut wird, z. B. Knopf erscheint): die bisherige Stelle bleibt, solange sie frei ist */
  const bp = G.bp && G.bp.step === G.step ? G.bp : null, prev = bp ? [{x:bp.x, y:bp.y}] : [];
  const onArrow = q => !!arrowPts && arrowPts.some(p => p[0] > q.x - 22 && p[0] < q.x + bw + 10 && p[1] > q.y - 30 && p[1] < q.y + bh + 10);
  const sp = findSpot(bw, bh, {anchor:center ? null : anchor, extra, pref:center ? {x:(W - bw) / 2, y:(H - bh) / 2 - 20} : null, slots:prev.concat(slots || [])});
  /* kurz belegte Stelle (Todes-/Treffer-Animation): erst nach 900 ms dauerhafter Belegung umziehen */
  /* sichtbare Blase bleibt fest (Nutzer 20.12.): nur wenn der eigene Zeigepfeil durch sie liefe, zieht sie um */
  const vis0 = bubEl.style.visibility !== 'hidden';
  if(vis0 && prev.length && (sp.x !== prev[0].x || sp.y !== prev[0].y) && !onArrow(prev[0])){ sp.x = prev[0].x; sp.y = prev[0].y; }
  /* neue Blase: erst sichtbar, wenn ihr Platz 350 ms feststeht (Pfeil/Karten fliegen gerade ein) */
  if(!vis0){
    if(!bp || bp.x !== sp.x || bp.y !== sp.y) G.bpT = now();
    bubEl._sig = '';
    if(now() - G.bpT >= 350 && !bubEl._hold) bubEl.style.visibility = '';   /* _hold: Knopf noch grau (delayBtn) -> erst mit aktivem Knopf zeigen */
  }
  G.bp = {step:G.step, x:sp.x, y:sp.y};
  bubEl.style.left = sp.x + 'px'; bubEl.style.top = sp.y + 'px';
  /* Spitze zum Ziel */
  if(anchor && !center){
    const cx = sp.x + bw / 2, cy = sp.y + bh0 / 2, ax = anchor.x + anchor.w / 2, ay = anchor.y + anchor.h / 2, dx = ax - cx, dy = ay - cy;
    tail.style.display = '';
    if(Math.abs(dx) / bw > Math.abs(dy) / bh0){ const right = dx > 0; tail.style.top = Math.max(14, Math.min(bh0 - 28, ay - sp.y - 7)) + 'px'; tail.style.left = right ? (bw - 9) + 'px' : '-9px'; tail.style.borderWidth = right ? '3px 3px 0 0' : '0 0 3px 3px'; tail.style.bottom = ''; }
    else { const down = dy > 0; tail.style.left = Math.max(14, Math.min(bw - 28, ax - sp.x - 7)) + 'px'; tail.style.top = down ? (bh0 - 9) + 'px' : '-9px'; tail.style.borderWidth = down ? '0 3px 3px 0' : '3px 0 0 3px'; }
  } else tail.style.display = 'none';
}
function clearVisuals(){
  if(bubEl){ bubEl.remove(); bubEl = null; }
  document.querySelectorAll('.tutHot').forEach(e => e.classList.remove('tutHot'));
  if(blockEl) blockEl.style.display = 'none';
  if(L){ setRings([]); setArrow(null); setDim([], false); }
  shownKey = '';
}

/* ---------- Dialoge ---------- */
function dlg(title, text, btns, foot, art){   /* art: Bild aus SCRA (scr_art.js), Rahmen und Aussehen in screens1.css */
  layer(); closeDlg();
  const bg = document.createElement('div'); bg.className = 'tutDlgBg'; bg.id = 'tutDlgBg';
  let pic = ''; try { pic = SCRA[art || 'yard'](); } catch(e){}
  bg.innerHTML = `<div class="tutDlg s1-tut"><div class="tutArt">${pic}</div><h2></h2><p></p><div class="row${btns.length > 2 ? ' col' : ''}"></div>${foot ? '<p class="foot"></p>' : ''}</div>`;
  bg.querySelector('h2').textContent = title; bg.querySelector('p').textContent = text; if(!text) bg.querySelector('p').remove(); if(foot) bg.querySelector('.foot').textContent = foot;
  const row = bg.querySelector('.row');
  btns.forEach(b => { const e = document.createElement('button'); e.className = 'mbtn ' + (b.sec ? 'b-sec' : 'b-pri'); e.textContent = b.t; e.onclick = ev => { ev.stopPropagation(); closeDlg(); b.fn && b.fn(); }; row.appendChild(e); });
  bg.addEventListener('pointerdown', ev => ev.stopPropagation());
  L.appendChild(bg); return bg;
}
function closeDlg(){ const d = document.getElementById('tutDlgBg'); if(d) d.remove(); if(!G.on && L && L.isConnected && !L.children.length) {} }
function dropLayerIfIdle(){ if(!G.on && L && L.isConnected && !document.getElementById('tutDlgBg')) { L.remove(); L = null; ringEls = []; arrowEl = null; bubEl = null; blockEl = null; skipEl = null; } }

/* ---------- Gates ---------- */
function allowCard(key){ const s = STEPS[G.step]; if(!s) return false; if(s.allow === '*') return true; return Array.isArray(s.allow) && s.allow.includes(key); }
/* Leave im Gem-Bildschirm: im Tutorial erst im Schritt 'leave' (vorher grau UND gesperrt) */
document.addEventListener('click', ev => { if(!G.on) return; const gc = ev.target.closest && ev.target.closest('#gsContinue'); if(!gc) return;
  const s = STEPS[G.step]; if(!(s && s.id === 'leave')){ ev.stopImmediatePropagation(); ev.preventDefault(); deny(); } }, true);
function deny(){
  const s = STEPS[G.step]; if(!s) return;
  const keys = s.allow === '*' ? [] : (s.allow || []);
  keys.forEach(k => { const el = cardEl(k); if(el){ el.classList.remove('tutShake'); void el.offsetWidth; el.classList.add('tutShake'); setTimeout(() => el.classList.remove('tutShake'), 500); } });
  if(s.allow && !s.hinted){ s.hinted = true; if(bubEl){ const h = bubEl.querySelector('.tutHint'); if(h) h.style.display = ''; } }
}

/* ---------- Schrittmaschine ---------- */
let raf = 0, cur = null, curKey = '';
function plateOf(s){ const i = COUNTED.indexOf(s) + 1; return `Tutorial ${i}/${COUNTED.length}`; }
function goNext(){ { const s0 = STEPS[G.step]; if(s0 && s0.onDone){ try { s0.onDone(); } catch(e){ console.error(e); } } } G.step++; G.pressed = false; G.hov = {}; cur = null; clearVisuals(); const s = STEPS[G.step]; if(s) s.t0 = 0; if(!s){ finishTut(true); } }
function tick(){
  raf = 0; if(!G.on) return;
  raf = requestAnimationFrame(tick);
  try { loop(); } catch(e){ console.error('tutorial', e); }
}
function loop(){
  const hp = hero(); if(!hp || !S.runActive) return;
  layer();
  { const st = stageEl(); if(st.scrollTop || st.scrollLeft){ st.scrollTop = 0; st.scrollLeft = 0; } }
  /* Sperren sichtbar machen */
  const s = STEPS[G.step];
  cardEls().forEach(el => el.classList.toggle('tutLock', !(s && allowCard(el._card.key))));
  const et = document.getElementById('endTurn'); if(et) et.classList.toggle('tutLock', !(s && s.allowEnd));
  if(skipEl) skipEl.classList.toggle('low', gemScreenOn());
  document.querySelectorAll('.rewardbtns button').forEach(b => b.classList.add('tutLock'));
  { const gc = document.getElementById('gsContinue'); if(gc) gc.classList.toggle('tutLock', !(s && s.id === 'leave')); }
  if(!skipEl || !skipEl.isConnected){ skipEl = document.createElement('button'); skipEl.className = 'mbtn b-sec tutSkip'; skipEl.textContent = T.skip; skipEl.onclick = ev => { ev.stopPropagation(); askSkip(); }; L.appendChild(skipEl); }
  if(!blockEl || !blockEl.isConnected){ blockEl = document.createElement('div'); blockEl.className = 'tutBlock'; blockEl.style.display = 'none'; L.insertBefore(blockEl, L.firstChild.nextSibling); }
  if(!s) return;
  if(s.free){ clearVisuals(); blockEl.style.display = 'none'; return; }
  { const cf = document.getElementById('confirm'); if(cf && getComputedStyle(cf).display !== 'none'){ clearVisuals(); return; } }
  if(s.shownOnce && !s.silent && s.done && s.done()) return goNext();
  G.idle20 = now() - G.lastAct > 20000 && !!s.allow;
  if(!s.shownOnce && (!s.when ? !calm() : !s.when())){
    if(!s.shownOnce){ clearVisuals(); blockEl.style.display = (s.block || G.step > 0) && !s.allow ? '' : 'none'; if(s.silent) blockEl.style.display = ''; }
    return;
  }
  if(s.silent){ blockEl.style.display = ''; if(s.done && s.done()) goNext(); return; }
  if(!s.t0){ s.t0 = now(); s.shownOnce = true; curKey = ''; try { AUDIO.sfx('click'); } catch(e){} if(s.mark) markSeen(s.mark); }
  /* Fertig? */
  if(s.done && s.done()){ return goNext(); }
  if(s.btn && !s.done && G.pressed){ return goNext(); }
  if(s.btn && s.done && G.pressed){ return goNext(); }
  /* Darstellung */
  const holesEl = (s.holes ? s.holes() : []).filter(Boolean), holes = mergeRow(holesEl.map(fullRect));
  document.querySelectorAll('.tutHot').forEach(e => { if(!holesEl.includes(e)) e.classList.remove('tutHot'); }); holesEl.forEach(e => e.classList.add('tutHot'));   /* Klickziel nie grau (z. B. Fuse-Tab mit .off) */
  const arrow = s.arrow && !((typeof DRAG !== 'undefined' && DRAG.active)) ? s.arrow() : null;
  const txt = typeof s.text === 'function' ? s.text() : s.text;
  const showBtn = s.btn && (!s.fallbackBtn || !s.done || now() - s.t0 > s.fallbackBtn);
  const btnOn = showBtn && (!s.delayBtn || now() - s.t0 > s.delayBtn);
  const key = [G.step, txt, showBtn ? 1 : 0, btnOn ? 1 : 0].join('|');
  blockEl.style.display = s.block ? '' : 'none';
  if(key !== shownKey){
    shownKey = key; const hint = bubEl && bubEl.querySelector('.tutHint') && bubEl.querySelector('.tutHint').style.display !== 'none';
    const btns = showBtn ? [{t:s.btn, dis:!btnOn, fn:() => { G.pressed = true; }}] : [];
    /* gleicher Schritt, gleicher Text, nur der Knopf aendert sich (erscheint/wird aktiv): Knopf in der bestehenden Blase tauschen statt sie neu aufpoppen zu lassen (Nutzer 21.12.: kein Ein-Aus-Ein) */
    if(bubEl && bubEl.isConnected && bubEl._step === G.step && bubEl._txt === txt){ fillBtns(bubEl.querySelector('.tutBtns'), btns); if(btns.length) bubEl._resv = 0; }
    else { buildBubble(plateOf(s), hl(txt), btns, s.w, {btn:s.btn && !showBtn ? s.btn : null, hint:!!s.allow && !s.hinted}); bubEl._step = G.step; bubEl._txt = txt; }
    if(hint || s.hinted){ const h = bubEl.querySelector('.tutHint'); if(h) h.style.display = s.hinted ? '' : 'none'; }
  }
  bubEl._hold = !!(showBtn && !btnOn);
  const full = !s.nodim;
  setDim(holes, full && (s.center || holes.length > 0));
  setRings(holes, G.idle20);
  setArrow(arrow && arrow[0] && arrow[1] ? arrow : null);
  const anchorEl = s.anchor ? s.anchor() : holesEl[0];
  placeBubble(anchorEl ? rectOf(anchorEl) : null, holes, s.center, s.slot);
}

/* ---------- Eingabe-Gates (außen um die Spiel-Funktionen) ---------- */
function install(){
  if(install.done) return; install.done = true;
  const _dp = dispatch;
  dispatch = function(a){
    if(G.on && a){
      G.lastAct = now();
      if(a.t === 'play'){ const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card); if(!c || !allowCard(c.key)){ deny(); return; } }
      else if(a.t === 'pick' && !a.key){ deny(); return; }
      else if(a.t === 'fuse' && STEPS[G.step] && STEPS[G.step].id === 'fuse2'){ G.fused = true; }
      else if(['reroll', 'fuse', 'remove', 'runefuse'].includes(a.t)){ deny(); return; }
      else if(a.t === 'end' || a.t === 'resume'){ const s = STEPS[G.step]; if(!(s && s.allowEnd)){ deny(); return; } if(a.t === 'end') G.ended = true; }
    }
    return _dp.apply(this, arguments);
  };
  const _le = localEndTurn;
  localEndTurn = function(){ if(G.on){ const s = STEPS[G.step]; if(!(s && s.allowEnd)){ deny(); return; } } return _le.apply(this, arguments); };
  const _dd = dragDown;
  dragDown = function(ev, i){ if(G.on){ const h = activeHero(), c = h && h.hand[i]; if(c && !allowCard(c.key)){ deny(); return; } } return _dd.apply(this, arguments); };
  const _cc = onCardClick;
  onCardClick = function(i){ if(G.on){ const h = activeHero(), c = h && h.hand[i]; if(c && !allowCard(c.key)){ deny(); return; } } return _cc.apply(this, arguments); };
  /* Aufstellung */
  const _se = spawnEnemies;
  spawnEnemies = function(kind){
    if(!G.on) return _se.apply(this, arguments);
    const mk = (id, hp, moves) => { const e = makeEnemy(BT[id], 1); e.hp = e.maxHp = hp; e.tut = true; e.ai = en => moves(en.turn); return e; };
    const mvOf = (id, name) => { const m = BT[id].moves.find(x => x.name === name), it = {}; for(const [k, v] of Object.entries(m)) if(!['w', 'if', 'cd', 'minTier', 'up'].includes(k)) it[k] = v; return it; };
    if(G.fight === 2){
      /* Kampf 2 (frei spielbar): Oakshield Sapling 30 HP vorn, Reed Archer 20 HP hinten. Absichten fest, Schaden per Skript */
      const O2 = mk('oakshield', 55, t => t === 1 ? mvOf('oakshield', 'Branch Bash') : mvOf('oakshield', 'Swipe')), R2 = mk('reedarcher', 30, t => t === 2 ? mvOf('reedarcher', 'Steady Aim') : mvOf('reedarcher', 'Aimed Shot'));
      O2.tutDmg = t => t === 1 ? 16 : 13; R2.tutDmg = t => t >= 3 ? 18 : 16;
      return {list:[O2, R2], special:null};
    }
    const L1 = mk('dewlily', 9, () => mvOf('dewlily', 'Petal Slap')), A1 = mk('reedarcher', 24, t => t === 2 ? mvOf('reedarcher', 'Steady Aim') : mvOf('reedarcher', 'Aimed Shot'));
    L1.tutDmg = 6; A1.tutDmg = 12;
    return {list:[L1, A1], special:null};
  };
  /* HP-Untergrenze 1: der Held faellt im Tutorial nie (Spiel-Haken ferryRevive, wird vor dem Tod gefragt) */
  const _fr = ferryRevive; ferryRevive = function(h){ if(G.on && h && h.hero && !h.ally){ h.hp = Math.max(1, h.hp); updateUnit(h); return true; } return _fr.apply(this, arguments); };
  const _ri = rollIntent;
  rollIntent = function(e){
    if(!G.on || !e || !e.tut) return _ri.apply(this, arguments);
    S.groupMult = 1; const r = _ri.apply(this, arguments);
    try { if(e.intent && e.intent.dmg) e.intent.dmg = typeof e.tutDmg === 'function' ? e.tutDmg(e.turn) : e.tutDmg; if(e.intent && e.intent.block && e.intent.name === 'Steady Aim') e.intent.block = 4; updateUnit(e); } catch(x){}
    return r;
  };
  const _oo = openingOrder;
  openingOrder = function(list){
    if(G.on && G.fight === 2){
      const pool = list.slice(), out = [], take = f => { const i = pool.findIndex(f); if(i >= 0) out.push(pool.splice(i, 1)[0]); };
      if(G.pickKey) take(c => c.key === G.pickKey);
      take(c => c.gems && c.gems.length);
      for(const k of ['braceyourself', 'axecleave', 'deepwound', 'savageroar', 'axecleave', 'recklessswing', 'bloodfeast', 'bloodletting', 'braceyourself', 'axecleave']) { if(out.length >= 5) break; take(c => c.key === k); }
      while(pool.length) out.push(pool.shift());
      return out.reverse();
    }
    if(!G.on || list.length !== ORDER.length) return _oo.apply(this, arguments);
    const pool = list.slice(), out = [];
    for(const k of ORDER){ const i = pool.findIndex(c => c.key === k); if(i < 0) return _oo.apply(this, arguments); out.push(pool.splice(i, 1)[0]); }
    return out.reverse();
  };
  const _cb = chooseBiome;
  chooseBiome = function(){ if(!G.on) return _cb.apply(this, arguments); S.biomesSeen = ['forest']; S.biome = 'forest'; S.biomeIdx = 0; S.affix = null; S.eliteBag = []; S.phase = 'idle'; try { updateBiomeLabel(); } catch(e){} };
  const _vi = victory; G.realVictory = () => _vi.call(window);
  victory = async function(){
    if(!G.on) return _vi.apply(this, arguments);
    S.phase = 'won'; S.active = null;
    if(G.fight === 2){ setTimeout(() => { if(G.on) finishTut(true); }, 1300); return; }
    G.won = true;
  };
  /* feste Belohnung: 3 Barbarian-Karten verschiedener Seltenheit, keine Foils, ein Damage-Gem (Stufe 2) */
  const _rc = rewardChoices; rewardChoices = function(){ if(G.on) return ['wildcharge', 'bonecrusher', 'carnage']; return _rc.apply(this, arguments); };
  const _rg0 = rollGem; rollGem = function(){ if(G.on) return {id:uid++, type:'damage', tier:2, fleeting:false}; return _rg0.apply(this, arguments); };
  const _sr = showReward; showReward = function(h, p){ if(G.on && p && p.cards) p.foils = p.cards.map(() => false); return _sr.apply(this, arguments); };
  const _em = enterMap;
  enterMap = function(){
    if(!G.on || !G.rewardOn) return _em.apply(this, arguments);
    G.fight = 2; G.rewardOn = false; S.room = 2; try { updateBiomeLabel(); } catch(e){}
    const o = (hero().deck.find(c => c.key === 'wildcharge' || c.key === 'bonecrusher' || c.key === 'carnage')); G.pickKey = o ? o.key : null;
    startFight('normal').catch(e => console.error('tutorial fight 2', e));
  };
  document.addEventListener('click', ev => { if(!G.on) return; const sk = ev.target.closest && ev.target.closest('#reward ~ .rewardbtns button, .rewardbtns button'); if(sk && document.getElementById('reward') && !(S.post && S.post.knight && S.post.knight.picked)){ ev.stopImmediatePropagation(); ev.preventDefault(); deny(); return; } const b = ev.target.closest && ev.target.closest('#gsContinue'); if(b && !gemmed()){ ev.stopImmediatePropagation(); ev.preventDefault(); deny(); const t = document.querySelector('#gsBag .gxt'); if(t){ t.classList.remove('tutShake'); void t.offsetWidth; t.classList.add('tutShake'); } } }, true);
  const _df = defeat;
  defeat = async function(){ if(!G.on) return _df.apply(this, arguments); finishTut(false); };
  /* keine Nebenwirkungen auf Speicher, Achievements, Protokoll */
  const _ao = achOff; achOff = function(){ return G.on || _ao.apply(this, arguments); };
  const _al = alog; alog = function(){ if(G.on) return; return _al.apply(this, arguments); };
  { const f = c3SaveNow; c3SaveNow = function(){ if(G.on) return; return f.apply(this, arguments); }; }
  { const f = c3SaveSoon; c3SaveSoon = function(){ if(G.on) return; return f.apply(this, arguments); }; }
  { const f = c3SaveDrop; c3SaveDrop = function(){ if(G.on) return; return f.apply(this, arguments); }; }
  { const f = c3SaveBackup; c3SaveBackup = function(){ if(G.on) return; return f.apply(this, arguments); }; }
  /* Menü: Quit run wird Leave tutorial */
  const _om = openMenu;
  openMenu = function(){ const r = _om.apply(this, arguments); if(G.on){ try { menuTut(); } catch(e){} } return r; };
  document.addEventListener('pointerover', ev => { if(!G.on) return; const cs = STEPS[G.step]; if(!cs || !cs.shownOnce || now() - cs.t0 < 400) return; const a = arch(); if(!a || !a.el || !a.el.contains(ev.target)) return; if(ev.target.closest('.intent')) G.hov.intent = true; if(ev.target.closest('.status')) G.hov.status = true; }, true);
  document.addEventListener('pointerdown', () => { if(G.on) G.lastAct = now(); }, true);
  document.addEventListener('keydown', ev => { if(G.on) G.lastAct = now(); }, true);
}
function menuTut(){
  const q = document.getElementById('mQuit'), r = document.getElementById('mRestart'), pl = document.getElementById('mPlayersBtn');
  if(r) r.style.display = 'none'; if(pl) pl.style.display = 'none';
  if(q){ const small = q.querySelector('small'); if(small) small.textContent = 'Back to the title screen'; const lab = [...q.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if(lab) lab.textContent = 'Leave tutorial'; else { const b = q.querySelector('b,span'); if(b && b !== small) b.textContent = 'Leave tutorial'; }
    if(!q._tutBound){ q._tutBound = true; document.getElementById('menu').addEventListener('click', ev => { if(G.on && ev.target.closest && ev.target.closest('#mQuit')){ ev.stopPropagation(); ev.preventDefault(); try { closeMenu(); } catch(e){} finishTut(false); } }, true); } }
}
/* Speicherzugriffe im Tutorial: nur dc-tips darf schreiben */
function guards(on){
  if(on){
    Storage.prototype.setItem = function(k){ if(G.on && this === LS && k !== TIPS_KEY) return; return _lsSet.apply(this, arguments); };
    Storage.prototype.removeItem = function(k){ if(G.on && this === LS && k !== TIPS_KEY) return; return _lsRem.apply(this, arguments); };
  } else { Storage.prototype.setItem = _lsSet; Storage.prototype.removeItem = _lsRem; }
}

/* ---------- Start / Ende ---------- */
async function tutStart(){
  if(G.on) return;
  closeDlg();
  try { hideOverlay(); } catch(e){}
  Object.assign(G, {on:true, step:0, pressed:false, won:false, ended:false, hov:{}, lastAct:now(), calmAt:0, started:Date.now(), fight:1, free:false, rewardOn:false, gemAt:0, pickKey:null, bp:null, bpBlk:0, bpT:0});
  STEPS.forEach(s => { s.t0 = 0; s.hinted = false; s.shownOnce = false; });
  guards(true); install();
  G.seenBak = [...SEEN]; G.endAsk = OPT.endAsk; OPT.endAsk = 0;
  dispatch({t:'start', seed:20261219, roles:{knight:'host'}, party:['knight'], specs:{knight:'barbarian'}, mode:'solo', difficulty:'normal', diffMods:[]});   /* immer Normal ohne Modifikatoren, egal was im Hauptmenue gewaehlt ist */
  for(let i = 0; i < 100 && !(S.runActive && hero() && !busy()); i++) await sleepMs(40);
  S.room = 1; try { updateBiomeLabel(); } catch(e){}
  layer(); clearVisuals(); cur = null; shownKey = '';
  if(!raf) raf = requestAnimationFrame(tick);
  startFight('normal').catch(e => console.error('tutorial fight', e));
}
function finishTut(done){
  if(!G.on) return;
  G.on = false; cancelAnimationFrame(raf); raf = 0;
  try { SEEN.clear(); (G.seenBak || []).forEach(k => SEEN.add(k)); } catch(e){}
  try { OPT.endAsk = G.endAsk; } catch(e){}
  guards(false);
  document.querySelectorAll('.tutLock').forEach(el => el.classList.remove('tutLock'));   /* alle Sperren weg (auch Leave/Skip/Reroll, sonst bleiben sie im normalen Run grau) */
  if(L){ L.remove(); L = null; ringEls = []; arrowEl = null; bubEl = null; blockEl = null; skipEl = null; }
  shownKey = '';
  try { document.getElementById('gemScreen').classList.remove('show'); hideOverlay(); } catch(e){}
  const o = tipsLoad(); o.tutAsked = true; o.tutDone = true; tipsSave(o);
  try { resetRunState(); $('#playerSide').innerHTML = ''; S.runActive = false; S.mode = 'solo'; } catch(e){ console.error(e); }
  try { showTitle(); } catch(e){ console.error(e); }
  if(done) setTimeout(() => dlg(T.doneT, T.doneX, [{t:T.doneRun, fn:() => { dropLayerIfIdle(); try { showSoloSelect(); } catch(e){} }}, {t:T.doneMenu, sec:true, fn:() => setTimeout(dropLayerIfIdle, 0)}]), 250);
}
function askSkip(){
  const bg = dlg('Skip tutorial', T.skipQ, [{t:T.skipYes, sec:true, fn:() => finishTut(false)}, {t:T.skipNo, fn:() => {}}]);
}

/* ---------- Titel: Erststart-Frage, How to play ---------- */
function firstRun(){
  try {
    if(LS.getItem('abyssRunSave') || LS.getItem('abyssRunSave2') || LS.getItem('abyssRunSave3')) return false;
    if(storedSeen().length) return false;
    const al = JSON.parse(LS.getItem(ALOG_KEY) || 'null'); if(al && Array.isArray(al.s) && al.s.some(x => x && Array.isArray(x.l) && x.l.some(t => /run start/.test(t)))) return false;
    for(let i = 0; i < LS.length; i++){ const k = LS.key(i); if(/^abyss(Run|Slot)/i.test(k) && k !== 'abyssSlotCur') return false; if(k === 'abyssAch' && /"got":\{"/.test(LS.getItem(k))) return false; }
  } catch(e){}
  return true;
}
function askFirst(){
  if(!avail() || G.on || NET.g) return;
  const o = tipsLoad(); if(o.tutAsked) return;
  if(!document.body.classList.contains('ontitle')) return;
  o.tutAsked = true; tipsSave(o);
  if(!firstRun()) return;
  dlg(T.askT, T.askX, [{t:T.askYes, fn:() => tutStart()}, {t:T.askNo, sec:true, fn:() => setTimeout(dropLayerIfIdle, 0)}], T.askFoot);
}
const _st = showTutorial;
showTutorial = function(){
  if(!avail() || G.on || NET.g || !document.body.classList.contains('ontitle')) return _st.apply(this, arguments);
  dlg(T.chT, '', [{t:T.chPlay, fn:() => tutStart()}, {t:T.chRead, sec:true, fn:() => { dropLayerIfIdle(); _st(); }}, {t:T.chBack, sec:true, fn:() => setTimeout(dropLayerIfIdle, 0)}], '', 'lectern');
};
const _sti = showTitle;
showTitle = function(){ const r = _sti.apply(this, arguments); if(avail() && !G.on) setTimeout(() => { try { askFirst(); } catch(e){ console.error(e); } }, 450); return r; };
if(avail()) setTimeout(() => { try { askFirst(); } catch(e){} }, 900);
window.tutStart = tutStart;
})();
