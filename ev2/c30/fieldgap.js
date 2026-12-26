/* Feldabstand: zwischen Helden- und Gegnergruppe bleibt immer ein Mindestabstand (FG_GAP Bühnenpixel, die Bühne ist 1280x720 und wird
   skaliert, gilt also für jede Fenstergröße). Die Gegner schrumpfen dafür (wie bei vielen Gegnern) statt auf die Heldenseite zu rutschen;
   die Heldenseite wird nur bei absurder Breite gestaucht. Gemessen werden Sprite, Balken, Block-Schild, Statusreihe, Intent und Name –
   ohne die Sprite-Verschiebung von Angriffs-Ausfallschritten (sonst würden die Gegner mitten im Angriff zucken). Rein optisch. */
const FG_GAP = 60, FG_HERO_MAX = 610, FG_MIN_Z = 0.3, FG_PREF_Z = 0.9, FG_E_LEFT = 500, FG_E_RIGHT = 24, FG_MARGIN = 8, FG_PARTS = '.sprite, .sprite > svg, .bars, .bars .blockb, .bars .hp, .statuses, .intent, .uname, .servants, .energy, .shiftctr, .hcchip, .bars > .sfprev';
/* wie querySelectorAll, steigt aber nicht in die Figuren (SVG, bis 1000 Teile) und Effektebenen hinab: dort liegt nie ein gesuchtes Teil */
function fgFind(u, sel){ const o = [], go = e => { for(let c = e.firstElementChild; c; c = c.nextElementSibling){ if(c.matches(sel)) o.push(c); if(c.tagName !== 'svg' && !c.classList.contains('ca-l')) go(c); } }; go(u); return o; }
function fgExtent(side){                                              // [links, rechts] in Bühnenpixeln, null wenn leer
  const st = document.getElementById('stage'); if(!st || !side) return null;
  const sc = st.getBoundingClientRect().width / 1280 || 1, x0 = st.getBoundingClientRect().left;
  let L = 1e9, R = -1e9;
  for(const u of side.children){
    if(!u.classList || !u.classList.contains('unit') || u.classList.contains('dead') || u.classList.contains('fled') || u.classList.contains('c3gone') || u.classList.contains('fly') || !u.offsetParent) continue;
    const ur = u.getBoundingClientRect(); if(ur.width < 1) continue;
    const k = ur.width / (u.offsetWidth || ur.width);                  // Bühnenskala x Zoom des Einheiten-Elements
    const tx = el => { let v = 0; const cs = getComputedStyle(el);                       // Verschiebung des Elements selbst: transform + translate (FLIP-Gleiten)
      if(cs.transform && cs.transform !== 'none'){ try { v += new DOMMatrix(cs.transform).m41; } catch(e){} }
      if(cs.translate && cs.translate !== 'none'){ const n = parseFloat(cs.translate); if(!isNaN(n)) v += n; }
      return v * k; };
    const du = tx(u);                                                    // die Endposition zählt, nicht der Gleit-Zwischenstand
    const take = (r, dx) => { if(r.width < 1 || r.height < 1) return; L = Math.min(L, r.left - dx - du); R = Math.max(R, r.right - dx - du); };
    take(ur, 0);
    fgFind(u, FG_PARTS).forEach(p => {
      if(p.offsetParent === null && getComputedStyle(p).position !== 'fixed') return;
      take(p.getBoundingClientRect(), p.classList.contains('sprite') ? tx(p) : p.parentElement.classList.contains('sprite') ? tx(p) + tx(p.parentElement) : 0);   // 12.12.: svg erbt Sprung/Lunge der .sprite (lungeL -60 px) -> mit abziehen, sonst stauchte jeder Angriff kurz die Gegnerhälfte
    });
  }
  return L > R ? null : [(L - x0) / sc, (R - x0) / sc];
}

