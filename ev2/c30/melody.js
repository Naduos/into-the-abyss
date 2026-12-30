/* === 01.12.: Melody-Umbau – Melodie-Leiste über der HP-Leiste, neue Melodien, Cue, Fortissimo, Refrain, Headphones, Requiem, Sonata === */
Object.assign(SG_MEL_COL, {melancholy:'#3e5fae', drive:'#c96a5c', lament:'#8fe08a'});
BUFF_LEVEL_KEYS.sgForte = 'max';
const SG_MEL_NAME = {melancholy:'Melancholy', drive:'Drive', lament:'Lament'};
const SG_MEL_FX = {                                                      // Kurztexte (Leiste, Auswahl, Glossar)
  melancholy:{cost:'Cleanse and debuff cards cost 1 less (min 1).', fx:n => `Every hero loses ${n === 1 ? '1 random debuff stack' : n + ' random debuff stacks'}.`},
  drive:{cost:'Pow\u0065r cards and cards that give buffs cost 1 less (min 1).', fx:n => `ALL heroes gain ${n} Migh\u0074.`},
  lament:{cost:'Heal and Block cards cost 1 less (min 1).', fx:(n, h) => `ALL heroes gain ${sgLamBlk(h) * n} Block.`}};
// Metaprogression (Nutzer 20.12.): Melody-Klassentalent VC hebt den Lament-Block von 4 auf 5
function sgLamBlk(h){ try { return 4 + (h && h.spec === 'melody' && typeof metaHas === 'function' && metaHas(h, 'VC') ? 1 : 0); } catch(e){ return 4; } }
const sgMelMult = h => (sgRun(h).fav ? 2 : 1) * (1 + (h.status && h.status.sgForte ? bcp(h, 'sgForte') : 0));
sgMelLv = function(h, m){                                                // aktive Melodie → Wirkungsfaktor (Favourite ×2, Fortissimo ×(1 + Kopien)), sonst 0
  if(!h || h.spec !== 'melody' || sgRun(h).head) return 0;
  return (h.sgMel || []).includes(m) ? sgMelMult(h) : 0;
};
sgMelSync = function(h){ if(!h || h.spec !== 'melody') return; for(const m of SG_MELS) delete h.status[SG_MEL_ST[m]]; if(!PREVIEW) updateUnit(h); };
sgHealOut = function(h, t, n, multi){                                    // Melody-Heilung (Lament gibt keinen Heilbonus mehr; Sustain bleibt)
  if(!t || t.dead || n <= 0) return 0;
  const miss = t.maxHp - t.hp, over = Math.max(0, n - miss);
  const got = m2Heal(h, t, n);
  if(over > 0 && h.status.sgSustain){ const b = Math.min(over, bcpm(h, 'sgSustain', h.status.sgSustain)); if(b > 0) gainBlock(t, b, true); }
  sgFx(() => sgNoteFx(h, t, SG_MEL_COL.lament));
  return got;
};
sgAllyPlayed = function(h){                                              // Verbündete Karte: Melody +1 Cheer (Melancholy wirkt jetzt beim Wählen)
  for(const m of living()){
    if(m === h || m.spec !== 'melody') continue;
    let n = 1;
    if(m.sgDuett){ n = m.sgDuett === h.id ? 2 : 0; }
    if(m.sgRising && m.sgRising === h.id && n > 0) n += 1;
    sgMelCheer(m, n);
  }
};
function sgMelCat(d, s){
  const x = s.ax || {}, cat = x.sgCat || (d.ax && d.ax.sgCat);
  return {
    melancholy: cat === 'cleanse' || !!(x.sgCleanse || x.sgVuln || x.sgWeakAll || x.sgStun || x.sgOctave || s.weak || s.vuln || s.poison || s.burn || s.ice || s.mark),
    drive: d.type === 'buff' || cat === 'buff' || !!(x.sgPower || x.sgPowerOther || x.sgPowerAll || x.sgMightAll || x.sgDrawNext || x.sgEnergy || s.buff),
    lament: cat === 'heal' || !!(s.block || s.blockAll || s.heal || s.healAll || x.sgHeal || x.sgHealAll || x.sgReverb || x.sgSonata || x.sgGemBlock)};
}
sgMelCostAdj = function(h, d, s){                                       // aktive Melodie: passende Karten −1 (nie unter 1); Favourite/Fortissimo verdoppeln nur die Wirkung
  if(!h || h.spec !== 'melody' || !(s.cost > 0) || sgRun(h).head) return;
  const C = sgMelCat(d, s);
  if(SG_MELS.some(m => C[m] && (h.sgMel || []).includes(m))){ s.cost = Math.max(1, s.cost - 1); s.sgMelCut = 1; }
};
function sgMelCap(h){ return 1 + (h.status.sgPoly ? c3Cps(h, 'sgPoly') : 0); }   // Polyphony: eine Melodie mehr pro Kopie
function sgMelCanPick(h){
  if(!h || h.spec !== 'melody' || h.dead || sgRun(h).head) return false;
  if(sgRun(h).fav && !sgRun(h).favPending) return false;
  return (h.sgMelPicks || 0) < sgMelCap(h) && (h.sgMel || []).length < SG_MELS.length;
}
function sgMelFire(h, m, mehr){                                         // Wirkung beim Wählen (mehr: nur der Nachschlag, wenn Fortissimo erst danach kommt, runde1230.js)
  const n = sgMelLv(h, m) && (mehr || sgMelLv(h, m)); if(!n) return;
  const hi = histBegin(h, `Melody – ${SG_MEL_NAME[m]}`, true);
  try {
    if(m === 'melancholy') for(const u of living()){
      let got = 0;
      const nx = n + (!mehr && typeof mcHas === 'function' && mcHas(h, 'SCR') ? 1 : 0);   // Talent SCR: 2 statt 1
      for(let k = 0; k < nx; k++){ const L = HERO_DEBUFF_KEYS.filter(q => (u.status[q] || 0) > 0); if(!L.length) break;
        const key = L[Math.floor(rng() * L.length)]; u.status[key]--; if(!u.status[key]) delete u.status[key]; got++; }
      if(got){ sgFx(() => sgMelPulse(h, 'melancholy', u)); if(!PREVIEW) updateUnit(u); }
    }
    if(m === 'drive') living().forEach(u => { applyStatus(u, 'power', n); sgFx(() => sgMelPulse(h, 'drive', u)); });
    if(m === 'lament') living().forEach(u => { gainBlock(u, sgLamBlk(h) * n, true); sgFx(() => sgMelPulse(h, 'lament', u)); });
  } finally { histEnd(hi); }
}
function sgPickMel(h, m){
  if(!sgMelCanPick(h) || !SG_MELS.includes(m) || (h.sgMel || []).includes(m)) return false;
  h.sgMel = [...(h.sgMel || []), m]; h.sgMelPicks = (h.sgMelPicks || 0) + 1;
  const R = sgRun(h); if(R.favPending){ R.fav = m; delete R.favPending; sgFloat(h, 'Favourite Song!', 'crit-f'); }
  sgMelSync(h); sgSnd('sgmel', {m}); sgFx(() => sgMelChangeFx(h, m));
  sgMelFire(h, m);
  if(!PREVIEW){ living().forEach(updateUnit); renderHand(); }
  return true;
}
/* Rundenbeginn: Melodie läuft aus (gilt bis zum Start des nächsten Zuges); Favourite Song spielt automatisch weiter */
{ const _ts = krTurnStart; krTurnStart = function(h){ _ts.apply(this, arguments);
    if(h && h.spec === 'melody'){ h.sgMel = []; h.sgMelPicks = 0; delete h.sgChanged; sgMelSync(h); } }; }
{ const _ad = m2AfterDraw; m2AfterDraw = function(){ const r = _ad.apply(this, arguments);
    for(const h of living()) if(h.spec === 'melody' && !sgRun(h).head && sgRun(h).fav && !sgRun(h).favPending && !(h.sgMel || []).length){
      h.sgMel = [sgRun(h).fav]; h.sgMelPicks = sgMelCap(h); sgMelSync(h); sgSnd('sgmel', {m:sgRun(h).fav}); sgFx(() => sgMelChangeFx(h, sgRun(h).fav)); sgMelFire(h, sgRun(h).fav); }
    return r; }; }
