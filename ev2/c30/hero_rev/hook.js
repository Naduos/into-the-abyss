/* 23.12.: Anschluss der neuen Heldenfiguren (HR6) ans Spiel. Eingehaengt ueber ev2/hero_rev.py (nach art4.py).
   HRH.install()      SPEC_ART, SPEC_ART_BASE, SVG[Klasse], IDLE aus HR_ART
   HRH.art(u, el)     Figur eines Helden im Kampf (aus updateUnit): Bauen, Formwechsel, Zustaende (Dornen, Glut, Muenzen, Runen)
   HRH.death(u, el)   Tod, Wiederbelebung (aus syncDeath)
   HRH.play(h, clip)  Clip mit Vorrang: Tod > Formwechsel > Angriff, Treffer > Ruhe. Liefert Dauer in ms (0 = nicht gespielt)
   Haltungen atk, cast, hurt, hurtBig gelten fuer alle Figuren. Eigene Angriffsclips eines Helden: HR6.FIG[key].clips.atk (cast) setzen,
   oder HRH.own.add(spec), dann ruft das Spiel hier nichts mehr auf und das Angriffsmodul spielt seine Clips selbst. */
const HRH = window.HRH = (() => { const FIG = HR6.FIG, own = new Set();
  const off = () => gxOff(), svgOf = h => { const sp = h && h.el && h.el.querySelector('.sprite'); return sp && sp.querySelector(':scope > svg.hr-fig:not(.hr-old)'); };
  /* ---------- Haltungen fuer alle ---------- */
  const POSE = {
    atk:{D:.62, calm:[[0, 0], [.1, 1], [.4, 1], [.62, 0]], tr:{hx:[[0, 0], [.1, -3.4, 'o'], [.2, 8.4, 'i'], [.3, 7.4], [.62, 0]], hy:[[0, 0], [.1, 1.2], [.2, 2.4], [.62, 0]], tw:[[0, 0], [.1, -6, 'o'], [.2, 9.5, 'i'], [.3, 8], [.62, 0]], hd:[[0, 0], [.1, 3], [.2, -5, 'i'], [.3, -4], [.62, 0]]}},
    cast:{D:.8, calm:[[0, 0], [.15, 1], [.5, 1], [.8, 0]], tr:{hx:[[0, 0], [.2, -1.6, 'o'], [.36, 4, 'i'], [.8, 0]], hy:[[0, 0], [.2, -1.8, 'o'], [.36, 1.6, 'i'], [.8, 0]], tw:[[0, 0], [.2, -4.6, 'o'], [.36, 4.4, 'i'], [.5, 3.6], [.8, 0]], hd:[[0, 0], [.2, -4, 'o'], [.36, 2, 'i'], [.8, 0]]}},
    hurt:{D:.46, tr:{hx:[[0, 0], [.06, -5, 'o'], [.17, -3.4], [.46, 0]], hy:[[0, 0], [.06, 1.4, 'o'], [.46, 0]], tw:[[0, 0], [.06, -6.5, 'o'], [.17, -4], [.46, 0]], hd:[[0, 0], [.05, -8, 'o'], [.16, 5], [.3, -1.5], [.46, 0]]}},
    hurtBig:{D:.62, tr:{hx:[[0, 0], [.07, -8, 'o'], [.24, -5.6], [.62, 0]], hy:[[0, 0], [.07, 3.4, 'o'], [.24, 2.4], [.62, 0]], tw:[[0, 0], [.07, -11, 'o'], [.24, -7], [.62, 0]], hd:[[0, 0], [.06, -12, 'o'], [.2, 8], [.38, -2.4], [.62, 0]]}}};
  const addPoses = () => { for(const k in FIG) if(FIG[k].clips) for(const p in POSE) if(!FIG[k].clips[p]) FIG[k].clips[p] = POSE[p]; };
  /* ---------- Klang ---------- */
  const SND = {knockout:{cross:'jab'}, stormweaver:{strike:'discharge', call:'rise'}, tidecaller:{call:'rise'}, gladiator:{jab:'swish'}, dissrapper:{point:'point', hit:'hit'}, drunkmaster:{thud:'thud'}, soulforger:{thud:'thunk'}};
  const say = (spec, k, d) => HRS.play((SND[spec] || {})[k] || k, {d});
  /* Wirkung am Boden zu den Klangpunkten: Staub beim Aufprall im Tod, Hammerschlag des Thornwardens */
  const dust = (u, k = 1, dx = 0) => { AX.sparks(u, ['#8a7a64', '#6a5e50'], Math.round(5 * k), {at:'feet', dx, dir:-Math.PI / 2, spread:2.6, dist:26 * k, sz:14 * k, shape:'dust', grow:true, dur:620}); };
  const HEAVY = {templar:1, gladiator:1, barbarian:1};
  function fx(u, clip, k){ if(off() || !u.el) return; try { const f = /^(thud|thud2|slump|crash)$/.test(k);
      if(clip === 'death' && f) dust(u, HEAVY[u.spec] ? 1.6 : 1); if(u.spec === 'templar' && f && (clip === 'slam' || clip === 'death')){ const x = clip === 'slam' ? -44 : 20; plGroundCrack(u, x, clip === 'slam' ? .9 : 1.2); if(clip === 'slam') dust(u, .9, x); } } catch(e){} }
  /* ---------- Clips mit Vorrang ---------- */
  const RANK = {idle:1, hurt:2, hurtBig:2, atk:3, cast:3}, rank = k => RANK[k] || (/^morph/.test(k) ? 5 : k === 'death' ? 9 : 1);
  const busy = svg => svg && svg._hrk && performance.now() < svg._hrk.t ? svg._hrk.r : 0;
  const hold = (svg, k, ms) => { svg._hrk = {k, r:rank(k), t:performance.now() + ms}; };
  function play(h, name, o = {}){ const svg = svgOf(h); if(!svg || h.dead || off()) return 0; const r = o.rank || rank(name); if(busy(svg) > r) return 0;
    const ms = HR6.play(svg, name, {spaet:o.spaet, ev:k => { if(!o.mute) say(h.spec, k); fx(h, name, k); if(o.ev) o.ev(k); }}); if(ms){ hold(svg, name, ms); svg._hrk.r = r; } return ms; }
  /* ---------- Figur und Zustand ---------- */
  function keyOf(u){ const s = u.spec; if(!s) return '';
    if(s === 'acolyte') return 'acolyte_' + Math.max(0, Math.min(4, corruptStage(u) || 0));
    if(s === 'celestial') return m2Wrath(u) ? 'celestial_wrath' : s;
    if(s === 'barbarian'){ const n = krStage(u) || 0; return n ? 'barbarian_' + n : s; }
    if(s === 'druid'){ const k = u.m2 && u.m2.spirit; return k && HR_ART['druid_b_' + k] && inCombat() ? 'druid_b_' + k : 'druid_b'; }
    return HR_ART[s] ? s : ''; }
  function state(u, svg, now){ if(u.dead || !svg) return; const st = u.status || {};
    if(u.spec === 'templar') HR6.templarThorns(svg, HR6.templarThornStage(st.thorns || 0), {now});
    else if(u.spec === 'gladiator') HR6.gladiatorWrath(svg, HR6.gladiatorWrathStage(st.gcounter || 0), {now});
    else if(u.spec === 'thief') HR6.thiefCoins(svg, coins(u));
    else if(u.spec === 'druid' && u.m2){ const n = Math.min(3, ((u.m2.bond || {})[u.m2.spirit] || 0) + (u.m2.conduit || 0)); if(svg._hrn !== n){ svg._hrn = n; DRU6.runes(svg, n); } } }
  const coins = h => Math.max(0, Math.min(10, Math.floor((+(h && h.gold) || 0) / 50)));   // Thief: eine Muenze je 50 Gold
  const hoff = u => { let n = 0; for(const c of String(u.id || u.spec)) n = (n * 31 + c.charCodeAt(0)) % 97; return (n / 97 * 5).toFixed(2); };   // Phasenversatz: gleiche Helden atmen nicht im Takt
  function art(u, el){ if(!u.hero) return false; const spr = el.querySelector('.sprite'); if(!spr) return false; const old = svgOf(u), prev = el._hrK || '';   // _hrK: buildUnit setzt vorab nur das Klassenbild
    const key = u.dead && prev && old ? prev : keyOf(u); if(!key || !FIG[key]) return false;
    if(prev === key && old){ state(u, old); return true; }
    el._hrK = key; el.dataset.art = key + skinTag(key); const t = document.createElement('div'); t.innerHTML = svgUid(HR_ART[key]); const nu = t.firstElementChild; nu.dataset.hoff = hoff(u);
    [...spr.children].forEach(c => { if(c !== old && c.tagName.toLowerCase() === 'svg') c.remove(); });
    if(!old || !prev || off() || !inCombat() || u.dead || !el.isConnected){ if(old) old.remove(); spr.prepend(nu); if(!prev && u.dead) el._hrEnd = true; state(u, nu, true); return true; }
    /* Formwechsel: das alte Bild liegt deckungsgleich ueber dem neuen */
    spr.insertBefore(nu, old); HR6.stop(old); old.classList.add('hr-old'); const up = u.spec === 'acolyte' || u.spec === 'barbarian' ? +key.slice(-1) > (+prev.slice(-1) || 0) || !/_\d$/.test(prev) : true;
    old.style.cssText += ';position:absolute;left:' + nu.offsetLeft + 'px;pointer-events:none'; state(u, nu, true);
    let ms = 0; try { const a = nu.getBoundingClientRect(), z = a.width / 150 || 1; old.style.left = '0'; old.style.top = '0'; const b = old.getBoundingClientRect(); old.style.left = (a.left - b.left) / z + 'px'; old.style.top = (a.top - b.top) / z + 'px';
      ms = u.spec === 'celestial' ? HR6.celestialSwap(old, nu, key === 'celestial_wrath') : HR6.swap(old, nu, up); } catch(e){ console.warn('hr swap', e); }
    if(!ms){ old.remove(); return true; }
    hold(nu, 'morph', ms); morphSnd(u, nu, key, prev, up); setTimeout(() => old.remove(), ms); return true; }
  function morphSnd(u, nu, key, prev, up){ const c = FIG[key].clips, cl = u.spec === 'celestial' ? c[key === 'celestial_wrath' ? 'morphW' : 'morphL'] : up && c.morphIn || c.morph; (cl && cl.ev || []).forEach(([t, k]) => setTimeout(() => { if(nu.isConnected && !u.dead) say(u.spec, k); }, t * 1000)); }
  /* ---------- Tod ---------- */
  function death(u, el){ const svg = svgOf(u); const was = el.dataset.death || '';
    if(!svg){ if(u.hero){ el.dataset.death = u.dead ? 'ally' : ''; if(u.dead && !was && inCombat() && !off()) try { AUDIO.sfx('rock', {big:1}); } catch(e){} } return false; }
    if(!u.dead){ if(was){ el.dataset.death = ''; HR6.stop(svg); svg._hrk = null; svg.classList.remove('hr-gone'); state(u, svg, true); if(!off()) svg.animate([{opacity:.25}, {opacity:1}], {duration:420, easing:'ease-out'}); } el._hrEnd = false; return true; }
    if(was) return true; el.dataset.death = 'hr6'; el.querySelectorAll('.sprite > .hr-old').forEach(x => x.remove());
    const end = el._hrEnd || off() || !inCombat(), ms = HR6.play(svg, 'death', {end, ev:k => { say(u.spec, k, 1); fx(u, 'death', k); }}); hold(svg, 'death', 1e9); if(end) svg.classList.add('hr-gone'); else setTimeout(() => { if(u.dead) svg.classList.add('hr-gone'); }, ms); return true; }
  /* ---------- Ruhe ---------- */
  function rest(h){ const svg = svgOf(h); if(!svg || busy(svg)) return null; const c = Object.keys(FIG[svg.dataset.hr].clips).filter(k => !/^(death|morph|atk|cast|hurt|act$|out$)/.test(k)); if(!c.length) return null;
    const l = c.length > 1 ? c.filter(k => k !== h._hrLast) : c, k = l[Math.floor(Math.random() * l.length)]; h._hrLast = k; HR6.soft(svg, k, () => { if(svgOf(h) === svg && play(h, k, {rank:1}) && svg._hr && typeof TAKT !== 'undefined') TAKT.lauf(svg._hr.an); }); return null; }
  /* ---------- Angriff, Treffer ---------- */
  function strike(h, area){ if(!h || own.has(h.spec)) return; const n = performance.now(); if(n - (h._hrAtk || 0) < 260) return; if(play(h, area ? 'cast' : 'atk', {mute:1})) h._hrAtk = n; }
  function hurt(h, d){ const n = performance.now(); if(n - (h._hrHurt || 0) < 200) return; if(play(h, d >= h.maxHp * .15 ? 'hurtBig' : 'hurt', {mute:1, spaet:1})) h._hrHurt = n; }
  { const _f = gxAtkFlush; gxAtkFlush = function(q){ const r = _f.apply(this, arguments); try { if(q && q.h && q.h.hero) strike(q.h, q.ts && q.ts.length > 1); } catch(e){} return r; }; }
  { const _d = dealDamage; dealDamage = function(t){ const f = t && t.hero && !t.dead && !off(), hp = f ? t.hp : 0, bl = f ? t.block || 0 : 0, r = _d.apply(this, arguments); try { if(f && !t.dead){ const d = hp - t.hp; if(d > 0) hurt(t, d); else if(bl > (t.block || 0)) hurt(t, 0); } } catch(e){} return r; }; }
  { const _s = summonServant; summonServant = function(h){ const r = _s.apply(this, arguments); try { if(!PREVIEW && h && h.el && h.spec === 'tidecaller') play(h, 'cast', {mute:1}); } catch(e){} return r; }; }   // Diener rufen
  /* ---------- Bilder fuer alle Stellen ---------- */
  /* Augen je Figur [x, y, Groesse] im viewBox der Figur: Echo in Ommathra, Gesichtsausschnitt der kleinen Portraets */
  const EYES = {templar:[[67.6, 29], [82, 28.6]], barbarian:[[57, 41.7], [75.1, 41.7]], gladiator:[[68.1, 43.2], [84.3, 43]], elemental:[[61.8, 51], [75.4, 50.8]], druid:[[56.7, 46.8, 1.3], [75.9, 46.4, 1.3]], celestial:[[61, 40], [76.5, 38.6]], celestial_wrath:[[70, 54.2], [85.2, 55]],
    thief:[[68.4, 52], [86.8, 51.4]], assassin:[[70.4, 50.6], [87.6, 50]], deathbringer:[[76, 49, 1.3], [96, 46.4, 1.3]], deadeye:[[60.6, 49], [80, 48.8]], stormweaver:[[60.4, 48.6], [77.6, 48]], rift:[[60.4, 48.8], [77.8, 48.2]],
    knockout:[[65, 40], [82, 40]], drunkmaster:[[57, 43], [73, 43]], nightfighter:[[64, 37], [81, 37]], acolyte:[[66, 50], [82.6, 49.4]], dreamweaver:[[62, 50.6], [80, 50.2]], tidecaller:[[54.4, 50.6], [75.2, 50.2]],
    melody:[[62, 49.4], [80.2, 48.8]], popidol:[[62, 49.4], [80.2, 48.8]], dissrapper:[[62.4, 45.6], [80, 45.6]],
    chainweaver:[[61.8, 50], [79.2, 48.6]], runebinder:[[63.4, 50], [81, 50]], soulforger:[[59.6, 50.8], [76.6, 50.2]]};
  function face(spec){ const e = EYES[spec]; if(!e) return null; const s = 60, x = (e[0][0] + e[1][0]) / 2, y = (e[0][1] + e[1][1]) / 2; return [x - s / 2, y - s * .52, s, s]; }
  /* Runde Koepfe (Talent-Menue): Gesichtsmitte aus den Augen, FACE nur, wo die Mitte daneben liegt [x, y, Ausschnitt]; Uebersicht: tools/gesichter.py */
  const FACE = {deathbringer:[91, 50, 82]};
  function head(spec){ const f = FACE[spec], e = EYES[spec]; if(!f && !e) return ''; const z = f && f[2] || 76, x = f ? f[0] : (e[0][0] + e[1][0]) / 2, y = f ? f[1] : (e[0][1] + e[1][1]) / 2; return `${(x - z / 2).toFixed(1)} ${(y - z * .52).toFixed(1)} ${z} ${z}`; }
  function install(){ addPoses();
    for(const k in HR_ART){ if(/^spirit_/.test(k)) continue; SPEC_ART[k] = HR_ART[k]; try { SPEC_ART_BASE[k] = HR_ART[k]; } catch(e){} }
    for(const [a, b] of [['acolyte', 'acolyte_0'], ['druid', 'druid_b']]){ SPEC_ART[a] = HR_ART[b]; try { SPEC_ART_BASE[a] = HR_ART[b]; } catch(e){} }
    for(const cls in SPECS){ const l = SPECS[cls] || []; l.forEach(s => { if(HR_ART[s.id] || s.id === 'acolyte' || s.id === 'druid') IDLE[s.id] = rest; }); if(l[0] && SPEC_ART[l[0].id]) SVG[cls] = SPEC_ART[l[0].id]; }
    try { SVG.eldritch = SPEC_ART.acolyte; } catch(e){}
    SP6.KEYS.forEach(k => { const c = 'sp_' + k; CARD_ART[c] = SP6.card(k); SVG['card_' + c] = `<svg width="54" height="54" viewBox="0 0 54 54">${CARD_ART[c]}</svg>`; }); }   // Karten der Tiergeister
  install();
  return {EYES, FACE, head, face, own, install, art, death, play, state, coins, svg:svgOf, busy, rest, strike, hurt, say, POSE};
})();
