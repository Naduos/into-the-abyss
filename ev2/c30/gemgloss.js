/* ===== Gem-Glossar neu aufgebaut (09.12.) =====
   Reiter "Gems" im Glossar: Raster mit kompakten, einheitlichen Eintraegen statt Textwand.
   Aufbau: Leiste (Filter All/General/Class + Wertelegende), "General gems" nach Thema, "Class gems" je Subklasse (Ueberschrift mit Symbol),
   unten einklappbar "How gems work" (ersetzt den frueheren langen Einleitungs-Absatz).
   Eintrag: Symbol, Name, Mindest-Stufe als Marke, Wirkung (Stufenwerte als "2/3/4/5/6" in Raritaetsfarben, wenn sich die Texte nur in Zahlen unterscheiden,
   sonst eine Zeile je Stufe), Einschraenkungen als Marken, Prismatic-Deckeffekt als eigene Zeile (PD aus prismdeck.js).
   Neue Gems erscheinen automatisch: allgemeine = GEM_ORDER (Thema laut GG_THEMES, sonst "More"), Klassen-Gems = SPEC_GEMS / GEM_TYPES[t].spec.
   Wird spaet eingehaengt (nach gemnames.js), damit alle GEM_TYPES geladen sind; faellt bei einem Fehler auf die alte Darstellung zurueck. Suche und Reiter des Glossars bleiben. */
let GGFILTER = 'all';
/* Prismatic bleibt Ueberraschung: Werte der Stufe 6 und Deckeffekt stehen als ??? da, bis ein Prismatic-Gem dieses Typs einmal im eigenen Besitz war
   (Beutel oder Deck eines eigenen Helden, auch aus altem Spielstand). Persistent: localStorage abyssPrismSeen (Liste von Gem-Keys). */
