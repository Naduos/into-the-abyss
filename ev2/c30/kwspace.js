/* === Hover-Schluesselwoerter (21.12., Kartenaudit): showKeywords liest dEl.textContent. Dort klebt das letzte Wort einer Zeile am naechsten
   Block ("...becomes VulnerableSingle enemy"), \b greift nicht -> gelbes Wort ohne Tooltip (voidgaze, madwhisper).
   Huelle um cardKeywords: zusaetzlich mit dem Kartentext aus cardDesc (Tags -> Leerzeichen, wie kwHighlight) pruefen und fehlende Eintraege ergaenzen.
   Spirit-Karten (sp_*): "Fading" steht gelb im Text, bekam aber nie einen Tooltip -> c3kw. */
{
const _ck = cardKeywords; let busy = false;
cardKeywords = function(c, txt){
  const r = _ck.apply(this, arguments);
  if(busy) return r;       // cardDesc ruft ueber kwHighlight wieder cardKeywords auf
  busy = true;
  try {
    if(c && c.key && typeof txt === 'string' && txt){
      const sp = String(cardDesc(c)).replace(/<[^>]+>/g, ' ');
      if(sp.replace(/\s+/g, '') === txt.replace(/\s+/g, '')){      // nur wenn es derselbe Kartentext ist (nicht Vorschau-/Sondertexte)
        for(const g of _ck.call(this, c, sp)) if(g && !r.some(x => x && x[1] === g[1])) r.push(g);
      }
    }
  } catch(e){}
  busy = false;
  return r;
};
['sp_wolf', 'sp_bear', 'sp_deer', 'sp_raven', 'sp_spider'].forEach(k => { const d = CARDS[k]; if(d) d.c3kw = [...new Set([...(d.c3kw || []), 'Fading'])]; });
}
