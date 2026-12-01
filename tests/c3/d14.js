(() => { const o = []; const G = (type, tier, fl) => ({type, tier, fleeting:!!fl});
 const T = (k, gems) => { const c = {...newCard(k), gems}; const s = stats(c); return `${CARDS[k].name}${gems.map(g => ' +' + g.type + g.tier + (g.fleeting ? 'F' : '')).join('')}: dmg ${s.dmg}×${s.hits||1} poison ${s.poison||0} burn ${s.burn||0} | ${cardDesc(c).replace(/<[^>]+>/g, '').slice(0, 110)}`; };
 const single = Object.keys(CARDS).find(k => CARDS[k].type === 'attack' && CARDS[k].dmg >= 6 && !CARDS[k].hits && !CARDS[k].aoe && !CARDS[k].custom && !CARDS[k].random && CARDS[k].char === 'ranger');
 const multi = Object.keys(CARDS).find(k => CARDS[k].type === 'attack' && CARDS[k].hits === 3 && !CARDS[k].custom && CARDS[k].char === 'ranger');
 const area = Object.keys(CARDS).find(k => CARDS[k].type === 'attack' && CARDS[k].aoe && !CARDS[k].hits && !CARDS[k].custom && CARDS[k].char === 'ranger');
 const skill = Object.keys(CARDS).find(k => CARDS[k].type === 'skill' && CARDS[k].poison && !CARDS[k].custom);
 for(const k of [single, multi, area]){ o.push(T(k, [])); o.push(T(k, [G('damage', 4)])); o.push(T(k, [G('poison', 3)])); o.push(T(k, [G('damage', 4, 1)])); }
 o.push(T(skill, [])); o.push(T(skill, [G('poison', 3)]));
 o.push('tile: ' + gemFx(G('damage', 4)) + ' | ' + gemFx(G('poison', 3, 1)) + ' | ' + gemFx(G('ragegem', 5)) + ' | ' + gemFx(G('riftgem', 4)) + ' | ' + gemFx(G('paybackgem', 5)));
 return o.join('\n'); })()
