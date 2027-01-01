/* Mindestangebot im Shop (Nutzer 01.01.2027): 1 Gem ab Rare, ab Biom 3 ab Epic, und 1 Karte ab Epic. Fehlt etwas, ersetzt es das schwaechste Angebot.
   Der Gem liegt immer unter den ersten 3 (die Karawane zeigt nur 3). Laeuft vor den Rabatten, Preise wie ueblich. */
function shopGuarantee(h, pool, cards, gems, price){
  const RI = k => RARITY_ORDER.indexOf(CARDS[k].rarity), need = (S.biomeIdx || 0) >= 2 ? 4 : 3;
  const low = (L, v) => { const m = Math.min(...L.map(v)), c = L.map((x, i) => i).filter(i => v(L[i]) === m); return pick(c); };
  if(!cards.some(c => RI(c.key) >= 3)){
    const free = r => pool.filter(k => CARDS[k].rarity === r && !cards.some(c => c.key === k)), ep = free('epic'), L = ep.length ? ep : free('legendary');
    if(L.length){ const key = pick(L); cards[cards.length ? low(cards, c => RI(c.key)) : 0] = {key, price:price(CARDS[key].rarity), sold:false, foil:rollFoil()}; } }
  const g3 = gems.slice(0, 3);
  if(!g3.some(o => o.gem.tier >= need)){
    const type = pick(GEM_ORDER.filter(t => gemFits(t, need))), T = GEM_TYPES[type], gem = {id:uid++, type, tier:need, fleeting:!!T.onlyFleet || (!T.noFleet && rng() < FLEET_CHANCE)};
    gems[g3.length ? low(g3, o => o.gem.tier) : 0] = {gem, price:price(gemRarity(gem)), sold:false}; }
}
