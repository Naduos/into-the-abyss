/* ===== 15.12. Nightmare (Kern): Schwierigkeit 'nightmare' = Hard + 15 % HP + 10 % Schaden, 16 Affixe auf Gegnern, 3 Nightmare-Modifikatoren.
   Entwurf: /tmp/nightmare/regeln.md, affixe.json. GESPERRT: NM_LOCKED = true -> fuer Spieler unsichtbar (kein Knopf, kein Leaderboard-Filter).
   Test-Schalter: window.NM_TEST = true | 'all' (sichtbar + freigeschaltet) oder 'view' (sichtbar, echte Freischaltung noetig); oder localStorage 'abyssNmTest'.
   Determinismus: Affixe werden NUR beim Kampfaufbau (evFightStart2) und in Aktionen mit rng() gewuerfelt, nie in PREVIEW. Alles liegt in e.nmAfx / e.nmV / e.nmSt
   (Gegner-Objekt, Replay-/Koop-/Speicherstand ueber das Aktions-Log), stateStr traegt die Affixe. Normal/Easy/Hard bleiben rng-gleich. */
const NM_LOCKED = false;   // 15.12.: vom Nutzer freigegeben (0.8.7)
const nmTestMode = () => { try { const w = window.NM_TEST; if(w) return w === true ? 'all' : String(w); return localStorage.getItem('abyssNmTest') || ''; } catch(e){ return ''; } };
const nmVisible = () => !NM_LOCKED || !!nmTestMode();
const nmUnlockedReal = () => { try { return localStorage.getItem('abyssNmUnlock') === '1' || (typeof achGot === 'function' && achGot('diff_hard')); } catch(e){ return false; } };
const nmAllowed = () => nmVisible() && ((nmTestMode() && nmTestMode() !== 'view') || nmUnlockedReal());
window.NM_LOCKED = NM_LOCKED; window.nmVisible = nmVisible; window.nmAllowed = nmAllowed; window.nmUnlockedReal = nmUnlockedReal;
const nmOn = () => { try { return S.difficulty === 'nightmare' && !!S.runActive; } catch(e){ return false; } };
const nmMod = id => { try { return nmOn() && Array.isArray(S.diffMods) && S.diffMods.includes(id); } catch(e){ return false; } };
window.nmOn = nmOn; window.nmMod = nmMod;

