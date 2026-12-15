/* 07.12.: Soulbinder-Klasse gesperrt (Rework in progress). Ersetzt die Sperre aus soulforge.js (Modul ausgetragen, Datei bleibt fuer spaeter).
   Alle drei Subklassen (Chainweaver, Runebinder, Soulforger) ausgegraut, nicht waehlbar, ohne Karten und Rollen; Glossar zeigt Hinweis. */
const SB_LOCKED = [];   // 15.12. abends: Runebinder freigeschaltet (0.8.7); 14.12.: Soulforger freigeschaltet (sforge2.js); 15.12.: Chainweaver freigeschaltet (chain_misc.js cwApplySpec), nur Runebinder bleibt gesperrt
for(const sp of SPECS.soulbinder){ if(!SB_LOCKED.includes(sp.id)) continue;
  sp.locked = 'Rework in progress'; sp.starter = []; sp.desc = 'Rework in progress. This subclass is not available yet.';
  sp.passiveName = 'Rework in progress'; sp.passive = 'Coming back with a new card pool.'; sp.tag = 'Rework in progress'; }
for(const id of SB_LOCKED) SPEC_ROLES[id] = [];     // kein Treffer im Rollenfilter

/* ---------- Heldenauswahl ---------- */
{ const st = document.createElement('style'); st.textContent = SB_LOCKED.map(s => '#heroSelect [data-spec="' + s + '"]').join(',') + '{opacity:.28!important;filter:grayscale(1);cursor:not-allowed}';
  document.head.appendChild(st);
  const _d = drawHeroSelect; drawHeroSelect = function(){ const r = _d.apply(this, arguments);
    try { const c = HSEL.ctx; if(c && !c._sbLock){ c._sbLock = 1; const _p = c.onPick;
        c.onPick = function(cls, spec){ if(spec && SB_LOCKED.includes(spec)) return toast('Rework in progress: this subclass is not available yet.'); return _p.apply(this, arguments); }; }
      const el = document.getElementById('heroSelect');
      if(el && HSEL.view && HSEL.view[0] === 'soulbinder' && SB_LOCKED.includes(HSEL.view[1])){ el.querySelectorAll('.hs-detail .hs-act, .hs-detail h3, .hs-cprev').forEach(n => n.remove()); }
      if(el) el.querySelectorAll('[data-spec]').forEach(n => { if(SB_LOCKED.includes(n.dataset.spec)){ if(!/Rework/.test(n.getAttribute('data-tip') || '')) n.setAttribute('data-tip', (n.getAttribute('data-tip') || '') + ' (Rework in progress)'); if(n.dataset.act === 'pick') n.disabled = true; } }); } catch(e){}
    return r; }; }

/* ---------- Glossar: Hinweis statt leerer Kartenliste ---------- */
{ const _g = showGlossary; showGlossary = function(tab = 'cards', sub = null){
    const r = _g.apply(this, arguments);
    try { const g = document.getElementById('vGrid'); if(!g || tab !== 'cards') return r;
      if(sub && sub.split(':')[0] === 'soulbinder' && SB_LOCKED.includes(sub.split(':')[1])){ g.innerHTML = '<div class="ghead"><span style="color:#b9b2c8">Soulbinder</span> <small>(Rework in progress)</small></div><div style="padding:14px 6px;color:#b9b2c8">Rework in progress. The Soulbinder subclasses are not available yet and come back with a new card pool.</div>'; }
      else if(!sub) g.querySelectorAll('.gspec').forEach(b => { if(SB_LOCKED.includes((b.dataset.k || '').split(':')[1])){ b.style.opacity = '.4'; b.style.filter = 'grayscale(1)'; const i = b.querySelector('i'); if(i) i.textContent = 'Rework in progress'; b.dataset.tip = 'Rework in progress'; b._tipHtml = '<b>Rework in progress</b><div style="margin-top:4px;max-width:300px">Not available yet.</div>'; } });
    } catch(e){}
    return r; }; }
