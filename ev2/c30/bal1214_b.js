/* === Balance 14.12. (Gruppe B): Ranger, Plaguedoctor, Bard/Rock, Druide ===
   Werte der Grundkarte; Upgrade bleibt im selben Abstand (up-Deltas unveraendert). Laeuft nach archer.py/plague.py. */
(() => {
  const C = CARDS, has = k => !!C[k];
  const set = (k, o) => { if(has(k)) Object.assign(C[k], o); };
  const ax = (k, o) => { if(has(k)) C[k].ax = Object.assign({}, C[k].ax, o); };
  const upD = (k, o) => { if(has(k)) C[k].up = Object.assign({}, C[k].up, o); };
  const upAx = (k, o) => { if(has(k)) C[k].up = Object.assign({}, C[k].up, {ax:Object.assign({}, (C[k].up || {}).ax, o)}); };
  /* ---- Ranger (Archer) ---- */
  ax('de_bellwire', {c3n:10}); set('de_bellwire', {upText:'13 damage'});
  set('de_camonet', {blockAll:5, upText:'7 Block each'});
  set('de_brothers', {cost:1, upText:'Costs 0'});
  set('de_huntfocus', {buff:{key:'deFocus', n:7}, buffText:'At the start of your turn, apply 7 Mark to the enemy with the most Marks.'});
  set('de_firingline', {buff:{key:'deFiring', n:5}, buffText:'At the start of your turn, ALL heroes gain 5 Cover.'});
  set('de_endlesshunt', {cost:1, upText:'Costs 0'});
  set('de_killground', {buff:{key:'deGround', n:15}, buffText:'At turn start: Trap the enemy with the most Marks (15 damage, Crit at 20+ Marks).'});
  /* ---- Plaguedoctor ---- */
  set('contamblood', {cost:0, energy:0, upText:'6 Poison on you, draw 1 card'}); ax('contamblood', {selfPoison:5});
  ax('venomprep', {selfPoison:3});
  set('antidote', {heal:5, upText:'Heal 7'});
  ax('c3_sealedveins', {c3n:3}); set('c3_sealedveins', {upText:'4 rounds'});
  ax('bloodcatalyst', {catP:5}); set('bloodcatalyst', {upText:'8 Poison on you, 6 Poison'});
  set('db2_feverpitch', {buff:{key:'dbFever', n:3}, buffText:'At the start of your turn, each Infected enemy gains 3 Virulence.', buffTextUp:'At the start of your turn, each Infected enemy gains <b class="up">4</b> Virulence.', upText:'4 Virulence'});
  set('db2_herald', {buff:{key:'dbHerald', n:4}, buffText:'Attack cards of every hero add 4 more Virulence to Infected enemies.', buffTextUp:'Attack cards of every hero add <b class="up">5</b> more Virulence to Infected enemies.', upText:'5 Virulence'});
  /* ---- Bard / Rock (Singer) ---- */
  set('sgbounce', {block:4, upText:'6 Block'});
  ax('sgmicdrop', {sgMicDrop:4}); set('sgmicdrop', {upText:'5 per Boo'});
  set('sgriot', {buff:{key:'sgRiot', n:3}, buffText:'Tumult hits deal +3 damage, and Tumult only uses up half of your stacks.', upText:'+4 damage'});
  /* ---- Druid (Dreamweaver / Spirits) ---- */
  set('c3_dreamcatcher', {buff:{key:'c3dcatch', n:4}, buffText:'Whenever an enemy has a Nightmare, heal ALL heroes 4 HP.', upText:'6 HP'});
  set('dw2_rememberthis', {cost:2, upText:'Costs 1'});
  try { M2_BOND.deer.heal = 7; M2_BOND.raven.draw = 2; M2_BOND.spider.poison = 6; } catch(e){}   // Spirit Bond: Deer +2 Heal, Raven +1 Draw, Spider +4 Poison
  set('spiritbond', {txt:(s, x) => [`Next ${x.bond > 1 ? '<b class="up">2</b> Spirit Cards' : 'Spirit Card'} (also in hand) get${x.bond > 1 ? '' : 's'}: Wolf +1 Weak and Vulnerable; Bear +8 Block; Deer +7 heal; Raven +2 draw; Spider +6 Poison.`]});
  set('c3_grove', {cost:1});
  set('spiritconduit', {txt:(s, x) => [`The next ${x.conduit > 1 ? '<b class="up">2</b> times' : 'time'} you change your Spirit this fight, generate <b>3</b> Spirit Cards instead of 1.`]});
  ax('alphacall', {alphaDmg:15}); set('alphacall', {upText:'18 damage'});
})();
/* Sealed Veins bei Boss-HP-Locks/Phasenwechseln: Gift bleibt (c3BossCleanse), jetzt bleibt auch das Siegel-Symbol (c3sealed) stehen, solange das Gift bleibt */
{ const _bc = c3BossCleanse; c3BossCleanse = function(e){
    const seal = e && e.status && e.status.c3sealed, r = _bc.apply(this, arguments);
    try { if(seal && c3SealedOn() && e.status.poison && !e.hero){ e.status.c3sealed = S.c3sealed.until - S.round + 1; if(r && r.gone) r.gone = r.gone.filter(k => k !== 'c3sealed'); } } catch(x){}
    return r; }; }
