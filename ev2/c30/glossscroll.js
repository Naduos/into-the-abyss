/* Glossar: jede Ebene (Uebersicht, Subklasse, Tabs) merkt sich ihre Scroll-Position; "Zurueck" stellt sie wieder her */
(function(){
  const POS = {}; let cur = null;   // cur = {key, depth}
  const _sg = showGlossary;
  showGlossary = function(tab = 'cards', sub = null){
    const g = document.getElementById('vGrid'), vw = document.getElementById('viewer');
    const open = vw && vw.classList.contains('show') && document.getElementById('vTitle').textContent === 'Glossary';
    if(!open) cur = null;
    const key = tab + '|' + (sub || ''), depth = (tab === 'cards' && sub) ? 1 : 0;
    const old = cur; let y = null;
    if(old && old.key !== key){
      POS[old.key] = g.scrollTop;
      if(old.depth > depth && old.tab === tab) y = POS[key] || 0;      // zurueck auf die hoehere Ebene
      else delete POS[key];
    }
    const r = _sg.call(this, tab, sub);
    cur = {key, depth, tab};
    if(y != null){ const set = () => { g.scrollTop = y; }; set(); requestAnimationFrame(() => { set(); requestAnimationFrame(set); }); }
    return r;
  };
})();
