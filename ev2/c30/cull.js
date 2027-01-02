/* ===== Nightblade: Cull (02.12.) – Mercy Stroke, Reaper's Chain, Headsman's Verdict =====
   Cull: Schwelle wird NACH dem Grundtreffer der Karte geprüft ("Below X% HP"). Nicht-Boss (auch Elites) stirbt sofort, ignoriert Block, Intangible, Aegis;
   Boss bekommt stattdessen einen zweiten Treffer mit festem Wert (+ Edelstein-Schaden, Strength/Mark/Weak/Vulnerable wirken).
   Assassinate (Flag crit:true → s.assn): Basistreffer ×1,5 am hintersten Gegner (oder Crit-Buff), danach Execute-Schwelle; Boss-Festtreffer und Kettenglieder ebenfalls ×1,5 auf solche Ziele.
   Kill-Pfad wie ein normaler Tod (killEnemy, Shadow Kill → Invisible, glOnKill). Ein Boss-Treffer zählt nicht als Cull.
   ax: c3:'cull', c3k = 1 Mercy (Einzelziel) | 2 Chain (Kette) | 3 Headsman (Fläche), c3n = Schwelle %, c3m = Boss-Schaden, c3e = Energie-Deckel. */
const CULL_T = {   // je Variante [normal, Upgrade, Foil, Foil+Upgrade]
  1:{dmg:[6, 8, 9, 12],   n:[20, 25, 25, 30], m:[10, 13, 15, 20]},
  2:{dmg:[7, 9, 11, 14],  n:[25, 30, 25, 30], m:[14, 18, 21, 27]},
  3:{dmg:[10, 13, 15, 20], n:[25, 30, 30, 35], m:[30, 40, 45, 60]}};
const cullIdx = c => (isFoil(c) ? 2 : 0) + (c.upgraded ? 1 : 0);
const CULL = {run:'*', pv:{}};
SVG.cullIcon = `<svg width="18" height="18" viewBox="0 0 40 40"><path d="M20 5 C11 5 6 11 6 18 C6 23 9 26 11 27 V33 H29 V27 C31 26 34 23 34 18 C34 11 29 5 20 5Z" fill="#f2ece0" stroke="#2a0a0a" stroke-width="2"/><circle cx="14" cy="19" r="4" fill="#2a0a0a"/><circle cx="26" cy="19" r="4" fill="#2a0a0a"/><path d="M18 26 L20 23 L22 26Z" fill="#2a0a0a"/><path d="M15 33 V29 M20 33 V29 M25 33 V29" stroke="#2a0a0a" stroke-width="1.6"/><path d="M3 37 L37 3" stroke="#2a0a0a" stroke-width="6" stroke-linecap="round"/><path d="M3 37 L37 3" stroke="#ff2a3a" stroke-width="3.6" stroke-linecap="round"/><path d="M5 35 L35 5" stroke="#fff" stroke-width="1" opacity=".7"/></svg>`;
GLOSS_STATUS.push(['cullIcon', 'Execute', 'Kills a non-boss enemy outright. Bosses take the listed damage instead. Chain: after an Execute or kill, also hits the rearmost enemy (Back Attack). Repeats with every further Execute or kill. Energy: +1 per Execute or kill, at most 2 per card.']);
try { KW_TERMS['Execute'] = ['Execute', 'Executes']; } catch(e){}
try { KW_SCAN = null; } catch(e){}

/* Bedingung: Ziel (bei Fläche: irgendein Gegner) schon unter n % HP */
{ const _co = cndOn; cndOn = function(key, n){
    if(key === 'tBelow'){ const x = CND_CTX; if(!x || !x.live) return false; return cndTargets().some(e => e.hp / e.maxHp * 100 < n); }
    return _co.apply(this, arguments); }; }

/* Karten */
const CULLTXT = (mode) => (s, x, b) => {
  const bs = `(bosses take ${C3V(x, b, 'c3m')})`;   // "damage" weglassen, damit der Text mit Assassinate passt
  const L = [C3K(cndOn('tBelow', x.c3n), mode === 3 ? `<b>Execute</b> all below ${C3V(x, b, 'c3n')}% HP ${bs}.` : mode === 2 ? `Target below ${C3V(x, b, 'c3n')}% HP: <b>Execute</b> ${bs}.` : `If the target is below ${C3V(x, b, 'c3n')}% HP: <b>Execute</b> ${bs}.`)];
  if(mode === 2) L.push(C3K(null, 'Each <b>Execute</b> or kill: chain to the rearmost enemy.'));
  if(mode === 3) L.push(C3K(null, `<b>Execute</b> or kill: +1 Energy`));
  return L; };
