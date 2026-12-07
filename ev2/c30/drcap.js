/* 08.12. (Nutzer): Damage Reduction stapelt nur noch bis 50 % (vorher 75 %). Gilt fuer alle Quellen zusammen
   (Veil, Wings, Ironless, Ursine Bulwark/m2dr, Grove-Bonus) und fuer Ironless beim HP-Verlust. Text im Glossar/Keyword angepasst. */
const DR_CAP = 50;
{ const _d = m2DrPct; m2DrPct = function(t){ return Math.min(DR_CAP, _d.apply(this, arguments) || 0); }; }
{ const _k = krDrIn; krDrIn = function(t, amount){ return t && t.hero && t.status && t.status.ironless && amount > 0 ? Math.round(amount * (1 - Math.min(DR_CAP, t.status.ironless) / 100)) : _k.apply(this, arguments); }; }
try { for(const g of GLOSS_STATUS) if(g[1] === 'Damage Reduction') g[2] = 'The hero takes a percentage less damage (Veil until your next turn, Wings for the whole fight). All sources stack up to at most 50%.'; } catch(e){}
try { const v = STATUS.veil && STATUS.veil.tip; if(v) STATUS.veil.tip = n => `Veil: takes ${Math.min(DR_CAP, n)}% less damage until your next turn. Damage Reduction stacks up to 50%.`; } catch(e){}
