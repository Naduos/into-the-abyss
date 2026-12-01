/* 01.12.: Encore! (Diss Rapper) kostet IMMER 2 Energie – Upgrade und Foil senken die Kosten nicht.
   Upgrade: +3 Cheer (data.js). Foil: zieht stattdessen 1 Karte (Foil-Kostensenkung wird zurueckgenommen). */
{ const _stE = stats; stats = function(c){
    const s = _stE.apply(this, arguments);
    try { if(c && c.key === 'sgdencore' && s){
      if(s.foilCost){ s.cost += 1; delete s.foilCost; if(!s.foilDraw){ s.draw = (s.draw || 0) + 1; s.foilDraw = true; } }
    } } catch(e){}
    return s; }; }
