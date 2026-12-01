/* ===== Testbericht 3 (Edelsteine, 01.12.) ===== */
/* Protection: Bonus-Schaden/Heilung/Debuff-Schutz sind kein Block – der Edelstein gibt dort schlicht +X Block; Blazing Heart: Bonus einmal, nicht je Gegner */
GEM_FLEX.blk.fields = GEM_FLEX.blk.fields.filter(f => !['blockBonus', 'blk5Bonus', 'blk8Bonus', 'blk8Block', 'dbBlock', 'healBlk', 'bhBlk'].includes(f));
/* Fallen: Status-Edelsteine wirken beim Auslösen auf den Gegner (nicht auf den nächsten eigenen Angriff) */
{ const _st6 = stats; stats = function(c){
    const s = _st6.apply(this, arguments);
    try { if(s && s.carry && s.ax && s.ax.c3 === 'trap'){ s.carryDirect = true; s.carryTrap = true; } } catch(e){}
    return s; }; }
{ const _cl2 = c3CarryLine; c3CarryLine = function(s){
    if(!s || !s.carryTrap) return _cl2.apply(this, arguments);
    const P = s.carry || {}, L = C3_CARRY_TXT(P);
    const parts = [L.length && `applies ${L.join(', ')}`, P.light && `deals +0–${P.light} damage`].filter(Boolean);
    return parts.length ? `When triggered, it also ${parts.join(' and ')}.` : ''; }; }
{ const _tp = C3H.trap.post; C3H.trap.post = async function(h, c, s, d, K){
    const r = await _tp.apply(this, arguments);
    try { if(s.carry){ const L = s.ax.c3all ? alive() : [K.c3t].filter(e => e && !e.hero && !e.dead);
      for(const e of L){ const t = (e.c3traps || []).find(t => t.k === s.ax.c3trap); if(t) t.cr = c3CrAdd(null, s.carry); } } } catch(e){}
    return r; }; }
for(const k in C3_TRAPS){ const D = C3_TRAPS[k], _f = D.fire; D.fire = async function(h, e, t){
    const r = await _f.apply(this, arguments);
    try { if(t && t.cr && e && !e.dead && e.hp > 0 && !(e.c3traps || []).includes(t)){ const pa = S.actor; S.actor = h || pa; try { c3CarryHit(e, t.cr); } finally { S.actor = pa; } if(!PREVIEW) updateUnit(e); } } catch(x){}
    return r; }; }
