/* ===== Gem-Nacharbeit 07.12.: Thousand Cuts und Radius nur dort, wo sie etwas bewirken (Regel 13) =====
   Gemessen im echten Kampf (Karte mit Gem gegen dieselbe Karte zweimal gespielt, bzw. Radius gegen ohne Radius, 4 Helden, 4 Gegner,
   Varianten normal/Upgrade/Foil/Foil+Upgrade):
   1) GCR_REPLAY: Karten, deren Wirkung in Sonderhaken sitzt (Status, "naechste Karte", Virulence, Spirit ...) und die Thousand Cuts
      bisher nur einmal ausfuehrten. Jetzt: erster Durchlauf mit Wiederholungen = 1, danach pro Wiederholung eine kostenlose Kopie
      (ohne Cuts-Gem, tmp) mit demselben Ziel. Ergebnis ist dasselbe wie zweimal Spielen.
   2) GCR_LOCK: Gem passt dort nicht (zweiter Durchlauf bringt nichts bzw. Radius trifft schon alle): gesperrt mit kurzem Grund.
      Bereits gesteckte Gems auf gesperrten Karten gehen beim Kampfstart in den Beutel (nichts geht verloren).
   3) Radius auf "Fever Break" und "Fade Out": die Nachbarn des Ziels bekommen Outbreak bzw. Dream-Verbrauch ebenfalls. */