/* ---------- Karten ---------- */
sgAdd({
  sgcue:       {name:'Cue', rarity:'common', custom:true, basic:true, token:true, noPool:true, noUpgrade:true, cost:0, type:'skill', allyTarget:true, ax:{sgCue:1}, txt:() => ['An ally gains <b>1</b> Energy.']},
  sgfortissimo:{name:'Fortissimo', rarity:'epic', cost:3, type:'buff', buff:{key:'sgForte', n:1}, buffText:'Your Melody effects are doubled.', up:{initiate:true}, upText:'Initiate', ax:{sgCat:'buff'}},
}, 'melody');
Object.assign(CARDS.sgrefrain, {ax:{sgRefrain2:1, refPct:50}, up:{cost:-1}, upText:'Costs 1', txt:(s, x) => [`The next card you play is played an additional time with ${nb((x && x.refPct) || 50, 50, '', '%')} of its effect.`]});
delete CARDS.sgrefrain.draw;
Object.assign(CARDS.sgrequiem, {allyTarget:true, ax:{sgReqT:15}, up:{ax:{sgReqT:10}}, upText:'Heals 25',
  txt:(s, x, b) => [`If the hero would die this round: the hero survives with 1 HP and heals ${SGV(x.sgReqT, b('sgReqT'))}.`]});
