/* === POP IDOL: 15 Support-Karten + Timed Spotlight (07.12.) ===
   Timed Spotlight: Status sgSpotT, Zahl = Restrunden (stapelt), zaehlt ueberall als Spotlight (sgInSpot in singer/mech.js:
   Star-Power-Bonus, +1 Cheer bei Treffern, Backup Dancers, Collab, Blinding Lights). Nie auf der Pop Idol selbst.
   Countdown zu Beginn jeder Heldenrunde (startTeamTurn). Kampfende/Tod loescht alles. Entwurf: tools/popidol_support.md. Bilder: popidol_sup_art.js */
{
const SP = 'Spotlight';
const live = () => CND_CTX && CND_CTX.live;
const V = (x, b, k) => `<b${(x[k] || 0) > b(k) ? ' class="up"' : ''}>${x[k]}</b>`;
const PW = t => `<b class="buffline">Until the end of the fight:</b> ${t}`;
const isIdol = u => !!(u && u.spec === 'popidol');
const rnd = n => n === 1 ? 'round' : 'rounds';
const idolOf = h => (h && isIdol(h)) ? h : null;
const onTgtSpot = () => { try { if(!live()) return false; const t = cndDragTgt(); return !!(t && t.hero && sgInSpot(t)); } catch(e){ return false; } };

/* ---------- Symbole, Status, Glossar ---------- */
for(const k of ['sgstarmaker', 'sgfanfav', 'sgafterglow', 'sgresidency', 'sgcrowdwild', 'sgmeetsplit']) SVG['piSt_' + k] = `<svg width="18" height="18" viewBox="0 0 54 54">${PIS_ARTS[k]}</svg>`;
const sgFFcap = n => 2 * n + 1;
const sgResidNeed = i => Math.max(1, (i.status.sgResid || 99) - 2 * Math.max(0, c3Cps(i, 'sgResid') - 1));
const sgCrowdCost = i => Math.max(1, (i.status.sgCrowd || 99) - Math.max(0, c3Cps(i, 'sgCrowd') - 1));
Object.assign(STATUS, {
  sgSpotT:    {icon:'sgSpotIcon', locked:true, tip:(n, u) => { let b = 0; try { b = sgStarBonus(u) || 0; } catch(e){} return `Timed Spotlight: counts as the Spotlight for ${n} more round${n > 1 ? 's' : ''} (ends at the start of a round). Attacks deal +${b} damage per hit (Star Power); hits on this hero give the Pop Idol 1 Cheer.`; }},
  sgStarMade: {icon:'piSt_sgstarmaker', flag:true, locked:true, tip:() => 'Star Maker: always in the Spotlight until the end of the fight. The Star Power bonus is doubled. Unremovable.'},
  sgFanFav:   {icon:'piSt_sgfanfav', tip:n => `Fan Favorite: whenever a Spotlight hero plays an Attack, you gain ${n} Cheer (max ${sgFFcap(n)} per round).`},
  sgAfterglow:{icon:'piSt_sgafterglow', tip:n => `Afterglow: whenever a timed Spotlight ends, that hero gains ${3 * n + 3} Block and draws ${n} extra card${n > 1 ? 's' : ''} next turn.`},
  sgResid:    {icon:'piSt_sgresidency', tip:(n, u) => { const t = u && u.status && u.status.sgResid ? sgResidNeed(u) : n; return `Residency: while you have ${t} or more Cheer, timed Spotlights do not run out.`; }},
  sgCrowd:    {icon:'piSt_sgcrowdwild', tip:(n, u) => { const t = u && u.status && u.status.sgCrowd ? sgCrowdCost(u) : n; return `Crowd Goes Wild: the first Attack each Spotlight hero plays each round is played again for ${t} Cheer (if you have it).`; }},
  sgShare:    {icon:'piSt_sgmeetsplit', tip:n => `Shared Spotlight: until the start of the next round, hits on a Spotlight hero are split evenly among ALL Spotlight heroes, who also take ${n}% less damage.`},
});
Object.assign(STATUS_LABEL, {sgSpotT:'Timed Spotlight', sgStarMade:'Star Maker', sgFanFav:'Fan Favorite', sgAfterglow:'Afterglow', sgResid:'Residency', sgCrowd:'Crowd Goes Wild', sgShare:'Shared Spotlight'});
for(const k of ['sgSpotT', 'sgStarMade']) LOCKED_BUFFS.add(k);
try { ['sgSpotT', 'sgStarMade', 'sgFanFav', 'sgAfterglow', 'sgResid', 'sgCrowd', 'sgShare'].forEach(k => RADIUS_NO_BUFF.add(k)); } catch(e){}
BUFF_LEVEL_KEYS.sgResid = 'min'; BUFF_LEVEL_KEYS.sgCrowd = 'min';
try { KW_SCAN = null; } catch(e){}
FOIL_FIELDS.ax.push('piFw', 'piB', 'piM', 'piN');
try { FOIL_PCT.add('piP'); FOIL_FIELDS.ax.push('piP'); } catch(e){}
GEM_FLEX.blk.fields.push('piB', 'piO', 'piQ', 'piF');

/* Statussymbol Shared Spotlight (sgShare) auf jedem Spotlight-Helden, solange S.piShare laeuft; wird bei jeder Spotlight-Aenderung nachgezogen (nur deterministisch, nie in updateUnit: Koop-Hash) */
window.piShareSync = function(){ try {
  const on = S.piShare && S.piShare.round === S.round && inCombat();
  for(const u of heroList()){ if(!u.status) continue; const want = on && sgInSpot(u) ? S.piShare.pct : 0;
    if(want ? u.status.sgShare !== want : u.status.sgShare){ if(want) u.status.sgShare = want; else delete u.status.sgShare; if(!PREVIEW) updateUnit(u); } }
  if(!PREVIEW) SGL.link();   // Lichtband zwischen den Spotlight-Helden
} catch(e){ console.error(e); } };

/* ---------- Timed Spotlight ---------- */
function sgSpotTAdd(u, n){
  if(!u || !u.hero || u.dead || isIdol(u) || !(n > 0) || (S.sgSpot || []).includes(u.id) || (u.status.sgStarMade || 0) > 0) return false;   // Haupt-Spotlight-Held bekommt kein Timed Spotlight
  sgSpotHoldOn(); applyStatus(u, 'sgSpotT', n); sgSnd('sgspot'); sgFx(() => sgSpotFx(u)); if(!PREVIEW){ updateUnit(u); sgSpotSync(); }
  piShareSync();
  return true;
}
function sgSpotTEnd(u){                                                  // Rest-Runden entfernen, Afterglow ausloesen; gibt die entfernten Runden zurueck
  const n = (u && u.status && u.status.sgSpotT) || 0; if(!n) return 0;
  delete u.status.sgSpotT;
  for(const o of living()){ const k = o.status.sgAfterglow; if(!k) continue; gainBlock(u, 3 * k + 3, true); if(!u.ally) applyStatus(u, 'sgDrawNext', k); }   // Golem zieht keine Karten
  if(!PREVIEW){ updateUnit(u); sgSpotSync(); }
  piShareSync();
  return n;
}
function sgSpotTTick(){                                                  // Rundenbeginn: Restrunden -1, Ende, Residency haelt sie
  const resid = living().some(i => isIdol(i) && i.status.sgResid && sgS(i).cheer >= sgResidNeed(i));
  for(const u of living()) if(sgMainSpot(u) && u.status.sgSpotT){ delete u.status.sgSpotT; if(!PREVIEW) updateUnit(u); }   // alte Staende: nie beides
  for(const u of [...living(), ...(allyGolem() ? [allyGolem()] : [])]){   // auch der verbuendete Golem (nicht in S.party), sonst laeuft sein Timed Spotlight nie ab
    if(!((u.status.sgSpotT || 0) > 0) || resid) continue;
    if(u.status.sgSpotT <= 1){ sgSpotTEnd(u); continue; }                 // letzte Runde: ueber sgSpotTEnd (entfernt den Status, Afterglow); vorher blieb sgSpotT:0 stehen, Afterglow kam nie
    u.status.sgSpotT--; if(!PREVIEW) updateUnit(u);
  }
  if(S.piShare && S.piShare.round !== S.round){ S.piShare = null; for(const i of heroList()){ if(i.status && i.status.sgShare){ delete i.status.sgShare; if(!PREVIEW) updateUnit(i); } } }
}
{ const _st = startTeamTurn; startTeamTurn = async function(){ try { sgSpotTTick(); } catch(e){ console.error(e); } return _st.apply(this, arguments); }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments);
    try { if(h){ for(const k of ['sgSpotT', 'sgStarMade', 'sgFanFav', 'sgAfterglow', 'sgResid', 'sgCrowd', 'sgShare']) delete h.status[k]; h.sgCWr = 0; h.sgFF = null; } delete S.piShare; } catch(e){}
    return r; };
  const _fe = krFightEnd; krFightEnd = function(h){ try { if(h){ for(const k of ['sgSpotT', 'sgStarMade', 'sgFanFav', 'sgAfterglow', 'sgResid', 'sgCrowd', 'sgShare']) delete h.status[k]; } delete S.piShare; } catch(e){} return _fe.apply(this, arguments); }; }

