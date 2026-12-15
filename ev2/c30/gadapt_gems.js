/* Battle Adaptation (gadapt): Auswahl-Optionen zeigen die Werte nach Edelsteinen (stats(c).kx.adaptDmg/adaptBlk tragen schon die Gem-Werte). */
function glAdaptTxt(st, o){ const x = st && st.kx; if(x && x.adapt){ if(o.id === 'gOff') return `Your next 2 Attacks deal +${x.adaptDmg} damage.`; if(o.id === 'gDef') return `Gain ${x.adaptBlk} Block.`; } return o.text; }
