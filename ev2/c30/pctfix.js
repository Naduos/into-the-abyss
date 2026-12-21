/* === Forbidden One (21.12.): keine Dezimalprozent (Regel 5). Normal +2% Schaden je 4 Corruption, Foil +3% (gleiche Mathe wie vorher 0,5% / 0,75% je Corruption,
   nur in Vierer-Schritten). Engine: ev2/c30.py (Zeile mit 'forbidden'). Hier Kartentext, Statustipp, Glossar. */
{
CARDS.forbiddenone.buffText = 'All your cards gain Vanish and deal +2% damage per 4 Corruption.';
STATUS.forbidden.tip = (n, u) => { const k = u && u.status && u.status.forbidden ? bcp(u, 'forbidden') : 1;
  return `The Forbidden One (buff): all his cards have Vanish and deal +${Math.round(2 * k)}% damage per 4 Corruption (now +${Math.round(2 * k * Math.floor(corruptionOf() / 4))}%).`; };
const g = GLOSS_STATUS.find(x => x[1] === 'The Forbidden One (Buff)'); if(g) g[2] = 'Until the end of the fight: all his cards have Vanish and deal +2% damage per 4 Corruption (+50% at 100).';
}
