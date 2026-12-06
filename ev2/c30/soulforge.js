/* === Soulforger-Rework Teil 1 (07.12.): Passiv Soulforge, Equipment, Temper, Salvage, Durability, 10 Schluesselkarten (tools/soulforger_rework.md) ===
   Zustand liegt nur in S/Heldenobjekten (Koop deterministisch, Save = Aktionslog, Vorschau klont S):
   h.sfPk {arm,wep,helm,boots} Pakete, h.sfQ Warteschlange (Hand voll), h.sfDurW haltbarer Gegenstand wartet auf Rueckkehr, h.sfLeft ungenutzte Ausruestung der Runde,
   h.sfRedir Umleitung (Soul Interception), h.sfRecN Wards aus Recycling. Karteninstanz: c.sf (Equipment), c.sfTemper, c.sfFoil, c.durMax/c.dur, c.sfCnt (Energie gezaehlt),
   c.sfPass/c.sfRec (automatische/recycelte Wards), c.sfMan (manuell geschmiedet, recycelbar). */
const SF_DUR = ['eternal_shield', 'eternal_armor', 'eternal_blade'];
const SF_TOK = ['spirit_ward', 'spirit_armor', 'spirit_weapon', 'spirit_banner', 'spirit_boots', 'spirit_helmet', ...SF_DUR];
const SF_KEYC = ['raise_banner', 'soul_interception', 'emergency_forge', 'guardian_of_souls', 'master_smith', 'full_equipment', 'personal_commission', 'legendary_forge', 'recycling_forge', 'enduring_forge', 'sf_forgeward'];
const SF_TEMPER = {spirit_ward:['block'], spirit_armor:['ax.sfAr'], spirit_weapon:['ax.sfWp'], spirit_banner:['block'], spirit_helmet:['ax.sfHm'],
  eternal_shield:['block'], eternal_armor:['block', 'thorns'], eternal_blade:['ax.sfWp']};
const SF_UP = (v, base) => `<b${v > base ? ' class="up"' : ''}>${v}</b>`;
const sfPrev = () => typeof PREVIEW !== 'undefined' && PREVIEW;
const sfDurable = c => !!(c && c.sf && c.durMax);
const sfHasDur = u => !!(u && (u.hand.some(sfDurable) || (u.sfQ || []).some(sfDurable) || u.sfDurW));