const GCR_REPLAY = new Set(["abyssacrifice", "ac2_litany", "aegisseraph", "alphacall", "arcanefocus", "arcaneoverload", "astralbened", "astralinfusion", "astralremedy", "battlerhythm", "blackmarket", "bloodcatalyst", "broodmother", "bwarcry", "c3_attune", "c3_decoychest", "c3_gauntlet", "c3_grandtheft", "c3_houseoftraps", "c3_primal", "c3_sealedveins", "c3_shieldmercy", "c3_single", "c3_slowsunrise", "c3_snarepurse", "c3_springblade", "c3_sudden", "c3_thickhide", "c3_tripwire", "callabyss", "callraven", "callspider", "celestialbond", "cleansespores", "constellation", "contamblood", "db2_epidemic", "db2_fleaswarm", "db2_incubate", "db2_patientzero", "db2_septic", "deeptribute", "dmafterparty", "dmafterstrike", "dmfallback", "dmtoxic", "dmx_distill", "dmx_haze", "dmx_insight", "dmx_leech", "dmx_liver", "dmx_pour", "dmx_prickly", "dmx_stale", "dw2_awakenedmind", "dw2_relive", "dw2_rememberthis", "ekindle", "endlessbrood", "eternalcycle", "fearless", "feastofblood", "fence", "gadapt", "gcombatmom", "gcrowdfav", "gduelist", "gemdealer", "goldencontract", "gtactical", "guardianoath", "highroller", "hymndawn", "infernalmark", "ko_cover", "ko_fff", "ko_gloves", "ko_knockyou", "ko_lastresort", "ko_mighty", "ko_rope", "ko_round1", "ko_turtle", "lastoffering", "magmaeruption", "massfling", "miasmashroud", "offering", "pandemic", "pdivineshield", "provision", "purgingvenom", "ra_chalkrune", "ra_relaybeacon", "reservoir", "sacredsanct", "savageroar", "sfg_grease", "sfg_hired", "sfg_kingpin", "sfg_paidref", "sfg_payroll", "sfg_price", "sfg_take", "sfg_tip", "sgafterglow", "sgbacking", "sgbeef", "sgbigreveal", "sgblinding", "sgcallout", "sgcallresp", "sgcancel", "sgcollab", "sgcounterpoint", "sgcrescendo", "sgcrowdsurf", "sgcrowdwild", "sgdisstrack", "sgdivamoment", "sgdoubletime", "sgduett", "sgencenc", "sgfanfav", "sgfavourite", "sgfeature", "sgglowup", "sggracenote", "sggrandfinale", "sgguestspot", "sgheadphones", "sgheckle", "sghook", "sghum", "sglisten", "sgloudnoise", "sgmeetgreet", "sgmeetsplit", "sgmicdrop", "sgoctave", "sgonemore", "sgopeningbars", "sgpassmic", "sgpeptalk", "sgrefrain", "sgrequiem", "sgresidency", "sgreverb", "sgrising", "sgroast", "sgshoutout", "sgshowstop", "sgsingsong", "sgsmallnote", "sgsolo", "sgsonata", "sgstadium", "sgstarmaker", "sgtempo", "sguptempo", "sgviral", "shadowinvest", "spiritawaken", "spiritbond", "spiritconduit", "spiritmomentum", "spiritshift", "starbound", "summonassassin", "summonexploder", "summonhealer", "summonspawn", "sw_arcflood", "sw_calllightning", "sw_cloudsurge", "sw_lightningrider", "sw_siphonstorm", "th2_allin", "thiefpayday", "thousandyears", "tidaloffering", "venombloom", "venomcarapace", "vowprotect", "db3_plaguepit", "db3_taintedge"]);   // 13.12. Plague Pit (gesperrt): Thousand Cuts wiederholt die Hakenwirkung
const GCR_LOCK = {"cuts": {"ac2_silence": ["Nothing left to repeat", "all"], "ac2_swallow": ["Nothing left to repeat", "all"], "db2_feverbreak": ["Nothing left to repeat", "all"], "db2_plaguebell": ["Nothing left to repeat", "all"], "fadeout": ["Nothing left to repeat", "all"], "poisonextract": ["Nothing left to repeat", "all"], "toxiceruption": ["Nothing left to repeat", "all"], "reclaimblood": ["Nothing left to repeat", "all"], "c3_daydream": ["Effect doesn't stack", "all"], "c3_grove": ["Effect doesn't stack", "all"], "c3_guardsleep": ["Effect doesn't stack", "all"], "c3_overflow": ["Effect doesn't stack", "all"], "celimmortal": ["Effect doesn't stack", "all"], "deathsentence": ["Effect doesn't stack", "all"], "dmhitback": ["Effect doesn't stack", "all"], "dmrehab": ["Effect doesn't stack", "all"], "fracturedhalo": ["Effect doesn't stack", "all"], "premonition": ["Effect doesn't stack", "all"], "shatteredgrace": ["Effect doesn't stack", "all"], "wingsfirm": ["Effect doesn't stack", "all"], "anchorwill": ["Permanent effect", "all"], "pushback": ["Swapping twice undoes it", "all"], "callwolf": ["Nothing to repeat", "N"], "callbear": ["Nothing to repeat", "N"], "calldeer": ["Nothing to repeat", "N"], "spiritselect": ["Nothing to repeat", "N"], "cleansingray": ["Nothing left to repeat", "N"], "planahead": ["Effect doesn't stack", "N"], "gotyourback": ["Nothing left to repeat", "all"], "efusion": ["Nothing left to repeat", "all"], "c3_thumbs": ["Nothing left to repeat", "all"], "knockout": ["Nothing left to repeat", "all"], "ko_transfer": ["Nothing left to repeat", "all"], "c3_consumebrood": ["Nothing left to repeat", "all"], "ra_harmonic": ["Can't be repeated", "all"], "ra_wormhole": ["Can't be repeated", "all"], "nexttime": ["Effect doesn't stack", "all"], "ko_corner": ["Effect doesn't stack", "all"], "ko_prep": ["Effect doesn't stack", "all"], "ko_tactics": ["Effect doesn't stack", "all"], "deadmanstreasure": ["Effect doesn't stack", "all"]}, "radius": {"chokeslam": ["Already hits ALL", "U"]}};      // {gemtyp: {kartenkey: [grund, 'all'|'N'|'U']}}
function gcrWhy(c, g){
  const L = GCR_LOCK[g.type], e = L && L[c.key]; if(!e) return '';
  return e[1] === 'all' || (e[1] === 'U') === !!c.upgraded ? e[0] : '';
}
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune) return r;
    return gcrWhy(c, g) || r; }; }
function gcrSweep(){
  try { for(const id of Object.keys(S.heroes || {})){ const h = S.heroes[id]; if(!h || !h.deck) continue;
    for(const c of h.deck){ if(!c.gems || !c.gems.length) continue;
      const keep = [], out = c.gems.filter(g => { if(g.rune || !GCR_LOCK[g.type] || !gcrWhy(c, g)) { keep.push(g); return false; } return true; });
      if(out.length){ h.gems = h.gems || []; c.gems = keep; out.forEach(g => h.gems.push(g)); } } } } catch(e){}
}
{ const _sf = startFight; startFight = async function(){ gcrSweep(); return _sf.apply(this, arguments); }; }