Object.assign(CARDS.sgsonata, {exhaust:true, txt:(s, x) => [`Choose the front or back hero: heal 30, the next hero in line 20, the next 10${x.sgSonataLast ? ', <b class="up">the last 10</b>' : ''}.`]});
CARDS.sgheadphones.txt = () => ['Your Melodies are gone for the whole run. Your heal cards become Attacks: they deal their healing <b>+50%</b> as damage. Next campfire: upgrade 1 more card.'];
CARDS.sgfavourite.txt = () => ["You can't change your Melody anymore (whole run): it plays every round on its own and its effect is doubled (not its cost reduction). Next campfire: upgrade 1 more card."];
CARDS.sgpolyphony.buffText = 'You can pick 2 Melodies each round.';
for(const m of SG_MELS){ const d = CARDS['sgmel_' + m]; if(d) d.txt = () => [SG_MEL_FX[m].fx(1), SG_MEL_FX[m].cost]; }
try { ['sgcue', 'sgfortissimo', 'sgrefrain'].forEach(k => C3_RADIUS_NONE.add(k)); C3_RADIUS_NONE.delete('sgrequiem'); } catch(e){}
/* Statuse */
Object.assign(SVG, {
  sgForteIcon: KRI('<path d="M8 30 Q8 22 16 22 L16 8 L30 5 L30 26 Q30 33 23 33 Q17 33 17 28 Q17 23 24 23 L26 23 L26 11 L20 12 L20 30 Q20 36 13 36 Q8 36 8 30Z" fill="#ffd24a" stroke="#5a3a08" stroke-width="1.8" stroke-linejoin="round"/><text x="32" y="38" font-size="11" font-weight="900" fill="#fff" stroke="#3a1a08" stroke-width=".8" text-anchor="end">ff</text>'),
  sgRefrainIcon: KRI('<path d="M10 22 A10 10 0 1 1 20 32" fill="none" stroke="#9ae87a" stroke-width="3.4" stroke-linecap="round"/><path d="M15 32 L21 32 L20 26" fill="none" stroke="#9ae87a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="21" r="4" fill="#fff" stroke="#2a4a18" stroke-width="1.4"/><text x="34" y="14" font-size="9" font-weight="900" fill="#fff" text-anchor="end">½</text>'),
});
Object.assign(STATUS, {
  sgForte:{icon:'sgForteIcon', flag:true, tip:(n, u) => `Fortissimo: your Melody effects are ×${u ? 1 + bcp(u, 'sgForte') : 2}.`},
  sgRefrainOn:{icon:'sgRefrainIcon', tip:n => `Refrain: the next card you play is played ${n === 1 ? 'an additional time' : n + ' additional times'} with part of its effect.`},
  sgReqT:{icon:'sgRequiemIcon', tip:n => `Requiem: if this hero would die this round, the hero survives with 1 HP and heals ${n}.`},
});
Object.assign(STATUS_LABEL, {sgForte:'Fortissimo', sgRefrainOn:'Refrain', sgReqT:'Requiem'});
try { RADIUS_NO_BUFF.add('sgForte'); RADIUS_NO_BUFF.add('sgRefrainOn'); } catch(e){}
/* Glossar */
{ const G = GLOSS_STATUS, set = (name, row) => { const i = G.findIndex(r => r[1] === name); if(i >= 0) G[i] = row; else G.push(row); };
  set('Melody', ['sgMelodyKwIcon', 'Melody', 'Melody picks a Melody every round on the bar above her HP: Melancholy, Drive or Lament. Its effect happens at once, its cost reduction lasts until the start of her next turn.']);
  set('Melancholy', ['sgMelancholyIcon', 'Melancholy', `${SG_MEL_FX.melancholy.fx(1)} ${SG_MEL_FX.melancholy.cost}`]);
  set('Drive', ['sgDriveIcon', 'Drive', `${SG_MEL_FX.drive.fx(1)} ${SG_MEL_FX.drive.cost}`]);
  set('Lament', ['sgLamentIcon', 'Lament', `${SG_MEL_FX.lament.fx(1)} ${SG_MEL_FX.lament.cost}`]);
  const ci = G.findIndex(r => r[1] === 'Change Melody'); if(ci >= 0) G[ci] = ['sgChangeIcon', 'Cue', 'Melody gets one every round (0 Cheer, never in the deck): an ally gains 1 Energy.'];
  G.push(['sgForteIcon', 'Fortissimo', 'Your Melody effects are doubled. Stacks with Favourite Song; every copy adds one more time the effect.'],
         ['sgRefrainIcon', 'Refrain', 'The next card you play is played again with 50% of its values.']); }