/* ---------- Karten ---------- */
const sfTail = (c) => { const L = []; if(c && c.durMax) L.push(`Durability ${c.dur}.`); return L; };
// Entwurf: erste Zeile "Equipment." bzw. "Tempered Equipment."
const sfTok = (key, lines) => (s, x, b, c) => [`${c && c.sfTemper ? 'Tempered ' : ''}Equipment.`, ...lines(s, x, b, c), ...sfTail(c)];
const SF_KW = ['Equipment', 'Soulcraft (Soulbinder)', 'Fading'];
c3Add({
  spirit_ward:   {name:'Spirit Ward', rarity:'common', token:true, noPool:true, custom:true, crafted:true, noUpgrade:true, selfOnly:true, cost:0, type:'block', block:5, ax:{c3:'sfeq'}, c3kw:SF_KW, c3txt:sfTok('spirit_ward', () => [])},
  spirit_armor:  {name:'Spirit Armor', rarity:'common', token:true, noPool:true, custom:true, crafted:true, noUpgrade:true, selfOnly:true, cost:0, type:'block', ax:{c3:'sfeq', sfAr:4}, c3kw:SF_KW,
    c3txt:sfTok('spirit_armor', (s, x, b) => [`Gain ${SF_UP(x.sfAr, b('sfAr'))} Block at the start of each of the next 2 rounds.`])},
  spirit_weapon: {name:'Spirit Weapon', rarity:'common', token:true, noPool:true, custom:true, crafted:true, noUpgrade:true, selfOnly:true, cost:0, type:'skill', ax:{c3:'sfeq', sfWp:3, sfWl:2}, c3kw:[...SF_KW, 'Spirit Weapon'],
    c3txt:sfTok('spirit_weapon', (s, x, b) => [`Your next 2 Attacks deal ${SF_UP(x.sfWp, b('sfWp'))} additional damage.`])},
  spirit_banner: {name:'Spirit Banner', rarity:'uncommon', token:true, noPool:true, custom:true, crafted:true, noUpgrade:true, selfOnly:true, cost:0, type:'block', block:8, taunt:1, ax:{c3:'sfeq'}, c3kw:SF_KW, c3txt:sfTok('spirit_banner', () => [])},
  spirit_boots:  {name:'Spirit Boots', rarity:'common', token:true, noPool:true, custom:true, crafted:true, noUpgrade:true, selfOnly:true, cost:0, type:'skill', ax:{c3:'sfeq', sfBt:1}, c3kw:SF_KW,
    c3txt:sfTok('spirit_boots', () => ['Gain 1 Energy at the start of the next round.'])},
  spirit_helmet: {name:'Spirit Helmet', rarity:'common', token:true, noPool:true, custom:true, crafted:true, noUpgrade:true, selfOnly:true, cost:0, type:'skill', ax:{c3:'sfeq', sfHm:4}, c3kw:SF_KW,
    c3txt:sfTok('spirit_helmet', (s, x, b) => [`Reduce the next incoming attack's damage by ${SF_UP(x.sfHm, b('sfHm'))}.`])},
  eternal_shield:{name:'Eternal Shield', rarity:'legendary', token:true, noPool:true, custom:true, crafted:true, noUpgrade:true, selfOnly:true, cost:0, type:'block', block:8, ax:{c3:'sfeq'}, c3kw:['Equipment', 'Soulcraft (Soulbinder)', 'Durability'], c3txt:sfTok('eternal_shield', () => [])},
  eternal_armor: {name:'Eternal Armor', rarity:'legendary', token:true, noPool:true, custom:true, crafted:true, noUpgrade:true, selfOnly:true, cost:0, type:'block', block:4, thorns:1, ax:{c3:'sfeq'}, c3kw:['Equipment', 'Soulcraft (Soulbinder)', 'Durability'], c3txt:sfTok('eternal_armor', () => [])},
  eternal_blade: {name:'Eternal Blade', rarity:'legendary', token:true, noPool:true, custom:true, crafted:true, noUpgrade:true, selfOnly:true, cost:0, type:'skill', ax:{c3:'sfeq', sfWp:6, sfWl:1}, c3kw:['Equipment', 'Soulcraft (Soulbinder)', 'Durability', 'Spirit Weapon'],
    c3txt:sfTok('eternal_blade', (s, x, b) => [`Your next Attack deals ${SF_UP(x.sfWp, b('sfWp'))} additional damage.`])},
  /* Startdeck-Grundkarten (vorlaeufig, bis der Pool kommt) */
  sf_strike:     {name:'Anvil Strike', rarity:'common', basic:true, cost:1, type:'attack', dmg:6, up:{dmg:3}, upText:'9 damage'},
  sf_guard:      {name:'Spirit Guard', rarity:'common', basic:true, cost:1, type:'block', block:5, up:{block:3}, upText:'8 Block'},
  sf_forgeward:  {name:'Forge Ward', rarity:'common', basic:true, cost:1, type:'skill', allyTarget:true, ax:{c3:'sfk', sfk:'ward'}, up:{cost:-1}, upText:'Costs 0', c3kw:['Soulcraft (Soulbinder)', 'Equipment'],
    c3txt:(s, x, b, c) => [`Forge a ${c && isFoil(c) ? '<b class="up">Tempered</b> ' : ''}Spirit Ward for the target hero.`]},
  /* Schluesselkarten (Abschnitt 5) */
  raise_banner:  {name:'Raise the Banner', rarity:'uncommon', cost:2, type:'skill', allyTarget:true, ax:{c3:'sfk', sfk:'banner'}, up:{cost:-1}, upText:'Costs 1', c3kw:['Soulcraft (Soulbinder)', 'Equipment', 'Temper', 'Taunt'],
    c3txt:(s, x, b, c) => [`Forge a ${c && isFoil(c) ? '<b class="up">Tempered</b> ' : ''}Spirit Banner for the target hero.`]},
  soul_interception:{name:'Soul Interception', rarity:'rare', cost:2, type:'block', block:10, allyTarget:true, ax:{c3:'sfk', sfk:'intercept'}, up:{block:3}, upText:'13 Block',
    c3txt:() => ['Redirect the next single-target attack against the target hero to yourself.']},
  emergency_forge:{name:'Emergency Forge', rarity:'rare', cost:1, type:'skill', allyTarget:true, ax:{c3:'sfk', sfk:'emerg'}, up:{cost:-1}, upText:'Costs 0', c3kw:['Soulcraft (Soulbinder)', 'Equipment', 'Temper'],
    c3txt:(s, x, b, c) => [`Forge a Spirit Ward for the target hero.${c && isFoil(c) ? ' <b class="up">The Spirit Ward grants 8 Block.</b>' : ''}`, cnd(cndOn('sfLow25'), 'If the target is below 25% HP: Temper the Spirit Ward.')]},
  guardian_of_souls:{name:'Guardian of Souls', rarity:'legendary', cost:3, type:'buff', selfOnly:true, buff:{key:'sfGoS', n:8},
    buffText:'The first time another hero would take unblocked attack damage each round, redirect up to 8 of that damage to yourself.',
    buffTextUp:'The first time another hero would take unblocked attack damage each round, redirect up to <b class="up">10</b> of that damage to yourself.', up:{buffN:2}, upText:'10 damage'},
  master_smith:  {name:'Master Smith', rarity:'rare', cost:2, type:'skill', allyTarget:true, ax:{c3:'sfk', sfk:'smith'}, up:{cost:-1}, upText:'Costs 1', c3kw:['Soulcraft (Soulbinder)', 'Equipment', 'Temper'],
    c3txt:(s, x, b, c) => ['Forge a Tempered Spirit Armor for the target hero.' + (c && isFoil(c) ? ' <b class="up">The Spirit Armor grants 6 Block per round before Temper.</b>' : '')]},
  full_equipment:{name:'Full Equipment', rarity:'epic', cost:3, type:'skill', allyTarget:true, ax:{c3:'sfk', sfk:'full'}, up:{cost:-1}, upText:'Costs 2', c3kw:['Soulcraft (Soulbinder)', 'Equipment', 'Temper'],
    c3txt:(s, x, b, c) => ['Forge a Spirit Armor, Spirit Weapon and Spirit Ward for the target hero.' + (c && isFoil(c) ? ' <b class="up">All three are Tempered.</b>' : '')]},
  personal_commission:{name:'Personal Commission', rarity:'rare', cost:2, type:'skill', allyTarget:true, ax:{c3:'sfk', sfk:'commission'}, up:{cost:-1}, upText:'Costs 1', c3kw:['Soulcraft (Soulbinder)', 'Equipment', 'Temper'],
    c3txt:(s, x, b, c) => ["Forge the target hero's Tailored Gift and a Spirit Ward." + (c && isFoil(c) ? ' <b class="up">Temper the Spirit Ward.</b>' : '')]},
  legendary_forge:{name:'Legendary Forge', rarity:'legendary', cost:3, type:'buff', selfOnly:true, buff:{key:'sfLegend', n:1}, buffText:'The first 1 Equipment you forge each round are automatically Tempered.', up:{cost:-1}, upText:'Costs 2', c3kw:['Equipment', 'Temper']},
  recycling_forge:{name:'Recycling Forge', rarity:'epic', cost:2, type:'buff', selfOnly:true, buff:{key:'sfRecycle', n:1}, buffText:'At round end, Salvage up to 1 unused Equipment. Forge a Spirit Ward per item at the start of the next round.', up:{cost:-1}, upText:'Costs 1', c3kw:['Equipment', 'Salvage', 'Soulcraft (Soulbinder)']},
  enduring_forge:{name:'Enduring Forge', rarity:'legendary', cost:3, type:'skill', allyTarget:true, exhaust:true, ax:{c3:'sfk', sfk:'enduring'}, up:{cost:-1}, upText:'Costs 2', c3kw:['Soulcraft (Soulbinder)', 'Equipment', 'Durability'],
    c3txt:(s, x, b, c) => [`Choose and forge an Eternal Equipment${c && isFoil(c) ? ' with <b class="up">Durability 4</b>' : ''} for the target hero.`]},
}, 'soulbinder', 'soulforger');
for(const k of SF_TOK) CARDS[k].spec = 'soulforger';
// Foil der Schmiedekarten: Werte laut Entwurf (Standard-Steigerung der Zahlen), aber nie -1 Kosten / +1 Karte; Textvarianten (Temper, 8 Block, Durability 4) stehen in c3txt/sfk
{ const _af = applyFoil; applyFoil = function(s, d){ if(!(d && d.sfKey)) return _af.apply(this, arguments);
    const c0 = s.cost, dr = s.draw, r = _af.apply(this, arguments); s.cost = c0; s.draw = dr; delete s.foilCost; delete s.foilDraw; return r; }; }