/* Murder of Crows: Raven-Krähen machen eigenen Schaden */
/* Edelsteine ablehnen, wo sie nichts bewirken */
let C3_RADIUS_NONE = new Set();                                          // Karten ohne Schaden, auf denen Radius nichts verteilt (siehe Liste unten)
/* Karten, die fälschlich als „eigener Schaden“ galten (Text „your next attacks deal …“ usw.) */
const C3_NOT_DIRECT = new Set(['hex', 'anchorwill', 'shadowinvest', 'deathsentence', 'divinerebirth', 'dmrehab', 'sgheadphones', 'c3_whetstone']);
{ const _id = c3IsDirect; c3IsDirect = function(key){ if(C3_NOT_DIRECT.has(key)) return C3_DIRECT_CACHE[key] = false; return _id.apply(this, arguments); }; }
C3_RADIUS_NONE = new Set(["__buddy", "abyssacrifice", "abyssalpact", "abyssfusion", "adrenaline", "alphacall", "amplifier", "anchorwill", "ancientcommand", "arcanecircuit", "arcanefocus", "arcaneoverload", "archvision", "arsenal", "astralinfusion", "astralremedy", "avatarforge", "bbloodpact", "bellows", "blackdeath", "blackmarket", "blaststand", "blight", "bloodletting", "bloodrush", "bloodwater", "broodmother", "c3_chaindet", "c3_chaingang", "c3_consumebrood", "c3_crows", "c3_decoychest", "c3_feedsigil", "c3_grandtheft", "c3_gravitywell", "c3_groundcurrent", "c3_houseoftraps", "c3_killcorridor", "c3_omen", "c3_overwatch", "c3_reforge", "c3_sealedveins", "c3_sharedvision", "c3_shieldmercy", "c3_slowsunrise", "c3_snarepurse", "c3_springblade", "c3_stickyfingers", "c3_tripwire", "c3_whetstone", "callabyss", "callbear", "calldeer", "callfrombelow", "callraven", "callspecialists", "callspider", "callwolf", "calmbreath", "carverune", "chainlink", "chargequiver", "cleansespores", "cleansingray", "cmdcrush", "cmddevour", "cointoss", "conductmark", "contamblood", "deathsdoor", "deepbreath", "deepetch", "deepslumber", "devourdreams", "dimensiondoor", "distraction", "dmafterstrike", "dmtoxic", "doubleetch", "dreamlord", "dreamseed", "echoglyph", "endlessbrood", "endlessdream", "endlessquiver", "engrave", "eresonance", "etchedge", "etchhaste", "etchmend", "etchspark", "etchstorm", "etchward", "eternalcycle", "eternalrune", "eternityrune", "ethunderstep", "evilthoughts", "fateweave", "fearless", "feedbeast", "feedfrenzy", "fence", "flare", "fleshforgotten", "fling", "focus", "foldspace", "forbiddenlore", "fracturedhalo", "frozenecho", "galvanize", "gazeabyss", "gcombatmom", "gemdealer", "giftetch", "gifthype", "giftplenty", "giftsong", "gifttide", "goldenopp", "gotyourback", "grandforge", "grandinscribe", "grandweave", "guidinglight", "harmonics", "hasteglyph", "hawkeye", "heartforge", "hex", "highroller", "hivefusion", "inferno", "inkcloud", "interest", "intimidating", "ionarrows", "iseeyou", "killorder", "killzone", "kindredgift", "ko_gloves", "ko_knockyou", "ko_mighty", "ko_round1", "ko_tactics", "ko_transfer", "lastoffering", "layered", "legendforge", "lightfingers", "livingscript", "loadeddice", "loosentie", "lullaby", "madoffering", "manaflow", "masterforge", "masterwork", "mendglyph", "nexttime", "offering", "overclock", "overwrite", "pandemic", "pdivineshield", "perfectseq", "plagueofages", "planahead", "poisonextract", "premonition", "prepare", "provision", "purgingvenom", "pushback", "quicketch", "quicktrade", "raveninsight", "ravenprophecy", "reclaimblood", "reflexes", "reforgedhalo", "resonate", "runeforge", "runicstudy", "sacredsanct", "seacommander", "sgbacking", "sgcancel", "sgcleansing", "sgcrowdwork", "sgdencore", "sgencenc", "sgfeature", "sgfreestyle", "sggracenote", "sggrandfinale", "sgheckle", "sghum", "sglisten", "sgloudnoise", "sgmeetgreet", "sgmicdrop", "sgoctave", "sgrefrain", "sgremix", "sgreverb", "sgshoutout", "sgsingsong", "sgsmallnote", "sgstepinto", "sgwarmup", "sharedsoul", "sharedward", "shatteredgrace", "sleeperdreams", "soulbindc", "soulforgec", "soulwebc", "sparkrain", "spawnbrood", "spellmastery", "spellrecall", "spiderweb", "spiritawaken", "spiritblade", "spiritbond", "spiritconduit", "spiritknot", "spiritmomentum", "spiritselect", "spiritshift", "steadfast", "stolenpouch", "summonassassin", "summonexploder", "summonguardian", "summonhealer", "summonleviathan", "summonsleeper", "summonspawn", "tapestry", "temper", "tempo", "tempostep", "thiefpayday", "thornsjudg", "thousandeyes", "thousandyears", "thunderquiver", "toxiceruption", "toxicmist", "toxicweb", "twinforge", "venomprep", "voltagesurge", "vowprotect", "wardcraft", "whisperingvoid", "worldweb", "zenith"]);   // gemessen 01.12.: Radius verteilt auf diesen Karten nichts (ziehen, Gold, Energie, schon ALL, Geschenke, Imprints, Diener, Cleanse …)
let C3_ATKGEM_NONE = new Set(['hex', 'anchorwill', 'sgheadphones', 'c3_whetstone']);   // weder eigener Schaden noch Angriffsbonus
let C3_STATGEM_NONE = new Set(['sgblinding', 'estaticarmor', 'thornarmor', 'arcanecircuit', 'eresonance', 'c3_unstableportal', 'sgriot']);   // Schaden nur über Rückschlag/Sonderregel: Damage ja, Status-Edelsteine nein
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    try { if(r || !c || !g || g.rune) return r;
      const d = CARDS[c.key]; if(!d) return r;
      if(g.type === 'infinite'){ const st = stats(c); if(typeof st.cost === 'number' && st.cost <= 0) return 'Already costs 0'; }
      if(g.type === 'vampire' && !d.dmg && !d.dmgMin && !d.blockStrike && !(d.ax && (d.ax.cata || d.ax.efuse)) && !c3IsDirect(c.key)) return 'No own damage on this card';
      if(g.type === 'radius' && !d.dmg && !d.dmgMin && !d.blockStrike && C3_RADIUS_NONE.has(c.key) && !(d.block > 0)) return 'Nothing to spread';
      if(C3_ATKGEM_NONE.has(c.key) && (C3_CARRY_GEMS.includes(g.type) || g.type === 'damage')) return 'No damage on this card';
      if(C3_STATGEM_NONE.has(c.key) && C3_CARRY_GEMS.includes(g.type) && g.type !== 'damage' && !c3GemNative(c.key, g.type)) return `No ${GEM_TYPES[g.type].name} on this card`;
    } catch(e){}
    return r; }; }