/* ---------- Affix-Daten: v = Biom 1-4 (normale Gegner und Elites), vb = Boss, om = Ommathra, ve = Elite-Sonderwerte ---------- */
const NM_AFX_D = {
  ascending:  {key:'nmAscending', name:'Ascending', cat:'offense', v:[1, 1, 2, 2], vb:[1, 2, 2, 3], om:3,
    text:'Gains {v} Strength at the start of every turn.', textBoss:'Gains {v} Strength at the start of every second turn.'},
  venomous:   {key:'nmVenomous', name:'Venomous', cat:'status', v:[2, 3, 4, 5], vb:[3, 4, 5, 6], om:6,
    text:'Attacks that deal unblocked damage also apply {v} Poison per hit.'},
  searing:    {key:'nmSearing', name:'Searing', cat:'team', v:[1, 1, 2, 2], vb:[1, 2, 2, 3], om:3,
    text:'At the end of every turn, applies {v} Burn to every hero.'},
  brutal:     {key:'nmBrutal', name:'Brutal', cat:'offense', v:[10, 10, 10, 10], vb:[10, 10, 10, 10], om:10,
    text:'Deals {v}% more damage.'},
  lacerating: {key:'nmLacerating', name:'Lacerating', cat:'status', v:[2, 3, 3, 4], vb:[3, 3, 4, 4], om:4,
    text:'At the end of every turn, applies {v} Bleed to every hero.'},
  shattering: {key:'nmShattering', name:'Shattering', cat:'offense', v:[25, 25, 30, 30], vb:[25, 25, 30, 30], om:30,
    text:"Attacks destroy {v}% of the target's Block before dealing damage."},
  fortified:  {key:'nmFortified', name:'Fortified', cat:'defense', v:[5, 6, 7, 8], vb:[3, 3, 4, 4], om:4,
    text:'Gains Block equal to {v}% of its max HP at the end of every turn.'},
  regenerating:{key:'nmRegenerating', name:'Regenerating', cat:'defense', heal:true, v:[5, 5, 6, 6], vb:[2, 2, 2, 3], om:null,
    text:'Heals {v}% of its max HP at the end of every turn.', textBoss:'Heals {v}% of its max HP at the end of every turn. Never heals past a phase threshold.'},
  thorned:    {key:'nmThorned', name:'Thorned', cat:'defense', v:[2, 3, 4, 5], vb:[3, 4, 5, 6], om:6,
    text:'When hit by an attack, deals {v} damage back to the attacker per hit.'},
  undying:    {key:'nmUndying', name:'Undying', cat:'defense', v:[25, 25, 30, 30], vb:[12, 12, 15, 15], om:null,
    text:'The first time it would die, survives with {v}% of its max HP instead.', textBoss:'The first time it drops below 50% HP, gains Block equal to {v}% of its max HP.'},
  warded:     {key:'nmWarded', name:'Warded', cat:'status', v:[1, 1, 2, 2], vb:[1, 1, 2, 2], om:2,
    text:'The first debuff applied to it each round has no effect.', textPlural:'The first {v} debuffs applied to it each round have no effect.'},
  hexing:     {key:'nmHexing', name:'Hexing', cat:'status', v:[3, 3, 2, 2], vb:[3, 3, 3, 2], om:2,
    text:"Every {v} turns, shuffles a Hex into a random hero's draw pile. The Hex vanishes after the fight.", textBoss:"Every {v} turns, shuffles a Hex into every hero's draw pile. The Hex vanishes after the fight."},
  vampiric:   {key:'nmVampiric', name:'Vampiric', cat:'offense', heal:true, v:[50, 50, 60, 60], vb:[25, 25, 30, 30], om:null,
    text:'Heals for {v}% of the unblocked damage it deals.', textBoss:'Heals for {v}% of the unblocked damage it deals. Never heals past a phase threshold.'},
  rallying:   {key:'nmRallying', name:'Rallying', cat:'team', v:[2, 3, 4, 5], vb:[1, 2, 2, 3], om:null,
    text:'When it dies, every other enemy gains {v} Strength.', textBoss:'When another enemy dies, gains {v} Strength.'},
  shielding:  {key:'nmShielding', name:'Shielding', cat:'team', noBoss:true, v:[20, 20, 25, 25],
    text:'While it lives, other enemies take {v}% less damage.'},
  elusive:    {key:'nmElusive', name:'Elusive', cat:'position', noBoss:true, v:[30, 30, 35, 35],
    text:'Takes {v}% less damage while it is not the front enemy.'},
  volatile:   {key:'nmVolatile', name:'Volatile', cat:'team', noBoss:true, v:[10, 13, 17, 20], ve:[15, 20, 25, 30],
    text:'When it dies, deals {v} damage to every hero.'},
  /* 18.12.: 7 neue Affixe (Wirkung in nm_new.js) */
  frenzied:   {key:'nmFrenzied', name:'Frenzied', cat:'offense', v:[20, 25, 30, 35], vb:[15, 20, 20, 25],
    text:'Below 50% HP, deals {v}% more damage.'},
  disruptive: {key:'nmDisruptive', name:'Disruptive', cat:'status', v:[1, 1, 1, 1],
    text:"When it attacks a hero, a random card in that hero's next hand costs 1 more."},
  plated:     {key:'nmPlated', name:'Plated', cat:'defense', v:[2, 3, 4, 5], vb:[2, 3, 4, 5],
    text:'After the 3rd hit it takes in a round, each further hit deals {v} less damage.'},
  splitting:  {key:'nmSplitting', name:'Splitting', cat:'team', noBoss:true, noTop:true, v:[25, 25, 30, 30],
    text:'When it dies, splits into 2 copies with {v}% of its max HP.'},
  hunting:    {key:'nmHunting', name:'Hunting', cat:'position', v:[10, 15, 15, 20], vb:[10, 10, 15, 15],
    text:'Hunts the hero with the lowest HP. Its attacks focus that hero and deal {v}% more damage. Taunt overrides the hunt.'},
  withering:  {key:'nmWithering', name:'Withering', cat:'team', v:[25, 30, 35, 40], vb:[25, 30, 35, 40],
    text:'While it lives, healing on heroes is {v}% weaker.'},
  siphoning:  {key:'nmSiphoning', name:'Siphoning', cat:'status', v:[1, 1, 2, 2], vb:[1, 2, 2, 3],
    text:'Unblocked hits steal a random buff from the target and gain it. Class resources like Fury are drained instead.'},
};
const NM_AFX_IDS = Object.keys(NM_AFX_D);
const NM_DOT = ['venomous', 'searing', 'lacerating'];
const NM_OMMA_POOL = ['brutal', 'ascending', 'venomous', 'searing', 'lacerating', 'shattering', 'fortified', 'thorned', 'warded', 'hexing'];
const NM_CHANCE = [0.2, 0.3, 0.4, 0.5];                                    // normale Gegner je Biom-Position
const NM_KEY2ID = {}; NM_AFX_IDS.forEach(id => NM_KEY2ID[NM_AFX_D[id].key] = id);
const nmIdx = () => Math.max(0, Math.min(3, (S.biomeIdx | 0)));
const nmIsOmma = e => !!(e && !e.hero && (e.omma === true || e.key === 'ommathra' || e.key === 'b_ommathra'));
const nmHas = (e, id) => !!(e && e.nmAfx && !e.nmSham && e.nmAfx.includes(id) && !e.dead);
/* Mirage Djinn: Trugbilder zeigen denselben Affix wie der echte (sonst verraten sie sich), er wirkt bei ihnen aber nicht */
function nmShamCopy(m, real){ if(!m || !real || !real.nmAfx || !real.nmAfx.length) return; m.nmAfx = real.nmAfx.slice(); m.nmV = {...(real.nmV || {})}; m.nmSt = {...(real.nmSt || {})}; m.nmSham = true; m.passive = m.passive || {}; for(const id of m.nmAfx) m.passive[NM_AFX_D[id].key] = 1; }
function nmVal(e, id){
  const a = NM_AFX_D[id], i = nmIdx();
  if(nmIsOmma(e) && a.om != null) return a.om;
  if(e.boss) return (a.vb || a.v)[i];
  if(e.elite && a.ve) return a.ve[i];
  return a.v[i];
}
function nmText(e, id){
  const a = NM_AFX_D[id], v = (e.nmV && e.nmV[id] != null) ? e.nmV[id] : nmVal(e, id);
  let t = a.text;
  if(e.boss && a.textBoss) t = a.textBoss;
  if(id === 'warded' && v > 1) t = a.textPlural;
  return t.replace('{v}', v);
}
window.NM_AFX_D = NM_AFX_D; window.nmText = nmText;

