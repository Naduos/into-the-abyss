function plGroundCrack(u, dx, k = 1){ if(PREVIEW || FASTFWD) return;   // Bodenriss, der vom Einschlag nach außen aufbricht und golden glüht
  const P = [['M0 0 L-9 2 L-16 -1 L-26 3 L-34 1', 0], ['M0 0 L8 3 L15 0 L24 4 L33 2', 30], ['M-9 2 L-12 7 M15 0 L18 -4 M24 4 L27 8', 120], ['M0 0 L-3 4 L1 7', 60]];
  const e = AX.put(u, `<svg viewBox="-40 -10 80 20" width="${96 * k}" height="${24 * k}" style="overflow:visible">${P.map(([d]) => `<path d="${d}" stroke="#14100c" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="gc" d="${d}" stroke="#ffd76a" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 2px #ffb03a)"/>`).join('')}</svg>`, {at:'feet', dx, z:3});
  e.style.transform = 'translate(-50%,-50%) scaleY(.75)';
  e.querySelectorAll('path').forEach((p, i) => { const L = p.getTotalLength(), dl = P[i >> 1][1]; p.style.strokeDasharray = L; p.animate([{strokeDashoffset:L}, {strokeDashoffset:L, offset:dl / 520}, {strokeDashoffset:0}], {duration:520, easing:'cubic-bezier(.2,.8,.3,1)', fill:'forwards'}); });
  e.querySelectorAll('.gc').forEach(p => p.animate([{opacity:1}, {opacity:1, offset:.35}, {opacity:.55, offset:.7}, {opacity:0}], {duration:1700, fill:'forwards'}));
  e.animate([{opacity:1}, {opacity:1, offset:.7}, {opacity:0}], {duration:2200, fill:'forwards'}); setTimeout(() => e.remove(), 2300); }
function plPulse(u, cls, ms){ if(PREVIEW || FASTFWD || !u || !u.el) return; const el = u.el; if(cls !== 'pl-runeon' && el.classList.contains(cls)){ el.classList.remove(cls); void el.offsetWidth; } el.classList.add(cls); clearTimeout(el['_t' + cls]); el['_t' + cls] = setTimeout(() => el.classList.remove(cls), ms); }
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
