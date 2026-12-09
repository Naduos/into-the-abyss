/* ===== Stoneskin-Edelstein (09.12., alle Karten, nur Epic / Legendary / Prismatic) =====
   Beim Ausspielen: der Held nimmt bis zu seinem naechsten Zug 10 % (Epic) / 15 % (Legendary) / 20 % (Prismatic) weniger Schaden.
   Mehrfach in einer Runde addieren sich die Werte (Status gmSkin), Obergrenze 50 % aus dieser Quelle. Im Spiel gibt es keine globale Obergrenze fuer Schadensabzug:
   Stoneskin wird wie Guard/Bulwark multiplikativ mit den uebrigen Abzuegen verrechnet (nie ueber 100 %). Abzug in dealDamage (gilt damit auch in der Gegner-Schadensvorschau).
   Celestial-Wrath: keine Umkehr (Schutz des eigenen Helden bleibt; Wrath-Umkehr in celcurse.js betrifft nur Karten-Definitionen, keine Edelsteine).
   Prismatic-Deckeffekt: 5 % weniger Schaden pro Kopie (max. 3), dauerhaft, addiert zum Kartenwert (zusammen max. 50 %). */
const gmSkinV = t => ({4:10, 5:15, 6:20})[t] || 10;
GEM_TYPES.stoneskingem = {name:'Stoneskin', minTier:4, noFleet:true, prism:true, color:gmCol('stoneskingem', '#a8885e'), adj:'Hardened',
  fx:t => `When played, take ${gmSkinV(t)}% less damage until your next turn (stacks, max 50%)`};
if(!GEM_ORDER.includes('stoneskingem')) GEM_ORDER.push('stoneskingem');
try { PUNCH_DEAD_GEMS.stoneskingem = 'Never played: Stoneskin does nothing'; } catch(e){}
gm3Pd('stoneskingem', 'Stoneskin', n => `Take ${5 * n}% less damage`);
gmPdIc('stoneskingem');

STATUS.gmSkin = {icon:(typeof SVG !== 'undefined' && SVG.stoneskinIcon) ? 'stoneskinIcon' : 'roleGuardIcon', show:n => n + '%', tip:n => `Stoneskin: takes ${n}% less damage until the hero's next turn.`};
STATUS_LABEL.gmSkin = 'Stoneskin';
try { RADIUS_NO_BUFF.add('gmSkin'); } catch(e){}

const gmSkinPct = t => Math.min(50, (t.status && t.status.gmSkin) || 0) + 5 * Math.min(3, gm3Deck(t, 'stoneskingem'));
{ const _pc = playCardInner; playCardInner = async function(h, i, target){
    const c = h && h.hand ? h.hand[i] : null, sg = c ? gm3Gems(c, 'stoneskingem') : [];
    if(sg.length && !PREVIEW && h && !h.dead){ h.status.gmSkin = Math.min(50, (h.status.gmSkin || 0) + sg.reduce((t, g) => t + gmSkinV(g.tier), 0)); updateUnit(h); try { AX.flash(h, '#c8a46a', {b:1.2}); } catch(e){} }
    return _pc.apply(this, arguments); }; }
{ const _dd = dealDamage; dealDamage = function(t, amount){
    try { if(t && t.hero && amount > 0 && t.status){ const p = gmSkinPct(t);
      if(p > 0){ const a = Math.round(amount * (1 - p / 100));
        try { DMG_BD = (DMG_BD || [['Damage', amount]]).concat([['Stoneskin', a, amount, `−${p}%`]]); } catch(e){}
        amount = a; } } } catch(e){ console.error(e); }
    return _dd.call(this, t, amount); }; }
/* Gegner-Schadensvorschau (incomingFor rechnet die Treffer selbst): Stoneskin laeuft dort ueber den vorhandenen Bulwark-Abzug je Treffer, multiplikativ verrechnet */
{ const _inc = incomingFor; incomingFor = function(h){
    let p = 0; try { p = h && h.hero && h.status ? gmSkinPct(h) : 0; } catch(e){}
    if(!(p > 0)) return _inc.apply(this, arguments);
    const had = h.status.bulwark, b = had || 0; h.status.bulwark = 100 - (100 - b) * (100 - p) / 100;
    try { return _inc.apply(this, arguments); } finally { if(had) h.status.bulwark = had; else delete h.status.bulwark; } }; }
{ const _ks = krTurnStart; krTurnStart = function(h){ const r = _ks.apply(this, arguments); try { if(h && h.status) delete h.status.gmSkin; } catch(e){} return r; }; }
{ const _fs = krFightStart; krFightStart = function(h){ const r = _fs.apply(this, arguments); try { if(h) delete h.status.gmSkin; } catch(e){} return r; }; }
{ const _ss = stateStr; stateStr = function(){ let t = _ss.apply(this, arguments); try { for(const h of heroList()) t += `|sk${h.id}:${h.status.gmSkin || 0}`; } catch(e){} return t; }; }

{ const _dp = m2DescPost; m2DescPost = function(c, s, d, L){
    _dp.apply(this, arguments);
    const sg = gm3Gems(c, 'stoneskingem'); if(!sg.length) return;
    L.push(`Stoneskin: take ${sg.reduce((t, g) => t + gmSkinV(g.tier), 0)}% less damage until your next turn.`);
  }; }
GLOSS_STATUS.push(['pdStoneskinIcon', 'Stoneskin', 'The hero takes the listed percentage less damage until their next turn. Stacks, max 50% from this source.']);
try { KW_SCAN = null; } catch(e){}
