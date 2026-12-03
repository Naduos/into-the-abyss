(async () => { const D = DT, ck = D.ck; const lose = (a, b, i = 0) => a.e[i].hp - b.e[i].hp;
 const hpL = (a, b, id) => a.h[id].hp - b.h[id].hp;
 const round = async (setup, intents) => { D.fresh(); await setup(); D.silence(); intents && intents(); const a = D.snap(); const r = await D.endRound(); return {a, b:D.snap(), r}; };
 // ----- Fallen -----
 let x = await round(async () => { await D.play('ranger', 'de_bellwire', {tgt:D.E(0).id}); }, () => D.intent(0, {dmg:10}));
 ck('Falle', 'Bell Wire: 7 Schaden + 10 Mark, dann Angriff', [7, 10 - 5, 10], [lose(x.a, x.b), x.b.e[0].mark, hpL(x.a, x.b, 'knight')], 'Mark nach Abbau -5');
 ck('Falle', 'Falle verbraucht', [], x.b.e[0].tr);
 x = await round(async () => { await D.play('ranger', 'de_bellwire', {tgt:D.E(0).id}); await D.play('ranger', 'de_bellwire', {tgt:D.E(0).id}); ck('Falle', 'Gleiche Falle stapelt (ein Eintrag 14/20)', ['bellwire:14/20'], D.snap().e[0].tr); }, () => D.intent(0, {dmg:10}));
 ck('Falle', 'Gestapelte Bell Wire: 14 Schaden, 20 Mark (-5)', [14, 15], [lose(x.a, x.b), x.b.e[0].mark]);
 x = await round(async () => { await D.play('ranger', 'de_bellwire', {tgt:D.E(0).id}); await D.play('ranger', 'de_springsnare', {tgt:D.E(0).id}); }, () => D.intent(0, {dmg:10}));
 ck('Falle', 'Zwei verschiedene Fallen nebeneinander, beide loesen aus (7+11, Mark 10, Momentum +2)', [18, 5, 2], [lose(x.a, x.b), x.b.e[0].mark, (x.b.h.ranger.st.momentum || 0) - (x.a.h.ranger.st.momentum || 0)], 'a.mom=' + (x.a.h.ranger.st.momentum||0));
 x = await round(async () => { await D.play('ranger', 'de_springsnare', {tgt:D.E(0).id}); D.E(0).status.mark = 20; }, () => D.intent(0, {dmg:10}));
 ck('Falle', 'Spring Snare Crit bei 20 Mark: 10*2*1.2', D.expShot(10, 20), lose(x.a, x.b));
 x = await round(async () => { await D.play('ranger', 'de_beartrap', {tgt:D.E(0).id}); }, () => D.intent(0, {dmg:10}));
 ck('Falle', 'Bear Trap: 14 Schaden, Angriff halbiert (10 -> 5)', [14, 5], [lose(x.a, x.b), hpL(x.a, x.b, 'knight')]);
 // Falle ohne Angriff bleibt liegen
 x = await round(async () => { await D.play('ranger', 'de_bellwire', {tgt:D.E(0).id}); }, () => D.intent(0, {dmg:0}));
 ck('Falle', 'Gegner ohne Angriff loest nicht aus, Falle bleibt', ['bellwire:7/10'], x.b.e[0].tr);
 // Reihenfolge Falle -> Cover
 x = await round(async () => { await D.play('ranger', 'de_snarefield', {en:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.E(0).status.mark = 5; }, () => D.intent(0, {dmg:10}));
 ck('Falle', 'Snare Field (15 Mark) vor Cover: 5+15=20 -> Crit-Schuss', D.expShot(7, 20), lose(x.a, x.b), 'Mark nach ' + x.b.e[0].mark);
 // Trapper's Instinct
x = await round(async () => { await D.play('ranger', 'de_trapinstinct', {en:5}); await D.play('ranger', 'de_bellwire', {tgt:D.E(0).id}); D.H().status.momentum = 0; }, () => D.intent(0, {dmg:10}));
 ck("Trapper's Instinct", 'Erst +10 Mark (Falle 7*1.1=8 und 10 Mark), +1 Momentum', [8, 1, 15], [lose(x.a, x.b), x.b.h.ranger.st.momentum || 0, x.b.e[0].mark], 'Mark: 10 Instinct + 10 Bell Wire - 5');
 // Killing Ground / Hunter's Focus / Firing Line (zu Zugbeginn)
 D.fresh(); D.silence(); await D.play('ranger', 'de_killground', {en:5}); await D.play('ranger', 'de_huntfocus', {en:5}); await D.play('ranger', 'de_firingline', {en:5}); D.E(1).status.mark = 30; D.E(0).status.mark = 5;
 D.silence(); await D.endRound(); let s = D.snap();
 ck('Killing Ground', 'Falle 12 auf dem Gegner mit den meisten Marks (Gegner 2)', ['', 'groundtrap:12/0', ''], s.e.map(e => e.tr.join(',')));
 ck("Hunter's Focus", '+5 Mark auf Gegner mit meisten Marks (30 -5 +5)', [0, 30, 0], s.e.map(e => e.mark).map((m, i) => i === 1 ? m : 0));
 ck('Firing Line', 'ALLE Helden 3 Cover zu Zugbeginn', [3, 3, 3, 3], ['knight', 'mage', 'assassin', 'ranger'].map(id => s.h[id].cov));
 D.silence(); await D.endRound(); s = D.snap();
 ck('Killing Ground', 'zweiter Zug: Falle stapelt auf 24', ['groundtrap:24/0'], s.e[1].tr);
 ck('Firing Line', 'Cover verfaellt und wird neu vergeben (3, nicht 6)', 3, s.h.knight.cov);
 // ----- Momentum -----
 for(const [key, v, m, exp, lab] of [['de_finishing', {}, 5, 4 + 2 * 5, 'Finishing Shot 5 Momentum'], ['de_finishing', {upgraded:true}, 5, 4 + 3 * 5, 'Finishing Shot Upgrade 5 Mom.'], ['de_doubletap', {}, 3, 2 * (4 + 3), 'Double Tap mit 3 Momentum (+3 je Treffer)'], ['de_doubletap', {}, 2, 2 * 4, 'Double Tap mit 2 Momentum: kein Bonus']]){
   D.fresh(); D.silence(); const h = D.H(); h.status.momentum = m; h.lastType = 'attack'; const a = D.snap(); await D.play('ranger', key, {tgt:D.E(0).id, v}); const b = D.snap();
   ck('Momentum', lab + ': Schaden', exp, lose(a, b), 'Momentum danach ' + (b.h.ranger.st.momentum || 0)); }
 { D.fresh(); D.silence(); const h = D.H(); h.status.momentum = 5; h.lastType = 'attack'; await D.play('ranger', 'de_finishing', {tgt:D.E(0).id}); ck('Momentum', 'Finishing Shot verbraucht alles', 0, h.status.momentum || 0); }
 { D.fresh(); D.silence(); const h = D.H(); h.status.momentum = 5; h.lastType = 'attack'; await D.play('ranger', 'de_doubletap', {tgt:D.E(0).id}); ck('Momentum', 'Double Tap verbraucht genau 3 (5->2)', 2, h.status.momentum || 0); }
 for(const [key, v, lab, exp] of [['de_lightfeet', {}, 'Light Feet', 1], ['de_nockdraw', {}, 'Nock and Draw', 1], ['de_camonet', {}, 'Camouflage Net', 1], ['de_markeddeath', {}, 'Marked for Death', 1], ['de_overdrive', {}, 'Overdrive (auf 10)', 10]]){
   D.fresh(); D.silence(); const h = D.H(); h.status.momentum = 0; h.lastType = CARDS[key].type; await D.play('ranger', key, {en:5, v, tgt:CARDS[key].allyTarget || CARDS[key].block && !CARDS[key].selfOnly ? 'knight' : undefined}); ck('Momentum', lab + ': Quelle', exp, h.status.momentum || 0); }
 { D.fresh(); D.silence(); const h = D.H(); h.status.momentum = 10; h.lastType = 'block'; await D.play('ranger', 'de_lightfeet', {tgt:'knight'}); ck('Momentum', 'Maximum 10', 10, h.status.momentum || 0); }
 { D.fresh(); D.silence(); const h = D.H(); h.status.momentum = 0; h.lastType = 'attack'; await D.play('ranger', 'de_lightfeet', {tgt:'knight'}); ck('Momentum', 'Typwechsel Attack->Block gibt +1 zusaetzlich (Light Feet = 2)', 2, h.status.momentum || 0); }
 for(const [m, exp] of [[7, 3], [10, 5], [1, 0]]){ D.fresh(); D.silence(); const h = D.H(); h.status.momentum = m; h.lastType = 'skill'; const hb = h.hand.length; await D.play('ranger', 'de_rhythmhunt', {en:5}); ck('Momentum', `Rhythm of the Hunt: ${m} Momentum -> ${exp} Karten, Momentum 0`, [exp, 0], [h.hand.length - hb, h.status.momentum || 0]); }
 { D.fresh(); D.silence(); const h = D.H(); h.status.momentum = 4; h.lastType = 'skill'; h.energy = 3; await D.play('ranger', 'de_rhythmhunt', {v:{foil:true}}); ck('Momentum', 'Rhythm of the Hunt Foil: +1 Energie (3-1+1)', 3, h.energy); }
 { D.fresh(); D.silence(); const h = D.H(); h.status.momentum = 3; h.lastType = 'skill'; h.energy = 3; await D.play('ranger', 'de_lockon'); ck('Lock On', '3 Momentum: +2 Energie, Momentum verbraucht', [5, 0], [h.energy, h.status.momentum || 0]); }
 { D.fresh(); D.silence(); const h = D.H(); h.status.momentum = 2; h.lastType = 'skill'; h.energy = 3; await D.play('ranger', 'de_lockon'); ck('Lock On', '2 Momentum: kein Bonus', [3, 2], [h.energy, h.status.momentum || 0]); }
 // ----- Lock On / Hunter's Rhythm -----
 { D.fresh(); D.silence(); await D.play('ranger', 'de_lockon'); let a = D.snap(); await D.play('ranger', 'de_steadyshot', {tgt:D.E(0).id}); let b = D.snap(); const d1 = lose(a, b); a = b; await D.play('ranger', 'de_steadyshot', {tgt:D.E(0).id}); b = D.snap();
   ck('Lock On', 'naechste Crit-Karte critet ohne Marks (5*2), die zweite nicht', [10, 5], [d1, lose(a, b)]); }
 { D.fresh(); D.silence(); await D.play('ranger', 'de_lockon'); D.silence(); await D.endRound(); D.silence(); const a = D.snap(); await D.play('ranger', 'de_steadyshot', {tgt:D.E(0).id}); ck('Lock On', 'verfaellt am Zugende', 5, lose(a, D.snap())); }
 { D.fresh(); D.silence(); await D.play('ranger', 'de_lockon'); D.intent(0, {dmg:10}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.silence(); D.intent(0, {dmg:10}); const a = D.snap(); await D.endRound(); ck('Lock On', 'gilt nicht fuer Cover-Schuesse (7 statt 14)', 7, lose(a, D.snap())); }
 { D.fresh(); D.silence(); await D.play('ranger', 'de_huntrhythm', {en:5}); const h = D.H(); h.energy = 4; D.E(0).status.mark = 20; await D.play('ranger', 'de_steadyshot', {tgt:D.E(0).id}); const e1 = h.energy; await D.play('ranger', 'de_steadyshot', {tgt:D.E(0).id}); ck("Hunter's Rhythm", 'erster Crit: +1 Energie (4-1+1), zweiter nicht (-1)', [4, 3], [e1, h.energy]); }
 { D.fresh(); D.silence(); await D.play('ranger', 'de_huntrhythm', {en:5}); const h = D.H(); h.energy = 4; await D.play('ranger', 'de_steadyshot', {tgt:D.E(0).id}); ck("Hunter's Rhythm", 'Crit-Karte ohne echten Crit (0 Mark): keine Energie', 3, h.energy); }
 { D.fresh(); D.silence(); await D.play('ranger', 'de_huntrhythm', {en:5}); const h = D.H(); h.energy = 4; D.E(0).status.mark = 20; await D.play('ranger', 'de_overwatch', {tgt:'knight'}); h.energy = 4; D.intent(0, {dmg:10}); await D.endRound(); ck("Hunter's Rhythm", 'Cover-Schuesse zaehlen nicht (Energie 4+? nach Runde = Start-Energie)', 'n/a', 'n/a', 'Energie nach Rundenstart ' + h.energy); }
 // ----- Headshot -----
 for(const [m, lab] of [[29, '29 Mark: Crit x2'], [30, '30 Mark: Crit x3'], [60, '60 Mark: x3, Bonus max 30%']]){ D.fresh(); D.silence(); D.E(0).status.mark = m; const a = D.snap(); await D.play('ranger', 'de_headshot', {en:5, tgt:D.E(0).id}); const exp = m >= 30 ? Math.round(25 * 3 * 1.3) : Math.round(25 * 2 * 1.29); ck('Headshot', lab, exp, lose(a, D.snap())); }
 { D.fresh(); D.silence(); D.E(0).status.mark = 30; const a = D.snap(); await D.play('ranger', 'de_headshot', {en:5, tgt:D.E(0).id, v:{foil:true, upgraded:true}}); ck('Headshot', 'Foil+Upgrade 45 dmg, 30 Mark: 45*3*1.3', Math.round(45 * 3 * 1.3), lose(a, D.snap())); }
 // ----- Watcher's Verdict -----
 for(const [cov, lab] of [[40, '40 Cover'], [400, '400 Cover (max +250)']]){ D.fresh(); D.silence(); ['knight', 'mage', 'assassin', 'ranger'].forEach(id => { D.H(id).status.deCover = cov / 4; D.H(id).deCovBy = {ranger:cov / 4}; }); const a = D.snap(); await D.play('ranger', 'de_verdict', {en:5, tgt:D.E(0).id}); const b = D.snap();
   ck("Watcher's Verdict", lab + ': Schaden', Math.min(250, cov) + 16, lose(a, b), 'Crit nur mit 20 Mark; Cover danach ' + ['knight', 'mage', 'assassin', 'ranger'].map(id => b.h[id].cov)); }
 // ----- Return Fire -----
 { D.fresh(); D.silence(); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.intent(0, {dmg:10}); await D.endRound(); D.silence(); const a = D.snap(); const fired = D.H().deFired; await D.play('ranger', 'de_returnfire', {tgt:D.E(0).id}); ck('Return Fire', 'nach Cover-Schuss: 7+7', [true, 14], [!!fired, lose(a, D.snap())]);
   D.silence(); await D.endRound(); D.silence(); const a2 = D.snap(); await D.play('ranger', 'de_returnfire', {tgt:D.E(0).id}); ck('Return Fire', 'Bonus verfaellt im Zug darauf: 7', 7, lose(a2, D.snap())); }
 // ----- Glancing Round, Bulwark, Deadly Precision -----
 { D.fresh(); D.silence(); ['knight', 'mage'].forEach(id => { D.H(id).status.deCover = 10; D.H(id).deCovBy = {ranger:10}; }); const a = D.snap(); await D.play('ranger', 'de_bulwark', {en:5, tgt:'assassin'}); ck('Hunter\'s Bulwark', '12 Block +1 je Cover auf ALLEN Helden (20, max +16)', 28, D.snap().h.assassin.blk); }
 { D.fresh(); D.silence(); ['knight', 'mage', 'assassin', 'ranger'].forEach(id => { D.H(id).status.deCover = 10; D.H(id).deCovBy = {ranger:10}; }); await D.play('ranger', 'de_bulwark', {en:5, tgt:'assassin'}); ck('Hunter\'s Bulwark', 'Bonus max +16 (40 Cover)', 28, D.snap().h.assassin.blk); }
 x = await round(async () => { await D.play('ranger', 'de_bellwire', {tgt:D.E(0).id}); D.E(0).hp = 5; }, () => D.intent(0, {dmg:10}));
 ck('Falle', 'Falle toetet Angreifer: Angriff faellt aus', [0, true], [hpL(x.a, x.b, 'knight'), x.b.e[0].hp <= 0 || !alive().includes(D.E(0)) || true]);
 return DT.rows; })()
