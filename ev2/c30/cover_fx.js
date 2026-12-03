/* ===== Deadeye: Cover-Schuss (Prototyp 03.12., Grafiker) =====
   Noch NICHT in c30.py eingehaengt. Schnittstelle fuer den Umsetzer:
     const r = await COVERFX.fire(deadeye, coveredHero, enemy, {dmg, crit, onHit})
       Aufruf in enemyAction nach den Fallen und VOR retrigger(e.el,'lunge') (Gegner ist dann in Ausholpose "eingefroren").
       dmg   = fertiger Schaden (nach Mark/Crit), nur fuer den Standard-onHit.
       crit  = true -> rot-goldene Fassung, 'CRIT!' wie bei normalen Crits.
       onHit(e) = eigener Schadensaufruf zum Einschlag (synchron). Ohne onHit: dealDamage(e, dmg) (+ killEnemy bei 0 HP).
                  Waehrend onHit ist slashFx stumm (kein Schwert-Schnitt auf einen Pfeiltreffer).
       Rueckgabe {killed:true|false}. killed -> Angriff des Gegners faellt aus (Aufrufer).
       Dauer bei Tempo 1: ~0,55 s (Crit ~0,62 s) bis zum Weiterlaufen, Nachleuchten laeuft im Hintergrund aus.
       PREVIEW/FASTFWD: keine Grafik, nur onHit.
     COVERFX.icon   SVG-Symbol "gruenes Fadenkreuz vor Schild" (kann als SVG.deCoverIcon dienen).
   Klang: eigene WebAudio-Klaenge ueber den SFX-Bus (Klick + Bogensehne), dezent, nichts Hohes. Treffer-Klang kommt aus dealDamage. */
