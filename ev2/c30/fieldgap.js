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
    else { const w = p.offsetWidth * k; if(w && Math.abs(w - r.width) > 1){ const m = (r.left + r.right) / 2; r = {left:m - w / 2, right:m + w / 2, top:r.top, bottom:r.bottom, width:w, height:r.height}; } }   // Endbreite, nicht der Zwischenstand einer Einblendung (Absichten ploppen auf)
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
  if(side.id === 'enemySide'){ fgPairs(side, units, sc, x0); return; }
  for(let i = 0; i < 3; i++){
    const z = parseFloat(side.style.scale) || 1, cur = parseFloat(getComputedStyle(side).columnGap) || 0;
    const bx = units.map(u => fgUnitBoxes(u, sc, x0)); let need = -1e9;
    for(let j = 1; j < units.length; j++) for(const a of bx[j - 1]) for(const b of bx[j]) if(a.t < b.b && b.t < a.b) need = Math.max(need, a.r - b.l + FG_NB_GAP);
    const base = 0, want = Math.min(80, Math.max(base, FGR.floor || 0, cur + need / z));   // Helden: CSS-Standardabstand 0, in einem Kampf nie wieder enger
    if(Math.abs(want - cur) < 0.5) return;
    const val = want - base < 0.5 ? '' : want.toFixed(1) + 'px'; if(side.style.columnGap !== val) side.style.columnGap = val;
  }
}
/* 01.01.: Gegner bekommen nur dort Luft, wo sich zwei Nachbarn wirklich beruehren (vorher wuchs der Abstand zwischen allen, ein breiter Status links liess fuenf Gegner um 12 % schrumpfen).
   Der Platz rechts daneben gilt fuer alle Gegner derselben Art
   und bleibt fuer den ganzen Kampf (Trugbilder tauschen die Plaetze und kommen neu, die Groesse bleibt). */
