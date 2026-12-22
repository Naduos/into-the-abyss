/* ===== CITADEL (06.12.) Elite-Umzug: The Steam Dreadnought (ex Iron Juggernaut) -> Citadel, Grimhorn & Rider -> Berge =====
   Entwurf: tools/biome_citadel.md 4.1 und 6. Zustand in e.elv (stp, dis, mnt, ventCut) und e.status (Spiegelung, Unremovable). */
(() => {
const NH = () => Math.max(1, (S.party || []).length), MVX = 1.45;
const sc = (e, base, single) => Math.max(1, Math.round(base * (e.mult || 1) * MVX * (single ? (PARTY_DMG[NH()] || 1) : 1)));
const EV = e => e.elv || (e.elv = {});
const ico = b => `<svg width="16" height="18" viewBox="0 0 40 46">${b}</svg>`, O = '#1c1014';
const ST = (k, body, tip, o = {}) => { SVG['cit_' + k] = ico(body); STATUS[k] = Object.assign({icon:'cit_' + k, tip:(...a) => String(typeof tip === 'function' ? tip(...a) : tip).replace(/ ?Unremovable\.$/, ''), locked:true}, o); };

/* ---------- The Steam Dreadnought ---------- */
SVG.juggernaut = EBA_ART.juggernautBrass();
for(const T of [BIOME_ELITES.juggernaut, BE.juggernaut]){ T.name = 'The Steam Dreadnought'; T.desc = 'A brass war engine on legs. Boiler pressure builds each turn until Full Steam, then it must vent. Ice cools the boiler.'; }
{ const t = STATUS.pressure && STATUS.pressure.tip;
  if(t) STATUS.pressure.tip = function(){ const r = t.apply(this, arguments); return r + (typeof S !== 'undefined' && S.affix === 'steamVents' ? ' Steam Vents also release 1 pressure.' : ''); }; }
window.citDreadVent = e => { const ev = EV(e); ev.ventCut = Math.min(3, (ev.ventCut | 0) + 1); updateUnit(e); };    // Dampfstoss: der Kessel blaest mit ab (-1 Druck bis zur naechsten Venting-Runde)
{ const _ea = enemyAction;
  enemyAction = async function(e){ const r = await _ea.apply(this, arguments); try { if(e && e.elk === 'juggernaut' && e.intent && e.intent.elx === 'vent') EV(e).ventCut = 0; } catch(x){} return r; }; }
/* Dampfstoss trifft den Dreadnought auch, wenn er nicht vorne steht: Kessel bleibt im Takt */
{ const _vb = window.citVentBurst; if(_vb) window.citVentBurst = async function(){ const r = await _vb.apply(this, arguments); try { for(const e of alive()) if(e.elk === 'juggernaut' && !e._ventHit) citDreadVent(e); } catch(x){} return r; }; }

/* ---------- Grimhorn & Rider (Berge) ---------- */
ST('mounted', `<path d="M4 30Q20 22 36 30L34 38Q20 44 6 38Z" fill="#8a5a2a" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M10 30Q20 8 30 30Z" fill="#a8aeb8" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M12 14L7 8M28 14L33 8" stroke="#f0e4c8" stroke-width="3.4" stroke-linecap="round"/><path d="M12 24H28" stroke="#3a4a6a" stroke-width="3"/>`,
  () => `Mounted: Brann aims for Grimhorn. Grimhorn's single-target attacks hit the Spotted hero and deal ${hardOn() ? 6 : 4} more damage. Unremovable.`, {flag:true});
ST('stampede', `<path d="M6 30Q6 10 22 8Q36 10 36 24L30 40L20 38Q8 40 6 30Z" fill="#9a4e28" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M8 32Q2 38 6 44M12 36Q10 42 16 44" stroke="#f0e4c8" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M22 14L30 18M24 22L32 24" stroke="#ff3a2a" stroke-width="3.4" stroke-linecap="round"/><circle cx="26" cy="20" r="2.4" fill="#ff3a2a"/>`,
  () => `Stampede: its rider is gone! Attacks wildly with +3 Strength and takes 25% more damage. Unremovable.`, {flag:true});
ST('dismounted', `<path d="M6 36Q22 44 36 30L32 22Q20 30 8 26Z" fill="#8a5a2a" stroke="${O}" stroke-width="3" stroke-linejoin="round" transform="rotate(-24 20 30)"/><path d="M10 12Q14 4 20 6" stroke="#a8aeb8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 8L34 14" stroke="#f0e4c8" stroke-width="3.4" stroke-linecap="round"/>`,
  () => `Dismounted: lost his mammoth. Skips his next turn, then fights on with +2 Strength. Unremovable.`, {flag:true});
ST('spotted', `<circle cx="20" cy="22" r="15" fill="#2a1a22" stroke="#e0503a" stroke-width="3"/><circle cx="20" cy="22" r="8" fill="none" stroke="#e0503a" stroke-width="2.6"/><path d="M20 2V12M20 32V42M2 22H12M28 22H38" stroke="#e0503a" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="22" r="2.6" fill="#ff7a5a"/>`,
  n => `Spotted ${n}: the rider has marked you. Grimhorn's attacks seek you out and deal ${hardOn() ? 6 : 4} more damage. Lasts ${n} turn${n > 1 ? 's' : ''}.`, {locked:false});
DEBUFF_SET.add('spotted'); HERO_DEBUFF_KEYS.push('spotted'); try { STATUS_LABEL.spotted = 'Spotted'; STATUS_LABEL.mounted = 'Mounted'; STATUS_LABEL.stampede = 'Stampede'; STATUS_LABEL.dismounted = 'Dismounted'; } catch(x){}
DBF_COL.spotted = '#e0503a';
DBF_FX.spotted = (u, c, d) => { try { AX.icon(u, `<svg viewBox="-30 -80 60 100" width="60" height="100"><path d="M-4 -80L4 -80L28 14L-28 14Z" fill="${c}" opacity=".35"/><circle cx="0" cy="-6" r="13" fill="none" stroke="${c}" stroke-width="3.4"/><circle cx="0" cy="-6" r="5" fill="${c}"/><path d="M0 -24V-18M0 6V12M-18 -6H-12M12 -6H18" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/></svg>`,
    [{transform:'translate(0,-30px) scale(.6)', opacity:0}, {transform:'translate(0,0) scale(1)', opacity:1, offset:.35}, {transform:'translate(0,0) scale(1.05)', opacity:1, offset:.75}, {transform:'translate(0,4px) scale(1)', opacity:0}], 760, {delay:d, z:27, at:'top', dy:20}); } catch(x){}
  try { AX.flash(u, c, {delay:d + 120, b:1.35}); AX.ring(u, c, 70, {at:'feet', flat:true, delay:d + 160, dur:480}); } catch(x){} };

const GH = {name:'Grimhorn & Rider', desc:'A dwarven rider on an armoured mammoth. The rider marks a hero, the mammoth hunts it. Kill the rider and the mammoth stampedes, kill the mammoth and the rider fights on alone.'};
const mammothAI = e => { const ev = EV(e);
  if(ev.stp) return rng() < .5 ? {atk:'front', dmg:12, elx:'trample', name:'Trample'} : {atk:'front', dmg:6, hits:2, elx:'gore', name:'Gore'};
  return [{atk:'front', dmg:12, elx:'trample', name:'Trample'}, {atk:'splash', dmg:8, elx:'sweep', name:'Tusk Sweep'}, {block:12, elx:'bellow', name:'Bellow'}][(e.turn - 1) % 3]; };
const riderAI = e => { const ev = EV(e);
  if(ev.dis) return [{atk:'pierce', dmg:8, elx:'spear', name:'Spear Toss'}, {atk:'front', dmg:10, elx:'axe', name:'Axe Chop'}, {block:10, elx:'shield', name:'Shield Up'}][(ev.dt | 0) % 3];
  return [{atk:'normal', dmg:6, elx:'spot', name:'Spot Prey'}, {atk:'pierce', dmg:8, elx:'spear', name:'Spear Toss'}, {elx:'horn', name:'War Horn'}][(e.turn - 1) % 3]; };
BIOME_ELITES.grimhorn = {...GH, parts:[{key:'grimhorn', name:'Grimhorn', hp:84, art:'b_grimhorn', elk:'grimhorn', passive:{}, ai:mammothAI}, {key:'grimrider', name:'Brann Frostbeard', hp:36, art:'b_grimrider', elk:'grimrider', passive:{}, ai:riderAI}]};
BE.grimhorn = {id:'grimhorn', ...GH, parts:BIOME_ELITES.grimhorn.parts.map(p => ({key:p.art, name:p.name, hp:p.hp, passive:p.passive, desc:GH.desc, ai:p.ai, elk:p.elk, flyer:false}))};
SVG.b_grimhorn = EBA_ART.grimhorn(); SVG.b_grimrider = EBA_ART.grimrider();
BIOMES.mountain.elites = BIOMES.mountain.elites.map(k => k === 'juggernaut' ? 'grimhorn' : k);

const mammoth = () => S.enemies.find(o => o.elk === 'grimhorn'), rider = () => S.enemies.find(o => o.elk === 'grimrider');
{ const _me = makeEnemy;
  makeEnemy = function(t){ const e = _me.apply(this, arguments);
    if(t && (t.elk === 'grimhorn' || t.elk === 'grimrider')){ e.elk = t.elk; const ev = EV(e); ev.mnt = 1; if(t.elk === 'grimhorn') e.status.mounted = 1; }
    return e; }; }
const spotted = () => heroList().filter(h => !h.dead && h.status && h.status.spotted > 0);
/* Reiter markiert zu Beginn des Zyklus den Helden mit den wenigsten HP (3-4 Helden: zwei), Solo: Vulnerable statt Spotted */
{ const _ri = rollIntent;
  rollIntent = function(e){
    if(!e || PREVIEW || (e.elk !== 'grimrider' && e.elk !== 'grimhorn')) return _ri.apply(this, arguments);
    const ev = EV(e); if(e.elk === 'grimrider' && ev.dis === 1){ ev.dis = 2; ev.dt = 0; delete e.status.dismounted; }
    const r = _ri.apply(this, arguments);
    try { const it = e.intent;
      if(e.elk === 'grimrider' && it){
        if(ev.dis && !e.intentDone) ev.dt = (ev.dt | 0) + 1;
        if(ev.mnt && it.elx === 'spot' && NH() > 1){ const L = heroList().filter(h => !h.dead).sort((a, b) => a.hp - b.hp).slice(0, NH() >= 3 ? 2 : 1);
          heroList().forEach(h => { if(h.status.spotted && !L.includes(h)){ delete h.status.spotted; updateUnit(h); } });
          for(const h of L) if((h.status.spotted | 0) < 2) applyStatus(h, 'spotted', 2 - (h.status.spotted | 0)); } }
    } catch(x){ console.error('grimhorn roll', x); }
    return r; }; }
{ const _et = enemyTurn;                                          // Spotted laeuft pro Gegnerrunde ab
  enemyTurn = async function(){ try { for(const h of heroList()) if(h.status && h.status.spotted > 0){ h.status.spotted--; if(!h.status.spotted) delete h.status.spotted; updateUnit(h); } } catch(x){} return _et.apply(this, arguments); }; }
{ const _at = atkTargets;
  atkTargets = function(e, it){ let r = _at.apply(this, arguments);
    try { if(e.elk === 'grimhorn' && EV(e).mnt && it.elx === 'trample' && !(dmTauntedBy(e) || tauntHero())){ const L = spotted(); if(L.length) r = [[L[(S.round - 1) % L.length], 1]]; } } catch(x){}
    return r; }; }
{ const _am = c3AtkMod;
  c3AtkMod = function(e, v){ v = _am.apply(this, arguments);
    try { if(e && e.elk === 'grimhorn' && EV(e).mnt && e.intent && e.intent.elx === 'trample' && spotted().length) v += sc(e, hardOn() ? 6 : 4, true); } catch(x){}
    return v; }; }
{ const _dd = dealDamage;                                         // Stampede: Panik, 25 % mehr Schaden
  dealDamage = function(t, amount){ if(t && !t.hero && t.status && t.status.stampede && amount > 0) arguments[1] = Math.ceil(amount * 1.25); return _dd.apply(this, arguments); }; }
const hasRoll = e => { try { rollIntent(e); } catch(x){} };
{ const _ke = killEnemy;
  killEnemy = function(e){
    const was = e && e.dead, r = _ke.apply(this, arguments);
    try { if(!PREVIEW && e && !was && (e.elk === 'grimhorn' || e.elk === 'grimrider')){
        const m = mammoth(), rd = rider();
        if(e.elk === 'grimrider' && m && !m.dead && EV(m).mnt){ const ev = EV(m); ev.mnt = 0; ev.stp = 1; delete m.status.mounted; m.status.stampede = 1; applyStatus(m, 'strength', 3);
          heroList().forEach(h => { if(h.status.spotted){ delete h.status.spotted; updateUnit(h); } }); if(m.el) m.el.classList.remove('cit-mount');
          m.intentDone = false; hasRoll(m); updateUnit(m); try { citSfx('hammer'); AX.sparks(m, ['#ff5a3a', '#ffd070'], 10, {dist:60, sz:6, shape:'shard', dur:600}); } catch(x){} }
        if(e.elk === 'grimhorn' && rd && !rd.dead && EV(rd).mnt){ const ev = EV(rd); ev.mnt = 0; ev.dis = 1; rd.status.dismounted = 1; rd.status.vulnerable = Math.max(rd.status.vulnerable || 0, 2); applyStatus(rd, 'strength', 2);
          rd.intent = {name:'Dismounted', elx:'dazed'}; rd.intentDone = true; if(rd.el){ rd.el.classList.remove('cit-rider'); if(mammoth() && mammoth().el) mammoth().el.classList.remove('cit-mount'); rd.el.style.position = rd.el.style.left = rd.el.style.top = ''; } updateUnit(rd);
          heroList().forEach(h => { if(h.status.spotted){ delete h.status.spotted; updateUnit(h); } }); }
        if(e.elk === 'grimhorn' && e.el && !window.CIT3_DIE){ const sp = e.el.querySelector('.sprite'); if(sp) try { sp.animate([{transform:'none'}, {transform:'rotate(-9deg) translateY(6px)', offset:.5}, {transform:'rotate(-14deg) translateY(18px)'}], {duration:520, fill:'forwards', easing:'ease-in'}); AX.sparks(e, ['#e8dcc8', '#b8a890'], 14, {at:'feet', dir:-Math.PI / 2, spread:2.2, dist:70, sz:12, shape:'dust', grow:true, delay:300, dur:800}); citSfx('hammer'); } catch(x){} }
      } } catch(x){ console.error('grimhorn kill', x); }
    return r; }; }
{ const _ea = enemyAction;                                        // Nachbearbeitung der Aktionen
  enemyAction = async function(e){
    const it = e && e.intent;
    if(!e || PREVIEW || !it || (e.elk !== 'grimhorn' && e.elk !== 'grimrider')) return _ea.apply(this, arguments);
    if(it.elx === 'dazed'){ floatText(e, 'Dazed', 'status-f'); await sleep(450); return; }
    const r = await _ea.apply(this, arguments);
    try { const m = mammoth(), rd = rider();
      if(it.elx === 'trample' || it.elx === 'gore'){ const h = spotted()[0] || formationLiving()[0]; if(h){ AX.ring(h, '#d8b060', 90, {at:'feet', flat:true, dur:520}); AX.sparks(h, ['#c8a878', '#8a6a48'], 8, {at:'feet', dir:-Math.PI / 2, spread:2, dist:50, sz:9, shape:'dust', grow:true, dur:600}); } citSfx('hammer'); }
      if(it.elx === 'bellow'){ if(rd && !rd.dead && EV(rd).mnt) gainBlock(rd, Math.max(1, Math.round(8 * (rd.mult || 1)))); AX.sparks(e, ['#ffffff', '#cfe0f0'], 8, {dir:Math.PI, spread:1, dist:60, sz:12, shape:'dust', grow:true, dur:900}); }
      if(it.elx === 'horn'){ for(const u of [m, rd]) if(u && !u.dead) applyStatus(u, 'strength', 1); citSfx('horn'); }
      if(it.elx === 'spot' && NH() === 1 && !allHeroesDead()){ const h = formationLiving()[0]; if(h) applyStatus(h, 'vulnerable', 1); }
    } catch(x){ console.error('grimhorn act', x); }
    return r; }; }
/* Tooltips der Absichten */
{ const _ih = intentHTML;
  intentHTML = function(e){ const r = _ih.apply(this, arguments);
    try { const it = e.intent; if(!it || !it.elx || e.frozen || e.mindStun) return r;
      const T = {trample:['spotted', `Seeks out the Spotted hero: +${hardOn() ? 6 : 4} damage`], spot:['spotted', NH() > 1 ? 'Marks the hero with the least HP: Spotted' : 'Alone against the party: Vulnerable instead of Spotted'], horn:['mounted', 'War Horn: Brann and Grimhorn gain 1 Strength'], bellow:['mounted', 'Bellow: Block for itself and the rider'], dazed:['dismounted', 'Dismounted: loses this turn']}[it.elx];
      if(!T || (e.elk !== 'grimhorn' && e.elk !== 'grimrider')) return r;
      const ic = SVG['cit_' + T[0]] || '';
      r.tip += (r.tip.endsWith(': ') ? '' : ', ') + T[1]; r.tipHtml += `<div class="tl"><span class="ti">${ic}</span><span>${T[1]}</span></div>`;
    } catch(x){}
    return r; }; }
/* Reiter sitzt im Sattel: eigenes Einheiten-Element schwebt ueber dem Mammut (logisch Slot 2, eigene HP-Leiste).
   Zielklarheit (06.12.): Reiter-HUD direkt ueber seinem Kopf, Mammut-HUD ueber dem Mammutkopf daneben, Namensschilder an den Absichten
   und unten getrennt ("Grimhorn" / "Brann"). Getrennte Trefferflaechen: der Reiter nur auf seinen Pixeln + Koerperkern, sonst das Mammut.
   Zielen: allgemeine Hervorhebung aus aimfx.js (aim-*), hier nur das Namensschild ("not hit" bei aim-out). */
const CIT_NM = {grimhorn:'Grimhorn', grimrider:'Brann'};
const citLS = el => { const r = el.getBoundingClientRect(); return el.offsetWidth ? r.width / el.offsetWidth || 1 : 1; };   // Skalierung der Buehne
function citTagEl(u){ let t = u.el.querySelector(':scope > .citTag'); if(!t){ t = document.createElement('div'); t.className = 'citTag'; t.innerHTML = `<b>${CIT_NM[u.elk]}</b><i>not hit</i>`; u.el.appendChild(t); } return t; }
const citRowW = u => { const w = srRowW(u) + 'px'; if(u.el.style.getPropertyValue('--srw') !== w){ u.el.style.setProperty('--srw', w); updateUnit(u); } };   // Paar: schmalere Symbolreihen (srRowW fragt .citTag ab)
function citUnpair(){
  for(const u of [mammoth(), rider()]) if(u && u.el){ u.el.querySelectorAll(':scope > .citTag, :scope > .citHit').forEach(x => x.remove());
    citRowW(u); u.el.style.removeProperty('--citdx'); u.el.style.removeProperty('--citdy'); const sp = u.el.querySelector('.sprite'); if(sp) sp.style.marginTop = '';
    const nm = u.el.querySelector('.uname'); if(nm) nm.style.left = nm.style.top = nm.style.translate = ''; }
}
function citPlaceRider(){
  try { if(PREVIEW) return; const m = mammoth(), rd = rider(); if(!m || !rd || !m.el || !rd.el) return;
    if(rd.dead || m.dead || !EV(rd).mnt){ if(document.querySelector('#enemySide .citTag')) citUnpair(); return; }
    const side = document.getElementById('enemySide'); if(!side) return;
    const ms = m.el.querySelector('.sprite svg'), rs = rd.el.querySelector('.sprite svg'); if(!ms || !rs) return;
    rd.el.classList.add('cit-rider'); m.el.classList.add('cit-mount');
    for(const u of [m, rd]){ citTagEl(u); citRowW(u); }
    const f = citLS(rd.el), fm = citLS(m.el), R = el => el.getBoundingClientRect();
    /* Ruhe-Geometrie (06.12.): nur Layout-Boxen (offset*), keine Transforms. Sprite-Wippen, Angriffs-Posen (eliteatk), Treffer-Wackeln
       und das Absichten-Wippen verschieben so weder Reiter noch Leisten/Namensschilder. */
    const LR = (el, u) => { const root = u.el, k = u === m ? fm : f; let x = 0, y = 0, q = el;
      while(q && q !== root){ x += q.offsetLeft; y += q.offsetTop; q = q.offsetParent; }
      if(q !== root) return R(el); const r = R(root), L = r.left + (x + root.clientLeft) * k, T = r.top + (y + root.clientTop) * k, w = el.offsetWidth * k, h = el.offsetHeight * k;
      return {left:L, top:T, width:w, height:h, right:L + w, bottom:T + h}; };
    const SP = u => { const sp = u.el.querySelector('.sprite'), r = LR(sp, u), k = u === m ? fm : f, cs = getComputedStyle(sp);   // Figur = Sprite-Box (das SVG fuellt sie aus)
      const sc = cs.scale && cs.scale !== 'none' ? cs.scale.split(' ').map(parseFloat) : [1], sx = sc[0] || 1, sy = sc[1] || sx;   // feste Groesse (scale-Eigenschaft); Animationen laufen ueber transform
      const tr = cs.translate && cs.translate !== 'none' ? cs.translate.split(' ').map(parseFloat) : [0, 0], o = cs.transformOrigin.split(' ').map(parseFloat);
      const L = r.left + ((o[0] || 0) * (1 - sx) + (tr[0] || 0)) * k, T = r.top + ((o[1] || 0) * (1 - sy) + (tr[1] || 0)) * k, w = r.width * sx, h = r.height * sy;
      return {left:L, top:T, width:w, height:h, right:L + w, bottom:T + h}; };
    /* 1) Reiter-HUD an den Kopf: Abstand Statuszeile -> Helmspitze ueber den Sprite-Rand verkleinern */
    { const sp = rd.el.querySelector('.sprite'), low = Math.max(...[...rd.el.querySelectorAll(':scope > .statuses, :scope > .bars')].map(x => LR(x, rd).bottom)), b = SP(rd);   // unterste Zeile der Anzeige (Debuffs stehen unter der HP-Leiste)
      const head = b.top + 36 * b.height / 216, gap = head - low, mt = parseFloat(sp.style.marginTop) || 0;
      if(Math.abs(gap - 5 * f) > 1) sp.style.marginTop = Math.round(mt - (gap - 5 * f) / f) + 'px'; }
    /* 2) Reiter-Sprite auf den Sattel */
    { const a = SP(m), b = SP(rd), k = f;
      const sx = a.width / 236, sy = a.height / 266, wantX = a.left + 150 * sx - 85 * b.width / 150, wantY = a.top + 94 * sy - 172 * b.height / 216;
      const cl = parseFloat(rd.el.style.left) || 0, ct = parseFloat(rd.el.style.top) || 0, nl = cl + (wantX - b.left) / k, nt = ct + (wantY - b.top) / k;
      if(Math.abs(nl - cl) > .5 || Math.abs(nt - ct) > .5){ rd.el.style.left = Math.round(nl) + 'px'; rd.el.style.top = Math.round(nt) + 'px'; } }
    const a = SP(m), b = SP(rd), ru = R(rd.el), mu = R(m.el);
    /* 3) Mammut-HUD ueber den Mammutkopf, ohne den Reiter-HUD zu beruehren */
    const dx0 = parseFloat(m.el.style.getPropertyValue('--citdx')) || 0; let dxN = dx0;
    { const bar = m.el.querySelector(':scope > .bars'), br = LR(bar, m);
      const nat = br.left + br.width / 2, headX = a.left + 74 * a.width / 236;
      const rb = LR(rd.el.querySelector(':scope > .bars'), rd), rTop = LR(rd.el.querySelector(':scope > .intent'), rd).top, mBot = LR([...m.el.querySelectorAll(':scope > .statuses')].pop(), m).bottom;
      let cx = headX; if(mBot > rTop - 4 * f) cx = Math.min(cx, rb.left - 26 * f - br.width / 2);   // hoehengleich: nie ueberlappen
      else cx = Math.max(Math.min(cx, rb.left - 26 * f - br.width / 2), a.left - 56 * fm + 22 * fm + br.width / 2);   // sonst moeglichst links neben den Reiter, aber nicht weit ueber das Mammut hinaus
      dxN = Math.round((cx - nat) / fm); if(Math.abs(dxN - dx0) > 1) m.el.style.setProperty('--citdx', dxN + 'px'); else dxN = dx0; }
    /* 3b) viele Debuffs und ein hoher Nachbar: Mammut-HUD etwas hoch, damit die unterste Reihe nicht auf dessen Absicht liegt */
    let dy = 0; { const row = [...m.el.querySelectorAll(':scope > .statuses')].pop(), q = LR(row, m), sh = dxN * fm, bot = q.bottom;
      for(const o of S.enemies){ if(o === m || o === rd || o.dead || !o.el) continue; const it = o.el.querySelector(':scope > .intent'); if(!it || it.classList.contains('hidden')) continue;
        const r = LR(it, o); if(r.width < 4 || r.right < q.left + sh || r.left > q.right + sh || r.bottom < q.top) continue; dy = Math.max(dy, bot + 4 * fm - r.top); }
      dy = Math.round(Math.min(dy, 26 * fm) / fm); const v = -dy + 'px'; if(m.el.style.getPropertyValue('--citdy') !== v) m.el.style.setProperty('--citdy', v); }
    /* 4) Namensschilder auf Hoehe der Absicht: Grimhorn links davon, Brann rechts davon (so liegt keins ueber den Symbolen des anderen; Absicht ohne ihr Wippen gemessen) */
    for(const u of [m, rd]){ const t = citTagEl(u), uf = u === m ? fm : f, ur = u === m ? mu : ru, it = u.el.querySelector(':scope > .intent'), sh = u === m ? dxN * fm : 0;
      const ir = LR(it, u), bar = LR(u.el.querySelector(':scope > .bars'), u), vis = !it.classList.contains('hidden') && ir.width > 4;
      const x = vis ? (u === m ? ir.left + sh - 5 * uf - t.offsetWidth * uf : ir.right + sh + 5 * uf) : bar.left + sh + bar.width / 2 - t.offsetWidth * uf / 2, y = (vis ? ir.top + ir.height / 2 : bar.top - 21 * uf) - t.offsetHeight * uf / 2 - (u === m ? dy * fm : 0);
      const L = Math.round((x - ur.left) / uf) + 'px', T = Math.round((y - ur.top) / uf) + 'px'; if(t.style.left !== L) t.style.left = L; if(t.style.top !== T) t.style.top = T; }
    /* 5) Namen unten nebeneinander: "ELITE Grimhorn   Brann" */
    { const mn = m.el.querySelector(':scope > .uname'), rn = rd.el.querySelector(':scope > .uname');
      if(mn && rn){ if(!rn.dataset.cit){ rn.dataset.cit = 1; for(const n of rn.childNodes) if(n.nodeType === 3 && n.textContent.trim()) n.textContent = CIT_NM.grimrider; }
        const w = R(rn).width, tx0 = parseFloat(mn.style.translate) || 0, r0 = R(mn), gap = 12 * fm, nat = r0.left - tx0 * fm;
        let left = -1e9; for(const o of S.enemies) if(o !== m && o !== rd && !o.dead && o.el){ const q = o.el.querySelector(':scope > .uname'), qr = q && R(q); if(qr && qr.width && qr.left < nat) left = Math.max(left, qr.right + 8 * fm); }   // Schild des linken Nachbarn frei lassen
        const tx = Math.round(Math.max(nat - (gap + w) / 2, left) / fm - nat / fm);
        if(tx !== tx0) mn.style.translate = tx + 'px 0';
        const L = r0.left + (tx - tx0) * fm + r0.width + gap;
        rn.style.left = Math.round((L - ru.left) / f) + 'px'; rn.style.top = Math.round((r0.top - ru.top) / f) + 'px'; } }
    /* 6) Koerperkern des Reiters als Trefferflaeche (Luecken zwischen Arm, Schild und Kopf) */
    { let hb = rd.el.querySelector(':scope > .citHit'); if(!hb){ hb = document.createElement('div'); hb.className = 'citHit'; rd.el.appendChild(hb); }
      const sx = b.width / 150, sy = b.height / 216;
      Object.assign(hb.style, {left:Math.round((b.left + 34 * sx - ru.left) / f) + 'px', top:Math.round((b.top + 40 * sy - ru.top) / f) + 'px', width:Math.round(100 * sx / f) + 'px', height:Math.round(130 * sy / f) + 'px'}); }
  } catch(x){ console.error('grimhorn place', x); }
}
{ const st = document.createElement('style'); st.textContent = `
.unit.cit-rider{position:absolute!important;z-index:7;margin:0!important;transition:none!important;pointer-events:none}
.unit.cit-rider>:is(.intent,.bars,.statuses,.uname,.citTag,.citHit){pointer-events:auto}
.unit.cit-rider .sprite svg *{pointer-events:visiblePainted}
.unit.cit-rider>.statuses:empty{height:0;min-height:0}
.unit.cit-rider>.uname{position:absolute!important;margin:0;white-space:nowrap}.unit.cit-rider>.uname .etag{display:none}
.unit:is(.cit-rider,.cit-mount)>.uname .nmpre.nm-two{margin-left:0;margin-right:0}   /* Affix-Zeile bleibt im Namensschild */
.unit.cit-rider>.citHit{position:absolute;cursor:inherit}
.unit.cit-mount>:is(.intent,.bars,.statuses){transform:translate(var(--citdx,-96px),var(--citdy,0px))}
.unit.cit-mount>.incoming.dmgprev{translate:var(--citdx,-96px) var(--citdy,0px)}
.citTag{position:absolute;z-index:6;white-space:nowrap;font:700 10.5px/14px Inter,sans-serif;letter-spacing:.2px;padding:0 6px;border-radius:7px;color:#f0e4cc;
  background:linear-gradient(#2a2030,#17111c);border:1px solid #6a5a48;box-shadow:0 1px 2px #000a;pointer-events:auto;cursor:help;transition:filter .15s,border-color .15s}
.unit.cit-rider>.citTag{border-color:#5f87a8;color:#e2eefa}
.citTag i{font-style:normal;font-weight:600;color:#ff9a8a;margin-left:5px;display:none}
#enemySide .unit.aim-out>.citTag i{display:inline}
#enemySide .unit.aim-hl>.citTag{border-color:#ffd070;color:#fff;box-shadow:0 0 6px #ffc85a99}
#enemySide .unit.aim-hl.aim-atk>.citTag{border-color:#ff6a50;box-shadow:0 0 6px #ff4a3a99}`; document.head.appendChild(st); }
{ const _uu = updateUnit;
  updateUnit = function(u){ const r = _uu.apply(this, arguments); try { if(u && (u.elk === 'grimhorn' || u.elk === 'grimrider')) requestAnimationFrame(citPlaceRider); } catch(x){} return r; }; }
setInterval(() => { try { if(S.enemies && S.enemies.some(o => o.elk === 'grimrider')){ citPlaceRider(); } } catch(x){} }, 250);
})();
