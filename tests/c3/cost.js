['chainreaction','explodetip','gshieldstrike'].map(k=>k+':'+stats(newCard(k)).cost+'/'+stats({...newCard(k),upgraded:true}).cost + ' ' + !!CARDS[k].needsTarget).join(' ')
