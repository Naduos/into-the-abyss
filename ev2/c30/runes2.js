/* ===== Rift Architect: Runen 2.0 (Entwurf tools/rift_rework.md Abschnitt 2, Audit tools/rift_rune_audit.md) =====
   Jede Karte im Deck des Rift hat genau einen Rune-Slot (Ausnahmen: Unplayable, Fluch, im Kampf erzeugte Karten, Rune Forge).
   Runen liegen im Beutel (h.gems, rune:true) und werden wie Edelsteine eingesetzt; belegte Slots nehmen keine neue Rune,
   Herausnehmen nur am Lagerfeuer (Unsocket). Keine Start-Runen.
   Eignung wird nie nach Kartennamen geprueft, sondern an der Wirkungsbeschreibung der fertig berechneten Karte (rfDesc), fuer alle 4 Varianten.
   Die Rune wird ganz am Ende von stats() angewendet (nach Upgrade, Foil, Edelsteinen), damit Edelsteine mitskalieren/mitgewandelt werden. */
const rfRuneKey = g => g && g.type ? (RUNE_TYPES[g.type] || {}).key || null : null;
const rfMigrateRune = r => { if(r && r.type && RUNE_LEGACY.includes(r.type)) r.type = RUNE_COMMON[RUNE_LEGACY.indexOf(r.type) % 3]; return r; };
function rfMigrateRunes(){ try { for(const h of heroList()){ (h.gems || []).forEach(g => { if(g.rune) rfMigrateRune(g); });
    (h.deck || []).forEach(c => { if(!c.rune) return; const old = c.rune.type, legacy = RUNE_LEGACY.includes(old); rfMigrateRune(c.rune);
      if(!legacy || h.spec !== 'rift') return;                                                                  // alte Rune auf einer Karte: nur behalten, wenn die neue Rune dort wirkt, sonst eine passende Common-Rune, sonst zurueck in den Beutel
      const free = {...c, rune:null}, ok = [c.rune.type, 'rn_still', 'rn_shelter', 'rn_focus'].find(k => !rfFits(free, k));
      if(ok) c.rune.type = ok; else { h.gems.push(c.rune); c.rune = null; } }); } } catch(e){} }

/* ---------- Slot ---------- */
const rfHasSlot = c => { const d = c && CARDS[c.key]; return !!(d && !d.unplayable && d.type !== 'curse' && d.type !== 'status' && !c.tmp && !d.noRuneSlot); };
const rfSlotShown = (c, d) => !!(c.rune || ((heroOfCard(c) || {}).spec === 'rift' && rfHasSlot(c)));
/* Beutel-Rune: Karten in Hand/Deck des Rift */
/* Option-Schluessel: 'rn_focus' = Basis-Stufe, 'rn_focus@2' = Stufe 2 (Rare) */
const rfOptSplit = o => { const [k, l] = String(o).split('@'); return {k, lv:l == null ? null : +l}; };
const rfOpt = (k, lv) => lv == null || lv === rfBaseLv(k) ? k : k + '@' + lv;
const rfNewRune = (opt, temp) => { const {k, lv} = rfOptSplit(opt); return {id:uid++, rune:true, type:k, tier:3, ...(lv != null && lv !== rfBaseLv(k) ? {lv} : {}), ...(temp ? {temp:true} : {})}; };
const rfRuneKinds = h => { const s = new Set(); for(const c of (h.deck || [])) if(c.rune && !c.rune.temp) s.add(rfRuneKey(c.rune)); return s.size; };
const rfRuneCards = list => list.filter(c => c.rune).length;

/* ---------- Wirkungsbeschreibung ---------- */
const RF_ENEMY_DEBUFFS = ['weak', 'vuln', 'poison', 'burn', 'ice', 'mark'], RF_ENEMY_ALL = {weak:'weakAll', vuln:'vulnAll', poison:'poisonAll', burn:'burnAll', ice:'iceAll', mark:'markAll'};

/* ---------- Kartentyp durch Rune: Shelter (Schaden -> Block) macht die Karte zum Block, Mending (Block -> Heilung) zum Skill.
   cardD(c) ersetzt im ganzen Spiel CARDS[c.key] (Regex in rift.py); ohne Rune oder ohne Typwechsel kommt exakt CARDS[c.key] zurueck.
   Die Typ-Kopie wird je Kartendefinition gecacht, die Entscheidung haengt nur von Rune + Definition ab (koop-deterministisch). ---------- */