/* Passiv- und Klassentext */
{ const sp = SPECS.singer.find(x => x.id === 'melody');
  sp.desc = 'A tiny mythical fairy who sings for her team. She has no Energy: her cards cost Cheer, which she gets whenever an ally plays a card that costs Energy. Every round she picks a Melody that lifts the whole team.';
  sp.passive = '<span class="krp">Her cards cost <span class="sgk">Cheer</span> instead of Energy.</span><span class="krp"><span class="sgk">+1 Cheer</span> when an ally plays a card that costs 1+ Energy. Unused Cheer is lost at the end of the round.</span><span class="krp">Fewer than 3 allies: <span class="sgk">+3 Cheer</span> per missing ally each round.</span><span class="krp">Every round: pick a <span class="sgk">Melody</span> on the bar above her HP, and get <span class="sgk">Cue</span> (0 Cheer): an ally gains 1 Energy.</span>'; }
/* Cue jede Runde (statt Change Melody) */
sgGiveChangeCard = function(h){
  const strip = L => (L || []).filter(c => c.key !== 'sgchangemel' && c.key !== 'sgcue');
  h.hand = strip(h.hand); h.draw = strip(h.draw); h.discard = strip(h.discard); h.vanished = strip(h.vanished);
  if(h.spec !== 'melody' || h.dead) return;
  h.hand.unshift({...newCard('sgcue'), tmp:true, sgTok:true});
};
{ const _fe = krFightEnd; krFightEnd = function(h){ _fe.apply(this, arguments); if(!h || h.spec !== 'melody') return;
    const strip = L => (L || []).filter(c => c.key !== 'sgcue'); h.hand = strip(h.hand); h.draw = strip(h.draw); h.discard = strip(h.discard); h.vanished = strip(h.vanished);
    h.sgMel = []; delete h.status.sgRefrainOn; for(const u of heroList()) delete u.status.sgReqT; }; }
/* ---------- Headphones: Heilkarten werden Angriffe (Heilung +50 % als Schaden) ---------- */
const sgHeadCard = (c, d) => { if(!d || d.char !== 'singer' || d.spec !== 'melody' || !d.ax || !(d.ax.sgHeal || d.ax.sgHealAll || d.ax.sgReverb || d.ax.sgSonata)) return null;
  const h = heroOfCard(c); return h && h.spec === 'melody' && sgRun(h).head ? h : null; };
