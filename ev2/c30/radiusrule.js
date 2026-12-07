/* ===== Regeln 03.12.: Radius nur dort, wo er etwas bewirkt =====
   Radius: Angriffe mit Schaden (nicht Area), Heilung auf EINEN Helden, Block auf EINEN Helden, Buffs mit Schlüssel, Skills mit Gegnerziel (Debuffs gehen auf die Nachbarn)
   und Karten aus RADIUS_OK (Status auf den Spieler, den Radius an weitere Helden weitergibt; per Test geprüft).
   Alles andere (Karten, die schon ALLE treffen, Karten ohne Wirkungskanal, Sacred Grove …) bekommt „No effect on this card“.
   Neue Karten sind damit automatisch richtig: Standard = kein Radius, außer die Karte hat einen der Kanäle oben. Wirkt ein reiner Status-Skill doch, Key in RADIUS_OK eintragen. */
const RADIUS_OK = new Set([
  'aegisseraph', 'angelicveil', 'assnwindow', 'astralbened', 'battlerhythm', 'bbloodlust',
  'bloodcatalyst', 'bloodforblood', 'bringit', 'bwarcry', 'c3_borrowed', 'c3_guardsleep',
  'c3_soulblade', 'celestialbond', 'celimmortal', 'constellation', 'danceofdeath', 'db2_epidemic',
  'db2_fleaswarm', 'deadmanstreasure', 'deathsentence', 'dmhitback', 'dw2_dreamerspact', 'fade',
  'flexcard', 'gadapt', 'gcrowdfav', 'gduelist', 'ghostchain', 'giftfury',
  'giftshadow', 'goldencontract', 'grit', 'gtactical', 'handwraps', 'hymndawn',
  'immovable', 'ironjaw', 'killingrhythm', 'ko_again', 'ko_corner', 'ko_standing',
  'ko_strong', 'markdeath', 'markweak', 'phantomform', 'provoke', 'retribution',
  'savageroar', 'seraphicprot', 'sgblinding', 'sgcallresp', 'sgcrescendo', 'sgdivamoment',
  'sghook', 'sgopeningbars', 'sgpeptalk', 'sgrequiem', 'sgroast', 'sgtempo',
  'sguptempo', 'shadowdance', 'shadowinvest', 'shadowstep', 'silentapproach', 'silentnight',
  'smokebomb', 'starbound', 'vanish', 'wadrenaline', 'warpath', 'wingsfirm']);
try { ['c3grove', 'dmparty'].forEach(k => RADIUS_NO_KEYS.add(k)); } catch(e){}        // Party-weite Effekte: nichts zu verteilen
function c3RadiusPlain(c, up){ try { return cardDesc({...c, gems:[], upgraded:up}).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); } catch(e){ return ''; } }
function c3RadiusWhy(c){                                                 // '' = Radius wirkt, sonst Grund
  const d = CARDS[c.key]; if(!d || RADIUS_OK.has(c.key)) return '';
  if(d.type === 'attack'){ try { const s0 = stats({...c, gems:[]}); if(s0.aoe && !s0.random) return 'Already hits ALL'; } catch(e){} return ''; }   // Area-Angriff ohne Grundschaden (Gladiator: Schaden aus Block) trifft schon alle
  let allSeen = false;
  for(const up of (d.up ? [!!c.upgraded, !c.upgraded] : [false])){
    let s; try { s = stats({...c, gems:[], upgraded:up}); } catch(e){ return ''; }
    const txt = c3RadiusPlain(c, up), ALL = /\bALL (heroes|allies|enemies)\b/.test(txt), ALLH = /\bALL (heroes|allies)\b/.test(txt);
    const du = up ? {...d, ...(d.up || {})} : d;
    if(s.dmg || s.dmgMin || s.dmgMax || s.blockStrike || (s.ax && (s.ax.cata || s.ax.efuse))){ if(s.aoe || s.atkType === 'aoe'){ allSeen = true; continue; } return ''; }
    if((s.heal && !s.healAll) || s.block > 0) return '';
    if(s.buff && s.buff.key && !s.buffAll) return '';
    if(!ALLH && (du.guard > 0 || du.power > 0)) return '';                // Guard/Might auf sich selbst: Radius gibt sie weiteren Helden
    if(s.thorns || s.flameArmor || s.frostArmor || s.staticArmor) return '';
    if(needsTarget(s) && !s.aoe) return '';
    if(d.type === 'block' && !ALLH) return '';
    if(ALL || s.aoe || s.healAll || s.blockAll || s.buffAll) allSeen = true;
  }
  return allSeen ? 'Already affects ALL' : 'No effect on this card';
}
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments); if(r || !c || !g || g.rune || g.type !== 'radius') return r;
    return c3RadiusWhy(c); }; }
/* Altbestand: Radius auf Karten ohne Wirkung geht beim nächsten Kampfstart zurück in den Beutel (nichts geht verloren) */
function c3RadiusSweep(){
  try { for(const id of Object.keys(S.heroes || {})){ const h = S.heroes[id]; if(!h || !h.deck) continue;
    for(const c of h.deck){ if(!c.gems || !c.gems.some(g => g.type === 'radius' && !g.rune)) continue;
      if(c3RadiusWhy({...c, gems:[]}) === '') continue;
      h.gems = h.gems || []; c.gems = c.gems.filter(g => { if(g.type !== 'radius' || g.rune) return true; h.gems.push(g); return false; }); } } } catch(e){}
}
{ const _sf = startFight; startFight = async function(){ c3RadiusSweep(); return _sf.apply(this, arguments); }; }
