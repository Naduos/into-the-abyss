function plGroundCrack(u, dx, k = 1){ if(PREVIEW || FASTFWD) return;   // Bodenriss, der vom Einschlag nach außen aufbricht und golden glüht
  const P = [['M0 0 L-9 2 L-16 -1 L-26 3 L-34 1', 0], ['M0 0 L8 3 L15 0 L24 4 L33 2', 30], ['M-9 2 L-12 7 M15 0 L18 -4 M24 4 L27 8', 120], ['M0 0 L-3 4 L1 7', 60]];
  const e = AX.put(u, `<svg viewBox="-40 -10 80 20" width="${96 * k}" height="${24 * k}" style="overflow:visible">${P.map(([d]) => `<path d="${d}" stroke="#14100c" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="gc" d="${d}" stroke="#ffd76a" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 2px #ffb03a)"/>`).join('')}</svg>`, {at:'feet', dx, z:3});
  e.style.transform = 'translate(-50%,-50%) scaleY(.75)';
  e.querySelectorAll('path').forEach((p, i) => { const L = p.getTotalLength(), dl = P[i >> 1][1]; p.style.strokeDasharray = L; p.animate([{strokeDashoffset:L}, {strokeDashoffset:L, offset:dl / 520}, {strokeDashoffset:0}], {duration:520, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'}); });
  e.querySelectorAll('.gc').forEach(p => p.animate([{opacity:1}, {opacity:1, offset:.35}, {opacity:.55, offset:.7}, {opacity:0}], {duration:1700, fill:'forwards'}));
  e.animate([{opacity:1}, {opacity:1, offset:.7}, {opacity:0}], {duration:2200, fill:'forwards'}); setTimeout(() => e.remove(), 2300); }
function plPulse(u, cls, ms){ if(PREVIEW || FASTFWD || !u || !u.el) return; const el = u.el; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el['_t' + cls]); el['_t' + cls] = setTimeout(() => el.classList.remove(cls), ms); }
function plThornHitFx(h){ if(h.spec === 'templar' && h.status && h.status.thorns) plPulse(h, 'pl-thhit', 450); }
function plRuneFx(u){ if(u && u.hero && u.spec === 'templar') plPulse(u, 'pl-runeon', 900); }
function plThornFx(h, e){ if(PREVIEW || FASTFWD || !h || !e || !h.el || !e.el || h.spec !== 'templar') return;   // gespeicherte Energie fliegt als goldene Splitter zum Angreifer
  const a = AX.mid(h), b = AX.mid(e), n = Math.min(9, 3 + HR6.templarThornStage(h.status.thorns || 0) * 2), L = document.createElement('div'); L.className = 'pl-shards'; document.body.appendChild(L);
  for(let i = 0; i < n; i++){ const s = document.createElement('i'); const sx = a.x + 18 + (Math.random() - .5) * 26, sy = a.y + (Math.random() - .5) * 60, tx = b.x + (Math.random() - .5) * 30, ty = b.y + (Math.random() - .5) * 40, ang = Math.atan2(ty - sy, tx - sx);
    s.style.left = sx + 'px'; s.style.top = sy + 'px'; L.appendChild(s);
    s.animate([{transform:`translate(-50%,-50%) rotate(${ang}rad) scale(.3)`, opacity:0}, {transform:`translate(-50%,-50%) rotate(${ang}rad) scale(1)`, opacity:1, offset:.18},
      {transform:`translate(calc(-50% + ${tx - sx}px),calc(-50% + ${ty - sy}px)) rotate(${ang}rad) scale(.8)`, opacity:1, offset:.9}, {transform:`translate(calc(-50% + ${tx - sx}px),calc(-50% + ${ty - sy}px)) rotate(${ang}rad) scale(.2)`, opacity:0}],
      {duration:300, delay:i * 22, easing:'cubic-bezier(.5,0,.7,1)', fill:'both'}); }
  setTimeout(() => { L.remove(); }, 650);
  setTimeout(() => { try { AX.burst(e, '#B99A53', 46, {core:'#fff4c8', n:10}); AX.sparks(e, ['#e8cf8a', '#fff4c8', '#B7B6AA'], 7, {dist:34, sz:4, shape:'shard', dur:360}); } catch(x){} }, 300);
}
const AXS_OATH = `<svg viewBox="-34 -64 68 128" width="64" height="120"><rect x="-4" y="-34" width="8" height="94" rx="3" fill="#3a2c22" stroke="#0e1114" stroke-width="2"/><path d="M-4 -10 h8 M-4 -4 h8 M-4 2 h8" stroke="#6a5240" stroke-width="1.6"/>
  <path d="M-26 -60 H12 L18 -54 V-36 L12 -30 H-26 Q-30 -30 -30 -34 V-56 Q-30 -60 -26 -60Z" fill="#2c333b" stroke="#0e1114" stroke-width="2.4" stroke-linejoin="round"/><path d="M-30 -57 H-22 V-33 H-30Z" fill="#B7B6AA" stroke="#0e1114" stroke-width="1.4"/>
  <path d="M18 -54 L29 -56 L20 -48 L31 -45 L20 -42 L29 -34 L18 -36Z" fill="#B7B6AA" stroke="#0e1114" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M-13 -55 v20 M-9 -45 l4 -4 M0 -55 l3 10 l-3 10" stroke="#ffd76a" stroke-width="2" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 3px #ffd76a)"/>
  <circle cy="62" r="5" fill="#8e8c80" stroke="#0e1114" stroke-width="1.4"/></svg>`;
(function(){
  /* Angriff: langsamer, schwerer Hammerschlag von oben, Einschlag mit goldener Druckwelle */
  ATK_DEFS.templar = { cols:() => ['#B99A53', '#fff0c0'], snd:'hammer', band:() => ({c1:'#6f5a2a', c2:'#e8cf8a', y:'feet', h:26, cls:'rough'}),
    core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay, m = o.n % 2 ? 1 : -1;
      const T = (x, y, r, op, off, ez) => Object.assign({transform:`translate(${x * m}px,${y}px) rotate(${r * m}deg) scale(${s * 1.25})`, opacity:op}, off != null ? {offset:off} : {}, ez ? {easing:ez} : {});
      AX.icon(t, AXS_OATH, [T(-80, -40, -10, 0), T(-74, -66, -28, 1, .22), T(-76, -70, -34, 1, .48, 'cubic-bezier(.75,0,1,.7)'), T(-62, -4, 92, 1, .72), T(-60, -2, 88, 1, .88), T(-60, -2, 88, 0)], 820, {delay:d, z:27});
      const hd = d + 590;
      AX.icon(t, AXS.crack, [{transform:`scaleX(.1) scale(${s})`, opacity:1}, {transform:`scaleX(1) scale(${s})`, opacity:1, offset:.22}, {transform:`scaleX(1) scale(${s})`, opacity:0}], 620, {at:'feet', delay:hd, z:4});
      AX.ring(t, '#e8cf8a', 96 * s, {at:'feet', flat:true, delay:hd, dur:520, s:2.1}); AX.ring(t, '#B99A53', 60 * s, {at:'feet', flat:true, delay:hd + 90, dur:460});
      AX.burst(t, '#B99A53', 62 * s, {delay:hd, dy:-10, core:'#fff4c8'}); AX.flash(t, '#e8cf8a', {delay:hd});
      AX.sparks(t, ['#7a6a56', '#5e5448', '#9a8a70'], 8, {at:'feet', dir:-Math.PI / 2, spread:2.8, dist:44 * s, sz:18, shape:'dust', grow:true, delay:hd, dur:560});
      AX.sparks(t, ['#e8cf8a', '#fff4c8'], 6, {dy:-10, dist:44 * s, sz:4, shape:'shard', grav:24, delay:hd, dur:420});
      AX.knock(t, 0, {y:10 * s, delay:hd, dur:240});
      if(!o.n) setTimeout(() => { try { const st = document.getElementById('stage') || document.body; st.animate([{transform:'translate(0,0)'}, {transform:'translate(0,3px)'}, {transform:'translate(0,-1px)'}, {transform:'translate(0,0)'}], {duration:220, composite:'add'}); } catch(e){} }, hd);
    } };
  try { ATK_FX.templar = axSpec(ATK_DEFS.templar); } catch(e){}
      })();