sgBothCard = function(h, d){ return !!(d && d.choose); };
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { const d = CARDS[c.key]; if(d && d.ax && (d.ax.sgHeal || d.ax.sgHealAll || d.ax.sgReverb || d.ax.sgSonata) && sgHeadCard(c, d)) s.ax = {...(s.ax || {}), needT:1, sgHeadAtk:1}; } catch(e){}
    return s; }; }
{ const _sk = sgStrike; sgStrike = function(a, e, amount, o){ if(a && a._sgHM) amount = Math.round(amount * a._sgHM); return _sk.call(this, a, e, amount, o); }; }
{ const _cd = cardDesc; cardDesc = function(c){ let out = _cd.apply(this, arguments);
    try { const s = stats(c); if(s.ax && s.ax.sgHeadAtk){ const x = s.ax, h = heroOfCard(c), hp = (h && sgRun(h).headPct) || 50, m = v => Math.round(v * (1 + hp / 100)), B = (v, v0) => `<b${v0 != null && v > m(v0) ? ' class="gmy"' : ''}>${v}</b>`, x0 = (c.gems && c.gems.length ? stats({...c, gems:[]}).ax : x) || x;
      out = out.replace(/<span class="tgt sgtgt">[^<]*<\/span>/, '').replace(/<span class="tgt">Any hero<\/span>/, '');
      { const aoe = !!(x.sgHealAll || x.sgReverb), lab = aoe ? '<span class="tgt">All enemies</span>' : '';   // Zielzeile passend zur Wirkung (Area: All enemies; Sonata/Einzel: keine "Single enemy")
        out = out.replace(/<span class="tgt">Single enemy<\/span>/, '');
        if(lab) out = /^<span class="tinydesc">/.test(out) ? out.replace(/<\/span>$/, lab + '</span>') : out + lab; }
      out = out.replace(/Heal ALL heroes (?:<b[^>]*>)*\d+(?:<\/b>)* HP\./, `Deal ${B(m(x.sgHealAll || 0), x0.sgHealAll || 0)} damage to ALL enemies.`);
      out = out.replace(/Heal (?:<b[^>]*>)*\d+(?:<\/b>)* HP\./, `Deal ${B(m(x.sgHeal || 0), x0.sgHeal || 0)} damage.`);
      out = out.replace(/ALL heroes heal [^.]*max HP\./, `Deal ${B(m(Math.round((h ? h.maxHp : 60) * (x.sgReverb || 0) / 100)), Math.round((h ? h.maxHp : 60) * (x0.sgReverb || 0) / 100))} damage to ALL enemies.`);
      out = out.replace(/Choose the front or back hero:[^.]*\./, `Hit the front or back enemy for ${B(m(30 + (x.sgSonVal | 0)), 30)}, the next for ${B(m(20 + (x.sgSonVal | 0)), 20)}, the next for ${B(m(10 + (x.sgSonVal | 0)), 10)}${x.sgSonataLast ? `, the last for <b class="up">${m(10 + (x.sgSonVal | 0))}</b>` : ''}.`); }
    } catch(e){}
    return out; }; }
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments);
    try { const s = stats(c); if(s.ax && s.ax.sgHeadAtk){ el.classList.remove('skill', 'block', 'buff'); el.classList.add('attack'); const t = el.querySelector('.ctype'); if(t) t.textContent = 'Attack'; } } catch(e){}
    return el; }; }
/* ---------- Ausspielen: Cue, Refrain, Requiem, Headphones-Faktor ---------- */
{ const _kp = krPost; krPost = async function(h, c, s, d, K){
    const x = (s && s.ax) || {};
    if(x.sgHeadAtk) h._sgHM = 1 + ((sgRun(h).headPct || 50) / 100);
    try { await _kp.apply(this, arguments); } finally { delete h._sgHM; }
    if(h.dead) return;
    const tgt = K && K.sgTarget, rec = tgt && tgt.hero && !tgt.dead ? tgt : h;
    if(x.sgCue){ let r = rec; if(!r || r === h || r.spec === 'melody'){ const L = living().filter(u => u !== h && u.spec !== 'melody').sort((a, b) => a.energy - b.energy); r = L[0] || null; }
      if(r){ r.energy = Math.min(MAX_SAVED_ENERGY, r.energy + 1); sgFx(() => sgNoteFx(h, r, '#ffd24a')); if(!PREVIEW) updateUnit(r); } }
    if(x.sgRefrain2){ h.sgRefPct = x.refPct || 50; h.status.sgRefrainOn = (h.status.sgRefrainOn || 0) + 1; if(!PREVIEW) updateUnit(h); }
    if(x.sgReqT && rec){ rec.status.sgReqT = Math.max(rec.status.sgReqT || 0, x.sgReqT); rec.sgReqR = S.round; sgFx(() => sgRequiemFx(rec)); if(!PREVIEW) updateUnit(rec); }
    if(x.sgFavourite){ h.hand = h.hand.filter(y => y.key !== 'sgchangemel'); }
  }; }
{ const _ts2 = krTurnStart; krTurnStart = function(h){ _ts2.apply(this, arguments); if(h && h.status && h.status.sgReqT && h.sgReqR !== S.round) delete h.status.sgReqT; }; }
{ const _sv = sgSave; sgSave = function(t){
    if(t && t.hero && t.hp <= 0 && !t.dead && t.status.sgReqT){ const n = t.status.sgReqT; delete t.status.sgReqT; t.hp = 1;
      if(!PREVIEW) living().forEach(updateUnit); sgFx(() => sgRequiemFx(t)); heal(t, n); return; }   // sofort: Timer = Koop-Desync beim Nachspielen
    return _sv.apply(this, arguments); }; }
