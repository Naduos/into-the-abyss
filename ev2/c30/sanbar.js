/* Sanity-Leiste des Acolyten (26.12., Nutzer): gleiche Bauart wie die Lebensleiste, links das rote Auge von der Stirn.
   Heller Streifen am Ende der Füllung = was der nächste Zug kostet (1 je 10 Corruption). Je weniger Sanity, desto weiter reißt das Auge auf; ab einem Drittel wird die Leiste rot. */
{ const css = document.createElement('style'); css.id = 'sanbarCss'; css.textContent = `
.bars .sanity{left:9px;right:7px;top:24px;height:13px;overflow:visible;background:#1a0f26;border:2px solid #0c0712;border-radius:4px 6px 6px 4px;box-sizing:border-box}
.bars .sanity .sb-in{position:absolute;inset:0 0 0 8px;overflow:hidden;border-radius:2px 4px 4px 2px}
.bars .sanity .sanfill{background:linear-gradient(#a066dc,#6a35a8 55%,#542a8a);border-right:1.5px solid #0c0712;box-sizing:border-box}
.bars .sanity.sb-voll .sanfill{border-right:0}
.bars .sanity .sb-loss{position:absolute;top:0;bottom:0;background:#e2b8ff;opacity:.55;transition:left .3s,width .3s}
.bars .sanity .sb-t{position:absolute;top:0;bottom:0;width:1.5px;background:#0c0712;opacity:.45}
.bars .sanity span{inset:0 0 0 8px;font:800 8.5px/1 Nunito,Inter,sans-serif;letter-spacing:.2px;text-shadow:0 1px 1px #000,0 0 2px #000,0 0 2px #000;z-index:2}
.bars .sanity .sb-eye{position:absolute;left:-9px;top:50%;width:19px;height:19px;margin-top:-9.5px;z-index:3;overflow:visible}
.bars .sanity.sb-low .sanfill{background:linear-gradient(#e0557c,#a02a55 55%,#7c1f48)}
.bars .sanity.sb-low .sb-loss{background:#ffc4d4}`; document.head.appendChild(css); }
const SB_LID = [5.2, 3.9, 2.9];   // Lidöffnung: fast leer, unter der Hälfte, ruhig
const sbEye = st => { const h = SB_LID[st], O = '#0c0712', lid = `M4.200 12Q12 ${12 - h * 2} 19.800 12Q12 ${12 + h * 2} 4.200 12Z`;
  const ad = st === 0 ? '<path d="M5.600 11.600L8.600 11.100M6 13.200L8.800 12.900M18.400 11.600L15.400 11.100M18 13.200L15.200 12.900" stroke="#d8283c" stroke-width=".8" stroke-linecap="round"/>' : '';
  return `<circle cx="12" cy="12" r="10.800" fill="#3a1d56" stroke="${O}" stroke-width="2"/><circle cx="12" cy="12" r="8.900" fill="none" stroke="#c9963e" stroke-width="1.100"/><path d="M6.400 6.300Q9 3.900 12.200 3.700" fill="none" stroke="#f0cf86" stroke-width=".9" stroke-linecap="round" opacity=".6"/>
    <path d="${lid}" fill="${st === 0 ? '#ffe6e2' : '#f2dcc8'}" stroke="${O}" stroke-width="1.500" stroke-linejoin="round"/>${ad}<circle cx="12" cy="12" r="${st === 0 ? 2.9 : 2.7}" fill="#d8283c" stroke="${O}" stroke-width=".9"/><ellipse cx="12" cy="12" rx="${st === 0 ? .7 : 1}" ry="${st === 0 ? 2 : 1.500}" fill="${O}"/>
    <path d="M7 ${8.600 - (h - 2.9) * .9}L6 ${7 - (h - 2.9) * .9}M12 ${7.400 - (h - 2.9)}V${5.700 - (h - 2.9)}M17 ${8.600 - (h - 2.9) * .9}L18 ${7 - (h - 2.9) * .9}" stroke="#d8283c" stroke-width="1.200" stroke-linecap="round"/>`; };
window.sanBar = function(sb, v, loss){
  if(!sb) return; const M = SANITY_MAX;
  if(!sb._sb){ sb._sb = {}; const f = sb.querySelector('.sanfill'), i = document.createElement('div'); i.className = 'sb-in'; f.before(i); i.appendChild(f); i.insertAdjacentHTML('beforeend', '<div class="sb-loss"></div><div class="sb-t" style="left:33.300%"></div><div class="sb-t" style="left:66.600%"></div>');
    const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', '0 0 24 24'); e.setAttribute('class', 'sb-eye'); sb.appendChild(e); }
  const st = v * 3 <= M ? 0 : v * 2 <= M ? 1 : 2, k = v + '|' + loss; if(sb._sb.k === k) return; sb._sb.k = k;
  const l = Math.min(v, Math.max(0, loss)), q = sb.querySelector('.sb-loss'); q.style.left = (v - l) / M * 100 + '%'; q.style.width = l / M * 100 + '%';
  sb.querySelector('.sanfill').style.width = v / M * 100 + '%'; sb.querySelector('span').textContent = v + '/' + M;
  sb.classList.toggle('sb-low', st === 0); sb.classList.toggle('sb-voll', v >= M);
  if(sb._sb.st !== st){ sb._sb.st = st; sb.querySelector('.sb-eye').innerHTML = sbEye(st); }
};
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); try { if(u && u.hero && u.spec === 'acolyte' && u.el){ const sb = u.el.querySelector('.bars .sanity'); if(sb){ if(sb._sb) sb._sb.k = null; sanBar(sb, u.sanity ?? SANITY_MAX, Math.floor((u.corruption || 0) / 10)); } } } catch(e){} return r; }; }
