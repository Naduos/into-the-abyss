/* ---------- Angriff: Doppelhieb mit beiden Dolchen (zwei Klingenspuren im X), Back Attack mit Schattenschritt (löst sich in Rauch auf und schlägt von hinten zu) ---------- */
{ const def = ATK_DEFS.assassin, GL = '#9cb8f0';
  const isBack = h => { const c = h._atkCard || h._gxCard; return h._gxAtkType === 'back' || !!(c && c.atk === 'back'); };
  const XG = `<svg viewBox="-20 -20 40 40" width="40" height="40"><path d="M-14 -14 L14 14 M14 -14 L-14 14" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle r="3" fill="#fff"/></svg>`;
  const SMK = `<i class="nb-smoke"></i>`;
  def.cols = () => ['#a9bde6', '#1c2030'];
  def.band = () => ({c1:'#1c2030', c2:'#c8d6f4', h:30});
  def.core = function(h, t, o){
    const d = o.delay || 0, alt = o.n % 2 ? -1 : 1, back = isBack(h), first = !o.pierce && !(o.area && o.i);
    if(first) try {
      if(back && (o.n || 1) === 1){                                    // Schattenschritt: kurz in Rauch aufgelöst
        const sp = AX.sp(h); if(sp) sp.animate([{opacity:1, filter:'none'}, {opacity:.12, filter:'brightness(.3)', offset:.3}, {opacity:.12, filter:'brightness(.3)', offset:.62}, {opacity:1, filter:'none'}], {duration:560, delay:d});
        for(let i = 0; i < 4; i++) AX.icon(h, SMK, [{transform:`translate(${-14 + i * 10}px,${10 - i * 9}px) scale(.4)`, opacity:0}, {transform:`translate(${-16 + i * 10}px,${4 - i * 9}px) scale(1.1)`, opacity:.9, offset:.3}, {transform:`translate(${-20 + i * 12}px,${-14 - i * 9}px) scale(1.6)`, opacity:0}], 560, {delay:d + i * 30, z:23});
      }
    } catch(e){}
    const hd = d + (back ? 170 : 110);
    if(back) for(let i = 0; i < 3; i++) AX.icon(t, SMK, [{transform:`translate(${46 + i * 4}px,${-14 + i * 12}px) scale(.3)`, opacity:0}, {transform:`translate(${40 + i * 4}px,${-14 + i * 12}px) scale(1)`, opacity:.9, offset:.3}, {transform:`translate(${50 + i * 6}px,${-26 + i * 10}px) scale(1.5)`, opacity:0}], 520, {delay:d + 40 + i * 25, z:23});
    /* zwei Klingenspuren über Kreuz, die zweite 90 ms später */
    const a1 = back ? -140 : 38, a2 = back ? 140 : -38;
    AX.slash(t, '#7f95c8', {ang:alt > 0 ? a1 : a2, flip:alt < 0, len:128, th:7, delay:hd - 60, dur:230, core:'#f4f8ff'});
    AX.slash(t, '#7f95c8', {ang:alt > 0 ? a2 : a1, flip:alt > 0, len:128, th:7, delay:hd + 30, dur:230, core:'#f4f8ff'});
    AX.icon(t, XG, [{transform:'scale(.3) rotate(-20deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.35}, {transform:'scale(1.2) rotate(8deg)', opacity:0}], 340, {delay:hd + 40, z:26, cls:'ax-g', c:GL});
    AX.sparks(t, ['#ffffff', '#c8d8ff', '#7f95c8'], 6, {dist:34, sz:3.4, shape:'glint', delay:hd + 40, dur:420});
    AX.flash(t, GL, {delay:hd + 40, b:1.4}); AX.knock(t, (back ? -6 : 6), {delay:hd}); AX.knock(t, (back ? -4 : 4), {delay:hd + 90}); };
}
