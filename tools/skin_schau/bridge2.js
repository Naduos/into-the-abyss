/* Skin-Schau: der gewaehlte Skin vertritt im Spiel die Figur seiner Subklasse (gleicher Name, andere Zeichnung). So laufen alle Karten, Treffer und Tode ohne Sonderfall.
   Formen: <spec>_s2 ersetzt <spec>, <spec>_s2_wrath ersetzt <spec>_wrath usw. */
{
const FIG = HR6.FIG, ALT = {}, SATZ = {}, tell = m => parent.postMessage({kv:1, ...m}, '*'), ruh = ms => new Promise(r => setTimeout(r, ms)); let an = {};
const neu = (k, f) => { const g = {...f, key:k}; if(g._hs){ g.solve = g._hs; delete g._hs; }   // die Angriffshaltung des Originals abnehmen: unten kommt die des getragenen Satzes dran, genau einmal
  for(const q of ['_hd', '_fc', '_bk', '_hq', 'html']) delete g[q]; HR_ART[k] = HR6.reg(g);
  const S = typeof HATK === 'object' && HATK.SPEC[Object.keys(HATK.SPEC).find(s => k === s || k.startsWith(s + '_'))], n = HR6.FIG[k]; if(S && S.solve && !n._hs){ n._hs = n.solve; n.solve = c => { const T = n._hs(c); S.solve(T, c); return T; }; } };   // eigene Haltung der Angriffe (HATK.reg) gilt auch fuer den Skin
function wear(spec, skin){ if((an[spec] || '') === skin) return false; an[spec] = skin; const base = Object.keys(FIG).filter(k => (k === spec || k.startsWith(spec + '_')) && !/_s\d/.test(k));
  if(typeof HATK === 'object' && HATK.SPEC[spec]){ const a = (FIG[skin] || {}).atk, o = SATZ[spec] ??= HATK.SPEC[spec]; HATK.SPEC[spec] = a ? a(o) : o; }   // Skin mit eigener Waffe (Gewehr statt Bogen) bringt seinen Angriffssatz mit
  { const z = (FIG[skin] || {}).zusatz || {}; for(const g of (typeof HATK === 'object' && (HATK.SPEC[spec] || {}).gear) || []){ g.alt ??= g[1]; g[1] = (z[g[0]] || []).reduce((s, [a, b]) => s.split(a).join(b), g.alt); } }   // Teile, die der Angriff eigens zeichnet (Hand an der Sehne), in den Farben des Skins
  for(const k of base){ ALT[k] ??= FIG[k]; const s = skin ? FIG[skin + k.slice(spec.length)] || (k === spec ? FIG[skin] : null) : null; neu(k, s || ALT[k]); }
  try { HRH.install(); } catch(e){}
  for(const h of heroList()) if(h.spec === spec && h.el){ const v = h.el.querySelector('.sprite'); v && v.querySelectorAll(':scope > svg.hr-fig, :scope > canvas').forEach(e => { try { FIGMAL.aus(e); HR6.stop(e); } catch(x){} e.remove(); }); v && v.classList.remove('fm-on');   // erst die Malhilfe (figmal.js) abmelden, sonst bleibt die neue Zeichnung ausgeblendet
    h.el._hrK = ''; updateUnit(h); }
  return true; }
/* Das Randlicht (lightfx.js) merkt sich die Formen je data-art: der Skin gehoert mit hinein, sonst leuchten die Kanten des vorigen Skins */
new MutationObserver(M => { for(const {target:e} of M){ const h = heroList().find(x => x.el === e), a = e.dataset.art, s = h && '~' + (an[h.spec] || ''); if(h && a && !a.endsWith(s)) e.dataset.art = a.split('~')[0] + s; } }).observe(document.body, {subtree:true, childList:false, attributes:true, attributeFilter:['data-art']});
addEventListener('message', async ev => { const m = ev.data; if(!m || !m.kvs) return;
  if(m.kvs === 'wear'){ wear(m.spec, m.skin || ''); tell({t:'wear', skin:m.skin || ''}); }
  if(m.kvs === 'clip'){ const h = heroList().find(x => x.spec === m.spec); if(!h) return; KV_AC.forEach(c => { if(c.state === 'suspended') c.resume().catch(() => 0); });
    const svg = HRH.svg(h); if(!svg) return; HR6.stop(svg); svg._hrk = null; tell({t:'state', s:'spielt'});
    if(m.clip === 'death'){ const D = HR6.FIG[svg.dataset.hr].clips.death.D * 1000; HR6.play(svg, 'death', {hold:true, ev:k => HRH.say(h.spec, k)}); await ruh(D + 1400); if(svg.isConnected){ HR6.stop(svg); h.el._hrK = ''; svg.remove(); updateUnit(h); } }
    else await ruh(HRH.play(h, m.clip, {rank:8}) || 300);
    tell({t:'state', s:'fertig'}); }
});
}
