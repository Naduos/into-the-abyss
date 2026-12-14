/* === Chainweaver Rework (15.12.): Status, Glossar, Klassendaten, Buddy, Entsperr-Schalter (Test) ===
   Klassendaten (Startdeck, Passiv, Rollen) werden nur geschrieben, wenn 'chainweaver' NICHT in SB_LOCKED steht (sb_lock.js bleibt die Sperre).
   window.cwUnlock() entsperrt nur im laufenden Spiel (fuer Tests auf privater Kopie), aendert keine Datei. */
{
const ico = (bg, ring, body, extra = '') => `<svg width="18" height="18" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="20" r="17" fill="${bg}" stroke="${ring}" stroke-width="2.5"/>${body}${extra}</svg>`;
const sv = (s, w) => s.replace(/<svg /, `<svg width="${w}" height="${w}" `);
const heart = (x, y, s, f) => `<path d="M${x} ${y + 7 * s}C${x - 11 * s} ${y - 1 * s} ${x - 7 * s} ${y - 9 * s} ${x} ${y - 3 * s}C${x + 7 * s} ${y - 9 * s} ${x + 11 * s} ${y - 1 * s} ${x} ${y + 7 * s}Z" fill="${f}" stroke="#102018" stroke-width="1.4" stroke-linejoin="round"/>`;
const shield = (f) => `<path d="M20 8L30 11.5V19Q30 27 20 32Q10 27 10 19V11.5Z" fill="${f}" stroke="#0a1a30" stroke-width="1.6" stroke-linejoin="round"/>`;
const ICONS = {
  cwEssenceIcon:sv(CW_ART.kw['Soul Essence'], 18),
  cwPerfectIcon:sv(CW_ART.kw['Perfect Soulbind'], 18),
  cwGuardIcon:ico('#0e1c34', '#6aa8ff', shield('#5a9aff') + heart(20, 19, .8, '#7ae09a') + `<path d="M6 20Q20 12 34 20" stroke="#5ff0e0" stroke-width="1.4" fill="none" opacity=".7"/>`),
  cwRetriIcon:ico('#2a0e14', '#ff6a7a', heart(20, 20, 1, '#5ad07a') + `<path d="M28 9L33 5M30 14L36 13M27 4L28 10" stroke="#ff6a7a" stroke-width="2.2" stroke-linecap="round"/><path d="M13 29L7 35" stroke="#ffd0d6" stroke-width="2" stroke-linecap="round"/>`),
  cwGraceIcon:ico('#0e2a1c', '#5ad07a', heart(20, 22, .95, '#7ae09a') + `<path d="M10 13Q20 4 30 13" stroke="#8ac0ff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M26 9L30 13L25 15" stroke="#8ac0ff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
  cwHeartIcon:ico('#1a0e30', '#b47cff', heart(20, 20, 1.05, '#7ae09a') + `<path d="M8 20Q20 6 32 20" stroke="#5ff0e0" stroke-width="1.6" fill="none" opacity=".8"/><circle cx="20" cy="11" r="2.4" fill="#fff6c0"/>`),
  cwSpindleIcon:ico('#1e0e34', '#b47cff', `<path d="M20 5V35" stroke="#e0d0ff" stroke-width="2.6" stroke-linecap="round"/><path d="M13 14Q20 18 27 14M11 20Q20 26 29 20M13 27Q20 31 27 27" stroke="#5ff0e0" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M30 8A11 11 0 0 1 31 28" stroke="#ffd24a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`),
  cwTautIcon:ico('#10262c', '#5ff0e0', `<path d="M6 28L34 12" stroke="#f4fffd" stroke-width="3.4" stroke-linecap="round"/><path d="M6 28L34 12" stroke="#5ff0e0" stroke-width="1.4" stroke-linecap="round"/><circle cx="7" cy="27.5" r="3.4" fill="#b47cff" stroke="#160a1c" stroke-width="1.2"/><circle cx="33" cy="12.5" r="3.4" fill="#b47cff" stroke="#160a1c" stroke-width="1.2"/><path d="M14 12L16 17L21 18" stroke="#ffd24a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`),
  cwSteadyIcon:ico('#0e1c34', '#6aa8ff', shield('#5a9aff') + `<path d="M12 22H28M14 17H26" stroke="#5ff0e0" stroke-width="2" stroke-linecap="round"/><path d="M20 8V31" stroke="#e8f4ff" stroke-width="1.4" opacity=".6"/>`),
  cwLivingIcon:ico('#0e2a1c', '#5ff0e0', `<path d="M8 28Q14 10 20 14Q26 10 32 28" stroke="#5ff0e0" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M12 28H28" stroke="#b47cff" stroke-width="2.4" stroke-linecap="round"/>` + shield('#5a9aff').replace('<path ', '<path transform="translate(8 8) scale(.6)" ')),
  cwBastIcon:ico('#0e1c34', '#6aa8ff', `<path d="M8 32V16L14 12V32M26 32V12L32 16V32M14 32V20H26V32" fill="#8a9ab8" stroke="#0a1a30" stroke-width="1.4" stroke-linejoin="round"/><path d="M14 24Q20 30 26 24" stroke="#5ff0e0" stroke-width="2" fill="none"/>`),
  cwSurvIcon:ico('#1a0e30', '#b47cff', `<path d="M6 20Q13 8 20 20T34 20" stroke="#5ff0e0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M10 31L30 9" stroke="#ff6a7a" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M13 29Q20 33 27 29" stroke="#ffd24a" stroke-width="2" fill="none" stroke-linecap="round"/>`),
  cwPassiveIcon:sv(CW_ART.passive, 18),
};
Object.assign(SVG, ICONS);
for(const k of ['Soulbind', 'Resonating', 'Soul Essence', 'Soul Mend', 'Perfect Soulbind']) SVG['cwKw_' + k.replace(/ /g, '')] = sv(CW_ART.kw[k], 22);
SVG.linkIcon = SVG.cwKw_Soulbind;
SVG.cwSoulMend = `<svg width="54" height="54" viewBox="0 0 54 54">${CW_ART.mend}</svg>`;
try { ST_FIT.cwEssenceIcon = [0.94, -0.6, 0]; } catch(e){}
/* ---------- Status ---------- */
const P = (n, one, many) => n === 1 ? one : many;
const ST = (k, icon, label, tip, o = {}) => { STATUS[k] = Object.assign({icon, tip}, o); STATUS_LABEL[k] = label; };
ST('cwEssence', 'cwEssenceIcon', 'Soul Essence', n => `Soul Essence ${n}: ${n} Soul Mend${n > 1 ? 's' : ''} ready. Each Soul Mend heals any hero for ${2} HP. Unspent Soul Essence expires at the end of the round.`, {locked:true});
ST('cwPerfect', 'cwPerfectIcon', 'Perfect Soulbind used', () => 'Perfect Soulbind used this round: this Chainweaver cannot choose another one until next round.', {locked:true, flag:true});
ST('cwGuard', 'cwGuardIcon', 'Guardian Network', n => `Guardian Network: each Soul Mend also grants ${n} Block to its target.`);
ST('cwRetri', 'cwRetriIcon', 'Soul Retribution', n => `Soul Retribution: deals damage to the front enemy equal to part of the HP you restore, ${n} damage left this round.`);
ST('cwGrace', 'cwGraceIcon', 'Overflowing Grace', n => `Overflowing Grace: healing you do beyond max HP becomes ${n > 1 ? n + ' times as much ' : ''}Block.`);
ST('cwHeart', 'cwHeartIcon', 'Heart of the Network', n => `Heart of the Network: Soul Mend heals ${n} more HP.`);
ST('cwSpindle', 'cwSpindleIcon', 'Ever-Turning Spindle', n => `Ever-Turning Spindle: gain ${n} Soul Essence at the start of each round.`);
ST('cwTaut', 'cwTautIcon', 'Taut Weave', n => `Taut Weave: Resonating from your Soulbinds is ${n}% stronger.`);
ST('cwSteady', 'cwSteadyIcon', 'Steady Weave', n => `Steady Weave: whenever a Soulbind completes, the hero who played the card gains ${n} Block.`);
ST('cwLiving', 'cwLivingIcon', 'The Living Weave', n => `The Living Weave: whenever a Soulbind completes, ALL heroes gain ${n} Block.`);
ST('cwBast', 'cwBastIcon', 'Bastion of Threads', n => `Bastion of Threads: whenever a Soulbind completes this round, this hero gains ${n} Block.`);
ST('cwSurv', 'cwSurvIcon', 'Unseverable', () => 'Unseverable: the next time this hero would die this round, it survives with 1 HP instead.', {flag:true});
for(const k of ['cwGuard', 'cwRetri', 'cwGrace', 'cwHeart', 'cwSpindle', 'cwTaut', 'cwSteady', 'cwLiving', 'cwSurv']) STATUS[k].locked = true;   // Powers: nicht entfernbar
STATUS_CLS.cwEssence = 'status-f';
/* ---------- Glossar ---------- */
{ const g = GLOSS_STATUS.find(x => x[1] === 'Soulbind (Soulbinder)'); const KW = CW_KW();
  if(g){ g[0] = 'cwKw_Soulbind'; g[2] = KW.Soulbind; } else GLOSS_STATUS.push(['cwKw_Soulbind', 'Soulbind (Soulbinder)', KW.Soulbind]);
  GLOSS_STATUS.push(['cwKw_Resonating', 'Resonating', KW.Resonating], ['cwKw_SoulEssence', 'Soul Essence', KW['Soul Essence']], ['cwKw_SoulMend', 'Soul Mend', KW['Soul Mend']], ['cwKw_PerfectSoulbind', 'Perfect Soulbind', KW['Perfect Soulbind']]);
  Object.assign(KW_TERMS, {'Soulbind (Soulbinder)':['Soulbinds', 'Soulbound', 'Soulbind'], 'Resonating':['Resonating', 'Resonates', 'Resonate'], 'Soul Essence':['Soul Essence'], 'Soul Mend':['Soul Mends', 'Soul Mend'], 'Perfect Soulbind':['Perfect Soulbind']});
  try { KW_SCAN = null; } catch(e){} }
function CW_KW(){ return window.CW_KWTXT; }
/* ---------- Karten-Schluesselwoerter aus dem Text ---------- */
{ const _ck = cardKeywords; cardKeywords = function(c){ const r = _ck.apply(this, arguments);
    try { const d = c && CARDS[c.key]; if(!d) return r; let txt = '';
      if(d.cw) txt = JSON.stringify(d.cw.r.lines); else if(c.key === 'sf_gift_cw_off') txt = 'Resonating Soul Essence'; else if(c.key === 'sf_gift_cw_def') txt = 'Soul Essence';
      if(!txt) return r;
      const want = [];
      if(/Soulbind|Soulbound/.test(txt)) want.push('Soulbind (Soulbinder)');
      if(/Resonat/.test(txt)) want.push('Resonating'); if(/Soul Essence/.test(txt)) want.push('Soul Essence'); if(/Soul Mend/.test(txt)) want.push('Soul Mend'); if(/Perfect Soulbind/.test(txt)) want.push('Perfect Soulbind');
      if(/Weak/.test(txt)) want.push('Weak'); if(/Damage Reduction/.test(txt)) want.push('Damage Reduction');
      for(const n of want){ if(r.some(x => x[1] === n)) continue; const g = GLOSS_STATUS.find(x => x[1] === n); if(g) r.push(g); }
    } catch(e){} return r; }; }
/* ---------- Klassendaten (nur wenn nicht gesperrt) ---------- */
const CW_SPEC = {
  starter:['sb_soullash', 'sb_soullash', 'sb_spiritveil', 'sb_spiritmend', 'cw_tetherlash', 'cw_resonantstrike', 'cw_mendingthread', 'cw_wovenguard', 'cw_pluckthread', 'cw_gatherthreads'],
  tag:'Soul Network',
  desc:'Soulbinds cards of different heroes. Playing one Soulbound card makes its partner Resonate, and playing the Resonating card completes the Soulbind. Each completed Soulbind gives Soul Essence for free Soul Mends.',
  passiveName:'Soul Network',
  passive:'At the start of each round, <span class="kwy">Soulbind</span> 2 pairs of cards in your team\'s hands.<br>Whenever a Soulbind completes, gain 1 <span class="kwy">Soul Essence</span>.<br><span class="sp-mom">Soul Mend:</span> a free action next to your hand, heals any hero for 2 HP.'};
window.cwApplySpec = function(){
  if(SB_LOCKED.includes('chainweaver')) return;
  const sp = SPECS.soulbinder.find(s => s.id === 'chainweaver'); if(!sp) return;
  delete sp.locked; Object.assign(sp, CW_SPEC, {starter:CW_SPEC.starter.slice()});
  SPEC_ROLES.chainweaver = ['heal', 'support']; };
SPEC_PASSIVE_ICON.chainweaver = 'cwPassiveIcon';
delete GIFT_BY_SPEC.chainweaver;                                   // altes Soulforger-Gift 'giftthread' (Chainweaver-Fassung) entfaellt, neue Gifts ueber SF_GIFTS
BUDDY_CLASS.chainweaver = [
  {add:{sbPluckRandom:1}, label:'Kindred Thread: a random Soulbound card in your team\'s hands starts Resonating'},
  {add:{blockAll:4}, label:'Woven Ward: ALL heroes gain 4 Block'}];
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments); const d = c && c.key && CARDS[c.key];
    if(d && d.buddy && d.sbPluckRandom){ s.ax = {...(s.ax || {}), c3:'cwbuddy', sbPR:1}; } return s; }; }
