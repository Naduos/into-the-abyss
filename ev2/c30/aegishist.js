/* Kampf-History: Schaden gegen Aegis (Schichten und alte Aegis, auch DoT-Ticks) als Eintrag. Nur Anzeige, keine Spiellogik. */
{ const _bsh = bsAegisHit; bsAegisHit = function(t, amount){
    let ab = 0, layers0 = 0, a0 = 0;
    try { if(!PREVIEW && t && amount > 0 && ((S.actor && S.actor.hero) || S.dotTick)){ layers0 = t.aegisL ? t.aegisL.length : 0; a0 = t.status.aegis || 0; ab = Math.min(layers0 ? t.aegisL[0] : a0, amount); } } catch(e){}
    const r = _bsh.apply(this, arguments);
    try { if(ab > 0){
      const gone = !t.status.aegis, brk = layers0 ? (t.aegisL.length < layers0) : gone;
      const txt = `<b class="hdmg">${ab}</b> ${brk ? `damage to Aegis (${gone ? 'Aegis broken' : 'layer broken'})` : 'absorbed by Aegis'}`;
      if(S.histStack && S.histStack.length) S.histStack[S.histStack.length - 1].fx.push({kind:'note', text:txt, n:1});
      else if(S.history) S.history.push({round:S.round || 1, hero:true, who:'Effect', what:'', fx:[{kind:'note', text:txt, n:1}]}); } } catch(e){}
    return r; }; }