c3Add({
  ex_mercystroke:{name:'Mercy Stroke', rarity:'uncommon', cost:1, type:'attack', dmg:6, crit:true, ax:{c3:'cull', c3k:1, c3n:20, c3m:10}, up:{dmg:2, ax:{c3n:5, c3m:3}}, upText:'8 damage, below 25%, bosses 13', c3kw:['Execute'], c3txt:CULLTXT(1)},
  ex_reaperchain:{name:"Reaper's Chain", rarity:'rare', cost:2, type:'attack', atk:'back', dmg:7, crit:true, ax:{c3:'cull', c3k:2, c3n:25, c3m:14}, up:{dmg:2, ax:{c3n:5, c3m:4}}, upText:'9 damage, below 30%, bosses 18', c3kw:['Execute'], c3txt:CULLTXT(2)},
  ex_headsman:{name:"Headsman's Verdict", rarity:'legendary', cost:3, type:'attack', aoe:true, exhaust:true, dmg:10, crit:true, ax:{c3:'cull', c3k:3, c3n:25, c3m:30, c3e:2}, up:{dmg:3, ax:{c3n:5, c3m:10}}, upText:'13 damage, below 30%, bosses 40', c3kw:['Execute'], c3txt:CULLTXT(3)},
}, 'assassin', 'assassin');
{ const A = {
  ex_mercystroke:`<circle cx="27" cy="27" r="23" fill="#2a0f22"/><rect x="5" y="31" width="44" height="12" rx="3" fill="#24222e" stroke="#08060c" stroke-width="2"/><rect x="8" y="34" width="9" height="6" rx="1.5" fill="#ff2a40"/><path d="M9.5 35.3 H15" stroke="#ffb0b8" stroke-width="1.2" stroke-linecap="round"/><path d="M20 34 V40 M27 34 V40 M34 34 V40 M41 34 V40" stroke="#3a3848" stroke-width="1.4"/><path d="M18.5 28 V46" stroke="#ffd040" stroke-width="1.8" stroke-dasharray="2.4 1.6"/><g transform="rotate(38 31 20)"><path d="M29.2 7 L32.8 7 L32.8 30 L31 36 L29.2 30Z" fill="#dfe4f0" stroke="#08060c" stroke-width="1.6" stroke-linejoin="round"/><path d="M30.4 9 V29" stroke="#fff" stroke-width="1" opacity=".9"/><rect x="25" y="4" width="12" height="3.4" rx="1.2" fill="#b0882a" stroke="#08060c" stroke-width="1.4"/><rect x="29.3" y="-4" width="3.4" height="8" rx="1" fill="#5a1a2a" stroke="#08060c" stroke-width="1.4"/><circle cx="31" cy="-5.5" r="2.2" fill="#ffd040" stroke="#08060c" stroke-width="1.2"/></g><path d="M12 44 Q11 48 12.5 50 Q14 48 13 44Z" fill="#ff2a40" stroke="#08060c" stroke-width="1"/>`,
  ex_reaperchain:`<rect x="2" y="2" width="50" height="50" rx="5" fill="#141a2a"/><path d="M8 22 Q10 4 30 5 Q22 9 18 16 Q15 22 16 28Z" fill="#cfd6e6" stroke="#06080e" stroke-width="1.8" stroke-linejoin="round"/><path d="M11 18 Q14 8 25 6.5" stroke="#fff" stroke-width="1.2" fill="none"/><path d="M15 27 L19 33" stroke="#6a3a1a" stroke-width="4" stroke-linecap="round"/><g fill="none" stroke-width="2.2"><ellipse cx="22.5" cy="35" rx="3.4" ry="2.2" transform="rotate(35 22.5 35)" stroke="#06080e"/><ellipse cx="22.5" cy="35" rx="3.4" ry="2.2" transform="rotate(35 22.5 35)" stroke="#9aa6c0" stroke-width="1.2"/><ellipse cx="27" cy="38" rx="2.2" ry="3.4" transform="rotate(35 27 38)" stroke="#06080e"/><ellipse cx="27" cy="38" rx="2.2" ry="3.4" transform="rotate(35 27 38)" stroke="#9aa6c0" stroke-width="1.2"/><ellipse cx="31.5" cy="40.5" rx="3.4" ry="2.2" transform="rotate(20 31.5 40.5)" stroke="#06080e"/><ellipse cx="31.5" cy="40.5" rx="3.4" ry="2.2" transform="rotate(20 31.5 40.5)" stroke="#9aa6c0" stroke-width="1.2"/></g><g stroke="#06080e" stroke-width="1.6"><path d="M38 30 Q38 23 44 23 Q50 23 50 30 Q50 33 47.5 34 V37 H40.5 V34 Q38 33 38 30Z" fill="#e8e2d0"/><path d="M34 42 Q34 37 38.5 37 Q43 37 43 42 Q43 44 41.2 44.8 V47 H35.8 V44.8 Q34 44 34 42Z" fill="#e8e2d0"/></g><circle cx="41.6" cy="29.5" r="1.8" fill="#ff2a2a"/><circle cx="46.4" cy="29.5" r="1.8" fill="#ff2a2a"/><circle cx="37" cy="41.5" r="1.3" fill="#ff2a2a"/><circle cx="40" cy="41.5" r="1.3" fill="#ff2a2a"/><path d="M40 25 Q43 24 45 24.5" stroke="#fff" stroke-width="1" fill="none"/>`,
  ex_headsman:`<circle cx="27" cy="25" r="22" fill="#3a0a10"/><circle cx="27" cy="25" r="15" fill="#5a1018" opacity=".7"/><path d="M4 48 Q27 36 50 48" stroke="#ff3a2a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 52 Q27 42 45 52" stroke="#ffa030" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M21 14 H33 V40 Q33 44 27 44 Q21 44 21 40Z" fill="#d8dce8" stroke="#08060c" stroke-width="1.8" stroke-linejoin="round"/><path d="M27 16 V41" stroke="#8a90a4" stroke-width="1.6"/><path d="M23.4 16 V39" stroke="#fff" stroke-width="1.1"/><rect x="14" y="10" width="26" height="4.4" rx="1.6" fill="#c8961e" stroke="#08060c" stroke-width="1.6"/><rect x="24.6" y="2" width="4.8" height="8.5" rx="1" fill="#2a1418" stroke="#08060c" stroke-width="1.4"/><circle cx="27" cy="2.4" r="2.4" fill="#ffd040" stroke="#08060c" stroke-width="1.2"/><circle cx="27" cy="29" r="5.4" fill="#b01020" stroke="#08060c" stroke-width="1.5"/><path d="M24.6 28 Q24.6 25.4 27 25.4 Q29.4 25.4 29.4 28 Q29.4 29.2 28.4 29.6 V31 H25.6 V29.6 Q24.6 29.2 24.6 28Z" fill="#ffe0a0"/><circle cx="26" cy="28" r=".7" fill="#b01020"/><circle cx="28" cy="28" r=".7" fill="#b01020"/><path d="M16 12.4 H38" stroke="#ffe68a" stroke-width="1" opacity=".8"/>`};
  for(const k in A){ CARD_ART[k] = A[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${A[k]}</svg>`; if(CARDS[k]) CARDS[k].art = () => SVG['card_' + k]; } }
try { ['ex_mercystroke', 'ex_reaperchain', 'ex_headsman'].forEach(k => C3_RADIUS_NONE.add(k)); } catch(e){}

/* Foil: Schwelle/Boss-Wert fest aus der Tabelle (Schaden macht der Standard-Foil ×1,5); Energie-Deckel bleibt */
{ const _af = applyFoil; applyFoil = function(s, d){
    if(s.ax && s.ax.c3 === 'cull'){ const x0 = s.ax, k = x0.c3k, T = CULL_T[k], i = 2 + (s.upgraded ? 1 : 0), c0 = s.cost, r = _af.call(this, s, d);
      s.cost = c0; delete s.foilCost; if(s.foilDraw){ s.draw = 0; delete s.foilDraw; }
      s.ax = {...s.ax, c3n:T.n[i], c3m:T.m[i]}; if(x0.c3e) s.ax.c3e = x0.c3e; return r; }
    return _af.apply(this, arguments); }; }

/* Effekt */
(() => { const st = document.createElement('style'); st.textContent = `.cullfx{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:40;overflow:visible}
.cullfx i{position:absolute;left:-15%;top:42%;width:130%;height:6px;border-radius:3px;background:linear-gradient(90deg,transparent,#fff 35%,#ff2a3a 70%,transparent);box-shadow:0 0 12px #ff2a3a;transform-origin:left center;animation:cullSl .5s ease-out forwards}
@keyframes cullSl{0%{transform:rotate(-38deg) scaleX(0);opacity:1}55%{transform:rotate(-38deg) scaleX(1);opacity:1}100%{transform:rotate(-38deg) scaleX(1);opacity:0}}`; document.head.appendChild(st); })();
function cullFx(e){ try { AX.flash(e, '#ff2a2a', {b:1.6}); } catch(x){} try { const f = document.createElement('div'); f.className = 'cullfx'; f.innerHTML = '<i></i>'; e.el.appendChild(f); setTimeout(() => f.remove(), 600); } catch(x){} try { AUDIO.sfx('critfx'); } catch(x){} }
function cullKilled(h, K, e){                                              // wie nach einem normalen Kill im Kartenablauf
  if(!e.dead) return;
  if(K){ if(!(K.killedSet = K.killedSet || new Set()).has(e)){ K.killedSet.add(e); K.killed = true; glOnKill(h); } }
  if(h.spec === 'assassin' && !h.status.invis) applyStatus(h, 'invis', 1);   // Shadow Kill (Flag, nicht stapeln) (die gleiche Karte hat Invisible schon beim Start verbraucht)
}
async function cullKill(h, e, K, hv){                    // hv: der Henker der Karte vollstreckt (Headsman's Verdict)
  if(!PREVIEW){ await execFx(e, false, hv && h); }               // Execute-Animation (execfx.js) statt Schwebetext; Einschlag bei ~190 ms, Tod danach
  else CULL.pv[CULL.run + ':' + e.id] = 1;
  if(e.dead) return false;
  delete e.status.intangible; delete e.status.aegis; e.block = 0;
  const pa = S.actor; S.actor = h;
  try { histAdd(e, 'cull', 1); if(e.hp > 0) loseHP(e, e.hp, 'crit-f'); if(e.hp <= 0 && !e.dead) killEnemy(e); } finally { S.actor = pa; }
  try { if(!PREVIEW && S.rs && e.dead) rsH(h.id).culls = (rsH(h.id).culls || 0) + 1; } catch(x){}
  cullKilled(h, K, e);
  if(!PREVIEW){ updateUnit(e); await sleep(120); }
  return e.dead;
}
/* Schwelle prüfen: 'cull' | 'boss' | null */
async function cullTry(h, e, o, K, force){
  if(!e || e.dead || e.hp <= 0) return null;
  if(!force && !(e.hp / e.maxHp * 100 < o.n)) return null;
  if(e.boss){
    if(!PREVIEW){ await execFx(e, true, force && h); }               // Boss: nur Hieb + Schnitt (execfx.js)
    c3OwnerHit(h, e, K && K.cullA && K.cullA.has(e) ? Math.round(o.m * 1.5) : o.m);   // Assassinate: Boss-Festtreffer ebenfalls ×1,5
    cullKilled(h, K, e); return 'boss'; }
  return (await cullKill(h, e, K, force)) ? 'cull' : null;
}
function cullStatus(s, e){ if(s.poison) applyStatus(e, 'poison', s.poison); if(s.weak) applyStatus(e, 'weak', s.weak); if(s.vuln) applyStatus(e, 'vulnerable', s.vuln);
  if(s.burn) applyStatus(e, 'burn', s.burn); if(s.ice) applyStatus(e, 'ice', s.ice); if(s.mark) applyStatus(e, 'mark', s.mark); }
C3H.cull = {
  hit:(h, s, t, K) => { if(s.assn && (h.status.critBuff || t === rearmost())) (K.cullA = K.cullA || new Set()).add(t); return 0; },   // merkt Assassinate-Ziele (Basis-Treffer ×1,5 macht der Standardpfad)
  post:async (h, c, s, d, K) => {
    const x = s.ax, k = x.c3k, T = CULL_T[k], base = T.dmg[cullIdx(c)];
    const o = {n:x.c3n, m:x.c3m + Math.max(0, s.dmg - base)};            // Edelstein-/Bonusschaden zählt auch auf den Boss-Festtreffer
    const hit = (K.c3hits || []).filter(e => !e.dead);
    if(k === 1){ await cullTry(h, (K.c3hits || [])[0], o, K); return; }
    if(k === 2){
      const t0 = (K.c3hits || [])[0];                                     // 21.12.: auch ein normaler Kill durch den Treffer loest die Kette aus
      let r = t0 && t0.dead ? 'cull' : await cullTry(h, t0, o, K), n = 0;
      while(r === 'cull' && n < 30 && !h.dead){                           // 02.01. Nutzer: kein Limit, die Kette laeuft weiter, solange jedes Glied toetet (30 = nur Notbremse)
        const nx = rearmost(); if(!nx || nx.dead) break; n++;              // 21.12.: Kette trifft immer als Back Attack den hintersten Gegner
        if(!PREVIEW){ try { AX.flash(nx, '#ff2a2a', {b:1}); } catch(e){} await sleep(220); }
        const inv = !!h.status.invis;                                        // 02.01. Nutzer: jeder Treffer nutzt Invisible fuer sich; der Kill davor hat es gerade gegeben (Shadow Kill)
        if(inv && !pdShadeKeep(h)){ delete h.status.invis; updateUnit(h); floatText(h, 'Ambush!', 'dmg'); }
        let amt = krHit(h, s, nx, K, s.dmg); if(inv) amt = Math.round(amt * INVIS_MULT);
        if(s.assn || (K.cullA && K.cullA.has(nx))) amt = Math.round(amt * 1.5);   // Assassinate: Kettenglied trifft den hintersten Gegner
        if(s.assn) (K.cullA = K.cullA || new Set()).add(nx);              // Boss-Festtreffer am Kettenglied ebenfalls x1,5
        const dealt = c3OwnerHit(h, nx, amt); cullStatus(s, nx); krOnHit(h, s, nx, K, dealt); cullKilled(h, null, nx);
        r = nx.dead ? 'cull' : await cullTry(h, nx, o, K); }
      return; }
    const snap = hit.filter(e => e.hp / e.maxHp * 100 < o.n);            // alle gleichzeitig prüfen
    let n = (K.c3hits || []).filter((e, i, a) => e.dead && a.indexOf(e) === i).length;   // 21.12.: normale Kills durch den Treffer zaehlen mit
    for(const e of snap){ if(e.dead) continue; if(await cullTry(h, e, o, K, true) === 'cull') n++; }
    if(n) c3Energy(h, Math.min(x.c3e, n));
  }};

/* Vorschau: Totenkopf + "Cull" statt Zahl, wenn das Ziel gecullt würde */
{ const _sp = simulatePlay; simulatePlay = async function(hid, cid, tid){ CULL.run = tid || '*'; return _sp.apply(this, arguments); }; }
{ const _ps = dmgPreviewStart; dmgPreviewStart = async function(){
    CULL.pv = {};
    const r = await _ps.apply(this, arguments);
    try { for(const e of alive()){ if(!e.el || !(CULL.pv[e.id + ':' + e.id] || CULL.pv['*:' + e.id])) continue;
        const el = e.el.querySelector('.dmgprev'); if(!el) continue;
        const b = [...el.querySelectorAll('b')].pop(); if(b) b.textContent = 'Execute';
        if(!el.querySelector('.dpk')){ const i = document.createElement('i'); i.className = 'dpk'; i.innerHTML = INC_ICON.skull; (el.querySelector('.ir') || el).appendChild(i); }
        const viell = /\?/.test((el.querySelector('.dpk') || {}).textContent || ''); el.classList.toggle('lethal', !viell); el.dataset.tip = viell ? 'Execute: this enemy may die outright, depending on the roll' : 'Execute: this enemy would die outright'; } } catch(x){}
    return r; }; }
/* Verlauf + Run-Statistik */
{ const _hf = histFxText; histFxText = function(f){ if(f && f.kind === 'cull') return `<b class="hdmg">Execute</b> ${f.who}`; return _hf.apply(this, arguments); }; }

/* Nightblade-Passiv (21.12.): jeder Kampf beginnt Invisible (wie durch Shadow Kill, nach dem Entfernen zu Zugbeginn, haelt bis zum eigenen Zug der Runde 2) */
{ const _dc = drawCards; drawCards = function(h, n){
  try { if(h && h.spec === 'assassin' && h.openDraw && !h.dead && !PREVIEW && S.round === 1 && !h.status.invis){ applyStatus(h, 'invis', 1); updateUnit(h); } } catch(e){ console.error(e); }
  return _dc.apply(this, arguments); }; }
try { const NB = SPECS.assassin.find(x => x.id === 'assassin'); if(NB && !/Starts each fight/.test(NB.passive)) NB.passive += ' Starts each fight Invisible.'; } catch(e){}
