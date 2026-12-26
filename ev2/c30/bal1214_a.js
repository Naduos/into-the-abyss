/* ---------- Balance 14.12. Gruppe A: Eldritch (Acolyte), Executioner/Nightblade (Assassin), Barbar (Blut), Celestial ----------
   Nur Werte der Grundversion; Upgrade/Foil ziehen ueber die bestehenden up-Deltas und die Foil-Regeln mit. */
{
  const C = CARDS;
  const set = (k, f) => { const d = C[k]; if(d) f(d); };
  const cost = (k, v) => set(k, d => { d.cost = v; });
  // Buff-Karten: n und Text (Zahl im Text steht fuer Foil/Upgrade-Ersetzung in buffText)
  const buff = (k, n, from, to, upN, upText) => set(k, d => {
    d.buff = {...d.buff, n};
    d.buffText = d.buffText.replace(from, to);
    if(upText) d.upText = upText;
  });

  // ---- Eldritch / Acolyte ----
  set('evilthoughts', d => { d.corrupt = 2; d.tiers = [[100, {corrupt:-2, draw:2}, 'Corruption → draw 2']]; });   // bei 100 bleibt es "statt Corruption: ziehen"
  set('fleshforgotten', d => { d.draw = 2; });
  set('steadfast', d => { d.sanity = 10; });
  set('ac2_manymouths', d => { d.cost = 4; d.upText = 'Costs 3'; });
  set('ac2_ceaseless', d => { d.up = {cost:-1, initiate:true}; d.upText = 'Costs 1, gains Initiate'; });
  set('ac2_litany', d => { d.draw = 1; });
  buff('embracevoid', 5, 'deal 3 damage', 'deal 5 damage');
  set('anchorwill', d => { d.oncePerRun = true; });

  // ---- Assassin / Nightblade und Executioner ----
  cost('thousandcuts', 4);
  buff('sq_cadence', 4, 'takes 3 damage', 'takes 4 damage');
  buff('huntersmark', 10, 'deal 8 more damage', 'deal 10 more damage', 0, '+13 damage');
  { const g = GLOSS_STATUS.find(x => x[0] === 'huntedIcon' && x[1] === "Hunter's Mark (Buff)"); if(g) g[2] = g[2].replace('8 more damage (upgraded 11)', '10 more damage (upgraded 13)'); }
  buff('sq_endless', 5, 'deal 3 more damage', 'deal 5 more damage');
  cost('sq_perfect', 2); set('sq_perfect', d => { d.upText = 'Costs 1'; });
  cost('sq_final', 2);

  // ---- Barbar / Blut ----
  set('bloodletting', d => { d.kx = {...d.kx, selfBleed:6}; d.upText = 'Lose 3 HP, Bleed 7, 2 Energy'; });
  set('battlerhythm', d => { d.kx = {...d.kx, nextDmg:8}; d.upText = '+13 damage'; });
  cost('bunstoppable', 2);
  buff('bloodrage', 6, 'gain +5 damage', 'gain +6 damage', 0, '+8 damage');
  cost('reservoir', 3);
  cost('warpath', 1);
  cost('lastdrop', 3);

  // ---- Celestial / Mage-Licht ----
  set('astralinfusion', d => { d.ax = {...d.ax, infuse:8}; d.upText = '+11'; });
  set('starbound', d => { d.ax = {...d.ax, promise:5}; d.upText = '+6'; });
  cost('divinerest', 3);
  cost('aegisseraph', 2);
  set('eclipse', d => { d.heal = 15; d.upText = 'Heal 19, 60%'; });
}

/* Mark of the Deep: bei 100 Corruption wird die Karte zur Power "Gain 4 Block at the start of each of your turns" (Statuswert fortify).
   Die Karte tauscht ihre Definition (cardD), damit Text, Upgrade (+1), Foil und Anwendung ohne Sonderlogik stimmen. */
{
  const base = CARDS.deepmark;
  if(base){
    base.tiers = [[100, {}, 'Block every turn instead']];
    const alt = {...base, buff:{key:'fortify', n:4}, buffText:'Gain 4 Block at the start of each of your turns.', up:{buffN:1}, upText:'+1 Block'};
    const _cd = cardD;
    cardD = function(c){
      const d = _cd.apply(this, arguments);
      return d === base && corruptionOf() >= 100 ? alt : d;
    };
  }
}

/* Anchor of Will: nur einmal pro Run zu finden (Pool-Filter). Gefunden = je im Deck gewesen oder gespielt (S.onceFound). */
{
  const once = k => !!(CARDS[k] && CARDS[k].oncePerRun);
  const scan = () => { try {
    if(!S || !S.heroes) return;
    S.onceFound = S.onceFound || {};
    for(const id in S.heroes) for(const c of (S.heroes[id].deck || [])) if(once(c.key)) S.onceFound[c.key] = 1;
  } catch(e){} };
  const _cp = cardPool;
  cardPool = function(){ scan(); const L = _cp.apply(this, arguments); return L.filter(k => !(once(k) && S.onceFound && S.onceFound[k])); };
  { const _em = enterMap; enterMap = function(){ scan(); return _em.apply(this, arguments); }; }
  { const _sf = startFight; startFight = function(){ scan(); return _sf.apply(this, arguments); }; }
}
