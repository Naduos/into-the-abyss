// Balance-Bot v2 (für tools/sim.js mit SIM_BOT=2): wird NACH sim_bot.js geladen und ersetzt botStep.
// Kampf: jede spielbare Karte (je Ziel/Option) wird auf einer Kopie des Spielzustands durchgespielt (wie die Schadensvorschau,
// simulatePlay) und der Zustand danach bewertet: Gegner-HP/Kills/Bedrohung, eingehender Schaden pro Held nach Block, HP, Buffs/Debuffs,
// Energie, Handkarten und je Subklasse die eigenen Ressourcen (B2SPEC). Die beste Aktion wird gespielt, sonst Zugende.
// Zwischen den Kämpfen: Wegwahl nach HP, Kartenwahl nach Subklasse/Deckgröße (auch Skip), Lager Rast/Upgrade, Shop, Edelsteine.
// Entscheidungen hängen nur vom Spielzustand ab (Vorschau mit festem Ersatz-Seed, kein Blick in den echten Zufall).
var B2 = {log: [], use: {}, sims: 0, simMs: 0, dec: 0};
const B2LOG = (h, m) => { if(B2.log.length < 4000) B2.log.push(`R${S.room || 0}.${S.round || 0} ${h ? h.spec || h.id : '-'}: ${m}`); };
const B2USE = (spec, k) => { const o = B2.use[spec] || (B2.use[spec] = {}); o[k] = (o[k] || 0) + 1; };

// ---------- alte Heuristik als Vorwissen (Ziel/Option/Auswahl je Karte und Veto), direkt aus sim_bot.js abgeleitet ----------
var B2_OLD = null;
(function(){
  let src = botStep.toString();
  const A = 'if(sc > bestS){ bestS = sc; bestA = {t:\'play\', h:h.id, card:c.id, target, opt, pick:pickArr}; }';
  if(!src.includes(A)) throw new Error('sim_bot2: Muster in sim_bot.js nicht gefunden');
  src = src.replace(A, 'if(B2_OLD) B2_OLD[c.id] = {target, opt, pick:pickArr, sc}; ' + A).replace(/^function botStep/, 'function b2OldStep');
  (0, eval)(src);
})();
function b2Old(h){                                   // -> {cardId: {target, opt, pick, sc}} für Held h (andere Helden kurz als fertig markiert)
  const hold = heroList().map(u => [u, u.turnDone]), enc = h.sgEnc;
  B2_OLD = {};
  try { for(const u of heroList()) if(u !== h) u.turnDone = true; delete h.sgEnc; const mp = h.m2pick; b2OldStep(0); }
  catch(e){ B2LOG(h, 'old err ' + e.message); }
  finally { hold.forEach(([u, v]) => { u.turnDone = v; }); if(enc) h.sgEnc = enc; }
  const r = B2_OLD; B2_OLD = null; return r;
}