/* ---------- Status (gesperrt: e.passive[key] ohne e.status[key] -> isLockedBuff), Symbole, Glossar ---------- */
for(const id of NM_AFX_IDS){
  const a = NM_AFX_D[id];
  SVG[a.key] = (window.NM_AFFIX_SVG && window.NM_AFFIX_SVG[id]) || `<svg width="18" height="18" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#4a1a5a" stroke="#111" stroke-width="3"/></svg>`;
  STATUS[a.key] = {icon:a.key, flag:true, locked:true, tip:(n, u) => { const nm = a.name + ' (Nightmare Affix): ' + (u && u.nmAfx && u.nmAfx.includes(id) ? nmText(u, id) : a.text.replace('{v}', a.v[0])); return nm + (u && nmSpent(u, id) ? ' (used up)' : ''); }};
  STATUS_LABEL[a.key] = a.name; try { LOCKED_BUFFS.add(a.key); } catch(x){}
  GLOSS_STATUS.push([a.key, a.name, (a.textBoss ? a.text.replace('{v}', 'X') + ' Bosses: ' + a.textBoss.replace('{v}', 'X') : a.text.replace('{v}', 'X')) + ' Nightmare Affix. Unremovable.']);
}
const nmSpent = (e, id) => !!(e.nmSt && ((id === 'undying' && e.nmSt.undyingUsed) || (id === 'warded' && e.nmSt.wardR === S.round && e.nmSt.wardN >= (e.nmV && e.nmV.warded || 1))));

