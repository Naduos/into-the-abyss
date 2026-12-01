Object.keys(CARDS).filter(k=>CARDS[k].spec==='knockout').map(k=>k+':'+CARDS[k].name+':'+CARDS[k].type+':'+!!CARD_ART[k]).join('\n')