// ---------- Bewertung eines Zustands (Team-Sicht) ----------
const B2_EST = {ice:1.0, poison:1.1, burn:1.4, bleed:1.2, weak:2.6, vulnerable:3, brittle:1.6, mark:0.3, dream:0.55, taunted:1.5, stun:8, stunned:8, frozen:8, rust:1, drained:1.5, spotted:1, strings:1, prey:1, quarry:1, infection:1.2, plague:1.2, strength:-3.5, power:-2, regen:-1.5, thorns:-1.5};
const B2_HST = {strength:4, power:2.5, guard:1.2, thorns:1.1, hot:1.5, regrowHeal:0.8, invis:3, deCover:0.7, momentum:1.1, swCloud:0.7, fury:1.3, depth:1.1, empower:0.4, taunt:0, payback:0.5, paybackNext:0.5, gcounter:0.5, krnext:0.6, counterhit:0.03, bulwark:0.2, veil:0.2, intangible:6, toughen:2, fortify:0.6, dmcombo:1.5, dmdelay:1.2, nbCadence:0.8, hunterBuff:0.6, thLuck:1, thStreak:0.8, thHotDice:0.6, dwLucid:0.6, celEclipse:0.1, dwReverie:1, acWhisper:1, sgSustain:0.3, divBastion:0.15, thornHalo:0.05, constel:0.6, hymn:0.6, arcaneFocus:1.2, spWolf:0.4, swIon:1, swSuper:1.5, raPortal:2.5, sgPlatinum:9, sgRiot:3, sgHypeTrain:3, sgHaters:3, sgWorldTour:9, sgChart:7, sgMetro:4, sgPoly:12, sgStagePres:7, sgPrism:9, sgSuperstar:6, sgShowGo:5, sgCurtain:7, sgGoat:9, sgMagnum:5, sgLegends:6, sgDrive:2, sgLament:1, sgMelancholy:1};
const B2_FLAGLIKE = 15;                                // größere Zahlen sind meist Prozent-/Zählerwerte: wie ein Flag behandeln
function b2HpVal(u, hp){ const x = Math.max(0, Math.min(1, hp / u.maxHp)); return u.maxHp * (x + 0.5 * (1 - (1 - x) * (1 - x))); }
function b2Threat(e){
  if(!e || e.dead) return 0;
  const it = e.intent; let v = 0;
  try { if(it && it.dmg){ const n = atkTargets(e, it).length || 1; v = attackValue(e, it.dmg) * (it.hits || 1) * Math.min(n, 4); } } catch(x){}
  return Math.max(v, 3 + (S.room || 0) * 0.35);
}
function b2Prio(e){                                    // Gimmick-Ziele (Phylactery, Archimedes-Arme, Ei …): Kill wertvoller
  const k = e.elk || '';
  if(k === 'phylactery') return 30;
  if(/^arm(saw|cannon|grabber|repair)$/.test(k)) return 4;            // Archimedes baut zerstörte Arme als Mk II wieder auf: Schaden am König zählt über die Vorschau
  if(k === 'egg') return 18;
  if(k === 'gearcore') return 10;
  if(e.minion || e.summoned) return 0;
  return 0;
}
function b2EnemyVal(e){
  if(e.dead || e.hp <= 0) return 0;
  let v = -(e.hp + 0.7 * (e.block || 0)) - (e.frozen ? 0.2 : 1.1) * b2Threat(e) - 12 - b2Prio(e);   // eingefrorener Gegner setzt aus: Bedrohung fast weg
  if(e.c3traps && e.c3traps.length && !e.dead) v += (e.intent && e.intent.dmg ? 8 : 4) * Math.min(e.c3traps.length, 3);   // Fallen lösen beim nächsten Angriff aus
  for(const k in e.status || {}){ const n = e.status[k]; if(typeof n !== 'number' || !n) continue;
    if(k === 'aegis'){ v -= e.aegisL && e.aegisL.length ? 16 * e.aegisL.length + 0.8 * n : 1.3 * n; continue; }   // Vaelor: jede Aegis-Schicht braucht einen Treffer (Überschaden verfällt), gebrochen -> Staggered, Strahl fällt aus
    const w = B2_EST[k] != null ? B2_EST[k] : HERO_DEBUFF_KEYS.includes(k) ? 1.2 : 0; if(!w) continue;
    if(k === 'ice'){ const th = e.boss ? ICE_BOSS : ICE_NORMAL; v += (e.freezeCD || e.ccImmune || e.mindStun ? 0.25 : B2_EST.ice) * Math.min(n, th) + (n >= th * 0.6 && !e.frozen ? 2 : 0); continue; }   // Eis: Fortschritt zur Freeze-Schwelle (10, Boss 20)
    const m = n >= B2_FLAGLIKE && k !== 'poison' && k !== 'burn' && k !== 'mark' ? 4 : n;
    v += w * (k === 'poison' || k === 'burn' || k === 'bleed' ? Math.min(m, e.hp) : Math.min(m, 30)); }
  if(e.frozen) v += 6; if(e.mindStun) v += 6;
  return v;
}
function b2HeroStat(u){
  let v = 0;
  for(const k in u.status || {}){ const n = u.status[k]; if(typeof n !== 'number' || !n) continue;
    if(HERO_DEBUFF_KEYS.includes(k)){ v -= (k === 'poison' ? 0.6 : 2) * Math.min(n, 20); continue; }
    if(LOCKED_BUFFS && LOCKED_BUFFS.has && LOCKED_BUFFS.has(k) && B2_HST[k] == null) { v += 1; continue; }
    if(k === 'deCover'){ let at = 0; try { for(const e of alive()) if(e.intent && e.intent.dmg && atkTargets(e, e.intent).some(x => x[0] === u)) at++; } catch(x){} v += (0.25 + 0.6 * Math.min(at, 3)) * Math.min(n, 40); continue; }   // Cover nur dort, wo Angreifer hinzielen
    const w = B2_HST[k] != null ? B2_HST[k] : 0.7;
    v += w * (n >= B2_FLAGLIKE && B2_HST[k] == null ? 4 : Math.min(n, 40)); }
  return v;
}
function b2Value(actId){
  let v = 0; const b2SF = typeof dmOn === 'function' && dmOn('shortFuse');   // Short Fuse: ungenutzte Energie verfällt -> kein Sparwert
  const E = S.enemies || [];
  const live = E.filter(e => !e.dead && e.hp > 0);
  for(const e of E) v += b2EnemyVal(e);
  if(!live.length) v += 250;
  for(const u of heroList()){
    if(u.dead || u.hp <= 0){ v -= 90 + u.maxHp; continue; }
    let inc = 0; try { inc = incomingFor(u) || 0; } catch(x){}
    const L = Math.max(0, inc - (u.block || 0));
    v += b2HpVal(u, Math.max(0, u.hp - L));
    v -= (70 + 0.5 * u.maxHp) / (1 + Math.exp(-(L - u.hp + 1) / (0.1 * u.maxHp)));   // weiche Todesgefahr: auch Teil-Abwehr gegen tödlichen Schaden zählt
    v += 0.06 * Math.max(0, (u.block || 0) - inc);
    v += b2HeroStat(u);
    if(!(b2SF && u.spec !== 'melody')){ const e = u.energy || 0; v += 1.8 * Math.min(e, 3) + 0.6 * Math.max(0, Math.min(e, 5) - 3) + 0.1 * Math.max(0, e - 5); }   // gesparte Energie: die ersten 3 lohnen, mehr verfällt meist
    v += 1.6 * Math.min((u.hand || []).length, 8);
    const f = B2SPEC[u.spec]; if(f) try { v += f(u, live) || 0; } catch(x){}
  }
  return v;
}

