/* === Kartenänderungen 30.11. (Fable-Auftrag) – Teil 1: Werte und kleine Regeln === */
Object.defineProperty(window, 'MARK_CAP', {configurable:true, get:() => { try { return mfxOn() && mcFind('deadeye', 'MCR') ? 40 : 30; } catch(e){ return 30; } }});   // 31.12.: Deadeye-Talent MCR hebt die Grenze fuer alle auf 40
/* */                                                     // Mark: höchstens +30 % Schaden
function c30Blocked(h, s){ return !!c30BlockReason(h, s); }
function c30BlockReason(h, s){
  if(!s || !h) return '';
  if(s.ax && s.ax.c30PermOnce && S.c30Perm && S.c30Perm[h.id] === S.fight) return 'A permanent Imprint was already made this fight';
  if(s.c30NeedBlock && !(h.block > 0)) return 'You have no Block';
  if(s.c30NeedServants && (h.servants || []).length < s.c30NeedServants) return s.c30NeedServants > 1 ? 'You need at least 2 Servants' : 'You have no Servants';
  if(s.c30Reason){ try { const r = s.c30Reason(h, s); if(r) return r; } catch(e){} }
  return '';
}
(() => {
  const C = CARDS, set = (k, o) => { if(C[k]) Object.assign(C[k], o); };
  /* ---- Knight ---- */
  set('gshieldstrike', {kx:{blockDmgPct:100, halfBlock:1}});
  set('enduringthorns', {buffText:'At the start of your turn you keep 50% of your Thorns.', buffTextUp:'At the start of your turn you keep <b class="up">75%</b> of your Thorns.', upText:'Keep 75%'});
  try { STATUS.enduring.tip = n => `Enduring Thorns (buff): at the start of your turn you keep ${n >= 2 ? 75 : 50}% of your Thorns.`; } catch(e){}
  /* ---- Thief / Soulforger: Epic-Block-Powers auf 6 (vorher 4, schwächer als Nice Suit) ---- */
  set('fatpurse', {buff:{key:'fortify', n:6}, buffText:'Gain 6 Block at the start of each of your turns.', up:{buffN:3}, upText:'9 Block'});
  set('deadmanstreasure', {exhaust:true});   // 01.01.2027 (Nutzer): Vanish, damit sie pro Kampf nur einmal Gems holt
  set('smithoath', {buff:{key:'fortify', n:6}, buffText:'Gain 6 Block at the start of each of your turns.', up:{buffN:3}, upText:'9 Block'});
  /* ---- Mage ---- */
  set('constellation', {ax:{constel:3, constelV:12}});                                   // 09.12.: Heilwert als ax (Foil 18)
  set('hymndawn', {ax:{hymn:8}, up:{ax:{hymn:4}}, upText:'+12'});                 // 09.12.: Hymn of Dawn Wert verdoppelt (4/6 -> 8/12)
  set('sunfall', {dmg:32, burnAll:12, up:{dmg:8, burnAll:4}, upText:'40 damage, Burn 16'});
  const rng = (k, a, b, ua, ub, ut) => set(k, {dmgMin:a, dmgMax:b, dmg:Math.round((a + b) / 2), up:{dmgMin:ua, dmgMax:ub, dmg:Math.round((ua + ub) / 2)}, upText:ut});
  rng('sparkinit', 4, 6, 2, 2, '6–8 damage'); rng('chainflicker', 4, 7, 1, 2, '5–9 damage'); rng('lightrepeater', 4, 6, 1, 1, '5–7 damage');
  rng('lightbarrage', 4, 6, 1, 1, '5–7 damage'); rng('thunderstorm', 5, 8, 2, 2, '7–10 damage'); rng('thousandstorm', 3, 5, 2, 2, '5–7 damage');
  if(C.stormcollapse) Object.assign(C.stormcollapse, {dmgMin:3, dmgMax:5, dmg:4, up:{...C.stormcollapse.up, dmgMin:1, dmgMax:1, dmg:1}, upText:'4–6 damage, +3'});
  for(const k of ['celmend', 'greatermend', 'starlit']) if(C[k]) C[k].ax = {...(C[k].ax || {}), retain:1};
  for(const k of ['chargestorm', 'stormsequence', 'etchecho']){ delete C[k]; }
  /* ---- Assassin ---- */
  if(C.thousandcuts) C.thousandcuts.kx = {...(C.thousandcuts.kx || {}), bleed:1};
  set('carrionswarm', {dmg:4, hits:3, up:{dmg:1, poison:1}, upText:'5 damage, 2 Poison'});
  set('umbralcloak', {block:8, up:{block:3}, upText:'11 Block'});
  set('markweak', {cost:0});
  set('throatslit', {dmg:9, kx:{bleed:2}, up:{dmg:2, ax:{invisDmg:2}, kx:{bleed:1}}, upText:'11 damage, bonus 8, 3 Bleed'});
  set('corruptstrike', {dmg:7});   // 21.12.: 6 -> 7, Upgrade (+25%) 9
  set('fanblades', {hits:4});     // 21.12.: 3 -> 4 Treffer (Nutzer)
  set('shadowclone', {hits:4, cost:2});   // 21.12.: 3 -> 4 Treffer, 02.01.: Kosten 3 -> 2 (Nutzer)
  set('isolation', {cost:2});      // 21.12.: Kosten 3 -> 2
  set('openwound', {kx:{bleed:2}, up:{kx:{bleed:1}}, upText:'3 Bleed, Expose upgraded'});
  if(C.serrated) C.serrated.kx = {...(C.serrated.kx || {}), bleed:1};
  /* ---- Brawler ---- */
  set('curfew', {cost:2});
  /* ---- Soulbinder ---- */
  set('echoglyph', {rarity:'epic', cost:4, up:{cost:-1}, upText:'Costs 3'});
  set('etchhaste', {cost:1, up:{draw:1}, upText:'Also draw 1 card'});
  set('hasteglyph', {cost:2, imprintCards:2, draw:0, up:{draw:1}, upText:'Draw 1 card'});
  for(const k of ['engrave', 'eternalrune', 'eternityrune']) if(C[k]) C[k].ax = {...(C[k].ax || {}), c30PermOnce:1};
  set('spiritbulwark', {cost:2});
  set('threadheal', {healAll:2, up:{healAll:1}, upText:'Heal ALL 3'});
  /* ---- Eldritch ---- */
  set('sleeperdreams', {draw:2});
  set('riptide', {perServant:2});
  set('pressurewave', {dmg:6, up:{dmg:2}, upText:'8 damage'});
  try { STATUS.mark.tip = n => `Mark: this enemy takes +${Math.min(MARK_CAP, n)}% damage from every hit (from every hero, max +${MARK_CAP}%). Marks do not fade; a Detonate effect makes them explode.`; } catch(e){}
  try { const g = GLOSS_STATUS.find(x => x[0] === 'markIcon'); if(g) g[2] = 'A Marked enemy takes +1% damage per Mark from every hit – from every hero, at most +30%. More Marks still count for Detonate and for card thresholds (e.g. 20+ Marks). Marks do not fade; a Detonate effect makes them explode. When a Marked enemy dies, its Marks are gone.'; } catch(e){}
})();
/* Shieldstrike: 50 % des Blocks verbrauchen (nach dem Schaden); Dauerprägungen 1× pro Kampf merken */
{ const _c30KP = krPost; krPost = async function(h, c, s, d, K){ const r = await _c30KP.apply(this, arguments);
    try { if(s.kx && s.kx.halfBlock && h.block > 0){ const n = Math.ceil(h.block / 2); h.block -= n; if(!PREVIEW){ floatText(h, `−${n} Block`, 'blk'); updateUnit(h); } } } catch(e){}
    try { if(s.ax && s.ax.c30PermOnce){ S.c30Perm = S.c30Perm || {}; S.c30Perm[h.id] = S.fight; } } catch(e){}
    return r; }; }
{ const _c30DP = krDescPost; krDescPost = function(c, s, d, L){ const r = _c30DP.apply(this, arguments);
    try { if(s.ax && s.ax.c30PermOnce) L.push('Only one permanent Imprint card per fight.'); } catch(e){}
    return r; }; }
