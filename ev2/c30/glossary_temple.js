/* ===== Glossar im Tempel-Stil (09.12.) =====
   Gleicher Rahmen wie das Achievement-Fenster: Tempelbogen, Saeulen, Fackeln, Runenlinie, Reiterleiste, Gold-Schliessen.
   Haengt nur Klassen/Deko an den gemeinsamen #viewer (Klasse glT, nur solange "Glossary" darin steht), Inhalte bleiben die alten:
   - Cards: Klassen-Koepfe als Ornament-Trenner, Subklassen als Steinkacheln mit Marke "x/y seen"
   - Status: Eintraege nach Gruppen (Keywords and effects, Debuffs, Power cards) + Buchstaben-Koepfe, Filterleiste;
     Zusatz in Klammern ("(Buff)", "(Archer)") wird zur Marke statt Namensteil
   - Gems: nur Optik (gemgloss.css wird hier ueberschrieben), Logik/Prismatic-??? unveraendert
   Neue Karten/Status/Gems erscheinen automatisch (liest dieselben Daten). Suche, Reiter, Zurueck, Spruenge bleiben. */
let GLT_SF = 'all';
const GLT_BOOK = '<svg width="30" height="30" viewBox="0 0 32 32"><path d="M4 7Q10 4 16 8Q22 4 28 7V26Q22 23 16 27Q10 23 4 26Z" fill="#6a2a8a" stroke="#0a0614" stroke-width="2" stroke-linejoin="round"/><path d="M6 8.5Q11 6.5 15 9.5V24.5Q11 22 6 23.5Z" fill="#f3e6c4" stroke="#0a0614" stroke-width="1.2"/><path d="M26 8.5Q21 6.5 17 9.5V24.5Q21 22 26 23.5Z" fill="#e6d4a8" stroke="#0a0614" stroke-width="1.2"/><path d="M8 12Q11 11 13.5 12.5M8 15Q11 14 13.5 15.5M8 18Q11 17 13.5 18.5M18.5 12.5Q21 11 24 12M18.5 15.5Q21 14 24 15M18.5 18.5Q21 17 24 18" stroke="#9a7a50" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M16 9V27" stroke="#0a0614" stroke-width="1.4"/><path d="M7.5 9.6Q10 8.4 12.5 9.3" stroke="#fff" stroke-width="1" fill="none" opacity=".8" stroke-linecap="round"/><circle cx="16" cy="5" r="2.2" fill="#ffd76a" stroke="#0a0614" stroke-width="1.2"/></svg>';
const GLT_FLAME = (typeof ACH_FLAME !== 'undefined') ? ACH_FLAME : '<b class="ach-fg"></b>';   // gleiche Fackel wie im Achievement-Fenster
const GLT_LENS = '<svg width="15" height="15" viewBox="0 0 16 16"><circle cx="6.5" cy="6.5" r="4.6" fill="none" stroke="#b9a6d6" stroke-width="2"/><path d="M10 10L14.5 14.5" stroke="#b9a6d6" stroke-width="2.4" stroke-linecap="round"/></svg>';

function gltFrame(){
  const vw = document.getElementById('viewer'); if(!vw) return null;
  const p = vw.querySelector('.vpanel'); if(!p) return null;
  if(!p.querySelector('.glt-pil')){
    p.insertAdjacentHTML('afterbegin', '<i class="glt-pil l"></i><i class="glt-pil r"></i>');
    const h2 = document.getElementById('vTitle');
    h2.insertAdjacentHTML('beforebegin', `<i class="glt-torch ach-torch">${GLT_FLAME}</i><span class="glt-book">${GLT_BOOK}</span>`);
    h2.insertAdjacentHTML('afterend', `<i class="glt-torch ach-torch r">${GLT_FLAME}</i>`);
    p.querySelector('.vhead').insertAdjacentHTML('afterend', '<div class="glt-runes"><i></i><b></b><i></i></div>');
    p.insertAdjacentHTML('beforeend', '<div class="glt-foot"><button class="glt-close b-no" type="button">Close</button></div>');
    p.querySelector('.glt-close').onclick = ev => { ev.stopPropagation(); const c = document.getElementById('vClose'); if(c) c.click(); };
    // Klasse nur solange das Glossar im Viewer steht (Deck/Bag/Stats nutzen denselben Viewer)
    new MutationObserver(() => { if(h2.textContent !== 'Glossary') vw.classList.remove('glT'); }).observe(h2, {childList: true, characterData: true, subtree: true});
  }
  vw.classList.add('glT');
  return p;
}