for(const k of [...SF_KEYC, ...SF_TOK]) if(CARDS[k]) CARDS[k].sfKey = true;
for(const k of ['legendary_forge', 'recycling_forge', 'guardian_of_souls']) delete CARDS[k].selfOnly;

/* ---------- Temper / Foil der erzeugten Karteninstanz, Haltbarkeit ---------- */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && c.sf){
      const F = SF_TEMPER[c.key] || [], fo = v => Math.max(v + 1, Math.round(v * 1.5)), te = v => Math.ceil(v * 1.5);
      const ap = f => { for(const p of F){ if(p.startsWith('ax.')){ const k = p.slice(3); if(s.ax && s.ax[k] > 0) s.ax = {...s.ax, [k]:f(s.ax[k])}; } else if(s[p] > 0) s[p] = f(s[p]); } };
      if(c.sfFoil) ap(fo);
      if(c.sfTemper) ap(te);
      if(c.durMax) s.exhaust = false;
    } } catch(e){}
    return s; }; }
// Edelsteine: nur Protection auf Soul Interception, sonst keine Wirkung auf Schmiedekarten
{ const _cs = canSocket; canSocket = function(c, g){
    if(c && (SF_TOK.includes(c.key) || (SF_KEYC.includes(c.key) && c.key !== 'soul_interception'))) return 'Gems have no effect on this card';
    if(c && c.key === 'soul_interception' && g && g.type !== 'protection' && !g.rune) return 'Only Protection has an effect on this card';
    return _cs.apply(this, arguments); }; }
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments);
    try { if(c && (SF_TOK.includes(c.key) || (SF_KEYC.includes(c.key) && c.key !== 'soul_interception'))){ const so = el.querySelector('.sockets'); if(so) so.innerHTML = ''; }
      if(c && c.sf){ el.classList.add('sfeq'); el.dataset.sf = c.sfTemper ? 'Tempered Equipment' : 'Equipment';
        if(c.durMax){ const b = document.createElement('div'); b.className = 'sfdur'; b.innerHTML = `${SVG.sfDurIcon}<b>${c.dur}</b>`; el.appendChild(b); } } } catch(e){}
    return el; }; }
{ const s = document.createElement('style'); s.textContent = `.card.sfeq.crafted::before{content:attr(data-sf);color:#e4d0ff;border-color:#b47cff;background:#1e1038}.card .sfdur{position:absolute;right:11px;top:34%;z-index:4;display:flex;align-items:center;gap:1px;background:#2a2008;border:1px solid #ffcf4a;border-radius:8px;padding:0 4px 0 1px;font:800 11px Inter,sans-serif;color:#ffe08a;pointer-events:none}.card .sfdur svg{width:15px;height:15px}`; document.head.appendChild(s); }
// Textzeile Fading direkt vor Vanish (Vanish bleibt letzte Zeile); haltbare Gegenstaende verfallen nicht
{ const _cd = cardDesc; cardDesc = function(c){ let o = _cd.apply(this, arguments);
    try { if(c && c.sf && !c.durMax) o = o.replace(/<b class="vanishkw">(?:(?!<\/b>)[\s\S])*Vanish(?:(?!<\/b>)[\s\S])*<\/b>/, m => '<b class="vanishkw"><span class="kwy">Fading</span></b><br>' + m);
      if(c && c.key === 'legendary_forge') o = o.replace(/The first 1 (<span class="kwy">Equipment<\/span>) you forge each round are/, 'The first $1 you forge each round is');
      // Entwurf: "Equipment." steht in der ersten Zeile, vor dem Block-Wert
      if(c && SF_TOK.includes(c.key)){ const re = /(<span class="kwy">Tempered<\/span> )?<span class="kwy">Equipment<\/span>\./, m = o.match(re);
        if(m && o.indexOf(m[0]) > 0){ o = m[0] + ' ' + o.replace(/(<br>)?(<span class="kwy">Tempered<\/span> )?<span class="kwy">Equipment<\/span>\./, ''); } }
      } catch(e){} return o; }; }
{ const _co = cndOn; cndOn = function(key, n){ if(key === 'sfLow25'){ const x = CND_CTX; return !!(x && x.live && living().some(u => u.hp < u.maxHp * .25)); } return _co.apply(this, arguments); }; }

