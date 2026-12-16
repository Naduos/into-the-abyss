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
.rbst{position:absolute;z-index:5;left:12px;top:-12.75px;display:flex;flex-direction:row;align-items:center;gap:2px;padding:0 5px 0 14px;height:23px;box-sizing:border-box;border-radius:0 12px 12px 0;background:linear-gradient(#2e2040,#170d24);border:1.5px solid #12081c;box-shadow:inset 0 0 0 1px #6a4a8a,inset 0 1px 0 1px #8a6aaa55,0 2px 3px #000a;pointer-events:none}
.card.rbimp>.cost,.card.rbprev>.cost{z-index:6}
.card:has(>.cost.m2c) .rbst{left:15px}
.rbsl{position:relative;flex:none;width:19px;height:19px;pointer-events:auto;cursor:help;filter:drop-shadow(0 0 2px color-mix(in srgb,var(--rc) 70%,transparent))}
.rbsl.m{width:21px;height:21px}
.rbsl>i{position:absolute;display:block;box-sizing:border-box}
.rbsl.a>i{border-radius:50%}
.rbsl.m>i{clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
.rbsl .o{inset:0;background:#12081c}
.rbsl .r{inset:1.3px}
.rbsl .k{inset:4px;background:#12081c}
.rbsl .b{inset:5px;background:radial-gradient(circle at 34% 28%,#ffffffcc 0,var(--rc) 40%,color-mix(in srgb,var(--rc) 45%,#000) 100%)}
.rbsl.m .k{inset:4.6px}
.rbsl.m .b{inset:5.8px}
.rbsl .ic{position:absolute;inset:0;width:auto;height:auto;display:flex;align-items:center;justify-content:center;pointer-events:none}
.rbsl .ic svg{width:10px;height:10px;display:block;filter:drop-shadow(0 0 .8px #000) drop-shadow(0 0 .8px #000)}
.rbsl .n{position:absolute;right:-5px;top:-5px;min-width:9px;height:10px;padding:0 1.5px;box-sizing:border-box;border-radius:5px;background:#12081c;border:1px solid var(--rc);font:900 7.5px/8px Inter,sans-serif;color:#fff;text-align:center;font-style:normal;z-index:2}
.rbsl.virt,.rbst.allv{display:none}
.card:hover .rbsl.virt,.card.selected .rbsl.virt,.card.dragging .rbsl.virt{display:block;opacity:.75}
.card:hover .rbst.allv,.card.selected .rbst.allv,.card.dragging .rbst.allv,.rbprev .rbst.allv{display:flex}
.rbsl.pop,.rbst.pop{animation:rbpop .45s ease-out}
.rbst.pop{transform-origin:0 50%}
@keyframes rbpop{0%{transform:scale(.2);opacity:0}60%{transform:scale(1.3);opacity:1}100%{transform:scale(1)}}
.rbn{color:var(--rc)!important;text-shadow:0 0 5px color-mix(in srgb,var(--rc) 70%,transparent);font-weight:900}
.rbln{color:var(--rc);font-weight:800;filter:brightness(1.2)}
.rbln svg{width:11px;height:11px;vertical-align:-1px;margin-right:1px}
.card.rbimp .cart{box-shadow:inset 0 0 12px rgba(180,124,255,.45)}
.card.rbfit{outline:1.5px dashed var(--rc,#b47cff);outline-offset:1px}
#rbPick{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 45%,rgba(20,10,34,.6),rgba(4,2,10,.86));backdrop-filter:blur(2px)}
#rbPick .rp-in{width:min(1120px,95%);max-height:96%;display:flex;flex-direction:column;padding:14px 46px 16px;color:#e9dcc0;font:600 13px Inter,sans-serif}
#rbPick .rp-in>*:not(.tpl-pil){position:relative;z-index:1}
#rbPick .tpl-top{margin:0;gap:18px;min-width:0}
#rbPick .tpl-top>h2{font-size:24px!important;min-width:0;white-space:nowrap}
#rbPick .tpl-top .tpl-hico{width:40px;height:40px;border-radius:50%;filter:drop-shadow(0 2px 0 #0a0614) drop-shadow(0 0 8px rgba(180,124,255,.45))}
#rbPick .rp-kick{font:700 10.5px 'Abyss Serif',Georgia,serif;letter-spacing:2.5px;text-transform:uppercase;color:#b48ae0;text-align:center;margin-top:2px}
#rbPick .rp-ask{text-align:center;color:#d8cfe6;font:600 14px Inter,sans-serif;margin:2px 0 0}
#rbPick .rp-ask b{color:#f3cd78}
#rbPick .tpl-sep{margin:8px 4px 6px}
#rbPick .rp-seg{display:flex;justify-content:center;align-self:center;max-width:100%;border-radius:11px;border:2px solid #3a2f4c;background:#120c1c;box-shadow:0 3px 0 #0a0614;overflow:hidden;flex:none}
#rbPick .rp-seg+.rp-seg{margin-top:8px}
#rbPick .rp-seg button{position:relative;display:flex;align-items:center;gap:8px;min-width:0;margin:0;padding:5px 14px 5px 10px;border:0;border-left:1px solid #2a2236;background:transparent;color:#9a8cb0;cursor:pointer;font:700 13.5px 'Abyss Serif',Georgia,serif;text-align:left;transition:color .15s,background .15s}
#rbPick .rp-seg button:first-child{border-left:0}
#rbPick .rp-seg button:hover{color:#e9dcc0;background:rgba(255,255,255,.03)}
#rbPick .rp-seg button.on{color:#f3cd78;background:linear-gradient(#3a2e4a,#241c30);box-shadow:inset 0 -3px 0 #f3cd78}
#rbPick .rp-seg button.zero{opacity:.5}
#rbPick .rp-hero .rp-av{flex:none;width:30px;height:34px;display:flex;align-items:flex-end;justify-content:center;border-radius:8px;background:radial-gradient(circle at 50% 70%,#3a2a52,#1a1226);border:1.5px solid #0a0614;overflow:hidden}
#rbPick .rp-hero.on .rp-av{border-color:#f3cd78;box-shadow:0 0 8px rgba(243,205,120,.35)}
#rbPick .rp-hero .rp-av svg{width:30px;height:34px;display:block}
#rbPick .rp-nm{display:flex;flex-direction:column;min-width:0;line-height:1.15}
#rbPick .rp-nm b{font:inherit;white-space:nowrap}
#rbPick .rp-nm small{font:600 10.5px Inter,sans-serif;color:#8a7ca2;white-space:nowrap}
#rbPick .rp-hero.on .rp-nm small{color:#c8b48a}
#rbPick .rp-cnt{flex:none;min-width:22px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;font:800 11.5px Inter,sans-serif;color:#1a1030;background:linear-gradient(#ffe08a,#e0a42a);border:1.5px solid #0a0614}
#rbPick .zero .rp-cnt{background:#2a2236;color:#7a6c90}
#rbPick .rp-tab{padding:6px 16px 6px 12px!important}
#rbPick .rp-tab svg{flex:none;width:20px;height:20px}
#rbPick .rp-grid{position:relative;display:flex;flex-wrap:wrap;justify-content:center;gap:24px 14px;overflow-x:hidden;overflow-y:auto;min-height:224px;flex:1 1 auto;margin:6px -8px 0;padding:28px 18px 18px;align-content:flex-start;border-radius:12px;background:linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.12));box-shadow:inset 0 0 0 1px rgba(176,106,255,.14),inset 0 8px 18px rgba(0,0,0,.35);scrollbar-width:thin;scrollbar-color:#5a4a70 transparent}
#rbPick .rp-c{position:relative;cursor:pointer;flex:none;zoom:var(--rpz,1);transition:transform .14s}
#rbPick .rp-c .card{position:relative;margin:0;left:auto;top:auto;transition:transform .14s,box-shadow .14s,filter .14s}
#rbPick .rp-c:hover{z-index:5}
#rbPick .rp-c:not(.off):not(.red) .card:hover,#rbPick .rp-c.sel .card:hover{transform:translateY(-6px) scale(1.16);box-shadow:0 0 0 3px #f3cd78,0 14px 26px rgba(0,0,0,.7);z-index:5}
#rbPick .rp-c.off .card{filter:grayscale(.75) brightness(.45);cursor:not-allowed}
#rbPick .rp-c.off .card:hover{transform:none;box-shadow:none}
#rbPick .rp-c.red{cursor:not-allowed}
#rbPick .rp-c.red .card{filter:grayscale(.35) brightness(.5);box-shadow:0 0 0 3px #ff3a3a,0 0 16px rgba(255,58,58,.7);transform:none}
#rbPick .rp-c.sel .card{transform:translateY(-6px);box-shadow:0 0 0 3px #ffd24a,0 0 22px rgba(255,210,74,.75)}
#rbPick .rp-no{position:absolute;top:-10px;right:-10px;z-index:7;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 40% 35%,#ffe9a0,#e0a42a);border:2px solid #0a0614;color:#2a1606;font:800 13px Inter,sans-serif;box-shadow:0 2px 0 #0a0614,0 0 10px rgba(255,210,74,.6);pointer-events:none}
#rbPick .rp-star{position:absolute;top:-10px;right:-10px;z-index:6;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#241a34;border:2px solid #f3cd78;box-shadow:0 2px 0 #0a0614;cursor:help}
#rbPick .rp-star svg{width:15px;height:15px}
#rbPick .rp-warn{position:absolute;left:6px;right:6px;bottom:30px;z-index:6;padding:3px 4px;border-radius:6px;text-align:center;font:800 10.5px/1.15 Inter,sans-serif;color:#ffe2b8;background:linear-gradient(#6a3a12,#3e1e08);border:1.5px solid #ff9a3a;box-shadow:0 2px 0 #0a0614;pointer-events:none}
#rbPick .rp-ban{position:absolute;left:-4px;right:-4px;top:50%;z-index:6;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;gap:5px;padding:6px 6px;text-align:center;font:800 11.5px/1.15 Inter,sans-serif;color:#ffe0dc;background:linear-gradient(#8a1a1a,#4a0a0e);border:2px solid #0a0614;box-shadow:0 0 0 1px #ff5a5a inset,0 3px 0 #0a0614,0 0 14px rgba(255,58,58,.45);pointer-events:none}
#rbPick .rp-ban svg{flex:none;width:16px;height:16px}
#rbPick .rp-ban::before,#rbPick .rp-ban::after{content:"";position:absolute;bottom:-7px;border:3px solid transparent;border-top-color:#2a0408}
#rbPick .rp-ban::before{left:0;border-right-color:#2a0408}#rbPick .rp-ban::after{right:0;border-left-color:#2a0408}
#rbPick .rp-empty{align-self:center;margin:auto;padding:30px;color:#8a7ca2;font:italic 600 14px Inter,sans-serif}
#rbPick .rp-types{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;margin-top:8px;color:#d8cfe6}
#rbPick .rp-types .rp-t{display:flex;align-items:center;gap:5px;padding:4px 12px 4px 8px;border-radius:9px;background:#1a1226;border:2px solid #3a2f4c;color:#e9dcc0;cursor:pointer;font:700 12.5px 'Abyss Serif',Georgia,serif;box-shadow:0 2px 0 #0a0614}
#rbPick .rp-types .rp-t svg{width:18px;height:18px}
#rbPick .rp-types .rp-t.on{border-color:#f3cd78;background:linear-gradient(#3a2e4a,#241c30);color:#f3cd78}
#rbPick .rp-foot{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:10px;flex:none}
#rbPick .rp-hint{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;color:#9a8cb0;font:600 12.5px Inter,sans-serif;text-align:center}
#rbPick .rp-pips{display:inline-flex;gap:4px;align-items:center}
#rbPick .rp-pips i{width:10px;height:10px;transform:rotate(45deg);border:1.5px solid #0a0614;background:#2a2236;box-shadow:0 0 0 1px #5a4a70}
#rbPick .rp-pips i.on{background:#f3cd78;box-shadow:0 0 0 1px #f3cd78,0 0 6px rgba(243,205,120,.6)}
#rbPick .rp-hint b{color:#e9dcc0}
#rbPick .rp-btns{display:flex;gap:14px;justify-content:center}
#rbPick .rp-btns .mbtn{width:170px;min-width:0;margin:0}
#rbPick .rp-btns .mbtn:disabled{opacity:.45;filter:grayscale(.6);cursor:not-allowed}
.sh-rb{display:flex;align-items:center;gap:3px;font:800 11px Inter,sans-serif;color:#e0c8ff;cursor:help}
.sh-rb svg{width:16px;height:16px}
`; document.head.appendChild(st); }
/* ---------- Plaketten ---------- */
const RB_SEEN = new Set();
function rbTip(x, virt){
  const T = RBI[x.t];
  return `${T.slot === 'amp' ? 'Amplification' : 'Modification'}: ${T.name} ${RB_EFFECT[x.t](x.v)}. ${x.t === 'echo' ? 'Used once' : (virt ? `Primed, ${x.ch} charge${x.ch > 1 ? 's' : ''} left` : `${x.ch} of ${x.cap} charges`)}${x.by != null && S.heroes && S.heroes[x.by] ? ` (by ${S.heroes[x.by].name})` : ''}${x.auto && x.pas ? ' (Runic Infusion)' : ''}`;
}
/* 16.12. (v2, Variante D): Siegel in einer lila Kapsel oben rechts neben der Kosten-Kugel, Mitte auf der oberen Randlinie, vor Resonating-/Chainweaver-Rahmen (Kapsel z 5, Kugel z 6).
   Amplification rund, Modification Raute. Ladungen = Ring-Segmente (voll in Runenfarbe, verbraucht grau); ab 5 Ladungen durchgehender Ring als Anteil + kleine Zahl, Echo "×2". */
const RB_GREY = '#6b6378', RB_SEP = '#12081c';
function rbSegs(col, ch, cap){
  const gap = cap >= 5 ? 0 : cap > 3 ? 20 : cap > 1 ? 24 : 0, d = 360 / cap, st = [];
  for(let i = 0; i < cap; i++){ const c = i < ch ? col : RB_GREY, a = i * d, b = (i + 1) * d;
    st.push(`${RB_SEP} ${a}deg ${a + gap / 2}deg`, `${c} ${a + gap / 2}deg ${b - gap / 2}deg`, `${RB_SEP} ${b - gap / 2}deg ${b}deg`); }
  return `conic-gradient(from 0deg,${st.join(',')})`;
}
function rbSealHTML(m, o){
  o = o || {}; const fr = s => { const x = m[s]; return !!(x && x.g && !RB_SEEN.has(x.g) && !o.mini && !PREVIEW); }; const all = ['amp', 'mod'].filter(s => m[s]), capPop = all.length && all.every(fr); let h = '', n = 0, nv = 0;
  for(const sl of ['amp', 'mod']){ const x = m[sl]; if(!x) continue; const virt = !!x.virt, col = RBI[x.t].col, fresh = x.g && !RB_SEEN.has(x.g) && !o.mini;
    if(x.g && !o.mini) RB_SEEN.add(x.g); n++; if(virt) nv++;
    const cap = Math.max(x.cap || x.ch, x.ch, 1), ch = x.t === 'echo' ? 1 : x.ch;
    const badge = x.t === 'echo' ? '<b class="n">×2</b>' : cap >= 5 ? `<b class="n">${ch}</b>` : '';
    h += `<div class="rbsl ${sl[0]}${virt ? ' virt' : ''}${fresh && !PREVIEW && !capPop ? ' pop' : ''}" style="--rc:${col}" data-sl="${sl}" data-t="${x.t}" data-tip="${(o.tip || rbTip)(x, virt).replace(/"/g, '&quot;')}"><i class="o"></i><i class="r" style="background:${rbSegs(col, ch, cap)}"></i><i class="k"></i><i class="b"></i><i class="ic">${SVG[RB_ICON_OF[x.t]] || ''}</i>${badge}</div>`; }
  if(!n) return '';
  return `<div class="rbst${nv === n ? ' allv' : ''}${capPop ? ' pop' : ''}">${h}</div>`;
}
function rbPlaques(el, c){
  try { const m = rbEff(c); if(!m || !(m.amp || m.mod)) return; const h = rbSealHTML(m); if(!h) return; el.classList.add('rbimp'); el.insertAdjacentHTML('beforeend', h);
  } catch(e){}
}
{ const _mk = makeCard; makeCard = function(c){ const el = _mk.apply(this, arguments); try { if(c && c.id != null && S.heroes) rbPlaques(el, c); } catch(e){} return el; }; }
/* Kartentext: Zeilen fuer Imprints auf beliebigen Karten */
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){
    const r = _dp.apply(this, arguments);
    try { if(c && Array.isArray(L) && (s.rbFirst || s.rbEach || s.rbPrec || s.rbShat || (s.extra && rbHasType(c, 'radius')) || rbHasType(c, 'echo') || rbHasType(c, 'precision') || rbHasType(c, 'flurry'))){
      const add = [], m = rbEff(c) || {}; const a = m.amp, o = m.mod, cls = 'class="up"';
      const R = (t, html) => `<span class="rbln" style="--rc:${RBI[t].col}">${SVG[RB_ICON_OF[t]] || ''}${html}</span>`, N = (t, v) => `<b class="rbn" style="--rc:${RBI[t].col}">${v}</b>`;   // 16.12.: Zeilen und Zahlen in der Runenfarbe
      if(s.rbEach) add.push(R('edge', `Each hit (up to ${s.rbCap}): ${N('edge', '+' + s.rbEach)} damage.`));
      if(s.rbFirst && c.permDmg) add.push(`First hit: <b ${cls}>+${s.rbFirst}</b> damage.`);
      if(s.rbPrec) add.push(R('precision', `First hit is a <b>Crit</b>.`));
      if(s.rbShat) add.push(R('shatter', `Apply ${N('shatter', 1)} more Vulnerable.`));
      if(o && o.t === 'radius') add.push(R('radius', `Hits ${N('radius', 1)} more nearby enemy.`));
      if(o && o.t === 'flurry') add.push(R('flurry', `Hits ${N('flurry', 1)} more time.`));
      if(o && o.t === 'echo') add.push(R('echo', `Plays its effects <b>twice</b>.`));
      if(add.length){ let i = L.findIndex(l => /^<span class="cnd/.test(l)); if(i < 0) i = L.length; L.splice(i, 0, ...add); } } } catch(e){ console.error(e); }
    return r; }; }
/* Zahl, die Edge/Fortify/Mending veraendert hat (in der Kartenzahl eingerechnet), in der Runenfarbe statt Edelstein-Gelb/Upgrade-Gruen */
{ const _cd2 = cardDesc; cardDesc = function(c){ const o = _cd2.apply(this, arguments);
    try { if(!c || c.id == null || !S.heroes || RB_SKIP) return o; const m = rbEff(c), a = m && m.amp; if(!a || !RB_NUM.has(a.t)) return o;
      const st = stats(c); if(a.t === 'edge' && st.rbEach) return o;
      const w = {edge:/(Deal )<b(?: class="[^"]*")?>(\d+)<\/b>/, fortify:/((?:Grant|Gain) )<b(?: class="[^"]*")?>(\d+)<\/b>/, mending:/(Heal )<b(?: class="[^"]*")?>(\d+)<\/b>/}[a.t];
      return o.replace(w, (q, p, n) => `${p}<b class="rbn" style="--rc:${RBI[a.t].col}">${n}</b>`); } catch(e){ return o; } }; }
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
  try { const ow = o && o.hero ? o.hero : c ? rbOwner(c) : null; if(ow && ow.el) retrigger(ow.el, 'shield'); } catch(e){}
  try { if(typeof rbFly === 'function') rbFly(c, t, o || {}); } catch(e){ console.error(e); }   // 16.12.: Lichtfunke in Runenfarbe vom Runebinder zur Karte bzw. zum Helden (rune_fly.js)
}
function rbBeam(h, cards){ /* 16.12.: ersetzt durch den Funkenflug aus rbFx (rune_fly.js) */ }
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
    const pl = el.querySelector('.rbsl.a');
    if(pl){ const ring = document.createElement('span'); ring.style.cssText = `position:absolute;inset:-4px;border-radius:50%;z-index:3;border:2px solid ${col};pointer-events:none;opacity:0;box-shadow:0 0 8px ${col}`; pl.appendChild(ring);
      done(ring.animate([{opacity:0, transform:'scale(.5)'}, {opacity:1, transform:'scale(1.05)', offset:.4}, {opacity:0, transform:'scale(1.9)'}], {duration:T(520), delay:T(440), easing:'ease-out', fill:'backwards'}), ring);
      try { pl.animate([{transform:'scale(1)'}, {transform:'scale(1.35)', offset:.5}, {transform:'scale(1)'}], {duration:T(360), delay:T(440), easing:'ease-out'}); } catch(e){} }
  } catch(e){ console.error(e); } }, T(380) + i * T(140));
}
function rbPassiveFx(h, L){ if(PREVIEW) return; try { AUDIO.sfx('rune'); } catch(e){} try { renderHand(); } catch(e){}
  if(window.__SIM) return; L.forEach((c, i) => { try { rbInfuseOne(c, i); } catch(e){} }); }
/* ---------- Menue "Inscribe" ---------- */
const RP_O = 'stroke="#0a0614" stroke-width="1.5" stroke-linejoin="round"';
const RP_PILE = {
  hand:`<svg viewBox="0 0 24 24"><rect x="3" y="6" width="9" height="13" rx="1.6" transform="rotate(-14 7.5 12.5)" fill="#7a5ab0" ${RP_O}/><rect x="7.5" y="4.5" width="9" height="13" rx="1.6" fill="#9a7ad0" ${RP_O}/><rect x="12" y="6" width="9" height="13" rx="1.6" transform="rotate(14 16.5 12.5)" fill="#c8a8f0" ${RP_O}/></svg>`,
  draw:`<svg viewBox="0 0 24 24"><rect x="6" y="8" width="12" height="13" rx="1.6" fill="#3a5a9a" ${RP_O}/><rect x="6" y="5.5" width="12" height="13" rx="1.6" fill="#4a7ad0" ${RP_O}/><rect x="6" y="3" width="12" height="13" rx="1.6" fill="#6a9ae8" ${RP_O}/><path d="M12 6.5v6M9.5 10l2.5 2.5 2.5-2.5" fill="none" stroke="#0a0614" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  discard:`<svg viewBox="0 0 24 24"><rect x="4" y="8" width="12" height="13" rx="1.6" transform="rotate(-10 10 14.5)" fill="#6a3a3a" ${RP_O}/><rect x="8" y="5" width="12" height="13" rx="1.6" transform="rotate(12 14 11.5)" fill="#b05a4a" ${RP_O}/><path d="M11.5 9.5l5 4M16.5 9.5l-5 4" stroke="#0a0614" stroke-width="1.6" stroke-linecap="round" transform="rotate(12 14 11.5)"/></svg>`};
const RP_STAR = `<svg viewBox="0 0 24 24"><path d="M12 2.8l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.7l-5.6 3.1 1.3-6.2L3 9.3l6.3-.7z" fill="#f3cd78" ${RP_O}/></svg>`;
const RP_CHECK = `<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#2a1606" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const RP_LOCK = `<svg viewBox="0 0 24 24"><path d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5" fill="none" stroke="#0a0614" stroke-width="4"/><path d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5" fill="none" stroke="#e0c0c0" stroke-width="2"/><rect x="5" y="10" width="14" height="11" rx="2" fill="#ffb0a0" ${RP_O}/><circle cx="12" cy="15" r="1.7" fill="#5a1010"/></svg>`;
const RP_ART = c => { try { const a = CARD_ART[c.key] || ''; return a ? svgUid(`<svg viewBox="0 0 54 54" width="40" height="40">${a}</svg>`) : ''; } catch(e){ return ''; } };
function rbOpenMenu(a, h, c, steps, vi, K){
  const total = steps.reduce((t, p) => t + (typeof p.n === 'function' ? p.n(vi) : (p.n || 1)), 0), nOf = i => typeof steps[i].n === 'function' ? steps[i].n(vi) : (steps[i].n || 1);
  const sel = [], stepOf = k => { let o = 0; for(let i = 0; i < steps.length; i++){ o += nOf(i); if(k < o) return i; } return steps.length - 1; };
  let tab = 'hand', hid = null, opt = null;
  const need = steps.length === 1 ? 1 : total;
  const box = document.createElement('div'); box.id = 'rbPick';
  const labels = {shiftsrc:'a card with Imprints in a discard pile', shiftdst:'a fitting card in that hero\'s hand', edge:'an Attack', shatter:'an Attack', precision:'an Attack', flurry:'an Attack', radius:'an Attack', echo:'an Attack with cost 1 or more', fortify:'a card that grants Block', mending:'a card that heals', quicken:'a card with cost 1 or more', imp:'a card with an Imprint', rewrite:'a card with an Imprint to rewrite', surge:'a card with Edge, Fortify or Mending', any:'a card', eternal:'a deck Attack', dst:'a card to receive it'};
  const stepName = i => steps.length === 2 ? (i === 0 ? 'Source: ' : 'Target: ') : '';
  const cur = () => steps[stepOf(sel.length >= total ? total - 1 : sel.length)];
  let gridTop = 0;
  const render = () => {
    { const g0 = box.querySelector('.rp-grid'); gridTop = g0 && g0.dataset.k === hid + tab ? g0.scrollTop : 0; }
    const stp = stepOf(Math.min(sel.length, total - 1)), step = steps[stp], hs = living();
    if(!hid || !hs.some(u => u.id === hid)){ const best = rbAutoPicks(step, c, 1, sel.map(x => x.id), sel[0])[0]; const o = best ? rbOwner(best) : null; hid = o ? o.id : h.id; if(best){ tab = (o.hand || []).includes(best) ? 'hand' : (o.draw || []).includes(best) ? 'draw' : 'discard'; } }
    const hero = S.heroes[hid], pile = tab === 'hand' ? hero.hand : tab === 'draw' ? hero.draw.slice().sort((x, y) => cardName(x).localeCompare(cardName(y))) : hero.discard;
    const elig = u => ['hand', 'draw', 'discard'].map(p => (u[p] || []).filter(y => y !== c && rbPkOk(step, y, c, sel[0]) && !sel.includes(y)).length);
    const best = rbAutoPicks(step, c, 1, sel.map(x => x.id), sel[0])[0];
    const STK = typeof RBI[step.f] !== 'undefined' ? RBI[step.f] : null;
    const need2 = steps.length === 1 ? 1 : need, maxSel = steps.length === 1 ? nOf(0) : total, okOn = sel.length >= need2 && (!K.typeStep || opt);
    const kick = steps.length === 2 ? `Step ${stp + 1} of 2, ${stp === 0 ? 'the source' : 'the target'}` : 'Runebinder Inscription';
    const ask = `Choose <b>${labels[step.f] || 'a card'}</b>${nOf(stp) > 1 ? ` (up to ${nOf(stp)})` : ''}${step.f === 'eternal' ? ' from any hero\'s deck' : ''}.`;
    const av = u => { try { return svgUid(u.spec && SPEC_ART[u.spec] ? SPEC_ART[u.spec] : SVG[clsOf(u.id)]).replace(/width="\d+" height="\d+"/, 'width="30" height="34"'); } catch(e){ return ''; } };
    const heroSub = u => [u === h ? 'You' : '', u.turnDone ? 'Turn ended' : ''].filter(Boolean).join(', ');
    const pilesE = elig(hero);
    const hint = `${maxSel > 1 ? `<span class="rp-pips">${Array.from({length:maxSel}, (_, i) => `<i class="${i < sel.length ? 'on' : ''}"></i>`).join('')}</span>` : ''}<span><b>${sel.length} of ${maxSel}</b> chosen.${K.typeStep && sel.length && !opt ? ' Now pick the new Imprint.' : ''} Cancel costs no Energy.</span>`;
    box.innerHTML = `<div class="rp-in"><div class="rp-kick">${kick}</div>
      <div class="tpl-top"><i class="tpl-torch">${typeof tplFlame === 'function' ? tplFlame() : ''}</i><h2><span class="tpl-hico">${RP_ART(c)}</span><span class="rp-title">${cardName(c)}</span></h2><i class="tpl-torch r">${typeof tplFlame === 'function' ? tplFlame() : ''}</i></div>
      <div class="rp-ask">${ask}</div>
      ${typeof tplRunes === 'function' ? tplRunes() : ''}
      <div class="rp-seg rp-heroes">${hs.map(u => { const n = elig(u).reduce((p, q) => p + q, 0), sub = heroSub(u); return `<button class="rp-hero ${u.id === hid ? 'on' : ''} ${n ? '' : 'zero'}" data-h="${u.id}" title="${u.name}"><span class="rp-av">${av(u)}</span><span class="rp-nm"><b>${u.name}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="rp-cnt">${n}</span></button>`; }).join('')}</div>
      <div class="rp-seg rp-piles">${[['hand', 'Hand'], ['draw', 'Draw pile'], ['discard', 'Discard pile']].map(([k, n], i) => `<button class="rp-tab ${tab === k ? 'on' : ''} ${pilesE[i] ? '' : 'zero'}" data-t="${k}">${RP_PILE[k]}<span class="rp-nm"><b>${n}</b></span><span class="rp-cnt">${pilesE[i]}</span></button>`).join('')}</div>
      <div class="rp-grid"></div>
      ${K.typeStep && sel.length ? `<div class="rp-types">Change it into: ${(() => { const cd = sel[0], m = rbImpOf(cd) || {}; const both = []; for(const s2 of ['amp', 'mod']) if(m[s2] && m[s2].t !== 'echo') for(const t of (s2 === 'amp' ? ['edge', 'fortify', 'mending', 'shatter'] : ['quicken', 'radius', 'flurry'])) if(m[s2].t !== t && rbOk(cd, t, {manual:true})) both.push(t); return both.map(t => `<button class="rp-t ${opt === t ? 'on' : ''}" data-ty="${t}">${SVG[RB_ICON_OF[t]]} ${RBI[t].name}</button>`).join('') || '<i>No other Imprint fits</i>'; })()}</div>` : ''}
      <div class="rp-foot"><div class="rp-hint">${hint}</div><div class="rp-btns"><button class="mbtn b-sec" id="rpNo">Cancel</button><button class="mbtn b-pri" id="rpOk" ${okOn ? '' : 'disabled'}>Confirm</button></div></div></div>`;
    const inn = box.firstElementChild; try { if(typeof tplDecorate === 'function') tplDecorate(inn); else inn.classList.add('tpl'); } catch(e){ inn.classList.add('tpl'); }
    inn.style.setProperty('--rpz', innerHeight < 800 ? .9 : innerHeight < 1000 ? .94 : 1);
    const grid = box.querySelector('.rp-grid');
    for(const y of pile){
      if(y === c) continue; const ok = rbPkOk(step, y, c, sel[0]) && !sel.includes(y);
      const w = document.createElement('div'); w.className = 'rp-c' + (ok || sel.includes(y) ? '' : ' off') + (sel.includes(y) ? ' sel' : ''); const ce = makeCard(y); w.appendChild(ce);
      const k = sel.indexOf(y); if(k >= 0) w.insertAdjacentHTML('beforeend', `<div class="rp-no">${maxSel > 1 ? k + 1 : RP_CHECK}</div>`);
      else if(y === best && ok) w.insertAdjacentHTML('beforeend', `<div class="rp-star" data-tip="Recommended">${RP_STAR}</div>`);
      if(ok && STK){ const m = rbImpOf(y), x = m && m[STK.slot]; if(x && x.t !== step.f) w.insertAdjacentHTML('beforeend', `<div class="rp-warn">Replaces ${RBI[x.t].name} (${x.ch})</div>`); }
      if(step.f === 'eternal' && !ok && !sel.includes(y) && rbEternalUsed(y) && rbOk(y, 'edge', {manual:true}) && !y.tmp){ w.classList.remove('off'); w.classList.add('red'); w.insertAdjacentHTML('beforeend', `<div class="rp-ban">${RP_LOCK}<span>Already used<br>this biome</span></div>`); w.dataset.tip = 'Eternal Inscription works once per card in each biome.'; }
      else if(!ok && !sel.includes(y)) w.title = 'Does not fit';
      w.onclick = ev => { ev.stopPropagation(); const i = sel.indexOf(y); if(i >= 0){ sel.splice(i, 1); opt = null; try { AUDIO.sfx('click'); } catch(e){} return render(); }
        if(!ok) return; if(sel.length >= total){ if(maxSel === 1 && steps.length === 1){ sel.length = 0; } else return; } const st2 = stepOf(sel.length);
        const cs = steps[st2]; if(!rbPkOk(cs, y, c, sel[0])) return; sel.push(y); if(cs.f === 'shiftsrc'){ const ow = rbOwner(y); if(ow){ hid = ow.id; tab = 'hand'; } } if(K.typeStep) opt = null; try { AUDIO.sfx('click'); } catch(e){} render(); };
      grid.appendChild(w); }
    if(!grid.children.length) grid.innerHTML = `<div class="rp-empty">${pile.length ? 'No fitting cards here.' : 'This pile is empty.'}</div>`;
    grid.dataset.k = hid + tab; grid.scrollTop = gridTop;
    /* lange Namen: Schrift verkleinern statt abschneiden */
    box.querySelectorAll('.rp-nm b, .rp-title').forEach(el => { let f = parseFloat(getComputedStyle(el).fontSize), n = 0; while(el.scrollWidth > el.clientWidth + 1 && f > 10 && n++ < 12){ f -= 1; el.style.fontSize = f + 'px'; } if(el.scrollWidth > el.clientWidth + 1){ el.style.whiteSpace = 'normal'; } });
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
        if(steps.length){ const any = steps.every(p => p.f === 'dst' || p.f === 'shiftdst' || rbCands(p, c).length); if(any){ rbOpenMenu(a, h, c, steps, vi, K); return; } return _pd.call(this, {...a, pick:[]}); } } } catch(e){ console.error(e); }
    return _pd.apply(this, arguments); }; }
if(!SB_LOCKED.includes('runebinder')) { try { rbGlossInit(); } catch(e){} }