function gltCounts(){
  let cs = 0, ca = 0;
  try { for(const k in CARDS){ const c = CARDS[k]; if(c.custom || !c.char || !c.rarity) continue; ca++; if(SEEN.has(k)) cs++; } } catch(e){}
  let gems = 0; try { gems = (GEM_ORDER || []).length + Object.values(SPEC_GEMS || {}).reduce((n, a) => n + (a || []).length, 0); } catch(e){}
  return {cards: `${cs}/${ca}`, gems: String(gems), status: String((GLOSS_STATUS || []).length)};
}

function gltTabs(tab){
  const n = document.getElementById('vNote'); if(!n) return;
  const tabs = [...n.querySelectorAll('.gtab')]; if(!tabs.length) return;
  const cnt = gltCounts();
  const bar = document.createElement('div'); bar.className = 'glt-tabs';
  tabs.forEach(b => { if(!b.querySelector('span')) b.insertAdjacentHTML('beforeend', `<span>${cnt[b.dataset.t] || ''}</span>`); b.classList.add('b-no'); bar.appendChild(b); });
  n.prepend(bar);
  const s = n.querySelector('.gsearch');
  if(s && !s.parentNode.classList.contains('glt-srch')){ const w = document.createElement('label'); w.className = 'glt-srch'; s.before(w); w.innerHTML = GLT_LENS; w.appendChild(s); }
}

/* Karten: Uebersicht der Subklassen */
function gltCards(sub){
  const g = document.getElementById('vGrid'); if(!g) return;
  if(!sub){
    g.querySelectorAll('.gspec').forEach(b => {
      if(b.querySelector('.glt-seen')) return;
      const [hid0, spid] = (b.dataset.k || '').split(':'); let hid = hid0; try { hid = clsOf(hid0); } catch(e){}
      const all = Object.keys(CARDS).filter(k => CARDS[k].char === hid && !CARDS[k].custom && (!CARDS[k].spec || CARDS[k].spec === spid) && !(k === 'sparkarrow' && spid !== 'stormweaver'));
      if(!all.length) return;
      const s = all.filter(k => SEEN.has(k)).length;
      b.insertAdjacentHTML('beforeend', `<em class="glt-seen${s === all.length ? ' full' : ''}" title="Cards seen">${s}/${all.length}</em>`);
    });
  }
}

