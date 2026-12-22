"""22.12.: Nightmare-Achievement je Subklasse + animiertes Profil-Icon: alle Subklassen da, Freischaltung nur mit eigenem Helden auf Nightmare, XP 50, nachtraeglich, Auswahl, Neuladen. GAME=/tmp/x/g.html OUT=/tmp/x/ python3 tests/cosm_cls_t.py"""
import asyncio,os,sys
from playwright.async_api import async_playwright
G=os.environ.get('GAME','/tmp/x/g.html'); O=os.environ.get('OUT','/tmp/'); bad=[]
def chk(n,ok,x=''):
    print('ok  ' if ok else 'FAIL',n,'' if ok else x)
    if not ok: bad.append(n)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=await b.new_context(viewport={'width':1280,'height':720}); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); await c.route('**/*workers.dev/**',lambda r:r.abort()); await c.route('**/unpkg.com/**',lambda r:r.abort())
    await pg.goto('file://'+G); await pg.wait_for_timeout(2500); E=pg.evaluate
    sp=await E("muSpecs().map(s=>s.id)"); chk('24 Subklassen mit Icon und Achievement',len(sp)>=24 and await E("muSpecs().every(s=>COSM_CLS[s.id]&&achDef('nmc_'+s.id)&&COSM_ICONS['cls_'+s.id])"),sp)
    chk('XP je 50',await E("Object.keys(COSM_CLS).every(k=>metaAchXpOf(achDef('nmc_'+k))===50)")); chk('Namen eindeutig',await E("new Set(ACH_DEFS.map(d=>d.name)).size===ACH_DEFS.length"),await E("ACH_DEFS.map(d=>d.name).filter((n,i,a)=>a.indexOf(n)!==i)"))
    chk('IDs in den Icons eindeutig',await E("Object.keys(COSM_CLS).every(k=>{const h=cosmIconInFrame('cls_'+k,'gold',0,100),I=[...h.matchAll(/ id=[\"']([^\"']+)/g)].map(m=>m[1]);const R=[...h.matchAll(/url\\(#([^)]+)\\)/g)].map(m=>m[1]);return new Set(I).size===I.length&&R.every(r=>I.includes(r))})"))
    chk('nichts vorab frei',await E("Object.keys(COSM_CLS).every(k=>!cosmAvail('icon','cls_'+k)&&!cosmSet('icon','cls_'+k))"))
    r=await E("""()=>{const o={};const run=(diff,won)=>{S.difficulty=diff;achEmit('runEnd',{won});return Object.keys(COSM_CLS).filter(k=>achGot('nmc_'+k)).join()};
      S.mode='solo';S.party=['knight','mage'];S.roles={knight:'host',mage:'host'};S.heroes={knight:{id:'knight',cls:'knight',spec:'barbarian',hero:true},mage:{id:'mage',cls:'mage',spec:'druid',hero:true}};S.runActive=true;
      o.hard=run('hard',true);o.lost=run('nightmare',false);o.own=ownSpecs().join();o.win=run('nightmare',true);return o}""")
    chk('Hard-Sieg und Nightmare-Niederlage geben nichts',r['hard']=='' and r['lost']=='',r); chk('Nightmare-Sieg: genau die eigenen Subklassen',sorted(r['win'].split(','))==['barbarian','druid'],r)
    chk('Icon waehlbar',await E("cosmSet('icon','cls_barbarian')&&cosmLook().icon==='cls_barbarian'&&!cosmSet('icon','cls_melody')")); chk('fuer andere sichtbar',await E("ckClean(ckMine())[0]==='cls_barbarian'"))
    await E("()=>{metaFlush();try{achFlush&&achFlush()}catch(e){}const s=achLoad();s.sets.nm_specs=['barbarian','druid','thief'];achSave()}"); await pg.wait_for_timeout(1500); await pg.reload(); await pg.wait_for_timeout(2500)
    chk('nach Neuladen noch gewaehlt',await E("cosmLook().icon")=='cls_barbarian'); chk('frueherer Nightmare-Sieg nachtraeglich',await E("achGot('nmc_thief')&&!achGot('nmc_melody')&&true"))
    await E("document.querySelectorAll('#achToasts .ach-tst').forEach(x=>x.remove());cosmOpen()"); await pg.wait_for_timeout(700); await pg.screenshot(path=O+'cosmetics_oben.png'); await E("document.querySelector('.cz-grid').scrollTop=1e5"); await pg.wait_for_timeout(500); await pg.screenshot(path=O+'cosmetics_klassen.png')
    chk('Menue: 24 Klassen-Icons, 3 frei, eine Liste ohne Ueberschrift',await E("document.querySelectorAll('.cz-it[data-id^=cls_]').length===Object.keys(COSM_CLS).length&&document.querySelectorAll('.cz-it[data-id^=cls_]:not(.lock)').length===3&&!document.querySelector('.cz-hd')"))
    # Rahmen Hellforged / Eternal Throne
    fr=await E("""()=>{const o={};o.lock=!cosmAvail('frame','abyssal')&&!cosmAvail('frame','eternal')&&!cosmSet('frame','abyssal');
      
      achUnlock('aby_win');o.a=['abyssal','eternal'].filter(k=>cosmAvail('frame',k)).join();achUnlock('et_win');o.b=['abyssal','eternal'].filter(k=>cosmAvail('frame',k)).join();
      o.set=cosmSet('frame','eternal')&&cosmLook().frame==='eternal'&&ckClean(ckMine())[1]==='eternal';o.rew=[achDef('aby_win').reward,achDef('et_win').reward].join('|');
      const h=cosmIconInFrame('cls_celestial','eternal',3,100)+cosmIconInFrame('cls_celestial','abyssal',3,100),I=[...h.matchAll(/ id=["']([^"']+)/g)].map(m=>m[1]),R=[...h.matchAll(/url\\(#([^)]+)\\)/g)].map(m=>m[1]);o.ids=new Set(I).size===I.length&&R.every(r=>I.includes(r));return o}""")
    chk('Rahmen: erst gesperrt, dann je Achievement frei, waehlbar',fr['lock'] and fr['a']=='abyssal' and fr['b']=='abyssal,eternal' and fr['set'] and fr['ids'] and 'Hellforged' in fr['rew'] and 'Eternal Throne' in fr['rew'],fr)
    await E("document.querySelectorAll('#achToasts .ach-tst').forEach(x=>x.remove());CZ.sub='frame';cbuRenderBodyKeep(true);document.querySelector('.cz-grid').scrollTop=0"); await pg.wait_for_timeout(700); await pg.screenshot(path=O+'cosmetics_rahmen.png'); await E("CZ.sub='icon';cbuRenderBodyKeep(true)")
    so=await E("()=>{const o={};for(const k of ['icon','title','frame','camp']){CZ.sub=k;cbuRenderBodyKeep(true);const L=[...document.querySelectorAll('.cz-it')].map(x=>x.classList.contains('lock'));o[k]=L.length>1&&L.indexOf(true)>0&&!L.slice(L.indexOf(true)).includes(false)}CZ.sub='icon';cbuRenderBodyKeep(true);return o}"); chk('Menue: Freigeschaltetes in allen Reitern oben',all(so.values()),so)
    ov=await E("[...document.querySelectorAll('.cz-it')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.innerText)"); chk('Menue: kein Text laeuft ueber',not ov,ov)
    await E("ACHW.cat='subclasses';achRender();(()=>{const h=document.querySelector('.ach-tile[data-id=nmc_templar]');let g=h.parentElement;while(g&&g.scrollHeight<=g.clientHeight+2)g=g.parentElement;if(g)g.scrollTop+=h.getBoundingClientRect().top-g.getBoundingClientRect().top-8})()"); await pg.wait_for_timeout(500); await pg.screenshot(path=O+'achievements_liste.png'); o=await E("()=>{const b=document.querySelector('#achWin .ach-grid');const H=[...b.querySelectorAll('.ach-ch b')].map(x=>x.textContent);let c='';const wrong=[];for(const x of b.children){if(x.classList.contains('ach-ch'))c=x.querySelector('b').textContent;else if(achSpecName(achClsOf(achDef(x.dataset.id)))!==c)wrong.push(x.dataset.id)}return {H,wrong,n:b.querySelectorAll('.ach-tile').length,all:ACH_DEFS.filter(d=>d.cat==='subclasses').length}}"); chk('Classes: je Subklasse gruppiert, alphabetisch',len(o['H'])==len(sp) and o['H']==sorted(o['H'],key=str.lower) and not o['wrong'] and o['n']==o['all'] and await E("ACH_DEFS.filter(d=>d.cat==='subclasses').every(d=>d.desc.startsWith(achSpecName(achClsOf(d))))"),o)
    await E("()=>{let g=document.querySelector('#achWin .ach-grid');while(g&&g.scrollHeight<=g.clientHeight+2)g=g.parentElement;if(g)g.scrollTop=0}"); await pg.wait_for_timeout(400); await pg.screenshot(path=O+'achievements_sortiert.png')
    await E("ACHW.detail='nmc_barbarian';achRender()"); await pg.wait_for_timeout(500); await pg.screenshot(path=O+'achievement_detail.png')
    await E("()=>{document.getElementById('achWin').remove();achUnlock('nmc_celestial')}"); await pg.wait_for_timeout(1300); await pg.screenshot(path=O+'achievement_toast.png')
    chk('keine Fehler',not er,er); print('cosm_cls:', 'OK' if not bad else f'{len(bad)} Fehler'); await b.close(); sys.exit(1 if bad else 0)
asyncio.run(main())