function fgPairs(side, units, sc, x0){
  const last = units.length - 1, set = () => { let any = 0; units.forEach((u, j) => { const v = j < last && FGR.mr.get(fgKey(u)) || 0, t = v ? v.toFixed(1) + 'px' : ''; if(u.style.marginRight !== t){ u.style.marginRight = t; any = 1; } }); if(any) fgBase(); return any; };
  set();
  for(let i = 0; i < 3; i++){ const z = parseFloat(side.style.scale) || 1, bx = units.map(u => fgUnitBoxes(u, sc, x0));
    for(let j = 1; j < units.length; j++){ let need = 0; for(const a of bx[j - 1]) for(const b of bx[j]) if(a.t < b.b && b.t < a.b) need = Math.max(need, a.r - b.l + FG_NB_GAP);
      if(need <= .5) continue; const k = fgKey(units[j - 1]), cur = parseFloat(units[j - 1].style.marginRight) || 0, want = Math.min(90, cur + need / z + (FGR.luft ? 10 : 0)); if(want > (FGR.mr.get(k) || 0) + .5) FGR.mr.set(k, want); }
    if(!set()) return; }
}
const fgKey = u => (/(?:^|\s)k-[\w-]+/.exec(u.className) || ['?'])[0].trim();
const fgWidth = (kids, gp) => kids.reduce((w, x, i) => w + x.offsetWidth + (parseFloat(x.style.marginRight) || 0), 0) + gp * Math.max(0, kids.length - 1);
function fgBase(){                                                    // Grundskalierung der Gegnerreihe: passt sie nicht in ihre Haelfte, wird sie kleiner (Ursprung rechts unten)
  const side = document.getElementById('enemySide'), kids = [...side.children].filter(x => x.offsetParent !== null && !x.classList.contains('fly'));
  const need = fgWidth(kids, parseFloat(getComputedStyle(side).columnGap) || 0), avail = side.clientWidth, z = need > avail && need > 0 ? Math.max(.55, avail / need) : 1;
  side.style.justifyContent = z < 1 ? 'flex-end' : ''; side.style.transformOrigin = 'right bottom'; side.style.scale = z < 1 ? z.toFixed(3) : ''; }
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
  if(!light){ fgNeighbourGap(ps); fgNeighbourGap(es); if(FGR.spr) try { FGR.spr = 0; fgEliteSpriteFit(es); } catch(e){} }
  let h = fgExtent(ps);
  if(h && h[1] > FG_HERO_MAX){                                          // Helden + Anhang zu breit: Heldenseite von links her stauchen
    const z0 = parseFloat(ps.style.scale) || 1; ps.style.transformOrigin = 'left bottom';
    ps.style.scale = Math.max(0.6, z0 * (FG_HERO_MAX - h[0]) / (h[1] - h[0])).toFixed(3); h = fgExtent(ps);
  } else if(ps.style.scale && (!h || h[1] < FG_HERO_MAX - 40)) ps.style.scale = '';
  if(!h) { return; }
  { const e0 = fgExtent(es);                                             // rechter Rand: nichts (auch breite Bosse samt Schwert/Umhang) ragt über die Bühne, mindestens FG_MARGIN Luft
    if(e0 && !light){ const cr = parseFloat(es.style.right); const cur = isNaN(cr) ? FG_E_RIGHT : cr, oh = Math.max(0, e0[1] - (1280 - cur));
      const nr = Math.min(80, Math.max(FG_E_RIGHT, FG_MARGIN + oh)), v = nr === FG_E_RIGHT ? '' : nr.toFixed(0) + 'px';
      if(es.style.right !== v && Math.abs(nr - cur) > 2){ es.style.right = v; fgBase(); } } }
  if(!light){                                                            // Gegnerhälfte dynamisch (nur im vollen Lauf, sonst schaukeln sich Beobachter und Skalierung auf): Gegner sollen mindestens mit FG_PREF_Z passen -> Grenze nach links schieben (soweit die Helden Platz lassen)
    const kids = [...es.children].filter(x => x.offsetParent !== null && !x.classList.contains('fly'));
    const gp = parseFloat(getComputedStyle(es).columnGap) || 0;
    const need = fgWidth(kids, gp);
    let L = FG_E_LEFT;
    if(need > 0){ const want = 1280 - (parseFloat(es.style.right) || FG_E_RIGHT) - need / FG_PREF_Z; L = Math.max(Math.ceil(h[1] + FG_GAP), Math.min(FG_E_LEFT, Math.floor(want))); }
    /* 06.12.: ganze Pixel + 3 px Toleranz. h[1] kommt aus den Bounding-Boxen der (wippenden) Helden -> sonst wandert die Grenze bei jedem Status-/Hover-Update um Bruchteile,
       die Gegnerhälfte wird minimal breiter/schmaler und umbrechende Namen (Bosse) ändern die Einheitenbreite: Gegner zucken 1 px seitlich. */
    { const cl = parseFloat(es.style.left); if(L !== FG_E_LEFT && !isNaN(cl) && Math.abs(L - cl) <= 3 && cl >= h[1] + FG_GAP - 3) L = cl; }
    const v = L === FG_E_LEFT ? '' : L + 'px';
    if(es.style.left !== v){ es.style.left = v; fgBase(); }
  }
  /* 12.12.: Gegner rutschten 20 px hin und her (Scarab Queen + Eier, 4 Helden): h[1] wippt mit den Helden um ~1 px, knapp an der Grenze
     sprang die Hälfte zwischen "mittig, Skalierung 1" und "rechtsbündig, Skalierung .995" (Abstand = halber freier Platz). Jetzt stufenlos:
     erst per padding-left nach rechts schieben (bleibt mittig, bis zum rechten Rand = rechtsbündige Lage), Änderungen unter 6 px Polster ignorieren;
     erst wenn der freie Platz nicht reicht, rechtsbündig + Skalierung (gleiche Lage an der Übergangsstelle). */
  if(es.style.justifyContent !== 'flex-end' && !(parseFloat(es.style.scale) < 1)){
    const e = fgExtent(es); if(!e) return;
    const kids = [...es.children].filter(x => x.offsetParent !== null && !x.classList.contains('fly'));
    const gp = parseFloat(getComputedStyle(es).columnGap) || 0, W = fgWidth(kids, gp);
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
/* 01.01. Groesse und Platz der Figurenreihe: eine Anpassung je echter Aenderung der Aufstellung.
   Frueher rechnete jede Status- oder Blockanzeige, jedes Beschwoeren (0,7 s lang je Bild) und jeder Tod die Reihe neu aus, mitten in Animationen und in mehreren
   Stufen: Die Gegner wurden sichtbar groesser und kleiner. Jetzt:
   - fgSolve rechnet die fertige Lage in einem Zug aus (ohne Zwischenbild) und faehrt einmal weich dorthin (nur scale/translate).
   - Gerechnet wird nur, wenn eine Einheit dazukommt oder geht. Aendern sich nur Anzeigen, prueft fgCheck gesammelt, ob etwas uebereinander liegt oder aus dem
     Bild ragt, und gibt nur dann Platz. Groesser wird die Reihe dabei nie.
   - Waehrend des Gegnerzugs wird die Reihe nie groesser (meist kommen gleich neue Gegner), das holt der Beginn der naechsten Runde einmal nach. */
const FGR = {e:'', p:'', rest:{}, mv:null, floor:0, luft:0, spr:0, busy:0, grow:0, viol:0, vt:0, skip:'', n:0, ids:new WeakMap(), auf:0, sz:new Map(), mr:new Map(), q:0};
const fgUnits = s => [...s.children].filter(x => x.classList.contains('unit') && !x.classList.contains('c3gone') && x.style.display !== 'none');
function fgSig(s){ const L = fgUnits(s).filter(x => !x.classList.contains('fly')).map(x => { let i = FGR.ids.get(x); if(!i) FGR.ids.set(x, i = ++FGR.n); const ph = /(?:^|\s)phase\d+/.exec(x.className); return i + (ph ? ph[0].trim() : ''); });
  return s.id === 'playerSide' ? L.sort().join() : L.join() + (s.classList.contains('crowd') ? 'c' : '') + (s.classList.contains('joined') ? 'j' : ''); }
function fgRest(s){                                                    // Ruhelage aus dem Layout, von laufenden Bewegungen unberuehrt
  const m = new Map(); for(const u of fgUnits(s)) m.set(u, u.offsetLeft + u.offsetWidth / 2);
  return {m, x:s.offsetLeft, w:s.offsetWidth, z:parseFloat(s.style.scale) || 1}; }
function fgNow(id){                                                    // sichtbare Lage jetzt, auch mitten in der letzten Bewegung
  const r = FGR.rest[id]; if(!r) return null;
  let p = 1; const mv = FGR.mv; if(mv) try { const t = mv.a.effect.getComputedTiming().progress; if(t != null) p = t; } catch(e){}
  const q = mv && mv[id], z = q ? q.z + (r.z - q.z) * p : r.z, right = id === 'enemySide', o = new Map();
  for(const [u, c] of r.m){ const tx = q && q.dx.get(u) ? q.dx.get(u) * (1 - p) : 0; o.set(u, right ? r.x + r.w - (r.w - c - tx) * z : r.x + (c + tx) * z); }
  return {z, o}; }
function fgStop(){ const mv = FGR.mv; if(!mv) return; FGR.mv = null; for(const a of mv.all) try { a.cancel(); } catch(e){} }
function fgPlay(from, sprites){
  const all = [], mv = {all}, T = {duration:560, easing:'cubic-bezier(.4,0,.2,1)'};
  for(const id of ['enemySide', 'playerSide']){ const f = from[id], r = FGR.rest[id], side = document.getElementById(id); if(!f || !r || !side) continue;
    const dx = new Map(), right = id === 'enemySide'; mv[id] = {z:f.z, dx};
    if(Math.abs(f.z - r.z) > .001) all.push(side.animate([{scale:String(f.z)}, {scale:String(r.z)}], T));
    for(const [u, c] of r.m){ const a = f.o.get(u); if(a == null || u.classList.contains('mdPuff') || u.classList.contains('mdAus')) continue;
      const d = right ? (a - r.x - r.w) / f.z + r.w - c : (a - r.x) / f.z - c; if(Math.abs(d) < .6) continue;
      dx.set(u, d); all.push(u.animate([{translate:d.toFixed(1) + 'px 0'}, {translate:'0 0'}], {...T, composite:'add'})); } }
  for(const [sp, z] of sprites) all.push(sp.animate([{scale:String(z)}, {scale:sp.style.scale || '1'}], T));
  if(!all.length) return;
  mv.a = all[0]; FGR.mv = mv;
  mv.a.finished.then(() => { if(FGR.mv === mv){ FGR.mv = null; fgSched(); } }, () => {});
}
const fgMoving = () => !!FGR.mv;
/* gleiche Elites (Mirage Djinn und Trugbilder) immer gleich gross, kleine Messunterschiede durch die Atembewegung aendern nichts */
function fgSprEven(es){ const G = {};
  for(const u of fgUnits(es)){ if(!u.classList.contains('elite') || u.classList.contains('dead')) continue; const k = fgKey(u), sp = u.querySelector('.sprite'); if(k && sp) (G[k] = G[k] || []).push(sp); }
  for(const k in G){ let v = Math.min(...G[k].map(sp => parseFloat(sp.style.scale) || 1)); const o = FGR.sz.get(k); if(o && v > o - .07) v = o; FGR.sz.set(k, v);
    for(const sp of G[k]) if(v < .999){ sp.style.transformOrigin = '50% 100%'; sp.style.scale = v.toFixed(3); sp.dataset.fgz = '1'; } else if(sp.dataset.fgz){ sp.style.scale = ''; delete sp.dataset.fgz; } } }
function fgSolve(mode, hold){                                          // mode: line (Aufstellung geaendert), tight (etwas ragt ueber), grow (aufgeschobenes Wachsen)
  const es = document.getElementById('enemySide'), ps = document.getElementById('playerSide');
  if(!es || !ps || FGR.busy || (!es.offsetParent && !ps.offsetParent)) return null;
  FGR.busy = 1; let play = null;
  try {
    const sp = fgSig(ps), re = FGR.rest.enemySide, E = fgUnits(es), fresh = !re || !!E.length && !E.some(u => re.m.has(u)), heroNew = sp !== FGR.p;
    const from = {enemySide:fresh ? null : fgNow('enemySide'), playerSide:fresh ? null : fgNow('playerSide')}, z0 = re ? re.z : 1;
    const spr0 = new Map(); if(!fresh) for(const u of E){ const s = u.querySelector('.sprite'); if(s && re.m.has(u)) spr0.set(s, parseFloat(s.style.scale) || 1); }
    fgStop(); const auf = fresh || FGR.auf;   // Kampfbeginn: die Endgroesse steht, bevor man etwas sieht
    if(auf && window.fitEnemyName) for(const e of S.enemies || []) fitEnemyName(e);
    /* Auftritte (summoned) fuer die Messung auf ihr Ende stellen, danach laufen sie an derselben Stelle weiter */
    const run = []; for(const u of [...E, ...fgUnits(ps)]) for(const a of u.getAnimations()) try { const t = a.effect.getComputedTiming(); if(a.playState === 'running' && isFinite(t.endTime) && a.animationName){ run.push([a, a.currentTime]); a.currentTime = t.endTime - .01; } } catch(e){}
    if(fresh){ FGR.sz.clear(); FGR.mr.clear(); }
    if(fresh || heroNew){ FGR.floor = 0; ps.style.columnGap = ''; ps.style.scale = ''; } else FGR.floor = parseFloat(ps.style.columnGap) || 0;
    FGR.luft = mode === 'tight' ? 1 : 0;
    for(const k of ['left', 'right', 'paddingLeft', 'paddingRight', 'scale', 'justifyContent']) es.style[k] = '';
    FGR.spr = mode === 'tight' ? 0 : 1;
    const key = () => es.style.cssText + '|' + ps.style.cssText;
    for(let i = 0, k = ''; i < 5; i++){ fgBase(); fieldGapFit(); if(!i && mode !== 'tight') fgSprEven(es); const n = key(); if(n === k) break; k = n; }
    const z1 = parseFloat(es.style.scale) || 1; FGR.grow = 0;
    if(!auf && z1 > z0){ const mehr = z1 - z0 >= .03, darf = mode === 'grow' || (mode === 'line' && S.phase === 'hero');
      if(!mehr || !darf){   // 02.01. Nutzer: die Reihe behaelt ihre Groesse, steht aber dort, wo sie in voller Groesse staende (Mitte), statt am rechten Rand zu kleben
        const K = [...es.children].filter(x => x.offsetParent !== null && !x.classList.contains('fly')), l = Math.min(...K.map(x => x.offsetLeft)), r = Math.max(...K.map(x => x.offsetLeft + x.offsetWidth)), D = (es.offsetWidth - (l + r) / 2) * z1;
        es.style.scale = z0.toFixed(3); es.style.justifyContent = 'flex-end'; es.style.transformOrigin = 'right bottom'; es.style.paddingLeft = ''; es.style.paddingRight = K.length ? Math.max(0, D / z0 - (r - l) / 2).toFixed(1) + 'px' : ''; FGR.grow = mehr ? 1 : 0; } }
    for(const [a, t] of run) try { a.currentTime = t; } catch(e){}
    FGR.e = fgSig(es); FGR.p = sp; FGR.skip = ''; FGR.rest = {enemySide:fgRest(es), playerSide:fgRest(ps)};
    const still = auf || document.hidden || (typeof FASTFWD !== 'undefined' && FASTFWD) || (typeof gxOff === 'function' && gxOff());
    if(!still){ const L = [...spr0].filter(([s, z]) => s.isConnected && Math.abs((parseFloat(s.style.scale) || 1) - z) > .004); play = () => fgPlay(from, L); if(!hold){ play(); play = null; } }
    if(fresh && E.length) fgOpen(es);
  } catch(e){ console.warn('fieldgap', e); } finally { FGR.busy = 0; }
  return play;
}
/* Kampfbeginn: Absichten und Status kommen erst nach dem Aufbau dazu. Bis die Absichten stehen (ein bis drei Bilder, hoechstens 0,5 s) bleibt die Reihe unsichtbar, dann steht sie in Endgroesse da */
function fgOpen(es){ const t = performance.now(), nr = FGR.auf = ++FGR.n; let da = 0; es.style.visibility = 'hidden';
  const f = () => { if(FGR.auf !== nr) return; if((S.enemies || []).every(e => e.dead || e.intent)) da++;
    if(da < 2 && performance.now() - t < 500){ requestAnimationFrame(f); return; }
    fgSolve('line'); FGR.auf = 0; es.style.visibility = ''; }; requestAnimationFrame(f); }
function fgRowFit(hold){                                               // Einstieg fuer alle (fitEnemySide): nur eine geaenderte Aufstellung rechnet sofort, sonst wird gesammelt geprueft
  if(PREVIEW || FGR.busy) return null;
  const es = document.getElementById('enemySide'), ps = document.getElementById('playerSide'); if(!es || !ps) return null;
  if(fgSig(es) !== FGR.e || fgSig(ps) !== FGR.p) return fgSolve('line', hold);
  fgSched(); return null;
}
function fgNeed(side, sc, x0){ const U = fgUnits(side).filter(u => !u.classList.contains('dead') && !u.classList.contains('fled') && !u.classList.contains('fly')); if(U.length < 2 || side.classList.contains('joined')) return 0;
  const bx = U.map(u => fgUnitBoxes(u, sc, x0)); let n = 0; for(let j = 1; j < U.length; j++) for(const a of bx[j - 1]) for(const b of bx[j]) if(a.t < b.b && b.t < a.b) n = Math.max(n, a.r - b.l + FG_NB_GAP); return n; }
function fgCheck(){                                                    // Anzeigen haben sich geaendert: nur eingreifen, wenn wirklich etwas uebereinander liegt oder hinausragt
  if(PREVIEW || FGR.mv || FGR.busy || FGR.auf) return; const es = document.getElementById('enemySide'), ps = document.getElementById('playerSide'), st = document.getElementById('stage');
  if(!es || !ps || !st || !es.offsetParent || S.phase === 'fight') return;     // Boss-Intro: Kamerafahrt verzerrt die Messung, der Rundenbeginn prueft nach
  if(fgSig(es) !== FGR.e || fgSig(ps) !== FGR.p){ fgSolve('line'); return; }
  const r = st.getBoundingClientRect(), sc = r.width / 1280 || 1, h = fgExtent(ps), e = fgExtent(es);
  const v = [h && e ? h[1] + FG_GAP - 6 - e[0] : 0, e ? e[1] - (1280 - FG_MARGIN + 3) : 0, h ? h[1] - FG_HERO_MAX - 2 : 0, fgNeed(es, sc, r.left) - 1, fgNeed(ps, sc, r.left) - 1].map(x => Math.max(0, Math.round(x)));
  /* Ausfallschritte und Treffer verschieben Figuren nur kurz: Abstand der beiden Seiten erst beurteilen, wenn Ruhe ist, und nur eingreifen, wenn es bei der zweiten Messung noch so ist */
  if(v[0] || v[2]){ if(S.phase !== 'hero') v[0] = v[2] = 0; else if(busy()){ v[0] = v[2] = 0; FGR.viol = 0; clearTimeout(FGR.vt); FGR.vt = setTimeout(fgSched, 500); } }
  const arg = v.some(x => x > 0); if(arg && !FGR.viol){ FGR.viol = 1; clearTimeout(FGR.vt); FGR.vt = setTimeout(fgSched, 200); return; } FGR.viol = 0;
  if(arg){ const o = FGR.skip ? FGR.skip.split(',') : null; if(o && v.every((x, i) => x <= +o[i] + 3)) return; fgSolve('tight'); FGR.skip = v.join(); }   // mehr Platz gibt es nicht: erst wieder rechnen, wenn es deutlich enger wird
  else FGR.rest.playerSide = fgRest(ps);
}
let fgSched = () => {};
/* 26.12.: hoechstens alle 80 ms und erst nach dem fertigen Bild messen */
{ const mk = new MessageChannel(); mk.port1.onmessage = () => { FGR.q = 0; try { fgCheck(); } catch(e){} };
  fgSched = () => { if(FGR.q) return; FGR.q = setTimeout(() => requestAnimationFrame(() => mk.port2.postMessage(0)), 80); }; }
fitEnemySide = function(){ try { fgRowFit(); } catch(e){ console.warn('fieldgap', e); } };
{ const _sr = startRound; startRound = function(){ const r = _sr.apply(this, arguments); if(!PREVIEW) setTimeout(() => { if(FGR.grow) fgSolve('grow'); else fgSched(); }, 60); return r; }; }
setTimeout(() => {
    /* 20.12.: Leistung: Aenderungen ohne Wirkung auf die Masse ignorieren (gleicher Text/gleiche Klasse neu gesetzt, Effekt-Elemente ax/float/slash).
       24.12.: ebenso die Teile der Kartenanimationen und des Lichts. */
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
    for(const id of ['playerSide', 'enemySide']){ const s = document.getElementById(id); if(s) { new MutationObserver(ms => { if(!ms.every(noop)) fgSched(); }).observe(s, {childList:true, subtree:true, attributes:true, attributeFilter:['class'], attributeOldValue:true});
      s.addEventListener('animationend', ev => { if(!fxEl(ev.target)) fgSched(); }, true); } } }, 0);
