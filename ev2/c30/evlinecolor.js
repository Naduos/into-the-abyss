/* 08.12.: Event-Optionskarten: jede Textzeile (bei gemischten Zeilen jeder Satzteil) bekommt eine Farbe nach Wirkung.
   Schalter, standardmaessig AUS (Spiel bleibt dann unveraendert):
     window.EV_LINE_COLORS = true   (Konsole / vor dem Laden)   oder   localStorage 'abyssEvColors' = '1'
     evlSet(true|false)             schaltet zur Laufzeit um (auch die schon offene Karte)
   Klassen:  g = Vorteil (gruen, wie bisher)   b = Nachteil / Preis (gedecktes Rot)
             r = Belohnung als Ding: Gold, Edelstein, Karte (Gold)   n = neutral (normale Textfarbe)
   Die Einstufung steht ausdruecklich in EVL_TABLE (Event-Typ / Option-ID oder Name, je Zeile ein Eintrag):
     Eintrag mit 1 Zeichen = ganze Zeile, mit mehreren Zeichen = je ein Zeichen pro Satzteil (geteilt nach . ! ? : und vor " and chooses ");
     ist ein Eintrag kuerzer als die Zahl der Teile, gilt sein letztes Zeichen weiter.
   Nur Anzeige: Logik, Koop-Abstimmung und Texte bleiben unveraendert. Ohne Eintrag bleibt die Karte wie bisher. */
