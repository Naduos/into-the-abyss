/* Glossar: Klassen (Uebersicht der Subklassen) alphabetisch nach angezeigtem Namen, Subklassen je Klasse ebenfalls; "Curse" bleibt am Ende */
(function(){
  const _sg = showGlossary;
  const cmp = (a, b) => a.localeCompare(b, 'en', {sensitivity: 'base'});
  showGlossary = function(tab = 'cards', sub = null){
    const r = _sg.apply(this, arguments);
    if(tab !== 'cards' || sub) return r;
    const g = document.getElementById('vGrid'); if(!g || !g.querySelector('.gspecs')) return r;
    const groups = [];
    g.querySelectorAll('.ghead:has(.gclass)').forEach(h => { const row = h.nextElementSibling; if(row && row.classList.contains('gspecs')) groups.push({h, row, n: h.textContent.trim()}); });
    if(groups.length < 2) return r;
    const anchor = document.createComment('gl'); groups[0].h.before(anchor);
    groups.forEach(x => { [...x.row.querySelectorAll('.gspec')].sort((a, b) => cmp(a.querySelector('b').textContent, b.querySelector('b').textContent)).forEach(b => x.row.appendChild(b)); });
    groups.sort((a, b) => cmp(a.n, b.n)).forEach(x => { anchor.before(x.h); anchor.before(x.row); });
    anchor.remove();
    return r;
  };
})();