/* Thousand Cuts: Wiederholungen bei Sonderhaken-Karten */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try { if(c && c.gcrOne && s && s.repeats > 1) s.repeats = 1; } catch(e){}
    return s; }; }
/* Thief-Fallen stapeln (stack:true, Wert addiert sich); Cuts-Wiederholung stapelt ebenfalls */
{ const _tr = c3SetTrap; c3SetTrap = function(h, e, key, v){
    if((S.gcrStack || (C3_TRAPS[key] && C3_TRAPS[key].stack)) && e && !e.dead && h){ const cur = (e.c3traps || []).find(t => t.k === key && t.by === h.id);
      if(cur){ cur.n = (cur.n || 0) + (v.n || 0); cur.m = (cur.m || 0) + (v.m || 0); cur.q = (cur.q || 0) + (v.q || 0); if(!PREVIEW){ c3TrapRender(e, key); try { AUDIO.sfx('card', 'skill'); } catch(x){} } return; } }
    return _tr.apply(this, arguments); }; }
const gcrPurge = (h, cp) => { h.hand = h.hand.filter(y => y !== cp); h.discard = (h.discard || []).filter(y => y !== cp); h.draw = (h.draw || []).filter(y => y !== cp); h.vanished = (h.vanished || []).filter(y => y !== cp); };
{ const _pci = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null;
    let n = 0, ex = 0, s0 = null;
    try { if(c && !c.gcrCopy){ s0 = stats(c);
        if((GCR_REPLAY.has(c.key) || (typeof gamGem === 'function' && gamGem(c))) && (c.gems || []).some(g => g && !g.rune && g.type === 'cuts')) n = Math.max(0, (s0.repeats || 1) - 1);
        if((c.key === 'fadeout' || c.key === 'db2_feverbreak') && s0.extra > 0 && target && !target.hero) ex = s0.extra; } } catch(e){ n = 0; ex = 0; }
    if(!n && !ex) return _pci.apply(this, arguments);
    const nb = ex ? withNeighbors(target, ex).filter(x => x !== target && !x.dead) : [];
    const snap = {...c}, gems = (c.gems || []).filter(g => g && !g.rune && g.type !== 'cuts').map(g => ({...g, fleeting:false}));
    if(n) c.gcrOne = true;
    let r; try { r = await _pci.apply(this, arguments); } finally { delete c.gcrOne; }
    if(h.dead || S.phase === 'won') return r;
    for(const e of nb){                                              // Radius: Nachbarn bekommen die Wirkung ebenfalls
      if(e.dead) continue; const pa = S.actor; S.actor = h;
      try {
        if(c.key === 'db2_feverbreak' && e.status.dbInfect) await dbOutbreak(e, {pct:s0.ax.dbPct, by:h});
        else if(c.key === 'fadeout' && e.status.dream){
          const k = e.status.dream; delete e.status.dream; updateUnit(e);
          floatText(e, 'Collapse!', 'crit-f'); dealDamage(e, k * s0.collapse.per);
          if(e.hp <= 0) killEnemy(e); else if(Math.floor(k / s0.collapse.weakPer)) applyStatus(e, 'weak', Math.floor(k / s0.collapse.weakPer));
          await sleep(250); }
      } finally { S.actor = pa; } }
    for(let q = 0; q < n && !h.dead; q++){                           // Thousand Cuts: weitere Durchlaeufe als kostenlose Kopie
      if(S.phase === 'won' || !alive().length) break;
      const cp = {...snap, id:uid++, tmp:true, gcrCopy:true, whFree:true, follow:false, gems:gems.map(g => ({...g}))};
      h.hand.push(cp); if(!PREVIEW) renderHand();
      try { if(typeof gamPass === 'function') gamPass(h, cp); } catch(e){}   // Gamble: neuer Wurf je Wiederholung
      const nr = h.c3noRec; h.c3noRec = true; S.c3depth = (S.c3depth || 0) + 1;
      S.gcrStack = true; try { await _pci.call(this, h, h.hand.indexOf(cp), target); } finally { S.gcrStack = false; S.c3depth--; h.c3noRec = nr; gcrPurge(h, cp); }
      if(!PREVIEW) await sleep(220); }
    return r; }; }
