/* 02.12. (Nutzer): Klassenfarben Knockout Champion und Drunk Kung Fu Master passend zum Farbsetting Schwarz/Weiß/Rot.
   Knockout Champion = Karmesinrot (hebt sich von Deadeye-Lachsrot, Barbarian-Orangerot und Street-Fighter-Ziegelrot ab),
   Drunk Kung Fu Master = Reisweiß mit leichtem Rosé (gut lesbar auf dunklem UI, keine andere Klasse ist weiß). Street Fighter bleibt. */
try { for(const [id, c] of [['knockout', '#ff2e55'], ['drunkmaster', '#f3e4e8']]){ const sp = SPECS.brawler.find(x => x.id === id); if(sp) sp.color = c; } } catch(e){}
