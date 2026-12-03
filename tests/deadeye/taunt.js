(async () => { const D = DT, ck = D.ck; const lose = (a, b, i = 0) => a.e[i].hp - b.e[i].hp;
 const round = async (setup, intents) => { D.fresh(); await setup(); D.silence(); intents && intents(); const a = D.snap(); const r = await D.endRound(); return {a, b:D.snap(), r}; };
 // Thornwarden-Taunt: der Taunt-Held vorne zieht den Angriff; sein Cover feuert, das Cover des eigentlichen Ziels nicht
 const base = await round(async () => { D.H('knight').status.taunt = 2; }, () => D.intent(0, {dmg:10, atk:'normal', tgt:'mage'}));
 const x = await round(async () => { D.H('knight').status.taunt = 2; await D.play('ranger', 'de_overwatch', {tgt:'knight'}); await D.play('ranger', 'de_sandbag', {tgt:'mage'}); }, () => D.intent(0, {dmg:10, atk:'normal', tgt:'mage'}));
 ck('Taunt', 'Angriff auf Mage wird auf den Taunt-Knight umgeleitet: dessen Cover (7) feuert', [7, 0], [lose(x.a, x.b), x.b.h.knight.cov]);
 ck('Taunt', 'Cover aendert den Schaden am Taunter nicht (gleich wie ohne Cover)', base.a.h.knight.hp - base.b.h.knight.hp, x.a.h.knight.hp - x.b.h.knight.hp, 'Taunt-Schaden selbst ist Vorbestand (Knight verliert mehr als 10)');
 ck('Taunt', 'Mage bleibt unverletzt', 0, x.a.h.mage.hp - x.b.h.mage.hp);
 // Heiler: Block/Heilung auf gedeckten Helden aendert das Cover nicht
 const y = await round(async () => { await D.play('ranger', 'de_overwatch', {tgt:'knight'}); await D.play('ranger', 'ar_fielddressing', {tgt:'knight', en:5}); D.H('knight').hp = 40; }, () => D.intent(0, {dmg:10}));
 ck('Heiler', 'Field Dressing auf gedeckten Helden: Cover bleibt bis zum Schuss, Schuss 7', 7, lose(y.a, y.b));
 return DT.rows; })()