// ---------- Subklassen: Ressourcen, die nicht als Status sichtbar sind / Zusatzwert ----------
const b2Strong = (h, L) => (L || living()).filter(u => u !== h).sort((a, b) => b2Dps(b) - b2Dps(a))[0] || h;
function b2Dps(u){ const o = (S.stats && S.stats.run && S.stats.run[u.id]) || {}; return (o.dmg || 0) + 1; }
const B2SPEC = {
  // Knight
  templar: (h) => 0.6 * Math.min(h.status.thorns || 0, 30) + (h.status.taunt && h.hp > h.maxHp * 0.35 ? 4 : 0),
  barbarian: (h) => 7 * (typeof krStage === 'function' ? krStage(h) : 0),          // eigene HP sind Ressource: Stufen (unter 75/50/25 %) zählen
  gladiator: (h) => 0.15 * (h.block || 0) + 0.4 * Math.min(h.status.gcounter || 0, 30),
  // Mage
  elemental: (h) => { const M = h.m2 || {}; const n = Object.keys(M.els || {}).filter(k => M.els[k]).length; return (M.dbl && !M.dblUsed ? 14 : 0) + 3 * n; },
  druid: (h, live) => 6 * b2SpiritFit(h, h.m2 && h.m2.spirit),
  celestial: (h) => { const M = h.m2 || {}; return (M.wrath ? 6 : 0) + 1.5 * (M.heals || 0); },
  // Assassin
  thief: (h) => 0.12 * Math.min(h.gold || 0, 300),                                       // Greed: Gold macht Treffer stärker
  assassin: (h) => (h.status.invis ? 3 : 0),
  deathbringer: (h, live) => live.reduce((a, e) => a + 0.4 * Math.min(e.status.poison || 0, e.hp)
    + (e.status.dbInfect && e.status.dbVir ? 0.35 * Math.min(e.status.dbVir, e.hp) : 0)                                   // Virulence = verzoegerter Schaden (Outbreak), Wasting Sickness: Schutz je Virulence
    + (e.status.dbInfect && e.status.dbVir && h.status.dbWaste && typeof pdvWastePct === 'function' ? 0.12 * pdvWastePct(e) : 0), 0),
  // Ranger
  deadeye: (h, live) => live.reduce((a, e) => a + 0.25 * Math.min(e.status.mark || 0, 40), 0) + 0.8 * (h.status.momentum || 0),
  stormweaver: (h) => 0.7 * Math.min(h.status.swCloud || 0, 30) + 2 * (h.hand || []).filter(c => c.key === 'sparkarrow').length,
  rift: (h) => living().reduce((a, u) => a + (u !== h && typeof portalOf === 'function' ? 3 * Math.min(portalOf(u), 3) : 0), 0) + 0.8 * (h.status.momentum || 0),
  // Brawler
  knockout: (h) => 1.6 * Math.min(h.status.fury || 0, 10) + 0.5 * Math.min(h.status.guard || 0, 20),
  drunkmaster: (h) => 0.3 * Math.min(h.status.guard || 0, 30),
  nightfighter: (h) => 0.5 * Math.min((h.status.payback || 0) + (h.status.paybackNext || 0), 40),
  // Eldritch
  acolyte: (h) => { const san = typeof sanityOf === 'function' ? sanityOf(h) : (h.sanity ?? 30), dr = Math.floor((h.corruption || 0) / 10);
    return 0.5 * Math.min(h.corruption || 0, 100) + (san <= dr + 2 ? -25 : san < 10 + dr ? -6 : 0) + 0.3 * Math.min(san, 30); },
  dreamweaver: (h, live) => live.reduce((a, e) => a + 0.9 * Math.min(e.status.dream || 0, 12), 0),
  tidecaller: (h) => (h.servants || []).reduce((a, s) => a + 9 + 0.4 * (s.hp || 0), 0) + 1.2 * Math.min(h.status.depth || 0, 40),
  // Singer
  melody: (h) => 0,
  dissrapper: (h) => { if(typeof sgS !== 'function') return 0; const g = sgS(h), need = typeof sgNeed === 'function' ? sgNeed(h) : 10, c = g.cheer || 0, b = g.boo || 0, m = Math.max(c, b) * 10 / need;
    return 1.3 * (Math.min(c, 14) + Math.min(b, 14)) + 0.13 * m * m + (m >= 7 && Math.min(c, b) < 3 ? 3 : 0); },     // Cheer/Boo zählen mehr, nahe der Schwelle (Ovation/Shutdown) überproportional, ein Stapel bleibt unter 5 (sonst Tumult)
  popidol: (h) => { if(typeof sgS !== 'function') return 0; const g = sgS(h); const sp = (typeof sgSpotAll === 'function' ? sgSpotAll() : []); const L = living();
    const tot = L.reduce((a, u) => a + b2Dps(u), 0) || 1, per = typeof sgStarPer === 'function' ? sgStarPer(h) : 4, star = Math.floor((g.cheer || 0) / per);
    const spv = u => { const share = b2Dps(u) / tot; return (4 + 16 * share) * (1 + star / 3) * Math.min(3, 1 + (u.status.sgSpotT || 0) * 0.4); };
    return 1.1 * Math.min(g.cheer || 0, 40) + sp.filter(u => u !== h).reduce((a, u) => a + spv(u), 0); },
};
function b2SpiritFit(h, sp){                           // Druide: passender Geist für die Lage (Bär = viel eingehender Schaden, Reh = Verletzte, Spinne/Wolf = Angriff)
  if(!sp) return 0;
  const L = living(); let inc = 0; for(const u of L){ try { inc += Math.max(0, (incomingFor(u) || 0) - (u.block || 0)); } catch(x){} }
  const hurt = L.filter(u => u.hp < u.maxHp * 0.5).length, weak = alive().filter(e => e.status.weak).length;
  const sc = {bear: inc >= 10 ? 3 + Math.min(3, inc / 15) : 1, deer: hurt ? 2 + hurt : 0.5, wolf: weak ? 2 + weak * 0.5 : 0.8, spider: 1.5, raven: 1.2};
  return sc[sp] || 0;
}
function b2BestSpirit(h){ return Object.keys(M2_SPIRITS).sort((a, b) => b2SpiritFit(h, b) - b2SpiritFit(h, a))[0]; }

// ---------- Vorschau: Aktion auf einer Kopie ausführen, Zustand bewerten, alles zurücksetzen ----------
async function b2Sim(act, seed){
  if(qRunning || PREVIEW) return null;
  const t0 = performance.now();
  if(window.B2TRACE) B2TRACE('sim ' + JSON.stringify(act) + ' ph=' + S.phase + ' r=' + S.room);
  const real = {...S}, savedSeed = _seed, savedUid = uid, sfx = AUDIO.sfx, snap = pvClone(real, new Map());
  let out = null;
  PREVIEW = true; AUDIO.sfx = () => {};
  try {
    for(const k of Object.keys(S)) delete S[k];
    Object.assign(S, snap);
    if(seed != null) _seed = seed;
    if(act){
      const h = S.heroes[act.h], c = h && h.hand.find(x => x.id === act.card); const e0 = h.energy, n0 = h.hand.length;
      await execute(act);
      const played = !(h.hand.some(x => x.id === act.card) && h.energy === e0 && h.hand.length === n0);
      out = {v:b2Value(act.h), played};
    } else out = {v:b2Value(null), played:true};
  } catch(err){ out = null; if(!B2.errN || B2.errN < 3){ B2.errN = (B2.errN || 0) + 1; try { B2.log.push('SIMERR ' + (err && err.stack ? err.stack.split('\n').slice(0, 3).join(' | ') : err)); } catch(x){} } }
  finally {
    for(const k of Object.keys(S)) delete S[k];
    Object.assign(S, real);
    _seed = savedSeed; uid = savedUid; AUDIO.sfx = sfx; PREVIEW = false;
    B2.sims++; B2.simMs += performance.now() - t0;
  }
  return out;
}
const b2Rnd = (h, s) => !!(s.dmgMax || s.hitsMax || s.random || s.bonusRange || h.spec === 'drunkmaster' || h.spec === 'thief' || S.affix === 'sandstorm' || (s.ax && (s.ax.thRoll || s.ax.c3 === 'thAllIn')));
async function b2Eval(act, h, s){                      // Mittel über feste Ersatz-Seeds (bei Zufallskarten 2, sonst 1)
  const seeds = b2Rnd(h, s) ? [(_seed ^ 0x5bd1e995) | 0, (_seed + 0x2545f491) | 0] : [(_seed ^ 0x5bd1e995) | 0];
  let sum = 0;
  for(const sd of seeds){ const r = await b2Sim(act, sd); if(!r || !r.played) return null; sum += r.v; }
  return sum / seeds.length;
}