/* ---------- Karten ---------- */
const C = {};
C.sgguestspot = {name:'Guest Spot', rarity:'common', cost:1, type:'skill', allyTarget:true, ax:{c3:'pigs', piR:1, piC:1, piSpot:1}, up:{initiate:true}, upText:'Initiate', c3kw:[SP, 'Cheer'],
  c3txt:(s, x, b) => [`The hero joins the <b>${SP}</b> for ${V(x, b, 'piR')} ${rnd(x.piR)}.`, `Gain ${V(x, b, 'piC')} Cheer.`, ...sgPiLines(s, {noFallback:true, join:true})]};
C.sgfanwall = {name:'Fan Wall', rarity:'common', cost:1, type:'block', block:4, ax:{c3:'pifw', piFw:4, piSpot:2}, up:{block:2, ax:{piFw:1}}, upText:'6 Block, +5', c3kw:[SP],
  c3txt:(s, x, b) => [cnd(onTgtSpot(), `If the hero is in the <b>${SP}</b>: +${V(x, b, 'piFw')} Block.`), ...sgPiLines(s, {noFallback:true})]};
C.sgextset = {name:'Extended Set', rarity:'common', cost:0, type:'skill', draw:1, ax:{c3:'pies', piCh:2}, up:{draw:1}, upText:'Draw 2', c3kw:[SP, 'Cheer'],
  c3fix:(s, x, L) => { L.unshift('Spend 2 Cheer.', `Every timed <b>${SP}</b> lasts 1 more round.`); }};