/* ---------- Schmieden, Zielort, Warteschlange ---------- */
function sfShow(h){ if(sfPrev()) return; try { if(S.active === h.id) renderHand(); else updateUnit(h); } catch(e){} }
function sfSync(h){
  if(!h) return; const P = h.sfPk || {}, sum = a => (a || []).reduce((t, p) => t + p.n, 0), set = (k, v) => { if(v > 0) h.status[k] = v; else delete h.status[k]; };
  set('sfArmor', sum(P.arm)); set('sfWep', sum(P.wep)); set('sfHelm', sum(P.helm)); set('sfBoots', P.boots || 0);
  set('sfQ', (h.sfQ || []).length); set('sfDurW', h.sfDurW ? h.sfDurW.dur : 0); set('sfRedir', h.sfRedir ? 1 : 0);
  if(!sfPrev()) try { updateUnit(h); } catch(e){}
}
function sfFlush(h){
  if(!h || h.dead) return; let ch = false;
  if(h.sfDurW && (h.sfDurW.sfUsedR || 0) < S.round && h.hand.length < MAX_HAND){ h.hand.push(h.sfDurW); delete h.sfDurW; ch = true; }
  while((h.sfQ || []).length && h.hand.length < MAX_HAND){ h.hand.push(h.sfQ.shift()); ch = true; }
  if(h.sfQ && !h.sfQ.length) delete h.sfQ;
  if(ch){ sfSync(h); sfShow(h); }
}
function sfForge(h, to, key, o = {}){
  if(!to || to.dead) return null;
  const c = {...newCard(key), tmp:true, by:h.id, sf:1, gems:[]};
  if(SF_DUR.includes(key)){ c.durMax = c.dur = o.dur || 3; } else { c.follow = true; if(!o.pass && !o.rec) c.sfMan = 1; }
  if(o.pass) c.sfPass = 1; if(o.rec) c.sfRec = 1;
  if(o.foil) c.sfFoil = 1;
  let te = !!o.temper;
  if(!te && (h.status.sfLegend || 0) > (h.sfLegUsed || 0)){ te = true; h.sfLegUsed = (h.sfLegUsed || 0) + 1; }
  if(te) c.sfTemper = 1;
  if(to.hand.length < MAX_HAND) to.hand.push(c); else (to.sfQ = to.sfQ || []).push(c);
  if(!sfPrev()){ try { if(to !== h) soulBeam(h, to, '#b47cff'); floatText(to, `+${CARDS[key].name}`, 'status-f'); } catch(e){} }
  sfSync(to); sfShow(to);
  return c;
}
function sfPassiveTarget(){
  const L = living(); if(L.length < 2) return L[0] || null;
  let best = -1, cand = [];
  for(const u of L){ let v = 0; try { v = incomingFor(u) || 0; } catch(e){} if(v > best){ best = v; cand = [u]; } else if(v === best) cand.push(u); }
  const F = formationLiving(); return F.find(u => cand.includes(u)) || cand[0];
}
// Passiv-Rundenstart (nach dem Ziehen, vor den Heldenaktionen)
function sfRoundStart(){
  const H = heroList();
  if(S.round === 1) for(const h of H){ delete h.sfPk; delete h.sfQ; delete h.sfDurW; delete h.sfLeft; delete h.sfRedir; delete h.sfRecN; h.sfLegUsed = 0; ['sfArmor', 'sfWep', 'sfHelm', 'sfBoots', 'sfQ', 'sfDurW', 'sfRedir'].forEach(k => delete h.status[k]); }
  for(const h of H){ if(h.dead) continue; h.sfLegUsed = 0; const P = h.sfPk;
    if(h.sfRedir && h.sfRedir.r < S.round) delete h.sfRedir;
    if(P){
      const ab = (P.arm || []).reduce((t, p) => t + p.n, 0);
      if(ab > 0){ gainBlock(h, ab, true); P.arm.forEach(p => p.left--); P.arm = P.arm.filter(p => p.left > 0); }
      if(P.boots){ c3Energy(h, P.boots); P.boots = 0; }
    }
    sfSync(h); }
  const sf = H.find(u => u.spec === 'soulforger' && !u.dead);
  if(sf){
    const tg = sfPassiveTarget();
    if(tg){ for(let k = 0; k < (sf.sfRecN || 0); k++) sfForge(sf, tg, 'spirit_ward', {rec:1});
      sf.sfRecN = 0; sfForge(sf, tg, 'spirit_ward', {pass:1}); }
  }
  H.forEach(sfFlush);
}
{ const _ad = m2AfterDraw; m2AfterDraw = function(){ const r = _ad.apply(this, arguments); try { sfRoundStart(); } catch(e){ console.error(e); } return r; }; }
// Passiv-Energie: erstes Ausspielen einer geschmiedeten Karteninstanz, max. 2 pro Runde
kinship = function(c){
  if(!c || !c.by || c.sfCnt) return; c.sfCnt = 1;
  const f = S.heroes[c.by]; if(!f || f.dead || f.spec !== 'soulforger' || (f.kinshipGot || 0) >= 2) return;
  f.kinshipGot = (f.kinshipGot || 0) + 1; c3Energy(f, 1);
};
// Hand-Limit auch fuer Tailored Gifts
{ const _cc = craftCards; craftCards = function(h, craft, target){ const r = _cc.apply(this, arguments);
    try { for(const u of heroList()){ while(u.hand.length > MAX_HAND){ const x = u.hand.pop(); (u.sfQ = u.sfQ || []).push(x); sfSync(u); } } } catch(e){} return r; }; }
{ const _pc = playCard; playCard = async function(){ try { return await _pc.apply(this, arguments); } finally { try { heroList().forEach(sfFlush); } catch(e){} } }; }