// ---------- Reihenfolge-Hinweise (Planung über mehrere Karten) ----------
const b2Cost = c => { try { return stats(c).cost || 0; } catch(e){ return 9; } };
function b2Hint(h, c, d, s, t){                        // -> {skip, bonus}
  const H = {skip:false, bonus:0}; const hand = h.hand.filter(x => x !== c && b2Playable(h, x));
  const en = h.energy, cc = b2Cost(c);
  if(h.spec === 'elemental' && h.m2){
    const M = h.m2, el = x => { const dd = cardD(x); return dd.ax && dd.ax.giftEl ? 'any' : dd.el || null; };
    if(!M.dbl && !M.dblUsed){
      const mine = el(c);
      if(mine && mine !== 'any'){
        const have = ['fire', 'ice', 'light'].filter(k => M.els[k]), missing = ['fire', 'ice', 'light'].filter(k => !M.els[k]);
        const inHand = missing.filter(k => hand.some(x => el(x) === k) || mine === k);
        const costMin = k => Math.min(...h.hand.filter(x => b2Playable(h, x) && (el(x) === k)).map(b2Cost), 99);
        const need = missing.reduce((a, k) => a + costMin(k), 0);
        if(missing.length && inHand.length === missing.length && need <= en){     // Kombo ist diesen Zug erreichbar: nur fehlende Elemente, billigste zuerst
          if(!missing.includes(mine)) H.skip = true;
          else H.bonus += 4 - 0.6 * cc;
        } else if(missing.length === 0) H.bonus += 3;
      }
    } else if(M.dbl && el(c)) H.bonus += 2 + 0.4 * cc;                          // doppelt spielen: teuerste/stärkste Elementkarte
  }
  if(h.spec === 'deadeye' && t && S.enemies){
    const e = S.enemies.find(x => x.id === t);
    if(e){
      const mk = e.status.mark || 0, isMark = (d.mark || 0) + (d.markAll || 0), isCrit = !!d.crit || !!(s && s.crit);
      const others = h.hand.filter(x => x !== c && b2Playable(h, x));
      if(isCrit && mk < 20){ const m = others.find(x => { const dd = cardD(x); return ((dd.mark || 0) + (dd.markAll || 0)) + mk >= 20 && b2Cost(x) + cc <= en; }); if(m) H.skip = true; }   // erst Mark auf 20, dann Crit
      if(isMark && mk < 20 && mk + isMark >= 20 && others.some(x => (cardD(x).crit || (stats(x) || {}).crit) && b2Cost(x) + cc <= en)) H.bonus += 6;
      else if(isMark && mk < 20 && others.some(x => (cardD(x).crit) && b2Cost(x) + cc <= en)) H.bonus += 2;
    }
  }
  if(h.spec === 'deathbringer' && s && s.ax && s.ax.c3 === 'db'){                                // Plaguedoctor-Virulenzkarten (13.12.): Plague Pit, Latent Strain, Tainted Edge, Corpse Spores
    const x = s.ax, en = S.enemies.filter(e => !e.dead), tg = t ? S.enemies.find(e => e.id === t) : null;
    if(x.dbGather && tg){ const oth = en.filter(e => e !== tg && e.status.dbInfect).length; if(!(oth >= 2 || tg.boss)) H.skip = true; else H.bonus += 2 * oth; }   // Pit nur mit >= 2 anderen Infizierten oder auf einen Boss
    if(x.dbLater && tg && tg.status.dbInfect){ const inf = tg.status.dbInfect; if((tg.status.dbVir || 0) >= tg.hp + (tg.block || 0) && inf <= 1) H.skip = true; else if(inf <= 2) H.bonus += 2; }   // nie den toedlichen Outbreak verzoegern
    if(x.dbTaint){ const rec = (t && S.heroes[t]) || h; const atk = rec.hand.filter(q => q !== c && cardD(q).type === 'attack' && b2Playable(rec, q));
      if(rec.turnDone || (rec !== h && rec.dead) || !atk.length) H.skip = true; else H.bonus += 2 * Math.min(atk.length, 3) + (atk.some(q => stats(q).aoe) ? 3 : 0); }   // nur, wenn der Held danach noch Angriffe spielt
    if(x.dbSpore && tg && tg.status.dbInfect && (s.dmg || 0) >= tg.hp + (tg.block || 0)) H.bonus += 3 + 2 * Math.max(0, en.length - 1);   // Kill auf Infizierten mit Dienern: Sprung auf alle
  }
  if(h.spec === 'rift'){
    const isPortal = !!(d.rfPortal || d.rfPortalAll || (s && (s.rfPortal || s.rfPortalAll))), isRelay = !!(d.rfRelay || (c.rune && /relay/.test(String(c.rune.type || ''))) || (s && s.rfRelay));
    const anyPortal = living().some(u => u !== h && typeof portalOf === 'function' && portalOf(u) > 0);
    if(isRelay && !isPortal && !anyPortal && living().length > 1 && hand.some(x => { const dd = cardD(x); return (dd.rfPortal || dd.rfPortalAll) && b2Cost(x) + cc <= en; })) H.skip = true;   // Portal vor Relay
    if(isPortal && !anyPortal && living().length > 1 && hand.some(x => cardD(x).rfRelay)) H.bonus += 3;
  }
  return H;
}