const GGSEEN = new Set(); try { (JSON.parse(localStorage.getItem('abyssPrismSeen') || '[]') || []).forEach(k => GGSEEN.add(k)); } catch(e){}
function ggScan(){
  try {
    if(typeof S === 'undefined' || !S || !S.heroes) return;
    let add = false;
    const chk = g => { if(g && !g.rune && g.tier >= 6 && g.type && !GGSEEN.has(g.type)){ GGSEEN.add(g.type); add = true; } };
    for(const id in S.heroes){ const h = S.heroes[id]; if(!h) continue; try { if(typeof mine === 'function' && !mine(id)) continue; } catch(e){}
      (h.gems || []).forEach(chk);
      for(const l of [h.deck, h.hand, h.draw, h.discard, h.exhaust]) (l || []).forEach(c => c && (c.gems || []).forEach(chk)); }
    if(add) localStorage.setItem('abyssPrismSeen', JSON.stringify([...GGSEEN]));
  } catch(e){}
}
setInterval(ggScan, 1500);
const GG_THEMES = [
  ['Damage and value', ['damage', 'lightning', 'radius', 'cuts']],
  ['Debuffs', ['poison', 'burn', 'ice']],
  ['Status stacks and hits', ['bolstergem', 'malicegem', 'resonancegem', 'flurrygem']],
  ['Defense and healing', ['protection', 'bulwarkgem', 'wardinggem', 'secondwindgem', 'stoneskingem', 'vampire']],
  ['Risk and timing', ['bloodpactgem', 'gamblegem', 'openergem', 'finalegem']],
  ['Cards and energy', ['knowledge', 'energy', 'infinite', 'haste', 'retaingem', 'foilgem', 'overturegem', 'echogem']],
];
const ggRar = x => (typeof RARITY !== 'undefined') ? (RARITY[x <= 5 ? RARITY_ORDER[x - 1] : 'prismatic'] || RARITY.prismatic || {name: '?', color: '#ccc'}) : {name: '?', color: '#ccc'};
const ggTierCol = x => x >= 6 ? '#e6d4ff' : ggRar(x).color;
const ggNum = /\d+(?:[.,]\d+)?(?:–\d+)?/g;
const ggPlain = h => h.replace(/<[^>]+>/g, '');
function ggEffect(T, tiers, hide){
  const has6 = tiers.includes(6); if(hide && has6) tiers = tiers.filter(x => x < 6); else hide = false;
  // liefert {html, chips[]}: gemeinsame Zahlen-Vorlage ueber alle Stufen oder eine Zeile je Stufe
  const chips = [];
  let txt = tiers.map(x => { let s = T.fx(x); if(typeof s !== 'string') s = String(s || ''); return s.replace(/\n[\s\S]*$/, ''); });
  const pre = txt.map(s => /^(Skill|Power|Block) cards only\.\s*/.exec(ggPlain(s)));
  if(pre.every(m => m && m[1] === pre[0][1])){ chips.push(pre[0][1] === 'Block' ? 'Block cards only' : pre[0][1] + 's only'); txt = txt.map(s => s.replace(/^(?:<[^>]+>)*(Skill|Power|Block) cards only\.\s*/, '')); }
  let x2 = null;
  txt = txt.map(s => s.replace(/,?\s*×2 (?:Damage )?on single-hit Attacks( and single-target Skills)?/, (m, sk) => { x2 = x2 || (sk ? '×2 on single-hit Attacks and single-target Skills' : '×2 on single-hit Attacks'); return ''; }));
  if(x2) chips.push('×2 on single hit');
  const parts = txt.map(s => s.split(/(<[^>]+>)/).filter(p => p !== ''));
  // Zahlen-Vorlage: gleiche Teilfolge, Unterschiede nur in Zahlen
  const skel = parts.map(ps => ps.map(p => p[0] === '<' ? p : p.replace(ggNum, '\u0001')).join(''));
  const vals = parts.map(ps => ps.filter(p => p[0] !== '<').join('').match(ggNum) || []);
  const col = i => ggTierCol(tiers[i]);
  if(tiers.length > 1 && skel.every(s => s === skel[0]) && vals.every(v => v.length === vals[0].length)){
    let k = 0;
    const html = skel[0].replace(/\u0001/g, () => { const i = k++; const vs = vals.map(v => v[i]);
      return vs.every(v => v === vs[0]) ? vs[0] : vs.map((v, j) => `<i class="gg-v" style="color:${col(j)}">${v}</i>`).join('<span class="gg-sl">/</span>') + (hide ? '<span class="gg-sl">/</span><i class="gg-v" style="color:#e6d4ff">???</i>' : ''); });
    return {html, chips, rows: false};
  }
  if(txt.every(s => s === txt[0])) return {html: txt[0], chips, rows: false};
  // eine Zeile je Stufe, gleiche Nachbarn zusammenfassen
  const rows = []; txt.forEach((s, i) => { const l = rows[rows.length - 1]; if(l && l.s === s) l.t.push(tiers[i]); else rows.push({s, t: [tiers[i]]}); });
  rows.length && hide && rows.push({s: '???', t: [6]});
  const html = rows.map(r => `<div class="gg-row"><span class="gg-rt" style="color:${ggTierCol(r.t[0])}">${r.t.map(x => x >= 6 ? 'Prismatic' : ggRar(x).name).join(' / ')}</span>${r.s}</div>`).join('');
  return {html, chips, rows: true};
}
function ggItem(t, accent, minShow){
  const T = GEM_TYPES[t]; const tiers = [1, 2, 3, 4, 5, 6].filter(x => { try { return gemFits(t, x); } catch(e){ return false; } });
  if(!tiers.length) return '';
  const lo = tiers[0], hi5 = tiers.filter(x => x <= 5).pop() || tiers[tiers.length - 1];
  const hide6 = tiers.includes(6) && !GGSEEN.has(t); const e = ggEffect(T, tiers, hide6); const chips = e.chips.slice();
  if(T.attackOnly && !T.noOnlyLabel) chips.unshift((T.onlyLabel || (T.skillDebuff ? 'Attacks and single-target Skills' : 'Attacks only')) + (T.noAoe ? ', not ALL-enemy' : ''));
  const dim = [];
  if(T.noFleet) dim.push('Never Fleeting');
  const mr = ggRar(lo);
  const only = T.maxTier && T.maxTier === lo;
  let pd = ''; try { if(T.prism && typeof PD !== 'undefined' && PD[t] && PD[t].t) pd = hide6 ? '???' : PD[t].t(1); } catch(e){}
  const pic = typeof SVG !== 'undefined' && SVG.pdIcon ? svgUid(SVG.pdIcon.replace(/width="\d+" height="\d+"/, 'width="13" height="13"')) : '';
  const adj = T.adj ? ` title="Card name: “${String(T.adj).replace(/"/g, '&quot;')} …”"` : '';
  return `<div class="gg-item" style="--sr:${accent || mr.color}"${adj}><span class="gg-ic">${gemSVG({type: t, tier: Math.max(lo, minShow || lo)}, 38)}</span>
    <div class="gg-main"><div class="gg-top"><b class="gg-n">${T.name}</b><span class="gg-min" style="--c:${mr.color}">${mr.name}${only ? ' only' : '+'}</span></div>
    <div class="gg-fx">${e.html}</div>
    ${chips.length || dim.length ? `<div class="gg-tags">${chips.map(c => `<span class="gg-chip">${c}</span>`).join('')}${dim.map(c => `<span class="gg-chip gg-dim">${c}</span>`).join('')}</div>` : ''}
    ${pd ? `<div class="gg-pd"><span class="gg-pdi">${pic}</span><span><em>Prismatic deck effect</em> ${pd}</span></div>` : ''}</div></div>`;
}
function ggBuild(){
  const minOf = t => GEM_TYPES[t].minTier || 1;
  const byTier = (a, b) => minOf(a) - minOf(b) || GEM_TYPES[a].name.localeCompare(GEM_TYPES[b].name);
  const classSet = new Set(); const specGems = [];
  for(const hid of CLASS_ORDER) for(const sp of (SPECS[hid] || [])) for(const t of (SPEC_GEMS[sp.id] || [])) if(GEM_TYPES[t]){ classSet.add(t); }
  Object.keys(GEM_TYPES).forEach(t => { if(GEM_TYPES[t] && GEM_TYPES[t].spec) classSet.add(t); });
  const general = GEM_ORDER.filter(t => GEM_TYPES[t] && !classSet.has(t));
  const used = new Set(); let gen = '';
  const themes = GG_THEMES.map(([n, l]) => [n, l.filter(t => general.includes(t))]);
  themes.push(['More', general.filter(t => !GG_THEMES.some(([, l]) => l.includes(t)))]);
  for(const [n, l] of themes){ if(!l.length) continue; l.sort(byTier); gen += `<div class="gg-sub">${n}</div><div class="gg-grid">${l.map(t => ggItem(t)).join('')}</div>`; }
  let cls = '';
  const iconOf = sp => { const a = SVG[sp.icon]; return (typeof a === 'function' ? a(1) : a) || ''; };
  for(const hid of CLASS_ORDER) for(const sp of (SPECS[hid] || [])){
    const l = (SPEC_GEMS[sp.id] || []).filter(t => GEM_TYPES[t]).concat(Object.keys(GEM_TYPES).filter(t => GEM_TYPES[t].spec === sp.id && !(SPEC_GEMS[sp.id] || []).includes(t))); if(!l.length) continue;
    l.sort(byTier);
    cls += `<div class="gg-sub gg-spec" style="--sc:${sp.color}"><span class="gg-sic">${String(iconOf(sp)).replace(/width="\d+" height="\d+"/, 'width="26" height="23"')}</span><b>${sp.name}</b><small>${HEROES[hid] ? HEROES[hid].name : ''}, ${sp.tag || ''}</small></div><div class="gg-grid">${l.map(t => ggItem(t, sp.color, Math.max(3, minOf(t)))).join('')}</div>`;
  }
  const filt = ['all', 'general', 'class'].map(k => `<span class="gg-f ${GGFILTER === k ? 'on' : ''}" data-f="${k}">${{all: 'All', general: 'General', class: 'Class'}[k]}</span>`).join('');
  const leg = [1, 2, 3, 4, 5, 6].filter(x => x < 6 || GGSEEN.size).map(x => `<span style="color:${ggTierCol(x)}">${x >= 6 ? 'Prismatic' : ggRar(x).name}</span>`).join('<span class="gg-sl">/</span>');
  const how = `<details class="gg-how"><summary>How gems work</summary><ul>
    <li>Gems change what a card does. Common cards have 1 slot, each higher rarity 1 more.</li>
    <li>Better cards and gems are more likely after elite fights (Common 40, Uncommon 27, Rare 16, Epic 11, Legendary 6 %).</li>
    <li>Fuse 3 gems of one rarity into 1 of the next. 3 identical gems keep their type, otherwise the new gem always fits a card in your deck (3 Legendary → ???).</li>
    <li>Every gem also exists as a Fleeting gem: double effect, but the card gains Vanish.</li>
    <li>Gems that work per hit give their bonus on every hit. Attacks with only one hit (also Area and Splash) get double.</li>
    <li>Debuff gems (Poison, Burn, Ice, Bleed, Mark, Dream and more) also work on Skills with a single enemy target and give double there.</li>
    ${GGSEEN.size ? '<li>Prismatic gems also have a deck effect while a card with one is in your deck (per copy, up to 3).</li>' : ''}
    <li>Class gems only drop for cards of that subclass, from Uncommon up (20 % of your gem drops).</li></ul></details>`;
  return `<div class="gg"><div class="gg-bar"><span class="gg-fl">${filt}</span><span class="gg-leg">Values by rarity: ${leg}</span></div>
    <section class="gg-sec" data-s="general"><h3 class="gg-h">General gems <small>any card</small></h3>${gen}</section>
    <section class="gg-sec" data-s="class"><h3 class="gg-h">Class gems <small>only cards of that subclass</small></h3>${cls}</section>${how}</div>`;
}
function ggRender(){
  ggScan();
  const g = document.getElementById('vGrid'); if(!g) return;
  const q = (typeof GSEARCH === 'string' ? GSEARCH : '').trim().toLowerCase();
  g.innerHTML = ''; g.scrollTop = 0;
  g.insertAdjacentHTML('beforeend', ggBuild());
  g.querySelectorAll('.gg-f').forEach(b => b.onclick = ev => { ev.stopPropagation(); GGFILTER = b.dataset.f; showGlossary('gems'); });
  g.querySelectorAll('.gg-how').forEach(d => d.addEventListener('click', ev => ev.stopPropagation()));
  g.querySelectorAll('.gg-sec').forEach(s => { if(GGFILTER !== 'all' && s.dataset.s !== GGFILTER) s.style.display = 'none'; });
  if(q){
    let n = 0;
    g.querySelectorAll('.gg-item').forEach(x => { const ok = x.textContent.toLowerCase().includes(q); x.style.display = ok ? '' : 'none'; if(ok && x.closest('.gg-sec').style.display !== 'none') n++; });
    g.querySelectorAll('.gg-grid').forEach(gr => { const any = [...gr.children].some(c => c.style.display !== 'none'); gr.style.display = any ? '' : 'none'; if(gr.previousElementSibling) gr.previousElementSibling.style.display = any ? '' : 'none'; });
    g.querySelectorAll('.gg-sec').forEach(s => { if(![...s.querySelectorAll('.gg-item')].some(c => c.style.display !== 'none')) s.style.display = 'none'; });
    const how = g.querySelector('.gg-how'); if(how) how.style.display = 'none';
    g.insertAdjacentHTML('afterbegin', `<div class="ghead">${n} result${n === 1 ? '' : 's'} for “${GSEARCH.trim().replace(/</g, '&lt;')}”</div>`);
  }
}
{ const _sg = showGlossary; showGlossary = function(tab, sub){ const r = _sg.apply(this, arguments);
    if((tab || 'cards') === 'gems'){ try { ggRender(); } catch(e){ console.warn('gemgloss', e); } }
    return r; }; }
