// 09.12.: Gem-Namen im Kartentitel. Die 2 ranghoechsten Gems (Stufe, bei Gleichstand Sockelreihenfolge) bestimmen Namen UND Bildeffekte (gemart.js
// nutzt GEMNAMES.pick). Wortreihenfolge fest (Klassen-Gem vor allgemeinem, sonst Reihenfolge in GEM_TYPES), damit A+B = B+A. 4 Gem-Typen = Mythic, 5 = Godforged.
// Doppelwort-Schutz: gleicht ein Vorsatz dem ersten Wort des Kartennamens, entfaellt er. Nur Anzeige, keine Logik haengt am Namen.
const GEMNAMES = (() => {
  const ADJ = {poison:'Envenomed', foilgem:'Gleaming', holygem:'Hallowed', bloodgem:'Blooded', shadowgem:'Veiled', toxingem:'Noxious', pyregem:'Kindled',
    glaciergem:'Icebound', stormgem:'Stormborn', markgem:'Stalking', depthgem:'Crushing', summongem:"Summoner's", aegisgem:'Sheltering', arenagem:"Victor's",
    snipergem:'Keen', galegem:'Gusting', collectgem:"Collector's", spreadgem:'Creeping', tidegem:'Flooding', reveriegem:'Lingering', bloodpactgem:'Sworn',
    finalegem:'Closing', gamblegem:"Gambler's", nimbusgem:'Thunderhead'};
  for(const k in ADJ) if(GEM_TYPES[k]) GEM_TYPES[k].adj = ADJ[k];
  const PN = {'ice+lightning':'Hailstorm', 'cuts+energy':'Blitzing', 'poison+radius':'Miasmic', 'protection+infinite':'Unending', 'radius+energy':'Sweeping',
    'poison+protection':'Venomguard', 'damage+energy':'Empowered'};
  for(const k in PN) PAIR_NAMES[k] = PN[k];
  const idx = t => Object.keys(GEM_TYPES).indexOf(t);
  const rank = (gems) => {   // [[type, tier], ...] nach Rang absteigend, je Typ hoechste Stufe; Gleichstand = Sockelreihenfolge
    const m = new Map();
    (gems || []).forEach((g, i) => { if(!g || g.rune || !g.type || !GEM_TYPES[g.type]) return; const t = g.tier || GEM_TYPES[g.type].minTier || 2, o = m.get(g.type);
      if(!o) m.set(g.type, {t, i}); else if(t > o.t) o.t = t; });
    return [...m].map(([k, o]) => [k, o.t, o.i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(([k, t]) => [k, t]);
  };
  const pick = gems => rank(gems).slice(0, 2);
  const ordered = pk => pk.map(x => x[0]).sort((a, b) => (GEM_TYPES[b].spec ? 1 : 0) - (GEM_TYPES[a].spec ? 1 : 0) || idx(a) - idx(b));
  const first = s => String(s).split(' ')[0].toLowerCase();
  const prefix = (c, base) => {
    const all = rank(c.gems), ty = ordered(all.slice(0, 2)), n = all.length; if(!ty.length) return '';
    const f = first(base);
    let words;
    if(ty.length === 1) words = [GEM_TYPES[ty[0]].adj];
    else { const p = PAIR_NAMES[ty[0] + '+' + ty[1]] || PAIR_NAMES[ty[1] + '+' + ty[0]]; words = p ? [p] : [GEM_TYPES[ty[0]].adj, GEM_TYPES[ty[1]].adj]; }
    words = words.filter(w => first(w) !== f);
    return [n >= 5 ? 'Godforged' : n === 4 ? 'Mythic' : '', ...words].filter(Boolean).join(' ');
  };
  return {ADJ, rank, pick, ordered, prefix};
})();
{ const _bn = baseCardName; baseCardName = function(c){
  if(!c || !c.gems || !c.gems.length) return _bn.apply(this, arguments);
  const base = _bn.call(this, {...c, gems: []}), p = GEMNAMES.prefix(c, base);
  return p ? `${p} ${base}` : base; }; }
// lange Titel mit Gems: mehr Abstand links (Kostenabzeichen verdeckt sonst den Anfang), ab 38 Zeichen Schrift kleiner (3 Zeilen im 34-px-Titelfeld)
{ const _mcGN = makeCard; makeCard = function(c){ const el = _mcGN.apply(this, arguments);
  try { const n = el.querySelector('.cname'); if(n && c && c.gems && c.gems.length){ const L = n.textContent.length; if(L > 13) n.style.paddingLeft = '30px'; if(L > 38) n.style.fontSize = '9.5px'; } } catch(e){}
  return el; }; }
