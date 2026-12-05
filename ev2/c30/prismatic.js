/* === Prismatic: geheime Edelstein-Seltenheit (Stufe 6, nur per Verschmelzen) === */
/* ================== Prismatic – Edelstein-Bilder ==================
   Gleiche Form wie gemSVG()/gxGemShape(), aber regenbogenfarbene Facetten (wandernd) + Funkeln.
   Typfarbe bleibt in der Tafel-Facette erkennbar. Eigenständig, 1:1 nach ev2/c30 übertragbar. */
const PRISM_RAINBOW = ['#ff6b7a','#ffb35a','#ffe96a','#7dffa0','#5ad8ff','#8f9bff','#e57bff','#ff6b7a'];
let PRISM_UID = 0;
function prismDefs(id, dur = 3){
  const st = PRISM_RAINBOW.map((c, i) => `<stop offset="${(i / (PRISM_RAINBOW.length - 1) * 100).toFixed(1)}%" stop-color="${c}"/>`).join('');
  return `<defs><linearGradient id="${id}r" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="24" spreadMethod="repeat">${st}
      <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="24 24" dur="${dur}s" repeatCount="indefinite"/></linearGradient>
    <linearGradient id="${id}s" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="40" y2="0" spreadMethod="repeat">${st}
      <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="-40 40" dur="${dur * 1.6}s" repeatCount="indefinite"/></linearGradient></defs>`;
}
const PRISM_SPARK = (x, y, r, begin) => `<path d="M${x} ${y - r} L${x + r * .28} ${y - r * .28} L${x + r} ${y} L${x + r * .28} ${y + r * .28} L${x} ${y + r} L${x - r * .28} ${y + r * .28} L${x - r} ${y} L${x - r * .28} ${y - r * .28}Z" fill="#fff" opacity="0">
    <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.55;.7;.85;1" dur="4.08s" begin="${begin}s" repeatCount="indefinite"/></path>`;
