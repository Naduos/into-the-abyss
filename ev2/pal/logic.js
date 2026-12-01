/* Paladin: Dornen-Stufen, Aufleuchten bei Treffern, Splitter beim Zurückschlagen, Runen am Hammer */
function plThornTier(u){ const t = (u && u.status && u.status.thorns) || 0; return t >= 12 ? 3 : t >= 5 ? 2 : t > 0 ? 1 : 0; }
function plGroundCrack(u, dx, k = 1){ if(PREVIEW || FASTFWD) return;   // Bodenriss, der vom Einschlag nach außen aufbricht und golden glüht
  const P = [['M0 0 L-9 2 L-16 -1 L-26 3 L-34 1', 0], ['M0 0 L8 3 L15 0 L24 4 L33 2', 30], ['M-9 2 L-12 7 M15 0 L18 -4 M24 4 L27 8', 120], ['M0 0 L-3 4 L1 7', 60]];
  const e = AX.put(u, `<svg viewBox="-40 -10 80 20" width="${96 * k}" height="${24 * k}" style="overflow:visible">${P.map(([d]) => `<path d="${d}" stroke="#14100c" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="gc" d="${d}" stroke="#ffd76a" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 2px #ffb03a)"/>`).join('')}</svg>`, {at:'feet', dx, z:3});
  e.style.transform = 'translate(-50%,-50%) scaleY(.75)';
  e.querySelectorAll('path').forEach((p, i) => { const L = p.getTotalLength(), dl = P[i >> 1][1]; p.style.strokeDasharray = L; p.animate([{strokeDashoffset:L}, {strokeDashoffset:L, offset:dl / 520}, {strokeDashoffset:0}], {duration:520, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'}); });
  e.querySelectorAll('.gc').forEach(p => p.animate([{opacity:1}, {opacity:1, offset:.35}, {opacity:.55, offset:.7}, {opacity:0}], {duration:1700, fill:'forwards'}));
  e.animate([{opacity:1}, {opacity:1, offset:.7}, {opacity:0}], {duration:2200, fill:'forwards'}); setTimeout(() => e.remove(), 2300); }
function plDeathFx(u){ if(PREVIEW || FASTFWD || !u.el) return;      // Tod: Schild schlägt auf, dann fällt der Körper wuchtig zu Boden
  setTimeout(() => { try { AX.sparks(u, ['#6a5e50', '#4e463c'], 6, {at:'feet', dx:46, dir:-Math.PI / 2, spread:2.4, dist:30, sz:16, shape:'dust', grow:true, dur:600}); } catch(e){} }, 520);
  setTimeout(() => { try { AX.sparks(u, ['#6a5e50', '#4e463c', '#8a7a64'], 12, {at:'feet', dx:40, dir:-Math.PI / 2, spread:3, dist:56, sz:22, shape:'dust', grow:true, dur:800});
    AX.ring(u, '#8a7a64', 120, {at:'feet', dx:40, flat:true, dur:600, s:2}); plGroundCrack(u, 40, 1.3);
    const st = document.getElementById('stage') || document.body; st.animate([{transform:'translate(0,0)'}, {transform:'translate(-3px,5px)'}, {transform:'translate(3px,-2px)'}, {transform:'translate(-1px,1px)'}, {transform:'translate(0,0)'}], {duration:300, composite:'add'}); } catch(e){} }, 900); }
function plThornSync(u, el){ if(!u.hero || u.spec !== 'templar') return; const k = u.dead ? 0 : plThornTier(u); for(let i = 1; i <= 3; i++) el.classList.toggle('pl-th' + i, k >= i); }
function plPulse(u, cls, ms){ if(PREVIEW || FASTFWD || !u || !u.el) return; const el = u.el; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); clearTimeout(el['_t' + cls]); el['_t' + cls] = setTimeout(() => el.classList.remove(cls), ms); }
function plThornHitFx(h){ if(h.spec === 'templar' && h.status && h.status.thorns) plPulse(h, 'pl-thhit', 450); }
function plRuneFx(u){ if(u && u.hero && u.spec === 'templar') plPulse(u, 'pl-runeon', 900); }
function plThornFx(h, e){ if(PREVIEW || FASTFWD || !h || !e || !h.el || !e.el || h.spec !== 'templar') return;   // gespeicherte Energie fliegt als goldene Splitter zum Angreifer
  const a = AX.mid(h), b = AX.mid(e), n = Math.min(9, 3 + plThornTier(h) * 2), L = document.createElement('div'); L.className = 'pl-shards'; document.body.appendChild(L);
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
  /* Ruhe-Moment: hebt den Hammer und setzt ihn schwer auf, goldene Welle läuft durch die Risse */
  IDLE.templar = function(h){
    const sp = AX.sp(h), svg = sp && sp.querySelector('svg'), hm = svg && svg.querySelector('g.pl-hammer'); if(!svg) return null;
    const D = 2400;
    if(hm){ hm.style.transformBox = 'view-box'; hm.style.transformOrigin = '28px 102px';
      const slam = hm.animate([{transform:'translate(0,0) rotate(0deg)'}, {transform:'translate(-3px,-30px) rotate(-10deg)', offset:.55, easing:'ease-in-out'}, {transform:'translate(-3px,-32px) rotate(-12deg)', offset:.85, easing:'cubic-bezier(.75,0,1,.6)'}, {transform:'translate(0,2px) rotate(1deg)'}], {duration:Math.round(D * .66), fill:'forwards'});
      slam.onfinish = () => { hm.animate([{transform:'translate(0,2px) rotate(1deg)'}, {transform:'translate(0,-3px) rotate(0deg)', offset:.35}, {transform:'translate(0,0) rotate(0deg)'}], {duration:300}); slam.cancel(); hm._hit && hm._hit(); }; }
    { const body = svg.querySelector('.pl-body'); if(body){ body.style.transformBox = 'view-box'; body.style.transformOrigin = '70px 160px'; body.animate([{transform:'none'}, {transform:'translateY(-1px)', offset:.6}, {transform:'translateY(-1px)', offset:.9}, {transform:'none'}], {duration:Math.round(D * .66)}); } }
    const vb = svg.viewBox.baseVal, b = AX.box(h), hx = ((28 - vb.x) / vb.width - .5) * b.w + 2;
    const impact = () => { if(h.dead || !h.el || !h.el.isConnected) return; plGroundCrack(h, hx, 1);   // erst wenn der Hammer den Boden berührt
      svg.querySelectorAll('.pl-gold, .plth').forEach(g => g.animate([{filter:'none'}, {filter:'brightness(2.2) drop-shadow(0 0 3px #ffd76a) drop-shadow(0 0 6px #ffb03a)', offset:.15}, {filter:'brightness(1.4) drop-shadow(0 0 2px #ffd76a)', offset:.5}, {filter:'none'}], {duration:900}));
      AX.ring(h, '#e8cf8a', 70, {at:'feet', dx:hx, flat:true, dur:640, s:2.3}); AX.ring(h, '#B99A53', 50, {at:'feet', dx:hx, flat:true, delay:110, dur:600, s:2.1});
      AX.sparks(h, ['#7a6a56', '#5e5448'], 6, {at:'feet', dx:hx, dir:-Math.PI / 2, spread:2.6, dist:24, sz:14, shape:'dust', grow:true, dur:620});
      AX.sparks(h, ['#e8cf8a', '#fff4c8'], 4, {at:'feet', dx:hx, dir:-Math.PI / 2, spread:1.4, dist:30, sz:3, shape:'glint', grav:-8, dur:900}); };
    if(hm) hm._hit = () => setTimeout(impact, 40); else setTimeout(impact, Math.round(D * .66) + 40);
    return null; };
  /* Tod: sinkt hinter dem stehenden Schild auf die Knie, der Hammer fällt, das Gold erlischt */
  DEATH_STYLE.templar = 'bastion';
  DEATH_PROPS.bastion = {b:`<ellipse cx="72" cy="168" rx="56" ry="6" fill="#000" opacity=".38"/>`,
    f:`<g opacity=".9">${[[90, 120, 0], [110, 96, 1.2], [70, 110, 2.1], [124, 130, .6]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#e8cf8a" opacity="0"><animate attributeName="cy" values="${y};${y - 50}" dur="3.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.8;0" dur="3.6s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>`};
})();