const FG_NB = '.bars, .bars .blockb, .bars .hp, .statuses, .intent, .servants, .uname, .shiftctr, .hcchip, .bars > .sfprev', FG_NB_GAP = 3;
function fgUnitBoxes(u, sc, x0){                                      // Kästen der Anzeigeteile einer Einheit (Bühnenpixel, ohne Gleit-Verschiebung)
  const ur = u.getBoundingClientRect(); const k = ur.width / (u.offsetWidth || ur.width), cs = getComputedStyle(u);
  let du = 0; if(cs.transform && cs.transform !== 'none'){ try { du += new DOMMatrix(cs.transform).m41; } catch(e){} } if(cs.translate && cs.translate !== 'none'){ const n = parseFloat(cs.translate); if(!isNaN(n)) du += n; }
  du *= k; const st = document.getElementById('stage').getBoundingClientRect(), out = [];
  fgFind(u, FG_NB).forEach(p => { if(p.offsetParent === null) return; let r = p.getBoundingClientRect();
    if(p.classList.contains('statuses')){   /* Statusleiste: nur die sichtbaren Symbole samt Zahlen zaehlen (die Leiste ist so breit wie die Einheit und wird beim Helden-Block nach rechts geschoben) */
      let l = 1e9, rr = -1e9, t = 1e9, b = -1e9; for(const c of p.querySelectorAll(':scope > *, :scope > * > span')){ if(c.offsetParent === null) continue; const q = c.getBoundingClientRect(); if(q.width < 1) continue; l = Math.min(l, q.left); rr = Math.max(rr, q.right); t = Math.min(t, q.top); b = Math.max(b, q.bottom); }
      if(l > rr) return; r = {left:l, right:rr, top:t, bottom:b, width:rr - l, height:b - t}; }
    if(r.width < 1 || r.height < 1) return;
    out.push({l:(r.left - du - x0) / sc, r:(r.right - du - x0) / sc, t:r.top, b:r.bottom}); });
  return out;
}
function fgEdge(side, units){                                          // linker Held: Block-Schild ragt links aus der Einheit -> bei voller Heldenreihe nicht über den Bühnenrand
  side.querySelectorAll(':scope > .unit.fgedge').forEach(u => { if(u !== units[0]){ u.classList.remove('fgedge'); u.style.marginLeft = ''; } });
  const u = units[0]; if(!u) return; const bk = u.querySelector('.blockb'), ur = u.getBoundingClientRect(), k = ur.width / (u.offsetWidth || ur.width) || 1;
  let m = 0; if(bk && bk.offsetParent){ const pr = (ur.left - bk.getBoundingClientRect().left) / k; m = Math.max(0, Math.ceil(pr - (side.getBoundingClientRect().left - document.getElementById('stage').getBoundingClientRect().left - 2 * k) / k)); }
  const v = m ? m + 'px' : ''; if(u.style.marginLeft !== v){ u.style.marginLeft = v; u.classList.toggle('fgedge', !!m); }
}
function fgNeighbourGap(side){                                         // Abstand zwischen Nachbarn: Block-Schild, HP-Leiste, Status, Intent, Name dürfen sich nicht berühren
  const st = document.getElementById('stage'); if(!st || !side) return;
  const sc = st.getBoundingClientRect().width / 1280 || 1, x0 = st.getBoundingClientRect().left;
  if(side.classList.contains('joined')) return;
  const units = [...side.children].filter(u => u.classList && u.classList.contains('unit') && !u.classList.contains('dead') && !u.classList.contains('fled') && !u.classList.contains('c3gone') && !u.classList.contains('fly') && u.offsetParent);
  if(side.id === 'playerSide') fgEdge(side, units);
  if(units.length < 2){ if(side.style.columnGap) side.style.columnGap = ''; return; }
  for(let i = 0; i < 3; i++){
    const z = parseFloat(side.style.scale) || 1, cur = parseFloat(getComputedStyle(side).columnGap) || 0;
    const bx = units.map(u => fgUnitBoxes(u, sc, x0)); let need = -1e9;
    for(let j = 1; j < units.length; j++) for(const a of bx[j - 1]) for(const b of bx[j]) if(a.t < b.b && b.t < a.b) need = Math.max(need, a.r - b.l + FG_NB_GAP);
    const base = side.id === 'enemySide' ? (side.classList.contains('crowd') ? 2 : 14) : 0;   // CSS-Standardabstand der Seite (#enemySide 14px, .crowd 2px, Helden 0)
    const want = Math.min(80, Math.max(base, cur + need / z));
    if(Math.abs(want - cur) < 0.5) return;
    const val = want - base < 0.5 ? '' : want.toFixed(1) + 'px'; if(side.style.columnGap !== val) side.style.columnGap = val;
    if(side.id === 'enemySide' && typeof fgBase === 'function') fgBase();
  }
}
/* Doppel-Elites (Arena hard): ragen die Figuren zweier benachbarter Elites ineinander, werden nur diese beiden Sprites (nicht verschoben, nur in diesem Kampf) gerade so weit verkleinert, dass sie sich nicht mehr beruehren.
   Balken, Intents, Statusicons und Links bleiben unveraendert (nur .sprite bekommt die Einzel-Eigenschaft scale). */