/* Refrain: die nächste Karte wird zusätzlich mit 50 % ihrer Werte gespielt */
const SG_HALF_TOP = ['dmg', 'dmgMax', 'dmgMin', 'block', 'blockAll', 'heal', 'healAll', 'poison', 'burn', 'ice', 'weak', 'vuln', 'mark', 'bleed', 'dream', 'guard', 'thorns', 'power', 'fury', 'poisonAll', 'burnAll', 'iceAll', 'weakAll', 'markAll', 'dreamAll', 'bonusDmg'];
{ const _st2 = stats; stats = function(c){ const s = _st2.apply(this, arguments);
    if(c && c.sgHalf){ const fr = (c.sgHalf === true ? 50 : c.sgHalf) / 100, hf = v => typeof v === 'number' && v > 0 ? Math.max(1, Math.round(v * fr)) : v;
      for(const k of SG_HALF_TOP) if(typeof s[k] === 'number') s[k] = hf(s[k]);
      for(const g of ['ax', 'kx']) if(s[g]){ const o = {...s[g]}; for(const k in o) if(typeof o[k] === 'number' && o[k] > 1 && !/^(needT|c3|hits|cost)$/.test(k)) o[k] = hf(o[k]); s[g] = o; }
      if(s.buff && s.buff.n > 1) s.buff = {...s.buff, n:hf(s.buff.n)};
      if(typeof s.draw === 'number' && s.draw > 0) s.draw = Math.max(1, Math.floor(s.draw * fr));     // nie auf 0 abrunden (Regel 5)
      if(typeof s.energy === 'number' && s.energy > 0) s.energy = Math.max(1, Math.floor(s.energy * fr));
      s.cost = 0; }
    return s; }; }
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand && h.hand[i];
    const go = !!(c && h.spec === 'melody' && h.status.sgRefrainOn && !c.sgEcho && (c.key === 'sgcue' || (!c.sgTok && !c.tmp)) && c.key !== 'sgrefrain');     // Cue ist eine Token-Karte, zählt aber mit (Refrain + Cue = 2 Energie)
    const n = go ? h.status.sgRefrainOn : 0; if(go){ delete h.status.sgRefrainOn; if(!PREVIEW) updateUnit(h); }
    const r = await _pci.apply(this, arguments);
    for(let k = 0; k < n && !h.dead && inCombat() && alive().length; k++){
      const copy = {...newCard(c.key), tmp:true, sgEcho:true, sgHalf:h.sgRefPct || 50, upgraded:!!c.upgraded, foil:!!c.foil, gems:(c.gems || []).map(g => ({...g})), bonusDmg:c.bonusDmg || 0, ...(c.rune ? {rune:{...c.rune}} : {})};
      h.hand.push(copy);
      let t = target && !target.dead ? target : null;
      if(!t && needsTarget(stats(copy))) t = alive()[0] || null;
      if(!PREVIEW){ sgFloat(h, 'Refrain!', 'status-f'); await sleep(240); }
      await _pci.call(this, h, h.hand.indexOf(copy), t);
      h.hand = h.hand.filter(y => y !== copy); h.discard = (h.discard || []).filter(y => y !== copy); h.vanished = (h.vanished || []).filter(y => y !== copy);
    }
    return r; }; }
/* Pool: Fortissimo nur mit Melodien */
{ const _pk = sgPoolOk; sgPoolOk = function(h, k){ if(h && h.spec === 'melody' && sgRun(h).head && k === 'sgfortissimo') return false; return _pk.apply(this, arguments); }; }
/* Sonata: nicht mehr „einmal pro Kampf“ für alle Kopien – sie hat jetzt Vanish */
{ const _br = c30BlockReason; c30BlockReason = function(h, s){ const r = _br.apply(this, arguments); return r === 'Once per fight' ? '' : r; }; }
/* ---------- Aktion: Melodie wählen ---------- */
{ const _ex = execute; execute = async function(a){
    if(a && a.t === 'sgmel'){ const h = S.heroes[a.h]; if(S.phase === 'hero' && h && !h.turnDone && inCombat()) sgPickMel(h, a.m); if(!PREVIEW) refreshUI(); return; }
    return _ex.apply(this, arguments); }; }
