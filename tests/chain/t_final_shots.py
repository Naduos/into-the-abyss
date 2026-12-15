"""Bilder fuer den Bericht: final_neue_karten.png, final_resonating.png, final_heldenwahl.png, final_ach.png nach /tmp/chainweaver/."""
import asyncio, json, sys
from cwlib import *
from cwj import HELP
NEW = ['cw_crossstitch', 'cw_balancedweave', 'cw_barbedknot', 'cw_loomofsouls']
CHG = ['cw_boundblow','cw_lifeweave','cw_soothingweb','cw_wovenretort','cw_steadyweave','cw_networkpulse','cw_soulspear','cw_soulretribution','cw_threadstorm','cw_bastionofthreads','cw_heartofnetwork','cw_livingweave','cw_aegisofthebound']
GALL = r"""([rows, title]) => { document.getElementById('cwShot')?.remove(); const w = document.createElement('div'); w.id = 'cwShot';
  w.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14101c;padding:14px 16px 18px;display:flex;flex-direction:column;gap:12px;width:1500px;font-family:sans-serif';
  const t = document.createElement('div'); t.textContent = title; t.style.cssText = 'color:#f0e6ff;font:bold 22px sans-serif'; w.append(t);
  for(const [head, items] of rows){ const h = document.createElement('div'); h.textContent = head; h.style.cssText = 'color:#5ff0e0;font:bold 15px sans-serif'; w.append(h);
    const r = document.createElement('div'); r.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px'; w.append(r);
    for(const it of items){ const c = it.hand ? (() => { for(const u of heroList()){ const x = u.hand.find(y => y.id === it.hand); if(x) return x; } })() : {...newCard(it.k), ...(it.v || {}), gems:it.gems || []};
      const d = document.createElement('div'); d.style.cssText = 'width:176px;height:262px;position:relative'; const el = makeCard(c); el.style.cssText = 'position:absolute;left:0;top:0;transform:scale(1.18);transform-origin:0 0;margin:0'; d.append(el);
      if(it.lab){ const l = document.createElement('div'); l.textContent = it.lab; l.style.cssText = 'position:absolute;left:0;bottom:-16px;color:#aaa;font:12px sans-serif'; d.append(l); } r.append(d); } }
  document.body.append(w); }"""
RES = r"""async () => { T.clean(); const sb = S.heroes.soulbinder; for(const h of heroList()) h.hand.length = 0; const ids = [];
  for(const k of ['blessedarmor', 'embershot', 'cw_lifeweave', 'cw_boundblow', 'cw_threadstorm', 'cw_bastionofthreads']){ const c = {...newCard(k), gems:[]}; sb.hand.push(c); const p = T.put('knight', 'smite'), q = T.put('mage', 'smite'); T.edge(c, p); const e = T.edge(q, c); e.state = 'primed'; e.res = [c.id]; ids.push(c.id); }
  return ids; }"""
async def main():
    async with async_playwright() as p:
        b, pg, errs = await boot(p, vw=1600, vh=1200); await pg.evaluate("window.T = undefined"); await pg.add_script_tag(content=HELP)
        rows = [['4 neue Link-Karten (Grundversion)', [{'k':k} for k in NEW]], ['14 geaenderte Karten (Grundversion)', [{'k':k} for k in CHG[:7]]], ['', [{'k':k} for k in CHG[7:]]]]
        await pg.evaluate(GALL, [rows, 'Chainweaver: neue und geaenderte Karten']); await pg.wait_for_timeout(500)
        await (await pg.query_selector('#cwShot')).screenshot(path='/tmp/chainweaver/final_neue_karten.png')
        ids = await pg.evaluate(RES)
        base = ['blessedarmor', 'embershot', 'cw_lifeweave', 'cw_boundblow', 'cw_threadstorm', 'cw_bastionofthreads']
        rows = [['normal', [{'k':k} for k in base]], ['Resonating (+50 %): alle erhoehten Werte gruen', [{'hand':i} for i in ids]]]
        await pg.evaluate(GALL, [rows, 'Resonating erhoeht alle Werte der Karte']); await pg.wait_for_timeout(500)
        await (await pg.query_selector('#cwShot')).screenshot(path='/tmp/chainweaver/final_resonating.png')
        await pg.evaluate("document.getElementById('cwShot')?.remove()")
        # Achievements
        await pg.evaluate("""() => { document.getElementById('cwShot')?.remove(); const w = document.createElement('div'); w.id = 'cwShot'; w.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#14101c;padding:16px;display:flex;gap:24px;font-family:sans-serif;width:900px';
          for(const id of ['sp_chainweaver_1', 'sp_chainweaver_2']){ const a = ACH_DEFS.find(x => x.id === id); const d = document.createElement('div'); d.style.cssText = 'display:flex;gap:12px;align-items:center;width:420px;color:#ece4ff'; d.innerHTML = '<div style="width:96px;height:96px">' + ACH_ICONS[id].replace('width="54" height="54"', 'width="96" height="96"') + '</div><div><b style="font-size:20px">' + a.name + '</b><div style="font-size:14px;color:#b9b2c8;margin-top:4px">' + a.desc + '</div></div>'; w.append(d); }
          document.body.append(w); }""")
        await pg.wait_for_timeout(300); await (await pg.query_selector('#cwShot')).screenshot(path='/tmp/chainweaver/final_ach.png')
        # Achievements-Liste im Spiel (Seite mit Subclasses), falls erreichbar
        await pg.evaluate("document.getElementById('cwShot')?.remove()")
        # Heldenwahl
        r = await pg.evaluate("""async () => { HSEL.team = {knight:'templar', mage:'elemental'}; HSEL.starting = false; showSoloSelect(); await sleep(500); HSEL.view = ['soulbinder', 'chainweaver']; drawHeroSelect(); await sleep(500);
          const el = document.getElementById('heroSelect'); return {n:el ? el.querySelectorAll('[data-spec="chainweaver"]').length : -1, dis:el ? [...el.querySelectorAll('[data-spec="chainweaver"]')].map(x => x.disabled + '|' + getComputedStyle(x).opacity) : null, passive:SPECS.soulbinder.find(s => s.id === 'chainweaver').passiveName, locked:SPECS.soulbinder.map(s => s.id + ':' + (s.locked || '-'))}; }""")
        print(r); await pg.screenshot(path='/tmp/chainweaver/final_heldenwahl.png')
        print('errs', errs[:4]); await b.close()
asyncio.run(main())