// ---------- Kampfzug eines Helden ----------
function b2Order(h){                                   // Reihenfolge: Tanks (Taunt) -> Unterstützer -> Schaden -> Heiler -> Melody (Cheer von den anderen)
  if(h.m2pick) return -1;
  if(h.spec === 'melody') return 9;
  const R = typeof rolesOf === 'function' ? rolesOf(h.spec) || [] : [];
  if(h.spec === 'popidol' || h.spec === 'dissrapper') return 1;
  if(R[0] === 'tank' || R.includes('tank')) return 0;
  if(R[0] === 'heal') return 3;
  return 2;
}
function b2Playable(h, c){
  const d = cardD(c), s = stats(c);
  return !(d.unplayable || s.cost > h.energy || s.depthCost > (h.status.depth || 0) || lacksSanity(h, s) || (typeof noServant === 'function' && noServant(h, s)) || (typeof axBlocked === 'function' && axBlocked(h, s)) || BOTSTATE.stuck[c.id]);
}
function b2Options(s){
  if(s && s.ax && s.ax.c3 === 'kostyle') return ['off', 'def'];   // Knockout Champion: Ring Entrance, beide Kampfstile werden durchgespielt
  if(!s || !s.style) return [null];
  if(s.style === 'both') return ['steal|plunder', 'heal|plunder', 'steal|pierce', 'heal|pierce', 'transfer|plunder'];
  const L = DRUNK_OPTS[s.style]; return L && L.length > 1 ? L.map(o => o.id) : [null];
}
function b2MelPick(h){                                  // Melodie wählen: Kosten-Ersparnis für die Handkarten, Lage (Verletzte, Debuffs), sonst Drive (Might für alle, stapelt jede Runde)
  const act = h.sgMel || [], L = living(), cand = (typeof SG_MELS !== 'undefined' ? SG_MELS : ['melancholy', 'drive', 'lament']).filter(m => !act.includes(m)); if(!cand.length) return null;
  const cat = c => { const d = cardD(c); return (d.ax && d.ax.sgCat) || (d.type === 'buff' && d.buff ? 'buff' : null); };
  const MAP = {cleanse:'melancholy', buff:'drive', heal:'lament'}, save = {melancholy:0, drive:0, lament:0};
  for(const c of h.hand){ const m = MAP[cat(c)]; if(m && stats(c).cost >= 2) save[m] += 2.2; }
  for(const c of [...(h.draw || []), ...(h.discard || [])]){ const m = MAP[cat(c)]; if(m && stats(c).cost >= 2) save[m] += 0.3; }
  const miss = L.reduce((a, u) => a + Math.max(0, 1 - u.hp / u.maxHp), 0), low = L.some(u => u.hp < u.maxHp * 0.35);
  let deb = 0; for(const u of L) for(const k of HERO_DEBUFF_KEYS) deb += Math.min(u.status[k] || 0, 4);
  const sc = {drive: 3 + 2.5 * L.length + save.drive, lament: 1.5 * L.length + 7 * miss + (low ? 8 : 0) + save.lament, melancholy: (deb ? 1.5 : 0) + 2.2 * Math.min(deb, 6) + save.melancholy};
  return cand.sort((a, b) => sc[b] - sc[a])[0];
}
async function b2HeroTurn(h){
  // Sonderentscheidungen ohne Karte
  if(h.m2pick){ const v = h.m2pick.kind === 'halo' ? (living().some(u => u.hp < u.maxHp * 0.5) ? 'unstable' : 'focused') : b2BestSpirit(h);
    B2USE(h.spec, 'pick:' + v); B2LOG(h, 'm2pick ' + v); return {t:'m2pick', h:h.id, v}; }
  if(h.sgEnc && typeof sgS === 'function'){ const ok = sgS(h).cheer >= h.sgEnc.cost && alive().length && (h.sgEnc.cost <= 4 || sgS(h).cheer >= h.sgEnc.cost + 6 || alive().some(e => e.boss));
    B2USE(h.spec, ok ? 'encore' : 'encoreNo'); return {t: ok ? 'sgencore' : 'sgencno', h:h.id}; }
  if(h.spec === 'melody' && typeof sgMelCanPick === 'function' && sgMelCanPick(h)){ const m = b2MelPick(h); if(m){ B2USE(h.spec, 'melody:' + m); B2LOG(h, 'melody ' + m); return {t:'sgmel', h:h.id, m}; } }
  const old = b2Old(h);
  const base = await b2Sim(null, null); if(!base) return {t:'end', h:h.id};
  const V0 = base.v;
  const seen = new Map(); let best = null;
  const tt = tauntPeek && tauntPeek();
  const shifter = alive().find(e => e.passive && e.passive.interrupt), shiftLeft = shifter ? (typeof shiftLimit === 'function' ? shiftLimit() : 8) - (S.shiftCount || 0) : 99, shiftPen = shiftLeft <= 1 ? 10 : 2;
  for(const c of h.hand){
    if(!b2Playable(h, c)) continue;
    const o = old[c.id]; if(!o) continue;                               // alte Heuristik sagt "nie" (Schwellen, Sanity, Cull …)
    const d = cardD(c), s = stats(c);
    const sig = c.key + '|' + JSON.stringify(s) + '|' + (c.imprints ? c.imprints.length : 0);
    const tg = [];
    if(needsTarget(s)){ const al = alive(); for(const e of (tt && s.dmg ? [tt] : al)) tg.push(e.id); if(o.target && !tg.includes(o.target)) tg.push(o.target); }
    else if(typeof heroTargetable === 'function' && heroTargetable(d, c) && !o.pick){ for(const u of living()) tg.push(u.id); }
    else tg.push(o.target || null);
    const opts = o.opt ? [o.opt] : b2Options(s);
    for(const t of tg) for(const op of opts){
      const key = sig + '|' + t + '|' + op;
      let r;
      if(seen.has(key)) continue;
      let hint = {skip:false, bonus:0}; try { hint = b2Hint(h, c, d, s, t); } catch(x){}
      if(hint.skip) continue;
      const act = {t:'play', h:h.id, card:c.id, target:t, opt:op || undefined, pick:o.pick};
      r = await b2Eval(act, h, s); seen.set(key, r);
      if(r == null) continue;
      let sc = r - V0 + hint.bonus + 0.03 * Math.max(-50, Math.min(150, o.sc || 0));
      if(d.type === 'buff') sc += (S.round || 1) <= 2 ? 6 : 2;          // Powers früh
      if(shifter) sc -= shiftPen;                                          // Morrgan: jede Karte zählt zur Unterbrechung -> nur lohnende Karten
      if(!best || sc > best.sc) best = {sc, act, c, dv:r - V0};
    }
  }
  if(best && best.sc > 0.4){
    B2USE(h.spec, CARDS[best.c.key].type); if(best.act.target && S.heroes[best.act.target] && best.act.target !== h.id) B2USE(h.spec, 'allyTarget');
    B2LOG(h, `play ${best.c.key}${best.act.target ? ' -> ' + best.act.target : ''}${best.act.opt ? ' [' + best.act.opt + ']' : ''} sc=${best.sc.toFixed(1)}`);
    return best.act;
  }
  return {t:'end', h:h.id};
}
function b2OldStepFor(h){
  const hold = heroList().map(u => [u, u.turnDone]); let r = null;
  try { for(const u of heroList()) if(u !== h) u.turnDone = true; r = b2OldStep(0); } catch(e){} finally { hold.forEach(([u, v]) => { u.turnDone = v; }); }
  return r;
}