/* ---------- Name-Zusatz + Status-Zustand (nur transform/opacity-Animation) ---------- */
{ const st = document.createElement('style'); st.textContent = `
.unit.enemy .uname{max-width:170px;text-align:center;line-height:1.12;overflow-wrap:break-word}
.uname .nmpre{color:#ffa0bc;text-shadow:0 1px 0 #2a0612,0 0 3px #2a0612;margin-right:0;display:block;font-size:.9em;transform-origin:50% 60%}
.unit.boss .uname .nmpre,.unit.elite .uname .nmpre{color:#ffa0bc}
.status.nm-afx{position:relative}
/* Erscheinen: kurzes, dezentes Aufgluehen (nur transform/opacity) */
.uname .nmpre.nm-in{animation:nmPreIn 1.1s cubic-bezier(.22,.8,.3,1) both}
.uname .nmpre .nmglow{position:absolute;inset:-2px -6px;border-radius:8px;background:radial-gradient(closest-side,rgba(255,80,130,.55),rgba(255,80,130,0));opacity:0;pointer-events:none}
.uname .nmpre{position:relative}
.uname .nmpre.nm-two{white-space:nowrap;margin-left:-20px;margin-right:-20px;line-height:1.1}
.uname .nmpre.nm-in .nmglow{animation:nmGlow 1.1s ease-out both}
.status.nm-in>svg{animation:nmIcoIn .9s cubic-bezier(.22,.8,.3,1) both}
.status.nm-in-x::after{content:'';position:absolute;inset:-3px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,90,140,.6),rgba(255,90,140,0));animation:nmGlow 1s ease-out both;pointer-events:none}
/* Glimmen ueber dem Symbol als eigenes Element (Statusleiste wird oft neu gezeichnet) */
.nm-ring{position:absolute;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;pointer-events:none;z-index:3;background:radial-gradient(closest-side,rgba(255,150,185,.95),rgba(255,70,120,.45) 55%,rgba(255,70,120,0));animation:nmGlow 1.1s ease-out both}
.nm-ring::after{content:'';position:absolute;inset:10px;border-radius:50%;border:2px solid rgba(255,150,185,.9);animation:nmRing 1.1s ease-out both;animation-delay:inherit}
@keyframes nmRing{0%{opacity:0;transform:scale(.5)}25%{opacity:1}100%{opacity:0;transform:scale(1.6)}}
@keyframes nmPreIn{0%{opacity:0;transform:translateY(3px) scale(.92)}35%{opacity:1;transform:translateY(0) scale(1.06)}100%{opacity:1;transform:none}}
@keyframes nmGlow{0%{opacity:0;transform:scale(.6)}30%{opacity:1;transform:scale(1.05)}100%{opacity:0;transform:scale(1.25)}}
@keyframes nmIcoIn{0%{opacity:0;transform:scale(.4)}45%{opacity:1;transform:scale(1.18)}100%{opacity:1;transform:scale(1)}}
.status.nm-used>svg{opacity:.4;filter:grayscale(.8)}
`;
  document.head.appendChild(st); }
function nmDecorate(e){
  try {
    if(!e || !e.el || e.hero) return;
    try { if(e.nmAfx && e.nmAfx.length && !e.dead && !PREVIEW && typeof nmAuraOn === 'function') nmAuraOn(e); else if(typeof nmAuraOff === 'function') nmAuraOff(e); } catch(x){}   // Partikel-Aura (nm_aura.js)
    const un = e.el.querySelector(':scope > .uname'); if(!un) return;
    const want = e.nmAfx && e.nmAfx.length ? e.nmAfx.map(i => NM_AFX_D[i].name).join(', ') : '', tn0 = [...un.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    let sp = un.querySelector(':scope > .nmpre'), anim = false;
    if(want && (!sp || sp.dataset.p !== want)){
      if(sp) sp.remove();
      anim = !e._nmShown && !PREVIEW; e._nmShown = 1;
      sp = document.createElement('span'); sp.className = 'nmpre' + (anim ? ' nm-in' : ''); sp.dataset.p = want; sp.innerHTML = want + '<i class="nmglow"></i>';
      if(e.nmAfx.length > 1){ sp.classList.add('nm-two'); sp.style.fontSize = (want.length > 24 ? .66 : want.length > 18 ? .74 : .82) + 'em'; }
      un.insertBefore(sp, tn0 || null);
    } else if(!want && sp) sp.remove();
    for(const id of (e.nmAfx || [])){
      const el = e.el.querySelector('.status.s-' + NM_AFX_D[id].key); if(!el) continue;
      el.classList.add('nm-afx'); el.classList.toggle('nm-used', nmSpent(e, id));
      if(anim && id === e.nmAfx[0]){                                                      // Leuchtring als eigenes Element (die Statusleiste zeichnet neu)
        const r = el.getBoundingClientRect(), R = e.el.getBoundingClientRect(), z = R.width / e.el.offsetWidth || 1;
        const g = document.createElement('div'); g.className = 'nm-ring';
        g.style.left = ((r.left + r.width / 2 - R.left) / z) + 'px'; g.style.top = ((r.top + r.height / 2 - R.top) / z) + 'px';
        e.el.appendChild(g); g.addEventListener('animationend', ev => { if(ev.target === g) g.remove(); });
      }
    }
  } catch(x){}
}
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); if(u && u.nmAfx) nmDecorate(u); return r; }; }
window.nmDecorate = nmDecorate;