/* Lull: Nightmare während der Karte merken */
{ const _nm = nightmare; nightmare = function(e){ try { if(S._c3lull && e) S._c3lull.add(e); } catch(x){} return _nm.apply(this, arguments); }; }
/* Holy auf Karten, die Thorns verbrauchen (Holy Reversal, Divine Reckoning): Edelstein-Thorns kommen erst nach dem Verbrauch.
   Hunter's Mark auf Detonate-Karten: Edelstein-Marks kommen erst nach der Detonation (werden nicht gleich mit gezündet). */
{ const _st7 = stats; stats = function(c){
    const s = _st7.apply(this, arguments);
    try { if(c && c.gems && c.gems.length){
      const x = {...(s.ax || {}), ...(s.kx || {})};
      const holy = x.consumeThorns && c.gems.some(g => g.type === 'holygem'), mk = (s.detonate || s.detonateAll) && c.gems.some(g => g.type === 'markgem');
      if(holy || mk){
        const s0 = _st7.call(this, {...c, gems:c.gems.filter(g => !(holy && g.type === 'holygem') && !(mk && g.type === 'markgem'))});
        if(holy){ const n = (s.thorns || 0) - (s0.thorns || 0); if(n > 0){ s.thorns = s0.thorns; s.c3postThorns = n; } }
        if(mk){ const n = (s.mark || 0) - (s0.mark || 0); if(n > 0){ s.mark = s0.mark; s.c3postMark = n; } } } } } catch(e){}
    return s; }; }
{ const _cd6 = cardDesc; cardDesc = function(c){ let out = _cd6.apply(this, arguments);
    try { const s = stats(c);
      if(s.c3postThorns) out += `<br><b class="up">After that: gain ${s.c3postThorns} Thorns.</b>`;
      if(s.c3postMark) out += `<br><b class="up">After the Detonation: apply ${s.c3postMark} Mark${s.aoe || (s.hits || 1) > 1 ? " per hit" : ""}.</b>`; } catch(e){}
    return out; }; }
{ const _pc = playCard; playCard = async function(h, i, target){
    const c = h && h.hand && h.hand[i]; let s = null, pvL = S._c3lull, en = null;
    try { if(c){ s = stats(c); if(s.ax && s.ax.gemLull) S._c3lull = new Set(); en = target && typeof target === 'object' ? (target.hero ? null : target) : (S.enemies || []).find(e => e.id === target) || null; } } catch(e){}
    try { return await _pc.apply(this, arguments); }
    finally {
      S._c3lull = pvL;
      try { if(s && h && !h.dead){
        if(s.c3postThorns){ applyStatus(h, 'thorns', s.c3postThorns); updateUnit(h); }
        if(s.c3postMark){ const L = s.aoe ? alive() : [en || AX.target].filter(e => e && !e.dead); const n = s.c3postMark * (s.aoe ? 1 : Math.max(1, s.hits || 1));
          for(const e of L){ applyStatus(e, 'mark', n); updateUnit(e); } } } } catch(e){}
    } }; }
