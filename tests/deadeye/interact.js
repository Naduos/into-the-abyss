(async () => { const D = DT, ck = D.ck; const lose = (a, b, i = 0) => a.e[i].hp - b.e[i].hp;
 // ----- Interaktionen, Vorschau, Edge Cases -----
 const round = async (setup, intents) => { D.fresh(); await setup(); D.silence(); intents && intents(); const a = D.snap(); const r = await D.endRound(); return {a, b:D.snap(), r}; };
 // Might (Held ist gedeckt, Angreifer): Cover-Schuss ignoriert Might des Deadeye
 let x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.H().status.power = 10; }, () => D.intent(0, {dmg:10}));
 ck('Interaktion', 'Might des Deadeye wirkt nicht auf Cover-Schuss (9)', 9, lose(x.a, x.b));
 // Vulnerable auf Gegner
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.E(0).status.vulnerable = 2; }, () => D.intent(0, {dmg:10}));
 ck('Interaktion', 'Vulnerable auf Angreifer erhoeht Cover-Schuss', Math.round(9 * (typeof VULN_MULT !== 'undefined' ? VULN_MULT : 1.5)), lose(x.a, x.b), 'gemessen ' + lose(x.a, x.b));
 // Weak des Deadeye
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight', v:{upgraded:true}}); D.H().status.weak = 2; }, () => D.intent(0, {dmg:10}));
 ck('Interaktion', 'Weak des Deadeye senkt Cover-Schuss (12 * WEAK_MULT)', Math.round(12 * WEAK_MULT), lose(x.a, x.b));
 // Thornwarden-Taunt: Taunt-Held zieht Angriffe -> Cover auf Taunter
 // Heiler-Interaktion: Block/Heal auf gedeckten Helden unveraendert
 // Cover vs. Gegner-Intent ohne Schaden (Buff)
 x = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); }, () => D.intent(0, {dmg:0, atk:'front'}));
 ck('Cover', 'Intent ohne Schaden loest kein Cover aus (verfaellt erst spaeter)', 0, lose(x.a, x.b));
 // Zwei Deadeyes: Mage (Spec forced) gibt Cover dazu
 D.fresh(); D.silence(); D.H('mage').spec = 'deadeye';
 await D.play('ranger', 'de_overwatch', {tgt:'knight'}); await D.play('mage', 'de_sandbag', {tgt:'knight'});
 ck('2 Deadeyes', 'Cover addiert sich (9+5=14) auf Knight', 14, D.H('knight').status.deCover, JSON.stringify(D.H('knight').deCovBy));
 D.intent(0, {dmg:10}); let a = D.snap(); await D.endRound(); let b = D.snap();
 ck('2 Deadeyes', 'Ein Schuss mit 14', 14, lose(a, b));
 // Verfall getrennt: ranger-Anteil verfaellt, mage-Anteil verfaellt bei Zugbeginn des Mage (beide zugleich)
 D.fresh(); D.silence(); D.H('mage').spec = 'deadeye'; await D.play('ranger', 'de_overwatch', {tgt:'knight'}); await D.play('mage', 'de_sandbag', {tgt:'knight'}); D.silence(); await D.endRound(); ck('2 Deadeyes', 'Nach der Runde ohne Angriff: Cover beider verfallen', 0, D.H('knight').status.deCover || 0);
 D.H('mage').spec = 'elemental';
 // Preview: toedlicher Cover-Schuss
 D.fresh(); D.silence(); D.E(0).hp = 6; D.intent(0, {dmg:15}); D.intent(1, {dmg:5}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); updateIncoming && updateIncoming(); try { for(const e of alive()) dotPreview && 0; } catch(e){}
 await D.sleep(300); const inc0 = incomingFor(D.H('knight'));
 const els = alive().map(e => e.el && e.el.querySelector('.intent') ? e.el.querySelector('.intent').className : null);
 ck('Vorschau', 'Toedlicher Cover-Schuss: Intent durchgestrichen (decovlethal)', true, /decovlethal/.test(els[0] || ''), els.join(' | '));
 ck('Vorschau', 'incomingFor(Knight) zaehlt den toedlichen Angriff nicht (nur 5 von Gegner 2)', 5, inc0, 'inc ' + inc0);
 const barOn = alive().map(e => { const d = e.el && e.el.querySelector('.hpdot.decov'); return d ? d.className : null; });
 ck('Vorschau', 'HP-Balken-Segment gesetzt (on) fuer Gegner 1', true, /\bon\b/.test(barOn[0] || ''), barOn.join(' | '));
 D.E(0).hp = 900; updateUnit(D.E(0)); updateIncoming(); await D.sleep(200); ck('Vorschau', 'nicht toedlich: nicht durchgestrichen', false, /decovlethal/.test(D.E(0).el.querySelector('.intent').className));
 // Toedlicher Cover-Schuss im Kampf: Angriff faellt aus
 D.fresh(); D.silence(); D.E(0).hp = 6; D.intent(0, {dmg:15}); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); a = D.snap(); const r = await D.endRound(); b = D.snap();
 ck('Cover', 'Toedlicher Schuss: Angriff bricht ab (Knight unverletzt)', [0, true], [a.h.knight.hp - b.h.knight.hp, r.ok]);
 // Deadeye tot: kein Cover
 D.fresh(); D.silence(); await D.play('ranger', 'de_overwatch', {tgt:'knight'}); D.intent(0, {dmg:10}); const R = D.H(); R.hp = 0; R.dead = true; try { checkHeroDeaths(); } catch(e){} a = D.snap(); const r2 = await D.endRound(); b = D.snap();
 ck('Cover', 'Deadeye tot: kein Cover-Schuss, kein Hang', [0, true], [lose(a, b), r2.ok], 'Phase ' + S.phase + ' Knight cov ' + D.H('knight').status.deCover);
 return DT.rows; })()