C3H.cwbuddy = {post:async (h, c, s) => { if(!(s.ax && s.ax.sbPR)) return; if(!cwCtxFor(c)) return;
  const L = cwCards().filter(o => o.c.id !== c.id && sbEdgesOf(o.c.id).some(e => e.state === 'open'));
  if(!L.length) return; const o = L[Math.floor(rng() * L.length)]; cwPrimeCard(o.c.id, false); if(!PREVIEW) try { cwFxPick(h, o.c.id); } catch(e){} }};
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){ _dp.apply(this, arguments); if(s.ax && s.ax.c3 === 'cwbuddy') L.push('A random Soulbound card in your team\'s hands starts <b class="crit">Resonating</b>.'); }; }
/* ---------- Entsperren (nur Test) ---------- */
window.cwUnlock = function(){
  const i = SB_LOCKED.indexOf('chainweaver'); if(i >= 0) SB_LOCKED.splice(i, 1);
  for(const st of document.querySelectorAll('style')) if(/\[data-spec="chainweaver"\]/.test(st.textContent)) st.textContent = st.textContent.replace(/#heroSelect \[data-spec="chainweaver"\],?/, '');
  cwApplySpec(); return !!SPECS.soulbinder.find(s => s.id === 'chainweaver' && !s.locked); };
cwApplySpec();
}