/* ---------- Durability ---------- */
{ const _ld = c3LimboDiscard; c3LimboDiscard = function(h, c){
    if(c && c.sf && c.durMax){ if(!c3LimboOut(h, c)) return; c.dur--; c.sfUsedR = S.round;
      if(c.dur > 0) h.sfDurW = c; else { (h.vanished = h.vanished || []).push(c); if(!sfPrev()) try { floatText(h, `${CARDS[c.key].name} broke`, 'status-f'); } catch(e){} }
      sfSync(h); return; }
    return _ld.apply(this, arguments); }; }

// Haltbare Gegenstaende bleiben auch beim Abwerfen am Rundenende in der Hand (isRetain nutzt swKeepSpark)
{ const _k = swKeepSpark; swKeepSpark = function(c){ return sfDurable(c) || _k.apply(this, arguments); }; }

/* ---------- Ende der Heldenrunde: Fading, Salvage (Recycling Forge) ---------- */
function sfFade(h){
  const gone = h.hand.filter(c => c.sf && !c.durMax);
  if(gone.length){ h.hand = h.hand.filter(c => !gone.includes(c)); (h.sfLeft = h.sfLeft || []).push(...gone); if(!sfPrev()) try { renderHand(); } catch(e){} }
  if(h.sfQ){ h.sfQ = h.sfQ.filter(c => c.durMax); if(!h.sfQ.length) delete h.sfQ; sfSync(h); }
}
{ const _f = finishHeroTurn; finishHeroTurn = async function(h){
    let keep = [];
    try { sfFade(h); keep = h.hand.filter(sfDurable); if(keep.length) h.hand = h.hand.filter(c => !keep.includes(c)); } catch(e){}
    try { return await _f.apply(this, arguments); } finally { if(keep.length) { h.hand.push(...keep); sfShow(h); } } }; }
{ const _e = enemyTurn; enemyTurn = async function(){
    try { if(!sfPrev()){ const H = heroList(); H.forEach(sfFade);
      const sf = H.find(u => u.spec === 'soulforger' && !u.dead), n = sf ? (sf.status.sfRecycle || 0) : 0;
      if(n > 0){ const L = H.flatMap(u => u.sfLeft || []).filter(c => c.sfMan && !c.sfPass && !c.sfRec).sort((a, b) => a.id - b.id).slice(0, n);
        if(L.length){ sf.sfRecN = (sf.sfRecN || 0) + L.length; try { floatText(sf, `Salvaged ${L.length}`, 'status-f'); } catch(e){} } }
      H.forEach(u => { delete u.sfLeft; }); } } catch(e){ console.error(e); }
    return _e.apply(this, arguments); }; }

