/* ===== OMMATHRA_GLITCH (10.12.): Handkarten, die Ommathra "remembered" hat, leuchten dezent violett und glitchen kurz =====
   Gilt nur fuer Karten mit direkter Quelle card:<Key> und Resistenz > 0 gegen den Helden, dessen Hand gezeigt wird
   (peekHero() || activeHero(), wie die Augen-Siegel in ommathra_mem.js). DoT-/Thorns-/Diener-Quellen leuchten NICHT
   auf Karten: der Treffer der Karte selbst wird dadurch nicht schwaecher (Anzeige dafuer: Status omRemembered am Helden).
   Aktualisierung: haengt hinter renderHand; OMMEM.sync (Lock-Lernen, Phase-4-Lernen, Kristall-Reset) ruft renderHand.
   Optik: statischer Rahmen-Glow (kein Dauer-Repaint). Alle 1,5-2 s je Karte (zufaellig versetzt) ein Glitch von 160-240 ms:
   zwei horizontale Scheiben-Kopien verschoben, Rot/Cyan-Saum (Chromatic Aberration), leichtes Zittern, eine Scanlinie.
   Nur transform/opacity per WAAPI; die Kopien existieren nur waehrend des Glitches. Kein Klang, kein Schwebetext. */
(() => {
const KEY = 'b_ommathra';
const NEXT = new Map();
const SEEN = new Set();                       // Karten-ids, die schon leuchteten: Neuaufbau der Hand blendet nicht erneut ein                       // Karten-id -> naechster Glitch (performance.now)
let timer = 0;
const boss = () => (S.enemies || []).find(o => o.key === KEY);
const pctFor = (e, hid, key) => { const R = e && e.mem && e.mem.R && e.mem.R[hid]; return (R && R['card:' + key]) || 0; };
const reduce = () => { try { return gxOff() || FASTFWD; } catch(x){ return false; } };
const rnd = (a, b) => a + Math.random() * (b - a);

function apply(){
  let any = false;
  try {
    const e = boss(), ok = e && !e.dead && e.mem && !PREVIEW && S.phase === 'hero', h = ok ? (peekHero() || activeHero()) : null;
    document.querySelectorAll('#hand > .card').forEach(el => {
      const c = el._card, on = !!(h && c && pctFor(e, h.id, c.key) > 0);
      if(on){ any = true;
        if(!el.classList.contains('omrem')){ el.classList.add('omrem'); if(!el.querySelector(':scope > .omgl')) el.insertAdjacentHTML('beforeend', `<i class="omgl${SEEN.has(c.id) ? '' : ' omglin'}"></i>`); SEEN.add(c.id); }
        if(!NEXT.has(c.id)) NEXT.set(c.id, performance.now() + rnd(300, 1900));
      } else if(el.classList.contains('omrem')){ el.classList.remove('omrem'); el.querySelectorAll(':scope > .omgl, :scope > .omgx').forEach(x => x.remove()); }
    });
  } catch(x){}
  if(!any){ NEXT.clear(); SEEN.clear(); }
  if(any && !timer) timer = setTimeout(tick, 120);
}

function tick(){
  timer = 0;
  const els = [...document.querySelectorAll('#hand > .card.omrem')];
  if(!els.length){ NEXT.clear(); return; }
  const now = performance.now(), live = new Set();
  for(const el of els){ const c = el._card; if(!c) continue; live.add(c.id);
    const due = NEXT.get(c.id); if(due == null){ NEXT.set(c.id, now + rnd(300, 1900)); continue; }
    if(now >= due){ NEXT.set(c.id, now + rnd(1500, 2000)); if(OMGLITCH.auto && !document.hidden && !reduce() && !el.classList.contains('dragging')) glitch(el); } }
  for(const k of [...NEXT.keys()]) if(!live.has(k)) NEXT.delete(k);
  timer = setTimeout(tick, 120);
}

const STRIP = ['omrem', 'unplayable', 'selected', 'keephov', 'dragging', 'drawn', 'fx2new', 'decreeViol', 'spectate'];
function copy(el){
  const k = el.cloneNode(true);
  k.querySelectorAll('.omgl, .omgx, .ckey').forEach(x => x.remove());
  STRIP.forEach(s => k.classList.remove(s)); k.classList.add('omgxk');
  k.removeAttribute('id'); k.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
  return k;
}
function glitch(el){
  if(el.querySelector(':scope > .omgx')) return;
  const D = Math.round(rnd(160, 240)), box = document.createElement('div'); box.className = 'omgx'; box._t = performance.now();
  const sgn = Math.random() < .5 ? -1 : 1, kids = [];
  // Rot/Cyan-Saum: zwei getoente Vollkopien, gegenlaeufig versetzt, nur im ersten Teil sichtbar
  for(const [cls, dx] of [['omgxr', 2.2 * sgn], ['omgxc', -2.2 * sgn]]){ const k = copy(el); k.classList.add(cls); box.appendChild(k);
    kids.push([k, [{opacity:0, transform:'translateX(0)'}, {opacity:.32, transform:`translateX(${dx}px)`, offset:.15}, {opacity:.18, transform:`translateX(${dx * .6}px)`, offset:.55}, {opacity:0, transform:'translateX(0)'}]]); }
  // zwei horizontale Scheiben
  const y1 = rnd(12, 62), h1 = rnd(7, 15), y2 = Math.min(90, y1 + h1 + rnd(6, 24)), h2 = rnd(4, 9), d1 = rnd(5, 9) * sgn, d2 = -rnd(3, 6) * sgn;
  for(const [y, hh, dx] of [[y1, h1, d1], [y2, h2, d2]]){ const k = copy(el); k.style.setProperty('clip-path', `inset(${y.toFixed(1)}% -12px ${Math.max(0, 100 - y - hh).toFixed(1)}% -12px)`); box.appendChild(k);
    kids.push([k, [{opacity:1, transform:'translateX(0)'}, {transform:`translateX(${dx}px)`, offset:.12}, {transform:`translateX(${(-dx * .35).toFixed(1)}px)`, offset:.45}, {transform:`translateX(${(dx * .6).toFixed(1)}px)`, offset:.7}, {opacity:1, transform:'translateX(0)'}]]); }
  // Scanlinie
  const ln = document.createElement('i'); ln.className = 'omgxl'; ln.style.top = rnd(15, 85).toFixed(1) + '%'; box.appendChild(ln);
  kids.push([ln, [{opacity:0, transform:'translateY(0)'}, {opacity:.9, offset:.2}, {opacity:.5, transform:`translateY(${(rnd(14, 30) * (Math.random() < .5 ? -1 : 1)).toFixed(0)}px)`, offset:.6}, {opacity:0, transform:'translateY(0)'}]]);
  el.appendChild(box);
  let done = 0; const fin = () => { if(++done >= kids.length + 1) box.remove(); };
  for(const [k, kf] of kids){ try { const a = k.animate(kf, {duration:D, easing:'steps(6, end)'}); a.onfinish = fin; a.oncancel = fin; } catch(x){ fin(); } }
  try { const j = rnd(1.2, 2.2) * sgn, a = el.animate([{translate:'0 0'}, {translate:`${j}px 0`}, {translate:`${-j * .7}px 0.5px`}, {translate:`${j * .4}px 0`}, {translate:'0 0'}], {duration:D, easing:'steps(5, end)', composite:'add'}); a.onfinish = fin; a.oncancel = fin; } catch(x){ fin(); }
  setTimeout(() => { if(OMGLITCH.auto) box.remove(); }, D + 200);   // Sicherung; im Testmodus (auto=false) raeumt finish() auf
}

{ const _rh = renderHand; renderHand = function(){ const r = _rh.apply(this, arguments); apply(); return r; }; }
globalThis.OMGLITCH = {apply, glitch, auto:true};               // auto=false: Tests steuern die Glitches selbst (Bild fuer Bild)
})();