function fgSpriteExtent(u){                                            // ohne Schlagschatten der Lichteffekte (.lt-sh), sonst schrumpfen Doppel-Elites auf 60 %
  const sp = u.querySelector('.sprite'); if(!sp || sp.offsetParent === null) return null;
  const ur = u.getBoundingClientRect(), k = ur.width / (u.offsetWidth || ur.width) || 1;
  const txOf = el => { let v = 0; const cs = getComputedStyle(el);
    if(cs.transform && cs.transform !== 'none'){ try { v += new DOMMatrix(cs.transform).m41; } catch(e){} }
    if(cs.translate && cs.translate !== 'none'){ const n = parseFloat(cs.translate); if(!isNaN(n)) v += n; }
    return v * k; };
  const dx = txOf(u) + txOf(sp); let l = 1e9, r = -1e9;
  sp.querySelectorAll('*').forEach(x => { if(x.classList.contains('lt-sh')) return; const b = x.getBoundingClientRect(); if(b.width < 1 || b.height < 1 || b.width > 420) return; l = Math.min(l, b.left); r = Math.max(r, b.right); });
  return l > r ? null : {l:l - dx, r:r - dx, k};
}
function fgEliteSpriteFit(side){
  if(!side || side.classList.contains('joined')) return;
  const units = [...side.children].filter(u => u.classList && u.classList.contains('unit') && u.classList.contains('elite') && !u.classList.contains('dead') && !u.classList.contains('fled') && !u.classList.contains('c3gone') && !u.classList.contains('fly') && u.offsetParent);
  if(units.length < 2) { side.querySelectorAll('.sprite[data-fgz]').forEach(sp => { sp.style.scale = ''; delete sp.dataset.fgz; }); return; }
  units.forEach(u => { const sp = u.querySelector('.sprite'); if(sp && sp.dataset.fgz){ sp.style.scale = ''; delete sp.dataset.fgz; } });   // frisch messen
  const ex = units.map(fgSpriteExtent);
  for(let j = 1; j < units.length; j++){ const a = ex[j - 1], b = ex[j]; if(!a || !b) continue;
    const o = a.r - b.l + 1; if(o <= 0) continue;
    const ca = (a.l + a.r) / 2, cb = (b.l + b.r) / 2;                                                // Skalierung um die Mitte (Fusspunkt)
    const f = Math.max(0.6, Math.min(1, ((cb - ca) - 1) / ((a.r - ca) + (cb - b.l))));
    if(f >= 0.999) continue;
    for(const u of [units[j - 1], units[j]]){ const sp = u.querySelector('.sprite'); if(!sp) continue;
      const cur = parseFloat(sp.style.scale) || 1, nf = Math.min(cur, f); sp.style.transformOrigin = '50% 100%'; sp.style.scale = nf.toFixed(3); sp.dataset.fgz = '1'; }
    ex[j - 1] = fgSpriteExtent(units[j - 1]); ex[j] = fgSpriteExtent(units[j]); }
}
function fieldGapFit(light){
  if(typeof PREVIEW !== 'undefined' && PREVIEW) return;
  const es = document.getElementById('enemySide'), ps = document.getElementById('playerSide'); if(!es || !ps) return;
  { let n = 0; try { n = S && S.heroes ? Object.keys(S.heroes).length : 0; } catch(e){}   // Aufstellung nach Heldenanzahl (Tote bleiben in S.heroes -> Plaetze bleiben im Kampf stabil)
    const few = n > 0 && n < 4; if(ps.classList.contains('fgfew') !== few) ps.classList.toggle('fgfew', few); }
  if(!light){ fgNeighbourGap(ps); fgNeighbourGap(es); try { fgEliteSpriteFit(es); } catch(e){} }
  let h = fgExtent(ps);
  if(h && h[1] > FG_HERO_MAX){                                          // Helden + Anhang zu breit: Heldenseite von links her stauchen
    const z0 = parseFloat(ps.style.scale) || 1; ps.style.transformOrigin = 'left bottom';
    ps.style.scale = Math.max(0.6, z0 * (FG_HERO_MAX - h[0]) / (h[1] - h[0])).toFixed(3); h = fgExtent(ps);
  } else if(ps.style.scale && (!h || h[1] < FG_HERO_MAX - 40)) ps.style.scale = '';
  if(!h) { return; }
  { const e0 = fgExtent(es);                                             // rechter Rand: nichts (auch breite Bosse samt Schwert/Umhang) ragt über die Bühne, mindestens FG_MARGIN Luft
    if(e0 && !light){ const cr = parseFloat(es.style.right); const cur = isNaN(cr) ? FG_E_RIGHT : cr, oh = Math.max(0, e0[1] - (1280 - cur));
      const nr = Math.min(80, Math.max(FG_E_RIGHT, FG_MARGIN + oh)), v = nr === FG_E_RIGHT ? '' : nr.toFixed(0) + 'px';
      if(es.style.right !== v && Math.abs(nr - cur) > 2){ es.style.right = v; if(typeof fgBase === 'function') fgBase(); } } }
  if(!light){                                                            // Gegnerhälfte dynamisch (nur im vollen Lauf, sonst schaukeln sich Beobachter und Skalierung auf): Gegner sollen mindestens mit FG_PREF_Z passen -> Grenze nach links schieben (soweit die Helden Platz lassen)
    const kids = [...es.children].filter(x => x.offsetParent !== null && !x.classList.contains('fly'));
    const gp = parseFloat(getComputedStyle(es).columnGap) || 0;
    const need = kids.reduce((w, x) => w + x.offsetWidth, 0) + gp * Math.max(0, kids.length - 1);
    let L = FG_E_LEFT;
    if(need > 0){ const want = 1280 - (parseFloat(es.style.right) || FG_E_RIGHT) - need / FG_PREF_Z; L = Math.max(Math.ceil(h[1] + FG_GAP), Math.min(FG_E_LEFT, Math.floor(want))); }
    /* 06.12.: ganze Pixel + 3 px Toleranz. h[1] kommt aus den Bounding-Boxen der (wippenden) Helden -> sonst wandert die Grenze bei jedem Status-/Hover-Update um Bruchteile,
       die Gegnerhälfte wird minimal breiter/schmaler und umbrechende Namen (Bosse) ändern die Einheitenbreite: Gegner zucken 1 px seitlich. */
    { const cl = parseFloat(es.style.left); if(L !== FG_E_LEFT && !isNaN(cl) && Math.abs(L - cl) <= 3 && cl >= h[1] + FG_GAP - 3) L = cl; }
    const v = L === FG_E_LEFT ? '' : L + 'px';
    if(es.style.left !== v){ es.style.left = v; if(typeof fgBase === 'function') fgBase(); }
  }
  /* 12.12.: Gegner rutschten 20 px hin und her (Scarab Queen + Eier, 4 Helden): h[1] wippt mit den Helden um ~1 px, knapp an der Grenze
     sprang die Hälfte zwischen "mittig, Skalierung 1" und "rechtsbündig, Skalierung .995" (Abstand = halber freier Platz). Jetzt stufenlos:
     erst per padding-left nach rechts schieben (bleibt mittig, bis zum rechten Rand = rechtsbündige Lage), Änderungen unter 6 px Polster ignorieren;
     erst wenn der freie Platz nicht reicht, rechtsbündig + Skalierung (gleiche Lage an der Übergangsstelle). */
  if(es.style.justifyContent !== 'flex-end' && !(parseFloat(es.style.scale) < 1)){
    const e = fgExtent(es); if(!e) return;
    const kids = [...es.children].filter(x => x.offsetParent !== null && !x.classList.contains('fly'));
    const gp = parseFloat(getComputedStyle(es).columnGap) || 0, W = kids.reduce((w, x) => w + x.offsetWidth, 0) + gp * Math.max(0, kids.length - 1);
    const P = parseFloat(es.style.paddingLeft) || 0, room = Math.max(0, Math.floor(es.clientWidth - W));
    const want = Math.max(0, Math.ceil(2 * (h[1] + FG_GAP - (e[0] - P / 2))));
    const np = Math.abs(want - P) <= 6 && P <= room ? P : Math.min(want, room);
    const v = np > 0 ? np + 'px' : ''; if(es.style.paddingLeft !== v) es.style.paddingLeft = v;
    if(want <= room + 6) return;
    es.style.paddingLeft = '';
  } else if(es.style.paddingLeft) es.style.paddingLeft = '';
  for(let i = 0; i < 3; i++){
    const e = fgExtent(es); if(!e) return;
    const minL = h[1] + FG_GAP, z = parseFloat(es.style.scale) || 1;
    if(e[0] >= minL - 3) return;                                        // 3 px Toleranz: Helden-Wippen soll die Skalierung nicht nachziehen
    const z2 = Math.max(FG_MIN_Z, z * (e[1] - minL) / (e[1] - e[0]));
    if(Math.abs(z2 - z) < 0.002) return;
    if(es.style.justifyContent !== 'flex-end') es.style.justifyContent = 'flex-end';
    if(es.style.transformOrigin !== 'right bottom') es.style.transformOrigin = 'right bottom';
    es.style.scale = z2.toFixed(3);
  }
}
let fgBase = null;
/* 06.12.: Skalierung der Gegnerhälfte mit Haltebereich. Basis + Stauch-Schleife rechnen bei jedem Update neu (Helden-Wippen, Hover, Status) und landen mal bei .971, mal bei .973:
   bei Ursprung rechts unten springen die linken Gegner dann 1 px seitlich. Gleiche Aufstellung + Abweichung <= .004 -> bisherige Skalierung behalten. */
{ const _fgf = fieldGapFit; let lastZ = 0, lastK = '';
  fieldGapFit = function(){
    /* 12.12.: Beim Beschwören animiert mech.js die Skalierung der Gegnerhälfte (side.animate scale, 620 ms) und c3FitLoop ruft jeden Frame nach.
       Gemessen wurde die animierte Lage, geschrieben die Inline-Skalierung -> Rückkopplung bis .33, danach Sprung. Während der Animation nicht nachmessen, danach einmal. */
    try { const es = document.getElementById('enemySide'), an = es && es.getAnimations ? es.getAnimations().filter(a => a.playState === 'running') : [];
      if(an.length){ for(const a of an) if(!a._fgWait){ a._fgWait = 1; a.finished.then(() => { try { fitEnemySide(); } catch(e){} }, () => {}); } return; } } catch(e){}
    const r = _fgf.apply(this, arguments);
    try { const es = document.getElementById('enemySide'); if(!es) return r;
      const k = [...es.children].filter(x => x.offsetParent !== null && !x.classList.contains('fly')).length + '|' + es.style.left + '|' + es.style.right;
      const z = parseFloat(es.style.scale) || 1;
      if(k === lastK && lastZ && z !== lastZ && Math.abs(z - lastZ) <= 0.004){ const v = lastZ === 1 ? '' : lastZ.toFixed(3); if(es.style.scale !== v) es.style.scale = v; }
      else { lastZ = z; lastK = k; } } catch(e){}
    return r; }; }
{ const _fes = fitEnemySide; fgBase = _fes; fitEnemySide = function(){ const r = _fes.apply(this, arguments); try { fieldGapFit(); } catch(e){} return r; }; }
{ let q = 0; const mk = new MessageChannel(); mk.port1.onmessage = () => { q = 0; try { fitEnemySide(); } catch(e){} };
  const sched = () => { if(q) return; q = setTimeout(() => requestAnimationFrame(() => mk.port2.postMessage(0)), 80); };   // 26.12.: hoechstens alle 80 ms und erst nach dem fertigen Bild messen (vorher in jedem Bild mit Statuswechsel, mitten im Ausspielen); neue Gegner rueckt der Beobachter der Reihe weiter sofort zurecht
  setTimeout(() => { const en = document.getElementById('enemySide');
    if(en){ let n = 0, rs = 0; new MutationObserver(() => {   /* 08.12.: Endlosschleife verhindert (Spiel hing beim Laden): fieldGapFit schreibt selbst style -> Beobachter -> fieldGapFit ... schaukelte sich in Mikrotasks auf. Hoechstens 4 Durchlaeufe, dann erst im naechsten Task wieder. */
      if(++n > 4){ if(!rs) rs = setTimeout(() => { rs = 0; n = 0; }, 0); return; } if(!rs) rs = setTimeout(() => { rs = 0; n = 0; }, 0);
      try { fieldGapFit(true); } catch(e){} }).observe(en, {attributes:true, attributeFilter:['style']}); }   // das Original-fitEnemySide (vom ersten Beobachter gehalten) setzt die Skalierung zurück: sofort (Mikrotask, vor dem Zeichnen) wieder einhalten
    /* 20.12.: Leistung – Aenderungen ohne Wirkung auf die Masse ignorieren (gleicher Text/gleiche Klasse neu gesetzt, Effekt-Elemente ax/float/slash);
       vorher loeste jedes updateUnit/jeder Funke eine volle Vermessung beider Seiten aus (Hunderte getBoundingClientRect je Bild). */
    /* 24.12.: ebenso die Teile der Kartenanimationen und des Lichts. Eine Effektebene in #playerSide galt als neue Einheit und loeste 0,7 s lang je Bild eine volle Vermessung aus. */
    const FXC = ['ax', 'dfx', 'float', 'slash', 'ca-l', 'ca-in', 'ca-rim', 'lt-r', 'lt-sh'];
    const fxEl = n => n.nodeType === 1 && n.classList && FXC.some(c => n.classList.contains(c)), CLS = new Set(['spulse', 'ca-on', 'ca-act', 'hatk', 'pl-runeon', 'pl-thhit']),
      clsNoop = (a, b) => { const A = new Set((a || '').split(/\s+/)), B = new Set((b || '').split(/\s+/)); for(const x of A) if(!B.has(x) && !CLS.has(x)) return false; for(const x of B) if(!A.has(x) && !CLS.has(x)) return false; return true; };
    const noop = m => {
      if(m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); return m.oldValue === v || clsNoop(m.oldValue, v); }
      if(m.target.closest && m.target.closest('.ca-l,.dfx,.ax,.float,.lt-r,.ca-in,.ca-rim')) return true;
      const A = m.addedNodes, R = m.removedNodes;
      if([...A, ...R].every(fxEl)) return true;
      if(A.length !== R.length) return false;
      for(let i = 0; i < A.length; i++){ const a = A[i], r = R[i]; if(!(a.nodeType === r.nodeType && (a.nodeType === 3 ? a.data === r.data : a.isEqualNode(r)))) return false; }
      return true; };
    for(const id of ['playerSide', 'enemySide']){ const s = document.getElementById(id); if(s) { new MutationObserver(ms => { if(!ms.every(noop)) sched(); if(ms.some(m => m.type === 'childList' && m.target === s && [...m.addedNodes].some(n => !fxEl(n)))) c3FitLoop(700); }).observe(s, {childList:true, subtree:true, attributes:true, attributeFilter:['class'], attributeOldValue:true});   // neue Einheit (Beschwörung): Einblend-Animation läuft 0,45 s, bis dahin jeden Frame nachziehen
      s.addEventListener('animationend', ev => { if(!fxEl(ev.target)) sched(); }, true); } } }, 0); }
