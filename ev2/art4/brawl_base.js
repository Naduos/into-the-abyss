/* === Brawler: gemeinsame Zeichen-Helfer (Knockout Champion, Street Fighter at Night; Entwurf Drunk Kung Fu Master) ===
   Stil wie Nightblade/Plaguedoctor: dunkle Kontur, Verläufe, dezente Glanzlinien. Gleiche Größe/Blickrichtung (frontal, viewBox -13 -8 150 176, Boden y 157). */
const B4 = (() => {
  const OL = '#0c0608', SO = '#3e1c0c', SK = '#dda27a', SKD = '#b97a52', SKH = '#f6d2ae';
  const f1 = v => (+v).toFixed(1);
  /* Gliedmaße als dicker Strich mit Kontur und schmaler Lichtkante */
  const limb = (d, w, col = SK, ol = SO, hl = '') => `<path d="${d}" stroke="${ol}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${hl ? `<path d="${hl}" stroke="${SKH}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".55"/>` : ''}`;
  /* Schulter ohne Naht: Lage „unter“ (volle Kontur, liegt unter dem Oberkörper → nur die Außen-Silhouette bleibt sichtbar)
     und Lage „über“ (Füllung über dem Oberkörper; Kontur blendet erst ab ~45 % der Strecke Schulter→Ellbogen ein, damit der Arm vor der Brust abgesetzt bleibt) */
  let gid = 0;
  const limb2 = (d, w, col, ol, p0, p1, hl = '') => { const id = 'b4sg' + (gid++);
    const g = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}"><stop offset="0" stop-color="${ol}" stop-opacity="0"/><stop offset=".42" stop-color="${ol}" stop-opacity="0"/><stop offset=".75" stop-color="${ol}" stop-opacity="1"/></linearGradient>`;
    return {under:`<path d="${d}" stroke="${ol}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`,
      over:`${g}<path d="${d}" stroke="url(#${id})" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${hl ? `<path d="${hl}" stroke="${SKH}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".55"/>` : ''}`}; };
  /* 2-Glied-IK: Drehungen (Schulter, Ellbogen) in Grad, damit die Hand T erreicht */
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nrm = a => { while(a > 180) a -= 360; while(a < -180) a += 360; return a; };
  function ik(sh, el, gl, T){
    const L1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]), L2 = Math.hypot(gl[0] - el[0], gl[1] - el[1]);
    let d = Math.hypot(T[0] - sh[0], T[1] - sh[1]); d = Math.max(Math.abs(L1 - L2) + .01, Math.min(L1 + L2 - .01, d));
    const a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), b = ang(sh, T), e0 = ang(sh, el);
    const cand = [b + a, b - a].sort((x, y) => Math.abs(nrm((x - e0) * 180 / Math.PI)) - Math.abs(nrm((y - e0) * 180 / Math.PI)))[0];
    const E = [sh[0] + Math.cos(cand) * L1, sh[1] + Math.sin(cand) * L1];
    const r1 = nrm((cand - e0) * 180 / Math.PI), r2 = nrm((ang(E, T) - ang(el, gl)) * 180 / Math.PI - r1);
    return [r1, r2]; }
  return {OL, SO, SK, SKD, SKH, f1, limb, limb2, ik};
})();
/* alle Elemente mit dieser Klasse (Arm-Lagen „unter“/„über“) gleich animieren */
const b4All = (h, sel, ...a) => { const sv = a3Svg(h); if(sv) sv.querySelectorAll(sel).forEach(e => a3An(e, ...a)); };
