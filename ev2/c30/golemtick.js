/* === Verbuendeter Kristall-Golem (21.12.): Dauer-Status + Namensschild ===
   Der Golem steht in S.heroes, aber nicht in S.party: alle Helden-Ticks (heroList/living) laufen an ihm vorbei,
   Status mit Dauer blieben dort ewig. Hier laufen sie zu Rundenbeginn wie bei Helden ab (Liste per Sweep ermittelt:
   Wert, der bei einem Helden in einer Runde sinkt, beim Golem nicht). Weak baut allyAct ab, Timed Spotlight sgSpotTTick.
   Namensschild: ohne Spieler-Slot zeigte pName(undefined) 'other player' – der Golem heisst Bob. */
const GOLEM_DEC = ['bleed', 'dmhitback', 'dmrehab', 'koInvul', 'bloodroot', 'quarry', 'hShut'];   // -1 pro Runde
const GOLEM_CLEAR = ['intangible', 'bulwark', 'drained', 'flameArmor', 'frostArmor', 'staticArmor', 'veil', 'prey', 'swEye', 'treasure', 'arenaDom',
  'dmcombo', 'dmdelay', 'sgDrawNext', 'sgReqT', 'vampEmbrace', 'vampTaste', 'hauled', 'pawnTicket', 'gmBwk', 'gmSkin', 'cwEssence', 'cwPerfect', 'cwRetri', 'deLock'];   // halten nur bis zum naechsten eigenen Zug
const GOLEM_NAME = 'Bob';
function golemTick(){
  const g = allyGolem(); if(!g || !g.status) return;
  const st = g.status; let ch = false;
  if(g.vulnPrev && st.vulnerable){ st.vulnerable--; if(!st.vulnerable) delete st.vulnerable; ch = true; }   // wie Helden: nur Vulnerable von vor dem Gegnerzug
  g.vulnPrev = 0;
  for(const k of GOLEM_DEC) if(st[k] > 0){ st[k]--; if(!st[k]) delete st[k]; ch = true; }
  for(const k of GOLEM_CLEAR) if(k in st){ delete st[k]; ch = true; }
  if(ch && !PREVIEW) updateUnit(g);
}
{ const _st = startTeamTurn; startTeamTurn = async function(){ try { golemTick(); } catch(e){ console.error(e); } return _st.apply(this, arguments); }; }
{ const _aa = allyAct; allyAct = async function(){ const g = allyGolem(); if(g) g.vulnPrev = g.status.vulnerable || 0; return _aa.apply(this, arguments); }; }
{ const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments);
  try { if(u && u.ally && u.id === 'golem' && u.el && !PREVIEW){ const w = u.el.querySelector('.who'); if(w){ w.textContent = GOLEM_NAME; w.style.color = ''; } } } catch(e){}
  return r; }; }
{ const _sp = allySpawn; allySpawn = function(){ const r = _sp.apply(this, arguments); const g = S.heroes && S.heroes.golem;
  if(g && g.ally){ g.name = GOLEM_NAME;
    if(!PREVIEW && g.el){ const spr = g.el.querySelector('.sprite'); if(spr){ spr.dataset.tip = GOLEM_NAME + ', the Crystal Golem'; if(spr._tipHtml) spr._tipHtml = spr._tipHtml.replace('<b>Crystal Golem</b>', `<b>${GOLEM_NAME}</b> <span style="opacity:.75">the Crystal Golem</span>`); } updateUnit(g); } }
  return r; }; }
