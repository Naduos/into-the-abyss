/* === Runebinder Rework (15.12.): Anzeige – Plaketten an der Karte, Menue "Inscribe", Prime-Status, Glossar, Animationen ===
   Plaketten: zwei feste Plaetze an der Oberkante (links Amplification rund, rechts Modification Raute) mit Aufladungszaehler. Menue: Heldenleiste, Reiter Hand/Draw/Discard, Abbrechen = keine Energie weg.
   Koop: das Menue ist rein lokal (nur der spielende Spieler sieht es), die Aktion traegt die Auswahl (pick) – niemand wartet. */
const rbIcoSvg = (term, px) => { const o = RBD_KW_SVG[term]; if(!o || !o.svg) return ''; return o.svg.replace(/ xmlns='[^']*'/, '').replace('<svg ', `<svg width='${px || 18}' height='${px || 18}' `); };
const RB_ICO = {}; for(const t in RBD_KW_SVG){ RB_ICO[t] = rbIcoSvg(t, 18); }
const RB_TIP = {}; for(const t in RBD_KW_SVG) RB_TIP[t] = RBD_KW_SVG[t].tip;
Object.assign(SVG, {rbImprintIcon:RB_ICO['Imprint'], rbAmpIcon:RB_ICO['Amplification'], rbModIcon:RB_ICO['Modification'], rbChargesIcon:RB_ICO['Charges'], rbEdgeIcon:RB_ICO['Edge'], rbFortifyIcon:RB_ICO['Fortify'], rbMendingIcon:RB_ICO['Mending'],
  rbPrecisionIcon:RB_ICO['Precision'], rbShatterIcon:RB_ICO['Shatter'], rbQuickenIcon:RB_ICO['Quicken'], rbRadiusIcon:RB_ICO['Radius'], rbFlurryIcon:RB_ICO['Flurry'], rbEchoIcon:RB_ICO['Echo'], rbPrimeIcon:RB_ICO['Prime'], rbPassiveIcon:rbIcoSvg('Runic Infusion', 18)});
try { SPEC_PASSIVE_ICON.runebinder = 'rbPassiveIcon'; } catch(e){}
const RB_ICON_OF = {edge:'rbEdgeIcon', fortify:'rbFortifyIcon', mending:'rbMendingIcon', precision:'rbPrecisionIcon', shatter:'rbShatterIcon', quicken:'rbQuickenIcon', radius:'rbRadiusIcon', flurry:'rbFlurryIcon', echo:'rbEchoIcon'};
const RB_EFFECT = {edge:(v) => `+${v} damage (multi-hit Attacks: on every hit, each hit uses 1 charge)`, fortify:(v) => `+${v} Block`, mending:(v) => `+${v} healing`, precision:() => 'the first hit is a Crit', shatter:() => 'applies 1 more Vulnerable', quicken:() => 'costs 1 less', radius:() => 'hits 1 more nearby enemy', flurry:() => 'hits 1 more time', echo:() => 'its effects happen once more'};
/* ---------- Status: Prime und Kraefte ---------- */
STATUS.rbPrime = {icon:'rbPrimeIcon', tip:(n, u) => { const p = u && u.rbPrime; return p ? `Primed ${RBI[p.t].name}: the hero's next fitting card gains ${RBI[p.t].name}${RBI[p.t].v ? ' +' + p.v : ''} with ${p.ch} charge${p.ch > 1 ? 's' : ''} just before it is played.` : 'Primed Imprint'; }};
const rbPw = (k, ico, nm, f) => { STATUS[k] = {icon:ico, tip:(n, u) => f(n, u)}; STATUS_LABEL[k] = nm; try { RADIUS_NO_BUFF.add(k); } catch(e){} };
rbPw('rbGreater', 'rbEdgeIcon', 'Greater Inscription', n => `Greater Inscription: Edge from Runic Infusion deals ${n} more damage.`);
rbPw('rbEndure', 'rbChargesIcon', 'Enduring Glyphs', n => `Enduring Glyphs: Edge, Fortify and Mending applied by the Runebinder gain ${n} charge${n > 1 ? 's' : ''} (max 5).`);
rbPw('rbMaster', 'rbPassiveIcon', 'Master Engraver', n => `Master Engraver: Runic Infusion applies Edge to ${n} more Attack${n > 1 ? 's' : ''}.`);
rbPw('rbPres', 'rbChargesIcon', 'Runic Preservation', n => `Runic Preservation: the first ${n} time${n > 1 ? 's' : ''} each round an Edge, Fortify or Mending is used in the team, it keeps its charge.`);
rbPw('rbConv', 'rbModIcon', 'Runic Convergence', n => `Runic Convergence: the first ${n} Imprint${n > 1 ? 's' : ''} your cards apply each round ${n > 1 ? 'are' : 'is'} also applied to another eligible card in the same hero's hand.`);
rbPw('rbLiving', 'rbImprintIcon', 'Living Script', (n, u) => `Living Script: when an Imprint in the team runs out of charges, a random Imprint (not Echo)${u && u.rbLivV > 0 ? ' with ' + u.rbLivV + ' extra charge' : ''} is applied to another fitting card in that hero's hand. At most ${3 * n} times per round.`);
Object.assign(STATUS_LABEL, {rbPrime:'Primed'});
/* ---------- Glossar (nur, wenn die Subklasse freigeschaltet ist) ---------- */
let RB_GLOSS_DONE = false;
function rbGlossInit(){
  if(RB_GLOSS_DONE) return; RB_GLOSS_DONE = true;
  const oldI = GLOSS_STATUS.findIndex(g => g[1] === 'Imprint (Soulbinder)'); if(oldI >= 0) GLOSS_STATUS.splice(oldI, 1);
  delete KW_TERMS['Imprint (Soulbinder)'];
  for(const t in RBD_KW_SVG){
    const o = RBD_KW_SVG[t], nm = o.label || t, ico = {Imprint:'rbImprintIcon', Amplification:'rbAmpIcon', Modification:'rbModIcon', Charges:'rbChargesIcon', Edge:'rbEdgeIcon', Fortify:'rbFortifyIcon', Mending:'rbMendingIcon', Precision:'rbPrecisionIcon', Shatter:'rbShatterIcon', Quicken:'rbQuickenIcon', Radius:'rbRadiusIcon', Flurry:'rbFlurryIcon', Echo:'rbEchoIcon', Prime:'rbPrimeIcon', 'Runic Infusion':'rbPassiveIcon'}[t];
    if(t === 'Flurry'){ const g = GLOSS_STATUS.find(x => x[1] === 'Flurry'); if(g) g[2] = o.tip; continue; }
    if(GLOSS_STATUS.some(x => x[1] === nm)) continue;
    GLOSS_STATUS.push([ico, nm, o.tip]); KW_TERMS[nm] = []; }
  GLOSS_STATUS.push(['rbEdgeIcon', 'Greater Inscription', 'Buff: Edge from Runic Infusion deals more damage. Stacks.'], ['rbChargesIcon', 'Enduring Glyphs', 'Buff: Edge, Fortify and Mending you apply gain charges. Stacks.'],
    ['rbPassiveIcon', 'Master Engraver', 'Buff: Runic Infusion applies Edge to more Attacks. Stacks.'], ['rbChargesIcon', 'Runic Preservation', 'Buff: the first Edge, Fortify or Mending used each round keeps its charge. Stacks.'],
    ['rbModIcon', 'Runic Convergence', 'Buff: the first Imprint your cards apply each round is also applied to another eligible card in the same hero\'s hand. Stacks.'],
    ['rbImprintIcon', 'Living Script', 'Buff: when an Imprint in the team runs out of charges, a random Imprint (not Echo) is applied to another fitting card in that hero\'s hand. At most 3 times per round. Stacks.']);
  for(const k of ['Greater Inscription', 'Enduring Glyphs', 'Master Engraver', 'Runic Preservation', 'Runic Convergence', 'Living Script']) KW_TERMS[k] = [];
  try { KW_SCAN = null; } catch(e){}
}
if(!SB_LOCKED.includes('runebinder')) rbGlossInit();
{ const _a = rbApplySpec; rbApplySpec = function(){ const r = _a.apply(this, arguments); rbGlossInit(); return r; }; }
/* ---------- CSS ---------- */
{ const st = document.createElement('style'); st.textContent = `
.rbpl{position:absolute;top:-18px;left:0;right:0;height:0;z-index:4;pointer-events:none}
.rbpl i{position:absolute;top:0;width:22px;height:22px;display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:help;font-style:normal;filter:drop-shadow(0 1px 2px #000)}
.rbpl i.a{left:31px}.rbpl i.m{left:54px}
.rbpl i svg{width:22px;height:22px;display:block}
.rbpl i.m svg{border-radius:3px;transform:rotate(0deg)}
.rbpl i b{position:absolute;right:-5px;bottom:-5px;min-width:12px;height:12px;line-height:12px;text-align:center;font:800 9px Inter,sans-serif;color:#fff;background:#140c1e;border:1px solid var(--rc,#b47cff);border-radius:6px;padding:0 2px}
.rbpl i.virt{opacity:.8;filter:drop-shadow(0 0 4px var(--rc))}
.rbpl i.virt::before{content:"";position:absolute;inset:-3px;border:1.5px dashed var(--rc);border-radius:50%}
.rbpl i.m.virt::before{border-radius:5px}
.rbpl i.pop{animation:rbpop .45s ease-out}
@keyframes rbpop{0%{transform:scale(.2);opacity:0}60%{transform:scale(1.3);opacity:1}100%{transform:scale(1)}}
.card.rbimp .cart{box-shadow:inset 0 0 12px rgba(180,124,255,.45)}
.card.rbfit{outline:1.5px dashed var(--rc,#b47cff);outline-offset:1px}
#rbPick{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(8,4,16,.72)}
#rbPick .rp-in{width:min(920px,94%);max-height:92%;display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:12px;background:linear-gradient(#20143a,#150c28);border:2px solid #b47cff;box-shadow:0 0 30px rgba(180,124,255,.4);color:#e8def8;font:600 13px Inter,sans-serif}
#rbPick h3{margin:0;font:800 16px Inter,sans-serif;color:#e0c8ff;display:flex;align-items:center;gap:8px}
#rbPick .rp-sub{color:#b9a8d8;font-weight:600}
#rbPick .rp-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#rbPick .rp-tab,#rbPick .rp-hero{padding:4px 10px;border-radius:8px;background:#2a1a48;border:1.5px solid #4a3470;color:#d8c8f0;cursor:pointer;font:700 12px Inter,sans-serif}
#rbPick .rp-tab.on,#rbPick .rp-hero.on{border-color:#b47cff;background:#43287a;color:#fff}
#rbPick .rp-tab.zero{opacity:.45}
#rbPick .rp-grid{display:flex;gap:8px;flex-wrap:wrap;overflow:auto;min-height:150px;max-height:46vh;padding:10px 6px 4px;align-content:flex-start}
#rbPick .rp-c{position:relative;cursor:pointer}
#rbPick .rp-c.off{opacity:.3;cursor:not-allowed;filter:grayscale(.6)}
#rbPick .rp-c.red{opacity:1;filter:none;cursor:not-allowed}#rbPick .rp-c.red .card{outline:3px solid #ff3a3a;outline-offset:1px;box-shadow:0 0 12px #ff3a3a}#rbPick .rp-c.red .rp-warn{background:#5a1010;color:#ffb0b0;border-color:#ff3a3a}
#rbPick .rp-c.sel .card{outline:3px solid #ffd24a;outline-offset:1px}
#rbPick .rp-no{position:absolute;top:-6px;left:-6px;z-index:6;background:#ffd24a;color:#1a1030;border-radius:50%;width:20px;height:20px;line-height:20px;text-align:center;font:800 12px Inter,sans-serif}
#rbPick .rp-warn{position:absolute;bottom:-4px;left:50%;transform:translateX(-50%);z-index:6;background:#5a2a10;color:#ffd0a0;border:1px solid #ff9a3a;border-radius:6px;padding:0 5px;font:700 9px Inter,sans-serif;white-space:nowrap}
#rbPick .rp-star{position:absolute;top:-6px;right:-4px;z-index:6;color:#ffd24a;font:800 14px Inter,sans-serif;text-shadow:0 0 4px #000}
#rbPick .rp-types .rp-t{display:flex;align-items:center;gap:4px;padding:4px 10px;border-radius:8px;background:#2a1a48;border:1.5px solid #4a3470;color:#e8def8;cursor:pointer;font:700 12px Inter,sans-serif}
#rbPick .rp-types .rp-t.on{border-color:#ffd24a;background:#43287a}
#rbPick .rp-btns{display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:center}#rbPick .rp-btns .rp-sub{flex:1 1 100%;margin:0 0 2px!important;text-align:center}#rbPick .rp-btns .mbtn{flex:0 0 auto!important;width:180px!important;min-width:0}
.sh-rb{display:flex;align-items:center;gap:3px;font:800 11px Inter,sans-serif;color:#e0c8ff;cursor:help}
.sh-rb svg{width:16px;height:16px}
`; document.head.appendChild(st); }
/* ---------- Plaketten ---------- */
const RB_SEEN = new Set();
function rbTip(x, virt){
  const T = RBI[x.t];
  return `${T.name}: ${RB_EFFECT[x.t](x.v)}. ${x.t === 'echo' ? 'Used once' : (virt ? `Primed, ${x.ch} charge${x.ch > 1 ? 's' : ''} left` : `${x.ch} of ${x.cap} charges`)}${x.by != null && S.heroes && S.heroes[x.by] ? ` (by ${S.heroes[x.by].name})` : ''}${x.auto && x.pas ? ' (Runic Infusion)' : ''}`;
}
function rbPlaques(el, c){
  try { const m = rbEff(c); if(!m || !(m.amp || m.mod)) return; el.classList.add('rbimp');
    let h = '';
    for(const sl of ['amp', 'mod']){ const x = m[sl]; if(!x) continue; const virt = !!x.virt, fresh = x.g && !RB_SEEN.has(x.g);
      if(x.g) RB_SEEN.add(x.g);
      h += `<i class="${sl[0]}${virt ? ' virt' : ''}${fresh && !PREVIEW ? ' pop' : ''}" style="--rc:${RBI[x.t].col}" data-tip="${rbTip(x, virt).replace(/"/g, '&quot;')}">${SVG[RB_ICON_OF[x.t]] || ''}<b>${x.t === 'echo' ? '×2' : x.ch}</b></i>`; }
    el.insertAdjacentHTML('beforeend', `<div class="rbpl">${h}</div>`);
  } catch(e){}
}
{ const _mk = makeCard; makeCard = function(c){ const el = _mk.apply(this, arguments); try { if(c && c.id != null && S.heroes) rbPlaques(el, c); } catch(e){} return el; }; }
/* Kartentext: Zeilen fuer Imprints auf beliebigen Karten */
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){
    const r = _dp.apply(this, arguments);
    try { if(c && Array.isArray(L) && (s.rbFirst || s.rbEach || s.rbPrec || s.rbShat || (s.extra && rbHasType(c, 'radius')) || rbHasType(c, 'echo') || rbHasType(c, 'precision'))){
      const add = [], m = rbEff(c) || {}; const a = m.amp, o = m.mod, cls = 'class="up"';
      if(s.rbEach) add.push(`Each hit (up to ${s.rbCap}): <b ${cls}>+${s.rbEach}</b> damage.`);
      if(s.rbFirst && c.permDmg) add.push(`First hit: <b ${cls}>+${s.rbFirst}</b> damage.`);
      if(s.rbPrec) add.push(`First hit is a <b ${cls}>Crit</b>.`);
      if(s.rbShat) add.push(`Apply <b ${cls}>1</b> more Vulnerable.`);
      if(o && o.t === 'radius') add.push(`Hits <b ${cls}>1</b> more nearby enemy.`);
      if(o && o.t === 'echo') add.push(`Plays its effects <b ${cls}>twice</b>.`);
      if(add.length){ let i = L.findIndex(l => /^<span class="cnd/.test(l)); if(i < 0) i = L.length; L.splice(i, 0, ...add); } } } catch(e){ console.error(e); }
    return r; }; }
/* Karten mit Prime-Eignung: gestrichelter Rand (Plakette virtuell) – kommt aus rbEff; Hero-Chip */
{ const _sh = soulHud; soulHud = function(u, el){ const r = _sh.apply(this, arguments);
    try { if(PREVIEW || !el) return r; const box = el.querySelector('.soulhud'); if(!box) return r;
      const n = inCombat() ? (u.hand || []).filter(rbHas).length : 0;
      if(n) box.insertAdjacentHTML('beforeend', `<div class="sh-rb" data-tip="Cards with an Imprint in ${u.name}'s hand: ${n}.">${SVG.rbImprintIcon}<b>${n}</b></div>`); } catch(e){}
    return r; }; }
/* ---------- Animationen ---------- */
function rbFx(c, t, o){
  if(PREVIEW || window.__SIM || typeof AUDIO === 'undefined') return;
  try { AUDIO.sfx('rune'); } catch(e){}
  try { const ow = o && o.hero ? o.hero : c ? rbOwner(c) : null, by = o && o.by != null ? S.heroes[o.by] : null; if(ow && by && ow !== by) soulBeam(by, ow, RBI[t] ? RBI[t].col : '#b47cff'); if(ow && ow.el) retrigger(ow.el, 'shield'); } catch(e){}
}
function rbBeam(h, cards){ if(PREVIEW) return; for(const c of cards){ const ow = rbOwner(c); if(ow && ow !== h) try { soulBeam(h, ow, '#b47cff'); } catch(e){} } }
/* Runic Infusion: Runen-Lichtstrahl faellt auf die Karte, Glyphe setzt sich, Ring um die neue Edge-Plakette (nur transform/opacity, ca. 0,9 s, skaliert mit OPT.speed) */
function rbInfuseOne(c, i){
  const sp = Math.max(1, (typeof OPT !== 'undefined' && OPT.speed) || 1), T = ms => ms / sp, col = (RBI.edge && RBI.edge.col) || '#ff8a4a';
  setTimeout(() => { try {
    const el = [...document.querySelectorAll('#hand .card')].find(e => e._card && e._card.id === c.id); if(!el || !el.isConnected) return;
    const mk = (css, html) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;pointer-events:none;z-index:9;' + css; if(html) d.innerHTML = html; el.appendChild(d); return d; };
    const done = (a, d) => { try { a.finished.then(() => d.remove()).catch(() => d.remove()); } catch(e){ d.remove(); } };
    const beam = mk(`left:50%;top:-70px;width:34px;height:130px;margin-left:-17px;transform-origin:50% 0;background:linear-gradient(180deg,transparent,${col}cc 60%,#fff8 100%);filter:blur(1px);border-radius:50% 50% 6px 6px/20% 20% 6px 6px;opacity:0`);
    done(beam.animate([{opacity:0, transform:'scaleY(.1)'}, {opacity:.9, transform:'scaleY(1)', offset:.35}, {opacity:0, transform:'scaleY(1)'}], {duration:T(620), easing:'ease-out'}), beam);
    const gl = mk('left:50%;top:78px;width:50px;height:50px;margin:-25px 0 0 -25px;opacity:0;filter:drop-shadow(0 0 6px ' + col + ')', (SVG.rbEdgeIcon || '').replace('<svg', '<svg style="width:50px;height:50px"'));
    done(gl.animate([{opacity:0, transform:'translateY(-46px) scale(1.7)'}, {opacity:1, transform:'translateY(0) scale(1)', offset:.5}, {opacity:1, transform:'scale(1.12)', offset:.75}, {opacity:0, transform:'scale(.8)'}], {duration:T(760), delay:T(120), easing:'ease-out', fill:'backwards'}), gl);
    const pl = el.querySelector('.rbpl i.a');
    if(pl){ const ring = document.createElement('span'); ring.style.cssText = `position:absolute;inset:-5px;border-radius:50%;border:2px solid ${col};pointer-events:none;opacity:0;box-shadow:0 0 8px ${col}`; pl.appendChild(ring);
      done(ring.animate([{opacity:0, transform:'scale(.5)'}, {opacity:1, transform:'scale(1.05)', offset:.4}, {opacity:0, transform:'scale(1.9)'}], {duration:T(520), delay:T(440), easing:'ease-out', fill:'backwards'}), ring);
      try { pl.animate([{transform:'scale(1)'}, {transform:'scale(1.35)', offset:.5}, {transform:'scale(1)'}], {duration:T(360), delay:T(440), easing:'ease-out'}); } catch(e){} }
  } catch(e){ console.error(e); } }, T(380) + i * T(140));
}
function rbPassiveFx(h, L){ if(PREVIEW) return; for(const c of L){ const ow = rbOwner(c); if(ow && ow !== h) try { soulBeam(h, ow, '#ff6a4a'); } catch(e){} } try { AUDIO.sfx('rune'); } catch(e){} try { renderHand(); } catch(e){}
  if(window.__SIM) return; L.forEach((c, i) => { try { rbInfuseOne(c, i); } catch(e){} }); }
/* ---------- Menue "Inscribe" ---------- */
function rbOpenMenu(a, h, c, steps, vi, K){
  const total = steps.reduce((t, p) => t + (typeof p.n === 'function' ? p.n(vi) : (p.n || 1)), 0), nOf = i => typeof steps[i].n === 'function' ? steps[i].n(vi) : (steps[i].n || 1);
  const sel = [], stepOf = k => { let o = 0; for(let i = 0; i < steps.length; i++){ o += nOf(i); if(k < o) return i; } return steps.length - 1; };
  let tab = 'hand', hid = null, opt = null;
  const need = steps.length === 1 ? 1 : total;
  const box = document.createElement('div'); box.id = 'rbPick';
  const labels = {edge:'an Attack', shatter:'an Attack', precision:'an Attack', flurry:'an Attack', radius:'an Attack', echo:'an Attack with cost 1 or more', fortify:'a card that grants Block', mending:'a card that heals', quicken:'a card with cost 1 or more', imp:'a card with an Imprint', rewrite:'a card with an Imprint to rewrite', surge:'a card with Edge, Fortify or Mending', any:'a card', eternal:'a deck Attack', dst:'a card to receive it'};
  const stepName = i => steps.length === 2 ? (i === 0 ? 'Source: ' : 'Target: ') : '';
  const cur = () => steps[stepOf(sel.length >= total ? total - 1 : sel.length)];
  const render = () => {
    const stp = stepOf(Math.min(sel.length, total - 1)), step = steps[stp], hs = living();
    if(!hid || !hs.some(u => u.id === hid)){ const best = rbAutoPicks(step, c, 1, sel.map(x => x.id), sel[0])[0]; const o = best ? rbOwner(best) : null; hid = o ? o.id : h.id; if(best){ tab = (o.hand || []).includes(best) ? 'hand' : (o.draw || []).includes(best) ? 'draw' : 'discard'; } }
    const hero = S.heroes[hid], pile = tab === 'hand' ? hero.hand : tab === 'draw' ? hero.draw.slice().sort((x, y) => cardName(x).localeCompare(cardName(y))) : hero.discard;
    const elig = u => ['hand', 'draw', 'discard'].map(p => (u[p] || []).filter(y => y !== c && rbPkOk(step, y, c, sel[0]) && !sel.includes(y)).length);
    const best = rbAutoPicks(step, c, 1, sel.map(x => x.id), sel[0])[0];
    const STK = typeof RBI[step.f] !== 'undefined' ? RBI[step.f] : null;
    box.innerHTML = `<div class="rp-in"><h3>${cardName(c)}<span class="rp-sub">${stepName(stp)}choose ${labels[step.f] || 'a card'}${nOf(stp) > 1 ? ` (up to ${nOf(stp)})` : ''}</span></h3>
      <div class="rp-row">${hs.map(u => { const e = elig(u); return `<button class="rp-hero ${u.id === hid ? 'on' : ''}" data-h="${u.id}">${u.name}${u === h ? ' (you)' : ''}${u.turnDone ? ' – turn ended' : ''} <small>${e.reduce((p, q) => p + q, 0)}</small></button>`; }).join('')}</div>
      <div class="rp-row">${[['hand', 'Hand'], ['draw', 'Draw pile'], ['discard', 'Discard pile']].map(([k, n], i) => `<button class="rp-tab ${tab === k ? 'on' : ''} ${elig(hero)[i] ? '' : 'zero'}" data-t="${k}">${n} (${elig(hero)[i]})</button>`).join('')}</div>
      <div class="rp-grid"></div>
      ${K.typeStep && sel.length ? `<div class="rp-row rp-types">Change it into: ${(() => { const cd = sel[0], m = rbImpOf(cd) || {}, sl = m.amp ? (m.mod && m.mod.t !== 'echo' && opt && RBI[opt].slot === 'mod' ? 'mod' : 'amp') : 'mod'; const alts = (sl === 'amp' ? ['edge', 'fortify', 'mending', 'shatter'] : ['quicken', 'radius', 'flurry']).filter(t => m[sl] && m[sl].t !== t && rbOk(cd, t, {manual:true})); const both = []; for(const s2 of ['amp', 'mod']) if(m[s2] && m[s2].t !== 'echo') for(const t of (s2 === 'amp' ? ['edge', 'fortify', 'mending', 'shatter'] : ['quicken', 'radius', 'flurry'])) if(m[s2].t !== t && rbOk(cd, t, {manual:true})) both.push(t); return both.map(t => `<button class="rp-t ${opt === t ? 'on' : ''}" data-ty="${t}">${SVG[RB_ICON_OF[t]]} ${RBI[t].name}</button>`).join('') || '<i>No other Imprint fits</i>'; })()}</div>` : ''}
      <div class="rp-btns"><span class="rp-sub" style="margin-right:auto">${sel.length}/${need}${K.typeStep ? (opt ? '' : ' – pick the new Imprint') : ''}. Cancel costs no Energy.</span><button class="mbtn" id="rpNo">Cancel</button><button class="mbtn" id="rpOk" ${sel.length >= (steps.length === 1 ? 1 : need) && (!K.typeStep || opt) ? '' : 'disabled'}>Confirm</button></div></div>`;
    const grid = box.querySelector('.rp-grid');
    for(const y of pile){
      if(y === c) continue; const ok = rbPkOk(step, y, c, sel[0]) && !sel.includes(y);
      const w = document.createElement('div'); w.className = 'rp-c' + (ok || sel.includes(y) ? '' : ' off') + (sel.includes(y) ? ' sel' : ''); const ce = makeCard(y); ce.classList.add('mini'); w.appendChild(ce);
      const k = sel.indexOf(y); if(k >= 0) w.insertAdjacentHTML('beforeend', `<div class="rp-no">${k + 1}</div>`);
      if(y === best && ok) w.insertAdjacentHTML('beforeend', '<div class="rp-star" data-tip="Recommended">★</div>');
      if(ok && STK){ const m = rbImpOf(y), x = m && m[STK.slot]; if(x && x.t !== step.f) w.insertAdjacentHTML('beforeend', `<div class="rp-warn">Replaces ${RBI[x.t].name} (${x.ch})</div>`); }
      if(step.f === 'eternal' && !ok && !sel.includes(y) && rbEternalUsed(y) && rbOk(y, 'edge', {manual:true}) && !y.tmp){ w.classList.add('red'); w.insertAdjacentHTML('beforeend', '<div class="rp-warn">Already used this biome</div>'); w.title = 'Once per card per biome'; }
      else if(!ok && !sel.includes(y)) w.title = 'Does not fit';
      w.onclick = ev => { ev.stopPropagation(); const i = sel.indexOf(y); if(i >= 0){ sel.splice(i, 1); opt = null; return render(); }
        if(!ok) return; const st2 = stepOf(sel.length); if(sel.length >= total){ return; }
        const cs = steps[st2]; if(!rbPkOk(cs, y, c, sel[0])) return; sel.push(y); if(K.typeStep) opt = null; render(); };
      grid.appendChild(w); }
    if(!grid.children.length) grid.innerHTML = '<div class="rp-sub" style="padding:20px">No cards here.</div>';
    box.querySelectorAll('.rp-hero').forEach(b => b.onclick = ev => { ev.stopPropagation(); hid = b.dataset.h; const hh = S.heroes[hid]; const e = elig(hh); tab = e[0] ? 'hand' : e[1] ? 'draw' : e[2] ? 'discard' : 'hand'; render(); });
    box.querySelectorAll('.rp-tab').forEach(b => b.onclick = ev => { ev.stopPropagation(); tab = b.dataset.t; render(); });
    box.querySelectorAll('[data-ty]').forEach(b => b.onclick = ev => { ev.stopPropagation(); opt = b.dataset.ty; render(); });
    box.querySelector('#rpNo').onclick = ev => { ev.stopPropagation(); close(); };
    box.querySelector('#rpOk').onclick = ev => { ev.stopPropagation(); if(box.querySelector('#rpOk').disabled) return; box.remove(); dispatch({...a, pick:sel.map(x => x.id), opt:opt || undefined}); };
  };
  const close = () => { box.remove(); try { deselect(); } catch(e){} };
  $('#stage').appendChild(box);
  try { dismissable(box, () => { try { deselect(); } catch(e){} }); } catch(e){}
  box.addEventListener('keydown', () => {});
  addEventListener('keydown', function kk(ev){ if(!box.isConnected){ removeEventListener('keydown', kk); return; } if(/^[1-4]$/.test(ev.key)){ const u = living()[+ev.key - 1]; if(u){ hid = u.id; render(); } } if(ev.key === 'q' || ev.key === 'w' || ev.key === 'e'){ tab = {q:'hand', w:'draw', e:'discard'}[ev.key]; render(); } });
  render();
}
{ const _pd = playDispatch; playDispatch = function(a){
    try { const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card), d = c && CARDS[c.key];
      if(d && d.rb && a.pick === undefined && !window.__SIM && !PREVIEW){ const K = d.rb.K, s = stats(c), vi = s.ax.rbV | 0, steps = K.pk ? K.pk(vi) : [];
        if(steps.length){ const any = steps.every(p => p.f === 'dst' || rbCands(p, c).length); if(any){ rbOpenMenu(a, h, c, steps, vi, K); return; } return _pd.call(this, {...a, pick:[]}); } } } catch(e){ console.error(e); }
    return _pd.apply(this, arguments); }; }
if(!SB_LOCKED.includes('runebinder')) { try { rbGlossInit(); } catch(e){} }
