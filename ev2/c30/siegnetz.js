/* ---------- 26.12. (Nutzer: letzter Gegner overkilled, der Kampf lief bis zum Zugende weiter): Sieg nach JEDER Aktion pruefen ----------
   Bisher stand die Pruefung nur an acht festen Stellen (nach einer Karte, am Rundenende ...). Starb der letzte Gegner dazwischen (Zugende eines einzelnen Helden, nachlaufende Wirkung), blieb der Kampf offen.
   Laeuft am Ende jeder Aktion und damit im Koop bei allen gleich. Stirbt jemand ganz ohne Aktion, stoesst der Host nach einer Sekunde eine leere Aktion an. */
{ const zu = () => !PREVIEW && S && S.runActive && S.phase === 'hero' && (S.enemies || []).length > 0, tote = () => S.enemies.filter(e => !e.dead && !(e.hp > 0));
  const _ex = execute; execute = async function(a){ const run = S.runId, r = await _ex.apply(this, arguments); if(!zu() || S.runId !== run) return r;
    for(const e of tote()){ const v = S.actor; try { killEnemy(e); } finally { S.actor = v; } }
    if(!alive().length && S.phase === 'hero'){ S.phase = 'won'; S.teamEnding = false; await sleep(500); if(S.runId === run) await victory(); } return r; };
  let seit = 0; setInterval(() => { try { if(S && S.mode !== 'guest' && !document.hidden && zu() && !qRunning && !Q.length && (!alive().length || tote().length)){ if(!seit) seit = performance.now(); else if(performance.now() - seit > 900){ seit = 0; dispatch({t:'siegnetz'}); } } else seit = 0; } catch(e){} }, 300); }
