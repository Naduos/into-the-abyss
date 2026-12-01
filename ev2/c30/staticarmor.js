/* ---------- Elemental Mage: Static Armor profitiert von Blitz-Boni (Arcane Circuit, Voltage Surge, Prismatic Ward) ---------- */
/* Boni der naechsten Lightning-Karte werden beim Ausspielen von Static Armor (el:'light') verbraucht und auf Min/Max aufgeschlagen:
   (Min + Bonus) und (Max + Bonus), danach x(1+Prozent). Storm Engine, Infinite Circuit, Avatar, Resonance geben nur Treffer, nicht Schaden. */
{ const _pre = m2Pre; m2Pre = function(h, c, s, d, target, recipient){
    const M = h && h.m2, pn0 = M ? (M.prismN || 0) : 0, p0 = M ? (M.prism || 0) : 0;
    const MX = _pre.apply(this, arguments);
    try {
      const ax = s && s.ax;
      if(MX && M && h.spec === 'elemental' && ax && ax.armShMax && d.el === 'light'){
        const names = [];
        if(pn0 > 0 && p0 > 0) names.push('Prismatic Ward');
        if(M.lq && M.lq.length){
          let used = false;
          for(const q of M.lq){ if(q.min || q.max || q.pct){ MX.lnMin += q.min || 0; MX.lnMax += q.max || 0; MX.lnPct += q.pct || 0; q.cnt--; used = true;
              if(q.min || q.max) names.push('Arcane Circuit'); if(q.pct) names.push('Voltage Surge'); } }
          if(used) M.lq = M.lq.filter(q => q.cnt > 0);
        }
        MX.saB = {min:MX.lnMin, max:Math.max(MX.lnMin, MX.lnMax), pct:MX.lnPct, names:[...new Set(names)]};
      }
    } catch(e){}
    return MX; }; }
{ const _post = m2Post; m2Post = async function(h, c, s, d, MX, target, recipient){
    const ax = s.ax, B = MX && MX.saB;
    if(!(B && ax && ax.armShMax && recipient) || !(B.min || B.max || B.pct)) return _post.apply(this, arguments);
    const f = 1 + B.pct / 100, lo = ax.armShMin || 1, hi = ax.armShMax;
    const nlo = Math.max(1, Math.round((lo + B.min) * f)), nhi = Math.max(nlo, Math.round((hi + B.max) * f));
    const had = recipient.status.armShock || 0;
    if(!had){ recipient.m2shBonMin = 0; recipient.m2shBonMax = 0; recipient.m2shNames = []; }
    s.ax = {...ax, armShMin:nlo, armShMax:nhi}; let r;
    try { r = await _post.apply(this, arguments); } finally { s.ax = ax; }
    const reps = Math.max(1, s.repeats || 1);
    recipient.m2shBonMin = (recipient.m2shBonMin || 0) + (nlo - lo) * reps; recipient.m2shBonMax = (recipient.m2shBonMax || 0) + (nhi - hi) * reps;
    recipient.m2shNames = [...new Set([...(recipient.m2shNames || []), ...B.names])]; recipient.m2shBy = h.id;
    if(!PREVIEW){ histNote(`Static Armor: +${nhi - hi} max from ${B.names.join(', ') || 'Lightning bonus'}`); updateUnit(recipient); }
    return r; }; }
/* Ausloesen: Schaden zaehlt fuer den Elemental Mage, Aufschluesselung nennt den Bonus */
function saRetaliate(h, e){
  const st = h.status, lo = h.m2shMin || 1, hi = st.armShock, roll = rand(lo, Math.max(lo, hi)), bon = h.m2shBonMax || 0;
  const by = (h.m2shBy != null && heroList().find(x => x.id === h.m2shBy)) || (h.spec === 'elemental' ? h : null);
  delete st.armShock; const nm = h.m2shNames || [];
  const pa = S.actor; if(by) S.actor = by;
  try { DMG_BD = [[bon > 0 && nm.length ? `Static Armor (+${nm.join(', ')})` : 'Static Armor', roll]]; dealDamage(e, roll); } finally { DMG_BD = null; S.actor = pa; }
  h.m2shBonMin = 0; h.m2shBonMax = 0; h.m2shNames = []; updateUnit(h);
}
STATUS.armShock.tip = (n, u) => { const bn = (u && u.m2shBonMax) || 0, bl = (u && u.m2shBonMin) || 0, lo = (u && u.m2shMin) || 1, nm = (u && u.m2shNames) || [];
  const rng = (a, b) => a >= b ? `${b}` : `${a}–${b}`;
  return `Static Armor: the next enemy that hits this hero takes ${rng(lo, n)} Lightning damage${bn > 0 || bl > 0 ? ` (base ${rng(Math.max(1, lo - bl), n - bn)}, +${bn} from ${nm.join(' and ') || 'buffs'})` : ''}. Enemy Vulnerable etc. still apply.`; };
/* Kartentext in der Hand: zeigt die Boni, die beim Ausspielen verbraucht werden (Arcane Circuit, Voltage Surge, Prismatic Ward) */
function saHandBonus(h, lo, hi){
  const M = h && h.m2; let mn = 0, mx = 0, pc = 0;
  if(!M || h.spec !== 'elemental') return {lo, hi};
  if((M.prismN || 0) > 0 && (M.prism || 0) > 0){ mn += M.prism; mx += M.prism; }
  for(const q of (M.lq || [])){ mn += q.min || 0; mx += q.max || 0; pc += q.pct || 0; }
  if(!mn && !mx && !pc) return {lo, hi};
  const f = 1 + pc / 100, nlo = Math.max(1, Math.round((lo + mn) * f));
  return {lo:nlo, hi:Math.max(nlo, Math.round((hi + Math.max(mn, mx)) * f))};
}
if(typeof CARDS !== 'undefined' && CARDS.estaticarmor){ const _t = CARDS.estaticarmor.txt;
  CARDS.estaticarmor.txt = (s, x, b) => { const H = CND_CTX && CND_CTX.live && CND_CTX.h; if(!H) return _t(s, x, b);
    const r = saHandBonus(H, x.armShMin, x.armShMax);
    return [`The next enemy that hits the target takes ${m2range(r.lo, r.hi, b('armShMin'), b('armShMax'))} damage.`]; }; }