/* ---------- Zuteilung ---------- */
const nmFront = () => alive()[0] || null;
const nmBossSummons = e => { try { return /summon\s*:/.test(String(e.ai)) || (e.moves || []).some(m => m.summon) || /summon\s*:/.test(JSON.stringify(typeof BOSS_PHASES !== 'undefined' && BOSS_PHASES[e.key === 'b_khepri' ? 'khepri' : e.key] ? Object.values(BOSS_PHASES[e.key === 'b_khepri' ? 'khepri' : e.key]).map(p => String(p.ai || '')) : '')); } catch(x){ return false; } };
const nmNoUndying = e => { const p = e.passive || {}; return !!(p.regrow || p.hpReassemble || /burrower/.test(e.key || '')); };
/* Darf der Gegner e (in der Gegnerliste list) den Affix id tragen? */
function nmEligible(e, id, list, o){
  o = o || {};
  const a = NM_AFX_D[id], n = alive().length || list.filter(x => !x.dead).length;
  if(nmIsOmma(e)) return NM_OMMA_POOL.includes(id);
  if(e.boss){ if(a.noBoss) return false; if(id === 'rallying' && !(n >= 2 || nmBossSummons(e))) return false; }
  if(id === 'undying' && nmNoUndying(e)) return false;
  if(NM_DOT.includes(id) && list.some(o => o !== e && !o.dead && !(e.group && o.group === e.group) && (o.nmAfx || []).some(x => NM_DOT.includes(x)))) return false;   // hoechstens EIN Gegner mit DoT-Affix
  if((id === 'shielding' || id === 'rallying' && !e.boss) && n < 2) return false;
  if(id === 'elusive' && (n < 2 || (o.front != null ? o.front === e : list.filter(x => !x.dead)[0] === e))) return false;
  return true;
}
function nmGive(e, id){
  if(!NM_AFX_D[id] || (e.nmAfx || []).includes(id)) return;
  (e.nmAfx = e.nmAfx || []).push(id); (e.nmV = e.nmV || {})[id] = nmVal(e, id); e.nmSt = e.nmSt || {};
  e.passive = e.passive || {}; e.passive[NM_AFX_D[id].key] = 1;
}
function nmTake(e, id){ if(!e.nmAfx) return; e.nmAfx = e.nmAfx.filter(x => x !== id); if(e.nmV) delete e.nmV[id]; if(e.passive) delete e.passive[NM_AFX_D[id].key]; }
/* zweiter Affix (Twin Terrors): andere Kategorie, nie zwei Heilungen, Lacerating nie mit Searing/Venomous */
function nmSecondOk(first, id){
  const A = NM_AFX_D[first], B = NM_AFX_D[id];
  if(A.cat === B.cat || (A.heal && B.heal)) return false;
  if(NM_DOT.includes(first) && NM_DOT.includes(id)) return false;
  return true;
}
function nmPick(e, list, used, have){
  let pool = NM_AFX_IDS.filter(id => nmEligible(e, id, list) && !(have || []).includes(id) && (!have || !have.length || nmSecondOk(have[0], id)));
  const fresh = pool.filter(id => !used.has(id)); if(fresh.length) pool = fresh;
  return pool.length ? pool[Math.floor(rng() * pool.length)] : null;
}
function nmAssign(list, kind){
  if(!nmOn() || PREVIEW) return;
  const idx = nmIdx(), used = new Set(), grp = {}, force = nmTestMode() && window.__NM_FORCE;
  for(const e of list){
    if(e.minion || e.echo || e.summoner || e.objOnly || e.mirage) continue;
    const always = e.boss || e.elite || nmIsOmma(e);
    if(force){ for(const id of [].concat(force)) if(NM_AFX_D[id]) nmGive(e, id); (e.nmAfx || []).forEach(id => used.add(id)); continue; }
    const roll = rng();                                                                   // immer genau ein rng() je Gegner (stabile Folge)
    if(!always && !nmMod('endlessNightmare') && roll >= NM_CHANCE[idx]) continue;
    if(e.group && grp[e.group]){ grp[e.group].forEach(id => nmGive(e, id)); continue; }
    const got = [], first = nmPick(e, list, used, null);
    if(first) got.push(first);
    if(first && always && nmMod('twinTerrors')){ const sec = nmPick(e, list, used, [first]); if(sec) got.push(sec); }
    got.forEach(id => { nmGive(e, id); used.add(id); });
    if(e.group) grp[e.group] = got.slice();
  }
  for(const m of list) if(m.mirage) nmShamCopy(m, list.find(x => x.elk === m.elk && !x.mirage));
}
{ const _f = evFightStart2; evFightStart2 = function(list, kind){ const r = _f.apply(this, arguments); try { nmAssign(list, kind); } catch(x){ console.error('nm assign', x); } return r; }; }