/* ---------- Melodie-Ring über der HP-Leiste (3 Segmente: Hover = Beschreibung, Klick = wählen) ---------- */
const sgMelTip = (h, m) => { const n = sgMelLv(h, m) || sgMelMult(h); return [SG_MEL_FX[m].fx(n + (m === 'melancholy' && typeof mcHas === 'function' && mcHas(h, 'SCR') ? 1 : 0), h), SG_MEL_FX[m].cost]; };   // Talent SCR zaehlt mit, wie in sgMelFire
const SG_RING = (() => {                                                 // Segment-Pfade (viewBox 40), Lücke 4°, oben beginnend
  const C = 20, R = 18.8, r = 6, P = (a, d) => [(C + d * Math.cos(a)).toFixed(2), (C + d * Math.sin(a)).toFixed(2)].join(' ');
  return SG_MELS.map((m, k) => { const g = 2 * Math.PI / 180, a0 = -Math.PI / 2 - Math.PI / 3 + k * 2 * Math.PI / 3 + g, a1 = a0 + 2 * Math.PI / 3 - 2 * g, am = (a0 + a1) / 2;
    return {m, d:`M${P(a0, R)} A${R} ${R} 0 0 1 ${P(a1, R)} L${P(a1, r)} A${r} ${r} 0 0 0 ${P(a0, r)}Z`,
      gl:`M${P(a0 + 3 * g, R - 2)} A${R - 2} ${R - 2} 0 0 1 ${P(a1 - 3 * g, R - 2)}`,
      ix:+(C + 12.6 * Math.cos(am)).toFixed(2), iy:+(C + 12.6 * Math.sin(am)).toFixed(2)}; });
})();
const sgMix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
function sgRingWhy(u){                                                  // Grund, warum gerade nicht gewählt werden kann
  if(sgRun(u).fav) return 'Favourite Song plays instead';
  if(!mine(u.id)) return 'Only her player can pick';
  if(S.phase !== 'hero' || u.turnDone) return 'Pick one at the start of her next turn';
  return 'Melody already picked this round';
}
function sgRingHtml(u, can){
  const R = sgRun(u), act = u.sgMel || [], id = String(u.id).replace(/\W/g, '');
  const segs = SG_RING.map(({m, d, gl, ix, iy}) => {
    const on = act.includes(m), pick = can && !on, st = on ? 'on' : pick ? 'can' : 'off';
    const sub = on ? (R.fav ? 'Favourite Song: plays every round, effect doubled' : 'Active until the start of her next turn')
      : pick ? 'Click to pick this Melody for this round' : sgRingWhy(u);
    const ico = (SVG[SG_MEL_ST[m] + 'Icon'] || '').replace(/<circle cx="27" cy="27" r="23"[^>]*opacity="\.3"\/>/, '').replace(/width="18" height="18" viewBox="0 0 54 54"/, `x="${ix - 7.6}" y="${iy - 7.6}" width="15.2" height="15.2" viewBox="7 7 40 40"`);
    return `<g class="sgr-seg ${st}" data-hero="${u.id}" data-m="${m}" style="--mc:${SG_MEL_COL[m]}" ${sgTipAttr(SG_MEL_NAME[m], sgMelTip(u, m).concat(on && R.fav ? [`${sgL('Favourite Song', '#ffd84a')} effect doubled (not the cost reduction).`] : []), sub)}>`
      + `<path class="sgr-p" d="${d}" fill="url(#sgrg-${id}-${m})"/><path class="sgr-gl" d="${gl}"/><g class="sgr-i"><circle cx="${ix}" cy="${iy}" r="6.4" class="sgr-sock"/>${ico}</g></g>`;
  }).join('');
  const defs = SG_MELS.map(m => `<radialGradient id="sgrg-${id}-${m}" cx="20" cy="20" r="19" gradientUnits="userSpaceOnUse"><stop offset=".35" stop-color="${sgMix(SG_MEL_COL[m], '#000000', .4)}"/><stop offset=".78" stop-color="${SG_MEL_COL[m]}"/><stop offset="1" stop-color="${sgMix(SG_MEL_COL[m], '#ffffff', .35)}"/></radialGradient>`).join('');
  const hub = R.fav ? '<path d="M20 15.2 l1.4 2.9 3.2 .4 -2.3 2.2 .6 3.2 -2.9 -1.5 -2.9 1.5 .6 -3.2 -2.3 -2.2 3.2 -.4Z" fill="#ffd84a" stroke="#5a3a08" stroke-width=".7" stroke-linejoin="round"/>'
    : act.length ? '' : '<path d="M18.6 23.6 V16.4 L22.6 15.6 V22.6" fill="none" stroke="#e8dcff" stroke-width="1.1" stroke-linecap="round"/><circle cx="17.6" cy="23.6" r="1.4" fill="#e8dcff"/><circle cx="21.6" cy="22.6" r="1.4" fill="#e8dcff"/>';
  return `<div class="sgmring${can ? ' can' : ''}${can && !act.length ? ' pend' : ''}"><svg viewBox="0 0 40 40" width="42" height="42"><defs>${defs}</defs>`
    + `<circle cx="20" cy="20" r="19.6" class="sgr-bg"/>${segs}<circle cx="20" cy="20" r="5.2" class="sgr-hub"/><g transform="translate(20 20) scale(.78) translate(-20 -20.4)">${hub}</g></svg></div>`;
}
{ const _hud = sgHud; sgHud = function(u){
    if(!u || u.spec !== 'melody') return _hud.apply(this, arguments);
    if(PREVIEW || !u.el) return;
    const box = u.el.querySelector('.sghud'); if(!box) return;
    const fight = inCombat() && ['hero', 'enemy', 'won'].includes(S.phase);
    box.classList.toggle('sgmelbox', !!(fight && !u.dead));
    for(const m of SG_MELS) u.el.classList.toggle('sg-mel-' + m, !!(fight && !u.dead && (u.sgMel || []).includes(m)));
    if(!fight || u.dead){ if(box.innerHTML){ box.innerHTML = ''; box.dataset.k = ''; } return; }
    const R = sgRun(u), act = u.sgMel || [], can = sgMelCanPick(u) && S.phase === 'hero' && !u.turnDone && mine(u.id);
    const key = 'R' + act.join(',') + (R.fav ? 'F' + R.fav : '') + (R.head ? 'H' : '') + (can ? 'C' : '') + sgMelMult(u) + S.phase + (u.turnDone ? 'D' : '') + (mine(u.id) ? 'M' : '');
    if(box.dataset.k === key) return; box.dataset.k = key;
    box.innerHTML = R.head ? `<div class="sgmring head" ${sgTipAttr('Headphones', ['No Melodies for the rest of the run.', 'Her heal cards are Attacks: healing +50% as damage.'], 'Melody')}>${SVG.sgHeadIcon}</div>` : sgRingHtml(u, can);
  }; }
