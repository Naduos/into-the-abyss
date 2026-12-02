/* === Knockout Champion: Tod „benommen“ (02.12.) ===
   Vögelchen und Sterne kreisen über dem Kopf, er taumelt, kippt nach hinten und bleibt auf dem Rücken liegen.
   Der Kreis folgt dem Kopf und kreist danach kleiner über dem liegenden Kopf weiter. Hocker/Handtuch entfallen.
   Reine Optik: alles hängt an syncDeath (data-death), Wiederbeleben entfernt Requisiten und Animation. */
DEATH_STYLE.knockout = 'kodaze';
{
  const D = 2.4, N = 60, O = [75, 161.92], HEAD = [75, 48];          // Dauer, Stützstellen, Drehpunkt (50% 92%), Kopfmitte (Figur 62/40 im Requisiten-Raster)
  const FALL0 = .6, FALL1 = .82;                                       // Anteil: Taumeln bis 60 %, Aufprall bei 82 %
  const ease = x => x * x * (3 - 2 * x), lerp = (a, b, k) => a + (b - a) * k, cl = x => Math.max(0, Math.min(1, x));
  const pose = t => {                                                  // t 0..1 → {tx, ty, r, s, f}
    if(t < FALL0){
      const a = t / FALL0, amp = 10 * Math.sin(Math.PI * Math.min(1, a * 1.4));          // anschwellen, dann leicht abklingend
      const r = -4 * Math.max(0, 1 - a * 6) + amp * Math.sin(a * Math.PI * 4.2) - 3 * ease(cl((a - .85) / .15));
      return {tx:4 * Math.sin(a * Math.PI * 4.2 + .6), ty:2 * Math.abs(Math.sin(a * Math.PI * 4.2)), r, s:1, f:0};
    }
    if(t < FALL1){
      const k = (t - FALL0) / (FALL1 - FALL0), e = k * k * (1.6 - .6 * k);             // beschleunigt nach hinten
      const r0 = pose(FALL0 - 1e-6).r;
      return {tx:lerp(0, 46, e), ty:lerp(0, -22, e) - 10 * Math.sin(Math.PI * e), r:lerp(r0, -97, e), s:lerp(1, .8, e), f:e};
    }
    const k = (t - FALL1) / (1 - FALL1), b1 = Math.sin(Math.PI * cl(k / .45)), b2 = Math.sin(Math.PI * cl((k - .45) / .35));   // Aufprall: kleiner Rückprall, dann liegen
    const r = k < .45 ? -97 + 11 * b1 : lerp(-90, -93, b2 * (1 - cl((k - .45) / .35))) ;
    return {tx:46, ty:-22 - 4 * b1 - 1.2 * b2, r: k < .45 ? lerp(-97, -90, cl(k / .45)) + 4 * b1 : r, s:.8, f:1};
  };
  const at = pose;
  const headOf = p => { const a = p.r * Math.PI / 180, dx = (HEAD[0] - O[0]) * p.s, dy = (HEAD[1] - O[1]) * p.s;
    return [O[0] + p.tx + dx * Math.cos(a) - dy * Math.sin(a), O[1] + p.ty + dx * Math.sin(a) + dy * Math.cos(a)]; };
  const RING = [HEAD[0], HEAD[1] - 30];                                // Kreismitte über dem stehenden Kopf
  let kb = '', kr = '', ks = '';
  for(let i = 0; i <= N; i++){
    const t = i / N, p = at(t), h = headOf(p), up = lerp(30, 28, p.f), rs = lerp(1, .78, p.f);
    const pc = (t * 100).toFixed(2) + '%';
    const gray = cl((t - FALL0 - .05) / .2);
    kb += `${pc}{transform:translate(${p.tx.toFixed(2)}px,${p.ty.toFixed(2)}px) rotate(${p.r.toFixed(2)}deg) scale(${p.s.toFixed(3)});filter:grayscale(${(gray * .55).toFixed(2)}) brightness(${(1 - gray * .22).toFixed(2)})}`;
    kr += `${pc}{transform:translate(${(h[0] - RING[0]).toFixed(2)}px,${(h[1] - up - RING[1]).toFixed(2)}px) scale(${rs.toFixed(3)})}`;
  }
  const appear = `@keyframes kdRingIn{0%{opacity:0}8%{opacity:1}100%{opacity:1}}`;
  /* Kreisende Figuren: 3 Sterne, 2 Vögelchen; vorne größer/heller, hinten kleiner */
  const star = (c, c2) => `<path d="M0 -6.2 L1.8 -2 L6.2 -1.6 L2.9 1.4 L3.8 5.8 L0 3.5 L-3.8 5.8 L-2.9 1.4 L-6.2 -1.6 L-1.8 -2Z" fill="${c}" stroke="#3a2006" stroke-width="1.5" stroke-linejoin="round"/><path d="M-1.4 -2.6 L0 -4.8" stroke="${c2}" stroke-width="1.2" stroke-linecap="round"/><circle cx="-2" cy="-.6" r=".9" fill="#fff" opacity=".9"/>`;
  const bird = (c, c2, dk) => `<g><ellipse cx="0" cy="0" rx="5.4" ry="4.2" fill="${c}" stroke="${dk}" stroke-width="1.4"/><circle cx="4.2" cy="-2.6" r="3.1" fill="${c}" stroke="${dk}" stroke-width="1.4"/><path d="M6.8 -2.9 L9.6 -2 L6.8 -1.2Z" fill="#ffb02a" stroke="#6a3a06" stroke-width=".8" stroke-linejoin="round"/><path d="M4.6 -3.6 l1.2 1.2 M5.8 -3.6 l-1.2 1.2" stroke="${dk}" stroke-width=".8" stroke-linecap="round"/><path d="M-5 -.6 L-8.4 -2.4 L-7.6 .8Z" fill="${c2}" stroke="${dk}" stroke-width="1" stroke-linejoin="round"/>`
    + `<path d="M-1.6 -1 Q-1 -6.4 2.4 -5.6 Q1.8 -2.4 -1.6 -1Z" fill="${c2}" stroke="${dk}" stroke-width="1" stroke-linejoin="round"><animateTransform attributeName="transform" type="scale" values="1 1;1 -.7;1 1" dur=".22s" repeatCount="indefinite"/></path><path d="M-2.4 -2 Q-2 -3 -1 -3.2" stroke="#fff" stroke-width=".8" fill="none" opacity=".7"/></g>`;
  const ITEMS = [star('#ffe14a', '#fff8c0'), bird('#8ad4ff', '#4aa8e8', '#0e2a4a'), star('#ffb43a', '#ffe8a0'), bird('#ffd84a', '#f0a81a', '#4a3006'), star('#fff0a0', '#ffffff')];
  const RX = 24, RY = 6.5, P = 1.15, M = 16, SZ = 1.35;
  const orbit = ITEMS.map((html, i) => {
    let tv = '', sv = '', ov = '';
    for(let j = 0; j <= M; j++){
      const a = (j / M + i / ITEMS.length) * Math.PI * 2, x = Math.cos(a) * RX, y = Math.sin(a) * RY, front = (Math.sin(a) + 1) / 2;
      const dir = -Math.sin(a) >= 0 ? 1 : -1;                          // Laufrichtung (Vögel schauen nach vorn)
      tv += `${x.toFixed(1)} ${(y).toFixed(1)}${j < M ? ';' : ''}`;
      sv += `${(dir * (.72 + .28 * front)).toFixed(2)} ${(.72 + .28 * front).toFixed(2)}${j < M ? ';' : ''}`;
      ov += `${(.6 + .4 * front).toFixed(2)}${j < M ? ';' : ''}`;
    }
    const isBird = i % 2 === 1;
    return `<g><g><g transform="scale(${SZ})">${html}</g><animateTransform attributeName="transform" type="scale" values="${isBird ? sv : sv.replace(/-/g, '')}" dur="${P}s" calcMode="discrete" repeatCount="indefinite"/></g>`
      + `<animateTransform attributeName="transform" type="translate" values="${tv}" dur="${P}s" repeatCount="indefinite"/><animate attributeName="opacity" values="${ov}" dur="${P}s" repeatCount="indefinite"/></g>`;
  }).join('');
  /* Bahn als dünner Glanzring, Aufprall-Staub, Bodenschatten (liegend) */
  const trail = `<ellipse cx="0" cy="0" rx="${RX}" ry="${RY}" fill="none" stroke="#fff6c0" stroke-width="1.2" stroke-dasharray="3 5" opacity=".45"><animate attributeName="stroke-dashoffset" values="0;-16" dur=".6s" repeatCount="indefinite"/></ellipse>`;
  const tHit = (D * FALL1).toFixed(2);
  const dust = [[-34, 0, 7], [-14, 1, 6], [8, 0, 8], [28, 1, 6], [44, 0, 5]].map(([dx, k, r]) => `<circle cx="${78 + dx}" cy="163" r="${r}" fill="#b8a888" stroke="#5a4a32" stroke-width="1.2" opacity="0"><animate attributeName="opacity" values="0;.75;0" dur=".7s" begin="${tHit}s" fill="freeze"/><animate attributeName="cy" values="163;${155 - k * 4}" dur=".7s" begin="${tHit}s" fill="freeze"/><animate attributeName="r" values="${r * .5};${r * 1.3}" dur=".7s" begin="${tHit}s" fill="freeze"/></circle>`).join('');
  const lines = [[18, 150, -1], [138, 150, 1]].map(([x, y, s]) => `<path d="M${x} ${y} l${s * 7} -6 M${x - s * 2} ${y + 8} l${s * 9} -1" stroke="#fff3b0" stroke-width="2" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;1;0" dur=".35s" begin="${tHit}s" fill="freeze"/></path>`).join('');
  DEATH_PROPS.kodaze = {
    b:`<ellipse cx="75" cy="166" rx="42" ry="6" fill="#000" opacity=".38"><animate attributeName="rx" values="42;42;58" keyTimes="0;.6;1" dur="${tHit}s" fill="freeze"/><animate attributeName="cx" values="75;75;80" keyTimes="0;.6;1" dur="${tHit}s" fill="freeze"/></ellipse>`,
    f:`${dust}${lines}<g class="kd-ring" transform="translate(${RING[0]} ${RING[1]})"><g>${trail}${orbit}</g></g>`};
  const css = `@keyframes kdBody{${kb}}@keyframes kdRing{${kr}}${appear}
#playerSide .unit.player.dead[data-death="kodaze"] .sprite>svg{transform-origin:50% 92%;animation:kdBody ${D}s linear forwards}
#playerSide .unit.player.dead[data-death="kodaze"] .sprite>svg>ellipse:first-child{opacity:0}
#playerSide .unit.player.dead[data-death="kodaze"] .deathprop{animation:none}
#playerSide .unit.player.dead[data-death="kodaze"] .deathprop.dp-b{z-index:-1}
#playerSide .unit.player.dead[data-death="kodaze"] .deathprop.dp-f{z-index:2}
#playerSide .unit.player.dead[data-death="kodaze"] .kd-ring>g{transform-box:view-box;transform-origin:0 0;animation:kdRing ${D}s linear forwards,kdRingIn .5s ease-out both}`;
  const st = document.createElement('style'); st.id = 'kodazeCss'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
}
/* Figur anhalten (keine Box-Schläge im Liegen), beim Wiederbeleben weiterlaufen lassen */
{ const _kdSD = syncDeath;
  syncDeath = function(u, el){
    const prev = el.dataset.death || '';
    _kdSD(u, el);
    const st = el.dataset.death || ''; if(prev === st) return;
    const svg = el.querySelector('.sprite > svg'); if(!svg) return;
    if(st === 'kodaze'){ try { svg.pauseAnimations(); svg.setCurrentTime(0); } catch(e){} }
    else if(prev === 'kodaze'){ try { svg.unpauseAnimations(); } catch(e){} }
  };
}