/* Status: Gruppen + Marken */
function gltStatus(){
  const g = document.getElementById('vGrid'); if(!g) return;
  const items = [...g.querySelectorAll('.gloss-item.st')]; if(!items.length) return;
  const icoKey = {}; try { for(const k in STATUS) if(STATUS[k] && STATUS[k].icon && !icoKey[STATUS[k].icon]) icoKey[STATUS[k].icon] = k; } catch(e){}
  const dbf = (typeof DBF_COL !== 'undefined') ? DBF_COL : {};
  const ic = {}; (GLOSS_STATUS || []).forEach(([i, nm]) => { ic[nm] = i; });
  const groups = {kw: [], debuff: [], power: [], enemy: []};
  const ENEMY = /Unremovable|Hard difficulty|Biome affix|Enemy buff from/;
  items.forEach(el => {
    const b = el.querySelector('b'); if(!b) return;
    const full = b.textContent.trim(); let name = full, tag = '', grp = 'kw';
    const m = full.match(/^(.*?)\s*\(([^)]+)\)$/);
    if(m){ name = m[1]; tag = m[2]; }
    if(/^buff$/i.test(tag)){ grp = 'power'; tag = ''; }
    else if(ENEMY.test((el.querySelector('.gl-tiers') || {}).textContent || '')) grp = 'enemy';
    else { const k = icoKey[ic[full]]; if(k && dbf[k]) grp = 'debuff'; }
    b.textContent = name;
    const top = document.createElement('div'); top.className = 'glt-top'; b.before(top); top.appendChild(b);
    if(grp === 'power') top.insertAdjacentHTML('beforeend', '<span class="glt-mk pw">Power</span>');
    if(grp === 'debuff') top.insertAdjacentHTML('beforeend', '<span class="glt-mk db">Debuff</span>');
    if(grp === 'enemy') top.insertAdjacentHTML('beforeend', '<span class="glt-mk en">Enemy</span>');
    if(tag) top.insertAdjacentHTML('beforeend', `<span class="glt-mk">${tag.replace(/</g, '&lt;')}</span>`);
    el.dataset.g = grp; el.dataset.n = name;
    groups[grp].push(el);
  });
  const vis = el => el.style.display !== 'none';
  const cnt = k => groups[k].filter(vis).length;
  const DEF = [['kw', 'Keywords and effects', 'card keywords, buffs and class mechanics'], ['debuff', 'Debuffs', 'harmful effects on heroes or enemies'], ['power', 'Power cards', 'lasting effects from Power cards'], ['enemy', 'Enemy mechanics', 'elite, boss and biome effects']];
  const bar = document.createElement('div'); bar.className = 'glt-bar';
  const all = items.filter(vis).length;
  bar.innerHTML = `<div class="glt-seg">${[['all', 'All', all], ...DEF.map(([k, t]) => [k, k === 'kw' ? 'Keywords' : k === 'enemy' ? 'Enemies' : t, cnt(k)])].map(([k, t, n]) => `<button class="glt-sf b-no${GLT_SF === k ? ' on' : ''}" data-f="${k}">${t}<span>${n}</span></button>`).join('')}</div>`;
  const anchor = items[0]; anchor.before(bar);
  for(const [k, t, sub] of DEF){
    if(GLT_SF !== 'all' && GLT_SF !== k) { groups[k].forEach(el => el.remove()); continue; }
    const list = groups[k].sort((a, b) => a.dataset.n.localeCompare(b.dataset.n, 'en', {sensitivity: 'base'}));
    const sec = document.createElement('section'); sec.className = 'glt-sec';
    sec.innerHTML = `<div class="ghead glt-gh"><b class="glt-dia"></b>${t} <small>${sub}</small><em class="glt-n">${cnt(k)}</em></div><div class="glt-sgrid"></div>`;
    const grid = sec.querySelector('.glt-sgrid'); let L = '';
    list.forEach(el => { const l = (el.dataset.n[0] || '').toUpperCase(); if(list.length > 60 && l !== L && /[A-Z]/.test(l)){ L = l; grid.insertAdjacentHTML('beforeend', `<div class="glt-let" data-l="${l}"><b>${l}</b><i></i></div>`); } grid.appendChild(el); });
    // Buchstaben-Koepfe ohne sichtbare Eintraege ausblenden (Suche)
    grid.querySelectorAll('.glt-let').forEach(h => { let x = h.nextElementSibling, any = false; while(x && !x.classList.contains('glt-let')){ if(vis(x)) any = true; x = x.nextElementSibling; } if(!any) h.style.display = 'none'; });
    if(!cnt(k)) sec.style.display = 'none';
    bar.parentNode.appendChild(sec);
  }
  bar.querySelectorAll('.glt-sf').forEach(b => b.onclick = ev => { ev.stopPropagation(); GLT_SF = b.dataset.f; showGlossary('status'); });
}

{ const _sg = showGlossary; showGlossary = function(tab = 'cards', sub = null){
  const r = _sg.apply(this, arguments);
  try {
    const p = gltFrame(); if(!p) return r;
    document.getElementById('viewer').dataset.gt = tab;
    gltTabs(tab);
    if(tab === 'cards') gltCards(sub);
    else if(tab === 'status') gltStatus();
    document.querySelectorAll('#vGrid .ghead').forEach(h => { if(!h.querySelector('.glt-dia')) h.insertAdjacentHTML('afterbegin', '<b class="glt-dia"></b>'); });
  } catch(e){ console.warn('glossary_temple', e); }
  return r; }; }