/* ---------- Werte: HP +15 %, Schaden +10 % (zusaetzlich zu Hard) ---------- */
{ const _me = makeEnemy; makeEnemy = function(){ window.NM_HPCTX = true; try { return _me.apply(this, arguments); } finally { window.NM_HPCTX = false; } }; }

/* Brutal: +10 % Schaden, in easyF (hardmode.js) mit eingerechnet -> ein Rundungsschritt */
{ const _ri = rollIntent; rollIntent = function(e){ const p = window.NM_BRUTAL; window.NM_BRUTAL = !!(e && e.nmAfx && e.nmAfx.includes('brutal')); try { return _ri.apply(this, arguments); } finally { window.NM_BRUTAL = p; } }; }

/* ---------- Wirkung ---------- */
const NMX = {act:null, mute:false};
const nmPhaseCap = e => { try { const key = e.key === 'b_khepri' ? 'khepri' : e.key; if(!e.boss || typeof BOSS_PHASES === 'undefined' || !BOSS_PHASES[key]) return e.maxHp; return Math.floor(e.maxHp * (4 - Math.max(1, Math.min(3, e.phase || 1))) / 3); } catch(x){ return e.maxHp; } };
function nmHeal(e, amount){ if(e.dead || amount <= 0) return; const room = nmPhaseCap(e) - e.hp; amount = e.boss ? Math.min(amount, room) : amount; if(amount > 0) heal(e, amount); }
const nmPct = (n, p) => Math.max(1, Math.round(n * p / 100));

/* Aktion eines Gegners: Kontext fuer Shattering/Venomous/Vampiric */
{ const _ea = enemyAction; enemyAction = async function(e){
    const prev = NMX.act; NMX.act = e && e.nmAfx && e.nmAfx.length ? {e, sh:new Set()} : null;
    try { return await _ea.apply(this, arguments); } finally { NMX.act = prev; } }; }
{ const _dd = dealDamage; dealDamage = function(t, amount){
    const A = NMX.act;
    if(!PREVIEW && A && !NMX.mute && t && t.hero && A.e && !A.e.dead && S.actor === A.e && amount > 0){           // Shattering: einmal je Angriff und Ziel, vor dem ersten Treffer
      if(nmHas(A.e, 'shattering') && !A.sh.has(t) && t.block > 0){ A.sh.add(t); const lose = nmPct(t.block, A.e.nmV.shattering); t.block = Math.max(0, t.block - lose); floatText(t, '-' + lose + ' Block', 'blk'); updateUnit(t); }
    }
    const r = _dd.apply(this, arguments);
    try {
      if(!PREVIEW && A && !NMX.mute && t && t.hero && A.e && !A.e.dead && S.actor === A.e && r > 0){
        if(nmHas(A.e, 'venomous')) applyStatus(t, 'poison', A.e.nmV.venomous);
        if(nmHas(A.e, 'vampiric')) nmHeal(A.e, nmPct(r, A.e.nmV.vampiric));
      }
      if(t && !t.hero && !t.dead && S.actor && S.actor.hero && !S.dotTick){                              // auch in PREVIEW (Kartenvorschau: Rueckschaden/Block), dort ohne Anzeige
        if(t.nmAfx && !t.nmSham && t.nmAfx.includes('thorned') && !S._thornHit && !S._thornDmg && !NMX.mute && amount > 0){           // Thorned: Schaden zurueck je Treffer (20.12.: nur Angriffe, nicht Thorns-Rueckschlag der Helden, wie Text)
          const h = S.actor, v = t.nmV.thorned; S._thornHit = true; NMX.mute = true; try { if(!PREVIEW) floatText(h, 'Thorned!', 'status-f'); dealDamage(h, v); } finally { S._thornHit = false; NMX.mute = false; } if(!PREVIEW) try { checkHeroDeaths(); } catch(x){}
        }
        if(nmHas(t, 'undying') && t.boss && t.hp > 0 && !t.nmSt.undyingUsed && t.hp < t.maxHp / 2){          // Boss-Undying: Block statt Ueberleben
          t.nmSt.undyingUsed = 1; gainBlock(t, nmPct(t.maxHp, t.nmV.undying)); if(!PREVIEW){ floatText(t, 'Undying!', 'blk'); updateUnit(t); } }
      }
    } catch(x){ console.error('nm dd', x); }
    return r; }; }