/* ---------- Pakete: Spirit Weapon (naechste Angriffe), Spirit Helmet (naechster Angriff) ---------- */
{ const _p = krPre; krPre = function(h, c, s, d){ const K = _p.apply(this, arguments);
    try { if(K.atk && d.type === 'attack' && h.sfPk && (h.sfPk.wep || []).length && !d.punchCard){
      K.sfwep = h.sfPk.wep.reduce((t, p) => t + p.n, 0); h.sfPk.wep.forEach(p => p.left--); h.sfPk.wep = h.sfPk.wep.filter(p => p.left > 0); sfSync(h); } } catch(e){}
    return K; }; }
{ const _h = krHit; krHit = function(h, s, t, K, amount){ if(K && K.atk && K.sfwep && !K.sfwepUsed){ amount += K.sfwep; K.sfwepUsed = true; } return _h.call(this, h, s, t, K, amount); }; }
{ const _e = enemyAction; enemyAction = async function(e){ S.sfAct = (S.sfAct || 0) + 1; S.sfHelmAct = null;
    try { return await _e.apply(this, arguments); } finally { try { for(const u of heroList()){ if(u.sfRedir && u._sfRdUsed === S.sfAct){ delete u.sfRedir; sfSync(u); }
        if(u._sfHmAct === S.sfAct){ u._sfHmAct = null; if(u.sfPk) u.sfPk.helm = []; sfSync(u); } } } catch(x){} } }; }
{ const _dd = dealDamage; dealDamage = function(t, amount){
    try { const a = S.actor;
      if(t && t.hero && a && !a.hero && !S.dotTick && !S._thornHit && !S._sfGoS && amount > 0){
        // Spirit Helmet: der naechste Angriff (alle Treffer dieser Aktion) wird um den Wert gesenkt
        if(t.sfPk && (t.sfPk.helm || []).length && (t._sfHmAct == null || t._sfHmAct === S.sfAct)){ t._sfHmAct = S.sfAct; amount = Math.max(0, amount - t.sfPk.helm.reduce((x, p) => x + p.n, 0)); arguments[1] = amount; }
        // Guardian of Souls
        const g = living().find(u => u.spec === 'soulforger' && u !== t && (u.status.sfGoS || 0) > 0 && u.sfGoSR !== S.round);
        if(g && amount > 0){
          let m = amount; if(t.status.vulnerable) m = Math.round(m * VULN_MULT); if(t.status.intangible) m = Math.min(m, 1);
          if(t.status.guard) m = Math.ceil(m * (1 - Math.min(GUARD_MAX, t.status.guard * GUARD_PCT)) - 1e-9);
          const U = Math.max(0, m - (t.block || 0)), R = Math.min(g.status.sfGoS, U);
          if(R > 0){ g.sfGoSR = S.round; t.block = (t.block || 0) + R;
            const r = _dd.apply(this, arguments); if(!(r > 0)) t.block = Math.max(0, t.block - R);
            if(!sfPrev()) try { retrigger(g.el, 'shield'); } catch(e){}
            S._sfGoS = true; try { _dd.call(this, g, R); } finally { S._sfGoS = false; }
            return r; } } } } catch(e){ console.error(e); }
    return _dd.apply(this, arguments); }; }
{ const _at = atkTargets; atkTargets = function(e, it){ const r = _at.apply(this, arguments);
    try { if(!INVIS_SINGLE.has(atkOf(it) || 'normal')) return r;
      return r.map(([u, m]) => { const rd = u.sfRedir, g = rd && S.heroes[rd.to]; if(g && !g.dead && g !== u){ u._sfRdUsed = S.sfAct || 0; return [g, m]; } return [u, m]; }); } catch(x){ return r; } }; }

/* ---------- Kartenlogik ---------- */
const sfPk = h => (h.sfPk = h.sfPk || {arm:[], wep:[], helm:[], boots:0});
C3H.sfeq = {post:async (h, c, s) => { const x = s.ax || {}, P = sfPk(h);
  if(x.sfAr) P.arm.push({n:x.sfAr, left:2});
  if(x.sfWp) P.wep.push({n:x.sfWp, left:x.sfWl || 2});
  if(x.sfHm) P.helm.push({n:x.sfHm});
  if(x.sfBt) P.boots = (P.boots || 0) + x.sfBt;
  sfSync(h); }};
const sfFreeDur = (rec) => [rec, ...living().filter(u => u !== rec)].find(u => u && !u.dead && !sfHasDur(u));
C3H.sfk = {
  badTarget:(h, t, s) => (s && s.ax && s.ax.sfk === 'intercept' && t === h) ? 'Choose another hero (redirect goes to you)' : '',
  need(h, s){ const k = s.ax.sfk;
    if(k === 'intercept' && living().filter(u => u !== h).length < 1) return 'No other hero';
    if(k === 'enduring' && living().every(sfHasDur)) return 'All heroes hold durable Equipment'; return ''; },
  pre0(h, c, s){ if(s.ax.sfk === 'intercept'){ s.ax = {...s.ax, sfBlk:s.block}; s.block = 0; } },
  post:async (h, c, s, d, K) => { const k = s.ax.sfk, rec = K.c3r && K.c3r.hero && !K.c3r.dead ? K.c3r : h, f = isFoil(c);
    if(k === 'ward') sfForge(h, rec, 'spirit_ward', {temper:f});
    else if(k === 'banner') sfForge(h, rec, 'spirit_banner', {temper:f});
    else if(k === 'emerg') sfForge(h, rec, 'spirit_ward', {temper:rec.hp < rec.maxHp * .25, foil:f});
    else if(k === 'smith') sfForge(h, rec, 'spirit_armor', {temper:true, foil:f});
    else if(k === 'full'){ for(const key of ['spirit_armor', 'spirit_weapon', 'spirit_ward']) sfForge(h, rec, key, {temper:f}); }
    else if(k === 'commission'){ craftCards(h, {kind:'gift', n:1, to:'target'}, rec); sfForge(h, rec, 'spirit_ward', {temper:f}); }
    else if(k === 'intercept'){ gainBlock(h, s.ax.sfBlk || 0, true);
      if(rec !== h){ rec.sfRedir = {to:h.id, r:S.round}; sfSync(rec); } else if(!sfPrev()) try { floatText(h, 'No other hero targeted', 'status-f'); } catch(e){} }
    else if(k === 'enduring'){
      if(c.sfEndF === S.fight) return; c.sfEndF = S.fight;
      const opt = K.opt || S.playOpt, key = SF_DUR.includes(opt) ? opt : SF_DUR[0], to = sfFreeDur(rec); if(!to) return;
      sfForge(h, to, key, {dur:f ? 4 : 3}); }
  }};