// ---------- zwischen den Kämpfen ----------
const B2_R = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
function b2CardScore(h, key){                          // Wert einer neuen Karte für dieses Deck
  const d = CARDS[key]; if(!d) return -9;
  let v = 1 + 1.3 * B2_R.indexOf(d.rarity);
  if(d.spec && d.spec === h.spec) v += 1.5;
  if(h.spec === 'melody' && key === 'sgpolyphony') v += 3;                                   // zwei Melodien pro Runde
  if(h.spec === 'dissrapper' && ['sgplatinum', 'sgworldtour', 'sgriot', 'sgdoubletime', 'sgroast', 'sgcallresp'].includes(key)) v += 1.5;   // Schwellen schneller, beide Seiten, mehrere Ziele
  if(h.spec === 'popidol' && ['sgchart', 'sgcharttopper', 'sgprismatic', 'sgstepinto', 'sgsuperstar', 'sgstagepres'].includes(key)) v += 1.2;
  const n = c3DeckLen(h), types = {}; for(const c of h.deck){ const t = CARDS[c.key] && CARDS[c.key].type; types[t] = (types[t] || 0) + 1; }
  const tp = d.type;
  if(tp === 'buff') v += (types.buff || 0) < 3 ? 1.2 : -0.5;
  if(tp === 'block' && (types.block || 0) < n * 0.25) v += 0.8;
  if(tp === 'attack' && (types.attack || 0) < n * 0.3) v += 0.8;
  if((d.cost || 0) === 0) v += 0.5; if((d.cost || 0) >= 3) v -= 0.4;
  v -= Math.max(0, n - 14) * 0.18;                                       // großes Deck: nur noch gute Karten
  return v;
}
function b2Weakest(h){                                 // schwächste Karte im Deck (für Entfernen)
  const L = h.deck.filter(c => !cardD(c).punchCard && !cardD(c).noRemove && !(c.gems || []).length && !c.rune);
  return L.sort((a, b) => (B2_R.indexOf(CARDS[a.key].rarity) + (a.upgraded ? 1 : 0)) - (B2_R.indexOf(CARDS[b.key].rarity) + (b.upgraded ? 1 : 0)) || (CARDS[a.key].spec ? 1 : 0) - (CARDS[b.key].spec ? 1 : 0))[0];
}
function b2UpgradeTarget(h){
  const L = h.deck.filter(c => canUpgrade(c));
  return L.sort((a, b) => (B2_R.indexOf(CARDS[b.key].rarity) + (CARDS[b.key].type === 'buff' ? 1.5 : 0) + (CARDS[b.key].spec === h.spec ? 0.5 : 0)) - (B2_R.indexOf(CARDS[a.key].rarity) + (CARDS[a.key].type === 'buff' ? 1.5 : 0) + (CARDS[a.key].spec === h.spec ? 0.5 : 0)))[0];
}
function b2RuneTarget(h, g){                          // Runen nach Wirkung sockeln (rfFits prüft, ob die Rune auf der Karte wirkt)
  const k = g.type, cs = h.deck.filter(c => !c.rune && !canSocket(c, g));
  let best = null, bs = -99;
  for(const c of cs){
    let fit = ''; try { fit = typeof rfFits === 'function' ? rfFits(c, k) : ''; } catch(e){ fit = 'x'; }
    if(fit) continue;
    const d = CARDS[c.key], st = stats(c), r = B2_R.indexOf(d.rarity) + (c.upgraded ? 0.5 : 0), dmg = st.dmg || 0, blk = st.block || 0, cost = st.cost || 0;
    let v = 0;
    if(k === 'rn_shelter') v = 6 - dmg * 0.25 - r - cost * 0.3;                  // Schaden -> Block: schwache Angriffe, nie die starken
    else if(k === 'rn_mend') v = 6 - blk * 0.25 - r;                              // Block -> Heilung: schwache Blockkarten
    else if(k === 'rn_wide') v = (d.type === 'block' ? blk * 0.3 : st.aoe ? -9 : dmg * 0.15) + r * 0.3;
    else if(k === 'rn_focus') v = (st.aoe || st.blockAll || st.healAll ? 5 : 0) + r * 0.3;
    else if(k === 'rn_relay') v = (d.type === 'block' ? blk * 0.3 : 0) + (st.draw || 0) * 2 + (st.energy ? 4 : 0) + r * 0.3 - cost * 0.2;
    else if(k === 'rn_twin') v = (cost <= 1 ? 4 : 1) + r * 0.7 + (d.type === 'attack' ? dmg * 0.12 : d.type === 'block' ? blk * 0.12 : 0);
    else if(k === 'rn_impact') v = (d.type === 'attack' ? 3 + dmg * 0.2 : -9) + r * 0.3;
    else if(k === 'rn_hinder') v = (d.type === 'attack' ? 2 + (st.hits || 1) * 0.5 : 0) + r * 0.3;
    else v = r * 0.8 + (d.spec === h.spec ? 0.7 : 0);
    if(v > bs){ bs = v; best = c; }
  }
  return best;
}
function b2GemTarget(h, g){
  if(g.rune){ const c = b2RuneTarget(h, g); if(c) return c; if(h.spec === 'rift') return null; }                            // Edelstein in passende Karte: höchste Seltenheit, eigene Subklasse, oft gespielt (Angriff/Block)
  const cs = h.deck.filter(c => !canSocket(c, g));
  return cs.sort((x, y) => { const f = c => slotsOf(CARDS[c.key].rarity) * 0.5 + B2_R.indexOf(CARDS[c.key].rarity) + (c.upgraded ? 0.5 : 0) + (CARDS[c.key].spec === h.spec ? 0.7 : 0) - 0.6 * (c.gems || []).length; return f(y) - f(x); })[0];
}
function b2Post(){
  for(const id of S.party){
    const p = S.post[id]; if(!p || p.ready) continue;
    const h = S.heroes[id];
    if(p.kind === 'reward' && !p.picked){
      const cs = (p.cards || []).map(k => [k, b2CardScore(h, k)]).sort((a, b) => b[1] - a[1]);
      const bestSc = cs.length ? cs[0][1] : -9;
      if(bestSc < 3.2 && h.rerolls > 0 && !p.rr){ p.rr = 1; B2USE(h.spec, 'reroll'); return {t:'reroll', h:id}; }
      if(bestSc < 2.4 && c3DeckLen(h) >= 12){ B2USE(h.spec, 'skip'); B2LOG(h, 'skip reward ' + (p.cards || []).join(',')); return {t:'pick', h:id, key:null}; }
      B2USE(h.spec, 'pick'); B2LOG(h, 'pick ' + (cs[0] ? cs[0][0] : '-')); return {t:'pick', h:id, key:cs[0] ? cs[0][0] : null};
    }
    for(const g of h.gems){ const c = b2GemTarget(h, g); if(c){ B2USE(h.spec, 'gem'); return {t:'socket', h:id, card:c.id, gem:g.id}; } }
    if(p.kind === 'camp' && !p.restDone && !p.campDone && !p.upgradeDone && !p.unsocketDone){
      const bossNext = (S.room || 0) % 10 >= 8, need = bossNext ? 0.8 : 0.62;
      const up = b2UpgradeTarget(h);
      if(h.hp < h.maxHp * need || !up){ B2USE(h.spec, 'rest'); return {t:'rest', h:id}; }
      B2USE(h.spec, 'upgrade'); B2LOG(h, 'upgrade ' + up.key); return {t:'campup', h:id, card:up.id};
    }
    if(p.kind === 'camp' && !p.campDone) return {t:'campdone', h:id};
    if(p.kind === 'shop' && p.shop && !p.b2done){
      const keep = h.spec === 'thief' ? 120 : 0;                       // Thief: Gold ist Schaden (Greed)
      const gold = (h.gold || 0) - keep;
      const rm = b2Weakest(h);
      if(!p.removed && rm && gold >= removeCost(h) && c3DeckLen(h) > MIN_DECK + 2 && B2_R.indexOf(CARDS[rm.key].rarity) === 0){ B2USE(h.spec, 'remove'); return {t:'remove', h:id, card:rm.id}; }
      const cards = p.shop.cards.map((o, i) => [o, i]).filter(([o]) => !o.sold && o.price <= gold && b2CardScore(h, o.key) >= 4).sort((a, b) => b2CardScore(h, b[0].key) - b2CardScore(h, a[0].key));
      if(cards.length){ B2USE(h.spec, 'buyCard'); B2LOG(h, 'buy ' + cards[0][0].key); return {t:'buy', h:id, kind:'card', idx:cards[0][1]}; }
      const gems = p.shop.gems.map((o, i) => [o, i]).filter(([o]) => !o.sold && o.price <= gold && o.gem.tier >= 2 && h.deck.some(c => !canSocket(c, o.gem))).sort((a, b) => b[0].gem.tier - a[0].gem.tier);
      if(gems.length){ B2USE(h.spec, 'buyGem'); return {t:'buy', h:id, kind:'gem', idx:gems[0][1]}; }
      p.b2done = 1;
    }
    return {t:'ready', h:id};
  }
  return null;
}
function b2Map(){
  const L = living(), dead = heroList().filter(h => h.dead).length;
  const hp = L.reduce((a, h) => a + h.hp / h.maxHp, 0) / Math.max(1, heroList().length);
  const gold = L.reduce((a, h) => a + (h.gold || 0), 0) / Math.max(1, L.length);
  const bossSoon = (S.room || 0) % 10 >= 7;
  const o = S.mapOpts || [];
  const sc = t => ({
    camp: (hp < 0.55 || dead ? 9 : hp < 0.75 ? 4 : 1) + (bossSoon && hp < 0.85 ? 3 : 0),
    elite: hp >= 0.8 && !dead && !bossSoon ? 6 : hp >= 0.7 && !dead ? 2 : -5,
    shop: gold >= 110 ? 5 + (dead ? 2 : 0) : 1,
    normal: 3, event: 3.2 - (hp < 0.5 ? 1 : 0), boss: 0})[t] ?? 0;
  const t = o.slice().sort((a, b) => sc(b) - sc(a))[0] || o[0];
  B2USE('team', 'room:' + t); return {t:'room', type:t};
}