/* Shielding / Elusive: weniger Schaden auf Gegner (auch in PREVIEW, damit die Vorschau stimmt) */
{ const _ad = affixDmg; affixDmg = function(t, amount){
    let r = _ad.apply(this, arguments);
    try {
      if(r > 0 && t && !t.hero && S.actor && S.actor.hero && S.enemies && S.enemies.some(o => o.nmAfx)){
        let m = 1;
        for(const o of S.enemies) if(o !== t && nmHas(o, 'shielding')) m *= 1 - (o.nmV.shielding || 0) / 100;
        if(nmHas(t, 'elusive') && nmFront() !== t) m *= 1 - (t.nmV.elusive || 0) / 100;
        if(m < 1) r = Math.max(1, Math.round(r * m));
      }
    } catch(x){}
    return r; }; }

/* Warded: der erste Debuff je Runde verpufft */
{ const _as = applyStatus; applyStatus = function(u, key, n){
    try {
      if(n > 0 && u && !u.hero && !u.dead && u.nmAfx && !u.nmSham && u.nmAfx.includes('warded') && S.actor && S.actor.hero && !S.dotTick && (DEBUFF_SET.has(key) || ENEMY_DEBUFFS.includes(key))){
        const st = u.nmSt || (u.nmSt = {});
        if(st.wardR !== S.round){ st.wardR = S.round; st.wardN = 0; }
        if(st.wardN < (u.nmV.warded || 1)){ st.wardN++; floatText(u, 'Immune', 'blk'); if(!PREVIEW) updateUnit(u); return; }
      }
    } catch(x){}
    return _as.apply(this, arguments); }; }

/* Tod: Undying (Ueberleben), Rallying, Volatile, Lingering Dread */
{ const _ke = killEnemy; killEnemy = function(e){
    if(e && e.nmSham) return _ke.apply(this, arguments);
    try { if(e && !e.dead && !PREVIEW && e.nmAfx && e.nmAfx.length) e.nmAfxK = e.nmAfx.slice(); } catch(err){}   // Achievements (Know Your Fears, Double Dread): Affixe zum Todeszeitpunkt merken
    if(e && !e.dead && PREVIEW && nmOn()){                                                                 // Kartenvorschau (geklonter Zustand): Undying ueberlebt, Volatile trifft die Helden
      if(e.nmAfx && e.nmAfx.includes('undying') && !e.boss && !(e.nmSt && e.nmSt.undyingUsed)){ e.nmSt = e.nmSt || {}; e.nmSt.undyingUsed = 1; e.hp = nmPct(e.maxHp, e.nmV.undying); e.block = 0; return; }
      const vol = e.nmAfx && e.nmAfx.includes('volatile') ? (e.nmV || {}).volatile : 0, r = _ke.apply(this, arguments);
      if(vol && e.dead){ const pa = S.actor; S.actor = e; NMX.mute = true; try { living().forEach(h => dealDamage(h, vol)); } finally { S.actor = pa; NMX.mute = false; } }
      return r; }
    if(!e || e.dead || PREVIEW || !nmOn()) return _ke.apply(this, arguments);
    if(e.nmAfx && e.nmAfx.includes('undying') && !e.boss && !(e.nmSt && e.nmSt.undyingUsed)){
      e.nmSt = e.nmSt || {}; e.nmSt.undyingUsed = 1; e.hp = nmPct(e.maxHp, e.nmV.undying); e.block = 0;
      floatText(e, 'Undying!', 'heal-f'); updateUnit(e); return; }
    const afx = (e.nmAfx || []).slice(), vals = {...(e.nmV || {})};
    const r = _ke.apply(this, arguments);
    try {
      if(e.dead){
        const pa = S.actor;
        if(afx.includes('rallying') && !e.boss){ for(const o of alive()) if(o !== e) applyStatus(o, 'strength', vals.rallying); }
        for(const b of alive()) if(b.boss && b !== e && nmHas(b, 'rallying') && !e.fled) applyStatus(b, 'strength', b.nmV.rallying);
        if(afx.includes('volatile')){
          S.actor = e; NMX.mute = true;
          try { living().forEach(h => dealDamage(h, vals.volatile)); } finally { S.actor = pa; NMX.mute = false; }
          try { checkHeroDeaths(); } catch(x){}
        }
        if(nmMod('lingeringDread') && afx.length){
          const to = alive().filter(o => o !== e && !(o.nmAfx && o.nmAfx.length) && !o.echo);
          if(to.length){
            const rc = to[Math.floor(rng() * to.length)], front = nmFront();
            for(const id of afx){
              let use = id;
              if(!nmEligible(rc, use, S.enemies, {front})){ const alt = NM_AFX_IDS.filter(x => nmEligible(rc, x, S.enemies, {front}) && !(rc.nmAfx || []).includes(x)); use = alt.length ? alt[Math.floor(rng() * alt.length)] : null; }
              if(use) nmGive(rc, use);
            }
            e._nmPassed = 1; updateUnit(rc);
          }
        }
      }
    } catch(x){ console.error('nm kill', x); }
    return r; }; }