C.sgpassmic = {name:'Pass the Mic', rarity:'uncommon', cost:1, type:'skill', allyTarget:true, ax:{c3:'pipm', piR:2}, up:{cost:-1}, upText:'Costs 0', c3kw:[SP],
  c3txt:(s, x, b) => [`Move the <b>${SP}</b> to the hero.`, `The hero who had it stays in the ${SP} for ${V(x, b, 'piR')} rounds.`]};
C.sgsolo = {name:'Spotlight Solo', rarity:'uncommon', cost:1, type:'skill', ax:{c3:'pisolo', piM:2, piSpot:1}, up:{ax:{piM:1}}, upText:'3 Might', c3kw:[SP, 'Power'],
  c3txt:(s, x, b) => [`Each <b>${SP}</b> hero gains ${V(x, b, 'piM')} Power.`, ...sgPiLines(s, {noFallback:true, other:true})]};
C.sgglowup = {name:'Glow Up', rarity:'uncommon', cost:1, type:'skill', ax:{c3:'pigl', piB:5, piSpot:1}, up:{ax:{piB:2}}, upText:'7 Block', c3kw:[SP],
  c3txt:(s, x, b) => [`Each <b>${SP}</b> hero gains ${V(x, b, 'piB')} Block and removes 1 debuff.`, ...sgPiLines(s, {noFallback:true, other:true})]};
C.sgbigreveal = {name:'Big Reveal', rarity:'rare', cost:0, type:'skill', allyTarget:true, ax:{c3:'pibr', piMx:2}, up:{ax:{piMx:1}}, upText:'Max 3', c3kw:[SP],
  c3txt:(s, x, b) => [`End the hero's timed <b>${SP}</b>: +1 Energy per round left (max ${V(x, b, 'piMx')}).`]};
C.sgmeetsplit = {name:'Shared Spotlight', rarity:'rare', cost:3, type:'skill', allyTarget:true, ax:{c3:'pimg', piP:20}, up:{ax:{piP:10}}, upText:'30% less damage', c3kw:[SP],
  c3txt:(s, x, b) => [`Until your next turn, the hero joins the <b>${SP}</b>.`, `Hits on a ${SP} hero are split evenly among ALL ${SP} heroes, who also take ${V(x, b, 'piP')}% less damage.`]};
C.sgfanfav = {name:'Fan Favorite', rarity:'rare', cost:2, type:'buff', ax:{c3:'pifav', piN:1}, up:{cost:-1}, upText:'Costs 1', c3kw:[SP, 'Cheer'],
  c3txt:(s, x, b) => [PW(`Whenever a <b>${SP}</b> hero plays an Attack, gain ${V(x, b, 'piN')} Cheer (max ${sgFFcap(x.piN)} per round).`)]};
C.sgafterglow = {name:'Afterglow', rarity:'rare', cost:2, type:'buff', ax:{c3:'piag', piN:1}, up:{cost:-1}, upText:'Costs 1', c3kw:[SP],
  c3txt:(s, x, b) => [PW(`Whenever a timed <b>${SP}</b> ends, that hero gains ${3 * x.piN + 3} Block and draws ${V(x, b, 'piN')} extra card${x.piN > 1 ? 's' : ''} next turn.`)]};