/* Enduring Forge: Auswahl der Ausruestung (Layout wie Elemental Cataclysm), Wahl laeuft als `opt` der Spielaktion */
function sfPick(a, h, c){
  const box = document.createElement('div'); box.id = 'optPick'; box.className = 'cataPick';
  box.innerHTML = `<div class="op-inner cata-inner"><h3>Enduring Forge – choose an Eternal Equipment</h3><div class="cata-row"></div></div>`;
  const row = box.querySelector('.cata-row'), dur = c.foil ? 4 : 3;
  SF_DUR.forEach((k, i) => { const o = {id:'sfe' + i, key:k, gems:[], tmp:true, by:h.id, sf:1, durMax:dur, dur}; const w = document.createElement('div'); w.className = 'cata-opt'; w.dataset.id = k;
    w.appendChild(makeCard(o)); w.insertAdjacentHTML('beforeend', `<span class="cata-key">${i + 1}</span>`); row.appendChild(w); });
  $('#stage').appendChild(box); row.querySelectorAll('.card').forEach(el => { try { fitCardDesc(el); } catch(e){} });
  const done = id => { box.remove(); removeEventListener('keydown', key, true); if(id) dispatch({...a, opt:id}); else deselect(); };
  box.addEventListener('click', ev => { if(ev.target === box){ ev.stopPropagation(); done(null); } });
  const key = ev => { const n = +ev.key; if(n >= 1 && n <= 3){ ev.preventDefault(); ev.stopPropagation(); done(SF_DUR[n - 1]); } if(ev.key === 'Escape'){ ev.stopPropagation(); done(null); } };
  addEventListener('keydown', key, true);
  row.querySelectorAll('.cata-opt').forEach(w => { w.onclick = ev => { ev.stopPropagation(); done(w.dataset.id); }; });
}
{ const _pd = playDispatch; playDispatch = function(a){
    const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card);
    if(c && !PREVIEW && c.key === 'enduring_forge' && !a.opt && !c30Blocked(h, stats(c))) return sfPick(a, h, c);
    return _pd.apply(this, arguments); }; }

/* ---------- Hover-Begriffe, Statussymbole, Glossar ---------- */
{ const g = GLOSS_STATUS.find(x => x[1] === 'Soulcraft (Soulbinder)'); if(g){ g[0] = 'anvilIcon'; g[2] = 'Forge temporary cards for a hero. Forged cards cost the hero 0 Energy and count as played cards. Tailored Gifts fit the specialization that gets them. All forged cards are listed under Unique Cards in the Soulforger glossary.'; } }
GLOSS_STATUS.push(
  ['sfEqIcon', 'Equipment', 'A forged item that grants an effect when played. It costs 0 Energy, fades at the end of the round and vanishes after use, unless it has Durability.'],
  ['sfTemperIcon', 'Temper', 'Increase the eligible base values of Equipment by 50%, rounded up. Equipment can only be Tempered once. Costs, Energy, duration, Taunt, repeats and Durability are not changed.'],
  ['sfSalvIcon', 'Salvage', 'Destroy unused Equipment without playing it.'],
  ['sfDurIcon', 'Durability', 'Lose 1 Durability when played. Return to hand next round if Durability remains. Break at 0. Each hero can hold only 1 durable item.'],
  ['sfForgeIcon', 'Soulforge', 'Soulforger passive: at the start of each round, forge a Spirit Ward for the hero facing the highest incoming damage. Whenever a hero plays a card you forged for the first time, gain 1 Energy (max 2 per round).'],
  ['sfArmorIcon', 'Spirit Armor', 'Gain this much Block at the start of each of your next rounds. Several Spirit Armors add their Block.'],
  ['sfWepIcon', 'Spirit Weapon', 'Your next Attacks deal this much additional damage (first hit). Each forged weapon lasts for a number of Attacks; several weapons add their damage to the same Attack.'],
  ['sfBootsIcon', 'Spirit Boots', 'Gain this much Energy at the start of the next round.'],
  ['sfHelmIcon', 'Spirit Helmet', 'The next incoming attack deals this much less damage (every hit of that attack). Several helmets add up.'],
  ['sfGoSIcon', 'Guardian of Souls', 'Power: the first time another hero would take unblocked attack damage each round, up to this much of it is redirected to you (after that hero\'s Block, against your Block).'],
  ['sfLegIcon', 'Legendary Forge', 'Power: each round, the first Equipment you forge is automatically Tempered (this many per round).'],
  ['sfRecIcon', 'Recycling Forge', 'Power: at round end, Salvage up to this many unused Equipment. Forge a Spirit Ward per item at the start of the next round.'],
  ['sfRedirIcon', 'Soul Interception', 'The next single-target attack against this hero is redirected to the Soulforger.'],
  ['sfQIcon', 'Waiting Equipment', 'Forged cards wait here while the hand is full (10 cards) and move into the hand as soon as there is room. Normal Equipment fades at the end of the round.'],
);
Object.assign(KW_TERMS, {'Equipment':['Equipment'], 'Temper':['Tempered', 'Temper'], 'Salvage':['Salvage', 'Salvaged'], 'Durability':['Durability'], 'Spirit Weapon':['Spirit Weapon'],
  'Soulcraft (Soulbinder)':['Soulcraft'], 'Soulforge':['Soulforge']}); try { KW_SCAN = null; } catch(e){}