const RF_TYPE_CACHE = new WeakMap();
function rfTypeOf(c, d){
  if(!c.rune || c._rfNo || !d) return null;
  const k = rfRuneKey(c.rune), t = d.type;
  if(k === 'rn_shelter') return (t === 'attack' || t === 'skill') && !d.blockStrike && !d.backstab ? 'block' : null;
  if(k === 'rn_mend') return t === 'block' && !d.dmg && !d.dmgMax && !d.blockStrike ? 'skill' : null;
  return null;
}
function cardD(c){
  const d = CARDS[c.key];
  if(!c.rune || !d) return d;
  const t = rfTypeOf(c, d); if(!t || t === d.type) return d;
  let m = RF_TYPE_CACHE.get(d); if(!m) RF_TYPE_CACHE.set(d, m = {});
  return m[t] || (m[t] = {...d, type:t, rfType0:d.type});
}
const rfPlain = c => stats({...c, rune:null});
function rfDesc(c){
  const d = CARDS[c.key], s = rfPlain(c), x = s.ax || {};
  const o = {d, s, x, gems:(c.gems || []).map(g => g.type)};
  o.play = !d.unplayable && d.type !== 'curse' && d.type !== 'status';
  o.power = d.type === 'buff';
  o.dmg = (s.dmg > 0 || s.dmgMax > 0) && !s.blockStrike && !s.backstab;
  o.mode = !o.dmg ? 'none' : s.aoe ? 'aoe' : s.random ? 'random' : ['pierce', 'front', 'back', 'splash'].includes(s.atkType) ? s.atkType : 'single';
  o.enemyDebuff = RF_ENEMY_DEBUFFS.some(k => s[k] > 0) || RF_ENEMY_DEBUFFS.some(k => s[RF_ENEMY_ALL[k]] > 0);
  o.singleEnemy = needsTarget(s) && !s.aoe && !s.random && !['pierce', 'front', 'back', 'splash'].includes(s.atkType) && !s.pull && !(x.c3 === 'rf' && x.rfNoWide);
  o.areaEnemy = !!s.aoe || !!s.random || RF_ENEMY_DEBUFFS.some(k => s[RF_ENEMY_ALL[k]] > 0) && !s.dmg;
  o.block = s.block > 0 && !s.blockAll, o.blockAll = s.blockAll > 0;
  o.heal = s.heal > 0 && !s.healAll, o.healAll = s.healAll > 0;
  o.portal = (x.rfPortal || 0) > 0, o.portalAll = (x.rfPortalAll || 0) > 0;
  o.relay = !!x.rfRelay;
  o.makesRune = !!(x.rfForge || x.rfChalk || (c.gems || []).some(g => g.type === 'runegem'));
  o.loan = !!c.wormFrom;
  o.atkGems = (c.gems || []).some(g => (GEM_TYPES[g.type] || {}).attackOnly);
  o.selfGem = (c.gems || []).some(g => (GEM_TYPES[g.type] || {}).rfSelfOnly);
  o.hitFx = !!(x.rfHitFx);
  o.xcost = !!d.xCost || !!x.xCost;
  o.noTwin = !!(x.rfNoTwin);
  return o;
}
/* relayable: Block, Heilung, Karten, Energie, Might auf ein einzelnes Heldenziel (nie ALL, nie Power, nie reiner Zug-Status) */
const rfRelayable = D => !D.power && !D.x.rfTurnOnly && !!(D.block || D.heal || D.s.draw > 0 || D.s.allyDraw > 0 || D.s.energy > 0 || D.s.power > 0);
const rfSc = (v, f) => v > 0 ? Math.max(1, Math.round(v * f)) : 0;

