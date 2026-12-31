/* Testskript fuer tools/leck/koop.js: steckt in der Spielseite des Testpakets und laeuft darum nach jedem Seitenwechsel von selbst weiter. Bot spielt auf dem Host; Helden heilen und Gegner schrumpfen in jeder Aktion auf beiden Rechnern gleich */
{ const T = window.LKT = {an:0, tempo:3, wart:2500, err:0, last:'', schritt:0, fr:[], lang:0, lz:0, ...(JSON.parse(localStorage.getItem('lkt') || '{}'))}; if(window.WECHSEL && T.wx) Object.assign(WECHSEL, T.wx);
  const _ex = execute; execute = async function(a){ try { if(!PREVIEW && S.runActive && S.phase === 'hero' && S.mode !== 'solo'){ for(const h of heroList()) if(!h.dead) h.hp = h.maxHp; if(S.round >= 3) for(const e of S.enemies) if(!e.dead && e.hp > 6) e.hp = Math.max(1, Math.round(e.hp * .85)); } } catch(e){} return _ex.apply(this, arguments); };
  setInterval(() => { if(T.an) OPT.speed = T.tempo; document.querySelectorAll('#tipLayer .tipBub').forEach(e => e.remove()); }, 60);
  /* nur Sichtbares zaehlt: die wartende Seite liegt ausserhalb des Bildes. Rund um den Wechsel meldet die alte Seite ihre letzten 3 s, die neue ihre ersten 2 s an die Huelle (window.LKTW) */
  let vor = 0, erst = 0, aus = 0; const H = window.HUELLE || {}, kam = !!H.neu, letzte = [], wand = t => performance.timeOrigin + t;
  (function bild(t){ requestAnimationFrame(bild); if(aus) return;
    if(H.tot){ aus = 1; parent.postMessage({lkt:'alt', wand:wand(vor), wechsel:Math.round((window.WECHSEL && WECHSEL.dauer) || 0), liste:letzte.filter(x => x[0] > vor - 6000 && x[1] > 34).map(x => [Math.round(x[0] - vor), Math.round(x[1])]), karte:T.karteT ? Math.round(T.karteT - vor) : null, lang:Math.round(Math.max(0, ...letzte.filter(x => x[0] > vor - 3000).map(x => x[1])))}, '*'); return; }
    if(typeof S === 'object' && S.phase !== T.ph){ T.ph = S.phase; if(S.phase === 'map') T.karteT = t; }
    if(H.neu){ vor = 0; return; } if(kam && !erst){ erst = t; T.start = {lkt:'neu', wand:wand(t), lang:0}; }
    if(vor && !document.hidden){ const d = t - vor; T.fr[0] = (T.fr[0] || 0) + 1; if(d > 20) T.fr[1] = (T.fr[1] || 0) + 1; if(d > 50) T.fr[2] = (T.fr[2] || 0) + 1; if(d > T.lang) T.lang = d; letzte.push([t, d]); if(letzte.length > 700) letzte.splice(0, 200); if(T.start) T.start.lang = Math.max(T.start.lang, Math.round(d)); }
    if(T.start && t - erst > 2000){ parent.postMessage(T.start, '*'); T.start = null; } vor = t; })(0);
  (async () => { let gew = ''; for(;;){ await new Promise(r => setTimeout(r, 60)); if(!T.an || window.HUELLE && (HUELLE.neu || HUELLE.tot) || S.mode === 'guest' || !S.runActive || busy() || qRunning || Q.length) continue;
    try { const x = S.party[1], soll = S.mode === 'host' && S.phase === 'hero' ? 'g1' : 'host'; if(S.mode === 'host' && Object.keys(NET.guests).length && x && S.roles[x] !== soll){ hostCommit({t:'assign', roles:{[x]:soll}}); continue; }
      if(/^(map|post)$/.test(S.phase) && gew !== S.phase + S.room){ gew = S.phase + S.room; await new Promise(r => setTimeout(r, T.wart)); continue; }
      botDigest(); const a = botStep(0); if(a) botApply(a); T.schritt++; } catch(e){ T.err++; T.last = String(e).slice(0, 200); } } })(); }