C.sgstadium = {name:'Stadium Lights', rarity:'epic', cost:2, type:'skill', ax:{c3:'pist', piR:1}, up:{ax:{piR:1}}, upText:'2 rounds', c3kw:[SP],
  c3txt:(s, x, b) => [`ALL allies join the <b>${SP}</b> for ${V(x, b, 'piR')} ${rnd(x.piR)}.`]};
C.sgshowstop = {name:'Showstopper', rarity:'epic', cost:2, type:'skill', allyTarget:true, ax:{c3:'piss', piO:10, piB:5, piQ:5}, up:{ax:{piB:5, piQ:5}}, upText:'10 Block per removal', c3kw:[SP],
  c3txt:(s, x, b) => x.piF ? [`Gain ${V(x, b, 'piO')} Block.`, `<b>${x.piF}</b> more Block for each <b>${SP}</b> in your team.`]
    : [`End ALL <b>${SP}</b>s besides your own.`, `Gain ${V(x, b, 'piO')} Block.`, `The hero gains ${V(x, b, 'piB')} Block for each round removed and ${V(x, b, 'piQ')} for each permanent <b>${SP}</b> removed.`]};
C.sgresidency = {name:'Residency', rarity:'epic', cost:3, type:'buff', ax:{c3:'pires', piT:15}, up:{ax:{piT:-5}}, upText:'10 Cheer', c3kw:[SP, 'Cheer'],
  c3txt:(s, x, b) => [PW(`While you have <b${x.piT < b('piT') ? ' class="up"' : ''}>${x.piT}</b> or more Cheer, timed <b>${SP}</b>s do not run out.`)]};
C.sgstarmaker = {name:'Star Maker', rarity:'legendary', cost:3, type:'skill', allyTarget:true, exhaust:true, ax:{c3:'pism'}, up:{cost:-1}, upText:'Costs 2', c3kw:[SP, 'Star Power'],
  c3txt:() => [`The hero stays in the <b>${SP}</b> until the end of the fight.`, `The hero's Star Power bonus is doubled.`]};
C.sgcrowdwild = {name:'Crowd Goes Wild', rarity:'legendary', cost:4, type:'buff', ax:{c3:'picw', piC:4}, up:{cost:-1}, upText:'Costs 3', c3kw:[SP, 'Cheer'],
  c3txt:(s, x, b) => [PW(`The first Attack each <b>${SP}</b> hero plays each round: spend <b${x.piC < b('piC') ? ' class="up"' : ''}>${x.piC}</b> Cheer to play it again.`)]};
