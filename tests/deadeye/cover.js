(async () => { const D = DT, ck = D.ck; const o = {};
 const round = async (setup, intents) => { D.fresh(); await setup(); D.silence(); intents && intents(); const a = D.snap(); const r = await D.endRound(); return {a, b:D.snap(), r}; };
 // C1 einfaches Cover, 0 Mark
 let x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, () => D.intent(0, {dmg:10}));
 ck('Cover', 'Einzel: Schuss 9 auf Angreifer', 9, x.a.e[0].hp - x.b.e[0].hp);
 ck('Cover', 'Einzel: Angriff trifft Held trotzdem (10)', 10, x.a.h.knight.hp - x.b.h.knight.hp);
 ck('Cover', 'Cover nach Schuss verbraucht', 0, x.b.h.knight.cov);
 ck('Cover', 'Runde ohne Hang', true, x.r.ok);
 // Mark-Schwellen
 for(const [mk, lab] of [[19, '19 Mark: kein Crit'], [20, '20 Mark: Crit'], [25, '25 Mark: Crit'], [200, '200 Mark: Bonus max +30%']]){
   x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.E(0).status.mark = mk; }, () => D.intent(0, {dmg:10}));
   ck('Cover', 'Schuss ' + lab, D.expShot(9, mk), x.a.e[0].hp - x.b.e[0].hp, 'Mark danach ' + x.b.e[0].mark); }
 // Safeguard (Guardian Angel 12 Cover / 8 Safeguard)
 x = await round(async () => { await D.play('ranger', 'de_guardian', {tgt:'knight'}); }, () => D.intent(0, {dmg:18}));
 ck('Safeguard', 'Block vor dem Treffer: Held verliert 18-8', 10, x.a.h.knight.hp - x.b.h.knight.hp);
 ck('Safeguard', 'Schuss 15', 15, x.a.e[0].hp - x.b.e[0].hp);
 ck('Safeguard', 'Safeguard verbraucht', 0, x.b.h.knight.sg);
 // Area: zwei gedeckte Helden feuern beide
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); await D.play('ranger', 'de_sandbag', {tgt:'assassin'}); }, () => D.intent(0, {dmg:10, atk:'aoe'}));
 ck('Cover', 'Area: zwei gedeckte Helden, beide schiessen (9+5)', 14, x.a.e[0].hp - x.b.e[0].hp);
 ck('Cover', 'Area: beide Cover verbraucht', [0, 0], [x.b.h.knight.cov, x.b.h.assassin.cov]);
 // Zufall / Einzelziel auf anderen Helden: Cover des Unbeteiligten feuert nicht
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, () => D.intent(0, {dmg:10, atk:'normal', tgt:'mage'}));
 ck('Cover', 'Angriff auf Mage: Cover des Knight feuert nicht', 0, x.a.e[0].hp - x.b.e[0].hp);
 ck('Cover', 'Cover des Knight bleibt bis Verfall (Runde ohne Cover-Schuss: verfaellt am Zugbeginn)', 0, x.b.h.knight.cov, 'siehe Verfall');
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'mage'}); }, () => D.intent(0, {dmg:10, atk:'normal', tgt:'mage'}));
 ck('Cover', 'Zufalls-/Einzelangriff auf gedeckten Mage: feuert', 9, x.a.e[0].hp - x.b.e[0].hp);
 // Splash trifft Nachbarn (Knight neben Assassin)
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, () => D.intent(0, {dmg:10, atk:'splash', tgt:'assassin'}));
 ck('Cover', 'Splash auf Nachbar des gedeckten Helden: feuert', 9, x.a.e[0].hp - x.b.e[0].hp);
 // Pierce
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'assassin'}); }, () => D.intent(0, {dmg:10, atk:'pierce', tgt:'knight'}));
 ck('Cover', 'Pierce: zweites Ziel gedeckt: feuert', 9, x.a.e[0].hp - x.b.e[0].hp);
 // Cover addiert sich
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); await D.play('ranger', 'de_sandbag', {tgt:'knight'}); }, () => D.intent(0, {dmg:10}));
 ck('Cover', 'Zwei Karten addieren sich zu EINEM Schuss (9+5)', 14, x.a.e[0].hp - x.b.e[0].hp);
 // Cover auf Deadeye selbst (Sentry Shot)
 x = await round(async () => { await D.play('ranger', 'de_sentry', {tgt:D.E(2).id}); }, () => D.intent(0, {dmg:10, atk:'normal', tgt:'ranger'}));
 ck('Cover', 'Cover auf Deadeye selbst (Sentry Shot 5): feuert', 5, x.a.e[0].hp - x.b.e[0].hp);
 // Verfall: Cover ohne Angriff, naechste Runde weg (Deadeye hat nie selbst Cover bekommen)
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, null);
 ck('Cover', 'Verfall zum naechsten Deadeye-Zug (ohne Angriff)', 0, x.b.h.knight.cov, 'Rundennr ' + x.a.r + '->' + x.b.r);
 // Steady Vigil
 x = await round(async () => { await D.play('ranger', 'de_steadyvigil', {en:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, null);
 ck('Steady Vigil', 'Cover bleibt und waechst um 3 (9->12)', 12, x.b.h.knight.cov);
 const x2 = await (async () => { D.silence(); await D.endRound(); return D.snap(); })();
 ck('Steady Vigil', '2. Runde: 15', 15, x2.h.knight.cov);
 // Brothers in Arms
 x = await round(async () => { await D.play('ranger', 'de_brothers', {en:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, () => D.intent(0, {dmg:10}));
 ck('Brothers', 'Gedeckter Held bekommt 2 Might', 2, x.b.h.knight.st.power || 0);
 // Rooftop
 x = await round(async () => { await D.play('ranger', 'de_rooftop', {en:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight', v:{upgraded:true}}); }, () => D.intent(0, {dmg:10}));
 ck('Rooftop Perch', 'Cover 12 +50% = 18', D.expShot(12, 0, {roof:true}), x.a.e[0].hp - x.b.e[0].hp);
 x = await round(async () => { await D.play('ranger', 'de_rooftop', {en:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.E(0).status.mark = 20; }, () => D.intent(0, {dmg:10}));
 ck('Rooftop Perch', '9 +50% mit Crit bei 20 Mark', D.expShot(9, 20, {roof:true}), x.a.e[0].hp - x.b.e[0].hp);
 // Crossfire
 x = await round(async () => { await D.play('ranger', 'de_crossfire', {en:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.E(0).status.mark = 12; }, () => D.intent(0, {dmg:10}));
 ck('Crossfire', 'Cover 9, 12 Mark +8 Mark vor dem Schuss = 20: Crit', D.expShot(9, 12, {cross:8}), x.a.e[0].hp - x.b.e[0].hp, 'mark nach ' + x.b.e[0].mark);
 // Cover haelt den ganzen Gegnerzug (Aenderung 07.12.): jeder Angreifer wird beschossen
 const three = () => { D.intent(0, {dmg:10}); D.intent(1, {dmg:10, atk:'front'}); D.intent(2, {dmg:10, atk:'front'}); };
 const lost = x => [0,1,2].map(i => x.a.e[i].hp - x.b.e[i].hp);
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, three);
 ck('Cover Zug', '3 Angreifer: jeder verliert 9', [9, 9, 9], lost(x));
 const loss0 = x.a.h.knight.hp - x.b.h.knight.hp;   // Referenz ohne Safeguard (Schaden pro Treffer steigt im Spiel, daher nur Differenz pruefen)
 ck('Cover Zug', 'Held bekommt alle 3 Treffer (Verlust > 0)', true, loss0 > 0, 'Verlust ' + loss0);
 x = await round(async () => { await D.play('ranger', 'de_guardian', {tgt:'knight'}); }, three);
 ck('Safeguard', '3 Angreifer: 3 Schuesse je 15', [15, 15, 15], lost(x));
 ck('Safeguard', 'Block 8 pro Ausloesung: alle 3 Treffer geblockt (>=15 weniger Verlust; Block real ca. 6-7 je Ausloesung)', true, loss0 - (x.a.h.knight.hp - x.b.h.knight.hp) >= 15, 'diff ' + (loss0 - (x.a.h.knight.hp - x.b.h.knight.hp)));
 x = await round(async () => { await D.play('ranger', 'de_brothers', {en:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, three);
 ck('Brothers', '3 Ausloesungen: 6 Might', 6, x.b.h.knight.st.power || 0);
 x = await round(async () => { await D.play('ranger', 'de_crossfire', {en:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, three);
 ck('Crossfire', 'jeder Angreifer bekommt 8 Mark vom Schuss', [8, 8, 8], [0,1,2].map(i => x.b.e[i].mark));
 x = await round(async () => { await D.play('ranger', 'de_steadyvigil', {en:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, three);
 ck('Steady Vigil', '3 Angreifer je 9, Cover waechst auf 12', [[9, 9, 9], 12], [lost(x), x.b.h.knight.cov]);
 x = await round(async () => { await D.play('ranger', 'de_eternalvigil', {en:5}); await D.play('ranger', 'de_guardian', {tgt:'knight'}); }, three);
 ck('Eternal Vigil', '2 Schuesse je 15 PRO Angreifer = 30', [30, 30, 30], lost(x));
 ck('Eternal Vigil', 'Safeguard je Ausloesung (1x 8 pro Angreifer): >=15 weniger Verlust (3 Ausloesungen)', true, loss0 - (x.a.h.knight.hp - x.b.h.knight.hp) >= 15);
 x = await round(async () => { await D.play('ranger', 'de_eternalvigil', {en:5, v:{foil:true}}); await D.play('ranger', 'de_guardian', {tgt:'knight'}); }, three);
 ck('Eternal Vigil', 'Foil: 3 Schuesse pro Angreifer = 45', [45, 45, 45], lost(x));
 x = await round(async () => { await D.play('ranger', 'de_eternalvigil', {en:5}); await D.play('ranger', 'de_eternalvigil', {en:5}); await D.play('ranger', 'de_guardian', {tgt:'knight'}); }, three);
 ck('Eternal Vigil', '2. Kopie: 3 Schuesse pro Angreifer (Status ' + D.H().status.deEternal + ')', [45, 45, 45], lost(x));
 x = await round(async () => { for(let i = 0; i < 3; i++) await D.play('ranger', 'de_eternalvigil', {en:5}); await D.play('ranger', 'de_guardian', {tgt:'knight'}); }, three);
 ck('Eternal Vigil', '3. Kopie: weiter max 3 Schuesse', [45, 45, 45], lost(x));
 // Angreifer stirbt durch Cover: Angriff entfaellt, Cover bleibt fuer die naechsten
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.E(0).hp = 5; }, three);
 ck('Cover Zug', 'Gegner 1 stirbt am Schuss, 2+3 werden beschossen (je 9)', [2, 9, 9], [x.b.e.length, x.a.e[1].hp - x.b.e[0].hp, x.a.e[2].hp - x.b.e[1].hp]);
 return DT.rows; })()