document.addEventListener('click', ev => {
  const g = ev.target && ev.target.closest && ev.target.closest('.sgmring .sgr-seg'); if(!g) return;
  ev.stopPropagation(); ev.preventDefault();
  const h = S.heroes[g.dataset.hero]; if(!h || !g.classList.contains('can') || !mine(h.id)) return;
  dispatch({t:'sgmel', h:h.id, m:g.dataset.m});
}, true);
/* Kartenbilder */
{ const bg = (c, o = .35) => `<circle cx="27" cy="27" r="25" fill="${c}" opacity="${o}"/>`;
  const A = {
    sgcue:`${bg('#ffd24a', .3)}<path d="M10 42 L30 18" stroke="#6a4a2a" stroke-width="3.4" stroke-linecap="round"/><path d="M10 42 L30 18" stroke="#e8d2a8" stroke-width="1.6" stroke-linecap="round"/><circle cx="31" cy="17" r="2.6" fill="#fff"/><path d="M38 8 L32 20 H38 L34 32 L46 16 H40 L44 8Z" fill="#ffd24a" stroke="#5a3a08" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 22 q4 -6 10 -4" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/>`,
    sgfortissimo:`${bg('#c96a5c', .32)}<path d="M8 36 Q8 30 14 30 L14 12 L36 7 L36 31 Q36 38 29 38 Q22 38 22 33 Q22 28 29 28 L31 28 L31 14 L19 17 L19 36 Q19 43 12 43 Q8 43 8 36Z" fill="#ffd24a" stroke="#4a2a08" stroke-width="2" stroke-linejoin="round"/><text x="46" y="48" font-size="15" font-style="italic" font-weight="900" fill="#fff" stroke="#3a1408" stroke-width="1.2" text-anchor="end" font-family="Georgia,serif">ff</text><path d="M40 10 l4 -4 M42 16 l6 -1" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  };
  for(const k in A){ CARD_ART[k] = A[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${A[k]}</svg>`; } }