for(const k in C){ C[k].spec = 'popidol'; C[k].piSup = true; }
addExpansion(C, PIS_ARTS);
for(const k in PIS_ARTS) SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${CARD_ART[k]}</svg>`;
window.PIS_KEYS = Object.keys(C);
window.sgResidNeed = sgResidNeed; window.sgCrowdCost = sgCrowdCost;

/* ---------- Foil: eigene Werte (Kosten bleiben ausser Stadium Lights / Star Maker) ---------- */
{ const _af = applyFoil; applyFoil = function(s, d){
    const x = s.ax, c3 = x && x.c3;
    if(!c3 || !PIS_KEYS.some(k => CARDS[k] && CARDS[k].ax.c3 === c3)) return _af.apply(this, arguments);
    const c0 = s.cost, up = !!s.upgraded, r = _af.call(this, s, d);
    const keep = () => { s.cost = c0; delete s.foilCost; };
    switch(c3){
      case 'pigs': keep(); s.ax = {...s.ax, piR:2, piC:2}; break;
      case 'pipm': keep(); s.ax = {...s.ax, piR:3}; break;                  // Foil: eine Runde laenger statt 1 Energie billiger
      case 'pibr': break;                                                    // Foil: zieht 1 Karte (0 Energie)
      case 'pires': keep(); s.ax = {...s.ax, piT:up ? 8 : 12}; break;       // Schwelle sinkt (verdoppelt nie)
      case 'picw': keep(); s.ax = {...s.ax, piC:3}; break;
      case 'piss': s.ax = up ? {c3:'piss', piO:10, piF:10} : {...s.ax, piO:10, piB:5, piQ:10};     // Foil 5/10 (Runden/dauerhaft); Foil+: 10 Block + 10 je Spotlight, beendet keine
        if(up){ s.allyTarget = false; s.selfOnly = true; } break;
      case 'pifav': case 'piag': case 'pisolo': case 'pigl': case 'pifw': case 'pimg': break;   // Zahlen ueber FOIL_FIELDS
    }
    if(s.foilDraw && c3 !== 'pibr'){ s.draw = 0; delete s.foilDraw; }
    return r; }; }

/* ---------- Zielzeilen, Sperren ---------- */
/* Alle Pop-Idol-Karten, die sich auf einen Spotlight-Helden beziehen: Zielzeile "Any hero" (Ziel nicht im Spotlight: Ersatz steht grau im Text) */
const PI_ANYALLY = ['sgguestspot', 'sgstarmaker', 'sgfanwall', 'sgpassmic', 'sgbigreveal', 'sgshowstop', 'sgmeetsplit', 'sgdivamoment'];
{ const _cd = cardDesc; cardDesc = function(c){ let out = _cd.apply(this, arguments);
    try { const k = c && c.key; if(k && PIS_KEYS.includes(k)){
      if(['sgextset', 'sgsolo', 'sgglowup', 'sgstadium'].includes(k)) out = out.replace('<span class="tgt">Self only</span>', '');
    } if(k === 'sgstepinto') out = out.replace('<span class="tgt">Self only</span>', '');
    if(k === 'sgshowstop' && c.foil && c.upgraded) out = out.replace('<span class="tgt">Any hero</span>', '<span class="tgt">Self only</span>');   // Foil+: wirkt nur auf die Idol
    else if(k && PI_ANYALLY.includes(k)) out = out.replace('<span class="tgt">Self only</span>', '<span class="tgt">Any hero</span>');
    } catch(e){}
    return out; }; }
const sgMainSpot = u => !!u && (S.sgSpot || []).includes(u.id);
const sgAnyTimed = () => living().some(u => (u.status.sgSpotT || 0) > 0);
const noIdolTgt = (h, t) => (!t || isIdol(t)) ? 'The Pop Idol cannot have a timed Spotlight' : '';
const noSpotTgt = (h, t) => { const w = noIdolTgt(h, t); return w || (sgMainSpot(t) ? 'The hero already has the Spotlight' : ''); };
const hasAlly = h => living().some(u => !isIdol(u));
C3H.pigs = {need:(h, s) => living().some(u => !isIdol(u) && !sgMainSpot(u)) ? '' : 'No ally for the Spotlight', badTarget:(h, t) => noSpotTgt(h, t || h),
  post:async (h, c, s, d, K) => { const r = K.c3r; if(!r || !r.hero || r.dead || isIdol(r)) return; sgSpotTAdd(r, s.ax.piR); if(isIdol(h)) sgIdolCheer(h, s.ax.piC);
    const n = Math.max(0, s.extra || 0); if(n > 0){                            // Radius: weitere Helden (nicht im Spotlight zuerst), Formationsreihenfolge nach dem Ziel
      const all = living().filter(u => !isIdol(u) && u !== r && !sgMainSpot(u) && !((u.status.sgStarMade || 0) > 0)), i = living().indexOf(r);
      const ord = u => (living().indexOf(u) - i + 99) % 99, L = all.sort((a, b) => (sgSpotTL(a) ? 1 : 0) - (sgSpotTL(b) ? 1 : 0) || ord(a) - ord(b)).slice(0, n);
      for(const u of L) sgSpotTAdd(u, s.ax.piR); } }};
C3H.pifw = {post:async (h, c, s, d, K) => { const r = K.c3r && K.c3r.hero && !K.c3r.dead ? K.c3r : h; if(sgInSpot(r)) gainBlock(r, s.ax.piFw, true); }};
C3H.pies = {need:(h, s) => isIdol(h) && sgS(h).cheer < s.ax.piCh ? `Needs ${s.ax.piCh} Cheer` : '', pre0:(h, c, s) => { if(isIdol(h)) sgIdolCheer(h, -s.ax.piCh, true); },
  post:async (h) => { for(const u of living()) if((u.status.sgSpotT || 0) > 0){ u.status.sgSpotT++; if(!PREVIEW) updateUnit(u); } }};
C3H.pipm = {badTarget:(h, t) => isIdol(t || h) ? 'The Pop Idol always has the Spotlight' : '', post:async (h, c, s, d, K) => { const r = K.c3r && K.c3r.hero && !K.c3r.dead ? K.c3r : h;
  const before = (S.sgSpot || []).slice(); sgSpotSet(r, h);                  // nur das Haupt-Spotlight wird verschoben
  for(const id of before){ if((S.sgSpot || []).includes(id)) continue; const u = S.heroes[id]; if(u && !u.dead && u !== r) sgSpotTAdd(u, s.ax.piR); } }};
C3H.pisolo = {post:async (h, c, s, d, K) => { for(const u of sgSpotEach(s)) applyStatus(u, 'power', s.ax.piM); }};
C3H.pigl = {post:async (h, c, s, d, K) => { for(const u of sgSpotEach(s)){ gainBlock(u, s.ax.piB, true); sgCleanse(u, 1); } }};
C3H.pibr = {need:() => sgAnyTimed() ? '' : 'No timed Spotlight', badTarget:(h, t) => ((t || h).status.sgSpotT || 0) > 0 ? '' : 'The hero has no timed Spotlight',
  post:async (h, c, s, d, K) => { const r = K.c3r && K.c3r.hero && !K.c3r.dead ? K.c3r : h; const left = sgSpotTEnd(r); const n = Math.min(left, s.ax.piMx); if(!n) return;
    if(r.spec === 'melody') sgMelCheer(r, n); else c3Energy(r, n); }};
C3H.pimg = {post:async (h, c, s, d, K) => { const r = K.c3r && K.c3r.hero && !K.c3r.dead ? K.c3r : h;
  if(!sgInSpot(r)) sgSpotTAdd(r, 1);                                   // das Ziel kommt bis zum naechsten Rundenstart ins (Timed) Spotlight; Idol/Spotlight-Held: schon drin
  const p = Math.max(s.ax.piP, S.piShare && S.piShare.round === S.round ? S.piShare.pct : 0); S.piShare = {round:S.round, pct:p};
  piShareSync(); sgSnd('sgspot'); sgFx(() => sgSpotAll().forEach(u => sgSpotFx(u))); }};
C3H.pifav = {post:async (h, c, s) => { buffApply(h, 'sgFanFav', s.ax.piN); }};
C3H.piag = {post:async (h, c, s) => { buffApply(h, 'sgAfterglow', s.ax.piN); }};
C3H.pist = {post:async (h, c, s) => { for(const u of living()) if(!isIdol(u) && !sgMainSpot(u)) sgSpotTAdd(u, s.ax.piR); }};
C3H.piss = {post:async (h, c, s, d, K) => { const x = s.ax;
    if(x.piF){ gainBlock(h, x.piO + x.piF * sgSpotAll().length, true); return; }   // Foil+: beendet nichts, zaehlt jedes Spotlight im Team (Idol eingeschlossen)
    const r = K.c3r && K.c3r.hero && !K.c3r.dead ? K.c3r : h; let rounds = 0, perm = 0;
    gainBlock(h, x.piO, true);
    for(const u of living()){ if(isIdol(u)) continue;                         // das eigene (dauerhafte) Spotlight der Idol bleibt
      const mainOn = sgMainSpot(u), starOn = (u.status.sgStarMade || 0) > 0;
      rounds += sgSpotTEnd(u);
      if(mainOn || starOn){ perm++; S.sgSpot = (S.sgSpot || []).filter(id => id !== u.id); delete u.status.sgSpotlight; delete u.status.sgStarMade; if(!PREVIEW) updateUnit(u); } }
    if(perm || rounds){ if(!PREVIEW) sgSpotSync(); piShareSync(); }
    const n = rounds * x.piB + perm * x.piQ; if(n > 0) gainBlock(r, n, true); }};
C3H.pires = {post:async (h, c, s) => { buffApply(h, 'sgResid', s.ax.piT); }};
C3H.pism = {badTarget:(h, t) => noIdolTgt(h, t || h),
  post:async (h, c, s, d, K) => { const r = K.c3r; if(!r || !r.hero || r.dead || isIdol(r)) return; sgSpotHoldOn(); delete r.status.sgSpotT; applyStatus(r, 'sgStarMade', 1); r.status.sgStarMade = 1; sgSnd('sgspot'); sgFx(() => sgSpotFx(r)); if(!PREVIEW){ updateUnit(r); sgSpotSync(); } piShareSync(); }};
C3H.picw = {post:async (h, c, s) => { buffApply(h, 'sgCrowd', s.ax.piC); }};

/* ---------- 14.12.: Step Into the Light (Zufallsheld ins Spotlight, zieht), Diva Moment (Ziel ins Spotlight, Guard), Meet & Greet (Foil-Werte) ----------
   Karten stehen in singer/data.js (ax.c3 'pisi'/'pidm'), Text und Logik hier. Zufall ueber pick() = Spiel-RNG (laeuft auf allen Clients gleich). */
const piJoinable = u => !!u && u.hero && !u.dead && !isIdol(u) && !sgMainSpot(u) && !((u.status.sgStarMade || 0) > 0);
function piJoinMore(r, n, rounds){                                         // Radius: weitere Helden (ohne Spotlight zuerst), Formationsreihenfolge nach dem Ziel
  if(!(n > 0)) return; const i = living().indexOf(r), ord = u => (living().indexOf(u) - i + 99) % 99;
  const L = living().filter(u => u !== r && piJoinable(u)).sort((a, b) => (sgSpotTL(a) ? 1 : 0) - (sgSpotTL(b) ? 1 : 0) || ord(a) - ord(b)).slice(0, n);
  for(const u of L) sgSpotTAdd(u, rounds); }
C3H.pisi = {post:async (h, c, s) => { const n = 1 + Math.max(0, s.extra || 0), got = [];
  for(let i = 0; i < n; i++){ const all = living().filter(u => piJoinable(u) && !got.includes(u)); if(!all.length) break;
    const fresh = all.filter(u => !sgInSpot(u)), u = pick(fresh.length ? fresh : all); got.push(u); sgSpotTAdd(u, s.ax.piR); } }};
C3H.pidm = {post:async (h, c, s, d, K) => { const r = K.c3r && K.c3r.hero && !K.c3r.dead ? K.c3r : null; if(!r) return;
  if(piJoinable(r)) sgSpotTAdd(r, s.ax.piR);
  piJoinMore(r, Math.max(0, s.extra || 0), s.ax.piR); }};
Object.assign(CARDS.sgstepinto, {c3kw:[SP], c3fix:(s, x, L) => { L.unshift(`A random hero joins the <b>${SP}</b> for ${x.piR} ${rnd(x.piR)}.`); L.push(...sgPiLines(s, {noFallback:true, join:true})); }});
Object.assign(CARDS.sgdivamoment, {c3kw:[SP, 'Guard'], c3txt:(s, x, b) => [`The hero joins the <b>${SP}</b> for ${x.piR} ${rnd(x.piR)}.`, `Gain ${V(x, b, 'sgGuardSelf')} Guard.`, ...sgPiLines(s, {noFallback:true, join:true})]});
{ const _af = applyFoil; applyFoil = function(s, d){                       // Meet & Greet: Foil 8, Foil+ 10 Heal (Kosten 0 wie vorher)
    if(!(s && s.ax && s.ax.sgMeet > 0)) return _af.apply(this, arguments);
    const up = !!s.upgraded, r = _af.call(this, s, d);                     // Foil: Kosten 0 (Standard) und Heal 8, Foil+ Heal 10
    if(s.foilDraw){ s.draw = 0; delete s.foilDraw; }
    s.ax = {...s.ax, sgMeet:up ? 10 : 8}; return r; }; }

/* Ziel pruefen (auf allen Clients gleich): Idol als Ziel von Guest Spot / Star Maker, Big Reveal ohne Timed Spotlight */
{ const _ex = execute; execute = async function(a){
    try { if(a && a.t === 'play'){ const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card), H = c && C3H[(stats(c).ax || {}).c3];
      const ax0 = stats(c).ax || {};
      if(ax0.sgSpotMove){ const t0 = a.target ? (S.heroes[a.target] || null) : null; if(t0 && isIdol(t0)){ if(!PREVIEW && mine(a.h)) toast('The Pop Idol always has the Spotlight'); if(!PREVIEW) try { deselect(); } catch(e){} return; } }
      if(H && H.badTarget){ const t = a.target ? (S.heroes[a.target] || null) : null; const why = H.badTarget(h, t, stats(c)); if(why){ if(!PREVIEW && mine(a.h)) toast(why); if(!PREVIEW) try { deselect(); } catch(e){} return; } } } } catch(e){ console.error(e); }
    return _ex.apply(this, arguments); }; }

/* ---------- Fan Favorite, Crowd Goes Wild: nach jedem gespielten Angriff eines Spotlight-Helden ---------- */
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    const c = h.hand[i], d = c && CARDS[c.key], tid = target ? target.id : null;
    const wasIn = sgInSpot(h), isAtk = !!(d && d.type === 'attack' && !d.punchCard && !d.unplayable);
    const r = await _pci.apply(this, arguments);
    if(!c || !isAtk || h.dead || !inCombat() || PREVIEW || c.sgOmtCopy) return r;
    try {
      const inSp = wasIn || sgInSpot(h); if(!inSp) return r;
      if(!c.sgEcho){
        for(const i2 of living()){ const n = i2.status.sgFanFav; if(!isIdol(i2) || !n) continue;
          const g = i2.sgFF && i2.sgFF.r === S.round ? i2.sgFF : (i2.sgFF = {r:S.round, n:0}); const add = Math.min(n, sgFFcap(n) - g.n);
          if(add > 0){ g.n += add; sgIdolCheer(i2, add); } }
        if(h.sgCWr !== S.round){ h.sgCWr = S.round;
          const idol = living().find(i2 => isIdol(i2) && i2.status.sgCrowd);
          if(idol && alive().length && !c.sgTok && !d.xCost){ const cost = sgCrowdCost(idol);
            if(sgS(idol).cheer >= cost){ sgIdolCheer(idol, -cost, true); sgFloat(h, 'Encore!', 'crit-f'); sgSnd('sgencore'); sgFx(() => sgEncoreFx(idol));
              const copy = {...newCard(c.key), tmp:true, sgEcho:true, sgOmtCopy:true, sgFreeEnc:true, upgraded:!!c.upgraded, foil:isFoil(c), gems:(c.gems || []).map(g => ({...g})), bonusDmg:c.bonusDmg || 0, sgOrig:c.sgOrig || c.id, ...(c.rune ? {rune:{...c.rune}} : {})};
              h.hand.push(copy);
              let t = tid ? S.enemies.find(e => e.id === tid && !e.dead) : null; const sc = stats(copy);
              if(!t && (needsTarget(sc) || sc.dmg) && alive().length) t = pick(alive());
              await sleep(300);
              await playCard(h, h.hand.indexOf(copy), t);
              if(h.turnPlayed && h.turnPlayed[copy.id]) delete h.turnPlayed[copy.id]; } } }
      }
    } catch(e){ console.error(e); }
    return r; }; }

/* ---------- Shared Spotlight: Treffer auf Spotlight-Helden teilen, 20 % weniger ---------- */
{ const _dd = dealDamage; dealDamage = function(t, amount){
    const atk = S.actor;
    if(!(t && t.hero && atk && !atk.hero && !S.dotTick && !S.piSub && S.piShare && S.piShare.round === S.round && amount > 0 && sgInSpot(t))) return _dd.apply(this, arguments);
    const L = sgSpotAll(), pct = S.piShare.pct || 0;
    const amt = Math.max(1, Math.ceil(amount * (100 - pct) / 100 - 1e-9));          // erst Reduktion, aufrunden
    if(L.length < 2) return _dd.call(this, t, amt);
    const share = Math.max(1, Math.ceil(amt / L.length - 1e-9));
    let mine0 = 0;
    for(const u of [t, ...L.filter(x => x !== t)]){
      if(u.dead) continue;
      if(u === t){ mine0 = _dd.call(this, u, share); continue; }
      S.piSub = true; let got = 0; try { got = _dd.call(this, u, share); } finally { S.piSub = false; }
      if(!PREVIEW){ try { floatText(u, String(got), got > 0 ? 'dmg' : 'blk'); updateUnit(u); } catch(e){} } }
    return mine0; }; }

/* ---------- Keywords ---------- */
{ const _kw = krKeywords; krKeywords = function(c, s, d, add){ const r = _kw.apply(this, arguments);
    try { if(d && d.piSup){ add(SP); } } catch(e){} return r; }; }

/* ---------- Startdeck Pop Idol: 1x High Note, 1x Pose raus; 1x Guest Spot, 1x Fan Wall rein ---------- */
{ const sp = SPECS.singer.find(x => x.id === 'popidol'); const a = sp.starter.indexOf('sghighnote'), b = sp.starter.indexOf('sgpose');
  if(a >= 0) sp.starter[a] = 'sgguestspot'; if(b >= 0) sp.starter[b] = 'sgfanwall'; }

/* ---------- Radius auf Spotlight-Karten (ax.piSpot): weiterer Spotlight-Held statt Nachbarn/Bedrohte ---------- */
let PI_RAD = false;
{ const _rs = radiusSpread; radiusSpread = function(h, s){ const p = s && s.ax && s.ax.piSpot; if(!p) return _rs.apply(this, arguments);
    if(p !== 2) return Promise.resolve();                                // Karten mit eigener Logik (Collab, Backup, Glow Up, Solo, Guest Spot)
    PI_RAD = true; try { return _rs.apply(this, arguments); } finally { PI_RAD = false; } }; }   // Fan Wall: gewonnenen Block an weitere Spotlight-Helden
{ const _rh = radiusHeroes; radiusHeroes = function(main, n){ return PI_RAD ? sgSpotNext(main, n) : _rh.apply(this, arguments); }; }
const piSp = c => { const d = c && CARDS[c.key]; return !!(d && d.ax && d.ax.piSpot); };
{ const _ch = c3RadiusChan; c3RadiusChan = function(c){ return piSp(c) ? {e:false, d:false} : _ch.apply(this, arguments); }; }
{ const _cw = c3RadiusWhy; c3RadiusWhy = function(c){ return piSp(c) ? '' : _cw.apply(this, arguments); }; }
{ const _cs = canSocket; canSocket = function(c, g){ const r = _cs.apply(this, arguments);
    if(r && c && g && !g.rune && g.type === 'radius' && piSp(c) && /^(Nothing to spread|This buff only works for you|No effect on this card|Attacks, heals, Block or buffs only|Class-specific buff|Already .*)$/.test(r)) return '';
    return r; }; }
try { GEM_TYPES.radius.tipExtra = (GEM_TYPES.radius.tipExtra || '') + ' On Pop Idol cards that target a Spotlight hero, the extra hero is another Spotlight hero (next in formation order); Guest Spot lets another ally join the Spotlight.'; } catch(e){}
}
