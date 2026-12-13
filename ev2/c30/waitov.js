/* ===== Koop: Wartefenster "Waiting… X is not done yet." flackert nicht mehr (13.12.) =====
   Ursache: postFlow lief bei jeder fremden Aktion (Kauf, Gem, Kartenwahl …) erneut, rief hideAllScreens()
   (Overlay aus) und danach showOverlay() mit demselben HTML auf. Das ersetzte #panel komplett (Saeulen, Fackeln,
   Spinner neu), und weil das Overlay kurz "aus" war, startete die Tempel-Einblendung (tpl-in) neu.
   Jetzt: steht das Wartefenster schon, bleibt es dasselbe DOM-Element. Ein hideOverlay() innerhalb von postFlow
   wird zurueckgestellt; kommt wieder ein Wartefenster, wird nur der Text getauscht (falls anders), sonst wird
   am Ende normal ausgeblendet. Reine Darstellung, kein Spielzustand. */
const WAITOV = {keep: 0, hid: false};
const waitOvEl = () => { const p = document.getElementById('panel'), sp = p && p.querySelector('.spinner'); return sp && sp._wov ? p : null; };
const waitOvOn = () => { const o = document.getElementById('overlay'); return !!(o && o.classList.contains('show') && waitOvEl()); };
const waitOvHtml = h => typeof h === 'string' && /^<h1>Waiting…<\/h1><p>[\s\S]*?<\/p><div class="spinner"><\/div>$/.test(h);
{ const _ho = hideOverlay; hideOverlay = function(){
    if(WAITOV.keep && waitOvOn()){ WAITOV.hid = true; return; }
    return _ho.apply(this, arguments); }; }
{ const _so = showOverlay; showOverlay = function(html){
    const isW = waitOvHtml(html), noov = typeof RS_NOOV !== 'undefined' && RS_NOOV.n;
    if(isW && !noov && waitOvOn()){
      WAITOV.hid = false;
      const p = waitOvEl(), q = p.querySelector('.spinner')._wovP, t = html.match(/<p>([\s\S]*?)<\/p>/)[1];
      if(q && q.innerHTML !== t) q.innerHTML = t;
      try { hideHeroSelect(); } catch(e){}
      return;
    }
    const r = _so.apply(this, arguments);
    if(isW && !noov){ const p = document.getElementById('panel'), sp = p && p.querySelector('.spinner');
      if(sp){ sp._wov = 1; sp._wovP = [...p.querySelectorAll('p')].find(x => !x.closest('h1')) || null; } }
    return r; }; }
{ const _pf = postFlow; postFlow = function(){
    if(PREVIEW || !waitOvOn()) return _pf.apply(this, arguments);
    WAITOV.keep++; WAITOV.hid = false;
    try { return _pf.apply(this, arguments); }
    finally { if(!--WAITOV.keep && WAITOV.hid){ WAITOV.hid = false; if(waitOvOn()) hideOverlay(); } }
}; }