// ---------- Events: wie sim_bot.js durch die sichtbaren Knöpfe, aber nach Text bewertet (Heilen bei wenig HP, keine HP-Opfer/Kämpfe wenn schwach) ----------
function b2EvScore(b){
  const t = (b.textContent || '').toLowerCase(), L = living();
  const hp = L.reduce((a, h) => a + h.hp / h.maxHp, 0) / Math.max(1, heroList().length);
  let v = 0;
  if(/heal|rest|restore|recover|mend/.test(t)) v += hp < 0.7 ? 5 : 1;
  if(/upgrade/.test(t)) v += 2.5;
  if(/gem|gold|treasure|relic|reward|card/.test(t)) v += 1.5;
  if(/damage equal to|lose|sacrifice|curse|wound|max hp/.test(t)) v += hp < 0.5 ? -5 : hp < 0.75 ? -2 : -0.5;
  if(/fight|battle|attack|duel|challenge/.test(t)) v += hp >= 0.75 ? 1 : -3;
  if(/remove/.test(t)) v += 1;
  return v;
}
botEvent = (function(){ const _be = botEvent; return function(){
  const ev = S.event;
  if(!ev || ev.type === 'buddy') return _be.apply(this, arguments);
  if(BOTSTATE.ev !== ev){ BOTSTATE.ev = ev; BOTSTATE.evN = 0; BOTSTATE.evSeen = {}; }
  if(ev.pend){                                          // ausstehende Auswahlen (Gilde, Waffenkammer, Schmiede …): direkt per op 'claim' beantworten
    for(const id of Object.keys(ev.pend)){
      const q = ev.pend[id], h = S.heroes[id]; if(!q || !q.length || !h || h.dead) continue; const c = q[0];
      let a = null;
      if(c.kind === 'cards'){ const cs = (c.keys || []).map((k, i) => [i, b2CardScore(h, k)]).sort((x, y) => y[1] - x[1]); a = {t:'ev', op:'claim', h:id, i: cs.length && (cs[0][1] >= 2.4 || c3DeckLen(h) < 12) ? cs[0][0] : -1}; }
      else if(c.kind === 'forage'){ a = {t:'ev', op:'claim', h:id, i:-2}; }
      else if(c.kind === 'prune' || c.kind === 'remove'){ const rm = b2Weakest(h); a = {t:'ev', op:'claim', h:id, card: rm && c3DeckLen(h) > MIN_DECK + 2 && B2_R.indexOf(CARDS[rm.key].rarity) === 0 ? rm.id : -1}; }
      else if(c.kind === 'upgrade'){ const up = b2UpgradeTarget(h); a = {t:'ev', op:'claim', h:id, card: up ? up.id : -1}; }
      else if(c.kind === 'foil'){ const fc = h.deck.filter(x => !x.foil).sort((x, y) => B2_R.indexOf(CARDS[y.key].rarity) - B2_R.indexOf(CARDS[x.key].rarity))[0]; a = {t:'ev', op:'claim', h:id, card: fc ? fc.id : -1}; }
      if(a){ B2USE('team', 'evClaim:' + c.kind); BOTSTATE.evClaimN = (BOTSTATE.evClaimN || 0) + 1; if(BOTSTATE.evClaimN < 400) return a; }
    }
  }
  if(BOTSTATE.evN >= 40) return _be.apply(this, arguments);
  BOTSTATE.evN++;
  try { showEvent(); } catch(e){}
  const rs = typeof roomScreen !== 'undefined' ? roomScreen : document.body;
  const key = b => (b.id || '') + '|' + (b.textContent || '').trim().slice(0, 40) + '|' + JSON.stringify(Object.assign({}, b.dataset));
  const vis = b => !b.disabled && !b.closest('[disabled],.hidden') && b.getAttribute('aria-disabled') !== 'true';
  const L = [...rs.querySelectorAll('button,[data-v],[data-i],[data-a],[data-g],.card')].filter(b => vis(b) && b.id !== 'evLeave' && !/^(leave|close|back|skip|menu|stats|inventory)/i.test((b.textContent || '').trim()) && (BOTSTATE.evSeen[key(b)] || 0) < 2);
  B2LOG(null, `event ${ev.type} n${BOTSTATE.evN} buttons ${L.length} phase ${S.phase}`);
  if(L.length){
    const i0 = (BOTSTATE.evN * 7 + (S.room || 0)) % L.length;
    const b = L.map((x, i) => [x, b2EvScore(x) - 0.01 * ((i - i0 + L.length) % L.length)]).sort((p, q) => q[1] - p[1])[0][0];
    BOTSTATE.evSeen[key(b)] = (BOTSTATE.evSeen[key(b)] || 0) + 1; BOTSTATE.evEl = b; B2USE('team', 'evClick');
    return {t:'evclick', k:key(b)};
  }
  BOTSTATE.evN = Math.max(BOTSTATE.evN, 40); const r = _be.apply(this, arguments); B2LOG(null, 'event fallback ' + JSON.stringify(r) + ' pend ' + JSON.stringify(ev.pend || null).slice(0, 160)); return r;
}; })();