// Ersatz für gemSVG(g, size) bei g.tier === 6. typeCol = GEM_TYPES[g.type].color
function prismGemSVG(typeCol, size = 16, fleeting = false){
  const id = 'pz' + (++PRISM_UID), small = size <= 20, R = `url(#${id}r)`;
  const sw = small ? 3.5 : 2.5;
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" class="prismgem${fleeting ? ' fleetgem' : ''}" style="overflow:visible">${prismDefs(id)}
    <path d="M7 15 L14 6 H26 L33 15 L20 35Z" fill="${typeCol}"${fleeting ? ' fill-opacity=".75"' : ''}/>
    <polygon points="7,15 14,6 17,15" fill="${R}" opacity=".7"/><polygon points="14,6 26,6 23,15 17,15" fill="${R}" opacity=".32"/>
    <polygon points="26,6 33,15 23,15" fill="${R}" opacity=".6"/><polygon points="7,15 17,15 20,35" fill="${R}" opacity=".62"/>
    <polygon points="17,15 23,15 20,35" fill="${R}" opacity=".5"/><polygon points="23,15 33,15 20,35" fill="${R}" opacity=".7"/>
    <polygon points="23,15 33,15 20,35" fill="#000" opacity=".22"/><polygon points="7,15 14,6 17,15" fill="#fff" opacity=".35"/>
    <path d="M7 15 H33 M14 6 L17 15 L20 35 L23 15 L26 6" stroke="rgba(255,255,255,.55)" stroke-width="1.1" fill="none"/>
    <path d="M7 15 L14 6 H26 L33 15 L20 35Z" fill="none" stroke="#14101a" stroke-width="${sw + 1.6}" stroke-linejoin="round"/>
    <path d="M7 15 L14 6 H26 L33 15 L20 35Z" fill="none" stroke="url(#${id}s)" stroke-width="${sw}" stroke-linejoin="round"${fleeting ? ' stroke-dasharray="4 2.5"' : ''}/>
    ${small ? '' : `<path d="M15.5 9 L18.5 9" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>` + PRISM_SPARK(31, 6, 4.2, 0) + PRISM_SPARK(10, 24, 3, 1.1) + PRISM_SPARK(27, 27, 2.6, 1.8)}</svg>`;
}
// Ersatz für gxGemShape(col, size) in der Verschmelz-Animation
function prismGemShape(size){
  const id = 'pz' + (++PRISM_UID), R = `url(#${id}r)`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" style="overflow:visible">${prismDefs(id, 2.4)}
    <polygon points="12,6 28,6 36,15 20,36 4,15" fill="${R}" stroke="#14101a" stroke-width="1.6" stroke-linejoin="round"/>
    <polygon points="12,6 28,6 24,15 16,15" fill="#fff" opacity=".45"/><polygon points="4,15 16,15 20,36" fill="#000" opacity=".14"/><polygon points="36,15 24,15 20,36" fill="#000" opacity=".26"/>
    <polygon points="16,15 24,15 20,36" fill="#fff" opacity=".14"/><path d="M14 9 L18 9" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
    ${PRISM_SPARK(32, 6, 4.5, 0) + PRISM_SPARK(8, 22, 3, 1.2)}</svg>`;
}

/* ---- Daten ---- */
const PRISM_TYPES = ['damage','protection','poison','burn','ice','lightning','holygem','aegisgem','bleedgem','glorygem','countergem','goldgem','fencegem','shadowgem','toxingem','pyregem','glaciergem','flowgem','riftgem','debtgem','collectgem','linkgem','etchgem','wardgem','corruptgem','claritygem','puritygem','dreamgem','lullgem','depthgem','naturegem','dawngem','harmonygem','cuts'];
PRISM_TYPES.forEach(k => { if(GEM_TYPES[k]) GEM_TYPES[k].prism = true; });
RARITY.prismatic = {name:'Prismatic', color:'#f4f0ff', chance:0};      // absichtlich nicht in RARITY_ORDER: wird nie gewürfelt
PRICES.prismatic = 250;
{ const _cf = GEM_TYPES.cuts.fx; GEM_TYPES.cuts.fx = t => t >= 6 ? 'Card triggers 3 times, Vanish' : _cf(t); }   // Prismatic: wie Legendary, aber ohne +1 Kosten
const prismPool = () => GEM_ORDER.filter(t => gemFits(t, 6));          // allgemeine Edelsteine, die Prismatic können
function prismRandomGem(){ const type = pick(prismPool()); return {id:uid++, type, tier:6, fleeting:false}; }   // Golem-Herz
function prismFuseType(gs, nt2){                                       // 3 gleiche → gleicher Typ eine Stufe höher (wenn möglich), sonst zufälliger Typ der Stufe
  const t0 = gs[0].type;
  if(gs.every(g => g.type === t0) && gemFits(t0, nt2)) return t0;
  return pick(GEM_ORDER.filter(t => gemFits(t, nt2)));
}
const prismRarHTML = g => g && !g.rune && g.tier >= 6 ? '<span class="pz-txt">Prismatic</span>' : RARITY[gemRarity(g)].name;

/* ---- Bilder + Texte ---- */
{ const _gs = gemSVG; gemSVG = function(g, size = 16){ return g && !g.rune && g.tier >= 6 && GEM_TYPES[g.type] ? prismGemSVG(GEM_TYPES[g.type].color, size, g.fleeting) : _gs(g, size); }; }
{ const _gt = gemTileHTML; gemTileHTML = function(g, extra = ''){ const h = _gt(g, extra); if(!g || g.rune || g.tier < 6) return h;
  return h.replace('<div class="gemtile ', '<div class="gemtile prism ').replace('class="gt-r"', 'class="gt-r pz-txt"').replace('class="gt-name"', 'class="gt-name pz-txt soft"'); }; }
{ const _xt = gxTile; gxTile = function(g, cls, isNew){ const h = _xt(g, cls, isNew); if(!g || g.rune || g.tier < 6) return h;
  return h.replace('<div class="gxt ', '<div class="gxt prism ').replace(/^<div [^>]*?>/, m => m.slice(0, -1) + ` data-pz="${g.type}"${g.fleeting ? ' data-pzf="1"' : ''}>`)
    .replace('<b>', '<b class="pz-txt soft">').replace('<small>Prismatic</small>', '<small class="pz-txt">Prismatic</small>'); }; }
{ const _st = showTip, _ht = hideTip;                                  // Tooltip für Prismatic-Edelsteine (Regenbogenrahmen)
  showTip = function(el){ tipEl.classList.remove('prism'); _st(el); const ty = el.dataset && el.dataset.pz; if(!ty || !GEM_TYPES[ty]) return;
    const T = GEM_TYPES[ty]; let fx = el.dataset.tip || ''; const m = fx.match(/^Prismatic [^:]*Gem: /); if(m) fx = fx.slice(m[0].length);
    tipEl.innerHTML = `<div class="pz-tip"><span class="pz-r pz-txt">Prismatic Gem</span><span class="pz-n pz-txt soft">${el.dataset.pzf ? 'Fleeting ' : ''}${T.adj} ${T.name} Gem</span><div class="pz-fx">${fx.replace(/\n([\s\S]*)$/, '<div class="pz-deck">$1</div>')}</div><div class="pz-flav">Beyond Legendary. Light bends around it.</div></div>`;
    tipEl.classList.add('prism');
    const r = el.getBoundingClientRect(), t = tipEl.getBoundingClientRect(); let x = r.left + r.width / 2 - t.width / 2, y = r.top - t.height - 8; if(y < 6) y = r.bottom + 8;
    y = Math.max(6, Math.min(innerHeight - t.height - 6, y)); x = Math.max(6, Math.min(innerWidth - t.width - 6, x)); tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px'; };
  hideTip = function(){ _ht(); tipEl.classList.remove('prism'); }; }
{ const _ff = gxFuseFx; gxFuseFx = function(from, ng){ _ff(from, ng); if(!ng || ng.rune || ng.tier < 6 || FASTFWD) return;   // Ergebnis-Animation: Regenbogen statt Seltenheitsfarbe
  const all = document.querySelectorAll('.gxfx'), fx = all[all.length - 1]; if(!fx) return; fx.classList.add('prism');
  const sv = fx.querySelector('.gxfx-new svg'); if(sv) sv.outerHTML = prismGemShape(+sv.getAttribute('width') || 64);
  const sm = fx.querySelector('.gxfx-lbl small'); if(sm){ sm.removeAttribute('style'); sm.classList.add('pz-txt'); } }; }
{ const _rg = renderGemScreen; renderGemScreen = function(){ _rg.apply(this, arguments);   // Fuse-Reiter: Prismatic kann nicht weiter verschmolzen werden
  if(gsMode !== 'fuse') return; const h = S.heroes[gsHero], fv = document.querySelector('#gsFuseView'); if(!h || !fv) return;
  const pz = sortGems(h.gems.filter(g => !g.rune && g.tier >= 6)); if(!pz.length) return;
  fv.insertAdjacentHTML('beforeend', `<div class="gxf short"><div class="gxf-h"><b class="pz-txt">Prismatic</b><span class="gxf-n">Cannot be fused further</span></div><div class="gxf-row">${pz.map(g => gxTile(g, 'dim', false)).join('')}</div></div>`); }; }
// Prismatic-Karte: Karte mit gesockeltem Prismatic-Edelstein bekommt Regenbogenrahmen, Schimmer, Glitzer und Regenbogen-Namen (nur CSS-Animationen)
{ const _mc = makeCard; makeCard = function(c){ const el = _mc.apply(this, arguments);
  try { if(c && (c.gems || []).some(g => g && !g.rune && g.tier >= 6)){
      el.classList.add('prismcard');
      const n = el.querySelector('.cname'); if(n) n.classList.add('pz-txt');
      el.insertAdjacentHTML('afterbegin', '<div class="pzc-fx"><i class="pzc-fr"><b></b></i><i class="pzc-sw"></i><i class="pzc-gl"></i></div>');
  } } catch(e){}
  return el; }; }
