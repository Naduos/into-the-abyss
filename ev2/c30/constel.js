/* ---------- Starlight Constellation: Zaehler "x/N" im Statussymbol ---------- */
/* Zaehlt HoT-Ticks seit dem Ausspielen (m2tick - m2cbase); jeder N-te Tick heilt status.constel mehr (8 pro Ausspielen, stapelt). */
function constelCount(u){ const N = u.m2constel || 0; return N ? Math.max(0, (u.m2tick || 0) - (u.m2cbase || 0)) % N : 0; }
STATUS.constel = {icon:'constelIcon', show:(n, u) => u && u.m2constel ? constelCount(u) + '/' + u.m2constel : n,
  tip:(n, u) => { const N = u && u.m2constel || 3, c = u ? constelCount(u) : 0;
    return `Starlight Constellation: every ${N === 2 ? '2nd' : N + 'rd'} heal-over-time tick heals ${n} more. ${c} of ${N} ticks counted.${c + 1 >= N ? ' The next HoT tick is empowered.' : ''}`; }};
