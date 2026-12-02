/* Neue Startdecks (02.12.): Dreamweaver, Thief, Plaguedoctor, Acolyte, Nightblade. Nach den Karten-Modulen geladen. */
{ const SD = [
  ['eldritch', 'dreamweaver', ['realitybleeds','whispers','eldritchbite','dw2_afterimage','pillowfort','dw2_hazyshelter','dw2_hazyshelter','abyssalward','dreamseed','dw2_dejavu']],
  ['assassin', 'thief', ['stab','pickpocket','precision','tcheapshot','th2_knucklebones','evade','duckroll','th2_luckydodge','cointoss','th2_rabbitsfoot']],
  ['assassin', 'deathbringer', ['stab','stab','taintneedle','taintneedle','toxiccut','db2_plaguebite','evade','db2_poxcloak','toxicmist','db2_incubate']],
  ['eldritch', 'acolyte', ['corruptstrike','corruptstrike','eldritchbite','ac2_drone','ac2_festering','tentacleguard','tentacleguard','ac2_mutterward','abyssalward','clarity']],
  ['assassin', 'assassin', ['stab','stab','nightblade','quickexec','throatslit','sq_main','sq_feint','sq_cross','shadowstep','fade']],
];
  for (const [cls, id, list] of SD) {
    const sp = (SPECS[cls] || []).find(x => x.id === id);
    const miss = list.filter(k => !CARDS[k]);
    if (!sp) { console.warn('starters: spec fehlt', cls, id); continue; }
    if (miss.length) { console.warn('starters: Karten fehlen, Startdeck von ' + id + ' unveraendert:', miss.join(',')); continue; }
    sp.starter = list.slice();
  } }