Object.assign(STATUS, {
  sfArmor:{icon:'sfArmorIcon', tip:n => `Spirit Armor: gain ${n} Block at the start of the next round (each Armor lasts 2 rounds).`},
  sfWep:{icon:'sfWepIcon', tip:n => `Spirit Weapon: your next Attack deals ${n} additional damage (first hit).`},
  sfBoots:{icon:'sfBootsIcon', tip:n => `Spirit Boots: gain ${n} Energy at the start of the next round.`},
  sfHelm:{icon:'sfHelmIcon', tip:n => `Spirit Helmet: the next incoming attack deals ${n} less damage.`},
  sfGoS:{icon:'sfGoSIcon', tip:n => `Guardian of Souls (power): the first time another hero would take unblocked attack damage each round, redirect up to ${n} of it to you.`},
  sfLegend:{icon:'sfLegIcon', tip:n => `Legendary Forge (power): each round, the first ${n} Equipment you forge ${n > 1 ? 'are' : 'is'} automatically Tempered.`},
  sfRecycle:{icon:'sfRecIcon', tip:n => `Recycling Forge (power): at round end, Salvage up to ${n} unused Equipment, then forge a Spirit Ward per item next round.`},
  sfRedir:{icon:'sfRedirIcon', flag:true, tip:() => 'Soul Interception: the next single-target attack against this hero is redirected to the Soulforger.'},
  sfQ:{icon:'sfQIcon', tip:n => `${n} forged card${n > 1 ? 's' : ''} waiting for a free hand slot.`},
  sfDurW:{icon:'sfDurIcon', tip:n => `Durable Equipment (Durability ${n}) returns to your hand next round.`},
});
Object.assign(STATUS_LABEL, {sfArmor:'Spirit Armor', sfWep:'Spirit Weapon', sfBoots:'Spirit Boots', sfHelm:'Spirit Helmet', sfGoS:'Guardian of Souls', sfLegend:'Legendary Forge', sfRecycle:'Recycling Forge', sfRedir:'Soul Interception', sfQ:'Waiting Equipment', sfDurW:'Durable Equipment'});

/* ---------- Subklasse: Passiv, Startdeck, Rollen, gesperrte Schwester-Subklassen ---------- */
{ const sp = SPECS.soulbinder.find(x => x.id === 'soulforger');
  sp.desc = 'Forges Equipment for the whole team: Spirit Wards, Armor, Weapons and more. Protects the hero in danger and can take hits for the team.';
  sp.tag = 'Soulcraft'; sp.passiveName = 'Soulforge';
  sp.passive = 'At the start of each round, forge a Spirit Ward for the hero facing the highest incoming damage.<br>Whenever a hero plays a card you forged for the first time, gain 1 Energy. Max 2 per round.';
  sp.starter = ['sf_strike', 'sf_strike', 'sf_strike', 'sf_strike', 'sf_guard', 'sf_guard', 'sf_guard', 'sf_forgeward', 'sf_forgeward', 'raise_banner'];
  for(const id of ['chainweaver', 'runebinder']){ const x = SPECS.soulbinder.find(y => y.id === id); x.locked = 'Rework in progress'; x.starter = []; x.desc = 'Rework in progress. This subclass is not available yet.'; x.passiveName = 'Rework in progress'; x.passive = 'Coming back with a new card pool.'; } }
SPEC_PASSIVE_ICON.soulforger = 'sfForgeIcon';
Object.assign(SPEC_ROLES, {soulforger:['tank', 'support']});

/* ---------- Heldenauswahl: Chainweaver/Runebinder gesperrt (Rework in progress) ---------- */
{ const SF_LOCKED = ['chainweaver', 'runebinder'];
  const st = document.createElement('style'); st.textContent = '#heroSelect [data-spec="chainweaver"],#heroSelect [data-spec="runebinder"]{opacity:.28!important;filter:grayscale(1);cursor:not-allowed}';
  document.head.appendChild(st);
  const _d = drawHeroSelect; drawHeroSelect = function(){ const r = _d.apply(this, arguments);
    try { const c = HSEL.ctx; if(c && !c._sfLock){ c._sfLock = 1; const _p = c.onPick;
        c.onPick = function(cls, spec){ if(spec && SF_LOCKED.includes(spec)) return toast('Rework in progress: this subclass is not available yet.'); return _p.apply(this, arguments); }; }
      const el = document.getElementById('heroSelect');
      if(el && HSEL.view && HSEL.view[0] === 'soulbinder' && SF_LOCKED.includes(HSEL.view[1])){ el.querySelectorAll('.hs-detail .hs-act, .hs-detail h3').forEach(n => n.remove()); }   // saubere Rework-Ansicht: kein Starterdeck, kein Hinweis zum Hinzufuegen
      if(el) el.querySelectorAll('[data-spec]').forEach(n => { if(SF_LOCKED.includes(n.dataset.spec)){ n.setAttribute('data-tip', (n.getAttribute('data-tip') || '') + ' (Rework in progress)'); if(n.dataset.act === 'pick') n.disabled = true; } }); } catch(e){}
    return r; }; }
