/* Battle Adaptation (gadapt): Auswahl-Optionen zeigen die Werte nach Edelsteinen (stats(c).kx.adaptDmg/adaptBlk tragen schon die Gem-Werte). */
function glAdaptTxt(st, o){ const x = st && st.kx; if(x && x.adapt){ if(o.id === 'gOff') return `Your next 2 damage cards deal +${x.adaptDmg} damage.`; if(o.id === 'gDef') return `Gain ${x.adaptBlk} Block.`; } return o.text; }

/* Lightning: Filtertext. Der Filter selbst (attackOnly -> Karte braucht direkten Schaden) bleibt. */
GEM_TYPES.lightning.onlyLabel = 'Cards that deal damage';
{ const _csL = canSocket; canSocket = function(c, g){ const r = _csL.apply(this, arguments); return (r === 'Attacks only' && g && g.type === 'lightning') ? 'Needs a card that deals damage' : r; }; }