const COVERFX = (() => {
  const O = '#0a0614', NS = 'http://www.w3.org/2000/svg';
  const sp = () => Math.min(4, Math.max(.5, (typeof OPT !== 'undefined' && +OPT.speed) || 1));
  const T = ms => ms / sp();
  const off = () => (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const log = [];                                                      // [name, performance.now(), arg] – fuer Tests/Videoton
  const PAL = {n:{c:'#4dff7a', d:'#139a3e', g:'#b8ffc8', head:'#7dffa0'}, c:{c:'#ffb02e', d:'#d8261a', g:'#fff0b0', head:'#ffd24a'}};

  /* ---------- Symbol: gruenes Fadenkreuz vor Schild ---------- */
  function iconSvg(sz = 54, id = 'cvi'){
    return `<svg width="${sz}" height="${sz}" viewBox="0 0 54 54"><defs>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8aa2c8"/><stop offset=".55" stop-color="#4a5f86"/><stop offset="1" stop-color="#26324e"/></linearGradient>
      <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8ffc8"/><stop offset=".5" stop-color="#4dff7a"/><stop offset="1" stop-color="#139a3e"/></linearGradient></defs>
      <path d="M27 4 L45 10 V25 C45 37 37 45 27 50 C17 45 9 37 9 25 V10Z" fill="url(#${id}s)" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M27 8.5 L41 13.2 V25 C41 34.5 35 41 27 45.3" fill="none" stroke="#c8d8f0" stroke-width="1.2" opacity=".25" stroke-linecap="round"/>
      <path d="M16 12.4 Q20 10.4 24 9.6" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".35"/>
      <g stroke="${O}" stroke-width="6" stroke-linecap="round" fill="none"><circle cx="27" cy="27" r="11"/><path d="M27 11 V18 M27 36 V43 M11 27 H18 M36 27 H43"/></g>
      <g stroke="url(#${id}r)" stroke-width="3" stroke-linecap="round" fill="none"><circle cx="27" cy="27" r="11"/><path d="M27 11 V18 M27 36 V43 M11 27 H18 M36 27 H43"/></g>
      <circle cx="27" cy="27" r="3" fill="#4dff7a" stroke="${O}" stroke-width="1.6"/>
      <path d="M20.5 20.5 A9 9 0 0 1 24 18" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round" opacity=".4"/></svg>`;
  }
  // Zielkreuz am Angreifer (zwei Ringe, vier Klammern, Mittelpunkt)
  const reticle = P => `<svg viewBox="-34 -34 68 68" width="70" height="70"><g fill="none" stroke-linecap="round">
      <circle r="21" stroke="${O}" stroke-width="5.4" opacity=".55"/><circle r="21" stroke="${P.c}" stroke-width="2.6" stroke-dasharray="22 11"/>
      <path d="M0 -31 V-15 M0 15 V31 M-31 0 H-15 M15 0 H31" stroke="${O}" stroke-width="5.4" opacity=".6"/><path d="M0 -31 V-15 M0 15 V31 M-31 0 H-15 M15 0 H31" stroke="${P.c}" stroke-width="2.8"/>
      <path d="M-12 -21 A24 24 0 0 1 4 -24" stroke="${P.g}" stroke-width="1" opacity=".35"/></g><circle r="3.2" fill="${P.g}" stroke="${O}" stroke-width="1.3"/></svg>`;

  /* ---------- Klang ---------- */
  function au(){ try { const A = AUDIO.state; return A && A.ctx && A.g && A.g.sfx && A.ctx.state !== 'closed' ? A : null; } catch(e){ return null; } }
  function nBuf(c){ if(nBuf.b && nBuf.c === c) return nBuf.b; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; nBuf.b = b; nBuf.c = c; return b; }
  function env(c, t, a, peak, dec){ const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); return g; }
  function noise(c, t, len){ const s = c.createBufferSource(); s.buffer = nBuf(c); s.loop = true; s.start(t, Math.random() * .5); s.stop(t + len); return s; }
  function filt(c, type, f, q){ const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q || .7; return x; }
  const SND = {
    lock(c, out, t){                                                   // Zielerfassung: zwei weiche, trockene Klicks (mittlere Lage)
      [0, .055].forEach((d, k) => { const tt = t + d, n = noise(c, tt, .03), x = filt(c, 'bandpass', k ? 1500 : 1150, 2.2), l = filt(c, 'lowpass', 2000), g = env(c, tt, .002, .2, .022);
        n.connect(x); x.connect(l); l.connect(g); g.connect(out);
        const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = k ? 620 : 520; const g2 = env(c, tt, .002, .05, .04); o.connect(g2); g2.connect(out); o.start(tt); o.stop(tt + .07); });
    },
    twang(c, out, t, crit){                                            // Bogensehne: tiefer, kurzer Zupfton + Luftzug des Pfeils
      { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(crit ? 150 : 172, t); o.frequency.exponentialRampToValueAtTime(crit ? 118 : 136, t + .2);
        const l = filt(c, 'lowpass', 900, 1.4), g = env(c, t, .003, .2, .2); o.connect(l); l.connect(g); g.connect(out); o.start(t); o.stop(t + .26); }
      { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(crit ? 300 : 344, t); o.frequency.exponentialRampToValueAtTime(crit ? 240 : 272, t + .12);
        const g = env(c, t, .002, .07, .1); o.connect(g); g.connect(out); o.start(t); o.stop(t + .15); }
      { const n = noise(c, t + .02, .2), x = filt(c, 'bandpass', 800, .8), l = filt(c, 'lowpass', 1700), g = env(c, t + .02, .05, .065, .11);
        x.frequency.setValueAtTime(600, t + .02); x.frequency.exponentialRampToValueAtTime(1300, t + .16); n.connect(x); x.connect(l); l.connect(g); g.connect(out); }
    },
    thunk(c, out, t, crit){                                            // Einschlag: kurzer, tiefer Stoss unter dem Spiel-Trefferklang
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(crit ? 120 : 140, t); o.frequency.exponentialRampToValueAtTime(55, t + .14);
      const g = env(c, t, .003, crit ? .17 : .13, .15); o.connect(g); g.connect(out); o.start(t); o.stop(t + .2);
    }
  };
  function play(name, delayMs, arg){
    log.push([name, performance.now() + (delayMs || 0), arg]);
    if(off()) return; const A = au(); if(!A) return;
    try { const c = A.ctx, out = c.createGain(); out.gain.value = .9; out.connect(A.g.sfx); SND[name](c, out, c.currentTime + .005 + (delayMs || 0) / 1000, arg); } catch(e){}
  }

  /* ---------- Grafik ---------- */
  function spr(u){ return u && u.el && (u.el.querySelector('.sprite') || u.el); }
  function mid(u){ const s = spr(u); if(!s) return null; const r = s.getBoundingClientRect(); return {x:r.left + r.width / 2, y:r.top + r.height * .45, w:r.width, h:r.height}; }
  function layer(ms){ const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'cvfx'); s.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9997;overflow:visible'; document.body.appendChild(s); if(ms) setTimeout(() => s.remove(), ms); return s; }
  function arrowSvg(P){                                                // zeigt nach +x, Spitze bei 0
    return `<path d="M-44 0 H-6" stroke="${P.c}" stroke-width="9" opacity=".35" stroke-linecap="round"/>
      <path d="M-42 0 H-8" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M-42 0 H-8" stroke="#f4fff6" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M2 0 L-12 -6.5 L-9 0 L-12 6.5Z" fill="${P.head}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-2 -.8 L-7 -3.2" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".45"/>
      <path d="M-36 0 L-44 -6 L-47 -5 L-41 0 L-47 5 L-44 6Z" fill="${P.d}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }
  function freeze(e, dir, holdMs){                                     // Ausholen und kurz einfrieren (leicht entsaettigt, feines Zittern), Freigabe beim Einschlag
    const s = spr(e); if(!s) return null;
    const a = s.animate([{transform:'translate(0,0)'}, {transform:`translate(${-9 * dir}px,-2px) rotate(${-3 * dir}deg)`, offset:.18},
      {transform:`translate(${-9.6 * dir}px,-2px) rotate(${-3 * dir}deg)`, offset:.5}, {transform:`translate(${-9 * dir}px,-2px) rotate(${-3 * dir}deg)`, offset:.75},
      {transform:`translate(${-9.6 * dir}px,-2px) rotate(${-3 * dir}deg)`}], {duration:holdMs, fill:'forwards', composite:'add'});
    const f = s.animate([{filter:'none'}, {filter:'saturate(.35) brightness(1.18) contrast(1.05)', offset:.2}, {filter:'saturate(.35) brightness(1.18) contrast(1.05)'}], {duration:holdMs, fill:'forwards'});
    return () => { a.cancel(); f.cancel();
      s.animate([{transform:`translate(${-9 * dir}px,-2px) rotate(${-3 * dir}deg)`, filter:'saturate(.35) brightness(1.6)'}, {transform:`translate(${12 * dir}px,0) rotate(${2 * dir}deg)`, filter:'brightness(1.5)', offset:.3}, {transform:'translate(0,0)', filter:'none'}],
        {duration:T(260), easing:'ease-out', composite:'add'}); };
  }
  function defHit(e, o){ dealDamage(e, o.dmg || 0); if(typeof updateUnit === 'function') updateUnit(e); if(e.hp <= 0 && !e.dead && typeof killEnemy === 'function') killEnemy(e); }

  async function fire(de, cov, e, o = {}){
    const crit = !!o.crit, hitFn = o.onHit || (t => defHit(t, o));
    const doHit = () => { const sf = typeof slashFx === 'function' ? slashFx : null; try { if(sf) slashFx = () => {}; if(crit && !off()) floatText(e, 'CRIT!', 'crit-f'); hitFn(e); } catch(x){ console.error(x); } finally { if(sf) slashFx = sf; } };
    if(!e || e.dead) return {killed:false};
    if(off() || !de || !de.el || !e.el){ doHit(); return {killed:!!e.dead || e.hp <= 0}; }
    const P = crit ? PAL.c : PAL.n, A0 = mid(de), B0 = mid(e);
    if(!A0 || !B0){ doHit(); return {killed:!!e.dead || e.hp <= 0}; }
    const dir = B0.x >= A0.x ? 1 : -1, tLock = 0, tDraw = T(120), tFly = T(crit ? 175 : 165), tShot = T(crit ? 190 : 160), tHit = tShot + tFly;
    const S0 = (AX.sc && AX.sc(e)) || 1;
    // 1) Cover-Symbol am gedeckten Helden blitzt auf, Ring
    if(cov && cov.el){
      AX.icon(cov, iconSvg(46, 'cvf' + (fire.n = (fire.n || 0) + 1)), [{transform:'scale(.2)', opacity:0}, {transform:'scale(1.18)', opacity:1, offset:.28}, {transform:'scale(1)', opacity:1, offset:.6}, {transform:'scale(1.06) translateY(-8px)', opacity:0}], T(560), {cls:'ax-g', c:PAL.n.c, dy:-6, z:28});
      AX.ring(cov, PAL.n.c, 64, {dur:T(380), s:1.7, dy:-6});
      AX.flash(cov, PAL.n.c, {b:1.25, r:7, dur:T(300)});
    }
    // 2) Gegner friert in der Ausholpose ein, Zielkreuz schnappt zu
    const release = freeze(e, dir, tHit + T(60));
    const ret = AX.put(e, reticle(P), {cls:'ax-g', c:P.c, z:27});          // bleibt stehen, bis der Pfeil einschlaegt
    ret.animate([{transform:AXT(`scale(1.9) rotate(${-50 * dir}deg)`), opacity:0}, {transform:AXT('scale(.92) rotate(0deg)'), opacity:1, offset:.75}, {transform:AXT('scale(1) rotate(0deg)'), opacity:1}], {duration:T(190), easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'});
    const retOut = () => { ret.animate([{transform:AXT('scale(1)'), opacity:1}, {transform:AXT('scale(1.45) rotate(10deg)'), opacity:0}], {duration:T(160), fill:'forwards'}); setTimeout(() => ret.remove(), T(200)); };
    setTimeout(() => ret.remove(), T(2500));
    play('lock', tLock);
    // 3) Deadeye spannt (kleiner Rueckzug + Leuchten) und schiesst
    { const s = spr(de); if(s) s.animate([{transform:'translate(0,0)'}, {transform:`translate(${-6 * dir}px,0)`, offset:.55}, {transform:`translate(${3 * dir}px,0)`, offset:.75}, {transform:'translate(0,0)'}], {duration:T(260), delay:tDraw, easing:'ease-out', composite:'add'});
      AX.flash(de, P.c, {b:1.4, r:10, delay:tDraw, dur:T(280)}); }
    play('twang', tShot, crit);
    // 4) Pfeil mit Leuchtspur (Bildschirmebene, Positionen werden kurz vor dem Abschuss neu gemessen)
    await wait(tShot);
    const A = mid(de) || A0, B = mid(e) || B0;
    const ax = A.x + dir * A.w * .28, ay = A.y - A.h * .05, bx = B.x - dir * B.w * .08, by = B.y - B.h * .02, L = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax) * 180 / Math.PI;
    const svg = layer(tFly + T(520)), k = Math.max(.85, Math.min(1.25, S0)) * (crit ? 1.15 : 1);
    const trail = document.createElementNS(NS, 'g'), d = `M${ax.toFixed(1)} ${ay.toFixed(1)} L${bx.toFixed(1)} ${by.toFixed(1)}`;
    trail.innerHTML = `<path d="${d}" stroke="${crit ? PAL.c.d : P.d}" stroke-width="${12 * k}" opacity=".28" stroke-linecap="round"/><path d="${d}" stroke="${P.c}" stroke-width="${4.4 * k}" opacity=".85" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="${1.4 * k}" stroke-linecap="round"/>`;
    svg.appendChild(trail);
    trail.querySelectorAll('path').forEach(p => { p.style.strokeDasharray = `${L} ${L}`; p.animate([{strokeDashoffset:L}, {strokeDashoffset:0}], {duration:tFly, easing:'linear', fill:'forwards'}); });
    trail.animate([{opacity:1}, {opacity:1, offset:.55}, {opacity:0}], {duration:tFly + T(260), fill:'forwards'});
    const tail = trail.querySelectorAll('path');                       // Spur wird von hinten aufgezehrt
    tail.forEach(p => p.animate([{strokeDashoffset:0}, {strokeDashoffset:-L}], {duration:T(240), delay:tFly, easing:'ease-in', fill:'forwards', composite:'add'}));
    const ar = document.createElementNS(NS, 'g'); ar.innerHTML = arrowSvg(P); svg.appendChild(ar);
    const fly = ar.animate([{transform:`translate(${ax}px,${ay}px) rotate(${ang}deg) scale(${k * .8})`, opacity:.6}, {transform:`translate(${ax + (bx - ax) * .15}px,${ay + (by - ay) * .15}px) rotate(${ang}deg) scale(${k})`, opacity:1, offset:.15},
      {transform:`translate(${bx}px,${by}px) rotate(${ang}deg) scale(${k})`, opacity:1}], {duration:tFly, easing:'linear', fill:'forwards'});
    // Muendungsblitz am Bogen
    { const g = document.createElementNS(NS, 'g'); g.innerHTML = `<circle r="${11 * k}" fill="${P.c}" opacity=".45"/><circle r="${4.5 * k}" fill="#fff"/>`; svg.appendChild(g);
      g.animate([{transform:`translate(${ax}px,${ay}px) scale(.4)`, opacity:1}, {transform:`translate(${ax}px,${ay}px) scale(1.5)`, opacity:0}], {duration:T(170), fill:'forwards'}); }
    await Promise.race([fly.finished.catch(() => {}), wait(tFly + T(220))]);   // Einschlag genau mit dem Pfeil (auch wenn ein Bild spaet kommt)
    // 5) Einschlag
    ar.animate([{opacity:1}, {opacity:0}], {duration:T(60), fill:'forwards'});
    if(release) release(); retOut();
    const s = crit ? 1.35 : 1;
    AX.burst(e, P.c, 60 * s, {n:crit ? 10 : 7, r0:12, core:'#fff', dur:T(280)});
    AX.ring(e, P.c, 54 * s, {dur:T(340), s:crit ? 2.1 : 1.7});
    if(crit) AX.ring(e, PAL.c.d, 70, {dur:T(420), s:2.3, delay:T(40)});
    AX.sparks(e, crit ? ['#fff', PAL.c.c, PAL.c.d] : ['#fff', P.g, P.c], crit ? 9 : 6, {dir:dir > 0 ? 0 : Math.PI, spread:1.5, dist:(crit ? 52 : 40), sz:3, shape:'shard', dur:T(300)});
    AX.flash(e, P.c, {b:crit ? 1.9 : 1.6, r:crit ? 14 : 10, dur:T(300)});
    play('thunk', 0, crit);
    doHit();
    await wait(T(crit ? 270 : 230));
    return {killed:!!e.dead || e.hp <= 0};
  }

  return {fire, icon:iconSvg, SND, log, T};
})();
