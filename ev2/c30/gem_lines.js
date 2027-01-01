/* ===== Gem-Zeilen auf Karten mit eigenem Text (16.12.) =====
   Soulforger (c3fix), Chainweaver (cwLines), Runebinder (rbLines) und Karten mit Schaden in ax ersetzen/umgehen die Standardzeilen von cardDesc.
   Folge: Lightning, Poison/Burn/Ice, Vampire, Knowledge, Energy, Protection, Radius, Thousand Cuts standen nicht im Text, obwohl stats() sie enthaelt.
   Zentral: nach allem anderen Text fehlt-eine-Gem-Zeile -> ergaenzen (Zahl gelb ueber gem_yellow). Zeilen stehen vor Bedingungs-/Vanish-Zeilen (Regel 6). */
const GL_GEMLINE = /^(?:<span class="cnd[^"]*">)?(?:Finale|Opener|Second Wind|Stoneskin|Echo|Bulwark|Overture|Gamble):|^(?:Gain|The hero gains|ALL heroes gain) <b class="up">\d+<\/b> Ward\.$/;
{ const _dp = krDescPost; krDescPost = function(c, s, d, L){
    const pre = L.filter(l => typeof l === 'string' && GL_GEMLINE.test(l));
    const r = _dp.apply(this, arguments);
    try {
      /* c3fix (Soulforger/Chainweaver/Runebinder) leert L: Zeilen der Deck-/Zug-Gems (m2DescPost-Huellen) wiederherstellen */
      if(pre.length){ const miss = pre.filter(l => !L.includes(l)); if(miss.length){ const i = L.findIndex(l => /vanishkw/.test(l)); L.splice(i < 0 ? L.length : i, 0, ...miss); } }
      /* 20.12.: Karten mit Heldenziel (Any hero): der Block geht an den Zielhelden, nicht an den Spieler -> "The hero gains X Block." */
      { const BL = /^Gain (<b[^>]*>\d+<\/b> Block\.)$/; if(!GM_PROT_BUSY && L.some(l => typeof l === 'string' && BL.test(l)) && typeof gaMode === 'function' && gaMode(c) === 'ally') for(let i = 0; i < L.length; i++) if(typeof L[i] === 'string' && BL.test(L[i]) && s && +(L[i].match(/>(\d+)</) || [])[1] === s.block) L[i] = L[i].replace(BL, 'The hero gains $1'); }   // 21.12.: nur der Karten-Block (s.block) geht ans Ziel; Eigen-Block aus Sonderwirkungen (Showstopper: Idol) bleibt 'Gain'
      const gs = (c && c.gems || []).filter(g => g && !g.rune); if(!gs.length || !s) return r;
      let b0 = null; try { b0 = stats({...c, gems:[]}); } catch(e){} b0 = b0 || {};
      const has = t => gs.some(g => g.type === t), txt = () => L.filter(l => !/^<span class="c(3)?nd/.test(l)).join(' ').replace(/<[^>]+>/g, ' ');
      const add = [], multi = s.hits > 1 || s.hitsMax > 0 || s.repeats > 1, ph = multi ? ' per hit' : '';
      if(has('lightning') && s.bonusRange > 0 && !new RegExp('0[–-]' + s.bonusRange + '\\b').test(txt())) add.push(`Adds <b class="up">0–${s.bonusRange}</b> damage${ph}.`);
      for(const [t, nm] of [['poison', 'Poison'], ['burn', 'Burn'], ['ice', 'Ice']])
        if(has(t) && s[t] > 0 && !new RegExp('\\b' + s[t] + '\\b[^.]*' + nm + '|' + nm + '[^.]*\\b' + s[t] + '\\b').test(txt())) add.push(`Apply <b class="up">${s[t]}</b> ${nm}${ph}.`);
      if(has('vampire') && s.leech > 0 && !/Heal[^.]*\bHP\b[^.]*max/.test(txt())) add.push(`Heal <b class="up">${s.leech}</b> HP${ph} (max <b>${s.leechCap}</b>).`);
      if((has('protection') || has('wardinggem')) && s.block > 0 && !(b0.block > 0) && !new RegExp('\\b' + s.block + '\\b[^.]*Block(?!\\s+(?:per|for each))|Block[^.]*\\b' + s.block + '\\b').test(txt()) ) add.push(typeof gaMode === 'function' && gaMode(c) === 'ally' ? `The hero gains <b class="up">${s.block}</b> Block.` : `Gain <b class="up">${s.block}</b> Block.`);   /* 20.12.: Heldenziel: Block geht an den Zielhelden */
      if((has('protection') || has('wardinggem')) && s.blockAll > 0 && !(b0.blockAll > 0) && !new RegExp('(?:ALL heroes|Grant|Every hero)[^.]*\\b' + s.blockAll + '\\b[^.]*Block').test(txt())) add.push(`ALL heroes gain <b class="up">${s.blockAll}</b> Block.`);   /* 20.12.: Karten mit blockAll (Runebinder/Chainweaver) */
      if(has('knowledge') && s.draw > 0 && (!b0.draw ? !L.some(l => new RegExp('^Draw\\s*<b[^>]*>' + s.draw + '</b>\\s*cards?\\.?$').test(l)) : !new RegExp('Draw\\s+' + s.draw + '\\b').test(txt()))){
        const j = L.findIndex(l => /Draw\s*<b[^>]*>\d+<\/b>\s*cards?/.test(l));
        if(j >= 0 && b0.draw) L[j] = L[j].replace(/(Draw\s*)<b[^>]*>\d+<\/b>(\s*card)s?/, `$1<b class="up">${s.draw}</b>$2${s.draw > 1 ? 's' : ''}`);
        else add.push(`Draw <b class="up">${s.draw}</b> card${s.draw > 1 ? 's' : ''}.`); }
      if(has('energy') && s.energy > 0 && (!b0.energy ? !L.some(l => new RegExp('^Gain\\s*<b[^>]*>' + s.energy + '</b>\\s*(?:<[^>]+>)*Energy\\.?$').test(l)) : !new RegExp('\\b' + s.energy + '\\s*Energy').test(txt()))){
        const j = L.findIndex(l => /gains?\s*<b[^>]*>\d+<\/b>\s*(?:<[^>]+>)*Energy/i.test(l));
        if(j >= 0 && b0.energy) L[j] = L[j].replace(/(gains?\s*)<b[^>]*>\d+<\/b>(\s*(?:<[^>]+>)*Energy)/i, `$1<b class="up">${s.energy}</b>$2`);
        else add.push(`Gain <b class="up">${s.energy}</b> Energy.`); }
      if(has('radius') && s.extra > 0 && /damage/i.test(txt()) && !/more enem|nearby|ALL |additional/.test(txt())) add.push(`Hits <b class="up">${s.extra}</b> more enem${s.extra > 1 ? 'ies' : 'y'}.`);
      if(has('cuts') && s.repeats > 1 && !/Twice|times:/.test(txt())) L.unshift(`<i class="up">${s.repeats === 2 ? 'Twice' : s.repeats + ' times'}:</i>`);
      /* Tabellenkarten (s.ax.slv, sbslots.js) lesen ihre Zahlen selbst aus stats; hier wuerde eine Zahl, die zufaellig der alten Gesamtsumme gleicht, falsch ersetzt (Binding Ward, Tether Lash) */
      for(const [k, re] of [['dmg', /(\bDeal\s*)<b[^>]*>(\d+)<\/b>(\s*damage)/], ['block', /((?:\bGain|\bGrant|grants?|gains?)\s*)<b[^>]*>(\d+)<\/b>(\s*(?:<[^>]+>)*Block)/], ['draw', /(\bDraw\s*)<b[^>]*>(\d+)<\/b>(\s*cards?)/], ['energy', /(\bgains?\s*)<b[^>]*>(\d+)<\/b>(\s*(?:<[^>]+>)*Energy)/i]])
        if(!(s.ax && s.ax.slv) && s[k] > 0 && b0[k] > 0 && s[k] !== b0[k] && !(k === 'draw' && has('knowledge')) && !(k === 'energy' && has('energy'))){
          const j = L.findIndex(l => !/^<span class="c(3)?nd/.test(l) && re.test(l) && +l.match(re)[2] === b0[k]);
          if(j >= 0) L[j] = L[j].replace(re, `$1<b class="up">${s[k]}</b>$3`); }
      if(has('flurrygem') && s.hits > 1 && !/twice|\btimes\b/.test(txt())){
        const j = L.findIndex(l => !/^<span class="c(3)?nd/.test(l) && /^Deal\b[^<]*<b[^>]*>\d+<\/b>[^.]*damage(?: to ALL enemies)?\.?$/.test(l));
        if(j >= 0) L[j] = L[j].replace(/\.?$/, s.hits === 2 ? ' <b class="up">twice</b>.' : ` <b class="up">${s.hits}</b> times.`); }
      if(add.length){
        let i = L.findIndex(l => /^<span class="c(3)?nd|vanishkw|Once per fight/.test(l)); if(i < 0) i = L.length;
        const dl = L.findIndex(l => /^Deal\b/.test(l.replace(/<[^>]+>/g, ''))); if(dl >= 0 && dl < i && gs.some(g => ['lightning', 'poison', 'burn', 'ice', 'vampire'].includes(g.type))) i = dl + 1;
        L.splice(i, 0, ...add); }
    } catch(e){}
    return r; }; }

/* Regel 13 (nie ein Edelstein ohne Wirkung) fuer Karten der drei Soulbinder-Rahmen: aendert der Kern-Edelstein weder stats() noch Text, ist er nicht einsetzbar. */
const GL_CORE = new Set(['damage', 'protection', 'knowledge', 'energy', 'radius', 'poison', 'burn', 'ice', 'lightning', 'vampire', 'cuts']);
{ let busy = false; const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    if(r || busy || !c || !g || g.rune || !GL_CORE.has(g.type) || !/^(sf|sb|cw|rb)_/.test(c.key || '')) return r;
    busy = true;
    try {
      const rep = (k, v) => k[0] === '_' || k === 'gemX2' ? undefined : v;
      const a = {...c, gems:[...(c.gems || [])]}, b = {...c, gems:[...(c.gems || []), {id:-1, type:g.type, tier:g.tier, fleeting:g.fleeting}]};
      if(JSON.stringify(stats(a), rep) === JSON.stringify(stats(b), rep) && cardDesc(a) === cardDesc(b)) return 'No effect on this card';
      if(g.type === 'radius' && !/damage/i.test(cardDesc(a))) return 'No effect on this card';   /* Radius braucht Schaden (z.B. Unspool gibt nur Block) */
    } catch(e){} finally { busy = false; }
    return r; }; }