(function(){
  const EVL_TABLE = {
    // Wald
    'forge/Swing the hammer': ['g', 'g'],
    'arena/easy': ['nr'], 'arena/medium': ['nr'], 'arena/hard': ['br'],
    'anomaly/Enter the rift': ['n', 'g'],
    'spring/well': ['g'], 'spring/heart': ['g'], 'spring/prune': ['g'],
    'altar/thin': ['br'], 'altar/deep': ['br'], 'altar/vein': ['br'], 'altar/heart': ['br'],
    'hunt/wolf': ['n', 'r', 'g'], 'hunt/bear': ['n', 'r', 'g'], 'hunt/serpent': ['n', 'r', 'g'], 'hunt/falcon': ['n', 'r', 'g'],
    'stag/free': ['bbb', 'g'], 'stag/trophy': ['r', 'b'], 'stag/rob': ['n', 'r'],
    'fairyring/dance': ['gb'], 'fairyring/offer': ['br'], 'fairyring/swap': ['brn'],
    // Nacht
    'bargain/t1': ['br'], 'bargain/t2': ['br'], 'bargain/t3': ['br'],
    'manor/door0': ['n'], 'manor/door1': ['n'],
    'ferry/copper': ['b', 'g'], 'ferry/silver': ['b', 'g'], 'ferry/gold': ['b', 'g'],
    'embrace/taste': ['g', 'b'], 'embrace/embrace': ['g', 'b'], 'embrace/refuse': ['n'],
    'sleeplessbell/silence': ['n', 'r'], 'sleeplessbell/ring': ['br', 'b'], 'sleeplessbell/pray': ['g', 'b'],
    // Gebirge
    'mine/dig': ['n'],
    'guild/A few coins': ['n'], 'guild/A small stack': ['n'], 'guild/A generous gift': ['n'], 'guild/Empty the purse': ['n'],
    'golem/feed': ['b', 'gr'], 'golem/smash': ['n', 'r'],
    'avalanche/dig': ['b', 'n'], 'avalanche/wait': ['b'], 'avalanche/long': ['b', 'n'],
    // Wueste
    'oasis/rest': ['g'], 'oasis/water': ['g', 'g'], 'oasis/forage': ['r'], 'oasis/scout': ['g'], 'oasis/pray': ['g', 'n'],
    'djinn/power': ['g', 'b'], 'djinn/riches': ['r', 'b'], 'djinn/swiftness': ['g', 'b'], 'djinn/brilliance': ['g', 'b'], 'djinn/protection': ['g', 'b'],
    'caravan/escort': ['br', 'g'], 'caravan/rob': ['r', 'b'],
    'quicksand/rope': ['b'], 'quicksand/pull': ['b'], 'quicksand/sacrifice': ['b'],
    'glassstorm/walk': ['bg'], 'glassstorm/statue': ['rb'], 'glassstorm/shelter': ['g'],
    // Citadel
    'buddy/Build a Buddy': ['n'],
    'fortune/fpull': ['n'], 'fortune/fwalk': ['n'],
    'pawn/card': ['nng'], 'pawn/gem': ['ngn'], 'pawn/leave': ['n'],
    'tram/ride': ['g', 'nb'], 'tram/tunnel': ['nb', 'nr'], 'tram/leave': ['n'],
    'replicator/careful': ['bgn'], 'replicator/over': ['gbb'], 'replicator/recycle': ['g'], 'replicator/leave': ['n']
  };
  const CLS = {g: 'evl-g', b: 'evl-b', r: 'evl-r', n: 'evl-n'};
  const CARD = '.ev2-obj, .evx-fight';
  const CUT = /(?<=[.!?:])(?=\s)|(?=\sand chooses )/;
  window.EVL_TABLE = EVL_TABLE; window.EVL_MISSING = window.EVL_MISSING || {};
  let obs = null, tick = 0;
  const st = document.createElement('style');
  st.textContent = `.evl-on .evl-g{color:#7dff8a!important}.evl-on .evl-b{color:#f08a7c!important}.evl-on .evl-r{color:#ffd36a!important}.evl-on .evl-n{color:#e0d6c8!important}
.evl-on bdi.evl-g,.evl-on bdi.evl-b,.evl-on bdi.evl-r,.evl-on bdi.evl-n{unicode-bidi:normal}`;
  document.head.appendChild(st);
  const pick = (spec, i) => spec.length === 1 ? spec : spec[Math.min(i, spec.length - 1)];
  function paintLine(span, spec){
    span.dataset.evl = '1';
    if(spec.length === 1){ span.classList.add(CLS[spec]); return; }
    const kids = [...span.childNodes]; let i = 0;
    kids.forEach(n => {
      if(n.nodeType === 3){
        if(!n.nodeValue.trim()) return;
        const parts = n.nodeValue.split(CUT).filter(p => p.length), frag = document.createDocumentFragment();
        parts.forEach(p => { if(!p.trim()){ frag.appendChild(document.createTextNode(p)); return; } const e = document.createElement('bdi'); e.className = CLS[pick(spec, i++)]; e.textContent = p; frag.appendChild(e); });
        span.replaceChild(frag, n);
      } else if(n.nodeType === 1 && n.tagName !== 'BR'){ n.classList.add(CLS[pick(spec, i++)]); }
    });
  }
  function paintCard(el){
    if(el.dataset.evl === '1' && !el.querySelector(':scope > span:not([data-evl])')) return;
    el.dataset.evl = '1';
    const t = typeof S !== 'undefined' && S.event ? S.event.type : '', b = el.querySelector(':scope > b'), nm = b ? b.textContent.trim() : '';
    const key = el.dataset.v || el.dataset.op || '';
    const spec = EVL_TABLE[t + '/' + key] || EVL_TABLE[t + '/' + nm];
    const spans = [...el.querySelectorAll(':scope > span')].filter(s => !s.dataset.evl);
    if(!spec){ if(spans.length) window.EVL_MISSING[t + '/' + (key || nm)] = spans.length; return; }
    const all = [...el.querySelectorAll(':scope > span')];
    spans.forEach(s => { const i = all.indexOf(s); const sp = spec[Math.min(i, spec.length - 1)]; if(sp) paintLine(s, sp); });
  }
  function scan(){
    tick = 0; if(!window.EV_LINE_COLORS) return;
    const rs = document.getElementById('roomScreen'); if(!rs) return;
    if(obs) obs.disconnect();
    try { rs.querySelectorAll(CARD).forEach(paintCard); } catch(e){}
    if(obs) obs.observe(rs, {childList: true, subtree: true});
  }
  function evlSet(on){
    window.EV_LINE_COLORS = !!on;
    document.documentElement.classList.toggle('evl-on', !!on);
    const rs = document.getElementById('roomScreen'); if(!rs) return;
    if(on){
      if(!obs) obs = new MutationObserver(() => { if(!tick) tick = requestAnimationFrame(scan); });
      scan();
    } else {
      if(obs){ obs.disconnect(); obs = null; }
      rs.querySelectorAll('bdi.evl-g, bdi.evl-b, bdi.evl-r, bdi.evl-n').forEach(e => e.replaceWith(document.createTextNode(e.textContent)));
      rs.querySelectorAll('[data-evl]').forEach(e => { e.removeAttribute('data-evl'); e.classList.remove('evl-g', 'evl-b', 'evl-r', 'evl-n'); });
    }
  }
  window.evlSet = evlSet;
  if(window.EV_LINE_COLORS === undefined){ let v = false; try { v = localStorage.getItem('abyssEvColors') === '1'; } catch(e){} window.EV_LINE_COLORS = v; }
  if(window.EV_LINE_COLORS) evlSet(true);
})();