/* Rundenwechsel: Ende des Gegnerzugs (Searing, Lacerating, Fortified, Regenerating, Hexing), danach Anfang des Zugs (Ascending) */
async function nmTurnEnd(){
  const round = S.round;
  for(const e of alive().slice()){
    if(!e.nmAfx || !e.nmAfx.length || e.dead) continue;
    const pa = S.actor; S.actor = e;
    try {
      if(nmHas(e, 'searing')) living().forEach(h => applyStatus(h, 'burn', e.nmV.searing));
      if(nmHas(e, 'lacerating')) living().forEach(h => applyStatus(h, 'bleed', e.nmV.lacerating));
      if(nmHas(e, 'fortified')) gainBlock(e, nmPct(e.maxHp, e.nmV.fortified));
      if(nmHas(e, 'regenerating')) nmHeal(e, nmPct(e.maxHp, e.nmV.regenerating));
      if(nmHas(e, 'hexing') && round % e.nmV.hexing === 0){
        const L = e.boss ? living() : (living().length ? [living()[Math.floor(rng() * living().length)]] : []);
        for(const h of L){ const c = newCard('hex'); h.draw.splice(Math.floor(rng() * (h.draw.length + 1)), 0, c); floatText(h, '+1 Hex', 'status-f'); }
      }
      if(nmHas(e, 'undying') && e.boss && e.hp > 0 && !e.nmSt.undyingUsed && e.hp < e.maxHp / 2){ e.nmSt.undyingUsed = 1; gainBlock(e, nmPct(e.maxHp, e.nmV.undying)); floatText(e, 'Undying!', 'blk'); }
    } finally { S.actor = pa; }
    updateUnit(e);
  }
  living().forEach(updateUnit);
}
{ const _sr = startRound; startRound = async function(){
    if(nmOn() && !PREVIEW && S.enemies && S.enemies.length){
      try {
        if(S.round >= 1){ await nmTurnEnd(); if(allHeroesDead()){ await sleep(300); return defeat(); } }
        const next = S.round + 1;
        for(const e of alive()) if(nmHas(e, 'ascending') && (!e.boss || next % 2 === 0)){ applyStatus(e, 'strength', e.nmV.ascending); updateUnit(e); }
      } catch(x){ console.error('nm round', x); }
    }
    return _sr.apply(this, arguments); }; }

/* stateHash / Snapshot: Affixe und Zaehler gehoeren zum Zustand */
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments);
    try { for(const e of (S.enemies || [])) if(e.nmAfx && e.nmAfx.length) t += '|nm' + e.id + ':' + e.nmAfx.join(',') + ':' + JSON.stringify(e.nmV) + ':' + JSON.stringify(e.nmSt || {}); } catch(x){}
    return t; }; }
