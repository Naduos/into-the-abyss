['wexecute','garenaexec','c3_slowsunrise'].map(k=>[false,true].map(f=>cardDesc({...newCard(k),foil:f})).join(' || ')).join('\n')
