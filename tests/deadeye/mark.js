(async () => { const D = DT, ck = D.ck;
 const lose = (a, b, i = 0) => a.e[i].hp - b.e[i].hp;
 const one = async (setup, key, o = {}) => { D.fresh(); D.silence(); if(setup) setup(); const a = D.snap(); await D.play('ranger', key, {tgt:D.E(0).id, ...o}); return {a, b:D.snap()}; };
 // K1 Mark-Bonus
 for(const m of [0, 10, 30, 50, 200]){ const r = await one(() => { D.E(0).status.mark = m; }, 'ar_heavydraw'); ck('Mark', `Bonus bei ${m} Mark (Heavy Draw 12)`, Math.round(12 * (1 + Math.min(30, m) / 100)), lose(r.a, r.b)); }
 // Mark stapelt unbegrenzt
 D.fresh(); D.silence(); for(let i = 0; i < 6; i++) await D.play('ranger', 'de_painttarget', {tgt:D.E(0).id, en:5}); ck('Mark', '6x Paint Target: 120 Mark (kein Deckel)', 120, D.E(0).status.mark);
 // Detonate
 for(const [m, key, v, per, lab] of [[50, 'de_piercinground', {}, 1, 'Detonate 1, 50 Mark'], [200, 'de_piercinground', {}, 1, '200 Mark'], [50, 'de_piercinground', {foil:true}, 1, 'Foil (Detonate bleibt 1), 50 Mark']]){
   const base = {de_piercinground:{N:8, F:12}}[key][v.foil ? 'F' : 'N'];
   const r = await one(() => { D.E(0).status.mark = m; }, key, {v}); const hit = Math.round(base * (1 + Math.min(30, m) / 100)), boom = Math.round(m * per * (1 + Math.min(30, m) / 100));
   ck('Detonate', lab + ': Gesamtschaden', hit + boom, lose(r.a, r.b), `Treffer ${hit} + Detonate ${boom}`); ck('Detonate', lab + ': alle Marks verbraucht (Foil: danach 5 Mark durch foilMark)', v.foil ? 5 : 0, r.b.e[0].mark); }
 // Blast Arrow: erst Detonate, dann neu markieren
 { const r = await one(() => { D.E(0).status.mark = 40; }, 'de_blastarrow'); ck('Detonate', 'Blast Arrow 40 Mark: 6*1.3 + 40*1.3, danach 10 Mark', [Math.round(6 * 1.3) + Math.round(40 * 1.3), 10], [lose(r.a, r.b), r.b.e[0].mark]); }
 // Grand Detonation trifft alle
 { const r = await one(() => { D.E(0).status.mark = 40; D.E(1).status.mark = 10; }, 'de_granddet', {en:5, tgt:undefined}); ck('Detonate', 'Grand Detonation: jeder Gegner eigene Marks (40/10/0)', [Math.round(8 * 1.3) + Math.round(80 * 1.3), Math.round(8 * 1.1) + Math.round(20 * 1.1), 8], [0,1,2].map(i => lose(r.a, r.b, i)), 'Marks danach ' + r.b.e.map(e => e.mark)); }
 // Mark-Abbau
 { D.fresh(); D.silence(); D.E(0).status.mark = 25; D.E(1).status.mark = 4; D.E(2).status.mark = 5; await D.endRound(); ck('Mark-Abbau', 'Marks verfallen nicht: 25, 4, 5 bleiben', [25, 4, 5], D.snap().e.map(e => e.mark)); }
 { D.fresh(); D.silence(); await D.play('ranger', 'de_endlesshunt', {en:5}); D.E(0).status.mark = 25; D.silence(); await D.endRound(); ck('Endless Hunt', 'Marks verfallen nicht', 25, D.E(0).status.mark); }
 // Marked Pack
 { const r = await one(() => { D.E(0).status.mark = 30; }, 'de_markedpack', {en:5}); ck('Marked Pack', '30 Mark kopiert (max 25) auf andere', [30, 25, 25], r.b.e.map(e => e.mark)); }
 // Spotter's Call: nur Gegner, die den Helden angreifen
 { D.fresh(); D.silence(); D.intent(0, {dmg:10, atk:'normal', tgt:'knight'}); D.intent(1, {dmg:10, atk:'normal', tgt:'mage'}); await D.play('ranger', 'de_spottercall', {tgt:'knight'}); ck('Spotter\'s Call', 'Mark 10 nur auf den Angreifer des Helden', [10, 0, 0], D.snap().e.map(e => e.mark)); }
 // Read the Field
 for(const [v, marks, exp, lab] of [[{}, [20, 20, 20], 2, 'N: max 2'], [{foil:true}, [20, 20, 20], 3, 'Foil: max 3'], [{}, [20, 19, 0], 1, 'nur 1 Gegner 20+']]){
   D.fresh(); D.silence(); marks.forEach((m, i) => { D.E(i).status.mark = m; }); const h = D.H(); h.energy = 3; await D.play('ranger', 'de_readfield', {v}); ck('Read the Field', lab, 3 + exp, h.energy); }
 { D.fresh(); D.silence(); await D.play('ranger', 'de_endlesshunt', {en:5}); D.E(0).status.mark = 40; D.E(0).hp = 3; const hb = D.H().hand.length; const n0 = alive().length; await D.play('ranger', 'ar_loosearrow', {tgt:D.E(0).id}); const mk = alive().map(e => e.status.mark || 0);
   ck('Endless Hunt', 'Tod: Marks (40) wandern auf einen anderen Gegner, 1 Karte gezogen', [n0 - 1, 40, 1], [alive().length, mk.reduce((a, b) => a + b, 0), D.H().hand.length - hb], 'marks ' + mk); }
  return DT.rows; })()
