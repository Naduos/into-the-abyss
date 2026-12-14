/* === Balance 14.12. Nachtrag (Nutzer-Antworten): Step Into the Light, Warm-Up, Arcane Focus, Eldritch Restraint, Everyone Has a Price, Anchor of Will === */
(() => {
  const C = CARDS;
  // Step Into the Light / Warm-Up: kein Encore-Edelstein (Cheer-Gewinn >= Encore-Kosten, Endlosschleife); Foil: 3 statt 2 Cheer pro Held
  try { FOIL_FIELDS.ax.push('sgCheerSpot'); } catch(e){ console.error('bal1214_d: FOIL_FIELDS', e); }
  const NOENC = new Set(['sgstepinto', 'sgwarmup']);
  const _cs = canSocket;
  canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    try { if(!r && c && g && !g.rune && g.type === 'encoregem' && NOENC.has(c.key)) return 'Would loop forever'; } catch(e){}
    return r; };
  // Arcane Focus: +6 (Upgrade +8)
  if(C.arcanefocus){ C.arcanefocus.ax = {...C.arcanefocus.ax, focus:6}; C.arcanefocus.upText = '+8'; }
  // Eldritch Restraint: 4 Might (Upgrade +1 wie bisher)
  if(C.eldritchrestraint){ const d = C.eldritchrestraint; d.buff = {...d.buff, n:4}; d.buffText = d.buffText.replace('gain 3 ', 'gain 4 '); }
})();

/* Everyone Has a Price: gegen ein CC-immunes Ziel nicht spielbar (kein Gold, kein Exhaust). Gleicher Zustand auf allen Clients (ccImmune/mindCD stehen im Gegnerzustand). */
{
  const imm = e => !!(e && !e.hero && !e.dead && (e.ccImmune || e.mindCD));
  const _need = C3H.sfprice.need;
  C3H.sfprice.need = (h, s) => {
    const g = _need(h, s); if(g) return g;
    const L = (S.enemies || []).filter(e => !e.dead && !e.objOnly);
    return L.length && L.every(imm) ? 'Target is CC immune' : ''; };
  const _ex = execute;
  execute = async function(a){
    try { if(a && a.t === 'play'){ const h = S.heroes[a.h], c = h && h.hand.find(x => x.id === a.card);
        if(c && c.key === 'sfg_price'){ const t = a.target ? S.enemies.find(e => e.id === a.target) : null;
          if(imm(t)){ if(!PREVIEW && mine(a.h)) toast('Target is CC immune'); if(!PREVIEW) try { deselect(); } catch(e){} return; } } } } catch(e){ console.error(e); }
    return _ex.apply(this, arguments); };
}

/* Anchor of Will (einmal pro Run): Luecke "Karte kam ins Deck und wurde vor dem naechsten Scan entfernt" schliessen:
   nach jeder Aktion (execute laeuft auf allen Clients) wird das Deck gescannt. S.onceFound liegt in S (Spielstand/Snapshot). */
{
  const once = k => !!(CARDS[k] && CARDS[k].oncePerRun);
  const scan2 = () => { try { if(!S || !S.heroes) return; for(const id in S.heroes) for(const c of (S.heroes[id].deck || [])) if(once(c.key)){ S.onceFound = S.onceFound || {}; S.onceFound[c.key] = 1; } } catch(e){} };
  const _ex = execute;
  execute = async function(a){ scan2(); try { return await _ex.apply(this, arguments); } finally { scan2(); } };
}
