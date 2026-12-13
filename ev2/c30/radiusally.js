/* 13.12. (Nutzer): Radius auf Einzelziel-Verbuendeten-Karten (Heilung, Schadensreduktion, Buffs). Vorher: Small Note+ (Singer, Heilung ueber ax.sgHeal) liess sich nicht sockeln.
   Heilung: weitere Helden mit den wenigsten HP heilen dasselbe (wie bei normalen Heilkarten). Schadensreduktion (Vow of Protection, Divine Shield): weitere Helden (meiste eingehende Treffer zuerst) bekommen sie auch.
   Karten mit Status auf dem Ziel (Shout-Out, Cover, Hired Help, Overflow): radiusSpread kopiert den Status schon, sie waren nur ueber C3_RADIUS_NONE gesperrt.
   Nicht freigegeben (Radius kann dort nichts verteilen): reine Entfernen-Karten (Cleanse), Heal-over-Time, Spotlight/Sonata/Duett, Guardian Oath (Bund mit EINEM Verbuendeten). Regel 13 bleibt. */
const RAD_ALLY_HEAL = new Set(['sghum', 'sggracenote', 'sgsmallnote', 'giftsong']);
const RAD_ALLY_DR = new Set(['vowprotect', 'pdivineshield']);
const RAD_ALLY_BUFF = new Set(['sgshoutout', 'de_overwatch', 'de_guardian', 'sfg_hired', 'c3_overflow']);
const RAD_ALLY_ALL = new Set([...RAD_ALLY_HEAL, ...RAD_ALLY_DR, ...RAD_ALLY_BUFF]);
for(const k of RAD_ALLY_ALL){ try { RADIUS_OK.add(k); C3_RADIUS_NONE.delete(k); } catch(e){} }
{ const _cs = canSocket; canSocket = function(c, g){ const r = _cs.apply(this, arguments);       // Sperrliste C3_RADIUS_NONE wird teils erst spaeter gefuellt (Archer-Karten): hier endgueltig freigeben
    if(r && c && g && !g.rune && g.type === 'radius' && RAD_ALLY_ALL.has(c.key) && /^(Nothing to spread|No effect on this card|This buff only works for you|Class-specific buff)$/.test(r)) return '';
    return r; }; }
let RAD_LAST = null;
{ const _sho = sgHealOut; sgHealOut = function(h, t, n, multi){ const r = _sho.apply(this, arguments); if(!multi && h && t) RAD_LAST = {h, t, n}; return r; }; }
{ const _rs = radiusSpread; radiusSpread = async function(h, s, snap){
    const r = await _rs.apply(this, arguments);
    try {
      const k = snap && snap.key, n = (s && s.extra) || 0; if(!k || !(n > 0) || h.dead) return r;
      if(RAD_ALLY_HEAL.has(k) && RAD_LAST && RAD_LAST.h === h && RAD_LAST.t === snap.u && RAD_LAST.n > 0){
        const amt = RAD_LAST.n; RAD_LAST = null;
        const L = living().filter(x => x !== snap.u).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, n);
        if(L.length){ await sleep(120); for(const x of L){ if(!x.dead) sgHealOut(h, x, amt, true); } }
      }
      if(RAD_ALLY_DR.has(k)){
        const u = snap.u, p = u && u.m2dr && u.m2dr.until >= (S.round || 1) ? u.m2dr.pct : 0;
        if(p > 0){ await sleep(120); for(const x of radiusHeroes(u, n)){ if(!x.dead) plDr(x, p); } }
      }
    } catch(e){ console.error('radius ally', e); }
    return r; }; }
{ const _cd = cardDesc; cardDesc = function(c){
    let h = _cd.apply(this, arguments);
    try {
      if(c && c.gems && c.gems.some(g => g.type === 'radius' && !g.rune) && RAD_ALLY_ALL.has(c.key) && !/Also heals \d+ more/.test(h)){
        const GEN = /<b class="up">\d+ more heroe?s? also gets? its <span class="kwy">Block<\/span> and buffs\.<\/b>/, n = stats(c).extra || 0;
        if(!RAD_ALLY_BUFF.has(c.key)) h = h.replace(GEN, '');                    // Heilung/Schadensreduktion: kein "Block and buffs"
        if(n > 0 && !/more heroe?s? also get/.test(h)){
          const line = RAD_ALLY_HEAL.has(c.key) ? `<b class="up">Also heals ${n} more hero${n > 1 ? 'es' : ''}</b> (lowest HP).` : `<b class="up">${n} more hero${n > 1 ? 'es' : ''} also get${n > 1 ? '' : 's'} this.</b>`;
          h = /<span class="tgt">/.test(h) ? h.replace(/<span class="tgt">/, ' ' + line + '<span class="tgt">') : h + ' ' + line;
        }
      }
    } catch(e){}
    return h; }; }