// ---------- Messung: werden die Klassenmechaniken wirklich benutzt? (B2.mech[spec][Zähler]) ----------
B2.mech = {}; B2.prev = {};
function b2Track(){
  if(!inCombat || !S.heroes) return;
  const M = (sp, k, v, max) => { const o = B2.mech[sp] || (B2.mech[sp] = {}); if(max) o[k] = Math.max(o[k] || 0, v); else o[k] = (o[k] || 0) + v; };
  for(const h of heroList()){
    if(h.dead) continue; const P = B2.prev[h.id] || (B2.prev[h.id] = {}), sp = h.spec;
    if(sp === 'druid' && h.m2){ if(P.spirit && h.m2.spirit && P.spirit !== h.m2.spirit) M(sp, 'spiritSwitch', 1); P.spirit = h.m2.spirit; }
    if(sp === 'celestial' && h.m2){ if(h.m2.wrath && !P.wrath) M(sp, 'wrathEnter', 1); P.wrath = !!h.m2.wrath; }
    if(sp === 'elemental' && h.m2){ if(h.m2.dbl && !P.dbl) M(sp, 'tripleCombo', 1); P.dbl = !!h.m2.dbl; }
    if(sp === 'acolyte'){ M(sp, 'corruptionMax', h.corruption || 0, 1); }
    if(sp === 'tidecaller'){ M(sp, 'servantsMax', (h.servants || []).length, 1); M(sp, 'depthMax', h.status.depth || 0, 1); }
    if(sp === 'knockout'){ const f = h.status.fury || 0; if(P.fury >= 10 && f < P.fury) M(sp, 'counterPunch', 1); P.fury = f; }
    if(sp === 'thief') M(sp, 'goldMax', h.gold || 0, 1);
    if(sp === 'stormweaver') M(sp, 'cloudMax', h.status.swCloud || 0, 1);
    if(sp === 'rift' && typeof portalOf === 'function') M(sp, 'portalsMax', living().reduce((a, u) => a + portalOf(u), 0), 1);
    if(sp === 'deadeye'){ M(sp, 'coverMax', heroList().reduce((a, u) => a + (u.status.deCover || 0), 0), 1); M(sp, 'markMax', alive().reduce((a, e) => Math.max(a, e.status.mark || 0), 0), 1); }
    if(sp === 'dreamweaver') M(sp, 'dreamMax', alive().reduce((a, e) => Math.max(a, e.status.dream || 0), 0), 1);
    if(sp === 'templar'){ M(sp, 'thornsMax', h.status.thorns || 0, 1); if(h.status.taunt && !P.taunt) M(sp, 'taunt', 1); P.taunt = !!h.status.taunt; }
    if(sp === 'popidol'){ const on = (S.sgSpot || []).filter(id => id !== h.id).join(','); if(on && on !== P.spot) M(sp, 'spotlightAlly', 1); P.spot = on; if(on) M(sp, 'spotRounds', 1); if(typeof sgS === 'function') M(sp, 'cheerMax', sgS(h).cheer || 0, 1); }
    if(sp === 'dissrapper' && typeof sgS === 'function'){ const g = sgS(h); M(sp, 'cheerMax', g.cheer || 0, 1); M(sp, 'booMax', g.boo || 0, 1);
      if(g.last && g.last !== P.last){ M(sp, g.last.k === 'ovation' ? 'ovation' : g.last.k === 'shutdown' ? 'shutdown' : 'tumult', 1); P.last = g.last; } }
    if(sp === 'melody' && typeof sgS === 'function'){ M(sp, 'melodies', (h.sgMel || []).length, 1); }
    if(sp === 'barbarian' && typeof krStage === 'function') M(sp, 'stageMax', krStage(h), 1);
    if(sp === 'drunkmaster' || sp === 'nightfighter' || sp === 'gladiator'){ if(h.status.taunt && !P.taunt) M(sp, 'taunt', 1); P.taunt = !!h.status.taunt; }
    if(sp === 'deathbringer') M(sp, 'poisonMax', alive().reduce((a, e) => Math.max(a, e.status.poison || 0), 0), 1);
    if(sp === 'deathbringer') M(sp, 'virMax', alive().reduce((a, e) => Math.max(a, e.status.dbVir || 0), 0), 1);
    if(sp === 'assassin'){ if(h.status.invis && !P.inv) M(sp, 'invisible', 1); P.inv = !!h.status.invis; }
  }
}

// ---------- Hauptschritt ----------
botStep = async function(specIdx){
  const ph = S.phase;
  try { if(ph === 'hero') b2Track(); } catch(e){}
  if(ph === 'hero'){
    const H = heroList().filter(h => !h.dead && !h.turnDone).sort((a, b) => b2Order(a) - b2Order(b));
    if(!H.length) return null;
    const h = H[0]; B2.dec++;
    const rk = S.room + '.' + S.round; if(B2.lastRk !== rk){ B2.lastRk = rk; B2LOG(null, 'STATE ' + heroList().map(u => `${u.spec} ${u.dead ? 'DEAD' : u.hp + '/' + u.maxHp + ' b' + (u.block || 0) + ' inc' + (() => { try { return incomingFor(u); } catch(e){ return '?'; } })()}`).join(', ') + ' | ' + (S.enemies || []).filter(e => !e.dead).map(e => `${e.name} ${e.hp}/${e.maxHp}${e.block ? ' b' + e.block : ''}${e.aegisL && e.aegisL.length ? ' aegis' + JSON.stringify(e.aegisL) : ''} {${Object.keys(e.status || {}).filter(k => e.status[k]).map(k => k + ':' + e.status[k]).join(' ')}} [${e.intent ? (e.intent.name || '') + ' ' + (e.intent.dmg || '') : ''}]`).join(', ')); }
    return b2HeroTurn(h);
  }
  if(ph === 'post') return b2Post();
  if(ph === 'map') return b2Map();
  return b2OldStep(specIdx);
};
