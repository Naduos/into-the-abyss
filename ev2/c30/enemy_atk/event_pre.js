/* ENEMY_ATK Event-Elites, Weiche: VOR core.js laden. core.js nimmt nur Gegner ohne elite/boss an. event_cast.js reicht ihm deshalb einen Stellvertreter (Proxy: elite = false, eigener Schlüssel);
   hier wird daraus wieder der echte Gegner, bevor das Spiel rechnet. Der Spielzustand sieht den Stellvertreter nie. */
{ const RAW = Symbol.for('enatk.raw'), _ea = enemyAction; enemyAction = function(e, ...a){ return _ea.call(this, (e && e[RAW]) || e, ...a); }; }
