# 29.11. abends: Event/Lagerfeuer gehen automatisch weiter, wenn man nichts mehr tun kann (im Koop: weiter, wenn alle fertig sind)
R("function evLeaveInfo(ev){", r"""/* Auto-Weiter: prüft alle 300 ms, ob im Event bzw. am Lagerfeuer für den eigenen Helden nichts mehr zu tun ist.
   Event: es gab in diesem Event schon eine Wahl (oder ein Mitspieler hat schon verlassen) und jetzt ist außer „Leave“ nichts mehr anklickbar → nach 1,6 s ruhig „Leave“.
   Lagerfeuer: die eine Option ist gewählt → nach 1,6 s „Leave the campfire“ / „Next hero“. Wartet auf Animationen und Ergebnisfenster. */
const AUTO_LV = {key:'', had:false, since:0};
const AUTO_LV_ACT = 'button:not([disabled]), .ev2-obj.vote:not([disabled]), .ev2-obj.hero:not([disabled]), .ar-item.can, .evx-fight:not([disabled])';
function autoLeaveTick(){
  try {
    if(!S.runActive || busy() || PREVIEW || FASTFWD || menuOpen() || (typeof gxEvUntil !== 'undefined' && performance.now() < gxEvUntil) || !roomScreen.classList.contains('show') || document.querySelector('#upPreview, body > .gxl, body > .gxfx, body > .gxpoof')){ AUTO_LV.since = 0; return; }
    let key = '', ready = false, go = null;
    if(S.phase === 'event' && S.event){
      const ev = S.event, lv = $('#evLeave'); key = 'ev|' + S.room + '|' + ev.type;
      if(AUTO_LV.key !== key){ AUTO_LV.key = key; AUTO_LV.had = false; AUTO_LV.since = 0; }
      const acts = [...roomScreen.querySelectorAll(AUTO_LV_ACT)].filter(b => b.id !== 'evLeave' && !b.classList.contains('ev2-hero') && b.offsetParent !== null);
      if(acts.length){ AUTO_LV.had = true; AUTO_LV.since = 0; return; }
      if(typeof anfOtherCan === 'function' && anfOtherCan(ev)){ AUTO_LV.had = true; AUTO_LV.since = 0; return; } /* 17.12.: Anomaly – ein anderer eigener Held kann noch */
      /* 26.12. (Nutzer): Guildhall bleibt offen, solange irgendein eigener Held noch spenden kann (kleinste Spende 10 Gold) */
      if(ev.type === 'guild' && !ev.closed && evMyHeroes().some(h => !h.dead && h.gold >= 10)){ AUTO_LV.had = true; AUTO_LV.since = 0; return; }
      const slots = playerSlots(), leftN = slots.filter(sl => (ev.leaveOk || {})[sl]).length;
      ready = !!lv && !lv.disabled && !(ev.leaveOk || {})[myRole()] && (AUTO_LV.had || leftN > 0);
      go = () => lv.click();
    } else if(S.phase === 'post' && S.uiHero && S.post && S.post[S.uiHero] && S.post[S.uiHero].kind === 'camp'){
      const p = S.post[S.uiHero], lv = $('#campLeave'); key = 'camp|' + S.room + '|' + S.uiHero;
      if(AUTO_LV.key !== key){ AUTO_LV.key = key; AUTO_LV.since = 0; }
      ready = !!lv && !p.campDone && (p.restDone || p.upgradeDone || p.unsocketDone) && roomScreen.classList.contains('cpx');
      go = () => lv.click();
    } else { AUTO_LV.key = ''; AUTO_LV.since = 0; return; }
    if(!ready){ AUTO_LV.since = 0; return; }
    if(!AUTO_LV.since){ AUTO_LV.since = performance.now(); return; }
    if(performance.now() - AUTO_LV.since >= 1600){ AUTO_LV.since = 0; go(); }
  } catch(e){ AUTO_LV.since = 0; }
}
setInterval(autoLeaveTick, 300);
function evLeaveInfo(ev){""")