/* ---------- die 10 Runen: fits(D) liefert den Grund oder '', apply(s, c, D) wandelt die fertigen Werte ---------- */
const RUNE_FX = {
  rn_wide:{
    fits(D){
      if(D.power) return 'Not on Power cards';
      if(D.mode === 'aoe') return 'Already hits ALL';
      if(D.s.random) return 'Random targets';
      const hero = D.block || D.heal || D.portal;
      if(!D.singleEnemy && !hero) return D.s.pull || D.mode === 'pierce' || D.mode === 'front' || D.mode === 'back' ? 'Positional attack' : D.blockAll || D.healAll ? 'Already hits ALL' : 'No single target';
      if(D.relay && (D.block || D.heal)) return 'Relay would be useless';
      if(D.selfGem === false && false) return '';
      return '';
    },
    apply(s, c, D){
      const f = rfRv(c, 'rn_wide');
      if(D.singleEnemy){
        if(D.dmg){ s.aoe = true; s.atkType = 'aoe'; if(s.dmg) s.dmg = rfSc(s.dmg, f); if(s.dmgMax){ s.dmgMin = rfSc(s.dmgMin, f); s.dmgMax = rfSc(s.dmgMax, f); } for(const k of RF_ENEMY_DEBUFFS) if(s[k]) s[k] = rfSc(s[k], f); }
        else for(const k of RF_ENEMY_DEBUFFS) if(s[k]){ s[RF_ENEMY_ALL[k]] = (s[RF_ENEMY_ALL[k]] || 0) + rfSc(s[k], f); s[k] = 0; }
      }
      let hero = false;
      if(D.block){ s.blockAll = (s.blockAll || 0) + rfSc(s.block, f); s.block = 0; hero = true; }
      if(D.heal){ s.healAll = (s.healAll || 0) + rfSc(s.heal, f); s.heal = 0; hero = true; }
      const x = {...(s.ax || {})};
      if(D.portal){ x.rfPortalAll = (x.rfPortalAll || 0) + rfSc(x.rfPortal, f); delete x.rfPortal; hero = true; s.ax = x; }
      if(hero) s.rfTgt = 'all';
    },
  },
  rn_focus:{
    fits(D){
      if(D.power) return 'Not on Power cards';
      const all = D.blockAll || D.healAll || D.portalAll;
      if(D.mode === 'aoe' || D.mode === 'random') return D.selfGem && false ? '' : '';
      if(D.mode === 'single' || D.mode === 'pierce' || D.mode === 'front' || D.mode === 'back' || D.mode === 'splash') { if(!all && !(D.s.weakAll || D.s.vulnAll || D.s.markAll)) return 'Already single target'; }
      if(all) return '';
      if(D.s.weakAll || D.s.vulnAll || D.s.poisonAll || D.s.burnAll || D.s.iceAll || D.s.markAll) return '';
      return 'Already single target';
    },
    apply(s, c, D){
      const f = rfRv(c, 'rn_focus');
      if(D.mode === 'aoe'){ s.aoe = false; s.atkType = null; if(s.dmg) s.dmg = rfSc(s.dmg, f); if(s.dmgMax){ s.dmgMin = rfSc(s.dmgMin, f); s.dmgMax = rfSc(s.dmgMax, f); } for(const k of RF_ENEMY_DEBUFFS) if(s[k]) s[k] = rfSc(s[k], f); }
      else if(D.mode === 'random'){ s.random = false; }
      if(!D.dmg || D.mode === 'aoe') for(const k of RF_ENEMY_DEBUFFS) if(s[RF_ENEMY_ALL[k]] > 0){ s[k] = (s[k] || 0) + rfSc(s[RF_ENEMY_ALL[k]], f); s[RF_ENEMY_ALL[k]] = 0; }
      let hero = false;
      if(D.blockAll){ s.block = (s.block || 0) + rfSc(s.blockAll, f); s.blockAll = 0; hero = true; }
      if(D.healAll){ s.heal = (s.heal || 0) + rfSc(s.healAll, f); s.healAll = 0; hero = true; }
      const x = {...(s.ax || {})};
      if(D.portalAll){ x.rfPortal = (x.rfPortal || 0) + rfSc(x.rfPortalAll, f); delete x.rfPortalAll; hero = true; s.ax = x; }
      if(hero) s.rfTgt = 'any';
    },
  },
  rn_shelter:{
    fits(D){
      if(D.power) return 'Not on Power cards';
      if(!D.dmg) return 'No damage on this card';
      if(D.s.pull || (D.hitFx && !(D.x.rfSing || D.x.rfMomEn || D.x.rfBreach))) return 'Shelter would remove effects';   // Bonus-/Treffer-Effekte mit Block-Entsprechung (Singularity, Shatter Line, Breach) bleiben erlaubt
      return '';
    },
    apply(s, c, D){                                                                 // Zielform bleibt: Area -> ALL heroes, Splash -> Held + Nachbarn (50 %), Pierce -> Held + dahinter (50 %), Random -> je Treffer ein zufaelliger Held
      const f = rfRv(c, 'rn_shelter'), hits = Math.max(1, s.hits || 1), gx = ((D.d.rfType0 || D.d.type) === 'attack' && !D.d.xCost && (s.hits || 1) === 1 && !(s.hitsMax > 1) && s._gemD && s._gemD.dmg > 0 && !(s.ax && s.ax.thAgain)) ? s._gemD.dmg : 0, per = rfSc(Math.max(1, (s.dmgMax ? s.dmgMax : s.dmg) + gx), f), sum = per * hits, ex = s.extra || 0, mode = D.mode;
      s.dmg = 0; s.dmgMin = 0; s.dmgMax = 0; s.hits = 1; s.hitsMin = 0; s.hitsMax = 0; s.aoe = false; s.random = false; s.crit = false; s.assn = false; s.atkType = null;
      for(const k of [...RF_ENEMY_DEBUFFS, 'detonate', 'extra', 'leech', 'leechCap']) s[k] = 0;
      s.pull = false; s.rfTgt = 'any'; s.rfShelter = true; s.rfShN = 0; s.rfShH = 1; s.rfCF = f;
      if(mode === 'aoe'){ s.blockAll = (s.blockAll || 0) + sum; s.rfTgt = 'all'; s.rfShH = hits; }
      else if(mode === 'random'){ s.rfRnd = hits; s.rfRndV = per; s.rfTgt = 'all'; }
      else if(mode === 'single' && hits > 1){ s.block = (s.block || 0) + per; s.rfShN = hits; }   // Mehrfachtreffer bleibt: je Treffer eine Block-Instanz (Bonus pro Treffer geht auf jede Instanz)
      else { s.block = (s.block || 0) + sum; s.rfShH = hits;
        if(mode === 'splash') s.rfShSp = Math.max(2, ex);
        else if(mode === 'pierce') s.rfShPi = 1 + ex; }
    },
  },
  rn_mend:{
    fits(D){
      if(D.power) return 'Not on Power cards';
      if(!D.block && !D.blockAll && !D.x.rfShard) return 'No Block on this card';
      return '';
    },
    apply(s, c, D){                                                               // Alles, was Block gaebe, gibt Heilung (Faktor je Stufe): Block, Block fuer ALL, Anchor/Mirror/Phase/Shard (Handler lesen s.rfMend)
      const f = rfRv(c, 'rn_mend'); s.rfMend = true; s.rfCF = f; s.rfMendB = 0;
      if(D.block){ const v = rfSc(s.block, f); s.heal = (s.heal || 0) + v; s.rfMendB = v; s.block = 0; if(D.d.selfOnly || !heroTargetable(D.d)) s.rfTgt = 'any'; }
      if(D.blockAll){ s.healAll = (s.healAll || 0) + rfSc(s.blockAll * Math.max(1, s.hits || 1), f); s.blockAll = 0; s.hits = 1; }
    },
  },
  rn_relay:{
    fits(D){
      if(D.power) return 'Not on Power cards';
      if(D.relay) return 'Already has Relay';
      if(D.x.rfAnchor) return 'Nothing to relay';
      if(D.x.rfTurnOnly) return 'Nothing to relay';
      if(!rfRelayable(D)) return 'Nothing to relay';
      return '';
    },
    apply(s){ s.ax = {...(s.ax || {}), rfRelay:1, rfRune:1}; },
  },
  rn_still:{
    fits(D){ return ''; },                                                                                   // passt in jede Karte: Retain wirkt immer (auch bei Retain/0 Kosten/X/Power), Kosten sinken nie unter 0
    apply(s, c, D){ s.ax = {...(s.ax || {}), retain:1, rfStill:1};                                           // Stufen Rare/Epic/Legendary: [je Zug, sofort]
      const v = rfRv(c, 'rn_still'), t = c.c3retF === S.fight ? (c.c3ret || 0) : 0, n = t * v[0] + v[1];
      if(n && inCombat() && typeof s.cost === 'number' && !(D && D.xcost) && s.cost > 0){ s.cost = Math.max(0, s.cost - n); s.rfStillN = n; } },
  },
  rn_twin:{
    fits(D){
      if(D.power || D.d.type === 'buff') return 'Can\'t be twinned';
      if(D.s.banish || D.xcost || D.makesRune || D.loan || D.noTwin) return 'Can\'t be twinned';
      if(D.s.repeats > 1) return 'Can\'t be twinned';
      return '';
    },
    apply(s, c){ if(!(c && c.rune && rfLv(c.rune) >= 4)) s.cost += 1; s.repeats = Math.max(1, s.repeats || 1) * 2; s.rfTwin = true; },
  },
  rn_impact:{
    fits(D){ if(D.power) return 'Not on Power cards'; if(!D.dmg) return 'No damage on this card'; return ''; },
    apply(s, c){ s.rfRn = 'impact'; s.rfSpend = 1; s.rfRnV = rfRv(c, 'rn_impact'); },
  },
  rn_hinder:{
    fits(D){ if(D.power) return 'Not on Power cards'; return ''; },
    apply(s, c){ const v = rfRv(c, 'rn_hinder'); s.rfRn = 'hinder'; s.rfSpend = v[1]; s.rfRnV = v[1]; s.rfRnB = v[0]; },
  },
  rn_valor:{
    fits(D){ if(D.power) return 'Not on Power cards'; return ''; },
    apply(s, c){ const v = rfRv(c, 'rn_valor'); s.rfRn = 'valor'; s.rfSpend = v[1]; s.rfRnV = v[1]; s.rfRnB = v[0]; },
  },
};
/* Zielwechsel beidseitig: Gem "nur Self" (Mercy Gate) gegen Runen, die das Ziel aendern; Shelter gegen Angriffs-Edelsteine */
const RF_RETARGET = new Set(['rn_wide', 'rn_focus', 'rn_shelter', 'rn_mend']);
/* Eignung der Rune "im Prinzip" (ohne Gems) und je Gem die Frage, ob er nach der Rune noch wirkt. Gems mit uebertragbarem Wert (Damage -> Block bei Shelter, Protection -> Heilung bei Mending) wirken umgewandelt. */
function rfFitsBase(c, key){
  const rk = (RUNE_TYPES[key] || {}).key; if(!rk) return 'Unknown Rune';
  const c2 = {...c, gems:[]};
  const D = rfDesc(c2);
  if(!D.play) return 'No Rune slot';
  const r = RUNE_FX[rk].fits(D); if(r) return r;
  const probe = rfApplyTo(rfPlain(c2), c2, rk, D);
  if(rfSame(rfPlain(c2), probe) && rk !== 'rn_still') return 'No effect on this card';
  return '';
}
const rfSig = s => { const o = {}; for(const k of Object.keys(s)){ if(k === 'gemX2' || k === '_gemD' || k === '_gemDD') continue; const v = s[k]; if(typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') o[k] = v; else if(k === 'ax' && v) for(const a of Object.keys(v)) if(typeof v[a] !== 'object') o['ax.' + a] = v[a]; } return JSON.stringify(o); };
function rfGemWhy(c, key, g){                 // '' = Gem wirkt auch mit der Rune, sonst Grund
  const rk = (RUNE_TYPES[key] || {}).key; if(!rk || !g || g.rune) return '';
  const rn = {id:-1, rune:true, type:rk, tier:3}, gl = (c.gems || []), all = gl.includes(g) ? gl : [...gl, g];
  const T = GEM_TYPES[g.type] || {};
  if(rk === 'rn_twin' && g.type === 'runegem') return 'Can\'t be twinned';
  try {
    const A = {...c, gems:all, rune:rn}, B = {...c, gems:all.filter(x => x !== g), rune:rn}, sA = stats(A);
    if(g.type === 'radius' && typeof c3RadiusWhy === 'function' && c3RadiusWhy(B)) return `No effect with ${(RUNE_TYPES[rk] || {}).name}`;     // Radius: gleiche Regel wie beim Sockeln (z. B. Breadth macht ALL)
    if(RF_RETARGET.has(rk) && T.rfSelfOnly && sA.rfTgt) return 'Only on Self cards';
    if(T.attackOnly && !(sA.dmg > 0 || sA.dmgMax > 0) && !(g.type === 'radius' && (sA.rfShSp || sA.rfShPi))){ const sN = stats({...c, gems:all, rune:null}); if(sN.dmg > 0 || sN.dmgMax > 0) return `No effect with ${(RUNE_TYPES[rk] || {}).name}`; }                 // Angriffs-Gem, dessen Schaden durch die Rune wegfaellt
    { const Dg = rfDesc({...c, gems:[g], rune:null}), r0 = RUNE_FX[rk].fits(Dg); if(r0) return r0; }                               // Gem verhindert die Rune-Wirkung (z. B. Radius macht "Splash", Breadth braucht Einzelziel)
    if(rfSig(sA) === rfSig(stats(B)) && cardDesc(A) === cardDesc(B)) return `No effect with ${(RUNE_TYPES[rk] || {}).name}`;
  } catch(e){ console.error(e); }
  return '';
}
function rfFits(c, key, extraGem){            // Prinzip + alle Gems (auch ein neuer Gem): fuer Gem-Sockel auf Karten mit Rune und fuer temporaere Runen (Chalk)
  const r = rfFitsBase(c, key); if(r) return r;
  const list = [...(c.gems || []), ...(extraGem ? [extraGem] : [])], c2 = extraGem ? {...c, gems:list} : c;
  for(const g of list){ const w = rfGemWhy(c2, key, g); if(w) return w; }
  return '';
}
const rfEjectList = (c, key) => (c.gems || []).filter(g => rfGemWhy(c, key, g));
function rfEjectGems(h, c){                   // beim Einsetzen: Gems ohne Wirkung zurueck in den Beutel (deterministisch, im Reducer)
  const k = rfRuneKey(c.rune); if(!k) return [];
  const out = rfEjectList({...c, rune:null}, k); if(!out.length) return out;
  c.gems = c.gems.filter(g => !out.includes(g)); out.forEach(g => h.gems.push(g));
  try { const nm = (CARDS[c.key] || {}).name || c.key; out.forEach(g => toast(`${(GEM_TYPES[g.type] || {}).name} Gem popped out of ${nm} (no effect with ${RUNE_TYPES[k].name}) and went back into the bag`)); } catch(e){}
  try { if(!PREVIEW && typeof RUNEFX !== 'undefined'){ const el = document.querySelector(`.card[data-cid="${c.id}"]`) || document.querySelector(`[data-cid="${c.id}"] .card`); if(el){ RUNEFX.socket && RUNEFX.socket(el, k); out.forEach(g => RUNEFX.ejectGem && RUNEFX.ejectGem(el, g.type, null)); } } } catch(e){}
  return out;
}
function rfApplyTo(s0, c, rk, D){ const s = {...s0, ax:s0.ax ? {...s0.ax} : s0.ax}; RUNE_FX[rk].apply(s, c, D || rfDesc(c)); return s; }
const RF_CMP = ['dmg', 'dmgMax', 'block', 'blockAll', 'heal', 'healAll', 'weak', 'vuln', 'mark', 'weakAll', 'vulnAll', 'markAll', 'poison', 'burn', 'ice', 'cost', 'repeats', 'aoe', 'random', 'rfSpend', 'rfTgt', 'pull', 'rfMend', 'rfRnV', 'rfRnB'];
function rfSame(a, b){ if(RF_CMP.some(k => a[k] !== b[k])) return false; const x = a.ax || {}, y = b.ax || {}; for(const k of new Set([...Object.keys(x), ...Object.keys(y)])) if(x[k] !== y[k]) return false; return true; }

/* ---------- Stats: Rune am Ende anwenden ---------- */
function rfApplyRune(s, c){
  const k = rfRuneKey(c.rune); if(!k) return;
  const D = rfDesc(c);
  if(RUNE_FX[k].fits(D) && !c.rune.temp && !c.wormFrom && false) return;
  RUNE_FX[k].apply(s, c, D); s.rfRune = k;
}
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try {
      if(!c || !c.key || !CARDS[c.key]) return s;
      const x = s.ax;
      if(x && x.rfRuneHit && c.rune){ s.hits += x.rfRuneHit; c3GemUndo(s, c); }                 // Glyph Barrage: mit Rune ein Treffer mehr
      if(c.wormFrom){ s.cost = 0; s.exhaust = true; }                                             // Wormhole: weitergegebene Karte kostet 0
      if(c.rune && !c._rfNo) rfApplyRune(s, c);
      if(c.wormFrom && s.rfRn){ s.rfRn = null; s.rfSpend = 0; s.rfRnV = 0; s.rfRnB = 0; }          // Geliehene Karte: Momentum gehoert dem Architect, Impact/Hinder/Valor entfallen (auch im Text)
      if(c.wormFrom){ s.cost = 0; s.exhaust = true; }                                             // Wormhole: nach der Rune erneut (Twinning addiert +1)
      const o = inCombat() ? c3Owner(c) : null;
      if(o && c.rune && o.status && o.status.raBlueprint && s.cost > 0) s.cost = Math.max(0, s.cost - o.status.raBlueprint), s.rfBp = true;   // Blueprint
      /* Relay als Wahrheitswert: gedruckt, Passage, Keystone, Beacon */
      const rel = !!(s.ax && s.ax.rfRelay) || !!(o && o.status && ((o.status.raKeystone && c.rune) || o.status.raBeacon));
      if(rel && !(s.ax && s.ax.rfRelay)) s.rfRelayAuto = true;
      s.rfRelay = rel;
    } catch(e){ console.error(e); }
    return s; }; }

/* ---------- Kartentext: Rune-Aenderungen violett, neue Zeilen violett ---------- */
const rfWords = h => { const out = []; String(h).split(/(<[^>]+>)/).forEach(p => { if(p && p[0] !== '<') p.split(/\s+/).filter(Boolean).forEach(w => out.push(w)); }); return out; };
function rfViolet(html, base){
  const bag = new Map(); rfWords(base).forEach(w => bag.set(w, (bag.get(w) || 0) + 1));
  return String(html).split(/(<[^>]+>)/).map(p => { if(!p || p[0] === '<') return p;
    return p.split(/(\s+)/).map(w => { if(!w || /^\s+$/.test(w)) return w; const n = bag.get(w) || 0; if(n > 0){ bag.set(w, n - 1); return w; } return `<span class="rnv">${w}</span>`; }).join(''); }).join('');
}
/* Shelter: Zielform im Kartentext (Splash/Pierce ersetzen die Block-Zeile, Random bekommt eine eigene Zeile) */
function rfShelterText(out, s){
  if(s.rfShN > 1) out = out.replace(/Gain (<b[^>]*>\d+<\/b>) (<span class=\"kwy\">Block<\/span>|Block)\./, `Gain $1 $2 ${s.rfShN === 2 ? 'twice' : s.rfShN + ' times'}.`);
  const b2 = Math.max(1, Math.round(s.block * .5));
  if(s.rfShSp){ const N = s.rfShSp, w = N === 2 ? 'adjacent heroes' : `the ${N} nearest heroes`;
    return out.replace(/Gain (<b[^>]*>\d+<\/b>) (<span class=\"kwy\">Block<\/span>|Block)\./, `The hero gains $1 $2, ${w} gain <b>${b2}</b>.`); }
  if(s.rfShPi){ const N = s.rfShPi, w = N === 1 ? 'the hero behind gains' : `the ${N} heroes behind gain`;
    return out.replace(/Gain (<b[^>]*>\d+<\/b>) (<span class=\"kwy\">Block<\/span>|Block)\./, `The hero gains $1 $2, ${w} <b>${b2}</b>.`); }
  return out;
}
/* Shelter: Zeilen, die nur zum Schaden/zu Gegnern gehoeren (Schadensboni, Debuffs, Crit, Execute ...), wirken nicht mehr und fallen aus dem Text.
   Zeilen mit ALL enemies bleiben (Area-Debuffs wirken weiter). */
const RF_DEAD_RE = /damage|\bhits?\b|\benem(y|ies)\b|\btargets?\b|\bDream\b|\bBleed\b|Vulnerable|\bWeak\b|Poison|\bBurn\b|\bMarks?\b|Frozen|Freeze|Execute|\bCrit|\bkills?\b|Lifesteal|Detonate|Pull any|Taunt|Deserves a Beating|Payback|Virulence|\bCover shots?\b/i;
function rfDeadLine(html){
  const t = String(html).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); if(!t) return false;
  if(/\bALL enemies\b/.test(t)) return false;
  if(/^(Gain|The hero gains|ALL heroes gain|A random hero gains|Costs|Delayed)\b/.test(t) && !/damage|enem/i.test(t)) return false;
  return RF_DEAD_RE.test(t);
}
{ const _kh = kwHighlight; kwHighlight = function(html, c){
    try { if(c && c.rune && rfRuneKey(c.rune) === 'rn_shelter' && typeof html === 'string' && html && stats(c).rfShelter){
      if(rfDeadLine(html)) return '';
      if(html.includes('ctier')){ html = html.replace(/<span class="ctier">[^<]*(damage|hit)[^<]*<\/span>\s*/g, '').replace(/<span class="ctiers">\s*<\/span>/g, ''); } } } catch(e){}
    return _kh.call(this, html, c); }; }
{ const _kd = krDescPre; krDescPre = function(c, s, d, L){
    const r = _kd.apply(this, arguments);
    try { if(s && s.rfRnd > 0) L.push(s.rfRnd === 1 ? `A random hero gains <b>${s.rfRndV}</b> Block.` : `A random hero gains <b>${s.rfRndV}</b> Block, <b>${s.rfRnd}</b> times.`); } catch(e){}
    return r; }; }
/* Shelter: Block an Nachbarn / dahinter / zufaellige Helden (nach dem Ausspielen; Twin wiederholt) */
{ const _ps = krPost; krPost = async function(h, c, s, d, K){
    const r = await _ps.apply(this, arguments);
    try { if(s && s.rfShelter && !h.dead && (s.rfShSp || s.rfShPi || s.rfRnd || s.rfShN > 1)){
      const reps = Math.max(1, s.repeats || 1);
      for(let q = 0; q < reps; q++){
        if(s.rfShN > 1){ const tg = K.c3r && K.c3r.hero ? K.c3r : h; for(let k = 1; k < s.rfShN; k++){ await sleep(150); if(!tg.dead) gainBlock(tg, s.block, true); } continue; }
        if(s.rfRnd){ for(let k = 0; k < s.rfRnd; k++){ const L = living(); if(!L.length) break; gainBlock(pick(L), s.rfRndV, true); await sleep(150); } continue; }
        const L = living(), rec = K.c3r && K.c3r.hero ? K.c3r : h, i = L.indexOf(rec); if(i < 0) continue;
        const v = Math.max(1, Math.round(s.block * .5)), out = [];
        if(s.rfShPi){ for(let j = 1; j <= s.rfShPi; j++) if(L[i + j]) out.push(L[i + j]); }
        else for(let j = 1; out.length < s.rfShSp && (L[i - j] || L[i + j]); j++){ if(L[i - j] && out.length < s.rfShSp) out.push(L[i - j]); if(L[i + j] && out.length < s.rfShSp) out.push(L[i + j]); }
        for(const u of out) gainBlock(u, v, true);
        if(out.length) await sleep(150);
      }
    } } catch(e){ console.error(e); }
    return r; }; }

{ const _cd = cardDesc; cardDesc = function(c){
    let out = _cd.apply(this, arguments);
    try { if(c && c.rune && rfRuneKey(c.rune) === 'rn_shelter'){ const s0 = stats(c); if(s0.rfShelter){ out = rfShelterText(out, s0); out = out.replace(/(<br>\s*){2,}/g, '<br>').replace(/<br>\s*(<span class="tgt)/g, '$1').replace(/<br>\s*$/, '').replace(/^\s*<br>/, ''); } } } catch(e){ console.error(e); }
    try { if(c && c.rune && rfRuneKey(c.rune)){ const keep = CND_CTX; const base = _cd.call(this, {...c, rune:null}); CND_CTX = keep; let v = rfViolet(out, base); if(rfRuneKey(c.rune) === 'rn_focus' && /random/.test(base) && !/random/.test(out) && !/rnv/.test(v)) v = v.replace(/damage/, 'damage <span class="rnv">to one target</span>'); return v; } } catch(e){ console.error(e); }
    return out; }; }

/* ---------- Eignung beim Einsetzen (Edelstein-Fenster, Ziehen, Lagerfeuer) ---------- */
function rfRuneCheck(c, g){
  const o = heroOfCard(c);
  if(!o || o.spec !== 'rift' || !rfHasSlot(c)) return 'No Rune slot';
  if(c.rune) return 'Rune slot full';
  return rfFitsBase(c, g.type);
}
{ const _cs = canSocket; canSocket = function(c, g){
    if(g && g.rune) return rfRuneCheck(c, g);
    const r = _cs.apply(this, arguments); if(r || !c || !g) return r;
    try { if(g.type === 'runegem' && rfMakesBase(c)) return 'Already forges Runes'; } catch(e){}
    try {                                                                         // Gem gegen eine schon sitzende Rune pruefen (beidseitig)
      if(c.rune && !c.rune.temp){ const k = rfRuneKey(c.rune); if(k){ const why = rfFits({...c, rune:null}, k, g); if(why) return why; } }
      const t = GEM_TYPES[g.type] || {};
      if(t.rfSelfOnly){ const s = stats(c); if(s.rfTgt || !rfSelfCard(c, s)) return 'Only on Self cards'; }
    } catch(e){ console.error(e); }
    return r; }; }
const rfSelfCard = (c, s) => { const d = CARDS[c.key]; return !!d.selfOnly && d.type !== 'buff' && !needsTarget(s) && !s.dmg && !s.aoe; };

/* ---------- Spielstand-/Leaderboard-Schutz ---------- */
{ const _sf = startFight; startFight = function(){ rfMigrateRunes(); try { rfClearTemp(); } catch(e){} return _sf.apply(this, arguments); }; }
function rfClearTemp(){ for(const h of heroList()){ for(const c of [...(h.deck || []), ...(h.hand || []), ...(h.draw || []), ...(h.discard || [])]) if(c.rune && c.rune.temp) delete c.rune; } }
{ const _v = victory; victory = function(){ try { rfClearTemp(); } catch(e){} return _v.apply(this, arguments); }; }

/* ---------- Forge: 1 aus n, deterministisch (Wuerfel aus Seed, nie aus dem geteilten Zufallsstrom) ---------- */
function rfRand(seed){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rfEpicOk = () => (S.biomeIdx || 0) > 0;                               // Epic- und Legendary-Runen erst ab dem 2. Biom (Biom-Index >= 1)
function rfForgeOpts(h, idx, size){
  const R = rfRand((h.rfSeed || 1) ^ Math.imul(idx + 1, 0x9E3779B1) ^ 0x51ED270B), out = [];
  for(let guard = 0; out.length < Math.min(size, RUNE_ORDER.length) && guard < 300; guard++){
    const ks = rfEpicOk() ? ['common', 'uncommon', 'rare', 'epic', 'legendary'] : ['common', 'uncommon', 'rare'];     // Epic-Runen erst ab Akt 2 (Biom-Stufe >= 2), Anteil proportional auf die uebrigen Stufen
    let r = R() * ks.reduce((a, k) => a + RUNE_WEIGHT[k], 0), rar = 'common'; for(const k of ks){ if(r < RUNE_WEIGHT[k]){ rar = k; break; } r -= RUNE_WEIGHT[k]; }
    const li = RUNE_RAR.indexOf(rar), have = out.map(o => rfOptSplit(o).k);                          // Pool: jede Rune, die es in dieser Seltenheit gibt (Basis oder hoehere Stufe), nie dieselbe Rune zweimal
    const pool = RUNE_ORDER.filter(k => rfLevels(k).includes(li) && !have.includes(k)); if(!pool.length) continue;
    out.push(rfOpt(pool[Math.floor(R() * pool.length)], li));
  }
  return out;
}
function rfForge(h, picks, size, n){
  for(let i = 0; i < n; i++){
    const opts = rfForgeOpts(h, h.rfForgeN || 0, size), want = picks && picks[i];
    const type = opts.includes(want) ? want : opts[0];
    h.rfForgeN = (h.rfForgeN || 0) + 1;
    const rn = rfNewRune(type); h.gems.push(rn);
    try { rwShowGem(h, rn); } catch(e){}
  }
  if(!PREVIEW){ try { updateCounters(); } catch(e){} }
}
/* Edelstein Rune: erste Ausspielung pro Kampf schmiedet eine zufaellige Common-/Uncommon-Rune (nicht auf Runen-erzeugenden Karten) */
function rfRuneGem(h, c){
  const pool = RUNE_ORDER.filter(k => ['common', 'uncommon'].includes(RUNE_TYPES[k].rarity)), rn = rfNewRune(pool[Math.floor(rng() * pool.length)]);
  h.gems.push(rn); try { rwShowGem(h, rn); updateCounters(); } catch(e){}
}
{ const _as = applySpec; applySpec = function(h, sp){ const r = _as.apply(this, arguments);
    try { if(sp === 'rift' && h && !h.rfSeed){ h.rfSeed = (rng() * 4294967296) >>> 0; h.rfForgeN = 0; } } catch(e){}
    return r; }; }

/* Ziel-Override: Runen, die das Ziel aendern (Breadth/Focus/Shelter/Mending) */
{ const _ht = heroTargetable; heroTargetable = function(d, c){
    try { if(c && c.rune && c.key){ const s = stats(c); if(s.rfTgt === 'all') return false; if(s.rfTgt === 'any') return true; } } catch(e){}
    return _ht.apply(this, arguments); }; }

/* ---------- Kartentext: Runen-Zeilen nie ueber den Kartenrand ----------
   (a) Schrift schrittweise kleiner bis RF_FS_MIN (nicht kleiner als die kleinsten Kartentexte, sonst unleserlich);
   (b) passt es dann noch nicht: Runen-Zeile (.rfx) raus, unten links ein violettes "+" mit Tooltip (Runen-Symbol, Name, Effekttext) */
const RF_FS_MIN = 8.5;
const rfPlusTip = (c, lines) => { const T = RUNE_TYPES[c.rune.type] || {}, txt = lines.map(l => l.innerHTML.replace(/<span class="rnv">([^<]*)<\/span>/g, '$1').replace(/<span class="rnv">([^<]*)<\/span>/g, '$1')).join('<br>');   // Hover-Begriffe (kwy) bleiben gelb
  return `<div class="tl"><span class="ti">${runeSVG(c.rune, 30)}</span><b>${T.name || 'Rune'}</b></div><div style="margin-top:4px">${txt}</div><div class="tpsub">Rune effect</div>`; };
{ const st = document.createElement('style'); st.textContent = '.card .rfplus{position:absolute;left:6px;bottom:5px;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4a2a82,#1a0f33);border:1.5px solid #b47cff;color:#d6b8ff;font:900 14px/13px Inter,sans-serif;text-align:center;box-shadow:0 0 5px #8a4ae0aa,inset 0 0 3px #000;z-index:5;cursor:help;pointer-events:auto}#tip .kwy{color:#ffe08a;font-weight:700}.card .rfplus:hover{background:radial-gradient(circle at 35% 30%,#6a3ab2,#2a1650);color:#fff}'; document.head.appendChild(st); }
{ const _mc = makeCard; makeCard = function(c){
    const el = _mc.apply(this, arguments);
    try { if(!PREVIEW && c && c.key && (c.rune || c.key.startsWith('ra_') || c.key === 'giftrift')){
      const d0 = el.querySelector('.cdesc'), in0 = d0 && (d0.querySelector('.tinydesc') || d0), st0 = in0 ? in0.getAttribute('style') : null;
      const fit = n => { try {
        const d = el.querySelector('.cdesc'); if(!d) return;
        if(!el.isConnected || !el.offsetHeight){ if(n < 40) requestAnimationFrame(() => fit(n + 1)); return; }
        const inner = d.querySelector('.tinydesc') || d;
        const gapOf = () => { const rg = document.createRange(); rg.selectNodeContents(d); const tb = rg.getBoundingClientRect(), r = el.getBoundingClientRect(); return (r.bottom - tb.bottom) * el.offsetHeight / (r.height || 1); };
        const shrink = gap => { if(st0 === null) inner.removeAttribute('style'); else inner.setAttribute('style', st0);   // Grundgroesse, die Grundschrumpfung (bis 7.5) hat noch nicht auf die Raute geachtet
          let fs = parseFloat(getComputedStyle(inner).fontSize) || 12;
          const ok = () => gapOf() >= gap && d.scrollHeight <= d.clientHeight + 1;
          for(let i = 0; i < 12 && !ok() && fs > RF_FS_MIN; i++){ fs = Math.max(RF_FS_MIN, fs - .5); inner.style.fontSize = fs + 'px'; inner.style.lineHeight = '1.1'; }
          return ok(); };
        if(shrink(14)) return;
        const L = c.rune ? [...d.querySelectorAll('.rfx')] : [];
        if(!L.length) return;
        const tip = rfPlusTip(c, L); L.forEach(l => l.remove());
        const b = document.createElement('div'); b.className = 'rfplus'; b.textContent = '+';
        b.dataset.tip = (RUNE_TYPES[c.rune.type] || {}).name + ': ' + L.map(l => l.textContent.replace(/\s+/g, ' ').trim()).join(' '); b._tipHtml = tip; b.dataset.tiph = encodeURIComponent(tip);
        el.appendChild(b); el.dataset.rfplus = '1'; shrink(20);
      } catch(e){ console.error(e); } };
      requestAnimationFrame(() => requestAnimationFrame(() => fit(0))); } } catch(e){}
    return el; }; }

/* Sockel-Dialog: Erklaerzeile umbrechen (nicht links abschneiden), kein doppelter Punkt */
{ const st = document.createElement('style'); st.textContent = '.cf-warn{max-width:min(760px,88vw);margin-left:auto;margin-right:auto;line-height:1.4}'; document.head.appendChild(st);
  const _oc = openConfirm; openConfirm = function(t, w, ...r){ if(typeof w === 'string') w = w.replace(/\.\.(?=\s|<|$)/g, '.'); return _oc.call(this, t, w, ...r); }; }

/* Beim Einsetzen: Gems ohne Wirkung gehen zurueck in den Beutel (Bestaetigung nennt sie vorher) */
{ const _ask = askSocket; askSocket = function(h, c, g){
    try { if(g && g.rune){ const ej = rfEjectList(c, g.type);
      if(ej.length){ const nm = ej.map(x => (GEM_TYPES[x.type] || {}).name).join(', ');
        return openConfirm('Socket this Rune?', `${RUNE_TYPES[g.type].name} (${RARITY[runeRarOf(g)].name}): ${runeFxOf(g).replace(/\.$/, '')}. Runes can only be taken out at a Campfire. ${nm} Gem would have no effect and goes back into the bag.`, 'Socket', makeCard(c), makeCard({...c, gems:c.gems.filter(x => !ej.includes(x)), rune:g}),
          () => { gxHintDone(); dispatch({t:'socket', h:h.id, card:c.id, gem:g.id}); gxAfter(); }); } } } catch(e){ console.error(e); }
    return _ask.apply(this, arguments); }; }

/* Gem-Tooltip auf Karten mit Rune: nennt die umgewandelte Wirkung (Damage-Gem -> Block, Protection-Gem -> Heilung, Breadth/Focus -> Staerke) */
const RF_GEM_NOTE = {
  rn_shelter:{damage:'Rune of Shelter: this Damage becomes Block', glorygem:'Rune of Shelter: the Damage part becomes Block'},
  rn_mend:{protection:'Rune of Mending: this Block becomes healing (two thirds)', linkgem:'Rune of Mending: this Block becomes healing (two thirds)', glorygem:'Rune of Mending: the Block part becomes healing (two thirds)'},
  rn_wide:{damage:'Rune of Breadth: applies to ALL at 60%', protection:'Rune of Breadth: applies to ALL heroes at 60%'},
  rn_focus:{damage:'Rune of Focus: applies to one target at 175%', protection:'Rune of Focus: applies to one hero at 175%'},
};
{ const _mc2 = makeCard; makeCard = function(c){
    const el = _mc2.apply(this, arguments);
    try { const k = c && c.rune && rfRuneKey(c.rune), tab = k && RF_GEM_NOTE[k];
      if(tab && c.gems && c.gems.length){ const soc = el.querySelectorAll('.socket.full'); c.gems.forEach((g, i) => { let n = tab[g.type]; if(n){ const v = rfRv(c, k); n = n.replace('two thirds', RF_FRAC[v.toFixed(4)] || rfPct(v)).replace(/60%|175%/, rfPct(v)); } if(n && soc[i]) soc[i].title = (soc[i].title || '') + ` (${n})`; }); } } catch(e){}
    return el; }; }