/* 30.11. spät: Tidecaller-Kosten */
(() => { const C = CARDS; if(C.abyssmutation) C.abyssmutation.cost = 3; if(C.abysscommander) C.abysscommander.cost = 1; if(C.abyssinstinct) C.abyssinstinct.cost = 1; })();
/* 30.11. spät: Templar-Epics/Rares angehoben */
(() => { const C = CARDS;
  if(C.pheavenwrath) Object.assign(C.pheavenwrath, {dmg:30, kx:{...C.pheavenwrath.kx, perFive:3}, upText:'37 damage, +4'});
  if(C.divineprotect) C.divineprotect.cost = 3;
  if(C.judgmentdivine) Object.assign(C.judgmentdivine, {dmg:26, upText:'34 damage, +75%'});
  if(C.celestialfort) C.celestialfort.upText = '15 Block, 5 Thorns';
})();
/* 1.12.: Acolyte – Sanity-Karten stellen 33 % mehr her */
(() => { const C = CARDS;
  if(C.clarity) Object.assign(C.clarity, {sanity:5, up:{...C.clarity.up, sanity:2}});
  if(C.trance) Object.assign(C.trance, {sanity:7, up:{...C.trance.up, sanity:1}});
  if(C.steadfast) Object.assign(C.steadfast, {sanity:9, up:{...C.steadfast.up, sanity:4}});
  if(C.sanityhold) Object.assign(C.sanityhold, {sanity:8, up:{...C.sanityhold.up, sanity:3}});
  if(C.regaincontrol) Object.assign(C.regaincontrol, {buff:{...C.regaincontrol.buff, n:7}, buffText:'At the start of your turn: gain 7 Sanity and lose as much Corruption.'});
})();
/* 01.12.: Harbinger of Ruin +25 % Schaden: 20 → 25, Upgrade 25 → 31 */
(() => { const C = CARDS; if(C.harbinger) Object.assign(C.harbinger, {dmg:25, up:{...C.harbinger.up, dmg:6}}); })();
/* 01.12.: Bottomless Gourd: „Gain 2 Strength.“ (Foil ersetzt die Zahl automatisch) */
(() => { if(CARDS.bottomless) CARDS.bottomless.buffText = 'Gain 2 Strength.'; })();

/* 21.12. (Nutzer): Evil Thoughts Foil/Foil+: bei 100 Corruption 3 statt 2 Karten ziehen (Foil unterscheidet sich auch in der Stufe) */
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && c.key === 'evilthoughts' && s && isFoil(c) && corruptionOf() >= 100) s.draw = (s.draw || 0) + 1; } catch(e){}
    return s; }; }
{ const _cd = cardDesc; cardDesc = function(c){ const r = _cd.apply(this, arguments);
    try { if(c && c.key === 'evilthoughts' && isFoil(c) && typeof r === 'string') return r.replace(/(→|&rarr;)(\s*draw )2\b/, '$1$23'); } catch(e){}
    return r; }; }
